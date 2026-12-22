/* 28 UI JOBS (v18) — job interviews, the managers page (carousel) */
let IVW = null;
function openInterview(g, c, opt = {}) { IVW = { g, cid: c.id, qs: interviewQuestions(g, c), ans: {}, noFail: !!opt.noFail, verdict: null, onPass: opt.onPass, onFail: opt.onFail }; showModal(interviewWindow); }
function interviewWindow() {
  if (!IVW) return null; const c = G.clubs[IVW.cid]; const q = IVW.qs.find(x => !IVW.ans[x.id]); const V = IVW.verdict;
  const done = IVW.qs.filter(x => IVW.ans[x.id]).map(x => `<div style="margin-bottom:8px"><div class="tiny muted">${esc(x.q)}</div><div class="small"><span class="qt">${esc((x.opts.find(o => o[0] === IVW.ans[x.id]) || [])[1] || "")}</span></div></div>`).join("");
  let body;
  if (q) body = `${IVW.qs.indexOf(q) === 0 ? `<p class="small ink2" style="margin-top:0">The chairman and two board members sit across the table. Read the club before you answer — they know what they want.</p>` : ""}${done}
    <div class="note info small" style="margin-bottom:10px"><b>${esc(q.q)}</b></div><div class="stack">${q.opts.map(([k, l]) => `<button class="btn" style="justify-content:flex-start;text-align:left;width:100%;white-space:normal;height:auto;line-height:1.35;padding-top:8px;padding-bottom:8px" data-a="ivwA" data-q="${q.id}" data-k="${k}"><span class="qt">${esc(l)}</span></button>`).join("")}</div>
    <p class="tiny muted" style="margin:10px 0 0"><span>Their vision:</span> ${visionOf(c).items.map(it => esc(VISIONS[it.k].label)).join(" · ")} · <span>Objective:</span> ${esc(c.objectives ? c.objectives.label : "—")}</p>`;
  else body = `${done}<div class="note ${V.pass ? "good" : "bad"}">${V.pass ? (V.score >= V.of - 1 ? "The board loved what they heard. They want to talk about a contract." : "The board was convinced. They want to talk about a contract.") : V.rival ? `<span>The board has chosen another candidate:</span> <b>${esc(sname(V.rival))}</b>.` : "The board has decided to go in another direction."}</div>`;
  return { title: `<h2>Job interview · ${esc(c.name)}</h2>`, sub: `<span>${esc(ROLES[roleOf(IVW.g)])}</span> · <span>${esc(divOf(c).name)}</span> · <span>reputation</span> ${c.rep}`, size: "narrow", body,
    foot: q ? `<div class="sp" style="flex:1"></div><button class="btn" data-a="close">Withdraw</button>` : V.pass ? `<div class="sp" style="flex:1"></div><button class="btn pri" data-a="ivwNext">Start contract talks</button>` : `<div class="sp" style="flex:1"></div><button class="btn" data-a="close">Close</button>` };
}
A.ivwA = d => {
  if (!IVW || IVW.ans[d.q]) return; IVW.ans[d.q] = d.k;
  if (!IVW.qs.some(x => !IVW.ans[x.id])) {
    const c = G.clubs[IVW.cid]; IVW.verdict = interviewVerdict(IVW.g, c, IVW);
    if (!IVW.verdict.pass) { if (c.vacancy && IVW.verdict.rival) aiAppoint(c, IVW.verdict.rival); if (IVW.onFail) IVW.onFail(); touch(); }
  }
  refreshModal();
};
A.ivwNext = () => { const I = IVW; IVW = null; closeModal(); if (I && I.onPass) I.onPass(I.verdict.boost); };

/* ---------- managers page ---------- */
VIEWS.managers = () => {
  const c0 = viewerClub(); const divId = App.filters.mgDiv || (c0 ? c0.divId : Object.keys(G.divisions)[0]); const d = G.divisions[divId];
  const clubs = d.clubIds.map(id => G.clubs[id]).filter(Boolean);
  const rows = clubs.map(c => { const hc = headCoach(c); const g = c.human && G.gms[c.human]; const r = hc && !hc.human ? recOf(hc) : g && g.career ? g.career : null;
    return { c, hc, g, r, since: hc && hc.since ? hc.since : null, board: c.board }; }).sort((a, b) => (standingsCached(divId).findIndex(r => r.id === a.c.id)) - (standingsCached(divId).findIndex(r => r.id === b.c.id)));
  const me = meG(); const vac = Object.values(G.clubs).filter(c => c.vacancy && !c.human && gOf(c) === "m").sort((a, b) => b.rep - a.rep);
  const canApply = c => me && roleOf(me) !== "gm" && myOwnCareer() && (!me.prestige || c.rep <= repCap(me.prestige.score) + 4) && me.clubId !== c.id;
  return `<div class="page-h"><div><h1>Managers</h1><div class="sub">Who coaches where — and whose seat is getting hot.</div></div>${divPicker("mgDiv", divId)}</div>
  <div class="cols c21">
    <section class="panel">${table("mgrs", [
      { k: "c", t: "Club", f: x => clink(x.c, { size: 16 }) },
      { k: "m", t: "Manager", f: x => x.hc ? `${x.hc.human ? `<b>${esc(sname(x.hc))}</b> <span class="badge acc">You</span>` : `${flag(x.hc.nat)} ${esc(sname(x.hc))}`}${x.hc.caretaker ? ' <span class="badge">Caretaker</span>' : ""}` : '<span class="muted">Vacant</span>' },
      { k: "r", t: "Record", cls: "num", f: x => x.r ? `${x.r.w}-${x.r.d}-${x.r.l}` : "–" },
      { k: "t", t: "Trophies", cls: "num", f: x => x.r ? (x.r.tr || x.r.trophies || []).length : 0 },
      { k: "q", t: "Rating", cls: "num", f: x => x.hc && !x.hc.human ? Math.round(hcRating(x.hc)) : "–" },
      { k: "b", t: "Board", f: x => x.c.human ? meter(x.board, 100) : x.board < 35 && x.hc && !x.hc.caretaker ? '<span class="badge bad">Hot seat</span>' : meter(x.board, 100, x.board < 45 ? "warn" : "good") }
    ], rows)}</section>
    <div class="stack">
      <section class="panel"><div class="panel-h"><h3>Vacancies</h3><span class="small muted">${vac.length}</span></div>${vac.length ? `<div class="list">${vac.slice(0, 12).map(c => `<div class="li"><div>${clink(c, { size: 16 })}<div class="tiny muted">${esc(divOf(c).name)} · <span>reputation</span> ${c.rep} · <span>until</span> ${D.fmtShort(c.vacancy.until)}</div></div>${canApply(c) ? `<button class="btn sm" data-a="careerJoin" data-id="${c.id}">Apply</button>` : ""}</div>`).join("")}</div>` : '<div class="empty small">No open coaching jobs right now.</div>'}</section>
      <section class="panel"><div class="panel-h"><h3>Recent moves</h3></div>${(G.carousel || []).length ? `<div class="list">${G.carousel.slice(0, 18).map(x => `<div class="li"><span class="small">${x.t === "hire" ? '<span class="badge good">Appointed</span>' : x.t === "poach" ? '<span class="badge info">Poached</span>' : '<span class="badge bad">Sacked</span>'} ${esc(x.sn)} <span class="muted">·</span> ${G.clubs[x.cid] ? clink(x.cid, { size: 14 }) : esc(x.cn)}</span><span class="tiny muted">${D.fmtShort(x.d)}</span></div>`).join("")}</div>` : '<div class="empty small">No changes yet this season.</div>'}</section>
    </div></div>`;
};
const myOwnCareer = () => App.role === "solo" || (App.gmId && G.gms[App.gmId]);

/* ---------- national team ---------- */
function ntPool(nat) {
  const pool = Object.values(G.players).filter(p => ntNatOf(p.nat) === nat && p.clubId && gOf(p) === "m" && age(p) >= 17).sort((a, b) => b.ovr - a.ovr).slice(0, 45);
  const fill = Object.values(G.ntpl || {}).filter(p => p.nat === nat).sort((a, b) => b.ovr - a.ovr).slice(0, 25);
  return pool.concat(fill).sort((a, b) => b.ovr - a.ovr);
}
VIEWS.national = () => {
  const g = meG(); if (!g || !g.nt) return `<div class="page-h"><div><h1>National team</h1></div></div><div class="empty">You don't coach a national team. Offers come at the end of a season once your reputation is high enough.</div>`;
  const nat = g.nt; const nt = ntClub(nat); if (!nt.players || !nt.players.length) pickNationalSquad(nat);
  const sel = new Set(nt.manual || nt.players || []); const pool = ntPool(nat); const r = g.ntRec || { w: 0, d: 0, l: 0 };
  const rank = Object.values(G.ntc || {}).sort((a, b) => b.elo - a.elo).indexOf(nt) + 1;
  const fx = G.fixtures.filter(f => f.comp === "N" && (f.h === nt.id || f.a === nt.id)); const next = fx.filter(f => !f.played).slice(0, 4), past = fx.filter(f => f.played).slice(-6).reverse();
  return `<div class="page-h"><div><h1>${flagSvg(nat)} ${esc(nt.name)}</h1><div class="sub"><span>National coach</span> · <span>world ranking</span> ${rank} · ${r.w}-${r.d}-${r.l}</div></div><button class="btn bad" data-a="ntResign">Resign</button></div>
  <div class="cols c21">
    <section class="panel"><div class="panel-h"><h3>Squad <span class="muted small">(${sel.size}/23)</span></h3>${nt.manual ? `<button class="btn sm" data-a="ntAuto">Let my assistant pick</button>` : '<span class="badge">Picked by your assistant</span>'}</div>
      ${table("ntsq", [
        { k: "x", t: "", f: p => `<input type="checkbox" data-c="ntPick" data-id="${p.id}" ${sel.has(p.id) ? "checked" : ""}>` },
        { k: "n", t: "Player", f: p => G.players[p.id] ? plink(p) : esc(pname(p)) },
        { k: "p", t: "Pos", f: p => posChip(p.pos) },
        { k: "a", t: "Age", cls: "num", f: p => age(p) },
        { k: "c", t: "Club", f: p => p.clubId && G.clubs[p.clubId] ? clink(p.clubId, { size: 14 }) : '<span class="muted small">Home-based</span>' },
        { k: "o", t: "Rating", cls: "num", f: p => p.ovr },
        { k: "cp", t: "Caps", cls: "num", f: p => p.caps || 0 }
      ], pool)}
      <p class="tiny muted" style="margin:8px 0 0">Pick 18 to 23 players. Injured players are left out on match day automatically.</p></section>
    <div class="stack">
      <section class="panel"><div class="panel-h"><h3>Tactics</h3></div><div class="form">
        <label class="f">Formation<select data-c="ntForm">${Object.keys(FORMATIONS).map(k => `<option ${nt.formation === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
        <label class="f">Style<select data-c="ntStyle">${Object.keys(STYLES).map(k => `<option ${nt.style === k ? "selected" : ""}>${esc(k)}</option>`).join("")}</select></label></div></section>
      <section class="panel"><div class="panel-h"><h3>Coming up</h3></div>${next.length ? `<div class="list">${next.map(f => `<div class="li">${fixtureLine(f)}</div>`).join("")}</div>` : '<div class="empty small">No internationals scheduled.</div>'}</section>
      <section class="panel"><div class="panel-h"><h3>Results</h3></div>${past.length ? `<div class="list">${past.map(f => `<div class="li">${fixtureLine(f)}</div>`).join("")}</div>` : '<div class="empty small">No matches yet.</div>'}</section>
    </div></div>`;
};
C.ntPick = el => { const g = meG(); const nt = ntClub(g.nt); const cur = new Set(nt.manual || nt.players || []); if (el.checked) { if (cur.size >= 23) { toast("The squad is full (23)"); el.checked = false; return; } cur.add(el.dataset.id); } else cur.delete(el.dataset.id); nt.manual = [...cur]; touch(); rerender(); };
A.ntAuto = () => { const g = meG(); const nt = ntClub(g.nt); nt.manual = null; pickNationalSquad(g.nt); touch(); rerender(); };
C.ntForm = el => { const nt = ntClub(meG().nt); nt.formation = el.value; touch(); toast("Formation saved"); };
C.ntStyle = el => { const nt = ntClub(meG().nt); nt.style = el.value; touch(); toast("Style saved"); };
A.ntResign = () => { const g = meG(); confirmBox("Resign as national coach?", "You give up the national team job. Your club job is not affected.", "Resign", () => { ntLeave(g, "resigned"); touch(); go("career"); }); };
A.ntTake = d => { const g = meG(); ntTake(g, d.v); touch(); toast("You are the new national coach"); go("national"); };
A.ntDecline = d => { const g = meG(); g.ntOffers = (g.ntOffers || []).filter(x => x.nat !== d.v); touch(); rerender(); };
function ntOffersPanel(g) {
  const o = (g.ntOffers || []); if (!o.length && !g.nt) return "";
  if (g.nt) return `<section class="panel" style="margin-top:14px"><div class="between"><span class="small">${flagSvg(g.nt)} <b>${esc(ntClub(g.nt).name)}</b> <span class="muted">· <span>National coach</span></span></span><a class="btn sm" href="#/national">National team</a></div></section>`;
  return `<section class="panel" style="margin-top:14px"><div class="panel-h"><h3>National team offers</h3></div><div class="list">${o.map(x => `<div class="li"><span class="small">${flagSvg(x.nat)} <b>${esc(NATIONALITIES[x.nat].name)}</b> <span class="muted">· <span>world ranking</span> ${Object.values(G.ntc || {}).sort((a, b) => b.elo - a.elo).findIndex(n => n.nat === x.nat) + 1 || "–"}</span></span><span><button class="btn sm pri" data-a="ntTake" data-v="${x.nat}">Accept</button> <button class="btn sm ghost" data-a="ntDecline" data-v="${x.nat}">Decline</button></span></div>`).join("")}</div>
    <p class="tiny muted" style="margin:8px 0 0">You coach the national team alongside your club job: pick the squad and tactics for the international windows.</p></section>`;
}

/* ---------- hall of fame ---------- */
const HOF_KEY = "fgm6_hof_v1";
function hofLoad() { try { return JSON.parse(localStorage.getItem(HOF_KEY) || "{}") || {}; } catch (e) { return {}; } }
/* remember your own career in this browser, across all saves */
function hofSync() {
  try {
    const g = App.gmId && G.gms[App.gmId]; if (!g || !g.career || App.role === "commissioner" && !g.local) return;
    const C = g.career; const all = hofLoad(); const key = (App.saveKey || G.meta.leagueName) + ":" + g.id;
    const e = { name: g.name, league: G.meta.leagueName, role: roleOf(g), prestige: !!g.prestige, seasons: C.seasons, w: C.w, d: C.d, l: C.l, trophies: (C.trophies || []).map(t => ({ name: t.name, club: t.club, s: t.s })), peak: g.prestige ? Math.round(g.prestige.peak || g.prestige.score) : 0, clubs: (C.clubs || []).map(x => x.name), season: G.cal.season, at: Date.now() };
    e.legacy = legacyOf(e); all[key] = e; localStorage.setItem(HOF_KEY, JSON.stringify(all));
  } catch (err) { console.warn("hof", err); }
}
function hofMineHtml() {
  const list = Object.values(hofLoad()).sort((a, b) => b.legacy - a.legacy);
  if (!list.length) return '<div class="empty small">No careers recorded yet. Your record is saved here after every sim.</div>';
  return table("hofme", [
    { k: "i", t: "#", cls: "num", f: x => list.indexOf(x) + 1 },
    { k: "n", t: "Manager", f: x => `<b>${esc(x.name)}</b>${x.prestige ? ' <span class="badge acc">Prestige</span>' : ""}<div class="tiny muted">${esc(x.league)} · ${esc(ROLES[x.role] || "")}</div>` },
    { k: "s", t: "Seasons", cls: "num", f: x => x.seasons },
    { k: "r", t: "Record", cls: "num", f: x => `${x.w}-${x.d}-${x.l}` },
    { k: "t", t: "Trophies", f: x => x.trophies.length ? `<b>${x.trophies.length}</b> <span class="tiny muted">${esc(x.trophies.slice(-2).map(t => t.name).join(", "))}</span>` : "–" },
    { k: "p", t: "Peak prestige", cls: "num", f: x => x.peak || "–" },
    { k: "l", t: "Legacy", cls: "num", f: x => `<b>${x.legacy}</b>` }
  ], list);
}
VIEWS.hof = () => {
  hofSync(); const hof = hallOfFame().slice(0, 30);
  return `<div class="page-h"><div><h1>Hall of fame</h1><div class="sub">Legacy counts trophies (the bigger, the more), wins, seasons in the job and peak prestige.</div></div></div>
  <section class="panel"><div class="panel-h"><h3>Greatest managers in this league</h3></div>${table("hofl", [
    { k: "i", t: "#", cls: "num", f: x => hof.indexOf(x) + 1 },
    { k: "n", t: "Manager", f: x => `${x.nat ? flag(x.nat) + " " : ""}${x.human ? `<b>${esc(x.name)}</b> <span class="badge acc">Human</span>` : esc(x.name)}` },
    { k: "s", t: "Seasons", cls: "num", f: x => x.seasons },
    { k: "r", t: "Record", cls: "num", f: x => `${x.w}-${x.d}-${x.l}` },
    { k: "t", t: "Trophies", f: x => x.trophies.length ? `<b>${x.trophies.length}</b> <span class="tiny muted">${esc(x.trophies.slice(-2).map(t => t.name).join(", "))}</span>` : "–" },
    { k: "l", t: "Legacy", cls: "num", f: x => `<b>${x.legacy}</b>` }
  ], hof)}</section>
  <section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Your careers</h3><span class="small muted">All saves in this browser</span></div>${hofMineHtml()}</section>`;
};
A.hofHome = () => showModal(() => ({ title: "<h2>Hall of fame</h2>", sub: "Your careers in this browser, ranked by legacy", size: "wide", body: hofMineHtml(), foot: `<div class="sp" style="flex:1"></div><button class="btn" data-a="close">Close</button>` }));

