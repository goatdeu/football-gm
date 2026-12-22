/* =====================================================================
   06n RULES — training compensation & solidarity payments, squad
   registration, fines and discipline
   ===================================================================== */

/* ---------- training compensation (FIFA-style) ---------- */
const trainCompOn = () => G.settings.trainComp !== false;
/* every July: clubs that develop a player aged 12–21 earn a "training season" */
function recordTraining() {
  for (const p of Object.values(G.players)) {
    if (!p.clubId || p.loan) continue; const a = age(p); if (a < 12 || a > 21) continue;
    if (!p.trn) { initTraining(p); continue; }
    p.trn[p.clubId] = (p.trn[p.clubId] || 0) + 1;
  }
}
function initTraining(p) { if (!p.trn && p.clubId && age(p) <= 21) p.trn = { [p.clubId]: clamp(Math.round(age(p) - 14), 1, 7) }; }
/* compensation per training season, by the level of the buying club */
function trainRate(buyer) { const t = divOf(buyer).tier; return niceRound(MX() * (t <= 0 ? 90000 : t === 1 ? 60000 : t === 2 ? 30000 : 10000)); }
function trainingClubs(p, exclude) { const out = []; for (const cid in p.trn || {}) if (G.clubs[cid] && !exclude.includes(cid)) out.push({ c: G.clubs[cid], n: p.trn[cid] }); return out; }
/* called when a player moves abroad; returns the solidarity amount to deduct from the seller */
function trainingPayments(p, buyer, seller, fee) {
  if (!trainCompOn() || gOf(buyer) === "f") return 0;
  const fromNat = seller ? seller.nat : p.lastNat || null; if (!fromNat || fromNat === buyer.nat) return 0;
  const lines = []; let solid = 0;
  // 1) training compensation: once, for players up to 23 moving abroad
  if (age(p) <= 23 && !p.tcPaid) {
    const rate = trainRate(buyer);
    for (const x of trainingClubs(p, [buyer.id])) {
      const amt = niceRound(rate * x.n); if (amt <= 0) continue;
      buyer.cash -= amt; ledger(buyer, "exp", "training", amt); x.c.cash += amt; ledger(x.c, "inc", "training", amt);
      lines.push(`${x.c.name}: ${fmtMoney(amt)} (${plural(x.n, "season")})`);
      if (x.c.human) inboxAdd(x.c.id, "Finance", "Training compensation: " + pname(p), `${pname(p)}, who spent ${plural(x.n, "season")} in our academy, has moved to ${buyer.name} (${G.nations[buyer.nat] ? G.nations[buyer.nat].name : "abroad"}). We receive ${fmtMoney(amt)} in training compensation.`, "finance");
    }
    p.tcPaid = true;
    if (lines.length && buyer.human) inboxAdd(buyer.id, "Finance", "Training compensation paid", `Signing ${pname(p)} from abroad means paying his former youth clubs for his education:\n\n${lines.join("\n")}`, "finance");
  }
  // 2) solidarity contribution: 5% of the fee goes to the clubs that trained him
  if (fee > 0 && seller) {
    const tc = trainingClubs(p, [buyer.id, seller.id]); const tot = tc.reduce((s, x) => s + x.n, 0);
    if (tot) { const pot = Math.round(fee * .05); for (const x of tc) { const amt = Math.round(pot * x.n / Math.max(10, tot)); if (amt <= 0) continue; solid += amt; x.c.cash += amt; ledger(x.c, "inc", "training", amt); if (x.c.human) inboxAdd(x.c.id, "Finance", "Solidarity payment: " + pname(p), `${pname(p)} moved from ${seller.name} to ${buyer.name} for ${fmtMoney(fee)}. As one of his youth clubs we receive ${fmtMoney(amt)} (solidarity contribution).`, "finance"); }
      seller.cash -= solid; ledger(seller, "exp", "training", solid); }
  }
  return solid;
}

/* ---------- squad registration ---------- */
const regMax = () => G.settings.regMax || 0;
const regOn = () => regMax() > 0;
/* players aged 21 or younger at the start of the season don't need a place on the list */
const regFree = p => G.cal.season - D.y(p.born) <= 21;
const regWindow = () => !G.settings.windows || inWindow(G.cal.date);
function regList(c) {
  if (!c.reg) { c.reg = []; regAutoFill(c, true); }
  const keep = c.reg.filter(id => { const p = G.players[id]; return p && p.clubId === c.id && !(p.loan && p.loan.from === c.id); });
  if (keep.length !== c.reg.length) c.reg.splice(0, c.reg.length, ...keep); // in place, so callers holding the list keep a valid reference
  return c.reg;
}
const regSenior = c => regList(c).filter(id => !regFree(G.players[id])).length;
const isRegistered = (p, c) => !regOn() || regFree(p) || regList(c || G.clubs[p.clubId]).includes(p.id);
function regAutoFill(c, force) {
  if (!regOn() || (!force && !regWindow())) return;
  const list = c.reg; const cand = clubPlayers(c.id).filter(p => (p.squad === "first" || p.squad === "res") && !regFree(p) && !list.includes(p.id) && !(p.loan && p.loan.from === c.id)).sort((a, b) => (a.squad === "first" ? 0 : 1) - (b.squad === "first" ? 0 : 1) || b.ovr - a.ovr);
  for (const p of cand) { if (list.filter(id => G.players[id] && !regFree(G.players[id])).length >= regMax()) break; list.push(p.id); }
}
/* a new arrival takes a free place automatically — free agents may be registered at any time */
function regArrival(p, c, free) {
  if (!regOn() || regFree(p)) return; const list = regList(c); if (list.includes(p.id)) return;
  if ((regWindow() || free) && regSenior(c) < regMax()) { list.push(p.id); return; }
  if (c.human) inboxAdd(c.id, "Secretary", "Not registered: " + pname(p), `${pname(p)} has joined, but ${regSenior(c) >= regMax() ? `all ${regMax()} places on our squad list are taken` : "the registration window is closed"}. He can't play in competitive matches until he is registered. Manage the list under Squad → Registration.`, "player", { kind: "player", id: p.id });
}
/* computer clubs (and deputies) re-pick their list while the window is open */
function regWeekly() {
  if (!regOn()) return;
  for (const c of Object.values(G.clubs)) {
    regList(c);
    if (regWindow() && (!c.human || agmActive(c) || womenHead(c))) { const best = clubPlayers(c.id).filter(p => (p.squad === "first" || p.squad === "res") && !regFree(p) && !(p.loan && p.loan.from === c.id)).sort((a, b) => (a.squad === "first" ? 0 : 1) - (b.squad === "first" ? 0 : 1) || b.ovr - a.ovr).slice(0, regMax()); c.reg = c.reg.filter(id => regFree(G.players[id])).concat(best.map(p => p.id)); }
  }
}
function regToggle(c, p) {
  const list = regList(c); if (!regWindow()) return "The registration window is closed.";
  if (list.includes(p.id)) { c.reg = list.filter(id => id !== p.id); return null; }
  if (regSenior(c) >= regMax()) return `All ${regMax()} places are taken. Remove someone first.`;
  list.push(p.id); return null;
}

/* ---------- fines & discipline ---------- */
const FINE_REASONS = { red: "red card", night: "night out", late: "late for training", media: "public criticism of the club", conduct: "unprofessional conduct" };
function discOf(c) { if (!c.disc) c.disc = { red: c.human ? 0 : (headCoach(c) && headCoach(c).per === "Disciplinarian" ? 1 : .5) }; return c.disc; }
function finePlayer(c, p, weeks, why, silent) {
  if (!p.con || !weeks) return 0;
  const amt = niceRound(p.con.wage * weeks); c.cash += amt; ledger(c, "inc", "fines", amt);
  p.fines = (p.fines || 0) + 1; p.morale = clamp(p.morale - (weeks >= 2 ? 9 : 5) + (p.per.prof > 65 ? 3 : 0), 0, 100);
  p.hist.push({ d: G.cal.date, t: "fine", txt: `Fined ${fmtMoney(amt)} by ${c.name} (${FINE_REASONS[why] || why})` });
  // hot-headed players may take it badly
  if (weeks >= 2 && p.per.prof < 40 && chance(.25)) { p.wantsOut = true; if (c.human) inboxAdd(c.id, "Squad", pname(p) + " is unhappy", `${pname(p)} feels the fine was unfair and has told his agent he wants to leave.`, "player", { kind: "player", id: p.id }); }
  if (c.human && !silent) inboxAdd(c.id, "Squad", "Fined: " + pname(p), `${pname(p)} has been fined ${fmtMoney(amt)} (${plural(weeks, "week")}' wages) for a ${FINE_REASONS[why] || why}.`, "player", { kind: "player", id: p.id });
  if (amt >= 50000 * MX() && chance(.5)) addNews({ type: "story", tag: "Club", nat: c.nat, clubs: [c.id], players: [p.id], imp: 1, h: `${c.name} fine ${pname(p)}`, body: [`${c.name} have fined ${pname(p)} for a ${FINE_REASONS[why] || why}. The club did not confirm the amount, but it is said to be around ${fmtMoney(amt)}.`] });
  return amt;
}
/* automatic fine after a red card, by club policy */
function redCardFine(c, p) { const w = discOf(c).red; if (w > 0 && p.con) finePlayer(c, p, w, "red", c.human && w < 1); }
/* a discipline case waiting for the GM's decision */
function openCase(c, p, why, text) {
  c.cases = (c.cases || []).filter(x => x.until >= G.cal.date);
  const cs = { id: nid("cs"), pid: p.id, why, d: G.cal.date, until: D.add(G.cal.date, 10) }; c.cases.push(cs);
  const hc = headCoach(c); const strict = hc && (hc.per === "Disciplinarian" || hc.a.discipline > 70);
  inboxAdd(c.id, hc ? sname(hc) : "Head coach", "Discipline: " + pname(p), `${text}\n\nHow do you want to deal with it? ${strict ? "My advice: fine him — the dressing room is watching." : "It's your call."} If you don't decide within ten days, I'll handle it myself.`, "player", { kind: "case", id: cs.id, cid: c.id, pid: p.id });
  return cs;
}
function decideCase(c, cs, v) {
  const p = G.players[cs.pid]; c.cases = (c.cases || []).filter(x => x !== cs); if (!p || p.clubId !== c.id) return;
  if (v === "1w" || v === "2w") finePlayer(c, p, v === "1w" ? 1 : 2, cs.why);
  else if (v === "warn") { p.morale = clamp(p.morale - 2, 0, 100); p.warned = (p.warned || 0) + 1; inboxAdd(c.id, "Squad", "Warning: " + pname(p), `${pname(p)} received a formal warning. Next time it will cost him.`, "player"); }
  else { p.morale = clamp(p.morale + 2, 0, 100); p.let = (p.let || 0) + 1; for (const q of firstTeam(c)) if (q !== p && q.per.prof > 70) q.morale = clamp(q.morale - 1, 0, 100); }
  cs.done = v;
}
/* cases nobody decided: the coach does it */
function casesWeekly(c) {
  for (const cs of (c.cases || []).slice()) if (cs.until < G.cal.date) { const hc = headCoach(c); const strict = hc && (hc.per === "Disciplinarian" || hc.a.discipline > 70); decideCase(c, cs, strict ? "1w" : "warn"); }
}

