/* =====================================================================
   10 UI — club screens: office, inbox, squad, player window, tactics,
   training, fixtures & match reports, orders
   ===================================================================== */

/* ---------- Office ---------- */
VIEWS.office = () => {
  const c = viewerClub(); if (!c) return VIEWS.news();
  const t = standingsCached(c.divId); const row = t.find(r => r.id === c.id) || { pos: "–", pts: 0, p: 0 };
  const obj = c.objectives || {};
  const inSlot = fixtureInSlot(c.id, G.cal.date);
  const upcoming = G.fixtures.filter(f => !f.played && (f.h === c.id || f.a === c.id)).slice(0, 5);
  const lastRes = G.fixtures.filter(f => f.played && (f.h === c.id || f.a === c.id)).slice(-1)[0];
  const awaiting = Object.values(G.offers).filter(o => awaitingClub(o) === c.id);
  const inbox = inboxFor(c).slice(0, 6);
  const hc = headCoach(c);
  const news = G.news.filter(n => n.clubs.includes(c.id)).slice(0, 5);
  const alerts = [];
  const inj = clubPlayers(c.id, "first").filter(p => p.inj); if (inj.length) alerts.push(`<b>${inj.length} injured:</b> ${inj.slice(0, 4).map(p => plink(p, { short: 1 })).join(", ")}${inj.length > 4 ? "…" : ""}`);
  const sus = clubPlayers(c.id, "first").filter(p => p.susp > 0); if (sus.length) alerts.push(`<b>Suspended:</b> ${sus.map(p => plink(p, { short: 1 })).join(", ")}`);
  if (awaiting.length) alerts.push(`<b>${plural(awaiting.length, "transfer offer")} waiting for your answer.</b> <a class="lk" href="#/transfers">Respond</a>`);
  if (c.coachRequest) alerts.push(`<span class="between" style="flex-wrap:wrap;gap:8px"><span><b>Coach request:</b> a ${posLong(c.coachRequest.pos).toLowerCase()} (${c.coachRequest.pos}) rated ${c.coachRequest.minOvr}+ before ${D.fmtShort(c.coachRequest.until)}.</span>${myClubActs() ? `<button class="btn sm" data-a="searchFor" data-pos="${c.coachRequest.pos}" data-min="${c.coachRequest.minOvr}" data-coach="1">Search for a player</button>` : ""}</span>`);
  if (c.sponsorOffers.length) alerts.push(`<b>Sponsor offers waiting</b> — choose before 31 Aug. <a class="lk" href="#/sponsors">Sponsors</a>`);
  if (App.online && tradesMyTurn().length) alerts.push(`<b>${plural(tradesMyTurn().length, "transfer offer")} from other GMs waiting for you.</b> <button class="lk" data-a="goTab" data-r="transfers" data-k="tr" data-v="gm">Answer</button>`);
  if (App.online && App.online.role === "gm" && nextSimNote()) alerts.push(nextSimNote());
  if (App.online && boardUnread()) alerts.push(`<b>New messages on the league board.</b> <a class="lk" href="#/board">Read</a>`);
  if ((c.cases || []).length) alerts.push(`<b>${plural(c.cases.length, "discipline case")} waiting for your decision.</b> <button class="lk" data-a="goTab" data-r="contracts" data-k="ct" data-v="disc">Decide</button>`);
  if (regOn() && regWindow()) { const unreg = clubPlayers(c.id, "first").filter(p => !p.loan && !isRegistered(p, c)); if (unreg.length) alerts.push(`<b>${plural(unreg.length, "player")} not registered:</b> ${unreg.slice(0, 4).map(p => plink(p, { short: 1 })).join(", ")} <span>— they can't play.</span> <button class="lk" data-a="goTab" data-r="squad" data-k="squadView" data-v="register">Registration</button>`); }
  { const cl = clubClashes(c.id); if (cl.length) alerts.push(`<b>Fixture clash:</b> <span>two matches on ${D.fmt(cl[0].d)} (${esc(cl[0].a)} and ${esc(cl[0].b)}).</span>`); const cg = congestionFor(c.id); if (cg.length && D.diff(G.cal.date, cg[0]) <= 14) alerts.push(`<b>Busy week ahead:</b> <span>three matches in eight days from ${D.fmt(cg[0])}. Think about rotation and the training load.</span>`); }
  if ((App.role === "commissioner" || App.role === "solo") && (G.schedIssues || []).length && G.cal.phase !== "postseason") alerts.push(`<b>Schedule problems:</b> <span>${esc(G.schedIssues[0])}${G.schedIssues.length > 1 ? ` (+${G.schedIssues.length - 1} more)` : ""}</span> <button class="lk" data-a="goTab" data-r="editor" data-k="ed" data-v="rules">Season formats</button>`);
  if (campWindow(G.cal.date) && c.campSeason !== G.cal.season && !c.orders.some(o => o.t === "camp")) alerts.push(`<b>Pre-season:</b> <span>choose a training camp or a tour.</span> <a class="lk" href="#/training">Training</a>`);
  const exp = clubPlayers(c.id, "first").filter(p => contractYears(p) <= 1 && D.m(G.cal.date) >= 1 && D.m(G.cal.date) <= 6); if (exp.length) alerts.push(`<b>${plural(exp.length, "contract")} expiring 30 June.</b> <a class="lk" href="#/contracts">Contracts</a>`);
  if (wageBill(c.id) > c.budget.wage) alerts.push(`<b>Over the wage budget</b> by ${fmtWage(wageBill(c.id) - c.budget.wage)}.`);
  alerts.push(...deputyAlerts(c));
  try { alerts.push(...worldAlerts(c)); } catch (e) { console.warn(e); }
  if (G.meta.jobless && G.gms[G.meta.jobless] && G.gms[G.meta.jobless].clubId === null) alerts.push(`<b>You have been dismissed.</b> <button class="lk" data-a="jobs">See job offers</button>`);
  const slotBox = inSlot ? (() => { const home = inSlot.h === c.id; const opp = anyClub(home ? inSlot.a : inSlot.h); const ot = inSlot.comp === "L" ? standingsCached(opp.divId).find(r => r.id === opp.id) : null;
      return `<div class="fx" style="margin:6px 0 12px"><div class="h">${clink(home ? c : opp, { size: 22 })}</div><div class="score num">vs</div><div class="a">${clink(home ? opp : c, { size: 22 })}</div></div>
      <div class="small muted" style="text-align:center">${esc(compName(inSlot))}${ot ? ` · ${esc(opp.name)} are ${ord(ot.pos)}, form ${formDots(ot.form)}` : ""}</div>`; })()
    : `<p class="muted">No match in this sim — ${isMidweek(G.cal.date) ? "a midweek" : "a weekend"} for training and business.</p>`;
  return `
  <div class="page-h"><div><h1>${esc(c.name)}</h1><div class="sub">${esc(divOf(c).name)} · ${esc(natOf(c).name)} · ${seasonLabel(G.cal.season)}</div></div>
    <div class="row">${myClubActs() ? `<a class="btn" href="#/tactics">Tactics & coach</a><a class="btn" href="#/transfers">Transfers</a>` : ""}</div></div>
  <div class="kpis" style="margin-bottom:14px">
    <div class="kpi"><div class="v">${row.p ? ord(row.pos) : "–"}</div><div class="l">League position</div><div class="d ${row.p && row.pos <= (obj.target || 99) ? "good" : row.p ? "bad" : "muted"}">Target: ${esc(obj.label || "")}</div></div>
    <div class="kpi"><div class="v">${row.pts}</div><div class="l">Points from ${row.p}</div><div class="d">${formDots(c.form.slice(-5))}</div></div>
    <div class="kpi"><div class="v">${fmtMoney(c.cash)}</div><div class="l">Bank balance</div><div class="d muted">Transfers ${fmtMoney(c.budget.transfer)}</div></div>
    <div class="kpi"><div class="v">${Math.round(c.board)}</div><div class="l">Board confidence</div><div class="d">${meter(c.board, 100, c.board < 35 ? "bad" : c.board < 55 ? "warn" : "good")}</div></div>
    <div class="kpi"><div class="v">${Math.round(c.mood)}</div><div class="l">Fan mood</div><div class="d">${meter(c.mood, 100, c.mood < 35 ? "bad" : c.mood < 55 ? "warn" : "good")}</div></div>
    <div class="kpi"><div class="v">${hc ? Math.round(c.coachRel) : "–"}</div><div class="l">Coach relationship</div><div class="d">${hc ? meter(c.coachRel, 100, c.coachRel < 30 ? "bad" : c.coachRel < 50 ? "warn" : "good") : '<span class="bad">No head coach</span>'}</div></div>
  </div>
  <div class="cols c21">
    <div class="stack">
      <section class="panel"><div class="panel-h"><h2>This sim</h2><span class="muted small">${slotLabel(G.cal.date)}</span></div>
        ${slotBox}
        <div class="list small" style="margin-top:8px">
          ${(() => { const fx = fixtureInSlot(c.id, G.cal.date); const r = fx && refOf(fx.ref); if (!r) return ""; const v = r.vs[c.id]; return `<div class="li"><span class="ink2">Referee</span><span>${rlink(r)} <span class="badge">${esc(REF_TRAITS[r.trait].label)}</span>${v && v[0] + v[1] + v[2] ? ` <span class="tiny muted">our record ${v[0]}-${v[1]}-${v[2]}</span>` : ""}</span></div>`; })()}
          <div class="li"><span class="ink2">Training</span><span>${c.human && c.control.training === "gm" && c.training.focus !== "coach" ? esc(TRAINING_FOCUS[c.training.focus].label) + " (your plan)" : esc(TRAINING_FOCUS[coachTrainingChoice(c, G.cal.date)].label) + " (coach)"}</span></div>
          <div class="li"><span class="ink2">Team selection</span><span>${c.control.lineup === "gm" ? "Your XI" : "Coach picks"} · ${c.control.tactics === "gm" ? esc(c.tactics.formation) + " (yours)" : esc(coachFormation(c)) + " (coach)"}</span></div>
          <div class="li"><span class="ink2">Pending orders</span><span>${c.orders.length ? `<a class="lk" href="#/orders">${plural(c.orders.length, "order")}</a>` : '<span class="muted">None</span>'}</span></div>
          <div class="li"><span class="ink2">Transfer window</span><span>${esc(windowLabel(G.cal.date))}</span></div>
          ${playerCoaches(c) && App.role === "solo" ? `<div class="li"><span class="ink2">Live match</span><span>${PREFS.live !== false ? "On" : "Off"} <button class="lk" data-a="liveToggle">${PREFS.live !== false ? "Turn off" : "Turn on"}</button></span></div>` : ""}
        </div></section>
      ${womenPanel(c)}
      ${pressPanel(c)}
      ${todoPanel(c)}
      ${alerts.length ? `<section class="panel"><div class="panel-h"><h2>Needs attention</h2></div><div class="list small">${alerts.map(a => `<div class="li"><span>${a}</span></div>`).join("")}</div></section>` : ""}
      ${lastRes ? `<section class="panel"><div class="panel-h"><h2>Last result</h2><button class="lk small" data-a="match" data-id="${lastRes.id}">Match report</button></div>${fixtureRow(lastRes, c.id, true)}</section>` : ""}
      <section class="panel"><div class="panel-h"><h2>In the papers</h2><a class="lk small" href="#/news">Newspaper</a></div>
        ${news.length ? news.map(n => `<div class="brief" data-a="article" data-id="${n.id}"><span class="d">${D.fmtShort(n.d)}</span>${esc(n.h)}</div>`).join("") : '<div class="empty">No coverage yet.</div>'}</section>
      ${ownerPanel(c)}
    </div>
    <div class="stack">
      <section class="panel"><div class="panel-h"><h3>${esc(divOf(c).name)}</h3><a class="lk small" href="#/standings">Full table</a></div>${miniTable(c.divId, c.id)}</section>
      <section class="panel"><div class="panel-h"><h3>Inbox</h3><a class="lk small" href="#/inbox">Open</a></div>
        ${inbox.length ? `<div class="list">${inbox.map(m => `<div class="li" style="cursor:pointer" data-a="msg" data-id="${m.id}"><div><div class="small" style="font-weight:${m.read ? 400 : 600}">${esc(m.subj)}</div><div class="tiny muted">${esc(m.from)} · ${D.fmtShort(m.d)}</div></div></div>`).join("")}</div>` : '<div class="empty">Nothing new.</div>'}</section>
      <section class="panel"><div class="panel-h"><h3>Coming up</h3><a class="lk small" href="#/fixtures">All fixtures</a></div>
        <div class="list small">${upcoming.map(f => `<div class="li"><span>${D.day(f.date)} ${D.fmtShort(f.date)}</span><span>${f.h === c.id ? "vs" : "at"} ${clink(f.h === c.id ? f.a : f.h, { short: 0 })}</span><span class="muted tiny">${f.comp === "L" ? "League" : f.comp === "C" ? "Cup" : "Friendly"}</span></div>`).join("") || '<div class="empty">Season finished.</div>'}</div></section>
      ${visionPanel(c)}
      ${dressingPanel(c)}
    </div>
  </div>`;
};
function miniTable(divId, hl) {
  const t = standingsCached(divId); const i = Math.max(0, t.findIndex(r => r.id === hl));
  const from = clamp(i - 3, 0, Math.max(0, t.length - 7)); const rows = t.slice(from, from + 7);
  return `<table class="t compact"><thead><tr><th>#</th><th>Club</th><th class="num">P</th><th class="num">GD</th><th class="num">Pts</th></tr></thead><tbody>${rows.map(r => `<tr class="${r.id === hl ? "me" : ""}"><td class="num">${r.pos}</td><td>${clink(r.id)}</td><td class="num">${r.p}</td><td class="num">${r.gd > 0 ? "+" : ""}${r.gd}</td><td class="num"><b>${r.pts}</b></td></tr>`).join("")}</tbody></table>`;
}
function fixtureRow(f, forClub, big) {
  const res = f.res; const scoreTxt = f.played ? `${res.hg}–${res.ag}${res.pens ? `<div class="tiny muted">${res.pens[0]}–${res.pens[1]} pens</div>` : res.et ? '<div class="tiny muted">aet</div>' : ""}` : "vs";
  const out = f.played && forClub ? (res.winner === forClub ? "W" : res.winner ? "L" : "D") : "";
  return `<div class="fx"><div class="h">${clink(f.h, { size: big ? 22 : 15 })}</div><button class="score num ${out ? "res-" + out : ""} ${big ? "" : ""}" data-a="${f.played ? "match" : ""}" data-id="${f.id}" style="cursor:${f.played ? "pointer" : "default"}">${scoreTxt}</button><div class="a">${clink(f.a, { size: big ? 22 : 15 })}</div></div><div class="small muted" style="text-align:center;margin-top:6px">${esc(compName(f))} · ${D.day(f.date)} ${D.fmt(f.date)}</div>`;
}
A.jobs = () => showModal(() => { const offers = jobOffers(); return { title: "<h2>Job offers</h2>", sub: "These boards would like to talk to you.", body: offers.length ? `<div class="list">${offers.map(c => `<div class="li"><div>${clink(c, { size: 18 })}<div class="tiny muted">${esc(divOf(c).name)} · board confidence in current regime ${Math.round(c.board)}%</div></div><button class="btn sm pri" data-a="takeJob" data-id="${c.id}">Take the job</button></div>`).join("")}</div>` : '<div class="empty">No offers right now. Keep simming — a vacancy will open.</div>' }; });
A.takeJob = d => { const gm = G.gms[G.meta.jobless]; const c = G.clubs[d.id]; if (!gm || !c) return; closeModal();
  openInterview(gm, c, { onPass: boost => openConTalks(gm, c, { boost, onSign: t => { takeJob(d.id); negApply(gm, c, t); App.clubId = d.id; touch(); toast("Welcome to " + c.name); go("office"); }, onOff: () => { (gm.noTalk = gm.noTalk || {})[c.id] = G.cal.season; touch(); } }), onFail: () => { (gm.noTalk = gm.noTalk || {})[c.id] = G.cal.season; touch(); } }); };

/* ---------- Inbox ---------- */
VIEWS.inbox = (id) => {
  const c = viewerClub(); const box = inboxFor(c); const two = inboxTeams(c).length > 1;
  const f = App.filters.inbox || "all";
  const types = { all: "All", offer: "Transfers", contract: "Contracts", coach: "Coach", board: "Board", medical: "Medical", youth: "Youth", staff: "Staff", finance: "Finance", transfer: "Deals" };
  const list = box.filter(m => f === "all" || m.type === f);
  const cur = id ? box.find(m => m.id === id) : null;
  if (cur && !cur.read) { cur.read = true; autosave(); setTimeout(renderSide, 0); }
  return `<div class="page-h"><div><h1>Inbox</h1><div class="sub">${box.filter(m => !m.read).length} unread</div></div><div class="row"><select data-c="inboxFilter" style="width:auto">${Object.entries(types).map(([k, l]) => `<option value="${k}" ${k === f ? "selected" : ""}>${l}</option>`).join("")}</select><button class="btn" data-a="readAll">Mark all read</button></div></div>
  <div class="cols c12">
    <section class="panel" style="padding:6px 0;max-height:75vh;overflow:auto">${list.length ? list.map(m => `<a href="#/inbox/${m.id}" style="display:block;padding:9px 14px;border-bottom:1px solid var(--line-2);${cur && cur.id === m.id ? "background:var(--accent-soft)" : ""}"><div class="between"><span class="small" style="font-weight:${m.read ? 400 : 600}">${esc(m.subj)}</span><span class="tiny muted">${D.fmtShort(m.d)}</span></div><div class="tiny muted">${two ? `<span class="badge ${INBOX_TEAM.get(m) === "f" ? "info" : ""}" style="margin-right:4px">${INBOX_TEAM.get(m) === "f" ? "Women" : "Men"}</span>` : ""}${esc(m.from)}</div></a>`).join("") : '<div class="empty">No messages.</div>'}</section>
    <section class="panel">${cur ? `<div class="muted small">${esc(cur.from)} · ${D.fmt(cur.d)}</div><h2 style="margin:4px 0 12px">${esc(cur.subj)}</h2><div style="white-space:pre-wrap;line-height:1.6">${esc(cur.body)}</div>${cur.link ? `<div style="margin-top:14px">${cur.link.kind === "player" ? `<button class="btn" data-a="player" data-id="${cur.link.id}">Open player</button>` : cur.link.kind === "offer" ? `<a class="btn" href="#/transfers">Go to transfers</a>` : cur.link.kind === "ref" ? `<button class="btn" data-a="ref" data-id="${cur.link.id}">Open referee</button>` : cur.link.kind === "case" ? caseInbox(cur.link) : ""}</div>` : ""}` : '<div class="empty">Select a message.</div>'}</section>
  </div>`;
};
C.inboxFilter = el => { App.filters.inbox = el.value; rerender(); };
A.readAll = () => { inboxFor(viewerClub()).forEach(m => m.read = true); touch(); rerender(); };
A.msg = d => go("inbox", d.id);

A.shirtNo = d => { const p = G.players[d.id]; promptBox("Shirt number", `New shirt number for ${esc(pname(p))} (1–99)`, v => { const n = Math.round(+v); if (!(n >= 1 && n <= 99)) { toast("Pick a number from 1 to 99"); return; } const o = setShirtNumber(p, n); touch(); toast(o ? `${pname(p)} takes no. ${n}; ${pname(o)} gets ${o.num || "a new number"}` : `${pname(p)} now wears no. ${n}`); rerender(); }, { type: "number", value: p.num || "", ok: "Change" }); };
/* ---------- Ownership ---------- */
function ownerPanel(c) {
  const o = ownerOf(c); const t = OWNER_TYPES[o.type];
  return `<section class="panel"><div class="panel-h"><h3>Ownership</h3><span class="badge">${esc(t.label)}</span></div>
    <dl class="kv small"><dt>Owner</dt><dd>${esc(o.name)}</dd>${o.president ? `<dt>Club president</dt><dd>${esc(o.president)}</dd>` : ""}<dt>Wealth</dt><dd>${o.wealth >= 75 ? "Very rich" : o.wealth >= 50 ? "Comfortable" : o.wealth >= 30 ? "Modest" : "Tight"}</dd><dt>Patience</dt><dd>${o.patience * t.patience >= 70 ? "Patient" : o.patience * t.patience >= 45 ? "Normal" : "Short-tempered"}</dd>${o.lastVote ? `<dt>Last AGM</dt><dd>${o.lastVote.approval}% approval</dd>` : ""}</dl>
    <p class="tiny muted" style="margin-top:6px">${esc(t.desc)}</p></section>`;
}
/* ---------- Women's section ---------- */
const WOMEN_FOUND_COST = () => niceRound(1500000 * MX());
function womenPanel(c) {
  if (gOf(c) === "f") { const par = c.parent && G.clubs[c.parent]; if (par && par.human && par.human === c.human) return teamSummaryPanel(c, par, "Men's team"); return par ? `<section class="panel"><div class="panel-h"><h3>Parent club</h3></div><p class="small ink2">${esc(c.name)} is the women's section of ${clink(par)}. When money runs short, the parent club covers the losses.</p></section>` : ""; }
  const n = G.nations[c.nat]; if (!n.wtiers || !n.wtiers.length) return "";
  const w = womenOf(c);
  if (w) return teamSummaryPanel(c, w, "Women's team");
  const queued = c.orders.some(o => o.t === "foundWomen") || c.pendingWomen;
  return `<section class="panel"><div class="panel-h"><h3>Women's football</h3></div><p class="small ink2">${esc(c.name)} has no women's team yet. Found one for ${fmtMoney(WOMEN_FOUND_COST())}: it starts next season in the ${esc(n.wtiers[n.wtiers.length - 1].name)} and you run it alongside the men's team.</p>
    ${queued ? '<span class="badge info">Founding approved — starts next season</span>' : foActs() ? `<button class="btn sm" data-a="foundWomen">Found a women's team</button>` : ""}</section>`;
}
A.foundWomen = () => { const c = viewerClub(); confirmBox("Found a women's team?", `It costs ${fmtMoney(WOMEN_FOUND_COST())} (paid at the next sim) and joins the lowest women's division next season with a squad of young players.`, "Queue order", () => { addOrder(c, { t: "foundWomen" }); touch(); toast("Order queued"); rerender(); }); };
/* ---------- Squad ---------- */
function projectedSelection(c) {
  const ct = coachTacticsFor(c, null);
  const formation = c.control.tactics === "gm" ? c.tactics.formation : ct.formation;
  const avail = availableFor(c, "L");
  const auto = autoXI(c, formation, avail, { comp: "L" });
  let xi, bench;
  if (c.control.lineup === "gm" && c.lineup && c.lineup.xi) { xi = c.lineup.xi.map(id => G.players[id]).filter(p => p && p.clubId === c.id); bench = (c.lineup.bench || []).map(id => G.players[id]).filter(p => p && p.clubId === c.id); }
  else { xi = auto.xi.map(x => x.p); bench = auto.bench; }
  return { formation, xi, bench, xiSet: new Set(xi.map(p => p.id)), benchSet: new Set(bench.map(p => p.id)) };
}
const shirt = p => G.settings.squadNumbers !== false && p.num ? `<span class="shirt">${p.num}</span>` : "";
VIEWS.squad = () => {
  const c = viewerClub();
  const sq = curTab("squad", "first");
  const view = App.tabs.squadView || "overview";
  const loans = Object.values(G.players).filter(p => p.loan && p.loan.from === c.id);
  let ps = sq === "loan" ? loans : clubPlayers(c.id, sq);
  const grp = App.filters.squadPos || "all"; if (grp !== "all") ps = ps.filter(p => POS_GROUP[p.pos] === grp);
  const order = { GK: 0, DEF: 1, MID: 2, FWD: 3 };
  ps.sort((a, b) => order[POS_GROUP[a.pos]] - order[POS_GROUP[b.pos]] || POSITIONS.indexOf(a.pos) - POSITIONS.indexOf(b.pos) || b.ovr - a.ovr);
  const sel = sq === "first" ? projectedSelection(c) : null;
  // XI first (in formation order), then the bench, then the rest by position; injured/suspended last
  const selRank = p => { if (!sel) return 9; const i = sel.xi.indexOf(p); if (i >= 0) return i; const j = sel.bench.indexOf(p); if (j >= 0) return 20 + j; return p.inj || p.susp > 0 ? 80 : 50; };
  if (sel) { const base = new Map(ps.map((p, i) => [p.id, i])); ps.sort((a, b) => selRank(a) - selRank(b) || base.get(a.id) - base.get(b.id)); }
  if (G.settings.squadNumbers !== false) ensureNumbers(c);
  const role = p => sel ? (sel.xiSet.has(p.id) ? '<span class="badge acc" title="In the starting XI for the next match">XI</span>' : sel.benchSet.has(p.id) ? '<span class="badge info" title="On the bench for the next match">Bench</span>' : "") : "";
  const base = [...(G.settings.squadNumbers !== false ? [{ k: "num", t: "#", cls: "num", f: p => p.num ? `<b class="num">${p.num}</b>` : '<span class="muted">–</span>', s: p => p.num || 999, asc: 1 }] : []), ...(sel ? [{ k: "sel", t: "", f: p => role(p), s: p => -selRank(p) }] : []), { k: "n", t: "Player", f: p => `${plink(p)} ${statusBadge(p)}`, s: p => p.ln }, { k: "pos", t: "Pos", f: p => posChip(p.pos), s: p => POSITIONS.indexOf(p.pos), asc: 1 }, { k: "age", t: "Age", cls: "num", f: p => age(p), s: p => age(p), asc: 1 }];
  const cols = view === "attributes" ? base.concat(["pace", "stamina", "strength", "passing", "vision", "dribbling", "finishing", "tackling", "marking", "heading", "positioning", "decisions"].map(k => ({ k, t: ATTR_LABEL[k].split(" ")[0].slice(0, 5), title: ATTR_LABEL[k], cls: "num", f: p => attrNum(Math.round(p.a[k])), s: p => p.a[k] })))
    : view === "stats" ? base.concat([{ k: "ap", t: "Apps", cls: "num", f: p => p.st.L.ap + p.st.C.ap + (p.st.L.sb + p.st.C.sb ? `<span class="muted">(${p.st.L.sb + p.st.C.sb})</span>` : ""), s: p => p.st.L.ap + p.st.C.ap }, { k: "mi", t: "Min", cls: "num", f: p => p.st.L.mi + p.st.C.mi, s: p => p.st.L.mi + p.st.C.mi }, { k: "g", t: "Goals", cls: "num", f: p => p.st.L.g + p.st.C.g, s: p => p.st.L.g + p.st.C.g }, { k: "a", t: "Assists", cls: "num", f: p => p.st.L.a + p.st.C.a, s: p => p.st.L.a + p.st.C.a }, { k: "cs", t: "CS", cls: "num", f: p => p.st.L.cs + p.st.C.cs, s: p => p.st.L.cs }, { k: "y", t: "Cards", cls: "num", f: p => `${p.st.L.yc + p.st.C.yc}/${p.st.L.rc + p.st.C.rc}`, s: p => p.st.L.yc }, { k: "r", t: "Avg rating", cls: "num", f: p => avgRating(p) ? avgRating(p).toFixed(2) : "–", s: p => avgRating(p) }, { k: "mom", t: "MotM", cls: "num", f: p => p.st.L.mom + p.st.C.mom, s: p => p.st.L.mom + p.st.C.mom }])
    : view === "register" ? regCols(c, base) : view === "contracts" ? base.concat([{ k: "ovr", t: "OVR", cls: "num", f: p => ovrSpan(p.ovr), s: p => p.ovr }, { k: "st", t: "Status", f: p => p.con ? STATUS_LABEL[p.con.status] : "–", s: p => p.con ? STATUS_RANK[p.con.status] : 0 }, { k: "w", t: "Wage", cls: "num", f: p => p.con ? fmtWage(p.con.wage) : "–", s: p => p.con ? p.con.wage : 0 }, { k: "u", t: "Until", cls: "num", f: p => p.con ? `<span class="${contractYears(p) <= 1 ? "bad" : ""}">${p.con.until}</span>` : "–", s: p => p.con ? p.con.until : 0, asc: 1 }, { k: "rel", t: "Release clause", cls: "num", f: p => p.con && p.con.rel ? fmtMoney(p.con.rel) : '<span class="muted">none</span>', s: p => p.con ? p.con.rel : 0 }, { k: "v", t: "Value", cls: "num", f: p => fmtMoney(p.value), s: p => p.value }])
    : base.concat([{ k: "nat", t: "", f: p => flag(p.nat) }, { k: "ovr", t: "OVR", cls: "num", f: p => ovrSpan(p.ovr) + trendArrow(p), s: p => p.ovr }, { k: "pot", t: "Potential", f: p => starHtml(starsFor(p.pot)), s: p => p.pot }, { k: "cond", t: "Condition", f: p => `<div class="gauge" style="min-width:90px"><div class="meter ${condCls(p.cond)}"><i style="width:${p.cond}%"></i></div><span class="v tiny">${Math.round(p.cond)}</span></div>`, s: p => p.cond }, { k: "mor", t: "Morale", f: p => moraleBadge(p.morale), s: p => p.morale }, { k: "form", t: "Form", cls: "num", f: p => p.st.L.ap + p.st.C.ap ? p.form.toFixed(1) : "–", s: p => p.form }, { k: "v", t: "Value", cls: "num", f: p => fmtMoney(p.value), s: p => p.value }, { k: "w", t: "Wage", cls: "num", f: p => p.con ? fmtWage(p.con.wage) : "–", s: p => p.con ? p.con.wage : 0 }, { k: "u", t: "Until", cls: "num", f: p => p.con ? `<span class="${contractYears(p) <= 1 ? "bad" : ""}">${p.con.until}</span>` : "–", s: p => p.con ? p.con.until : 0, asc: 1 }]);
  if (sq === "loan") cols.splice(3, 0, { k: "at", t: "At club", f: p => clink(p.clubId), s: p => cn(p.clubId) });
  const counts = { first: clubPlayers(c.id, "first").length }; for (const t of YOUTH_ORDER) counts[t] = clubPlayers(c.id, t).length;
  return `<div class="page-h"><div><h1>Squad</h1><div class="sub">${counts.first} in the first team · max ${G.settings.squadMax} · wage bill ${fmtWage(wageBill(c.id))}</div></div>
    <div class="row">${btnGroup("squadView", [["overview", "Overview"], ["attributes", "Attributes"], ["stats", "Stats"], ["contracts", "Contracts"], ["register", "Registration"]], view)}
    <select data-c="squadPos" style="width:auto">${[["all", "All positions"], ["GK", "Goalkeepers"], ["DEF", "Defenders"], ["MID", "Midfielders"], ["FWD", "Forwards"]].map(([k, l]) => `<option value="${k}" ${grp === k ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
  ${tabs("squad", [["first", "First team", counts.first], ...YOUTH_ORDER.slice().reverse().filter(t => youthTeamOn(c, t) || counts[t]).map(t => [t, YOUTH_TEAMS[t].label, counts[t]]), ["loan", "Out on loan", loans.length]], "first")}
  ${sel ? `<div class="row small muted" style="margin-bottom:8px;gap:14px"><span><span class="swatch" style="background:var(--accent)"></span> Starting XI</span><span><span class="swatch" style="background:var(--info)"></span> Bench</span><span>for the next match (${esc(sel.formation)}, ${c.control.lineup === "gm" ? "your selection" : "coach's selection"})</span></div>` : ""}
  ${view === "register" ? regNote(c) : ""}
  <section class="panel">${table("squad-" + view, cols, ps, { empty: "No players here.", rowCls: p => sel ? (sel.xiSet.has(p.id) ? "r-xi" : sel.benchSet.has(p.id) ? "r-bench" + (sel.bench[0] === p && !(App.sort["squad-" + view] || {}).k ? " r-gap" : "") : (!(App.sort["squad-" + view] || {}).k && ps.find(x => !sel.xiSet.has(x.id) && !sel.benchSet.has(x.id)) === p ? "r-gap" : "")) : "" })}</section>`;
};
C.squadPos = el => { App.filters.squadPos = el.value; rerender(); };
const attrNum = v => `<span class="${v >= 75 ? "att-hi" : v >= 50 ? "att-md" : "att-lo"}">${v}</span>`;
const avgRating = p => { const n = p.st.L.ap + p.st.L.sb + p.st.C.ap + p.st.C.sb; return n ? (p.st.L.rs + p.st.C.rs) / n : 0; };
const trendArrow = p => { const d = p.ovr - (p.sOvr || p.ovr); return d >= 1 ? ` <span class="trend-up" title="+${d} this season">▲${d}</span>` : d <= -1 ? ` <span class="trend-dn" title="${d} this season">▼${-d}</span>` : ""; };

/* ---------- Player window ---------- */
A.player = d => { App.tabs.pw = App.tabs.pw || "overview"; PW_ID = d.id; showModal(playerWindow); };
let PW_ID = null;
function traitWords(p) {
  const w = []; const r = p.per;
  if (r.prof >= 75) w.push("Model professional"); else if (r.prof <= 30) w.push("Lacks professionalism");
  if (r.amb >= 78) w.push("Ambitious"); if (r.loy >= 78) w.push("Loyal"); else if (r.loy <= 25) w.push("Mercenary");
  if (r.temp <= 28) w.push("Hot-headed"); else if (r.temp >= 80) w.push("Calm");
  if (r.inj >= 58) w.push("Injury-prone"); else if (r.inj <= 15) w.push("Durable");
  if (r.cons >= 80) w.push("Consistent"); else if (r.cons <= 32) w.push("Inconsistent");
  if (p.a.leadership >= 78) w.push("Natural leader");
  return w;
}
function scoutReport(p) {
  const A_ = k => seenAttr(p, k); const best = ATTR_ALL.filter(k => p.pos === "GK" ? true : !ATTR_GK.includes(k)).sort((a, b) => A_(b) - A_(a)).slice(0, 3).map(k => ATTR_LABEL[k].toLowerCase());
  const worst = ATTR_ALL.filter(k => p.pos === "GK" ? ATTR_GK.includes(k) || ["positioning","decisions","composure"].includes(k) : !ATTR_GK.includes(k)).sort((a, b) => A_(a) - A_(b)).slice(0, 2).map(k => ATTR_LABEL[k].toLowerCase());
  const a = age(p); const pot = seenPot(p), o = seenOvr(p);
  const gk = a <= 21 && pot - o >= 12 ? 0 : a <= 24 && pot - o >= 6 ? 1 : a >= 31 ? 2 : 3;
  const L = PREFS.lang, T = k => (I18N[L] && I18N[L][ATTR_LABEL[k]]) || ATTR_LABEL[k];
  const bestK = best.map(l => Object.keys(ATTR_LABEL).find(k => ATTR_LABEL[k].toLowerCase() === l)), worstK = worst.map(l => Object.keys(ATTR_LABEL).find(k => ATTR_LABEL[k].toLowerCase() === l));
  if (L === "de") { const g = ["Ein echtes Talent mit viel Luft nach oben.", "Entwickelt sich noch.", "Hat den Zenit überschritten; baut langsam ab.", "Auf oder nahe seinem Höhepunkt."][gk]; return `${tr(posLong(p.pos))}. Stärken: ${bestK.map(T).join(", ")}. Schwächer bei ${worstK.map(T).join(" und ")}. ${g}`; }
  if (L === "nl") { const g = ["Een echt talent met veel groeimarge.", "Wordt nog beter.", "Over zijn hoogtepunt heen; gaat langzaam achteruit.", "Op of vlak bij zijn hoogtepunt."][gk]; return `${tr(posLong(p.pos))}. Sterk in ${bestK.map(k => T(k).toLowerCase()).join(", ")}. Zwakker in ${worstK.map(k => T(k).toLowerCase()).join(" en ")}. ${g}`; }
  const growth = ["A genuine prospect with plenty of room to grow.", "Still improving.", "Past his peak; expect gradual decline.", "At or near his peak."][gk];
  return `${posLong(p.pos)} whose strengths are ${best.join(", ")}. Weaker on ${worst.join(" and ")}. ${growth}`;
}
function playerWindow() {
  const p = G.players[PW_ID] || G.retired[PW_ID]; if (!p) return null;
  if (!p.a) return retiredWindow(p);
  const c = p.clubId ? G.clubs[p.clubId] : null; const me = viewerClub();
  const own = me && p.clubId === me.id && myClubActs();
  const lent = me && p.loan && p.loan.from === me.id;
  const tab = App.tabs.pw || "overview";
  const col = c ? c.colors : ["#7c8691", "#fff"];
  const father = p.fatherId ? player(p.fatherId) : null; const sons = (p.sons || []).map(id => player(id)).filter(Boolean);
  ensureBio(p); const fam = familyOf(p);
  const famLine = fam.slice(0, 3).map(r => `${relWord(r.t, r.person)}: ${plink(r.person)}`).join(" · ");
  const head = `<div class="ph"><div class="av" style="background:${col[0]};color:${luma(col[0]) > .6 ? "#1b1b1b" : "#fff"}">${G.settings.squadNumbers !== false && p.num && p.clubId ? p.num : esc(p.fn[0] + p.ln[0])}</div>
    <div style="flex:1;min-width:0"><h2 style="font-size:22px">${esc(pname(p))}</h2>
      <div class="row small" style="gap:6px;margin-top:3px">${posChip(p.pos)}${Object.keys(p.alt || {}).map(posChip).join("")}<span class="ink2">${age(p)} yrs</span>${flag(p.nat)}<span class="ink2">${esc(NATIONALITIES[p.nat]?.adj || "")}</span>${c ? "· " + clink(c) : '<span class="badge warn">Free agent</span>'}${statusBadge(p)}</div>
      ${famLine ? `<div class="tiny muted" style="margin-top:3px">${famLine}</div>` : ""}</div>
    <div class="ratings"><div><div class="big ${ovrCls(seenOvr(p))}">${seenOvr(p)}${fogged(p) ? '<span class="muted" style="font-size:18px">~</span>' : ""}</div><div class="l">Overall</div></div><div><div style="margin-bottom:4px">${potCell(p)}</div><div class="l">Potential</div></div></div></div>`;
  const tabsHtml = tabs("pw", [["overview", "Overview"], ["attributes", "Attributes"], ["stats", "Stats"], ["contract", "Contract"], ["history", "History"]], "overview", true);
  let body = "";
  if (tab === "overview") {
    const pr = POSITIONS.map(pos => ({ pos, v: Math.round(fogged(p) ? effAt(p, pos) + hnoise(p.id + pos + App.clubId) * scoutErr(me) : effAt(p, pos)) }));
    body = `<div class="cols c2"><div>
      <p class="art-body" style="font-size:16px;margin-bottom:12px">${esc(scoutReport(p))}</p>
      <div class="row" style="gap:6px;margin-bottom:12px">${(fogged(p) && scoutErr(me) > 3 ? [] : traitWords(p)).map(w => `<span class="badge">${w}</span>`).join("") || '<span class="muted small">Personality not well known yet.</span>'}</div>
      <dl class="kv"><dt>Born</dt><dd>${D.fmt(p.born)} · ${esc(p.bp)}, <span>${esc(NATIONALITIES[p.nat]?.name || "")}</span></dd><dt>Height · weight</dt><dd><span>${p.h} cm</span> · <span>${p.w} kg</span></dd><dt>Value</dt><dd>${moneyAt(p.value, natOfPlayer(p))}</dd>${p.caps ? `<dt>International</dt><dd>${p.caps} caps · ${p.intG || 0} goals</dd>` : ""}<dt>Preferred foot</dt><dd>${{ R: "Right", L: "Left", B: "Both" }[p.foot]}</dd><dt>Condition</dt><dd>${Math.round(p.cond)}%</dd><dt>Morale</dt><dd>${moraleWord(p.morale)}</dd><dt>Form</dt><dd>${p.form.toFixed(1)}</dd><dt>Career</dt><dd>${p.tot.ap} apps · ${p.tot.g} goals</dd>${p.inj ? `<dt>Injury</dt><dd class="bad">${esc(p.inj.type)}, ${Math.ceil(p.inj.days)} days</dd>` : ""}</dl>
      ${familyHtml(p)}
    </div><div><h3 style="margin-bottom:8px">Rating by position</h3>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${pr.map(x => `<div class="between" style="padding:5px 8px;border:1px solid var(--line-2);border-radius:6px;${x.pos === p.pos ? "background:var(--accent-soft)" : ""}">${posChip(x.pos)}<span class="ovr ${ovrCls(x.v)}">${x.v}</span></div>`).join("")}</div>
      <h3 style="margin:14px 0 6px">This season</h3>
      <dl class="kv"><dt>Appearances</dt><dd>${p.st.L.ap + p.st.C.ap} (+${p.st.L.sb + p.st.C.sb})</dd><dt>Goals / assists</dt><dd>${p.st.L.g + p.st.C.g} / ${p.st.L.a + p.st.C.a}</dd><dt>Average rating</dt><dd>${avgRating(p) ? avgRating(p).toFixed(2) : "–"}</dd><dt>Change in rating</dt><dd>${p.ovr - (p.sOvr || p.ovr) >= 0 ? "+" : ""}${p.ovr - (p.sOvr || p.ovr)}</dd></dl>
    </div></div>`;
  } else if (tab === "attributes") {
    const grp = (title, keys) => `<div><h3 style="margin-bottom:6px">${title}</h3>${keys.map(k => { const v = seenAttr(p, k); return `<div class="attr"><span class="n">${ATTR_LABEL[k]}</span><span class="v ${v >= 75 ? "att-hi" : v >= 50 ? "att-md" : "att-lo"}">${v}</span></div>${meter(v)}`; }).join("")}</div>`;
    body = (fogged(p) ? `<div class="note info small" style="margin-bottom:12px">Scouted values — your scouts' judgement gives a margin of about ±${Math.round(scoutErr(me) * 1.4)}.</div>` : "") + `<div class="cols c3">${p.pos === "GK" ? grp("Goalkeeping", ATTR_GK) + grp("Mental", ATTR_MENT) + grp("Physical & technical", ATTR_PHYS.concat(["passing", "firstTouch"])) : grp("Technical", ATTR_TECH) + grp("Mental", ATTR_MENT) + grp("Physical", ATTR_PHYS)}</div>`;
  } else if (tab === "stats") {
    const line = (l, s) => `<tr><td>${l}</td><td class="num">${s.ap}</td><td class="num">${s.sb}</td><td class="num">${s.mi}</td><td class="num">${s.g}</td><td class="num">${s.a}</td><td class="num">${s.cs}</td><td class="num">${s.yc}/${s.rc}</td><td class="num">${s.ap + s.sb ? (s.rs / (s.ap + s.sb)).toFixed(2) : "–"}</td></tr>`;
    body = `<h3 style="margin-bottom:6px">${seasonLabel(G.cal.season)}</h3><div class="tw"><table class="t compact"><thead><tr><th></th><th class="num">Apps</th><th class="num">Sub</th><th class="num">Min</th><th class="num">G</th><th class="num">A</th><th class="num">CS</th><th class="num">Y/R</th><th class="num">Rating</th></tr></thead><tbody>${line("League", p.st.L)}${line("Cup", p.st.C)}</tbody></table></div>
      <h3 style="margin:16px 0 6px">Career</h3><div class="tw"><table class="t compact"><thead><tr><th>Season</th><th>Club</th><th class="num">Apps</th><th class="num">Goals</th><th class="num">Assists</th><th class="num">Rating</th></tr></thead><tbody>${p.car.slice().reverse().map(l => `<tr><td>${seasonLabel(l.s)}</td><td>${G.clubs[l.c] ? clink(l.c) : esc(l.cn)}${l.loan ? ' <span class="badge">loan</span>' : ""}</td><td class="num">${l.ap}</td><td class="num">${l.g}</td><td class="num">${l.a}</td><td class="num">${l.r ? l.r.toFixed(2) : "–"}</td></tr>`).join("") || '<tr><td colspan="6" class="empty">No completed seasons in this league yet.</td></tr>'}</tbody></table></div>
      <p class="muted small" style="margin-top:8px">Career totals including earlier years: ${p.tot.ap} appearances, ${p.tot.g} goals, ${p.tot.a} assists.</p>`;
  } else if (tab === "contract") {
    const con = p.con;
    body = con ? `<dl class="kv" style="max-width:520px"><dt>Wage</dt><dd><b>${fmtMoney(con.wage)}</b> per week · ${fmtMoney(con.wage * 52 / 12)} per month · ${fmtMoney(con.wage * 52)} per year</dd><dt>Contract ends</dt><dd>30 June ${con.until} (${plural(Math.max(0, contractYears(p)), "season")} left)</dd><dt>Squad status</dt><dd>${STATUS_LABEL[con.status] || "–"}</dd><dt>Release clause</dt><dd>${con.rel ? fmtMoney(con.rel) : "None"}</dd><dt>Goal bonus</dt><dd>${con.bonusGoal ? fmtMoney(con.bonusGoal) + " per goal" : "None"}</dd>${conClausesKv(p)}${p.loan ? `<dt>Loan</dt><dd>From ${clink(p.loan.from)} to ${clink(p.loan.to)} until end of season, ${Math.round(p.loan.share * 100)}% of wages paid by ${esc(cn(p.loan.to))}</dd>` : ""}</dl>` : `<p>${esc(pname(p))} is a free agent and can be signed at any time without a fee.</p>`;
    if (p.extendAsk && own) body += `<div class="note warn" style="margin-top:12px">Last demand: ${fmtWage(p.extendAsk.wage)}, ${STATUS_LABEL[p.extendAsk.status].toLowerCase()}, ${plural(p.extendAsk.years, "year")}.</div>`;
  } else if (tab === "history") {
    body = `<div class="list">${p.hist.slice().reverse().map(h => `<div class="li"><span class="small">${esc(h.txt)}</span><span class="tiny muted">${h.d ? D.fmt(h.d) : ""}</span></div>`).join("") || '<div class="empty">No recorded events.</div>'}</div>
      `;
  }
  const acts = [];
  const pending = me ? me.orders.find(o => o.pid === p.id) : null;
  if (own && mgrOnly(me)) {
    acts.push(reqBtn(me, p, "extend", "Ask the GM for a new contract"), reqBtn(me, p, "sell", "Ask the GM to sell him"));
    if (p.con && p.squad === "first") acts.push(`<button class="btn ghost" data-a="fineP" data-id="${p.id}">Fine</button>`);
    if (G.settings.squadNumbers !== false && (p.squad === "first" || p.squad === "res")) acts.push(`<button class="btn ghost" data-a="shirtNo" data-id="${p.id}">Shirt no. ${p.num || "–"}</button>`);
    acts.push(`<select data-c="moveSquad" data-id="${p.id}" style="width:auto">${[["first", "First team"], ...YOUTH_ORDER.slice().reverse().map(t => [t, YOUTH_TEAMS[t].label])].filter(([k]) => squadAllowed(p, k)).map(([k, l]) => `<option value="${k}" ${p.squad === k ? "selected" : ""}>${l}</option>`).join("")}</select>`);
  } else if (own) {
    acts.push(`<button class="btn pri" data-a="negotiate" data-id="${p.id}" data-k="extend">Offer new contract</button>`);
    acts.push(`<button class="btn" data-a="toggleList" data-id="${p.id}">${p.listed ? "Remove from transfer list" : "Transfer list"}</button>`);
    if (!p.loan && age(p) <= 23 && p.squad !== "u18") acts.push(`<button class="btn" data-a="loanOut" data-id="${p.id}">Loan out</button>`);
    if (p.con && p.squad === "first") acts.push(`<button class="btn ghost" data-a="fineP" data-id="${p.id}">Fine</button>`);
    if (G.settings.squadNumbers !== false && (p.squad === "first" || p.squad === "res")) acts.push(`<button class="btn ghost" data-a="shirtNo" data-id="${p.id}">Shirt no. ${p.num || "–"}</button>`);
    acts.push(`<select data-c="moveSquad" data-id="${p.id}" style="width:auto">${[["first", "First team"], ...YOUTH_ORDER.slice().reverse().map(t => [t, YOUTH_TEAMS[t].label])].filter(([k]) => squadAllowed(p, k)).map(([k, l]) => `<option value="${k}" ${p.squad === k ? "selected" : ""}>${l}</option>`).join("")}</select>`);
    acts.push(`<button class="btn bad" data-a="releaseP" data-id="${p.id}">Release</button>`);
  } else if (me && myClubActs() && !lent && mgrOnly(me)) {
    acts.push(reqBtn(me, p, "sign", "Ask the GM to sign him"));
    const sl = (me.shortlist || []).includes(p.id); acts.push(`<button class="btn ghost" data-a="shortlist" data-id="${p.id}">${sl ? "Remove from shortlist" : "Add to shortlist"}</button>`);
  } else if (me && myClubActs() && !lent) {
    if (!p.clubId) acts.push(`<button class="btn pri" data-a="negotiate" data-id="${p.id}" data-k="free">Offer contract</button>`);
    else { acts.push(`<button class="btn pri" data-a="negotiate" data-id="${p.id}" data-k="transfer">Make a transfer bid</button>`); if (age(p) <= 23 && !G.clubs[p.clubId].human) acts.push(`<button class="btn" data-a="loanIn" data-id="${p.id}">Ask to loan</button>`); }
    const sl = (me.shortlist || []).includes(p.id); acts.push(`<button class="btn ghost" data-a="shortlist" data-id="${p.id}">${sl ? "Remove from shortlist" : "Add to shortlist"}</button>`);
  }
  if (own) acts.unshift(...worldPlayerActs(me, p));
  if (pending) acts.unshift(`<span class="badge info">Order pending: ${esc(ORDER_TEXT[pending.t](pending))}</span>`);
  if (isComm() && !prestigeLocked()) acts.push(`<button class="btn ghost" data-a="editPlayer" data-id="${p.id}">Edit</button>`);
  const fem = gOf(p) === "f"; return { title: head, body: fem ? herify(tabsHtml + body) : tabsHtml + body, foot: fem ? herify(acts.join("")) : acts.join(""), size: "wide" };
}
/* family block: every relative, with a link and what they're doing now */
function familyHtml(p) {
  const fam = familyOf(p); if (!fam.length) return "";
  const now = x => { if (x.a) return `${age(x)}, ${x.clubId ? clink(x.clubId) : "free agent"}`; const s = x.coachId && G.staff[x.coachId]; return s ? `retired · now ${esc(s.role.toLowerCase())}${s.clubId ? " at " + clink(s.clubId) : ""}` : `retired · ${x.apps || 0} career apps`; };
  return `<h3 style="margin:14px 0 6px">Family</h3><div class="list">${fam.map(r => `<div class="li"><span class="small"><span class="muted">${relWord(r.t, r.person)}</span> ${plink(r.person)}</span><span class="small">${now(r.person)}</span></div>`).join("")}</div>`;
}
function retiredWindow(r) {
  ensureBio(r);
  return { title: `<h2>${esc(r.fn + " " + r.ln)}</h2>`, sub: `Retired ${seasonLabel(r.retiredSeason)} · ${posLong(r.pos)} · ${esc(NATIONALITIES[r.nat]?.name || "")}`, body: `<dl class="kv" style="max-width:420px">${r.born ? `<dt>Born</dt><dd>${D.fmt(r.born)} · ${esc(r.bp)}</dd>` : ""}<dt>Career</dt><dd>${r.apps} apps, ${r.goals} goals</dd><dt>Peak rating</dt><dd>${r.peak}</dd>${r.legend ? `<dt>Club legend</dt><dd>${clink(r.legend)}</dd>` : ""}${r.coachId && G.staff[r.coachId] ? `<dt>Now</dt><dd>${esc(G.staff[r.coachId].role)} ${G.staff[r.coachId].clubId ? "at " + clink(G.staff[r.coachId].clubId) : "(unattached)"}</dd>` : ""}</dl>${(r.sons || []).length ? `<h3 style="margin:14px 0 6px">Sons</h3>${r.sons.map(id => player(id)).filter(Boolean).map(s => `<div class="small">${plink(s)}${s.a ? " — " + age(s) + ", " + (s.clubId ? cn(s.clubId) : "free agent") : ""}</div>`).join("")}` : ""}
    ${r.car && r.car.length ? `<h3 style="margin:14px 0 6px">Career by season</h3><table class="t compact"><tbody>${r.car.slice().reverse().map(l => `<tr><td>${l.total ? "Career" : seasonLabel(l.s)}</td><td>${esc(l.cn)}</td><td class="num">${l.ap} apps</td><td class="num">${l.g} goals</td></tr>`).join("")}</tbody></table>` : ""}` };
}
function squadAllowed(p, sq) { const a = age(p); if (sq === "first") return true; const T = YOUTH_TEAMS[sq]; const c = G.clubs[p.clubId]; return !!T && a <= T.max && (!c || youthTeamOn(c, sq)); }
C.moveSquad = el => { const p = G.players[el.dataset.id]; const sq = el.value; if (!squadAllowed(p, sq)) return; if (sq === "first" && p.squad !== "first") { p.con = p.con || {}; if (p.con.status === "youth") { p.con.status = "backup"; p.con.wage = Math.max(p.con.wage || 0, niceRound(wageFor(p.ovr, divOf(G.clubs[p.clubId]).rep, G.clubs[p.clubId].g) * .6)); } } p.squad = sq; markDirty(); touch(); toast(pname(p) + " moved to " + ({ first: "the first team", res: "the reserves", u21: "the U21s", u18: "the U18s" }[sq])); refreshModal(); };
A.toggleList = d => { const p = G.players[d.id]; p.listed = !p.listed; touch(); toast(p.listed ? pname(p) + " is on the transfer list" : pname(p) + " removed from the list"); refreshModal(); };
A.shortlist = d => { const c = viewerClub(); c.shortlist = c.shortlist || []; const i = c.shortlist.indexOf(d.id); if (i >= 0) c.shortlist.splice(i, 1); else c.shortlist.push(d.id); touch(); refreshModal(); };
A.loanOut = d => { const c = viewerClub(); const p = G.players[d.id]; addOrder(c, { t: "loanOut", pid: p.id, share: .6 }); touch(); toast("Loan-out order added — resolves at the next sim"); refreshModal(); renderTop(); };
A.loanIn = d => { const c = viewerClub(); addOrder(c, { t: "loanIn", pid: d.id, share: .7 }); touch(); toast("Loan request added — resolves at the next sim"); refreshModal(); renderTop(); };
A.releaseP = d => { const p = G.players[d.id]; const comp = p.con ? Math.round(p.con.wage * 52 * Math.max(0, contractYears(p) - .5) * .5) : 0; confirmBox("Release " + esc(pname(p)) + "?", `He leaves as a free agent at the next sim. Settlement: about <b>${fmtMoney(comp)}</b> (half of his remaining wages).`, "Add release order", () => { addOrder(viewerClub(), { t: "release", pid: p.id }); touch(); toast("Release order added"); renderTop(); }, true); };

/* ---------- Tactics & coach ---------- */
VIEWS.tactics = () => {
  const c = viewerClub(); const hc = headCoach(c); const acts = myClubActs();
  const ct = coachTacticsFor(c, null);
  const tacGM = c.control.tactics === "gm";
  const formation = tacGM ? c.tactics.formation : ct.formation;
  const avail = availableFor(c, "L");
  let xi;
  if (c.control.lineup === "gm" && c.lineup && c.lineup.xi) {
    if (c.lineup.formation !== formation) { const chosen = c.lineup.xi.map(id => G.players[id]).filter(p => p && p.clubId === c.id); c.lineup = { formation, xi: assignToFormation(chosen, formation).map(p => p ? p.id : null), bench: c.lineup.bench || [] }; }
    xi = c.lineup.xi.map(id => { const p = G.players[id]; return p && p.clubId === c.id ? p : null; });
  } else xi = mapSelToSlots(autoXI(c, formation, avail, { comp: "L" }), formation);
  const controlRow = (kind, label, desc) => {
    const hard = coachHardLimit(c, kind === "tactics" ? "formation" : kind);
    const mode = c.control[kind];
    const pc = Math.round(complianceChance(c, kind === "tactics" ? "formation" : kind) * 100);
    const cost = interventionCost(c, kind === "tactics" ? "formation" : kind);
    return `<div class="li" style="align-items:flex-start"><div style="max-width:60%"><b>${label}</b><div class="small muted">${desc}</div>${hard ? `<div class="small bad" style="margin-top:4px">${esc(hard)}</div>` : mode === "gm" && hc && !hc.human ? `<div class="small warn" style="margin-top:4px">Coach follows your call about ${pc}% of the time. Each ${kind === "training" ? "sim he disagrees" : "match"} costs about ${cost} relationship.</div>` : ""}</div>
      <div class="btn-group">${[["coach", playerCoaches(c) ? "Assistant decides" : "Coach decides"], ["gm", "I decide"]].map(([v, l]) => `<button class="${mode === v ? "on" : ""}" ${acts ? `data-a="setControl" data-k="${kind}" data-v="${v}"` : "disabled"}>${l}</button>`).join("")}</div></div>`;
  };
  const tok = (p, slot, i) => { const [pos, x, y] = slot; const col = c.colors; const v = p ? Math.round(effAt(p, pos)) : 0; const weak = p && posFam(p, pos) < .75;
    return `<div class="tok ${weak ? "weak" : ""}" style="left:${x}%;top:${100 - y}%" ${acts && c.control.lineup === "gm" ? `data-a="pickSlot" data-i="${i}"` : p ? `data-a="player" data-id="${p.id}"` : ""}><div class="dot" style="background:${col[0]};color:${luma(col[0]) > .6 ? "#1b1b1b" : "#fff"}">${p ? v : "?"}</div><div class="nm">${p ? esc(p.ln) : "Empty"}</div><div class="ps">${p && p.num && G.settings.squadNumbers !== false ? p.num + " · " : ""}${pos}</div></div>`; };
  const slots = FORMATIONS[formation];
  const benchIds = c.control.lineup === "gm" && c.lineup && c.lineup.bench ? c.lineup.bench : autoXI(c, formation, avail, { comp: "L" }).bench.map(p => p.id);
  const sliders = [["mentality", "Mentality", "Defensive", "Attacking"], ["pressing", "Pressing", "Sit off", "Press high"], ["tempo", "Tempo", "Patient", "Fast"], ["width", "Width", "Narrow", "Wide"], ["defLine", "Defensive line", "Deep", "High"]];
  const fams = Object.entries(c.fam).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const rel = c.coachRel;
  return `<div class="page-h"><div><h1>${playerCoaches(c) ? "Tactics" : "Tactics & coach"}</h1><div class="sub">${playerCoaches(c) ? "You are the head coach. Let your assistant pick the team, the tactics or the training whenever you like." : "You are the general manager. The head coach runs the team — every time you overrule him, it costs trust."}</div></div></div>
  <div class="cols c2">
    <section class="panel">${playerCoaches(c) ? meCoachPanel(c) : hc ? `<div class="between" style="align-items:flex-start"><div><div class="muted small">${hc.caretaker ? "Caretaker head coach" : "Head coach"}</div><h2 style="font-size:20px">${slink(hc)}</h2><div class="small ink2">${age(hc)} · ${flag(hc.nat)} ${esc(NATIONALITIES[hc.nat]?.adj || "")}${hc.exPlayerId && player(hc.exPlayerId) ? " · former " + posLong(player(hc.exPlayerId).pos).toLowerCase() : ""}</div></div>
        <div style="text-align:right"><div class="big num" style="font-size:34px;font-weight:700">${Math.round(hcRating(hc))}</div><div class="tiny muted">Coaching rating</div></div></div>
      <div class="row" style="margin:10px 0;gap:6px"><span class="badge acc">${esc(hc.per)}</span><span class="badge">${esc(hc.style)}</span><span class="badge">Prefers ${esc(hc.formation)}</span><span class="badge ${hc.stubborn > 70 ? "warn" : ""}">${hc.stubborn > 70 ? "Very stubborn" : hc.stubborn > 45 ? "Set in his ways" : "Open to input"}</span><span class="badge ${hc.ego > 70 ? "warn" : ""}">${hc.ego > 70 ? "Big ego" : hc.ego < 35 ? "Modest" : "Balanced ego"}</span></div>
      <p class="small ink2">${esc(PERSONALITIES[hc.per].desc)}</p>
      <div style="margin:12px 0 4px">${gauge("Relationship with you", rel, { good: 60, warn: 35, bad: 20 })}</div>
      <div class="tiny muted"><span>${rel < 20 ? "The relationship is broken. He may walk out." : rel < 35 ? "Frosty. His team is playing below itself." : rel > 75 ? "Strong trust — his side learns tactics faster." : "Working relationship."}</span> <span>Recent interference cost: ${round1(recentInterventionCost(c, 8))} over the last month.</span></div>
      ${c.coachRequest ? `<div class="note warn small between" style="margin-top:10px;gap:8px;flex-wrap:wrap"><span>He wants a <b>${c.coachRequest.pos}</b> rated ${c.coachRequest.minOvr}+ before ${D.fmt(c.coachRequest.until)}.</span>${acts ? `<button class="btn sm" data-a="searchFor" data-pos="${c.coachRequest.pos}" data-min="${c.coachRequest.minOvr}" data-coach="1">Search for a player</button>` : ""}</div>` : ""}
      ${acts ? `<div class="row" style="margin-top:12px"><button class="btn sm" data-a="backCoach">Back him publicly</button><a class="btn sm ghost" href="#/staff">Staff</a></div>` : ""}`
      : `<div class="note bad">There is no head coach. The assistant runs things as best he can. Hire a coach in <a class="lk" href="#/staff">Staff</a>.</div>`}
    </section>
    <section class="panel"><div class="panel-h"><h3>Who decides?</h3></div><div class="list">
      ${controlRow("lineup", "Team selection", "Pick the starting XI and bench yourself.")}
      ${controlRow("tactics", "Formation & tactics", "Set formation, mentality, pressing and more.")}
      ${controlRow("training", "Training", "Choose the focus and intensity between matches.")}
    </div></section>
  </div>
  ${chemPanel(c)}
  <div class="cols c2" style="margin-top:14px">
    <section class="panel"><div class="panel-h"><h3>${c.control.lineup === "gm" ? "Your starting XI" : playerCoaches(c) ? "Your assistant's XI" : "The coach's likely XI"} · ${esc(formation)}</h3>${acts && c.control.lineup === "gm" ? `<button class="btn sm ghost" data-a="resetXI">${playerCoaches(c) ? "Reset to assistant's pick" : "Reset to coach's pick"}</button>` : ""}</div>
      <div class="pitch" style="margin:0 auto"><div class="box t"></div><div class="box b"></div><div class="circle"></div>${slots.map((s, i) => tok(xi[i], s, i)).join("")}</div>
      <div style="margin-top:12px"><div class="small muted" style="margin-bottom:4px">Bench</div><div class="row small" style="gap:4px 10px">${benchIds.map(id => G.players[id]).filter(Boolean).map(p => `${posChip(p.pos)} ${plink(p, { short: 1 })}`).join(" ")}</div></div>
      ${c.control.lineup === "gm" ? `<p class="tiny muted" style="margin-top:8px">Tap a player on the pitch to change who plays there. Injured or banned players are replaced by the coach on match day.</p>` : ""}
    </section>
    <section class="panel"><div class="panel-h"><h3>${tacGM ? "Your tactics" : "The coach's tactics"}</h3>${!tacGM ? `<span class="small muted">${esc(hc ? hc.style : "Default")}</span>` : ""}</div>
      <label class="f" style="margin-bottom:12px">Formation<select ${tacGM && acts ? 'data-c="formation"' : "disabled"}>${Object.keys(FORMATIONS).map(f => `<option ${f === formation ? "selected" : ""}>${f}</option>`).join("")}</select></label>
      ${sliders.map(([k, l, lo, hi]) => { const v = tacGM ? c.tactics[k] : ct[k]; return `<div style="margin-bottom:10px"><div class="between small"><span class="ink2">${l}</span><span class="tiny muted">${hc ? (playerCoaches(c) ? "Assistant prefers " : "Coach prefers ") + ct[k] : ""}</span></div><input type="range" min="1" max="5" step="1" value="${v}" ${tacGM && acts ? `data-c="slider" data-k="${k}"` : "disabled"}><div class="between tiny muted"><span>${lo}</span><span>${hi}</span></div></div>`; }).join("")}
      <h3 style="margin:14px 0 6px">${playerCoaches(c) ? "Guidelines for your assistant" : "Guidelines for the coach"}</h3>
      <label class="check"><input type="checkbox" ${c.guidelines.youth ? "checked" : ""} ${acts ? 'data-c="guideYouth"' : "disabled"}> Give young players (21 and under) a chance</label>
      <label class="f" style="margin-top:8px">Cup approach<select ${acts ? 'data-c="guideCup"' : "disabled"}><option value="normal" ${c.guidelines.cup === "normal" ? "selected" : ""}>Take the cup seriously</option><option value="rotate" ${c.guidelines.cup === "rotate" ? "selected" : ""}>Rest key players in the cup</option></select></label>
      <p class="tiny muted" style="margin-top:6px">Guidelines are suggestions — they never cost relationship.</p>
      <h3 style="margin:14px 0 6px">Tactical familiarity</h3>${fams.map(([f, v]) => `<div class="gauge small" style="margin-bottom:4px"><span style="min-width:62px">${f}</span>${meter(v)}<span class="v">${Math.round(v)}</span></div>`).join("") || '<div class="muted small">No data yet.</div>'}
    </section>
  </div>
  ${playerCoaches(c) ? "" : `<section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Your recent interventions</h3></div>${c.interventions.length ? `<div class="list small">${c.interventions.slice(-10).reverse().map(x => `<div class="li"><span>${esc(x.note || x.kind)}</span><span class="bad num">−${x.cost}</span></div>`).join("")}</div>` : '<div class="empty">None — the coach has had a free hand.</div>'}</section>`}`;
};
function mapSelToSlots(sel, formation) { const slots = FORMATIONS[formation]; const used = new Set(); return slots.map(s => { const x = sel.xi.find(y => y.pos === s[0] && !used.has(y.p.id)); if (x) { used.add(x.p.id); return x.p; } return null; }); }
A.setControl = d => { const c = viewerClub(); if (d.v === "gm" && coachHardLimit(c, d.k === "tactics" ? "formation" : d.k) && d.k === "lineup") { toast("Your coach will not accept this."); } c.control[d.k] = d.v;
  if (d.v === "gm" && d.k === "tactics") { const ct = coachTacticsFor(c, null); c.tactics = { ...c.tactics, ...ct }; }
  if (d.v === "gm" && d.k === "lineup" && !c.lineup) { const f = c.control.tactics === "gm" ? c.tactics.formation : coachFormation(c); const sel = autoXI(c, f, availableFor(c, "L"), { comp: "L" }); c.lineup = { formation: f, xi: mapSelToSlots(sel, f).map(p => p ? p.id : null), bench: sel.bench.map(p => p.id) }; }
  if (d.v === "gm" && d.k === "training" && c.training.focus === "coach") c.training.focus = coachTrainingChoice(c, G.cal.date);
  touch(); rerender(); };
C.formation = el => { const c = viewerClub(); c.tactics.formation = el.value; if (c.control.lineup === "gm" && c.lineup) { const chosen = c.lineup.xi.map(id => G.players[id]).filter(Boolean); c.lineup = { formation: el.value, xi: assignToFormation(chosen, el.value).map(p => p ? p.id : null), bench: c.lineup.bench }; } touch(); rerender(); };
C.slider = el => { const c = viewerClub(); c.tactics[el.dataset.k] = +el.value; touch(); };
C.guideYouth = el => { viewerClub().guidelines.youth = el.checked; touch(); };
C.guideCup = el => { viewerClub().guidelines.cup = el.value; touch(); };
A.resetXI = () => { const c = viewerClub(); const f = c.control.tactics === "gm" ? c.tactics.formation : coachFormation(c); const sel = autoXI(c, f, availableFor(c, "L"), { comp: "L" }); c.lineup = { formation: f, xi: mapSelToSlots(sel, f).map(p => p ? p.id : null), bench: sel.bench.map(p => p.id) }; touch(); rerender(); };
A.backCoach = () => { const c = viewerClub(); if (c.lastBacked && G.meta.simNo - c.lastBacked < 16) { toast("You backed him recently — wait a few weeks."); return; } addOrder(c, { t: "backCoach" }); touch(); toast("Order added: publicly back the coach"); renderTop(); };
A.pickSlot = d => {
  const c = viewerClub(); const i = +d.i; const f = c.lineup.formation; const pos = FORMATIONS[f][i][0];
  showModal(() => {
    const avail = clubPlayers(c.id).filter(p => p.squad === "first" || p.squad === "res" || p.squad === "u21").sort((a, b) => effAt(b, pos) - effAt(a, pos));
    return { title: `<h2>Choose a ${posLong(pos).toLowerCase()}</h2>`, sub: "Rating shown is for this position.", body: `<div class="tw"><table class="t compact"><thead><tr><th>Player</th><th>Pos</th><th class="num">Here</th><th>Condition</th><th></th></tr></thead><tbody>${avail.map(p => `<tr><td>${plink(p)} ${statusBadge(p)}</td><td>${posChip(p.pos)}</td><td class="num">${ovrSpan(Math.round(effAt(p, pos)))}</td><td>${meter(p.cond, 100, condCls(p.cond))}</td><td><button class="btn sm" data-a="setSlot" data-i="${i}" data-id="${p.id}">Select</button></td></tr>`).join("")}</tbody></table></div>` };
  });
};
A.setSlot = d => { const c = viewerClub(); const i = +d.i; const xi = c.lineup.xi; const prev = xi.indexOf(d.id); if (prev >= 0) xi[prev] = xi[i]; xi[i] = d.id; c.lineup.bench = (c.lineup.bench || []).filter(id => !xi.includes(id)); closeModal(); touch(); rerender(); };

/* ---------- Training ---------- */
VIEWS.training = () => {
  const c = viewerClub(); const acts = myClubActs(); const gm = c.control.training === "gm";
  const coachPick = coachTrainingChoice(c, G.cal.date);
  const focus = gm ? c.training.focus : coachPick;
  const hard = null; const pc = Math.round(complianceChance(c, "training") * 100);
  const cards = Object.entries(TRAINING_FOCUS).filter(([k]) => k !== "coach").map(([k, f]) => `<button class="choice ${focus === k ? "on" : ""}" ${acts && gm ? `data-a="setFocus" data-v="${k}"` : "disabled"}><span class="t">${f.label}${k === coachPick ? ` <span class="badge acc">${playerCoaches(c) ? "Assistant's choice" : "Coach's choice"}</span>` : ""}</span><span class="d">${f.desc}</span></button>`).join("");
  const ps = clubPlayers(c.id).filter(p => p.squad === "first" || age(p) <= 21).sort((a, b) => (b.ovr - (b.sOvr || b.ovr)) - (a.ovr - (a.sOvr || a.ovr)) || b.pot - a.pot);
  return `<div class="page-h"><div><h1>Training</h1><div class="sub">Two sims a week: the days between them are training days. Development depends on age, professionalism, coaches, facilities and playing time.</div></div>
    <div class="btn-group">${[["coach", playerCoaches(c) ? "Assistant decides" : "Coach decides"], ["gm", "I decide"]].map(([v, l]) => `<button class="${c.control.training === v ? "on" : ""}" ${acts ? `data-a="setControl" data-k="training" data-v="${v}"` : "disabled"}>${l}</button>`).join("")}</div></div>
  ${gm && !playerCoaches(c) ? `<div class="note ${pc < 50 ? "warn" : "info"}" style="margin-bottom:14px">When your plan differs from the coach's (${esc(TRAINING_FOCUS[coachPick].label)} this time), he follows it about ${pc}% of the time and it costs roughly ${interventionCost(c, "training")} relationship per sim.</div>` : `<div class="note" style="margin-bottom:14px">${headCoach(c) ? esc(sname(headCoach(c))) : "The assistant"} will run <b>${esc(TRAINING_FOCUS[coachPick].label.toLowerCase())}</b> sessions before the next sim.</div>`}
  ${campPanel(c, acts && !mgrOnly(c))}
  <section class="panel"><div class="panel-h"><h3>Focus</h3>${gm ? `<div class="row small"><span class="muted">Intensity</span>${btnGroup("int", [[1, "Low"], [2, "Normal"], [3, "High"]].map(([v, l]) => [String(v), l]), String(c.training.intensity || 2), acts ? "setIntensity" : "noop")}</div>` : ""}</div>
    <div class="cols c3">${cards}</div>
    <p class="tiny muted" style="margin-top:10px">Hard training speeds up development but raises the injury risk and drains condition; light training does the opposite.</p></section>
  <section class="panel"><div class="panel-h"><h3>Development this season</h3><span class="small muted">Coaching ${Math.round(staffQ(c.id, ["Head coach", "Assistant coach"], 38))} · Youth coaching ${Math.round(staffQ(c.id, ["Youth coach", "Head of youth"], 35))} · Facilities ${c.fac.train}/10 and ${c.fac.youth}/10</span></div>
    ${table("dev", [{ k: "n", t: "Player", f: p => plink(p), s: p => p.ln }, { k: "sq", t: "Team", f: p => ({ first: "First", res: "Reserves", u21: "U21", u18: "U18" }[p.squad]), s: p => p.squad }, { k: "pos", t: "Pos", f: p => posChip(p.pos) }, { k: "age", t: "Age", cls: "num", f: p => age(p), s: p => age(p), asc: 1 }, { k: "ovr", t: "OVR", cls: "num", f: p => ovrSpan(p.ovr), s: p => p.ovr }, { k: "d", t: "Change", cls: "num", f: p => { const d = p.ovr - (p.sOvr || p.ovr); return `<span class="${d > 0 ? "good" : d < 0 ? "bad" : "muted"}">${d > 0 ? "+" : ""}${d}</span>`; }, s: p => p.ovr - (p.sOvr || p.ovr) }, { k: "pot", t: "Potential", f: p => starHtml(starsFor(p.pot)), s: p => p.pot }, { k: "min", t: "Recent minutes", cls: "num", f: p => Math.round(p.rm || 0), s: p => p.rm || 0 }, { k: "c", t: "Condition", f: p => meter(p.cond, 100, condCls(p.cond)), s: p => p.cond }], ps, { limit: 60 })}
  </section>`;
};
A.setFocus = d => { const c = viewerClub(); c.training.focus = d.v; touch(); rerender(); };
A.setIntensity = d => { const c = viewerClub(); c.training.intensity = +d.v; touch(); rerender(); };
A.noop = () => {};

/* ---------- Fixtures & match report ---------- */
VIEWS.fixtures = () => {
  const c = viewerClub(); const fx = clubFixtures(c.id);
  const comp = App.filters.fxComp || "all";
  const list = fx.filter(f => comp === "all" || f.comp === comp);
  let lastMonth = ""; let rows = "";
  for (const f of list) {
    const m = D.parse(f.date).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
    if (m !== lastMonth) { rows += `<tr><td colspan="6" style="padding-top:16px"><b>${m}</b></td></tr>`; lastMonth = m; }
    const home = f.h === c.id; const opp = home ? f.a : f.h; const r = f.res;
    const out = f.played ? (r.winner === c.id ? "W" : r.winner ? "L" : "D") : "";
    rows += `<tr class="${f.date === G.cal.date ? "me" : ""}"><td class="small">${D.day(f.date)} ${D.fmtShort(f.date)}</td><td><span class="badge">${f.comp === "L" ? "League" : f.comp === "C" ? "Cup" : "Friendly"}</span></td><td class="small muted">${home ? "Home" : "Away"}</td><td>${clink(opp)}</td><td class="num">${f.played ? `<button class="lk res-${out}" data-a="match" data-id="${f.id}"><b>${home ? r.hg + "–" + r.ag : r.ag + "–" + r.hg}</b>${r.pens ? " p" : ""}</button>` : `<span class="muted">${f.comp === "C" ? esc(f.rname || "") : ""}</span>`}</td><td>${out ? formDots([out]) : ""}</td></tr>`;
  }
  return `<div class="page-h"><div><h1>Fixtures</h1><div class="sub">${seasonLabel(G.cal.season)} · league on weekends, cup and extra rounds midweek</div></div>${btnGroup("fxc", [["all", "All"], ["L", "League"], ["C", "Cup"], ["F", "Friendlies"]], comp, "fxComp")}</div>
  <section class="panel"><div class="tw"><table class="t">${rows || '<tr><td class="empty">No fixtures.</td></tr>'}</table></div></section>`;
};
A.fxComp = d => { App.filters.fxComp = d.v; rerender(); };
A.match = d => { MATCH_ID = d.id; showModal(matchWindow); };
let MATCH_ID = null;
function matchWindow() {
  const f = G.fixtures.find(x => x.id === MATCH_ID); if (!f || !f.res) return null;
  const r = f.res; const H = anyClub(f.h), Aw = anyClub(f.a); const st = G.stadiums[H.stadiumId];
  const icon = e => e.t === "g" ? "⚽" : e.t === "y" ? `<span style="display:inline-block;width:9px;height:12px;background:#e8c32a;border-radius:1px"></span>` : e.t === "r" ? `<span style="display:inline-block;width:9px;height:12px;background:#d8322a;border-radius:1px"></span>` : e.t === "i" ? "✚" : e.t === "d" ? `<span title="Goal ruled out">⚑</span>` : e.t === "np" ? `<span title="Penalty appeal waved away">✋</span>` : e.t === "pm" ? `<span title="Penalty missed">✗</span>` : "⇄";
  const disp = e => e.x2 === "soft" ? ` <span class="badge warn" title="Replays suggest a soft decision">soft?</span>` : e.x2 === "harsh" ? ` <span class="badge warn" title="Replays suggest a harsh decision">harsh?</span>` : "";
  const evText0 = e => { const p = G.players[e.p]; if (e.t === "d") return `${plink(p, { short: 1 })} <span class="tiny muted">goal ruled out</span> <span class="badge warn">wrong call?</span>`; if (e.t === "np") return `<span class="tiny muted">Penalty appeal waved away</span> <span class="badge warn">wrong call?</span>`; if (e.t === "pm") return `${plink(p, { short: 1 })} <span class="tiny muted">penalty missed</span>`; if (e.t === "g") return `${plink(p, { short: 1 })}${e.x === "pen" ? " (pen)" : ""}${e.as ? `<span class="tiny muted"> ${esc(G.players[e.as] ? G.players[e.as].ln : "")}</span>` : ""}`; if (e.t === "s") return `${plink(p, { short: 1 })} <span class="tiny muted">⇄ ${esc(G.players[e.out] ? G.players[e.out].ln : "")}</span>`; return plink(p, { short: 1 }) + (e.x === "2y" ? " (2nd yellow)" : ""); };
  const evText = e => evText0(e) + disp(e);
  const evs = r.ev.filter(e => e.t !== "s" || true).map(e => `<div class="ev"><div class="h">${e.s === "h" ? evText(e) + " " + icon(e) : ""}</div><div class="m">${minuteStr(e.m)}'</div><div class="a">${e.s === "a" ? icon(e) + " " + evText(e) : ""}</div></div>`).join("");
  const statRow = (l, a, b, pct) => { const tot = (a + b) || 1; return `<div style="margin-bottom:8px"><div class="between small"><span class="num" style="font-weight:600">${a}${pct ? "%" : ""}</span><span class="muted">${l}</span><span class="num" style="font-weight:600">${b}${pct ? "%" : ""}</span></div><div style="display:flex;gap:3px;height:6px"><div style="flex:${a};background:${H.colors[0] === "#ffffff" ? H.colors[1] : H.colors[0]};border-radius:3px 0 0 3px"></div><div style="flex:${b};background:${Aw.colors[0] === "#ffffff" ? Aw.colors[1] : Aw.colors[0]};border-radius:0 3px 3px 0;opacity:.8"></div></div></div>`; };
  const ln = rows => `<table class="t compact"><tbody>${rows.map(x => { const p = player(x[0]); return `<tr><td class="num muted" style="width:26px">${x[10] || ""}</td><td>${posChip(x[1])}</td><td>${p ? plink(p, { short: 1 }) : "—"}${x[6] ? ' <span class="tiny muted">sub</span>' : ""}${x[4] ? " ⚽".repeat(Math.min(3, x[4])) : ""}${x[9] ? ' <span class="bad">✚</span>' : ""}</td><td class="num tiny muted">${x[2]}'</td><td class="num" style="font-weight:600">${(x[3] / 10).toFixed(1)}</td></tr>`; }).join("")}</tbody></table>`;
  const art = G.news.find(n => n.fix === f.id);
  return { title: `<div class="small muted">${esc(compName(f))} · ${D.day(f.date)} ${D.fmt(f.date)}</div>`, size: "wide",
    body: `<div class="fx" style="margin-bottom:6px"><div class="h">${clink(H, { size: 30 })}</div><div class="score big num">${r.hg}–${r.ag}</div><div class="a">${clink(Aw, { size: 30 })}</div></div>
    <div class="small muted" style="text-align:center;margin-bottom:14px">${r.pens ? `${r.pens[0]}–${r.pens[1]} on penalties · ` : r.et ? "After extra time · " : ""}${st ? esc(st.name) : ""}${r.att ? " · " + r.att.toLocaleString("en-GB") + " spectators" : ""}${r.mom && G.players[r.mom] ? " · Player of the match: " + plink(G.players[r.mom]) : ""}${refOf(f.ref) ? " · Referee: " + rlink(refOf(f.ref)) : ""}</div>
    <div class="cols c2"><div><h3 style="margin-bottom:8px">Match events</h3><div class="timeline">${evs || '<div class="empty">No events.</div>'}</div></div>
    <div><h3 style="margin-bottom:8px">Statistics</h3>${r.st && r.st.h ? statRow("Possession", r.st.h.pos, r.st.a.pos, 1) + statRow("Shots", r.st.h.sh, r.st.a.sh) + statRow("On target", r.st.h.sot, r.st.a.sot) + statRow("Expected goals", r.st.h.xg, r.st.a.xg) + statRow("Corners", r.st.h.co, r.st.a.co) + statRow("Fouls", r.st.h.fo, r.st.a.fo) + statRow("Yellow cards", r.st.h.yc, r.st.a.yc) : ""}
      <div class="small muted" style="margin-top:8px">Formations: ${esc(r.form?.h || "")} vs ${esc(r.form?.a || "")}</div></div></div>
    <div class="cols c2" style="margin-top:14px"><div><h3 style="margin-bottom:6px">${esc(H.name)}</h3>${ln(r.ln.h)}</div><div><h3 style="margin-bottom:6px">${esc(Aw.name)}</h3>${ln(r.ln.a)}</div></div>`,
    foot: art ? `<button class="btn" data-a="article" data-id="${art.id}">Read the match report</button>` : "" };
}

/* ---------- Orders ---------- */
VIEWS.orders = () => {
  const c = viewerClub(); const acts = myClubActs();
  const gmMode = App.role === "gm";
  const sub = (G.submissions[G.meta.simNo] || {})[c.id];
  return `<div class="page-h"><div><h1>Orders</h1><div class="sub">Decisions that involve other clubs, players or money are carried out at the next sim — in the order the commissioner's engine processes them.</div></div>${gmMode ? `<button class="btn pri" data-a="exportTeam">Export team file</button>` : ""}</div>
  ${gmMode ? `<div class="note ${App.lastExport && App.lastExport > App.changedAt ? "good" : "warn"}" style="margin-bottom:14px">${App.lastExport && App.lastExport > App.changedAt ? "Your latest changes are in the team file you exported. Send it to the commissioner." : "You have changes that are not in an exported team file yet."} This league file is sim #${G.meta.simNo}; your team file only works for that sim.</div>` : ""}
  ${!gmMode && sub ? `<div class="note good" style="margin-bottom:14px">A team file for this sim was imported ${new Date(sub.at).toLocaleString()}.</div>` : ""}
  <div class="cols c21">
    <section class="panel"><div class="panel-h"><h2>Pending orders</h2><span class="muted small">${c.orders.length}</span></div>
      ${c.orders.length ? `<div class="list">${c.orders.map(o => `<div class="li"><span>${esc(ORDER_TEXT[o.t] ? ORDER_TEXT[o.t](o) : o.t)}</span>${acts ? `<button class="btn sm ghost" data-a="rmOrder" data-id="${o.id}">Remove</button>` : ""}</div>`).join("")}</div>` : '<div class="empty">No orders. Bids, contract offers, staff hires, loans and releases appear here until the next sim.</div>'}
      <hr class="sep"><h3 style="margin-bottom:6px">What travels with your team file</h3>
      <p class="small ink2">Besides these orders: who decides lineup/tactics/training, your formation, sliders and XI, training plan, coach guidelines, ticket prices, youth budget, squad assignments, transfer-list flags and youth decisions.</p>
    </section>
    <section class="panel"><div class="panel-h"><h3>Front office</h3></div>
      <label class="f">Press statement<span class="h">Published in the league newspaper at the next sim.</span><textarea id="stmt" maxlength="700" placeholder="Say something to the league…" ${acts ? "" : "disabled"}>${esc((c.orders.find(o => o.t === "statement") || {}).text || "")}</textarea></label>
      <button class="btn" style="margin-top:8px" ${acts ? 'data-a="addStatement"' : "disabled"}>Queue statement</button>
      ${mgrOnly(c) ? `<hr class="sep"><p class="small ink2">Money is the general manager's business. Ask him for players under <b>Transfers</b>.</p>` : `<hr class="sep">
      <label class="f">Ask the board for money<select id="brd-k" ${acts ? 'data-c="brdKind"' : "disabled"}><option value="transfer">Extra transfer budget</option><option value="wage">Extra weekly wage budget</option></select></label>
      <label class="f" style="margin-top:8px">Amount (${CUR()})<input id="brd-a" type="number" min="0" step="100" value="${boardAskDefault(c, "transfer")}" ${acts ? "" : "disabled"}><span class="h" id="brd-h">${boardAskHint(c, "transfer")}</span></label>
      <button class="btn" style="margin-top:8px" ${acts ? 'data-a="boardReq"' : "disabled"}>Send request</button>
      <p class="tiny muted" style="margin-top:6px">Board confidence ${Math.round(c.board)}%. Asking lowers it slightly either way.</p>`}
    </section>
  </div>`;
};
A.rmOrder = d => { removeOrder(viewerClub(), d.id); touch(); rerender(); };
A.addStatement = () => { const t = document.getElementById("stmt").value.trim(); if (!t) return; addOrder(viewerClub(), { t: "statement", text: t }); touch(); toast("Statement queued"); rerender(); };
/* sensible amounts for a budget request, in the money of the era */
function boardAskMax(c, kind) { const rev = estRevenue(c); return kind === "wage" ? niceRound(Math.max(c.budget.wage * .4, rev * .1 / 52)) : niceRound(Math.max(c.cash * .6, rev * .3)); }
function boardAskDefault(c, kind) { return kind === "wage" ? niceRound(Math.max(c.budget.wage * .1, 1)) : niceRound(Math.max(c.budget.transfer * .3, estRevenue(c) * .08)); }
function boardAskHint(c, kind) { return `The board will consider up to about ${kind === "wage" ? fmtWage(boardAskMax(c, kind)) : fmtMoney(boardAskMax(c, kind))}.`; }
C.brdKind = el => { const c = viewerClub(); const a = document.getElementById("brd-a"), h = document.getElementById("brd-h"); if (a) a.value = boardAskDefault(c, el.value); if (h) h.textContent = tr(boardAskHint(c, el.value)); };
A.boardReq = () => { const k = document.getElementById("brd-k").value; const a = Math.max(0, +document.getElementById("brd-a").value || 0); if (!a) return; addOrder(viewerClub(), { t: "board", kind: k, amount: a }); touch(); toast("Request queued for the next sim"); rerender(); };

/* extra contract lines: clauses, agent, sell-on, add-ons */
function conClausesKv(p) {
  const con = p.con || {}; const a = agentOf(p); const at = AGENT_TYPES[a.per] || AGENT_TYPES.friendly; const out = [];
  if (con.appFee) out.push(`<dt>Appearance fee</dt><dd>${fmtMoney(con.appFee)} per game</dd>`);
  if (con.rise) out.push(`<dt>Yearly rise</dt><dd>+${con.rise}% each summer</dd>`);
  if (con.relCut) out.push(`<dt>Relegation clause</dt><dd>Wage −${con.relCut}% if relegated</dd>`);
  if (con.promoBonus) out.push(`<dt>Promotion bonus</dt><dd>${fmtMoney(con.promoBonus)}</dd>`);
  if (con.loyalty) out.push(`<dt>Loyalty bonus</dt><dd>${fmtMoney(con.loyalty)} at the end of the contract</dd>`);
  out.push(`<dt>Agent</dt><dd>${esc(a.name)} <span class="muted">· ${esc(a.rel ? a.rel : a.agency || "")}</span> <span class="badge">${at.label}</span> <span class="small muted">· ${p.ag}% of any fee</span></dd>`);
  if (p.sellOn && G.clubs[p.sellOn.club]) out.push(`<dt>Sell-on clause</dt><dd>${p.sellOn.pct}% of a future fee goes to ${clink(p.sellOn.club)}</dd>`);
  if (p.addOns && p.addOns.length) out.push(`<dt>Add-ons</dt><dd>${p.addOns.map(x => `<span>${fmtMoney(x.amt)}</span> ${esc(ADDON_TYPES[x.c].replace("{n}", x.n))} <span class="muted small">→ ${esc(cn(x.to))}</span>`).join("<br>")}</dd>`);
  return out.join("");
}

/* pre-season: pick a training camp or a tour (20 June – 10 August) */
function campPanel(c, acts) {
  const done = c.campSeason === G.cal.season && c.camp && CAMPS[c.camp.k];
  const q = c.orders.find(o => o.t === "camp");
  if (done) return `<section class="panel"><div class="panel-h"><h3>Pre-season</h3><span class="badge good">${CAMPS[c.camp.k].label}</span></div><p class="small ink2" style="margin:0">${CAMPS[c.camp.k].desc}${G.cal.date <= c.camp.until ? ` <span>Training bonus active until ${D.fmtShort(c.camp.until)}.</span>` : ""}</p></section>`;
  if (!campWindow(G.cal.date)) return "";
  const cards = Object.entries(CAMPS).map(([k, x]) => { const cost = campCost(c, k), earn = campEarn(c, k); const lock = x.minRep && c.rep < x.minRep;
    const fx = [x.fit ? `<span class="good">Fitness ×${x.fit}</span>` : "", x.fam ? `<span>Tactics +${x.fam}</span>` : "", x.morale ? `<span class="${x.morale > 0 ? "good" : "bad"}">Morale ${x.morale > 0 ? "+" : ""}${x.morale}</span>` : "", x.inj ? '<span class="bad">Injury risk</span>' : "", x.cond ? `<span class="bad">Condition ${x.cond}</span>` : "", x.fans ? `<span class="good">Fans +${Math.round(x.fans * 100)}%</span>` : ""].filter(Boolean).join(" · ");
    return `<button class="choice ${q && q.camp === k ? "on" : ""}" ${acts && !lock ? `data-a="pickCamp" data-v="${k}"` : "disabled"}><span class="t">${x.label}</span><span class="d">${x.desc}</span><span class="small">${earn ? `<b class="good">+${fmtMoney(earn)}</b>` : cost ? `<b>${fmtMoney(cost)}</b>` : '<b>Free</b>'}${fx ? " · " + fx : ""}</span>${lock ? '<span class="tiny muted">Only for bigger clubs</span>' : ""}</button>`; }).join("");
  return `<section class="panel"><div class="panel-h"><h3>Pre-season camp</h3><span class="small muted">${q ? "Leaves at the next sim" : "Choose before 10 August — one per summer"}</span></div><div class="cols c3">${cards}</div></section>`;
}
A.pickCamp = d => { const c = viewerClub(); c.orders = c.orders.filter(o => o.t !== "camp"); if (d.v !== "home") addOrder(c, { t: "camp", camp: d.v }); else c.campSeason = G.cal.season, c.camp = { k: "home", until: G.cal.date }; touch(); toast(d.v === "home" ? "Staying at home this summer" : "Camp booked — the team leaves at the next sim"); rerender(); };

/* ---------- registration & shirt numbers ---------- */
function regCols(c, base) {
  const acts = myClubActs(); const nums = G.settings.squadNumbers !== false; const win = regWindow();
  const cols = base.filter(x => x.k !== "num" && x.k !== "sel");
  if (nums) cols.unshift({ k: "num", t: "#", cls: "num", f: p => acts ? `<input type="number" min="1" max="99" value="${p.num || ""}" data-c="setNum" data-id="${p.id}" style="width:58px;padding:4px 6px" aria-label="Shirt number">` : (p.num || "–"), s: p => p.num || 999, asc: 1 });
  cols.push({ k: "ovr", t: "OVR", cls: "num", f: p => ovrSpan(p.ovr), s: p => p.ovr });
  if (regOn()) { const regCol = { k: "reg", t: "Registered", f: p => regFree(p) ? '<span class="badge">U21 — free</span>' : acts && win ? `<button class="btn sm reg-btn ${isRegistered(p, c) ? "on" : ""}" data-a="regTogB" data-id="${p.id}" aria-pressed="${isRegistered(p, c)}">${isRegistered(p, c) ? "✓ Registered" : "Register"}</button>` : (isRegistered(p, c) ? '<span class="badge good">✓ Registered</span>' : '<span class="badge bad">Not registered</span>'), s: p => regFree(p) ? 1 : isRegistered(p, c) ? 2 : 0 };
    cols.unshift(regCol); }
  return cols;
}
function regNote(c) {
  if (!regOn()) return `<div class="note small" style="margin-bottom:12px"><span>Squad registration is switched off in this league (Commissioner → Rules). You can still set shirt numbers here.</span></div>`;
  const n = regSenior(c), m = regMax();
  return `<div class="note ${n > m ? "bad" : regWindow() ? "info" : ""} small" style="margin-bottom:12px"><b>Squad list: ${n}/${m} registered.</b> <span>Only registered players can play in league and cup games. Players aged 21 or younger don't need a place.</span> <span>${regWindow() ? (G.settings.windows ? "The list can be changed while the transfer window is open." : "The list can be changed at any time.") : "The list is locked until the next transfer window. Free agents can still be registered when they sign."}</span>${myClubActs() && regWindow() ? `<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" data-a="regFill">Fill free places with the best players</button><a class="btn sm ghost" href="#/staff">Let the assistant GM handle it</a></div>` : ""}</div>`;
}
C.setNum = el => { const p = G.players[el.dataset.id]; const n = Math.round(+el.value); if (!(n >= 1 && n <= 99)) { toast("Pick a number from 1 to 99"); rerender(); return; } const o = setShirtNumber(p, n); touch(); toast(o ? `${pname(p)} takes no. ${n}; ${pname(o)} gets ${o.num || "a new number"}` : `${pname(p)} now wears no. ${n}`); rerender(); };
A.regTogB = d => { const c = viewerClub(); const p = G.players[d.id]; const err = regToggle(c, p); if (err) toast(err, 3500); touch(); rerender(); };
A.regFill = () => { const c = viewerClub(); const before = regSenior(c); regAutoFill(c); touch(); rerender(); const n = regSenior(c) - before; toast(n ? `${plural(n, "player")} registered` : regSenior(c) >= regMax() ? "The list is already full" : "Nobody left to register"); };
C.regTog = el => { const c = viewerClub(); const p = G.players[el.dataset.id]; const err = regToggle(c, p); if (err) toast(err, 3500); touch(); rerender(); };
function caseInbox(l) { const c = G.clubs[l.cid]; const cs = c && (c.cases || []).find(x => x.id === l.id); const pb = `<button class="btn ghost" data-a="player" data-id="${l.pid}">Open player</button>`; if (!cs) return `<span class="small muted">This case is closed.</span> ${pb}`; return `<div class="stack" style="gap:8px">${caseButtons(c, cs, myClubActs() && c === viewerClub())}<div>${pb}</div></div>`; }
A.goTab = d => { App.tabs[d.k] = d.v; closeModal(); go(d.r); rerender(); };

