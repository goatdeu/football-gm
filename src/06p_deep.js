/* =====================================================================
   06p DEEP PYRAMIDS — light amateur levels below the full tiers.
   G.deep[nat] = { s: first deep level (absolute), lv: [{n, rep, size}],
     divs: [{ i, l, p (parent div index, -1 = top), fp (full division id
     above a top-level deep div), g (region), dist, n (name), ch: [child
     indexes], c: [club ids], t: [[p,w,d,l,gf,ga,pts]], r (next round) }],
     clubs: { id: { n, c (town), r (strength), res (first-team id),
     dorm (id of the full club it used to be) } }, dates, hist, pend }
   Full clubs that drop into the deep levels are kept in G.dormant (for
   history links); clubs promoted out of the deep levels become full clubs.
   ===================================================================== */
const deepOn = () => !!(G && G.deep && Object.keys(G.deep).length);
const CLUB_RAW = Symbol("rawClubs");
/* G.clubs lookups fall back to dormant clubs so old links and records keep working;
   loops over G.clubs only see active clubs */
function installClubProxy() {
  if (!G || !G.dormant || !Object.keys(G.dormant).length || G.clubs[CLUB_RAW]) return;
  const raw = G.clubs;
  G.clubs = new Proxy(raw, { get(t, k) { if (k === CLUB_RAW) return t; const v = t[k]; if (v !== undefined || typeof k !== "string") return v; const d = G.dormant && G.dormant[k]; return d ? d.club : undefined; } });
}
const rawClubs = () => (G.clubs[CLUB_RAW] || G.clubs);
function saveSafeG() { return G.clubs[CLUB_RAW] ? Object.assign({}, G, { clubs: G.clubs[CLUB_RAW] }) : G; }

/* ---------- names ---------- */
function deepVillage(nat, group, used) {
  const V = DEEP_DATA[nat].village; const suf = (V.bySuf[group] || []).concat(V.suf);
  for (let t = 0; t < 30; t++) {
    let root = pick(V.root), s = chance(.45) ? pick(V.bySuf[group] || V.suf) : pick(suf);
    if (/[aeiouäöü]$/i.test(root) && /^[aeiou]/.test(s)) s = s.slice(1);
    let name = root + s;
    if (chance(.22)) { const p = pick(V.pre); name = /[ -]$/.test(p) ? p + name : p + name.toLowerCase(); }
    if (!used || !used.has(name)) { if (used) used.add(name); return name; }
  }
  return pick(V.root) + pick(V.suf) + " " + rnd(2, 9);
}
function lightClubName(nat, city, group, used) {
  const DD = DEEP_DATA[nat];
  for (let t = 0; t < 30; t++) {
    const c2 = deepVillage(nat, group);
    const n = pick(DD.patterns).replace("{c}", city).replace("{c2}", c2).replace("{yy}", pick(DD.years));
    if (!used.has(n) && !REAL_CLUB_BLOCKLIST.has(n)) { used.add(n); return n; }
  }
  const n = pick(DD.patterns.slice(0, 6)).replace("{c}", city) + " " + rnd(1900, 1999); used.add(n); return n;
}
function deepArea(Dp, DD, li, group, key) {
  const list = (DD.areas && DD.areas[group]) || ["Region"]; Dp._ac = Dp._ac || {};
  const k = li + "|" + group + "|" + (key || ""); const start = li <= 1 ? 0 : 6;
  const idx = Dp._ac[k] = (Dp._ac[k] == null ? 0 : Dp._ac[k] + 1);
  const span = Math.max(1, list.length - start); const base = list[start + (idx % span)] || list[idx % list.length];
  return idx >= span ? base + " " + (Math.floor(idx / span) + 1) : base;
}
function deepDivName(Dp, DD, nat, li, div) {
  const a = Dp.s + li; const lvl = DD.names[a] || ("Level " + (a + 1));
  if (DD.districts) {
    if (li === 0 && lvl === "Vierde Divisie") return lvl + " " + String.fromCharCode(65 + Dp._letterTop++);
    Dp._lt = Dp._lt || {}; const k = li + "|" + div.dist; const n = Dp._lt[k] = (Dp._lt[k] || 0) + 1;
    const letter = n <= 26 ? String.fromCharCode(64 + n) : String.fromCharCode(64 + ((n - 1) % 26) + 1) + Math.ceil(n / 26);
    return `${lvl} ${letter}${DD.satSun ? (n % 2 ? " zaterdag" : " zondag") : ""} (${div.dist})`;
  }
  return lvl + " " + deepArea(Dp, DD, li, div.g);
}

/* ---------- creation ---------- */
function createDeep(natId, opt) {
  const DD = DEEP_DATA[natId]; const nat = G.nations[natId]; if (!DD || !nat) return;
  const full = nat.tiers.length; const to = Math.min(opt.to, DD.names.length - 1); if (to < full) return;
  G.deep = G.deep || {};
  const Dp = G.deep[natId] = { s: full, scale: opt.scale || "c", lv: [], divs: [], clubs: {}, seq: 0, dates: [], hist: [], _letterTop: 0 };
  for (let a = full; a <= to; a++) Dp.lv.push({ n: DD.names[a], rep: DD.reps[a], size: DD.sizes[a] || 14 });
  const bottom = nat.tiers[full - 1].divisions.map(id => G.divisions[id]);
  const used = new Set(Object.values(G.clubs).map(c => c.name)); const usedTowns = new Set();
  const groups = Object.keys(nationDef(natId, G.cal.season).groups);
  let prev = bottom.map((d, i) => ({ full: d.id, g: d.group || groups[i % groups.length], dist: null, i: -1 }));
  for (let li = 0; li < Dp.lv.length; li++) {
    const a = full + li; const want = (DD.counts[Dp.scale] || DD.counts.c)[a] || prev.length;
    const count = li === 0 ? Math.max(want, prev.length) : want;
    const cur = []; const distRR = {};
    for (let k = 0; k < count; k++) {
      const par = prev[Math.floor(k * prev.length / count)];
      let dist = par.dist;
      if (DD.districts && !dist) { const ds = DD.districts[par.g] || [par.g]; distRR[par.g] = (distRR[par.g] || 0) + 1; dist = ds[(distRR[par.g] - 1) % ds.length]; }
      const div = { i: Dp.divs.length, l: li, p: li === 0 ? -1 : par.i, fp: li === 0 ? par.full : null, g: par.g, dist, ch: [], c: [], t: [], r: 0 };
      div.n = deepDivName(Dp, DD, natId, li, div);
      Dp.divs.push(div); if (li > 0) Dp.divs[par.i].ch.push(div.i);
      cur.push({ i: div.i, g: par.g, dist, full: null });
    }
    prev = cur;
  }
  // clubs
  const cityPool = g => (nationDef(natId, G.cal.season).groups[g] || []);
  for (const div of Dp.divs) {
    const L = Dp.lv[div.l];
    for (let k = 0; k < L.size; k++) {
      let rec = null;
      if (Dp.s + div.l >= 7 && chance(.13)) {
        const anc = []; let p = div.p; let up = 0; while (p >= 0 && up < 3) { anc.push(...Dp.divs[p].c); p = Dp.divs[p].p; up++; }
        const cand = shuffle(anc.filter(id => !Dp.clubs[id].res && (Dp.clubs[id].kids || 0) < 2));
        if (cand.length) { const par = Dp.clubs[cand[0]]; par.kids = (par.kids || 0) + 1; rec = { n: par.n + (par.kids === 1 ? DD.reserve : DD.reserve3), c: par.c, r: Math.round(L.rep + gauss(-1, 4)), res: cand[0] }; }
      }
      if (!rec) {
        const towns = cityPool(div.g); const real = chance(div.l <= 1 ? .35 : .12) && towns.length;
        const city = real ? pick(towns) : deepVillage(natId, div.g, usedTowns);
        rec = { n: lightClubName(natId, city, div.g, used), c: city, r: Math.round(L.rep + gauss(0, 4) + (real ? 2 : 0)) };
      }
      const id = "L" + natId + (Dp.seq++).toString(36); Dp.clubs[id] = rec; div.c.push(id);
    }
  }
  for (const id in Dp.clubs) delete Dp.clubs[id].kids;
}

/* ---------- schedule & matches ---------- */
function deepScheduleAll() { if (!deepOn()) return; for (const nat in G.deep) deepSchedule(nat); }
function deepSchedule(nat) {
  const Dp = G.deep[nat]; const N = G.nations[nat]; if (!Dp || !N) return;
  const bottom = new Set(N.tiers[N.tiers.length - 1].divisions);
  const ds = [...new Set(G.fixtures.filter(f => f.comp === "L" && bottom.has(f.div || (G.clubs[f.h] && G.clubs[f.h].divId))).map(f => f.date))].sort();
  if (ds.length >= 8) Dp.dates = ds;
  else { const S = G.cal.season; const out = []; let d = D.nextWd(D.mk(S, 8, 8), 0); const end = D.mk(S + 1, 5, 24); while (d <= end) { const m = D.m(d); if (!(N.winter && (m === 12 && D.d(d) > 14 || m === 1 || (m === 2 && D.d(d) < 8)))) out.push(d); d = D.add(d, 7); } Dp.dates = out; }
  for (const div of Dp.divs) { div.r = 0; div.t = div.c.map(() => [0, 0, 0, 0, 0, 0, 0]); }
}
const deepRounds = div => { const n = div.c.length; return n < 2 ? 0 : (n % 2 ? n : n - 1) * 2; };
function deepRoundDate(Dp, div, k) { const R = deepRounds(div); const N = Dp.dates.length; if (!N) return "9999-99-99"; return Dp.dates[Math.min(N - 1, Math.round(k * (N - 1) / Math.max(1, R - 1)))]; }
function rrPairs(n, k) {
  const m = n % 2 ? n + 1 : n; const half = m - 1; const second = k >= half; const kk = k % half; const out = [];
  const rot = x => x === 0 ? 0 : ((x - 1 + kk) % half) + 1;
  for (let i = 0; i < m / 2; i++) { let a = rot(i), b = rot(m - 1 - i); if (a >= n || b >= n) continue; if ((kk + i) % 2) [a, b] = [b, a]; out.push(second ? [b, a] : [a, b]); }
  return out;
}
function poisson(l) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= R(); } while (p > L && k < 12); return k - 1; }
function deepPlayRound(Dp, div, k) {
  for (const [a, b] of rrPairs(div.c.length, k)) {
    const H = Dp.clubs[div.c[a]], A = Dp.clubs[div.c[b]]; if (!H || !A) continue;
    const dl = (H.r - A.r) / 18;
    const hg = poisson(clamp(1.42 * Math.exp(dl), .25, 4.5)), ag = poisson(clamp(1.12 * Math.exp(-dl), .2, 4.2));
    const th = div.t[a], ta = div.t[b];
    th[0]++; ta[0]++; th[4] += hg; th[5] += ag; ta[4] += ag; ta[5] += hg;
    if (hg > ag) { th[1]++; ta[3]++; th[6] += 3; } else if (hg < ag) { ta[1]++; th[3]++; ta[6] += 3; } else { th[2]++; ta[2]++; th[6]++; ta[6]++; }
  }
}
function deepTick(date) {
  if (!deepOn()) return;
  for (const nat in G.deep) { const Dp = G.deep[nat]; for (const div of Dp.divs) { const R = deepRounds(div); while (div.r < R && deepRoundDate(Dp, div, div.r) <= date) deepPlayRound(Dp, div, div.r++); } }
}
function deepTable(Dp, div) {
  return div.c.map((id, i) => { const t = div.t[i] || [0, 0, 0, 0, 0, 0, 0]; return { id, n: (Dp.clubs[id] || {}).n || "?", p: t[0], w: t[1], d: t[2], l: t[3], gf: t[4], ga: t[5], gd: t[4] - t[5], pts: t[6] }; })
    .sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.n.localeCompare(y.n)).map((r, i) => ({ ...r, pos: i + 1 }));
}

/* ---------- season end: decide moves ---------- */
const deepFullDown = (nat, fdId) => G.deep && G.deep[nat] ? G.deep[nat].divs.filter(x => x.l === 0 && x.fp === fdId).length : 0;
function deepSeasonEnd() {
  if (!deepOn()) return;
  for (const nat in G.deep) {
    const Dp = G.deep[nat];
    for (const div of Dp.divs) { const R = deepRounds(div); while (div.r < R) deepPlayRound(Dp, div, div.r++); }
    const lvlOf = {}; Dp.divs.forEach(dv => dv.c.forEach(id => { lvlOf[id] = dv.l; }));
    const tables = Dp.divs.map(dv => deepTable(Dp, dv));
    const pend = { up: [], down: [], fullDown: [], fullUp: [] };
    const sent = new Map(); // child div index → promoted club (so the parent knows how many to relegate)
    Dp.divs.forEach((dv, i) => {
      const tb = tables[i]; if (!tb.length) return;
      const targetL = dv.l - 1;
      const champ = tb.find(r => { const c = Dp.clubs[r.id]; if (!c.res) return true; const pl = lvlOf[c.res]; return pl == null || pl < targetL; });
      if (!champ) return;
      if (dv.l === 0) pend.fullUp.push({ lid: champ.id, from: i, fd: dv.fp });
      else pend.up.push({ id: champ.id, from: i, to: dv.p });
      sent.set(i, champ.id);
    });
    Dp.divs.forEach((dv, i) => {
      const kids = dv.ch.filter(ci => sent.has(ci)); if (!kids.length) return;
      const tb = tables[i].filter(r => r.id !== sent.get(i)); const n = Math.min(kids.length, tb.length - 1);
      for (let k = 0; k < n; k++) pend.down.push({ id: tb[tb.length - 1 - k].id, from: i, to: kids[k] });
    });
    // full bottom tier ↔ top deep level
    const N = G.nations[nat];
    for (const fdId of N.tiers[N.tiers.length - 1].divisions) {
      const kids = Dp.divs.filter(x => x.l === 0 && x.fp === fdId && sent.has(x.i)); if (!kids.length) continue;
      const tb = standings(fdId).slice().reverse(); let k = 0;
      for (const r of tb) { if (k >= kids.length) break; const c = G.clubs[r.id]; if (!c || c.human || c.women || c.parent || (G.pendingMoves || []).some(m => m.id === c.id)) continue; pend.fullDown.push({ id: c.id, to: kids[k].i }); k++; }
      if (k < kids.length) pend.fullUp = pend.fullUp.filter(u => u.fd !== fdId || kids.slice(0, k).some(x => x.i === u.from));
    }
    Dp.pend = pend;
    const champs = {}; tables.forEach((tb, i) => { if (tb[0]) champs[i] = tb[0].n; });
    Dp.hist.unshift({ s: G.cal.season, champs }); if (Dp.hist.length > 4) Dp.hist.length = 4;
  }
}

/* ---------- rollover: apply moves ---------- */
function deepRollover(S) {
  if (!deepOn()) return;
  for (const nat in G.deep) {
    const Dp = G.deep[nat]; const P = Dp.pend; if (!P) continue; Dp.pend = null;
    const move = (id, from, to) => { const a = Dp.divs[from], b = Dp.divs[to]; a.c = a.c.filter(x => x !== id); b.c.push(id); };
    for (const m of P.up) { move(m.id, m.from, m.to); Dp.clubs[m.id].r += 3; }
    for (const m of P.down) { move(m.id, m.from, m.to); Dp.clubs[m.id].r -= 2; }
    const upNames = [], downNames = [];
    for (const u of P.fullUp) {
      const fd = G.divisions[u.fd]; const L = Dp.clubs[u.lid]; if (!fd || !L) continue;
      Dp.divs[u.from].c = Dp.divs[u.from].c.filter(x => x !== u.lid);
      const c = materializeClub(nat, L, fd); delete Dp.clubs[u.lid]; upNames.push(`${c.name} (${Dp.divs[u.from].n})`);
    }
    for (const d of P.fullDown) {
      const c = G.clubs[d.id]; if (!c || !rawClubs()[d.id]) continue;
      const id = "L" + nat + (Dp.seq++).toString(36);
      Dp.clubs[id] = { n: c.name, c: c.city, r: Math.round(Math.max(Dp.lv[0].rep + 2, c.rep - 6)), dorm: c.id };
      Dp.divs[d.to].c.push(id); downNames.push(c.name); dematerializeClub(c);
    }
    // strength drifts back towards the level
    for (const dv of Dp.divs) { const rep = Dp.lv[dv.l].rep; for (const id of dv.c) { const c = Dp.clubs[id]; c.r = Math.round(clamp(c.r + (rep - c.r) * .22 + gauss(0, 2.5), 1, 90)); } }
    if (upNames.length || downNames.length) addNews({ type: "season", tag: "League", nat, imp: 3, h: `Amateur pyramid: ${upNames.length} up, ${downNames.length} down`, body: [upNames.length ? `Promoted from the ${Dp.lv[0].n}: ${upNames.join(", ")}.` : "", downNames.length ? `Relegated into amateur football: ${downNames.join(", ")}.` : ""].filter(Boolean) });
  }
  installClubProxy();
}
function materializeClub(natId, L, fd) {
  const nation = nationDef(natId, G.cal.season); const nat = G.nations[natId]; const ti = fd.tier;
  const usedShort = new Set(Object.values(G.clubs).filter(c => c.nat === natId).map(c => c.short));
  const old = L.dorm && G.dormant && G.dormant[L.dorm] ? G.dormant[L.dorm].club : null;
  const c = makeClub(nation, nat, fd, { city: L.c, group: fd.group, size: clamp(.25 + (L.r - fd.rep) / 30, .05, .6) }, new Set(), usedShort, ti, { name: L.n, colors: old ? old.colors : undefined, short: old ? old.short : undefined });
  fd.clubIds.push(c.id);
  if (old) { for (const k of ["founded", "trophies", "crest", "kit", "nick", "prestige"]) if (old[k] !== undefined) c[k] = JSON.parse(JSON.stringify(old[k])); c.hist = (old.hist || []).slice(-60); c.revived = old.id; }
  c.hist.push({ s: G.cal.season, moved: "up", to: fd.name });
  makeOwner(c); makeLocalSponsors(c); c.pop = clamp(Math.round(55 + rnd(-8, 8)), 15, 90); initialSponsors(c); setBudgets(c, true); setObjectives(c);
  markDirty(); return c;
}
function dematerializeClub(c) {
  G.dormant = G.dormant || {};
  for (const p of clubPlayers(c.id)) { if (p.loan && p.loan.from && p.loan.from !== c.id && rawClubs()[p.loan.from]) { setPlayerClub(p, p.loan.from, "first"); p.loan = null; continue; } setPlayerClub(p, null, null); p.con = null; p.loan = null; p.listed = false; }
  for (const p of Object.values(G.players)) if (p.loan && p.loan.from === c.id) p.loan = null;
  for (const s of clubStaff(c.id)) { s.clubId = null; if (s.con) s.con = null; }
  for (const id in G.scontracts) if (G.scontracts[id].clubId === c.id) delete G.scontracts[id];
  for (const id in G.sponsors) if (G.sponsors[id].local === c.id) delete G.sponsors[id];
  for (const id in G.offers) { const o = G.offers[id]; if (o.from === c.id || o.to === c.id) delete G.offers[id]; }
  for (const k of G.pendingKids || []) if (k.club === c.id) k.club = null;
  const st = G.stadiums[c.stadiumId]; if (st) delete G.stadiums[c.stadiumId];
  const d = G.divisions[c.divId]; if (d) d.clubIds = d.clubIds.filter(x => x !== c.id);
  delete G.inbox[c.id];
  c.hist.push({ s: G.cal.season, moved: "down", to: "amateur football" }); c.dormantSince = G.cal.season;
  G.dormant[c.id] = { club: c, stadium: st || null };
  delete rawClubs()[c.id];
  markDirty();
}
function deepCounts() { const out = {}; for (const nat in (G.deep || {})) { const Dp = G.deep[nat]; out[nat] = { divs: Dp.divs.length, clubs: Object.keys(Dp.clubs).length }; } return out; }

