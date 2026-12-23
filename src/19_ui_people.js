/* =====================================================================
   19 PEOPLE UI — referees, and links on every name in running text
   ===================================================================== */

const rlink = r => r ? `<button class="lk" data-a="ref" data-id="${r.id}">${esc(rname(r))}</button>` : "—";
let REF_ID = null;
A.ref = d => { REF_ID = d.id; showModal(refWindow); };
function refLevelWord(l) { return l >= 85 ? "Elite" : l >= 72 ? "First class" : l >= 58 ? "Experienced" : l >= 45 ? "Average" : "Struggling"; }
function refVerdict(r) { const c = r.car.g ? r.car.c / r.car.g : 0; return c > .22 ? "Hate figure on the terraces" : c > .14 ? "Divides opinion" : c > .07 ? "Generally respected" : "Barely noticed — the highest compliment"; }
function refWindow() {
  const r = refOf(REF_ID); if (!r) return null; ensureBio(r);
  const me = viewerClub(); const v = me && r.vs[me.id];
  const games = G.fixtures.filter(f => f.ref === r.id && f.played).slice(-12).reverse();
  const bar = (l, val, lo, hi) => `<div style="margin-bottom:8px"><div class="between small"><span class="muted">${lo}</span><b>${l}</b><span class="muted">${hi}</span></div>${meter(val, 100)}</div>`;
  const per = (n, g) => g ? (n / g).toFixed(2) : "–";
  return { title: `<h2>${esc(rname(r))}</h2>`, sub: `Referee · ${flag(r.nat)} ${esc(NATIONALITIES[r.nat]?.adj || "")} · ${ageOn(r.born, G.cal.date)} yrs${r.ret ? " · retired " + seasonLabel(r.ret) : ""}`, size: "wide",
    body: `<div class="row" style="gap:6px;margin-bottom:10px"><span class="badge acc">${esc(REF_TRAITS[r.trait].label)}</span><span class="badge">${refLevelWord(r.lvl)}</span><span class="badge">${esc(refVerdict(r))}</span></div>
      <p class="small ink2" style="margin-bottom:12px">${esc(REF_TRAITS[r.trait].desc)}</p>
      <div class="cols c2"><div>
        ${bar("Cards", r.strict, "lenient", "strict")}${bar("Penalties", r.pen, "rarely", "often")}${bar("Home crowd", Math.min(100, r.bias * 3), "neutral", "swayed")}${bar("Consistency", r.lvl, "erratic", "reliable")}
        <dl class="kv" style="margin-top:10px"><dt>Born</dt><dd>${D.fmt(r.born)} · ${esc(r.bp)}</dd><dt>On the list since</dt><dd>${seasonLabel(r.since)}</dd></dl>
      </div><div>
        <h3 style="margin-bottom:6px">Record</h3>
        <table class="t compact"><thead><tr><th></th><th class="num">Games</th><th class="num">Yellow/g</th><th class="num">Reds</th><th class="num">Pens</th><th class="num">Disputed</th></tr></thead><tbody>
          <tr><td>${seasonLabel(G.cal.season)}</td><td class="num">${r.st.g}</td><td class="num">${per(r.st.y, r.st.g)}</td><td class="num">${r.st.r}</td><td class="num">${r.st.p}</td><td class="num">${r.st.c}</td></tr>
          <tr><td>Career</td><td class="num">${r.car.g}</td><td class="num">${per(r.car.y, r.car.g)}</td><td class="num">${r.car.r}</td><td class="num">${r.car.p}</td><td class="num">${r.car.c}</td></tr></tbody></table>
        ${me ? `<h3 style="margin:14px 0 6px">With ${esc(me.name)}</h3>${v ? `<dl class="kv"><dt>Results</dt><dd>${v[0]} won · ${v[1]} drawn · ${v[2]} lost</dd><dt>Penalties</dt><dd>${v[3]} for · ${v[4]} against</dd><dt>Cards against us</dt><dd>${v[5]}</dd><dt>Bad calls against us</dt><dd class="${v[6] >= 3 ? "bad" : ""}">${v[6]}</dd></dl>` : `<p class="small muted">He hasn't refereed one of our games yet.</p>`}` : ""}
      </div></div>
      ${games.length ? `<h3 style="margin:14px 0 6px">Recent matches</h3><div class="list">${games.map(f => { const cards = f.res.ev.filter(e => e.t === "y").length, reds = f.res.ev.filter(e => e.t === "r").length, dis = f.res.ev.filter(e => e.x2 || e.t === "d" || e.t === "np").length; return `<div class="li"><span class="small">${D.fmtShort(f.date)} · ${clink(f.h, { short: 1 })} <button class="lk" data-a="match" data-id="${f.id}"><b>${f.res.hg}–${f.res.ag}</b></button> ${clink(f.a, { short: 1 })}</span><span class="small muted">${cards} 🟨 ${reds ? reds + " 🟥 " : ""}${dis ? `<span class="badge warn">${dis} disputed</span>` : ""}</span></div>`; }).join("")}</div>` : ""}`,
    foot: `<button class="btn" data-a="close">Close</button>` };
}
VIEWS.refs = () => {
  const me = viewerClub(); const nat = App.filters.refNat || (me ? me.nat : Object.keys(G.nations)[0]);
  const list = Object.values(G.refs || {}).filter(r => !r.ret && r.nat === nat);
  const nemesis = me ? Object.values(G.refs || {}).filter(r => r.vs[me.id]).sort((a, b) => (b.vs[me.id][6] * 3 + b.vs[me.id][2] - b.vs[me.id][0]) - (a.vs[me.id][6] * 3 + a.vs[me.id][2] - a.vs[me.id][0]))[0] : null;
  const favourite = me ? Object.values(G.refs || {}).filter(r => r.vs[me.id] && r.vs[me.id][0] + r.vs[me.id][1] + r.vs[me.id][2] >= 2).sort((a, b) => (b.vs[me.id][0] - b.vs[me.id][2]) - (a.vs[me.id][0] - a.vs[me.id][2]))[0] : null;
  return `<div class="page-h"><div><h1>Referees</h1><div class="sub">Every official has his habits. Know who's coming.</div></div>
    <select data-c="refNat" style="width:auto">${Object.values(G.nations).map(n => `<option value="${n.id}" ${n.id === nat ? "selected" : ""}>${n.flag} ${esc(n.name)}</option>`).join("")}</select></div>
    ${nemesis || favourite ? `<div class="cols c2" style="margin-bottom:14px">${nemesis && nemesis.vs[me.id][6] ? `<section class="panel"><div class="panel-h"><h3>Our nemesis</h3><span class="badge bad">${plural(nemesis.vs[me.id][6], "bad call")} against us</span></div><div class="between"><span>${rlink(nemesis)} · ${esc(REF_TRAITS[nemesis.trait].label)}</span><span class="small muted">${nemesis.vs[me.id].slice(0, 3).join("-")}</span></div></section>` : ""}${favourite ? `<section class="panel"><div class="panel-h"><h3>Lucky charm</h3></div><div class="between"><span>${rlink(favourite)} · ${esc(REF_TRAITS[favourite.trait].label)}</span><span class="small muted">${favourite.vs[me.id].slice(0, 3).join("-")}</span></div></section>` : ""}</div>` : ""}
    <section class="panel">${table("refs", [
      { k: "n", t: "Referee", f: r => rlink(r), s: r => r.ln },
      { k: "age", t: "Age", cls: "num", f: r => ageOn(r.born, G.cal.date), s: r => -D.y(r.born) },
      { k: "l", t: "Level", f: r => `<span class="small">${refLevelWord(r.lvl)}</span>`, s: r => r.lvl },
      { k: "t", t: "Style", f: r => `<span class="badge">${esc(REF_TRAITS[r.trait].label)}</span>`, s: r => r.trait },
      { k: "g", t: "Games", cls: "num", f: r => r.st.g, s: r => r.st.g },
      { k: "y", t: "Yellow/g", cls: "num", f: r => r.st.g ? (r.st.y / r.st.g).toFixed(2) : "–", s: r => r.st.g ? r.st.y / r.st.g : 0 },
      { k: "r", t: "Reds", cls: "num", f: r => r.st.r, s: r => r.st.r },
      { k: "p", t: "Pens", cls: "num", f: r => r.st.p, s: r => r.st.p },
      { k: "c", t: "Disputed", cls: "num", f: r => r.st.c ? `<span class="${r.st.c >= 4 ? "bad" : ""}">${r.st.c}</span>` : "0", s: r => r.st.c },
      ...(me ? [{ k: "vs", t: "With us", cls: "num", f: r => r.vs[me.id] ? r.vs[me.id].slice(0, 3).join("-") : "–", s: r => r.vs[me.id] ? r.vs[me.id][0] - r.vs[me.id][2] : -99 }] : [])
    ], list, { sort: { k: "l", dir: -1 }, empty: "No referees for this country." })}</section>`;
};
C.refNat = el => { App.filters.refNat = el.value; rerender(); };

/* ---------- links on names inside running text ---------- */
/* Newspaper articles, emails, histories and reports mention people as plain
   text. After each render we look for full names we know and turn them into
   links. Ambiguous names (two people, same name) stay plain. */
let NAME_IDX = null, NAME_KEY = "";
function nameIndex() {
  const key = G.meta.fileId + "|" + G.meta.simNo + "|" + Object.keys(G.players).length + "|" + Object.keys(G.staff).length;
  if (NAME_IDX && NAME_KEY === key) return NAME_IDX;
  const m = new Map(); const put = (name, v) => { if (!name || name.length < 5) return; if (m.has(name)) { const cur = m.get(name); if (cur && cur.id !== v.id) m.set(name, null); } else m.set(name, v); };
  for (const p of Object.values(G.players)) put(p.fn + " " + p.ln, { a: "player", id: p.id });
  for (const p of Object.values(G.retired || {})) put(p.fn + " " + p.ln, { a: "player", id: p.id });
  for (const s of Object.values(G.staff)) if (!s.exPlayerId) put(s.fn + " " + s.ln, { a: "staff", id: s.id });
  for (const r of Object.values(G.refs || {})) put(r.fn + " " + r.ln, { a: "ref", id: r.id });
  NAME_IDX = m; NAME_KEY = key; return m;
}
const NO_LINK = new Set(["A", "BUTTON", "INPUT", "TEXTAREA", "SELECT", "OPTION", "SCRIPT", "STYLE", "H2", "LABEL", "SUMMARY"]);
function linkNames(root) {
  if (!G || !root) return;
  const idx = nameIndex(); if (!idx.size) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => {
    if (!/\p{Lu}/u.test(n.nodeValue) || n.nodeValue.length < 5) return NodeFilter.FILTER_REJECT;
    for (let e = n.parentElement; e && e !== root; e = e.parentElement) if (NO_LINK.has(e.tagName) || e.classList.contains("nolink") || (e.dataset.a && e.dataset.a !== "ovClick")) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT; } });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  const wordRe = /[\p{L}\p{M}]+/gu;
  for (const node of nodes) {
    const t = node.nodeValue; const toks = []; let m; wordRe.lastIndex = 0;
    while ((m = wordRe.exec(t))) toks.push([m.index, m.index + m[0].length]);
    const hits = []; let i = 0;
    while (i < toks.length) {
      let found = null;
      if (/\p{Lu}/u.test(t[toks[i][0]])) for (let len = Math.min(5, toks.length - i); len >= 2; len--) { const s = toks[i][0], e = toks[i + len - 1][1]; const sub = t.slice(s, e); if (sub.includes("\n")) continue; const v = idx.get(sub); if (v) { found = { s, e, v, len }; break; } }
      if (found) { hits.push(found); i += found.len; } else i++;
    }
    if (!hits.length) continue;
    const frag = document.createDocumentFragment(); let pos = 0;
    for (const h of hits) {
      if (h.s > pos) frag.appendChild(document.createTextNode(t.slice(pos, h.s)));
      const b = document.createElement("button"); b.className = "lk"; b.dataset.a = h.v.a; b.dataset.id = h.v.id; b.textContent = t.slice(h.s, h.e); frag.appendChild(b); pos = h.e;
    }
    if (pos < t.length) frag.appendChild(document.createTextNode(t.slice(pos)));
    node.parentNode.replaceChild(frag, node);
  }
}

