/* =====================================================================
   12 UI — finances, stadium & facilities, sponsors
   ===================================================================== */

/* Small single-series line chart with hover readout (SVG) */
function lineChart(points, opt = {}) {
  if (points.length < 2) return '<div class="empty">Not enough data yet — check back after a few weeks.</div>';
  const W = 640, H = opt.h || 180, P = { l: 56, r: 12, t: 12, b: 24 };
  const ys = points.map(p => p.y); let min = Math.min(...ys, opt.zero ? 0 : Infinity), max = Math.max(...ys);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * .08; min -= pad; max += pad;
  const X = i => P.l + i * (W - P.l - P.r) / (points.length - 1), Y = v => P.t + (max - v) * (H - P.t - P.b) / (max - min);
  const ticks = 4; let grid = "";
  for (let i = 0; i <= ticks; i++) { const v = min + (max - min) * i / ticks; grid += `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line-2)"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--ink-3)">${esc(opt.fmt ? opt.fmt(v) : Math.round(v))}</text>`; }
  if (min < 0 && max > 0) grid += `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--ink-3)" stroke-dasharray="3 3"/>`;
  const d = points.map((p, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p.y).toFixed(1)).join(" ");
  const lbl = [0, Math.floor(points.length / 2), points.length - 1].map(i => `<text x="${X(i)}" y="${H - 6}" text-anchor="${i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"}" font-size="11" fill="var(--ink-3)">${esc(points[i].x)}</text>`).join("");
  const hits = points.map((p, i) => `<rect x="${X(i) - (W / points.length) / 2}" y="${P.t}" width="${W / points.length}" height="${H - P.t - P.b}" fill="transparent"><title>${esc(p.x)}: ${esc(opt.fmt ? opt.fmt(p.y) : p.y)}</title></rect>`).join("");
  const last = points[points.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(opt.label || "Chart")}" style="display:block">${grid}<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/><circle cx="${X(points.length - 1)}" cy="${Y(last.y)}" r="4" fill="var(--accent)" stroke="var(--panel)" stroke-width="2"/>${lbl}${hits}</svg>`;
}
function barChart(items, opt = {}) {
  if (!items.length) return '<div class="empty">No data yet.</div>';
  const W = 640, H = opt.h || 160, P = { l: 8, r: 8, t: 10, b: 22 }; const max = Math.max(...items.map(i => Math.max(i.y, i.cap || 0)), 1);
  const bw = (W - P.l - P.r) / items.length; let out = "";
  items.forEach((it, i) => { const h = (H - P.t - P.b) * it.y / max; const x = P.l + i * bw + 1; const cap = it.cap ? (H - P.t - P.b) * it.cap / max : 0;
    if (cap) out += `<rect x="${x}" y="${H - P.b - cap}" width="${Math.max(2, bw - 2)}" height="${cap}" fill="var(--line-2)" rx="2"/>`;
    out += `<rect x="${x}" y="${H - P.b - h}" width="${Math.max(2, bw - 2)}" height="${h}" fill="var(--accent)" rx="2"><title>${esc(it.x)}: ${esc(opt.fmt ? opt.fmt(it.y) : it.y)}${it.cap ? " of " + (opt.fmt ? opt.fmt(it.cap) : it.cap) : ""}</title></rect>`; });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(opt.label || "Chart")}" style="display:block">${out}<text x="${P.l}" y="${H - 6}" font-size="11" fill="var(--ink-3)">${esc(items[0].x)}</text><text x="${W - P.r}" y="${H - 6}" font-size="11" text-anchor="end" fill="var(--ink-3)">${esc(items[items.length - 1].x)}</text></svg>`;
}

/* ---------- Finances ---------- */
const INC_LABEL = { tickets: "Ticket sales", tv: "TV money", sponsors: "Sponsors", merchandise: "Merchandise", members: "Membership", prize: "Prize money", transfers: "Player sales", friendlies: "Friendlies", other: "Other", support: "Support from parent club", owner: "Owner investment", tour: "Pre-season tour", training: "Training compensation", fines: "Player fines" };
const EXP_LABEL = { community: "Community work", women: "Women's section", matchday: "Match-day operations", projects: "Investments", wages: "Player wages", staff: "Staff wages", stadium: "Stadium upkeep", youth: "Youth academy", transfers: "Transfer fees", agents: "Agent fees", bonuses: "Bonuses", compensation: "Compensation", construction: "Construction", travel: "Travel", camp: "Training camp", training: "Training compensation & solidarity" };
VIEWS.finances = () => {
  const c = viewerClub(); const inc = c.fin.inc, exp = c.fin.exp;
  const ti = Object.values(inc).reduce((a, b) => a + b, 0), te = Object.values(exp).reduce((a, b) => a + b, 0);
  const wb = wageBill(c.id), sb = staffBill(c.id);
  const spon = clubSponsors(c.id).filter(x => x.until >= G.cal.season).reduce((s, x) => s + x.amount, 0);
  const projInc = spon + tvFor(divOf(c).rep) + c.fans * (.5 + c.rep / 100) * .9 * 52 + (c.attHist && c.attHist.length ? c.attHist.slice(-5).reduce((s, a) => s + a.rev, 0) / Math.min(5, c.attHist.length) * 19 : 0);
  const projExp = (wb + sb) * 52 + c.budget.youth + capacityOf(G.stadiums[c.stadiumId]) * 1.1 * 52;
  const rows = (obj, labels) => Object.entries(obj).filter(([, v]) => v).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="li small"><span>${labels[k] || k}</span><span class="num">${fmtMoney(v)}</span></div>`).join("") || '<div class="empty">Nothing yet this season.</div>';
  const last = c.fin.last;
  const pts = c.fin.weeks.map(w => ({ x: D.fmtShort(w.d), y: w.cash }));
  return `<div class="page-h"><div><h1>Finances</h1><div class="sub">${seasonLabel(G.cal.season)} so far</div></div>${btnGroup("wage", [["weekly", "Weekly"], ["monthly", "Monthly"], ["annual", "Annual"]], PREFS.wage, "setWageMode")}</div>
  <div class="kpis" style="margin-bottom:14px">
    <div class="kpi"><div class="v">${fmtMoney(c.cash)}</div><div class="l">Bank balance</div></div>
    <div class="kpi"><div class="v">${fmtMoney(ti)}</div><div class="l">Income this season</div></div>
    <div class="kpi"><div class="v">${fmtMoney(te)}</div><div class="l">Spending this season</div></div>
    <div class="kpi"><div class="v ${ti - te >= 0 ? "good" : "bad"}">${fmtMoney(ti - te)}</div><div class="l">Net</div></div>
    <div class="kpi"><div class="v">${fmtMoney(c.budget.transfer)}</div><div class="l">Transfer budget</div></div>
  </div>
  <section class="panel"><div class="panel-h"><h3>Bank balance, last two seasons</h3><span class="small muted">Weekly</span></div>${lineChart(pts, { fmt: v => fmtMoney(v), label: "Bank balance over time" })}</section>
  <div class="cols c2" style="margin-top:14px">
    <section class="panel"><div class="panel-h"><h3>Income</h3><span class="num">${fmtMoney(ti)}</span></div><div class="list">${rows(inc, INC_LABEL)}</div></section>
    <section class="panel"><div class="panel-h"><h3>Spending</h3><span class="num">${fmtMoney(te)}</span></div><div class="list">${rows(exp, EXP_LABEL)}</div></section>
  </div>
  ${payPanel(c)}
  <div class="cols c2" style="margin-top:14px">
    <section class="panel"><div class="panel-h"><h3>Budgets</h3></div>
      <div class="stack">
        <div><div class="between small"><span class="ink2">Player wages vs budget</span><span class="num">${fmtWage(wb)} / ${fmtWage(c.budget.wage)}</span></div>${meter(wb, c.budget.wage, wb > c.budget.wage ? "bad" : wb > c.budget.wage * .9 ? "warn" : "good")}</div>
        <dl class="kv"><dt>Staff wages</dt><dd>${fmtWage(sb)}</dd><dt>Youth budget</dt><dd>${fmtMoney(c.budget.youth)} per season</dd><dt>Room for new wages</dt><dd class="${c.budget.wage - wb < 0 ? "bad" : ""}">${fmtWage(c.budget.wage - wb)}</dd></dl>
        <p class="small muted trp">Need more? Ask the board from the <a class="lk" href="#/orders">Orders</a> page.</p></div></section>
    <section class="panel"><div class="panel-h"><h3>Full-season projection</h3></div><dl class="kv"><dt>Expected income</dt><dd>${fmtMoney(projInc)}</dd><dt>Expected running costs</dt><dd>${fmtMoney(projExp)}</dd><dt>Before transfers</dt><dd class="${projInc - projExp >= 0 ? "good" : "bad"}">${fmtMoney(projInc - projExp)}</dd></dl>
      ${last ? `<hr class="sep"><div class="small ink2">Last season (${seasonLabel(last.season)}): income ${fmtMoney(Object.values(last.inc).reduce((a, b) => a + b, 0))}, spending ${fmtMoney(Object.values(last.exp).reduce((a, b) => a + b, 0))}.</div>` : ""}</section>
  </div>`;
};

/* ---------- Stadium ---------- */
VIEWS.stadium = () => {
  const c = viewerClub(); const st = G.stadiums[c.stadiumId]; const acts = foActs();
  const cap = capacityOf(st); const def = ticketDefaults(c.rep);
  const att = (c.attHist || []).filter(a => a.comp !== "F").slice(-19);
  const avg = att.length ? Math.round(att.reduce((s, a) => s + a.att, 0) / att.length) : 0;
  const projects = stadiumProjects(c);
  return `<div class="page-h"><div><h1>${esc(st.name)}</h1><div class="sub">Capacity ${cap.toLocaleString("en-GB")} · built ${st.built} · pitch condition ${st.pitch}/100</div></div></div>
  <div class="cols c2">
    <section class="panel"><div class="panel-h"><h3>Stands</h3></div>${table("stands", [{ k: "n", t: "Stand", f: s => esc(s.name) }, { k: "se", t: "Seats", cls: "num", f: s => s.seats.toLocaleString("en-GB") }, { k: "sd", t: "Standing", cls: "num", f: s => s.standing.toLocaleString("en-GB") }, { k: "v", t: "VIP boxes", cls: "num", f: s => s.vip || 0 }, { k: "r", t: "Roof", f: s => s.roof ? "Yes" : '<span class="muted">No</span>' }], st.stands, { compact: true })}
      <h3 style="margin:16px 0 6px">Ticket prices</h3>
      <div class="form g3">${[["standing", "Standing"], ["seated", "Seated"], ["vip", "VIP seat"]].map(([k, l]) => `<label class="f">${l} (${CUR()})<input type="number" min="0" step="0.1" value="${c.ticket[k]}" ${acts ? `data-c="ticket" data-k="${k}"` : "disabled"}><span class="h">Typical: ${CUR()}${def[k]}</span></label>`).join("")}</div>
      <p class="tiny muted" style="margin-top:8px">Higher prices bring in more per fan but thin the crowd and annoy supporters.</p></section>
    <section class="panel"><div class="panel-h"><h3>Attendance</h3><span class="small muted">Average ${avg.toLocaleString("en-GB")} (${cap ? Math.round(avg / cap * 100) : 0}%)</span></div>${barChart(att.map(a => ({ x: D.fmtShort(a.d), y: a.att, cap: a.cap })), { fmt: v => Math.round(v).toLocaleString("en-GB"), label: "Home attendance" })}
      <dl class="kv" style="margin-top:12px"><dt>Fan base</dt><dd>${c.fans.toLocaleString("en-GB")}</dd><dt>Fan mood</dt><dd>${Math.round(c.mood)}/100</dd><dt>Gate receipts this season</dt><dd>${fmtMoney(c.fin.inc.tickets || 0)}</dd></dl></section>
  </div>
  <section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Facilities</h3></div><div class="cols c2"><div>${gauge("Training ground", c.fac.train * 10)}<div class="tiny muted" style="margin-top:4px">Level ${c.fac.train}/10 — speeds up first-team development.</div></div><div>${gauge("Youth academy", c.fac.youth * 10)}<div class="tiny muted" style="margin-top:4px">Level ${c.fac.youth}/10 — better youth intakes and faster growth.</div></div></div></section>
  <section class="panel"><div class="panel-h"><h3>Building projects</h3><span class="small muted">Paid in weekly instalments</span></div>
    ${c.projects.length ? `<div class="list" style="margin-bottom:12px">${c.projects.map(p => `<div class="li"><span><b>${esc(p.label)}</b> <span class="muted small">${Math.max(0, Math.ceil(p.left))} weeks to go</span></span><span style="min-width:160px">${meter(p.weeks - p.left, p.weeks)}</span></div>`).join("")}</div>` : ""}
    ${table("proj", [{ k: "l", t: "Project", f: p => esc(p.label) }, { k: "c", t: "Cost", cls: "num", f: p => fmtMoney(p.cost) }, { k: "w", t: "Duration", cls: "num", f: p => plural(p.weeks, "week") }, { k: "x", t: "", f: p => acts ? (c.projects.some(x => x.key === p.key) ? '<span class="badge acc">Under way</span>' : c.orders.some(o => o.key === p.key) ? '<span class="badge info">Queued</span>' : `<button class="btn sm" data-a="startProject" data-k="${p.key}">Start</button>`) : "" }], projects, { compact: true })}</section>`;
};
C.ticket = el => { const c = viewerClub(); c.ticket[el.dataset.k] = clamp(Math.round((+el.value || 0) * 10) / 10, 0, 5000); touch(); };
function stadiumProjects(c) {
  const PX = Math.pow(MX(), .8);
  const st = G.stadiums[c.stadiumId]; const out = [];
  st.stands.forEach((s, i) => {
    const n = s.name.toLowerCase();
    out.push({ key: "st" + i + "s", kind: "stand", stand: i, label: `Add 2,000 seats to the ${n}`, add: { seats: 2000 }, cost: niceRound(PX * (2000 * 1600)), weeks: 26 });
    out.push({ key: "st" + i + "t", kind: "stand", stand: i, label: `Add 2,000 standing places to the ${n}`, add: { standing: 2000 }, cost: niceRound(PX * (2000 * 800)), weeks: 18 });
    if (s.standing > 0) out.push({ key: "st" + i + "c", kind: "convert", stand: i, label: `Convert the ${n} terrace to seats`, cost: niceRound(PX * (s.standing * 450)), weeks: 12 });
    if (!s.roof) out.push({ key: "st" + i + "r", kind: "roof", stand: i, label: `Build a roof over the ${n}`, cost: niceRound(PX * (Math.round((s.seats + s.standing) * 350))), weeks: 16 });
    if (i === 0) out.push({ key: "vip", kind: "stand", stand: 0, label: "Add 10 VIP boxes to the main stand", add: { vip: 10 }, cost: niceRound(PX * (10 * 220000)), weeks: 14 });
  });
  if (st.pitch < 85) out.push({ key: "pitch", kind: "pitch", label: "Relay the pitch with hybrid grass", cost: niceRound(PX * (600000 + c.rep * 12000)), weeks: 6 });
  if (c.fac.train < 10) out.push({ key: "train", kind: "train", label: `Upgrade the training ground to level ${c.fac.train + 1}`, cost: niceRound(PX * (niceRound(400000 * Math.pow(1.45, c.fac.train)))), weeks: 20 + c.fac.train * 2 });
  if (c.fac.youth < 10) out.push({ key: "youth", kind: "youth", label: `Upgrade the academy to level ${c.fac.youth + 1}`, cost: niceRound(PX * (niceRound(300000 * Math.pow(1.45, c.fac.youth)))), weeks: 20 + c.fac.youth * 2 });
  return out;
}
A.startProject = d => {
  const c = viewerClub(); const all = stadiumProjects(c);
  const p = all.find(x => x.key === d.k); if (!p) return;
  confirmBox("Start this project?", `${esc(p.label)} — ${fmtMoney(p.cost)} over ${plural(p.weeks, "week")}. It starts at the next sim if a quarter of the cost is in the bank.`, "Queue project", () => { addOrder(c, { t: "project", ...p }); touch(); toast("Project queued"); rerender(); });
};

/* ---------- Sponsors ---------- */
VIEWS.sponsors = () => {
  const c = viewerClub(); const acts = foActs();
  const cur = clubSponsors(c.id).filter(x => x.until >= G.cal.season);
  const offers = c.sponsorOffers;
  const typeL = { shirt: "Shirt sponsor", kit: "Kit supplier", boards: "Perimeter boards", stadium: "Stadium naming", sleeve: "Sleeve sponsor", training: "Training kit", partner: "Official partner" };
  const pop = Math.round(c.pop ?? 50); const cd = c.lastCommunity ? 8 - (G.meta.simNo - c.lastCommunity) : 0; const queuedC = c.orders.some(o => o.t === "community");
  const bonusTxt = b => b ? `+${fmtMoney(b.amount)} ${{ title: "for winning the league", top4: "for a top-4 finish", tophalf: "for a top-half finish", promotion: "for promotion", cup: "for winning the cup" }[b.cond] || ""}` : "None";
  const hq = o => c.orders.find(x => x.t === "sponsorHaggle" && x.offerId === o.id);
  const naming = gOf(c) === "f" ? "" : hasNamingDeal(c) ? `<div class="note" style="margin-bottom:14px"><b>Stadium name sold.</b> <span>The money is welcome, but the fans miss the old name.</span></div>` : `<div class="note good" style="margin-bottom:14px"><b>The stadium keeps its name.</b> <span>The fans love it: a small, steady boost to fan mood and local popularity every week. Selling the naming rights brings money but ends this bonus.</span></div>`;
  return `<div class="page-h"><div><h1>Sponsors</h1><div class="sub">Sponsor income ${fmtMoney(cur.reduce((s, x) => s + x.amount, 0))} per season. Offers depend on your reputation, fan base and fan mood.</div></div></div>
  ${naming}
  <section class="panel"><div class="panel-h"><h3>Local popularity</h3><span class="badge ${pop >= 65 ? "good" : pop >= 40 ? "" : "bad"}">${popWord(pop)}</span></div>
    <div class="cols c2"><div>${gauge(`<span>Local popularity</span> · ${esc(c.city)}`, pop)}<p class="small ink2" style="margin-top:8px">Local businesses — the bakery, the car dealer, the local paper — back popular clubs. Popularity grows with results above expectations, cup runs, promotion, community work, home-grown and loyal players, fair ticket prices, and shrinks with scandals.</p></div>
    <div><b class="small">Community event</b><p class="small muted" style="margin:4px 0 8px">Open training, school visits, a charity match. Costs ${fmtMoney(niceRound(20000 * MX()))}, possible every 8 sims.</p>${acts ? (queuedC ? '<span class="badge info">Queued for the next sim</span>' : cd > 0 ? `<span class="small muted">Next one possible in ${plural(cd, "sim")}</span>` : '<button class="btn sm" data-a="community">Hold a community event</button>') : ""}</div></div></section>
  <section class="panel"><div class="panel-h"><h3>Current deals</h3></div>${table("spon", [{ k: "t", t: "Deal", f: x => typeL[x.type] }, { k: "n", t: "Sponsor", f: x => esc(G.sponsors[x.spId] ? G.sponsors[x.spId].name : "?") }, { k: "a", t: "Per season", cls: "num", f: x => fmtMoney(x.amount) }, { k: "u", t: "Runs to", cls: "num", f: x => seasonLabel(x.until) }, { k: "b", t: "Bonus", f: x => bonusTxt(x.bonus) }], cur, { empty: "No sponsors — pick from the offers below." })}</section>
  <section class="panel"><div class="panel-h"><h3>Offers on the table</h3><span class="small muted">${offers.length ? "Decide before 31 August or the board signs the best one" : ""}</span></div>
    ${offers.length ? Object.entries(offers.reduce((m, o) => { (m[o.type] = m[o.type] || []).push(o); return m; }, {})).map(([t, list]) => `<h3 style="margin:10px 0 6px">${typeL[t]}</h3><div class="cols c3">${list.map(o => { const q = c.orders.find(x => x.t === "sponsor" && x.offerId === o.id); return `<div class="choice ${q ? "on" : ""}"><span class="t">${esc(G.sponsors[o.spId].name)}</span><span class="num" style="font-size:22px;font-weight:600">${fmtMoney(o.amount)}<span class="small muted"> / season</span></span><span class="d">${plural(o.years, "season")} · bonus: ${bonusTxt(o.bonus)}</span>${acts ? (q ? '<span class="badge info">Chosen — signs at next sim</span>' : `<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-a="chooseSponsor" data-id="${o.id}">Choose</button>${hq(o) ? `<span class="badge info">Asking for +${Math.round(hq(o).pct * 100)}% — answer at next sim</span>` : o.haggled ? '<span class="small muted">Final offer</span>' : `<select class="sm" data-c="haggleSp" data-id="${o.id}"><option value="">Negotiate…</option>${[5, 10, 15, 25].map(v => `<option value="${v}">Ask for +${v}%</option>`).join("")}</select>`}</div>`) : ""}</div>`; }).join("")}</div>`).join("") : '<div class="empty">No open offers. New offers arrive when a deal expires at the start of a season.</div>'}</section>`;
};
C.haggleSp = el => { const c = viewerClub(); const v = +el.value; if (!v) return; c.orders = c.orders.filter(x => !(x.t === "sponsorHaggle" && x.offerId === el.dataset.id)); addOrder(c, { t: "sponsorHaggle", offerId: el.dataset.id, pct: v / 100 }); touch(); toast("The sponsor will answer at the next sim"); rerender(); };
A.community = () => { addOrder(viewerClub(), { t: "community" }); touch(); toast("Community event queued"); rerender(); };
A.chooseSponsor = d => { const c = viewerClub(); const o = c.sponsorOffers.find(x => x.id === d.id); c.orders = c.orders.filter(x => !(x.t === "sponsor" && c.sponsorOffers.find(y => y.id === x.offerId && y.type === o.type))); addOrder(c, { t: "sponsor", offerId: o.id, clubId: c.id }); touch(); toast("Sponsor choice queued"); rerender(); };

/* transfer fees paid in instalments */
function payPanel(c) {
  const ps = (G.payments || []).filter(x => x.from === c.id || x.to === c.id).sort((a, b) => a.due - b.due);
  if (!ps.length) return "";
  return `<section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Transfer instalments</h3><span class="small muted">We owe ${fmtMoney(owedBy(c.id))} · We are owed ${fmtMoney(owedTo(c.id))}</span></div>
    ${table("pays", [{ k: "d", t: "Due", f: x => "1 July " + x.due, s: x => x.due }, { k: "p", t: "Player", f: x => G.players[x.pid] || G.retired[x.pid] ? plink(G.players[x.pid] || G.retired[x.pid]) : "–" }, { k: "w", t: "", f: x => x.from === c.id ? `<span class="badge warn">We pay</span> ${clink(x.to)}` : `<span class="badge good">We receive</span> ${clink(x.from)}` }, { k: "a", t: "Amount", cls: "num", f: x => fmtMoney(x.amt), s: x => x.amt }], ps)}</section>`;
}

