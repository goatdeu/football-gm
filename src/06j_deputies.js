/* =====================================================================
   06j DEPUTIES — assistant GM and head of women's football
   Head of women's football: once hired (at the men's club), he runs the
   women's section on its own budget. The GM keeps full visibility.
   Assistant GM: does nothing while the GM is around. He steps in when
   the GM goes on vacation, or after a number of sims without a team file,
   and only does what the GM allowed him to do.
   ===================================================================== */

const AGM_ROLE = "Assistant GM", HOWF_ROLE = "Head of women's football";
const AGM_PERMS = {
  offers: "Answer bids for our players",
  transfers: "Buy and sell players in the transfer window",
  freeAgents: "Sign free agents when the squad runs short",
  contracts: "Renew contracts of players we want to keep",
  staff: "Fill empty staff posts (incl. a new head coach)",
  sponsors: "Pick sponsor deals",
  lineup: "Let the coach pick team, tactics and training",
  youth: "Make academy decisions"
};
const AGM_DEFAULT = { offers: true, transfers: false, freeAgents: true, contracts: true, staff: true, sponsors: true, lineup: true, youth: true };

const homeClubOf = c => (c && gOf(c) === "f" && c.parent && G.clubs[c.parent] && G.clubs[c.parent].human && G.clubs[c.parent].human === c.human) ? G.clubs[c.parent] : c;
function womenHead(c) { if (!c || gOf(c) !== "f" || !c.parent) return null; const par = G.clubs[c.parent]; return par ? clubStaff(par.id, HOWF_ROLE)[0] || null : null; }
function agmOf(c) { return clubStaff(homeClubOf(c).id, AGM_ROLE)[0] || null; }
function agmCfg(c) { const h = homeClubOf(c); if (!h.agm) h.agm = { vacation: false, auto: 3, perms: { ...AGM_DEFAULT } }; return h.agm; }
function agmActive(c) { if (!c || !c.human) return false; const h = homeClubOf(c); if (!agmOf(h)) return false; const a = agmCfg(h); return !!a.vacation || (a.auto > 0 && (h.agmMiss || 0) >= a.auto); }
/* who (if anyone) decides this area for a human club: "howf", "agm" or null */
function deputyFor(c, area) {
  if (!c || !c.human) return null;
  if (mgrOnly(c)) return area === "lineup" ? null : "fo";
  if (womenHead(c)) return "howf";
  if (agmActive(c) && agmCfg(c).perms[area]) return "agm";
  return null;
}
function deputyName(c, who) { if (who === "fo") return foName(c); const s = who === "howf" ? womenHead(c) : agmOf(c); return s ? sname(s) : who === "howf" ? "Head of women's football" : "Assistant GM"; }
function deputyNote(c, who, subj, body, type, link) {
  const from = (who === "howf" ? "Head of women's football" : who === "fo" ? "General manager" : "Assistant GM") + " · " + deputyName(c, who);
  inboxAdd(c.id, from, subj, body, type || "staff", link);
  if (who === "agm") { const h = homeClubOf(c); h.agmLog = h.agmLog || []; h.agmLog.unshift({ d: G.cal.date, c: c.id, t: subj }); if (h.agmLog.length > 40) h.agmLog.length = 40; }
}

/* start of every sim: count missing team files, switch lineups to the coach when allowed */
function deputiesTick() {
  const subs = G.submissions[G.meta.simNo] || {};
  for (const c of Object.values(G.clubs)) {
    if (!c.human) continue;
    const gm = G.gms[c.human];
    if (c === homeClubOf(c) && gm && !gm.local) {
      const was = agmActive(c);
      c.agmMiss = subs[c.id] ? 0 : (c.agmMiss || 0) + 1;
      const now = agmActive(c);
      if (now && !was && agmOf(c)) deputyNote(c, "agm", "I'm stepping in", `We haven't heard from you for ${plural(c.agmMiss, "sim")}, so I'm looking after the club until you're back. I'll only do what you allowed me to do (Staff → Assistant GM).`, "board");
      if (!now && was) deputyNote(c, "agm", "Welcome back", `Good to have you back. While you were away I handled ${plural((c.agmLog || []).filter(x => x.d >= (c.agmSince || "")).length, "thing")} — see the list under Staff → Assistant GM.`, "board");
      if (now && !was) c.agmSince = G.cal.date;
    }
    // coach takes over team selection while a deputy is in charge
    const hand = deputyFor(c, "lineup");
    if (hand && !c._ctrlBak) { c._ctrlBak = c.control; c.control = { lineup: "coach", tactics: "coach", training: "coach" }; }
    else if (!hand && c._ctrlBak) { c.control = c._ctrlBak; delete c._ctrlBak; }
  }
}
/* the actual work, called from aiManage for human clubs */
function deputyManage(c, date, win, market, deadline) {
  const midweek = isMidweek(date);
  const tr = deputyFor(c, "transfers"), fa = deputyFor(c, "freeAgents") || tr;
  if (tr && win && chance(D.m(date) === 7 ? .35 : deadline ? .45 : .2)) aiTransfers(c, market);
  else if (fa && clubPlayers(c.id, "first").filter(p => !p.inj).length < G.settings.squadMin + 1) { const before = clubPlayers(c.id).length; aiSignFreeAgent(c, null, null); if (clubPlayers(c.id).length > before) deputyNote(c, fa, "Squad topped up", "We were short of fit players, so I signed a free agent to fill the gap.", "transfer"); }
  const of = deputyFor(c, "offers"); if (of) deputyOffers(c, of);
  if (midweek) return;
  const ct = deputyFor(c, "contracts");
  if (ct) { const before = new Map(clubPlayers(c.id).map(p => [p.id, p.con ? p.con.until : 0])); aiRenewals(c); for (const p of clubPlayers(c.id)) if (p.con && before.has(p.id) && p.con.until > before.get(p.id)) deputyNote(c, ct, "Extended: " + pname(p), `I agreed a new contract with ${pname(p)}: ${fmtWage(p.con.wage)} until 30 June ${p.con.until}.`, "contract", { kind: "player", id: p.id }); }
  const sf = deputyFor(c, "staff");
  if (sf && (!headCoach(c) || chance(.3))) { const before = new Set(clubStaff(c.id).map(s => s.id)); aiStaff(c); for (const s of clubStaff(c.id)) if (!before.has(s.id)) deputyNote(c, sf, "Hired: " + sname(s), `I appointed ${sname(s)} as ${s.role.toLowerCase()} (${s.volunteer ? "volunteer" : fmtWage(s.con ? s.con.wage : 0)}).`, "staff", { kind: "staff", id: s.id }); }
  const sp = deputyFor(c, "sponsors");
  if (sp && c.sponsorOffers.length && D.m(date) >= 7 && D.m(date) <= 8) { aiChooseSponsors(c); deputyNote(c, sp, "Sponsor deals signed", "I picked the best sponsor offers on the table.", "finance"); }
}
/* bids for our players (and counter-offers on our own bids) */
function deputyOffers(c, who) {
  const s = who === "howf" ? womenHead(c) : agmOf(c); const q = s ? staffRating(s) : 50;
  for (const o of Object.values(G.offers)) {
    if (awaitingClub(o) !== c.id || o.stage !== "club") continue;
    const p = G.players[o.pid]; if (!p) continue;
    if (o.await === "seller" || (!o.await && o.to === c.id)) {
      const key = squadRank(p) <= 3; const val = playerValue(p) * (1.15 - q / 600) * (key ? 1.6 : 1);
      if (o.fee >= val) { ORDER_HANDLERS.respond(c, { offerId: o.id, action: "accept" }); deputyNote(c, who, "Sold: " + pname(p), `I accepted ${cn(o.from)}'s bid of ${fmtMoney(o.fee)} for ${pname(p)}.`, "transfer", { kind: "player", id: p.id }); }
      else if (o.fee >= val * .7 && !key) { const fee = niceRound(val * 1.05); ORDER_HANDLERS.respond(c, { offerId: o.id, action: "counter", fee }); deputyNote(c, who, "Counter-offer for " + pname(p), `${cn(o.from)} bid ${fmtMoney(o.fee)} for ${pname(p)}. I asked for ${fmtMoney(fee)}.`, "offer"); }
      else { ORDER_HANDLERS.respond(c, { offerId: o.id, action: "reject" }); deputyNote(c, who, "Bid rejected: " + pname(p), `I turned down ${cn(o.from)}'s bid of ${fmtMoney(o.fee)} for ${pname(p)}${key ? " — he is one of our key players" : ""}.`, "offer"); }
    } else if (o.await === "buyer" && o.counter) {
      if (o.counter <= Math.min(c.budget.transfer, playerValue(p) * 1.2)) { ORDER_HANDLERS.respond(c, { offerId: o.id, action: "accept" }); deputyNote(c, who, "Counter-offer accepted", `I accepted ${cn(o.to)}'s price of ${fmtMoney(o.counter)} for ${pname(p)}.`, "offer"); }
      else { ORDER_HANDLERS.respond(c, { offerId: o.id, action: "reject" }); deputyNote(c, who, "Bid withdrawn", `${cn(o.to)} want ${fmtMoney(o.counter)} for ${pname(p)} — too much, so I walked away.`, "offer"); }
    }
  }
}

