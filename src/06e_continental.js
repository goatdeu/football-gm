/* =====================================================================
   06e CONTINENTAL — club competitions per confederation, by era
   Clubs from countries outside the game world take part as "guest clubs":
   light-weight teams that exist only for these competitions.
   ===================================================================== */

const CONT_DEFS = {
  UEFA: [
    { key: "EC", name: "European Cup", from: 1955, to: 1991, entry: "champ", fmt: "ko", w: 1.5 },
    { key: "CL", name: "Champions League", from: 1992, to: 9999, entry: "top", fmt: "groups", w: 1.8 },
    { key: "CWC", name: "Cup Winners' Cup", from: 1960, to: 1998, entry: "cup", fmt: "ko", w: .8 },
    { key: "FC", name: "Fairs Cup", from: 1958, to: 1970, entry: "next", fmt: "ko", w: .6 },
    { key: "UC", name: "UEFA Cup", from: 1971, to: 2008, entry: "next", fmt: "ko", w: .8 },
    { key: "EL", name: "Europa League", from: 2009, to: 9999, entry: "next", fmt: "groups", w: .8 },
    { key: "ECL", name: "Conference League", from: 2021, to: 9999, entry: "next2", fmt: "ko", w: .45 }
  ],
  CONMEBOL: [
    { key: "LIB", name: "Copa Libertadores", from: 1960, to: 9999, entry: "top", fmt: "groups", w: 1.2 },
    { key: "SUD", name: "Copa Sudamericana", from: 2002, to: 9999, entry: "next", fmt: "ko", w: .6 }
  ],
  CONCACAF: [{ key: "CCC", name: "CONCACAF Champions Cup", from: 1962, to: 9999, entry: "top", fmt: "ko", w: .8 }],
  AFC: [{ key: "ACL", name: y => y < 1985 ? "Asian Champion Club Tournament" : y < 2002 ? "Asian Club Championship" : "AFC Champions League", from: 1967, to: 9999, entry: "top", fmt: "groups", w: .8 }],
  CAF: [
    { key: "CAFCL", name: y => y < 1997 ? "African Cup of Champion Clubs" : "CAF Champions League", from: 1964, to: 9999, entry: "top", fmt: "ko", w: .7 },
    { key: "CAFCC", name: "CAF Confederation Cup", from: 2004, to: 9999, entry: "next", fmt: "ko", w: .4 }
  ]
};
/* countries that can supply guest clubs (strength = typical club level) */
const GUEST_NATIONS = {
  UEFA: { de: 88, en: 92, es: 90, it: 88, fr: 82, nl: 76, pt: 76, be: 70, at: 62, se: 58, dk: 60, sc: 60, tr: 70, pl: 60, hr: 62, rs: 60, cz: 60, ch: 62, no: 56, ie: 44 },
  CONMEBOL: { br: 86, ar: 84, co: 70, uy: 72 },
  CONCACAF: { us: 72, mx: 74 },
  AFC: { jp: 72, kr: 66, au: 60 },
  CAF: { ma: 60, ng: 56, sn: 56, ci: 56, gh: 54, dz: 56 }
};
for (const k in NAT_EXTRA.guest) { const cf = NATIONS[k] ? NATIONS[k].conf : "UEFA"; GUEST_NATIONS[cf] = GUEST_NATIONS[cf] || {}; if (GUEST_NATIONS[cf][k] == null) GUEST_NATIONS[cf][k] = NAT_EXTRA.guest[k]; }
/* a country is "in the world" when it has its own league or plays inside a cross-border region */
const natInWorld = n => !!G.nations[n] || Object.values(G.nations).some(x => x.region && x.members && x.members.includes(n) && !(NATIONS[x.id] && NATIONS[x.id].within));
const anyClub = id => G.clubs[id] || (G.guests && G.guests[id]) || (typeof id === "string" && id.startsWith("nt-") && G.ntc ? G.ntc[id.slice(3)] : null) || null;
const contOn = () => G.settings.continental !== false;
const compLabel = (d, y) => typeof d.name === "function" ? d.name(y) : d.name;
function activeContDefs(S) {
  const confs = new Set(Object.keys(G.nations).map(n => NATIONS[n] ? NATIONS[n].conf : "UEFA")); const off = G.settings.contOff || []; const out = [];
  for (const cf of confs) for (const d of CONT_DEFS[cf] || []) if (S >= d.from && S <= d.to && !off.includes(d.key)) out.push({ ...d, conf: cf });
  // custom international club cups between the countries of this world
  for (const cc of G.settings.customCups || []) { if (cc.on === false) continue; const nats = (cc.nats || []).filter(n => G.nations[n]); if (nats.length < 1) continue; out.push({ key: cc.key, name: cc.name || "International Cup", from: 0, to: 9999, entry: "custom", fmt: cc.fmt === "groups" ? "groups" : "ko", w: .7, conf: NATIONS[nats[0]] ? NATIONS[nats[0]].conf : "UEFA", custom: true, nats, slots: clamp(cc.slots || 2, 1, 8), cupWinner: !!cc.cupWinner }); }
  return out;
}

/* ---------- calendar ---------- */
const wedOf = (y, m, week) => D.add(D.nextWd(D.mk(y, m, 1), 3), 7 * (week - 1));
function contCalendar(S, fmt, size) {
  if (fmt === "groups") return { groups: [wedOf(S, 9, 3), wedOf(S, 10, 1), wedOf(S, 10, 3), wedOf(S, 11, 1), wedOf(S, 11, 4), wedOf(S, 12, 2)], ko: [[wedOf(S + 1, 2, 3), wedOf(S + 1, 3, 1)], [wedOf(S + 1, 3, 3), wedOf(S + 1, 4, 1)], [wedOf(S + 1, 4, 3), wedOf(S + 1, 5, 1)]], final: wedOf(S + 1, 5, 3) };
  const ko = size >= 32 ? [[wedOf(S, 9, 3), wedOf(S, 10, 1)], [wedOf(S, 10, 4), wedOf(S, 11, 2)], [wedOf(S + 1, 3, 1), wedOf(S + 1, 3, 3)], [wedOf(S + 1, 4, 1), wedOf(S + 1, 4, 3)]] : [[wedOf(S, 9, 3), wedOf(S, 10, 1)], [wedOf(S + 1, 3, 1), wedOf(S + 1, 3, 3)], [wedOf(S + 1, 4, 1), wedOf(S + 1, 4, 3)]];
  return { ko, final: wedOf(S + 1, 5, 3) };
}
function contDates(S) { if (!contOn()) return new Set(); const set = new Set(); if (cwcOn()) { const c = cwcDates(S); c.ko.flat().forEach(x => set.add(x)); set.add(c.final); } for (const d of activeContDefs(S)) { const c = contCalendar(S, d.fmt, 16); (c.groups || []).forEach(x => set.add(x)); c.ko.flat().forEach(x => set.add(x)); set.add(c.final); } return set; }

/* ---------- qualification ---------- */
function lastSeasonOrder(nat) {
  const h = G.history.seasons[0];
  const d0 = G.nations[nat].tiers[0]; const divId = d0 && d0.divisions[0];
  if (h && h.divisions[divId] && h.divisions[divId].rows.length) return h.divisions[divId].rows.map(r => r.id).filter(id => G.clubs[id] && G.clubs[id].divId === divId || G.clubs[id]);
  return (G.divisions[divId] ? G.divisions[divId].clubIds.slice() : []).sort((a, b) => G.clubs[b].rep - G.clubs[a].rep);
}
function lastCupWinner(nat, order) { const h = G.history.seasons[0]; const w = h && h.cups && h.cups[nat] && h.cups[nat].winner; return w && G.clubs[w] ? w : order[rnd(1, Math.min(5, order.length - 1))]; }
function slotsFor(nat, entry) {
  const s = NATIONS[nat] ? NATIONS[nat].strength : 60;
  if (entry === "top") return s >= 85 ? 4 : s >= 75 ? 3 : s >= 65 ? 2 : 1;
  if (entry === "next") return s >= 85 ? 3 : s >= 70 ? 2 : 1;
  if (entry === "next2") return s >= 65 ? 1 : 0;
  return 1;
}
function qualifyAll(S, defs) {
  const taken = new Set(); const byComp = {};
  const order = ["champ", "top", "cup", "next", "next2", "custom"];
  for (const e of order) for (const d of defs.filter(x => x.entry === e)) {
    const list = byComp[d.key] = [];
    if (d.custom) { for (const nat of d.nats) { const ord = lastSeasonOrder(nat).filter(id => G.clubs[id] && !taken.has(id)); let n = d.slots; if (d.cupWinner) { const w = lastCupWinner(nat, ord); if (w && !taken.has(w)) { list.push(w); taken.add(w); n--; } } for (const id of ord) { if (n <= 0) break; if (taken.has(id)) continue; list.push(id); taken.add(id); n--; } } continue; }
    for (const nat of Object.keys(G.nations)) {
      if ((NATIONS[nat] ? NATIONS[nat].conf : "UEFA") !== d.conf) continue;
      const ord = lastSeasonOrder(nat).filter(id => G.clubs[id]); if (!ord.length) continue;
      if (e === "champ") { if (!taken.has(ord[0])) { list.push(ord[0]); taken.add(ord[0]); } continue; }
      if (e === "cup") { let w = lastCupWinner(nat, ord); if (taken.has(w)) w = ord.find(id => !taken.has(id)); if (w) { list.push(w); taken.add(w); } continue; }
      let n = slotsFor(nat, e);
      if ((d.key === "EL" || d.key === "UC" || d.key === "SUD" || d.key === "CAFCC") && !defs.some(x => x.entry === "cup")) { const w = lastCupWinner(nat, ord); if (w && !taken.has(w) && n > 0) { list.push(w); taken.add(w); n--; } }
      for (const id of ord) { if (n <= 0) break; if (taken.has(id)) continue; list.push(id); taken.add(id); n--; }
    }
  }
  return byComp;
}

/* ---------- guest clubs ---------- */
function makeGuest(nat, rep) {
  const id = "gc" + randomId(7); const name = pastClubName(nat);
  const g = { id, guest: true, name, short: stripAccents(name).replace(/[^A-Za-z ]/g, "").split(" ").filter(w => w.length > 2).map(w => w[0]).join("").slice(0, 3).toUpperCase() || "GST", nat, colors: [...pick(CLUB_COLORS)], rep, fans: Math.round(400 * Math.pow(1.075, rep - 30)), city: name, form: [], guidelines: { youth: false, cup: "normal" }, style: pick(Object.keys(STYLES)), coachQ: clamp(Math.round(rep * .8 + rnd(-8, 8)), 30, 95), players: [] };
  g.formation = pick(STYLES[g.style].formations);
  const avg = 36 + rep * .42;
  for (const pos of ["GK","GK","RB","CB","CB","CB","LB","DM","CM","CM","CM","RM","LM","AM","RW","LW","ST","ST"]) {
    const pn = chance(.8) ? nat : pick(Object.keys(NATIONALITIES));
    const [fn, ln] = nameFor(pn); const a = clamp(Math.round(gauss(26, 4)), 18, 34);
    const p = { id: "gp" + randomId(8), fn, ln, nat: pn, pos, alt: {}, a: genAttrs(pos, clamp(Math.round(avg + gauss(0, 5)), 30, 95)), born: D.mk(G.cal.season - a, rnd(1, 12), rnd(1, 28)), cond: 100, morale: 65, form: 6.5, per: { prof: 60 }, clubId: id, guestP: true };
    p.ovr = calcOvr(p); G.gp[p.id] = p; g.players.push(p.id);
  }
  G.guests[id] = g; return g;
}
function guestSide(g, f) {
  const avail = g.players.map(id => G.gp[id]).filter(Boolean);
  const tac = { formation: g.formation, ...(STYLES[g.style] || STYLES.Possession).t };
  const sel = autoXI(g, tac.formation, avail, { comp: "E" });
  return { club: g, sel, tac, mult: 1 + (g.coachQ - 60) / 400, gmTouched: false };
}

/* ---------- season setup ---------- */
function setupContinental(S) {
  G.cont = {}; G.guests = {}; G.gp = {};
  if (!contOn()) return;
  const defs = activeContDefs(S); if (!defs.length) return;
  const q = qualifyAll(S, defs);
  for (const d of defs) {
    let teams = (q[d.key] || []).slice(0, 32);
    if (!teams.length && !Object.keys(G.nations).some(n => (NATIONS[n] ? NATIONS[n].conf : "UEFA") === d.conf)) continue;
    if (d.custom && teams.length < 2) continue;
    const size = d.custom ? (teams.length > 16 ? 32 : teams.length > 8 ? 16 : teams.length > 4 || d.fmt === "groups" ? 8 : teams.length > 2 ? 4 : 2) : teams.length > 16 ? 32 : 16;
    if (d.custom && d.fmt === "groups" && size < 8) d.fmt = "ko";
    const pool = Object.entries(GUEST_NATIONS[d.conf] || {}).filter(([n]) => !natInWorld(n));
    const fallback = Object.entries(GUEST_NATIONS[d.conf] || {});
    const src = pool.length ? pool : fallback;
    while (teams.length < size) { const [gn, str] = wpickArr(src, x => Math.pow(x[1] / 60, d.w >= 1.2 ? 6 : 3)); const rep = clamp(Math.round(d.w >= 1.2 ? str + rnd(-4, 9) : d.w >= .7 ? str * .9 + rnd(-8, 6) : str * .8 + rnd(-8, 6)), 25, 99); teams.push(makeGuest(gn, rep).id); }
    const cal = contCalendar(S, d.fmt, size);
    const comp = { key: d.key, conf: d.conf, name: compLabel(d, S), w: d.w, season: S, fmt: d.fmt, size, teams, cal, rounds: [], groups: null, stage: d.fmt === "groups" ? "groups" : "ko", winner: null, winnerName: "" };
    G.cont[d.key] = comp;
    const seeded = teams.slice().sort((a, b) => anyClub(b).rep - anyClub(a).rep);
    if (d.fmt === "groups") {
      const ng = size / 4; comp.groups = Array.from({ length: ng }, () => []);
      for (let pot = 0; pot < 4; pot++) { const potT = shuffle(seeded.slice(pot * ng, pot * ng + ng)); for (const t of potT) { const g = comp.groups.map((gr, i) => i).filter(i => comp.groups[i].length === pot).sort((x, y) => comp.groups[x].filter(id => anyClub(id).nat === anyClub(t).nat).length - comp.groups[y].filter(id => anyClub(id).nat === anyClub(t).nat).length || R() - .5)[0]; comp.groups[g].push(t); } }
      comp.groups.forEach((gr, gi) => {
        const rounds = roundRobin(gr);
        rounds.slice(0, 6).forEach((pairs, ri) => pairs.forEach(([h, a]) => G.fixtures.push({ id: nid("f"), comp: "E", cc: d.key, group: gi, rname: "Group " + "ABCDEFGH"[gi] + " · matchday " + (ri + 1), round: 0, date: cal.groups[ri], h, a, played: false })));
      });
    } else drawContRound(comp, seeded, 0);
  }
  try { setupClubWorldCup(S); } catch (e) { console.warn("cwc", e); }
}
/* ---------- Intercontinental Cup / Club World Cup (December) ---------- */
const cwcOn = () => G.settings.cwc !== false && contOn();
function cwcDates(S) { return S < 2005 ? { ko: [], final: wedOf(S, 12, 1) } : { ko: [[wedOf(S, 12, 1)], [wedOf(S, 12, 3)]], final: wedOf(S, 12, 4) }; }
function setupClubWorldCup(S) {
  if (!cwcOn() || S < 1960) return; const hh = G.history.seasons[0]; if (!hh || !hh.cont) return;
  const champ = conf => { const defs = (CONT_DEFS[conf] || []).filter(d => S - 1 >= d.from && S - 1 <= d.to).sort((a, b) => b.w - a.w); for (const d of defs) { const h = hh.cont[d.key]; if (h) return { h, conf }; } return null; };
  const confs = S < 2005 ? ["UEFA", "CONMEBOL"] : ["UEFA", "CONMEBOL", "CONCACAF", "AFC", "CAF"];
  const teams = [];
  for (const cf of confs) {
    const x = champ(cf);
    if (x && x.h.winner && G.clubs[x.h.winner]) { teams.push(x.h.winner); continue; }
    const pool = Object.entries(GUEST_NATIONS[cf] || {}).filter(([n]) => !G.nations[n]); if (!pool.length) continue;
    const [gn, str] = wpickArr(pool, z => Math.pow(z[1] / 60, 5)); const g = makeGuest(gn, clamp(str + rnd(0, 8), 30, 99)); if (x && x.h.wn) g.name = x.h.wn; teams.push(g.id);
  }
  if (!teams.some(id => G.clubs[id])) return;   // only worth playing when a club of this world takes part
  const size = S < 2005 ? 2 : 8;
  while (teams.length < size) { const cf = pick(["UEFA", "CONMEBOL", "AFC", "CONCACAF", "CAF"]); const pool = Object.entries(GUEST_NATIONS[cf] || {}).filter(([n]) => !G.nations[n]); if (!pool.length) continue; const [gn, str] = wpickArr(pool, z => Math.pow(z[1] / 60, 3)); teams.push(makeGuest(gn, clamp(Math.round(str * .85 + rnd(-6, 6)), 25, 95)).id); }
  const key = "FCWC"; const comp = { key, conf: "FIFA", name: S < 2005 ? "Intercontinental Cup" : "Club World Cup", w: 1, season: S, fmt: "ko", size, teams, cal: cwcDates(S), rounds: [], groups: null, stage: "ko", winner: null, winnerName: "", single: true };
  G.cont[key] = comp;
  drawContRound(comp, teams.slice().sort((a, b) => anyClub(b).rep - anyClub(a).rep), 0);
  for (const id of teams) { const c = G.clubs[id]; if (c && c.human) inboxAdd(c.id, "Board", comp.name, `As continental champions we play in the ${comp.name} in December.`, "board"); }
}
function contRoundName(n) { return n === 2 ? "Final" : n === 4 ? "Semi-final" : n === 8 ? "Quarter-final" : n === 16 ? "Round of 16" : "Round of " + n; }
function drawContRound(comp, teams, r) {
  const n = teams.length; const name = contRoundName(n);
  const single = name === "Final" || !!comp.single; const dates = name === "Final" ? [comp.cal.final] : comp.cal.ko[r + (comp.fmt === "ko" ? 0 : 0)] || comp.cal.ko[comp.cal.ko.length - 1];
  const rd = { name, ties: [] };
  const order = r === 0 && comp.fmt === "ko" ? pairSeeded(teams) : shuffle(teams.slice());
  const awayGoals = comp.season < 2021;
  for (let i = 0; i + 1 < order.length; i += 2) {
    const [a, b] = [order[i], order[i + 1]];
    if (single) { const f = { id: nid("f"), comp: "E", cc: comp.key, rname: name, round: r + 1, date: dates[0], h: a, a: b, played: false, neutral: true, ko: true }; G.fixtures.push(f); rd.ties.push({ h: a, a: b, f: [f.id], w: null }); continue; }
    const f1 = { id: nid("f"), comp: "E", cc: comp.key, rname: name + ", 1st leg", round: r + 1, leg: 1, date: dates[0], h: a, a: b, played: false };
    const f2 = { id: nid("f"), comp: "E", cc: comp.key, rname: name + ", 2nd leg", round: r + 1, leg: 2, leg1: f1.id, date: dates[1], h: b, a: a, played: false, ko: true, awayGoals };
    G.fixtures.push(f1, f2); rd.ties.push({ h: a, a: b, f: [f1.id, f2.id], w: null });
  }
  comp.rounds[r] = rd; comp.stage = "ko";
  G.fixtures.sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0);
}
function pairSeeded(teams) { const n = teams.length; const top = teams.slice(0, n / 2), bot = shuffle(teams.slice(n / 2)); const out = []; shuffle(top).forEach((t, i) => out.push(t, bot[i])); return out; }
function contGroupTable(comp, gi) {
  const rows = {}; for (const id of comp.groups[gi]) rows[id] = { id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
  for (const f of G.fixtures) { if (f.comp !== "E" || f.cc !== comp.key || f.group !== gi || !f.played) continue; const h = rows[f.h], a = rows[f.a]; if (!h || !a) continue; const hg = f.res.hg, ag = f.res.ag; h.p++; a.p++; h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg; if (hg > ag) { h.w++; a.l++; h.pts += 3; } else if (hg < ag) { a.w++; h.l++; a.pts += 3; } else { h.d++; a.d++; h.pts++; a.pts++; } }
  return Object.values(rows).map(r => ({ ...r, gd: r.gf - r.ga })).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || anyClub(b.id).rep - anyClub(a.id).rep).map((r, i) => ({ ...r, pos: i + 1 }));
}
/* after every sim: finish group stages, draw the next knockout round, crown winners */
function advanceContinental() {
  for (const comp of Object.values(G.cont || {})) {
    if (comp.winner) continue;
    if (comp.stage === "groups") {
      const fx = G.fixtures.filter(f => f.comp === "E" && f.cc === comp.key && f.group != null);
      if (!fx.length || fx.some(f => !f.played)) continue;
      const tables = comp.groups.map((g, gi) => contGroupTable(comp, gi));
      const winners = tables.map(t => t[0].id), runners = tables.map(t => t[1].id);
      const pairs = []; const rs = shuffle(runners.map((id, i) => ({ id, g: i })));
      winners.forEach((w, gi) => { let k = rs.findIndex(x => x.g !== gi); if (k < 0) k = 0; pairs.push(w, rs.splice(k, 1)[0].id); });
      drawContRound(comp, pairs, 0); comp.rounds[0].ordered = true;
      for (const t of tables) for (const r of t.slice(2)) { const c = G.clubs[r.id]; if (c && c.human) inboxAdd(c.id, "Board", `${comp.name}: out in the group stage`, `We finished ${ord(r.pos)} in our group with ${r.pts} points.`, "board"); }
      continue;
    }
    const r = comp.rounds.length - 1; const rd = comp.rounds[r]; if (!rd) continue;
    let done = true;
    for (const t of rd.ties) { if (t.w) continue; const last = G.fixtures.find(f => f.id === t.f[t.f.length - 1]); if (last && last.played) t.w = last.res.winner || (last.res.hg >= last.res.ag ? last.h : last.a); else done = false; }
    if (!done) continue;
    const ws = rd.ties.map(t => t.w);
    for (const t of rd.ties) { const loser = t.w === t.h ? t.a : t.h; const c = G.clubs[loser]; if (c && c.human && rd.name !== "Final") inboxAdd(c.id, "Board", `${comp.name}: knocked out`, `We went out in the ${rd.name.toLowerCase()} against ${cn(t.w)}.`, "board"); const wc = G.clubs[t.w]; if (wc) { const pr = Math.round(tvFor(80) * .02 * comp.w * (r + 1)); wc.cash += pr; ledger(wc, "inc", "prize", pr); } }
    if (ws.length === 1) { contWon(comp, ws[0]); continue; }
    drawContRound(comp, ws, r + 1);
  }
}
function contWon(comp, id) {
  comp.winner = id; const c = anyClub(id); comp.winnerName = c ? c.name : "?";
  if (G.clubs[id]) { const cl = G.clubs[id]; cl.trophies.push({ s: comp.season, name: comp.name }); cl.rep = clamp(cl.rep + 3, 1, 99); cl.fans = Math.round(cl.fans * 1.05); popAdd(cl, 10); const pr = Math.round(tvFor(85) * .15 * comp.w); cl.cash += pr; ledger(cl, "inc", "prize", pr); }
  const nats = new Set(comp.teams.map(t => G.clubs[t] && G.clubs[t].nat).filter(Boolean));
  const fin = G.fixtures.filter(f => f.comp === "E" && f.cc === comp.key && f.rname === "Final" && f.played).slice(-1)[0];
  for (const nat of nats) addNews({ type: "season", tag: "International", nat, clubs: G.clubs[id] ? [id] : [], imp: G.clubs[id] && G.clubs[id].nat === nat ? 5 : 3, h: `${comp.winnerName} win the ${comp.name}`, body: [`${comp.winnerName}${c && c.guest ? " of " + (NATIONALITIES[c.nat] ? NATIONALITIES[c.nat].name : "") : ""} are the ${seasonLabel(comp.season)} ${comp.name} winners${fin ? `, beating ${cn(fin.h === id ? fin.a : fin.h)} ${fin.res.hg}–${fin.res.ag}${fin.res.pens ? " on penalties" : fin.res.et ? " after extra time" : ""} in the final` : ""}.`] });
}
/* European nights round-up in each country's paper */
function newsContinental(date, fx) {
  const byNat = {};
  for (const f of fx) for (const id of [f.h, f.a]) { const c = G.clubs[id]; if (c) (byNat[c.nat] = byNat[c.nat] || new Set()).add(f); }
  for (const nat in byNat) {
    const list = [...byNat[nat]];
    const lines = list.map(f => `${cn(f.h)} ${f.res.hg}–${f.res.ag} ${cn(f.a)}${f.res.pens ? ` (${f.res.pens[0]}–${f.res.pens[1]} pens)` : f.res.et ? " (aet)" : ""} — ${G.cont[f.cc] ? G.cont[f.cc].name : ""}, ${f.rname}`);
    const star = list.find(f => { const us = G.clubs[f.h] && G.clubs[f.h].nat === nat ? f.h : f.a; return f.res.winner === us; });
    addNews({ type: "cont", tag: "International", nat, clubs: list.flatMap(f => [f.h, f.a]).filter(id => G.clubs[id]).slice(0, 6), imp: 3, h: star ? `Continental night: ${cn(G.clubs[star.h] && G.clubs[star.h].nat === nat ? star.h : star.a)} lead the way` : "A tough night abroad for our clubs", body: [lines.join("\n")] });
  }
  for (const f of fx) if ((G.clubs[f.h] && G.clubs[f.h].human) || (G.clubs[f.a] && G.clubs[f.a].human)) writeMatchReport(f);
}

