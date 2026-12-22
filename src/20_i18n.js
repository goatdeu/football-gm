/* =====================================================================
   20 LANGUAGES — German, English, Dutch
   The game is written in English. After every render, text on screen is
   looked up in a dictionary and replaced. Numbers are masked, so
   "3 orders" and "12 orders" share one entry ("{0} orders"). Long lines
   joined with " · " are also translated piece by piece.
   Generated stories (newspaper, e-mails) stay English for now.
   ===================================================================== */

const LANGS = { en: "English", de: "Deutsch", nl: "Nederlands" };
const I18N = { de: {}, nl: {} };            // filled from 21_dict_*.js
const I18N_MISS = new Map();
const I18N_RX = [];                          // [regex, de, nl] — $1… are copied (and translated if known)                 // collected while testing
let I18N_COLLECT = false;
(function initLang() {
  let saved = null; try { saved = JSON.parse(localStorage.getItem("fgm6_prefs") || "{}").lang; } catch (e) {}
  if (!saved) { const nav = (navigator.language || "en").slice(0, 2).toLowerCase(); saved = LANGS[nav] ? nav : "en"; }
  PREFS.lang = LANGS[saved] ? saved : "en";
  document.documentElement.lang = PREFS.lang;
})();
const NUM_RE = /\d+(?:[.,]\d+)*/g;
function trKey(s) { const nums = []; const k = s.replace(NUM_RE, m => { nums.push(m); return "{" + (nums.length - 1) + "}"; }); return [k, nums]; }
function trFill(t, nums) { return t.replace(/\{(\d+)\}/g, (m, i) => nums[+i] ?? m); }
/* translate one piece of text; returns null when unknown */
function trLookup(s) {
  const D_ = I18N[PREFS.lang]; if (!D_) return null;
  const core = s.trim(); if (!core || !/\p{L}/u.test(core)) return null;
  if (D_[core] != null) return s.replace(core, D_[core]);
  const [k, nums] = trKey(core);
  if (D_[k] != null) return s.replace(core, trFill(D_[k], nums));
  // trailing punctuation / colon
  const m = core.match(/^(.*?)([:.!?…]+)$/); if (m && D_[m[1]] != null) return s.replace(core, D_[m[1]] + m[2]);
  // patterns with names inside ("Injury: Tom Baker")
  const L = PREFS.lang === "de" ? 1 : 2;
  for (const r of I18N_RX) { const mm = core.match(r[0]); if (mm) return s.replace(core, r[L].replace(/\$(\d)/g, (x, i) => { const v = mm[+i] || ""; const t = I18N[PREFS.lang][v]; return t != null ? t : v; })); }
  return null;
}
/* generated texts (inbox, news, reports): sentence templates with {} for names and numbers */
const GEN_RX = [];
const escRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function genDict(rows) {
  for (const [en, de, nl] of rows) {
    if (!/\{[A-Za-z]*\}/.test(en)) { if (de) I18N.de[en] = de; if (nl) I18N.nl[en] = nl; continue; }
    const parts = en.split(/\{[A-Za-z]*\}/); const toks = en.match(/\{[A-Za-z]*\}/g); const need = parts.reduce((a, b) => b.length > a.length ? b : a, "");
    const cap = t => t === "{n}" ? "(\\d+(?:[.,]\\d+)*)" : t === "{sc}" || t === "{score}" ? "(\\d+–\\d+(?: aet)?(?: \\(\\d+–\\d+ pens\\))?)" : t === "{ord}" ? "(\\d+(?:st|nd|rd|th))" : "([\\s\\S]+?)";
    let src = "^"; parts.forEach((p, i) => { src += escRx(p); if (i < toks.length) src += cap(toks[i]); }); src += "$";
    GEN_RX.push({ rx: new RegExp(src), need, de, nl, lit: parts.join("").length + toks.filter(t => t === "{n}" || t === "{sc}" || t === "{score}" || t === "{ord}").length * 3 });
  }
  GEN_RX.sort((a, b) => b.lit - a.lit);   // the most specific template wins
}
function genSentence(s, depth) {
  const L = PREFS.lang; const D_ = I18N[L]; if (!D_) return null;
  if (D_[s] != null) return D_[s];
  const [k, nums] = trKey(s); if (D_[k] != null) return trFill(D_[k], nums);
  for (const g of GEN_RX) {
    if (g.need && !s.includes(g.need)) continue; const m = s.match(g.rx); if (!m) continue;
    const t = g[L]; if (!t) return null;
    return t.replace(/\{(\d+)\}/g, (x, i) => { const v = m[+i] || ""; if (depth >= 2) return v; const r = genFrag(v, depth + 1); return r != null ? r : v; });
  }
  return null;
}
function genFrag(v, depth) { const t = v.trim(); if (!t || !/\p{L}{2}/u.test(t)) return null; const r = genSentence(t, depth); return r != null ? v.replace(t, r) : null; }
const SENT_SPLIT = /(\n+|(?<=(?<!(?:^|[\s(])\p{Lu})[.!?…]|[.!?…][”"’])\s+(?=[A-Z0-9"„“{(]))/u;
function genText(s) {
  if (!GEN_RX.length && !/\n|[.!?]\s/.test(s)) return null;
  const parts = s.split(SENT_SPLIT); let any = false;
  const out = parts.map((p, i) => { if (i % 2) return p; const t = p.trim(); if (!t || !/\p{L}{2}/u.test(t)) return p;
    const bl = t.match(/^([•·‼–-]\s+)([\s\S]+)$/u); if (bl) { const inner = genText(bl[2]) ?? genSentence(bl[2], 0); if (inner != null) { any = true; return p.replace(t, bl[1] + inner); } }
    let r = genSentence(t, 0);
    if (r == null) { const q = t.match(/^([“„"(]+)?([\s\S]+?)([”"’)]+)?$/); if (q && (q[1] || q[3])) { const inner = genSentence(q[2], 0); if (inner != null) r = (q[1] || "") + inner + (q[3] || ""); } }
    if (r != null) { any = true; return p.replace(t, r); } return p; });
  return any ? out.join("") : null;
}
function tr(s) {
  if (PREFS.lang === "en" || s == null) return s;
  s = String(s); const full = trLookup(s); if (full != null) return dateWords(full);
  if (s.includes(" · ")) { const parts = s.split(" · "); let any = false; const out = parts.map(p => { const x = trLookup(p) ?? genText(p.trim()); if (x != null) { any = true; return p.replace(p.trim(), x); } return p; }); if (any) return dateWords(out.join(" · ")); }
  { const g = genText(s); if (g != null) return dateWords(g); }
  if (I18N_COLLECT) for (const part of s.split(" · ")) { const core = part.trim().replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, "").replace(/\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, "").trim(); if (core.length > 1 && /\p{L}{2}/u.test(core) && trLookup(part) == null) { const [k] = trKey(part.trim()); I18N_MISS.set(k, (I18N_MISS.get(k) || 0) + 1); } }
  return dateWords(s);
}
const MONTHS = { de: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"], nl: ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"] };
const WDAYS = { de: { Mon: "Mo", Tue: "Di", Wed: "Mi", Thu: "Do", Fri: "Fr", Sat: "Sa", Sun: "So" }, nl: { Mon: "ma", Tue: "di", Wed: "wo", Thu: "do", Fri: "vr", Sat: "za", Sun: "zo" } };
const EN_M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function dateWords(s) {
  const L = PREFS.lang; if (L === "en" || !MONTHS[L]) return s;
  return s.replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m, d, mo) => d + ". " + MONTHS[L][EN_M.indexOf(mo)])
    .replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?= \d)/g, w => WDAYS[L][w]);
}
const TR_SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE"]);
function translateTree(root) {
  if (!root || PREFS.lang === "en" && !I18N_COLLECT) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => {
    if (!/\p{L}/u.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
    for (let e = n.parentElement; e && e !== root; e = e.parentElement) if (TR_SKIP.has(e.tagName) || e.classList.contains("notr")) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT; } });
  for (const el of root.querySelectorAll(".trp")) { const key = el.innerHTML.replace(/\s+/g, " ").trim(); const t = trLookup(key); if (t != null) el.innerHTML = dateWords(t); else if (I18N_COLLECT) { const [k] = trKey(key); I18N_MISS.set("HTML:" + k, 1); } el.classList.add("notr"); el.classList.remove("trp"); }
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) { const v = n.nodeValue; const t = tr(v); if (t !== v) n.nodeValue = t; }
  for (const el of root.querySelectorAll("[placeholder],[title],[aria-label]")) for (const a of ["placeholder", "title", "aria-label"]) { const v = el.getAttribute(a); if (v && /\p{L}/u.test(v)) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } }
}
/* hook into every place that draws */
(function hookI18n() {
  const _render = render; render = function () { const r = _render.apply(this, arguments); try { if (G && !G_PENDING) { translateTree(document.getElementById("main")); translateTree(document.getElementById("side")); translateTree(document.getElementById("top")); } else translateTree(document.getElementById("boot")); } catch (e) { console.warn("i18n", e); } return r; };
  const _rs = renderStart; renderStart = function () { const r = _rs.apply(this, arguments); try { translateTree(document.getElementById("boot")); } catch (e) {} return r; };
  const _rm = refreshModal; refreshModal = function () { const r = _rm.apply(this, arguments); try { translateTree(document.getElementById("modal-root")); } catch (e) {} return r; };
  const _rt = renderTop; renderTop = function () { const r = _rt.apply(this, arguments); try { translateTree(document.getElementById("top")); } catch (e) {} return r; };
  const _toast = toast; toast = function (msg, ms) { return _toast(tr(String(msg)), ms); };
  const _busy = showBusy; showBusy = function (txt, pct) { return _busy(tr(String(txt)), pct); };
})();
A.setLang = d => { PREFS.lang = LANGS[d.v] ? d.v : "en"; document.documentElement.lang = PREFS.lang; savePrefs(); if (G) rerender(); else renderStart(); };
C.setLang = el => A.setLang({ v: el.value });
function langSelect(cls) { return `<select class="notr ${cls || ""}" data-c="setLang" aria-label="Language" style="width:auto">${Object.entries(LANGS).map(([k, l]) => `<option value="${k}" ${PREFS.lang === k ? "selected" : ""}>${l}</option>`).join("")}</select>`; }

