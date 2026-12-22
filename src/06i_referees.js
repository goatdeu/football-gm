/* =====================================================================
   06i REFEREES — every match gets a referee with a personality
   strict: how quickly the cards come out · pen: how easily he points to
   the spot · bias: how much the home crowd gets to him · lvl: quality
   (lower quality = more howlers). Refs are assigned one slot ahead, so
   GMs can see who's in charge of their next match.
   ===================================================================== */

const REF_TRAITS = {
  cardhappy: { label: "Card-happy", desc: "Reaches for his pocket at the first sign of contact. Hot-heads beware." },
  flow: { label: "Lets the game flow", desc: "Plays advantage, talks to players, keeps the cards for the really bad ones." },
  homer: { label: "Swayed by the crowd", desc: "Somehow the 50–50s tend to go the home side's way when the stadium is loud." },
  spot: { label: "Penalty-happy", desc: "Points to the spot more often than anyone in the league." },
  showman: { label: "Loves the spotlight", desc: "Big games bring out the drama in him — and the cards." },
  erratic: { label: "Inconsistent", desc: "Brilliant one week, baffling the next. Fans dread seeing his name." },
  calm: { label: "Unflappable", desc: "Calm, consistent and hard to fool. Players respect him." },
  stickler: { label: "Stickler for the rules", desc: "Dissent, time-wasting, shirt pulling — he books it all." },
  oldschool: { label: "Old school", desc: "A hard tackle is part of the game. Reds only for the truly ugly ones." }
};

function makeReferee(nat, opt = {}) {
  const [fn, ln] = nameFor(nat);
  const trait = opt.trait || wpick({ cardhappy: 3, flow: 3, homer: 2, spot: 2, showman: 2, erratic: 2, calm: 2, stickler: 2, oldschool: 2 });
  let strict = rnd(30, 70), pen = rnd(30, 70), bias = rnd(0, 10), lvl = opt.lvl || rnd(40, 88);
  if (trait === "cardhappy") strict = rnd(75, 96); if (trait === "flow") strict = rnd(8, 30); if (trait === "oldschool") strict = rnd(15, 35);
  if (trait === "stickler") strict = rnd(62, 85); if (trait === "homer") bias = rnd(18, 32); if (trait === "spot") pen = rnd(78, 97);
  if (trait === "erratic") lvl = Math.min(lvl, rnd(35, 62)); if (trait === "calm") lvl = Math.max(lvl, rnd(72, 94));
  const r = { id: nid("r"), fn, ln, nat, born: bornFor(opt.age || rnd(28, 46), G.cal.date), lvl, strict, pen, bias, trait, st: { s: G.cal.season, g: 0, y: 0, r: 0, p: 0, c: 0 }, car: { g: 0, y: 0, r: 0, p: 0, c: 0 }, vs: {}, since: G.cal.season };
  G.refs[r.id] = r; return r;
}
const refOf = id => id && G.refs ? G.refs[id] : null;
const rname = r => r ? r.fn + " " + r.ln : "—";
/* how many referees a country needs: everyone who can play at once, plus reserves */
function refsNeeded(nat) {
  let n = 0; for (const d of Object.values(G.divisions)) if (d.nat === nat) n += Math.ceil(d.clubIds.length / 2);
  return Math.ceil(n * 1.25) + 4;
}
function setupReferees() {
  G.refs = G.refs || {};
  for (const nat of Object.keys(G.nations)) {
    const have = Object.values(G.refs).filter(r => r.nat === nat && !r.ret).length;
    for (let i = have; i < refsNeeded(nat); i++) { const r = makeReferee(nat); r.car.g = Math.max(0, (G.cal.season - D.y(r.born) - 26) * rnd(12, 24)); r.car.y = Math.round(r.car.g * (2.1 + r.strict / 45)); r.car.r = Math.round(r.car.g * (.06 + r.strict / 1500)); r.since = Math.max(G.cal.season - 25, D.y(r.born) + rnd(26, 30)); r.car.p = Math.round(r.car.g * (.12 + r.pen / 500)); r.car.c = Math.round(r.car.g * (100 - r.lvl) / 900); }
  }
  if (G.fixtures && G.fixtures.length) assignRefs(G.cal.date);
}
function fixtureWeight(f) {
  const H = anyClub(f.h), A = anyClub(f.a); if (!H || !A) return 0;
  let w = (H.rep + A.rep) / 2 + (f.comp === "L" ? (5 - Math.min(5, divOf(H).tier)) * 18 : 0);
  if (f.comp === "C") w += f.rname === "Final" ? 120 : f.rname && f.rname.includes("Semi") ? 50 : 10;
  if (f.comp === "E" || f.comp === "N") w += 150;
  if (H.city && H.city === A.city) w += 25;
  return w;
}
/* give every fixture of a slot a referee — best referees for the biggest games */
function assignRefs(date) {
  if (!G.refs) return;
  const fx = G.fixtures.filter(f => f.date === date && !f.played && !f.ref && f.comp !== "F");
  if (!fx.length) return;
  const busy = new Set(G.fixtures.filter(f => f.date === date && f.ref).map(f => f.ref));
  const pool = Object.values(G.refs).filter(r => !r.ret);
  const local = fx.filter(f => f.comp === "L" || f.comp === "C"), intl = fx.filter(f => f.comp === "E" || f.comp === "N");
  const byNat = {}; for (const f of local) { const H = anyClub(f.h); if (H) (byNat[H.nat] = byNat[H.nat] || []).push(f); }
  for (const nat in byNat) {
    const list = byNat[nat].sort((a, b) => fixtureWeight(b) - fixtureWeight(a));
    const refs = pool.filter(r => r.nat === nat && !busy.has(r.id)).map(r => ({ r, k: r.lvl + rnd(-9, 9) })).sort((a, b) => b.k - a.k).map(x => x.r);
    list.forEach((f, i) => { const r = refs[i] || refs[i % Math.max(1, refs.length)]; if (r) { f.ref = r.id; busy.add(r.id); } });
  }
  // continental & international matches: a top referee from a neutral country
  for (const f of intl.sort((a, b) => fixtureWeight(b) - fixtureWeight(a))) {
    const H = anyClub(f.h), A = anyClub(f.a);
    const cand = pool.filter(r => !busy.has(r.id) && r.nat !== (H && H.nat) && r.nat !== (A && A.nat)).sort((a, b) => b.lvl - a.lvl).slice(0, 12);
    const r = cand.length ? pick(cand) : null; if (r) { f.ref = r.id; busy.add(r.id); }
  }
}
/* numbers the match engine uses */
function refParams(r, f) {
  if (!r) return null;
  const H = anyClub(f.h); const tier = H && !H.guest && !H.nt ? divOf(H).tier : 0;
  const big = fixtureWeight(f) > 120;
  let err = (100 - r.lvl) / 100 * (r.trait === "erratic" ? 1.6 : r.trait === "calm" ? .5 : 1);
  if (D.y(f.date) >= 2018 && tier <= 1) err *= .45; // video assistant referees at the top level
  return {
    cards: (.5 + r.strict / 100) * (r.trait === "showman" && big ? 1.3 : 1),
    reds: r.trait === "oldschool" ? .7 : r.trait === "cardhappy" ? 1.3 : 1,
    pen: .4 + r.pen / 90,
    bias: r.bias / 100 * (f.neutral ? 0 : 1),
    err
  };
}
/* after the match: statistics, controversies, stories */
function refRecord(f, res) {
  const r = refOf(f.ref); if (!r) return;
  if (r.st.s !== G.cal.season) r.st = { s: G.cal.season, g: 0, y: 0, r: 0, p: 0, c: 0 };
  const ev = res.ev || []; const y = ev.filter(e => e.t === "y").length, rc = ev.filter(e => e.t === "r").length, p = ev.filter(e => e.t === "g" && e.x === "pen").length + ev.filter(e => e.t === "pm").length;
  const contro = ev.filter(e => e.x2 || e.t === "d" || e.t === "np");
  for (const o of [r.st, r.car]) { o.g++; o.y += y; o.r += rc; o.p += p; o.c += contro.length; }
  const H = anyClub(f.h), A = anyClub(f.a);
  for (const [c, s] of [[H, "h"], [A, "a"]]) {
    if (!c || !c.human) continue;
    const v = r.vs[c.id] = r.vs[c.id] || [0, 0, 0, 0, 0, 0, 0]; // W D L, pens for, pens against, cards against, bad calls against
    const out = res.winner === c.id ? 0 : res.winner ? 2 : 1; v[out]++;
    v[3] += ev.filter(e => e.s === s && ((e.t === "g" && e.x === "pen") || e.t === "pm")).length;
    v[4] += ev.filter(e => e.s !== s && ((e.t === "g" && e.x === "pen") || e.t === "pm")).length;
    v[5] += ev.filter(e => e.s === s && (e.t === "y" || e.t === "r")).length;
    const against = contro.filter(e => (e.t === "d" || e.t === "np") ? e.s === s : (e.x2 === "harsh" ? e.s === s : e.s !== s));
    v[6] += against.length;
    if (against.length && res.winner !== c.id) {
      c.mood = clamp(c.mood - 1.5 * against.length, 0, 100);
      const e = against[0]; const what = refCallText(e, f, true);
      inboxAdd(c.id, "Supporters", `Fury at referee ${rname(r)}`, `Our supporters are furious with referee ${rname(r)} after ${what}. The phone lines at the local radio station are jammed.\n\n${pick(["The fans' forum has started a petition to keep him away from our games.", "Your head coach bit his tongue in the press conference — just about.", "Some fans are asking whether the club will complain to the association."])}`, "board", { kind: "ref", id: r.id });
    }
  }
  if (contro.length && (fixtureWeight(f) > 110 || (H && H.human) || (A && A.human)) && res.winner) {
    const e = contro[0]; const loser = anyClub(res.winner === f.h ? f.a : f.h); const hurt = loser && refHurt(e, f, loser.id);
    if (hurt && chance(.7)) addNews({ type: "club", tag: "Controversy", nat: H.nat, div: f.div || null, clubs: [f.h, f.a], refs: [r.id], fix: f.id, imp: 3, h: vary([`Referee ${r.ln} under fire after ${cn(f.h)}–${cn(f.a)}`, `${loser.name} fume at referee ${rname(r)}`, `Howler? ${rname(r)} at the centre of the storm`]), body: [`${loser.name} left the pitch seething after ${refCallText(e, f)}. Television replays did little to calm the mood.`, r.trait === "erratic" ? `It is not the first time ${rname(r)} has divided opinion this season (${r.st.c} disputed decisions in ${r.st.g} games).` : r.trait === "homer" ? `Critics point out that ${rname(r)} has a habit of seeing things the home crowd's way.` : `${rname(r)} is usually rated among the better officials in the country, which makes the decision all the harder to explain.`] });
  }
}
function refHurt(e, f, clubId) { const s = f.h === clubId ? "h" : "a"; if (e.t === "d" || e.t === "np") return e.s === s; if (e.x2 === "harsh") return e.s === s; return e.s !== s; }
function refCallText(e, f, our) {
  const p = player(e.p); const who = p ? pname(p) : "a player"; const team = cn(e.s === "h" ? f.h : f.a);
  if (e.t === "d") return `${who}'s goal for ${team} was ruled out on ${minuteStr(e.m)} — replays suggest it should have stood`;
  if (e.t === "np") return `a clear-looking penalty appeal for ${team} was waved away on ${minuteStr(e.m)}`;
  if (e.x2 === "soft") return `a soft penalty was awarded to ${team} on ${minuteStr(e.m)}`;
  if (e.x2 === "harsh") return `${who} of ${team} was harshly sent off on ${minuteStr(e.m)}`;
  return "a disputed decision";
}
/* season end: veterans retire, the best climb, the worst drop, new faces arrive */
function refsSeasonEnd() {
  if (!G.refs) return;
  for (const r of Object.values(G.refs)) {
    if (r.ret) continue;
    const a = G.cal.season - D.y(r.born);
    if (a >= 45 && chance((a - 44) * .18)) { r.ret = G.cal.season; continue; }
    const rate = r.st.g ? r.st.c / r.st.g : 0;
    r.lvl = clamp(r.lvl + rnd(-2, 3) + (a < 34 ? 1 : 0) - (rate > .25 ? 4 : rate > .15 ? 2 : 0), 25, 97);
    r.st = { s: G.cal.season, g: 0, y: 0, r: 0, p: 0, c: 0 };
  }
  for (const nat of Object.keys(G.nations)) { const have = Object.values(G.refs).filter(r => r.nat === nat && !r.ret).length; for (let i = have; i < refsNeeded(nat); i++) makeReferee(nat, { age: rnd(27, 33), lvl: rnd(38, 70) }); }
  // keep the file small: forget referees retired for 3+ seasons
  for (const id in G.refs) if (G.refs[id].ret && G.refs[id].ret < G.cal.season - 3) delete G.refs[id];
}

