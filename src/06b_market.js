/* =====================================================================
   06b MARKET — orders, offers, contracts, staff, sponsors, AI clubs
   ===================================================================== */

const STATUS_RANK = { key: 4, first: 3, rotation: 2, backup: 1, youth: 0 };
const STATUS_LABEL = { key: "Key player", first: "First team", rotation: "Rotation", backup: "Backup", youth: "Youth" };

/* ---------- Player wishes ---------- */
function expectedStatus(p, c) {
  const others = clubPlayers(c.id, "first").filter(x => x.id !== p.id).map(x => x.ovr);
  const rank = others.filter(o => o > p.ovr).length + 1;
  return rank <= 3 ? "key" : rank <= 11 ? "first" : rank <= 17 ? "rotation" : "backup";
}
function playerDemand(p, c, kind) {
  const d = divOf(c); const cur = p.con ? p.con.wage : 0;
  // teenagers have no market power yet: their first contracts are much cheaper
  const market = wageFor(p.ovr, d.rep, d.g) * lerpPts(age(p), [[17, .3], [18, .4], [19, .55], [20, .7], [21, .82], [22, .92], [23, 1]]);
  let w = Math.max(market, cur * (kind === "extend" ? 1.06 : 1.12));
  const curClub = p.clubId ? G.clubs[p.clubId] : null;
  if (curClub && kind !== "extend") { const rd = curClub.rep - c.rep; if (rd > 0) w *= 1 + rd / 55; }
  w *= 1 + (p.per.amb - 50) / 250; w *= agentType(p).demand;
  if (kind === "extend") w *= 1 - (p.per.loy - 50) / 320;
  if (!p.clubId) w *= .9;
  const a = age(p);
  return { wage: niceRound(Math.max(80 * MX(), w)), status: expectedStatus(p, c), years: a < 24 ? 4 : a < 29 ? 3 : a < 32 ? 2 : 1, bonus: niceRound(w * 6) };
}
function termsScore(p, c, t, kind) {
  const d = playerDemand(p, c, kind);
  const wr = (t.wage + clauseWorth(p, t)) / d.wage;
  let s = wr <= 1 ? wr : 1 + Math.log(wr) * .6;
  s += (STATUS_RANK[t.status || "rotation"] - STATUS_RANK[d.status]) * .06;
  s -= Math.abs((t.years || d.years) - d.years) * .025;
  s += Math.min(.1, (t.bonus || 0) / Math.max(1, d.wage * 10) * .05);
  if (t.rel && t.rel > 0 && t.rel < playerValue(p) * 2.2) s += p.per.amb > 60 ? .04 : .02;
  if (kind !== "extend" && p.clubId) {
    const cur = G.clubs[p.clubId]; const td = divOf(c).tier - divOf(cur).tier; if (td > 0) s -= td * .09;
    s += (c.rep - cur.rep) / 220;
  }
  if (kind !== "extend") s -= levelPenalty(p, c);
  if (kind === "extend") { if (p.morale < 35) s -= .12; if (p.listed) s -= .15; s += (p.per.loy - 50) / 500; if (agentOf(p).per === "family") s += .04; }
  if (p.fatherId && player(p.fatherId) && (player(p.fatherId).legend === c.id || player(p.fatherId).lastClubId === c.id)) s += .05;
  return { score: s, demand: d };
}
/* a top player won't drop to a level far below him, whatever the wage */
function divLevel(d) { return 36 + d.rep * .42; }
function levelPenalty(p, c) {
  const gap = p.ovr - divLevel(divOf(c)); if (gap <= 6) return 0;
  const a = age(p); const ageF = a >= 33 ? .45 : a >= 31 ? .7 : 1;
  return (gap - 6) * .022 * (.55 + p.per.amb / 110) * ageF;
}
function playerInterest(p, c) {
  if (p.clubId === c.id) return 1; if (ironCurtain(p, c)) return 0;
  const kind = p.clubId ? "transfer" : "free"; const d = playerDemand(p, c, kind);
  return termsScore(p, c, { wage: d.wage, status: d.status, years: d.years }, kind).score;
}
const INTEREST = [[.97, "Interested", "good"], [.86, "Open to talks", "info"], [.76, "Needs convincing", "warn"], [-9, "Not interested", "bad"]];
function interestLabel(v) { return INTEREST.find(x => v >= x[0]); }
/* What the agent really needs, and what he asks for this round.
   required = wage that makes the whole package acceptable given status, length, club and level;
   the ask starts a little above that and comes down as talks go on. */
function negotiation(p, c, t, kind, round = 0) {
  const r = termsScore(p, c, t, kind); const d = r.demand;
  const cw = clauseWorth(p, t); const wr = (t.wage + cw) / d.wage; const wagePart = wr <= 1 ? wr : 1 + Math.log(wr) * .6;
  const other = r.score - wagePart; const target = 1 - other;
  let required = d.wage * (target <= 1 ? target : Math.exp((target - 1) / .6)) - cw;
  const AT = agentType(p);
  const soften = 1 - Math.min(.08, round * AT.soften) - (p.per.amb < 45 ? .02 : 0);
  required = Math.max(d.wage * .5, required * soften);
  const insulted = agentOf(p).per === "family" && t.wage < required * .78;
  const refuse = required > d.wage * 3.2 || insulted;  // not interested at any price (or the family feels insulted)
  const ask = niceRound(required * (1 + Math.max(0, .06 - round * .03)));
  const askStatus = STATUS_RANK[t.status || "rotation"] >= STATUS_RANK[d.status] ? (t.status || d.status) : d.status;
  const askYears = Math.abs((t.years || d.years) - d.years) <= 1 ? (t.years || d.years) : d.years;
  const statusOk = STATUS_RANK[t.status || "rotation"] >= STATUS_RANK[askStatus];
  let chance;
  if (refuse) chance = 0;
  else if (t.wage >= ask * .995 && statusOk) chance = 1;
  else { const x = clamp((t.wage / required - .8) / .2, 0, 1); chance = x * x * (3 - 2 * x) * (statusOk ? 1 : .6); }
  return { required, refuse, insulted, chance, demand: { wage: ask, status: askStatus, years: askYears, bonus: d.bonus }, score: r.score };
}
function acceptChance(p, c, t, kind, round) { return negotiation(p, c, t, kind, round).chance; }
function evaluateTerms(p, c, t, kind, round) { const n = negotiation(p, c, t, kind, round || 0); n.accept = n.chance >= 1 || (n.chance > 0 && R() < n.chance); return n; }

/* ---------- Club valuation ---------- */
function squadRank(p) { const ps = clubPlayers(p.clubId, "first").map(x => x.ovr).sort((a, b) => b - a); return ps.filter(o => o > p.ovr).length + 1; }
function sellerAsk(p) {
  const seller = G.clubs[p.clubId]; if (!seller) return 0;
  let ask = playerValue(p); const rk = squadRank(p);
  ask *= lerpPts(rk, [[1, 1.45], [3, 1.38], [6, 1.28], [11, 1.15], [15, 1.02], [20, .88], [26, .82]]);
  if (p.listed) ask *= .85;
  if (seller.rep > 70) ask *= 1.08;
  ask = niceRound(ask);
  if (p.con && p.con.rel > 0) ask = Math.min(ask, p.con.rel);
  return Math.max(ask, niceRound(5000 * MX()));
}
function sellerResponse(p, fee) {
  if (p.con && p.con.rel > 0 && fee >= p.con.rel) return { r: "accept", clause: true };
  const ask = sellerAsk(p);
  if (fee >= ask * .97) return { r: "accept" };
  if (fee >= ask * .72) return { r: "counter", amount: ask };
  return { r: "reject" };
}
function aiMaxPrice(p, buyer) { return Math.min(buyer.budget.transfer, niceRound(playerValue(p) * rndf(1.1, 1.35))); }
const wageBill = cid => clubPlayers(cid).reduce((s, p) => s + (p.con ? (p.loan && p.loan.to === cid ? p.con.wage * p.loan.share : p.con.wage) : 0), 0) + loanedOutWages(cid);
let LOAN_CACHE = null;
function loanedOutWages(cid) {
  if (!LOAN_CACHE || LOAN_CACHE.sim !== G.meta.simNo || LOAN_CACHE.seq !== G.meta.seq) { const m = {}; for (const id in G.players) { const p = G.players[id]; if (p.loan && p.con) m[p.loan.from] = (m[p.loan.from] || 0) + p.con.wage * (1 - p.loan.share); } LOAN_CACHE = { sim: G.meta.simNo, seq: G.meta.seq, m }; }
  return LOAN_CACHE.m[cid] || 0;
}
const staffBill = cid => clubStaff(cid).reduce((s, x) => s + (x.con ? x.con.wage : 0), 0) + (typeof humanSalary === "function" ? humanSalary(cid) : 0);

/* ---------- Offers ---------- */
function newOffer(o) { o.id = nid("o"); o.created = G.meta.simNo; o.updated = G.meta.simNo; o.log = o.log || []; G.offers[o.id] = o; return o; }
function offerLog(o, txt) { o.log.push({ sim: G.meta.simNo, d: G.cal.date, txt }); o.updated = G.meta.simNo; }
function awaitingClub(o) { if (["done","rejected","withdrawn","expired","failed"].includes(o.stage)) return null; if (o.stage === "club") return o.await === "buyer" ? o.from : o.to; if (o.stage === "player" || o.stage === "agreed") return o.from; return null; }

function processOfferAtClubStage(o) {
  const p = G.players[o.pid]; const seller = G.clubs[o.to]; const buyer = G.clubs[o.from];
  if (!p || p.clubId !== o.to) { o.stage = "failed"; offerLog(o, "Player no longer at the club"); return; }
  if (buyer.cash < upfrontOf(o)) { o.stage = "failed"; offerLog(o, "Buyer cannot fund the fee"); notifyOffer(o, "Bid collapsed", `${buyer.name} could not fund the ${fmtMoney(o.fee)} fee for ${pname(p)}.`); return; }
  if (seller.human) { o.await = "seller"; offerLog(o, `Bid of ${fmtMoney(o.fee)}${o.deal ? " (" + dealText(o) + ")" : ""} awaiting ${seller.name}'s decision`); inboxAdd(seller.id, buyer.name, "Bid for " + pname(p), `${buyer.name} bid ${fmtMoney(o.fee)} for ${pname(p)}${dealText(o) ? " — " + dealText(o) : ""}.\n\nRespond in Transfers → Incoming offers. The offer lapses after two sims.`, "offer", { kind: "offer", id: o.id }); return; }
  const r = sellerResponse(p, dealWorth(o));
  if (r.r === "accept") { offerLog(o, `${seller.name} accepted ${fmtMoney(o.fee)}${r.clause ? " (release clause)" : ""}`); o.stage = "player"; processOfferAtPlayerStage(o); }
  else if (r.r === "counter") { o.counter = r.amount; o.await = "buyer"; offerLog(o, `${seller.name} want ${fmtMoney(r.amount)}`); notifyOffer(o, "Counter-offer for " + pname(p), `${seller.name} rejected ${fmtMoney(o.fee)} but would sell ${pname(p)} for ${fmtMoney(r.amount)}.\n\nAccept or raise in Transfers → My bids.`); }
  else { o.stage = "rejected"; offerLog(o, `${seller.name} rejected ${fmtMoney(o.fee)}`); notifyOffer(o, "Bid rejected: " + pname(p), `${seller.name} rejected your ${fmtMoney(o.fee)} bid for ${pname(p)} outright. They value him far higher.`); }
}
function processOfferAtPlayerStage(o) {
  const p = G.players[o.pid]; const buyer = G.clubs[o.from];
  const kind = o.type === "free" ? "free" : "transfer";
  o.round = (o.round || 0);
  const ev = evaluateTerms(p, buyer, o.terms, kind, o.round);
  if (ev.refuse) { o.stage = "failed"; offerLog(o, `${pname(p)} is not interested in joining`); notifyOffer(o, pname(p) + " not interested", `${pname(p)} has no interest in joining ${buyer.name} — the step is too big for his career, whatever the wage.`); return; }
  if (!ev.accept && o.round >= 5) { o.stage = "failed"; offerLog(o, `${pname(p)} lost patience and ended talks`); notifyOffer(o, "Talks collapsed: " + pname(p), `After ${o.round + 1} rounds ${pname(p)}'s agent has ended talks.`); return; }
  o.round++;
  if (ev.accept) {
    if (o.type === "free" || inWindow(G.cal.date) || !G.settings.windows) completeTransfer(o);
    else { o.stage = "agreed"; offerLog(o, "Agreed — completes when the window opens"); notifyOffer(o, "Deal agreed: " + pname(p), `${pname(p)} has agreed terms. The move completes when the transfer window opens.`); }
  } else {
    o.stage = "player"; o.termsCounter = ev.demand; o.await = "buyer";
    offerLog(o, `${pname(p)} asks for ${fmtWage(ev.demand.wage)} as ${STATUS_LABEL[ev.demand.status].toLowerCase()} for ${ev.demand.years} years${o.round > 1 ? " (round " + o.round + ")" : ""}`);
    notifyOffer(o, pname(p) + " wants better terms", `${pname(p)} turned down your personal terms. His agent asks for ${fmtWage(ev.demand.wage)}, ${STATUS_LABEL[ev.demand.status].toLowerCase()} status and ${plural(ev.demand.years, "year")}.\n\nImprove the offer in Transfers → My bids.`);
  }
}
function notifyOffer(o, subj, body) { const b = G.clubs[o.from]; if (b && b.human) inboxAdd(b.id, "Transfers", subj, body, "offer", { kind: "offer", id: o.id }); }

/* pre-Bosman: out-of-contract players still cost their old club's compensation */
function compFee(p) { return G.settings.bosman === false && p.comp && p.comp.until >= G.cal.season && !p.clubId ? p.comp.fee : 0; }
function completeTransfer(o) {
  const p = G.players[o.pid]; const buyer = G.clubs[o.from]; const seller = o.to ? G.clubs[o.to] : null;
  const fee = o.fee || 0; if (buyer && buyer.human) try { careerSigning(buyer, p, fee); } catch (e) {}
  const comp = !seller ? compFee(p) : 0;
  if (comp && p.comp.club !== buyer.id && G.clubs[p.comp.club]) { const old = G.clubs[p.comp.club]; buyer.cash -= comp; ledger(buyer, "exp", "transfers", comp); old.cash += comp; ledger(old, "inc", "transfers", comp); if (old.human) inboxAdd(old.id, "Transfers", "Compensation received", `${buyer.name} paid ${fmtMoney(comp)} compensation for ${pname(p)}.`, "transfer"); }
  p.comp = null;
  { const up = settleDeal(o, p, buyer, seller, fee); if (fee) { buyer.cash -= up; buyer.budget.transfer = Math.max(0, buyer.budget.transfer - fee); ledger(buyer, "exp", "transfers", up); if (seller) { seller.cash += up; seller.budget.transfer += Math.round(fee * .5); ledger(seller, "inc", "transfers", up); } } }
  const agent = Math.round((fee || o.terms.wage * 52) * (p.ag || 5) / 100); buyer.cash -= agent; ledger(buyer, "exp", "agents", agent);
  if (o.terms.bonus) { buyer.cash -= o.terms.bonus; ledger(buyer, "exp", "bonuses", o.terms.bonus); }
  initTraining(p); trainingPayments(p, buyer, seller, fee);
  const wasKey = seller && squadRank(p) <= 3;
  if (seller && seller.human && wasKey) { recordIntervention(seller, "sale", interventionCost(seller, "sale"), "Sold " + pname(p)); }
  p.con = conFromTerms(o.terms, { until: G.cal.season + (o.terms.years || 2), status: o.terms.status || "rotation", signed: G.cal.season });
  setPlayerClub(p, buyer.id, "first"); regArrival(p, buyer, !seller); p.listed = false; p.loan = null; p.morale = clamp(p.morale + 10, 0, 100); p.lastMove = G.cal.date;
  p.hist.push({ d: G.cal.date, t: "transfer", txt: seller ? `Joined ${buyer.name} from ${seller.name} for ${fee ? fmtMoney(fee) : "free"}` : `Signed for ${buyer.name} as a free agent` });
  o.stage = "done"; offerLog(o, "Transfer completed");
  G.transfersLog.unshift({ d: G.cal.date, s: G.cal.season, pid: p.id, name: pname(p), pos: p.pos, ovr: p.ovr, from: seller ? seller.id : null, fromName: seller ? seller.name : "Free agent", to: buyer.id, toName: buyer.name, fee, type: o.type });
  if (G.transfersLog.length > 1500) G.transfersLog.length = 1500;
  if (buyer.human) inboxAdd(buyer.id, "Transfers", "Signed: " + pname(p), `${pname(p)} (${p.pos}, ${p.ovr}) has joined ${seller ? "from " + seller.name + " for " + fmtMoney(fee) : "on a free transfer"}. Contract: ${fmtWage(p.con.wage)} until 30 Jun ${p.con.until}.`, "transfer");
  if (seller && seller.human) inboxAdd(seller.id, "Transfers", "Sold: " + pname(p), `${pname(p)} has left for ${buyer.name}. Fee: ${fmtMoney(fee)}.`, "transfer");
  const topOvr = clubPlayers(buyer.id, "first").map(x => x.ovr).sort((a, b) => b - a)[2] || 0;
  if (p.ovr >= topOvr) buyer.mood = clamp(buyer.mood + 3, 0, 100);
  if (wasKey && seller) seller.mood = clamp(seller.mood - 4, 0, 100);
  checkCoachRequest(buyer, p);
  for (const oo of Object.values(G.offers)) if (oo !== o && oo.pid === p.id && awaitingClub(oo)) { oo.stage = "failed"; offerLog(oo, pname(p) + " signed elsewhere"); notifyOffer(oo, pname(p) + " moved elsewhere", `${pname(p)} has joined ${buyer.name}. Your offer is off the table.`); }
  newsTransfer(p, seller, buyer, fee, o.type); familyStory(p, buyer);
  assignStatuses(buyer); if (seller) assignStatuses(seller);
}

/* ---------- Orders ---------- */
const ORDER_TEXT = {
  volunteer: o => `Find a volunteer ${o.role.toLowerCase()}`,
  community: o => "Hold a community event",
  foundWomen: o => "Found a women's team",
  bid: o => `Bid ${fmtMoney(o.fee)} for ${pname(G.players[o.pid])}`,
  offerUpdate: o => { const of = G.offers[o.offerId]; return `Update bid for ${of ? pname(G.players[of.pid]) : "player"}${o.fee ? " to " + fmtMoney(o.fee) : ""}${o.terms ? " with new terms" : ""}`; },
  withdraw: o => { const of = G.offers[o.offerId]; return `Withdraw offer for ${of ? pname(G.players[of.pid]) : "player"}`; },
  respond: o => { const of = G.offers[o.offerId]; return `${o.action === "accept" ? "Accept" : o.action === "reject" ? "Reject" : "Counter " + fmtMoney(o.fee) + " on"} offer for ${of ? pname(G.players[of.pid]) : "player"}`; },
  freeAgent: o => `Offer contract to free agent ${pname(G.players[o.pid])}`,
  extend: o => `Offer extension to ${pname(G.players[o.pid])} (${fmtWage(o.terms.wage)}, ${o.terms.years}y)`,
  release: o => `Release ${pname(G.players[o.pid])}`,
  loanOut: o => `Loan out ${pname(G.players[o.pid])}`,
  loanIn: o => `Loan request for ${pname(G.players[o.pid])}`,
  hireStaff: o => `Hire ${sname(G.staff[o.sid])} as ${o.role || G.staff[o.sid]?.role}`,
  fireStaff: o => `Dismiss ${sname(G.staff[o.sid])}`,
  sponsor: o => { const c = G.clubs[o.clubId]; const of = c && c.sponsorOffers.find(x => x.id === o.offerId); return of ? `Sign ${G.sponsors[of.spId]?.name} (${of.type})` : "Sign sponsor"; },
  project: o => `Start project: ${o.label}`,
  board: o => `Ask the board for ${fmtMoney(o.amount)} extra ${o.kind === "wage" ? "weekly wage budget" : "transfer budget"}`,
  statement: o => `Press statement: “${(o.text || "").slice(0, 60)}${(o.text || "").length > 60 ? "…" : ""}”`,
  backCoach: o => `Publicly back the head coach`,
  extendStaff: o => `Renew ${sname(G.staff[o.sid])} (${fmtWage(o.wage)}, ${o.years}y)`,
  sponsorHaggle: o => `Ask a sponsor for +${Math.round(o.pct * 100)}%`,
  camp: o => `Pre-season: ${CAMPS[o.camp] ? CAMPS[o.camp].label : o.camp}`,
  gmTrade: o => `Agreed deal: ${o.pname} from ${G.clubs[o.to] ? G.clubs[o.to].name : "?"} for ${fmtMoney(o.fee)}`,
  caseDecide: o => `Discipline: ${G.players[o.pid] ? pname(G.players[o.pid]) : "player"} — ${{ "1w": "fine one week's wages", "2w": "fine two weeks' wages", warn: "formal warning", none: "let it go" }[o.v] || o.v}`,
  fine: o => `Fine ${G.players[o.pid] ? pname(G.players[o.pid]) : "player"} ${plural(o.weeks, "week")}' wages (${FINE_REASONS[o.why] || o.why})`
};
function addOrder(c, o) {
  o.id = "od" + randomId(8); o.created = G.meta.simNo;
  // one order per target of the same kind
  const same = x => x.t === o.t && ((o.pid && x.pid === o.pid) || (o.offerId && x.offerId === o.offerId) || (o.sid && x.sid === o.sid) || (o.t === "statement" || o.t === "backCoach"));
  c.orders = c.orders.filter(x => !same(x));
  c.orders.push(o); return o;
}
function removeOrder(c, id) { c.orders = c.orders.filter(o => o.id !== id); }

function resolveAllOrders(report) {
  const clubs = shuffle(Object.values(G.clubs).filter(c => c.orders && c.orders.length));
  const prio = { fireStaff: 0, release: 1, respond: 2, withdraw: 3, statement: 4, backCoach: 4, board: 5, sponsor: 5, project: 6, extend: 7, offerUpdate: 8, bid: 9, freeAgent: 10, loanIn: 11, loanOut: 12, hireStaff: 13 };
  for (const c of clubs) {
    const orders = c.orders.slice().sort((a, b) => (prio[a.t] ?? 20) - (prio[b.t] ?? 20));
    c.orders = [];
    for (const o of orders) {
      try { const h = ORDER_HANDLERS[o.t]; if (h) h(c, o, report); }
      catch (e) { console.error("order failed", o, e); inboxAdd(c.id, "System", "Order could not be processed", (ORDER_TEXT[o.t] ? ORDER_TEXT[o.t](o) : o.t) + "\n" + e.message, "system"); }
    }
  }
  // lapse stale offers waiting on anyone for 2+ sims
  for (const o of Object.values(G.offers)) {
    const w = awaitingClub(o); if (!w) continue;
    if (o.stage === "agreed") { if ((inWindow(G.cal.date) || !G.settings.windows) && G.players[o.pid] && G.players[o.pid].clubId === o.to) completeTransfer(o); else if (G.players[o.pid] && G.players[o.pid].clubId !== o.to && o.to) { o.stage = "failed"; } continue; }
    if (G.meta.simNo - o.updated >= 2) { o.stage = "expired"; offerLog(o, "Lapsed without a response"); const c = G.clubs[w]; if (c && c.human) inboxAdd(c.id, "Transfers", "Offer lapsed", `The offer concerning ${pname(G.players[o.pid])} lapsed because nobody responded in time.`, "offer"); }
  }
}

const ORDER_HANDLERS = {
  sponsorHaggle(c, o) { haggleSponsor(c, o); },
  camp(c, o) { runCamp(c, o); },
  gmTrade(c, o) {
    const p = G.players[o.pid]; const seller = G.clubs[o.to]; const res = (G.tradeRes = G.tradeRes || {}); const say = (st, msg) => { res[o.tradeId] = { st, msg }; for (const x of [c, seller]) if (x && x.human) inboxAdd(x.id, "Transfers", (st === "failed" ? "Deal failed: " : "Deal between GMs: ") + (p ? pname(p) : o.pname), msg, "transfer"); };
    if (!p || !seller || p.clubId !== seller.id) return say("failed", `${o.pname} is no longer at ${seller ? seller.name : "the selling club"}.`);
    const deal = cleanDeal(o.deal); const up = deal && deal.inst > 1 ? niceRound(o.fee / deal.inst) : o.fee;
    if (up > c.cash) return say("failed", `${c.name} could not pay the first ${fmtMoney(up)} for ${pname(p)}.`);
    const t = o.terms || {}; const terms = { wage: Math.max(1, +t.wage || 0), years: clamp(+t.years || 2, 1, 5), status: STATUS_RANK[t.status] != null ? t.status : "rotation", bonus: +t.bonus || 0, rel: +t.rel || 0, bonusGoal: +t.bonusGoal || 0, appFee: +t.appFee || 0, rise: +t.rise || 0, relCut: +t.relCut || 0, loyalty: +t.loyalty || 0, promoBonus: +t.promoBonus || 0 };
    const of = newOffer({ type: "transfer", from: c.id, to: seller.id, pid: p.id, fee: o.fee, terms, stage: "player", deal, gmTrade: o.tradeId });
    offerLog(of, `Fee agreed between the GMs: ${fmtMoney(o.fee)}`); processOfferAtPlayerStage(of);
    say(of.stage === "failed" ? "failed" : "done", of.stage === "done" ? `${pname(p)} has joined ${c.name} from ${seller.name} for ${fmtMoney(o.fee)}.` : of.stage === "agreed" ? `The deal is done — ${pname(p)} joins ${c.name} when the transfer window opens.` : of.stage === "player" ? `The clubs agreed, but ${pname(p)} wants better personal terms. ${c.name} can improve them under Transfers → My bids.` : `${pname(p)} turned down the move to ${c.name}.`);
  },
  caseDecide(c, o) { const cs = (c.cases || []).find(x => x.id === o.caseId); if (cs) decideCase(c, cs, ["1w", "2w", "warn", "none"].includes(o.v) ? o.v : "warn"); },
  fine(c, o) { const p = G.players[o.pid]; if (p && p.clubId === c.id) finePlayer(c, p, clamp(+o.weeks || 1, .5, 2), FINE_REASONS[o.why] ? o.why : "conduct"); },
  volunteer(c, o) {
    if (!volunteerClub(c) || !VOLUNTEER_ROLES.includes(o.role) || staffSlotsFree(c.id, o.role) <= 0) return;
    const s = makeVolunteer(makeStaff({ nat: hnat(c), role: o.role, q: rnd(28, 56), clubId: c.id, age: rnd(24, 68), g: chance(.3) ? "f" : undefined }));
    s.con.until = G.cal.season + 1; markDirty();
    inboxAdd(c.id, "Staff", "New volunteer: " + sname(s), `${sname(s)}, a local from ${c.city}, has volunteered as ${o.role.toLowerCase()} — unpaid, out of love for the club. Rating ${Math.round(staffRating(s))}.`, "staff", { kind: "staff", id: s.id });
  },
  community(c) {
    const cost = niceRound(20000 * MX()); if (c.cash < cost || (c.lastCommunity && G.meta.simNo - c.lastCommunity < 8)) return;
    c.cash -= cost; ledger(c, "exp", "community", cost); c.lastCommunity = G.meta.simNo; popAdd(c, rnd(3, 6)); c.mood = clamp(c.mood + 1, 0, 100);
    const what = pick(["an open training day with free entry for local schools", "a stadium tour and meet-the-players afternoon", "a charity match for the local hospital", "free coaching clinics in every district of " + c.city]);
    addNews({ type: "story", tag: "Off the pitch", nat: c.nat, clubs: [c.id], imp: 1, h: `${c.name} open their doors to ${c.city}`, body: [`${c.name} hosted ${what}. Thousands turned up.`] });
    inboxAdd(c.id, "Commercial", "Community event a success", `The community event went down well in ${c.city}. Local popularity is up — local businesses notice these things.`, "finance");
  },
  foundWomen(c) {
    const n = G.nations[c.nat]; if (c.women || c.pendingWomen || !n.wtiers || !n.wtiers.length || gOf(c) === "f") return;
    const cost = niceRound(1500000 * MX()); if (c.cash < cost) { inboxAdd(c.id, "Board", "Not enough money", `Founding a women's team costs ${fmtMoney(cost)}. We don't have that in the bank.`, "board"); return; }
    c.cash -= cost; ledger(c, "exp", "women", cost); c.pendingWomen = true;
    inboxAdd(c.id, "Board", "Women's team approved", `The board has approved a women's team. Trials are under way; the team will start next season in the ${n.wtiers[n.wtiers.length - 1].name}.`, "board");
    addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 2, h: `${c.name} to launch a women's team`, body: [`${c.name} will field a women's team from next season, starting in the ${n.wtiers[n.wtiers.length - 1].name}.`] });
  },
  bid(c, o) {
    const p = G.players[o.pid]; if (!p || !p.clubId || p.clubId === c.id || !sameG(p, c)) return;
    if (ironCurtain(p, c)) { inboxAdd(c.id, "Transfers", "Transfer not allowed", `The authorities will not allow a move between East and West Germany for ${pname(p)}.`, "offer"); return; }
    if (G.settings.windows && !inWindow(G.cal.date) && !inWindow(D.add(G.cal.date, 30))) { inboxAdd(c.id, "Transfers", "Bid not sent", `Bids can only be made while the transfer window is open or opening within a month. ${windowLabel(G.cal.date)}.`, "offer"); return; }
    if (c.cash < o.fee) { inboxAdd(c.id, "Finance", "Bid not sent", `You don't have ${fmtMoney(o.fee)} in the bank for ${pname(p)}.`, "offer"); return; }
    const of = newOffer({ type: "transfer", from: c.id, to: p.clubId, pid: p.id, fee: o.fee, terms: o.terms, stage: "club", deal: cleanDeal(o.deal) });
    if (agentOf(p).per === "media" && chance(.5)) addNews({ type: "gossip", tag: "Gossip", nat: G.clubs[p.clubId].nat, clubs: [c.id, p.clubId], players: [p.id], imp: 1, h: `Agent confirms: ${c.name} want ${pname(p)}`, body: [`${agentOf(p).name}, the agent of ${pname(p)}, told reporters that ${c.name} have made an approach. "My client listens to every offer," he said.`] });
    offerLog(of, `${c.name} bid ${fmtMoney(o.fee)}`);
    processOfferAtClubStage(of);
  },
  offerUpdate(c, o) {
    const of = G.offers[o.offerId]; if (!of || of.from !== c.id || !awaitingClub(of)) return;
    if (o.terms) of.terms = o.terms; if (o.deal) of.deal = cleanDeal(o.deal);
    if (of.stage === "club") { if (o.fee) of.fee = o.fee; else if (of.counter) of.fee = of.counter; of.counter = null; of.await = null; offerLog(of, `${c.name} improved the bid to ${fmtMoney(of.fee)}`); processOfferAtClubStage(of); }
    else if (of.stage === "player") { offerLog(of, `${c.name} improved personal terms`); processOfferAtPlayerStage(of); }
  },
  withdraw(c, o) { const of = G.offers[o.offerId]; if (!of || of.from !== c.id) return; of.stage = "withdrawn"; offerLog(of, "Withdrawn"); const s = G.clubs[of.to]; if (s && s.human) inboxAdd(s.id, "Transfers", "Bid withdrawn", `${c.name} withdrew their offer for ${pname(G.players[of.pid])}.`, "offer"); },
  respond(c, o) {
    const of = G.offers[o.offerId]; if (!of || awaitingClub(of) !== c.id) return;
    const p = G.players[of.pid]; const buyer = G.clubs[of.from];
    if (o.action === "accept") { offerLog(of, `${c.name} accepted`); if (of.await === "buyer" && of.counter) of.fee = of.counter; of.counter = null; of.await = null; of.stage = "player"; processOfferAtPlayerStage(of); }
    else if (o.action === "reject") { of.stage = "rejected"; offerLog(of, `${c.name} rejected`); if (buyer.human) inboxAdd(buyer.id, "Transfers", "Bid rejected: " + pname(p), `${c.name} rejected your bid for ${pname(p)}.`, "offer"); }
    else if (o.action === "counter") {
      of.counter = o.fee; offerLog(of, `${c.name} countered with ${fmtMoney(o.fee)}`);
      if (buyer.human) { of.await = "buyer"; inboxAdd(buyer.id, "Transfers", "Counter-offer for " + pname(p), `${c.name} want ${fmtMoney(o.fee)} for ${pname(p)}. Accept or raise in Transfers → My bids.`, "offer", { kind: "offer", id: of.id }); }
      else { const max = aiMaxPrice(p, buyer); if (o.fee <= max) { of.fee = o.fee; of.counter = null; offerLog(of, `${buyer.name} agreed to ${fmtMoney(o.fee)}`); of.stage = "player"; processOfferAtPlayerStage(of); } else { of.stage = "rejected"; offerLog(of, `${buyer.name} walked away`); inboxAdd(c.id, "Transfers", "Buyer walked away", `${buyer.name} would not pay ${fmtMoney(o.fee)} for ${pname(p)}.`, "offer"); } }
    }
  },
  freeAgent(c, o) {
    const p = G.players[o.pid]; if (!p || !sameG(p, c)) return; if (ironCurtain(p, c)) { inboxAdd(c.id, "Transfers", "Transfer not allowed", `The authorities will not allow a move between East and West Germany for ${pname(p)}.`, "offer"); return; } if (p.clubId) { inboxAdd(c.id, "Transfers", "Too late", `${pname(p)} has already signed elsewhere.`, "offer"); return; }
    const of = newOffer({ type: "free", from: c.id, to: null, pid: p.id, fee: 0, terms: o.terms, stage: "player" });
    // rival interest for good free agents
    if (p.ovr > 60 && chance(clamp((p.ovr - 55) / 60, 0, .5))) { const rival = pick(Object.values(G.clubs).filter(x => !x.human && sameG(x, c) && x.id !== c.id && Math.abs(x.rep - c.rep) < 20)); if (rival) { const rt = playerDemand(p, rival, "free"); const mine = termsScore(p, c, o.terms, "free").score; if (mine < 1.08 && chance(.5)) { of.stage = "failed"; offerLog(of, "Signed for " + rival.name); completeTransfer(newOffer({ type: "free", from: rival.id, to: null, pid: p.id, fee: 0, terms: { ...rt, status: rt.status }, stage: "player" })); inboxAdd(c.id, "Transfers", pname(p) + " chose " + rival.name, `${pname(p)} preferred an offer from ${rival.name}.`, "offer"); return; } } }
    processOfferAtPlayerStage(of);
  },
  extend(c, o) {
    const p = G.players[o.pid]; if (!p || p.clubId !== c.id) return;
    const rnds = p.extendAsk && G.meta.simNo - p.extendAsk.sim < 12 ? (p.extendAsk.round || 0) + 1 : 0;
    const ev = evaluateTerms(p, c, o.terms, "extend", rnds);
    if (ev.accept) {
      if (p.con && p.con.loyalty) { c.cash -= p.con.loyalty; ledger(c, "exp", "bonuses", p.con.loyalty); }
      p.con = conFromTerms(o.terms, { until: G.cal.season + o.terms.years, status: o.terms.status || p.con.status, signed: G.cal.season });
      if (o.terms.bonus) { c.cash -= o.terms.bonus; ledger(c, "exp", "bonuses", o.terms.bonus); }
      p.morale = clamp(p.morale + 8, 0, 100); p.extendAsk = null;
      inboxAdd(c.id, "Contracts", "Extended: " + pname(p), `${pname(p)} signed until 30 Jun ${p.con.until} on ${fmtWage(p.con.wage)} as ${STATUS_LABEL[p.con.status].toLowerCase()}.`, "contract");
      newsExtension(p, c);
    } else {
      p.extendAsk = { ...ev.demand, sim: G.meta.simNo, round: rnds };
      inboxAdd(c.id, "Contracts", pname(p) + " wants more", `${pname(p)} rejected the offer. His agent asks for ${fmtWage(ev.demand.wage)}, ${STATUS_LABEL[ev.demand.status].toLowerCase()} status and ${plural(ev.demand.years, "year")}.${p.morale < 35 ? " He is unhappy at the club, which isn't helping." : ""}`, "contract", { kind: "player", id: p.id });
    }
  },
  release(c, o) {
    const p = G.players[o.pid]; if (!p || p.clubId !== c.id) return;
    const comp = p.con ? Math.round(p.con.wage * 52 * Math.max(0, contractYears(p) - .5) * .5) : 0;
    c.cash -= comp; ledger(c, "exp", "compensation", comp);
    p.hist.push({ d: G.cal.date, t: "release", txt: `Released by ${c.name}` });
    setPlayerClub(p, null, null); p.con = null; p.listed = false;
    inboxAdd(c.id, "Contracts", "Released: " + pname(p), `${pname(p)} has left the club. Settlement paid: ${fmtMoney(comp)}.`, "contract");
    if (p.ovr >= 70) newsRelease(p, c);
  },
  loanOut(c, o) {
    const p = G.players[o.pid]; if (!p || p.clubId !== c.id || p.loan) return;
    const myTier = divOf(c).tier;
    const cands = Object.values(G.clubs).filter(x => !x.human && x.id !== c.id && x.nat === c.nat && sameG(x, c) && divOf(x).tier >= myTier && divOf(x).tier <= myTier + 2).map(x => ({ x, need: clubPlayers(x.id, "first").filter(q => q.pos === p.pos).map(q => q.ovr).sort((a, b) => b - a) }))
      .filter(({ need }) => (need[0] || 0) < p.ovr + 4).sort((a, b) => (a.need[0] || 0) - (b.need[0] || 0));
    const t = cands[0];
    if (!t) { inboxAdd(c.id, "Transfers", "No loan club found", `No club wanted ${pname(p)} on loan right now. Try again later.`, "offer"); return; }
    startLoan(p, c, t.x, o.share ?? .6);
  },
  loanIn(c, o) {
    const p = G.players[o.pid]; if (!p || !p.clubId || p.clubId === c.id || p.loan || !sameG(p, c)) return;
    if (ironCurtain(p, c)) { inboxAdd(c.id, "Transfers", "Transfer not allowed", `The authorities will not allow a move between East and West Germany for ${pname(p)}.`, "offer"); return; }
    const owner = G.clubs[p.clubId];
    if (owner.human) { inboxAdd(c.id, "Transfers", "Loan not possible", `${owner.name} are run by another GM. Make them a transfer offer instead.`, "offer"); return; }
    const rk = squadRank(p);
    if (age(p) <= 23 && rk > 13) { startLoan(p, owner, c, o.share ?? .7); }
    else inboxAdd(c.id, "Transfers", "Loan request refused", `${owner.name} want to keep ${pname(p)}.`, "offer");
  },
  hireStaff(c, o) {
    const s = G.staff[o.sid]; if (!s) return;
    const role = o.role || s.role;
    if (role === HOWF_ROLE && !womenOf(c)) { inboxAdd(c.id, "Staff", "No women's team", `A head of women's football needs a women's team to run. Found one first (Office).`, "staff"); return; }
    if (staffSlotsFree(c.id, role) <= 0) { const v = clubStaff(c.id, role).find(x => x.volunteer); if (v) { setStaffClub(v, null); v.con = null; v.volunteer = false; delete G.staff[v.id]; markDirty(); inboxAdd(c.id, "Staff", sname(v) + " steps aside", `Volunteer ${sname(v)} makes way for a paid ${role.toLowerCase()}. Thanks for the help!`, "staff"); } }
    if (staffSlotsFree(c.id, role) <= 0) { inboxAdd(c.id, "Staff", "No vacancy", `You already have the maximum number of ${role.toLowerCase()}s. Dismiss someone first.`, "staff"); return; }
    const dem = staffDemand(s, c, role);
    if (o.wage < dem * .92) { inboxAdd(c.id, "Staff", sname(s) + " declined", `${sname(s)} wants at least ${fmtWage(dem)} to join as ${role.toLowerCase()}.`, "staff"); return; }
    let comp = 0; const old = s.clubId ? G.clubs[s.clubId] : null;
    if (old) { comp = Math.round(s.con.wage * 52 * Math.max(.5, s.con.until - G.cal.season) * .6); if (c.cash < comp) { inboxAdd(c.id, "Staff", "Cannot afford compensation", `${old.name} want ${fmtMoney(comp)} compensation for ${sname(s)}.`, "staff"); return; } c.cash -= comp; old.cash += comp; ledger(c, "exp", "compensation", comp); if (old.human) inboxAdd(old.id, "Staff", sname(s) + " poached", `${c.name} paid ${fmtMoney(comp)} compensation and hired ${sname(s)}.`, "staff"); }
    s.role = role; s.caretaker = false; setStaffClub(s, c.id); s.con = { wage: o.wage, until: G.cal.season + (o.years || 2) };
    s.hist.push({ s: G.cal.season, txt: `Joined ${c.name} as ${role}` });
    if (role === "Head coach") { const care = clubStaff(c.id, "Head coach").filter(x => x.id !== s.id); for (const x of care) { x.role = "Assistant coach"; x.caretaker = false; } c.coachRel = 62; c.coachRequest = null; c._cf = null; newsCoachHired(c, s); }
    inboxAdd(c.id, "Staff", "Hired: " + sname(s), `${sname(s)} joins as ${role.toLowerCase()} on ${fmtWage(o.wage)} until 30 Jun ${s.con.until}.${comp ? " Compensation paid: " + fmtMoney(comp) + "." : ""}`, "staff");
  },
  fireStaff(c, o) {
    const s = G.staff[o.sid]; if (!s || s.clubId !== c.id) return;
    const comp = s.con ? Math.round(s.con.wage * 52 * Math.max(0, s.con.until - G.cal.season) * .5) : 0;
    c.cash -= comp; ledger(c, "exp", "compensation", comp);
    s.hist.push({ s: G.cal.season, txt: `Dismissed by ${c.name}` }); setStaffClub(s, null); s.con = null;
    if (s.role === "Head coach") { c.board = clamp(c.board - 2, 0, 100); newsCoachLeaves(c, s, "sacked"); const asst = clubStaff(c.id, "Assistant coach")[0]; if (asst) { asst.role = "Head coach"; asst.caretaker = true; } c._cf = null; }
    inboxAdd(c.id, "Staff", "Dismissed: " + sname(s), `${sname(s)} has left the club. Compensation paid: ${fmtMoney(comp)}.`, "staff");
  },
  sponsor(c, o) {
    const of = c.sponsorOffers.find(x => x.id === o.offerId); if (!of) return;
    signSponsor(c, of); c.sponsorOffers = c.sponsorOffers.filter(x => x.type !== of.type);
    inboxAdd(c.id, "Commercial", "Sponsor signed", `${G.sponsors[of.spId].name} is our new ${of.type} sponsor: ${fmtMoney(of.amount)} per season for ${plural(of.years, "season")}.`, "finance");
  },
  project(c, o) {
    if (c.cash < o.cost * .25) { inboxAdd(c.id, "Finance", "Project postponed", `We need at least ${fmtMoney(o.cost * .25)} in the bank to start "${o.label}".`, "finance"); return; }
    if (c.projects.some(x => x.key === o.key)) return;
    c.projects.push({ key: o.key, kind: o.kind, label: o.label, stand: o.stand, add: o.add, cost: o.cost, weeks: o.weeks, left: o.weeks, paid: 0 });
    inboxAdd(c.id, "Stadium", "Project started", `Work on "${o.label}" has begun. ${plural(o.weeks, "week")}, ${fmtMoney(o.cost)} paid in weekly instalments.`, "finance");
  },
  board(c, o) {
    let granted = 0; const og = ownerGrant(c, o.amount, o.kind);
    // nobody hands out more than the club can carry: wages up to +40% of the budget, transfers up to what the club and its owner can afford
    const rev = estRevenue(c), own = ownerOf(c); const rich = own.type === "investor" ? clamp(own.wealth / 100, .2, 1) : 0;
    const cap = o.kind === "wage" ? niceRound(Math.max(c.budget.wage * (.25 + rich * .25), rev * .08 / 52)) : niceRound(Math.max(c.cash * .6, rev * (.25 + rich * .75)));
    if (og !== null) granted = og;
    else if (c.board >= 65 && c.cash > o.amount * (o.kind === "wage" ? 60 : 1.4)) granted = o.amount;
    else if (c.board >= 45 && c.cash > o.amount * (o.kind === "wage" ? 30 : .8)) granted = niceRound(o.amount * .5);
    granted = Math.min(granted, cap);
    if (granted && o.kind !== "wage" && granted > c.cash * .6 && own.type === "investor") { const inj = niceRound(granted - c.cash * .6); c.cash += inj; ledger(c, "inc", "owner", inj); }
    if (granted) { if (o.kind === "wage") c.budget.wage += granted; else c.budget.transfer += granted; c.board = clamp(c.board - 2, 0, 100); }
    else c.board = clamp(c.board - 1, 0, 100);
    inboxAdd(c.id, "Board", granted ? "Budget request approved" : "Budget request refused", granted ? `The board released an extra ${fmtMoney(granted)}${o.kind === "wage" ? " per week for wages" : " for transfers"}. Spend it wisely.` : `The board will not release more money at this time. Confidence: ${Math.round(c.board)}%. Cash: ${fmtMoney(c.cash)}.`, "board");
  },
  statement(c, o) { const txt = String(o.text || "").trim().slice(0, 700); if (txt) newsStatement(c, txt); },
  extendStaff(c, o) {
    const s = G.staff[o.sid]; if (!s || s.clubId !== c.id) return;
    const dem = staffDemand(s, c, s.role);
    const ok = o.wage >= dem * .95 && !(s.role === "Head coach" && c.coachRel < 30);
    if (ok) { s.con = { wage: o.wage, until: G.cal.season + o.years }; inboxAdd(c.id, "Staff", "Renewed: " + sname(s), `${sname(s)} signed until 30 Jun ${s.con.until} on ${fmtWage(o.wage)}.`, "staff"); }
    else inboxAdd(c.id, "Staff", sname(s) + " said no", s.role === "Head coach" && c.coachRel < 30 ? `${sname(s)} will not extend while the relationship with the front office is this poor.` : `${sname(s)} wants at least ${fmtWage(dem)}.`, "staff");
  },
  backCoach(c, o) {
    if (c.lastBacked && G.meta.simNo - c.lastBacked < 16) return; const hc = headCoach(c); if (!hc) return;
    c.lastBacked = G.meta.simNo; c.coachRel = clamp(c.coachRel + 6, 0, 100);
    if (clubPos(c.id) > (c.objectives ? c.objectives.target : 99)) c.board = clamp(c.board - 1.5, 0, 100);
    newsBacking(c, hc);
  }
};

function startLoan(p, from, to, share) {
  p.loan = { from: from.id, to: to.id, share: clamp(share, 0, 1), until: G.cal.season };
  setPlayerClub(p, to.id, "first"); p.listed = false;
  p.hist.push({ d: G.cal.date, t: "loan", txt: `Loaned from ${from.name} to ${to.name}` });
  if (from.human) inboxAdd(from.id, "Transfers", "Loan agreed: " + pname(p), `${pname(p)} joins ${to.name} on loan until the end of the season. They pay ${Math.round(share * 100)}% of his wages.`, "transfer");
  if (to.human) inboxAdd(to.id, "Transfers", "Loan signing: " + pname(p), `${pname(p)} arrives on loan from ${from.name} until the end of the season. You pay ${Math.round(share * 100)}% of his wages.`, "transfer");
  G.transfersLog.unshift({ d: G.cal.date, s: G.cal.season, pid: p.id, name: pname(p), pos: p.pos, ovr: p.ovr, from: from.id, fromName: from.name, to: to.id, toName: to.name, fee: 0, type: "loan" });
}
function endLoans() { for (const id in G.players) { const p = G.players[id]; if (p.loan && p.loan.until < G.cal.season) { const from = G.clubs[p.loan.from]; p.loan = null; if (from) setPlayerClub(p, from.id, age(p) >= 21 ? "first" : "u21"); } } }

function staffDemand(s, c, role) { const q = staffRating({ ...s, role: role || s.role }); return niceRound(staffWageFor(q, role || s.role) * (1 + Math.max(0, s.rep - c.rep) / 150)); }

/* ---------- Sponsors ---------- */
function signSponsor(c, of) {
  for (const k in G.scontracts) { const x = G.scontracts[k]; if (x.clubId === c.id && x.type === of.type) delete G.scontracts[k]; }
  const sc = { id: nid("sc"), spId: of.spId, clubId: c.id, type: of.type, amount: of.amount, start: G.cal.season, until: G.cal.season + of.years - 1, bonus: of.bonus || null };
  G.scontracts[sc.id] = sc; return sc;
}
function clubSponsors(cid) { return Object.values(G.scontracts).filter(x => x.clubId === cid); }
function initialSponsors(c) {
  const nat = c.nat; const cands = Object.values(G.sponsors).filter(s => s.nat === nat);
  const tierFor = c.rep > 80 ? 5 : c.rep > 65 ? 4 : c.rep > 52 ? 3 : c.rep > 40 ? 2 : 1;
  const pickSp = () => pick(cands.filter(s => Math.abs(s.tier - tierFor) <= 1)) || pick(cands);
  const mk = (type, sp) => signSponsor(c, { spId: sp.id, type, amount: sponsorValue(type, c.rep, c.fans) * rndf(.85, 1.15), years: rnd(1, 3), bonus: null });
  mk("shirt", pickSp()); mk("boards", pickSp());
  mk("kit", pick(Object.values(G.sponsors).filter(s => s.kit)));
  if (c.rep > 55 && chance(.35)) mk("stadium", pickSp());
}
function generateSponsorOffers(c) {
  c.sponsorOffers = [];
  const have = new Set(clubSponsors(c.id).filter(x => x.until >= G.cal.season).map(x => x.type));
  const nat = c.nat; const tierFor = c.rep > 80 ? 5 : c.rep > 65 ? 4 : c.rep > 52 ? 3 : c.rep > 40 ? 2 : 1;
  const popF = .8 + (c.pop ?? 50) / 250; let locals = Object.values(G.sponsors).filter(s => s.local === c.id);
  if (!locals.length) { makeLocalSponsors(c); locals = Object.values(G.sponsors).filter(s => s.local === c.id); }
  const small = divOf(c).tier >= 2 || c.rep < 50;
  for (const type of ["shirt", "kit", "boards", "stadium", "sleeve", "training", "partner"]) {
    if (have.has(type)) continue;
    if (type === "stadium" && c.rep < 45) continue;
    const localType = type === "sleeve" || type === "training" || type === "partner" || (small && (type === "shirt" || type === "boards"));
    let pool = type === "kit" ? Object.values(G.sponsors).filter(s => s.kit) : localType ? locals.slice() : Object.values(G.sponsors).filter(s => s.nat === nat && !s.kit && !s.local && Math.abs(s.tier - tierFor) <= 1);
    if (localType && (c.pop ?? 50) < 30) pool = pool.slice(0, 1);      // unpopular clubs attract few local backers
    if (localType && (c.pop ?? 50) > 70 && !small && type === "shirt") pool = pool.concat(locals);
    shuffle(pool);
    const base = sponsorValue(type, c.rep, c.fans) * (0.85 + c.mood / 400) * (localType ? popF * 1.1 : popF);
    const d = divOf(c);
    const variants = [
      { years: 1, mult: 1.0, bonus: null },
      { years: 3, mult: .9, bonus: d.tier === 0 ? { cond: "top4", amount: niceRound(base * .5) } : { cond: "promotion", amount: niceRound(base * .8) } },
      { years: 2, mult: .8, bonus: { cond: d.tier === 0 ? "title" : "tophalf", amount: niceRound(base * (d.tier === 0 ? 1 : .35)) } }
    ];
    // every sponsor has its own style: some pay more up front, some prefer long deals or success bonuses
    const conds = d.tier === 0 ? ["title", "top4", "tophalf", "cup"] : ["promotion", "tophalf", "cup", "title"];
    shuffle(variants).forEach((v, i) => { const sp = pool[i]; if (!sp) return;
      const tilt = .88 + h01(sp.id + "tilt") * .24; const years = clamp(v.years + (chance(.35) ? pick([-1, 1]) : 0), 1, 4);
      let bonus = v.bonus; if (chance(.4)) { const cd = pick(conds); bonus = chance(.2) ? null : { cond: cd, amount: niceRound(base * ({ title: 1, top4: .5, tophalf: .3, promotion: .8, cup: .4 })[cd] * rndf(.7, 1.3)) }; }
      c.sponsorOffers.push({ id: nid("so"), spId: sp.id, type, amount: niceRound(base * v.mult * tilt * (1 + (years - v.years) * .03) * rndf(.9, 1.1)), years, bonus, until: D.mk(G.cal.season, 8, 31) }); });
  }
}
function aiChooseSponsors(c) {
  const byType = {}; for (const of of c.sponsorOffers) (byType[of.type] = byType[of.type] || []).push(of);
  for (const t in byType) { const best = byType[t].sort((a, b) => (b.amount * b.years + (b.bonus ? b.bonus.amount * .3 : 0)) - (a.amount * a.years + (a.bonus ? a.bonus.amount * .3 : 0)))[0]; signSponsor(c, best); }
  c.sponsorOffers = [];
}

/* ---------- AI club management ---------- */
function marketSample() {
  const all = Object.values(G.players).filter(p => !p.retired);
  const listed = all.filter(p => p.listed || !p.clubId || contractYears(p) <= 1);
  const rest = shuffle(all.filter(p => p.clubId && !p.listed && contractYears(p) > 1)).slice(0, 700);
  return listed.concat(rest).filter(p => p.squad === "first" || !p.clubId);
}
function fitsPos(p, pos) { return p.pos === pos || (p.alt && p.alt[pos] >= .8); }
function aiTransfers(c, market) {
  const f = coachFormation(c); const avail = availableFor(c, "L").concat(clubPlayers(c.id, "first").filter(p => p.inj));
  const sel = autoXI(c, f, avail, { comp: "L" });
  const firsts = clubPlayers(c.id, "first");
  const wb = wageBill(c.id); const wageRoom = c.budget.wage - wb;
  // surplus handling
  if (firsts.length > G.settings.squadMax - 2) {
    const surplus = firsts.filter(p => !sel.xi.some(x => x.p === p)).sort((a, b) => (a.ovr - age(a) * .3) - (b.ovr - age(b) * .3));
    for (const p of surplus.slice(0, firsts.length - (G.settings.squadMax - 3))) { if (age(p) >= 30 || p.ovr < 50 || chance(.3)) { p.listed = true; } }
    const cut = surplus[0]; if (cut && firsts.length > G.settings.squadMax && contractYears(cut) <= 1) { ORDER_HANDLERS.release(c, { pid: cut.id }); }
  }
  if (sel.xi.length < 11 || firsts.length < G.settings.squadMin + 2) { aiSignFreeAgent(c, market, null); }
  if (c.budget.transfer < 20000 && wageRoom < 200) return;
  // need
  const scored = sel.xi.map(x => ({ pos: x.pos, e: effFast(x.p, x.pos), ovr: x.p.ovr, age: age(x.p) })).sort((a, b) => a.e - b.e);
  const avgE = scored.reduce((s, x) => s + x.e, 0) / Math.max(1, scored.length);
  const need = scored.find(x => x.e < avgE - 3 || x.age >= 33) || (chance(.25) ? scored[0] : null);
  if (!need) return;
  const minOvr = Math.round(need.ovr + 3);
  const cands = market.filter(p => p.clubId !== c.id && sameG(p, c) && !ironCurtain(p, c) && fitsPos(p, need.pos) && p.ovr >= minOvr && age(p) <= 31 && !(p.loan));
  if (!cands.length) return;
  const priced = [];
  for (const p of cands) {
    const seller = p.clubId ? G.clubs[p.clubId] : null;
    if (seller && seller.human && !p.listed && chance(.7)) continue;
    if (seller && divOf(seller).tier < divOf(c).tier && seller.rep > c.rep + 8 && !p.listed) continue;
    const ask = seller ? sellerAsk(p) : 0; const dem = playerDemand(p, c, seller ? "transfer" : "free");
    if (ask > c.budget.transfer || ask > c.cash * .8) continue;
    if (dem.wage > Math.max(wageRoom, 0) * 1.15 + (p.con ? 0 : 0) && dem.wage > wageFor(need.ovr, divOf(c).rep, c.g) * 1.4) continue;
    priced.push({ p, ask, dem, score: (p.ovr - need.ovr) * 2 + (age(p) < 24 ? (p.pot - p.ovr) * .3 : 0) - ask / Math.max(1, c.budget.transfer) * 6 });
  }
  if (!priced.length) return;
  priced.sort((a, b) => b.score - a.score);
  const t = priced[Math.min(priced.length - 1, rnd(0, 2))];
  aiBuyPlayer(c, t.p, t.dem, t.ask);
}
/* a computer-run front office tries to buy one specific player; returns "free" | "bid" | "done" | "" */
function aiBuyPlayer(c, p, dem, ask) {
  const seller = p.clubId ? G.clubs[p.clubId] : null; dem = dem || playerDemand(p, c, seller ? "transfer" : "free"); ask = ask != null ? ask : seller ? sellerAsk(p) : 0;
  const t = { dem, ask };
  const terms = { wage: t.dem.wage, years: t.dem.years, status: t.dem.status, rel: 0, bonus: 0 };
  if (!seller) { const of = newOffer({ type: "free", from: c.id, to: null, pid: p.id, fee: 0, terms, stage: "player", ai: true }); processOfferAtPlayerStage(of); return p.clubId === c.id ? "done" : "free"; }
  if (seller.human) {
    if (Object.values(G.offers).some(o => o.pid === p.id && awaitingClub(o))) return "";
    const fee = niceRound(Math.min(c.budget.transfer, playerValue(p) * rndf(.88, 1.12)));
    const deal = chance(.45) ? { inst: chance(.6) ? rnd(2, 3) : 1, sellOn: chance(.35) ? pick([10, 15, 20]) : 0, addOns: chance(.4) ? [{ c: pick(["apps", "goals", "promo"]), n: pick([20, 25, 30]), amt: niceRound(fee * rndf(.05, .15)) }] : [] } : null;
    const of = newOffer({ type: "transfer", from: c.id, to: seller.id, pid: p.id, fee, terms, stage: "club", ai: true, deal });
    offerLog(of, `${c.name} bid ${fmtMoney(fee)}`); processOfferAtClubStage(of); return "bid";
  }
  const fee = niceRound(Math.min(c.budget.transfer, t.ask * rndf(.9, 1.02)));
  const r = sellerResponse(p, fee);
  const finalFee = r.r === "accept" ? fee : r.r === "counter" && r.amount <= aiMaxPrice(p, c) ? r.amount : 0;
  if (!finalFee) return "";
  const ev = evaluateTerms(p, c, terms, "transfer");
  if (!ev.accept) { terms.wage = niceRound(ev.demand.wage); terms.status = ev.demand.status; if (!evaluateTerms(p, c, terms, "transfer").accept) return ""; }
  // computer clubs structure deals too: bigger fees are often paid in instalments, young players get sell-on clauses
  const aiDeal = cleanDeal({ inst: finalFee > 2e6 * TX() && chance(.35) ? rnd(2, 3) : 1, sellOn: age(p) <= 23 && chance(.3) ? pick([10, 15, 20]) : 0, addOns: chance(.25) ? [{ c: POS_GROUP[p.pos] === "FWD" && chance(.5) ? "goals" : "apps", n: pick([10, 20, 30]), amt: niceRound(finalFee * rndf(.05, .15)) }] : [] });
  completeTransfer(newOffer({ type: "transfer", from: c.id, to: seller.id, pid: p.id, fee: finalFee, terms, stage: "player", ai: true, deal: aiDeal }));
  return p.clubId === c.id ? "done" : "";
}
function aiSignFreeAgent(c, market, pos) {
  const fas = (market || freeAgents()).filter(p => !p.clubId && sameG(p, c) && !ironCurtain(p, c) && (!pos || fitsPos(p, pos))).sort((a, b) => b.ovr - a.ovr);
  const avg = squadStrength(c.id);
  const okC = x => compFee(x) <= c.budget.transfer;
  const p = fas.find(x => x.ovr >= avg - 12 && x.ovr <= avg + 6 && okC(x)) || fas.find(x => x.ovr >= avg - 18 && okC(x));
  if (!p) return;
  const dem = playerDemand(p, c, "free");
  const of = newOffer({ type: "free", from: c.id, to: null, pid: p.id, fee: 0, terms: { wage: dem.wage, years: Math.min(2, dem.years), status: dem.status, rel: 0, bonus: 0 }, stage: "player", ai: true });
  processOfferAtPlayerStage(of);
}
function aiRenewals(c) {
  const m = D.m(G.cal.date); if (!(m >= 1 && m <= 5)) return;
  for (const p of clubPlayers(c.id)) {
    if (!p.con || contractYears(p) > 1 || p.loan || !chance(.12)) continue;
    const rk = squadRank(p); const a = age(p);
    const keep = p.squad !== "first" ? (p.pot >= squadStrength(c.id) - 4 && a <= 23) : (rk <= 18 && a <= 32) || (rk <= 6 && a <= 34);
    if (!keep) continue;
    const dem = playerDemand(p, c, "extend");
    const t = { wage: dem.wage, years: a > 31 ? 1 : dem.years, status: p.squad === "first" ? dem.status : "youth", rel: 0 };
    if (evaluateTerms(p, c, t, "extend").accept) { p.con = { ...p.con, wage: t.wage, until: G.cal.season + t.years, status: t.status }; }
  }
}
function aiStaff(c) {
  { const hc = headCoach(c); if (hc && hc.caretaker && !c.human && vacancyDue(c)) { aiFillVacancy(c); } else if (!hc && c.vacancy && !c.human) { if (vacancyDue(c)) aiFillVacancy(c); } }
  if (!headCoach(c) && !(c.vacancy && !vacancyDue(c))) {
    const pool = freeStaff().filter(s => s.role === "Head coach" || (s.role === "Assistant coach" && hcRating(s) > 45)).sort((a, b) => hcRating(b) - hcRating(a));
    const fit = pool.find(s => staffDemand(s, c, "Head coach") <= c.budget.wage * .08 + 800) || pool[pool.length - 1];
    if (fit) { fit.role = "Head coach"; setStaffClub(fit, c.id); fit.con = { wage: staffDemand(fit, c, "Head coach"), until: G.cal.season + rnd(1, 3) }; for (const x of clubStaff(c.id, "Head coach")) if (x !== fit) { x.role = "Assistant coach"; x.caretaker = false; } c._cf = null; c.coachRel = 62; newsCoachHired(c, fit); }
  }
  if (volunteerClub(c)) for (const role of ["Groundskeeper", "Youth coach", "Physio"]) if (!clubStaff(c.id, role).length && chance(.5)) { const s = makeVolunteer(makeStaff({ nat: hnat(c), role, q: rnd(25, 50), clubId: c.id, age: rnd(28, 68) })); s.con.until = G.cal.season + 1; }
  for (const role of ["Assistant coach", "Physio", "Youth coach", "Scout"]) {
    if (clubStaff(c.id, role).length === 0 && chance(.3)) { const s = freeStaff().filter(x => x.role === role).sort((a, b) => staffRating(b) - staffRating(a))[rnd(0, 3)]; if (s) { setStaffClub(s, c.id); s.con = { wage: staffDemand(s, c, role), until: G.cal.season + rnd(1, 3) }; } }
  }
}
function aiBoardFiresCoach(c) {
  if (c.human) return; const hc = headCoach(c); if (!hc || hc.caretaker) return;
  const played = standingsCached(c.divId).find(r => r.id === c.id); if (!played || played.p < 8) return;
  const pos = played.pos; const tgt = c.objectives ? c.objectives.target : 10;
  const gap = pos - tgt;
  if (gap >= 4 && c.board < 38 && chance(.2)) {
    setStaffClub(hc, null); hc.con = null; hc.hist.push({ s: G.cal.season, txt: "Sacked by " + c.name });
    newsCoachLeaves(c, hc, "sacked"); c.board = clamp(c.board + 8, 0, 100); c._cf = null;
    carouselLog("sack", c, hc); vacancyOpen(c, "sacked");
  }
}
function aiManage(date, report) {
  const win = inWindow(date) || !G.settings.windows;
  const market = win ? marketSample() : null;
  const deadline = (D.m(date) === 8 && D.d(date) >= 25) || (D.m(date) === 1 && D.d(date) >= 25);
  for (const c of Object.values(G.clubs)) {
    if (c.human) { try { deputyManage(c, date, win, market, deadline); if (mgrOnly(c) && !isMidweek(date)) { mreqWeekly(c, date); if (chance(.25)) aiStaff(c); } } catch (e) { console.warn("deputy", e); } continue; }
    if (win && chance(D.m(date) === 7 ? .35 : deadline ? .45 : .2)) aiTransfers(c, market);
    else if (!win && clubPlayers(c.id, "first").filter(p => !p.inj).length < G.settings.squadMin) aiSignFreeAgent(c, null, null);
    if (!isMidweek(date)) { aiRenewals(c); if (chance(.25)) aiStaff(c); aiBoardFiresCoach(c); }
  }
}

