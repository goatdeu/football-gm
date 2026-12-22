/* =====================================================================
   06f NATIONAL TEAMS — call-ups, international windows, tournaments
   National teams are picked from the game's players; countries with few
   players in the world are topped up with home-based players.
   ===================================================================== */

const NT_STRENGTH = { de: 88, en: 86, es: 88, it: 86, fr: 88, nl: 84, pt: 84, be: 82, at: 74, se: 74, dk: 76, sc: 70, ie: 68, ch: 76, hr: 80, rs: 74, pl: 74, cz: 72, no: 72, tr: 74, ar: 88, uy: 80, co: 78, br: 90, sn: 76, ng: 74, gh: 72, ci: 74, ma: 78, dz: 70, jp: 78, kr: 76, us: 76, mx: 76, au: 70 };
const NT_CONF = { ar: "CONMEBOL", uy: "CONMEBOL", co: "CONMEBOL", br: "CONMEBOL", us: "CONCACAF", mx: "CONCACAF", jp: "AFC", kr: "AFC", au: "AFC", sn: "CAF", ng: "CAF", gh: "CAF", ci: "CAF", ma: "CAF", dz: "CAF" };
for (const k in NAT_EXTRA.nt) if (NT_STRENGTH[k] == null) NT_STRENGTH[k] = NAT_EXTRA.nt[k];
Object.assign(NT_CONF, NAT_EXTRA.ntConf);
const ntConf = nat => NT_CONF[nat] || "UEFA";
const intlOn = () => G.settings.intl !== false;
const ntId = nat => "nt-" + nat;

function ntClub(nat) {
  G.ntc = G.ntc || {}; if (G.ntc[nat]) return G.ntc[nat];
  const N = NATIONALITIES[nat]; const str = NT_STRENGTH[nat] || 65;
  const style = pick(Object.keys(STYLES));
  const g = { id: ntId(nat), nt: true, guest: true, name: N.name, short: stripAccents(N.name).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3), nat, colors: [...CLUB_COLORS[hashStr(nat) % CLUB_COLORS.length]], rep: str, fans: 40000, city: N.name, form: [], guidelines: { youth: false, cup: "normal" }, style, formation: pick(STYLES[style].formations), coachQ: clamp(str - 5 + rnd(-6, 6), 40, 95), players: [], elo: 1500 + (str - 70) * 18, caps: {} };
  G.ntc[nat] = g; return g;
}
/* home-based fillers for countries with few players in the game */
function ntFillers(nat, n) {
  G.ntpl = G.ntpl || {}; const str = NT_STRENGTH[nat] || 65; const have = Object.values(G.ntpl).filter(p => p.nat === nat);
  const need = ["GK","GK","GK","RB","RB","CB","CB","CB","CB","LB","LB","DM","DM","CM","CM","CM","AM","RW","LW","RM","LM","ST","ST"];
  for (let i = have.length; i < Math.max(n, 0); i++) {
    const pos = need[i % need.length]; const [fn, ln] = nameFor(nat); const a = rnd(21, 31);
    const p = { id: "np" + randomId(8), fn, ln, nat, pos, alt: {}, a: genAttrs(pos, clamp(Math.round(36 + str * .42 + gauss(-2, 5)), 40, 92)), born: D.mk(G.cal.season - a, rnd(1, 12), rnd(1, 28)), cond: 100, morale: 70, form: 6.5, per: { prof: 60 }, clubId: null, homeBased: true, caps: 0, intG: 0 };
    p.ovr = calcOvr(p); G.ntpl[p.id] = p; have.push(p);
  }
  return have;
}
function pickNationalSquad(nat) {
  const nt = ntClub(nat);
  if (nt.human && nt.manual && nt.manual.length) {   // the human national coach picked the squad
    const mine = nt.manual.map(id => ntPlayer(id)).filter(p => p && ((G.ntpl && G.ntpl[p.id]) || p.clubId) && gOf(p) === "m");
    if (mine.length >= 16) { nt.players = mine.map(p => p.id); return mine; }
  }
  const pool = Object.values(G.players).filter(p => ntNatOf(p.nat) === nat && p.clubId && gOf(p) === "m" && !p.inj && (p.squad === "first" || p.squad === "res") && age(p) >= 17);
  pool.sort((a, b) => b.ovr - a.ovr);
  let squad = []; const byPos = { GK: 0 };
  for (const p of pool) { if (squad.length >= 23) break; if (p.pos === "GK" && byPos.GK >= 3) continue; if (p.pos !== "GK" && squad.filter(x => x.pos !== "GK").length >= 20) continue; squad.push(p); if (p.pos === "GK") byPos.GK++; }
  if (squad.length < 23 || byPos.GK < 2) {
    const fill = ntFillers(nat, 23).filter(p => !squad.includes(p)).sort((a, b) => b.ovr - a.ovr);
    const minWorld = squad.length ? squad[squad.length - 1].ovr : 0;
    for (const p of fill) { if (squad.length >= 23 && byPos.GK >= 2) break; if (p.pos === "GK" && byPos.GK >= 3) continue; if (p.pos !== "GK" && squad.length >= 23) continue; squad.push(p); if (p.pos === "GK") byPos.GK++; }
    squad = squad.sort((a, b) => b.ovr - a.ovr).slice(0, 23); void minWorld;
  }
  nt.players = squad.map(p => p.id);
  return squad;
}
const ntPlayer = id => G.players[id] || (G.ntpl && G.ntpl[id]);

/* ---------- calendar ---------- */
function intlWindows(S) { return [wedOf(S, 9, 2), wedOf(S, 10, 2), wedOf(S, 11, 3), wedOf(S + 1, 3, 4)]; }
function worldCupYear(y) { return y >= 1930 && y !== 1942 && y !== 1946 && (y <= 1938 ? (y - 1930) % 4 === 0 : (y - 1950) % 4 === 0); }
const CONF_CHAMP = {
  UEFA: { name: "European Championship", ok: y => y >= 1960 && y % 4 === 0, size: y => y >= 1996 ? 16 : 8 },
  CONMEBOL: { name: "Copa América", ok: y => y >= 1975 && y % 4 === 3, size: () => 8 },
  CAF: { name: "Africa Cup of Nations", ok: y => y >= 1957 && y % 2 === 1, size: () => 8 },
  AFC: { name: "Asian Cup", ok: y => y >= 1956 && y % 4 === 3, size: () => 8 },
  CONCACAF: { name: "Gold Cup", ok: y => y >= 1991 && y % 2 === 1, size: () => 8 }
};
function intlDates(S) { if (!intlOn()) return new Set(); return new Set(intlWindows(S)); }

/* ---------- season setup: window fixtures + summer tournaments ---------- */
function setupInternational(S) {
  G.intl = {}; if (!intlOn()) return;
  const nats = activeNtNats();
  for (const nat of nats) ntClub(nat);
  const inWorld = new Set(Object.values(G.players).filter(p => p.clubId && gOf(p) === "m").map(p => p.nat));
  if (!G.meta.capsInit) { G.meta.capsInit = true; for (const p of Object.values(G.players)) { const str = NT_STRENGTH[p.nat]; if (!str || !p.clubId || gOf(p) === "f") continue; const a = age(p); const lvl = 36 + str * .42; if (a >= 20 && p.ovr >= lvl - 6) { p.caps = Math.round(Math.max(0, (a - 19) * rndf(2.5, 7.5) * clamp((p.ovr - lvl + 6) / 14, 0, 1))); p.intG = Math.round(p.caps * ({ FWD: .3, MID: .1, DEF: .03, GK: 0 }[POS_GROUP[p.pos]]) * rndf(.4, 1.3)); } } }
  const relevant = nats.filter(n => inWorld.has(n));
  // friendlies / qualifiers in each window
  intlWindows(S).forEach((d, wi) => {
    const order = shuffle(nats.slice()).sort((a, b) => ntConf(a).localeCompare(ntConf(b)));
    const used = new Set();
    for (const a of order) {
      if (used.has(a)) continue; const b = order.find(x => x !== a && !used.has(x) && (ntConf(x) === ntConf(a) || chance(.25))); if (!b) continue;
      used.add(a); used.add(b); if (!relevant.includes(a) && !relevant.includes(b)) continue;
      G.fixtures.push({ id: nid("f"), comp: "N", rname: wi % 2 ? "Qualifier" : "Friendly", date: d, h: ntId(a), a: ntId(b), played: false });
    }
  });
  // summer tournaments (June of the next calendar year)
  const Y = S + 1; const tours = [];
  if (worldCupYear(Y)) tours.push({ key: "WC", name: "World Cup", pool: nats, size: Y >= 1998 ? 32 : 16 });
  const confs = new Set(Object.keys(G.nations).map(n => NATIONS[n] ? NATIONS[n].conf : "UEFA"));
  for (const cf of confs) { const cc = CONF_CHAMP[cf]; if (!cc || !cc.ok(Y) || worldCupYear(Y) && cf !== "CAF") continue; let pool = nats.filter(n => ntConf(n) === cf); if (pool.length < 8) pool = pool.concat(shuffle(nats.filter(n => ntConf(n) !== cf)).slice(0, 8 - pool.length)); tours.push({ key: cf, name: cc.name, pool, size: Math.min(cc.size(Y), pool.length >= 16 ? 16 : 8) }); }
  for (const t of tours) {
    const ranked = t.pool.slice().sort((a, b) => ntClub(b).elo - ntClub(a).elo);
    const teams = ranked.slice(0, t.size); const host = pick(teams.slice(0, Math.min(teams.length, 12)));
    const s1 = D.nextWd(D.mk(Y, 6, 3), 6);
    const cal = { groups: [s1, D.add(s1, 4), D.add(s1, 7)], ko: t.size >= 32 ? [D.add(s1, 11), D.add(s1, 14), D.add(s1, 18), D.add(s1, 21)] : [D.add(s1, 11), D.add(s1, 14), D.add(s1, 18)] };
    const comp = { key: t.key, name: `${Y} ${t.name}`, year: Y, host, teams, size: t.size, cal, groups: [], rounds: [], stage: "groups", winner: null, scorers: {} };
    const ng = t.size / 4; comp.groups = Array.from({ length: ng }, () => []);
    const seeded = teams.slice().sort((a, b) => ntClub(b).elo - ntClub(a).elo);
    for (let pot = 0; pot < 4; pot++) shuffle(seeded.slice(pot * ng, pot * ng + ng)).forEach((n, i) => comp.groups[i].push(n));
    comp.groups.forEach((gr, gi) => { const rr = roundRobin(gr).slice(0, 3); rr.forEach((pairs, ri) => pairs.forEach(([h, a]) => G.fixtures.push({ id: nid("f"), comp: "N", tc: t.key, group: gi, rname: `${t.name} · Group ${"ABCDEFGH"[gi]}`, date: cal.groups[ri], h: ntId(h), a: ntId(a), played: false, neutral: h !== host }))); });
    G.intl[t.key] = comp;
  }
}
function intlGroupTable(comp, gi) {
  const rows = {}; for (const n of comp.groups[gi]) rows[n] = { id: n, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
  for (const f of G.fixtures) { if (f.comp !== "N" || f.tc !== comp.key || f.group !== gi || !f.played) continue; const h = rows[f.h.slice(3)], a = rows[f.a.slice(3)]; if (!h || !a) continue; const hg = f.res.hg, ag = f.res.ag; h.p++; a.p++; h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg; if (hg > ag) { h.w++; a.l++; h.pts += 3; } else if (hg < ag) { a.w++; h.l++; a.pts += 3; } else { h.d++; a.d++; h.pts++; a.pts++; } }
  return Object.values(rows).map(r => ({ ...r, gd: r.gf - r.ga })).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || ntClub(b.id).elo - ntClub(a.id).elo).map((r, i) => ({ ...r, pos: i + 1 }));
}
function advanceInternational() {
  for (const comp of Object.values(G.intl || {})) {
    if (comp.winner) continue;
    if (comp.stage === "groups") {
      const fx = G.fixtures.filter(f => f.comp === "N" && f.tc === comp.key && f.group != null);
      if (!fx.length || fx.some(f => !f.played)) continue;
      const tabs = comp.groups.map((g, gi) => intlGroupTable(comp, gi));
      const ws = tabs.map(t => t[0].id), rs = tabs.map(t => t[1].id); const pairs = [];
      for (let i = 0; i < ws.length; i++) pairs.push(ws[i], rs[(i + 1) % rs.length]);
      intlKO(comp, pairs, 0); continue;
    }
    const rd = comp.rounds[comp.rounds.length - 1]; if (!rd) continue;
    const fs = rd.f.map(id => G.fixtures.find(f => f.id === id)); if (fs.some(f => !f || !f.played)) continue;
    const ws = fs.map(f => (f.res.winner || f.h).slice(3));
    if (ws.length === 1) { intlWon(comp, ws[0], fs[0]); continue; }
    intlKO(comp, ws, comp.rounds.length);
  }
}
function intlKO(comp, teams, r) {
  const n = teams.length; const name = n === 2 ? "Final" : n === 4 ? "Semi-final" : n === 8 ? "Quarter-final" : "Round of 16";
  const idx = comp.cal.ko.length - Math.log2(n); const date = comp.cal.ko[Math.max(0, idx)];
  const rd = { name, f: [] };
  for (let i = 0; i + 1 < teams.length; i += 2) { const f = { id: nid("f"), comp: "N", tc: comp.key, rname: comp.name.replace(/^\d+ /, "") + " · " + name, date, h: ntId(teams[i]), a: ntId(teams[i + 1]), played: false, neutral: true, ko: true }; G.fixtures.push(f); rd.f.push(f.id); }
  comp.rounds.push(rd); comp.stage = "ko";
  G.fixtures.sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0);
}
function intlWon(comp, nat, fin) {
  comp.winner = nat; try { ntWonHuman(comp, nat); } catch (e) { console.warn("nt", e); } const N = NATIONALITIES[nat];
  const top = Object.entries(comp.scorers).sort((a, b) => b[1] - a[1])[0]; const tp = top ? ntPlayer(top[0]) : null;
  G.history.intl = G.history.intl || []; G.history.intl.unshift({ y: comp.year, name: comp.name, winner: nat, runner: fin ? (fin.res.winner === fin.h ? fin.a : fin.h).slice(3) : null, scorer: tp ? pname(tp) : null, goals: top ? top[1] : 0 });
  for (const n of Object.keys(G.nations)) addNews({ type: "intl", tag: "International", nat: n, imp: n === nat ? 5 : 4, players: tp && G.players[tp.id] ? [tp.id] : [], h: `${N.name} win the ${comp.name}`, body: [`${N.name} are champions${fin ? `, beating ${NATIONALITIES[(fin.res.winner === fin.h ? fin.a : fin.h).slice(3)].name} ${fin.res.hg}–${fin.res.ag}${fin.res.pens ? " on penalties" : fin.res.et ? " after extra time" : ""} in the final` : ""}.${tp ? ` ${pname(tp)} finished as top scorer with ${top[1]} goals.` : ""}`] });
  for (const id of ntClub(nat).players) { const p = G.players[id]; if (p) { (p.hist = p.hist || []).push({ d: G.cal.date, t: "intl", txt: `Won the ${comp.name} with ${N.name}` }); p.morale = clamp(p.morale + 10, 0, 100); if (p.clubId && G.clubs[p.clubId].human) inboxAdd(p.clubId, "Squad", pname(p) + " is a champion", `${pname(p)} won the ${comp.name} with ${N.name}. He returns to us on cloud nine.`, "player", { kind: "player", id: p.id }); } }
}

/* ---------- playing national team matches ---------- */
function ntSide(nat, f) {
  const nt = ntClub(nat); const squad = pickNationalSquad(nat);
  const avail = squad.filter(p => !p.inj);
  const tac = { ...(STYLES[nt.style] || STYLES.Possession).t, formation: nt.formation };
  const sel = autoXI(nt, tac.formation, avail, { comp: "N" });
  return { club: nt, sel, tac, mult: 1 + (nt.coachQ - 60) / 400, gmTouched: false };
}
function applyIntl(f, res) {
  delete res._sides; f.played = true; f.res = res;
  try { ntMatchHuman(f, res); } catch (e) { console.warn("nt", e); }
  const H = ntClub(f.h.slice(3)), A = ntClub(f.a.slice(3));
  // Elo
  const exp = 1 / (1 + Math.pow(10, (A.elo - H.elo - (f.neutral ? 0 : 60)) / 400)); const sc = res.hg > res.ag ? 1 : res.hg < res.ag ? 0 : .5;
  const k = f.tc ? 50 : f.rname === "Qualifier" ? 35 : 20; H.elo += k * (sc - exp); A.elo -= k * (sc - exp);
  const comp = f.tc ? G.intl[f.tc] : null;
  for (const [rows, nt] of [[res.ln.h, H], [res.ln.a, A]]) for (const x of rows) {
    const p = ntPlayer(x[0]); if (!p) continue;
    p.caps = (p.caps || 0) + 1; p.intG = (p.intG || 0) + (x[4] || 0);
    if (comp && x[4]) comp.scorers[p.id] = (comp.scorers[p.id] || 0) + x[4];
    if (G.players[p.id]) { p.cond = Math.max(55, p.cond - 12); p.morale = clamp(p.morale + (res.winner === nt.id ? 2 : 0), 0, 100); if (x[9] && !p.inj) { const c = G.clubs[p.clubId]; injure(p, Math.round(Math.pow(R(), 2.2) * 60) + 3, "international duty with " + nt.name, c); } if (p.caps === 1) { const c = G.clubs[p.clubId]; if (c) addNews({ type: "intl", tag: "International", nat: c.nat, clubs: [c.id], players: [p.id], imp: c.human ? 3 : 1, h: `First cap for ${pname(p)}`, body: [`${c.name}'s ${pname(p)} made ${pr(p, "his", "her")} debut for ${nt.name} against ${(nt === H ? A : H).name}.`] }); } }
  }
}
/* one round-up per country's paper after each international date */
function newsInternational(date, fx) {
  for (const nat of Object.keys(G.nations)) {
    const mine = fx.filter(f => { const a = f.h.slice(3), b = f.a.slice(3); return a === nat || b === nat || fx.length <= 6; });
    const list = (mine.length ? mine : fx).slice(0, 12); if (!list.length) continue;
    const ownF = fx.find(f => f.h === ntId(nat) || f.a === ntId(nat));
    const scorerTxt = f => { const gs = f.res.ev.filter(e => e.t === "g").map(e => ntPlayer(e.p)).filter(Boolean); const cnt = {}; gs.forEach(p => cnt[p.id] = (cnt[p.id] || 0) + 1); return Object.entries(cnt).map(([id, n]) => ntPlayer(id).ln + (n > 1 ? " " + n : "")).join(", "); };
    addNews({ type: "intl", tag: "International", nat, imp: ownF ? 3 : 1, h: ownF ? `${cn(ownF.h)} ${ownF.res.hg}–${ownF.res.ag} ${cn(ownF.a)}: ${ownF.res.winner === ntId(nat) ? "victory" : ownF.res.winner ? "defeat" : "a draw"} for ${NATIONALITIES[nat].name}` : `International round-up`, body: [list.map(f => `${cn(f.h)} ${f.res.hg}–${f.res.ag} ${cn(f.a)}${f.res.pens ? ` (${f.res.pens[0]}–${f.res.pens[1]} pens)` : ""} · ${f.rname}${scorerTxt(f) ? " — " + scorerTxt(f) : ""}`).join("\n")] });
  }
}

