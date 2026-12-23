// Shared helpers: a seeded world with one human in it, and a health report over the whole game state.
import { loadEngine } from "./lib.mjs";
export function makeWorld({ role = "gm", prestige = false, nations = ["de", "nl"], tiers = 2, seed = 1 } = {}) {
  const E = loadEngine(); const { run } = E;
  run(`{ let s = ${seed >>> 0} || 1; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }`);
  run(`createWorld(defaultWorldConfig(${JSON.stringify(nations)}, ${tiers}));
    G.settings.role = ${JSON.stringify(role)};
    var ME = { id: "g1", name: "Test Manager", role: ${JSON.stringify(role)}, clubId: null, local: true, profile: { fn: "Test", ln: "Manager", nat: "nl", born: 1985, playing: "amateur", badges: "b" } };
    G.gms.g1 = ME;
    ${prestige ? `G.meta.prestige = true; G.settings.boardFiring = "always"; prestigeInit(ME);` : ""}
    var CLUB = jobCandidates(ME)[0]; joinClub(ME, CLUB);
    CLUB.control = { lineup: "coach", tactics: "coach", training: "coach" };`);
  return E;
}
// sims until the season number has gone up by n
export function playSeasons(E, n = 1, each) {
  const start = E.run("G.cal.season"); let guard = 0;
  while (E.run("G.cal.season") < start + n) { if (guard++ > 250 * n) throw new Error("season never ends"); E.run("simStep()"); if (each) each(guard); }
  return guard;
}
export function health(E) {
  return JSON.parse(E.run(`(() => {
    const bad = []; const seen = new Set();
    const walk = (o, p, d) => { if (bad.length > 8 || d > 9) return; if (typeof o === "number") { if (!Number.isFinite(o)) bad.push(p); return; } if (!o || typeof o !== "object" || seen.has(o)) return; seen.add(o); for (const k in o) walk(o[k], p + "." + k, d + 1); };
    walk(G, "G", 0);
    const men = Object.values(G.clubs).filter(c => gOf(c) === "m"); const thin = [], noGk = [], noCoach = [];
    for (const c of men) { const sq = clubPlayers(c.id, "first"); if (sq.length < 14) thin.push(c.name + ":" + sq.length); if (!sq.some(p => p.pos === "GK")) noGk.push(c.name); if (!headCoach(c)) noCoach.push(c.name); }
    return JSON.stringify({ bad, clubs: men.length, thin, noGk, noCoach, sizeMB: +(JSON.stringify(G).length / 1e6).toFixed(1), players: Object.keys(G.players).length });
  })()`));
}
