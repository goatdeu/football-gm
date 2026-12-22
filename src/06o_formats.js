/* =====================================================================
   06o SEASON FORMATS — more round robins, championship & relegation
   groups (Belgian / Scottish style), Dutch periods, promotion and
   relegation play-offs, schedule checks
   tier.fmt = { rr, split: { top, bot, legs, half }, periods, po: { type, spots, upper, finalSingle } }
   ===================================================================== */

const fmtOf = d => (d && tierOf(d) && tierOf(d).fmt) || {};
const rrCount = d => clamp(fmtOf(d).rr || 2, 1, 4);
/* n round robins, alternating home and away */
function leagueRounds(ids, n) {
  const base = roundRobin(ids); const half = base.slice(0, base.length / 2);
  if (n === 2) return base;
  const out = []; for (let k = 0; k < n; k++) out.push(...(k % 2 === 0 ? half : half.map(rd => rd.map(([h, a]) => [a, h])))); return out;
}
const groupRounds = (n, legs) => n < 2 ? 0 : (n - 1 + n % 2) * legs;
function splitCfg(d) { const s = fmtOf(d).split; if (!s || !(s.top >= 2 || s.bot >= 2)) return null; const n = d.clubIds.length; const top = Math.min(s.top || 0, n), bot = Math.min(s.bot || 0, n - top); return { top, bot, legs: s.legs === 1 ? 1 : 2, half: !!s.half }; }
function phase2Rounds(d) { const s = splitCfg(d); return s ? Math.max(groupRounds(s.top, s.legs), groupRounds(s.bot, s.legs)) : 0; }
function poCfg(d) { const p = fmtOf(d).po; if (!p || !p.type || p.type === "none" || d.tier === 0) return null; if (tierOf(d).divisions.length !== 1) return null; return { type: p.type, spots: clamp(p.spots || (p.type === "releg" ? 1 : 4), 1, 8), upper: p.type === "promo" ? 0 : p.type === "releg" ? 1 : (p.upper ? 1 : 0), finalSingle: p.type === "promo" ? p.finalSingle !== false : !!p.finalSingle }; }
function poRoundsCount(po) { const m = po.spots + po.upper; let r = 0; while ((1 << r) < m) r++; return r; }
function poSlotsNeeded(po) { const r = poRoundsCount(po); return r * 2 - (po.finalSingle ? 1 : 0); }
/* Wednesdays and Saturdays after the last league weekend */
function poDates(S, n) { const out = []; let d = D.add(leagueEnd(S), 4); while (out.length < n) { out.push(d); d = nextSlot(d); } return out; }

/* ---------- standings with groups ---------- */
function tableFrom(d, filter) {
  const nr = (G.nations[d.nat] && G.nations[d.nat].rules) || {}; const PW = nr.pw ?? G.settings.pointsWin, PD = nr.pd ?? G.settings.pointsDraw;
  const rows = {}; for (const id of d.clubIds) rows[id] = { id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: [] };
  for (const f of G.fixtures) {
    if (f.comp !== "L" || f.div !== d.id || !f.played || f.po || !filter(f)) continue;
    const h = rows[f.h], a = rows[f.a]; if (!h || !a) continue; const hg = f.res.hg, ag = f.res.ag;
    h.p++; a.p++; h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg;
    if (hg > ag) { h.w++; a.l++; h.pts += PW; h.form.push("W"); a.form.push("L"); } else if (hg < ag) { a.w++; h.l++; a.pts += PW; a.form.push("W"); h.form.push("L"); } else { h.d++; a.d++; h.pts += PD; a.pts += PD; h.form.push("D"); a.form.push("D"); }
  }
  return rows;
}
const sortRows = arr => arr.sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || G.clubs[x.id].name.localeCompare(G.clubs[y.id].name));
/* the full standings: regular season, then championship/relegation groups on top */
function standingsFmt(d) {
  const reg = tableFrom(d, f => !f.ph);
  const fin = r => { r.gd = r.gf - r.ga; if (G.clubs[r.id].pointsPenalty) r.pts -= G.clubs[r.id].pointsPenalty; return r; };
  if (!d.ph2) { const arr = sortRows(Object.values(reg).map(fin)); arr.forEach((r, i) => { r.pos = i + 1; r.form = r.form.slice(-5); }); return arr; }
  const s = d.ph2; const g = tableFrom(d, f => !!f.ph);
  const regPts = {}; for (const id in reg) { const r = fin({ ...reg[id] }); regPts[id] = r.pts; }
  const merged = id => { const a = reg[id], b = g[id]; const grp = s.top.includes(id) ? "top" : s.bot.includes(id) ? "bot" : "mid"; let base = regPts[id]; if (grp !== "mid" && s.half) base = Math.ceil(base / 2);
    const r = { id, p: a.p + b.p, w: a.w + b.w, d: a.d + b.d, l: a.l + b.l, gf: a.gf + b.gf, ga: a.ga + b.ga, pts: base + (grp === "mid" ? 0 : b.pts), form: a.form.concat(b.form).slice(-5), grp, regPts: regPts[id] }; r.gd = r.gf - r.ga; return r; };
  const top = sortRows(s.top.map(merged)), bot = sortRows(s.bot.map(merged));
  const mid = d.clubIds.filter(id => !s.top.includes(id) && !s.bot.includes(id)).map(merged).sort((x, y) => s.order.indexOf(x.id) - s.order.indexOf(y.id));
  const arr = top.concat(mid, bot); arr.forEach((r, i) => r.pos = i + 1); return arr;
}
/* table of one period (Dutch "periodekampioen") */
function periodTable(d, k) {
  const n = fmtOf(d).periods; const tot = Math.max(...G.fixtures.filter(f => f.comp === "L" && f.div === d.id && !f.ph && !f.po).map(f => f.round), 0) || 1;
  const per = Math.ceil(tot / n); const lo = k * per + 1, hi = Math.min(tot, (k + 1) * per);
  const rows = tableFrom(d, f => !f.ph && f.round >= lo && f.round <= hi); const arr = sortRows(Object.values(rows).map(r => ({ ...r, gd: r.gf - r.ga })));
  const done = !G.fixtures.some(f => f.comp === "L" && f.div === d.id && !f.ph && !f.po && f.round >= lo && f.round <= hi && !f.played);
  return { lo, hi, rows: arr, done, winner: done && arr[0] ? arr[0].id : null };
}

/* ---------- schedule: dates for the second phase and play-offs ---------- */
function fmtScheduleExtra(d, rounds, dates) {
  const p2 = phase2Rounds(d); if (!p2) return { rounds, dates };
  const n = rounds.length; const all = dates.slice(); // the last p2 dates go to the groups
  d.ph2Dates = all.slice(n - p2); d.ph2 = null; return { rounds: rounds.slice(0, n - p2), dates: all.slice(0, n - p2) };
}

/* ---------- after every sim: start phase two, run the play-offs ---------- */
function formatsTick() {
  for (const d of Object.values(G.divisions)) {
    const s = splitCfg(d);
    if (s && !d.ph2 && d.ph2Dates && G.fixtures.some(f => f.comp === "L" && f.div === d.id) && !G.fixtures.some(f => f.comp === "L" && f.div === d.id && !f.ph && !f.po && !f.played)) startPhase2(d, s);
  }
  for (const d of Object.values(G.divisions)) { const po = poCfg(d); if (po) runPlayoff(d, po); }
}
function divDone(d) { return d && G.fixtures.some(f => f.comp === "L" && f.div === d.id) && !G.fixtures.some(f => f.comp === "L" && f.div === d.id && !f.po && !f.played) && (!splitCfg(d) || d.ph2); }
function startPhase2(d, s) {
  const table = standingsFmt(d); const ids = table.map(r => r.id);
  d.ph2 = { top: ids.slice(0, s.top), bot: s.bot ? ids.slice(ids.length - s.bot) : [], half: s.half, order: ids };
  const dates = d.ph2Dates.filter(x => x > G.cal.date); while (dates.length < phase2Rounds(d)) dates.push(nextSlot(dates[dates.length - 1] || G.cal.date));
  const base = Math.max(0, ...G.fixtures.filter(f => f.comp === "L" && f.div === d.id).map(f => f.round || 0));
  const mk = (grp, list) => { if (list.length < 2) return; const rr = s.legs === 2 ? roundRobin(list) : roundRobin(list).slice(0, groupRounds(list.length, 1)); rr.forEach((pairs, ri) => pairs.forEach(([h, a]) => G.fixtures.push({ id: nid("f"), comp: "L", div: d.id, ph: grp, round: base + ri + 1, rname: grp === "top" ? "Championship group" : "Relegation group", date: dates[ri], h, a, played: false }))); };
  mk("top", d.ph2.top); mk("bot", d.ph2.bot);
  G.fixtures.sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0); STAND_CACHE = { key: "", data: {} };
  const nat = d.nat; const names = d.ph2.top.map(id => G.clubs[id].name).join(", ");
  addNews({ type: "season", tag: "League", nat, clubs: d.ph2.top.slice(0, 6), imp: 4, h: `${d.name}: the championship group is set`, body: [`The regular season is over. ${names} play for the title${s.half ? " — with their points halved" : ""}.`, d.ph2.bot.length ? `At the bottom, ${d.ph2.bot.map(id => G.clubs[id].name).join(", ")} fight to stay up.` : ""].filter(Boolean) });
  for (const id of d.ph2.top.concat(d.ph2.bot)) { const c = G.clubs[id]; if (c.human) inboxAdd(c.id, "Board", d.ph2.top.includes(id) ? "Championship group" : "Relegation group", `The regular season is over. We play on in the ${d.ph2.top.includes(id) ? "championship" : "relegation"} group${s.half && d.ph2.top.includes(id) ? " — all points are halved first" : ""}.`, "board"); }
}
/* participants of a play-off */
function poTeams(d, po) {
  const table = standingsFmt(d); const tier = tierOf(d); const direct = d.tier > 0 ? tier.promo : 0;
  const ids = table.map(r => r.id); const elig = ids.slice(direct);
  let lower = [];
  if (fmtOf(d).periods && po.type === "dutch") { for (let k = 0; k < fmtOf(d).periods; k++) { const pt = periodTable(d, k); const w = pt.rows.map(r => r.id).find(id => elig.includes(id) && !lower.includes(id)); if (w) lower.push(w); } }
  for (const id of elig) { if (lower.length >= po.spots) break; if (!lower.includes(id)) lower.push(id); }
  lower = lower.slice(0, po.spots).sort((a, b) => ids.indexOf(a) - ids.indexOf(b));
  let upper = [];
  if (po.upper) { const ud = G.divisions[tiersFor(d)[d.tier - 1].divisions[0]]; const ut = standingsFmt(ud); const n = tiersFor(d)[d.tier - 1].releg || 0; const r = ut[ut.length - n - 1]; if (r) upper.push(r.id); }
  return { upper, lower };
}
function runPlayoff(d, po) {
  const S = G.cal.season; G.po = G.po || {}; let P = G.po[d.id];
  if (P && P.s !== S) P = G.po[d.id] = null;
  if (!P) {
    const up = po.upper ? G.divisions[tiersFor(d)[d.tier - 1].divisions[0]] : null;
    if (!divDone(d) || (up && !divDone(up))) return;
    const t = poTeams(d, po); const seeds = t.upper.concat(t.lower); if (seeds.length < 2) return;
    P = G.po[d.id] = { s: S, div: d.id, upDiv: up ? up.id : null, upper: t.upper, lower: t.lower, seeds, rounds: [], winner: null, single: po.finalSingle, names: po.type };
    poDraw(d, P, seeds, 0);
    addNews({ type: "season", tag: "League", nat: d.nat, clubs: seeds.slice(0, 6), imp: 4, h: `${d.name}: the play-offs`, body: [`${seeds.map(id => G.clubs[id].name).join(", ")} play for a place in the ${up ? up.name : tiersFor(d)[d.tier - 1].name} next season.`] });
    for (const id of seeds) { const c = G.clubs[id]; if (c.human) inboxAdd(c.id, "Board", "Play-offs", t.upper.includes(id) ? `We have to defend our place in the ${G.divisions[c.divId].name} in the play-offs.` : `We are in the promotion play-offs!`, "board"); }
    return;
  }
  if (P.winner) return;
  const r = P.rounds.length - 1; const rd = P.rounds[r]; let done = true;
  for (const t of rd.ties) { if (t.w || t.bye) continue; const last = G.fixtures.find(f => f.id === t.f[t.f.length - 1]); if (last && last.played) t.w = last.res.winner || (last.res.hg >= last.res.ag ? last.h : last.a); else done = false; }
  if (!done) return;
  const ws = rd.ties.map(t => t.w);
  if (ws.length === 1) { P.winner = ws[0]; const c = G.clubs[P.winner]; addNews({ type: "season", tag: "League", nat: d.nat, clubs: [P.winner], imp: 4, h: P.upper.includes(P.winner) ? `${c.name} stay up through the play-offs` : `${c.name} win the play-offs`, body: [P.upper.includes(P.winner) ? `${c.name} keep their place in the top flight after the play-off.` : `${c.name} are promoted after winning the play-off final.`] }); return; }
  poDraw(d, P, ws, r + 1);
}
const poRoundName = (n, single) => n === 2 ? "Final" : n === 4 ? "Semi-final" : n === 8 ? "Quarter-final" : "Round of " + n;
function poDraw(d, P, teams, r) {
  let size = 1; while (size < teams.length) size *= 2;
  const name = poRoundName(size); const final = size === 2; const single = final && P.single;
  const need = single ? 1 : 2; const dates = []; let x = G.cal.date; const pd = poDates(G.cal.season, 12).filter(v => v > x); while (dates.length < need) dates.push(pd.shift() || (x = nextSlot(dates[dates.length - 1] || x)));
  const base = Math.max(0, ...G.fixtures.filter(f => f.comp === "L" && f.div === d.id).map(f => f.round || 0));
  const rd = { name, ties: [] };
  // seeds: best against worst, byes for the top seeds
  const order = teams.slice(); const byes = size - order.length; const pairs = [];
  for (let i = 0; i < byes; i++) pairs.push([order[i], null]);
  const rest = order.slice(byes); for (let i = 0; i < rest.length / 2; i++) pairs.push([rest[i], rest[rest.length - 1 - i]]);
  for (const [a, b] of pairs) {
    if (!b) { rd.ties.push({ h: a, a: null, f: [], w: a, bye: true }); continue; }
    // the better seed plays the second leg at home
    const tag = (P.upper.length && P.rounds.length === 0 && teams.length === 2 ? "Relegation play-off" : "Play-off") + " · " + name;
    if (single) { const f = { id: nid("f"), comp: "L", div: d.id, po: d.id, rname: tag, round: base + 1, date: dates[0], h: a, a: b, played: false, neutral: true, ko: true }; G.fixtures.push(f); rd.ties.push({ h: a, a: b, f: [f.id], w: null }); continue; }
    const f1 = { id: nid("f"), comp: "L", div: d.id, po: d.id, rname: tag + ", 1st leg", round: base + 1, leg: 1, date: dates[0], h: b, a: a, played: false };
    const f2 = { id: nid("f"), comp: "L", div: d.id, po: d.id, rname: tag + ", 2nd leg", round: base + 1, leg: 2, leg1: f1.id, date: dates[1], h: a, a: b, played: false, ko: true, awayGoals: false };
    G.fixtures.push(f1, f2); rd.ties.push({ h: a, a: b, f: [f1.id, f2.id], w: null });
  }
  P.rounds[r] = rd; G.fixtures.sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0);
}
/* season end: play-off results change who goes up and down */
function poMoves(pending) {
  for (const id in G.po || {}) {
    const P = G.po[id]; if (!P || P.s !== G.cal.season || !P.winner) continue; const d = G.divisions[P.div]; if (!d) continue;
    if (P.lower.includes(P.winner)) { pending.push({ id: P.winner, from: d.id, to: d.tier - 1, dir: "up", g: d.g, po: true }); for (const u of P.upper) pending.push({ id: u, from: P.upDiv, to: d.tier, dir: "down", g: d.g, po: true }); }
    else if (!P.upper.length) {} // nothing changes
  }
}
/* how many extra relegation places the play-off below creates (England-style: one more goes down) */
function poExtraReleg(upperDiv) {
  const below = tiersFor(upperDiv)[upperDiv.tier + 1]; if (!below || below.divisions.length !== 1) return 0;
  const d = G.divisions[below.divisions[0]]; const po = poCfg(d); return po && !po.upper ? 1 : 0;
}

/* ---------- schedule checks ---------- */
function divRoundsNeeded(size, fmt) {
  const rr = clamp((fmt && fmt.rr) || 2, 1, 4); const reg = (size - 1 + size % 2) * rr / 1;
  const s = fmt && fmt.split; const p2 = s ? Math.max(groupRounds(Math.min(s.top || 0, size), s.legs === 1 ? 1 : 2), groupRounds(Math.min(s.bot || 0, size), s.legs === 1 ? 1 : 2)) : 0;
  return reg + p2;
}
/* a rough check before the world exists (wizard) */
function scheduleAdvice(size, fmt, winter) {
  const n = divRoundsNeeded(size, fmt); const weekends = winter ? 38 : 42; const mids = 26;
  if (n > weekends + mids) return { lvl: "bad", n, msg: `${n} rounds don't fit into one season. Use fewer clubs or fewer rounds.` };
  if (n > weekends + 12) return { lvl: "warn", n, msg: `${n} rounds: about ${n - weekends} midweek rounds — a very crowded calendar, especially with cup and continental games.` };
  if (n > weekends) return { lvl: "info", n, msg: `${n} rounds: ${n - weekends} midweek rounds needed.` };
  return { lvl: "ok", n, msg: `${n} rounds — fits on weekends.` };
}
/* after the schedule is built: clashes, missing dates, crowded weeks */
function scheduleIssues() {
  const out = []; const byClubDate = new Map(); const clash = new Map(); let nodate = 0;
  for (const f of G.fixtures) {
    if (!f.date) { nodate++; continue; }
    for (const id of [f.h, f.a]) { if (!G.clubs[id]) continue; const k = id + "|" + f.date; const o = byClubDate.get(k); if (o) { const key = f.date + "|" + compName(o).split(" · ")[0] + "|" + compName(f).split(" · ")[0]; const e = clash.get(key) || { d: f.date, a: compName(o).split(" · ")[0], b: compName(f).split(" · ")[0], clubs: new Set() }; e.clubs.add(id); clash.set(key, e); } else byClubDate.set(k, f); }
  }
  if (nodate) out.push(`${plural(nodate, "match", "matches")} could not be given a date.`);
  for (const e of clash.values()) out.push(`${D.fmt(e.d)}: ${e.clubs.size === 1 ? G.clubs[[...e.clubs][0]].name + " has" : plural(e.clubs.size, "club") + " have"} two matches (${e.a} and ${e.b}).`);
  for (const d of Object.values(G.divisions)) { const last = G.fixtures.filter(f => f.comp === "L" && f.div === d.id).map(f => f.date).sort().pop(); if (last && last > D.mk(G.cal.season + 1, 6, 28)) out.push(`${d.name}: the season runs past the end of June.`); }
  return out.slice(0, 20);
}
/* busy weeks for one club: three or more games within eight days */
function congestionFor(cid) {
  const fx = G.fixtures.filter(f => !f.played && f.comp !== "F" && (f.h === cid || f.a === cid)).slice(0, 12); const out = [];
  for (let i = 0; i + 2 < fx.length; i++) if (D.diff(fx[i].date, fx[i + 2].date) <= 8) { out.push(fx[i].date); i += 2; }
  return out;
}
function clubClashes(cid) { const seen = new Map(); const out = []; for (const f of G.fixtures) { if (f.played || (f.h !== cid && f.a !== cid) || !f.date) continue; const o = seen.get(f.date); if (o) out.push({ d: f.date, a: compName(o), b: compName(f) }); else seen.set(f.date, f); } return out; }

