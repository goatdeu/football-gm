/* =====================================================================
   06a COACH — coach decisions, GM interference, relationship
   ===================================================================== */

/* Coach's preferred formation given the squad (cached per week) */
function coachFormation(c) {
  const hc = headCoach(c);
  const key = G.meta.simNo >> 1;
  if (c._cf && c._cf.k === key && c._cf.hc === (hc && hc.id)) return c._cf.f;
  const style = STYLES[hc ? hc.style : "Possession"] || STYLES.Possession;
  const cands = hc ? [hc.formation, ...style.formations.filter(f => f !== hc.formation)] : style.formations;
  const avail = availableFor(c, "L");
  let best = cands[0], bs = -1;
  for (const f of cands) {
    const sel = autoXI(c, f, avail, { comp: "L" });
    let s = sel.xi.reduce((t, x) => t + effFast(x.p, x.pos), 0) / 11;
    if (hc && f === hc.formation) s *= 1.03;
    s *= 0.96 + 0.04 * ((c.fam[f] || 30) / 100);
    if (s > bs) { bs = s; best = f; }
  }
  c._cf = { k: key, hc: hc && hc.id, f: best };
  return best;
}
function coachTacticsFor(c, opp) {
  const hc = headCoach(c);
  const t = hc ? { ...(STYLES[hc.style] || STYLES.Possession).t } : { mentality: 3, pressing: 3, tempo: 3, width: 3, defLine: 3 };
  t.formation = coachFormation(c);
  if (opp) { const d = squadStrength(opp.id) - squadStrength(c.id); if (d > 5) t.mentality = Math.max(1, t.mentality - 1); if (d < -6) t.mentality = Math.min(5, t.mentality + 1); }
  return t;
}
function coachTrainingChoice(c, date) {
  const hc = headCoach(c); const nf = nextFixture(c.id);
  const daysTo = nf ? D.diff(date, nf.date) : 9;
  const avgCond = (() => { const ps = clubPlayers(c.id, "first"); return ps.length ? ps.reduce((s, p) => s + p.cond, 0) / ps.length : 90; })();
  if (avgCond < 78) return "recovery";
  const f = coachFormation(c);
  if (daysTo <= 3 && (c.fam[f] || 30) < 70) return "tactical";
  if (hc) {
    if (hc.per === "Developer" && chance(.35)) return "youth";
    if (hc.per === "Tactician" && chance(.4)) return "tactical";
    if (hc.per === "Disciplinarian" && chance(.3)) return "fitness";
    if (hc.style === "High press" && chance(.25)) return "fitness";
    if (hc.style === "Catenaccio" && chance(.3)) return "defending";
    if ((hc.style === "Wing play" || hc.style === "Direct play") && chance(.25)) return "attacking";
  }
  return "balanced";
}

/* Can the GM influence this area at all? (static rule shown in the UI) */
function coachHardLimit(c, kind) {
  const hc = headCoach(c); if (!hc || hc.human) return null;
  const per = PERSONALITIES[hc.per] || {};
  if (kind === "lineup" && per.refuse === "lineup") return `${sname(hc)} is a disciplinarian and will not accept lineup instructions.`;
  if (kind === "formation" && per.refuse === "formation-strict" && c.coachRel < 80) return `${sname(hc)} only lets a GM he trusts (relationship 80+) change his ${hc.formation}.`;
  return null;
}
function complianceChance(c, kind) {
  const hc = headCoach(c); if (!hc || hc.human) return 1;
  if (coachHardLimit(c, kind)) return 0;
  const per = PERSONALITIES[hc.per] || {};
  let p = clamp(.45 + c.coachRel / 100 - hc.stubborn / 250, .1, .99);
  if (kind === "formation" && per.refuse === "formation" && hc.stubborn > 60 && c.coachRel < 55) p = Math.min(p, .15);
  if (per.refuse === "random" && c.coachRel < 70) p *= .6;
  return p;
}
function coachAccepts(c, kind) {
  const hc = headCoach(c); if (!hc || hc.human) return { ok: true };
  const hard = coachHardLimit(c, kind); if (hard) return { ok: false, why: hard, hard: true };
  if (R() < complianceChance(c, kind)) return { ok: true };
  const lines = { lineup: `${sname(hc)} ignored your team selection and picked his own XI.`, formation: `${sname(hc)} refused to switch away from his ${coachFormation(c)}.`, tactics: `${sname(hc)} ignored your tactical instructions.`, training: `${sname(hc)} ran his own training programme instead of yours.` };
  return { ok: false, why: lines[kind] };
}
function interventionCost(c, kind, amount = 1) {
  const hc = headCoach(c); if (!hc || hc.human) return 0;
  const per = PERSONALITIES[hc.per] || {};
  const mult = { lineup: per.lineup, formation: per.formation, tactics: per.tactics, training: per.train }[kind] || 1;
  const base = { lineup: 2.2, formation: 1.3, tactics: .3, training: 1.0, sale: 3, signing: 1.5 }[kind] || 1;
  return round1(base * amount * mult * (0.7 + hc.ego / 100 * .6));
}
function recordIntervention(c, kind, cost, note) {
  if (!cost) return;
  c.coachRel = clamp(c.coachRel - cost, 0, 100);
  c.interventions.push({ sim: G.meta.simNo, kind, cost, note: note || "" });
  if (c.interventions.length > 60) c.interventions.shift();
}
function recentInterventionCost(c, sims = 8) { return c.interventions.filter(x => x.sim > G.meta.simNo - sims).reduce((s, x) => s + x.cost, 0); }

/* Put a hand-picked group of players into the slots of a formation (best fit) */
function assignToFormation(players, formation) {
  const slots = FORMATIONS[formation].map(s => s[0]); const out = new Array(slots.length).fill(null); const used = new Set();
  for (const { pos, i } of slotOrder(formation)) {
    let best = null, bs = -1; for (const p of players) { if (used.has(p.id)) continue; const s = effFast(p, pos); if (s > bs) { bs = s; best = p; } }
    if (best) { out[i] = best; used.add(best.id); }
  }
  return out;
}

/* Prepare one side for a fixture, applying GM overrides through the coach */
function prepareSide(c, opp, f) {
  const hc = headCoach(c);
  const coachT = coachTacticsFor(c, opp);
  let tac = { ...coachT };
  const avail = availableFor(c, f.comp);
  let fixed = null;
  const human = !!c.human && f.comp !== "F";
  const refusals = [];
  let gmTouched = false;
  if (human && c.control.tactics === "gm") {
    const want = c.tactics;
    if (want.formation && want.formation !== coachT.formation && FORMATIONS[want.formation]) {
      const r = coachAccepts(c, "formation");
      if (r.ok) { tac.formation = want.formation; recordIntervention(c, "formation", interventionCost(c, "formation"), "Formation " + want.formation); gmTouched = true; }
      else { refusals.push(r.why); c.coachRel = clamp(c.coachRel - 1, 0, 100); }
    }
    const diff = ["mentality","pressing","tempo","width","defLine"].reduce((s, k) => s + Math.abs((want[k] || 3) - (coachT[k] || 3)), 0);
    if (diff > 0) {
      const r = coachAccepts(c, "tactics");
      if (r.ok) { for (const k of ["mentality","pressing","tempo","width","defLine"]) tac[k] = want[k] || 3; recordIntervention(c, "tactics", interventionCost(c, "tactics", diff), "Tactical sliders"); gmTouched = true; }
      else refusals.push(r.why);
    }
  }
  if (human && c.control.lineup === "gm" && c.lineup && c.lineup.xi) {
    const r = coachAccepts(c, "lineup");
    if (r.ok) {
      const chosen = c.lineup.xi.map(pid => G.players[pid]).filter(p => p && p.clubId === c.id && avail.includes(p));
      fixed = c.lineup.formation === tac.formation ? c.lineup.xi.map(pid => { const p = G.players[pid]; return p && chosen.includes(p) ? p : null; }) : assignToFormation(chosen, tac.formation);
      recordIntervention(c, "lineup", interventionCost(c, "lineup"), "Team selection"); gmTouched = true;
    } else { refusals.push(r.why); c.coachRel = clamp(c.coachRel - 1, 0, 100); }
  }
  let sel = autoXI(c, tac.formation, avail, { comp: f.comp, fixed });
  if (fixed && c.lineup.bench) { const bench = c.lineup.bench.map(id => G.players[id]).filter(p => p && avail.includes(p) && !sel.xi.some(x => x.p === p)); if (bench.length >= 3) sel.bench = bench.slice(0, 9); }
  const fam = c.fam[tac.formation] || 30;
  let mult = 1 + (hcRating(hc) - 60) / 400;
  mult *= 0.92 + 0.08 * fam / 100;
  if (!(hc && hc.human)) { if (c.coachRel < 35) mult *= .97; else if (c.coachRel > 75) mult *= 1.01; }
  if (!c.guest) mult *= chemMult(c);
  if (c.mind && c.mind.fid === f.id) mult *= 1 + c.mind.v;
  if (gmTouched && hc && !(STYLES[hc.style] || {}).formations?.includes(tac.formation) && hc.adapt < 70) mult *= .985;
  if (refusals.length && c.human) for (const why of refusals) inboxAdd(c.id, "Coach", "Instructions ignored", why + "\n\nMatch: " + compName(f) + " vs " + opp.name + ".", "coach");
  if (refusals.length && hc && hc.ego > 70 && chance(.3)) newsCoachDefiance(c, hc, refusals[0]);
  return { club: c, sel, tac, mult, gmTouched };
}

/* Weekly relationship dynamics */
function weeklyCoachRelationship(c) {
  const hc = headCoach(c); if (!hc || hc.human) return;
  if (!c.human) { c.coachRel = clamp(c.coachRel + (60 - c.coachRel) * .1, 0, 100); return; }
  const cost = recentInterventionCost(c, 2);
  let d = cost < 2 ? 1.8 : cost < 5 ? .6 : 0;
  const last = G.fixtures.filter(f => f.played && f.comp !== "F" && (f.h === c.id || f.a === c.id) && D.diff(f.date, G.cal.date) <= 7);
  for (const f of last) { const w = f.res.winner === c.id, l = f.res.winner && f.res.winner !== c.id; if (w) d += .8; if (l) { d -= .6; if (f._gm && f._gm[c.id]) d -= 1; } }
  c.coachRel = clamp(c.coachRel + d, 0, 100);
  // coach requests
  if (!c.coachRequest && chance(.16)) makeCoachRequest(c, hc);
  if (c.coachRequest && G.cal.date > c.coachRequest.until) { c.coachRel = clamp(c.coachRel - 2, 0, 100); inboxAdd(c.id, sname(hc), "Request not met", `The ${c.coachRequest.pos} I asked for never arrived. I'll make do, but I'm disappointed.`, "coach"); c.coachRequest = null; }
  if (c.coachRel < 20 && chance(.35)) { c.board = clamp(c.board - 1.5, 0, 100); if (chance(.4)) newsCoachRift(c, hc); }
  if (c.coachRel < 10 && chance(.5)) coachResigns(c, hc);
}
function makeCoachRequest(c, hc) {
  const f = coachFormation(c); const sel = autoXI(c, f, availableFor(c, "L"), { comp: "L" });
  if (sel.xi.length < 11) return;
  const avg = sel.xi.reduce((s, x) => s + effFast(x.p, x.pos), 0) / sel.xi.length;
  const weakest = sel.xi.slice().sort((a, b) => effFast(a.p, a.pos) - effFast(b.p, b.pos))[0];
  if (effFast(weakest.p, weakest.pos) > avg - 3) return;
  c.coachRequest = { pos: weakest.pos, minOvr: Math.round(Math.max(weakest.p.ovr + 3, avg)), until: D.add(G.cal.date, 56) };
  inboxAdd(c.id, sname(hc), "I need a " + weakest.pos, `Our weak spot is ${weakest.pos} — ${pname(weakest.p)} isn't at the level of the rest of the side. Find me a ${weakest.pos} rated around ${c.coachRequest.minOvr} or better before ${D.fmt(c.coachRequest.until)} and I'll be grateful.`, "coach");
}
function checkCoachRequest(c, p) {
  const rq = c.coachRequest; if (!rq || !c.human) return;
  if ((p.pos === rq.pos || (p.alt && p.alt[rq.pos] >= .85)) && p.ovr >= rq.minOvr) {
    c.coachRel = clamp(c.coachRel + 6, 0, 100); const hc = headCoach(c);
    inboxAdd(c.id, sname(hc), "Thanks for " + pname(p), `Exactly the ${rq.pos} I wanted. That's the kind of backing that makes this work.`, "coach");
    c.coachRequest = null;
  }
}
function coachResigns(c, hc) {
  setStaffClub(hc, null); hc.con = null; hc.hist.push({ s: G.cal.season, txt: "Resigned from " + c.name });
  const asst = clubStaff(c.id, "Assistant coach")[0];
  if (asst) { asst.role = "Head coach"; asst.caretaker = true; }
  c.coachRel = 55; c.coachRequest = null;
  inboxAdd(c.id, "Board", "Head coach resigned", `${sname(hc)} has resigned, citing interference from the front office.${asst ? " " + sname(asst) + " takes over as caretaker." : " The team has no head coach — hire one from the staff market."}`, "board");
  newsCoachLeaves(c, hc, "resigned");
  c.board = clamp(c.board - 6, 0, 100); c.mood = clamp(c.mood - 4, 0, 100);
}

