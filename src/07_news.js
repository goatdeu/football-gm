/* =====================================================================
   07 NEWS — league newspaper: match reports, transfers, coaches, seasons
   ===================================================================== */

function journalist(nat) {
  G.meta.journos = G.meta.journos || {};
  if (!G.meta.journos[nat]) G.meta.journos[nat] = Array.from({ length: 5 }, () => nameFor(localPool(nat)).join(" "));
  return pick(G.meta.journos[nat]);
}
function addNews(a) {
  const art = { id: nid("n"), d: G.cal.date, s: G.cal.season, sim: G.meta.simNo, imp: 2, clubs: [], players: [], body: [], tag: "League", ...a };
  if (art.nat && !G.nations[art.nat] && G.nations[String(art.nat).replace(/-f$/, "")]) art.nat = String(art.nat).replace(/-f$/, "");
  const cs = art.clubs.map(id => G.clubs[id]).filter(Boolean), ps = art.players.map(id => player(id)).filter(Boolean);
  if ((ps.length && ps.every(p => gOf(p) === "f")) || (!ps.length && cs.length && cs.every(c => gOf(c) === "f"))) { art.women = true; const sw = t => typeof t === "string" ? herify(t) : t && t.quote ? { ...t, quote: herify(t.quote) } : t; art.h = herify(art.h); if (art.dek) art.dek = herify(art.dek); art.body = art.body.map(sw); }
  if (!art.by) art.by = journalist(art.nat || Object.keys(G.nations)[0]);
  if (art.clubs.some(id => G.clubs[id] && G.clubs[id].human)) art.human = true;
  G.news.unshift(art);
  return art;
}
/* pronouns for stories about women's football */
function herify(t) { return String(t).replace(/\bhimself\b/g, "herself").replace(/\bHe\b/g, "She").replace(/\bhe\b/g, "she").replace(/\bHis\b/g, "Her").replace(/\bhis\b/g, "her").replace(/\bhim\b/g, "her").replace(/\bmen\b/g, "women").replace(/\bsons\b/g, "children").replace(/\bhangs up his boots\b/g, "hangs up her boots"); }
function pruneNews() { if (G.news.length > 1100) G.news.length = 1000; }
const cn = id => { const c = anyClub(id); return c ? c.name : "?"; };
const vary = arr => pick(arr);
function fill(t, v) { return t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ""); }
const minuteStr = m => m > 120 ? "120+" + (m - 120) : m > 90 && m <= 96 ? "90+" + (m - 90) : m > 90 ? (m) + "" : m + "";

const QUOTES = {
  Tactician: { W: ["We controlled the key zones. When the structure is right, the goals come.", "The plan worked. We knew where the space would be and we used it."], L: ["We lost the tactical battle today, and that's on me.", "Our distances were wrong between the lines. We'll fix it on the training pitch."], D: ["A draw is fair. Neither side found the key to unlock the other."] },
  Motivator: { W: ["What a group! They ran through walls for each other today.", "The spirit in that dressing room is special. You saw it out there."], L: ["We'll hurt tonight, and we'll come back stronger. I promise the fans that.", "Heads up. One bad day doesn't define this team."], D: ["We kept fighting until the last whistle. I'm proud of that."] },
  "Man-manager": { W: ["Every player gave me exactly what I asked for. Credit to all of them.", "I'm happy for the lads. They've worked so hard for this."], L: ["I won't single anyone out. We win together and we lose together.", "It's my job to pick them up now, and I will."], D: ["A point is a point. The boys deserve a rest now."] },
  Developer: { W: ["It's great to see the young players grow into a game like this.", "That's the reward for trusting the kids. They were brilliant."], L: ["It's part of the learning curve for a young side. They'll be better for it.", "We made some young mistakes. That's fine — that's how you learn."], D: ["Another valuable lesson for a young squad."] },
  Disciplinarian: { W: ["We did our jobs. That is the standard, nothing more.", "Professional. Organised. That's what I demand every week."], L: ["That was unacceptable. There will be consequences on the training ground.", "Some players forgot what we work on all week. That will not happen again."], D: ["Not good enough. We should have closed that game out."] },
  Pragmatist: { W: ["Three points. That's what matters, nobody remembers how.", "It wasn't pretty, but we'll take it and move on."], L: ["We move on. There's another game in a few days.", "Nothing to panic about. We'll analyse it and go again."], D: ["A point away from home is never a disaster."] },
  Philosopher: { W: ["This is the football we believe in. Brave, on the ball, together.", "When we play our way, we're a joy to watch."], L: ["I will never abandon our principles for one result.", "The idea is right. The execution will come."], D: ["We played the right way. The goals will follow."] },
  Maverick: { W: ["I told you we'd win. Nobody listened.", "You want a quote? We were better. Done."], L: ["The referee had a shocker. I'm not saying more.", "I'm not talking about this game. Next question."], D: ["Boring game. Even I fell asleep."] }
};
function coachQuote(c, outcome, f) {
  const hc = headCoach(c); if (!hc) return null;
  let q = vary((QUOTES[hc.per] || QUOTES.Pragmatist)[outcome]);
  if (f && f._gm && f._gm[c.id] && outcome !== "W" && chance(.6)) q = vary(["Some of today's decisions were not mine to make. I'll leave it there.", "Ask the people upstairs about the line-up.", "When I'm allowed to pick my own team, I'll answer for it."]);
  else if (c.human && c.coachRel < 30 && chance(.3)) q += " " + vary(["Whether I'm here to see it through is another question.", "I just want to be allowed to do my job."]);
  return { who: sname(hc), q };
}

/* ---------------- Match reports ---------------- */
function matchNarrative(f) {
  const r = f.res; const H = anyClub(f.h), A = anyClub(f.a);
  const goals = r.ev.filter(e => e.t === "g");
  const scorers = {}; for (const g of goals) scorers[g.p] = (scorers[g.p] || 0) + 1;
  const hat = Object.entries(scorers).find(([, n]) => n >= 3);
  let hs = 0, as = 0, trailedW = false, lastSwing = null;
  const W = r.winner;
  for (const g of goals) { if (g.s === "h") hs++; else as++; if (W === f.h && as > hs) trailedW = true; if (W === f.a && hs > as) trailedW = true; if (hs !== as) lastSwing = g; }
  const winGoal = W && !r.pens ? goals.filter(g => (g.s === "h") === (W === f.h)).slice(-1)[0] : null;
  const late = winGoal && winGoal.m >= 85 && Math.abs(r.hg - r.ag) === 1;
  const reds = r.ev.filter(e => e.t === "r");
  const wc = W ? anyClub(W) : null, lc = W ? anyClub(W === f.h ? f.a : f.h) : null;
  const tierW = wc ? divOf(wc).tier : 0, tierL = lc ? divOf(lc).tier : 0;
  const upset = W && ((lc.rep - wc.rep >= 14) || (f.comp === "C" && tierW > tierL));
  const derby = H.city === A.city ? "city" : H.group === A.group && H.nat === A.nat && f.comp === "L" && H.divId === A.divId && divOf(H).tier <= 1 ? "regional" : null;
  const margin = Math.abs(r.hg - r.ag), total = r.hg + r.ag;
  let score = 0, kind = "plain";
  if (hat) { kind = "hat"; score = 6; } else if (late) { kind = "late"; score = 5; } else if (trailedW) { kind = "comeback"; score = 5; } else if (upset) { kind = "upset"; score = 5; } else if (margin >= 4) { kind = "rout"; score = 4; } else if (r.pens) { kind = "pens"; score = 4; } else if (!W && total >= 6) { kind = "thriller"; score = 4; } else if (!W && total === 0) { kind = "stalemate"; score = 1; } else if (derby) { kind = "derby"; score = 4; }
  if (derby) score += 1; if (reds.length) score += 1; score += (2 - Math.min(2, divOf(H).tier));
  return { kind, score, hat, late, trailedW, upset, derby, reds, winGoal, W, wc, lc, margin, total, scorers };
}
function scoreline(f) { const r = f.res; return `${r.hg}–${r.ag}${r.et && !r.pens ? " aet" : ""}${r.pens ? ` (${r.pens[0]}–${r.pens[1]} pens)` : ""}`; }
function goalSentence(f) {
  const r = f.res; const goals = r.ev.filter(e => e.t === "g"); if (!goals.length) return "Neither goalkeeper was beaten.";
  const parts = []; let hs = 0, as = 0;
  goals.slice(0, 6).forEach((g, i) => {
    if (g.s === "h") hs++; else as++;
    const p = player(g.p); const a = g.as ? player(g.as) : null; const team = cn(g.s === "h" ? f.h : f.a);
    const how = g.x === "pen" ? " from the penalty spot" : g.x === "hdr" ? " with a header" : g.x === "long" ? " from distance" : g.x === "set" ? " from a set piece" : "";
    const setup = a ? `, set up by ${pname(a)}` : "";
    const lead = i === 0 ? `${pname(p)} opened the scoring for ${team} after ${minuteStr(g.m)} minutes${how}${setup}.` :
      hs === as ? `${pname(p)} levelled for ${team} on ${minuteStr(g.m)}${how}${setup}.` :
      `${pname(p)} made it ${hs}–${as} on ${minuteStr(g.m)}${how}${setup}.`;
    parts.push(lead);
  });
  if (goals.length > 6) parts.push(`${goals.length - 6} more goals followed in a wild finish.`);
  return parts.join(" ");
}
function writeMatchReport(f, nar) {
  const r = f.res; const H = anyClub(f.h), A = anyClub(f.a); const st = G.stadiums[H.stadiumId];
  nar = nar || matchNarrative(f);
  const W = nar.wc, L = nar.lc; const top = nar.hat ? player(nar.hat[0]) : null; const wg = nar.winGoal ? player(nar.winGoal.p) : null;
  const v = { H: H.name, A: A.name, W: W ? W.name : "", L: L ? L.name : "", S: top ? pname(top) : wg ? pname(wg) : "", score: scoreline(f), V: st ? st.name : H.city, city: H.city, cup: compName(f) };
  const T = {
    hat: ["{S} hat-trick sinks {L}", "{S} treble fires {W} past {L}", "Three for {S} as {W} beat {L}"],
    late: ["{S} strikes late as {W} edge {L}", "Late drama at {V}: {W} snatch it", "{W} leave it late to beat {L}"],
    comeback: ["{W} fight back to stun {L}", "From behind: {W} turn it around against {L}", "{L} throw it away as {W} rally"],
    upset: ["Shock at {V}: {W} topple {L}", "{W} upset the odds against {L}", "Giant-killing: {W} stun {L}"],
    rout: ["{W} run riot against {L}", "{L} humbled {score} by rampant {W}", "Masterclass: {W} put {L} to the sword"],
    pens: ["{W} hold their nerve in the shootout", "Penalties decide it: {W} edge {L}"],
    thriller: ["{H} and {A} share the spoils in a thriller", "Goals galore as {H} and {A} draw {score}"],
    stalemate: ["Stalemate between {H} and {A}", "Honours even in goalless meeting at {V}"],
    derby: ["{W} take the derby bragging rights", "Derby day belongs to {W}", "{H}–{A}: derby ends {score}"],
    plain: W ? ["{W} beat {L} {score}", "{W} too strong for {L}", "{S} settles it for {W}", "{W} see off {L}"] : ["{H} and {A} draw {score}", "Points shared at {V}"]
  };
  let kind = nar.kind; if (kind === "derby" && !W) kind = "plain";
  let h = fill(vary(T[kind] || T.plain), v);
  if (f.comp === "C" && W) { const cup = G.cups[f.cup]; h = f.rname === "Final" ? `${W.name} win the ${cup ? cup.name : "cup"}` : kind === "upset" ? h : vary([`${W.name} march on in the cup`, `Cup exit for ${L.name}`, `${W.name} beat ${L.name} to progress`]); }
  const day = D.day(f.date) === "Wed" ? "Wednesday" : "Saturday";
  const lede = W ? `${W.name} ${nar.margin >= 3 ? "swept aside" : nar.upset ? "stunned" : "beat"} ${L.name} ${scoreline(f)} ${f.h === W.id ? "at " + v.V : "away at " + v.V} on ${day}${r.att ? ", in front of " + r.att.toLocaleString("en-GB") + " spectators" : ""}.` : `${H.name} and ${A.name} drew ${scoreline(f)} at ${v.V} on ${day}${r.att ? " (" + r.att.toLocaleString("en-GB") + " spectators)" : ""}.`;
  const body = [lede, goalSentence(f)];
  const extra = [];
  for (const e of nar.reds) extra.push(`${pname(player(e.p))} was sent off on ${minuteStr(e.m)}${e.x === "2y" ? " after a second booking" : ""}, leaving ${cn(e.s === "h" ? f.h : f.a)} a man short.`);
  const ref = refOf(f.ref);
  for (const e of r.ev.filter(e => e.x2 || e.t === "d" || e.t === "np").slice(0, 2)) extra.push(`Referee ${ref ? rname(ref) : ""} will face questions: ${refCallText(e, f)}.`);
  for (const e of r.ev.filter(e => e.t === "pm").slice(0, 1)) extra.push(`${pname(player(e.p))} failed to convert a penalty on ${minuteStr(e.m)}.`);
  for (const e of r.ev.filter(e => e.t === "i").slice(0, 2)) extra.push(`${pname(player(e.p))} limped off injured on ${minuteStr(e.m)}.`);
  const mom = player(r.mom); if (mom) { const row = (r.ln.h.concat(r.ln.a)).find(x => x[0] === mom.id); extra.push(`${pname(mom)} was the standout performer${row ? ", rated " + (row[3] / 10).toFixed(1) : ""}.`); }
  if (extra.length) body.push(extra.join(" "));
  if (r.st && r.st.h) body.push(`${H.name} had ${r.st.h.pos}% of possession and ${r.st.h.sh} shots (${r.st.h.sot} on target, ${r.st.h.xg} xG) to ${A.name}'s ${r.st.a.sh} (${r.st.a.sot}, ${r.st.a.xg} xG).`);
  const qc = W ? (chance(.6) ? W : L) : (chance(.5) ? H : A);
  const outcome = !W ? "D" : qc === W ? "W" : "L";
  const q = coachQuote(qc, outcome, f); if (q) body.push({ quote: q.q, who: q.who + ", " + qc.name });
  if (f.comp === "L" && !f.po) { const t = standings(f.div); const rh = t.find(x => x.id === f.h), ra = t.find(x => x.id === f.a); if (rh && ra) body.push(`The result leaves ${H.name} ${ord(rh.pos)} on ${rh.pts} points, with ${A.name} ${ord(ra.pos)} on ${ra.pts}.`); }
  else if (f.comp === "C" && W && f.rname !== "Final") body.push(`${W.name} are through to the next round of the ${G.cups[f.cup] ? G.cups[f.cup].name : "cup"}.`);
  const players = Object.keys(nar.scorers); if (mom) players.push(mom.id);
  return addNews({ type: "match", tag: "Match", nat: H.nat, div: f.div || null, fix: f.id, clubs: [f.h, f.a], players, h, dek: `${H.name} ${scoreline(f)} ${A.name} · ${compName(f)}`, body, imp: Math.min(5, 1 + Math.round(nar.score / 2)) });
}

function newsForSlot(date, fx) {
  const comp = fx.filter(f => f.comp !== "F" && f.res);
  if (!comp.length) {
    for (const f of fx) if ((G.clubs[f.h].human || G.clubs[f.a].human) && f.res) addNews({ type: "friendly", tag: "Club", nat: G.clubs[f.h].nat, clubs: [f.h, f.a], h: `Friendly: ${cn(f.h)} ${f.res.hg}–${f.res.ag} ${cn(f.a)}`, body: [goalSentence(f)], imp: 1, fix: f.id });
    return;
  }
  const reported = new Set();
  for (const f of comp) if (G.clubs[f.h].human || G.clubs[f.a].human) { writeMatchReport(f); reported.add(f.id); }
  const byNat = {}; for (const f of comp) (byNat[G.clubs[f.h].nat] = byNat[G.clubs[f.h].nat] || []).push(f);
  for (const nat in byNat) {
    const list = byNat[nat].map(f => ({ f, n: matchNarrative(f) })).sort((a, b) => b.n.score - a.n.score);
    let feat = 0;
    for (const x of list) { if (feat >= 2) break; if (reported.has(x.f.id) || x.n.score < 4) continue; writeMatchReport(x.f, x.n); reported.add(x.f.id); feat++; }
    const byDiv = {}; for (const x of list) if (x.f.comp === "L") (byDiv[x.f.div] = byDiv[x.f.div] || []).push(x);
    for (const divId in byDiv) { const d = G.divisions[divId]; if (d.tier <= 1 || Object.keys(G.divisions).length <= 6) roundUp(d, byDiv[divId]); }
    const lower = Object.keys(byDiv).filter(id => G.divisions[id].tier > 1 && Object.keys(G.divisions).length > 6);
    if (lower.length) lowerRoundUp(nat, lower.map(id => byDiv[id]).flat());
    const cupList = list.filter(x => x.f.comp === "C");
    if (cupList.length) cupRoundUp(nat, cupList);
  }
}
function roundUp(d, items) {
  const t = standings(d.id); const leader = G.clubs[t[0].id]; const round = items[0].f.round;
  const big = items[0]; const bw = big.n.wc;
  const h = vary([`${leader.name} ${t[0].pts - t[1].pts >= 5 ? "stretch their lead" : "stay top"} as ${bw ? bw.name + " " + (big.n.kind === "upset" ? "cause a stir" : "impress") : "the points are shared"}`, `Matchday ${round}: ${bw ? bw.name + " steal the headlines" : "a day of draws"}`, `${d.name} round-up: ${leader.name} lead the way after ${round} rounds`]);
  const paras = items.slice(0, 5).map(x => { const f = x.f; const W = x.n.wc; const sc = player((Object.entries(x.n.scorers).sort((a, b) => b[1] - a[1])[0] || [])[0]); return W ? `${W.name} beat ${x.n.lc.name} ${scoreline(f)}${sc ? ", with " + pname(sc) + (x.n.scorers[sc.id] > 1 ? " scoring " + x.n.scorers[sc.id] : " on target") : ""}.` : `${cn(f.h)} and ${cn(f.a)} drew ${scoreline(f)}.`; });
  addNews({ type: "roundup", tag: "League", nat: d.nat, div: d.id, clubs: items.map(x => x.f.h).concat(items.map(x => x.f.a)).slice(0, 6), h, dek: `${d.name} · Matchday ${round}`, body: [paras.join(" "), { results: items.map(x => x.f.id) }, { table: d.id }], imp: d.tier === 0 ? 3 : 2 });
}
function lowerRoundUp(nat, items) {
  const best = items.sort((a, b) => b.n.score - a.n.score).slice(0, 5);
  const lines = best.map(x => `${cn(x.f.h)} ${scoreline(x.f)} ${cn(x.f.a)} (${G.divisions[x.f.div].name})`);
  addNews({ type: "roundup", tag: "League", nat, h: vary(["Around the lower leagues", "Lower-league round-up", "Elsewhere in the pyramid"]), dek: G.nations[nat].name + " · " + D.fmt(G.cal.date), body: ["The pick of the results from further down the pyramid: " + lines.join("; ") + "."], imp: 1 });
}
function cupRoundUp(nat, items) {
  const cup = G.cups[nat]; if (!cup) return; const rname = items[0].f.rname;
  const ups = items.filter(x => x.n.upset);
  const h = rname === "Final" ? `${items[0].n.wc ? items[0].n.wc.name : "?"} lift the ${cup.name}` : ups.length ? `${cup.name}: ${ups[0].n.wc.name} lead the giant-killers` : `${cup.name} ${rname.toLowerCase()} done`;
  if (rname === "Final") return;
  addNews({ type: "cup", tag: "Cup", nat, clubs: items.map(x => x.n.W).filter(Boolean).slice(0, 8), h, dek: cup.name + " · " + rname, body: [ups.length ? `Upsets: ${ups.map(x => `${x.n.wc.name} beat ${x.n.lc.name} ${scoreline(x.f)}`).join("; ")}.` : "No real shocks this round — the favourites mostly went through.", { results: items.map(x => x.f.id) }], imp: ups.length ? 3 : 2 });
}

/* ---------------- Transfers & contracts ---------------- */
function newsTransfer(p, seller, buyer, fee, type) {
  const d = divOf(buyer); const record = fee && fee >= Math.max(...G.transfersLog.filter(t => G.clubs[t.to] && G.clubs[t.to].nat === buyer.nat && t.pid !== p.id).map(t => t.fee), 0);
  const notable = fee >= 2e6 || p.ovr >= 72 || d.tier === 0 || buyer.human || (seller && seller.human);
  if (!notable && !(fee > 400000 && d.tier <= 1)) return;
  const a = age(p); const nat = NATIONALITIES[p.nat];
  const last = p.car[p.car.length - 1];
  const v = { P: pname(p), B: buyer.name, Sl: seller ? seller.name : "", fee: fmtMoney(fee) };
  let h;
  if (type === "free") h = fill(vary(["{B} snap up {P} on a free", "Free transfer: {P} joins {B}", "{B} move for out-of-contract {P}"]), v);
  else if (record && fee >= 5e6) h = fill(vary(["Record deal: {B} sign {P} for {fee}", "{B} break the bank for {P}"]), v);
  else if (fee >= 1e7) h = fill(vary(["{P} completes {fee} move to {B}", "{B} land {P} in {fee} deal"]), v);
  else h = fill(vary(["{P} joins {B} from {Sl}", "{B} sign {Sl}'s {P}", "{P} swaps {Sl} for {B}"]), v);
  const body = [
    `${buyer.name} have signed ${a}-year-old ${nat ? nat.adj : ""} ${posLong(p.pos).toLowerCase()} ${pname(p)}${seller ? " from " + seller.name : ""}${fee ? " for a reported " + fmtMoney(fee) : " on a free transfer"}. He has signed a contract until ${p.con.until}.`,
    last ? `Last season he made ${last.ap} appearances for ${last.cn}, scoring ${last.g} goals.` : `He arrives with ${p.tot.ap} career appearances and ${p.tot.g} goals.`
  ];
  const hc = headCoach(buyer); if (hc) body.push({ quote: vary([`${p.fn} brings exactly what we were missing. I'm delighted.`, `He's a player I've followed for a long time. Now he's ours.`, `We needed quality in that position and we got it.`, `He'll have to fight for his place like everyone else.`]), who: sname(hc) + ", " + buyer.name });
  if (seller && squadRank(p) <= 3) body.push(`${seller.name} supporters will be sorry to see him go.`);
  addNews({ type: "transfer", tag: "Transfers", nat: buyer.nat, clubs: [buyer.id].concat(seller ? [seller.id] : []), players: [p.id], h, dek: `${fee ? fmtMoney(fee) : "Free"} · ${seller ? seller.name + " → " : ""}${buyer.name}`, body, imp: fee >= 1e7 || record ? 4 : fee >= 2e6 ? 3 : 2 });
}
function posLong(pos) { return { GK: "Goalkeeper", RB: "Right-back", CB: "Centre-back", LB: "Left-back", DM: "Defensive midfielder", CM: "Central midfielder", RM: "Right midfielder", LM: "Left midfielder", AM: "Attacking midfielder", RW: "Right winger", LW: "Left winger", ST: "Striker" }[pos] || pos; }
function newsExtension(p, c) {
  if (p.ovr < 68 && !c.human) return;
  addNews({ type: "contract", tag: "Club", nat: c.nat, clubs: [c.id], players: [p.id], h: vary([`${pname(p)} commits future to ${c.name}`, `${c.name} tie down ${pname(p)} until ${p.con.until}`, `New deal for ${pname(p)}`]), body: [`${pname(p)} has signed a new contract with ${c.name} that runs until ${p.con.until}.`], imp: 2 });
}
function newsRelease(p, c) { addNews({ type: "contract", tag: "Club", nat: c.nat, clubs: [c.id], players: [p.id], h: `${c.name} release ${pname(p)}`, body: [`${c.name} have terminated the contract of ${pname(p)} by mutual consent. The ${age(p)}-year-old is now a free agent.`], imp: 2 }); }
function newsFreeAgents(list) { const nat = G.clubs[list[0].car.slice(-1)[0]?.c]?.nat || Object.keys(G.nations)[0]; addNews({ type: "contract", tag: "Transfers", nat, players: list.map(p => p.id), h: "The best players on the free-agent market", body: ["These players left their clubs when their contracts expired and are available without a fee: " + list.map(p => `${pname(p)} (${p.pos}, ${age(p)}, rated ${p.ovr})`).join("; ") + "."], imp: 3 }); }
function newsTransferRequest(p, c) { if (p.ovr < 65 && !c.human) return; addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], players: [p.id], h: vary([`${pname(p)} hands in transfer request`, `Unsettled ${pname(p)} wants out of ${c.name}`]), body: [`${pname(p)} has asked to leave ${c.name}. Sources close to the player point to a lack of playing time and a breakdown in communication.`], imp: 3 }); }

/* ---------------- Coaches & front office ---------------- */
function newsCoachHired(c, s) {
  const ex = s.exPlayerId ? player(s.exPlayerId) : null;
  addNews({ type: "coach", tag: "Coaching", nat: c.nat, clubs: [c.id], h: vary([`${c.name} appoint ${sname(s)}`, `${sname(s)} is the new ${c.name} coach`]), body: [`${c.name} have named ${sname(s)} as head coach. The ${age(s)}-year-old is known as a ${s.per.toLowerCase()} who favours a ${s.style.toLowerCase()} approach, usually in a ${s.formation}.`, ex ? `A former ${posLong(ex.pos).toLowerCase()}, he made ${ex.apps} appearances as a player.` : `He has ${plural(s.exp || 0, "season")} of coaching experience.`], imp: divOf(c).tier === 0 ? 3 : 2 });
}
function newsCoachLeaves(c, s, how) {
  const t = standingsCached(c.divId).find(r => r.id === c.id);
  addNews({ type: "coach", tag: "Coaching", nat: c.nat, clubs: [c.id], h: how === "poached" ? `${sname(s)} leaves ${c.name} for a bigger job` : how === "sacked" ? vary([`${c.name} sack ${sname(s)}`, `${sname(s)} dismissed by ${c.name}`]) : vary([`${sname(s)} quits ${c.name}`, `${sname(s)} resigns as ${c.name} coach`]), body: [how === "sacked" ? `${c.name} have parted company with head coach ${sname(s)}${t && t.p ? ", with the club " + ord(t.pos) + " in the table" : ""}.` : `${sname(s)} has resigned as head coach of ${c.name}. Those close to him speak of repeated interference from the front office.`], imp: divOf(c).tier === 0 ? 4 : 3 });
}
function newsCoachRift(c, hc) { if (G.news.slice(0, 40).some(n => n.type === "rift" && n.clubs.includes(c.id))) return; addNews({ type: "rift", tag: "Coaching", nat: c.nat, clubs: [c.id], h: vary([`Tension grows between ${sname(hc)} and the ${c.name} front office`, `Is the ${c.name} dressing room hearing two voices?`]), body: [`All is not well at ${c.name}. ${sname(hc)} is said to be frustrated with the level of interference from above, and insiders question how long the partnership can last.`], imp: 3 }); }
function newsCoachDefiance(c, hc, why) { addNews({ type: "rift", tag: "Coaching", nat: c.nat, clubs: [c.id], h: `${sname(hc)} goes his own way`, body: [`${why} The ${hc.per.toLowerCase()} made it clear he will not be told how to do his job.`], imp: 2 }); }
function newsBacking(c, hc) { addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], h: `${c.name} back ${sname(hc)}`, body: [`The ${c.name} front office has publicly given its full support to head coach ${sname(hc)}.`], imp: 2 }); }
function newsStatement(c, txt) { const gm = G.gms[c.human]; addNews({ type: "statement", tag: "Opinion", nat: c.nat, clubs: [c.id], h: `${c.name} GM speaks out`, dek: gm ? gm.name + ", General Manager" : "Club statement", body: [{ quote: txt, who: (gm ? gm.name : "The GM") + ", " + c.name }], imp: 3 }); }
function newsGMSacked(c, gm, role) { addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], h: `${c.name} dismiss ${role === "manager" ? "manager" : role === "gmmgr" ? "general manager and head coach" : "general manager"}${gm ? " " + gm.name : ""}`, body: [`The ${c.name} board has lost patience and relieved ${gm ? gm.name : "the general manager"} of his duties.`], imp: 4 }); }
function newsFanProtest(c) { if (G.news.slice(0, 30).some(n => n.type === "protest" && n.clubs.includes(c.id))) return; addNews({ type: "protest", tag: "Club", nat: c.nat, clubs: [c.id], h: vary([`${c.name} fans protest outside the stadium`, `Banners and boos: ${c.name} supporters turn`]), body: [`Several hundred ${c.name} supporters gathered to vent their anger at recent results and the direction of the club.`], imp: 3 }); }
function newsInjury(p, c) { addNews({ type: "injury", tag: "Club", nat: c.nat, clubs: [c.id], players: [p.id], h: `Blow for ${c.name}: ${pname(p)} out for ${Math.round(p.inj.days / 7)} weeks`, body: [`${c.name} will be without ${pname(p)} for around ${Math.round(p.inj.days / 7)} weeks after he suffered a ${p.inj.type.toLowerCase()}.`], imp: 2 }); }

/* ---------------- Milestones & life ---------------- */
function newsMilestone(p, c, label) { if (p.ovr < 62 && !c.human) return; addNews({ type: "milestone", tag: "Milestones", nat: c.nat, clubs: [c.id], players: [p.id], h: `${pname(p)} reaches ${label}`, body: [`${pname(p)} of ${c.name} brought up ${label} this week.`], imp: 1 }); }
function newsHatTrick(p, c, g) { if (divOf(c).tier > 1 && !c.human) return; addNews({ type: "milestone", tag: "Milestones", nat: c.nat, clubs: [c.id], players: [p.id], h: g >= 4 ? `${g} goals for ${pname(p)}!` : `Match ball for ${pname(p)}`, body: [`${pname(p)} scored ${g === 3 ? "a hat-trick" : g + " times"} for ${c.name}.`], imp: 1 }); }
function newsDebut(p, c, x) { if (!c.human && divOf(c).tier > 0 && !p.fatherId) return; const f = p.fatherId ? player(p.fatherId) : null; addNews({ type: "youth", tag: "Youth", nat: c.nat, clubs: [c.id], players: [p.id], h: f ? `Like father, like son: ${pname(p)} makes his debut` : `${age(p)}-year-old ${pname(p)} makes his ${c.name} debut`, body: [`${pname(p)} made his first senior appearance for ${c.name}${x.g ? " and marked it with a goal" : ""}.${f ? " His father " + pname(f) + " made " + (f.apps || f.tot?.ap || "many") + " appearances in his own career." : ""}`], imp: f ? 3 : 1 }); }
function newsRetirement(r, c, staff) {
  const legendClub = r.legend ? G.clubs[r.legend] : null;
  addNews({ type: "retire", tag: "Milestones", nat: r.nat && G.nations[r.nat] ? r.nat : (c ? c.nat : Object.keys(G.nations)[0]), clubs: c ? [c.id] : [], players: [], h: legendClub ? `${legendClub.name} legend ${r.fn} ${r.ln} retires` : vary([`${r.fn} ${r.ln} hangs up his boots`, `End of an era: ${r.fn} ${r.ln} retires`]), body: [`${r.fn} ${r.ln} has announced his retirement at the age of ${ageOn(r.born, G.cal.date)}. He finishes with ${r.apps} appearances and ${r.goals} goals across ${plural(r.clubs.length || 1, "club")}.`, staff ? `He is not leaving the game: ${sname(staff)} takes up a role as ${staff.role.toLowerCase()}${staff.clubId ? " at " + G.clubs[staff.clubId].name : " and is looking for his first club"}.` : ""].filter(Boolean), imp: r.peak >= 80 || legendClub ? 4 : 2 });
}
function newsSon(p, father, c) { addNews({ type: "youth", tag: "Youth", nat: c.nat, clubs: [c.id], players: [p.id], h: `Son of ${father.fn} ${father.ln} joins ${c.name} academy`, body: [`${pname(p)}, son of former ${posLong(father.pos).toLowerCase()} ${pname(father)}, has joined the ${c.name} academy at ${age(p)}. His father made ${father.apps || father.tot?.ap || "hundreds of"} appearances in his career.`], imp: 3 }); }
function newsWonderkid(p, c) { addNews({ type: "youth", tag: "Youth", nat: c.nat, clubs: [c.id], players: [p.id], h: `${c.name} academy unearths a gem`, body: [`Scouts across the country are talking about ${pname(p)}, a 15-year-old ${posLong(p.pos).toLowerCase()} who has just joined the ${c.name} academy.`], imp: 2 }); }

/* ---------------- Season ---------------- */
function newsChampion(c, d, table) { const r = table[0], second = table[1]; addNews({ type: "season", tag: "League", nat: d.nat, div: d.id, clubs: [c.id], h: d.tier === 0 ? `${c.name} are champions!` : `${c.name} win the ${d.name}`, body: [`${c.name} finish top of the ${d.name} with ${r.pts} points from ${r.p} games, ${r.pts - second.pts} ahead of ${G.clubs[second.id].name}.`, { table: d.id }], imp: d.tier === 0 ? 5 : 4 }); }
function newsPromotion(c, d) { addNews({ type: "season", tag: "League", nat: d.nat, div: d.id, clubs: [c.id], h: vary([`${c.name} promoted!`, `Up they go: ${c.name} win promotion`]), body: [`${c.name} will play one level higher next season after finishing ${ord(clubPos(c.id) || 1)} in the ${d.name}.`], imp: 3 }); }
function newsRelegation(c, d) { addNews({ type: "season", tag: "League", nat: d.nat, div: d.id, clubs: [c.id], h: vary([`${c.name} relegated`, `Heartbreak for ${c.name} as they go down`]), body: [`${c.name} drop out of the ${d.name}.`], imp: 3 }); }
function newsAwards(d, aw) {
  const P = id => player(id); const lines = [];
  if (P(aw.best)) lines.push(`Player of the Season: ${pname(P(aw.best))} (${cn(P(aw.best).clubId)})`);
  if (P(aw.scorer)) lines.push(`Top scorer: ${pname(P(aw.scorer))} (${cn(P(aw.scorer).clubId)}), ${aw.goals} goals`);
  if (P(aw.young)) lines.push(`Young Player of the Season: ${pname(P(aw.young))} (${cn(P(aw.young).clubId)})`);
  if (P(aw.gk)) lines.push(`Goalkeeper of the Season: ${pname(P(aw.gk))} (${cn(P(aw.gk).clubId)})`);
  if (aw.coach && G.staff[aw.coach]) lines.push(`Coach of the Season: ${sname(G.staff[aw.coach])} (${cn(aw.coachClub)})`);
  addNews({ type: "awards", tag: "League", nat: d.nat, div: d.id, players: [aw.best, aw.scorer, aw.young].filter(Boolean), h: `${d.name} awards: ${P(aw.best) ? pname(P(aw.best)) + " is Player of the Season" : "the season's best"}`, body: [lines.join("\n")], imp: d.tier === 0 ? 4 : 3 });
}
function newsCupWinner(cup, c) { const f = G.fixtures.filter(x => x.comp === "C" && x.cup === cup.nat && x.played).slice(-1)[0]; if (f) writeMatchReport(f); addNews({ type: "season", tag: "Cup", nat: cup.nat, clubs: [c.id], h: `${c.name} win the ${cup.name}`, body: [`${c.name} are the ${seasonLabel(cup.season)} ${cup.name} winners.`], imp: 4 }); }
function newsSeasonPreview() {
  for (const nat of Object.values(G.nations)) for (const tl of [nat.tiers, nat.wtiers || []]) {
    if (!tl[0]) continue; const d = G.divisions[tl[0].divisions[0]]; if (!d) continue;
    const fav = d.clubIds.map(id => G.clubs[id]).sort((a, b) => squadStrength(b.id) - squadStrength(a.id));
    const promoted = (G.history.seasons[0] ? Object.values(G.history.seasons[0].divisions) : []);
    addNews({ type: "preview", tag: "League", nat: nat.id, div: d.id, clubs: fav.slice(0, 3).map(c => c.id), h: `${seasonLabel(G.cal.season)} preview: can anyone stop ${fav[0].name}?`, body: [`The new ${d.name} season is here. On paper ${fav[0].name} have the strongest squad, with ${fav[1].name} and ${fav[2].name} expected to push them hard.`, `At the other end, ${fav[fav.length - 1].name} and ${fav[fav.length - 2].name} look short of quality and face a long season.`], imp: 4 });
  }
}
function newsWindow(state, which) { const nat = Object.keys(G.nations)[0]; if (state === "open") addNews({ type: "window", tag: "Transfers", nat, h: `The ${which} transfer window is open`, body: [which === "summer" ? "Clubs can register new signings until 31 August." : "Clubs have until 31 January to strengthen."], imp: 1 }); else { const n = G.transfersLog.filter(t => t.s === G.cal.season && t.fee).sort((a, b) => b.fee - a.fee).slice(0, 5); addNews({ type: "window", tag: "Transfers", nat, h: `Window closed: the ${which}'s biggest deals`, body: [n.length ? n.map(t => `${t.name}: ${t.fromName} → ${t.toName}, ${fmtMoney(t.fee)}`).join("\n") : "A quiet window with no big-money moves."], imp: 3 }); } }

