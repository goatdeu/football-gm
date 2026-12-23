/* =====================================================================
   22 DEPUTIES UI — assistant GM settings, head of women's football,
   one inbox for both teams, office summary, shared club identity
   ===================================================================== */

/* ---------- both teams of one GM ---------- */
function inboxTeams(c) {
  const out = [c]; const home = homeClubOf(c); const w = womenOf(home);
  if (home !== c && home.human === c.human) out.push(home);
  if (w && w !== c && w.human && w.human === c.human) out.push(w);
  return out;
}
let INBOX_TEAM = new WeakMap();
function inboxFor(c) {
  const teams = inboxTeams(c); INBOX_TEAM = new WeakMap(); const all = [];
  for (const t of teams) for (const m of G.inbox[t.id] || []) { INBOX_TEAM.set(m, gOf(t)); all.push(m); }
  if (teams.length === 1) return all;
  return all.map((m, i) => [m, i]).sort((a, b) => (b[0].d || "").localeCompare(a[0].d || "") || a[1] - b[1]).map(x => x[0]);
}
/* alerts from the other team and from deputies, for the office */
function deputyAlerts(c) {
  const out = []; const h = homeClubOf(c);
  if (agmActive(c)) { const a = agmCfg(c); out.push(`<b>Your assistant GM is in charge.</b> <span>${a.vacation ? "You are on vacation." : `No team file for ${plural(h.agmMiss || 0, "sim")}.`}</span> <a class="lk" href="#/staff">Settings</a>`); }
  for (const t of inboxTeams(c)) {
    if (t === c) continue; const lbl = gOf(t) === "f" ? "Women's team" : "Men's team";
    const aw = Object.values(G.offers).filter(o => awaitingClub(o) === t.id).length;
    if (aw && !womenHead(t)) out.push(`<b>${lbl}:</b> ${plural(aw, "transfer offer")} waiting for your answer. <button class="lk" data-a="switchTeam" data-id="${t.id}">Open</button>`);
    if (t.sponsorOffers.length && !womenHead(t)) out.push(`<b>${lbl}:</b> sponsor offers waiting. <button class="lk" data-a="switchTeam" data-id="${t.id}">Open</button>`);
    if (!headCoach(t)) out.push(`<b>${lbl}:</b> no head coach. <button class="lk" data-a="switchTeam" data-id="${t.id}">Open</button>`);
    if (wageBill(t.id) > t.budget.wage * 1.05) out.push(`<b>${lbl}:</b> over the wage budget.`);
    const unread = (G.inbox[t.id] || []).filter(m => !m.read).length; if (unread) out.push(`<b>${lbl}:</b> ${plural(unread, "unread message")}. <a class="lk" href="#/inbox">Inbox</a>`);
  }
  return out;
}
function teamSummaryPanel(c, t, label) {
  const row = standingsCached(t.divId).find(r => r.id === t.id) || { pos: "–", pts: 0, p: 0 };
  const nf = nextFixture(t.id); const howf = gOf(t) === "f" ? womenHead(t) : null;
  const inj = clubPlayers(t.id, "first").filter(p => p.inj).length; const lastRes = G.fixtures.filter(f => f.played && (f.h === t.id || f.a === t.id)).slice(-1)[0];
  return `<section class="panel"><div class="panel-h"><h3>${label}</h3><button class="btn sm" data-a="switchTeam" data-id="${t.id}">${howf || gOf(t) === "m" ? "View" : "Manage"}</button></div>
    <div class="between" style="margin-bottom:8px"><span>${clink(t, { size: 20 })} <span class="small muted">${esc(divOf(t).name)}</span></span><span class="small"><b>${row.p ? ord(row.pos) : "–"}</b> · ${row.pts} <span class="muted">pts</span> ${formDots(t.form.slice(-5))}</span></div>
    <div class="list small">
      ${lastRes ? `<div class="li"><span class="ink2">Last result</span><span>${clink(lastRes.h === t.id ? lastRes.a : lastRes.h, { short: 1 })} <button class="lk" data-a="match" data-id="${lastRes.id}"><b>${lastRes.h === t.id ? lastRes.res.hg + "–" + lastRes.res.ag : lastRes.res.ag + "–" + lastRes.res.hg}</b></button></span></div>` : ""}
      ${nf ? `<div class="li"><span class="ink2">Next match</span><span>${D.fmtShort(nf.date)} · ${clink(nf.h === t.id ? nf.a : nf.h, { short: 1 })}</span></div>` : ""}
      <div class="li"><span class="ink2">Run by</span><span>${howf ? `${slink(howf)} <span class="badge info">Head of women's football</span>` : "You"}</span></div>
      ${inj ? `<div class="li"><span class="ink2">Injured</span><span>${inj}</span></div>` : ""}
      <div class="li"><span class="ink2">Bank balance</span><span>${fmtMoney(t.cash)}</span></div>
    </div></section>`;
}
function deputyBanner(c) {
  const h = womenHead(c);
  if (h) return `<div class="note info" style="margin-bottom:14px"><b><span>Run by your head of women's football:</span> ${slink(h)}</b> <span>You see everything and get all messages; the decisions within the women's budget are his. Dismiss him under Staff (men's team) to take over yourself.</span></div>`;
  if (agmActive(c)) return `<div class="note warn" style="margin-bottom:14px"><b>Your assistant GM is in charge.</b> <span>${agmCfg(c).vacation ? "Vacation mode is on." : "He stepped in because no team file arrived."}</span> <a class="lk" href="#/staff">Change</a></div>`;
  return "";
}

/* ---------- staff page: who can be hired here ---------- */
function staffRolesFor(c) {
  const womenSide = gOf(c) === "f" && c.parent;
  return STAFF_ROLES.filter(r => (r !== "Head coach" || !playerCoaches(c)) && (r !== AGM_ROLE || (!womenSide && !mgrOnly(c))) && (r !== HOWF_ROLE || (!womenSide && womenOf(c))));
}
A.findStaffRole = d => { App.filters.sm = { ...(App.filters.sm || { ex: false, q: "" }), role: d.r }; App.tabs.stf = "market"; rerender(); };
function deputiesPanel(c) {
  if (gOf(c) === "f" && c.parent) return "";
  const acts = myClubActs(); const a = agmCfg(c); const agm = agmOf(c); const w = womenOf(c); const howf = w ? clubStaff(c.id, HOWF_ROLE)[0] : null;
  const multi = G.meta.mode === "multi";
  const log = (c.agmLog || []).slice(0, 8);
  return `<div class="cols c2" style="margin-bottom:14px">
    <section class="panel"><div class="panel-h"><h3>Assistant GM</h3>${agmActive(c) ? '<span class="badge warn">In charge now</span>' : agm ? '<span class="badge">Standing by</span>' : ""}</div>
      ${agm ? `<p class="small ink2" style="margin-top:0">${slink(agm)} — <span>${multi ? "Does nothing while you're around. He steps in when you go on vacation or stop sending team files — and only does what you tick below." : "Does nothing while you're around. He steps in when you go on vacation — and only does what you tick below."}</span></p>
        <label class="check" style="margin-bottom:8px"><input type="checkbox" ${a.vacation ? "checked" : ""} ${acts ? 'data-c="agmVac"' : "disabled"}> <b>Vacation mode</b> <span>The assistant runs the club from the next sim.</span></label>
        ${multi ? `<label class="f" style="margin-bottom:8px">Step in automatically<select ${acts ? 'data-c="agmAuto"' : "disabled"}>${[[0, "Never"], [1, "After 1 sim without a team file"], [2, "After 2 sims without a team file"], [3, "After 3 sims without a team file"], [5, "After 5 sims without a team file"]].map(([v, l]) => `<option value="${v}" ${a.auto === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>` : ""}
        <div class="small muted" style="margin:6px 0 4px">While in charge he may:</div>
        ${Object.entries(AGM_PERMS).map(([k, l]) => `<label class="check"><input type="checkbox" ${a.perms[k] ? "checked" : ""} ${acts ? `data-c="agmPerm" data-k="${k}"` : "disabled"}> ${l}</label>`).join("")}
        <div class="small muted" style="margin:12px 0 4px"><b>Routine jobs</b> — he does these every week, even while you're around:</div>
        ${Object.entries(ROUTINE_TASKS).map(([k, l]) => `<label class="check"><input type="checkbox" ${routineCfg(c)[k] ? "checked" : ""} ${acts ? `data-c="agmRoutine" data-k="${k}"` : "disabled"}> ${l}</label>`).join("")}
        ${log.length ? `<details style="margin-top:10px"><summary class="small">What he did (${log.length})</summary><div class="list" style="margin-top:6px">${log.map(x => `<div class="li"><span class="small">${esc(x.t)}</span><span class="tiny muted">${D.fmtShort(x.d)}</span></div>`).join("")}</div></details>` : ""}`
      : `<p class="small ink2" style="margin-top:0"><span>${multi ? "Hire an assistant GM to cover for you during a vacation or when you can't send team files for a while. You decide what he may do." : "Hire an assistant GM to cover for you during a vacation. You decide what he may do."}</span></p>${acts ? `<button class="btn sm" data-a="findStaffRole" data-r="${AGM_ROLE}">Find an assistant GM</button>` : ""}`}
    </section>
    <section class="panel" style="grid-column:1/-1"><div class="panel-h"><h3>Briefings</h3></div><p class="small ink2" style="margin-top:0"><span>A regular inbox summary of everything that needs your attention: empty staff posts, expiring contracts, unregistered players, the pitch, sponsors, finances…</span></p>
      <label class="f" style="max-width:320px">How often<select ${acts ? 'data-c="briefFreq"' : "disabled"}>${BRIEF_FREQ.map(([v, l]) => `<option value="${v}" ${briefCfg(c).freq === v ? "selected" : ""}>${l}</option>`).join("")}</select></label></section>
    <section class="panel"><div class="panel-h"><h3>Head of women's football</h3>${howf ? '<span class="badge info">Runs the women\'s team</span>' : ""}</div>
      ${!w ? `<p class="small muted" style="margin-top:0">Only needed once the club has a women's team.</p>`
        : howf ? `<p class="small ink2" style="margin-top:0">${slink(howf)} · ${clink(w)}<br><span>Runs the women's team on its own budget: transfers, contracts, staff, sponsors and the academy. You keep seeing everything, and every message from the women's side lands in your inbox. Dismiss him to take over yourself.</span></p>`
        : `<p class="small ink2" style="margin-top:0">${clink(w)}<br><span>You run the women's team yourself. Hire a head of women's football to hand over the day-to-day work — within the women's budget.</span></p>${acts ? `<button class="btn sm" data-a="findStaffRole" data-r="${HOWF_ROLE}">Find a head of women's football</button>` : ""}`}
    </section></div>`;
}
C.agmVac = el => { const c = homeClubOf(viewerClub()); agmCfg(c).vacation = el.checked; touch(); rerender(); toast(el.checked ? "Vacation mode on — your assistant takes over at the next sim" : "Vacation mode off — welcome back"); };
C.agmAuto = el => { agmCfg(viewerClub()).auto = +el.value; touch(); };
C.agmRoutine = el => { routineCfg(viewerClub())[el.dataset.k] = el.checked; touch(); toast(el.checked ? "Your assistant GM takes care of this from now on" : "You handle this yourself again"); };
C.briefFreq = el => { briefCfg(viewerClub()).freq = el.value; touch(); };
/* office: live to-do list */
function todoPanel(c) {
  const items = todoList(c); const acts = myClubActs();
  const R = agmOf(c) ? routineCfg(c) : null; const on = R ? Object.keys(ROUTINE_TASKS).filter(k => R[k]).length : 0;
  return `<section class="panel todo"><div class="panel-h"><h2>To do</h2><span class="small muted">${items.length ? plural(items.length, "item") : "All clear"}</span></div>
    ${items.length ? `<div class="list">${items.map(x => `<div class="li todo-${x.sev}"><span class="small"><span class="dot-${x.sev}" aria-hidden="true"></span>${x.txt}</span>${x.link ? `<button class="btn sm" data-a="goTab" data-r="${x.link.r}"${x.link.k ? ` data-k="${x.link.k}" data-v="${x.link.v}"` : ""}>Open</button>` : ""}</div>`).join("")}</div>` : `<p class="small muted" style="margin:0">Nothing needs your attention right now.</p>`}
    <div class="row small muted" style="margin-top:10px;gap:10px;flex-wrap:wrap"><span>Briefing: ${esc((BRIEF_FREQ.find(f => f[0] === briefCfg(c).freq) || BRIEF_FREQ[1])[1].toLowerCase())}</span><span>${agmOf(c) ? `Assistant GM handles ${plural(on, "routine job")}` : "No assistant GM"}</span>${acts ? `<a class="lk" href="#/staff">Settings</a>` : ""}</div></section>`;
}
C.agmPerm = el => { agmCfg(viewerClub()).perms[el.dataset.k] = el.checked; touch(); };

/* ---------- shared identity for women's sections ---------- */
const idSrc = c => c && gOf(c) === "f" && c.parent && !c.ownIdentity && G.clubs[c.parent] ? G.clubs[c.parent] : c;
A.idOwn = d => { const c = viewerClub(); if (!c || !c.parent) return; if (d.v === "1") { c.ownIdentity = true; const p = G.clubs[c.parent]; if (!c.crest && p.crest) c.crest = JSON.parse(JSON.stringify(p.crest)); if (!c.kits && p.kits) c.kits = JSON.parse(JSON.stringify(p.kits)); c.colors = [...p.colors]; } else { c.ownIdentity = false; c.colors = [...G.clubs[c.parent].colors]; } touch(); rerender(); };
function syncWomenColors() { for (const w of Object.values(G.clubs)) if (gOf(w) === "f" && w.parent && !w.ownIdentity && G.clubs[w.parent]) w.colors = [...G.clubs[w.parent].colors]; }

