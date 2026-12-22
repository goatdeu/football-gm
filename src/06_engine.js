/* =====================================================================
   06 ENGINE — the sim step, training, matches, finances, seasons, life
   ===================================================================== */

function inboxAdd(cid, from, subj, body, type, link) {
  const c = G.clubs[cid]; if (!c || !c.human) return; if (c.g === "f") { subj = herify(subj); body = herify(body); }
  const box = G.inbox[cid] = G.inbox[cid] || [];
  box.unshift({ id: nid("m"), d: G.cal.date, from, subj, body, type: type || "info", read: false, link: link || null });
  if (box.length > 300) box.length = 300;
}
function ledger(c, kind, cat, amount) { const f = c.fin[kind]; f[cat] = (f[cat] || 0) + Math.round(amount); }

/* ============ THE SIM STEP ============ */
function simStep() { simStepPre(); return simStepPost(); }
let SIMCTX = null;
const LIVE_RES = new Map();   // fixture id -> result of a match the human watched live
/* everything before the matches are played */
function simStepPre() {
  const date = G.cal.date;
  PR_CACHE = new Map(); markDirty();
  const report = { sim: G.meta.simNo + 1, date, results: [], notes: [], newsFrom: G.meta.seq };
  try { pressTick(); } catch (e) { console.warn("press", e); }
  try { deputiesTick(); } catch (e) { console.warn("deputies", e); }
  resolveAllOrders(report);
  aiManage(date, report);
  if (G.settings.squadNumbers !== false) { markDirty(); for (const c of Object.values(G.clubs)) ensureNumbers(c); }
  const days = clamp(D.diff(G.cal.last, date), 1, 7);
  dailyProcesses(days, date);
  PR_CACHE = new Map();
  SIMCTX = { date, report };
}
/* the matches and everything after them */
function simStepPost() {
  const { date, report } = SIMCTX; SIMCTX = null;
  playFixtures(date, report);
  try { deepTick(date); } catch (e) { console.warn("deep", e); }
  advanceCups();
  advanceContinental();
  advanceInternational();
  try { formatsTick(); } catch (e) { console.warn("formats", e); }
  if (!isMidweek(date)) weeklyProcesses(date, report);
  checkSeasonEnd(report);
  G.cal.last = date; G.cal.date = nextSlot(date); G.meta.simNo++; G.meta.lastSimAt = new Date().toISOString();
  if (D.y(G.cal.date) > G.cal.season && D.m(G.cal.date) >= 7) seasonRollover(report);
  calendarEvents(date, G.cal.date);
  assignRefs(G.cal.date);
  try { pressPreTick(); } catch (e) { console.warn("press", e); }
  pruneNews();
  G.lastSimReport = report;
  markDirty();
  return report;
}

function calendarEvents(prev, now) {
  const crossed = (m, d) => { const y = D.y(now); const t = D.mk(y, m, d); return prev < t && now >= t; };
  if (crossed(1, 2)) newsWindow("open", "winter");
  if (crossed(2, 1)) newsWindow("closed", "winter");
  if (crossed(9, 1)) { newsWindow("closed", "summer"); for (const c of Object.values(G.clubs)) if (c.sponsorOffers.length) { if (c.human) inboxAdd(c.id, "Commercial", "Sponsor deals signed by the board", "You didn't pick sponsors before the deadline, so the board signed the best available offers.", "finance"); aiChooseSponsors(c); } }
}

/* ============ DAILY: training, recovery, development ============ */
const GROWTH = { 15: 5, 16: 5, 17: 5, 18: 4.6, 19: 4.2, 20: 3.8, 21: 3.2, 22: 2.6, 23: 2.0, 24: 1.5, 25: 1.0, 26: .7, 27: .4, 28: .2, 29: .1 };
const DECLINE = { 30: 1.2, 31: 2, 32: 3, 33: 4, 34: 5, 35: 6 };
function staffQ(cid, roles, def) { const xs = clubStaff(cid).filter(s => roles.includes(s.role)); return xs.length ? xs.reduce((t, s) => t + staffRating(s), 0) / xs.length : def; }

function dailyProcesses(days, date) {
  for (const c of Object.values(G.clubs)) {
    let focus = coachTrainingChoice(c, date);
    let intensity = headCoach(c) && headCoach(c).per === "Disciplinarian" ? 3 : 2;
    if (c.human && c.control.training === "gm" && c.training.focus !== "coach") {
      const want = c.training.focus; intensity = c.training.intensity || 2;
      if (want !== focus) {
        const r = coachAccepts(c, "training");
        if (r.ok) { recordIntervention(c, "training", interventionCost(c, "training"), "Training: " + TRAINING_FOCUS[want].label); focus = want; }
        else inboxAdd(c.id, "Coach", "Training plan ignored", r.why, "coach");
      }
    }
    c.lastFocus = focus; c.lastIntensity = intensity;
    trainClub(c, focus, intensity, days);
  }
  for (const id in G.players) { const p = G.players[id]; if (p.clubId) continue; p.cond = clamp(p.cond + days * 4, 30, 100); develop(p, days, { qual: 30, int: 1, focus: null }); if (p.inj) healTick(p, days, null); }
  for (const c of Object.values(G.clubs)) progressProjects(c, days);
}

function trainClub(c, focus, intensity, days) {
  const F = TRAINING_FOCUS[focus] || TRAINING_FOCUS.balanced;
  const coachQ = staffQ(c.id, ["Head coach", "Assistant coach"], 38);
  const youthQ = staffQ(c.id, ["Youth coach", "Head of youth"], 35);
  const fitQ = staffQ(c.id, ["Fitness coach"], 38);
  const gkQ = staffQ(c.id, ["Goalkeeping coach"], 35);
  const physQ = staffQ(c.id, ["Physio"], 35);
  const facT = .85 + c.fac.train * .03, facY = .85 + c.fac.youth * .03;
  const ybf = acadDevMult(c);
  const f = c.human && c.control.tactics === "gm" ? c.tactics.formation : coachFormation(c);
  for (const k in c.fam) if (k !== f) c.fam[k] = Math.max(20, c.fam[k] - .04 * days);
  c.fam[f] = clamp((c.fam[f] || 30) + (F.fam || 1) * days * .35 * (coachQ / 60) * (c.coachRel > 75 ? 1.25 : 1), 0, 100);
  const focusSet = new Set(F.attrs || []);
  const intAdj = intensity === 3 ? -.7 : intensity === 1 ? .9 : 0; const intMult = intensity === 3 ? 1.5 : intensity === 1 ? .6 : 1;
  for (const p of clubPlayers(c.id)) {
    const a = age(p);
    if (p.inj) { healTick(p, days, physQ, c); continue; }
    const rec = (4.5 + fitQ / 30 + (a < 30 ? .8 : 0)) * days;
    p.cond = clamp(p.cond + rec + ((F.cond || 0) * .25 + intAdj) * days, 30, 100);
    if (focus !== "recovery" && chance(days * .0005 * intMult * (p.per.inj / 50) * (1 - fitQ / 220))) { injure(p, rnd(3, 21), "training", c); continue; }
    const youth = p.squad !== "first";
    const cm = youth ? 1 : campTrainingMult(c);
    develop(p, days, { qual: cm * (p.pos === "GK" ? (gkQ * .6 + (youth ? youthCoachQ(c, p.squad, youthQ) : coachQ) * .4) * (youth ? facY * ybf : facT) : (youth ? youthCoachQ(c, p.squad, youthQ) * facY * ybf : coachQ * facT)), int: intensity, focus: focus === "recovery" ? "none" : focusSet, youthMult: F.youth, youthSquad: youth, fitQ });
    p.morale = clamp(p.morale + (62 - p.morale) * .01 * days, 0, 100);
  }
}

/* how good a player can realistically be at his age (rare prodigies are allowed a bit more) */
function maturityCap(p, a) { const m = lerpPts(a, [[15, .7], [16, .74], [17, .78], [18, .83], [19, .88], [20, .92], [21, .95], [22, .975], [23, 1]]); return p.pot * Math.min(1, m + (isProdigy(p) ? .08 : 0)); }
const isProdigy = p => p.pot >= 86 && h01(p.id + "prodigy") < .3;
function develop(p, days, ctx) {
  if (ctx.focus === "none") return;
  const a = age(p); const A = p.a; const w = POS_WEIGHTS[p.pos];
  let changed = false;
  if (a <= 29 && p.ovr < p.pot) {
    let g = (GROWTH[Math.max(15, a)] || .1) * (.55 + p.per.prof / 100 * .9) * Math.pow(Math.max(15, ctx.qual) / 72, .8);
    g *= ctx.int === 3 ? 1.15 : ctx.int === 1 ? .85 : 1;
    if (a <= 23 && !ctx.youthSquad) g *= .75 + Math.min(1, (p.rm || 0) / 300) * .5;
    if (ctx.youthMult && a < 23) g *= ctx.youthMult;
    if (ctx.youthSquad && complexAcademy()) g *= .85 + Math.min(1, (p.ym || 0) / 1500) * .3;
    g *= clamp((p.pot - p.ovr) / 6, .25, 1);
    // nobody is the finished article at 17: young players grow towards their potential step by step
    if (a < 24 && p.ovr >= maturityCap(p, a)) g *= .12;
    const gain = g / 364 * days;
    const fs = ctx.focus instanceof Set ? ctx.focus : null;
    for (const k in w) { A[k] = Math.min(99, A[k] + gain * (.8 + R() * .4) * (fs && fs.size < 20 ? (fs.has(k) ? 1.3 : .85) : 1)); }
    if (fs && fs.size < 20) for (const k of fs) if (!w[k]) A[k] = Math.min(99, A[k] + gain * .6);
    changed = true;
  }
  const da = p.pos === "GK" ? a - 2 : a;
  if (da >= 30) {
    const rate = (DECLINE[Math.min(35, da)] || 7.5) * (1.2 - p.per.prof / 250) * (1 - ((ctx.fitQ || 40) - 40) / 400);
    const per = rate / 364 * days;
    for (const k of ["pace", "stamina", "agility", "strength"]) A[k] = Math.max(1, A[k] - per * (.7 + R() * .6));
    if (da >= 32) for (const k of ["finishing", "dribbling", "firstTouch", "crossing", "tackling", "reflexes", "oneOnOnes", "handling"]) A[k] = Math.max(1, A[k] - per * .45 * (.7 + R() * .6));
    if (a <= 33) for (const k of ["decisions", "composure", "positioning", "vision", "leadership"]) A[k] = Math.min(99, A[k] + per * .25);
    changed = true;
  }
  if (changed) { refreshOvr(p); if (p.ovr > p.pot) p.pot = p.ovr; if (da >= 30) p.pot = p.ovr; }
}

function injure(p, days, cause, c) {
  const physQ = c ? staffQ(c.id, ["Physio"], 35) : 35;
  const d = Math.max(2, Math.round(days * (1.25 - physQ / 160)));
  const types = d <= 7 ? ["Knock", "Bruised ankle", "Tight calf", "Minor strain"] : d <= 28 ? ["Hamstring strain", "Groin strain", "Ankle sprain", "Thigh strain", "Knee knock"] : d <= 70 ? ["Torn hamstring", "Broken foot", "Knee ligament damage", "Stress fracture"] : ["Cruciate ligament rupture", "Broken leg", "Achilles tendon rupture"];
  p.inj = { days: d, type: pick(types), cause };
  if (c && c.human) inboxAdd(c.id, "Medical", "Injury: " + pname(p), `${pname(p)} suffered a ${p.inj.type.toLowerCase()} (${cause}). Expected out: ${d <= 7 ? d + " days" : Math.round(d / 7) + " weeks"}.`, "medical", { kind: "player", id: p.id });
  if (c && d >= 42 && p.ovr >= squadStrength(c.id) - 2) newsInjury(p, c);
}
function healTick(p, days, physQ, c) {
  p.inj.days -= days * (1 + ((physQ || 35) - 50) / 250);
  if (p.inj.days <= 0) { p.inj = null; p.cond = Math.min(p.cond, 72); if (c && c.human) inboxAdd(c.id, "Medical", pname(p) + " is fit again", `${pname(p)} has recovered and is back in training.`, "medical", { kind: "player", id: p.id }); }
}
function progressProjects(c, days) {
  for (const pr of c.projects) {
    const w = days / 7; const pay = pr.cost / pr.weeks * w; c.cash -= pay; pr.paid += pay; ledger(c, "exp", "construction", pay); pr.left -= w;
    if (pr.left <= 0) {
      const st = G.stadiums[c.stadiumId];
      if (pr.kind === "stand") { const s = st.stands[pr.stand]; s.seats += pr.add.seats || 0; s.standing += pr.add.standing || 0; s.vip += pr.add.vip || 0; }
      else if (pr.kind === "convert") { const s = st.stands[pr.stand]; const n = s.standing; s.standing = 0; s.seats += Math.round(n * .55); }
      else if (pr.kind === "roof") st.stands[pr.stand].roof = true;
      else if (pr.kind === "pitch") st.pitch = clamp(st.pitch + 25, 0, 99);
      else if (pr.kind === "train") c.fac.train = Math.min(10, c.fac.train + 1);
      else if (pr.kind === "youth") c.fac.youth = Math.min(10, c.fac.youth + 1);
      inboxAdd(c.id, "Stadium", "Completed: " + pr.label, `"${pr.label}" is finished.`, "finance");
      pr.done = true;
    }
  }
  c.projects = c.projects.filter(x => !x.done);
}

/* ============ MATCHES ============ */
function playFixtures(date, report) {
  assignRefs(date);
  const fx = fixturesOn(date);
  for (const f of fx) {
    let res, hs, as, att;
    const lv = LIVE_RES.get(f.id);
    if (lv) { ({ res, hs, as, att } = lv); LIVE_RES.delete(f.id); }
    else {
      const su = fixtureSetup(f); if (!su) continue; ({ hs, as, att } = su);
      res = simulateMatch(f, hs, as, su.ctx);
    }
    if (f.comp === "N") applyIntl(f, res); else applyMatch(f, res, hs, as, att);
    if (f.ref) try { refRecord(f, res); } catch (e) { console.warn("ref", e); }
    report.results.push(f.id);
  }
  const eFx = fx.filter(f => f.comp === "E"), nFx = fx.filter(f => f.comp === "N"), oFx = fx.filter(f => f.comp !== "E" && f.comp !== "N");
  if (nFx.length) newsInternational(date, nFx);
  if (oFx.length) newsForSlot(date, oFx);
  if (eFx.length) newsContinental(date, eFx);
}

/* sides, crowd and match context for one fixture (also used by live matches) */
function fixtureSetup(f) {
  const H = anyClub(f.h), A = anyClub(f.a); if (!H || !A) { f.played = true; f.res = { hg: 0, ag: 0, winner: null, ev: [], st: {}, ln: { h: [], a: [] } }; return null; }
  if (f.leg === 2) { const l1 = G.fixtures.find(x => x.id === f.leg1); if (l1 && l1.res) f.agg = [l1.res.ag, l1.res.hg]; }
  const side = (X, Y) => X.nt ? ntSide(X.nat, f) : X.guest ? guestSide(X, f) : prepareSide(X, Y, f);
  const hs = side(H, A), as = side(A, H);
  const att = H.guest ? { total: Math.round(H.fans * rndf(.6, .95)), revenue: 0 } : attendance(H, A, f);
  const pitchF = f.neutral || H.guest ? 1 : 1 + Math.max(0, 55 - ((G.stadiums[H.stadiumId] || {}).pitch ?? 70)) / 60; // bumpy pitches cause knocks
  const inj = { h: (H.guest ? .9 : 1.1 - staffQ(H.id, ["Fitness coach"], 38) / 250) * pitchF, a: (A.guest ? .9 : 1.1 - staffQ(A.id, ["Fitness coach"], 38) / 250) * pitchF };
  return { H, A, hs, as, att, ctx: { att: att.total, injMult: inj, ref: refParams(refOf(f.ref), f) } };
}
function attendance(H, A, f) {
  const st = G.stadiums[H.stadiumId]; if (!st) return { total: 0, revenue: 0 };
  const standCap = st.stands.reduce((s, x) => s + x.standing, 0), seatCap = st.stands.reduce((s, x) => s + x.seats, 0), vipCap = st.stands.reduce((s, x) => s + (x.vip || 0), 0) * 12;
  const t = H.ticket, def = ticketDefaults(H.rep);
  if (f.comp === "F") { const tot = Math.min(standCap + seatCap, Math.round(H.fans * rndf(.15, .35))); return { total: tot, revenue: tot * t.seated * .5 }; }
  const last = H.form.slice(-5); const ppg = last.length ? last.reduce((s, r) => s + (r === "W" ? 3 : r === "D" ? 1 : 0), 0) / last.length : 1.4;
  let interest = .42 + H.mood / 220 + (ppg - 1.3) * .08 + (A.rep - H.rep) / 250 + (A.fans > H.fans ? .03 : 0);
  if (A.city === H.city) interest += .18; else if (A.group === H.group && A.nat === H.nat) interest += .05;
  if (f.comp === "C") interest += (f.rname === "Final" ? .5 : f.rname && f.rname.includes("Semi") ? .3 : f.rname && f.rname.includes("Quarter") ? .2 : .02) + (A.rep > H.rep + 10 ? .15 : 0);
  interest = clamp(interest, .15, 1.6);
  const demand = H.fans * interest * 1.25;
  const pf = (d, a) => Math.pow(d / Math.max(1, a), .7);
  const hasStand = standCap > 0;
  const standing = Math.min(standCap, Math.round(demand * (hasStand ? .35 : 0) * pf(def.standing, t.standing)));
  const seated = Math.min(seatCap, Math.round(demand * (hasStand ? .65 : 1) * pf(def.seated, t.seated)));
  const vip = Math.min(vipCap, Math.round(vipCap * clamp(.4 + H.rep / 150, 0, 1) * pf(def.vip, t.vip)));
  return { total: standing + seated + vip, revenue: standing * t.standing + seated * t.seated + vip * t.vip, standing, seated, vip, cap: standCap + seatCap + vipCap };
}

function applyMatch(f, res, hs, as, att) {
  const competitive = f.comp !== "F"; const key = f.comp === "C" || f.comp === "E" ? "C" : "L";
  const sides = res._sides; delete res._sides;
  f.played = true; f.res = res;
  if (hs.gmTouched || as.gmTouched) { f._gm = {}; if (hs.gmTouched) f._gm[hs.club.id] = 1; if (as.gmTouched) f._gm[as.club.id] = 1; }
  const H = hs.club, A = as.club;
  for (const [side, c, opp, isHome] of [[sides.h, H, A, true], [sides.a, A, H, false]]) {
    if (c.guest) continue;
    const gf = isHome ? res.hg : res.ag, ga = isHome ? res.ag : res.hg;
    const outcome = res.winner === c.id ? "W" : res.winner && res.winner !== c.id ? "L" : "D";
    const appeared = new Set(side.pl.map(x => x.p.id));
    if (competitive) for (const p of clubPlayers(c.id)) if (p.susp > 0 && !appeared.has(p.id)) p.susp--;
    for (const x of side.pl) {
      const p = x.p;
      p.cond = Math.round(x.cond); p.rm = (p.rm || 0) + x.min;
      if (!competitive) continue;
      const st = p.st[key]; if (x.sub) st.sb++; else st.ap++;
      st.mi += x.min; st.g += x.g; st.a += x.a; st.yc += x.yc; st.rc += x.rc; st.rs += x.r;
      if ((x.pos === "GK" || POS_GROUP[x.pos] === "DEF") && x.conc === 0 && x.min >= 60) st.cs++;
      if (res.mom === p.id) st.mom++;
      p.tot.ap++; p.tot.g += x.g; p.tot.a += x.a;
      p.form = round1(p.form * .7 + x.r * .3);
      p.morale = clamp(p.morale + (outcome === "W" ? 2.5 : outcome === "L" ? -2 : .3) + (x.r >= 7.5 ? 2 : x.r <= 5.4 ? -2 : 0), 0, 100);
      if (x.rc) { p.susp += x.yc >= 2 ? 1 : rnd(2, 3); if (p.clubId === c.id) redCardFine(c, p); }
      else if (x.yc && key === "L" && st.yc % 5 === 0) p.susp += 1;
      if (x.inj) injure(p, Math.round(Math.pow(R(), 2.2) * 80) + 3, "match", c);
      if (p.con && p.con.appFee && p.clubId === c.id) { c.cash -= p.con.appFee; ledger(c, "exp", "bonuses", p.con.appFee); }
      if (x.g && p.con && p.con.bonusGoal) { c.cash -= p.con.bonusGoal * x.g; ledger(c, "exp", "bonuses", p.con.bonusGoal * x.g); }
      milestoneCheck(p, c, x);
    }
    if (competitive) { c.form.push(outcome); if (c.form.length > 12) c.form.shift(); if (c.human) try { careerMatch(c, opp, outcome, f); pressMaybe(c, "post", f, res); } catch (e) { console.warn("career", e); } else coachRecord(c, outcome); }
    if (isHome && competitive) { const ops = Math.round(att.revenue * .25 + att.total * .6 * TX()); c.cash += att.revenue - ops; ledger(c, "inc", "tickets", att.revenue); ledger(c, "exp", "matchday", ops); (c.attHist = c.attHist || []).push({ d: f.date, att: att.total, cap: att.cap, rev: Math.round(att.revenue), opp: opp.id, comp: f.comp }); if (c.attHist.length > 40) c.attHist.shift(); }
    if (isHome && !competitive && att.revenue) { c.cash += att.revenue; ledger(c, "inc", "friendlies", att.revenue); }
    if (!isHome) { const tc = Math.round((2000 + c.rep * 250) * TX()); c.cash -= tc; ledger(c, "exp", "travel", tc); }
    if (f.comp === "C" && res.winner === c.id) { const prize = Math.round(tvFor(divOf(c).rep) * .012 * f.round); c.cash += prize; ledger(c, "inc", "prize", prize); }
    if (f.comp === "E") { const w = (G.cont[f.cc] || {}).w || 1; const prize = Math.round(tvFor(80) * .006 * w * (outcome === "W" ? 1.6 : outcome === "D" ? 1.2 : 1)); c.cash += prize; ledger(c, "inc", "prize", prize); if (outcome === "W") popAdd(c, .8); }
  }
  if (competitive && res.winner) { const w = G.clubs[res.winner], l = res.winner === H.id ? A : H; if (w && w.rep < l.rep - 15 && f.comp !== "F") { w.rep = clamp(w.rep + .4, 1, 99); } }
}

function milestoneCheck(p, c, x) {
  const ap = p.tot.ap, g = p.tot.g;
  if (ap === 1 && age(p) <= 19) newsDebut(p, c, x);
  if ([100, 200, 300, 400, 500].includes(ap)) newsMilestone(p, c, ap + " appearances");
  if (x.g) { for (const m of [50, 100, 150, 200, 250]) if (g >= m && g - x.g < m) newsMilestone(p, c, m + " career goals"); }
  if (x.g >= 3) newsHatTrick(p, c, x.g);
}

/* ============ WEEKLY ============ */
function weeklyProcesses(date, report) {
  const inSeason = G.cal.phase === "season" || (D.m(date) >= 8 || D.m(date) <= 5);
  try { dealsWeekly(); } catch (e) { console.warn("deals", e); }
  try { regWeekly(); } catch (e) { console.warn("reg", e); }
  try { routineTick(date); briefingTick(date); } catch (e) { console.warn("assistant", e); }
  try { careerWeekly(); } catch (e) { console.warn("career", e); }
  for (const c of Object.values(G.clubs)) {
    stadiumPrideWeekly(c); if (c.cases && c.cases.length) casesWeekly(c);
    financesWeekly(c, date, inSeason);
    boardFansMedia(c, date);
    weeklyCoachRelationship(c);
    weeklyMorale(c);
    if (c.human) try { visionWeekly(c); dressingWeekly(c); } catch (e) { console.warn("v18 weekly", e); }
    academyWeekly(c);
    updatePopularity(c);
    pitchCare(c);
    autoVolunteers(c);
  }
  youthLeagueWeek(date);
  if (G.cal.phase === "preseason" && D.m(date) === 8) G.cal.phase = "season";
  if (D.m(date) === 3 && D.d(date) <= 7) for (const c of Object.values(G.clubs)) if (c.human) contractReminders(c);
  randomEvents(date);
}

/* empty youth-coach, physio and groundskeeper posts are covered by local volunteers */
function autoVolunteers(c) {
  for (const role of AUTO_VOLUNTEER_ROLES) {
    if (clubStaff(c.id, role).length) continue;
    const q = clamp(Math.round(22 + (divOf(c).rep || 40) * .25 + rnd(-6, 8)), 18, 52);
    const s = makeVolunteer(makeStaff({ nat: hnat(c), role, q, clubId: c.id, age: rnd(24, 68), g: chance(.35) ? "f" : undefined })); s.con.until = G.cal.season + 1; markDirty();
    if (c.human) inboxAdd(c.id, "Staff", `Volunteer ${role.toLowerCase()}: ${sname(s)}`, `The ${role.toLowerCase()} post was empty, so ${sname(s)} from ${c.city} has stepped in as an unpaid volunteer (rating ${Math.round(staffRating(s))}). Hire a paid professional under Staff for better quality — the volunteer will step aside.`, "staff", { kind: "staff", id: s.id });
  }
}
function pitchCare(c) {
  const st = G.stadiums[c.stadiumId]; if (!st) return; const gk = clubStaff(c.id, "Groundskeeper")[0];
  const target = 45 + (gk ? staffRating(gk) * .5 : 5) + (st.stands.some(s => s.roof) ? 3 : 0);
  st.pitch = clamp(st.pitch + (target - st.pitch) * .04, 10, 99);
}
function financesWeekly(c, date, inSeason) {
  const d = divOf(c); const st = G.stadiums[c.stadiumId];
  const spon = clubSponsors(c.id).filter(x => x.start <= G.cal.season && x.until >= G.cal.season).reduce((s, x) => s + x.amount, 0) / 52;
  const tv = inSeason ? tvFor(d.rep) * .5 / 43 : 0;
  const tx = TX(); const merch = c.fans * (.5 + c.rep / 100) * .9 * (.7 + c.mood / 170) * tx;
  const members = c.fans * 4 / 52 * tx;
  const wages = wageBill(c.id), staff = staffBill(c.id);
  const upkeep = ((st ? capacityOf(st) : 5000) * 1.1 + (c.fac.train + c.fac.youth) * 900) * tx;
  const youth = c.budget.youth / 52;
  c.cash += spon + tv + merch + members - wages - staff - upkeep - youth;
  ledger(c, "inc", "sponsors", spon); ledger(c, "inc", "tv", tv); ledger(c, "inc", "merchandise", merch); ledger(c, "inc", "members", members);
  ledger(c, "exp", "wages", wages); ledger(c, "exp", "staff", staff); ledger(c, "exp", "stadium", upkeep); ledger(c, "exp", "youth", youth);
  if (c.parent && c.cash < 0 && G.clubs[c.parent]) { const par = G.clubs[c.parent]; const amt = Math.round(-c.cash + (c.budget.wage || 0) * .5); par.cash -= amt; ledger(par, "exp", "women", amt); c.cash += amt; ledger(c, "inc", "support", amt); }
  c.fin.weeks.push({ d: date, cash: Math.round(c.cash) }); if (c.fin.weeks.length > 104) c.fin.weeks.shift();
}

function boardFansMedia(c, date) {
  const b0 = c.board;
  const row = standingsCached(c.divId).find(r => r.id === c.id);
  const tgt = c.objectives ? c.objectives.target : 10;
  const last = c.form.slice(-5); const ppg = last.length ? last.reduce((s, r) => s + (r === "W" ? 3 : r === "D" ? 1 : 0), 0) / last.length : 1.4;
  if (row && row.p >= 3 && G.cal.phase !== "postseason") {
    const diff = tgt - row.pos;
    c.board = clamp(c.board + clamp(diff * .3, -2.2, 1.6), 0, 100);
    const ft = 55 + clamp(diff * 2.5, -25, 20) + (ppg - 1.35) * 14 - Math.max(0, (c.ticket.seated / ticketDefaults(c.rep).seated - 1) * 25) + (c.human && c.coachRel < 25 ? -3 : 0);
    c.mood = clamp(c.mood + (ft - c.mood) * .18, 0, 100);
  }
  if (wageBill(c.id) > c.budget.wage * 1.08 && !mgrOnly(c)) { c.board = clamp(c.board - .8, 0, 100); if (c.human && chance(.25)) inboxAdd(c.id, "Board", "Wage budget exceeded", `Weekly wages (${fmtWage(wageBill(c.id))}) are above the budget of ${fmtWage(c.budget.wage)}. The board expects this to be fixed.`, "board"); }
  if (c.cash < 0 && !mgrOnly(c)) { c.board = clamp(c.board - 1.5, 0, 100); if (c.human && chance(.3)) inboxAdd(c.id, "Board", "We are overdrawn", `The club's bank balance is ${fmtMoney(c.cash)}. Sell players or cut costs.`, "board"); }
  if (c.mood < 30) c.board = clamp(c.board - .6, 0, 100);
  c.media = clamp(c.media + ((c.mood + c.board) / 2 - c.media) * .2 + gauss(0, 1.5), 0, 100);
  if (c.mood < 22 && chance(.15)) newsFanProtest(c);
  ownerWeekly(c, c.board - b0);
  if (c.human) {
    if (c.board < 35 && (!c._bw || G.meta.simNo - c._bw > 16)) { c._bw = G.meta.simNo; inboxAdd(c.id, "Board", c.board < 20 ? "Final warning" : "The board is concerned", c.board < 20 ? "Results and finances are unacceptable. Without immediate improvement the board will act." : `Confidence in your work has dropped to ${Math.round(c.board)}%. The objective is: ${c.objectives.label}.`, "board"); }
    const fire = G.settings.boardFiring === "always" || (G.settings.boardFiring === "solo" && G.meta.mode === "solo") || prestigeOn();
    if (fire && c.board < 6 && row && row.p >= 10) sackGM(c);
  }
}
function weeklyMorale(c) {
  for (const p of clubPlayers(c.id, "first")) {
    const st = p.con ? p.con.status : "rotation"; const rm = p.rm || 0;
    if (!p.inj) { if ((st === "key" || st === "first") && rm < 60) p.morale -= 2; else if (st === "rotation" && rm < 20) p.morale -= 1; else if (rm > 150) p.morale += .5; }
    if (p.con && wageFor(p.ovr, divOf(c).rep, c.g) > p.con.wage * 1.8 && contractYears(p) >= 1) p.morale -= .6;
    p.morale = clamp(p.morale, 0, 100);
    if (p.morale < 22 && !p.wantsOut && chance(.2)) { p.wantsOut = true; if (c.human) inboxAdd(c.id, pname(p), "Transfer request", `${pname(p)} has handed in a transfer request. He feels ${p.con && (p.con.status === "key" || p.con.status === "first") ? "he isn't getting the minutes he was promised" : "unhappy at the club"}.`, "player", { kind: "player", id: p.id }); newsTransferRequest(p, c); }
    if (p.wantsOut && p.morale > 55) p.wantsOut = false;
    p.rm = Math.round((p.rm || 0) * .55);
  }
}
function contractReminders(c) {
  const exp = clubPlayers(c.id).filter(p => p.con && contractYears(p) <= 1 && p.squad === "first");
  const sexp = clubStaff(c.id).filter(s => s.con && s.con.until <= G.cal.season + 1);
  if (exp.length || sexp.length) inboxAdd(c.id, "Contracts", "Contracts expiring 30 June", (exp.length ? "Players: " + exp.map(p => pname(p) + " (" + p.ovr + ")").join(", ") + "\n\n" : "") + (sexp.length ? "Staff: " + sexp.map(s => sname(s) + " (" + s.role + ")").join(", ") + "\n\n" : "") + "Offer extensions in Contracts / Staff, or they will leave on a free.", "contract");
}
function sackGM(c) {
  const gm = G.gms[c.human]; const role = roleOf(gm);
  if (gm) { const sev = severanceFor(gm); if (sev) { c.cash -= sev; ledger(c, "exp", "staff", sev); gm.career.earned = (gm.career.earned || 0) + sev; gm.lastSev = sev; } prestigeAdd(gm, -60, "Sacked by " + c.name); leaveClub(gm, c, "sacked"); gm.sacked = { club: c.id, d: G.cal.date }; }
  else { c.human = null; c.control = { lineup: "coach", tactics: "coach", training: "coach" }; }
  G.meta.jobless = gm ? gm.id : null;
  newsGMSacked(c, gm, role);
}

/* ============ SEASON END (June) ============ */
function checkSeasonEnd(report) {
  if (G.cal.seasonEndDone) return;
  if (G.fixtures.some(f => f.comp !== "F" && !f.played)) return;
  if (!G.fixtures.some(f => f.comp === "L")) return;
  seasonEnd(report);
}
function seasonEnd(report) {
  const S = G.cal.season; G.cal.seasonEndDone = true; G.cal.phase = "postseason";
  const hist = { season: S, divisions: {}, cups: {}, awards: {} };
  G.pendingMoves = [];
  for (const d of Object.values(G.divisions)) {
    const table = standings(d.id); const nat = G.nations[d.nat]; const tier = tierOf(d);
    hist.divisions[d.id] = { name: d.name, tier: d.tier, nat: d.nat, rows: table.map(r => ({ id: r.id, n: G.clubs[r.id].name, p: r.p, w: r.w, d: r.d, l: r.l, gf: r.gf, ga: r.ga, pts: r.pts })) };
    const champ = G.clubs[table[0].id]; champ.trophies.push({ s: S, name: d.name }); champ.rep = clamp(champ.rep + 2, 1, 99);
    newsChampion(champ, d, table);
    if (d.tier > 0) for (const r of table.slice(0, tier.promo)) G.pendingMoves.push({ id: r.id, from: d.id, to: d.tier - 1, dir: "up", g: d.g });
    const below = tiersFor(d)[d.tier + 1];
    if (below) { const n = Math.round(tier.releg / tier.divisions.length) + poExtraReleg(d) + (d.size && table.length > d.size ? Math.min(4, table.length - d.size) : 0); for (const r of table.slice(table.length - n)) G.pendingMoves.push({ id: r.id, from: d.id, to: d.tier + 1, dir: "down", g: d.g }); }
    const merit = tvFor(d.rep) * .5 * table.length; const denom = table.length * (table.length + 1) / 2;
    table.forEach((r, i) => {
      const c = G.clubs[r.id]; const pay = merit * (table.length - i) / denom; c.cash += pay; ledger(c, "inc", "prize", pay);
      c.hist.push({ s: S, div: d.name, tier: d.tier, nat: d.nat, pos: r.pos, pts: r.pts, p: r.p });
      const met = r.pos <= (c.objectives ? c.objectives.target : 99);
      c.board = clamp(c.board + (met ? 12 : -12) + (r.pos === 1 ? 8 : 0), 0, 100);
      for (const sc of clubSponsors(c.id)) if (sc.bonus && sc.until >= S) { const b = sc.bonus; const ok = (b.cond === "title" && r.pos === 1) || (b.cond === "top4" && r.pos <= 4) || (b.cond === "tophalf" && r.pos <= table.length / 2) || (b.cond === "promotion" && d.tier > 0 && r.pos <= tier.promo) || (b.cond === "cup" && Object.values(G.cups).some(cu => cu && cu.winner === c.id)); if (ok) { c.cash += b.amount; ledger(c, "inc", "sponsors", b.amount); inboxAdd(c.id, "Commercial", "Sponsor bonus earned", `${G.sponsors[sc.spId].name} paid a ${fmtMoney(b.amount)} bonus.`, "finance"); } }
      if (c.human) inboxAdd(c.id, "Board", "Season review " + seasonLabel(S), `We finished ${ord(r.pos)} in the ${d.name} with ${r.pts} points. Objective: ${c.objectives.label} — ${met ? "achieved" : "missed"}.\n\nBoard confidence: ${Math.round(c.board)}%.`, "board");
    });
    if (d.tier <= 1 || Object.keys(G.divisions).length <= 4) hist.awards[d.id] = computeAwards(d);
  }
  poMoves(G.pendingMoves);
  for (const key in G.cups) { const cup = G.cups[key]; if (cup && cup.winner && G.clubs[cup.winner]) hist.cups[key] = { name: cup.name, winner: cup.winner, wn: G.clubs[cup.winner].name }; }
  for (const m of G.pendingMoves) { const c = G.clubs[m.id]; if (m.dir === "up") newsPromotion(c, G.divisions[m.from]); else newsRelegation(c, G.divisions[m.from]); }
  youthLeagueChampions();
  G.history.seasons.unshift(hist);
  try { deepSeasonEnd(); } catch (e) { console.warn("deep season end", e); }
  try { careerSeasonEnd(); } catch (e) { console.warn("career season end", e); }
  try { carouselSeasonEnd(); } catch (e) { console.warn("carousel", e); }
  try { ntSeasonEnd(); } catch (e) { console.warn("nt season end", e); }
  // youth decisions due 1 July
  for (const c of Object.values(G.clubs)) youthRecommendations(c);
}
function computeAwards(d) {
  const ps = Object.values(G.players).filter(p => p.clubId && G.clubs[p.clubId].divId === d.id);
  const ar = p => p.st.L.ap ? p.st.L.rs / (p.st.L.ap + p.st.L.sb) : 0;
  const q = ps.filter(p => p.st.L.ap >= 15);
  const best = q.slice().sort((a, b) => ar(b) - ar(a))[0];
  const scorer = ps.slice().sort((a, b) => b.st.L.g - a.st.L.g || a.st.L.mi - b.st.L.mi)[0];
  const young = q.filter(p => age(p) <= 21).sort((a, b) => ar(b) - ar(a))[0];
  const gk = q.filter(p => p.pos === "GK").sort((a, b) => b.st.L.cs - a.st.L.cs || ar(b) - ar(a))[0];
  const table = standings(d.id);
  const over = table.map(r => ({ r, c: G.clubs[r.id] })).map(x => ({ ...x, delta: (x.c.objectives ? x.c.objectives.expected : 10) - x.r.pos })).sort((a, b) => b.delta - a.delta)[0];
  const coach = over ? headCoach(over.c) : null;
  const aw = { best: best && best.id, scorer: scorer && scorer.id, goals: scorer ? scorer.st.L.g : 0, young: young && young.id, gk: gk && gk.id, coach: coach && coach.id, coachClub: over && over.c.id };
  for (const [k, pid] of [["Player of the Season", aw.best], ["Top scorer", aw.scorer], ["Young Player of the Season", aw.young], ["Goalkeeper of the Season", aw.gk]]) { const p = G.players[pid]; if (p) p.hist.push({ d: G.cal.date, t: "award", txt: `${k}, ${d.name} ${seasonLabel(G.cal.season)}` }); }
  newsAwards(d, aw);
  return aw;
}
function onCupWon(cup) { const cw = G.clubs[cup.winner]; if (cw) popAdd(cw, 8);
  const c = G.clubs[cup.winner]; c.trophies.push({ s: cup.season, name: cup.name });
  const prize = Math.round(tvFor(divOf(c).rep) * .1); c.cash += prize; ledger(c, "inc", "prize", prize);
  c.mood = clamp(c.mood + 10, 0, 100); c.board = clamp(c.board + 8, 0, 100); c.rep = clamp(c.rep + 1.5, 1, 99);
  newsCupWinner(cup, c);
}
function youthRecommendations(c) {
  const nextSeasonStart = D.mk(G.cal.season + 1, 7, 1);
  const lines = [];
  const bench = squadStrength(c.id);
  for (const p of clubPlayers(c.id)) {
    if (p.squad === "first") continue;
    const a = ageOn(p.born, nextSeasonStart);
    const T = YOUTH_TEAMS[p.squad]; const nt = T && (a > T.max || !youthTeamOn(c, p.squad)) ? nextYouthTeam(c, a, p.squad) : null;
    const due = nt === "res" || nt === "first";
    if (!due) { p.ykeep = null; continue; }
    const rec = p.pot >= bench - 5 || p.ovr >= bench - 12;
    p.ykeep = rec;
    lines.push(`${pname(p)} (${p.pos}, ${a}, ${p.ovr}/${p.pot}) — ${nt === "res" ? (rec ? "offer a reserve contract" : "release") : (rec ? "promote to the first team" : "release")}`);
  }
  if (c.human && lines.length) inboxAdd(c.id, "Head of youth", "Youth decisions due 1 July", "These players age out of their team on 1 July. My recommendations:\n\n" + lines.join("\n") + "\n\nChange any decision in Youth before the season rolls over.", "youth");
}

/* ============ ROLLOVER (1 July) ============ */
/* rules and money follow football history (unless the commissioner fixed them) */
function applyEra(S, announce) {
  const st = G.settings; applyHistoricNames(S);
  if (st.moneyMode !== "modern") G.meta.money = moneyIndex(S);
  if (st.era !== "history") return;
  const g = eraGlobal(S); const nat0 = Object.keys(G.nations)[0];
  const say = (h, body) => { if (announce) addNews({ type: "rules", tag: "League", nat: nat0, imp: 4, h, body: [body] }); };
  if (announce && g.subs !== st.subs) say(g.subs > st.subs ? `${plural(g.subs, "substitute")} allowed from this season` : "Substitution rules change", g.subs === 1 ? "For the first time, teams may replace one player during a match." : `Teams may now use up to ${g.subs} substitutes per match.`);
  if (announce && g.windows && !st.windows) say("Transfer windows introduced", "From this season players can only be registered in summer (1 July – 31 August) and in January.");
  if (announce && g.bosman && st.bosman === false) say("The Bosman ruling changes football", "Players whose contracts expire may now move on a free transfer — clubs lose their right to compensation, and the limit on foreign players falls.");
  if (announce && g.squadNumbers && st.squadNumbers === false) say("Squad numbers and names on shirts", "Players now keep one shirt number for the whole season instead of wearing 1 to 11 by position.");
  Object.assign(st, g);
  for (const n of Object.values(G.nations)) { const r = eraNation(S, n.id); if (announce && n.rules && r.pw !== n.rules.pw) addNews({ type: "rules", tag: "League", nat: n.id, imp: 4, h: "Three points for a win", body: [`From ${seasonLabel(S)} a win is worth three points instead of two — meant to reward attacking football.`] }); n.rules = r; }
}
/* AI boards reinvest surplus cash in facilities and the stadium instead of hoarding it */
function aiInvest(c) {
  const rev = estRevenue(c); const excess = c.cash - rev * .7; if (excess <= 0) return;
  let budget = excess * .5; const PX = Math.pow(MX(), .8); const st = G.stadiums[c.stadiumId];
  const spend = (v, label) => { c.cash -= v; budget -= v; ledger(c, "exp", "projects", v); return label; };
  const done = [];
  for (let i = 0; i < 4 && budget > 0; i++) {
    const tc = niceRound(400000 * Math.pow(1.45, c.fac.train) * PX), yc = niceRound(300000 * Math.pow(1.45, c.fac.youth) * PX);
    if (c.fac.train < 10 && tc <= budget && c.fac.train <= c.fac.youth) { done.push(spend(tc, "training ground")); c.fac.train++; continue; }
    if (c.fac.youth < 10 && yc <= budget) { done.push(spend(yc, "academy")); c.fac.youth++; continue; }
    const cap = capacityOf(st); const seatCost = niceRound(2000 * 1600 * PX);
    if (cap < c.fans * 1.25 && seatCost <= budget) { const s = pick(st.stands); s.seats += 2000; done.push(spend(seatCost, "new seats")); continue; }
    break;
  }
  if (done.length && divOf(c).tier <= 1 && chance(.5)) addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 1, h: `${c.name} invest in ${[...new Set(done)].join(" and ")}`, body: [`${c.name}'s board has approved new spending on the ${[...new Set(done)].join(" and ")}, funded by the club's healthy finances.`] });
}
function foundWomenSections() {
  for (const c of Object.values(G.clubs)) {
    if (!c.pendingWomen) continue; c.pendingWomen = false;
    const nat = G.nations[c.nat]; if (!nat.wtiers || !nat.wtiers.length) continue;
    const tier = nat.wtiers[nat.wtiers.length - 1]; const d = G.divisions[tier.divisions[0]]; const ti = nat.wtiers.length - 1;
    const w = makeClub(NATIONS[c.nat], nat, d, { city: c.city, group: c.group, home: c.home, size: .25 }, new Set(), new Set(), ti, { g: "f", parent: c.id, name: c.name + " " + (WOMEN_TEAM_SUFFIX[c.nat] || "Women"), short: c.short, colors: c.colors });
    d.clubIds.push(w.id); w.rep = Math.max(20, d.rep - 6); makeLocalSponsors(w); w.pop = c.pop ?? 50; initialSponsors(w); setBudgets(w, true); setObjectives(w);
    if (c.human) { w.human = c.human; inboxAdd(w.id, "Board", "Welcome to women's football", `${w.name} is ready for its first season in the ${d.name}. Switch between your teams at the top of the menu.`, "board"); }
    addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [w.id], imp: 2, h: `${w.name} kick off their first season`, body: [`The new women's team of ${c.name} starts life in the ${d.name}.`] });
  }
}
function seasonRollover(report) {
  if (!G.cal.seasonEndDone) { // the calendar ran out (overloaded schedule): cancel what is left and close the season
    G.fixtures = G.fixtures.filter(f => f.played || f.comp === "F");
    for (const id in G.po || {}) { const P = G.po[id]; if (P && P.s === G.cal.season && !P.winner) P.winner = P.seeds[0]; }
    for (const c of Object.values(G.cont || {})) if (c && !c.winner && c.teams && c.teams[0]) contWon(c, c.teams[0]);
    addNews({ type: "rules", tag: "League", nat: Object.keys(G.nations)[0], imp: 3, h: "Season cut short", body: ["Not all matches could be played before the end of June. The remaining fixtures were cancelled; unfinished play-offs went to the higher seed."] });
    try { seasonEnd(report); } catch (e) { console.warn("forced season end", e); }
  }
  const old = G.cal.season; G.cal.season = old + 1; const S = G.cal.season;
  G.cal.phase = "preseason"; G.cal.seasonEndDone = false;
  applyEra(S, true);
  if (G.cont && G.history.seasons[0]) { const hh = G.history.seasons[0]; hh.cont = hh.cont || {}; for (const k in G.cont) { const cc = G.cont[k]; if (cc && cc.winner) hh.cont[k] = { name: cc.name, winner: G.clubs[cc.winner] ? cc.winner : null, wn: cc.winnerName }; } }
  for (const p of Object.values(G.players)) {
    const ap = p.st.L.ap + p.st.L.sb + p.st.C.ap + p.st.C.sb;
    if (ap > 0 && p.clubId) { const club = G.clubs[p.clubId]; const rs = p.st.L.rs + p.st.C.rs; p.car.push({ s: old, c: p.clubId, cn: club ? club.name : "", ap, g: p.st.L.g + p.st.C.g, a: p.st.L.a + p.st.C.a, r: round1(rs / ap), tier: club ? divOf(club).tier : null, loan: !!p.loan }); }
    p.st = blankSeasonStats(); p.rm = 0; p.ym = 0; p.susp = 0; p.wantsOut = p.morale < 30 ? p.wantsOut : false; p.sOvr = p.ovr;
  }
  applyPromotions();
  try { deepRollover(S); } catch (e) { console.warn("deep rollover", e); }
  try { recordTraining(); } catch (e) { console.warn("training", e); }
  try { historySeason(S); } catch (e) { console.warn("history", e); }
  foundWomenSections();
  refsSeasonEnd();
  endLoans();
  retirements(S);
  try { paymentsDue(S); clausesRollover(S); } catch (e) { console.warn("deals", e); }
  expireContracts(S);
  pruneRetired(S);
  youthRollover(S);
  kidsAndIntake(S);
  staffRollover(S);
  freeAgentCleanup();
  for (const c of Object.values(G.clubs)) {
    c.form = []; c.fin.last = { inc: c.fin.inc, exp: c.fin.exp, season: old }; c.fin.inc = {}; c.fin.exp = {};
    c.coachRequest = null; c.board = clamp(c.board * .6 + 60 * .4, 0, 100);
    assignStatuses(c); setBudgets(c, false); setObjectives(c); generateSponsorOffers(c); if (!c.human || mgrOnly(c)) aiChooseSponsors(c);
    ownerSeason(c);
    if (!c.human || mgrOnly(c)) { aiStaff(c); c.ticket = ticketDefaults(c.rep); aiInvest(c); }
    if (c.human) inboxAdd(c.id, "Board", "Welcome to " + seasonLabel(S), `The board's objective for ${seasonLabel(S)}: ${c.objectives.label}.\n\nTransfer budget: ${fmtMoney(c.budget.transfer)}\nWage budget: ${fmtWage(c.budget.wage)}\nYouth budget: ${fmtMoney(c.budget.youth)} per season\n\nSponsor offers are waiting in Sponsors — pick before 31 August.`, "board");
  }
  for (const p of Object.values(G.players)) updateValue(p, .2);
  for (const id in G.offers) { const o = G.offers[id]; if (!awaitingClub(o) && G.meta.simNo - o.updated > 20) delete G.offers[id]; }
  buildSeasonSchedule();
  newsSeasonPreview();
  newsWindow("open", "summer");
  markDirty();
}

function applyPromotions() {
  const moves = G.pendingMoves || [];
  for (const m of moves) {
    const c = G.clubs[m.id]; const from = G.divisions[m.from]; const nat = G.nations[c.nat];
    const tier = (m.g === "f" ? nat.wtiers || [] : nat.tiers)[m.to]; if (!tier) continue;
    let target = tier.divisions.map(id => G.divisions[id]);
    let dest = target.length === 1 ? target[0] : (target.find(x => x.group === c.group) || target.sort((a, b) => a.clubIds.length - b.clubIds.length)[0]);
    if (target.length > 1) { const mine = target.find(x => x.group === c.group); const smallest = target.slice().sort((a, b) => a.clubIds.length - b.clubIds.length)[0]; if (mine && mine.clubIds.length >= mine.size + 2 && smallest.clubIds.length < smallest.size) dest = smallest; }
    from.clubIds = from.clubIds.filter(x => x !== c.id); dest.clubIds.push(c.id); c.divId = dest.id;
    c.rep = clamp(c.rep + (m.dir === "up" ? rnd(3, 6) : -rnd(3, 6)), 1, 99); popAdd(c, m.dir === "up" ? 7 : -6);
    c.fans = Math.round(c.fans * (m.dir === "up" ? rndf(1.08, 1.2) : rndf(.85, .95)));
    c.hist.push({ s: G.cal.season, moved: m.dir, to: dest.name }); try { clausesMoved(c, m.dir); } catch (e) {}
  }
  G.pendingMoves = [];
}

function retirementChance(p) {
  const a = ageOn(p.born, G.cal.date); const aa = p.pos === "GK" ? a - 2 : a;
  let pr = aa < 31 ? 0 : aa === 31 ? .03 : aa === 32 ? .07 : aa === 33 ? .14 : aa === 34 ? .24 : aa === 35 ? .38 : aa === 36 ? .52 : aa === 37 ? .68 : .85;
  if (!p.clubId) pr = a >= 30 ? Math.max(pr * 1.8, .2) : pr;
  if (p.clubId && contractYears(p) >= 1) pr *= .4;
  if (p.clubId) { const c = G.clubs[p.clubId]; if (p.ovr < squadStrength(c.id) - 8) pr *= 1.4; }
  return clamp(pr, 0, .97);
}
function retirements(S) {
  for (const p of Object.values(G.players)) {
    if (!chance(retirementChance(p))) continue;
    retirePlayer(p);
  }
}
function retirePlayer(p) {
  const clubId = p.clubId || (p.car.length ? p.car[p.car.length - 1].c : null);
  const byClub = {}; for (const l of p.car) byClub[l.c] = (byClub[l.c] || 0) + l.ap;
  const topClub = Object.entries(byClub).sort((a, b) => b[1] - a[1])[0];
  const r = {
    id: p.id, fn: p.fn, ln: p.ln, nat: p.nat, born: p.born, pos: p.pos, peak: p.peak, retiredSeason: G.cal.season - 1,
    apps: p.tot.ap, goals: p.tot.g, assists: p.tot.a, lastClubId: clubId, clubs: [...new Set(p.car.map(l => l.c))], car: p.car, hist: p.hist,
    legend: topClub && topClub[1] >= 250 ? topClub[0] : null, kids: p.kids || [], sons: p.sons || [], kidsLeft: p.kidsLeft, fatherId: p.fatherId,
    pa: { leadership: p.a.leadership, teamwork: p.a.teamwork, decisions: p.a.decisions, vision: p.a.vision, positioning: p.a.positioning, aggression: p.a.aggression, composure: p.a.composure, workRate: p.a.workRate }
  };
  G.retired[p.id] = r; delete G.players[p.id]; markDirty();
  const c = clubId ? G.clubs[clubId] : null;
  if (c && c.human) inboxAdd(c.id, "Squad", pname(p) + " retires", `${pname(p)} has decided to retire at ${ageOn(p.born, G.cal.date)}. Career: ${p.tot.ap} appearances, ${p.tot.g} goals.`, "player");
  const young = ageOn(p.born, G.cal.date) < 30;
  const notable = !young && (p.peak >= 72 || p.tot.ap >= 300 || (c && c.human));
  let staff = null;
  const apt = (r.pa.leadership + r.pa.decisions + r.pa.vision * .5 + r.pa.teamwork * .5 + p.per.prof * .6) / 3.6 + rnd(-8, 12);
  if (!young && apt >= 52 && chance(.55)) staff = exPlayerToStaff(r, c, ageOn(p.born, G.cal.date), false);
  if (notable) newsRetirement(r, c, staff);
}
function expireContracts(S) {
  const leaving = {};
  for (const p of Object.values(G.players)) {
    if (!p.con || !p.clubId || p.con.until > S) continue;
    if (p.loan) continue;
    const c = G.clubs[p.clubId];
    if (p.squad !== "first" && !c.human) { p.con.until = S + 1; continue; }
    if (p.squad !== "first" && c.human) { p.con.until = S + 1; continue; }
    (leaving[c.id] = leaving[c.id] || []).push(p);
    if (G.settings.bosman === false) p.comp = { club: c.id, fee: niceRound(playerValue(p) * .6), until: S + 1 };
    p.hist.push({ d: G.cal.date, t: "release", txt: `Left ${c.name} when his contract expired` });
    setPlayerClub(p, null, null); p.con = null; p.listed = false;
  }
  for (const cid in leaving) { const c = G.clubs[cid]; if (c.human) inboxAdd(cid, "Contracts", "Contracts expired", (G.settings.bosman === false ? "These players are out of contract. Any club that signs them must pay us compensation:\n\n" : "These players left on free transfers:\n\n") + leaving[cid].map(p => `${pname(p)} (${p.pos}, ${p.ovr})`).join("\n"), "contract"); }
  const notable = Object.values(leaving).flat().filter(p => p.ovr >= 70).sort((a, b) => b.ovr - a.ovr).slice(0, 8);
  if (notable.length) newsFreeAgents(notable);
  for (const s of Object.values(G.staff)) {
    if (!s.con || !s.clubId || s.con.until > S) continue; if (s.volunteer) { s.con.until = S + 1; continue; }
    const c = G.clubs[s.clubId];
    if (!c.human && chance(.7)) { s.con.until = S + rnd(1, 3); continue; }
    if (c.human) inboxAdd(c.id, "Staff", sname(s) + " has left", `${sname(s)} (${s.role}) left when his contract expired.`, "staff");
    setStaffClub(s, null); s.con = null;
    if (s.role === "Head coach") { c._cf = null; const asst = clubStaff(c.id, "Assistant coach")[0]; if (asst) { asst.role = "Head coach"; asst.caretaker = true; } }
  }
}
function kidsAndIntake(S) {
  // births
  const fathers = Object.values(G.players).concat(Object.values(G.retired).filter(r => r.retiredSeason >= S - 12));
  for (const f of fathers) { if (!f.kidsLeft) continue; const a = S - D.y(f.born); if (a < 24 || a > 41) continue; if (chance(.05)) { addPendingKid(f, S - rnd(0, 1), f.clubId || f.lastClubId); f.kidsLeft--; } }
  // sons turning 15 become academy players
  const due = G.pendingKids.filter(k => S - k.birthYear >= 15);
  G.pendingKids = G.pendingKids.filter(k => S - k.birthYear < 15);
  for (const k of due) spawnSon(k, S);
  // regular intake
  for (const c of Object.values(G.clubs)) {
    c._wk = 0; const plan = intakePlan(c); if (!plan.team) continue; const yq = plan.yq, n = plan.n, iage = YOUTH_TEAMS[plan.team].min;
    const names = [];
    for (let i = 0; i < n; i++) {
      let pot = clamp(Math.round(gauss(37 + c.fac.youth * 1.7 + (yq - 50) / 6 + c.rep * .1 + plan.potAdj * .7, 8)), 32, 90);
      if (chance(.004 + c.fac.youth * .0008)) pot = rnd(86, 96);   // a rare super talent
      const ovr = clamp(pot - rnd(18, 32) + (iage - 15) * 3, 18, 62);
      const pos = pick(["GK","RB","CB","CB","LB","DM","CM","CM","RM","LM","AM","RW","LW","ST","ST"]);
      const p = makePlayer({ pos, age: iage, ovr, pot, nat: chance(1 - plan.foreign) ? hnat(c) : wpick(FOREIGN_MIX[c.nat] || { de: 1 }), clubId: c.id, squad: plan.team, rep: c.rep, youth: true, g: c.g });
      p.born = D.mk(S - iage, rnd(1, 12), rnd(1, 28)); p.kidsLeft = chance(.55) ? rnd(1, 3) : 0; p.tot = { ap: 0, g: 0, a: 0 };
      names.push(`${pname(p)} (${p.pos}, potential ${p.pot >= 80 ? "★★★★★" : p.pot >= 72 ? "★★★★" : p.pot >= 62 ? "★★★" : p.pot >= 52 ? "★★" : "★"})`);
      if (p.pot >= 90 && !c._wk) { c._wk = S; newsWonderkid(p, c); }
    }
    if (c.human) inboxAdd(c.id, "Head of youth", "Youth intake " + seasonLabel(S), "This year's intake has joined the " + YOUTH_TEAMS[plan.team].label + "s:\n\n" + names.join("\n") + "\n\nFacilities level " + c.fac.youth + "/10 and youth staff quality shape what comes through the door.", "youth");
  }
}
function spawnSon(k, S) {
  const father = player(k.fatherId);
  const sex = k.sex === "f" ? "f" : "m";
  let c = k.club && G.clubs[k.club] ? G.clubs[k.club] : null;
  if (c && gOf(c) !== sex) c = sex === "f" ? womenOf(c) : (c.parent ? G.clubs[c.parent] : null);
  if (c && c.nat !== k.nat) c = null;
  if (!c) { const cands = Object.values(G.clubs).filter(x => x.nat === k.nat && gOf(x) === sex); if (!cands.length) return; c = pick(cands); }
  const a = Math.min(18, S - k.birthYear);
  const pot = clamp(Math.round(gauss(k.potBias * .85 + 2, 8)), 40, 95);
  const ovr = clamp(pot - rnd(16, 30) + (a - 15) * 3, 24, 66);
  const [fn] = nameFor(localPool(c.nat), sex);
  const p = makePlayer({ pos: k.pos, age: a, ovr, pot, nat: k.nat, clubId: c.id, squad: YOUTH_ORDER.find(t => youthTeamOn(c, t) && a >= YOUTH_TEAMS[t].min && a <= YOUTH_TEAMS[t].max) || intakeTeam(c) || "u18", rep: c.rep, youth: true, name: [fn, sex === "f" ? femSurname(k.surname, NATIONALITIES[k.nat]?.pool || k.nat) : k.surname], fatherId: k.fatherId, g: sex });
  p.born = D.mk(k.birthYear, rnd(1, 12), rnd(1, 28)); p.tot = { ap: 0, g: 0, a: 0 };
  if (father) { (father.sons = father.sons || []).push(p.id); if (father.pa) { for (const key of ["leadership", "teamwork", "vision", "decisions"]) p.a[key] = round1(clamp((p.a[key] + father.pa[key]) / 2 + gauss(0, 6), 1, 99)); refreshOvr(p); } }
  p.hist.push({ d: G.cal.date, t: "youth", txt: `Joined the ${c.name} academy${father ? " — son of " + pname(father) : ""}` });
  if (father && (father.peak >= 70 || father.legend)) newsSon(p, father, c);
  if (c.human && father) inboxAdd(c.id, "Head of youth", "A familiar name", `${pname(p)}, son of ${pname(father)}, has joined our academy. Potential: ${pot >= 80 ? "exceptional" : pot >= 70 ? "very promising" : pot >= 60 ? "decent" : "modest"}.`, "youth", { kind: "player", id: p.id });
}
function staffRollover(S) {
  for (const s of Object.values(G.staff)) {
    const a = S - D.y(s.born); s.exp = (s.exp || 0) + 1;
    if (a >= 70 || (a >= 66 && chance(.4)) || (!s.clubId && a >= 60 && chance(.25))) { if (s.clubId && G.clubs[s.clubId].human) inboxAdd(s.clubId, "Staff", sname(s) + " retires", `${sname(s)} (${s.role}) has retired.`, "staff"); if (s.clubId && s.role === "Head coach") { const c = G.clubs[s.clubId]; const asst = clubStaff(c.id, "Assistant coach")[0]; if (asst) { asst.role = "Head coach"; asst.caretaker = true; } c._cf = null; } delete G.staff[s.id]; continue; }
    if (s.exp < 14 && a < 58) { const keys = s.role === "Head coach" || s.role === "Assistant coach" ? ["tactics", "coaching", "manManagement", "motivation"] : STAFF_ATTRS; for (let i = 0; i < 2; i++) { const k = pick(keys); s.a[k] = clamp(s.a[k] + rnd(0, 2), 1, 99); } s.rep = clamp(s.rep + (s.clubId ? 1 : 0), 1, 99); }
    if (s.volunteer && s.clubId) { if (chance(.12)) { const cc = G.clubs[s.clubId]; if (cc && cc.human) inboxAdd(cc.id, "Staff", sname(s) + " stops volunteering", `${sname(s)} (${s.role}) no longer has time to volunteer. Thank you for everything.`, "staff"); setStaffClub(s, null); s.con = null; s.volunteer = false; } else if (s.con) s.con.until = S + 1; }
    if (!s.clubId) s.idle = (s.idle || 0) + 1; else s.idle = 0;
    if (s.idle >= 4 && chance(.5)) delete G.staff[s.id];
  }
  const nClubs = Object.keys(G.clubs).length; const freeCount = freeStaff().length;
  for (let i = freeCount; i < nClubs * 1.1; i++) { const natId = pick(Object.keys(G.nations)); makeStaff({ nat: natId, role: pick(STAFF_ROLES), q: rnd(28, 72), age: rnd(32, 55) }); }
  markDirty();
}
function freeAgentCleanup() {
  const fas = freeAgents();
  for (const p of fas) { p.idle = (p.idle || 0) + 1; if (p.idle >= 3 || (p.ovr < 40 && age(p) > 20)) retirePlayer(p); }
  const left = freeAgents(); const cap = Object.keys(G.clubs).length * 2;
  if (left.length > cap) left.sort((a, b) => a.ovr - b.ovr).slice(0, left.length - cap).forEach(p => retirePlayer(p));
  markDirty();
}

function pruneRetired(S) {
  const keep = new Set(G.pendingKids.map(k => k.fatherId));
  for (const p of Object.values(G.players)) if (p.fatherId) keep.add(p.fatherId);
  for (const s of Object.values(G.staff)) if (s.exPlayerId) keep.add(s.exPlayerId);
  for (const id in G.retired) { const r = G.retired[id]; if (keep.has(id) || r.legend || (r.sons && r.sons.length) || r.peak >= 68 || r.apps >= 200 || r.retiredSeason >= S - 1) continue; delete G.retired[id]; }
}

/* ---------- Game over / job market (solo) ---------- */
function jobOffers() { const gm = G.gms[G.meta.jobless]; return gm ? jobCandidates(gm) : []; }
function takeJob(cid) { const gm = G.gms[G.meta.jobless]; const c = G.clubs[cid]; if (!gm || !c) return; joinClub(gm, c); }

