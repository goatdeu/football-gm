// Plays several seasons with fixed random seeds and prints how realistic the world is.
//   node tools/balance.mjs --seasons 3 --seeds 1,2,3 --nations de,nl --tiers 2 --role gm
import { makeWorld, playSeasons } from "../test/world.mjs";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const seasons = +arg("seasons", 2), seeds = arg("seeds", "1,2").split(",").map(Number), nations = arg("nations", "de,nl").split(","), tiers = +arg("tiers", 2), role = arg("role", "gm");
const rows = [];
for (const seed of seeds) {
  const E = makeWorld({ role, nations, tiers, seed }); const { run } = E;
  run(`var F, resetF = () => { F = { n: 0, g: 0, h: 0, d: 0, up: 0, big: 0 }; }; var DONE = new Set(); resetF();
    var collect = () => { for (const f of G.fixtures) if (f.played && f.comp === "L" && f.res && !DONE.has(f.id)) { DONE.add(f.id); const h = G.clubs[f.h], a = G.clubs[f.a], r = f.res; if (!h || !a) continue; F.n++; F.g += r.hg + r.ag; if (r.hg > r.ag) F.h++; if (r.hg === r.ag) F.d++; if (Math.abs(r.hg - r.ag) >= 5) F.big++; if (Math.abs(h.rep - a.rep) >= 8 && r.winner === (h.rep < a.rep ? h : a).id) F.up++; } };
    var world = () => { const cs = Object.values(G.clubs).filter(c => gOf(c) === "m"); const med = a => a.sort((x, y) => x - y)[a.length >> 1] || 0; const top = cs.filter(c => divOf(c).tier === 0);
      const ps = top.flatMap(c => clubPlayers(c.id, "first")); return { cash: med(cs.map(c => c.cash)), broke: cs.filter(c => c.cash < 0).length / cs.length, wage: med(cs.map(c => wageBill(c.id) / Math.max(1, c.budget.wage))), ovr: ps.reduce((s, p) => s + p.ovr, 0) / Math.max(1, ps.length), age: ps.reduce((s, p) => s + age(p), 0) / Math.max(1, ps.length), sacked: (G.carousel || []).filter(x => x.t === "sack").length }; };`);
  const row = (label) => { const r = JSON.parse(run("JSON.stringify({ ...F, ...world() })")); const p = x => (100 * x / Math.max(1, r.n)).toFixed(0) + "%";
    rows.push({ seed, season: label, matches: r.n, goals: (r.g / Math.max(1, r.n)).toFixed(2), home: p(r.h), draw: p(r.d), upsets: p(r.up), "5+ goals": p(r.big), "median cash": (r.cash / 1e6).toFixed(1) + "M", "in debt": (100 * r.broke).toFixed(0) + "%", "wages/budget": (100 * r.wage).toFixed(0) + "%", "top rating": r.ovr.toFixed(1), age: r.age.toFixed(1), "sackings*": r.sacked }); };
  row("start"); for (let s = 1; s <= seasons; s++) { run("resetF()"); playSeasons(E, 1, () => run("collect()")); row(String(s)); }
  if (E.warnings.length) console.error(`seed ${seed}: ${E.warnings.length} internal warnings, first: ${E.warnings[0].slice(0, 200)}`);
}
console.table(rows); console.log("* coach sackings in the recent list (last 80 moves), not a full count. Upsets: the club with 8+ less reputation wins.");
