/* =====================================================================
   06m DEALS — smooth market values, structured transfer fees, contract
   clauses, agents & agencies, sponsor haggling, stadium name pride,
   pre-season training camps
   ===================================================================== */

/* ---------- market value: continuous, and it moves gradually ---------- */
const lerpPts = (x, pts) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return pts[pts.length - 1][1]; };
const ageYears = p => Math.max(14, D.diff(p.born, G.cal.date) / 365.25);
function monthsLeft(p) { if (!p.con) return 0; return Math.max(0, D.diff(G.cal.date, D.mk(p.con.until, 6, 30)) / 30.44); }
function valueTarget(p) {
  const a = ageYears(p);
  const v = MX() * 16000 * Math.pow(1.155, p.ovr - 40);
  const af = lerpPts(a, [[17, 1.32], [19, 1.3], [23, 1.2], [27, 1], [29, .86], [30, .72], [31, .57], [32, .44], [34, .3], [37, .18]]);
  const pf = 1 + Math.max(0, (p.pot || p.ovr) - p.ovr) / 40 * clamp((27 - a) / 3, .3, 1);
  const cf = !p.clubId ? .25 : clamp(.4 + .6 * Math.min(1, monthsLeft(p) / 30), .4, 1);
  return niceRound(v * af * pf * cf);
}
function updateValue(p, k = .25) { const t = valueTarget(p); p.value = p.value > 0 && isFinite(p.value) ? niceRound(p.value + (t - p.value) * k) : t; }

/* ---------- structured transfer fees ---------- */
const ADDON_TYPES = { apps: "after {n} league appearances", goals: "after {n} goals", promo: "if we win promotion", trophy: "if we win a trophy", cap: "after his first international cap" };
function addOnProb(p, a) { const g = POS_GROUP[p.pos]; if (a.c === "apps") return clamp(.75 - (a.n - 20) / 60, .2, .8); if (a.c === "goals") return g === "FWD" ? clamp(.6 - (a.n - 8) / 40, .1, .7) : g === "MID" ? .2 : .04; if (a.c === "promo") return .2; if (a.c === "trophy") return .12; if (a.c === "cap") return p.caps ? 0 : clamp((p.ovr - 60) / 40, .05, .6); return .3; }
/* what a structured offer is worth to the seller today */
function dealWorth(o) {
  const p = G.players[o.pid]; const d = o.deal || {}; const n = clamp(d.inst || 1, 1, 4); const part = o.fee / n;
  let w = 0; for (let i = 0; i < n; i++) w += part * Math.pow(.92, i);
  if (d.sellOn && p) w += d.sellOn / 100 * playerValue(p) * .35;
  for (const a of d.addOns || []) if (p) w += (a.amt || 0) * addOnProb(p, a) * .8;
  return w;
}
/* keep deal structures within sensible limits (team files can be edited by hand) */
function cleanDeal(d) {
  if (!d || typeof d !== "object") return null;
  const inst = clamp(Math.round(+d.inst || 1), 1, 4), sellOn = [0, 5, 10, 15, 20, 25, 30].includes(+d.sellOn) ? +d.sellOn : 0;
  const addOns = (Array.isArray(d.addOns) ? d.addOns : []).filter(a => a && ADDON_TYPES[a.c] && +a.amt > 0).slice(0, 5).map(a => ({ c: a.c, n: clamp(Math.round(+a.n || 0), 0, 200), amt: Math.round(clamp(+a.amt, 0, 5e8)) }));
  return inst > 1 || sellOn || addOns.length ? { inst, sellOn, addOns } : null;
}
function dealText(o) {
  const d = o.deal; if (!d) return ""; const bits = [];
  if (d.inst > 1) bits.push(`in ${d.inst} yearly instalments`);
  if (d.sellOn) bits.push(`${d.sellOn}% sell-on`);
  for (const a of d.addOns || []) if (a.amt) bits.push(`+${fmtMoney(a.amt)} ${ADDON_TYPES[a.c].replace("{n}", a.n)}`);
  return bits.join(" · ");
}
const upfrontOf = o => o.deal && o.deal.inst > 1 ? niceRound(o.fee / o.deal.inst) : o.fee;
/* at completion: pay the first part, schedule the rest, settle the old sell-on clause */
function settleDeal(o, p, buyer, seller, fee) {
  const up = seller ? upfrontOf(o) : 0;
  if (seller && o.deal && o.deal.inst > 1) { G.payments = G.payments || []; const rest = fee - up; const n = o.deal.inst - 1; for (let i = 1; i <= n; i++) G.payments.push({ from: buyer.id, to: seller.id, amt: niceRound(rest / n), due: G.cal.season + i, pid: p.id, why: "instalment" }); }
  if (seller && p.sellOn && p.sellOn.club !== buyer.id && G.clubs[p.sellOn.club] && fee > 0) {
    const cut = niceRound(fee * p.sellOn.pct / 100); const rc = G.clubs[p.sellOn.club];
    seller.cash -= cut; ledger(seller, "exp", "transfers", cut); rc.cash += cut; ledger(rc, "inc", "transfers", cut);
    if (rc.human) inboxAdd(rc.id, "Transfers", "Sell-on fee: " + pname(p), `${pname(p)} moved from ${seller.name} to ${buyer.name} for ${fmtMoney(fee)}. Our ${p.sellOn.pct}% sell-on clause brings in ${fmtMoney(cut)}.`, "transfer");
    if (seller.human) inboxAdd(seller.id, "Transfers", "Sell-on fee paid", `${rc.name} held a ${p.sellOn.pct}% sell-on clause on ${pname(p)}: ${fmtMoney(cut)} went to them.`, "transfer");
  }
  p.sellOn = seller && o.deal && o.deal.sellOn ? { club: seller.id, pct: o.deal.sellOn } : (seller ? null : p.sellOn || null);
  p.addOns = seller && o.deal && (o.deal.addOns || []).some(a => a.amt) ? o.deal.addOns.filter(a => a.amt).map(a => ({ ...a, from: buyer.id, to: seller.id, s: G.cal.season, ap0: p.tot.ap, g0: p.tot.g, caps0: p.caps || 0 })) : null;
  return up;
}
function payAddOn(p, a, why) {
  const f = G.clubs[a.from], t = G.clubs[a.to]; if (!f || !t) return;
  f.cash -= a.amt; ledger(f, "exp", "transfers", a.amt); t.cash += a.amt; ledger(t, "inc", "transfers", a.amt);
  if (f.human) inboxAdd(f.id, "Transfers", "Add-on due: " + pname(p), `${pname(p)} triggered a clause in his transfer (${why}). We paid ${fmtMoney(a.amt)} to ${t.name}.`, "transfer");
  if (t.human) inboxAdd(t.id, "Transfers", "Add-on received: " + pname(p), `${pname(p)} triggered a clause in his transfer to ${f.name} (${why}). We receive ${fmtMoney(a.amt)}.`, "transfer");
}
function dealsWeekly() {
  if (campWindow(G.cal.date)) aiCamps();
  for (const p of Object.values(G.players)) {
    updateValue(p, .2);
    if (!p.addOns) continue;
    p.addOns = p.addOns.filter(a => {
      if (p.clubId !== a.from) return false; const c = G.clubs[a.from];
      const hit = a.c === "apps" ? p.tot.ap - a.ap0 >= a.n : a.c === "goals" ? p.tot.g - a.g0 >= a.n : a.c === "cap" ? (p.caps || 0) > a.caps0 : a.c === "promo" ? c.hist.some(h => h.moved === "up" && h.s > a.s) : a.c === "trophy" ? c.trophies.some(t => t.s >= a.s) : false;
      if (hit) { payAddOn(p, a, ADDON_TYPES[a.c].replace("{n}", a.n)); return false; }
      return true;
    });
    if (!p.addOns.length) p.addOns = null;
  }
}
function paymentsDue(S) {
  const keep = [];
  for (const x of G.payments || []) {
    if (x.due > S) { keep.push(x); continue; }
    const f = G.clubs[x.from], t = G.clubs[x.to]; if (!f || !t) continue;
    f.cash -= x.amt; ledger(f, "exp", "transfers", x.amt); t.cash += x.amt; ledger(t, "inc", "transfers", x.amt);
    const p = player(x.pid);
    if (f.human) inboxAdd(f.id, "Finance", "Instalment paid", `We paid ${fmtMoney(x.amt)} to ${t.name} — an instalment for ${p ? pname(p) : "a player"}.`, "finance");
    if (t.human) inboxAdd(t.id, "Finance", "Instalment received", `${f.name} paid ${fmtMoney(x.amt)} — an instalment for ${p ? pname(p) : "a player"}.`, "finance");
  }
  G.payments = keep;
}
const owedBy = cid => (G.payments || []).filter(x => x.from === cid).reduce((s, x) => s + x.amt, 0);
const owedTo = cid => (G.payments || []).filter(x => x.to === cid).reduce((s, x) => s + x.amt, 0);

/* ---------- contract clauses ---------- */
const expApps = s => ({ key: 32, first: 26, rotation: 15, backup: 6, youth: 3 })[s] ?? 15;
/* extra weekly money the clauses are worth to the player (can be negative) */
function clauseWorth(p, t) {
  const yrs = t.years || 2; let x = 0;
  x += (t.appFee || 0) * expApps(t.status) / 52;
  x += (t.loyalty || 0) / yrs / 52;
  x += (t.promoBonus || 0) * .15 / yrs / 52;
  x += (t.wage || 0) * (t.rise || 0) / 100 * (yrs - 1) / 2;
  x -= (t.wage || 0) * (t.relCut || 0) / 100 * .18 * (agentOf(p).per === "shark" ? 1.6 : 1);
  return x;
}
function conFromTerms(t, base) { const n = (v, hi) => clamp(Math.round(+v || 0), 0, hi); return { ...(base || {}), wage: t.wage, rel: t.rel || 0, bonusGoal: t.bonusGoal || 0, appFee: n(t.appFee, 1e7), rise: n(t.rise, 20), relCut: n(t.relCut, 50), loyalty: n(t.loyalty, 1e9), promoBonus: n(t.promoBonus, 1e9) }; }
function clausesRollover(S) {
  for (const p of Object.values(G.players)) {
    const c = p.con; if (!c || !p.clubId) continue;
    if (c.rise && c.until >= S) c.wage = niceRound(c.wage * (1 + c.rise / 100));
    if (c.loyalty && c.until === S - 1) { const cl = G.clubs[p.clubId]; if (cl) { cl.cash -= c.loyalty; ledger(cl, "exp", "bonuses", c.loyalty); if (cl.human) inboxAdd(cl.id, "Contracts", "Loyalty bonus: " + pname(p), `${pname(p)} saw out his contract and received his ${fmtMoney(c.loyalty)} loyalty bonus.`, "contract"); } }
  }
}
function clausesMoved(c, dir) {
  for (const p of clubPlayers(c.id)) { const k = p.con; if (!k) continue;
    if (dir === "down" && k.relCut && !k.cutDone) { k.wage = niceRound(k.wage * (1 - k.relCut / 100)); k.cutDone = true; }
    if (dir === "up" && k.promoBonus) { c.cash -= k.promoBonus; ledger(c, "exp", "bonuses", k.promoBonus); k.promoBonus = 0; }
  }
}

/* ---------- agents & agencies ---------- */
const AGENT_TYPES = {
  shark: { label: "Shark", desc: "Squeezes every cent out of a deal and loves a big move. Talks down slowly.", demand: 1.1, soften: .015, fee: [8, 10] },
  hardball: { label: "Hard bargainer", desc: "Sets a price and barely moves. What he asks is what he gets.", demand: 1.05, soften: .006, fee: [6, 8] },
  friendly: { label: "Easy-going", desc: "Wants his client happy and settled. Meets you halfway.", demand: .96, soften: .035, fee: [4, 6] },
  lazy: { label: "Slow", desc: "Takes his time. Deals drag, but he rarely stirs up trouble.", demand: 1, soften: .02, fee: [4, 6] },
  media: { label: "Media darling", desc: "Talks to the papers during negotiations. Expect headlines.", demand: 1.03, soften: .025, fee: [6, 8] },
  family: { label: "Family", desc: "A relative looks after him: loyal to the club he's at, protective, and quick to feel insulted by a lowball offer.", demand: .98, soften: .02, fee: [0, 3] }
};
const AGENCY_WORDS = ["Elite", "Prime", "North", "Pinnacle", "Apex", "Crown", "Global", "Vista", "Stellar", "Blue Line", "First Touch", "Goalline", "Keystone", "Meridian", "Summit", "Libero"];
const AGENCY_TAIL = ["Sports", "Management", "Sports Group", "Talent", "Football Agency", "Partners", "Athletes"];
function ensureAgents() {
  if (G.agents && Object.keys(G.agents).length) return G.agents;
  G.agents = {}; const seed = G.meta.fileId || "x";
  for (let i = 0; i < 44; i++) {
    const nat = Object.keys(G.nations)[i % Object.keys(G.nations).length] || "de"; const pool = poolFor(localPool(nat));
    const per = hpick(["shark", "shark", "hardball", "hardball", "friendly", "friendly", "friendly", "lazy", "media"], seed + "at" + i);
    const t = AGENT_TYPES[per]; const big = i < 8;
    G.agents["ag" + i] = { id: "ag" + i, name: hpick(pool.first, seed + "af" + i) + " " + hpick(pool.last, seed + "al" + i), agency: hpick(AGENCY_WORDS, seed + "aw" + i) + " " + hpick(AGENCY_TAIL, seed + "an" + i), per, fee: t.fee[0] + (hashStr(seed + "fee" + i) % (t.fee[1] - t.fee[0] + 1)), big, nat };
  }
  return G.agents;
}
/* every player has an agent: agency people, or a family member */
function agentOf(p) {
  if (!p) return { per: "friendly", name: "—", fee: 5 };
  if (p._ag && (G.agents || {})[p._ag]) return G.agents[p._ag];
  if (p.famAgent) return p.famAgent;
  const ags = Object.values(ensureAgents()); const r = h01(p.id + "agent");
  if (r < .09 && p.ovr < 84) { // a relative
    const dad = p.fatherId && player(p.fatherId); const rel = dad ? "Father" : hpick(["Father", "Mother", "Brother", "Uncle"], p.id + "rel");
    const pool = poolFor(localPool(p.nat)); const fn = dad ? dad.fn : rel === "Mother" ? hpick(pool.female || pool.first, p.id + "mf") : hpick(pool.first, p.id + "ff");
    p.famAgent = { id: null, name: fn + " " + p.ln, agency: rel, per: "family", fee: hashStr(p.id + "fam") % 4, rel };
    p.ag = p.famAgent.fee; return p.famAgent;
  }
  const good = p.ovr >= 74; const list = ags.filter(a => a.big === good) .length ? ags.filter(a => a.big === good) : ags;
  const a = list[hashStr(p.id + "ag") % list.length]; p._ag = a.id; p.ag = a.fee; return a;
}
const agentType = p => AGENT_TYPES[agentOf(p).per] || AGENT_TYPES.friendly;

/* ---------- sponsors: haggling and the stadium name ---------- */
function haggleSponsor(c, o) {
  const of = c.sponsorOffers.find(x => x.id === o.offerId); if (!of || of.haggled) return;
  const pct = clamp(+o.pct || .1, .03, .4); of.haggled = true; const sp = G.sponsors[of.spId];
  const odds = clamp(.92 - pct * 2.6 + ((c.pop ?? 50) - 50) / 120 + (c.mood - 50) / 300, .05, .95);
  if (R() < odds) { of.amount = niceRound(of.amount * (1 + pct)); inboxAdd(c.id, "Commercial", `${sp ? sp.name : "Sponsor"} improve their offer`, `After some back and forth, ${sp ? sp.name : "the sponsor"} agreed to ${fmtMoney(of.amount)} per season (+${Math.round(pct * 100)}%).`, "finance"); }
  else if (pct >= .15 && R() < .55) { c.sponsorOffers = c.sponsorOffers.filter(x => x !== of); inboxAdd(c.id, "Commercial", `${sp ? sp.name : "Sponsor"} walk away`, `${sp ? sp.name : "The sponsor"} felt the demand of +${Math.round(pct * 100)}% was unreasonable and withdrew the offer.`, "finance"); }
  else inboxAdd(c.id, "Commercial", `${sp ? sp.name : "Sponsor"} won't move`, `${sp ? sp.name : "The sponsor"} kept the offer at ${fmtMoney(of.amount)}. It is still on the table.`, "finance");
}
const hasNamingDeal = c => Object.values(G.scontracts).some(x => x.clubId === c.id && x.type === "stadium" && x.until >= G.cal.season);
function stadiumPrideWeekly(c) { if (gOf(c) === "f" || c.guest) return; if (!hasNamingDeal(c)) { c.mood = clamp(c.mood + .12, 0, 100); if (chance(.1)) popAdd(c, .3); } }

/* ---------- pre-season training camps ---------- */
const CAMPS = {
  home: { label: "Stay at home", desc: "Train at your own ground. Free, no extras.", cost: 0 },
  local: { label: "Regional training camp", desc: "A week at a sports school nearby: a little team spirit and tactical work.", cost: 18000, fam: 5, morale: 2 },
  alps: { label: "Mountain camp in the Alps", desc: "Fresh air, hard work: fitness and tactical drilling, good for team spirit.", cost: 70000, fam: 9, morale: 3, fit: 1.35 },
  altitude: { label: "High-altitude camp", desc: "Brutal but effective: the biggest fitness gain — and a higher risk of knocks.", cost: 95000, fam: 5, morale: -1, fit: 1.6, inj: .08 },
  beach: { label: "Beach camp on the Mediterranean", desc: "Sun, sea and double sessions. The players love it.", cost: 80000, fam: 6, morale: 8, fit: 1.2 },
  asia: { label: "Promotional tour of Asia", desc: "Money and new fans, but long flights and tired legs.", cost: 0, earn: 700000, fans: .04, fam: 2, cond: -10, minRep: 62 },
  usa: { label: "Summer tour of the USA", desc: "Big stadiums, sponsors watching — and jet lag.", cost: 0, earn: 550000, fans: .03, fam: 3, cond: -8, minRep: 58 }
};
const campWindow = date => { const m = D.m(date), d = D.d(date); return m === 7 || (m === 8 && d <= 10); };
function campCost(c, k) { const x = CAMPS[k]; if (!x.cost) return 0; const tier = divOf(c).tier; return niceRound(x.cost * TX() * (tier <= 0 ? 1.4 : tier === 1 ? 1 : tier === 2 ? .6 : .35) * (gOf(c) === "f" ? .5 : 1)); }
function campEarn(c, k) { const x = CAMPS[k]; return x.earn ? niceRound(x.earn * MX() * Math.pow(1.045, c.rep - 60)) : 0; }
function runCamp(c, o) {
  const k = o.camp; const x = CAMPS[k]; if (!x || c.campSeason === G.cal.season || !campWindow(G.cal.date)) return;
  if (x.minRep && c.rep < x.minRep) { inboxAdd(c.id, "Commercial", "Tour not possible", "The organisers are only interested in bigger clubs.", "finance"); return; }
  const cost = campCost(c, k), earn = campEarn(c, k);
  c.cash += earn - cost; if (cost) ledger(c, "exp", "camp", cost); if (earn) ledger(c, "inc", "tour", earn);
  c.campSeason = G.cal.season; c.camp = { k, until: D.add(G.cal.date, 14) };
  const ps = clubPlayers(c.id, "first");
  for (const p of ps) { p.morale = clamp(p.morale + (x.morale || 0), 0, 100); if (x.cond) p.cond = clamp(p.cond + x.cond, 30, 100); if (x.inj && chance(x.inj)) injure(p, rnd(5, 20), "training", c); }
  if (x.fam) { const f = c.human && c.control.tactics === "gm" ? c.tactics.formation : coachFormation(c); c.fam[f] = clamp((c.fam[f] || 30) + x.fam, 0, 100); }
  if (x.fans) c.fans = Math.round(c.fans * (1 + x.fans));
  const lines = [x.desc]; if (earn) lines.push(`The tour brought in ${fmtMoney(earn)}.`); if (cost) lines.push(`Cost: ${fmtMoney(cost)}.`);
  inboxAdd(c.id, "Head coach", x.label, lines.join(" "), "coach");
  if (k === "asia" || k === "usa" || chance(.35)) addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 1, h: `${c.name}: ${x.label.toLowerCase()}`, body: [`${c.name} are preparing for the new season with a ${x.label.toLowerCase()}. ${earn ? "The trip is expected to bring in around " + fmtMoney(earn) + "." : "The coach wants a fit, hungry squad for the opening day."}`] });
}
/* training bonus while a camp is on */
const campTrainingMult = c => c.camp && G.cal.date <= c.camp.until && CAMPS[c.camp.k] ? (CAMPS[c.camp.k].fit || 1) : 1;

/* computer clubs (and teams run by a deputy) go on camps too */
function aiCamps() {
  for (const c of Object.values(G.clubs)) {
    if (c.campSeason === G.cal.season || c.guest || (c.human && !agmActive(c) && !womenHead(c))) continue;
    if (!chance(D.m(G.cal.date) === 8 ? .6 : .25)) continue;
    const ok = Object.keys(CAMPS).filter(k => k !== "home" && !(CAMPS[k].minRep && c.rep < CAMPS[k].minRep) && campCost(c, k) < c.cash * .08);
    if (ok.length) runCamp(c, { camp: pick(ok) }); else c.campSeason = G.cal.season;
  }
}

