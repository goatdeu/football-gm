/* =====================================================================
   11 UI — transfers, negotiations, contracts, staff, youth academy
   ===================================================================== */

/* ---------- Transfers ---------- */
VIEWS.transfers = () => {
  const c = viewerClub(); const acts = foActs();
  const mine = Object.values(G.offers).filter(o => o.from === c.id).sort((a, b) => b.updated - a.updated);
  const incoming = Object.values(G.offers).filter(o => o.to === c.id && awaitingClub(o) === c.id);
  const listed = clubPlayers(c.id).filter(p => p.listed);
  const tab = curTab("tr", "search");
  let body = "";
  if (tab === "search") body = transferSearch(c);
  else if (tab === "short") { const ps = (c.shortlist || []).map(id => G.players[id]).filter(Boolean); body = `<section class="panel">${playerMarketTable("short", ps, c)}</section>`; }
  else if (tab === "bids") body = `<section class="panel">${mine.length ? mine.slice(0, 40).map(o => offerCard(o, c)).join("") : '<div class="empty">You have not made any offers. Find players in Search and make a bid.</div>'}</section>`;
  else if (tab === "incoming") body = `<section class="panel">${incoming.length ? incoming.map(o => offerCard(o, c)).join("") : '<div class="empty">No offers waiting for you. Transfer-listing a player attracts interest.</div>'}</section>`;
  else if (tab === "listed") body = `<section class="panel">${table("listed", [{ k: "n", t: "Player", f: p => plink(p), s: p => p.ln }, { k: "pos", t: "Pos", f: p => posChip(p.pos) }, { k: "age", t: "Age", cls: "num", f: p => age(p), s: p => age(p) }, { k: "ovr", t: "OVR", cls: "num", f: p => ovrSpan(p.ovr), s: p => p.ovr }, { k: "v", t: "Value", cls: "num", f: p => fmtMoney(p.value), s: p => p.value }, { k: "w", t: "Wage", cls: "num", f: p => fmtWage(p.con ? p.con.wage : 0) }, { k: "x", t: "", f: p => acts ? `<button class="btn sm ghost" data-a="toggleListRow" data-id="${p.id}">Remove</button>` : "" }], listed, { empty: "Nobody is transfer listed. Use the player window to list a player." })}</section>`;
  else if (tab === "gm") body = gmTradesPanel();
  else if (tab === "loans") {
    const out = Object.values(G.players).filter(p => p.loan && p.loan.from === c.id);
    const inn = clubPlayers(c.id).filter(p => p.loan);
    body = `<section class="panel"><h3 style="margin-bottom:8px">Out on loan</h3>${table("loanout", [{ k: "n", t: "Player", f: p => plink(p) }, { k: "pos", t: "Pos", f: p => posChip(p.pos) }, { k: "age", t: "Age", cls: "num", f: p => age(p) }, { k: "at", t: "At", f: p => clink(p.clubId) }, { k: "ap", t: "Apps", cls: "num", f: p => p.st.L.ap + p.st.C.ap }, { k: "d", t: "Rating change", cls: "num", f: p => { const d = p.ovr - (p.sOvr || p.ovr); return `<span class="${d > 0 ? "good" : "muted"}">${d > 0 ? "+" : ""}${d}</span>`; } }], out, { empty: "Nobody out on loan." })}
      <h3 style="margin:16px 0 8px">In on loan</h3>${table("loanin", [{ k: "n", t: "Player", f: p => plink(p) }, { k: "pos", t: "Pos", f: p => posChip(p.pos) }, { k: "from", t: "From", f: p => clink(p.loan.from) }, { k: "sh", t: "Wage share", cls: "num", f: p => Math.round(p.loan.share * 100) + "%" }], inn, { empty: "No loanees." })}
      <p class="small muted" style="margin-top:12px">To loan a player out, open his player window and choose “Loan out”. To borrow one, open a young player at another club and choose “Ask to loan”.</p></section>`;
  } else if (tab === "deals") {
    const nat = App.filters.dealNat || c.nat;
    const list = G.transfersLog.filter(t => (G.clubs[t.to] && G.clubs[t.to].nat === nat) || (G.clubs[t.from] && G.clubs[t.from].nat === nat)).slice(0, 120);
    body = `<section class="panel"><div class="between" style="margin-bottom:8px"><h3>Latest deals</h3>${natSelect("dealNat", nat)}</div>${table("deals", [{ k: "d", t: "Date", f: t => D.fmtShort(t.d), s: t => t.d }, { k: "n", t: "Player", f: t => G.players[t.pid] ? plink(G.players[t.pid]) : esc(t.name), s: t => t.name }, { k: "pos", t: "Pos", f: t => posChip(t.pos) }, { k: "f", t: "From", f: t => t.from ? clink(t.from) : '<span class="muted">Free agent</span>' }, { k: "to", t: "To", f: t => clink(t.to) }, { k: "fee", t: "Fee", cls: "num", f: t => t.type === "loan" ? '<span class="badge">Loan</span>' : t.fee ? fmtMoney(t.fee) : '<span class="muted">Free</span>', s: t => t.fee }], list, { empty: "No deals yet." })}</section>`;
  }
  return `<div class="page-h"><div><h1>Transfers</h1><div class="sub">${esc(windowLabel(G.cal.date))} · Transfer budget ${fmtMoney(c.budget.transfer)} · Bank ${fmtMoney(c.cash)} · Wage room ${fmtWage(Math.max(0, c.budget.wage - wageBill(c.id)))}</div></div></div>
  ${mgrOnly(c) ? mreqPanel(c) : ""}
  ${tabs("tr", [["search", "Search"], ["short", "Shortlist", (c.shortlist || []).length], ["bids", "My bids", mine.filter(o => awaitingClub(o)).length], ["incoming", "Incoming offers", incoming.length], ["listed", "Transfer list", listed.length], ["loans", "Loans"], ...(App.online ? [["gm", "GM offers", tradesMyTurn().length]] : []), ["deals", "League deals"]], "search")}
  ${body}`;
};
function natSelect(key, cur) { return `<select data-c="natFilter" data-k="${key}" style="width:auto">${Object.values(G.nations).map(n => `<option value="${n.id}" ${n.id === cur ? "selected" : ""}>${n.flag} ${esc(n.name)}</option>`).join("")}</select>`; }
C.natFilter = el => { App.filters[el.dataset.k] = el.value; rerender(); };
A.toggleListRow = d => { const p = G.players[d.id]; p.listed = !p.listed; touch(); rerender(); };
function transferSearch(c) {
  const f = App.filters.ts || (App.filters.ts = { pos: "all", minAge: 16, maxAge: 34, minOvr: Math.max(30, Math.round(squadStrength(c.id) - 10)), maxVal: 0, scope: "all", nat: "all", q: "" });
  let ps = Object.values(G.players).filter(p => p.clubId !== c.id && sameG(p, c) && !(p.loan && p.loan.from === c.id) && (p.squad === "first" || p.squad === "res" || !p.clubId));
  if (f.scope === "free") ps = ps.filter(p => !p.clubId); else if (f.scope === "listed") ps = ps.filter(p => p.listed); else if (f.scope === "expiring") ps = ps.filter(p => p.clubId && contractYears(p) <= 1);
  const atPos = POS_GROUP[f.pos] && f.by !== "ovr" ? f.pos : null;   // rate everyone at the chosen position
  if (f.pos !== "all" && !atPos) ps = ps.filter(p => (POS_GROUP[f.pos] ? p.pos === f.pos || (p.alt && p.alt[f.pos] >= .8) : POS_GROUP[p.pos] === f.pos));
  if (atPos) ps = ps.filter(p => (POS_GROUP[p.pos] === "GK") === (atPos === "GK"));
  if (f.nat !== "all") ps = ps.filter(p => p.clubId ? G.clubs[p.clubId].nat === f.nat : true);
  if (f.q) { const q = stripAccents(f.q.toLowerCase()); ps = ps.filter(p => stripAccents(pname(p).toLowerCase()).includes(q)); }
  ps = ps.filter(p => { const a = age(p); return a >= f.minAge && a <= f.maxAge && (atPos ? seenAt(p, atPos) : seenOvr(p)) >= f.minOvr && (!f.maxVal || p.value <= f.maxVal); });
  if (f.real) ps = ps.filter(p => playerInterest(p, c) >= .76);
  if (f.afford) { const money = Math.max(0, Math.min(c.budget.transfer, c.cash)); const room = c.budget.wage - wageBill(c.id); ps = ps.filter(p => (p.clubId ? sellerEstimate(p) : compFee(p)) <= money && playerDemand(p, c, p.clubId ? "transfer" : "free").wage <= room); }
  if (atPos) { const m = new Map(ps.map(p => [p, seenAt(p, atPos)])); ps.sort((a, b) => m.get(b) - m.get(a)); } else ps.sort((a, b) => seenOvr(b) - seenOvr(a));
  const posOpts = [["all", "Any position"], ["GK", "Goalkeepers"], ["DEF", "Defenders"], ["MID", "Midfielders"], ["FWD", "Forwards"], ...POSITIONS.map(p => [p, p])];
  return `<section class="panel"><div class="form g4" style="margin-bottom:12px">
      <label class="f">Name<input type="text" value="${esc(f.q)}" data-c="ts" data-k="q" placeholder="Search…"></label>
      <label class="f">Position<select data-c="ts" data-k="pos">${posOpts.map(([k, l]) => `<option value="${k}" ${f.pos === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="f">Availability<select data-c="ts" data-k="scope">${[["all", "Everyone"], ["listed", "Transfer listed"], ["free", "Free agents"], ["expiring", "Contract ending"]].map(([k, l]) => `<option value="${k}" ${f.scope === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="f">League<select data-c="ts" data-k="nat"><option value="all">All countries</option>${Object.values(G.nations).map(n => `<option value="${n.id}" ${f.nat === n.id ? "selected" : ""}>${esc(n.name)}</option>`).join("")}</select></label>
      ${POS_GROUP[f.pos] ? `<label class="f">Rate players by<select data-c="ts" data-k="by"><option value="pos" ${f.by !== "ovr" ? "selected" : ""}>Strength at ${f.pos} (any player)</option><option value="ovr" ${f.by === "ovr" ? "selected" : ""}>Overall (natural ${f.pos}s only)</option></select></label>` : ""}
      <label class="f">${atPos ? `<span>Min. rating at ${atPos}</span>` : "Min. rating"}<input type="number" value="${f.minOvr}" data-c="ts" data-k="minOvr"></label>
      <label class="f">Age from<input type="number" value="${f.minAge}" data-c="ts" data-k="minAge"></label>
      <label class="f">Age to<input type="number" value="${f.maxAge}" data-c="ts" data-k="maxAge"></label>
      <label class="f">Max. value (${CUR()})<input type="number" value="${f.maxVal || ""}" placeholder="No limit" data-c="ts" data-k="maxVal"></label>
    </div>
    <div class="row" style="gap:20px;margin-bottom:12px;flex-wrap:wrap"><label class="check"><input type="checkbox" data-c="tsChk" data-k="real" ${f.real ? "checked" : ""}> Only players who'd consider joining us</label><label class="check"><input type="checkbox" data-c="tsChk" data-k="afford" ${f.afford ? "checked" : ""}> Only deals we can afford <span class="muted small">(fee within budget and bank, wage within wage room)</span></label>${f.fromCoach ? `<span class="badge acc">Coach's request</span>` : ""}</div><div class="small muted" style="margin-bottom:6px">${ps.length} players · ratings of other clubs' players are your scouts' estimates</div>
    ${playerMarketTable("ts", ps.slice(0, 150), c, atPos)}</section>`;
}
C.tsChk = el => { App.filters.ts[el.dataset.k] = el.checked; rerender(); };
A.searchFor = d => { const c = viewerClub(); App.filters.ts = { pos: d.pos || "all", minAge: 16, maxAge: 34, minOvr: +d.min || 30, maxVal: 0, scope: "all", nat: "all", q: "", real: true, afford: true, fromCoach: !!d.coach }; App.tabs.tr = "search"; closeModal(); go("transfers"); };
C.ts = el => { const f = App.filters.ts; const k = el.dataset.k; f[k] = ["minOvr", "minAge", "maxAge", "maxVal"].includes(k) ? (+el.value || 0) : el.value; rerender(); };
/* how good a player looks at a position, through the scouting fog */
function seenAt(p, pos) { const v = effAt(p, pos); if (!fogged(p)) return Math.round(v); const e = scoutErr(viewerClub()); return clamp(Math.round(v + hnoise(p.id + App.clubId) * e), 1, 99); }
function playerMarketTable(key, ps, c, atPos) {
  const acts = foActs();
  const atCol = atPos ? [{ k: "at", t: "At " + atPos, cls: "num", title: "Rating when playing at " + atPos, f: p => { const v = seenAt(p, atPos); return `<span class="ovr ${ovrCls(v)}">${v}</span>${fogged(p) ? '<span class="muted tiny">~</span>' : ""}`; }, s: p => seenAt(p, atPos) }] : [];
  return table(key, [...atCol, { k: "n", t: "Player", f: p => `${plink(p)} ${p.listed ? '<span class="badge info">Listed</span>' : ""}${p.wantsOut ? ' <span class="badge bad">Wants out</span>' : ""}`, s: p => p.ln }, { k: "pos", t: "Pos", f: p => posChip(p.pos), s: p => POSITIONS.indexOf(p.pos), asc: 1 }, { k: "age", t: "Age", cls: "num", f: p => age(p), s: p => age(p), asc: 1 }, { k: "nat", t: "", f: p => flag(p.nat) }, { k: "club", t: "Club", f: p => p.clubId ? clink(p.clubId) : '<span class="badge warn">Free</span>', s: p => p.clubId ? cn(p.clubId) : "" }, { k: "ovr", t: "OVR", cls: "num", f: p => ovrCell(p), s: p => seenOvr(p) }, { k: "pot", t: "Potential", f: p => potCell(p), s: p => seenPot(p) }, { k: "int", t: "Interest", title: "Would he consider joining your club?", f: p => { const l = interestLabel(playerInterest(p, c)); return `<span class="badge ${l[2]}">${l[1]}</span>`; }, s: p => playerInterest(p, c) }, { k: "v", t: "Value", cls: "num", f: p => moneyAt(p.value, natOfPlayer(p)), s: p => p.value }, { k: "u", t: "Contract", cls: "num", f: p => p.con ? p.con.until : "–", s: p => p.con ? p.con.until : 0, asc: 1 }, { k: "x", t: "", f: p => acts ? `<button class="btn sm" data-a="negotiate" data-id="${p.id}" data-k="${p.clubId ? "transfer" : "free"}">${p.clubId ? "Bid" : "Offer"}</button>` : "" }], ps, { empty: "No players match. Loosen the filters." });
}
function offerCard(o, c) {
  const p = G.players[o.pid] || G.retired[o.pid]; const buyer = G.clubs[o.from], seller = o.to ? G.clubs[o.to] : null;
  const waitingMe = awaitingClub(o) === c.id; const acts = foActs();
  const stageTxt = { club: o.await === "buyer" ? "Counter-offer received" : "Waiting for the selling club", player: o.termsCounter ? "Player wants better terms" : "Talking to the player", agreed: "Agreed — completes when the window opens", done: "Completed", rejected: "Rejected", withdrawn: "Withdrawn", expired: "Lapsed", failed: "Collapsed" }[o.stage] || o.stage;
  const cls = o.stage === "done" ? "good" : ["rejected", "expired", "failed", "withdrawn"].includes(o.stage) ? "bad" : waitingMe ? "warn" : "info";
  const pending = c.orders.find(x => x.offerId === o.id);
  let btns = "";
  if (acts && waitingMe && !pending) {
    if (o.to === c.id) btns = `<button class="btn sm pri" data-a="respond" data-id="${o.id}" data-v="accept">Accept ${fmtMoney(o.counter && o.await === "seller" ? o.counter : o.fee)}</button><button class="btn sm" data-a="counterOffer" data-id="${o.id}">Counter</button><button class="btn sm bad" data-a="respond" data-id="${o.id}" data-v="reject">Reject</button>`;
    else if (o.stage === "club" && o.counter) btns = `<button class="btn sm pri" data-a="acceptCounter" data-id="${o.id}">Pay ${fmtMoney(o.counter)}</button><button class="btn sm" data-a="negotiate" data-id="${o.pid}" data-k="transfer" data-o="${o.id}">Change bid</button><button class="btn sm ghost" data-a="withdraw" data-id="${o.id}">Walk away</button>`;
    else if (o.stage === "player") btns = `<button class="btn sm pri" data-a="negotiate" data-id="${o.pid}" data-k="${o.type === "free" ? "free" : "transfer"}" data-o="${o.id}">Improve terms</button><button class="btn sm ghost" data-a="withdraw" data-id="${o.id}">Walk away</button>`;
  }
  if (pending) btns = `<span class="badge info">Your answer goes out at the next sim</span> <button class="btn sm ghost" data-a="rmOrder" data-id="${pending.id}">Undo</button>`;
  return `<div style="padding:12px 0;border-bottom:1px solid var(--line-2)"><div class="between"><div><b>${p ? plink(p) : "Unknown"}</b> ${p && p.pos ? posChip(p.pos) : ""} <span class="muted small">${seller ? esc(seller.name) + " → " : ""}${esc(buyer.name)}</span></div><span class="badge ${cls}">${stageTxt}</span></div>
    <div class="small ink2" style="margin-top:4px">${o.type === "free" ? "Free transfer" : "Fee " + fmtMoney(o.fee)}${o.deal && dealText(o) ? ` <span class="badge">${esc(dealText(o))}</span>` : ""}${o.counter ? " · Counter " + fmtMoney(o.counter) : ""} · ${fmtWage(o.terms.wage)} for ${plural(o.terms.years, "year")} as ${STATUS_LABEL[o.terms.status] ? STATUS_LABEL[o.terms.status].toLowerCase() : "–"}${o.termsCounter ? ` · <span class="warn">He wants ${fmtWage(o.termsCounter.wage)}, ${STATUS_LABEL[o.termsCounter.status].toLowerCase()}, ${o.termsCounter.years}y</span>` : ""}</div>
    <details style="margin-top:4px"><summary class="tiny muted" style="cursor:pointer">History</summary><div class="tiny muted">${o.log.map(l => `${D.fmtShort(l.d)} — ${esc(l.txt)}`).join("<br>")}</div></details>
    ${btns ? `<div class="row" style="margin-top:8px">${btns}</div>` : ""}</div>`;
}
A.respond = d => { addOrder(viewerClub(), { t: "respond", offerId: d.id, action: d.v }); touch(); toast("Answer queued for the next sim"); rerender(); };
A.acceptCounter = d => { const o = G.offers[d.id]; addOrder(viewerClub(), { t: "offerUpdate", offerId: o.id, fee: o.counter }); touch(); toast("You'll pay the asking price at the next sim"); rerender(); };
A.withdraw = d => { addOrder(viewerClub(), { t: "withdraw", offerId: d.id }); touch(); rerender(); };
A.counterOffer = d => { const o = G.offers[d.id]; promptBox("Counter-offer", `Your asking price for ${esc(pname(G.players[o.pid]))} (${CUR()})`, v => { const n = Math.round(+v); if (!n) return; addOrder(viewerClub(), { t: "respond", offerId: o.id, action: "counter", fee: n }); touch(); toast("Counter-offer queued"); rerender(); }, { type: "number", value: niceRound(Math.max(o.fee * 1.25, playerValue(G.players[o.pid]))), ok: "Queue counter-offer" }); };

/* ---------- Negotiation window ---------- */
let NEG = null;
A.negotiate = d => {
  const p = G.players[d.id]; const c = viewerClub(); if (!p || !c) return;
  const kind = d.k; const offer = d.o ? G.offers[d.o] : null;
  const k2 = kind === "extend" ? "extend" : kind === "free" ? "free" : "transfer"; const d0 = playerDemand(p, c, k2);
  const dem = negotiation(p, c, { wage: d0.wage, status: d0.status, years: d0.years }, k2, offer ? offer.round || 0 : 0).demand;
  const prev = offer ? offer.terms : p.extendAsk || null;
  NEG = { pid: p.id, kind, offerId: offer ? offer.id : null, fee: offer ? (offer.counter || offer.fee) : kind === "transfer" ? niceRound(sellerEstimate(p)) : 0,
    wage: prev ? prev.wage : dem.wage, years: prev ? prev.years : dem.years, status: prev ? prev.status : dem.status, bonus: prev && prev.bonus ? prev.bonus : 0, rel: prev && prev.rel ? prev.rel : 0, bonusGoal: prev && prev.bonusGoal ? prev.bonusGoal : 0,
    appFee: prev && prev.appFee || 0, rise: prev && prev.rise || 0, relCut: prev && prev.relCut || 0, loyalty: prev && prev.loyalty || 0, promoBonus: prev && prev.promoBonus || 0,
    inst: offer && offer.deal ? offer.deal.inst || 1 : 1, sellOn: offer && offer.deal ? offer.deal.sellOn || 0 : 0, addOns: offer && offer.deal ? JSON.parse(JSON.stringify(offer.deal.addOns || [])) : [] };
  if (offer && offer.termsCounter) Object.assign(NEG, { wage: offer.termsCounter.wage, years: offer.termsCounter.years, status: offer.termsCounter.status });
  showModal(negWindow);
};
function sellerEstimate(p) { const ask = sellerAsk(p); const e = scoutErr(viewerClub()); return ask * (1 + hnoise(p.id + "ask" + App.clubId) * e / 40); }
function negCalc() {
  const p = G.players[NEG.pid]; const c = viewerClub(); const kind = NEG.kind; const seller = p.clubId && kind === "transfer" ? G.clubs[p.clubId] : null;
  const terms = negTerms();
  const offer = NEG.offerId ? G.offers[NEG.offerId] : null; const round = offer ? offer.round || 0 : kind === "extend" && p.extendAsk ? (p.extendAsk.round || 0) + 1 : 0;
  const neg = negotiation(p, c, terms, kind === "extend" ? "extend" : kind === "free" ? "free" : "transfer", round);
  const chance = neg.chance; const dem = neg.demand; const refuse = neg.refuse;
  const ask = seller ? sellerEstimate(p) : 0; const worth = seller ? dealWorth({ pid: p.id, fee: NEG.fee, deal: negDeal() }) : 0;
  const feeView = seller ? (seller.human ? { t: "Another GM runs this club and will decide.", cls: "info" } : worth >= ask * .98 ? { t: "Likely accepted", cls: "good" } : worth >= ask * .74 ? { t: "Likely a counter-offer", cls: "warn" } : { t: "Likely rejected outright", cls: "bad" }) : null;
  const wr = c.budget.wage - wageBill(c.id) + (kind === "extend" && p.con ? p.con.wage : 0);
  const agent = Math.round((NEG.fee || NEG.wage * 52) * p.ag / 100);
  return { p, c, kind, seller, chance, dem, ask, feeView, wr, agent, refuse, round, pc: Math.round(chance * 100), worth, insulted: neg.insulted };
}
function negFeeNote(x) { return x.seller ? `<div class="note ${x.feeView.cls} small" style="margin:8px 0 14px">${PREFS.localCur && localCurCode(x.seller.nat) !== gameCurCode() ? `Your bid: ${moneyAt(NEG.fee, x.seller.nat)}. ` : ""}${x.feeView.t}${negDeal() ? ` <span class="muted">· Worth to them today: ${fmtMoney(x.worth)}</span>` : ""}${x.p.con && x.p.con.rel ? ` Release clause: ${fmtMoney(x.p.con.rel)} — meet it and ${esc(x.seller.name)} cannot refuse.` : ""}</div>` : ""; }
function negLive(x) {
  const { p, dem, pc, wr, agent } = x;
  const tip = pc >= 100 ? "Meets his demands — he will sign." : pc > 0 ? "Below his asking price: he may accept, or come back with a counter-offer." : "Too far from what he wants.";
  return `<div class="panel" style="padding:12px"><div class="small muted">His agent's position${x.round ? ` · round ${x.round + 1}` : ""}</div>${x.insulted ? '<div class="note bad small" style="margin-top:6px">His family feels insulted by an offer this low — raise it or they end the talks.</div>' : x.refuse ? '<div class="note bad small" style="margin-top:6px">He is not interested in this move at any price.</div>' : ""}<dl class="kv small" style="margin-top:6px"><dt>Asks for</dt><dd>${fmtWage(dem.wage)}</dd><dt>Status</dt><dd>${STATUS_LABEL[dem.status]}</dd><dt>Length</dt><dd>${plural(dem.years, "season")}</dd>${p.con ? `<dt>Current wage</dt><dd>${fmtWage(p.con.wage)}</dd>` : ""}<dt>Personality</dt><dd>${p.per.amb >= 70 ? "Ambitious" : p.per.loy >= 70 ? "Loyal" : "Businesslike"}</dd><dt>Agent</dt><dd>${esc(agentOf(p).name)} <span class="badge">${esc(agentType(p).label)}</span></dd></dl></div>
      <div class="panel" style="padding:12px;margin-top:0"><div class="small muted">Chance he accepts these terms</div><div class="num ${pc >= 70 ? "good" : pc >= 40 ? "warn" : "bad"}" style="font-size:34px;font-weight:700">${pc}%</div>${meter(pc, 100, pc >= 70 ? "good" : pc >= 40 ? "warn" : "bad")}<div class="tiny muted" style="margin-top:4px">${tip}</div>
        <dl class="kv small" style="margin-top:8px"><dt>Wage room after this</dt><dd class="${wr - NEG.wage < 0 ? "bad" : ""}">${fmtWage(wr - NEG.wage)}</dd><dt>Agent fee</dt><dd>${fmtMoney(agent)}</dd><dt>Total cost over contract</dt><dd>${fmtMoney((NEG.fee || 0) + (NEG.addOns || []).reduce((s, a) => s + (a.amt || 0), 0) + NEG.wage * 52 * NEG.years * (1 + (NEG.rise || 0) / 100 * (NEG.years - 1) / 2) + NEG.bonus + (NEG.loyalty || 0) + (NEG.appFee || 0) * expApps(NEG.status) * NEG.years + agent)}</dd></dl></div>`;
}
function negWindow() {
  const x = negCalc(); const { p, kind, seller, ask } = x;
  const title = kind === "extend" ? "New contract for " : kind === "free" ? "Contract offer to " : "Transfer bid for ";
  const warnWindow = kind === "transfer" && G.settings.windows && !inWindow(G.cal.date) && !inWindow(D.add(G.cal.date, 30));
  const H = t => gOf(p) === "f" ? herify(t) : t;
  const ag = agentOf(p); const AT = agentType(p); const gmSeller = seller && kind === "transfer" && !NEG.offerId ? gmRunClub(seller) : null;
  return { title: `<h2>${title}${esc(pname(p))}</h2>`, sub: `${posLong(p.pos)}, ${age(p)} · ${p.clubId ? esc(cn(p.clubId)) : "free agent"} · value ${moneyAt(p.value, natOfPlayer(p))} · agent fee ${ag.fee}%`, size: "wide",
    body: H(`${warnWindow ? `<div class="note warn" style="margin-bottom:12px">The transfer window is closed. Bids are only accepted while it is open or opening within a month.</div>` : ""}
    <div class="note info small" style="margin-bottom:12px"><b>${esc(ag.name)}</b> · ${ag.per === "family" ? esc(ag.rel || ag.agency) : esc(ag.agency)} <span class="badge">${esc(AT.label)}</span> — <span>${esc(AT.desc)}</span></div>
    ${p.con ? `<div class="panel" style="padding:10px 12px;margin-bottom:12px"><div class="small muted" style="margin-bottom:4px">Current contract</div><div class="small">${fmtWage(p.con.wage)} · until 30 Jun ${p.con.until} · ${STATUS_LABEL[p.con.status] || "–"}${p.con.rel ? " · release clause " + fmtMoney(p.con.rel) : ""}${p.con.bonusGoal ? " · " + fmtMoney(p.con.bonusGoal) + " per goal" : ""}${p.con.appFee ? " · " + fmtMoney(p.con.appFee) + " per appearance" : ""}${p.con.rise ? " · +" + p.con.rise + "% a year" : ""}${p.con.relCut ? " · −" + p.con.relCut + "% if relegated" : ""}${p.con.loyalty ? " · loyalty bonus " + fmtMoney(p.con.loyalty) : ""}</div></div>` : ""}
    ${seller ? `<h3 style="margin-bottom:6px">Fee</h3><div class="form g3"><label class="f">Your bid (${CUR()})<input type="number" inputmode="numeric" step="10000" value="${NEG.fee}" data-i="neg" data-k="fee"></label>
      <label class="f">Payment<select data-c="negSel" data-k="inst">${[[1, "All at once"], [2, "2 yearly instalments"], [3, "3 yearly instalments"], [4, "4 yearly instalments"]].map(([v, l]) => `<option value="${v}" ${NEG.inst === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="f">Sell-on clause<select data-c="negSel" data-k="sellOn">${[0, 10, 15, 20, 25, 30].map(v => `<option value="${v}" ${NEG.sellOn === v ? "selected" : ""}>${v ? v + "% of the next fee" : "None"}</option>`).join("")}</select></label></div>
      <div class="small muted" style="margin:8px 0 4px">Add-ons (paid only if it happens)</div>
      <div class="form g3">${[["apps", 25], ["goals", 10], ["promo", 0], ["trophy", 0], ["cap", 0]].filter(([k]) => k !== "goals" || POS_GROUP[p.pos] !== "GK").map(([k, n]) => { const a = (NEG.addOns || []).find(x => x.c === k); return `<label class="f">${ADDON_TYPES[k].replace("{n}", n)} (${CUR()})<input type="number" inputmode="numeric" step="10000" value="${a ? a.amt : 0}" data-i="negAdd" data-k="${k}" data-n="${n}"></label>`; }).join("")}</div>
      <div class="between" style="margin-top:8px"><span class="small">Scouts' estimate of their valuation</span><b class="num" style="font-size:18px">${moneyAt(ask, natOfPlayer(p))}</b></div>` : ""}
    ${!seller && compFee(p) ? `<div class="note warn small" style="margin-bottom:12px">Pre-Bosman rules: signing him costs ${fmtMoney(compFee(p))} compensation to ${esc(cn(p.comp.club))}, paid when he signs.</div>` : ""}
    ${gmSeller ? `<div class="note info small" style="margin:8px 0 12px"><b>${esc(seller.name)} is run by ${esc(gmSeller.name)}.</b> <span>Your offer goes straight to them (with an email). They can accept, decline or send a counter-offer. Once you agree, the next sim completes the deal — if the player accepts your personal terms below.</span><label class="f" style="margin-top:8px">Message (optional)<input id="neg-note" type="text" maxlength="200" placeholder="e.g. Final offer!"></label></div>` : `<div id="neg-fee">${negFeeNote(x)}</div>`}
    <h3 style="margin-bottom:6px">Personal terms</h3>
    <div class="form g3">
      <label class="f">Wage (${wageUnit()})<input type="number" inputmode="numeric" step="${PREFS.wage === "annual" ? 5000 : 100}" value="${Math.round(toDisplayWage(NEG.wage))}" data-i="neg" data-k="wage"></label>
      <label class="f">Length<select data-c="negSel" data-k="years">${[1, 2, 3, 4, 5].map(y => `<option value="${y}" ${NEG.years === y ? "selected" : ""}>${plural(y, "season")}</option>`).join("")}</select></label>
      <label class="f">Squad status<select data-c="negSel" data-k="status">${["key", "first", "rotation", "backup"].map(s => `<option value="${s}" ${NEG.status === s ? "selected" : ""}>${STATUS_LABEL[s]}</option>`).join("")}</select></label>
      <label class="f">Signing bonus (${CUR()})<input type="number" inputmode="numeric" step="10000" value="${NEG.bonus}" data-i="neg" data-k="bonus"></label>
      <label class="f">Release clause (${CUR()}, 0 = none)<input type="number" inputmode="numeric" step="100000" value="${NEG.rel}" data-i="neg" data-k="rel"></label>
      <label class="f">Goal bonus (${CUR()} per goal)<input type="number" inputmode="numeric" step="500" value="${NEG.bonusGoal}" data-i="neg" data-k="bonusGoal"></label>
    </div>
    <details style="margin-top:10px" ${NEG.appFee || NEG.rise || NEG.relCut || NEG.loyalty || NEG.promoBonus ? "open" : ""}><summary class="small" style="cursor:pointer"><b>More clauses</b> <span class="muted">appearance fee, yearly rise, relegation cut, loyalty and promotion bonus</span></summary>
    <div class="form g3" style="margin-top:8px">
      <label class="f">Appearance fee (${CUR()} per game)<input type="number" inputmode="numeric" step="250" value="${NEG.appFee}" data-i="neg" data-k="appFee"></label>
      <label class="f">Yearly wage rise<select data-c="negSel" data-k="rise">${[0, 3, 5, 8, 10].map(v => `<option value="${v}" ${NEG.rise === v ? "selected" : ""}>${v ? "+" + v + "% each July" : "None"}</option>`).join("")}</select></label>
      <label class="f">Wage cut if relegated<select data-c="negSel" data-k="relCut">${[0, 15, 25, 40].map(v => `<option value="${v}" ${NEG.relCut === v ? "selected" : ""}>${v ? "−" + v + "%" : "None"}</option>`).join("")}</select></label>
      <label class="f">Loyalty bonus (${CUR()}, paid at the end)<input type="number" inputmode="numeric" step="10000" value="${NEG.loyalty}" data-i="neg" data-k="loyalty"></label>
      <label class="f">Promotion bonus (${CUR()})<input type="number" inputmode="numeric" step="10000" value="${NEG.promoBonus}" data-i="neg" data-k="promoBonus"></label>
    </div></details>
    <div class="cols c2" style="margin-top:14px" id="neg-live">${negLive(x)}</div>
    <p class="tiny muted" style="margin-top:10px">Nothing happens instantly: the ${seller ? "club and then the player respond" : "player responds"} at the next sim. Agents come down a little every round, but walk away after six rounds. Promising a bigger role, a signing bonus or a low release clause can swing an ambitious player.</p>`),
    foot: `<button class="btn" data-a="close">Cancel</button>${gmSeller ? `<button class="btn pri" data-a="tradeSend">Send offer to ${esc(gmSeller.name)}</button>` : `<button class="btn pri" data-a="negSubmit" ${warnWindow ? "disabled" : ""}>${NEG.offerId ? "Send improved offer" : kind === "transfer" ? "Queue bid" : "Queue offer"}</button>`}` };
}
function negUpdateLive() { const x = negCalc(); const a = document.getElementById("neg-live"), b = document.getElementById("neg-fee"); if (a) a.innerHTML = gOf(x.p) === "f" ? herify(negLive(x)) : negLive(x); if (b) b.innerHTML = negFeeNote(x); }
function negTerms() { return { wage: Math.max(1, Math.round(NEG.wage)), years: NEG.years, status: NEG.status, bonus: NEG.bonus, rel: NEG.rel, bonusGoal: NEG.bonusGoal, appFee: NEG.appFee || 0, rise: NEG.rise || 0, relCut: NEG.relCut || 0, loyalty: NEG.loyalty || 0, promoBonus: NEG.promoBonus || 0 }; }
function negDeal() { if (NEG.kind !== "transfer") return null; const addOns = (NEG.addOns || []).filter(a => a.amt > 0); return NEG.inst > 1 || NEG.sellOn || addOns.length ? { inst: NEG.inst || 1, sellOn: NEG.sellOn || 0, addOns } : null; }
I.negAdd = el => { NEG.addOns = (NEG.addOns || []).filter(a => a.c !== el.dataset.k); const v = Math.max(0, +el.value || 0); if (v) NEG.addOns.push({ c: el.dataset.k, n: +el.dataset.n || 0, amt: v }); negUpdateLive(); };
I.neg = el => { const k = el.dataset.k; let v = +el.value || 0; if (k === "wage") v = Math.round(fromDisplayWage(v)); NEG[k] = Math.max(0, v); negUpdateLive(); };
C.negSel = el => { const k = el.dataset.k; NEG[k] = ["years", "inst", "sellOn", "rise", "relCut"].includes(k) ? +el.value : el.value; negUpdateLive(); };
A.negSubmit = () => {
  const c = viewerClub(); const p = G.players[NEG.pid];
  const terms = negTerms(); const deal = negDeal();
  if (NEG.offerId) addOrder(c, { t: "offerUpdate", offerId: NEG.offerId, fee: NEG.kind === "transfer" ? NEG.fee : 0, terms, deal });
  else if (NEG.kind === "transfer") { if ((deal && deal.inst > 1 ? NEG.fee / deal.inst : NEG.fee) > c.cash) { toast("You don't have that much in the bank."); return; } addOrder(c, { t: "bid", pid: p.id, fee: Math.round(NEG.fee), terms, deal }); }
  else if (NEG.kind === "free") addOrder(c, { t: "freeAgent", pid: p.id, terms });
  else addOrder(c, { t: "extend", pid: p.id, terms });
  closeModal(); touch(); toast("Queued — the answer comes at the next sim"); renderTop(); if (["transfers", "contracts", "orders"].includes(App.route)) rerender();
};

/* ---------- Contracts ---------- */
VIEWS.contracts = () => {
  const c = viewerClub(); const acts = foActs();
  const tab = curTab("ct", "exp");
  let ps = clubPlayers(c.id).filter(p => p.squad === "first" || p.squad === "res");
  if (tab === "exp") ps = ps.filter(p => contractYears(p) <= 1); else if (tab === "neg") ps = ps.filter(p => p.extendAsk);
  const staffExp = clubStaff(c.id).filter(s => s.con && s.con.until <= G.cal.season + 1);
  const cols = [{ k: "n", t: "Player", f: p => `${plink(p)} ${statusBadge(p)}`, s: p => p.ln }, { k: "pos", t: "Pos", f: p => posChip(p.pos) }, { k: "age", t: "Age", cls: "num", f: p => age(p), s: p => age(p) }, { k: "ovr", t: "OVR", cls: "num", f: p => ovrSpan(p.ovr), s: p => p.ovr }, { k: "st", t: "Status", f: p => p.con ? STATUS_LABEL[p.con.status] : "", s: p => p.con ? STATUS_RANK[p.con.status] : 0 }, { k: "w", t: "Wage", cls: "num", f: p => p.con ? fmtWage(p.con.wage) : "", s: p => p.con ? p.con.wage : 0 }, { k: "u", t: "Ends", cls: "num", f: p => p.con ? `<span class="${contractYears(p) <= 1 ? "bad" : ""}">30 Jun ${p.con.until}</span>` : "", s: p => p.con ? p.con.until : 0, asc: 1 }, { k: "m", t: "Morale", f: p => moraleBadge(p.morale), s: p => p.morale }, { k: "ask", t: "Last demand", cls: "num", f: p => p.extendAsk ? fmtWage(p.extendAsk.wage) : "", s: p => p.extendAsk ? p.extendAsk.wage : 0 }, { k: "x", t: "", f: p => acts ? (c.orders.find(o => o.pid === p.id && o.t === "extend") ? '<span class="badge info">Offer queued</span>' : `<button class="btn sm" data-a="negotiate" data-id="${p.id}" data-k="extend">Offer contract</button>`) : "" }];
  return `<div class="page-h"><div><h1>Contracts</h1><div class="sub">Wage bill ${fmtWage(wageBill(c.id))} of ${fmtWage(c.budget.wage)} budget. Players whose contracts end on 30 June leave on a free transfer.</div></div>
    ${btnGroup("wage", [["weekly", "Weekly"], ["monthly", "Monthly"], ["annual", "Annual"]], PREFS.wage, "setWageMode")}</div>
  ${tabs("ct", [["exp", "Ending this season", clubPlayers(c.id).filter(p => (p.squad === "first" || p.squad === "res") && contractYears(p) <= 1).length], ["all", "All contracts"], ["neg", "Negotiations", clubPlayers(c.id).filter(p => p.extendAsk).length], ["disc", "Discipline", (c.cases || []).length]], "exp")}
  ${tab === "disc" ? discPanel(c, acts) : `<section class="panel">${table("ct-" + tab, cols, ps, { empty: tab === "exp" ? "No first-team contracts end this season." : "Nothing here." })}</section>`}
  <section class="panel"><div class="panel-h"><h3>Staff contracts ending soon</h3></div>${staffExp.length ? `<div class="list">${staffExp.map(s => `<div class="li"><span>${slink(s)} <span class="muted small">${esc(s.role)} · ends 30 Jun ${s.con.until}</span></span>${acts ? `<button class="btn sm" data-a="renewStaff" data-id="${s.id}">Renew</button>` : ""}</div>`).join("")}</div>` : '<div class="empty">No staff contracts end within a year.</div>'}</section>`;
};
A.setWageMode = d => { PREFS.wage = d.v; savePrefs(); rerender(); };

/* ---------- Staff ---------- */
VIEWS.staff = () => {
  const c = viewerClub(); const acts = foActs(); const tab = curTab("stf", "mine");
  let body = "";
  if (tab === "mine") {
    body = (mgrOnly(c) ? foPanel(c) : deputiesPanel(c)) + (playerCoaches(c) ? meStaffRow(c) : "") + `<section class="panel">${staffRolesFor(c).map(role => { const xs = clubStaff(c.id, role); const lim = staffLimit(role); return `<div style="padding:10px 0;border-bottom:1px solid var(--line-2)"><div class="between"><b>${role}</b><span class="tiny muted">${xs.length}/${lim}</span></div>${xs.map(s => `<div class="between small" style="margin-top:6px"><span>${slink(s)} ${s.caretaker ? '<span class="badge warn">Caretaker</span>' : ""}${s.volunteer ? ' <span class="badge good">Volunteer</span>' : ""}${s.exPlayerId ? ' <span class="badge">Former player</span>' : ""} <span class="muted">${COACHING_ROLES.has(role) ? esc(s.per) + " · " + esc(s.style) : ""}</span></span><span class="row"><span class="ovr ${ovrCls(staffRating(s))}">${Math.round(staffRating(s))}</span><span class="muted tiny">${s.volunteer ? "Unpaid" : fmtWage(s.con ? s.con.wage : 0) + " · " + (s.con ? "to " + s.con.until : "")}</span>${acts ? `${s.volunteer ? "" : `<button class="btn sm ghost" data-a="renewStaff" data-id="${s.id}">Renew</button>`}<button class="btn sm ghost bad" data-a="fireStaff" data-id="${s.id}">Dismiss</button>` : ""}</span></div>`).join("") || `<div class="small muted" style="margin-top:4px">Vacant${acts ? ` — <button class="lk" data-a="findStaffRole" data-r="${esc(role)}">find one</button>` : ""}</div>`}${acts && volunteerClub(c) && VOLUNTEER_ROLES.includes(role) && xs.length < lim ? (c.orders.some(o => o.t === "volunteer" && o.role === role) ? '<div class="tiny muted" style="margin-top:4px">Looking for a volunteer…</div>' : `<div style="margin-top:6px"><button class="btn sm" data-a="findVolunteer" data-r="${role}">Find a local volunteer (unpaid)</button></div>`) : ""}</div>`; }).join("")}<p class="tiny muted" style="margin-top:10px">Empty youth-coach, physio and groundskeeper posts are covered automatically by unpaid local volunteers. Want more quality? Hire a paid professional — the volunteer steps aside.</p>${volunteerClub(c) ? '<p class="tiny muted" style="margin-top:10px">At amateur level many clubs rely on volunteers: youth coaches, scouts, physios, goalkeeping coaches and the groundskeeper often work for free. Volunteers are less skilled and sometimes stop when life gets busy.</p>' : ""}</section>`;
  } else {
    const f = App.filters.sm || (App.filters.sm = { role: "Head coach", ex: false, q: "" });
    let xs = Object.values(G.staff).filter(s => s.clubId !== c.id && (f.role === "any" || s.role === f.role || (f.role === "Head coach" && s.role === "Assistant coach" && hcRating(s) > 50)));
    if (f.ex) xs = xs.filter(s => s.exPlayerId);
    if (f.free) xs = xs.filter(s => !s.clubId);
    if (f.q) xs = xs.filter(s => stripAccents(sname(s).toLowerCase()).includes(stripAccents(f.q.toLowerCase())));
    const rate = s => f.role === "Head coach" ? hcRating(s) : staffRating({ ...s, role: f.role === "any" ? s.role : f.role });
    xs.sort((a, b) => rate(b) - rate(a));
    body = `<section class="panel"><div class="form g4" style="margin-bottom:12px"><label class="f">Role<select data-c="sm" data-k="role"><option value="any">Any role</option>${STAFF_ROLES.map(r => `<option ${f.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></label><label class="f">Name<input type="text" data-c="sm" data-k="q" value="${esc(f.q)}"></label><label class="check" style="margin-top:22px"><input type="checkbox" data-c="sm" data-k="free" ${f.free ? "checked" : ""}> Unattached only</label><label class="check" style="margin-top:22px"><input type="checkbox" data-c="sm" data-k="ex" ${f.ex ? "checked" : ""}> Former players only</label></div>
      ${table("sm", [{ k: "n", t: "Name", f: s => `${slink(s)}${s.exPlayerId ? ' <span class="badge">Ex-player</span>' : ""}`, s: s => s.ln }, { k: "r", t: "Role", f: s => esc(s.role) }, { k: "age", t: "Age", cls: "num", f: s => age(s), s: s => age(s) }, { k: "nat", t: "", f: s => flag(s.nat) }, ...(COACHING_ROLES.has(f.role) || f.role === "any" ? [{ k: "per", t: "Personality", f: s => COACHING_ROLES.has(s.role) || COACHING_ROLES.has(f.role) ? esc(s.per) : '<span class="muted">—</span>' }, { k: "sty", t: "Style", f: s => COACHING_ROLES.has(s.role) || COACHING_ROLES.has(f.role) ? esc(s.style) + ` <span class="muted tiny">${esc(s.formation)}</span>` : '<span class="muted">—</span>' }] : []), { k: "q", t: "Rating", cls: "num", f: s => ovrSpan(Math.round(rate(s))), s: s => rate(s) }, { k: "club", t: "Club", f: s => s.clubId ? clink(s.clubId) : '<span class="badge good">Free</span>', s: s => s.clubId ? 1 : 0, asc: 1 }, { k: "w", t: "Asks", cls: "num", f: s => fmtWage(staffDemand(s, c, f.role === "any" ? s.role : f.role)), s: s => staffDemand(s, c, s.role) }, { k: "x", t: "", f: s => acts ? `<button class="btn sm" data-a="hireStaff" data-id="${s.id}" data-r="${f.role === "any" ? s.role : f.role}">Hire</button>` : "" }], xs.slice(0, 120), { empty: "Nobody fits. Try another role." })}</section>`;
  }
  return `<div class="page-h"><div><h1>Staff</h1><div class="sub">Staff wages ${fmtWage(staffBill(c.id))}. Coaches drive development and results; scouts sharpen what you know about other players; physios shorten injuries.</div></div></div>
    ${tabs("stf", [["mine", "Your staff"], ["market", "Staff market"]], "mine")}${body}`;
};
C.sm = el => { const f = App.filters.sm; f[el.dataset.k] = el.type === "checkbox" ? el.checked : el.value; rerender(); };
A.findVolunteer = d => { const c = viewerClub(); addOrder(c, { t: "volunteer", role: d.r }); touch(); toast("Asking around town for a volunteer…"); rerender(); };
A.staff = d => { STAFF_ID = d.id; showModal(staffWindow); };
let STAFF_ID = null;
function staffWindow() {
  const s = G.staff[STAFF_ID]; if (!s) return null; const ex = s.exPlayerId ? player(s.exPlayerId) : null; ensureBio(s);
  return { title: `<h2>${esc(sname(s))}</h2>`, sub: `${esc(s.role)}${s.clubId ? " at " + esc(cn(s.clubId)) : " · unattached"} · ${age(s)} · ${esc(NATIONALITIES[s.nat]?.adj || "")}`,
    body: `<div class="row" style="gap:6px;margin-bottom:10px">${COACHING_ROLES.has(s.role) ? `<span class="badge acc">${esc(s.per)}</span><span class="badge">${esc(s.style)}</span><span class="badge">Prefers ${esc(s.formation)}</span>` : ""}${s.volunteer ? '<span class="badge good">Volunteer</span>' : ""}<span class="badge">${plural(s.exp || 0, "season")} experience</span></div>
      ${COACHING_ROLES.has(s.role) ? `<p class="small ink2">${esc(PERSONALITIES[s.per].desc)}</p>` : ""}
      <div class="cols c2"><div>${(ROLE_ATTRS[s.role] || STAFF_ATTRS).map(k => `<div class="attr"><span class="n">${STAFF_ATTR_LABEL[k]}</span><span class="v">${s.a[k]}</span></div>${meter(s.a[k])}`).join("")}</div>
      <div><dl class="kv"><dt>Role rating</dt><dd>${Math.round(staffRating(s))}</dd>${COACHING_ROLES.has(s.role) ? `<dt>As head coach</dt><dd>${Math.round(hcRating(s))}</dd><dt>Stubbornness</dt><dd>${s.stubborn}</dd><dt>Ego</dt><dd>${s.ego}</dd><dt>Adaptability</dt><dd>${s.adapt}</dd>` : ""}<dt>Born</dt><dd>${D.fmt(s.born)} · ${esc(s.bp)}, <span>${esc(NATIONALITIES[s.nat]?.name || "")}</span></dd><dt>Reputation</dt><dd>${s.rep}</dd>${s.con ? `<dt>Contract</dt><dd>${s.volunteer ? "Unpaid volunteer" : fmtWage(s.con.wage) + " to " + s.con.until}</dd>` : ""}</dl>
      ${ex ? `<h3 style="margin:14px 0 6px">Playing career</h3><p class="small">${plink(ex)} — ${posLong(ex.pos)}, ${ex.apps} appearances, ${ex.goals} goals, peak rating ${ex.peak}.</p>${familyHtml(ex)}` : ""}
      ${s.hist.length ? `<h3 style="margin:14px 0 6px">Coaching career</h3>${s.hist.slice().reverse().map(h => `<div class="small">${seasonLabel(h.s)} — ${esc(h.txt)}</div>`).join("")}` : ""}</div></div>`,
    foot: isComm() ? `<button class="btn ghost" data-a="editStaff" data-id="${s.id}">Edit</button>` : "" };
}
A.hireStaff = d => {
  const s = G.staff[d.id]; const c = viewerClub(); const role = d.r || s.role;
  const dem = staffDemand(s, c, role); const cur = clubStaff(c.id, role); const volIn = cur.find(x => x.volunteer); const full = staffSlotsFree(c.id, role) <= 0 && !volIn;
  const comp = s.clubId ? Math.round(s.con.wage * 52 * Math.max(.5, s.con.until - G.cal.season) * .6) : 0;
  showModal(() => ({ title: `<h2>Hire ${esc(sname(s))}</h2>`, sub: `as ${role.toLowerCase()}`, size: "narrow", body: `<div class="form"><label class="f">Wage (${wageUnit()})<input id="hs-w" type="number" value="${Math.round(toDisplayWage(dem))}"></label><label class="f">Length<select id="hs-y">${[1, 2, 3, 4].map(y => `<option value="${y}" ${y === 2 ? "selected" : ""}>${plural(y, "season")}</option>`).join("")}</select></label></div>
    ${volIn ? `<p class="small ink2" style="margin-top:8px">Your volunteer ${esc(sname(volIn))} will step aside for the professional.</p>` : ""}<p class="small muted" style="margin-top:8px">He asks for about ${fmtWage(dem)}.${comp ? ` ${esc(cn(s.clubId))} will want ${fmtMoney(comp)} compensation.` : ""}</p>
    ${full ? `<label class="check" style="margin-top:8px"><input type="checkbox" id="hs-r" checked> Dismiss ${esc(sname(cur[0]))} to make room (compensation ${fmtMoney(cur[0].con ? Math.round(cur[0].con.wage * 52 * Math.max(0, cur[0].con.until - G.cal.season) * .5) : 0)})</label>` : ""}`,
    foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="hireOk" data-id="${s.id}" data-r="${role}">Queue hire</button>` }));
};
A.hireOk = d => { const c = viewerClub(); const w = Math.round(fromDisplayWage(+document.getElementById("hs-w").value || 0)); const y = +document.getElementById("hs-y").value; const r = document.getElementById("hs-r"); if (r && r.checked) { const cur = clubStaff(c.id, d.r)[0]; if (cur) addOrder(c, { t: "fireStaff", sid: cur.id }); } addOrder(c, { t: "hireStaff", sid: d.id, role: d.r, wage: w, years: y }); closeModal(); touch(); toast("Hire queued for the next sim"); renderTop(); };
A.fireStaff = d => { const s = G.staff[d.id]; const comp = s.con ? Math.round(s.con.wage * 52 * Math.max(0, s.con.until - G.cal.season) * .5) : 0; confirmBox("Dismiss " + esc(sname(s)) + "?", `Compensation of about <b>${fmtMoney(comp)}</b> is due.${s.role === "Head coach" ? " The assistant takes over as caretaker until you hire someone." : ""}`, "Queue dismissal", () => { addOrder(viewerClub(), { t: "fireStaff", sid: s.id }); touch(); toast("Dismissal queued"); renderTop(); }, true); };
A.renewStaff = d => { const s = G.staff[d.id]; const c = viewerClub(); const dem = staffDemand(s, c, s.role); promptBox("Renew " + esc(sname(s)), `Wage (${wageUnit()}) — he asks about ${fmtWage(dem)}`, v => { const w = Math.round(fromDisplayWage(+v || 0)); if (!w) return; addOrder(c, { t: "extendStaff", sid: s.id, wage: w, years: 2 }); touch(); toast("Renewal queued (2 seasons)"); renderTop(); }, { type: "number", value: Math.round(toDisplayWage(dem)), ok: "Queue renewal" }); };

/* ---------- Youth academy ---------- */
VIEWS.youth = () => {
  const c = viewerClub(); const acts = foActs(); const cx = complexAcademy();
  const teams = youthTeams(c); const delegated = academyDelegated(c);
  const tabList = teams.slice().reverse().map(t => [t, YOUTH_TEAMS[t].label, clubPlayers(c.id, t).length]);
  if (cx) tabList.push(["manage", "Academy management"], ["leagues", "Youth leagues"]);
  let tab = curTab("yt", teams.includes("u18") ? "u18" : teams[0] || "manage"); if (!tabList.some(x => x[0] === tab)) tab = tabList[0] ? tabList[0][0] : "manage";
  const jul1 = D.mk(G.cal.season + 1, 7, 1);
  const due = p => { const T = YOUTH_TEAMS[p.squad]; if (!T) return false; const a = ageOn(p.born, jul1); if (a <= T.max && youthTeamOn(c, p.squad)) return false; const nt = nextYouthTeam(c, a, p.squad); return nt === "res" || nt === "first"; };
  const boardYouth = boardYouthBudget(c);
  const hoy = hoyOf(c);
  let body = "";
  if (tab === "manage") body = academyManage(c, acts);
  else if (tab === "leagues") body = youthLeaguesView(c);
  else {
    const ps = clubPlayers(c.id, tab).sort((a, b) => b.pot - a.pot);
    const cols = [{ k: "n", t: "Player", f: p => `${plink(p)}${p.fatherId && player(p.fatherId) ? ` <span class="badge" title="Child of ${esc(pname(player(p.fatherId)))}">${p.g === "f" ? "Daughter" : "Son"} of ${esc(player(p.fatherId).ln)}</span>` : ""}`, s: p => p.ln }, { k: "pos", t: "Pos", f: p => posChip(p.pos) }, { k: "age", t: "Age", cls: "num", f: p => age(p), s: p => age(p) }, { k: "nat", t: "", f: p => flag(p.nat) }, { k: "ovr", t: "OVR", cls: "num", f: p => ovrSpan(p.ovr) + trendArrow(p), s: p => p.ovr }, { k: "pot", t: "Potential", f: p => starHtml(starsFor(p.pot)), s: p => p.pot }, { k: "prof", t: "Attitude", f: p => p.per.prof >= 70 ? '<span class="good small">Professional</span>' : p.per.prof <= 30 ? '<span class="bad small">Lazy</span>' : '<span class="muted small">Average</span>', s: p => p.per.prof },
      ...(cx ? [{ k: "ym", t: "Minutes", cls: "num", title: "Youth league minutes this season", f: p => p.ym || 0, s: p => p.ym || 0 }] : []),
      { k: "dec", t: "1 July", f: p => due(p) ? (acts && !delegated ? `<div class="btn-group">${[["keep", tab === "res" ? "Promote" : "Keep"], ["rel", "Release"]].map(([v, l]) => `<button class="${(p.ykeep ?? true) === (v === "keep") ? "on" : ""}" data-a="ykeep" data-id="${p.id}" data-v="${v}">${l}</button>`).join("")}</div>` : `<span class="small">${p.ykeep === false ? "Release" : "Keep"}${delegated ? ' <span class="muted">(head of youth)</span>' : ""}</span>`) : '<span class="muted small">—</span>' },
      { k: "x", t: "", f: p => acts ? `<button class="btn sm ghost" data-a="promote" data-id="${p.id}">To first team</button>` : "" }];
    const T = YOUTH_TEAMS[tab]; const coach = cx && academyOf(c).coaches[tab] && G.staff[academyOf(c).coaches[tab]];
    body = `<section class="panel"><div class="panel-h"><h3>${T.label}</h3><span class="small muted">Ages ${T.min}–${T.max} on 1 July${cx ? ` · coach: ${coach ? slink(coach) : "none assigned"}` : ""}</span></div>${table("yt-" + tab, cols, ps, { empty: "Nobody in this team." })}</section>`;
  }
  return `<div class="page-h"><div><h1>Youth academy</h1><div class="sub">${cx ? (delegated ? `Run by your head of youth, ${esc(sname(hoy))}.` : "You run the academy yourself.") + " " : ""}Players move up by age every 1 July. Leaving the academy they need a reserve or first-team contract, or they are released. A new intake arrives every July.</div></div></div>
  <div class="kpis" style="margin-bottom:14px"><div class="kpi"><div class="v">${c.fac.youth}/10</div><div class="l">Academy facilities</div>${cx && c.fac.youth < 10 ? meter((academyOf(c).prog || 0) * 10, 100) : ""}</div><div class="kpi"><div class="v">${Math.round(staffQ(c.id, ["Youth coach", "Head of youth"], 35))}</div><div class="l">Youth coaching</div></div><div class="kpi"><div class="v">${hoy ? Math.round(staffRating(hoy)) : "–"}</div><div class="l">Head of youth</div></div><div class="kpi"><div class="v">${fmtMoney(c.budget.youth)}</div><div class="l">Youth budget per season</div></div>${cx ? `<div class="kpi"><div class="v">${Math.round(acadDevMult(c) * 100)}%</div><div class="l">Development speed</div></div>` : ""}</div>
  ${acts && !delegated ? `<section class="panel"><div class="between" style="flex-wrap:wrap;gap:12px"><div><b>Youth budget</b><div class="small muted">More money means better coaching and faster development${cx ? " — spread across " + plural(teams.length, "team") : ""}. The board suggests ${fmtMoney(boardYouth)}.</div></div><div style="min-width:260px;flex:1;max-width:420px"><input type="range" min="${Math.round(boardYouth * .5)}" max="${Math.round(boardYouth * 2)}" step="${Math.max(1, niceRound(boardYouth / 40))}" value="${c.budget.youth}" data-c="youthBudget"><div class="between tiny muted"><span>${fmtMoney(boardYouth * .5)}</span><span>${fmtMoney(boardYouth * 2)}</span></div></div></div></section>` : ""}
  ${tabs("yt", tabList, tab)}
  ${body}`;
};
function academyManage(c, acts) {
  const A = academyOf(c); const hoy = hoyOf(c); const delegated = academyDelegated(c); const can = acts && !delegated;
  const split = acadSplit(c); const coaches = clubStaff(c.id, "Youth coach");
  const yl = t => { const tb = youthLeagueTable(c.nat, t); const r = tb.find(x => x.id === c.id); return r ? `${ord(r.pos)} of ${tb.length}` : "—"; };
  return `<div class="cols c2">
    <section class="panel"><div class="panel-h"><h3>Who runs the academy?</h3></div>
      <div class="btn-group">${[["hoy", "Head of youth"], ["gm", "I do"]].map(([v, l]) => `<button class="${A.manager === v ? "on" : ""}" ${acts && (v === "gm" || hoy) ? `data-a="acadMgr" data-v="${v}"` : "disabled"}>${l}</button>`).join("")}</div>
      <p class="small ink2" style="margin-top:10px">${hoy ? `${esc(sname(hoy))} (rating ${Math.round(staffRating(hoy))}) ${A.manager === "hoy" ? "decides the budget split, youth coaches and who is kept or released on 1 July. You still set the total budget and which teams exist." : "advises, but you make every decision."}` : "You have no head of youth. Hire one under Staff if you want to hand over the academy."}</p>
      <hr class="sep"><h3 style="margin-bottom:8px">How the budget is spent</h3>
      ${Object.entries(SPLIT_KEYS).map(([k, l]) => `<div style="margin-bottom:10px"><div class="between small"><span>${l}</span><b class="num">${split[k]}%</b></div><input type="range" min="0" max="80" step="5" value="${split[k]}" ${can ? `data-c="acadSplit" data-k="${k}"` : "disabled"}><div class="tiny muted">${{ coaching: "Faster development for every academy player.", scouting: "More and better talents in each intake, more from abroad.", welfare: "Happier, more settled youngsters who develop steadily.", facilities: "Slowly upgrades the academy buildings; below 5% they decay." }[k]}</div></div>`).join("")}
    </section>
    <section class="panel"><div class="panel-h"><h3>Youth teams</h3><span class="small muted">More teams cost more — the budget is spread thinner</span></div>
      ${YOUTH_ORDER.slice().reverse().map(t => { const T = YOUTH_TEAMS[t]; const on = !!A.teams[t]; const n = clubPlayers(c.id, t).length; return `<div class="li" style="align-items:flex-start;flex-wrap:wrap;gap:8px"><div style="min-width:170px"><b>${T.label}</b><div class="tiny muted">Ages ${T.min}–${T.max} · ${plural(n, "player")}${on && t !== "u16" ? " · league " + yl(t) : ""}</div></div>
        <div class="row" style="gap:8px;flex-wrap:wrap"><div class="btn-group">${[["1", "On"], ["0", "Off"]].map(([v, l]) => `<button class="${(on ? "1" : "0") === v ? "on" : ""}" ${acts ? `data-a="acadTeam" data-t="${t}" data-v="${v}"` : "disabled"}>${l}</button>`).join("")}</div>
        ${on ? `<label class="small row" style="gap:4px">Squad<input type="number" min="11" max="35" value="${A.size[t] || 20}" style="width:64px" ${can ? `data-c="acadSize" data-t="${t}"` : "disabled"}></label>
        <select style="width:auto" ${can ? `data-c="acadCoach" data-t="${t}"` : "disabled"}><option value="">No coach</option>${coaches.map(s => `<option value="${s.id}" ${A.coaches[t] === s.id ? "selected" : ""}>${esc(sname(s))} (${Math.round(staffRating(s))})</option>`).join("")}</select>` : ""}</div></div>`; }).join("")}
      <p class="tiny muted" style="margin-top:8px">You can employ up to ${staffLimit("Youth coach")} youth coaches. A coach assigned to a team shapes how fast its players develop. New talents join the youngest team that is switched on.</p>
    </section></div>`;
}
function youthLeaguesView(c) {
  return ["u18", "u21", "res"].map(t => { const tb = youthLeagueTable(c.nat, t); if (!tb.length) return ""; const last = G.yl.t[c.nat + ":" + t].last[c.id];
    return `<section class="panel"><div class="panel-h"><h3>${esc(G.nations[c.nat].name)} ${YOUTH_TEAMS[t].label} league</h3>${last ? `<span class="small muted">Last: ${last.home ? "vs" : "at"} ${esc(cn(last.opp))} ${last.gf}–${last.ga}</span>` : ""}</div>${table("yl-" + t, [{ k: "pos", t: "#", cls: "num", f: r => r.pos }, { k: "c", t: "Club", f: r => clink(r.id) }, { k: "p", t: "P", cls: "num", f: r => r.p }, { k: "w", t: "W", cls: "num", f: r => r.w }, { k: "d", t: "D", cls: "num", f: r => r.d }, { k: "l", t: "L", cls: "num", f: r => r.l }, { k: "gd", t: "GD", cls: "num", f: r => (r.gd > 0 ? "+" : "") + r.gd }, { k: "pts", t: "Pts", cls: "num", f: r => `<b>${r.pts}</b>` }], tb, { compact: true, rowCls: r => r.id === c.id ? "r-xi" : "", limit: 24 })}</section>`; }).join("") || '<div class="empty">The youth leagues start with the season (September to May).</div>';
}
A.acadMgr = d => { const c = viewerClub(); academyOf(c).manager = d.v; if (d.v === "gm") academyOf(c).split = { ...hoySplit(c) }; touch(); rerender(); };
A.acadTeam = d => {
  const c = viewerClub(); const A = academyOf(c); const on = d.v === "1";
  if (!on) { const ps = clubPlayers(c.id, d.t); if (ps.length) { const alt = YOUTH_ORDER.filter(t => t !== d.t && A.teams[t] && t !== "res"); const tgt = alt.find(t => YOUTH_ORDER.indexOf(t) > YOUTH_ORDER.indexOf(d.t)) || alt[alt.length - 1] || (d.t !== "res" && A.teams.res ? "res" : null); if (!tgt) { toast("Switch on another youth team first, or release these players"); return; } ps.forEach(p => { p.squad = tgt; }); markDirty(); toast(`${plural(ps.length, "player")} moved to the ${YOUTH_TEAMS[tgt].label}`); } }
  A.teams[d.t] = on; if (!on) delete A.coaches[d.t]; touch(); rerender();
};
C.acadSplit = el => { const c = viewerClub(); const A = academyOf(c); const k = el.dataset.k; const v = +el.value; const others = Object.keys(SPLIT_KEYS).filter(x => x !== k); const rest = others.reduce((s, x) => s + A.split[x], 0); const left = 100 - v;
  A.split[k] = v; others.forEach(x => { A.split[x] = rest ? Math.round(A.split[x] / rest * left / 5) * 5 : Math.round(left / 3 / 5) * 5; }); const sum = Object.values(A.split).reduce((s, x) => s + x, 0); A.split[others[0]] += 100 - sum; touch(); rerender(); };
C.acadSize = el => { academyOf(viewerClub()).size[el.dataset.t] = clamp(+el.value || 20, 11, 35); touch(); };
C.acadCoach = el => { const A = academyOf(viewerClub()); for (const t in A.coaches) if (A.coaches[t] === el.value) delete A.coaches[t]; if (el.value) A.coaches[el.dataset.t] = el.value; else delete A.coaches[el.dataset.t]; touch(); rerender(); };
A.ykeep = d => { const p = G.players[d.id]; p.ykeep = d.v === "keep"; touch(); rerender(); };
A.promote = d => { const p = G.players[d.id]; p.squad = "first"; if (p.con) { if (p.con.status === "youth") p.con.status = "backup"; p.con.wage = Math.max(p.con.wage, niceRound(wageFor(p.ovr, divOf(G.clubs[p.clubId]).rep, G.clubs[p.clubId].g) * .5)); } markDirty(); touch(); toast(pname(p) + " promoted to the first team"); rerender(); };
C.youthBudget = el => { viewerClub().budget.youth = +el.value; touch(); rerender(); };

/* ---------- Discipline: club rules, open cases, fines ---------- */
function caseButtons(c, cs, acts) {
  const q = c.orders.find(o => o.t === "caseDecide" && o.caseId === cs.id);
  if (q) return `<span class="badge info">${esc(ORDER_TEXT.caseDecide(q))}</span>`;
  if (!acts) return "";
  return `<span class="row" style="gap:6px;flex-wrap:wrap">${[["1w", "Fine: 1 week's wages"], ["2w", "Fine: 2 weeks' wages"], ["warn", "Formal warning"], ["none", "Let it go"]].map(([v, l]) => `<button class="btn sm ${v === "none" ? "ghost" : ""}" data-a="caseDecide" data-id="${cs.id}" data-v="${v}">${l}</button>`).join("")}</span>`;
}
function discPanel(c, acts) {
  const d = discOf(c); const cases = c.cases || [];
  const fines = clubPlayers(c.id).flatMap(p => (p.hist || []).filter(h => h.t === "fine" && D.y(h.d) >= G.cal.season).map(h => ({ p, h }))).sort((a, b) => b.h.d.localeCompare(a.h.d)).slice(0, 30);
  return `<section class="panel"><div class="panel-h"><h3>Club rules</h3></div>
    <div class="form g2"><label class="f">Fine after a red card<select ${acts ? 'data-c="discRed"' : "disabled"}>${[[0, "No fine"], [.5, "Half a week's wages"], [1, "One week's wages"], [2, "Two weeks' wages"]].map(([v, l]) => `<option value="${v}" ${d.red === v ? "selected" : ""}>${l}</option>`).join("")}</select><span class="h">Charged automatically. Fines keep the squad sharp but hurt the player's morale.</span></label></div></section>
  <section class="panel"><div class="panel-h"><h3>Open cases</h3></div>${cases.length ? `<div class="list">${cases.map(cs => { const p = G.players[cs.pid]; return p ? `<div class="li" style="flex-wrap:wrap;gap:8px"><span>${plink(p)} <span class="small muted">· ${esc(FINE_REASONS[cs.why] || cs.why)} · ${D.fmtShort(cs.d)}</span></span>${caseButtons(c, cs, acts)}</div>` : ""; }).join("")}</div>` : '<div class="empty">No open cases.</div>'}</section>
  <section class="panel"><div class="panel-h"><h3>Fines this season</h3></div>${fines.length ? `<div class="list">${fines.map(x => `<div class="li"><span>${plink(x.p)} <span class="small muted">${esc(x.h.txt)}</span></span><span class="tiny muted">${D.fmtShort(x.h.d)}</span></div>`).join("")}</div>` : '<div class="empty">No fines yet.</div>'}
    <p class="tiny muted" style="margin-top:8px">You can also fine a player from his player window (up to two weeks' wages).</p></section>`;
}
C.discRed = el => { discOf(viewerClub()).red = +el.value; touch(); toast("Club rules updated"); };
A.caseDecide = d => { const c = viewerClub(); const cs = (c.cases || []).find(x => x.id === d.id); if (!cs) return; c.orders = c.orders.filter(o => !(o.t === "caseDecide" && o.caseId === cs.id)); addOrder(c, { t: "caseDecide", caseId: cs.id, pid: cs.pid, v: d.v }); touch(); toast("Decision queued for the next sim"); rerender(); };
A.fineP = d => { const p = G.players[d.id]; showModal(() => ({ title: `<h2>Fine ${esc(pname(p))}</h2>`, body: `<div class="form g2"><label class="f">Reason<select id="fine-why">${Object.entries(FINE_REASONS).map(([k, l]) => `<option value="${k}">${l[0].toUpperCase() + l.slice(1)}</option>`).join("")}</select></label><label class="f">Amount<select id="fine-w">${[[.5, "Half a week's wages"], [1, "One week's wages"], [2, "Two weeks' wages"]].map(([v, l]) => `<option value="${v}">${l} (${p.con ? fmtMoney(niceRound(p.con.wage * v)) : "–"})</option>`).join("")}</select></label></div><p class="small muted">The fine is taken at the next sim. It hurts his morale; players with little professionalism may react badly to big fines.</p>`, foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="fineOk" data-id="${p.id}">Fine him</button>` })); };
A.fineOk = d => { const c = viewerClub(); addOrder(c, { t: "fine", pid: d.id, weeks: +document.getElementById("fine-w").value, why: document.getElementById("fine-why").value }); closeModal(); touch(); toast("Fine queued for the next sim"); renderTop(); };

