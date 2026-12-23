/* =====================================================================
   06r CAREER — your role at the club, your profile, prestige
   Roles: "gm" (default, as always), "manager" (you coach the team; a
   computer GM runs the front office and you answer to him), "gmmgr"
   (you run the club AND coach the team). In the coaching roles you are
   the head coach: a coach built from your profile, not a staff member.
   Prestige mode (single player, chosen at the start only): you start
   unknown, clubs only hire you if they rate you, and you can be sacked.
   ===================================================================== */
const ROLES = { gm: "General manager", manager: "Manager", gmmgr: "GM + manager" };
const PLAYING = [["none", "Never played seriously", 0], ["amateur", "Amateur footballer", 1], ["semipro", "Semi-professional player", 2], ["pro", "Professional player", 3], ["intl", "International player", 4]];
const BADGES = [["none", "No coaching badges", 0], ["c", "Coaching licence C", 1], ["b", "Coaching licence B", 2], ["a", "Coaching licence A", 3], ["pro", "Pro licence", 4]];
const PRESTIGE_LEVELS = ["Unknown", "Local name", "Regional name", "National name", "Respected", "Established", "Renowned", "Elite", "World class", "Legendary"];
const lvIdx = (list, k) => Math.max(0, list.findIndex(x => x[0] === k));

const gmOf = c => c && c.human ? G.gms[c.human] || null : null;
const roleOf = g => (g && g.role) || "gm";
const gmRole = c => roleOf(gmOf(c));
/* the human is the head coach of this club */
function playerCoaches(c) { const g = gmOf(c); return !!g && g.clubId === c.id && (g.role === "manager" || g.role === "gmmgr"); }
/* a computer GM runs the front office, the human only coaches */
function mgrOnly(c) { const g = gmOf(c); return !!g && g.role === "manager" && g.clubId === c.id; }
const prestigeOn = () => !!(G && G.meta && G.meta.prestige);

/* ---------- the human as head coach ---------- */
let PC_CACHE = new Map();
function playerCoachOf(c) {
  const g = gmOf(c); if (!g) return null;
  const key = g.id + "|" + (G.meta.simNo >> 2) + "|" + JSON.stringify(g.profile || {});
  const hit = PC_CACHE.get(g.id); if (hit && hit.key === key) return hit.s;
  const p = g.profile || {}; const pl = lvIdx(PLAYING, p.playing), bd = lvIdx(BADGES, p.badges);
  const exp = (g.career && g.career.seasons) || 0; const pr = (g.prestige ? g.prestige.score : 250) / 1000;
  const base = 34 + bd * 6 + pl * 2 + Math.min(14, exp * 1.2) + pr * 14;
  const r = x => clamp(Math.round(x), 15, 96);
  const a = { tactics: r(base + bd * 2), coaching: r(base + bd * 2), manManagement: r(base + pl * 3), motivation: r(base + pl * 3), youth: r(base - 4 + bd), fitness: r(base - 8), goalkeeping: r(base - 12), judging: r(base - 2 + pl * 2), discipline: r(base), physio: 20, pitch: 20 };
  const [fn, ln] = profileName(g);
  const style = STYLES[p.style] ? p.style : "Possession";
  const s = { id: "hc-" + g.id, human: g.id, fn, ln, nat: p.nat || "en", born: p.born ? D.mk(+p.born, 6, 1) : D.mk(G.cal.season - 40, 6, 1), role: "Head coach", a, per: PERSONALITIES[p.per] ? p.per : "Pragmatist", style, formation: STYLES[style].formations.includes(p.formation) ? p.formation : STYLES[style].formations[0], stubborn: 0, ego: 0, adapt: 90, loyal: 90, rep: r(20 + pr * 75), exp, con: { wage: g.salary || 0, until: 9999 }, hist: [] };
  PC_CACHE.set(g.id, { key, s }); return s;
}
function profileName(g) { const p = g.profile || {}; if (p.fn || p.ln) return [p.fn || "", p.ln || ""]; const parts = String(g.name || "The Manager").split(" "); return [parts[0], parts.slice(1).join(" ") || ""]; }
/* when you take over as coach, the old head coach becomes your assistant; when you leave, the assistant steps in */
function coachArrives(c) { for (const s of clubStaff(c.id, "Head coach")) { s.role = "Assistant coach"; s.caretaker = false; } markDirty(); c._cf = null; }
function coachLeaves(c) { const asst = clubStaff(c.id, "Assistant coach").sort((a, b) => hcRating(b) - hcRating(a))[0]; if (asst && !clubStaff(c.id, "Head coach").length) { asst.role = "Head coach"; asst.caretaker = true; } markDirty(); c._cf = null; }

/* ---------- the computer GM in manager mode ---------- */
const FO_PER = { Shrewd: "Hard-nosed with money, but backs a manager who wins.", Ambitious: "Wants big names and quick success.", Thrifty: "Watches every cent; prefers young and cheap players.", Supportive: "Backs his manager wherever he can." };
function foOf(c) { if (!c.fo) { const [fn, ln] = nameFor(hnat(c)); c.fo = { fn, ln, per: pick(Object.keys(FO_PER)), rel: 60 }; } return c.fo; }
const foName = c => { const f = foOf(c); return f.fn + " " + f.ln; };
function foNote(c, subj, body, type) { inboxAdd(c.id, "General manager · " + foName(c), subj, body, type || "board"); }

/* manager requests: sign / extend / sell a player, or find one for a position */
function mreqAdd(c, r) { c.mreq = c.mreq || []; if (r.pid && c.mreq.some(x => x.status === "open" && x.pid === r.pid && x.t === r.t)) return false; c.mreq.unshift({ id: nid("r"), d: G.cal.date, status: "open", ...r }); if (c.mreq.length > 30) c.mreq.length = 30; return true; }
function mreqWeekly(c, date) {
  const F = foOf(c); const win = inWindow(date) || !G.settings.windows; const open = (c.mreq || []).filter(r => r.status === "open");
  for (const r of open.slice(0, 3)) {
    const p = r.pid ? G.players[r.pid] : null; const done = (st, note, rel) => { r.status = st; r.note = note; r.res = G.cal.date; F.rel = clamp(F.rel + (rel || 0), 0, 100); };
    if (r.t !== "need" && !p) { done("refused", "The player is no longer available."); continue; }
    if (r.t === "extend") {
      if (p.clubId !== c.id) { done("refused", "He is no longer our player."); continue; }
      const dem = playerDemand(p, c, "extend"); const room = c.budget.wage - wageBill(c.id) + (p.con ? p.con.wage : 0);
      const yes = dem.wage <= Math.max(room, 0) * 1.05 && (chance(.55 + F.rel / 250 + mgrSay(c)) || F.per === "Supportive");
      if (yes) { const t = { wage: dem.wage, years: age(p) > 31 ? 1 : dem.years, status: p.squad === "first" ? dem.status : "youth", rel: 0 }; if (evaluateTerms(p, c, t, "extend").accept) { p.con = { ...p.con, wage: t.wage, until: G.cal.season + t.years, status: t.status }; done("done", `New contract until 30 June ${p.con.until}.`, 2); foNote(c, "Extended: " + pname(p), `As you asked, I agreed a new deal with ${pname(p)}: ${fmtWage(t.wage)} until 30 June ${p.con.until}.`, "contract"); continue; } }
      done("refused", dem.wage > room ? "His demands don't fit the wage budget." : "I don't think he is worth a new deal right now.", -1); foNote(c, "No new deal for " + pname(p), `I looked at a new contract for ${pname(p)}, but ${dem.wage > room ? "his demands don't fit our wage budget" : "I'm not convinced he is worth it at the moment"}.`, "contract"); continue;
    }
    if (r.t === "sell") { if (p.clubId !== c.id) { done("done", "He has left."); continue; } p.listed = true; done("done", "Transfer-listed. Bids are handled by the front office.", 1); foNote(c, pname(p) + " transfer-listed", `${pname(p)} is on the transfer list now. I'll take a fair offer.`, "transfer"); continue; }
    if (!win) { r.note = "Waiting for the transfer window."; continue; }
    let target = p;
    if (r.t === "need") {
      const cands = marketSample().filter(x => x.clubId !== c.id && sameG(x, c) && !ironCurtain(x, c) && fitsPos(x, r.pos) && x.ovr >= (r.minOvr || 0) && (!r.maxAge || age(x) <= r.maxAge) && !x.loan);
      const afford = cands.map(x => ({ x, ask: x.clubId ? sellerAsk(x) : 0 })).filter(o => o.ask <= c.budget.transfer && o.ask <= Math.max(0, c.cash) * .8).sort((a, b) => b.x.ovr - a.x.ovr || a.ask - b.ask);
      if (!afford.length) { if (D.diff(r.d, date) > 42) { done("refused", "Nobody suitable within our budget.", -1); foNote(c, "No " + r.pos + " found", `I searched for a ${r.pos} rated ${r.minOvr}+ but found nobody we can afford.`, "transfer"); } else r.note = "Still searching."; continue; }
      target = afford[0].x;
    }
    if (target.clubId === c.id) { done("done", "He is ours."); continue; }
    const ask = target.clubId ? sellerAsk(target) : 0; const sq = squadStrength(c.id);
    const opinion = .35 + mgrSay(c) + F.rel / 220 + (target.ovr - sq) / 30 - (age(target) > 30 ? .15 : 0) + (F.per === "Supportive" ? .15 : F.per === "Thrifty" ? -.1 : 0);
    if (ask > c.budget.transfer || ask > Math.max(0, c.cash) * .85) { done("refused", "Too expensive for our budget.", -1); foNote(c, "Can't afford " + pname(target), `${pname(target)} would cost about ${fmtMoney(ask)} — more than we can spend (transfer budget ${fmtMoney(c.budget.transfer)}).`, "transfer"); continue; }
    if (r.t === "sign" && !chance(clamp(opinion, .1, .95))) { done("refused", "The GM isn't convinced.", -2); foNote(c, "Not convinced by " + pname(target), `I had a good look at ${pname(target)}, but I'm not convinced he improves us enough for the money. Convince me with results.`, "transfer"); continue; }
    const res = aiBuyPlayer(c, target);
    if (target.clubId === c.id || res === "done") { done("done", "Signed.", 3); foNote(c, "Signed: " + pname(target), `Done — ${pname(target)} has signed for us, as you asked.`, "transfer"); prestigeAdd(gmOf(c), 1, "Signing you asked for: " + pname(target)); }
    else if (res === "bid" || res === "free") { r.note = "Offer made — waiting for an answer."; r.tries = (r.tries || 0) + 1; if (r.tries > 3) done("refused", "The deal didn't happen.", -1); }
    else { r.tries = (r.tries || 0) + 1; r.note = "Talks didn't work out yet."; if (r.tries > 2) { done("refused", "Talks failed.", -1); foNote(c, "No deal for " + pname(target), `I tried, but we couldn't agree a deal for ${pname(target)}.`, "transfer"); } }
  }
}
/* the computer GM's view of his manager */
function foWeekly(c) {
  const F = foOf(c); const last = c.form.slice(-3);
  F.rel = clamp(F.rel + last.filter(x => x === "W").length * .4 - last.filter(x => x === "L").length * .5 + (60 - F.rel) * .02, 0, 100);
  c.board = clamp(c.board + (F.rel - 50) * .01, 0, 100);
}

/* ---------- squad chemistry (all roles) ---------- */
const CHEM_CACHE = new Map();
function chemistry(c) {
  const k = c.id + "|" + G.meta.simNo; const hit = CHEM_CACHE.get(c.id); if (hit && hit.k === k) return hit.v;
  const f = c.human && c.control.tactics === "gm" ? c.tactics.formation : coachFormation(c);
  const sel = autoXI(c, f, availableFor(c, "L"), { comp: "L" }); const xi = sel.xi.map(x => x.p).filter(Boolean);
  const v = { score: 50, morale: .5, together: .5, lang: .5, fam: .3, unrest: 0 };
  if (xi.length) {
    v.morale = xi.reduce((s, p) => s + p.morale, 0) / xi.length / 100;
    v.together = xi.filter(p => !p.lastMove || D.diff(p.lastMove, G.cal.date) > 160).length / xi.length;
    const langs = {}; for (const p of xi) { const l = (NATIONALITIES[p.nat] || {}).pool || p.nat; langs[l] = (langs[l] || 0) + 1; } v.lang = Math.max(...Object.values(langs)) / xi.length;
    v.fam = (c.fam[f] || 30) / 100; v.unrest = clubPlayers(c.id, "first").filter(p => p.wantsOut).length;
    if (c.human) { const dr = dressingRoom(c); v.leaders = dr.mood; v.broken = dr.broken; } else { v.leaders = 60; v.broken = 0; }
    v.score = clamp(Math.round(100 * (.35 * v.morale + .25 * v.together + .15 * v.lang + .25 * v.fam) - 5 * v.unrest + clamp((v.leaders - 55) / 5, -6, 4) - 4 * v.broken), 0, 100);
  }
  CHEM_CACHE.set(c.id, { k, v }); return v;
}
const chemMult = c => .97 + .06 * chemistry(c).score / 100;

/* ---------- prestige ---------- */
const prestigeLevel = s => clamp(Math.floor(s / 100), 0, 9);
const prestigeLabel = s => PRESTIGE_LEVELS[prestigeLevel(s)];
const repCap = s => 28 + s * .07;          // the biggest club that would hire you
function startPrestige(profile) { return Math.round(60 + lvIdx(PLAYING, profile.playing) * 25 + lvIdx(BADGES, profile.badges) * 20); }
function prestigeInit(g) { g.prestige = { score: startPrestige(g.profile || {}), log: [], hist: [] }; }
function prestigeAdd(g, delta, why) {
  if (!g || !g.prestige || !delta) return; const P = g.prestige; const s = P.score;
  const d = delta > 0 ? delta * (1 - s / 1150) : delta * (.6 + s / 900);
  P.score = clamp(P.score + d, 0, 1000); if (P.score > (P.peak || 0)) P.peak = P.score; if (why && Math.abs(d) >= .5) { P.log.unshift({ d: G.cal.date, v: round1(d), t: why }); if (P.log.length > 60) P.log.length = 60; }
}
const levelF = c => clamp(divOf(c).rep / 55, .3, 1.8);
/* after every competitive match of a human club */
function careerMatch(c, opp, outcome, f) {
  const g = gmOf(c); if (!g || g.clubId !== c.id) return;
  const C = g.career = g.career || { seasons: 0, w: 0, d: 0, l: 0, trophies: [], clubs: [] };
  C[outcome === "W" ? "w" : outcome === "D" ? "d" : "l"]++;
  g.streak = outcome === "W" ? Math.max(0, g.streak || 0) + 1 : outcome === "L" ? Math.min(0, g.streak || 0) - 1 : 0;
  if (!g.prestige) return;
  const w = f.comp === "E" ? 1.8 : f.comp === "C" ? 1.25 : 1; const up = Math.exp(((opp.rep || 50) - (c.rep || 50)) / 30);
  const base = outcome === "W" ? 1.6 * up : outcome === "D" ? .3 * up : -1.3 / up;
  prestigeAdd(g, base * w * levelF(c), outcome === "W" ? "Win against " + opp.name : outcome === "L" ? "Defeat against " + opp.name : "");
  if (g.streak === 5 || g.streak === 10) prestigeAdd(g, (g.streak === 10 ? 12 : 6) * levelF(c), g.streak + " wins in a row");
  if (g.streak === -5) prestigeAdd(g, -6, "Five defeats in a row");
}
/* weekly: how happy are the board and the fans? */
function careerWeekly() {
  for (const g of Object.values(G.gms)) { const c = g.clubId && G.clubs[g.clubId]; if (!c || !g.prestige) continue;
    prestigeAdd(g, ((c.board - 50) / 50 * .5 + (c.mood - 50) / 50 * .3) * levelF(c), "");
    if (mgrOnly(c)) foWeekly(c); }
}
/* end of season: titles, promotions, relegations, objectives, salary */
function careerSeasonEnd() {
  const S = G.cal.season;
  for (const g of Object.values(G.gms)) {
    const c = g.clubId && G.clubs[g.clubId]; if (!c) continue;
    const C = g.career = g.career || { seasons: 0, w: 0, d: 0, l: 0, trophies: [], clubs: [] }; C.seasons++;
    const d = divOf(c); const tb = standingsCached(c.divId); const row = tb.find(r => r.id === c.id); const L = levelF(c);
    const moved = (G.pendingMoves || []).find(m => m.id === c.id);
    if (row && row.pos === 1) { C.trophies.push({ s: S, name: d.name, club: c.name }); prestigeAdd(g, (d.tier === 0 ? 45 : 25) * L, "Champions of the " + d.name); }
    if (moved && moved.dir === "up") prestigeAdd(g, 20 * L, "Promotion with " + c.name);
    if (moved && moved.dir === "down") prestigeAdd(g, -35 * L, "Relegation with " + c.name);
    for (const k in G.cups) { const cu = G.cups[k]; if (cu && cu.winner === c.id && cu.season === S) { C.trophies.push({ s: S, name: cu.name, club: c.name }); prestigeAdd(g, 22 * L, "Won the " + cu.name); } }
    for (const k in (G.cont || {})) { const cc = G.cont[k]; if (cc && cc.winner === c.id) { C.trophies.push({ s: S, name: cc.name, club: c.name }); prestigeAdd(g, 60 * (cc.w || 1), "Won the " + cc.name); } }
    if (row && c.objectives) { const met = row.pos <= c.objectives.target; prestigeAdd(g, met ? 12 * L : -12 * L, (met ? "Objective met: " : "Objective missed: ") + c.objectives.label); }
    const won = (row && row.pos === 1) || (moved && moved.dir === "up") || Object.values(G.cups || {}).some(cu => cu && cu.winner === c.id && cu.season === S);
    try { visionSeasonEnd(c, g); } catch (e) { console.warn("vision", e); }
    try { contractSeasonEnd(g, c, won); } catch (e) { console.warn("contract", e); }
    if (g.prestige) { const salaryRank = g.salary ? Math.log10(Math.max(1, g.salary / MX())) : 2; prestigeAdd(g, (salaryRank - 3) * 3 + (c.rep - repCap(g.prestige.score)) / 8, "Status of the job at " + c.name); g.prestige.hist.push({ s: S, v: Math.round(g.prestige.score), club: c.name }); }
  }
}
/* signings by a GM (counts in the GM roles) */
function careerSigning(c, p, fee) { const g = gmOf(c); if (!g || !g.prestige || mgrOnly(c)) return; const big = fee > Math.max(1, c.budget.transfer) * .4 || p.ovr >= squadStrength(c.id) + 4; if (big) prestigeAdd(g, 3 * levelF(c), "Signing: " + pname(p)); }

/* salary when hired */
function salaryFor(g, c) { const s = g.prestige ? g.prestige.score : 300; return niceRound(staffWageFor(clamp(40 + s / 20 + c.rep / 4, 30, 95), "Head coach") * (roleOf(g) === "gm" ? .9 : 1)); }

/* ---------- jobs ---------- */
/* clubs that would hire this GM now (vacancies first, then shaky regimes) */
function jobCandidates(g, opt = {}) {
  const role = roleOf(g); const cap = g.prestige ? repCap(g.prestige.score) : 999; const cur = g.clubId ? G.clubs[g.clubId] : null;
  const old = g.sacked ? G.clubs[g.sacked.club] : null;
  const nt = g.noTalk || {}; const list = Object.values(G.clubs).filter(c => !c.human && gOf(c) === "m" && c !== old && c !== cur && nt[c.id] !== G.cal.season && c.rep <= cap && (!g.prestige || c.rep >= cap - 26) && (!opt.better || !cur || c.rep > cur.rep + 2) && (!old || g.prestige || c.rep <= old.rep + 5))
    .map(c => ({ c, open: role !== "gm" ? !headCoach(c) || (headCoach(c).caretaker) : false, sc: (role === "gm" ? 0 : (!headCoach(c) || headCoach(c).caretaker ? -40 : 0)) + c.board + (opt.better ? -c.rep : 0) + hashStr(c.id + G.cal.season) % 13 }))
    .sort((a, b) => a.sc - b.sc).slice(0, opt.n || 6).map(x => x.c);
  // prestige: if nobody fits, the smallest clubs in the world still give an unknown a chance
  if (g.prestige && !opt.better && list.length < Math.min(3, opt.n || 6)) {
    const extra = Object.values(G.clubs).filter(c => !c.human && gOf(c) === "m" && c !== old && c !== cur && !list.includes(c)).sort((a, b) => a.rep - b.rep).slice(0, (opt.n || 6) - list.length);
    return list.concat(extra);
  }
  return list;
}
/* take a job: works for the jobless and (prestige) for a move while employed */
function joinClub(g, c) {
  const cur = g.clubId ? G.clubs[g.clubId] : null;
  if (cur) leaveClub(g, cur, "left");
  c.human = g.id; g.clubId = c.id; g.sacked = null; c.vacancy = null; if (G.meta.jobless === g.id) G.meta.jobless = null;
  const w = womenOf(c); if (w && !w.human && roleOf(g) !== "manager") w.human = g.id;
  c.orders = []; c.interventions = []; c.board = 62; c.coachRel = Math.max(c.coachRel || 55, 55); c.mreq = [];
  if (roleOf(g) !== "gm") { const hc = clubStaff(c.id, "Head coach")[0]; if (hc && roleOf(g) === "manager") { setStaffClub(hc, null); hc.con = null; hc.hist.push({ s: G.cal.season, txt: "Replaced at " + c.name }); newsCoachLeaves(c, hc, "sacked"); } coachArrives(c); c.control = { lineup: "gm", tactics: "gm", training: "gm" }; }
  if (roleOf(g) === "manager") { foOf(c).rel = 62; }
  g.salary = salaryFor(g, c);
  const C = g.career = g.career || { seasons: 0, w: 0, d: 0, l: 0, trophies: [], clubs: [] }; C.clubs.push({ id: c.id, name: c.name, from: G.cal.date, role: roleOf(g) });
  const roleTxt = { gm: "general manager", manager: "manager", gmmgr: "general manager and head coach" }[roleOf(g)];
  inboxAdd(c.id, roleOf(g) === "manager" ? "General manager · " + foName(c) : "Board", "Welcome, " + g.name, `Welcome to ${c.name}. You start as ${roleTxt}.\n\nObjective: ${c.objectives ? c.objectives.label : "progress"}.${roleOf(g) === "manager" ? "\n\nI run transfers, contracts and finances. Tell me who you want — I'll do my best within the budget." : ""}`, "board");
  addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 3, h: `${c.name} appoint ${g.name} as ${roleTxt}`, body: [`${c.name} have named ${g.name} as their new ${roleTxt}.`] });
  markDirty();
}
function leaveClub(g, c, how) {
  const C = g.career = g.career || { seasons: 0, w: 0, d: 0, l: 0, trophies: [], clubs: [] }; const last = C.clubs[C.clubs.length - 1]; if (last && last.id === c.id && !last.to) { last.to = G.cal.date; last.how = how; }
  const w = womenOf(c); if (w && w.human === g.id) { w.human = null; w.control = { lineup: "coach", tactics: "coach", training: "coach" }; }
  if (c.human === g.id) { c.human = null; c.control = { lineup: "coach", tactics: "coach", training: "coach" }; }
  if (roleOf(g) !== "gm") { coachLeaves(c); if (!c.human) c.vacancy = { since: G.cal.date, until: D.add(G.cal.date, rnd(14, 35)), rival: null, reason: how }; }
  g.clubId = null; g.contract = null; markDirty();
}

/* a strong say in transfers (negotiated) makes the GM back the manager more often */
function mgrSay(c) { const g = gmOf(c); return g && g.contract && g.contract.say ? .18 : 0; }
/* ============ CONTRACT NEGOTIATIONS (v17) ============
   The club opens with an offer; you answer with demands. Every demand costs "points";
   the club accepts up to a tolerance that grows the more it wants you. Each rejected
   proposal costs patience — run out and the talks break down. */
const NEG_SEV = ["None", "Half the remaining contract", "The full remaining contract"];
const NEG_BONUS = ["None", "Bonuses for titles and promotion (8 weeks' pay)", "Big bonuses (20 weeks' pay)"];
const NEG_BONUS_W = [0, 8, 20];
const NEG_BUDGET = [0, .25, .5];
function clubWants(g, c) { return g.prestige ? clamp((repCap(g.prestige.score) - c.rep) / 22 + .4, .25, 1) : .7; }
/* one level easier objective (null if it can't get easier) */
function easierObjective(c) {
  const o = c.objectives; if (!o) return null; const d = divOf(c); const n = d.clubIds.length; const tier = tierOf(d);
  const surv = tier.releg ? n - tier.releg : n - 3;
  const lbl = (type, target) => ({ top: "Finish in the top " + target, tophalf: "Finish in the top half", survive: tier.releg ? "Avoid relegation" : "Finish " + ord(target) + " or better" }[type]);
  const next = { title: ["top", Math.max(2, Math.ceil(n * .3))], promotion: ["top", Math.max(tier.promo + 2, Math.ceil(n * .3))], top: ["tophalf", Math.ceil(n / 2)], tophalf: ["survive", surv] }[o.type];
  if (!next || next[1] <= o.target) return null;
  return { ...o, type: next[0], target: next[1], label: lbl(next[0], next[1]) };
}
function negOpen(g, c, renew) {
  const w = clubWants(g, c); const base = renew ? Math.max(g.salary || 0, salaryFor(g, c)) : salaryFor(g, c);
  const len = g.prestige ? (w > .65 ? 2 : 1) + (g.prestige.score > 450 ? 1 : 0) : 2;
  const offer = { salary: base, len, sev: 0, bonus: 0, budget: 0, say: 0, obj: 0 };
  return { cid: c.id, gid: g.id, renew: !!renew, base, len, wants: w, patience: 2 + Math.round(w * 3), max: 2 + Math.round(w * 3), offer, ask: { ...offer }, status: "open", reply: "", round: 0 };
}
function negPoints(N, t) {
  const r = t.salary / N.base;
  return clamp((r - 1) * 9, -2, 99) + Math.max(0, t.len - N.len) * .9 + [0, 1, 2.4][t.sev] + [0, .6, 1.5][t.bonus] + [0, 1.4, 3.2][t.budget] + [0, 1.3][t.say] + [0, 1.8][t.obj];
}
const negTol = N => 1 + N.wants * 3.4;
const NEG_TOO = { salary: "Salary per week", len: "Contract length", sev: "Severance if sacked", bonus: "Bonuses", budget: "Transfer budget", say: "Say in transfers", obj: "Season objective" };
function negPropose(N, t) {
  N.round++; N.ask = { ...t }; const tol = negTol(N); const pts = negPoints(N, t);
  N.cut = [];
  if (pts <= tol) { N.offer = { ...t }; N.status = "agreed"; N.reply = pts > tol * .85 ? "We've stretched ourselves, but we have a deal." : "That works for us. Welcome aboard."; return N; }
  N.patience--;
  if (N.patience <= 0) { N.status = "off"; N.reply = "We're too far apart. The board has ended the talks."; return N; }
  // counter-offer: trim the most expensive demands until it fits
  const ct = { ...t }; const cut = new Set(); let guard = 0;
  const cost = k => { const z = { ...ct }; if (k === "salary") z.salary = N.base; else if (k === "len") z.len = N.len; else z[k] = 0; return negPoints(N, ct) - negPoints(N, z); };
  while (negPoints(N, ct) > tol && guard++ < 30) {
    const ks = ["salary", "len", "sev", "bonus", "budget", "say", "obj"].filter(k => k === "salary" ? ct.salary > N.base : k === "len" ? ct.len > N.len : ct[k] > 0).sort((a, b) => cost(b) - cost(a));
    const k = ks[0]; if (!k) break; cut.add(k);
    if (k === "salary") { const half = niceRound(N.base + (ct.salary - N.base) / 2); ct.salary = ct.salary - N.base < N.base * .04 || half >= ct.salary ? N.base : half; } else if (k === "len") ct.len--; else ct[k]--;
  }
  N.offer = ct; N.ask = { ...ct }; N.cut = [...cut];
  N.reply = (pts > tol * 1.8 ? "That's way beyond what we had in mind." : "We're getting closer.") + " We can't accept these demands as asked — here is our counter-offer." + (N.patience === 1 ? " This is our final offer." : "");
  return N;
}
/* sign: store the contract and apply the club's promises */
function negApply(g, c, t) {
  g.salary = t.salary;
  g.contract = { from: G.cal.season, until: G.cal.season + t.len - 1, sev: t.sev, bonus: t.bonus, say: t.say || 0 };
  if (t.budget) { const add = niceRound(c.budget.transfer * NEG_BUDGET[t.budget]); c.budget.transfer += add; }
  if (t.obj) { const e = easierObjective(c); if (e) c.objectives = e; }
  markDirty();
}
const conWeeksLeft = g => g.contract ? Math.max(0, (g.contract.until + 1 - G.cal.season) * 52 - Math.max(0, D.diff(D.mk(G.cal.season, 7, 1), G.cal.date) / 7)) : 0;
function severanceFor(g) { return g.contract ? Math.round(g.salary * conWeeksLeft(g) * [0, .5, 1][g.contract.sev || 0]) : 0; }
/* the human's salary is part of the club's staff bill (only negotiated contracts) */
function humanSalary(cid) { const c = G.clubs[cid]; const g = c && c.human && G.gms[c.human]; return g && g.clubId === cid && g.contract ? g.salary : 0; }
/* season end: bonuses and expiring contracts */
function contractSeasonEnd(g, c, won) {
  if (!g.contract) return;
  const C = g.career;
  if (won && g.contract.bonus) { const b = Math.round(g.salary * NEG_BONUS_W[g.contract.bonus]); c.cash -= b; ledger(c, "exp", "staff", b); C.earned = (C.earned || 0) + b; inboxAdd(c.id, "Board", "Bonus paid", `Your contract bonus of ${fmtMoney(b)} has been paid. Well deserved.`, "board"); }
  if (g.contract.until > G.cal.season) return;
  if (prestigeOn() && c.board < 45) {
    inboxAdd(c.id, "Board", "Contract not renewed", `Your contract with ${c.name} has run out and the board has decided not to renew it. Thank you for your work.`, "board");
    prestigeAdd(g, -15, "Contract not renewed at " + c.name); leaveClub(g, c, "expired"); g.sacked = { club: c.id, d: G.cal.date }; G.meta.jobless = g.id;
    addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 3, h: `${c.name} let ${g.name} go`, body: [`${g.name}'s contract at ${c.name} has expired and will not be renewed.`] });
    return;
  }
  const N = negOpen(g, c, true); g.contract.until = G.cal.season + N.len; g.salary = N.base;
  inboxAdd(c.id, "Board", "Contract extended", `Your contract has been extended until ${G.cal.season + N.len + 1} at ${fmtWage(g.salary)}. You can ask for better terms on your Career page.`, "board");
}

