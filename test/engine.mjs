// Engine tests: plays full seasons without a browser. Takes a few minutes.
//   npm run test:engine            all roles
//   npm run test:engine -- gm      one role: gm | manager | gmmgr
import { checker } from "./lib.mjs";
import { makeWorld, playSeasons, health } from "./world.mjs";
const T = checker("engine"); const only = process.argv[2];

for (const role of ["gm", "manager", "gmmgr"]) {
  if (only && only !== role) continue;
  console.log(`\n— role ${role}`);
  const E = makeWorld({ role, prestige: role === "gmmgr", seed: 11 }); const { run } = E;
  // match facts are collected as we go, because old fixtures are tidied away
  run(`var FACT = { n: 0, goals: 0, home: 0, draw: 0, short: 0, done: new Set() };
    var collect = () => { for (const f of G.fixtures) if (f.played && f.comp === "L" && f.res && !FACT.done.has(f.id)) { FACT.done.add(f.id); FACT.n++; FACT.goals += f.res.hg + f.res.ag; if (f.res.hg > f.res.ag) FACT.home++; if (f.res.hg === f.res.ag) FACT.draw++; const ln = f.res.ln || {}; if ((ln.h || []).length < 11 || (ln.a || []).length < 11) FACT.short++; } };`);
  const steps = playSeasons(E, 1, () => run("collect()"));
  for (let i = 0; i < 12; i++) { run("simStep()"); run("collect()"); }   // into the new season
  const F = JSON.parse(run("JSON.stringify({ n: FACT.n, goals: FACT.goals / FACT.n, home: FACT.home / FACT.n, draw: FACT.draw / FACT.n, short: FACT.short })"));
  const H = health(E);
  T.ok(steps > 60 && F.n > 1000, "a full season is played", `${steps} sims, ${F.n} league matches`);
  T.ok(F.goals > 2.2 && F.goals < 3.4, "goals per match look like football", F.goals.toFixed(2));
  T.ok(F.home > .36 && F.home < .55, "home wins look like football", (F.home * 100).toFixed(0) + "%");
  T.ok(F.draw > .17 && F.draw < .33, "draws look like football", (F.draw * 100).toFixed(0) + "%");
  T.ok(F.short === 0, "every team starts with eleven players", F.short);
  T.ok(!H.bad.length, "no broken numbers in the save", H.bad.join(" "));
  T.ok(!H.thin.length && !H.noGk.length, "every club has a squad and a goalkeeper", [...H.thin, ...H.noGk].slice(0, 4).join(", "));
  T.ok(!E.warnings.length, "no internal warnings", E.warnings.slice(0, 2).join(" | ").slice(0, 400));
  T.ok(run(`(() => { const a = JSON.stringify(G); return JSON.stringify(JSON.parse(a)) === a; })()`), "the save survives saving and loading", H.sizeMB + " MB");
  if (role !== "gm") T.ok(run("!ME.clubId || playerCoaches(CLUB) || CLUB.human !== ME.id"), "the player is the coach");
  if (role === "gm") T.ok(run("!playerCoaches(CLUB)"), "the GM is not the coach");
}

if (!only) {
  console.log("\n— contracts, live match, sacking");
  const E = makeWorld({ role: "gmmgr", prestige: true, seed: 5 }); const { run } = E;
  const neg = JSON.parse(run(`(() => { const N = negOpen(ME, CLUB); negPropose(N, { ...N.offer, salary: N.base * 3, len: 4, sev: 2, bonus: 2, budget: 2, obj: 1 }); const first = N.status; if (N.status === "open") negPropose(N, { ...N.offer }); return JSON.stringify({ first, second: N.status, pat: N.patience }); })()`));
  T.ok(neg.first !== "agreed", "greedy contract demands are refused", neg.first);
  T.ok(neg.second === "agreed", "the club accepts its own counter-offer", neg.second);
  run(`negApply(ME, CLUB, { salary: 5000, len: 3, sev: 2, bonus: 1, budget: 0, say: 0, obj: 0 })`);
  T.ok(run("humanSalary(CLUB.id)") === 5000, "your salary is on the staff bill");
  const live = JSON.parse(run(`(() => { let f = null, g = 0; while (g++ < 60) { f = fixtureInSlot(CLUB.id, G.cal.date); if (f && f.comp === "L") break; simStep(); } simStepPre();
    const su = fixtureSetup(f); const p = simulateMatch(f, su.hs, su.as, { ...su.ctx, pauseAt: 45 }); const res = p.resume({ side: f.h === CLUB.id ? "h" : "a", talk: "encourage", diff: 0, morale: 60, subs: [], ment: 4 });
    LIVE_RES.set(f.id, { res, hs: su.hs, as: su.as, att: su.att }); const want = res.hg + "-" + res.ag; simStepPost(); return JSON.stringify({ paused: p.paused, want, got: f.res.hg + "-" + f.res.ag, left: LIVE_RES.size }); })()`));
  T.ok(live.paused && live.want === live.got && live.left === 0, "a live match pauses, resumes and is recorded once", JSON.stringify(live));
  const sack = JSON.parse(run(`(() => { const sev = severanceFor(ME), cash = CLUB.cash; sackGM(CLUB); return JSON.stringify({ sev, paid: Math.round(cash - CLUB.cash), jobless: G.meta.jobless, club: ME.clubId }); })()`));
  T.ok(sack.sev > 0 && Math.abs(sack.paid - sack.sev) < 2 && sack.jobless === "g1" && !sack.club, "being sacked pays severance and leaves you without a club", JSON.stringify(sack));
}
console.log(""); T.done();
