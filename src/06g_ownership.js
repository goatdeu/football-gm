/* =====================================================================
   06g OWNERSHIP — members' clubs, boards, presidents, investors
   Who owns the club decides how much money there is, how patient they
   are and whose opinion counts: the fans, a board, one man, or a fund.
   ===================================================================== */

const OWNER_TYPES = {
  members: { label: "Members' club", desc: "Owned by its members. The fans elect the leadership, so their mood counts double. Little outside money, but a patient, loyal base.", budget: .8, patience: 1.25, fanWeight: 2 },
  board: { label: "Board of directors", desc: "A traditional company run by a board. Sensible budgets and steady expectations.", budget: 1, patience: 1, fanWeight: 1 },
  president: { label: "President-owner", desc: "One man owns the club and makes the calls. Generous in good moods, ruthless in bad ones.", budget: 1.1, patience: .75, fanWeight: .8 },
  investor: { label: "Investor-owned", desc: "Bought by a wealthy investor or fund. Big money, big expectations — and they may sell up if it goes wrong.", budget: 1.45, patience: .85, fanWeight: .6 }
};
const OWNER_MIX = { de: { members: 6, board: 2, investor: 1 }, es: { members: 2, board: 4, president: 2, investor: 1 }, it: { president: 5, board: 2, investor: 2 }, en: { board: 4, investor: 4, president: 1 }, sc: { board: 5, members: 2, investor: 1 }, fr: { board: 4, president: 2, investor: 2 }, nl: { board: 6, members: 2, investor: 1 }, pt: { members: 3, board: 3, president: 2 }, be: { board: 4, president: 2, investor: 2 }, at: { members: 4, board: 3, investor: 1 }, se: { members: 6, board: 2 }, dk: { board: 5, investor: 2 }, br: { members: 6, board: 1, investor: 2 }, ar: { members: 8, president: 1 }, co: { board: 4, president: 3 }, mx: { board: 3, investor: 4, president: 2 }, us: { investor: 8, board: 1 }, jp: { board: 7, investor: 1 }, kr: { board: 7 }, ma: { members: 3, board: 3, president: 2 }, ng: { board: 5, president: 2 }, au: { investor: 5, board: 3 } };

function makeOwner(c, type) {
  type = type || wpick(OWNER_MIX[c.nat] || { board: 1 });
  const pool = poolFor(localPool(c.nat)); const person = pick(pool.first) + " " + pick(pool.last);
  const o = { type, since: G.cal.season, wealth: type === "investor" ? rnd(55, 98) : type === "president" ? rnd(35, 85) : type === "members" ? rnd(15, 45) : rnd(25, 65), patience: rnd(30, 85) };
  o.name = type === "members" ? "Members' assembly" : type === "board" ? `Board chaired by ${person}` : type === "president" ? person : pick([`${person} (businessman)`, `${pick(["Northstar", "Meridian", "Granite", "Blue Harbour", "Atlas", "Crescent"])} Capital`, `${person} Holdings`]);
  if (type === "members") o.president = person;
  c.owner = o; return o;
}
const ownerOf = c => c.owner || makeOwner(c);
function ownerBudgetMult(c) { const o = ownerOf(c); const t = OWNER_TYPES[o.type] || OWNER_TYPES.board; return t.budget * (o.type === "president" || o.type === "investor" ? .8 + o.wealth / 250 : 1); }

/* weekly: owners react differently to the same results */
function ownerWeekly(c, boardDelta) {
  const o = ownerOf(c); const t = OWNER_TYPES[o.type];
  const d = boardDelta < 0 ? boardDelta * (1 / t.patience - 1) * (1 - o.patience / 200) : boardDelta * (o.type === "president" ? .5 : 0);
  let extra = d;
  if (t.fanWeight !== 1) extra += (c.mood - 50) / 400 * (t.fanWeight - 1);
  c.board = clamp(c.board + extra, 0, 100);
}
/* season start: investments, AGMs, elections, takeovers */
function ownerSeason(c) {
  const o = ownerOf(c); const rev = estRevenue(c);
  if (o.type === "investor" && chance(.45 * o.wealth / 100)) { const amt = niceRound(rev * rndf(.25, .9) * o.wealth / 100); c.cash += amt; ledger(c, "inc", "owner", amt); c.budget.transfer += Math.round(amt * .7); if (c.human) inboxAdd(c.id, "Owner", "New investment", `${o.name} is putting ${fmtMoney(amt)} into the club. Most of it is earmarked for transfers — expectations have risen accordingly.`, "board"); if (amt > rev * .4) addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 3, h: `${o.name} pump ${fmtMoney(amt)} into ${c.name}`, body: [`${c.name}'s owners have announced a major cash injection. Rivals fear an arms race.`] }); }
  if (o.type === "president") { const mood = c.board >= 60 ? "generous" : c.board < 35 ? "furious" : "calm"; if (mood === "generous" && chance(.35)) { const amt = niceRound(rev * rndf(.1, .35) * o.wealth / 100); c.cash += amt; c.budget.transfer += amt; ledger(c, "inc", "owner", amt); if (c.human) inboxAdd(c.id, o.name, "A present from the president", `The president is happy and has added ${fmtMoney(amt)} to the transfer budget. "Buy me a striker," he says.`, "board"); } if (mood === "furious") { c.budget.transfer = niceRound(c.budget.transfer * .7); if (c.human) inboxAdd(c.id, o.name, "The president is not amused", `After last season the president has cut the transfer budget by 30%.`, "board"); } }
  if (o.type === "members") {
    const approval = clamp(Math.round(35 + c.board * .35 + c.mood * .3 + rnd(-8, 8)), 5, 98); o.lastVote = { s: G.cal.season, approval };
    if (c.human) inboxAdd(c.id, "Members' assembly", `Annual general meeting: ${approval}% approval`, `At the annual general meeting ${approval}% of the members approved the club's management.${approval < 50 ? " The mood in the hall was hostile — the board will be watching closely." : " A vote of confidence."}`, "board");
    if (approval < 50) c.board = clamp(c.board - 6, 0, 100); else c.board = clamp(c.board + 3, 0, 100);
    if ((G.cal.season - o.since) % 4 === 0 && G.cal.season !== o.since) { const pool = poolFor(localPool(hnat(c))); const cand = pick(pool.first) + " " + pick(pool.last); const won = approval < 55 || chance(.3); if (won) { o.president = cand; o.patience = rnd(30, 85); if (c.human) inboxAdd(c.id, "Members' assembly", "New club president elected", `The members elected ${cand} as the new club president. He promised ${pick(["more investment in the academy", "lower ticket prices", "a return to the club's roots", "a new training ground", "success on the pitch"])}.`, "board"); addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 2, h: `${cand} elected president of ${c.name}`, body: [`${c.name}'s members have voted in ${cand} as the new president.`] }); } }
  }
  // takeovers: clubs in trouble attract buyers; investors may sell
  if ((o.type === "board" || o.type === "president") && c.cash < 0 && chance(.25)) { const old = o.name; makeOwner(c, "investor"); c.owner.since = G.cal.season; const amt = niceRound(rev * rndf(.3, .8)); c.cash += amt; ledger(c, "inc", "owner", amt); addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 3, h: `Takeover at ${c.name}`, body: [`${c.owner.name} has bought ${c.name} from ${old}, clearing debts with a ${fmtMoney(amt)} injection.`] }); if (c.human) inboxAdd(c.id, "Owner", "The club has new owners", `${c.owner.name} has taken over the club and injected ${fmtMoney(amt)}. They will expect progress.`, "board"); }
  else if (o.type === "investor" && c.board < 30 && chance(.3)) { const old = o.name; makeOwner(c, chance(.5) ? "board" : "president"); c.owner.since = G.cal.season; addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 3, h: `${old} sell ${c.name}`, body: [`Frustrated by results, ${old} have sold the club to ${c.owner.name}.`] }); if (c.human) inboxAdd(c.id, "Owner", "Change of ownership", `${old} have sold the club to ${c.owner.name}. Budgets will be more modest from now on.`, "board"); }
}
/* how an owner answers the GM's request for money */
function ownerGrant(c, amount, kind) {
  const o = ownerOf(c); const need = kind === "wage" ? amount * 40 : amount;
  if (o.type === "investor") return c.board >= 40 && o.wealth > 50 ? amount : c.board >= 25 ? niceRound(amount * .5) : 0;
  if (o.type === "president") return c.board >= 55 ? (chance(.7) ? amount : niceRound(amount * .5)) : c.board < 35 ? 0 : (chance(.4) ? niceRound(amount * .5) : 0);
  if (o.type === "members") return c.cash > need * 2 && c.board >= 55 ? niceRound(amount * .5) : 0;
  return null; // board: default rules
}

