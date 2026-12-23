/* 06s WORLD (v18) — club vision, dressing room & promises, player talks, press conferences */

/* ============ CLUB VISION ============
   Every club has two or three long-term wishes for three seasons. They are judged every
   week (board confidence) and at the end of the season (prestige). In manager mode the
   money wishes are the computer GM's job and don't count against you. */
const VISIONS = {
  youth: { label: "Give young players a chance", desc: "Players aged 21 or younger get at least {t}% of the league minutes.", pitch: true },
  attack: { label: "Play attacking football", desc: "Score at least {t} goals per league game.", pitch: true },
  defend: { label: "Be hard to beat", desc: "Concede no more than {t} goals per league game.", pitch: true },
  local: { label: "Build around players from our own country", desc: "Players from our country get at least {t}% of the league minutes.", pitch: true },
  wages: { label: "Keep the wage bill under control", desc: "Stay within the wage budget.", fo: true },
  profit: { label: "Don't spend more than we earn on transfers", desc: "Finish the season with a transfer balance of zero or better.", fo: true },
  crowd: { label: "Fill the stadium", desc: "Average league attendance of at least {t}% of capacity.", fo: true }
};
function visionOf(c) {
  const S = G.cal.season;
  if (c.vision && S - c.vision.from < 3) return c.vision;
  const h = k => (hashStr(c.id + k + S) % 100) / 100;
  const d = divOf(c); const n = d.clubIds.length; const ranked = d.clubIds.map(id => G.clubs[id]).sort((a, b) => b.rep - a.rep); const rk = ranked.indexOf(c) / Math.max(1, n - 1);  // 0 = biggest
  const wP = { youth: 1 + (c.fac.youth || 3) / 3 + (c.rep < 55 ? 1.5 : 0), attack: 1 + (1 - rk) * 3, defend: 1 + rk * 2.5, local: .6 + (h("loc") < .25 ? 4 : 0) };
  const wF = { wages: 1.5 + rk * 2, profit: .8 + rk * 2.5, crowd: 1.2 + (c.mood < 50 ? 1 : 0) };
  const pickW = (w, k) => { const ks = Object.keys(w); let t = ks.reduce((s, x) => s + w[x], 0) * h(k); for (const x of ks) { t -= w[x]; if (t <= 0) return x; } return ks[0]; };
  const a = pickW(wP, "a"); delete wP[a]; if (a === "attack") delete wP.defend; if (a === "defend") delete wP.attack;
  const b = pickW(wP, "b"); const f = pickW(wF, "f");
  const tgt = k => k === "youth" ? (c.fac.youth >= 7 ? 15 : 10) : k === "attack" ? round1(1.25 + (1 - rk) * .6) : k === "defend" ? round1(1.75 - (1 - rk) * .6) : k === "local" ? 50 : k === "crowd" ? 75 : 0;
  c.vision = { from: S, items: [a, b, f].map(k => ({ k, t: tgt(k) })) };
  return c.vision;
}
const visionText = (it) => VISIONS[it.k].desc.replace("{t}", it.t);
function visionCounts(c, it) { return !(mgrOnly(c) && VISIONS[it.k].fo); }
/* how is the club doing on one wish? ok: true/false, or null when it is too early to tell */
function visionStatus(c, it) {
  const row = standingsCached(c.divId).find(r => r.id === c.id); const games = row ? row.p : 0;
  const mins = () => { let all = 0, sel = 0; for (const p of Object.values(G.players)) { if (p.clubId !== c.id || !p.st || !p.st.L) continue; const m = p.st.L.mi || 0; all += m; if (it.k === "youth" ? age(p) <= 21 : ntNatOf(p.nat) === hnat(c) || p.nat === c.nat) sel += m; } return all ? sel / all * 100 : 0; };
  let v = 0, ok = null, show = "";
  switch (it.k) {
    case "youth": case "local": v = mins(); show = Math.round(v) + "%"; if (games >= 5) ok = v >= it.t; break;
    case "attack": v = games ? row.gf / games : 0; show = round1(v) + ""; if (games >= 5) ok = v >= it.t; break;
    case "defend": v = games ? row.ga / games : 0; show = round1(v) + ""; if (games >= 5) ok = v <= it.t; break;
    case "wages": v = wageBill(c.id); show = fmtWage(v); ok = v <= c.budget.wage * 1.02; break;
    case "profit": v = (c.fin.inc.transfers || 0) - (c.fin.exp.transfers || 0); show = fmtMoney(v); ok = D.m(G.cal.date) >= 9 || D.m(G.cal.date) <= 6 ? v >= 0 : null; break;
    case "crowd": { const at = (c.attHist || []).filter(a => a.comp === "L" || !a.comp).slice(-10); v = at.length ? at.reduce((s, a) => s + a.att / Math.max(1, a.cap), 0) / at.length * 100 : 0; show = Math.round(v) + "%"; if (at.length >= 3) ok = v >= it.t; break; }
  }
  return { v, ok, show };
}
function visionWeekly(c) {
  if (G.cal.phase === "postseason") return; const V = visionOf(c); let d = 0;
  for (const it of V.items) { if (!visionCounts(c, it)) continue; const s = visionStatus(c, it); if (s.ok === true) d += .1; else if (s.ok === false) d -= .08; }
  c.board = clamp(c.board + d, 0, 100);
}
function visionSeasonEnd(c, g) {
  const V = visionOf(c); const L = levelF(c);
  for (const it of V.items) { if (!visionCounts(c, it)) continue; const s = visionStatus(c, it); if (s.ok == null) continue;
    c.board = clamp(c.board + (s.ok ? 3 : -3), 0, 100); if (g) prestigeAdd(g, (s.ok ? 4 : -4) * L, (s.ok ? "Vision fulfilled: " : "Vision missed: ") + VISIONS[it.k].label); }
}

/* ============ DRESSING ROOM ============ */
const yearsAt = p => p.lastMove ? D.diff(p.lastMove, G.cal.date) / 365 : Math.max(0, age(p) - 19) / 2;
function influence(p) { return p.a.leadership * .5 + Math.min(Math.max(0, age(p) - 17), 15) * 2 + Math.min(yearsAt(p), 8) * 3 + p.ovr * .3 + Math.min(p.caps || 0, 60) * .15 + (p.per.prof - 50) * .1; }
function ensureCaptain(c) {
  const first = clubPlayers(c.id, "first").filter(p => !p.loan || p.loan.to === c.id);
  if (!first.length) return;
  const by = first.slice().sort((a, b) => influence(b) - influence(a));
  if (!c.captain || !first.some(p => p.id === c.captain)) c.captain = by[0].id;
  if (!c.vice || c.vice === c.captain || !first.some(p => p.id === c.vice)) c.vice = (by.find(p => p.id !== c.captain) || {}).id || null;
}
function leadersOf(c) {
  ensureCaptain(c); const first = clubPlayers(c.id, "first");
  const top = first.filter(p => p.id !== c.captain).sort((a, b) => influence(b) - influence(a)).slice(0, 2);
  return [G.players[c.captain], ...top].filter(Boolean);
}
function dressingRoom(c) {
  const L = leadersOf(c); const mood = L.length ? L.reduce((s, p) => s + p.morale, 0) / L.length : 60;
  const broken = (c.broken || []).filter(b => G.meta.simNo - b.sim < 20).length;
  return { leaders: L, mood, broken, captain: G.players[c.captain] || null, vice: G.players[c.vice] || null };
}
function setCaptain(c, p, vice) {
  ensureCaptain(c); const key = vice ? "vice" : "captain"; const old = G.players[c[key]];
  if (old && old.id !== p.id) { old.morale = clamp(old.morale - (vice ? 5 : 12), 0, 100); }
  if (!vice && c.vice === p.id) c.vice = old ? old.id : null;
  if (vice && c.captain === p.id) return;
  c[key] = p.id; p.morale = clamp(p.morale + (vice ? 4 : 8), 0, 100); markDirty();
}

/* ============ PROMISES & PLAYER TALKS ============ */
const PROMISE_LABEL = { playtime: "More playing time", contract: "A new contract", stay: "No sale this window" };
function clubMatchesSince(cid, d0) { return G.fixtures.filter(f => f.played && f.comp !== "F" && f.comp !== "N" && f.date > d0 && f.date <= G.cal.date && (f.h === cid || f.a === cid)).length; }
const minsOf = p => (p.st ? (p.st.L.mi || 0) + (p.st.C.mi || 0) : 0);
function makePromise(c, p, t) {
  p.promise = { t, cid: c.id, d0: G.cal.date, due: D.add(G.cal.date, t === "stay" ? 70 : 56), mi0: minsOf(p), until0: p.con ? p.con.until : 0, sim: G.meta.simNo };
  p.morale = clamp(p.morale + (t === "playtime" ? 8 : t === "contract" ? 10 : 6), 0, 100); if (t !== "playtime") p.wantsOut = false; markDirty();
}
function promiseCheck(c, p) {
  const P = p.promise; if (!P || P.cid !== c.id) { if (P && P.cid !== c.id) p.promise = null; return; }
  let kept = null;
  if (P.t === "playtime") { if (G.cal.date >= P.due) { const n = clubMatchesSince(c.id, P.d0); kept = n === 0 || (minsOf(p) - P.mi0) >= n * 90 * .4; } }
  else if (P.t === "contract") { if (p.con && p.con.until > P.until0) kept = true; else if (G.cal.date >= P.due) kept = false; }
  else if (P.t === "stay") { if (p.clubId !== c.id) kept = false; else if (G.cal.date >= P.due) kept = true; }
  if (kept == null) return;
  p.promise = null;
  if (kept) { p.morale = clamp(p.morale + 10, 0, 100); inboxAdd(c.id, pname(p), "Promise kept", `${pname(p)} appreciates that you kept your word (${PROMISE_LABEL[P.t].toLowerCase()}).`, "coach", { kind: "player", id: p.id }); }
  else {
    p.morale = clamp(p.morale - 25, 0, 100); if (p.morale < 40) p.wantsOut = true;
    (c.broken = c.broken || []).push({ sim: G.meta.simNo, pid: p.id }); if (c.broken.length > 12) c.broken.shift();
    for (const l of leadersOf(c)) if (l.id !== p.id) l.morale = clamp(l.morale - 4, 0, 100);
    inboxAdd(c.id, pname(p), "Promise broken", `${pname(p)} feels let down: you promised him ${PROMISE_LABEL[P.t].toLowerCase()} and didn't deliver. The dressing room has noticed.`, "coach", { kind: "player", id: p.id });
  }
}
/* talk options for one player — each returns { ok, msg } */
function talkOptions(c, p) {
  const st = p.con ? p.con.status : "rotation"; const o = [];
  o.push(["praise", "Praise his form"], ["criticise", "Criticise his form"]);
  if (!p.promise && st !== "key" && p.squad === "first") o.push(["playtime", "Promise more playing time"]);
  if (!p.promise && !mgrOnly(c) && p.con && contractYears(p) <= 2) o.push(["contract", "Promise him a new contract"]);
  if (!p.promise && (p.wantsOut || p.listed)) o.push(["stay", "Promise he won't be sold this window"]);
  if (p.wantsOut) o.push(["future", "Talk about his future"]);
  return o;
}
function doTalk(c, p, k) {
  p.talkSim = G.meta.simNo; const f = p.form || 6.5; const prof = p.per.prof, temp = p.per.temp; let msg, d = 0;
  if (k === "praise") { if (f >= 6.8) { d = 6; msg = "He's delighted — the praise gives him a lift."; } else if (f >= 6.3) { d = 2; msg = "He appreciates the kind words."; } else { d = -2; msg = "He knows he hasn't played well and the praise sounds hollow."; } }
  else if (k === "criticise") { if (f < 6.3) { d = prof > 60 ? 2 : temp < 40 ? -9 : -4; msg = prof > 60 ? "He takes it on board and promises to work harder." : temp < 40 ? "He reacts angrily and storms out." : "He accepts it, but he isn't happy."; if (prof > 60) p.form = round1(Math.min(7.5, f + .2)); } else { d = -10; msg = "He's furious — he thinks he's been playing well."; } }
  else if (k === "future") { const ok = chance(.35 + (dressingRoom(c).mood - 50) / 150 + p.per.loy / 300); if (ok) { d = 8; p.wantsOut = p.morale + d > 45 ? false : p.wantsOut; msg = "The talk helps. He's willing to give it another go."; } else { d = -3; msg = "His mind is made up. He still wants to leave."; } }
  else { makePromise(c, p, k); return { ok: true, msg: "He's happy with your promise. Make sure you keep it." }; }
  p.morale = clamp(p.morale + d, 0, 100); markDirty(); return { ok: d >= 0, msg };
}
const canTalk = p => !p.talkSim || G.meta.simNo - p.talkSim >= 8;
/* weekly: promises, captain, unhappy players asking for a chat */
function dressingWeekly(c) {
  ensureCaptain(c);
  for (const p of clubPlayers(c.id)) if (p.promise) promiseCheck(c, p);
  for (const p of Object.values(G.players)) if (p.promise && p.promise.cid === c.id && p.clubId !== c.id) promiseCheck(c, p);
  for (const p of clubPlayers(c.id, "first")) if ((p.wantsOut || p.morale < 30) && !p.askedTalk && canTalk(p) && chance(.25)) { p.askedTalk = G.meta.simNo; inboxAdd(c.id, pname(p), pname(p) + " wants to talk", `${pname(p)} has knocked on your door. He isn't happy (morale ${Math.round(p.morale)}) and would like a word. Open his profile and talk to him.`, "coach", { kind: "player", id: p.id }); }
  for (const p of clubPlayers(c.id)) if (p.askedTalk && G.meta.simNo - p.askedTalk > 16) p.askedTalk = 0;
}

/* ============ PRESS CONFERENCES ============ */
const pressOn = c => c.human && (c.pressBy || "me") === "me" && G.settings.press !== false;
function pressMake(c, kind, f, res) {
  if (!c.human || gOf(c) === "f") return; const home = f.h === c.id; const opp = anyClub(home ? f.a : f.h); if (!opp) return;
  const coach = playerCoaches(c); const qs = []; const add = (id, q, opts) => qs.push({ id, q, opts });
  const strong = (opp.rep || 50) > c.rep + 8, weak = (opp.rep || 50) < c.rep - 8; const form = c.form.slice(-5); const losing = form.filter(x => x === "L").length >= 3;
  const xi = clubPlayers(c.id, "first").filter(p => !p.inj); const star = xi.slice().sort((a, b) => (b.form || 6) - (a.form || 6))[0];
  const derby = opp.city && opp.city === c.city;
  if (kind === "pre") {
    add("rate", `How do you rate ${opp.name}'s chances?`, [["respect", "They're a quality side — we need our best."], ["fav", "We're the favourites and we'll show it."], ["none", "I only talk about my own team."]]);
    if (derby || (f.comp === "C" && f.round >= 3) || (f.ko && f.comp === "E")) add("fans", "What does this match mean for the supporters?", [["all", "Everything. We'll give them everything we have."], ["calm", "It's another game. We stay calm."]]);
    else if (losing) add("pressure", "After recent results — are you feeling the pressure?", [["confident", "I'm confident we'll turn it around."], ["players", "The players have to step up."], ["me", "I take full responsibility."]]);
    if (star && (star.form || 6) >= 7) add("star", `${pname(star)} is in great form. Can he keep it up?`, [["praise", "He's been outstanding."], ["team", "It's a team effort, not one player."], ["more", "He can still do better."]]);
    if (!coach && inWindow(G.cal.date)) add("sign", "Can the fans expect new signings?", [["working", "We're working on it."], ["happy", "I'm happy with the squad we have."], ["none", "Nothing to announce."]]);
  } else {
    const gf = home ? res.hg : res.ag, ga = home ? res.ag : res.hg; const won = res.winner === c.id, lost = res.winner && res.winner !== c.id;
    const mom = res.mom && G.players[res.mom] && G.players[res.mom].clubId === c.id ? G.players[res.mom] : null;
    if (won) add("won", `A ${gf - ga >= 3 ? "big " : ""}win against ${opp.name}. What made the difference?`, [["team", "The whole team was brilliant."], ...(mom ? [["mom", `${pname(mom)} was outstanding.`]] : []), ["luck", "We rode our luck today."]]);
    else if (lost) add("lost", `A disappointing ${ga - gf >= 3 ? "defeat" : "result"}. What went wrong?`, [["ref", "Some refereeing decisions went against us."], ["players", "The players weren't good enough."], ["me", "That's on me. I got it wrong."]]);
    else add("draw", "Is a draw a fair result?", [["more", "We deserved more."], ["point", "We'll take the point."], ["poor", "We were poor today."]]);
    const row = standingsCached(c.divId).find(r => r.id === c.id);
    if (row && row.p >= 8 && row.pos <= 2 && f.comp === "L") add("title", "Can you win the league?", [["game", "We take it one game at a time."], ["yes", "Yes — we're going for it!"]]);
  }
  if (qs.length < 2) return;
  c.pressQ = (c.pressQ || []).filter(x => x.kind !== kind);
  c.pressQ.push({ id: nid("pr"), kind, fid: f.id, opp: opp.id, qs: qs.slice(0, 3), done: {}, star: star ? star.id : null, mom: res && res.mom || null });
  markDirty();
}
/* effects of one answer; returns a short note for the UI */
function pressAnswer(c, P, q, a) {
  P.done[q.id] = a; const team = d => { for (const p of clubPlayers(c.id, "first")) p.morale = clamp(p.morale + d, 0, 100); };
  const pl = (id, d) => { const p = G.players[id]; if (p) p.morale = clamp(p.morale + d, 0, 100); };
  const board = d => c.board = clamp(c.board + d, 0, 100), fans = d => c.mood = clamp(c.mood + d, 0, 100), media = d => c.media = clamp((c.media || 50) + d, 0, 100);
  const k = q.id + ":" + a; let quote = null;
  switch (k) {
    case "rate:respect": team(1); break;
    case "rate:fav": team(2); fans(2); c.mind = { fid: P.fid, v: (G.clubs[P.opp] || {}).rep > c.rep ? -.015 : .01 }; quote = "We're the favourites and we'll show it."; break;
    case "rate:none": media(-2); break;
    case "fans:all": fans(4); team(1); quote = "This match means everything. We'll give the fans everything we have."; break;
    case "fans:calm": fans(-1); team(2); break;
    case "pressure:confident": board(1); fans(1); break;
    case "pressure:players": team(-3); board(1); quote = "The players have to step up."; break;
    case "pressure:me": team(2); board(-1); fans(2); break;
    case "star:praise": pl(P.star, 5); break;
    case "star:team": team(1); pl(P.star, -1); break;
    case "star:more": { const p = G.players[P.star]; pl(P.star, p && p.per.prof > 60 ? 2 : -4); break; }
    case "sign:working": fans(2); break;
    case "sign:happy": team(2); fans(-1); break;
    case "sign:none": media(-1); break;
    case "won:team": team(2); break;
    case "won:mom": pl(P.mom, 5); team(.5); break;
    case "won:luck": team(-1); fans(-1); media(1); break;
    case "lost:ref": team(1); media(-3); if (chance(.15)) { const fine = niceRound(5000 * MX()); c.cash -= fine; ledger(c, "exp", "fines", fine); inboxAdd(c.id, "Football association", "Fined for comments", `The FA has fined the club ${fmtMoney(fine)} for criticism of the referee.`, "board"); } quote = "Some refereeing decisions went against us."; break;
    case "lost:players": team(-4); board(1); quote = "The players weren't good enough today."; break;
    case "lost:me": team(2); board(-1); fans(1); break;
    case "draw:more": team(1); break;
    case "draw:point": break;
    case "draw:poor": team(-2); board(.5); break;
    case "title:game": team(1); break;
    case "title:yes": fans(4); team(2); board(1); quote = "Yes — we're going for the title!"; break;
  }
  if (quote) { const g = gmOf(c); addNews({ type: "quote", tag: "Press", nat: c.nat, clubs: [c.id], imp: 1, h: `${g ? g.name : c.name}: "${quote}"`, body: [`Speaking to the press${P.kind === "pre" ? " before the match against " : " after the match against "}${(anyClub(P.opp) || {}).name || ""}, ${g ? g.name : "the " + c.name + " boss"} said: "${quote}"`] }); }
  markDirty();
}
/* unanswered press conferences: the assistant goes instead (a little less popular with the media) */
function pressTick() { for (const c of Object.values(G.clubs)) if (c.pressQ && c.pressQ.length) { const open = c.pressQ.filter(x => Object.keys(x.done).length < x.qs.length).length; c.media = clamp((c.media || 50) - .5 * open, 0, 100); c.pressQ = []; markDirty(); } }
/* decide whether a press conference is called: always for big games, otherwise now and then */
function pressMaybe(c, kind, f, res) {
  if (!c.human || !pressOn(c)) return; const opp = anyClub(f.h === c.id ? f.a : f.h); if (!opp || f.comp === "F" || f.comp === "N") return;
  let big = (opp.city && opp.city === c.city) || (f.comp === "C" && f.round >= 3) || f.comp === "E";
  if (res) { const gd = (f.h === c.id ? 1 : -1) * (res.hg - res.ag); big = big || Math.abs(gd) >= 3 || (res.winner === c.id && (opp.rep || 50) > c.rep + 10); }
  if (big || chance(kind === "pre" ? .35 : .4)) pressMake(c, kind, f, res);
}
/* after a sim: a pre-match conference for the next match */
function pressPreTick() { for (const c of Object.values(G.clubs)) { if (!c.human) continue; const f = fixtureInSlot(c.id, G.cal.date); if (f && !f.played) pressMaybe(c, "pre", f, null); } }

/* ============ MANAGER CAROUSEL ============
   AI clubs that sack their coach keep the job open for a few weeks (caretaker in charge),
   so a human can apply. Then they appoint the candidate they had in mind — sometimes a
   successful coach poached from a smaller club, which opens the next vacancy. */
function carouselLog(t, c, s, extra) { G.carousel = G.carousel || []; G.carousel.unshift({ d: G.cal.date, t, cid: c.id, cn: c.name, sid: s ? s.id : null, sn: s ? sname(s) : "", x: extra || null }); if (G.carousel.length > 80) G.carousel.length = 80; }
const recOf = s => s.rec = s.rec || { w: 0, d: 0, l: 0, tr: [] };
function coachRecord(c, outcome) { const hc = headCoach(c); if (!hc || hc.human || hc.caretaker) return; const r = recOf(hc); r[outcome === "W" ? "w" : outcome === "D" ? "d" : "l"]++; if (hc.since == null) hc.since = G.cal.date; }
function coachRep(s) { const r = recOf(s); const n = r.w + r.d + r.l; return hcRating(s) * .7 + (n ? (r.w / n - .35) * 40 : 0) + r.tr.length * 6; }
function vacancyOpen(c, reason) {
  coachLeaves(c);
  const pool = freeStaff().filter(s => s.role === "Head coach" || (s.role === "Assistant coach" && hcRating(s) > 45)).sort((a, b) => coachRep(b) - coachRep(a));
  const rival = pool[rnd(0, Math.min(2, pool.length - 1))] || null;
  c.vacancy = { since: G.cal.date, until: D.add(G.cal.date, rnd(14, 35)), rival: rival ? rival.id : null, reason: reason || "sacked" };
  markDirty();
}
const vacancyDue = c => !c.vacancy || G.cal.date >= c.vacancy.until;
/* appoint a coach (AI decision); poaching costs compensation and opens a vacancy elsewhere */
function aiAppoint(c, s) {
  const from = s.clubId && G.clubs[s.clubId];
  if (from) { const comp = niceRound(staffDemand(s, c, "Head coach") * 26); c.cash -= comp; ledger(c, "exp", "staff", comp); from.cash += comp; ledger(from, "inc", "staff", comp); setStaffClub(s, null); newsCoachLeaves(from, s, "poached"); carouselLog("poach", from, s, c.name); vacancyOpen(from, "poached"); }
  for (const x of clubStaff(c.id, "Head coach")) if (x !== s) { x.role = "Assistant coach"; x.caretaker = false; }
  s.role = "Head coach"; s.caretaker = false; setStaffClub(s, c.id); s.con = { wage: staffDemand(s, c, "Head coach"), until: G.cal.season + rnd(1, 3) }; s.since = G.cal.date; s.rec = s.rec || { w: 0, d: 0, l: 0, tr: [] };
  (s.clubs = s.clubs || []).push({ id: c.id, name: c.name, from: G.cal.date });
  c._cf = null; c.coachRel = 62; c.vacancy = null; newsCoachHired(c, s); carouselLog("hire", c, s); markDirty();
}
function aiFillVacancy(c) {
  if (c.human) { c.vacancy = null; return; }
  const V = c.vacancy || {}; let s = V.rival && G.staff[V.rival] && !G.staff[V.rival].clubId ? G.staff[V.rival] : null;
  if (!s && chance(.3)) s = Object.values(G.staff).filter(x => x.role === "Head coach" && x.clubId && !x.caretaker && G.clubs[x.clubId] && !G.clubs[x.clubId].human && G.clubs[x.clubId].nat === c.nat && G.clubs[x.clubId].rep < c.rep - 8 && coachRep(x) > 55).sort((a, b) => coachRep(b) - coachRep(a))[0] || null;
  if (!s) s = freeStaff().filter(x => x.role === "Head coach" || (x.role === "Assistant coach" && hcRating(x) > 45)).sort((a, b) => coachRep(b) - coachRep(a))[0] || null;
  if (s) aiAppoint(c, s); else c.vacancy = null;
}
/* summer: boards that missed their targets clear out the coach */
function carouselSeasonEnd() {
  const S = G.cal.season;
  for (const c of Object.values(G.clubs)) {
    const hc = headCoach(c); if (!hc || hc.human) continue;
    const row = standingsCached(c.divId).find(r => r.id === c.id); if (!row) continue;
    if (row.pos === 1) recOf(hc).tr.push({ s: S, name: divOf(c).name, club: c.name });
    for (const k in G.cups) { const cu = G.cups[k]; if (cu && cu.winner === c.id && cu.season === S) recOf(hc).tr.push({ s: S, name: cu.name, club: c.name }); }
    if (c.human || hc.caretaker) continue;
    const gap = row.pos - (c.objectives ? c.objectives.target : 10);
    if (gap >= 4 && c.board < 45 && chance(.45)) { setStaffClub(hc, null); hc.con = null; hc.hist.push({ s: S, txt: "Sacked by " + c.name }); newsCoachLeaves(c, hc, "sacked"); carouselLog("sack", c, hc); vacancyOpen(c, "sacked"); }
  }
}

/* ============ JOB INTERVIEWS ============ */
function interviewQuestions(g, c) {
  const V = visionOf(c).items.map(i => i.k); const o = c.objectives || { type: "tophalf" }; const role = roleOf(g); const qs = [];
  const amb = { title: "a", promotion: "a", top: "p", tophalf: "p", survive: "s" }[o.type] || "p";
  qs.push({ id: "amb", q: `What are your ambitions for ${c.name}?`, opts: [["a", "Challenge for the top straight away."], ["p", "Steady progress, step by step."], ["s", "Stability first — then we build."]], best: amb });
  qs.push({ id: "style", q: "How do you want your team to play?", opts: [["att", "Attacking, entertaining football."], ["pos", "Patient, possession football."], ["def", "Solid and hard to beat."]], best: V.includes("attack") ? "att" : V.includes("defend") ? "def" : null });
  qs.push({ id: "youth", q: "Would you give our young players a chance?", opts: [["yes", "Absolutely — the academy is our future."], ["ifgood", "If they're good enough, they'll play."], ["exp", "To win now I need experienced players."]], best: V.includes("youth") ? "yes" : "ifgood" });
  if (role === "manager") { const per = foOf(c).per; qs.push({ id: "gm", q: `How would you work with our general manager, ${foName(c)}?`, opts: [["close", "Closely — we decide together."], ["say", "I want the final say on signings."], ["split", "He handles the money, I handle the team."]], best: per === "Supportive" ? "close" : per === "Thrifty" || per === "Shrewd" ? "split" : "close" }); }
  else qs.push({ id: "money", q: "How would you handle the club's finances?", opts: [["invest", "Invest to grow — you have to spend to win."], ["bal", "Balanced — spend what we earn."], ["sell", "Sell before we buy."]], best: V.includes("profit") || V.includes("wages") ? (V.includes("profit") ? "sell" : "bal") : c.rep > 70 ? "invest" : "bal" });
  return qs;
}
function interviewScore(I) { let s = 0; for (const q of I.qs) { const a = I.ans[q.id]; if (!a) continue; if (q.best == null) s += .5; else if (a === q.best) s += 1; else if ((q.id === "amb" && a === "a" && q.best === "s") || (q.id === "youth" && a === "exp" && q.best === "yes") || (q.id === "gm" && a === "say")) s -= .5; } return s; }
/* the verdict: you against the board's other candidate */
function interviewVerdict(g, c, I) {
  const sc = interviewScore(I); const n = I.qs.length;
  const you = (g.prestige ? clubWants(g, c) * 2.2 : 1.6) + sc / n * 2.4;
  const rv = c.vacancy && c.vacancy.rival && G.staff[c.vacancy.rival] && !G.staff[c.vacancy.rival].clubId ? G.staff[c.vacancy.rival] : null;
  const rivalScore = rv ? clamp((coachRep(rv) - 35) / 14, .8, 3.6) : 1.2 + rndf(0, .8);
  const pass = I.noFail || you + rndf(-.35, .35) >= rivalScore;
  return { pass, score: sc, of: n, rival: rv, boost: clamp(sc / n * .25, -.1, .25) };
}

/* ============ NATIONAL TEAM JOBS ============ */
function profileCoachQ(g) { const p = g.profile || {}; const exp = (g.career && g.career.seasons) || 0; return clamp(Math.round(36 + lvIdx(BADGES, p.badges) * 7 + lvIdx(PLAYING, p.playing) * 3 + Math.min(14, exp * 1.2) + (g.prestige ? g.prestige.score : 250) / 1000 * 16), 30, 95); }
function ntEligible(g) {
  if (g.nt) return false; const C = g.career || {}; const n = (C.w || 0) + (C.d || 0) + (C.l || 0);
  return g.prestige ? g.prestige.score >= 380 : (C.seasons || 0) >= 2 && n && C.w / n >= .45;
}
function ntCap(g) { const C = g.career || {}; return g.prestige ? 60 + (g.prestige.score - 380) / 9 : 58 + (C.seasons || 0) * 3 + (C.trophies || []).length * 4; }
function ntOffersSeasonEnd() {
  if (!intlOn()) return;
  for (const g of Object.values(G.gms)) {
    if (!ntEligible(g) || !chance(.55)) continue;
    const cap = ntCap(g); const taken = new Set(Object.values(G.gms).map(x => x.nt).filter(Boolean));
    const nats = Object.keys(NT_STRENGTH).filter(n => !taken.has(n) && NATIONALITIES[n] && NT_STRENGTH[n] <= cap && NT_STRENGTH[n] >= cap - 22).sort(() => R() - .5).slice(0, 2);
    if (!nats.length) continue;
    g.ntOffers = nats.map(nat => ({ nat, until: G.cal.season + 1 }));
    if (g.clubId) inboxAdd(g.clubId, "Football association", "National team offer", `${nats.map(n => NATIONALITIES[n].name).join(" and ")} would like you as their national coach. You can do it alongside your club job. Answer on your Career page.`, "board");
  }
}
function ntTake(g, nat) {
  const nt = ntClub(nat); g.nt = nat; g.ntOffers = []; g.ntRec = { w: 0, d: 0, l: 0, from: G.cal.date }; nt.human = g.id; nt.coachQ0 = nt.coachQ0 ?? nt.coachQ; nt.coachQ = profileCoachQ(g); nt.manual = null;
  const C = g.career = g.career || { seasons: 0, w: 0, d: 0, l: 0, trophies: [], clubs: [] }; C.clubs.push({ id: ntId(nat), name: nt.name, from: G.cal.date, role: "nt" });
  addNews({ type: "intl", tag: "International", nat, imp: 4, h: `${g.name} named ${nt.name} coach`, body: [`The ${nt.name} football association has appointed ${g.name} as national coach.`] }); markDirty();
}
function ntLeave(g, how) {
  const nat = g.nt; if (!nat) return; const nt = ntClub(nat); nt.human = null; nt.manual = null; if (nt.coachQ0 != null) nt.coachQ = nt.coachQ0; g.nt = null;
  const C = g.career || {}; const last = (C.clubs || []).slice().reverse().find(x => x.id === ntId(nat) && !x.to); if (last) { last.to = G.cal.date; last.how = how; }
  if (how === "sacked") { prestigeAdd(g, -20, "Sacked as " + nt.name + " coach"); addNews({ type: "intl", tag: "International", nat, imp: 4, h: `${nt.name} sack ${g.name}`, body: [`After poor results the ${nt.name} FA has dismissed national coach ${g.name}.`] }); }
  markDirty();
}
/* after every international of a human-coached nation */
function ntMatchHuman(f, res) {
  for (const [side, id] of [["h", f.h], ["a", f.a]]) {
    const nt = ntClub(id.slice(3)); if (!nt.human) continue; const g = G.gms[nt.human]; if (!g) { nt.human = null; continue; }
    const out = res.winner === nt.id ? "W" : res.winner ? "L" : "D"; const R0 = g.ntRec = g.ntRec || { w: 0, d: 0, l: 0 }; R0[out === "W" ? "w" : out === "D" ? "d" : "l"]++;
    const opp = ntClub((side === "h" ? f.a : f.h).slice(3)); const w = f.tc ? 1.6 : f.rname === "Qualifier" ? 1.2 : .6; const up = Math.exp(((opp.elo || 1500) - (nt.elo || 1500)) / 300);
    prestigeAdd(g, out === "W" ? 2.2 * w * up : out === "D" ? .4 * w : -1.8 * w / up, f.tc ? `${nt.name}: ${out === "W" ? "win" : out === "L" ? "defeat" : "draw"} against ${opp.name}` : "");
  }
}
function ntWonHuman(comp, nat) {
  const nt = ntClub(nat); const g = nt.human && G.gms[nt.human]; if (!g) return;
  const big = /World/i.test(comp.name); prestigeAdd(g, big ? 110 : 60, `Won the ${comp.name} with ${nt.name}`);
  (g.career.trophies = g.career.trophies || []).push({ s: G.cal.season, name: comp.name, club: nt.name });
}
function ntSeasonEnd() {
  for (const g of Object.values(G.gms)) {
    if (g.ntOffers && g.ntOffers.length && g.ntOffers[0].until <= G.cal.season) g.ntOffers = [];
    const r = g.nt && g.ntRec; if (!r) continue; const n = r.w + r.d + r.l;
    if (n >= 6 && r.w / n < .25 && chance(.6)) ntLeave(g, "sacked");
  }
  ntOffersSeasonEnd();
}

/* ============ HALL OF FAME ============ */
function trophyWeight(t) {
  const n = t.name || ""; if (/World Cup/i.test(n)) return 60; if (G.ntc && Object.values(G.ntc).some(x => x.name === t.club)) return 35;
  if (/Champions|European Cup|Libertadores/i.test(n)) return 40; if (Object.values(G.cont || {}).some(cc => cc.name === n)) return 20;
  const d = Object.values(G.divisions).find(x => x.name === n); if (d) return d.tier === 0 ? 25 : Math.max(4, 12 - d.tier * 3);
  return 8;
}
function legacyOf(r) { const tr = r.trophies || r.tr || []; return Math.round(tr.reduce((s, t) => s + trophyWeight(t), 0) + (r.w || 0) * .25 + (r.seasons || 0) * 1.5 + (r.peak || 0) / 12); }
function hallOfFame() {
  const out = [];
  for (const g of Object.values(G.gms)) { const C = g.career; if (!C) continue; out.push({ name: g.name, nat: (g.profile || {}).nat, human: true, gid: g.id, seasons: C.seasons, w: C.w, d: C.d, l: C.l, trophies: C.trophies || [], peak: g.prestige ? g.prestige.peak || g.prestige.score : 0, clubs: (C.clubs || []).length }); }
  for (const s of Object.values(G.staff)) { const r = s.rec; if (!r || s.human) continue; const n = r.w + r.d + r.l; if (n < 30 && !r.tr.length) continue; out.push({ name: sname(s), nat: s.nat, sid: s.id, seasons: Math.round(n / 34), w: r.w, d: r.d, l: r.l, trophies: r.tr, clubs: (s.clubs || []).length || 1 }); }
  for (const x of out) x.legacy = legacyOf(x);
  return out.sort((a, b) => b.legacy - a.legacy);
}

