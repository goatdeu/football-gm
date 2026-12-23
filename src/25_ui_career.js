/* =====================================================================
   25 CAREER UI — your role, profile and prestige; manager requests;
   squad chemistry; the coaching panels when you are the head coach
   ===================================================================== */

/* front-office powers: the GM roles have them, a manager asks his GM */
function foActs() { const c = viewerClub(); return myClubActs() && !mgrOnly(c); }
const ROLE_DESC = {
  gm: "You run the club: transfers, contracts, staff and money. The head coach picks the team — and doesn't like being overruled.",
  manager: "You coach the team: tactics, line-ups, training and squad chemistry. A computer GM runs the front office — ask him for signings. You answer to him and the board.",
  gmmgr: "You do both: run the club and coach the team. Nobody to blame but yourself."
};
const meG = () => App.gmId ? G.gms[App.gmId] : null;

/* ---------- manager requests ---------- */
function reqBtn(c, p, t, label) { const open = (c.mreq || []).find(r => r.status === "open" && r.pid === p.id && r.t === t); return open ? `<span class="badge info">Asked the GM · ${esc(open.note || "waiting")}</span>` : `<button class="btn ${t === "sign" || t === "extend" ? "pri" : ""}" data-a="mreq" data-t="${t}" data-id="${p.id}">${label}</button>`; }
A.mreq = d => { const c = viewerClub(); if (!mgrOnly(c)) return; const ok = mreqAdd(c, { t: d.t, pid: d.id }); touch(); if (MODAL_FN) refreshModal(); else rerender(); toast(ok ? "Request sent — your GM answers at the next sims" : "You already asked for that"); };
A.mreqNeed = () => { const c = viewerClub(); const pos = document.getElementById("mq-pos").value, min = +document.getElementById("mq-min").value || 0, mx = +document.getElementById("mq-age").value || 0; mreqAdd(c, { t: "need", pos, minOvr: min, maxAge: mx || null }); touch(); rerender(); toast("Request sent to your GM"); };
A.mreqDrop = d => { const c = viewerClub(); c.mreq = (c.mreq || []).filter(r => r.id !== d.id); touch(); rerender(); };
function mreqPanel(c) {
  const F = foOf(c); const rs = c.mreq || []; const sq = Math.round(squadStrength(c.id));
  const txt = r => { const p = r.pid ? (G.players[r.pid] || G.retired[r.pid]) : null; return r.t === "need" ? `A ${esc(r.pos)} rated ${r.minOvr}+${r.maxAge ? `, max. ${r.maxAge} years` : ""}` : `${{ sign: "Sign", extend: "New contract for", sell: "Sell" }[r.t]} ${p ? plink(p) : "?"}`; };
  const st = r => r.status === "open" ? `<span class="badge info">${esc(r.note || "Waiting")}</span>` : r.status === "done" ? `<span class="badge good">${esc(r.note || "Done")}</span>` : `<span class="badge bad">${esc(r.note || "Refused")}</span>`;
  return `<div class="cols c21" style="margin-bottom:14px"><section class="panel"><div class="panel-h"><h3>Your requests to the GM</h3><span class="small muted">${foName(c)} · ${esc(F.per)}</span></div>
    ${rs.length ? `<div class="list">${rs.slice(0, 10).map(r => `<div class="li"><span class="small">${txt(r)}</span><span class="row" style="gap:6px">${st(r)}${r.status === "open" ? `<button class="btn sm ghost" data-a="mreqDrop" data-id="${r.id}">Withdraw</button>` : ""}</span></div>`).join("")}</div>` : `<p class="small muted" style="margin:0">No requests yet. Open a player and press "Ask the GM to sign him", or ask for a position here.</p>`}</section>
    <section class="panel"><div class="panel-h"><h3>Ask for a position</h3></div>
      <div class="form g3"><label class="f">Position<select id="mq-pos">${POSITIONS.map(p => `<option>${p}</option>`).join("")}</select></label><label class="f">Rated at least<input id="mq-min" type="number" min="20" max="99" value="${sq}"></label><label class="f">Max. age<input id="mq-age" type="number" min="16" max="40" placeholder="any"></label></div>
      <button class="btn" style="margin-top:8px" data-a="mreqNeed">Send request</button>
      <p class="tiny muted" style="margin-top:8px">${esc(FO_PER[F.per])} Relationship ${Math.round(F.rel)}% — wins and sensible requests help, too many demands don't.</p></section></div>`;
}
function foPanel(c) {
  const F = foOf(c);
  return `<section class="panel" style="margin-bottom:14px"><div class="panel-h"><h3>General manager</h3><span class="badge">${esc(F.per)}</span></div>
    <p class="small ink2" style="margin-top:0"><b>${esc(foName(c))}</b> — ${esc(FO_PER[F.per])} He hires and fires the staff, signs players and runs the money. Ask him for players under <a class="lk" href="#/transfers">Transfers</a>.</p>
    ${gauge("His opinion of you", F.rel, { good: 60, warn: 40, bad: 25 })}</section>`;
}
function meStaffRow(c) { const s = headCoach(c); return `<section class="panel" style="margin-bottom:14px"><div class="between"><div><div class="muted small">Head coach</div><h3 style="margin:2px 0">${esc(sname(s))} <span class="badge acc">You</span></h3><div class="small muted">${esc(s.per)} · ${esc(s.style)}</div></div><div style="text-align:right"><div class="num" style="font-size:28px;font-weight:700">${Math.round(hcRating(s))}</div><div class="tiny muted">Coaching rating</div></div></div><p class="tiny muted" style="margin:8px 0 0">Your rating grows with seasons in the job${prestigeOn() ? " and with your prestige" : ""}. Your assistant coach stands in whenever you hand over the team.</p></section>`; }

/* ---------- coaching panels ---------- */
function meCoachPanel(c) {
  const s = headCoach(c); const asst = clubStaff(c.id, "Assistant coach").sort((a, b) => hcRating(b) - hcRating(a))[0];
  const g = gmOf(c); const conf = mgrOnly(c) ? foOf(c).rel : null;
  return `<div class="between" style="align-items:flex-start"><div><div class="muted small">Head coach</div><h2 style="font-size:20px">${esc(sname(s))} <span class="badge acc">You</span></h2><div class="small ink2">${esc(ROLES[roleOf(g)])}</div></div>
    <div style="text-align:right"><div class="big num" style="font-size:34px;font-weight:700">${Math.round(hcRating(s))}</div><div class="tiny muted">Coaching rating</div></div></div>
    <div class="row" style="margin:10px 0;gap:6px"><span class="badge acc">${esc(s.per)}</span><span class="badge">${esc(s.style)}</span><span class="badge">Prefers ${esc(s.formation)}</span></div>
    <div style="margin:12px 0 4px">${gauge(mgrOnly(c) ? "Board & GM confidence" : "Board confidence", c.board, { good: 60, warn: 35, bad: 20 })}</div>
    ${conf != null ? `<div style="margin:6px 0 4px">${gauge("Your GM's opinion of you", conf, { good: 60, warn: 40, bad: 25 })}</div>` : ""}
    <p class="small ink2" style="margin:10px 0 0">${asst ? `<span>Assistant:</span> ${slink(asst)} (${Math.round(hcRating(asst))}) — <span>picks the team, the tactics or the training whenever you set "Assistant decides".</span>` : `<span>You have no assistant coach. ${mgrOnly(c) ? "Your GM will look for one." : "Hire one under Staff."}</span>`}</p>`;
}
function chemPanel(c) {
  const v = chemistry(c); const pc = x => Math.round(x * 100);
  const tips = [];
  if (v.morale < .55) tips.push("Morale is low — give unhappy players minutes or a talk, and win.");
  if (v.together < .6) tips.push("Many new faces in the XI — they need time together.");
  if (v.lang < .45) tips.push("The XI speaks many languages; it takes longer to click.");
  if (v.fam < .6) tips.push("The team doesn't know the formation well yet — tactical training helps.");
  if (v.unrest) tips.push(`${plural(v.unrest, "player")} want${v.unrest === 1 ? "s" : ""} to leave — sort it out.`);
  const bar = (l, x) => `<div class="li"><span class="small">${l}</span><span class="row" style="gap:8px;min-width:160px"><span class="meter" style="flex:1"><i style="width:${pc(x)}%"></i></span><b class="num small">${pc(x)}</b></span></div>`;
  return `<section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Squad chemistry</h3><span class="num" style="font-size:22px;font-weight:700;color:var(--${v.score >= 65 ? "good" : v.score >= 45 ? "gold" : "bad"})">${v.score}</span></div>
    <div class="cols c2"><div class="list">${bar("Morale of the XI", v.morale)}${bar("Time together", v.together)}${bar("Common language", v.lang)}${bar("Knows the formation", v.fam)}</div>
    <div><p class="small ink2" style="margin-top:0">Chemistry is worth up to ±3% on the pitch.</p>${tips.length ? `<ul class="small" style="margin:6px 0 0;padding-left:18px">${tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : `<p class="small good">The dressing room is in good shape.</p>`}</div></div></section>`;
}

/* ---------- career page ---------- */
VIEWS.career = () => {
  const g = meG(); if (!g) return `<div class="page-h"><div><h1>Career</h1></div></div><section class="panel"><div class="empty">No manager profile in this view.</div></section>`;
  const c = g.clubId ? G.clubs[g.clubId] : null; const C = g.career || { seasons: 0, w: 0, d: 0, l: 0, trophies: [], clubs: [] }; const P = g.prestige; const p = g.profile || {};
  const games = C.w + C.d + C.l; const lv = P ? prestigeLevel(P.score) : 0;
  const offers = !c ? jobCandidates(g) : prestigeOn() ? jobCandidates(g, { better: true, n: 4 }) : [];
  const age_ = p.born ? G.cal.season - +p.born : null;
  return `<div class="page-h"><div><h1>${esc(g.name)}</h1><div class="sub">${esc(ROLES[roleOf(g)])}${c ? " · " + esc(c.name) : " · <span class=\"bad\">without a club</span>"}${p.nat ? " · " + flag(p.nat) + " " + esc((NATIONALITIES[p.nat] || {}).adj || "") : ""}${age_ ? " · " + age_ + " yrs" : ""}</div></div>${myClubActs() || !c ? `<button class="btn" data-a="editProfile">Edit profile</button>` : ""}</div>
  <div class="cols c2">
    ${P ? `<section class="panel"><div class="panel-h"><h3>Prestige</h3><span class="badge acc">${esc(PRESTIGE_LEVELS[lv])}</span></div>
      <div class="between" style="align-items:flex-end"><div class="num" style="font-size:40px;font-weight:700">${Math.round(P.score)}</div><div class="small muted" style="text-align:right">${lv < 9 ? `<span>Next:</span> ${esc(PRESTIGE_LEVELS[lv + 1])} <span>at</span> ${(lv + 1) * 100}` : "The very top"}</div></div>
      <div class="meter" style="margin:8px 0"><i style="width:${Math.min(100, P.score / 10)}%"></i></div>
      <p class="small ink2"><span>Clubs up to a reputation of about</span> <b>${Math.round(repCap(P.score))}</b> <span>will consider you. Wins, titles, promotions, happy boards and fans, a good salary and smart signings raise your prestige; defeats, relegations and the sack lower it.</span></p>
      <div class="list" style="margin-top:8px">${P.log.slice(0, 10).map(x => `<div class="li"><span class="small">${esc(x.t)}</span><b class="num small ${x.v >= 0 ? "good" : "bad"}">${x.v > 0 ? "+" : ""}${x.v}</b></div>`).join("") || '<div class="empty small">Nothing yet — go and win some games.</div>'}</div></section>` : ""}
    <section class="panel"><div class="panel-h"><h3>Record</h3></div>
      <div class="kpis" style="margin-bottom:10px"><div class="kpi"><div class="v">${C.seasons}</div><div class="l">Seasons</div></div><div class="kpi"><div class="v">${games}</div><div class="l">Matches</div></div><div class="kpi"><div class="v">${games ? Math.round(C.w / games * 100) : 0}%</div><div class="l">Won</div></div><div class="kpi"><div class="v">${C.trophies.length}</div><div class="l">Trophies</div></div></div>
      <div class="small muted">${C.w} <span>W</span> · ${C.d} <span>D</span> · ${C.l} <span>L</span></div>
      ${C.trophies.length ? `<h3 style="margin:12px 0 6px">Trophies</h3><div class="list">${C.trophies.slice().reverse().map(t => `<div class="li"><span class="small">${esc(t.name)}</span><span class="small muted">${esc(t.club)} · ${seasonLabel(t.s)}</span></div>`).join("")}</div>` : ""}
      <h3 style="margin:12px 0 6px">Clubs</h3><div class="list">${C.clubs.slice().reverse().map(x => `<div class="li"><span class="small">${G.clubs[x.id] ? clink(x.id) : esc(x.name)} <span class="muted">${esc(ROLES[x.role] || "")}</span></span><span class="small muted">${D.fmt(x.from)} – ${x.to ? D.fmt(x.to) + (x.how === "sacked" ? " · <span>sacked</span>" : "") : "<span>today</span>"}</span></div>`).join("") || '<div class="empty small">—</div>'}</div>
    </section>
  </div>
  ${c ? `<section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Job security</h3></div><div class="cols c2"><div>${gauge(mgrOnly(c) ? "Board & GM confidence" : "Board confidence", c.board, { good: 60, warn: 35, bad: 20 })}</div><div>${gauge("Fans", c.mood, { good: 60, warn: 35, bad: 20 })}</div></div>${mgrOnly(c) ? `<div style="margin-top:8px">${gauge("Your GM's opinion of you", foOf(c).rel, { good: 60, warn: 40, bad: 25 })}</div>` : ""}<p class="tiny muted" style="margin:8px 0 0">${G.settings.boardFiring === "never" && !prestigeOn() ? "In this league the board can't sack you." : "If confidence falls too low, you will be sacked."}</p></section>` : ""}
  ${c ? contractPanel(g, c) : ""}
  ${ntOffersPanel(g)}
  ${offers.length ? `<section class="panel" style="margin-top:14px"><div class="panel-h"><h3>${c ? "Clubs interested in you" : "Job offers"}</h3></div><div class="list">${offers.map(x => `<div class="li"><div>${clink(x, { size: 18 })}<div class="tiny muted">${esc(divOf(x).name)} · <span>reputation</span> ${x.rep}${roleOf(g) !== "gm" && (!headCoach(x) || headCoach(x).caretaker) ? ' · <span class="good">coaching job vacant</span>' : ""}</div></div>${myClubActs() || !c ? `<button class="btn sm ${c ? "" : "pri"}" data-a="careerJoin" data-id="${x.id}">${c ? "Talk to them" : "Take the job"}</button>` : ""}</div>`).join("")}</div>${c ? `<p class="tiny muted" style="margin:8px 0 0">Moving clubs ends your current job straight away.</p>` : ""}</section>` : !c ? `<section class="panel" style="margin-top:14px"><div class="empty">No club wants you right now. Keep simming — vacancies open up during the season.</div></section>` : ""}`;
};
A.careerJoin = d => { const g = meG(); const x = G.clubs[d.id]; if (!g || !x) return;
  const talk = () => openInterview(g, x, { onPass: boost => openConTalks(g, x, { boost, onSign: t => { joinClub(g, x); negApply(g, x, t); App.clubId = x.id; touch(); toast("Welcome to " + x.name); go("office"); }, onOff: () => { (g.noTalk = g.noTalk || {})[x.id] = G.cal.season; touch(); rerender(); } }), onFail: () => { (g.noTalk = g.noTalk || {})[x.id] = G.cal.season; rerender(); } });
  if (g.clubId) confirmBox(`Talk to ${x.name}?`, `If you sign, you leave ${G.clubs[g.clubId].name} straight away.`, "Start talks", talk); else talk(); };
A.conRenew = () => { const g = meG(); const c = g && G.clubs[g.clubId]; if (!c) return;
  if (c.board < 50) { g.renewAsked = G.cal.season; touch(); toast("The board isn't willing to talk about a new contract right now"); rerender(); return; }
  openConTalks(g, c, { renew: true, onSign: t => { negApply(g, c, t); g.renewAsked = G.cal.season; touch(); toast("New contract signed"); rerender(); }, onOff: () => { g.renewAsked = G.cal.season; c.board = Math.max(0, c.board - 4); touch(); rerender(); } }); };
function contractPanel(g, c) {
  const k = g.contract; const S = G.cal.season;
  const can = myClubActs() && g.renewAsked !== S && (!k || k.until <= S || c.board >= 70);
  return `<section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Your contract</h3>${k ? `<span class="small muted"><span>until summer</span> ${k.until + 1}</span>` : ""}</div>
    ${k ? `<dl class="kv"><dt>Salary</dt><dd>${fmtWage(g.salary)}</dd><dt>Severance if sacked</dt><dd>${esc(NEG_SEV[k.sev || 0])}${k.sev ? ` · ${fmtMoney(severanceFor(g))}` : ""}</dd><dt>Bonuses</dt><dd>${esc(NEG_BONUS[k.bonus || 0])}</dd>${roleOf(g) === "manager" ? `<dt>Say in transfers</dt><dd>${k.say ? "Strong" : "Normal"}</dd>` : ""}${g.career && g.career.earned ? `<dt>Bonuses and payouts so far</dt><dd>${fmtMoney(g.career.earned)}</dd>` : ""}</dl>`
      : `<p class="small ink2" style="margin:0"><span>No written contract yet.</span>${g.salary ? ` <span>Salary:</span> ${fmtWage(g.salary)}` : ""}</p>`}
    ${can ? `<button class="btn" style="margin-top:10px" data-a="conRenew">${k && k.until > S ? "Ask for better terms" : "Talk about a new contract"}</button>` : g.renewAsked === S ? '<p class="tiny muted" style="margin:8px 0 0">You already talked to the board this season.</p>' : '<p class="tiny muted" style="margin:8px 0 0">You can talk about a new contract in its final season — or earlier if the board is very happy with you.</p>'}</section>`;
}

/* ---------- contract talks (window) ---------- */
let CNEG = null;
function openConTalks(g, c, opt = {}) { const N = negOpen(g, c, opt.renew); if (opt.boost) { N.wants = clamp(N.wants + opt.boost, .1, 1); N.max = N.patience = 2 + Math.round(N.wants * 3); } CNEG = { g, N, onSign: opt.onSign, onOff: opt.onOff }; showModal(conWindow); }
function conWindow() {
  if (!CNEG) return null; const { g, N } = CNEG; const c = G.clubs[N.cid]; const o = N.offer, a = N.ask; const S = G.cal.season; const role = roleOf(g);
  const open = N.status === "open"; const dis = open ? "" : "disabled";
  const sel = (k, opts) => `<select data-negk="${k}" ${dis}>${opts.map(([v, l]) => `<option value="${v}" ${+a[k] === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  const lenL = n => `${n} ${n === 1 ? "season" : "seasons"} (until ${S + n})`;
  const easy = easierObjective(c); const bud = c.budget.transfer;
  const rows = [
    ["Salary per week", fmtWage(o.salary), `<input type="number" data-negk="salary" min="0" step="${Math.max(10, niceRound(N.base / 20))}" value="${a.salary}" ${dis}>`],
    ["Contract length", lenL(o.len), sel("len", [1, 2, 3, 4].map(n => [n, lenL(n)]))],
    ["Severance if sacked", NEG_SEV[o.sev], sel("sev", NEG_SEV.map((l, i) => [i, l]))],
    ["Bonuses", NEG_BONUS[o.bonus], sel("bonus", NEG_BONUS.map((l, i) => [i, l]))],
    role === "manager" ? ["Say in transfers", o.say ? "Strong" : "Normal", sel("say", [[0, "Normal"], [1, "Strong — the GM backs your requests more often"]])]
      : ["Transfer budget", fmtMoney(bud * (1 + NEG_BUDGET[o.budget])), sel("budget", [[0, "As planned"], [1, "+25%"], [2, "+50%"]])],
    c.objectives ? ["Season objective", o.obj && easy ? easy.label : c.objectives.label, easy ? sel("obj", [[0, c.objectives.label], [1, easy.label]]) : `<span class="small muted">${esc(c.objectives.label)}</span>`] : null
  ].filter(Boolean);
  const dots = `<span class="num" style="letter-spacing:2px;color:var(--accent)">${"●".repeat(Math.max(0, N.patience))}</span><span class="num" style="letter-spacing:2px;color:var(--line)">${"●".repeat(Math.max(0, N.max - N.patience))}</span>`;
  return { title: `<h2>${N.renew ? "New contract" : "Contract talks"} · ${esc(c.name)}</h2>`, sub: `<span>${esc(ROLES[role])}</span> · <span>${esc(divOf(c).name)}</span> · <span>reputation</span> ${c.rep}`,
    body: `<style>.negt td{padding:8px 6px;vertical-align:middle}.negt select,.negt input{width:100%}</style>
      <div class="between small" style="margin-bottom:10px"><span class="ink2">${N.round ? "" : esc(N.renew ? "The board is open to talks." : "The chairman has put an offer on the table.")}</span><span class="muted"><span>Board patience</span> ${dots}</span></div>
      ${N.reply ? `<div class="note ${N.status === "agreed" ? "good" : N.status === "off" ? "bad" : "info"} small" style="margin-bottom:10px">${esc(N.reply)}${N.cut && N.cut.length ? `<div style="margin-top:6px">${N.cut.map(k => `<span class="badge" style="margin:2px 4px 0 0">${esc(NEG_TOO[k])}</span>`).join("")}</div>` : ""}</div>` : ""}
      <table class="negt" style="width:100%;border-collapse:collapse"><thead><tr class="tiny muted"><th style="text-align:left"></th><th style="text-align:left">Their offer</th><th style="text-align:left">${open ? "Your demand" : "Agreed"}</th></tr></thead>
      <tbody>${rows.map(r => `<tr style="border-top:1px solid var(--line)"><td class="small"><b>${r[0]}</b></td><td class="small">${esc(String(r[1]))}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>
      <p class="tiny muted" style="margin:10px 0 0"><span>Every demand costs goodwill. Ask for less salary to get more of something else. Each rejected proposal costs patience — when it runs out, the talks are over.</span> <span>Your salary is paid from the club's staff budget.</span></p>`,
    foot: N.status === "agreed" ? `<div class="sp" style="flex:1"></div><button class="btn pri" data-a="conSign">Sign the contract</button>`
      : N.status === "off" ? `<div class="sp" style="flex:1"></div><button class="btn" data-a="close">Close</button>`
      : `<button class="btn" data-a="close">Cancel</button><div class="sp" style="flex:1"></div><button class="btn" data-a="conAccept">Accept their offer</button><button class="btn pri" data-a="conPropose">Propose</button>` };
}
A.conPropose = () => { const N = CNEG.N; const t = { ...N.ask };
  document.querySelectorAll("[data-negk]").forEach(el => { t[el.dataset.negk] = Math.max(0, Math.round(+el.value || 0)); });
  if (!t.salary) t.salary = N.offer.salary;
  negPropose(N, t); if (N.status === "off" && CNEG.onOff) CNEG.onOff(); refreshModal(); };
A.conAccept = () => { CNEG.N.status = "agreed"; A.conSign(); };
A.conSign = () => { const n = CNEG; closeModal(); CNEG = null; if (n.onSign) n.onSign({ ...n.N.offer }); };

/* ---------- profile editor (also used in the wizard) ---------- */
function profileForm(p, scope, locked) {
  const opt = (list, v) => list.map(([k, l]) => `<option value="${k}" ${v === k ? "selected" : ""}>${l}</option>`).join("");
  const nats = Object.entries(NATIONALITIES).filter(([k]) => k !== "dd").sort((a, b) => a[1].name.localeCompare(b[1].name));
  const d = locked ? "disabled" : "";
  return `<div class="form g3">
    <label class="f">First name<input type="text" data-i="${scope}" data-k="fn" value="${esc(p.fn || "")}" placeholder="Alex"></label>
    <label class="f">Last name<input type="text" data-i="${scope}" data-k="ln" value="${esc(p.ln || "")}" placeholder="Morgan"></label>
    <label class="f">Nationality<select data-c="${scope}" data-k="nat">${nats.map(([k, n]) => `<option value="${k}" ${p.nat === k ? "selected" : ""}>${esc(n.name)}</option>`).join("")}</select></label>
    <label class="f">Born<input type="number" min="1900" max="2060" data-c="${scope}" data-k="born" value="${p.born || ""}" ${d}></label>
    <label class="f">Football background<select data-c="${scope}" data-k="playing" ${d}>${opt(PLAYING, p.playing || "none")}</select></label>
    <label class="f">Coaching qualifications<select data-c="${scope}" data-k="badges" ${d}>${opt(BADGES, p.badges || "none")}</select></label>
    <label class="f">Style of play<select data-c="${scope}" data-k="style">${Object.keys(STYLES).map(k => `<option ${p.style === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
    <label class="f">Coaching personality<select data-c="${scope}" data-k="per">${Object.keys(PERSONALITIES).filter(k => k !== "Maverick").map(k => `<option ${p.per === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
  </div>`;
}
A.editProfile = () => { const g = meG(); if (!g) return; PROF_EDIT = JSON.parse(JSON.stringify(g.profile || {})); showModal(() => ({ title: "<h2>Your profile</h2>", sub: prestigeOn() ? "Background and qualifications are fixed in prestige mode." : "", body: profileForm(PROF_EDIT, "profEd", prestigeOn()), foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="profSave">Save</button>` })); };
let PROF_EDIT = {};
I.profEd = el => { PROF_EDIT[el.dataset.k] = el.value; };
C.profEd = el => { PROF_EDIT[el.dataset.k] = el.value; };
A.profSave = () => { const g = meG(); if (!g) return; g.profile = { ...(g.profile || {}), ...PROF_EDIT }; const nm = [g.profile.fn, g.profile.ln].filter(Boolean).join(" ").trim(); if (nm) g.name = nm; PC_CACHE = new Map(); touch(); closeModal(); rerender(); toast("Profile saved"); };

/* ---------- wizard ---------- */
function wizRoleHtml() {
  const r = WIZ.role || "gm"; const solo = WIZ.mode !== "multi";
  return `<h3 style="margin:4px 0 8px">Your role</h3><div class="cols c3" style="margin-bottom:12px">${Object.entries(ROLES).map(([k, l]) => `<button class="choice ${r === k ? "on" : ""}" data-a="wizRole" data-v="${k}"><span class="t">${l}${k === "gm" ? ' <span class="badge">Default</span>' : ""}</span><span class="d">${ROLE_DESC[k]}</span></button>`).join("")}</div>
    <label class="check" style="margin-bottom:16px;align-items:flex-start"><input type="checkbox" data-c="wizPrestige" ${WIZ.prestige && solo ? "checked" : ""} ${solo ? "" : "disabled"}> <span><b>Prestige mode</b> — <span>start as an unknown with your own profile. Only clubs that rate you will offer you a job, and you can be sacked. Climb from the bottom to the top. Can't be switched on later.</span>${solo ? "" : ' <span class="muted">(single player only)</span>'}</span></label>`;
}
A.wizRole = d => { WIZ.role = d.v; renderStart(); };
C.wizPrestige = el => { WIZ.prestige = el.checked; renderStart(); };
const wizProf = () => (WIZ.prof = WIZ.prof || { fn: "", ln: "", nat: "en", born: WIZ.year - 38, playing: "amateur", badges: "c", style: "Possession", per: "Pragmatist" });
I.wizProf = el => { wizProf()[el.dataset.k] = el.value; };
C.wizProf = el => { wizProf()[el.dataset.k] = el.value; renderStart(); };
function wizProfileHtml() {
  const p = wizProf(); const sp = startPrestige(p);
  return `<section class="panel" style="margin-bottom:14px"><div class="panel-h"><h3>Your profile</h3>${WIZ.prestige ? `<span class="badge acc">${esc(prestigeLabel(sp))} · ${sp}</span>` : ""}</div>${profileForm(p, "wizProf", false)}
    <p class="tiny muted" style="margin:8px 0 0">${WIZ.prestige ? "Your background decides your starting prestige — and which clubs will talk to you." : (WIZ.role || "gm") === "gm" ? "Used for your name in the game. Background and coaching settings matter if you also coach." : "Your background and qualifications set your coaching rating; it grows with every season in the job."}</p></section>`;
}
function wizOffers() { const p = wizProf(); const g = { id: "wiz", role: WIZ.role || "gm", prestige: { score: startPrestige(p) }, clubId: null }; const bl = WIZ.blocked || []; return jobCandidates(g, { n: 4 + bl.length }).filter(c => !bl.includes(c.id)).slice(0, 4); }
function wizOffersHtml() {
  const offers = wizOffers();
  return `<section class="panel"><div class="panel-h"><h3>Job offers</h3><span class="small muted">Clubs that would hire an unknown like you</span></div>
    ${offers.length ? `<div class="list">${offers.map(c => `<div class="li ${WIZ.club === c.id ? "sel" : ""}"><div>${clink(c, { size: 20 })}<div class="tiny muted">${esc(divOf(c).name)} · <span>reputation</span> ${c.rep} · ${esc(c.objectives.label)}</div></div><button class="btn sm ${WIZ.club === c.id ? "pri" : ""}" data-a="wizClub" data-id="${c.id}">${WIZ.club === c.id ? "Selected" : "Choose"}</button></div>`).join("")}</div>` : `<div class="empty">No club wants you yet — improve your background or add lower divisions.</div>`}</section>`;
}

/* ---------- manager mode: the front office belongs to the computer GM ----------
   Hard guard on the event dispatcher, so a stray button can never bypass the role. */
/* prestige mode (single player): no editors, no undo — results have to be earned */
const prestigeLocked = () => prestigeOn() && App.role === "solo";
const PRESTIGE_LOCK = new Set("editPlayer newPlayer epSave epScale epRetire epDelete editClub ecSave editStadium esSave addStand rmStand editNation enSave editDiv edvSave swapClubs editGM saveGM addGM addGMOk rmGM undoSim editSponsorCo spCoSave rmSponsorCo editDeal dealSave rmDeal editStaff newStaff estSave estDelete".split(" "));
const GM_ONLY = new Set(("foundWomen loanOut loanIn releaseP toggleList boardReq brdKind pickCamp " +
  "respond acceptCounter withdraw counterOffer negotiate negSel negSubmit findVolunteer hireStaff hireOk fireStaff renewStaff " +
  "acadMgr acadTeam acadSplit acadSize acadCoach ykeep promote youthBudget discRed " +
  "ticket startProject haggleSp community chooseSponsor " +
  "crest kit crestReset crestNoImg idRandom crestUpload editIdentity idOwn " +
  "findStaffRole agmVac agmAuto agmRoutine briefFreq agmPerm tradeSend tradeCounterOk").split(" "));
function gmOnlyBlocked(k) {
  if (PRESTIGE_LOCK.has(k) && G && prestigeLocked()) { toast("Editors are locked in prestige mode"); return true; }
  if (!GM_ONLY.has(k) || !G || isComm() && App.route === "editor") return false;
  const c = viewerClub(); if (!c || !mgrOnly(c)) return false;
  toast(`That's the GM's call — ask ${foName(c)} on the Transfers page`); return true;
}
/* read-only notice for front-office pages in manager mode */
const FO_ROUTES = { contracts: "contracts", staff: "staff hiring", youth: "the youth academy", finances: "the finances", stadium: "the stadium and tickets", sponsors: "the sponsor deals", identity: "the club identity" };
function foNotice(c, route) { return mgrOnly(c) && FO_ROUTES[route] ? `<div class="note info small" style="margin-bottom:12px"><b>Your general manager ${esc(foName(c))} runs ${FO_ROUTES[route]}.</b> <span>You're the manager — you can look, but the decisions are his. Ask him for players on the Transfers page.</span></div>` : ""; }

