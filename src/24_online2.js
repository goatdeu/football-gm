/* =====================================================================
   24 ONLINE II — league board, transfers between GMs, automatic sims
   and reminders, QR codes for joining
   ===================================================================== */

/* ---------- message board ---------- */
const boardSeenKey = () => "fgm_board_" + (App.online ? App.online.id : 0);
const boardSeen = () => { try { return +localStorage.getItem(boardSeenKey()) || 0; } catch (e) { return 0; } };
const boardUnread = () => App.online && App.online.info && App.online.info.last_post > boardSeen() ? 1 : 0;
async function boardLoad(force) {
  if (!App.online) return null; const B = App.online.board;
  if (!force && B && Date.now() - B.at < 30000) return B;
  const r = await api("posts", { q: { league: App.online.id } }); App.online.board = { posts: r.posts, at: Date.now() };
  if (r.posts[0]) { try { localStorage.setItem(boardSeenKey(), String(r.posts[0].id)); } catch (e) {} if (App.online.info) App.online.info.last_post = r.posts[0].id; }
  return App.online.board;
}
VIEWS.board = () => {
  const head = `<div class="page-h"><div><h1>League board</h1><div class="sub">${App.online ? esc(App.online.name || G.meta.leagueName) + " · <span>messages for everyone in the league</span>" : ""}</div></div>${App.online ? `<button class="btn" data-a="boardRefresh">Refresh</button>` : ""}</div>`;
  if (!App.online) return head + `<div class="empty">The league board is part of online leagues.</div>`;
  const B = App.online.board; if (!B) { boardLoad(true).then(() => App.route === "board" && rerender()).catch(e => toast(e.message, 4000)); return head + `<div class="empty">Loading…</div>`; }
  const me = ONLINE.user ? ONLINE.user.id : 0; const comm = App.online.role === "comm";
  return head + `<section class="panel"><div class="form"><label class="f">New message<textarea id="board-txt" rows="3" maxlength="2000" placeholder="Transfer talk, trash talk, rule questions…"></textarea></label>
      <div class="between" style="flex-wrap:wrap;gap:8px"><label class="check"><input id="board-mail" type="checkbox"> Also email everyone</label><button class="btn pri" data-a="boardPost">Post</button></div></div></section>
    <section class="panel">${B.posts.length ? `<div class="list">${B.posts.map(p => `<div class="li" style="align-items:flex-start;gap:12px"><div style="min-width:0;flex:1"><div class="small"><b>${esc(p.name)}</b>${p.comm ? ' <span class="badge acc">Commissioner</span>' : ""}${p.club ? ` <span class="muted">· ${esc(p.club)}</span>` : ""} <span class="tiny muted">· ${new Date(p.at * 1000).toLocaleString()}</span></div><div style="white-space:pre-wrap;line-height:1.55;margin-top:4px;overflow-wrap:anywhere">${esc(p.body)}</div></div>${p.user_id === me || comm ? `<button class="btn sm ghost" data-a="boardDel" data-id="${p.id}" aria-label="Delete">✕</button>` : ""}</div>`).join("")}</div>` : '<div class="empty">No messages yet. Say hello!</div>'}</section>`;
};
A.boardRefresh = async () => { try { await boardLoad(true); rerender(); } catch (e) { toast(e.message, 4000); } };
A.boardPost = async () => { const t = olVal("board-txt").trim(); if (!t) return; try { await api("post", { body: { league: App.online.id, body: t, notify: document.getElementById("board-mail").checked ? 1 : 0 } }); await boardLoad(true); rerender(); } catch (e) { toast(e.message, 4000); } };
A.boardDel = d => confirmBox("Delete this message?", "", "Delete", async () => { try { await api("post_delete", { body: { league: App.online.id, id: +d.id } }); await boardLoad(true); rerender(); } catch (e) { toast(e.message, 4000); } }, true);
NAV.find(g => g.g === "League").items.unshift(["board", "League board"]);

/* ---------- transfers between GMs ---------- */
const myClubIds = () => (App.gmId ? gmClubsOf(App.gmId) : []).map(c => c.id).concat(viewerClub() ? [viewerClub().id] : []);
/* a club run by another person in this online league */
function gmRunClub(c) { if (!App.online || !c || !c.human) return null; if (myClubIds().includes(c.id)) return null; const g = G.gms[c.human]; if (!g) return null; return { name: g.name, comm: !g.online }; }
async function tradesLoad(force) {
  if (!App.online) return [];
  if (!App.online.trades) App.online.trades = { list: [], at: 0 }; const T = App.online.trades;
  if (!force && T && Date.now() - T.at < 30000) return T.list;
  try { const r = await api("trades", { q: { league: App.online.id } }); App.online.trades = { list: r.trades, at: Date.now() }; return r.trades; } catch (e) { return T ? T.list : []; }
}
const myUid = () => ONLINE.user ? ONLINE.user.id : 0;
const tradeMyTurn = t => (t.status === "pending" || t.status === "countered") && ((t.turn === "seller" && t.to_user === myUid()) || (t.turn === "buyer" && t.from_user === myUid()));
const tradesMyTurn = () => ((App.online && App.online.trades && App.online.trades.list) || []).filter(tradeMyTurn);
A.tradeSend = async () => {
  const p = G.players[NEG.pid]; const c = viewerClub(); const seller = G.clubs[p.clubId]; const g = gmRunClub(seller); if (!g) return;
  const body = { league: App.online.id, from_club: c.id, to_club: seller.id, to_owner: g.comm ? "comm" : "", pid: p.id, pname: pname(p), from_name: c.name, to_name: seller.name, fee: Math.round(NEG.fee), deal: negDeal(), terms: negTerms(), note: olVal("neg-note").trim() };
  try { await api("trade_create", { body }); closeModal(); await tradesLoad(true); toast(`Offer sent to ${g.name}. They get an email and answer in the game.`, 4500); App.tabs.tr = "gm"; if (App.route === "transfers") rerender(); }
  catch (e) { toast(e.message, 5000); }
};
function tradeCard(t) {
  const p = G.players[t.pid]; const buyer = G.clubs[t.from_club], seller = G.clubs[t.to_club]; const me = myUid();
  const mine = t.from_user === me ? "out" : t.to_user === me ? "in" : "watch";
  const st = { pending: ["Waiting for " + (t.turn === "seller" ? esc(t.to_name) : esc(t.from_name)), "warn"], countered: ["Counter-offer — " + (t.turn === "seller" ? esc(t.to_name) : esc(t.from_name)) + " to answer", "warn"], accepted: ["Agreed — goes through at the next sim", "good"], declined: ["Declined", "bad"], withdrawn: ["Withdrawn", ""], done: ["Processed", "good"], failed: ["Failed", "bad"] }[t.status] || [t.status, ""];
  const dt = t.deal ? dealText({ deal: t.deal }) : "";
  let btns = "";
  if (tradeMyTurn(t)) btns = `<button class="btn sm pri" data-a="tradeAct" data-id="${t.id}" data-v="accept">Accept ${fmtMoney(t.fee)}</button><button class="btn sm" data-a="tradeCounter" data-id="${t.id}">Counter</button><button class="btn sm bad" data-a="tradeAct" data-id="${t.id}" data-v="decline">Decline</button>`;
  if (mine === "out" && (t.status === "pending" || t.status === "countered")) btns += `<button class="btn sm ghost" data-a="tradeAct" data-id="${t.id}" data-v="withdraw">Withdraw</button>`;
  return `<div class="li" style="flex-direction:column;align-items:stretch;gap:6px"><div class="between" style="flex-wrap:wrap;gap:6px"><span>${p ? plink(p) : esc(t.pname)} <span class="small muted">· ${buyer ? clink(buyer, { short: 1 }) : esc(t.from_name)} ← ${seller ? clink(seller, { short: 1 }) : esc(t.to_name)}</span></span><span class="badge ${st[1]}">${st[0]}</span></div>
    <div class="small"><b class="num">${fmtMoney(t.fee)}</b>${dt ? ` <span class="badge info">${esc(dt)}</span>` : ""}${mine !== "in" && t.terms ? ` <span class="muted">· offers him ${fmtWage(t.terms.wage)}, ${plural(t.terms.years || 1, "season")}</span>` : ""}</div>
    ${t.note ? `<div class="small ink2">“${esc(t.note)}”</div>` : ""}${t.result ? `<div class="small muted">${esc(t.result)}</div>` : ""}
    ${btns ? `<div class="row" style="gap:6px;flex-wrap:wrap">${btns}</div>` : ""}</div>`;
}
function gmTradesPanel() {
  if (!App.online) return '<div class="empty">Offers between GMs are part of online leagues.</div>';
  const T = App.online.trades; if (!T) { if (!App.online.tradesLoading) { App.online.tradesLoading = true; tradesLoad(true).finally(() => { if (App.online) App.online.tradesLoading = false; if (App.route === "transfers") rerender(); }); } return '<div class="empty">Loading…</div>'; }
  const list = T.list; const open = list.filter(t => ["pending", "countered", "accepted"].includes(t.status)), old = list.filter(t => !open.includes(t));
  return `<section class="panel"><div class="panel-h"><h3>Offers between GMs</h3><button class="btn sm ghost" data-a="tradesRefresh">Refresh</button></div>
    <p class="small muted" style="margin-top:0">Bids for clubs run by other GMs go straight to them — with an email. Once both sides agree, the commissioner's next sim completes the deal (the player still has to accept his personal terms).</p>
    ${open.length ? `<div class="list">${open.map(tradeCard).join("")}</div>` : '<div class="empty">No open offers. Open a player of another GM\'s club and press “Bid”.</div>'}
    ${old.length ? `<details style="margin-top:10px"><summary class="small">Closed (${old.length})</summary><div class="list" style="margin-top:6px">${old.map(tradeCard).join("")}</div></details>` : ""}</section>`;
}
A.tradesRefresh = async () => { await tradesLoad(true); rerender(); };
A.tradeAct = d => { const go = async () => { try { await api("trade_respond", { body: { league: App.online.id, id: +d.id, action: d.v } }); await tradesLoad(true); rerender(); toast({ accept: "Deal agreed — it goes through at the next sim", decline: "Offer declined", withdraw: "Offer withdrawn" }[d.v]); } catch (e) { toast(e.message, 5000); } }; if (d.v === "accept") confirmBox("Accept this deal?", "The transfer is completed by the next sim, as long as the player agrees to his personal terms.", "Accept", go); else go(); };
let TRADE_CT = null;
A.tradeCounter = d => { const t = App.online.trades.list.find(x => x.id === +d.id); TRADE_CT = t; showModal(() => ({ title: `<h2>Counter-offer</h2>`, sub: esc(t.pname), size: "narrow",
  body: `<div class="form"><label class="f">Fee (${CUR()})<input id="tc-fee" type="number" step="10000" value="${t.fee}"></label>
    <label class="f">Payment<select id="tc-inst">${[[1, "All at once"], [2, "2 yearly instalments"], [3, "3 yearly instalments"], [4, "4 yearly instalments"]].map(([v, l]) => `<option value="${v}" ${(t.deal && t.deal.inst || 1) === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <label class="f">Sell-on clause<select id="tc-so">${[0, 10, 15, 20, 25, 30].map(v => `<option value="${v}" ${(t.deal && t.deal.sellOn || 0) === v ? "selected" : ""}>${v ? v + "% of the next fee" : "None"}</option>`).join("")}</select></label>
    <label class="f">Message (optional)<input id="tc-note" type="text" maxlength="200"></label></div>`,
  foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="tradeCounterOk">Send</button>` })); };
A.tradeCounterOk = async () => { const t = TRADE_CT; try { await api("trade_respond", { body: { league: App.online.id, id: t.id, action: "counter", fee: +olVal("tc-fee"), deal: { inst: +olVal("tc-inst"), sellOn: +olVal("tc-so"), addOns: (t.deal && t.deal.addOns) || [] }, note: olVal("tc-note").trim() } }); closeModal(); await tradesLoad(true); rerender(); toast("Counter-offer sent"); } catch (e) { toast(e.message, 5000); } };

/* commissioner: agreed deals become orders for the next sim, results go back to the server */
async function onlineApplyTrades() {
  if (!App.online || App.online.role !== "comm") return; const list = await tradesLoad(true);
  for (const t of list.filter(x => x.status === "accepted")) {
    const buyer = G.clubs[t.from_club]; if (!buyer) continue;
    if (buyer.orders.some(o => o.t === "gmTrade" && o.tradeId === t.id)) continue;
    buyer.orders.unshift({ id: nid("o"), t: "gmTrade", tradeId: t.id, pid: t.pid, pname: t.pname, to: t.to_club, fee: t.fee, deal: t.deal, terms: t.terms, created: G.meta.simNo });
  }
}
async function onlineReportTrades() {
  if (!App.online || App.online.role !== "comm" || !G.tradeRes) return;
  for (const id in G.tradeRes) { const r = G.tradeRes[id]; try { await api("trade_done", { body: { league: App.online.id, id: +id, status: r.st, result: r.msg } }); delete G.tradeRes[id]; } catch (e) { console.warn(e); } }
  App.online.trades = null;
}

/* ---------- automatic sims, schedule and reminders (commissioner) ---------- */
const WEEKDAYS = [[1, "Mon"], [2, "Tue"], [3, "Wed"], [4, "Thu"], [5, "Fri"], [6, "Sat"], [7, "Sun"]];
function schedPanel(r) {
  const s = r.sched || {}; const nd = r.next_due ? new Date(r.next_due * 1000) : null;
  return `<section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Automatic sims & reminders</h3>${App.online.auto ? '<span class="badge good">Autopilot on</span>' : ""}</div>
    <div class="form g2">
      <div class="f"><span>Sim days</span><div class="row" style="gap:10px;flex-wrap:wrap;margin-top:4px">${WEEKDAYS.map(([v, l]) => `<label class="check"><input type="checkbox" class="ols-day" value="${v}" ${(s.days || []).includes(v) ? "checked" : ""}> ${l}</label>`).join("")}</div></div>
      <label class="f">Deadline time<input id="ols-time" type="time" value="${esc(s.time || "20:00")}"><span class="h">Your local time. GMs see the deadline in the game.</span></label>
      <label class="f">Reminder email<select id="ols-rem">${[[0, "No reminders"], [2, "2 hours before"], [6, "6 hours before"], [12, "12 hours before"], [24, "24 hours before"]].map(([v, l]) => `<option value="${v}" ${(s.remind || 0) === v ? "selected" : ""}>${l}</option>`).join("")}</select><span class="h">Only to GMs who haven't submitted yet.</span></label>
      <div class="stack" style="gap:6px"><label class="check"><input id="ols-auto" type="checkbox" ${s.auto ? "checked" : ""}> Sim automatically as soon as all moves are in and no deal between GMs is still open</label>
        <label class="check"><input id="ols-dl" type="checkbox" ${s.deadline ? "checked" : ""}> Sim automatically at the deadline, even if moves are missing</label></div>
    </div>
    <div class="row" style="margin-top:10px;gap:10px;flex-wrap:wrap"><button class="btn" data-a="olSchedSave">Save</button>${nd ? `<span class="small muted">Next deadline: <b>${fmtWhen(r.next_due)}</b></span>` : ""}${r.hold_until ? `<span class="small muted">Early sims held until <b>${fmtWhen(r.hold_until)}</b> — this deadline's sim was already played</span>` : ""}</div>
    <p class="small muted" style="margin:10px 0 0">The game runs in your browser, not on the server — automatic sims happen while this league is open on one of your devices (a laptop or tablet left on works well). Reminder emails are sent by the server and need no open page. You get an email when all moves are in.</p>
    <p class="small muted" style="margin:6px 0 0">One sim per deadline: if a sim is played early (because all moves were in, or you simmed by hand), the next automatic sim waits until that deadline has passed. You can always sim by hand.${commClub() ? " Because you run a club yourself, early sims also wait until you press <b>Ready</b> next to the sim button." : ""}</p></section>`;
}
A.olSchedSave = () => olDo(async () => {
  const days = [...document.querySelectorAll(".ols-day")].filter(x => x.checked).map(x => +x.value);
  const sched = { days, time: olVal("ols-time") || "20:00", tz: new Date().getTimezoneOffset(), remind: +olVal("ols-rem"), auto: document.getElementById("ols-auto").checked, deadline: document.getElementById("ols-dl").checked };
  await api("league_sched", { body: { league: App.online.id, sched } }); await onlineInfo(true); autopilotStart(); toast("Saved");
});
let AUTO_T = null;
function autopilotStart() {
  clearInterval(AUTO_T); if (!App.online || App.online.role !== "comm") return;
  const s = App.online.info && App.online.info.sched; App.online.auto = !!(s && (s.auto || s.deadline));
  if (App.online.auto) { AUTO_T = setInterval(autopilotTick, 60000); setTimeout(autopilotTick, 4000); }   // also check right away: a deadline may have passed while the game was closed
}
async function autopilotTick() {
  if (!G || !App.online || App.online.role !== "comm" || App.simming || App.autoBusy) return;
  App.autoBusy = true;
  try {
    const r = await onlineInfo(true); const s = r.sched; if (!s) return;
    if (r.league.sim_no < G.meta.simNo) { await onlinePublish({ quiet: true }); return; }
    if ((r.members || []).some(m => m.status === "pending")) return;   // club requests wait for the commissioner
    const due = s.deadline && r.next_due && Date.now() >= r.next_due * 1000;
    const held = r.hold_until && Date.now() < r.hold_until * 1000;      // a sim for this deadline was already played early
    const ready = s.auto && r.all_in && !r.open_trades && !held && commReady();
    if ((ready || due) && App.online.lastAuto !== G.meta.simNo) {
      App.online.lastAuto = G.meta.simNo;
      try { await onlineFetchMoves(true); } catch (e) { console.warn(e); }
      await runSims({ n: 1 });
    }
  } catch (e) { console.warn("autopilot", e); } finally { App.autoBusy = false; }
}
/* the commissioner's own club: early sims wait until he marks his moves as ready */
const commClub = () => App.online && App.online.role === "comm" ? viewerClub() : null;
const commReady = () => !commClub() || G.meta.commReady === G.meta.simNo;
A.commReady = () => { G.meta.commReady = G.meta.commReady === G.meta.simNo ? null : G.meta.simNo; saveNow(); renderTop(); toast(G.meta.commReady === G.meta.simNo ? "Your moves are ready — the autopilot may sim as soon as everyone is in" : "Not ready — early sims wait for you"); };
const fmtWhen = t => new Date(t * 1000).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
/* GMs: when is the next sim? */
function nextSimNote() {
  const r = App.online && App.online.info; if (!r || !r.next_due) return "";
  const sub = App.lastExportSim === G.meta.simNo; const s = r.sched || {};
  const when = r.hold_until && s.auto ? `<span>not before ${fmtWhen(r.hold_until)}, at the latest ${fmtWhen(r.next_due)}</span>` : `<span>${fmtWhen(r.next_due)}</span>${s.auto ? " <span>(or earlier, when all moves are in)</span>" : ""}`;
  return `<b>Next sim:</b> ${when} · ${sub ? '<span class="good">your moves are in</span>' : '<span>don\'t forget to submit your moves</span>'}`;
}

/* ---------- QR codes ---------- */
const joinLink = code => location.origin + location.pathname + "?join=" + encodeURIComponent(code);
A.olQr = d => showModal(() => ({ title: "<h2>Scan to join</h2>", sub: d.code ? "Join code " + esc(d.code) : "Invite link", size: "narrow",
  body: `<div style="display:flex;justify-content:center;padding:8px 0">${QR.svg(d.v, 6, { size: 260 })}</div><p class="small muted" style="text-align:center;word-break:break-all">${esc(d.v)}</p><p class="small ink2" style="text-align:center">Point a phone camera at the code. It opens the sign-up page${d.code ? " with the join code filled in" : ""}.</p>`,
  foot: `<button class="btn" data-a="olCopy" data-v="${esc(d.v)}">Copy link</button><button class="btn pri" data-a="close">Done</button>` }));

