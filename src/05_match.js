/* =====================================================================
   05 MATCH — squad selection and minute-by-minute match engine
   ===================================================================== */

let PR_CACHE = new Map();
function prCached(p, pos) {
  let e = PR_CACHE.get(p.id); if (!e) { e = {}; PR_CACHE.set(p.id, e); }
  if (e[pos] === undefined) e[pos] = posRating(p, pos);
  return e[pos];
}
function effFast(p, pos) { return prCached(p, pos) * (0.55 + 0.45 * posFam(p, pos)); }
const condFactor = c => 0.72 + 0.28 * clamp(c, 0, 100) / 100;
const moraleFactor = m => 0.965 + 0.07 * clamp(m, 0, 100) / 100;

function availableFor(c, comp) {
  const reg = p => comp === "F" || isRegistered(p, c);
  let ps = clubPlayers(c.id).filter(p => (p.squad === "first") && !p.inj && !(p.susp > 0 && comp !== "F") && reg(p));
  if (ps.length < 16) ps = ps.concat(clubPlayers(c.id).filter(p => (p.squad === "res" || p.squad === "u21") && !p.inj && !(p.susp > 0 && comp !== "F") && reg(p)).sort((a, b) => b.ovr - a.ovr).slice(0, 16 - ps.length));
  return ps;
}

function slotOrder(formation) {
  const slots = FORMATIONS[formation].map(s => s[0]);
  const prio = { GK: 0, CB: 1, ST: 2, DM: 3, CM: 4, AM: 5, RB: 6, LB: 6, RW: 7, LW: 7, RM: 8, LM: 8 };
  return slots.map((pos, i) => ({ pos, i })).sort((a, b) => prio[a.pos] - prio[b.pos]);
}

/* Coach-style automatic selection */
function autoXI(c, formation, avail, opts = {}) {
  const slots = FORMATIONS[formation].map(s => s[0]);
  const xi = new Array(slots.length).fill(null); const used = new Set(opts.fixed ? opts.fixed.filter(Boolean).map(x => x.id) : []);
  const lim = G.settings.foreigners || 0; const isF = p => lim && !localTo(p, c); let nF = 0;
  if (opts.fixed) opts.fixed.forEach((p, i) => { if (!p) return; if (isF(p)) { if (nF >= lim) { used.delete(p.id); return; } nF++; } xi[i] = p; });
  const hc = headCoach(c);
  const youthBias = c.guidelines.youth || (hc && hc.per === "Developer");
  const rotate = opts.comp === "C" && c.guidelines.cup === "rotate";
  for (const { pos, i } of slotOrder(formation)) {
    if (xi[i]) continue;
    let best = null, bs = -1;
    for (const p of avail) {
      if (used.has(p.id)) continue;
      if (lim && nF >= lim && isF(p)) continue;
      let s = effFast(p, pos);
      if (opts.comp !== "F") s *= p.cond >= 88 ? 1 : 1 - (88 - p.cond) * .012;
      if (youthBias && age(p) <= 21) s *= 1.04;
      if (rotate && p.con && p.con.status === "key") s *= .9;
      if (opts.comp === "F") s *= .75 + R() * .5;
      if (s > bs) { bs = s; best = p; }
    }
    if (best) { xi[i] = best; used.add(best.id); if (isF(best)) nF++; }
  }
  const rest = avail.filter(p => !used.has(p.id) && !(lim && nF >= lim + 2 && isF(p))).sort((a, b) => b.ovr - a.ovr);
  const bench = []; const okB = p => !isF(p) || nF < lim + 2; const gk = rest.find(p => p.pos === "GK" && okB(p)); if (gk) { bench.push(gk); if (isF(gk)) nF++; }
  for (const p of rest) { if (bench.length >= 9) break; if (!bench.includes(p) && okB(p)) { bench.push(p); if (isF(p)) nF++; } }
  return { xi: xi.map((p, i) => ({ p, pos: slots[i] })).filter(x => x.p), bench };
}

/* ---------- Engine ---------- */
function sideUnits(side) {
  let gk = 0, def = 0, dw = 0, mid = 0, mw = 0, att = 0, aw = 0, pace = 0, pn = 0;
  const on = side.pl.filter(x => x.on);
  for (const x of on) {
    const e = effFast(x.p, x.pos) * condFactor(x.cond) * moraleFactor(x.p.morale);
    x.eff = e;
    switch (x.pos) {
      case "GK": gk = e; break;
      case "CB": def += e; dw += 1; break;
      case "RB": case "LB": def += e * .8; dw += .8; mid += e * .2; mw += .2; break;
      case "DM": def += e * .5; dw += .5; mid += e * .85; mw += .85; break;
      case "CM": mid += e; mw += 1; att += e * .2; aw += .2; break;
      case "AM": mid += e * .8; mw += .8; att += e * .65; aw += .65; break;
      case "RM": case "LM": mid += e * .75; mw += .75; att += e * .45; aw += .45; pace += x.p.a.pace; pn++; break;
      case "RW": case "LW": mid += e * .3; mw += .3; att += e * .9; aw += .9; pace += x.p.a.pace; pn++; break;
      case "ST": att += e; aw += 1; pace += x.p.a.pace; pn++; break;
    }
  }
  const n = on.length; const shortF = Math.pow(n / 11, .8);
  if (!gk) { const w = on.filter(x => x.pos !== "GK").sort((a, b) => a.eff - b.eff)[0]; gk = w ? w.eff * .35 : 20; }
  const m = side.mult * shortF;
  side.u = { gk: gk * side.mult, def: (dw ? def / dw : 30) * m, mid: (mw ? mid / mw : 30) * m, att: (aw ? att / aw : 30) * m, pace: pn ? pace / pn : 55 };
}

function pickWeighted(list, wfn) { return wpickArr(list, wfn); }
const SHOOT_W = { GK: 0, CB: .55, RB: .5, LB: .5, DM: .7, CM: 1.6, RM: 2.2, LM: 2.2, AM: 3.2, RW: 3.2, LW: 3.2, ST: 4.6 };
const ASSIST_W = { GK: .05, CB: .4, RB: 1.8, LB: 1.8, DM: 1, CM: 2.5, RM: 3, LM: 3, AM: 4, RW: 3.5, LW: 3.5, ST: 1.5 };

function simulateMatch(f, H, A, ctx = {}) {
  const friendly = f.comp === "F"; const cup = f.comp === "C" || !!f.ko;
  const tiedNow = () => { if (!f.agg) return h.goals === a.goals; const th = h.goals + f.agg[0], ta = a.goals + f.agg[1]; if (th !== ta) return false; return f.awayGoals ? f.agg[0] === a.goals : true; };
  const mk = (sel, club, tac, home, mult) => ({
    club, tac, home, mult,
    pl: sel.xi.map(({ p, pos }) => ({ p, pos, cond: p.cond, on: true, from: 0, to: null, r: 0, g: 0, a: 0, yc: 0, rc: 0, sh: 0, sot: 0, sv: 0, conc: 0, inj: false })),
    bench: sel.bench.slice(), subs: 0, goals: 0, st: { sh: 0, sot: 0, xg: 0, co: 0, fo: 0, yc: 0, rc: 0, possSum: 0 }
  });
  const h = mk(H.sel, H.club, H.tac, !f.neutral, H.mult * (f.neutral ? 1 : 1.07));
  const a = mk(A.sel, A.club, A.tac, false, A.mult);
  const ev = [];
  const maxSubs = G.settings.subs ?? 5;
  const firstStoppage = rnd(0, 2), secondStoppage = rnd(2, 6);
  let total = 90 + secondStoppage;
  const sides = [h, a];
  const sideKey = s => s === h ? "h" : "a";
  const RP = ctx.ref || { cards: 1, reds: 1, pen: 1, bias: 0, err: 0 };
  const homeF = s => s === h ? 1 - RP.bias : 1 + RP.bias * .8; // the crowd works on the referee
  let minute = 0;

  const doShot = (att, def, m) => {
    const onA = att.pl.filter(x => x.on && x.pos !== "GK"); if (!onA.length) return;
    const t = R(); let type = "open";
    const width = att.tac.width || 3;
    if (t < .012 * RP.pen * (att === h ? 1 + RP.bias * 1.5 : 1 - RP.bias)) type = "pen"; else if (t < .15) type = "set"; else if (t < .15 + .1 + .02 * (width - 3)) type = "hdr"; else if (t < .45 + .03 * ((att.tac.mentality || 3) - 3)) type = "long";
    let shooter;
    if (type === "hdr" || type === "set") shooter = pickWeighted(onA, x => (SHOOT_W[x.pos] + (x.pos === "CB" ? 1.4 : 0)) * Math.pow(x.p.a.heading / 50, 2));
    else if (type === "long") shooter = pickWeighted(onA, x => (SHOOT_W[x.pos] * .6 + (["CM","AM","DM"].includes(x.pos) ? 1.5 : 0)) * Math.pow(x.p.a.longShots / 50, 2));
    else if (type === "pen") shooter = onA.slice().sort((x, y) => (y.p.a.finishing + y.p.a.composure) - (x.p.a.finishing + x.p.a.composure))[0];
    else shooter = pickWeighted(onA, x => SHOOT_W[x.pos] * Math.pow(x.p.a.finishing / 50, 1.6));
    const P = shooter.p.a;
    let skill = type === "hdr" ? P.heading * .7 + P.strength * .15 + P.positioning * .15 : type === "long" ? P.longShots * .8 + P.passing * .2 : type === "set" ? Math.max(P.heading * .8 + P.strength * .2, P.setPieces) : type === "pen" ? P.finishing * .5 + P.composure * .5 : P.finishing * .6 + P.composure * .25 + P.firstTouch * .15;
    skill *= condFactor(shooter.cond);
    const gkx = def.pl.find(x => x.on && x.pos === "GK");
    const gkSkill = gkx ? (type === "pen" ? gkx.p.a.reflexes * .6 + gkx.p.a.oneOnOnes * .4 : effFast(gkx.p, "GK")) * condFactor(gkx.cond) : 25;
    const base = { open: .12, hdr: .082, long: .031, set: .066, pen: .76 }[type];
    const ratio = (att.u.att * .62 + att.u.mid * .38) / (def.u.def * .7 + def.u.mid * .3);
    let q = base * Math.pow(Math.max(20, skill) / 65, 1.6) * Math.pow(65 / Math.max(20, gkSkill), 1.1) * (type === "pen" ? 1 : Math.pow(ratio, .6));
    const dl = def.tac.defLine || 3; if (type === "open") q *= 1 + .035 * (dl - 3) * ((att.u.pace - 60) / 20);
    q = clamp(q, .01, type === "pen" ? .92 : .6);
    att.st.sh++; att.st.xg += q; shooter.sh++;
    const soft = type === "pen" && R() < RP.err * .55 ? "soft" : undefined;
    if (type === "open" && R() < RP.err * .025) ev.push({ m, t: "np", s: sideKey(att), p: shooter.p.id });
    if (R() < q && type !== "pen" && R() < RP.err * .06) { att.st.sot++; shooter.sot++; ev.push({ m, t: "d", s: sideKey(att), p: shooter.p.id }); return; }
    if (R() < q) {
      att.st.sot++; shooter.sot++; shooter.g++; att.goals++;
      let assister = null;
      if (type !== "pen" && R() < (type === "set" ? .85 : .72)) {
        const cand = onA.filter(x => x !== shooter);
        if (cand.length) assister = pickWeighted(cand, x => ASSIST_W[x.pos] * Math.pow(((type === "hdr" || type === "set" ? x.p.a.crossing : x.p.a.passing) || 40) / 50, 1.5));
        if (assister) assister.a++;
      }
      def.pl.forEach(x => { if (x.on) x.conc++; });
      ev.push({ m, t: "g", s: sideKey(att), p: shooter.p.id, as: assister ? assister.p.id : null, x: type, x2: soft });
      if (gkx) gkx.r -= .1;
    } else {
      if (type === "pen") ev.push({ m, t: "pm", s: sideKey(att), p: shooter.p.id, x2: soft });
      const onT = R() < .3 + .3 * clamp(skill / 100, 0, 1);
      if (onT) { att.st.sot++; shooter.sot++; if (gkx) gkx.sv++; }
      if (R() < .38) att.st.co++;
    }
  };

  const doFoul = (side, m) => {
    const on = side.pl.filter(x => x.on); if (!on.length) return;
    const fouler = pickWeighted(on, x => (x.pos === "GK" ? .1 : 1) * (x.p.a.aggression / 50) * (1 + (100 - x.p.per.temp) / 120));
    side.st.fo++;
    if (friendly) return;
    const card = R(); const cm = RP.cards * homeF(side);
    const redP = .00045 * (1 + (100 - fouler.p.per.temp) / 80) * cm * RP.reds;
    if (card < redP) { fouler.rc = 1; fouler.on = false; fouler.to = m; side.st.rc++; ev.push({ m, t: "r", s: sideKey(side), p: fouler.p.id, x2: R() < RP.err * .9 ? "harsh" : undefined }); sideUnits(side); }
    else if (card < redP + .12 * (1 + (100 - fouler.p.per.temp) / 160) * cm * (fouler.yc ? .4 : 1)) {
      fouler.yc++; side.st.yc++;
      if (fouler.yc >= 2) { fouler.rc = 1; fouler.on = false; fouler.to = m; side.st.rc++; ev.push({ m, t: "r", s: sideKey(side), p: fouler.p.id, x: "2y" }); sideUnits(side); }
      else ev.push({ m, t: "y", s: sideKey(side), p: fouler.p.id });
    }
  };

  const subIn = (side, out, m, reason) => {
    if (side.subs >= maxSubs || !side.bench.length) return false;
    const pos = out.pos;
    const cand = side.bench.filter(p => !(pos === "GK") || p.pos === "GK");
    const pool = pos === "GK" ? cand : side.bench.filter(p => p.pos !== "GK");
    if (!pool.length) return false;
    let best = null, bs = -1; for (const p of pool) { const s = effFast(p, pos) * condFactor(p.cond); if (s > bs) { bs = s; best = p; } }
    if (!best) return false;
    side.bench.splice(side.bench.indexOf(best), 1);
    out.on = false; out.to = m;
    side.pl.push({ p: best, pos, cond: best.cond, on: true, from: m, to: null, r: 0, g: 0, a: 0, yc: 0, rc: 0, sh: 0, sot: 0, sv: 0, conc: 0, inj: false, sub: true });
    side.subs++; ev.push({ m, t: "s", s: sideKey(side), p: best.id, out: out.p.id, x: reason });
    return true;
  };

  const coachSubs = (side, m, scoreDiff) => {
    if (side.subs >= maxSubs) return;
    const on = side.pl.filter(x => x.on && x.pos !== "GK").sort((x, y) => x.cond - y.cond);
    let made = 0;
    for (const x of on) {
      if (side.subs >= maxSubs || made >= 2) break;
      const tired = x.cond < (friendly ? 80 : 63);
      if (tired || (friendly && m >= 60)) { if (subIn(side, x, m, "tactical")) made++; }
    }
    if (!friendly && scoreDiff < 0 && m >= 70 && side.subs < maxSubs) {
      const d = side.pl.find(x => x.on && ["CB","DM","RB","LB"].includes(x.pos) && side.pl.filter(y => y.on && y.pos === x.pos).length > 1) || side.pl.find(x => x.on && x.pos === "DM");
      const fw = side.bench.find(p => POS_GROUP[p.pos] === "FWD" || p.pos === "AM");
      if (d && fw) {
        side.bench.splice(side.bench.indexOf(fw), 1); d.on = false; d.to = m;
        side.pl.push({ p: fw, pos: fw.pos === "AM" ? "AM" : "ST", cond: fw.cond, on: true, from: m, to: null, r: 0, g: 0, a: 0, yc: 0, rc: 0, sh: 0, sot: 0, sv: 0, conc: 0, inj: false, sub: true });
        side.subs++; ev.push({ m, t: "s", s: sideKey(side), p: fw.id, out: d.p.id, x: "attacking change" });
      }
    }
    sideUnits(side);
  };

  const runMinutes = (from, to, et) => {
    for (let m = from; m <= to; m++) {
      minute = m;
      if ((m - from) % 5 === 0) { sideUnits(h); sideUnits(a); }
      const mh = Math.pow(h.u.mid * (1 - .02 * ((a.tac.pressing || 3) - 3)), 2.2), ma = Math.pow(a.u.mid * (1 - .02 * ((h.tac.pressing || 3) - 3)), 2.2);
      const possH = mh / (mh + ma); h.st.possSum += possH; a.st.possSum += 1 - possH;
      const rate = (side, opp, poss) => {
        const ratio = (side.u.att * .62 + side.u.mid * .38) / (opp.u.def * .7 + opp.u.mid * .3);
        const ment = .82 + .09 * ((side.tac.mentality || 3) - 1); const oppOpen = 1 + .04 * ((opp.tac.mentality || 3) - 3);
        const tempo = 1 + .04 * ((side.tac.tempo || 3) - 3); const line = 1 - .02 * ((opp.tac.defLine || 3) - 3);
        return .14 * Math.pow(poss / .5, .8) * Math.pow(ratio, 1.25) * ment * oppOpen * tempo * line * (et ? .8 : 1);
      };
      if (R() < rate(h, a, possH)) doShot(h, a, m);
      if (R() < rate(a, h, 1 - possH)) doShot(a, h, m);
      for (const s of sides) if (R() < .12 * (1 + ((s.tac.pressing || 3) - 3) * .08)) doFoul(s, m);
      // injuries
      if (!friendly) for (const s of sides) if (R() < .0018 * (ctx.injMult ? ctx.injMult[sideKey(s)] : 1)) {
        const on = s.pl.filter(x => x.on); const x = pickWeighted(on, y => (y.p.per.inj + 20) / 60 * (1.4 - y.cond / 100));
        if (x) { x.inj = true; ev.push({ m, t: "i", s: sideKey(s), p: x.p.id }); if (!subIn(s, x, m, "injury")) { x.on = false; x.to = m; } sideUnits(s); }
      }
      // condition drain
      for (const s of sides) { const drain = (.26 + ((s.tac.pressing || 3) - 3) * .03) * (friendly ? .8 : 1); for (const x of s.pl) if (x.on) x.cond = Math.max(10, x.cond - drain * (1.35 - x.p.a.stamina / 100)); }
      if (!et && (m === 60 || m === 70 || m === 80)) { coachSubs(h, m, h.goals - a.goals); coachSubs(a, m, a.goals - h.goals); }
      if (friendly && m === 46) { coachSubs(h, m, 0); coachSubs(a, m, 0); }
    }
  };
  sideUnits(h); sideUnits(a);
  /* live matches (v18): stop at half time, let the manager decide, then play on */
  if (ctx.pauseAt) {
    runMinutes(1, ctx.pauseAt, false);
    return { paused: true, h, a, ev, maxSubs, total: () => total, resume: dec => { if (dec) liveApply(dec.side === "a" ? a : h, dec, ctx.pauseAt + 1, ev, maxSubs, sideKey); runMinutes(ctx.pauseAt + 1, total, false); return finish(); } };
  }
  runMinutes(1, total, false);
  return finish();
  function finish() {
  let et = false, pens = null;
  if (cup && tiedNow()) { et = true; runMinutes(total + 1, total + 30, true); total += 30; }
  if (cup && tiedNow()) {
    pens = [0, 0];
    const takers = s => s.pl.filter(x => x.on).sort((x, y) => (y.p.a.finishing + y.p.a.composure) - (x.p.a.finishing + x.p.a.composure));
    const th = takers(h), ta = takers(a); const gkH = h.pl.find(x => x.on && x.pos === "GK"), gkA = a.pl.find(x => x.on && x.pos === "GK");
    const kick = (tk, gk) => R() < clamp(.76 + (tk.p.a.composure - 60) / 250 - ((gk ? gk.p.a.reflexes : 40) - 60) / 300, .45, .92);
    for (let i = 0; i < 5; i++) { if (kick(th[i % th.length], gkA)) pens[0]++; if (kick(ta[i % ta.length], gkH)) pens[1]++; }
    let i = 5; while (pens[0] === pens[1] && i < 30) { const x = kick(th[i % th.length], gkA), y = kick(ta[i % ta.length], gkH); if (x) pens[0]++; if (y) pens[1]++; i++; }
  }
  // ratings
  const finalize = (s, o) => {
    const won = s.goals > o.goals, lost = s.goals < o.goals;
    const oppAvg = (o.u.att + o.u.mid + o.u.def) / 3;
    for (const x of s.pl) {
      const mins = (x.to ?? total) - x.from; x.min = Math.max(1, mins);
      const grp = POS_GROUP[x.pos];
      let r = 6.35 + x.g * (grp === "DEF" || grp === "GK" ? 1.2 : .9) + x.a * .6 + x.sot * .1 + (won ? .35 : lost ? -.3 : 0) - x.yc * .25 - x.rc * 1.5;
      if (grp === "DEF" || grp === "GK") { r -= x.conc * .3; if (x.conc === 0 && mins >= 60) r += .5; }
      if (grp === "GK") r += x.sv * .14;
      r += ((x.eff || 50) - oppAvg) / 14 + gauss(0, .5 * (1.3 - x.p.per.cons / 100));
      if (mins < 20) r = 6 + (r - 6) * .5;
      x.r = round1(clamp(r, 3.5, 10));
    }
  };
  finalize(h, a); finalize(a, h);
  const all = h.pl.concat(a.pl); const mom = all.reduce((b, x) => x.r > b.r ? x : b, all[0]);
  let winner = h.goals > a.goals ? H.club.id : a.goals > h.goals ? A.club.id : pens ? (pens[0] > pens[1] ? H.club.id : A.club.id) : null;
  if (f.agg) { const th = h.goals + f.agg[0], ta = a.goals + f.agg[1]; winner = pens ? (pens[0] > pens[1] ? H.club.id : A.club.id) : th > ta ? H.club.id : ta > th ? A.club.id : (f.awayGoals ? (f.agg[0] > a.goals ? H.club.id : A.club.id) : winner); }
  const packSt = (s, mins) => ({ sh: s.st.sh, sot: s.st.sot, xg: round1(s.st.xg), pos: Math.round(s.st.possSum / mins * 100), co: s.st.co, fo: s.st.fo, yc: s.st.yc, rc: s.st.rc });
  const packLn = s => s.pl.map((x, i) => [x.p.id, x.pos, x.min, Math.round(x.r * 10), x.g, x.a, x.sub ? 1 : 0, x.yc, x.rc, x.inj ? 1 : 0, G.settings.squadNumbers === false ? i + 1 : (x.p.num || 0)]);
  return {
    hg: h.goals, ag: a.goals, et, pens, winner, ev, att: ctx.att || 0,
    st: { h: packSt(h, total), a: packSt(a, total) }, ln: { h: packLn(h), a: packLn(a) }, mom: mom ? mom.p.id : null,
    form: { h: H.tac.formation, a: A.tac.formation }, _sides: { h, a }
  };
  }
}
/* half-time decisions: team talk (performance multiplier), mentality, substitutions */
const TALK_FX = {   // [leading, drawing, losing] multiplier change; demand depends on morale
  calm: [.02, .01, 0], encourage: [.005, .025, .025], praise: [.025, .01, -.015], demand: [-.02, .02, .04], none: [0, 0, 0]
};
function liveApply(side, dec, m, ev, maxSubs, sideKey) {
  if (dec.talk && TALK_FX[dec.talk]) {
    const i = dec.diff > 0 ? 0 : dec.diff === 0 ? 1 : 2; let fx = TALK_FX[dec.talk][i];
    if (dec.talk === "demand" && dec.morale < 55) fx = i === 0 ? -.03 : -.01;
    side.mult *= 1 + fx; dec.fx = fx;
  }
  if (dec.ment) side.tac = { ...side.tac, mentality: dec.ment };
  for (const s of dec.subs || []) {
    if (side.subs >= maxSubs) break;
    const out = side.pl.find(x => x.on && x.p.id === s.out); const inn = side.bench.find(p => p.id === s.in); if (!out || !inn) continue;
    side.bench.splice(side.bench.indexOf(inn), 1); out.on = false; out.to = m - 1;
    side.pl.push({ p: inn, pos: out.pos, cond: inn.cond, on: true, from: m - 1, to: null, r: 0, g: 0, a: 0, yc: 0, rc: 0, sh: 0, sot: 0, sv: 0, conc: 0, inj: false, sub: true });
    side.subs++; ev.push({ m: m - 1, t: "s", s: sideKey(side), p: inn.id, out: out.p.id, x: "half-time change" });
  }
  sideUnits(side);
}

