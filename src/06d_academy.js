/* =====================================================================
   06d ACADEMY — youth teams, simple & complex academies, youth leagues
   ===================================================================== */

/* age on 1 July decides the team; maxAge is the last age a player may stay */
const YOUTH_TEAMS = {
  u16: { label: "Under-16", short: "U16", min: 13, max: 14 },
  u18: { label: "Under-18", short: "U18", min: 15, max: 17 },
  u21: { label: "Under-21", short: "U21", min: 18, max: 20 },
  res: { label: "Reserves", short: "U23", min: 21, max: 23 }
};
const YOUTH_ORDER = ["u16", "u18", "u21", "res"];
const SPLIT_KEYS = { coaching: "Coaching", scouting: "Scouting & recruitment", welfare: "Education & welfare", facilities: "Facilities" };
const complexAcademy = () => G.settings.academy === "complex";

function defaultAcademy(c) {
  const tier = divOf(c).tier;
  return { teams: { u16: tier <= 1 && c.fac.youth >= 6, u18: true, u21: true, res: tier <= 2 }, manager: "hoy", split: { coaching: 45, scouting: 25, welfare: 15, facilities: 15 }, coaches: {}, size: { u16: 18, u18: 20, u21: 20, res: 18 }, prog: 0 };
}
function academyOf(c) { if (!c.academy) c.academy = defaultAcademy(c); return c.academy; }
function youthTeamOn(c, t) {
  if (!complexAcademy()) return t === "u18" || t === "u21" || (t === "res" && divOf(c).tier <= 2);
  return !!academyOf(c).teams[t];
}
const youthTeams = c => YOUTH_ORDER.filter(t => youthTeamOn(c, t));
function hoyOf(c) { return clubStaff(c.id, "Head of youth")[0] || null; }
function academyDelegated(c) { return (complexAcademy() && academyOf(c).manager === "hoy" && !!hoyOf(c)) || !!deputyFor(c, "youth"); }
function boardYouthBudget(c) { return niceRound(estRevenue(c) * .03 * (0.6 + c.fac.youth / 10)); }

/* the head of youth sets the budget split himself when he is in charge */
function hoySplit(c) {
  const h = hoyOf(c); if (!h) return academyOf(c).split;
  const sc = 15 + Math.round((h.a.judging - 50) / 4), wf = 10 + Math.round((h.a.manManagement - 50) / 6), fa = c.fac.youth < 8 ? 15 : 8;
  const co = 100 - sc - wf - fa; return { coaching: co, scouting: sc, welfare: wf, facilities: fa };
}
function acadSplit(c) { if (!complexAcademy()) return { coaching: 45, scouting: 25, welfare: 15, facilities: 15 }; return academyDelegated(c) ? hoySplit(c) : academyOf(c).split; }
/* money per active team compared with what the board thinks is normal */
function acadFunding(c) {
  const ratio = c.budget.youth / Math.max(1, boardYouthBudget(c));
  const load = complexAcademy() ? youthTeams(c).length / 3 : 1;
  return clamp(ratio / Math.max(.34, load), .3, 2);
}
/* development multiplier for academy players */
function acadDevMult(c) {
  if (!complexAcademy()) return .85 + clamp(c.budget.youth / Math.max(20000 * MX(), tvFor(divOf(c).rep) * .06), 0, 1) * .3;
  const s = acadSplit(c); const f = acadFunding(c);
  return clamp(.78 + (s.coaching / 100) * .55 * Math.sqrt(f) + (s.welfare - 15) / 300, .7, 1.3);
}
/* quality of the coach responsible for a youth team */
function youthCoachQ(c, team, fallback) {
  if (complexAcademy()) { const id = academyOf(c).coaches[team]; const s = id && G.staff[id]; if (s && s.clubId === c.id) return (staffRating(s) * 2 + fallback) / 3; }
  return fallback;
}

/* ---------- 1 July: everyone moves up by age ---------- */
function nextYouthTeam(c, a, from) {
  const i = YOUTH_ORDER.indexOf(from);
  for (let j = i + 1; j < YOUTH_ORDER.length; j++) { const t = YOUTH_ORDER[j]; if (youthTeamOn(c, t) && a <= YOUTH_TEAMS[t].max) return t; }
  return "first";
}
function youthRollover(S) {
  const jul1 = G.cal.date;
  for (const c of Object.values(G.clubs)) {
    const bench = squadStrength(c.id); const delegated = academyDelegated(c);
    for (const p of clubPlayers(c.id)) {
      if (p.squad === "first" || p.loan) continue;
      const a = ageOn(p.born, jul1); const T = YOUTH_TEAMS[p.squad];
      if (!T || (a <= T.max && youthTeamOn(c, p.squad))) continue;
      const to = nextYouthTeam(c, a, p.squad);
      const contract = to === "res" || to === "first";
      if (!contract) { p.squad = to; continue; }
      const rec = p.squad === "res" ? p.ovr >= bench - 10 : (p.pot >= bench - 5 || p.ovr >= bench - 12);
      const keep = delegated ? rec : (p.ykeep ?? rec);
      const label = to === "res" ? "joins the reserves" : "promoted to the first team";
      if (keep) {
        p.squad = to;
        p.con = to === "res" ? { ...(p.con || {}), wage: p.con?.wage || niceRound(200 * MX()), until: S + 2, status: "youth", rel: 0, bonusGoal: 0 } : { wage: wageFor(p.ovr, divOf(c).rep, c.g), until: S + 2, status: "backup", rel: 0, bonusGoal: 0, signed: S };
        if (c.human) inboxAdd(c.id, "Head of youth", pname(p) + " " + label, `${pname(p)} (${p.ovr}/${p.pot}) ${label}${to === "first" ? " on a professional contract" : ""}.`, "youth", { kind: "player", id: p.id });
      } else {
        if (c.human) inboxAdd(c.id, "Head of youth", pname(p) + " released", `${pname(p)} (${p.ovr}/${p.pot}) was released from the ${YOUTH_TEAMS[p.squad] ? YOUTH_TEAMS[p.squad].label : "academy"} at ${a}.`, "youth");
        setPlayerClub(p, null, null); p.con = null;
      }
      p.ykeep = null;
    }
  }
}
/* where new academy players start */
function intakeTeam(c) { return ["u16", "u18", "u21"].find(t => youthTeamOn(c, t)) || null; }
function intakePlan(c) {
  const hoy = hoyOf(c); const yq = staffQ(c.id, ["Youth coach", "Head of youth"], 35);
  let n = 2 + Math.round(c.fac.youth / 3) + (hoy ? 1 : 0); let potAdj = 0, foreign = .06;
  if (complexAcademy()) {
    const s = acadSplit(c), f = acadFunding(c), A = academyOf(c);
    potAdj = (s.scouting - 25) / 5 * Math.sqrt(f); foreign = clamp(.04 + s.scouting / 250 * f, .03, .3);
    const team = intakeTeam(c); if (team) { const have = clubPlayers(c.id, team).length; const target = A.size[team] || 20; n = clamp(Math.round((target - have) * .45 + n * .5 + (s.scouting > 30 ? 1 : 0)), 1, 10); }
  }
  return { n, yq, potAdj, foreign, team: intakeTeam(c) };
}

/* ---------- weekly: facilities progress, delegated upkeep ---------- */
function academyWeekly(c) {
  if (!complexAcademy()) return;
  const A = academyOf(c); const s = acadSplit(c); const f = acadFunding(c);
  if (c.fac.youth < 10) {
    A.prog = (A.prog || 0) + s.facilities * f / 60 / (1 + c.fac.youth * .35);
    if (A.prog >= 10) { A.prog = 0; c.fac.youth++; if (c.human) inboxAdd(c.id, "Head of youth", "Academy upgraded", `Steady investment has paid off: our academy facilities are now level ${c.fac.youth}/10.`, "youth"); }
  }
  if (s.facilities < 5 && c.fac.youth > 1 && chance(.004)) { c.fac.youth--; if (c.human) inboxAdd(c.id, "Head of youth", "Academy facilities decline", `Without maintenance money the academy has slipped to level ${c.fac.youth}/10.`, "youth"); }
  // youth welfare keeps morale up
  for (const t of youthTeams(c)) for (const p of clubPlayers(c.id, t)) p.morale = clamp(p.morale + (s.welfare - 15) / 40, 0, 100);
  // delegated head of youth assigns coaches himself
  if (academyDelegated(c) || !c.human) autoAssignYouthCoaches(c);
}
function autoAssignYouthCoaches(c) {
  const A = academyOf(c); const coaches = clubStaff(c.id, "Youth coach").sort((a, b) => staffRating(b) - staffRating(a));
  A.coaches = {}; const teams = youthTeams(c).slice().reverse(); // older teams first
  teams.forEach((t, i) => { if (coaches[i]) A.coaches[t] = coaches[i].id; });
}

/* ---------- youth leagues (complex academy) ---------- */
function youthLeagueWeek(date) {
  if (!complexAcademy()) return;
  const m = D.m(date); if (m >= 6 && m <= 8) return;
  const YL = G.yl = G.yl || { season: G.cal.season, t: {} };
  if (YL.season !== G.cal.season) { G.yl = { season: G.cal.season, t: {} }; }
  for (const nat of Object.keys(G.nations)) for (const team of ["u18", "u21", "res"]) {
    const clubs = Object.values(G.clubs).filter(c => c.nat === nat && youthTeamOn(c, team) && (c.g || "m") === "m" && clubPlayers(c.id, team).length >= 11);
    if (clubs.length < 4) continue;
    const key = nat + ":" + team; const T = G.yl.t[key] = G.yl.t[key] || { rows: {}, last: {} };
    const str = c => { const ps = clubPlayers(c.id, team).sort((a, b) => b.ovr - a.ovr).slice(0, 11); return ps.reduce((s, p) => s + p.ovr, 0) / Math.max(1, ps.length); };
    shuffle(clubs);
    for (let i = 0; i + 1 < clubs.length; i += 2) {
      const H = clubs[i], Aw = clubs[i + 1]; const sh = str(H) + 2, sa = str(Aw);
      const lam = x => Math.max(.2, 1.3 + (x) / 12);
      const hg = poisson(lam(sh - sa)), ag = poisson(lam(sa - sh));
      for (const [c, gf, ga] of [[H, hg, ag], [Aw, ag, hg]]) {
        const r = T.rows[c.id] = T.rows[c.id] || { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
        r.p++; r.gf += gf; r.ga += ga; if (gf > ga) { r.w++; r.pts += 3; } else if (gf === ga) { r.d++; r.pts++; } else r.l++;
        T.last[c.id] = { opp: c === H ? Aw.id : H.id, gf, ga, d: date, home: c === H };
        for (const p of clubPlayers(c.id, team).sort((a, b) => b.ovr - a.ovr).slice(0, 14)) p.ym = (p.ym || 0) + (clubPlayers(c.id, team).indexOf(p) < 11 ? 90 : 25);
      }
    }
  }
}
function poisson(l) { let L = Math.exp(-l), k = 0, p = 1; do { k++; p *= R(); } while (p > L && k < 12); return k - 1; }
function youthLeagueTable(nat, team) {
  const T = G.yl && G.yl.t[nat + ":" + team]; if (!T) return [];
  return Object.entries(T.rows).map(([id, r]) => ({ id, ...r, gd: r.gf - r.ga })).filter(r => G.clubs[r.id]).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf).map((r, i) => ({ ...r, pos: i + 1 }));
}
/* champions at season end */
function youthLeagueChampions() {
  if (!complexAcademy() || !G.yl) return;
  for (const key in G.yl.t) {
    const [nat, team] = key.split(":"); const t = youthLeagueTable(nat, team); if (!t.length) continue;
    const c = G.clubs[t[0].id]; c.trophies.push({ s: G.cal.season, name: `${YOUTH_TEAMS[team].short} league`, youth: true });
    addNews({ type: "youth", tag: "Youth", nat, clubs: [c.id], imp: 1, h: `${c.name} win the ${YOUTH_TEAMS[team].label} league`, body: [`${c.name}'s ${YOUTH_TEAMS[team].label.toLowerCase()} side finished top with ${t[0].pts} points from ${t[0].p} games.`] });
    for (const r of t) { const cc = G.clubs[r.id]; if (cc.human) inboxAdd(cc.id, "Head of youth", `${YOUTH_TEAMS[team].label} league: ${ord(r.pos)}`, `Our ${YOUTH_TEAMS[team].label.toLowerCase()} team finished ${ord(r.pos)} of ${t.length} (${r.w}W ${r.d}D ${r.l}L, ${r.pts} pts).`, "youth"); }
  }
}

