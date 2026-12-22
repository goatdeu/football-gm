/* =====================================================================
   18 ONLINE — accounts & online leagues (needs the PHP server in api/)
   The game still simulates in the browser. The server only stores
   accounts, the latest league file and the GMs' submitted moves.
   ===================================================================== */

const ONLINE = { avail: null, site: "Football GM Online", reg: "invite", first: false, mail: false, user: null, me: null, tab: "login", invite: null, inviteInfo: null, reset: null, busy: false, msg: "" };
let ONLINE_TOK = null; try { ONLINE_TOK = localStorage.getItem("fgm_online_tok"); } catch (e) {}
const apiUrl = (a, q) => { const u = new URL("api/index.php", location.origin + location.pathname.replace(/[^/]*$/, "")); u.searchParams.set("a", a); for (const k in (q || {})) if (q[k] != null) u.searchParams.set(k, q[k]); return u.toString(); };
async function api(a, opt = {}) {
  const h = {}; if (ONLINE_TOK) h["X-Auth"] = ONLINE_TOK;
  let body; if (opt.raw) { body = opt.raw; h["Content-Type"] = "application/octet-stream"; } else if (opt.body) { body = JSON.stringify(opt.body); h["Content-Type"] = "application/json"; }
  const r = await fetch(apiUrl(a, opt.q), { method: body ? "POST" : "GET", headers: h, body, cache: "no-store" });
  if (opt.blob && r.ok) return await r.blob();
  let j; try { j = await r.json(); } catch (e) { throw new Error(r.status === 404 ? "No game server found here." : "The server answered with an error (" + r.status + ")."); }
  if (!j.ok) { if (r.status === 401 && ONLINE_TOK && a !== "login") { setToken(null); ONLINE.user = null; } throw new Error(j.error || "Server error"); }
  return j;
}
function setToken(t) { ONLINE_TOK = t; try { if (t) localStorage.setItem("fgm_online_tok", t); else localStorage.removeItem("fgm_online_tok"); } catch (e) {} }
const onlineRerender = () => { if (!G) renderStart(); else rerender(); };

/* ---------- boot: is there a server next to this file? ---------- */
async function onlineBoot() {
  if (!/^https?:$/.test(location.protocol)) { ONLINE.avail = false; return; }
  const qs = new URLSearchParams(location.search);
  ONLINE.invite = qs.get("invite"); ONLINE.reset = qs.get("reset"); ONLINE.joinCode = (qs.get("join") || "").toUpperCase().replace(/[^A-F0-9]/g, "").slice(0, 6) || null;
  try {
    const p = await api("ping"); Object.assign(ONLINE, { avail: true, site: p.site_name, reg: p.registration, first: p.first_user, mail: p.mail, user: p.user, lc: p.league_create || "admins" });
    if (ONLINE.first) ONLINE.tab = "register";
    if (ONLINE.invite) { try { ONLINE.inviteInfo = await api("invite_info", { q: { t: ONLINE.invite } }); if (!ONLINE.user) { ONLINE.tab = "register"; } } catch (e) { ONLINE.msg = e.message; ONLINE.invite = null; } }
    if (ONLINE.reset) ONLINE.tab = "reset";
    if (ONLINE.joinCode && !ONLINE.user) ONLINE.tab = "register";
    if (ONLINE.user) await onlineLoadMe();
    if (ONLINE.user && ONLINE.joinCode) { const code = ONLINE.joinCode; ONLINE.joinCode = null; clearUrlParams(); try { const r = await api("join", { body: { code } }); await onlineLoadMe(); if (r.status === "joined") setTimeout(() => A.olPick({ id: r.league }), 80); } catch (e) { ONLINE.msg = e.message; } }
    if (ONLINE.user && ONLINE.inviteInfo && ONLINE.inviteInfo.league) await onlineUseInvite();
  } catch (e) { ONLINE.avail = false; }
  onlineRerender();
}
async function onlineLoadMe() { try { const m = await api("me"); ONLINE.me = m; ONLINE.user = m.user; } catch (e) { ONLINE.me = null; } }
/* hosting a multiplayer league: on a site with the game server it needs an account — and, by default, admin rights.
   Opened straight from a file (no server) the file-based multiplayer stays available. */
const serverExpected = () => /^https?:$/.test(location.protocol) && ONLINE.avail !== false;
function canHostMulti() { if (!serverExpected()) return true; if (!ONLINE.avail || !ONLINE.user) return false; return !!ONLINE.user.admin || ONLINE.lc === "all"; }
function hostMultiWhy() { if (!ONLINE.user) return "Sign in to host a multiplayer league."; return "On this site only admins can host multiplayer leagues."; }
function clearUrlParams() { history.replaceState(null, "", location.pathname + location.hash); ONLINE.invite = null; ONLINE.reset = null; }

/* ---------- start screen panel ---------- */
function onlineHomeHtml() {
  if (!ONLINE.avail) return "";
  const u = ONLINE.user;
  if (!u) return onlineAuthHtml();
  const me = ONLINE.me || { leagues: [], open_leagues: [] };
  const stat = l => { const m = l.my; if (m.role === "commissioner") return `<span class="badge acc">Commissioner</span>`; return { joined: `<span class="badge">Pick a club</span>`, pending: `<span class="badge warn">Waiting for approval</span>`, approved: `<span class="badge warn">Approved — added at next sim</span>`, active: m.submitted ? `<span class="badge good">Moves submitted</span>` : `<span class="badge info">Your move</span>` }[m.status] || ""; };
  const btn = l => { const m = l.my; if (m.role === "commissioner") return `<button class="btn sm pri" data-a="olOpen" data-id="${l.id}">Open</button>`; if (m.status === "joined") return `<button class="btn sm pri" data-a="olPick" data-id="${l.id}">Pick a club</button>`; if (m.status === "active") return `<button class="btn sm pri" data-a="olOpen" data-id="${l.id}">Open my club</button>`; if (m.status === "pending") return `<button class="btn sm ghost" data-a="olPick" data-id="${l.id}">Change request</button>`; return ""; };
  return `<section class="panel" style="margin-bottom:18px"><div class="panel-h" style="flex-wrap:wrap;gap:6px 12px"><h2>${esc(ONLINE.site)}</h2><span class="row small" style="flex-wrap:wrap;gap:4px"><span class="muted">Signed in as <b>${esc(u.name)}</b></span>${u.admin ? `<button class="btn sm ghost" data-a="olAdmin">Site admin</button>` : ""}<button class="btn sm ghost" data-a="olAccount">Account</button><button class="btn sm ghost" data-a="olLogout">Log out</button></span></div>
    ${ONLINE.msg ? `<div class="note info" style="margin-bottom:10px">${esc(ONLINE.msg)}</div>` : ""}
    ${me.leagues.length ? `<div class="list">${me.leagues.map(l => `<div class="li"><span><b>${esc(l.name)}</b>${l.my.club_name ? " · " + esc(l.my.club_name) : ""} ${stat(l)}<br><span class="small muted">${l.published ? `Sim #${l.sim_no}${l.season ? " · " + seasonLabel(l.season) : ""}` : "Not published yet"} · <span>commissioner</span> ${esc(l.owner_name)}</span></span><span class="row">${btn(l)}</span></div>`).join("")}</div>` : `<div class="empty">You're not in an online league yet.</div>`}
    <div class="form g2" style="margin-top:14px"><label class="f">Have a join code?<input id="ol-code" type="text" maxlength="6" placeholder="e.g. 4F2A9C" autocapitalize="characters"></label><div style="align-self:end"><button class="btn" data-a="olJoinCode">Join league</button></div></div>
    ${me.open_leagues.length ? `<h3 style="margin:16px 0 6px">Open leagues — anyone can join</h3><div class="list">${me.open_leagues.map(l => `<div class="li"><span><b>${esc(l.name)}</b><br><span class="small muted">Sim #${l.sim_no} · <span>commissioner</span> ${esc(l.owner_name)}</span></span><button class="btn sm" data-a="olJoinOpen" data-id="${l.id}">Join</button></div>`).join("")}</div>` : ""}
    <p class="small muted trp" style="margin:12px 0 0">To run your own online league: start a <b>New league</b> (multiplayer) or continue one, then open <b>Online league</b> in the Commissioner menu.</p>
  </section>`;
}
function onlineAuthHtml() {
  const t = ONLINE.tab; const inv = ONLINE.inviteInfo;
  const canReg = ONLINE.reg !== "closed";
  const head = ONLINE.first ? `<div class="note info trp" style="margin-bottom:12px">Welcome! This server has no accounts yet. The first account you create becomes the <b>site admin</b>.</div>`
    : inv ? `<div class="note info" style="margin-bottom:12px">You're invited${inv.league ? ` to <b>${esc(inv.league.name)}</b>` : ` to <b>${esc(inv.site)}</b>`}. Create an account (or log in) to continue.</div>` : "";
  let form;
  if (t === "reset") form = `<div class="form"><label class="f">New password<input id="ol-pass" type="password" autocomplete="new-password" minlength="8"><span class="h">At least 8 characters.</span></label><button class="btn pri" data-a="olReset">Save new password</button></div>`;
  else if (t === "forgot") form = `<div class="form"><label class="f">Email<input id="ol-email" type="email" autocomplete="email"></label><button class="btn pri" data-a="olForgot">Send reset link</button>${ONLINE.mail ? "" : `<span class="h">Emails are switched off on this server — ask the site admin to reset your password.</span>`}<button class="btn ghost" data-a="olTab" data-v="login">Back to log in</button></div>`;
  else if (t === "register") form = canReg || ONLINE.first ? `<div class="form"><label class="f">Your name<input id="ol-name" type="text" maxlength="40" autocomplete="nickname" placeholder="Shown to the other GMs"></label><label class="f">Email<input id="ol-email" type="email" autocomplete="email" value="${esc(inv && inv.email || "")}"></label><label class="f">Password<input id="ol-pass" type="password" autocomplete="new-password"><span class="h">At least 8 characters.</span></label>${ONLINE.invite ? "" : `<label class="f">Join code${ONLINE.reg === "open" || ONLINE.first ? " (optional)" : ""}<input id="ol-rcode" type="text" maxlength="6" autocapitalize="characters" placeholder="e.g. 4F2A9C" value="${esc(ONLINE.joinCode || "")}"><span class="h">${ONLINE.reg === "open" || ONLINE.first ? "Got a code from a commissioner? You join that league right away." : "This server is invite-only: you need a join code from a commissioner or an invite link."}</span></label>`}<button class="btn pri" data-a="olRegister">Create account</button></div>`
    : `<div class="empty">Registration is closed on this server.</div>`;
  else form = `<div class="form"><label class="f">Email<input id="ol-email" type="email" autocomplete="email"></label><label class="f">Password<input id="ol-pass" type="password" autocomplete="current-password"></label><button class="btn pri" data-a="olLogin">Log in</button><button class="btn ghost" data-a="olTab" data-v="forgot">Forgot password?</button></div>`;
  return `<section class="panel" style="margin-bottom:18px"><div class="panel-h"><h2>${esc(ONLINE.site)}</h2><span class="small muted">Online leagues</span></div>
    ${head}${ONLINE.msg ? `<div class="note ${/sent|on its way|saved/i.test(ONLINE.msg) ? "info" : "bad"}" style="margin-bottom:10px">${esc(ONLINE.msg)}</div>` : ""}
    ${t === "login" || t === "register" ? `<div class="btn-group" style="margin-bottom:12px"><button class="${t === "login" ? "on" : ""}" data-a="olTab" data-v="login">Log in</button><button class="${t === "register" ? "on" : ""}" data-a="olTab" data-v="register">Create account</button></div>` : ""}
    <div style="max-width:420px">${form}</div></section>`;
}
const olVal = id => (document.getElementById(id) || {}).value || "";
async function olDo(fn) { if (ONLINE.busy) return; ONLINE.busy = true; ONLINE.msg = ""; try { await fn(); } catch (e) { ONLINE.msg = e.message; if (G) toast(e.message, 5000); } ONLINE.busy = false; onlineRerender(); }
A.olTab = d => { ONLINE.tab = d.v; ONLINE.msg = ""; renderStart(); };
A.olLogin = () => olDo(async () => { const r = await api("login", { body: { email: olVal("ol-email"), password: olVal("ol-pass") } }); await olSignedIn(r); });
A.olRegister = () => olDo(async () => { const r = await api("register", { body: { email: olVal("ol-email"), name: olVal("ol-name"), password: olVal("ol-pass"), invite: ONLINE.invite || "", code: olVal("ol-rcode").trim().toUpperCase() } }); await olSignedIn(r); if (r.joined) setTimeout(() => A.olPick({ id: r.joined }), 60); });
A.olForgot = () => olDo(async () => { const r = await api("forgot", { body: { email: olVal("ol-email") } }); ONLINE.msg = r.message; ONLINE.tab = "login"; });
A.olReset = () => olDo(async () => { const r = await api("reset", { body: { token: ONLINE.reset, password: olVal("ol-pass") } }); clearUrlParams(); await olSignedIn(r); ONLINE.msg = "Password saved. You're logged in."; });
async function olSignedIn(r) { setToken(r.token); ONLINE.user = r.user; ONLINE.first = false; ONLINE.tab = "login"; await onlineLoadMe(); if (ONLINE.inviteInfo && ONLINE.inviteInfo.league) await onlineUseInvite(); else if (ONLINE.invite) clearUrlParams(); }
A.olLogout = () => olDo(async () => { try { await api("logout", { body: {} }); } catch (e) {} setToken(null); ONLINE.user = null; ONLINE.me = null; });
async function onlineUseInvite() {
  const lid = ONLINE.inviteInfo.league.id; const t = ONLINE.invite;
  try { await api("join", { body: { league: lid, invite: t } }); } catch (e) { ONLINE.msg = e.message; }
  clearUrlParams(); ONLINE.inviteInfo = null; await onlineLoadMe();
  const l = (ONLINE.me.leagues || []).find(x => x.id === lid); if (l && l.my.status === "joined") setTimeout(() => A.olPick({ id: lid }), 50);
}
A.olJoinCode = () => olDo(async () => { const code = olVal("ol-code").trim().toUpperCase(); if (!code) throw new Error("Enter the join code you got from the commissioner."); const r = await api("join", { body: { code } }); await onlineLoadMe(); if (r.status === "joined") setTimeout(() => A.olPick({ id: r.league }), 50); });
A.olJoinOpen = d => olDo(async () => { await api("join", { body: { league: +d.id } }); await onlineLoadMe(); setTimeout(() => A.olPick({ id: +d.id }), 50); });

/* ---------- picking a club ---------- */
let OL_PICK = null;
A.olPick = d => olDo(async () => { const r = await api("league_info", { q: { league: d.id } }); OL_PICK = { info: r, q: "" }; showModal(olPickWindow); });
function olPickWindow() {
  const r = OL_PICK.info; const q = OL_PICK.q.toLowerCase();
  const list = r.free_clubs.filter(c => !q || c.name.toLowerCase().includes(q) || c.div.toLowerCase().includes(q)).sort((a, b) => a.nat.localeCompare(b.nat) || a.tier - b.tier || b.rep - a.rep);
  const groups = {}; for (const c of list) (groups[c.div] = groups[c.div] || []).push(c);
  return { title: `<h2>Pick your club</h2>`, sub: esc(r.league.name) + (r.me && r.me.status === "pending" ? ` · your request: ${esc(r.me.club_name)}` : ""), size: "narrow",
    body: `${r.league.published ? "" : `<div class="note warn">The commissioner hasn't published the league yet — no clubs to pick. Try again later.</div>`}
      <input type="text" data-i="olPickQ" value="${esc(OL_PICK.q)}" placeholder="Search club or division" style="margin-bottom:10px">
      <div id="ol-pick-list" style="max-height:52vh;overflow:auto">${Object.keys(groups).length ? Object.entries(groups).slice(0, 40).map(([dv, cs]) => `<div class="small muted" style="margin:10px 0 4px">${esc(dv)}</div><div class="list">${cs.map(c => `<div class="li"><span><b>${esc(c.name)}</b></span><button class="btn sm" data-a="olClaim" data-id="${esc(c.id)}">Ask for this club</button></div>`).join("")}</div>`).join("") : `<div class="empty">No free clubs${q ? " match your search" : ""}.</div>`}</div>
      <p class="small muted" style="margin-top:10px">${r.league.auto_approve ? "You get the club as soon as the commissioner plays the next sim." : "The commissioner approves requests. You'll get an email when you're in."}</p>`,
    foot: `<button class="btn" data-a="close">Close</button>` };
}
I.olPickQ = el => { OL_PICK.q = el.value; const pos = el.selectionStart; refreshModal(); const n = document.querySelector('[data-i="olPickQ"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
A.olClaim = d => olDo(async () => { const r = await api("claim", { body: { league: OL_PICK.info.league.id, club_id: d.id } }); closeModal(); await onlineLoadMe(); ONLINE.msg = r.status === "approved" ? "Club reserved! It's yours from the next sim." : "Request sent. The commissioner will approve it."; });

/* ---------- opening an online league ---------- */
async function fetchLeague(lid) { const b = await api("league_file", { q: { league: lid }, blob: true }); const obj = await readFileSmart(b); if (obj.format !== "fgm-league" || !obj.data) throw new Error("The league file on the server is damaged."); return obj.data; }
A.olOpen = d => olDo(() => openOnline(+d.id));
async function openOnline(lid) {
  { const l = ONLINE.me.leagues.find(x => x.id === lid); if (!l) throw new Error("League not found.");
  showBusy("Loading the league…");
  try {
    if (l.my.role === "commissioner") {
      const prev = l.file_id ? await DB.get("saves", "comm:" + l.file_id).catch(() => null) : null;
      if (prev && prev.simNo >= l.sim_no) { loadRecord(prev); }
      else { if (!l.published) throw new Error("Nothing published yet. Open your local save of this league and publish it."); const data = await fetchLeague(lid); G = data; migrate(); const own = Object.values(G.gms).find(g => g.local && g.clubId); Object.assign(App, { role: "commissioner", clubId: own ? own.clubId : null, gmId: own ? own.id : null, pinHash: "", saveKey: "comm:" + G.meta.fileId, lastExport: null, lastExportSim: null, changedAt: 0 }); markDirty(); PR_CACHE = new Map(); STAND_CACHE = { key: "", data: {} }; UNDO = null; go("sim"); }
      G.meta.onlineId = lid; App.online = { id: lid, role: "comm", name: l.name }; await saveNow(); hideBusy(); render(); onlineSync(true).then(() => { autopilotStart(); tradesLoad(true); });
    } else {
      const key = "online:" + lid + ":gm"; const prev = await DB.get("saves", key).catch(() => null);
      if (prev && prev.simNo === l.sim_no) { loadRecord(prev); App.online = { id: lid, role: "gm", name: l.name }; hideBusy(); render(); olStartPoll(); olCheckNew(false).then(() => tradesLoad(true)).then(() => { if (G) render(); }); return; }
      const data = await fetchLeague(lid); const gid = "u" + ONLINE.user.id; const gm = data.gms[gid];
      if (!gm || !gm.clubId) throw new Error(gm && gm.sacked ? "The board dismissed you. Pick a new club from the start screen." : "The commissioner hasn't added you to the game yet — wait for the next sim.");
      G = data; migrate(); Object.assign(App, { role: "gm", clubId: gm.clubId, gmId: gid, pinHash: "", saveKey: key, lastExport: null, lastExportSim: null, changedAt: 0, online: { id: lid, role: "gm", name: l.name } });
      markDirty(); PR_CACHE = new Map(); STAND_CACHE = { key: "", data: {} }; UNDO = null; await saveNow(); hideBusy(); go("office"); render(); olCheckNew(false).then(() => tradesLoad(true)).then(() => renderTop());
      toast(`Sim #${G.meta.simNo} loaded. Make your moves, then press “Submit moves”.`, 4500);
    }
    olStartPoll();
  } finally { hideBusy(); }
  }
}

/* ---------- GM: submit moves & watch for new sims ---------- */
A.olSubmit = () => {
  const c = viewerClub(); if (!c) return;
  showModal(() => ({ title: "<h2>Submit your moves</h2>", sub: `${esc(c.name)} · sim #${G.meta.simNo}`, size: "narrow",
    body: `<p class="ink2">Sends ${plural(gmClubsOf(App.gmId).reduce((n, x) => n + x.orders.length, 0), "order")}, your tactics, training, squads and ticket prices to the commissioner. You can submit again until the sim is played — the newest counts.</p>
      <label class="f">Note to the commissioner (optional)<input id="team-note" type="text" maxlength="140" value="${esc(c._note || "")}"></label>`,
    foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="olSubmitOk">Submit</button>` }));
};
A.olSubmitOk = async () => {
  const c0 = viewerClub(); const gm = G.gms[App.gmId]; const c = (gm && G.clubs[gm.clubId]) || c0; c._note = olVal("team-note");
  showBusy("Sending your moves…");
  try { const blob = await gzipString(JSON.stringify(buildTeamFile())); await api("submit", { raw: blob, q: { league: App.online.id, sim: G.meta.simNo, note: c._note } }); App.lastExport = Date.now(); App.lastExportSim = G.meta.simNo; await saveNow(); hideBusy(); closeModal(); rerender(); toast("Moves submitted. You'll get an email when the next sim is played.", 4500); }
  catch (e) { hideBusy(); toast(e.message, 6000); if (/Reload the league/.test(e.message)) olCheckNew(true); }
};
let OL_POLL = null;
function olStartPoll() { clearInterval(OL_POLL); OL_POLL = setInterval(() => { if (G && App.online && App.online.role === "gm" && !document.hidden) olCheckNew(false).then(() => renderTop()); }, 90000); }
async function olCheckNew(force) {
  if (!App.online) return; try {
    const r = await api("league_info", { q: { league: App.online.id } }); App.online.serverSim = r.league.sim_no; const hadTurn = tradesMyTurn().length; App.online.info = r; App.online.infoAt = Date.now();
    if (r.open_trades) { await tradesLoad(true); if (tradesMyTurn().length > hadTurn) toast("A GM has sent you a transfer offer — see Transfers → GM offers.", 6000); }
    if (r.league.sim_no > G.meta.simNo) { renderTop(); if (force || !App.online.told) { App.online.told = r.league.sim_no; toast(`Sim #${r.league.sim_no} is ready — press “Load new sim” at the top.`, 6000); } }
  } catch (e) {}
}
A.olReload = () => olDo(async () => { const lid = App.online.id; await DB.del("saves", "online:" + lid + ":gm").catch(() => {}); await onlineLoadMe(); await openOnline(lid); });

/* ---------- commissioner: put a league online ---------- */
function clubMetaList() {
  return Object.values(G.clubs).map(c => { const dv = G.divisions[c.divId]; return { id: c.id, name: c.name + (gOf(c) === "f" && !/women|frauen|femen|fémin/i.test(c.name) ? " (W)" : ""), div: dv ? (G.nations[dv.nat] ? G.nations[dv.nat].flag + " " : "") + dv.name : "—", nat: c.nat, tier: dv ? dv.tier : 9, rep: c.rep || 0, gm: c.human && G.gms[c.human] ? G.gms[c.human].name : "" }; });
}
async function onlinePublish(opt = {}) {
  if (!App.online || App.online.role !== "comm") return;
  showBusy(opt.label || "Publishing the league…");
  try {
    await onlineApplyClaims();
    const blob = await buildLeagueBlob();
    const r = await api("publish", { raw: blob, q: { league: App.online.id, sim: G.meta.simNo, file_id: G.meta.fileId, season: G.cal.season, date: G.cal.date, notify: opt.notify && G.meta.onlineNotify !== false ? 1 : 0 } });
    await api("meta", { body: { league: App.online.id, clubs: clubMetaList() } });
    await onlineActivate();
    if (r.league.public_site || G.meta.onlineSite) { try { await api("site_publish", { raw: new Blob([buildWebsite()], { type: "text/html" }), q: { league: App.online.id } }); } catch (e) { console.warn(e); } }
    App.online.info = null; App.lastExport = Date.now(); App.lastExportSim = G.meta.simNo; await saveNow();
    hideBusy(); if (!opt.quiet) toast(`Sim #${G.meta.simNo} is online${opt.notify && G.meta.onlineNotify !== false ? " — GMs were emailed" : ""}.`, 4000);
    return true;
  } catch (e) { hideBusy(); toast("Publishing failed: " + e.message, 7000); return false; }
}
A.olPublish = async () => { await onlinePublish({}); rerender(); };
A.olCreate = () => showModal(() => ({ title: "<h2>Put this league online</h2>", size: "narrow",
  body: `<div class="form"><label class="f">League name<input id="olc-n" type="text" maxlength="80" value="${esc(G.meta.leagueName)}"></label>
    <label class="f">Who can join?<select id="olc-m"><option value="invite">Only people I invite (email or link)</option><option value="code">Anyone with the join code</option><option value="open">Anyone with an account on this site</option></select><span class="h">You can change this any time.</span></label>
    <label class="check"><input id="olc-a" type="checkbox"> Approve club requests automatically</label></div>
    <p class="small muted">The league file is uploaded after every sim. GMs log in, make their moves and submit them — you fetch them with one click.</p>`,
  foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="olCreateOk">Create online league</button>` }));
A.olCreateOk = async () => { if (!canHostMulti()) { toast(hostMultiWhy(), 4000); return; }
  try {
    const r = await api("league_create", { body: { name: olVal("olc-n").trim() || G.meta.leagueName, join_mode: olVal("olc-m"), auto_approve: document.getElementById("olc-a").checked } });
    if (G.meta.mode !== "multi") { G.meta.mode = "multi"; if (G.settings.boardFiring === "solo") G.settings.boardFiring = "never"; }
    App.role = "commissioner"; App.saveKey = saveKeyFor(); G.meta.onlineId = r.league.id; G.meta.onlineNotify = true;
    App.online = { id: r.league.id, role: "comm", name: r.league.name }; closeModal();
    if (await onlinePublish({ label: "Uploading the league…", quiet: true })) toast("Your league is online. Invite your GMs below.", 4500);
    await onlineLoadMe(); go("online");
  } catch (e) { toast(e.message, 6000); }
};

/* ---------- commissioner: claims, members, moves ---------- */
async function onlineInfo(force) { if (!App.online) return null; if (!force && App.online.info && Date.now() - App.online.infoAt < 20000) return App.online.info; const r = await api("league_info", { q: { league: App.online.id } }); App.online.info = r; App.online.infoAt = Date.now(); return r; }
/* approved claims → real GMs in the game (done right before a publish) */
async function onlineApplyClaims() {
  const r = await onlineInfo(true); const out = [];
  for (const m of r.members || []) {
    if (m.role !== "gm") continue;
    const gid = "u" + m.user_id; const g = G.gms[gid];
    if (m.status === "approved" && m.club_id) {
      const c = G.clubs[m.club_id];
      if (!c || (c.human && c.human !== gid)) { await api("member_update", { body: { league: App.online.id, member: m.id, status: "rejected" } }); out.push(`${m.name}: ${c ? c.name + " is taken" : "club not found"} — declined`); continue; }
      if (g && g.clubId && g.clubId !== c.id && G.clubs[g.clubId]) releaseClub(G.clubs[g.clubId]);
      const gm = g || { id: gid, name: m.name, pinHash: "", online: true, uid: m.user_id, role: G.settings.role || "gm" }; Object.assign(gm, { name: m.name, joined: G.cal.date, sacked: null, online: true }); G.gms[gid] = gm; assignGM(c, gm); markDirty(); out.push(`${m.name} now runs ${c.name}`);
    }
  }
  if (out.length) touch();
  return out;
}
/* after a publish: approved → active; members who lost their club can pick again */
async function onlineActivate() {
  const r = await onlineInfo(true);
  for (const m of r.members || []) {
    if (m.role !== "gm") continue; const g = G.gms["u" + m.user_id];
    if (m.status === "approved" && g && g.clubId === m.club_id) await api("member_update", { body: { league: App.online.id, member: m.id, status: "active" } });
    else if (m.status === "active" && (!g || !g.clubId)) await api("member_update", { body: { league: App.online.id, member: m.id, status: "joined" } });
  }
}
async function onlineSync(quiet) { try { await onlineInfo(true); if (App.route === "online" || App.route === "sim") rerender(); } catch (e) { if (!quiet) toast(e.message, 5000); } }
A.olApprove = d => olDo(async () => { await api("member_update", { body: { league: App.online.id, member: +d.id, status: "approved" } }); await onlinePublish({ label: "Adding the GM and publishing…", quiet: true }); toast("Approved — the GM can open the club now.", 4000); });
A.olDecline = d => olDo(async () => { await api("member_update", { body: { league: App.online.id, member: +d.id, status: "rejected" } }); await onlineInfo(true); });
A.olKick = d => confirmBox("Remove this member?", "They lose access to the league. If they run a club, remove them under General managers too so the club goes back to the AI.", "Remove", () => olDo(async () => { await api("member_update", { body: { league: App.online.id, member: +d.id, status: "removed" } }); await onlineInfo(true); }), true);
async function onlineFetchMoves(quiet) {
  const r = await api("submissions", { q: { league: App.online.id } }); const res = [];
  if (r.sim !== G.meta.simNo) { if (!quiet) toast(`The server is at sim #${r.sim}, your game at #${G.meta.simNo}. Publish first.`, 6000); return res; }
  const subs = G.submissions[G.meta.simNo] || {};
  for (const it of r.items) {
    const had = subs[it.club_id]; if (had && had.onlineAt >= it.at) continue;
    try { const b = await api("submission_file", { q: { league: App.online.id, id: it.id }, blob: true }); const tf = await readFileSmart(b); if (!tf || tf.gmId !== "u" + it.user_id) throw new Error("This file was not made by this GM — ignored."); const x = importTeamFile(tf, it.name); if (x.ok) for (const blk of (tf.teams || [tf])) if (G.submissions[G.meta.simNo] && G.submissions[G.meta.simNo][blk.clubId]) G.submissions[G.meta.simNo][blk.clubId].onlineAt = it.at; res.push(x); }
    catch (e) { res.push({ ok: false, club: it.name, msg: e.message }); }
  }
  if (res.length) touch();
  return res;
}
A.olFetch = async () => { showBusy("Fetching submitted moves…"); try { const out = await onlineFetchMoves(false); hideBusy(); render(); if (!out.length) { toast("No new moves since your last fetch."); return; } showModal(() => ({ title: "<h2>Moves fetched</h2>", size: "narrow", body: `<div class="list">${out.map(r => `<div class="li"><span><b>${esc(r.club || r.file)}</b><br><span class="small ${r.ok ? "muted" : "bad"}">${esc(r.msg)}</span></span><span class="badge ${r.ok ? "good" : "bad"}">${r.ok ? "Imported" : "Rejected"}</span></div>`).join("")}</div>`, foot: `<button class="btn pri" data-a="close">OK</button>` })); } catch (e) { hideBusy(); toast(e.message, 6000); } };
A.olSaveSettings = () => olDo(async () => {
  const body = { league: App.online.id, name: olVal("ols-n").trim(), join_mode: olVal("ols-m"), auto_approve: document.getElementById("ols-a").checked, public_site: document.getElementById("ols-p").checked };
  G.meta.onlineNotify = document.getElementById("ols-e").checked; G.meta.onlineSite = document.getElementById("ols-w").checked;
  const r = await api("league_update", { body }); App.online.name = r.league.name; await onlineInfo(true); touch(); toast("Saved");
});
A.olNewCode = () => olDo(async () => { await api("league_update", { body: { league: App.online.id, new_code: 1 } }); await onlineInfo(true); });
A.olInvite = () => olDo(async () => { const email = olVal("oli-e").trim(); const r = await api("invite", { body: { league: App.online.id, email, uses: +olVal("oli-u") } }); App.online.lastLink = r.link; App.online.lastMailed = r.mailed; await onlineInfo(true); toast(email ? (r.mailed ? "Invite emailed" : "Couldn't send the email — copy the link instead") : "Invite link created", 4000); });
A.olInviteDel = d => olDo(async () => { await api("invite_delete", { body: { league: App.online.id, invite_id: +d.id } }); await onlineInfo(true); });
A.olCopy = d => { const t = d.v; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copied"), () => { prompt("Copy this:", t); }); };
A.olSite = async () => { showBusy("Publishing the website…"); try { const r = await api("site_publish", { raw: new Blob([buildWebsite()], { type: "text/html" }), q: { league: App.online.id } }); hideBusy(); await onlineInfo(true); rerender(); toast("Website published"); } catch (e) { hideBusy(); toast(e.message, 5000); } };
A.olOffline = () => confirmBox("Take the league offline?", "The online copy, all members, invites and submitted moves are deleted from the server. Your game stays in this browser and you can put it online again later (members would need to rejoin).", "Take offline", () => olDo(async () => { await api("league_delete", { body: { league: App.online.id } }); for (const g of Object.values(G.gms)) if (g.online) g.pinHash = g.pinHash || ""; delete G.meta.onlineId; App.online = null; touch(); await onlineLoadMe(); }), true);
A.olRefresh = () => olDo(async () => { await onlineInfo(true); });

const siteUrl = (lid, pub) => apiUrl("site", { league: lid, auth: pub ? null : ONLINE_TOK });
VIEWS.online = () => {
  const head = `<div class="page-h"><div><h1>Online league</h1><div class="sub">${esc(ONLINE.site)}${ONLINE.user ? " · <span>signed in as</span> " + esc(ONLINE.user.name) : ""}</div></div>${App.online ? `<div class="row"><button class="btn" data-a="olRefresh">Refresh</button><button class="btn pri" data-a="olPublish">Publish now</button></div>` : ""}</div>`;
  if (!ONLINE.avail) return head + `<section class="panel"><h3 style="margin-top:0">No game server here</h3><p class="ink2 trp">Online leagues need the game uploaded to a web server with the small PHP backend (the <b>api</b> folder). You're running the game ${location.protocol === "file:" ? "straight from a file" : "from a site without the backend"}.</p><p class="ink2">Until then, use the file-based way: export the league file in the Sim center and send it to your GMs.</p></section>`;
  if (!ONLINE.user) return head + `<section class="panel"><p class="ink2">Log in first. Go back to the <a class="lk" href="#" data-a="quit">main menu</a>, sign in, then continue this league.</p></section>`;
  if (!App.online && !canHostMulti()) return head + `<section class="panel"><h3 style="margin-top:0">Play this league online</h3><p class="ink2"><span>${hostMultiWhy()}</span> <span>Ask the site admin if you'd like to run a league.</span></p></section>`;
  if (!App.online) return head + `<section class="panel"><h3 style="margin-top:0">Play this league online</h3><p class="ink2 trp">Upload this league to this site. Friends create an account, pick a free club, and you approve them. They submit moves in the browser; you fetch them with one click and every sim is published automatically.</p><button class="btn pri" data-a="olCreate">Put this league online</button></section>`;
  const r = App.online.info;
  if (!r) { onlineSync(true); return head + `<div class="empty">Loading…</div>`; }
  const L = r.league; const mem = (r.members || []).filter(m => m.role === "gm");
  const req = mem.filter(m => m.status === "pending" || m.status === "approved");
  const joinTxt = { invite: "Invite only", code: "Join code", open: "Open to everyone" }[L.join_mode];
  const stBadge = m => ({ joined: '<span class="badge">Choosing a club</span>', pending: '<span class="badge warn">Requested</span>', approved: '<span class="badge warn">Approved</span>', active: m.submitted ? '<span class="badge good">Submitted</span>' : '<span class="badge info">Playing</span>' }[m.status] || esc(m.status));
  const behind = L.sim_no < G.meta.simNo;
  return head + `
  ${r.all_in && !behind ? `<div class="note good" style="margin-bottom:14px"><b>All moves are in.</b> <span>${r.open_trades ? plural(r.open_trades, "offer") + " between GMs still open." : "Nothing is waiting for you."}</span> <a class="lk" href="#/sim">Play the next sim</a></div>` : ""}
  ${behind ? `<div class="note warn" style="margin-bottom:14px">The server is at sim #${L.sim_no}, your game at sim #${G.meta.simNo}. <button class="btn sm pri" data-a="olPublish">Publish now</button></div>` : ""}
  ${req.length ? `<section class="panel"><div class="panel-h"><h3>Club requests</h3><span class="badge warn">${req.length}</span></div><div class="list">${req.map(m => `<div class="li"><span><b>${esc(m.name)}</b> wants <b>${esc(m.club_name || "?")}</b><br><span class="small muted">${esc(m.email || "")}${m.status === "approved" ? " · auto-approved, added at the next publish" : ""}</span></span><span class="row">${m.status === "pending" ? `<button class="btn sm ghost" data-a="olDecline" data-id="${m.id}">Decline</button><button class="btn sm pri" data-a="olApprove" data-id="${m.id}">Approve</button>` : `<button class="btn sm pri" data-a="olPublish">Add now</button>`}</span></div>`).join("")}</div></section>` : ""}
  <div class="cols c2">
    <section class="panel"><div class="panel-h"><h3>Invite GMs</h3><span class="badge">${joinTxt}</span></div>
      ${L.join_mode === "code" ? `<div class="between" style="margin-bottom:10px"><span>Join code: <b class="num" style="font-size:1.3em;letter-spacing:.08em">${esc(L.join_code)}</b></span><span class="row"><button class="btn sm ghost" data-a="olCopy" data-v="${esc(L.join_code)}">Copy</button><button class="btn sm ghost" data-a="olQr" data-v="${esc(joinLink(L.join_code))}" data-code="${esc(L.join_code)}">QR code</button><button class="btn sm ghost" data-a="olNewCode">New code</button></span></div>` : ""}
      ${L.join_mode === "open" ? `<p class="small ink2">Everyone with an account on this site sees the league on their start screen and can pick a club.</p>` : ""}
      <div class="form g2"><label class="f">Email (optional)<input id="oli-e" type="email" placeholder="friend@example.com"><span class="h">${ONLINE.mail ? "We email the link. Leave empty to just create a link." : "Emails are off on this server — send the link yourself."}</span></label><label class="f">How many sign-ups?<select id="oli-u">${[[1, "1 person"], [5, "5 people"], [10, "10 people"], [25, "25 people"], [0, "Unlimited"]].map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select><span class="h">For links without an email address.</span></label></div><button class="btn pri" data-a="olInvite" style="margin-top:8px">Create invite</button>
      ${App.online.lastLink ? `<div class="note info" style="margin-top:10px;word-break:break-all"><b>Invite link</b>${App.online.lastMailed ? " (emailed)" : ""}<br><span class="small">${esc(App.online.lastLink)}</span><br><span class="row" style="margin-top:6px;gap:6px"><button class="btn sm" data-a="olCopy" data-v="${esc(App.online.lastLink)}">Copy link</button><button class="btn sm" data-a="olQr" data-v="${esc(App.online.lastLink)}">QR code</button></span></div>` : ""}
      ${(r.invites || []).length ? `<details style="margin-top:10px"><summary class="small">Invites (${r.invites.length})</summary><div class="list" style="margin-top:6px">${r.invites.map(x => `<div class="li"><span class="small">${esc(x.email || "Link")}<br><span class="muted">${new Date(x.created * 1000).toLocaleDateString()}</span></span><span class="row">${x.max !== 1 ? `<span class="badge">${x.uses}/${x.max || "∞"}</span>` : ""}${x.used ? '<span class="badge good">Used</span>' : `<button class="btn sm ghost" data-a="olCopy" data-v="${esc(x.link)}">Copy</button><button class="btn sm ghost" data-a="olInviteDel" data-id="${x.id}">Delete</button>`}</span></div>`).join("")}</div></details>` : ""}
    </section>
    <section class="panel"><div class="panel-h"><h3>Settings</h3></div><div class="form">
      <label class="f">League name<input id="ols-n" type="text" maxlength="80" value="${esc(L.name)}"></label>
      <label class="f">Who can join?<select id="ols-m">${[["invite", "Only people I invite"], ["code", "Anyone with the join code"], ["open", "Anyone with an account on this site"]].map(([v, l]) => `<option value="${v}" ${L.join_mode === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="check"><input id="ols-a" type="checkbox" ${L.auto_approve ? "checked" : ""}> Approve club requests automatically</label>
      <label class="check"><input id="ols-e" type="checkbox" ${G.meta.onlineNotify !== false ? "checked" : ""}> Email GMs when a new sim is ready</label>
      <label class="check"><input id="ols-w" type="checkbox" ${G.meta.onlineSite || L.public_site ? "checked" : ""}> Update the league website after every sim</label>
      <label class="check"><input id="ols-p" type="checkbox" ${L.public_site ? "checked" : ""}> Website is public (anyone with the link)</label>
      <button class="btn" data-a="olSaveSettings">Save settings</button></div></section>
  </div>
  ${schedPanel(r)}
  <section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Members</h3><span class="small muted">${mem.length} GM${mem.length === 1 ? "" : "s"} · moves for sim #${L.sim_no}: ${mem.filter(m => m.submitted).length}/${mem.filter(m => m.status === "active").length}</span></div>
    ${table("olmem", [
      { k: "n", t: "Name", f: m => `<b>${esc(m.name)}</b><br><span class="tiny muted">${esc(m.email || "")}</span>` },
      { k: "c", t: "Club", f: m => m.club_id && G.clubs[m.club_id] ? clink(m.club_id) : esc(m.club_name || "—") },
      { k: "s", t: "Status", f: m => stBadge(m) },
      { k: "t", t: "Submitted", f: m => m.submitted ? `<span class="small">${new Date(m.submitted * 1000).toLocaleString()}</span>` : '<span class="muted">—</span>' },
      { k: "a", t: "", f: m => `<button class="btn sm ghost" data-a="olKick" data-id="${m.id}">Remove</button>` }
    ], mem, { empty: "Nobody has joined yet. Create an invite above." })}
  </section>
  <section class="panel" style="margin-top:14px"><div class="panel-h"><h3>League website</h3></div>
    ${L.has_site ? `<p class="small ink2">Your website: <a class="lk" href="${esc(siteUrl(L.id, L.public_site))}" target="_blank" rel="noopener">open</a>${L.public_site ? ` · <button class="btn sm ghost" data-a="olCopy" data-v="${esc(siteUrl(L.id, true))}">Copy public link</button>` : " · private (members only)"}</p>` : `<p class="small muted">Not published yet.</p>`}
    <div class="row"><button class="btn" data-a="olSite">Publish website now</button><button class="btn ghost bad" data-a="olOffline" style="margin-left:auto">Take league offline</button></div></section>`;
};
NAV.find(g => g.comm).items.splice(1, 0, ["online", "Online league"]);

/* ---------- account & site admin ---------- */
A.olAccount = () => showModal(() => ({ title: "<h2>Your account</h2>", sub: esc(ONLINE.user.email), size: "narrow",
  body: `<div class="form"><label class="f">Current password<input id="olp-o" type="password" autocomplete="current-password"></label><label class="f">New password<input id="olp-n" type="password" autocomplete="new-password"><span class="h">At least 8 characters.</span></label></div>`,
  foot: `<button class="btn" data-a="close">Close</button><button class="btn pri" data-a="olPassOk">Change password</button>` }));
A.olPassOk = async () => { try { await api("password", { body: { old: olVal("olp-o"), new: olVal("olp-n") } }); closeModal(); toast("Password changed"); } catch (e) { toast(e.message, 5000); } };
let OL_ADMIN = null;
A.olAdmin = async () => { try { OL_ADMIN = await api("admin", { body: { op: "get" } }); showModal(olAdminWindow); } catch (e) { toast(e.message, 5000); } };
async function olAdminOp(body, msg) { try { OL_ADMIN = { ...(await api("admin", { body })), link: body.op === "invite" ? undefined : OL_ADMIN.link }; return OL_ADMIN; } catch (e) { toast(e.message, 5000); return null; } finally { refreshModal(); if (msg) toast(msg); } }
function olAdminWindow() {
  const a = OL_ADMIN;
  return { title: "<h2>Site admin</h2>", sub: `${a.users.length} accounts · ${a.leagues} leagues`,
    body: `<div class="form g2"><label class="f">Site name<input id="ola-n" type="text" maxlength="80" value="${esc(a.site_name)}"></label>
      <label class="f">Who can create an account?<select id="ola-r">${[["open", "Anyone (open registration)"], ["invite", "Only people with an invite"], ["closed", "Nobody (closed)"]].map(([v, l]) => `<option value="${v}" ${a.registration === v ? "selected" : ""}>${l}</option>`).join("")}</select><span class="h">League invites from commissioners always work, even when this is "invite only".</span></label></div>
      <div class="form g2" style="margin-top:8px"><label class="f">Who can create online leagues?<select id="ola-lc">${[["all", "Everyone with an account"], ["admins", "Only admins"]].map(([v, l]) => `<option value="${v}" ${a.league_create === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="f">Max. online leagues per person<input id="ola-ml" type="number" min="0" max="50" value="${a.max_leagues}"><span class="h">Admins have no limit.</span></label></div>
      <p class="small muted">Storage used: ${(a.storage / 1048576).toFixed(1)} MB · ${a.leagues} leagues</p>
      <button class="btn" data-a="olAdminSave" style="margin-top:8px">Save</button>
      <h3 style="margin:18px 0 6px">Emails</h3>
      <p class="small ink2" style="margin-top:0">${ONLINE.mail ? "Emails are switched on. Send yourself a test to check they arrive (look in the spam folder too)." : "Emails are off: set <b>mail_from</b> in api/config.php to a mailbox on your domain."}</p>
      ${ONLINE.mail ? `<button class="btn" data-a="olTestMail">Send test email</button>${a.mailTest ? `<div class="note ${a.mailTest.sent ? "good" : "bad"} small" style="margin-top:8px">${a.mailTest.sent ? `Sent to ${esc(a.mailTest.to)} via ${a.mailTest.via === "smtp" ? "SMTP" : "PHP mail()"}. If it doesn't arrive within a few minutes, check the spam folder or switch to SMTP (see README).` : `The server could not send the email. Check mail_from — or set up SMTP in config.php (see README).`}</div>` : ""}` : ""}
      <h3 style="margin:18px 0 6px">Invite someone to the site</h3>
      <div class="form g2"><label class="f">Email (optional)<input id="ola-e" type="email"></label><label class="f">How many sign-ups?<select id="ola-u">${[[1, "1 person"], [5, "5 people"], [10, "10 people"], [25, "25 people"], [0, "Unlimited"]].map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select><span class="h">For links without an email address.</span></label><div style="align-self:end"><button class="btn pri" data-a="olAdminInvite">Create invite</button></div></div>
      ${a.link ? `<div class="note info" style="margin-top:8px;word-break:break-all"><span class="small">${esc(a.link)}</span><br><button class="btn sm" data-a="olCopy" data-v="${esc(a.link)}" style="margin-top:6px">Copy link</button></div>` : ""}
      <h3 style="margin:18px 0 6px">Accounts</h3>
      <div class="list">${a.users.map(u => `<div class="li"><span><b>${esc(u.name)}</b>${u.admin ? ' <span class="badge acc">Admin</span>' : ""}<br><span class="small muted">${esc(u.email)} · since ${new Date(u.created * 1000).toLocaleDateString()}</span></span>${u.id === ONLINE.user.id ? "" : `<span class="row"><button class="btn sm ghost" data-a="olAdminRole" data-id="${u.id}" data-v="${u.admin ? 0 : 1}">${u.admin ? "Remove admin" : "Make admin"}</button><button class="btn sm ghost" data-a="olAdminDel" data-id="${u.id}">Delete</button></span>`}</div>`).join("")}</div>`,
    foot: `<button class="btn pri" data-a="close">Done</button>` };
}
A.olAdminSave = async () => { await olAdminOp({ op: "set", registration: olVal("ola-r"), site_name: olVal("ola-n"), league_create: olVal("ola-lc"), max_leagues: +olVal("ola-ml") }, "Saved"); ONLINE.site = OL_ADMIN.site_name; ONLINE.reg = OL_ADMIN.registration; };
A.olAdminInvite = async () => { try { const r = await api("admin", { body: { op: "invite", email: olVal("ola-e").trim(), uses: +olVal("ola-u") } }); OL_ADMIN.link = r.link; refreshModal(); toast(r.mailed ? "Invite emailed" : "Invite link created"); } catch (e) { toast(e.message, 5000); } };
A.olAdminRole = d => olAdminOp({ op: "role", user: +d.id, admin: d.v === "1" });
A.olAdminDel = d => { const u = OL_ADMIN.users.find(x => x.id === +d.id); confirmBox("Delete " + esc(u.name) + "?", "The account and its league memberships are deleted. Their clubs stay in the games until the commissioners remove them.", "Delete", async () => { await olAdminOp({ op: "delete", user: +d.id }); showModal(olAdminWindow); }, true); };

onlineBoot();
A.olTestMail = async () => { try { const r = await api("admin", { body: { op: "testmail" } }); OL_ADMIN.mailTest = r; refreshModal(); } catch (e) { toast(e.message, 5000); } };

