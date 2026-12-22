/* =====================================================================
   09 UI CORE — app state, router, events, components, frame
   ===================================================================== */

const App = { role: null, clubId: null, gmId: null, pinHash: "", saveKey: null, route: "office", arg: null, tabs: {}, sort: {}, filters: {}, lastExport: null, changedAt: 0, simming: false, online: null };
const A = {}, C = {}, I = {}; // click actions, change handlers, input handlers
const VIEWS = {};

/* ---------- roles ---------- */
const viewerClub = () => App.clubId && G ? G.clubs[App.clubId] : null;
const canSim = () => App.role === "solo" || App.role === "commissioner";
const isComm = () => App.role === "solo" || App.role === "commissioner";
function myClubActs() { const c = viewerClub(); return !!(c && !womenHead(c) && (App.role === "gm" || App.role === "solo" || (App.role === "commissioner" && c.human && c.human === App.gmId))); }
function touch() { App.changedAt = Date.now(); autosave(); }

/* ---------- router ---------- */
function go(route, arg) { const h = "#/" + route + (arg ? "/" + arg : ""); if (location.hash === h) render(); else location.hash = h; }
function parseHash() { const m = location.hash.replace(/^#\/?/, "").split("/"); App.route = m[0] || "office"; App.arg = m[1] ? decodeURIComponent(m[1]) : null; }
window.addEventListener("hashchange", () => { parseHash(); render(); window.scrollTo(0, 0); });

const NAV = [
  { g: "Club", club: true, items: [["office", "Office"], ["inbox", "Inbox"], ["squad", "Squad"], ["tactics", "Tactics & coach"], ["training", "Training"], ["fixtures", "Fixtures"]] },
  { g: "Front office", club: true, items: [["transfers", "Transfers"], ["contracts", "Contracts"], ["staff", "Staff"], ["youth", "Youth academy"]] },
  { g: "Business", club: true, items: [["finances", "Finances"], ["stadium", "Stadium"], ["sponsors", "Sponsors"], ["identity", "Club identity"]] },
  { g: "You", me: true, items: [["career", "Career"], ["national", "National team"], ["hof", "Hall of fame"]] },
  { g: "League", items: [["news", "Newspaper"], ["standings", "Standings"], ["pyramid", "Amateur pyramid"], ["results", "Results"], ["clubs", "Clubs"], ["managers", "Managers"], ["players", "Players"], ["refs", "Referees"], ["intl", "International"], ["history", "History"]] },
  { g: "Commissioner", comm: true, items: [["sim", "Sim center"], ["gms", "General managers"], ["editor", "Editors"]] },
  { g: "", items: [["settings", "Settings & help"]] }
];

function render() {
  { const bn = document.getElementById("bnav"); if (bn) bn.style.display = !G || G_PENDING ? "none" : ""; }
  if (!G || G_PENDING) { document.getElementById("app").hidden = true; document.getElementById("boot").hidden = false; renderStart(); return; }
  document.getElementById("boot").hidden = true; document.getElementById("app").hidden = false;
  document.getElementById("app").classList.remove("menu");
  const needsClub = NAV.find(g => g.club && g.items.some(i => i[0] === App.route));
  if (needsClub && !viewerClub()) App.route = isComm() ? "sim" : "news";
  if (NAV.find(g => g.comm && g.items.some(i => i[0] === App.route)) && !isComm()) App.route = "office";
  if ((App.route === "gms" || App.route === "editor") && prestigeLocked()) App.route = viewerClub() ? "office" : "career";
  renderSide(); renderTop();
  const v = VIEWS[App.route] || VIEWS.office;
  let html;
  try { html = v(App.arg); } catch (e) { console.error(e); html = `<div class="note bad"><b>Something went wrong drawing this page.</b><br>${esc(e.message)}</div>`; }
  if (viewerClub() && NAV.find(g => g.club && g.items.some(i => i[0] === App.route))) html = deputyBanner(viewerClub()) + foNotice(viewerClub(), App.route) + html;
  document.getElementById("main").innerHTML = html;
  try { linkNames(document.getElementById("main")); } catch (e) { console.warn("links", e); }
  if (AFTER.length) { const fns = AFTER.splice(0); for (const f of fns) try { f(); } catch (e) { console.error(e); } }
}
const AFTER = [];
function rerender() { render(); }

function renderSide() {
  const c = viewerClub();
  const unread = c ? inboxFor(c).filter(m => !m.read).length : 0;
  let h = "";
  if (c) { const t = standingsCached(c.divId).find(r => r.id === c.id); const sib = siblingClub(c); h += `<div class="side-club">${crest(c, 38)}<div><div class="nm">${esc(c.name)}</div><div class="sub">${esc(divOf(c).name)}${t && t.p ? " · " + ord(t.pos) : ""}</div></div></div>${sib ? `<div class="btn-group team-switch">${[[gOf(c) === "f" ? sib : c, "Men"], [gOf(c) === "f" ? c : sib, "Women"]].map(([x, l]) => `<button class="${x.id === c.id ? "on" : ""}" data-a="switchTeam" data-id="${x.id}">${l}</button>`).join("")}</div>` : ""}`; }
  else h += `<div class="side-club"><div><div class="nm">${esc(G.meta.leagueName)}</div><div class="sub">${App.role === "commissioner" ? "Commissioner" : "League view"}</div></div></div>`;
  for (const g of NAV) {
    if (g.club && !c) continue; if (g.comm && !isComm()) continue; if (g.me && !(App.gmId && G.gms[App.gmId])) continue;
    h += `<nav class="navg">${g.g ? `<div class="gh">${g.g}</div>` : ""}`;
    for (const [k, l0] of g.items) {
      const l = k === "tactics" && c && playerCoaches(c) ? "Tactics" : l0;
      if (k === "board" && !App.online) continue;
      if ((k === "gms" || k === "editor") && prestigeLocked()) continue;
      if (k === "national" && !(App.gmId && G.gms[App.gmId] && G.gms[App.gmId].nt)) continue;
      if (k === "pyramid" && !deepOn()) continue;
      let cnt = "";
      if (k === "board" && boardUnread()) cnt = `<span class="cnt soft">new</span>`;
      if (k === "inbox" && unread) cnt = `<span class="cnt">${unread}</span>`;
      if (k === "transfers" && c) { const n = Object.values(G.offers).filter(o => awaitingClub(o) === c.id).length + (App.online ? tradesMyTurn().length : 0); if (n) cnt = `<span class="cnt">${n}</span>`; }
      if (k === "sim" && App.role === "commissioner") { const miss = remoteClubs().filter(x => !(G.submissions[G.meta.simNo] || {})[x.id]).length; if (miss) cnt = `<span class="cnt soft">${miss}</span>`; }
      h += `<a class="nav ${App.route === k ? "on" : ""}" href="#/${k}">${l}${cnt}</a>`;
    }
    h += `</nav>`;
  }
  h += `<nav class="navg" style="margin-top:auto;border-top:1px solid var(--line-2);padding-top:8px"><button class="nav" data-a="quit" style="width:100%;border:0;background:none;font:inherit;text-align:left">← Main menu</button></nav>`;
  document.getElementById("side").innerHTML = h;
}

function renderTop() {
  const c = viewerClub();
  const nf = c ? nextFixture(c.id) : null;
  const inSlot = c ? fixtureInSlot(c.id, G.cal.date) : null;
  let next = "";
  if (inSlot) next = `<span>This sim:</span> <span>${inSlot.h === c.id ? "home to" : "away at"}</span> ${esc(cn(inSlot.h === c.id ? inSlot.a : inSlot.h))} · ${esc(compName(inSlot))}`;
  else if (nf) next = `<span>Next match</span> ${D.fmtShort(nf.date)}: <span>${nf.h === c.id ? "vs" : "at"}</span> ${esc(cn(nf.h === c.id ? nf.a : nf.h))}`;
  else next = seasonLabel(G.cal.season) + " · " + ({ preseason: "Pre-season", season: "Season", postseason: "Off-season" }[G.cal.phase] || "");
  const orders = c ? c.orders.length : 0;
  let right = "";
  if (c && myClubActs()) right += `<a class="btn ghost" href="#/orders">Orders <span class="num">${orders}</span></a>`;
  if (canSim() && App.online && App.online.auto && commClub() && (App.online.info || {}).sched && App.online.info.sched.auto) right += `<button class="btn ${commReady() ? "" : "ghost"}" data-a="commReady" title="Early automatic sims wait until your own moves are done">${commReady() ? "Ready ✓" : "Ready?"}</button>`;
  if (canSim()) right += `<button class="btn pri" data-a="sim1" ${App.simming ? "disabled" : ""}>Play sim</button><button class="btn" data-a="simMenu" title="More sim options">More</button>`;
  else if (App.role === "gm" && App.online) right += (App.online.serverSim > G.meta.simNo ? `<button class="btn pri" data-a="olReload">Load new sim #${App.online.serverSim}</button>` : "") + `<button class="btn ${App.online.serverSim > G.meta.simNo ? "" : "pri"}" data-a="olSubmit">${App.lastExport && App.lastExportSim === G.meta.simNo && App.lastExport > App.changedAt ? "Submitted ✓" : "Submit moves"}</button>`;
  else if (App.role === "gm") right += `<button class="btn pri" data-a="exportTeam">Export team file</button>`;
  const roleTxt = (App.online ? "Online · " : "") + (App.role === "gm" ? `GM · ${esc(c ? c.short : "")}` : App.role === "commissioner" ? "Commissioner" : "");
  document.getElementById("top").innerHTML = `<button class="btn ghost" id="menu-btn" data-a="menu" aria-label="Menu">☰</button>
    <div class="slot"><b>${slotLabel(G.cal.date)}</b><span>${next}</span></div>
    <span class="badge ${inWindow(G.cal.date) ? "acc" : ""}">${inWindow(G.cal.date) ? "Window open" : "Window closed"}</span>
    ${roleTxt ? `<span class="badge info">${roleTxt}</span>` : ""}
    <div class="sp"></div>${right}`;
  renderBottomNav();
}
/* phones: the most-used pages one tap away */
const BN_ICONS = { office: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', squad: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>', transfers: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 2h6l1-2h5"/>', news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7"/>', standings: '<path d="M5 20V10M12 20V4M19 20v-7"/>', sim: '<path d="M7 5l12 7-12 7z"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>' };
function renderBottomNav() {
  let el = document.getElementById("bnav"); if (!el) { el = document.createElement("nav"); el.id = "bnav"; el.setAttribute("aria-label", "Quick navigation"); document.body.appendChild(el); }
  const c = viewerClub(); const unread = c ? inboxFor(c).filter(m => !m.read).length : 0; const offers = c ? Object.values(G.offers).filter(o => awaitingClub(o) === c.id).length + (App.online ? tradesMyTurn().length : 0) : 0;
  const items = c ? [["office", "Office"], ["squad", "Squad"], ["transfers", "Transfers", offers], ["inbox", "Inbox", unread]] : [["news", "News"], ["standings", "Table"], ["results", "Results"], isComm() ? ["sim", "Sim center"] : ["players", "Players"]];
  el.innerHTML = items.map(([k, l, n]) => `<a href="#/${k}" class="${App.route === k ? "on" : ""}"><svg viewBox="0 0 24 24" aria-hidden="true">${BN_ICONS[k] || BN_ICONS.standings}</svg><span>${l}</span>${n ? `<span class="cnt">${n}</span>` : ""}</a>`).join("") + `<button data-a="menu" aria-label="All pages"><svg viewBox="0 0 24 24" aria-hidden="true">${BN_ICONS.menu}</svg><span>Menu</span></button>`;
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-a]"); if (!el) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  if (el.dataset.a === "ovClick" && e.target !== el) return;   // clicks inside a modal: let details, checkboxes and labels work normally
  e.preventDefault(); if (gmOnlyBlocked(el.dataset.a)) return; try { fn(el.dataset, el, e); } catch (err) { console.error(err); toast("Error: " + err.message); }
});
document.addEventListener("change", e => { const el = e.target.closest("[data-c]"); if (!el) return; const fn = C[el.dataset.c]; if (fn && gmOnlyBlocked(el.dataset.c)) { rerender(); return; } if (fn) try { fn(el, e); } catch (err) { console.error(err); toast("Error: " + err.message); } });
document.addEventListener("input", e => { const el = e.target.closest("[data-i]"); if (!el) return; const fn = I[el.dataset.i]; if (fn) fn(el, e); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector("#modal-root .ov")) closeModal(); });
A.menu = () => document.getElementById("app").classList.toggle("menu");
A.go = d => go(d.r, d.arg);
A.tab = d => { App.tabs[d.t] = d.v; if (d.m) { refreshModal(); } else rerender(); };
A.sort = d => { const s = App.sort[d.t] || {}; App.sort[d.t] = { k: d.k, dir: s.k === d.k ? -s.dir : (d.asc ? 1 : -1) }; if (d.m) refreshModal(); else rerender(); };
A.close = () => closeModal();

/* ---------- modal / toast / busy ---------- */
let MODAL_FN = null;
function showModal(fn) { MODAL_FN = fn; refreshModal(); }
function refreshModal() {
  if (!MODAL_FN) return; const m = MODAL_FN(); if (!m) { closeModal(); return; }
  const root = document.getElementById("modal-root"); const first = !root.firstElementChild; const sc = first ? 0 : (root.querySelector(".ov") || {}).scrollTop || 0;
  root.innerHTML = `<div class="ov" data-a="ovClick"><div class="modal ${first ? "in" : ""} ${m.size || ""}" role="dialog" aria-modal="true">
    <div class="modal-h"><div>${m.title}${m.sub ? `<div class="muted small" style="margin-top:3px">${m.sub}</div>` : ""}</div><button class="x" data-a="close" aria-label="Close">×</button></div>
    <div class="modal-b">${m.body}</div>${m.foot ? `<div class="modal-f">${m.foot}</div>` : ""}</div></div>`;
  try { linkNames(root.querySelector(".modal-b")); } catch (e) { console.warn("links", e); }
  if (sc) root.querySelector(".ov").scrollTop = sc;
  if (AFTER.length) { const fns = AFTER.splice(0); for (const f of fns) try { f(); } catch (e) { console.error(e); } }
}
let OV_DOWN = null;
document.addEventListener("pointerdown", e => { OV_DOWN = e.target; }, true);
A.ovClick = (d, el, e) => { if (e.target === el && OV_DOWN === el) closeModal(); };
function closeModal() { if (typeof liveIntercept === "function" && liveIntercept()) return; MODAL_FN = null; document.getElementById("modal-root").innerHTML = ""; }
function toast(msg, ms = 2600) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.getElementById("toast-root").appendChild(t); setTimeout(() => t.remove(), ms); }
function showBusy(txt, pct) { let b = document.getElementById("busy"); if (!b) { b = document.createElement("div"); b.id = "busy"; b.className = "busy"; document.body.appendChild(b); } b.innerHTML = `<div class="card"><b>${esc(txt)}</b>${pct != null ? `<div class="meter"><i style="width:${Math.round(pct * 100)}%"></i></div>` : ""}</div>`; }
function hideBusy() { const b = document.getElementById("busy"); if (b) b.remove(); }
const tick = () => new Promise(r => setTimeout(r, 0));
function confirmBox(title, text, okLabel, onOk, danger) { showModal(() => ({ title: `<h2>${title}</h2>`, body: `<p>${text}</p>`, size: "narrow", foot: `<button class="btn" data-a="close">Cancel</button><button class="btn ${danger ? "bad" : "pri"}" data-a="confirmOk">${okLabel}</button>` })); A.confirmOk = () => { closeModal(); onOk(); }; }
function promptBox(title, label, onOk, opts = {}) { showModal(() => ({ title: `<h2>${title}</h2>`, body: `<label class="f">${label}<input id="prompt-in" type="${opts.type || "text"}" value="${esc(opts.value || "")}" autocomplete="off"></label>${opts.help ? `<p class="muted small" style="margin-top:8px">${opts.help}</p>` : ""}`, size: "narrow", foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="promptOk">${opts.ok || "Continue"}</button>` })); setTimeout(() => { const i = document.getElementById("prompt-in"); if (i) { i.focus(); i.addEventListener("keydown", e => { if (e.key === "Enter") A.promptOk(); }); } }, 30); A.promptOk = () => { const v = document.getElementById("prompt-in").value; closeModal(); onOk(v); }; }

/* ---------- components ---------- */
function crest(c, size = 22) {
  if (!c) return ""; if (!c.nt && !c.guest) c = idSrc(c);
  if (c.crest) { if (c.crest.img) return `<img class="crest" src="${c.crest.img}" width="${size}" height="${Math.round(size * 1.15)}" style="object-fit:contain" alt="">`; return crestSvg({ text: c.short, ...c.crest }, size); }
  const [a, b] = c.colors; const v = hashStr(c.id) % 4; const h = Math.round(size * 1.15);
  const shape = "M20 1.5 L38 6.5 V22 C38 33.5 30.5 40.5 20 44.5 C9.5 40.5 2 33.5 2 22 V6.5 Z";
  const deco = v === 1 ? `<path d="M14 3.5 H26 V43 C24 44 22 44.3 20 44.5 C18 44.3 16 44 14 43 Z" fill="${b}" opacity=".9"/>` : v === 2 ? `<path d="M2 16 H38 V26 H2 Z" fill="${b}" opacity=".9"/>` : v === 3 ? `<path d="M2 6.5 L8 4.8 L38 36 C36.5 38.5 34.5 40 32.5 41.5 L2 12 Z" fill="${b}" opacity=".9"/>` : "";
  const tc = v === 0 ? b : (luma(a) > .6 ? "#1b1b1b" : "#fff");
  return `<svg class="crest" width="${size}" height="${h}" viewBox="0 0 40 46" aria-hidden="true"><path d="${shape}" fill="${a}"/>${deco}<path d="${shape}" fill="none" stroke="${luma(a) > .8 ? "#9aa3ab" : b}" stroke-width="2"/>${size >= 30 ? `<text x="20" y="${v === 2 ? 25 : 27}" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="11.5" fill="${v === 2 ? a : tc}" style="paint-order:stroke" stroke="${v === 0 ? "none" : (v === 2 ? "none" : a)}" stroke-width="${v === 0 ? 0 : 2.5}">${esc(c.short)}</text>` : ""}</svg>`;
}
function luma(hex) { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
const clink = (cOrId, opt = {}) => { const c = typeof cOrId === "string" ? anyClub(cOrId) : cOrId; if (c && c.nt) return `<span class="clubname"><span style="font-size:15px">${flagSvg(c.nat)}</span><span>${esc(c.name)}</span></span>`; if (c && c.guest) return `<span class="clubname">${crest(c, opt.size || 15)}<span>${esc(opt.short ? c.short : c.name)}</span> <span class="tiny muted">${flagSvg(c.nat)}</span></span>`; if (!c) return `<span class="muted">${opt.fallback || "Free agent"}</span>`; return `<button class="lk clubname" data-a="club" data-id="${c.id}">${crest(c, opt.size || 15)}<span>${esc(opt.short ? c.short : c.name)}</span></button>`; };
const plink = (p, opt = {}) => { if (!p) return "—"; return `<button class="lk" data-a="player" data-id="${p.id}">${esc(opt.short ? p.fn[0] + ". " + p.ln : pname(p))}</button>`; };
const slink = s => s ? `<button class="lk" data-a="staff" data-id="${s.id}">${esc(sname(s))}</button>` : "—";
const posChip = pos => `<span class="pos ${POS_GROUP[pos]}">${pos}</span>`;
const ovrCls = v => v >= 85 ? "o5" : v >= 75 ? "o4" : v >= 65 ? "o3" : v >= 55 ? "o2" : "o1";
const ovrSpan = v => `<span class="ovr ${ovrCls(v)}">${v}</span>`;
function starsFor(v) { const s = v >= 88 ? 5 : v >= 82 ? 4.5 : v >= 76 ? 4 : v >= 70 ? 3.5 : v >= 64 ? 3 : v >= 58 ? 2.5 : v >= 52 ? 2 : v >= 46 ? 1.5 : v >= 40 ? 1 : .5; return s; }
function starHtml(s) { let h = ""; for (let i = 1; i <= 5; i++) h += s >= i ? "★" : s >= i - .5 ? `<span class="half">★</span>` : `<span class="off">★</span>`; return `<span class="stars" title="${s} of 5 stars">${h}</span>`; }
const flag = code => { const n = NATIONALITIES[code]; if (!n) return ""; return `<span class="flag" title="${esc(n.name)}">${flagSvg(code)}</span>`; };
const formDots = arr => `<span class="form-dots">${(arr || []).map(r => `<i class="${r}">${r}</i>`).join("")}</span>`;
function meter(v, max = 100, cls = "") { const pct = clamp(v / max * 100, 0, 100); return `<div class="meter ${cls}"><i style="width:${pct}%"></i></div>`; }
function gauge(label, v, opt = {}) { const cls = v >= (opt.good ?? 60) ? "good" : v >= (opt.warn ?? 35) ? "" : v >= (opt.bad ?? 20) ? "warn" : "bad"; return `<div><div class="between small"><span class="ink2">${label}</span><span class="num" style="font-weight:600">${Math.round(v)}</span></div>${meter(v, 100, cls)}</div>`; }
function condCls(c) { return c >= 90 ? "good" : c >= 75 ? "" : c >= 60 ? "warn" : "bad"; }
function moraleWord(m) { return m >= 80 ? "Delighted" : m >= 65 ? "Content" : m >= 50 ? "Okay" : m >= 35 ? "Unsettled" : m >= 20 ? "Unhappy" : "Furious"; }
function moraleBadge(m) { const cls = m >= 65 ? "good" : m >= 45 ? "" : m >= 30 ? "warn" : "bad"; return `<span class="badge ${cls}">${moraleWord(m)}</span>`; }
function statusBadge(p) {
  const out = [];
  if (p.inj) out.push(`<span class="badge bad" title="${esc(p.inj.type)}">Injured ${p.inj.days <= 7 ? Math.ceil(p.inj.days) + "d" : Math.ceil(p.inj.days / 7) + "w"}</span>`);
  if (p.susp > 0) out.push(`<span class="badge warn">Banned ${p.susp}</span>`);
  if (p.listed) out.push(`<span class="badge info">Listed</span>`);
  if (regOn() && p.clubId && (p.squad === "first" || p.squad === "res") && !p.loan && G.clubs[p.clubId] && !isRegistered(p)) out.push(`<span class="badge bad" title="Not on the squad list — can't play in competitive games">Not registered</span>`);
  if (p.wantsOut) out.push(`<span class="badge bad">Wants out</span>`);
  if (p.loan) out.push(`<span class="badge">On loan</span>`);
  return out.join(" ");
}
function tabs(key, list, def, modal) { const cur = App.tabs[key] || def; return `<div class="tabs" role="tablist">${list.map(([v, l, cnt]) => `<button role="tab" class="${cur === v ? "on" : ""}" data-a="tab" data-t="${key}" data-v="${v}" ${modal ? 'data-m="1"' : ""}>${l}${cnt != null ? `<span class="cnt">${cnt}</span>` : ""}</button>`).join("")}</div>`; }
const curTab = (key, def) => App.tabs[key] || def;
function btnGroup(key, list, cur, act = "tab") { return `<div class="btn-group">${list.map(([v, l]) => `<button class="${cur === v ? "on" : ""}" data-a="${act}" data-t="${key}" data-v="${v}">${l}</button>`).join("")}</div>`; }

/* sortable table: cols [{k,t,f,s,cls,asc}] */
function table(key, cols, rows, opt = {}) {
  const st = App.sort[key] || opt.sort || {};
  let data = rows.slice();
  if (st.k) { const col = cols.find(c => c.k === st.k); if (col && col.s) data.sort((a, b) => { const x = col.s(a), y = col.s(b); return (x < y ? -1 : x > y ? 1 : 0) * (st.dir || -1); }); }
  if (opt.limit && data.length > opt.limit) data = data.slice(0, opt.limit);
  const th = cols.map(c => `<th class="${c.cls || ""} ${c.s ? "s" : ""} ${st.k === c.k ? "sorted" : ""}" ${c.s ? `data-a="sort" data-t="${key}" data-k="${c.k}" ${c.asc ? 'data-asc="1"' : ""} ${opt.modal ? 'data-m="1"' : ""}` : ""} ${c.title ? `title="${esc(c.title)}"` : ""}>${c.t}${st.k === c.k ? (st.dir > 0 ? " ↑" : " ↓") : ""}</th>`).join("");
  const tb = data.map(r => `<tr class="${opt.rowCls ? opt.rowCls(r) : ""}">${cols.map(c => `<td class="${c.cls || ""}">${c.f(r)}</td>`).join("")}</tr>`).join("");
  return `<div class="tw"><table class="t ${opt.compact ? "compact" : ""}"><thead><tr>${th}</tr></thead><tbody>${tb || `<tr><td colspan="${cols.length}" class="empty">${opt.empty || "Nothing to show."}</td></tr>`}</tbody></table></div>`;
}

/* ---------- scouting fog ---------- */
function scoutErr(c) { if (!c) return 0; const j = staffQ(c.id, ["Chief scout", "Scout"], 30); return clamp(Math.round((100 - j) / 12), 1, 7); }
function fogged(p) { const c = viewerClub(); return G.settings.fog && c && p.clubId !== c.id && !(p.loan && p.loan.from === c.id); }
function seenOvr(p) { if (!fogged(p)) return p.ovr; const e = scoutErr(viewerClub()); return clamp(Math.round(p.ovr + hnoise(p.id + App.clubId) * e), 1, 99); }
function seenPot(p) { if (!fogged(p)) return p.pot; const e = scoutErr(viewerClub()) * 1.6; return clamp(Math.round(p.pot + hnoise(p.id + "pot" + App.clubId) * e), seenOvr(p), 99); }
function seenAttr(p, k) { const v = p.a[k]; if (!fogged(p)) return Math.round(v); const e = scoutErr(viewerClub()); return clamp(Math.round(v + hnoise(p.id + k + App.clubId) * e * 1.4), 1, 99); }
const ovrCell = p => fogged(p) ? `<span class="ovr ${ovrCls(seenOvr(p))}" title="Scouted estimate">${seenOvr(p)}</span><span class="muted tiny">~</span>` : ovrSpan(p.ovr);
const potCell = p => starHtml(starsFor(seenPot(p)));

/* ---------- persistence ---------- */
let SAVE_T = null;
function autosave() { if (!G || !App.saveKey) return; clearTimeout(SAVE_T); SAVE_T = setTimeout(saveNow, 700); }
async function saveNow() {
  if (!G || !App.saveKey) return;
  const c = viewerClub();
  const rec = { key: App.saveKey, role: App.role, clubId: App.clubId, gmId: App.gmId, pinHash: App.pinHash, name: G.meta.leagueName, club: c ? c.name : null, season: G.cal.season, date: G.cal.date, simNo: G.meta.simNo, savedAt: new Date().toISOString(), lastExport: App.lastExport, lastExportSim: App.lastExportSim, online: App.online ? { id: App.online.id, role: App.online.role, name: App.online.name } : null, data: saveSafeG() };
  try { await DB.put("saves", App.saveKey, rec); } catch (e) { console.error(e); toast("Saving failed: " + e.message); }
}
/* the other half of a club the same GM runs (men's club + women's section) */
function siblingClub(c) { const o = c.women ? G.clubs[c.women] : c.parent ? G.clubs[c.parent] : null; return o && o.human && o.human === c.human ? o : null; }
A.switchTeam = d => { if (!G.clubs[d.id]) return; App.clubId = d.id; App.tabs = {}; App.filters = {}; render(); };
function humanClubs() { return Object.values(G.clubs).filter(c => c.human); }

