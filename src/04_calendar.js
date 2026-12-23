/* =====================================================================
   04 CALENDAR — slots (Wed/Sat), fixtures, cups, windows
   ===================================================================== */

const isMidweek = date => D.wd(date) === 3;
function nextSlot(date) { return D.wd(date) === 3 ? D.add(date, 3) : D.add(date, 4); }
function slotLabel(date) { return (isMidweek(date) ? "Midweek" : "Weekend") + " · " + D.day(date) + " " + D.fmt(date); }
function inWindow(date) { const m = D.m(date), d = D.d(date); return m === 7 || m === 8 || (m === 1 && d >= 2); }
function windowLabel(date) { const m = D.m(date); if (m === 7 || m === 8) return "Summer window open until 31 Aug"; if (m === 1) return "Winter window open until 31 Jan"; if (m === 6) return "Summer window opens 1 Jul"; if (m === 12) return "Winter window opens 2 Jan"; return "Transfer window closed"; }

function leagueStart(S) { return D.nextWd(D.mk(S, 8, 8), 6); }
function leagueEnd(S) { let d = D.mk(S + 1, 5, 31); while (D.wd(d) !== 6) d = D.add(d, -1); return d; }
function isWinterBreak(date, nat) { if (!nat.winter) return false; const m = D.m(date), d = D.d(date); return (m === 12 && d >= 20) || (m === 1 && d <= 17); }

function roundRobin(ids) {
  const arr = shuffle(ids.slice()); if (arr.length % 2) arr.push(null);
  const n = arr.length, rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs = [];
    for (let i = 0; i < n / 2; i++) { const a = arr[i], b = arr[n - 1 - i]; if (a && b) pairs.push(r % 2 === 0 ? [a, b] : [b, a]); }
    if (r % 2 === 1 && pairs.length) pairs[0] = [pairs[0][1], pairs[0][0]];
    rounds.push(pairs); arr.splice(1, 0, arr.pop());
  }
  const second = rounds.map(rd => rd.map(([h, a]) => [a, h]));
  return rounds.concat(second);
}

function buildSeasonSchedule() {
  const S = G.cal.season;
  G.fixtures = [];
  const contD = contDates(S); for (const d of intlDates(S)) contD.add(d);
  const usedMid = {}; // nat -> Set of midweek dates used by league
  for (const d of Object.values(G.divisions)) {
    const nat = G.nations[d.nat];
    const rounds = leagueRounds(d.clubIds, rrCount(d)); const p2 = phase2Rounds(d); const slotsN = rounds.length + p2;
    const start = leagueStart(S), end = leagueEnd(S);
    const weekends = []; for (let x = start; x <= end; x = D.add(x, 7)) if (!isWinterBreak(x, nat)) weekends.push(x);
    let dates = [];
    if (slotsN <= weekends.length) {
      for (let i = 0; i < slotsN; i++) dates.push(weekends[Math.round(i * (weekends.length - 1) / Math.max(1, slotsN - 1))]);
    } else {
      const extra = slotsN - weekends.length;
      const mids = []; for (let x = D.add(start, 46); x < D.add(end, -20); x = D.add(x, 7)) { const wed = D.nextWd(x, 3); if (!isWinterBreak(wed, nat) && !mids.includes(wed) && !contD.has(wed)) mids.push(wed); }
      const chosen = []; for (let i = 0; i < extra && i < mids.length; i++) { let c = mids[Math.floor((i + .5) * mids.length / extra) % mids.length]; while (chosen.includes(c)) c = D.add(c, 7); chosen.push(c); }
      dates = weekends.concat(chosen).sort();
      (usedMid[d.nat] = usedMid[d.nat] || new Set()); chosen.forEach(c => usedMid[d.nat].add(c));
    }
    if (dates.length < slotsN) { // not enough dates: use every free Wednesday and Saturday, then run into June
      const used = new Set(dates); const extra = []; for (let x = D.nextWd(start, 3); x <= end; x = D.add(x, 7)) if (!used.has(x) && !contD.has(x)) extra.push(x);
      const add = extra.slice(0, slotsN - dates.length); (usedMid[d.nat] = usedMid[d.nat] || new Set()); add.forEach(c => usedMid[d.nat].add(c));
      dates = dates.concat(add).sort(); let x = nextSlot(end); while (dates.length < slotsN) { dates.push(x); x = nextSlot(x); }
    }
    d.ph2 = null; d.ph2Dates = p2 ? dates.slice(rounds.length) : null;
    rounds.forEach((pairs, ri) => pairs.forEach(([h, a]) => G.fixtures.push({ id: nid("f"), comp: "L", div: d.id, round: ri + 1, date: dates[ri], h, a, played: false })));
  }
  for (const nat of Object.values(G.nations)) {
    usedMid[nat.id] = usedMid[nat.id] || new Set(); for (const d of contD) usedMid[nat.id].add(d);
    setupCup(nat, S, usedMid[nat.id]);
    if (nat.wtiers && nat.wtiers.length) setupCup({ id: nat.id + "-f", home: nat.id, tiers: nat.wtiers, cupTiers: nat.wtiers.length, cupName: nat.wcupName || nat.cupName + " (Women)", winter: nat.winter }, S, usedMid[nat.id] || new Set());
  }
  schedulePreseasonFriendlies(S);
  setupContinental(S);
  setupInternational(S);
  G.fixtures.sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0);
  try { deepScheduleAll(); } catch (e) { console.warn("deep schedule", e); }
  try { G.schedIssues = scheduleIssues(); if (G.schedIssues.length) { for (const c of Object.values(G.clubs)) { const cl = c.human ? clubClashes(c.id) : []; if (cl.length) inboxAdd(c.id, "Secretary", "Fixture clash", "We have two matches on the same day:\n\n" + cl.map(x => D.fmt(x.d) + ": " + x.a + " and " + x.b).join("\n") + "\n\nThe commissioner can change the season format or the number of clubs.", "info"); } } } catch (e) { console.warn("schedule check", e); }
}

function cupRoundName(n) { return n <= 2 ? "Final" : n <= 4 ? "Semi-finals" : n <= 8 ? "Quarter-finals" : n <= 16 ? "Round of 16" : "Round of " + n; }

function setupCup(nat, S, usedMid) {
  const clubs = [];
  nat.tiers.forEach((t, ti) => { if (ti < nat.cupTiers) t.divisions.forEach(did => G.divisions[did].clubIds.forEach(id => clubs.push(id))); });
  if (clubs.length < 4) { G.cups[nat.id] = null; return; }
  const size = Math.pow(2, Math.ceil(Math.log2(clubs.length)));
  const rounds = Math.log2(size);
  const start = leagueStart(S), end = leagueEnd(S);
  const span = D.diff(start, end);
  const dates = [];
  for (let r = 0; r < rounds - 1; r++) {
    const frac = rounds <= 2 ? .5 : .02 + r * (.82 / (rounds - 2));
    let d = D.nextWd(D.add(start, Math.round(span * frac) - 3), 3);
    while (usedMid.has(d) || isWinterBreak(d, nat) || dates.includes(d)) d = D.add(d, 7);
    dates.push(d);
  }
  dates.push(D.add(end, 7)); // final on Saturday a week after the league ends
  const cup = { nat: nat.id, home: nat.home || nat.id, name: nat.cupName, season: S, size, dates, round: 0, alive: clubs.slice(), byes: [], winner: null, rounds: [] };
  G.cups[nat.id] = cup;
  // seeding: higher tier + reputation gets byes
  const sorted = clubs.slice().sort((a, b) => (G.divisions[G.clubs[a].divId].tier - G.divisions[G.clubs[b].divId].tier) || (G.clubs[b].rep - G.clubs[a].rep));
  const nByes = size - clubs.length;
  cup.byes = sorted.slice(0, nByes);
  const playing = sorted.slice(nByes);
  drawCupRound(cup, playing, 0);
}

function drawCupRound(cup, teams, r) {
  shuffle(teams);
  const remaining = cup.size / Math.pow(2, r);
  const rd = { name: cupRoundName(remaining), date: cup.dates[r], fixtures: [] };
  for (let i = 0; i + 1 < teams.length; i += 2) {
    let h = teams[i], a = teams[i + 1];
    const th = G.divisions[G.clubs[h].divId].tier, ta = G.divisions[G.clubs[a].divId].tier;
    if (ta > th) [h, a] = [a, h]; // lower-tier side hosts
    const f = { id: nid("f"), comp: "C", cup: cup.nat, round: r + 1, rname: rd.name, date: rd.date, h, a, played: false, neutral: rd.name === "Final" };
    G.fixtures.push(f); rd.fixtures.push(f.id);
  }
  cup.rounds[r] = rd; cup.round = r;
  if (G.fixtures.length) G.fixtures.sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0);
}

function advanceCups() {
  for (const cup of Object.values(G.cups)) {
    if (!cup || cup.winner) continue;
    const rd = cup.rounds[cup.round]; if (!rd) continue;
    const fx = rd.fixtures.map(fid => G.fixtures.find(f => f.id === fid)).filter(Boolean);
    if (!fx.length || fx.some(f => !f.played)) continue;
    const winners = fx.map(f => f.res.winner);
    if (rd.name === "Final" || winners.length === 1) { cup.winner = winners[0]; onCupWon(cup); continue; }
    const next = cup.round === 0 ? winners.concat(cup.byes) : winners;
    if (cup.round + 1 < cup.dates.length) drawCupRound(cup, next, cup.round + 1);
    else { cup.winner = winners[0]; onCupWon(cup); }
  }
}

function schedulePreseasonFriendlies(S) {
  const sats = []; for (let x = D.nextWd(D.mk(S, 7, 4), 6); x < D.add(leagueStart(S), -6); x = D.add(x, 7)) sats.push(x);
  for (const g of ["m", "f"]) {
    const all = Object.values(G.clubs).filter(c => gOf(c) === g); if (all.length < 2) continue;
    for (const sat of sats.slice(0, 4)) {
      const order = all.slice().sort((a, b) => (a.rep + rnd(-12, 12)) - (b.rep + rnd(-12, 12)));
      for (let i = 0; i + 1 < order.length; i += 2) G.fixtures.push({ id: nid("f"), comp: "F", date: sat, h: order[i].id, a: order[i + 1].id, played: false });
    }
  }
}

function fixturesOn(date) { return G.fixtures.filter(f => f.date === date && !f.played); }
function clubFixtures(cid) { return G.fixtures.filter(f => f.h === cid || f.a === cid); }
function nextFixture(cid) { return G.fixtures.find(f => !f.played && (f.h === cid || f.a === cid)); }
function fixtureInSlot(cid, date) { return G.fixtures.find(f => !f.played && f.date === date && (f.h === cid || f.a === cid)); }
function compName(f) { if (f.comp === "L") return (G.divisions[f.div]?.name || "League") + (f.rname ? " · " + f.rname : ""); if (f.comp === "N") return f.rname || "International"; if (f.comp === "E") return (G.cont && G.cont[f.cc] ? G.cont[f.cc].name : "Continental") + " · " + (f.rname || ""); if (f.comp === "C") { const cup = G.cups[f.cup]; return (cup ? cup.name : "Cup") + " · " + (f.rname || "Round " + f.round); } return "Friendly"; }

/* ---------- Standings ---------- */
function standings(divId) { return standingsFmt(G.divisions[divId]); }
let STAND_CACHE = { key: "", data: {} };
function standingsCached(divId) {
  const key = G.meta.simNo + ":" + G.cal.season;
  if (STAND_CACHE.key !== key) STAND_CACHE = { key, data: {} };
  return STAND_CACHE.data[divId] || (STAND_CACHE.data[divId] = standings(divId));
}
function clubPos(cid) { const c = G.clubs[cid]; const t = standingsCached(c.divId); const r = t.find(x => x.id === cid); return r ? r.pos : 0; }

