/* =====================================================================
   06q ASSISTANT — to-do list, regular briefings and routine tasks
   todoList(c): what needs the GM's attention right now (office panel).
   Briefings: an inbox summary weekly / every two weeks / monthly.
   Routine tasks: chores the assistant GM handles even while you are
   around (squad registration, empty staff posts, renewals, sponsors).
   ===================================================================== */
const ROUTINE_TASKS = {
  registration: "Keep the squad registration list full with our best players",
  staff: "Fill empty staff posts (not the head coach)",
  contracts: "Renew contracts of key players before they run out",
  sponsors: "Sign the best sponsor offers before the deadline"
};
const BRIEF_FREQ = [["off", "Off"], ["week", "Every week"], ["2weeks", "Every two weeks"], ["month", "Every month"]];
function briefCfg(c) { const h = homeClubOf(c); if (!h.brief) h.brief = { freq: "week", last: "" }; return h.brief; }
function routineCfg(c) { const a = agmCfg(c); if (!a.routine) a.routine = { registration: false, staff: false, contracts: false, sponsors: false }; return a.routine; }

/* posts a club should have filled, by level */
function wantedRoles(c) {
  const t = divOf(c).tier;
  return t <= 1 ? ["Head coach", "Assistant coach", "Goalkeeping coach", "Fitness coach", "Physio", "Head of youth", "Youth coach", "Chief scout", "Scout", "Groundskeeper"]
    : t === 2 ? ["Head coach", "Assistant coach", "Goalkeeping coach", "Physio", "Youth coach", "Chief scout", "Groundskeeper"]
    : ["Head coach", "Assistant coach", "Physio", "Youth coach", "Groundskeeper"];
}
function windowClosingSoon(date) { if (!G.settings.windows) return false; const m = D.m(date), d = D.d(date); return (m === 8 && d >= 21) || (m === 1 && d >= 22); }

function todoList(c, plain) {
  if (!c) return []; const out = []; const nm = p => plain ? pname(p) : plink(p, { short: 1 }); const date = G.cal.date; const m = D.m(date);
  const add = (sev, txt, link, k) => out.push({ sev, txt, link, k });
  // registration
  if (regOn()) {
    const unreg = clubPlayers(c.id, "first").filter(p => !(p.loan && p.loan.from === c.id) && !regFree(p) && !isRegistered(p, c));
    const free = regMax() - regSenior(c);
    if (regWindow() && unreg.length && free <= 0) add("mid", `${plural(unreg.length, "first-team player")} not registered and the list is full (${regSenior(c)}/${regMax()}) — swap someone out if they should play.`, { r: "squad", k: "squadView", v: "register" }, "reg");
    else if (regWindow() && unreg.length) add(windowClosingSoon(date) ? "high" : "mid", `${plural(unreg.length, "first-team player")} not registered — they can't play${windowClosingSoon(date) ? ". The window closes soon" : ""}.`, { r: "squad", k: "squadView", v: "register" }, "reg");
    else if (!regWindow() && unreg.length) add("low", `${plural(unreg.length, "player")} not registered; the list opens again with the next window.`, { r: "squad", k: "squadView", v: "register" }, "reg");
    if (regWindow() && free > 0 && !unreg.length) add("low", `${plural(free, "free place")} on the squad list.`, { r: "squad", k: "squadView", v: "register" }, "regfree");
  }
  // staff
  const vac = wantedRoles(c).filter(r => !clubStaff(c.id, r).length);
  if (!headCoach(c)) add("high", "No head coach — the team is without a manager.", { r: "staff" }, "hc");
  const vac2 = vac.filter(r => r !== "Head coach"); if (vac2.length > 3) add("mid", `${plural(vac2.length, "empty staff post")}.`, { r: "staff" }, "staff"); else for (const r of vac2) add("mid", `Empty staff post: ${r.toLowerCase()}.`, { r: "staff" }, "staff-" + r);
  // contracts
  const exp = clubPlayers(c.id, "first").filter(p => p.con && contractYears(p) <= 1 && p.con.status !== "youth");
  const key = exp.filter(p => p.con.status === "key" || p.con.status === "first");
  if (key.length && (m >= 1 && m <= 6 || key.some(p => p.con.status === "key"))) add(m >= 3 && m <= 6 ? "high" : "mid", `Contracts ending 30 June: ${key.slice(0, 4).map(nm).join(", ")}${key.length > 4 ? ` +${key.length - 4}` : ""}.`, { r: "contracts" }, "con");
  else if (exp.length && m >= 1 && m <= 6) add("low", `${plural(exp.length, "contract")} ending 30 June.`, { r: "contracts" }, "con");
  const sexp = clubStaff(c.id).filter(s => s.con && !s.volunteer && s.con.until <= G.cal.season + 1 && s.role !== AGM_ROLE);
  if (sexp.length && m >= 2 && m <= 6) add("low", `${plural(sexp.length, "staff contract")} ending 30 June.`, { r: "staff" }, "scon");
  // infrastructure
  const st = G.stadiums[c.stadiumId];
  if (st && st.pitch < 55) add(st.pitch < 40 ? "high" : "mid", `Pitch condition ${st.pitch}/100 — bumpy pitches cause injuries. Hire a better groundskeeper or relay the pitch.`, { r: "stadium" }, "pitch");
  const peers = divOf(c).clubIds.map(id => G.clubs[id]).filter(Boolean); const avgT = peers.reduce((t, x) => t + x.fac.train, 0) / Math.max(1, peers.length), avgY = peers.reduce((t, x) => t + x.fac.youth, 0) / Math.max(1, peers.length);
  if (c.fac.train < avgT - 1.5) add("low", `Training facilities (${c.fac.train}/10) are behind the league average (${avgT.toFixed(1)}).`, { r: "stadium" }, "fac");
  if (c.fac.youth < avgY - 1.5) add("low", `Youth facilities (${c.fac.youth}/10) are behind the league average (${avgY.toFixed(1)}).`, { r: "stadium" }, "facy");
  // money & business
  if (c.sponsorOffers.length) add(m === 8 && D.d(date) >= 20 ? "high" : "mid", "Sponsor offers are waiting — choose before 31 August.", { r: "sponsors" }, "spo");
  if (wageBill(c.id) > c.budget.wage) add("mid", `Over the wage budget by ${fmtWage(wageBill(c.id) - c.budget.wage)}.`, { r: "finances" }, "wage");
  if (c.cash < 0) add("high", `The bank balance is negative (${fmtMoney(c.cash)}).`, { r: "finances" }, "cash");
  if (c.board < 35) add("high", `Board confidence is low (${Math.round(c.board)}%).`, { r: "office" }, "board");
  // squad & decisions
  const fit = clubPlayers(c.id, "first").filter(p => !p.inj).length; if (fit < G.settings.squadMin) add(regWindow() || !G.settings.windows ? "high" : "mid", `Only ${fit} fit first-team players (minimum ${G.settings.squadMin}).`, { r: "transfers" }, "squad");
  const aw = Object.values(G.offers).filter(o => awaitingClub(o) === c.id).length; if (aw) add("mid", `${plural(aw, "transfer offer")} waiting for your answer.`, { r: "transfers" }, "offers");
  if ((c.cases || []).length) add("mid", `${plural(c.cases.length, "discipline case")} waiting for your decision.`, { r: "contracts", k: "ct", v: "disc" }, "disc");
  const yd = clubPlayers(c.id).filter(p => p.ykeep != null && p.squad !== "first").length; if (yd && m >= 5 && m <= 6) add("mid", `${plural(yd, "youth decision")} due by 1 July.`, { r: "youth" }, "youth");
  if (typeof campWindow === "function" && campWindow(date) && c.campSeason !== G.cal.season && !c.orders.some(o => o.t === "camp")) add("low", "Pre-season: choose a training camp or a tour.", { r: "training" }, "camp");
  if (c.coachRequest) add("low", `The coach wants a ${c.coachRequest.pos} rated ${c.coachRequest.minOvr}+.`, { r: "transfers" }, "req");
  if (windowClosingSoon(date)) add("low", "The transfer window closes soon.", { r: "transfers" }, "win");
  const rank = { high: 0, mid: 1, low: 2 }; return out.sort((a, b) => rank[a.sev] - rank[b.sev]);
}

/* ---------- routine tasks (weekly, human clubs with an assistant GM) ---------- */
function routineTick(date) {
  for (const c of Object.values(G.clubs)) {
    if (!c.human || womenHead(c)) continue; const h = homeClubOf(c); if (!agmOf(h)) continue; const R = routineCfg(h);
    try {
      if (R.registration && regOn() && regWindow()) routineRegistration(c);
      if (R.staff && !deputyFor(c, "staff")) routineStaff(c);
      if (R.contracts && !deputyFor(c, "contracts") && contractsSeason(date)) routineContracts(c);
      if (R.sponsors && c.sponsorOffers.length && D.m(date) === 8 && D.d(date) >= 18) { aiChooseSponsors(c); deputyNote(c, "agm", "Sponsor deals signed", "As agreed I signed the best sponsor offers before the deadline.", "finance"); }
    } catch (e) { console.warn("routine", e); }
  }
}
const contractsSeason = date => { const m = D.m(date); return m >= 1 && m <= 6; };
function routineRegistration(c) {
  const list = regList(c); const added = [], swapped = [];
  const cand = () => clubPlayers(c.id).filter(p => (p.squad === "first" || p.squad === "res") && !regFree(p) && !list.includes(p.id) && !(p.loan && p.loan.from === c.id)).sort((a, b) => (a.squad === "first" ? 0 : 1) - (b.squad === "first" ? 0 : 1) || b.ovr - a.ovr);
  for (const p of cand()) { if (regSenior(c) >= regMax()) break; list.push(p.id); added.push(p); }
  for (const p of cand().filter(p => p.squad === "first")) {
    const worst = list.map(id => G.players[id]).filter(x => x && !regFree(x)).sort((a, b) => (a.squad === "first" ? 1 : 0) - (b.squad === "first" ? 1 : 0) || a.ovr - b.ovr)[0];
    if (!worst || (worst.squad === "first" && worst.ovr >= p.ovr - 4)) break;
    const L = regList(c); L.splice(L.indexOf(worst.id), 1); L.push(p.id); swapped.push([p, worst]);
  }
  if (added.length || swapped.length) deputyNote(c, "agm", "Squad list updated", (added.length ? `Registered: ${added.map(pname).join(", ")}.` : "") + (swapped.length ? `${added.length ? "\n\n" : ""}Swapped in: ${swapped.map(([a, b]) => `${pname(a)} for ${pname(b)}`).join(", ")}.` : "") + `\n\nSquad list: ${regSenior(c)}/${regMax()}.`, "player");
}
function routineStaff(c) {
  const vac = wantedRoles(c).filter(r => r !== "Head coach" && !clubStaff(c.id, r).length);
  for (const role of vac.slice(0, 2)) {
    const pool = freeStaff().filter(s => s.role === role || (role === "Assistant coach" && s.role === "Head coach")).sort((a, b) => staffRating({ ...b, role }) - staffRating({ ...a, role }));
    const room = Math.max(0, c.budget.wage - wageBill(c.id));
    const s = pool.find(x => staffDemand(x, c, role) <= Math.max(room * .5, c.budget.wage * .03)) || null; if (!s) continue;
    s.role = role; setStaffClub(s, c.id); s.con = { wage: staffDemand(s, c, role), until: G.cal.season + rnd(1, 2) };
    deputyNote(c, "agm", "Hired: " + sname(s), `The ${role.toLowerCase()} post was empty, so I appointed ${sname(s)} (rating ${Math.round(staffRating(s))}, ${fmtWage(s.con.wage)}, until 30 June ${s.con.until}).`, "staff", { kind: "staff", id: s.id });
  }
}
function routineContracts(c) {
  const before = new Map(clubPlayers(c.id).map(p => [p.id, p.con ? p.con.until : 0]));
  const keep = new Set(clubPlayers(c.id, "first").filter(p => p.con && contractYears(p) <= 1 && (p.con.status === "key" || p.con.status === "first") && age(p) <= 32).map(p => p.id));
  if (!keep.size) return;
  aiRenewals(c);
  for (const p of clubPlayers(c.id)) if (p.con && before.has(p.id) && p.con.until > before.get(p.id)) deputyNote(c, "agm", "Extended: " + pname(p), `I agreed a new contract with ${pname(p)}: ${fmtWage(p.con.wage)} until 30 June ${p.con.until}.`, "contract", { kind: "player", id: p.id });
}

/* ---------- briefings ---------- */
function briefingTick(date) {
  for (const c of Object.values(G.clubs)) {
    if (!c.human || c !== homeClubOf(c)) continue; const B = briefCfg(c); if (B.freq === "off") continue;
    const days = B.freq === "week" ? 7 : B.freq === "2weeks" ? 14 : 28;
    if (B.last && D.diff(B.last, date) < days - 1) continue;
    B.last = date;
    const w = womenOf(c); const teams = [c].concat(w && w.human === c.human ? [w] : []).filter(t => !womenHead(t)); const lines = [];
    for (const t of teams) { const td = todoList(t, true); if (!td.length) continue; if (teams.length > 1) lines.push((gOf(t) === "f" ? "Women's team" : "Men's team") + ":"); for (const x of td) lines.push((x.sev === "high" ? "‼ " : x.sev === "mid" ? "• " : "· ") + stripTags(x.txt)); }
    if (!lines.length) continue;
    const who = agmOf(c) ? "Assistant GM · " + sname(agmOf(c)) : "Club secretary";
    const R = agmOf(c) ? routineCfg(c) : null; const doing = R ? Object.keys(ROUTINE_TASKS).filter(k => R[k]) : [];
    inboxAdd(c.id, who, (B.freq === "month" ? "Monthly" : B.freq === "2weeks" ? "Fortnightly" : "Weekly") + " briefing", "Things to take care of:\n\n" + lines.join("\n") + (doing.length ? `\n\nI'm already taking care of this:\n${doing.map(k => "– " + ROUTINE_TASKS[k]).join("\n")}` : agmOf(c) ? "\n\nI can take routine jobs off your hands — see Staff → Assistant GM." : ""), "board");
  }
}
const stripTags = s => String(s).replace(/<[^>]+>/g, "");

