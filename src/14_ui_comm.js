/* =====================================================================
   14 COMMISSIONER — sim center, general managers, editors
   ===================================================================== */

/* ---------- Running sims ---------- */
let UNDO = null; // one-level undo snapshot (memory only)

async function runSims(opt) {
  if (App.simming) return;
  const c = viewerClub();
  const startSeason = G.cal.season, startSim = G.meta.simNo;
  const max = opt.n || 400;
  const multi = G.meta.mode === "multi";
  App.simming = true; closeModal();
  if (App.online && App.role === "commissioner") { try { await onlineApplyTrades(); } catch (e) { console.warn("trades", e); } }
  try {
    UNDO = { json: JSON.stringify(G), simNo: G.meta.simNo, date: G.cal.date };
  } catch (e) { UNDO = null; }
  let done = 0, stopWhy = "";
  try {
    for (let i = 0; i < max; i++) {
      showBusy(`Simulating ${slotLabel(G.cal.date)}…`, max > 1 && max < 400 ? i / max : null);
      await tick();
      const wasPhase = G.cal.phase;
      const lf = liveFixtureFor(c);
      if (lf) { hideBusy(); simStepPre(); await liveMatch(lf, c); simStepPost(); } else simStep();
      done++;
      if (G.submissions[G.meta.simNo - 3]) delete G.submissions[G.meta.simNo - 3];
      if (G.meta.jobless && G.meta.mode === "solo") { stopWhy = "You have been dismissed."; break; }
      if (opt.until === "match" && c) { if (fixtureInSlot(c.id, G.cal.date)) break; }
      if (opt.until === "seasonEnd" && wasPhase !== "postseason" && G.cal.phase === "postseason") { stopWhy = "The season is over."; break; }
      if (opt.until === "newSeason" && G.cal.season !== startSeason) { stopWhy = "Welcome to " + seasonLabel(G.cal.season) + "."; break; }
      if (opt.until === "window" && inWindow(G.cal.date)) { stopWhy = "The transfer window is open."; break; }
      if (opt.stopOnOffers && c && !multi && i > 0) { const n = Object.values(G.offers).filter(o => awaitingClub(o) === c.id && o.updated === G.meta.simNo).length; if (n) { stopWhy = "An offer needs your decision."; break; } }
    }
  } catch (e) { console.error(e); stopWhy = "The simulation stopped with an error: " + e.message; }
  hideBusy(); App.simming = false; markDirty(); try { hofSync(); } catch (e) { console.warn(e); }
  await saveNow();
  render();
  const newN = G.news.filter(n => n.sim > startSim).length;
  toast(`${plural(done, "sim")} played${newN ? " · " + plural(newN, "new article") : ""}${stopWhy ? " — " + stopWhy : ""}`, 4200);
  if (App.role === "commissioner" && App.online) { try { await onlineReportTrades(); } catch (e) { console.warn(e); } if (await onlinePublish({ notify: true })) rerender(); }
  else if (App.role === "commissioner") showModal(afterSimModal);
}
function afterSimModal() {
  return { title: "<h2>Sim finished</h2>", size: "narrow",
    body: `<p>The league is now at <b>sim #${G.meta.simNo}</b> (${esc(slotLabel(G.cal.date))}).</p>
      <p class="ink2">Next step: export the new league file and share it with your GMs (chat group, cloud folder or e-mail). They open it, make their decisions and send their team files back.</p>`,
    foot: `<button class="btn" data-a="close">Later</button><button class="btn" data-a="exportSite">League website</button><button class="btn pri" data-a="exportLeague">Export league file</button>` };
}
A.sim1 = async () => { if (App.online && App.online.role === "comm" && !App.simming) { showBusy("Fetching submitted moves…"); try { const got = await onlineFetchMoves(true); if (got.some(r => !r.ok)) toast("Some submitted moves were rejected — see Sim center.", 5000); } catch (e) { toast("Couldn't fetch moves: " + e.message, 5000); } hideBusy(); }
  if (App.role === "commissioner" && !A._simConfirmed) { const miss = remoteClubs().filter(x => !(G.submissions[G.meta.simNo] || {})[x.id]); if (miss.length) { confirmBox("Some team files are missing", `No team file for this sim yet from: <b>${miss.map(x => esc(x.name)).join(", ")}</b>.<br><br>Their clubs keep the settings from the last file and make no new moves. Their coaches pick the team as usual.`, "Sim anyway", () => runSims({ n: 1 })); return; } } runSims({ n: 1 }); };
A.simMenu = () => showModal(() => {
  const c = viewerClub(); const multi = G.meta.mode === "multi";
  const opts = [
    ["1", "Next sim", slotLabel(G.cal.date)],
    ["2", "One week", "Midweek and weekend"],
    ["9", "One month", "About 9 sims"],
    c ? ["match", "To my next match", "Stops when your club plays in the upcoming sim"] : null,
    ["window", "To the next transfer window", "Stops when a window opens"],
    ["seasonEnd", "To the end of the season", "Stops after the last league and cup games"],
    ["newSeason", "Into the new season", "Stops on the first sim after 1 July"]
  ].filter(Boolean);
  return { title: "<h2>Sim options</h2>", sub: multi ? "In a multiplayer league, sim one slot at a time so GMs can react. Longer runs are useful for testing or when GMs agree." : "Longer runs stop early when an offer needs your decision.", size: "narrow",
    body: `<div class="list">${opts.map(([k, l, d]) => `<div class="li"><span><b>${l}</b><br><span class="small muted">${esc(d)}</span></span><button class="btn sm ${k === "1" ? "pri" : ""}" data-a="simRun" data-k="${k}">Run</button></div>`).join("")}</div>
      ${UNDO && !prestigeLocked() ? `<hr class="sep"><div class="between"><span class="small ink2">Undo the last run (back to sim #${UNDO.simNo}, ${esc(D.fmt(UNDO.date))})</span><button class="btn sm bad" data-a="undoSim">Undo</button></div>` : ""}` };
});
A.simRun = d => { const k = d.k; if (/^\d+$/.test(k)) runSims({ n: +k, stopOnOffers: +k > 2 }); else runSims({ until: k, stopOnOffers: true }); };
A.undoSim = () => confirmBox("Undo the last run?", "This restores the league exactly as it was before the last sim run. Anything that happened since is lost.", "Undo", () => { G = JSON.parse(UNDO.json); installClubProxy(); UNDO = null; markDirty(); PR_CACHE = new Map(); saveNow(); render(); toast("Restored"); }, true);

/* ---------- Sim center ---------- */
const remoteClubs = () => humanClubs().filter(c => !(G.gms[c.human] && G.gms[c.human].local));
VIEWS.sim = () => {
  const multi = G.meta.mode === "multi";
  const subs = G.submissions[G.meta.simNo] || {};
  const hum = remoteClubs();
  const got = hum.filter(c => subs[c.id]).length;
  const rep = G.lastSimReport;
  const fx = fixturesOn(G.cal.date);
  const steps = App.online ? [
    ["Publish", "Done automatically after every sim.", App.lastExportSim === G.meta.simNo],
    ["GMs submit moves", `${got} of ${hum.length} fetched. GMs submit in their browser.`, hum.length && got === hum.length],
    ["Fetch moves", "Happens automatically when you press Play sim.", hum.length && got === hum.length],
    ["Play the sim", "The new state is published and GMs get an email.", false]
  ] : [
    ["Share the league file", "Export it and send it to every GM.", App.lastExport && App.lastExportSim === G.meta.simNo],
    ["Collect team files", `${got} of ${hum.length} received.`, hum.length && got === hum.length],
    ["Import them", "Use “Import team files”. You can select several at once.", hum.length && got === hum.length],
    ["Play the sim", "Then export the new league file — and repeat.", false]
  ];
  return `<div class="page-h"><div><h1>Sim center</h1><div class="sub">Sim #${G.meta.simNo} · ${esc(slotLabel(G.cal.date))} · ${fx.length ? plural(fx.length, "match", "matches") + " scheduled" : "no matches this slot"}</div></div>
    <div class="row">${App.online ? `<button class="btn" data-a="olFetch">Fetch moves</button>` : `<button class="btn" data-a="importTeams">Import team files</button>`}<button class="btn pri" data-a="sim1" ${App.simming ? "disabled" : ""}>Play sim</button></div></div>
  ${multi ? `<section class="panel"><div class="panel-h"><h3>The multiplayer rhythm</h3><span class="small muted">Two sims per game week: midweek and weekend</span></div>
    <div class="cols c4">${steps.map(([t, d, ok], i) => `<div><div class="between"><b>${i + 1}. ${t}</b>${ok ? '<span class="badge good">Done</span>' : ""}</div><div class="small muted" style="margin-top:2px">${d}</div></div>`).join("")}</div></section>` : `<div class="note info" style="margin-bottom:14px">This is a single-player league. Switch it to multiplayer in <a class="lk" href="#/gms">General managers</a> to invite friends.</div>`}
  <div class="cols c21" style="margin-top:14px">
    <section class="panel"><div class="panel-h"><h3>Team files for sim #${G.meta.simNo}</h3><span class="small muted">${got}/${hum.length}</span></div>
      ${table("subs", [
        { k: "c", t: "Club", f: c => clink(c) },
        { k: "g", t: "GM", f: c => esc(G.gms[c.human] ? G.gms[c.human].name : "—") },
        { k: "s", t: "Status", f: c => subs[c.id] ? `<span class="badge good">Imported</span> <span class="tiny muted">${new Date(subs[c.id].at).toLocaleString()}</span>` : (G.gms[c.human] && G.gms[c.human].local) ? '<span class="badge acc">You</span>' : '<span class="badge warn">Waiting</span>' },
        { k: "o", t: "Orders", cls: "num", f: c => subs[c.id] ? subs[c.id].orders : "—" },
        { k: "n", t: "Note", f: c => subs[c.id] && subs[c.id].note ? `<span class="small">${esc(subs[c.id].note)}</span>` : "" }
      ], humanClubs(), { empty: "No human-run clubs. Add GMs under General managers." })}
      <p class="small muted" style="margin-top:10px">A club without a team file keeps last sim's settings and makes no new moves; its coach picks the team.</p>
    </section>
    ${App.online ? `<section class="panel"><div class="panel-h"><h3>Online league</h3><span class="badge good">Online</span></div><p class="small ink2">Every sim is published to the server automatically. Invite GMs and approve club requests on the Online league page.</p><div class="stack"><a class="btn pri" href="#/online">Online league</a><button class="btn" data-a="olPublish">Publish now</button><button class="btn" data-a="importTeams">Import team files manually</button><button class="btn ghost" data-a="simMenu">More sim options…</button></div></section>` : `<section class="panel"><div class="panel-h"><h3>League file</h3></div>
      <p class="small ink2">After every sim, export the league file and share it. GMs can only send team files for the sim number in the file they have.</p>
      <div class="stack"><button class="btn pri" data-a="exportLeague">Export league file</button><button class="btn" data-a="exportSite">Export league website</button><button class="btn ghost" data-a="simMenu">More sim options…</button></div>
      ${App.lastExport ? `<p class="tiny muted" style="margin-top:8px">Last exported ${new Date(App.lastExport).toLocaleString()}${App.lastExportSim != null ? " (sim #" + App.lastExportSim + ")" : ""}.</p>` : ""}
    </section>`}
  </div>
  ${rep ? `<section class="panel" style="margin-top:14px"><div class="panel-h"><h3>Last sim · ${esc(D.fmt(rep.date))}</h3><span class="small muted">${plural(rep.results.length, "result")}</span></div>
    ${rep.results.length ? `<div class="cols c3">${rep.results.slice(0, 24).map(id => { const f = G.fixtures.find(x => x.id === id); return f ? fixtureLine(f) : ""; }).join("")}</div>` : '<div class="empty">No matches were played.</div>'}
    ${rep.notes && rep.notes.length ? `<hr class="sep"><div class="small ink2">${rep.notes.slice(0, 12).map(esc).join("<br>")}</div>` : ""}</section>` : ""}`;
};
A.importTeams = () => { const inp = document.getElementById("file-multi"); inp.value = ""; inp.accept = ".fgmteam,.json,.gz"; inp.onchange = async () => { const files = [...inp.files]; if (!files.length) return; const out = []; for (const f of files) { try { const obj = await readFileSmart(f); out.push(importTeamFile(obj, f.name)); } catch (e) { out.push({ ok: false, file: f.name, msg: "Could not read this file: " + e.message }); } } touch(); render(); showModal(() => ({ title: "<h2>Import results</h2>", size: "narrow", body: `<div class="list">${out.map(r => `<div class="li"><span><b>${esc(r.club || r.file)}</b><br><span class="small ${r.ok ? "muted" : "bad"}">${esc(r.msg)}</span></span><span class="badge ${r.ok ? "good" : "bad"}">${r.ok ? "Imported" : "Rejected"}</span></div>`).join("")}</div>`, foot: `<button class="btn pri" data-a="close">OK</button>` })); }; inp.click(); };

/* ---------- General managers ---------- */
VIEWS.gms = () => {
  const gms = Object.values(G.gms);
  const multi = G.meta.mode === "multi";
  return `<div class="page-h"><div><h1>General managers</h1><div class="sub">Each human GM runs one club. Their PIN protects their team files.</div></div><button class="btn pri" data-a="addGM">Add a GM</button></div>
  <section class="panel"><div class="panel-h"><h3>League mode</h3></div>
    <div class="between"><div><b>${multi ? "Multiplayer" : "Single player"}</b><div class="small muted">${multi ? "GMs send team files; the commissioner imports them and runs the sims. The board never sacks human GMs unless you change that below." : "You play alone and run the sims yourself."}</div></div>
    <button class="btn" data-a="toggleMode">${multi ? "Switch to single player" : "Switch to multiplayer"}</button></div>
    ${multi ? `<div class="form g2" style="margin-top:12px"><label class="f">Commissioner password<span class="h">Needed to open the league file as commissioner.</span><input type="password" id="comm-pw" placeholder="${G.meta.commPwHash ? "•••••• (set — type to change)" : "Not set"}"></label><div style="align-self:end"><button class="btn" data-a="setCommPw">Save password</button></div></div>` : ""}
  </section>
  <section class="panel">${table("gms", [
    { k: "n", t: "GM", f: g => `<b>${esc(g.name)}</b>${g.local ? ' <span class="badge acc">You</span>' : ""}` },
    { k: "c", t: "Club", f: g => g.clubId ? clink(g.clubId) : `<span class="muted">${g.sacked ? "Dismissed" : "No club"}</span>` },
    { k: "j", t: "Since", f: g => g.joined ? esc(D.fmt(g.joined)) : "—" },
    { k: "l", t: "Last team file", f: g => { const s = Object.entries(G.submissions).map(([n, m]) => g.clubId && m[g.clubId] ? +n : -1).filter(n => n >= 0).sort((a, b) => b - a)[0]; return s != null ? "Sim #" + s : '<span class="muted">—</span>'; } },
    { k: "a", t: "", f: g => `<div class="row"><button class="btn sm" data-a="editGM" data-id="${g.id}">Edit</button></div>` }
  ], gms, { empty: "No GMs yet." })}</section>
  <section class="panel"><div class="panel-h"><h3>How to invite a friend</h3></div>
    <ol class="small ink2" style="margin:0;padding-left:18px;line-height:1.7">
      <li class="trp">Add a GM here: name, club and a PIN you tell them privately.</li>
      <li class="trp">Export the league file (Sim center) and send it together with this game's HTML file.</li>
      <li class="trp">They open the HTML file, choose <b>Open league file</b>, pick their club and enter the PIN.</li>
      <li class="trp">They make decisions, press <b>Export team file</b> and send that file back to you.</li>
    </ol></section>`;
};
A.toggleMode = () => { const m = G.meta.mode === "multi" ? "solo" : "multi"; confirmBox(m === "multi" ? "Switch to multiplayer?" : "Switch to single player?", m === "multi" ? "You become the commissioner. Your own club (if any) stays yours — you make its decisions directly here, no team file needed. Set a commissioner password next." : "Other GMs' clubs keep their settings but will be run by their coaches unless you remove the GMs.", "Switch", () => { G.meta.mode = m; if (m === "multi" && G.settings.boardFiring === "solo") G.settings.boardFiring = "never"; if (m === "multi" && App.role === "solo") App.role = "commissioner"; if (m === "solo") App.role = "solo"; App.saveKey = saveKeyFor(); touch(); render(); }); };
A.setCommPw = async () => { const v = document.getElementById("comm-pw").value; if (v.length < 3) { toast("Use at least 3 characters"); return; } G.meta.commPwHash = await sha("comm|" + v); touch(); toast("Commissioner password saved"); rerender(); };
function clubOptions(sel, opt = {}) {
  let h = opt.none ? `<option value="">${opt.none}</option>` : "";
  for (const n of Object.values(G.nations)) { h += `<optgroup label="${esc(n.name)}">`; for (const t of allTiers(n)) for (const did of t.divisions) for (const cid of G.divisions[did].clubIds) { const c = G.clubs[cid]; if (opt.filter && !opt.filter(c)) continue; h += `<option value="${c.id}" ${sel === c.id ? "selected" : ""}>${esc(c.name)}${opt.showDiv ? " · " + esc(G.divisions[did].name) : ""}</option>`; } h += `</optgroup>`; }
  return h;
}
A.addGM = () => showModal(() => ({ title: "<h2>Add a general manager</h2>", size: "narrow",
  body: `<div class="form"><label class="f">Name<input id="gm-n" type="text" maxlength="40" placeholder="e.g. Alex"></label>
    <label class="f">Club<select id="gm-c">${clubOptions(null, { filter: c => !c.human, showDiv: true })}</select><span class="h">Only clubs without a GM are listed.</span></label>
    <label class="f">Role<select id="gm-r">${Object.entries(ROLES).map(([k, l]) => `<option value="${k}" ${(G.settings.role || "gm") === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <label class="f">PIN<input id="gm-p" type="text" maxlength="12" value="${rnd(1000, 9999)}"><span class="h">Tell the GM this PIN privately. They need it to open their club.</span></label></div>`,
  foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="addGMOk">Add GM</button>` }));
A.addGMOk = async () => {
  const n = document.getElementById("gm-n").value.trim(), cid = document.getElementById("gm-c").value, pin = document.getElementById("gm-p").value.trim();
  if (!n || !cid || pin.length < 3) { toast("Name, club and a PIN of 3+ characters are needed"); return; }
  const g = { id: "g" + randomId(6), name: n, clubId: cid, pinHash: await sha("pin|" + pin), joined: G.cal.date, sacked: null, role: document.getElementById("gm-r").value || "gm" };
  G.gms[g.id] = g; assignGM(G.clubs[cid], g);
  if (G.meta.mode !== "multi") { G.meta.mode = "multi"; if (G.settings.boardFiring === "solo") G.settings.boardFiring = "never"; if (App.role === "solo") App.role = "commissioner"; App.saveKey = saveKeyFor(); }
  closeModal(); touch(); render(); toast(`${n} now runs ${G.clubs[cid].name}`);
};
function assignGM(c, g) {
  c.human = g.id; g.clubId = c.id; c.orders = []; c.interventions = []; c.coachRel = Math.max(c.coachRel, 55); c.mreq = [];
  const role = roleOf(g);
  const w = womenOf(c); if (w && !w.human && role !== "manager") { w.human = g.id; w.orders = []; w.interventions = []; }
  if (role !== "gm") { coachArrives(c); c.control = { lineup: "gm", tactics: "gm", training: "gm" }; }
  if (role === "manager") foOf(c);
  if (!g.salary) g.salary = salaryFor(g, c);
  const C = g.career = g.career || { seasons: 0, w: 0, d: 0, l: 0, trophies: [], clubs: [] }; if (!C.clubs.some(x => x.id === c.id && !x.to)) C.clubs.push({ id: c.id, name: c.name, from: G.cal.date, role });
  if (role === "manager") inboxAdd(c.id, "General manager · " + foName(c), "Welcome, " + g.name, `Welcome to ${c.name}, gaffer.\n\nYou coach the team: tactics, line-ups, training and keeping the dressing room together. I run transfers, contracts, staff and the money. Tell me who you want to sign, keep or sell — I'll do my best within the budget, but I answer to the board and so do you.\n\nObjective: ${c.objectives ? c.objectives.label : "progress"}.`, "board");
  else if (role === "gmmgr") inboxAdd(c.id, "Board", "Welcome, " + g.name, `The board welcomes you as General Manager and head coach of ${c.name}.\n\nYou run the club and you coach the team — there is nobody to blame but yourself. Your assistant coach can pick the team or plan training for you under Tactics and Training.\n\nObjective: ${c.objectives ? c.objectives.label : "progress"}.`, "board");
  else inboxAdd(c.id, "Board", "Welcome, " + g.name, `The board welcomes you as General Manager of ${c.name}.\n\nYou run the club; the head coach runs the team. Decide how much you want to interfere under Tactics & coach — coaches don't like being overruled.\n\nObjective: ${c.objectives ? c.objectives.label : "—"}.`, "board");
  addNews({ type: "club", tag: "Club", nat: c.nat, clubs: [c.id], imp: 3, h: `${c.name} appoint ${g.name} as ${role === "manager" ? "manager" : role === "gmmgr" ? "general manager and head coach" : "general manager"}`, body: [`${c.name} have named ${g.name} as their new ${role === "manager" ? "manager" : role === "gmmgr" ? "general manager and head coach" : "general manager"}. The board expects: ${c.objectives ? c.objectives.label.toLowerCase() : "progress"}.`] });
}
let GM_ID = null;
A.editGM = d => { GM_ID = d.id; showModal(gmWindow); };
function gmWindow() {
  const g = G.gms[GM_ID]; if (!g) return null;
  return { title: `<h2>${esc(g.name)}</h2>`, sub: g.clubId ? esc(G.clubs[g.clubId].name) : "No club", size: "narrow",
    body: `<div class="form"><label class="f">Name<input id="gme-n" type="text" value="${esc(g.name)}"></label>
      <label class="f">Club<select id="gme-c">${clubOptions(g.clubId, { none: "— No club —", filter: c => !c.human || c.human === g.id, showDiv: true })}</select><span class="h">Moving a GM takes effect immediately.</span></label>
      <label class="f">Role<select id="gme-r">${Object.entries(ROLES).map(([k, l]) => `<option value="${k}" ${roleOf(g) === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="f">New PIN<input id="gme-p" type="text" maxlength="12" placeholder="Leave empty to keep the current PIN"></label></div>`,
    foot: `<button class="btn bad" data-a="rmGM">Remove GM</button><div class="sp" style="flex:1"></div><button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="saveGM">Save</button>` };
}
A.saveGM = async () => {
  const g = G.gms[GM_ID]; const n = document.getElementById("gme-n").value.trim(); const cid = document.getElementById("gme-c").value; const pin = document.getElementById("gme-p").value.trim();
  const nr = document.getElementById("gme-r").value || "gm"; if (nr !== roleOf(g)) { const c0 = g.clubId ? G.clubs[g.clubId] : null; const wasC = c0 && playerCoaches(c0); g.role = nr; if (c0) { const isC = playerCoaches(c0); if (wasC && !isC) coachLeaves(c0); if (!wasC && isC) { coachArrives(c0); c0.control = { lineup: "gm", tactics: "gm", training: "gm" }; } if (nr === "manager") foOf(c0); } }
  if (n) g.name = n; if (pin) { if (pin.length < 3) { toast("PIN too short"); return; } g.pinHash = await sha("pin|" + pin); }
  if ((cid || null) !== g.clubId) { if (g.clubId) releaseClub(G.clubs[g.clubId]); if (cid) assignGM(G.clubs[cid], g); else g.clubId = null; if (g.local) App.clubId = g.clubId; }
  closeModal(); touch(); render(); toast("Saved");
};
function releaseClub(c) { const wasCoach = playerCoaches(c); const w = womenOf(c); if (w && w.human === c.human) { w.human = null; w.control = { lineup: "coach", tactics: "coach", training: "coach" }; w.orders = []; w.lineup = null; } c.human = null; c.control = { lineup: "coach", tactics: "coach", training: "coach" }; c.orders = []; c.lineup = null;  if (wasCoach) coachLeaves(c); }
A.rmGM = () => { const g = G.gms[GM_ID]; confirmBox("Remove " + esc(g.name) + "?", "Their club returns to AI control. This cannot be undone (you can add them again later).", "Remove", () => { if (g.clubId && G.clubs[g.clubId]) releaseClub(G.clubs[g.clubId]); delete G.gms[g.id]; if (g.local) App.clubId = null; touch(); render(); }, true); };

/* ---------- Editors ---------- */
const ED = { q: "", nat: "", div: "" };
VIEWS.editor = () => {
  const tab = curTab("ed", "players");
  const body = { players: edPlayers, clubs: edClubs, stadiums: edStadiums, leagues: edLeagues, sponsors: edSponsors, staff: edStaffList, rules: edRules }[tab]();
  return `<div class="page-h"><div><h1>Editors</h1><div class="sub">Change anything in the world. Edits are saved with the league and go out in the next league file.</div></div></div>
  ${tabs("ed", [["players", "Players"], ["clubs", "Clubs"], ["stadiums", "Stadiums"], ["leagues", "Leagues & associations"], ["sponsors", "Sponsoring"], ["staff", "Staff"], ["rules", "Rules"]], "players")}${body}`;
};
function edSearchBar(ph, extra = "") { return `<div class="row" style="margin-bottom:12px;flex-wrap:wrap"><input type="text" data-c="edQ" value="${esc(ED.q)}" placeholder="${ph}" style="max-width:260px"><select data-c="edNat" style="max-width:180px"><option value="">All nations</option>${Object.values(G.nations).map(n => `<option value="${n.id}" ${ED.nat === n.id ? "selected" : ""}>${esc(n.name)}</option>`).join("")}</select>${extra}</div>`; }
C.edQ = el => { ED.q = el.value.trim(); rerender(); };
C.edNat = el => { ED.nat = el.value; ED.div = ""; rerender(); };
C.edDiv = el => { ED.div = el.value; rerender(); };
const edMatch = s => !ED.q || stripAccents(s.toLowerCase()).includes(stripAccents(ED.q.toLowerCase()));
function divSelect() { const divs = Object.values(G.divisions).filter(d => !ED.nat || d.nat === ED.nat); return `<select data-c="edDiv" style="max-width:220px"><option value="">All divisions</option><option value="fa" ${ED.div === "fa" ? "selected" : ""}>Free agents</option>${divs.map(d => `<option value="${d.id}" ${ED.div === d.id ? "selected" : ""}>${esc(d.name)}</option>`).join("")}</select>`; }

/* form helpers */
function fIn(id, label, val, opt = {}) { return `<label class="f">${label}<input id="ed-${id}" type="${opt.type || "text"}" value="${esc(val ?? "")}" ${opt.min != null ? `min="${opt.min}"` : ""} ${opt.max != null ? `max="${opt.max}"` : ""} ${opt.step ? `step="${opt.step}"` : ""}>${opt.h ? `<span class="h">${opt.h}</span>` : ""}</label>`; }
function fSel(id, label, val, options, opt = {}) { return `<label class="f">${label}<select id="ed-${id}">${options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val ?? "") ? "selected" : ""}>${esc(l)}</option>`; }).join("")}</select>${opt.h ? `<span class="h">${opt.h}</span>` : ""}</label>`; }
function fChk(id, label, on) { return `<label class="check"><input id="ed-${id}" type="checkbox" ${on ? "checked" : ""}> ${label}</label>`; }
const eV = id => { const el = document.getElementById("ed-" + id); return el ? el.value : null; };
const eN = (id, def = 0) => { const v = parseFloat(eV(id)); return isFinite(v) ? v : def; };
const eC = id => { const el = document.getElementById("ed-" + id); return !!(el && el.checked); };
const natOpts = () => Object.entries(NATIONALITIES).sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([k, n]) => [k, n.name]);
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || "");

/* ----- Players ----- */
function edPlayers() {
  let ps = Object.values(G.players).filter(p => !p.retired);
  if (ED.div === "fa") ps = ps.filter(p => !p.clubId);
  else if (ED.div) { const set = new Set(G.divisions[ED.div].clubIds); ps = ps.filter(p => set.has(p.clubId)); }
  else if (ED.nat) ps = ps.filter(p => p.clubId ? G.clubs[p.clubId].nat === ED.nat : p.nat === ED.nat);
  if (ED.q) ps = ps.filter(p => edMatch(pname(p)) || (p.clubId && edMatch(G.clubs[p.clubId].name)));
  return `${edSearchBar("Search name or club", divSelect() + `<div style="flex:1"></div><button class="btn" data-a="newPlayer">Create player</button>`)}
  <section class="panel">${table("edp", [
    { k: "n", t: "Player", f: p => plink(p), s: p => p.ln },
    { k: "c", t: "Club", f: p => clink(p.clubId), s: p => p.clubId ? G.clubs[p.clubId].name : "" },
    { k: "p", t: "Pos", f: p => posChip(p.pos), s: p => POSITIONS.indexOf(p.pos), asc: 1 },
    { k: "a", t: "Age", cls: "num", f: p => age(p), s: p => age(p) },
    { k: "o", t: "Ovr", cls: "num", f: p => ovrSpan(p.ovr), s: p => p.ovr },
    { k: "t", t: "Pot", cls: "num", f: p => p.pot, s: p => p.pot },
    { k: "e", t: "", f: p => `<button class="btn sm" data-a="editPlayer" data-id="${p.id}">Edit</button>` }
  ], ps, { limit: 80, sort: { k: "o", dir: -1 }, compact: true })}<p class="tiny muted" style="margin-top:6px">${ps.length > 80 ? `Showing 80 of ${ps.length}. Narrow the search to find more.` : plural(ps.length, "player")}</p></section>`;
}
let EP_ID = null;
A.editPlayer = d => { EP_ID = d.id; App.tabs.ep = App.tabs.ep || "basic"; showModal(playerEditor); };
A.newPlayer = () => { const natId = ED.nat || Object.keys(G.nations)[0]; const p = makePlayer({ pos: "CM", age: 22, ovr: 55, pot: 65, nat: natId }); p.squad = null; markDirty(); EP_ID = p.id; App.tabs.ep = "basic"; showModal(playerEditor); toast("New free agent created — edit and save"); };
function playerEditor() {
  const p = G.players[EP_ID]; if (!p) return null;
  const tab = curTab("ep", "basic");
  let body = tabs("ep", [["basic", "Basics"], ["attr", "Attributes"], ["contract", "Club & contract"], ["person", "Personality"]], "basic", true);
  body += `<div id="ep-wrap">`;
  // all tabs rendered, only current visible — so Save reads every field
  const show = t => tab === t ? "" : 'style="display:none"';
  body += `<div ${show("basic")}><div class="form g2">${fIn("fn", "First name", p.fn)}${fIn("ln", "Last name", p.ln)}${fSel("nat", "Nationality", p.nat, natOpts())}${fIn("born", "Date of birth", p.born, { h: "YYYY-MM-DD · age " + age(p) })}${fSel("pos", "Position", p.pos, POSITIONS)}${fSel("foot", "Foot", p.foot, [["R", "Right"], ["L", "Left"], ["B", "Both"]])}${fIn("pot", "Potential", p.pot, { type: "number", min: 1, max: 99, h: "Current overall " + p.ovr + " (from attributes)" })}${fIn("alt", "Other positions", Object.entries(p.alt || {}).map(([k, v]) => k + ":" + v).join(", "), { h: "e.g. RB:0.8, CM:0.7 (1 = natural)" })}</div>
    <div class="form g3" style="margin-top:12px">${fIn("cond", "Condition", Math.round(p.cond), { type: "number", min: 0, max: 100 })}${fIn("morale", "Morale", Math.round(p.morale), { type: "number", min: 0, max: 100 })}${fIn("susp", "Suspension (games)", p.susp || 0, { type: "number", min: 0, max: 20 })}</div>
    <div class="row" style="margin-top:12px;gap:18px">${p.inj ? fChk("heal", `Heal injury (${esc(p.inj.type)})`, false) : ""}${fChk("wantsOut", "Wants to leave", p.wantsOut)}${fChk("listed", "Transfer-listed", p.listed)}</div></div>`;
  body += `<div ${show("attr")}>${[["Technical", ATTR_TECH], ["Mental", ATTR_MENT], ["Physical", ATTR_PHYS], ["Goalkeeping", ATTR_GK]].map(([g, list]) => `<h3 style="margin:10px 0 6px">${g}</h3><div class="form g4">${list.map(k => fIn("a-" + k, ATTR_LABEL[k], Math.round(p.a[k]), { type: "number", min: 1, max: 99 })).join("")}</div>`).join("")}
    <div class="row" style="margin-top:12px"><span class="small muted">Quick set:</span><input id="ed-target" type="number" min="20" max="99" value="${p.ovr}" style="width:80px"><button class="btn sm" data-a="epScale">Scale attributes to this overall</button></div></div>`;
  const con = p.con || {};
  body += `<div ${show("contract")}><div class="form g2">${`<label class="f">Club<select id="ed-club">${clubOptions(p.clubId, { none: "— Free agent —", showDiv: true })}</select></label>`}${fSel("squad", "Squad", p.squad || "first", [["first", "First team"], ["res", "Reserves"], ["u21", "U21"], ["u18", "U18"]])}${fIn("wage", "Wage (per week)", con.wage || wageFor(p.ovr, 50), { type: "number", min: 0, step: 50 })}${fIn("until", "Contract until (season end)", con.until || G.cal.season + 2, { type: "number", min: G.cal.season, max: G.cal.season + 8, h: "Ends 30 June of the year after this season starts" })}${fSel("status", "Squad status", con.status || "rotation", Object.entries(STATUS_LABEL))}${fIn("rel", "Release clause (0 = none)", con.rel || 0, { type: "number", min: 0, step: 100000 })}</div>
    <p class="small muted" style="margin-top:10px">Market value now: ${fmtMoney(playerValue(p))}. ${p.loan ? "Currently on loan — moving him ends the loan." : ""}</p></div>`;
  const per = p.per || {};
  const PL = { prof: "Professionalism", amb: "Ambition", loy: "Loyalty", temp: "Temperament", cons: "Consistency", inj: "Injury proneness", adapt: "Adaptability" };
  body += `<div ${show("person")}><div class="form g3">${Object.keys(PL).map(k => fIn("per-" + k, PL[k], Math.round(per[k] || 50), { type: "number", min: 1, max: 99 })).join("")}${fIn("kids", "Future sons", p.kidsLeft || 0, { type: "number", min: 0, max: 4, h: "Sons born later may join his club's academy" })}</div></div>`;
  body += `</div>`;
  return { title: `<h2>Edit ${esc(pname(p))}</h2>`, sub: `${p.pos} · ${p.ovr} overall · ${p.clubId ? esc(G.clubs[p.clubId].name) : "Free agent"}`, size: "wide", body,
    foot: `<button class="btn bad" data-a="epRetire">Retire</button><button class="btn bad" data-a="epDelete">Delete</button><div style="flex:1"></div><button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="epSave">Save</button>` };
}
A.epScale = () => { const p = G.players[EP_ID]; const t = clamp(eN("target", p.ovr), 20, 99); const d = t - p.ovr; for (const k of ATTR_ALL) { const el = document.getElementById("ed-a-" + k); if (el) el.value = clamp(Math.round(+el.value + d), 1, 99); } toast("Attributes shifted by " + (d >= 0 ? "+" : "") + d + " — save to apply"); };
A.epSave = () => {
  const p = G.players[EP_ID];
  p.fn = eV("fn").trim() || p.fn; p.ln = eV("ln").trim() || p.ln; p.nat = eV("nat");
  if (isDate(eV("born"))) p.born = eV("born");
  p.pos = eV("pos"); p.foot = eV("foot");
  const alt = {}; for (const part of (eV("alt") || "").split(",")) { const m = part.trim().match(/^([A-Z]{2})\s*[:=]\s*([\d.]+)$/i); if (m && POSITIONS.includes(m[1].toUpperCase()) && m[1].toUpperCase() !== p.pos) alt[m[1].toUpperCase()] = clamp(+m[2], .3, 1); } p.alt = alt;
  for (const k of ATTR_ALL) p.a[k] = clamp(eN("a-" + k, p.a[k]), 1, 99);
  refreshOvr(p); p.pot = clamp(Math.max(p.ovr, Math.round(eN("pot", p.pot))), 1, 99);
  p.cond = clamp(eN("cond", p.cond), 0, 100); p.morale = clamp(eN("morale", p.morale), 0, 100); p.susp = clamp(Math.round(eN("susp", 0)), 0, 20);
  if (eC("heal")) p.inj = null; p.wantsOut = eC("wantsOut"); p.listed = eC("listed");
  for (const k of ["prof", "amb", "loy", "temp", "cons", "inj", "adapt"]) p.per[k] = clamp(eN("per-" + k, p.per[k]), 1, 99);
  p.kidsLeft = clamp(Math.round(eN("kids", 0)), 0, 4);
  const cid = eV("club") || null;
  if (cid !== p.clubId) { if (p.loan) p.loan = null; for (const c of Object.values(G.clubs)) if (c.lineup) { c.lineup.xi = c.lineup.xi.map(x => x === p.id ? null : x); c.lineup.bench = (c.lineup.bench || []).filter(x => x !== p.id); } setPlayerClub(p, cid, cid ? eV("squad") : null); }
  else if (cid) { p.squad = eV("squad"); markDirty(); }
  if (p.clubId) p.con = { ...(p.con || {}), wage: Math.max(0, Math.round(eN("wage", 0))), until: Math.round(eN("until", G.cal.season + 1)), status: eV("status"), rel: Math.max(0, Math.round(eN("rel", 0))), bonusGoal: (p.con && p.con.bonusGoal) || 0, signed: (p.con && p.con.signed) || G.cal.season };
  else p.con = null;
  p.value = valueTarget(p); PR_CACHE = new Map();
  touch(); refreshModal(); rerender(); toast("Player saved");
};
A.epRetire = () => { const p = G.players[EP_ID]; confirmBox("Retire " + esc(pname(p)) + "?", "He retires immediately and moves to the history books. He may later become a coach.", "Retire", () => { retirePlayer(p); markDirty(); touch(); rerender(); toast("Retired"); }, true); };
A.epDelete = () => { const p = G.players[EP_ID]; confirmBox("Delete " + esc(pname(p)) + "?", "He disappears from the world completely, including statistics. Use Retire to keep his history.", "Delete", () => { deletePlayer(p); touch(); rerender(); toast("Deleted"); }, true); };
function deletePlayer(p) {
  for (const c of Object.values(G.clubs)) { if (c.lineup) { c.lineup.xi = c.lineup.xi.map(x => x === p.id ? null : x); c.lineup.bench = (c.lineup.bench || []).filter(x => x !== p.id); } if (c.shortlist) c.shortlist = c.shortlist.filter(x => x !== p.id); c.orders = c.orders.filter(o => o.pid !== p.id); }
  for (const id in G.offers) if (G.offers[id].pid === p.id) delete G.offers[id];
  delete G.players[p.id]; markDirty();
}

/* ----- Clubs ----- */
function edClubs() {
  let cs = Object.values(G.clubs);
  if (ED.nat) cs = cs.filter(c => c.nat === ED.nat);
  if (ED.q) cs = cs.filter(c => edMatch(c.name) || edMatch(c.city));
  return `${edSearchBar("Search club or city")}
  <section class="panel">${table("edc", [
    { k: "n", t: "Club", f: c => clink(c), s: c => c.name, asc: 1 },
    { k: "d", t: "Division", f: c => esc(divOf(c).name), s: c => divOf(c).tier * 100 + (divOf(c).group ? divOf(c).group.charCodeAt(0) : 0), asc: 1 },
    { k: "r", t: "Reputation", cls: "num", f: c => c.rep, s: c => c.rep },
    { k: "f", t: "Fans", cls: "num", f: c => c.fans.toLocaleString("en-GB"), s: c => c.fans },
    { k: "m", t: "Cash", cls: "num", f: c => fmtMoney(c.cash), s: c => c.cash },
    { k: "g", t: "Run by", f: c => c.human ? `<span class="badge info">${esc(G.gms[c.human] ? G.gms[c.human].name : "GM")}</span>` : '<span class="muted small">AI</span>' },
    { k: "e", t: "", f: c => `<button class="btn sm" data-a="editClub" data-id="${c.id}">Edit</button>` }
  ], cs, { limit: 120, sort: { k: "d", dir: 1 }, compact: true })}</section>`;
}
let EC_ID = null;
A.editClub = d => { EC_ID = d.id; showModal(clubEditor); };
function clubEditor() {
  const c = G.clubs[EC_ID]; if (!c) return null;
  return { title: `<h2>Edit ${esc(c.name)}</h2>`, sub: esc(divOf(c).name), size: "wide",
    body: `<div class="form g3">${fIn("name", "Name", c.name)}${fIn("short", "Short name (3 letters)", c.short)}${fIn("city", "City", c.city)}
      <label class="f">Colours<div class="row"><input id="ed-col0" type="color" value="${c.colors[0]}" style="width:56px;height:34px;padding:2px"><input id="ed-col1" type="color" value="${c.colors[1]}" style="width:56px;height:34px;padding:2px">${crest(c, 30)}</div></label>
      ${fIn("founded", "Founded", c.founded, { type: "number", min: 1850, max: G.cal.season })}${fIn("rep", "Reputation", c.rep, { type: "number", min: 1, max: 99, h: "Drives finances, attraction of players and sponsors" })}</div>
      <h3 style="margin:16px 0 6px">Support & pressure</h3>
      <div class="form g4">${fIn("fans", "Fan base", c.fans, { type: "number", min: 100, step: 100 })}${fIn("mood", "Fan mood", Math.round(c.mood), { type: "number", min: 0, max: 100 })}${fIn("board", "Board confidence", Math.round(c.board), { type: "number", min: 0, max: 100 })}${fIn("media", "Media opinion", Math.round(c.media), { type: "number", min: 0, max: 100 })}</div>
      <h3 style="margin:16px 0 6px">Money</h3>
      <div class="form g4">${fIn("cash", "Bank balance", Math.round(c.cash), { type: "number", step: 10000 })}${fIn("bt", "Transfer budget", c.budget.transfer, { type: "number", min: 0, step: 10000 })}${fIn("bw", "Wage budget (per week)", c.budget.wage, { type: "number", min: 0, step: 500 })}${fIn("by", "Youth budget (per season)", c.budget.youth, { type: "number", min: 0, step: 5000 })}</div>
      <h3 style="margin:16px 0 6px">Facilities & coach</h3>
      <div class="form g4">${fIn("ft", "Training ground (1–10)", c.fac.train, { type: "number", min: 1, max: 10 })}${fIn("fy", "Academy (1–10)", c.fac.youth, { type: "number", min: 1, max: 10 })}${fIn("rel", "Coach relationship", Math.round(c.coachRel), { type: "number", min: 0, max: 100 })}${fSel("obj", "Board objective", c.objectives ? c.objectives.type : "tophalf", [["title", "Win the league"], ["promotion", "Win promotion"], ["top", "Top third"], ["tophalf", "Top half"], ["survive", "Avoid relegation"]])}</div>
      <h3 style="margin:16px 0 6px">Ownership</h3>
      <div class="form g3">${fSel("own", "Type", ownerOf(c).type, Object.entries(OWNER_TYPES).map(([k, v]) => [k, v.label]))}${fIn("ownn", "Owner name", ownerOf(c).name)}${fIn("ownw", "Owner wealth (1–100)", ownerOf(c).wealth, { type: "number", min: 1, max: 100 })}</div>
      <p class="small muted" style="margin-top:12px">Stadium: ${esc(G.stadiums[c.stadiumId].name)} — edit it under Stadiums. Division changes: Leagues & associations.</p>`,
    foot: `<button class="btn ghost" data-a="editIdentity" data-id="${c.id}">Crest & kits…</button><div style="flex:1"></div><button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="ecSave">Save</button>` };
}
A.ecSave = () => {
  const c = G.clubs[EC_ID];
  c.name = eV("name").trim() || c.name; c.short = (eV("short").trim().toUpperCase() || c.short).slice(0, 4); c.city = eV("city").trim() || c.city;
  c.colors = [eV("col0"), eV("col1")]; c.founded = Math.round(eN("founded", c.founded)); c.rep = clamp(Math.round(eN("rep", c.rep)), 1, 99);
  c.fans = Math.max(100, Math.round(eN("fans", c.fans))); c.mood = clamp(eN("mood", c.mood), 0, 100); c.board = clamp(eN("board", c.board), 0, 100); c.media = clamp(eN("media", c.media), 0, 100);
  c.cash = Math.round(eN("cash", c.cash)); c.budget.transfer = Math.max(0, Math.round(eN("bt"))); c.budget.wage = Math.max(0, Math.round(eN("bw"))); c.budget.youth = Math.max(0, Math.round(eN("by")));
  { const o = ownerOf(c); const nt = eV("own"); if (nt !== o.type) makeOwner(c, nt); c.owner.name = eV("ownn").trim() || c.owner.name; c.owner.wealth = clamp(Math.round(eN("ownw", c.owner.wealth)), 1, 100); }
  c.fac.train = clamp(Math.round(eN("ft", c.fac.train)), 1, 10); c.fac.youth = clamp(Math.round(eN("fy", c.fac.youth)), 1, 10); c.coachRel = clamp(eN("rel", c.coachRel), 0, 100);
  const ot = eV("obj"); if (!c.objectives || c.objectives.type !== ot) { const d = divOf(c); const n = d.clubIds.length; const tier = G.nations[c.nat].tiers[d.tier]; const target = { title: 1, promotion: tier.promo || 2, top: Math.ceil(n * .3), tophalf: Math.ceil(n / 2), survive: n - (tier.releg || 0) }[ot]; c.objectives = { ...(c.objectives || {}), type: ot, target, label: { title: "Win the league", promotion: "Win promotion", top: "Finish in the top " + target, tophalf: "Finish in the top half", survive: "Avoid relegation" }[ot] }; }
  touch(); refreshModal(); rerender(); toast("Club saved");
};

/* ----- Stadiums ----- */
function edStadiums() {
  let cs = Object.values(G.clubs); if (ED.nat) cs = cs.filter(c => c.nat === ED.nat);
  if (ED.q) cs = cs.filter(c => edMatch(c.name) || edMatch(G.stadiums[c.stadiumId].name));
  return `${edSearchBar("Search stadium or club")}
  <section class="panel">${table("eds", [
    { k: "n", t: "Stadium", f: c => esc(G.stadiums[c.stadiumId].name), s: c => G.stadiums[c.stadiumId].name, asc: 1 },
    { k: "c", t: "Club", f: c => clink(c), s: c => c.name, asc: 1 },
    { k: "k", t: "Capacity", cls: "num", f: c => capacityOf(G.stadiums[c.stadiumId]).toLocaleString("en-GB"), s: c => capacityOf(G.stadiums[c.stadiumId]) },
    { k: "p", t: "Pitch", cls: "num", f: c => G.stadiums[c.stadiumId].pitch, s: c => G.stadiums[c.stadiumId].pitch },
    { k: "e", t: "", f: c => `<button class="btn sm" data-a="editStadium" data-id="${c.stadiumId}">Edit</button>` }
  ], cs, { limit: 120, sort: { k: "k", dir: -1 }, compact: true })}</section>`;
}
let ES_ID = null;
A.editStadium = d => { ES_ID = d.id; showModal(stadiumEditor); };
function stadiumEditor() {
  const st = G.stadiums[ES_ID]; if (!st) return null; const c = G.clubs[st.clubId];
  return { title: `<h2>Edit ${esc(st.name)}</h2>`, sub: c ? esc(c.name) : "", size: "wide",
    body: `<div class="form g4">${fIn("name", "Name", st.name)}${fIn("city", "City", st.city)}${fIn("built", "Built", st.built, { type: "number", min: 1850, max: G.cal.season })}${fIn("pitch", "Pitch condition", st.pitch, { type: "number", min: 1, max: 99 })}</div>
      <h3 style="margin:16px 0 6px">Stands</h3>
      <div class="tw"><table class="t compact"><thead><tr><th>Name</th><th class="num">Seats</th><th class="num">Standing</th><th class="num">VIP boxes</th><th>Roof</th><th></th></tr></thead><tbody>
      ${st.stands.map((s, i) => `<tr><td><input id="ed-sn${i}" type="text" value="${esc(s.name)}"></td><td><input id="ed-ss${i}" type="number" min="0" step="100" value="${s.seats}"></td><td><input id="ed-sd${i}" type="number" min="0" step="100" value="${s.standing}"></td><td><input id="ed-sv${i}" type="number" min="0" value="${s.vip || 0}"></td><td><input id="ed-sr${i}" type="checkbox" ${s.roof ? "checked" : ""}></td><td>${st.stands.length > 1 ? `<button class="btn sm ghost" data-a="rmStand" data-i="${i}">Remove</button>` : ""}</td></tr>`).join("")}
      </tbody></table></div><button class="btn sm" style="margin-top:8px" data-a="addStand">Add a stand</button>
      ${c ? `<h3 style="margin:16px 0 6px">Ticket prices (${CUR()})</h3><div class="form g3">${fIn("ts", "Standing", c.ticket.standing, { type: "number", min: 0 })}${fIn("tt", "Seated", c.ticket.seated, { type: "number", min: 0 })}${fIn("tv", "VIP seat", c.ticket.vip, { type: "number", min: 0 })}</div>` : ""}`,
    foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="esSave">Save</button>` };
}
function esCollect(st) { st.stands.forEach((s, i) => { s.name = eV("sn" + i) || s.name; s.seats = Math.max(0, Math.round(eN("ss" + i, s.seats))); s.standing = Math.max(0, Math.round(eN("sd" + i, s.standing))); s.vip = Math.max(0, Math.round(eN("sv" + i, s.vip || 0))); s.roof = eC("sr" + i); }); }
A.addStand = () => { const st = G.stadiums[ES_ID]; esCollect(st); st.stands.push({ name: "New stand", seats: 1000, standing: 0, roof: false, vip: 0 }); refreshModal(); };
A.rmStand = d => { const st = G.stadiums[ES_ID]; esCollect(st); st.stands.splice(+d.i, 1); refreshModal(); };
A.esSave = () => {
  const st = G.stadiums[ES_ID]; esCollect(st);
  st.name = eV("name").trim() || st.name; st.city = eV("city").trim() || st.city; st.built = Math.round(eN("built", st.built)); st.pitch = clamp(Math.round(eN("pitch", st.pitch)), 1, 99);
  const c = G.clubs[st.clubId]; if (c) { c.ticket.standing = Math.max(0, Math.round(eN("ts", c.ticket.standing))); c.ticket.seated = Math.max(0, Math.round(eN("tt", c.ticket.seated))); c.ticket.vip = Math.max(0, Math.round(eN("tv", c.ticket.vip))); }
  touch(); refreshModal(); rerender(); toast("Stadium saved");
};

/* ----- Leagues & associations ----- */
function edLeagues() {
  const nats = Object.values(G.nations).filter(n => !ED.nat || n.id === ED.nat);
  const leagueStarted = G.fixtures.some(f => f.comp === "L" && f.played);
  return `${edSearchBar("")}
  ${nats.map(n => `<section class="panel"><div class="panel-h"><h2>${flagSvg(n.id)} ${esc(n.name)}</h2><button class="btn sm" data-a="editNation" data-id="${n.id}">Edit association</button></div>
    <div class="small muted" style="margin-bottom:8px">Newspaper: ${esc(n.paper)} · Cup: ${esc(n.cupName)} (top ${n.cupTiers} tiers)</div>
    ${table("edl-" + n.id, [
      { k: "t", t: "Tier", cls: "num", f: r => (r.d.g === "f" ? "W" : "") + (r.ti + 1) },
      { k: "n", t: "Division", f: r => esc(r.d.name) },
      { k: "c", t: "Clubs", cls: "num", f: r => r.d.clubIds.length },
      { k: "r", t: "Reputation", cls: "num", f: r => r.d.rep },
      { k: "p", t: "Promoted", cls: "num", f: r => r.ti > 0 ? r.t.promo : "—" },
      { k: "l", t: "Relegated", cls: "num", f: r => r.t.releg || "—" },
      { k: "e", t: "", f: r => `<button class="btn sm" data-a="editDiv" data-id="${r.d.id}">Edit</button>` }
    ], allTiers(n).flatMap(t => t.divisions.map(id => ({ t, ti: G.divisions[id].tier, d: G.divisions[id] }))), { compact: true })}</section>`).join("")}
  <section class="panel"><div class="panel-h"><h3>Swap two clubs between divisions</h3><span class="small muted">${leagueStarted ? "Only before the first league match of a season" : "Available now"}</span></div>
    <p class="small ink2">Moves club A into club B's division and B into A's. Their fixtures are swapped too, so the schedule stays intact.</p>
    <div class="form g3"><label class="f">Club A<select id="ed-swa">${clubOptions(null, { showDiv: true })}</select></label><label class="f">Club B<select id="ed-swb">${clubOptions(null, { showDiv: true })}</select></label><div style="align-self:end"><button class="btn" data-a="swapClubs" ${leagueStarted ? "disabled" : ""}>Swap</button></div></div></section>`;
}
let EN_ID = null, EDV_ID = null;
A.editNation = d => { EN_ID = d.id; showModal(() => { const n = G.nations[EN_ID]; return { title: `<h2>${flagSvg(n.id)} ${esc(n.name)} association</h2>`, size: "narrow",
  body: `<div class="form">${fIn("paper", "Newspaper name", n.paper, { h: "Masthead of this nation's newspaper" })}${fIn("cup", "Cup name", n.cupName)}${fSel("ct", "Tiers that enter the cup", n.cupTiers, n.tiers.map((t, i) => [i + 1, "Top " + (i + 1) + " (" + t.name + ")"]), { h: "Takes effect next season" })}${fChk("winter", "Winter break (late December to mid-January)", n.winter)}</div>
    <h3 style="margin:14px 0 6px">Promotion places per division</h3><div class="form g2">${n.tiers.slice(1).map((t, i) => fIn("pr" + (i + 1), esc(t.name) + (t.divisions.length > 1 ? ` (×${t.divisions.length})` : ""), t.promo, { type: "number", min: 0, max: 6 })).join("")}</div>
    <p class="tiny muted" style="margin-top:8px">Relegation places follow automatically. Changes apply at the end of the current season.</p>`,
  foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="enSave">Save</button>` }; }); };
A.enSave = () => { const n = G.nations[EN_ID]; n.paper = eV("paper").trim() || n.paper; n.cupName = eV("cup").trim() || n.cupName; n.cupTiers = clamp(Math.round(eN("ct", n.cupTiers)), 1, n.tiers.length); n.winter = eC("winter");
  n.tiers.forEach((t, i) => { if (i > 0) t.promo = clamp(Math.round(eN("pr" + i, t.promo)), 0, 6); }); n.tiers.forEach((t, ti) => { const below = n.tiers[ti + 1]; t.releg = below ? below.promo * below.divisions.length : 0; });
  touch(); closeModal(); rerender(); toast("Association saved"); };
A.editDiv = d => { EDV_ID = d.id; showModal(() => { const dv = G.divisions[EDV_ID]; const n = G.nations[dv.nat]; const t = tierOf(dv); return { title: `<h2>Edit ${esc(dv.name)}</h2>`, size: "narrow",
  body: `<div class="form">${fIn("dn", "Division name", dv.name)}${fIn("dr", "Reputation", dv.rep, { type: "number", min: 1, max: 99, h: "Sets TV money and how attractive the league is to players" })}${t.divisions.length === 1 ? fIn("tn", "Tier name", t.name) : ""}</div>`,
  foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="edvSave">Save</button>` }; }); };
A.edvSave = () => { const dv = G.divisions[EDV_ID]; dv.name = eV("dn").trim() || dv.name; dv.rep = clamp(Math.round(eN("dr", dv.rep)), 1, 99); const t = G.nations[dv.nat].tiers[dv.tier]; if (eV("tn")) t.name = eV("tn").trim(); t.rep = dv.rep; touch(); closeModal(); rerender(); toast("Division saved"); };
A.swapClubs = () => {
  const a = G.clubs[eV("swa")], b = G.clubs[eV("swb")]; if (!a || !b || a === b) { toast("Pick two different clubs"); return; }
  if (a.divId === b.divId) { toast("They are already in the same division"); return; }
  confirmBox("Swap these clubs?", `${esc(a.name)} → ${esc(divOf(b).name)}<br>${esc(b.name)} → ${esc(divOf(a).name)}`, "Swap", () => {
    const da = divOf(a), db = divOf(b);
    da.clubIds = da.clubIds.map(x => x === a.id ? b.id : x); db.clubIds = db.clubIds.map(x => x === b.id ? a.id : x);
    [a.divId, b.divId] = [b.divId, a.divId];
    for (const f of G.fixtures) if (f.comp === "L" && !f.played) { if (f.h === a.id) f.h = b.id; else if (f.h === b.id) f.h = a.id; if (f.a === a.id) f.a = b.id; else if (f.a === b.id) f.a = a.id; }
    setObjectives(a); setObjectives(b); touch(); rerender(); toast("Swapped");
  });
};

/* ----- Sponsoring ----- */
function edSponsors() {
  const view = curTab("eds2", "deals");
  let body = "";
  if (view === "companies") {
    let sp = Object.values(G.sponsors); if (ED.nat) sp = sp.filter(s => s.nat === ED.nat || !s.nat); if (ED.q) sp = sp.filter(s => edMatch(s.name));
    body = `<section class="panel"><div class="panel-h"><h3>Companies</h3><button class="btn sm" data-a="editSponsorCo" data-id="">Add company</button></div>${table("edsc", [
      { k: "n", t: "Company", f: s => esc(s.name), s: s => s.name, asc: 1 },
      { k: "i", t: "Industry", f: s => esc(s.ind), s: s => s.ind, asc: 1 },
      { k: "c", t: "Country", f: s => s.nat ? esc(G.nations[s.nat].name) : "Global", s: s => s.nat || "" },
      { k: "t", t: "Size", cls: "num", f: s => "★".repeat(s.tier), s: s => s.tier },
      { k: "d", t: "Deals", cls: "num", f: s => Object.values(G.scontracts).filter(x => x.spId === s.id && x.until >= G.cal.season).length, s: s => Object.values(G.scontracts).filter(x => x.spId === s.id).length },
      { k: "e", t: "", f: s => `<button class="btn sm" data-a="editSponsorCo" data-id="${s.id}">Edit</button>` }
    ], sp, { limit: 150, sort: { k: "t", dir: -1 }, compact: true })}</section>`;
  } else {
    let cs = Object.values(G.clubs); if (ED.nat) cs = cs.filter(c => c.nat === ED.nat); if (ED.q) cs = cs.filter(c => edMatch(c.name));
    const deals = Object.values(G.scontracts).filter(x => x.until >= G.cal.season && cs.some(c => c.id === x.clubId));
    const typeL = { shirt: "Shirt", kit: "Kit", boards: "Boards", stadium: "Stadium name", sleeve: "Sleeve", training: "Training kit", partner: "Partner" };
    body = `<section class="panel"><div class="panel-h"><h3>Sponsorship deals</h3><button class="btn sm" data-a="editDeal" data-id="">Add deal</button></div>${table("edsd", [
      { k: "c", t: "Club", f: x => clink(x.clubId), s: x => G.clubs[x.clubId].name, asc: 1 },
      { k: "t", t: "Type", f: x => typeL[x.type] || x.type, s: x => x.type, asc: 1 },
      { k: "n", t: "Sponsor", f: x => esc(G.sponsors[x.spId] ? G.sponsors[x.spId].name : "?"), s: x => G.sponsors[x.spId] ? G.sponsors[x.spId].name : "" },
      { k: "a", t: "Per season", cls: "num", f: x => fmtMoney(x.amount), s: x => x.amount },
      { k: "u", t: "Until", cls: "num", f: x => seasonLabel(x.until), s: x => x.until },
      { k: "e", t: "", f: x => `<button class="btn sm" data-a="editDeal" data-id="${x.id}">Edit</button>` }
    ], deals, { limit: 150, sort: { k: "a", dir: -1 }, compact: true })}</section>`;
  }
  return edSearchBar("Search") + btnGroup("eds2", [["deals", "Deals"], ["companies", "Companies"]], view) + `<div style="height:12px"></div>` + body;
}
let ESP_ID = null, EDL_ID = null;
const SP_INDUSTRIES = () => [...new Set(INDUSTRY.map(i => i.k).concat(["kit", "local"]))];
A.editSponsorCo = d => { ESP_ID = d.id || null; showModal(() => { const s = ESP_ID ? G.sponsors[ESP_ID] : { name: "", ind: SP_INDUSTRIES()[0], nat: ED.nat || Object.keys(G.nations)[0], tier: 3 }; return { title: `<h2>${ESP_ID ? "Edit " + esc(s.name) : "New sponsor company"}</h2>`, size: "narrow",
  body: `<div class="form">${fIn("sn", "Name", s.name)}${fSel("si", "Industry", s.ind, SP_INDUSTRIES())}${fSel("sc", "Country", s.nat || "", [["", "Global"]].concat(Object.values(G.nations).map(n => [n.id, n.name])))}${fSel("st", "Size", s.tier, [[1, "★ Local"], [2, "★★ Regional"], [3, "★★★ National"], [4, "★★★★ Major"], [5, "★★★★★ Global brand"]], { h: "Bigger companies sponsor bigger clubs" })}${fChk("sk", "Kit supplier (makes shirts)", s.kit)}</div>`,
  foot: `${ESP_ID ? '<button class="btn bad" data-a="rmSponsorCo">Delete</button><div style="flex:1"></div>' : ""}<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="spCoSave">Save</button>` }; }); };
A.spCoSave = () => { const name = eV("sn").trim(); if (!name) { toast("Enter a name"); return; } let s = ESP_ID ? G.sponsors[ESP_ID] : null; if (!s) { s = { id: nid("sp") }; G.sponsors[s.id] = s; } Object.assign(s, { name, ind: eV("si"), nat: eV("sc") || null, tier: +eV("st"), kit: eC("sk") }); touch(); closeModal(); rerender(); toast("Saved"); };
A.rmSponsorCo = () => { const s = G.sponsors[ESP_ID]; const used = Object.values(G.scontracts).some(x => x.spId === s.id && x.until >= G.cal.season); if (used) { toast("This company has running deals — end them first"); return; } delete G.sponsors[s.id]; for (const c of Object.values(G.clubs)) c.sponsorOffers = c.sponsorOffers.filter(o => o.spId !== s.id); touch(); closeModal(); rerender(); };
A.editDeal = d => { EDL_ID = d.id || null; showModal(() => { const x = EDL_ID ? G.scontracts[EDL_ID] : null; const cid = x ? x.clubId : null; const spOpts = Object.values(G.sponsors).sort((a, b) => a.name.localeCompare(b.name)).map(s => [s.id, s.name + (s.nat ? "" : " (global)")]);
  return { title: `<h2>${x ? "Edit deal" : "New sponsorship deal"}</h2>`, size: "narrow",
  body: `<div class="form"><label class="f">Club<select id="ed-dc" ${x ? "disabled" : ""}>${clubOptions(cid)}</select></label>${fSel("dt", "Type", x ? x.type : "shirt", [["shirt", "Shirt sponsor"], ["kit", "Kit supplier"], ["boards", "Perimeter boards"], ["stadium", "Stadium naming"], ["sleeve", "Sleeve sponsor"], ["training", "Training kit"], ["partner", "Official partner"]], { h: "A club has one deal per type; a new one replaces the old" })}${fSel("ds", "Sponsor", x ? x.spId : spOpts[0][0], spOpts)}${fIn("da", "Amount per season", x ? x.amount : 500000, { type: "number", min: 0, step: 10000 })}${fIn("du", "Runs until (season)", x ? x.until : G.cal.season + 1, { type: "number", min: G.cal.season, max: G.cal.season + 10, h: seasonLabel(G.cal.season) + " = " + G.cal.season })}</div>`,
  foot: `${x ? '<button class="btn bad" data-a="rmDeal">End deal</button><div style="flex:1"></div>' : ""}<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="dealSave">Save</button>` }; }); };
A.dealSave = () => { const amount = Math.max(0, Math.round(eN("da"))); const until = Math.round(eN("du", G.cal.season)); const type = eV("dt"); const spId = eV("ds");
  if (EDL_ID) { const x = G.scontracts[EDL_ID]; if (type !== x.type) for (const k in G.scontracts) { const y = G.scontracts[k]; if (y.clubId === x.clubId && y.type === type && y.id !== x.id) delete G.scontracts[k]; } Object.assign(x, { type, spId, amount, until }); }
  else { const c = G.clubs[eV("dc")]; signSponsor(c, { spId, type, amount, years: Math.max(1, until - G.cal.season + 1) }); c.sponsorOffers = c.sponsorOffers.filter(o => o.type !== type); }
  touch(); closeModal(); rerender(); toast("Deal saved"); };
A.rmDeal = () => { delete G.scontracts[EDL_ID]; touch(); closeModal(); rerender(); toast("Deal ended"); };

/* ----- Staff ----- */
function edStaffList() {
  let ss = Object.values(G.staff).filter(s => !s.retired);
  if (ED.div === "fa") ss = ss.filter(s => !s.clubId); else if (ED.div) { const set = new Set(G.divisions[ED.div].clubIds); ss = ss.filter(s => set.has(s.clubId)); } else if (ED.nat) ss = ss.filter(s => s.clubId ? G.clubs[s.clubId].nat === ED.nat : s.nat === ED.nat);
  if (ED.q) ss = ss.filter(s => edMatch(sname(s)) || (s.clubId && edMatch(G.clubs[s.clubId].name)) || edMatch(s.role));
  return `${edSearchBar("Search name, club or role", divSelect() + `<div style="flex:1"></div><button class="btn" data-a="newStaff">Create staff member</button>`)}
  <section class="panel">${table("edst", [
    { k: "n", t: "Name", f: s => slink(s) + (s.exPlayerId ? ' <span class="badge">Ex-player</span>' : ""), s: s => s.ln },
    { k: "r", t: "Role", f: s => esc(s.role), s: s => STAFF_ROLES.indexOf(s.role), asc: 1 },
    { k: "c", t: "Club", f: s => clink(s.clubId, { fallback: "Unemployed" }), s: s => s.clubId ? G.clubs[s.clubId].name : "" },
    { k: "q", t: "Rating", cls: "num", f: s => Math.round(staffRating(s)), s: s => staffRating(s) },
    { k: "p", t: "Personality", f: s => esc(s.per), s: s => s.per },
    { k: "e", t: "", f: s => `<button class="btn sm" data-a="editStaff" data-id="${s.id}">Edit</button>` }
  ], ss, { limit: 80, sort: { k: "q", dir: -1 }, compact: true })}</section>`;
}
let EST_ID = null;
A.editStaff = d => { EST_ID = d.id; showModal(staffEditor); };
A.newStaff = () => { const s = makeStaff({ nat: ED.nat || Object.keys(G.nations)[0], role: "Assistant coach", q: 50 }); markDirty(); EST_ID = s.id; showModal(staffEditor); toast("New staff member created — edit and save"); };
function staffEditor() {
  const s = G.staff[EST_ID]; if (!s) return null;
  return { title: `<h2>Edit ${esc(sname(s))}</h2>`, sub: `${esc(s.role)} · ${s.clubId ? esc(G.clubs[s.clubId].name) : "Unemployed"}`, size: "wide",
    body: `<div class="form g3">${fIn("fn", "First name", s.fn)}${fIn("ln", "Last name", s.ln)}${fSel("nat", "Nationality", s.nat, natOpts())}${fIn("born", "Date of birth", s.born, { h: "YYYY-MM-DD" })}${fSel("role", "Role", s.role, STAFF_ROLES)}<label class="f">Club<select id="ed-club">${clubOptions(s.clubId, { none: "— Unemployed —", showDiv: true })}</select><span class="h">Replaces nobody — check role limits</span></label>
      ${fIn("wage", "Wage (per week)", s.con ? s.con.wage : staffWageFor(50, s.role), { type: "number", min: 0, step: 50 })}${fIn("until", "Contract until (season)", s.con ? s.con.until : G.cal.season + 1, { type: "number", min: G.cal.season, max: G.cal.season + 6 })}${fIn("rep", "Reputation", s.rep, { type: "number", min: 1, max: 99 })}</div>
      <h3 style="margin:16px 0 6px">Coaching personality</h3>
      <div class="form g3">${fSel("per", "Personality", s.per, Object.keys(PERSONALITIES), { h: esc(PERSONALITIES[s.per].desc) })}${fSel("style", "Playing style", s.style, Object.keys(STYLES))}${fSel("form", "Preferred formation", s.formation, Object.keys(FORMATIONS))}</div>
      <div class="form g4" style="margin-top:12px">${fIn("stubborn", "Stubbornness", s.stubborn, { type: "number", min: 1, max: 99 })}${fIn("ego", "Ego", s.ego, { type: "number", min: 1, max: 99 })}${fIn("adapt", "Adaptability", s.adapt, { type: "number", min: 1, max: 99 })}${fIn("loyal", "Loyalty", s.loyal, { type: "number", min: 1, max: 99 })}</div>
      <h3 style="margin:16px 0 6px">Abilities</h3>
      <div class="form g4">${STAFF_ATTRS.map(k => fIn("a-" + k, STAFF_ATTR_LABEL[k], s.a[k], { type: "number", min: 1, max: 99 })).join("")}</div>`,
    foot: `<button class="btn bad" data-a="estDelete">Delete</button><div style="flex:1"></div><button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="estSave">Save</button>` };
}
A.estSave = () => {
  const s = G.staff[EST_ID];
  s.fn = eV("fn").trim() || s.fn; s.ln = eV("ln").trim() || s.ln; s.nat = eV("nat"); if (isDate(eV("born"))) s.born = eV("born");
  const role = eV("role"); const cid = eV("club") || null;
  if (cid && (cid !== s.clubId || role !== s.role) && staffSlotsFree(cid, role) <= 0) { const other = clubStaff(cid, role).find(x => x.id !== s.id); if (other) { setStaffClub(other, null); other.con = null; toast(`${sname(other)} made way (${role} limit)`); } }
  s.role = role; if (cid !== s.clubId) setStaffClub(s, cid);
  s.con = cid ? { wage: Math.max(0, Math.round(eN("wage"))), until: Math.round(eN("until", G.cal.season + 1)) } : null;
  s.rep = clamp(Math.round(eN("rep", s.rep)), 1, 99); s.per = eV("per"); s.style = eV("style"); s.formation = eV("form");
  for (const k of ["stubborn", "ego", "adapt", "loyal"]) s[k] = clamp(Math.round(eN(k, s[k])), 1, 99);
  for (const k of STAFF_ATTRS) s.a[k] = clamp(Math.round(eN("a-" + k, s.a[k])), 1, 99);
  markDirty(); touch(); refreshModal(); rerender(); toast("Staff saved");
};
A.estDelete = () => { const s = G.staff[EST_ID]; confirmBox("Delete " + esc(sname(s)) + "?", "He disappears from the world.", "Delete", () => { delete G.staff[s.id]; markDirty(); touch(); rerender(); }, true); };

/* ----- Rules ----- */
function edRules() {
  const s = G.settings; const hist = s.era === "history";
  return `<section class="panel"><div class="panel-h"><h3>League</h3></div>
    <div class="form g3">${fIn("lname", "League name", G.meta.leagueName)}${fSel("cur", "Currency", G.meta.currency, CURRENCIES)}${fSel("fire", prestigeOn() ? "Board may sack human GMs / managers (prestige mode: always)" : "Board may sack human GMs / managers", s.boardFiring, [["never", "Never"], ["solo", "Only in single player"], ["always", "Yes, always"]])}</div></section>
  <section class="panel"><div class="panel-h"><h3>Rules of the game</h3><span class="small muted">${hist ? "Following football history — rules update each season" : "Custom rules"}</span></div>
    <div class="form g3">${fSel("era", "Rule set", s.era, [["history", "Follow football history"], ["custom", "Custom (fixed)"]], { h: "Switching to custom keeps today's values so you can edit them" })}${fSel("money", "Money levels", s.moneyMode, [["history", "Historic, with inflation"], ["modern", "Modern, fixed"]], { h: "Current money index: " + MX().toFixed(3) })}${fSel("acad", "Youth academies", s.academy || "simple", [["simple", "Simple"], ["complex", "Complex (teams, staff, budget, youth leagues)"]])}</div>
    <div class="form g4" style="margin-top:12px">
      ${fSel("pw", "Points for a win", (Object.values(G.nations)[0].rules || {}).pw ?? s.pointsWin, [[2, "2 points"], [3, "3 points"]], { h: hist ? "Set per country by history" : "" })}
      ${fSel("pd", "Points for a draw", s.pointsDraw, [[1, "1 point"], [0, "0 points"]])}
      ${fSel("subs", "Substitutes per match", s.subs, [[0, "None"], [1, "1"], [2, "2"], [3, "3"], [5, "5"]])}
      ${fSel("win", "Transfer windows", s.windows ? "1" : "0", [["1", "Summer + January"], ["0", "All season"]])}
      ${fSel("bos", "Out-of-contract players", s.bosman === false ? "0" : "1", [["1", "Leave for free (Bosman)"], ["0", "Need compensation"]])}
      ${fSel("frg", "Foreign players per team", s.foreigners || 0, [[0, "No limit"], [2, "Max 2"], [3, "Max 3"], [4, "Max 4"], [5, "Max 5"]])}
      ${fSel("nums", "Shirt numbers", s.squadNumbers === false ? "0" : "1", [["1", "Fixed squad numbers"], ["0", "1–11 per match"]])}
      ${fSel("regm", "Squad registration", s.regMax || 0, [[0, "Off"], [22, "22 players (U21 free)"], [25, "25 players (U21 free)"], [30, "30 players (U21 free)"]])}
      ${fSel("tcomp", "Training compensation", s.trainComp === false ? "0" : "1", [["1", "Yes — youth clubs get paid on moves abroad"], ["0", "No"]])}
      ${fIn("sqmax", "Max first-team squad", s.squadMax, { type: "number", min: 18, max: 40 })}
      ${fIn("sqmin", "Min first-team squad", s.squadMin, { type: "number", min: 14, max: 25 })}</div>
    <div class="row" style="margin-top:14px;gap:22px;flex-wrap:wrap">${fChk("fog", "Scouting fog (other clubs' players show scouted estimates)", s.fog)}${fChk("events", "Random events and stories", s.events !== false)}${fChk("contc", "Continental club competitions", s.continental !== false)}${fChk("intl", "National teams and international tournaments", s.intl !== false)}</div>
    ${hist ? `<p class="small muted" style="margin-top:10px">With “Follow football history”, changing a rule here switches the league to custom rules.</p>` : ""}
    <div style="margin-top:14px"><button class="btn pri" data-a="rulesSave">Save rules</button></div></section>
  <section class="panel"><div class="panel-h"><h3>Season formats</h3><span class="small muted">Saved immediately · used from the next season's fixtures</span></div>
    ${Object.values(G.nations).map(n => `<h3 style="margin:10px 0 6px">${flagSvg(n.id)} ${esc(n.name)}</h3>${fmtEditor(n.tiers, "ed", n.id, n.winter)}`).join("")}
    ${(G.schedIssues || []).length ? `<div class="note warn small" style="margin-top:10px"><b>Schedule problems this season:</b><br>${G.schedIssues.map(esc).join("<br>")}</div>` : ""}</section>
  ${s.continental !== false ? `<section class="panel"><div class="panel-h"><h3>International competitions</h3><span class="small muted">Saved immediately · used from next season</span></div>${intlEditor(s, Object.keys(G.nations), G.cal.season + (G.cal.phase === "preseason" ? 0 : 1), "ed")}</section>` : ""}`;
}
A.rulesSave = () => {
  const s = G.settings; const before = JSON.stringify([s.subs, s.windows, s.bosman, s.foreigners, s.squadNumbers, s.pointsDraw, (Object.values(G.nations)[0].rules || {}).pw ?? s.pointsWin, s.regMax || 0, s.trainComp !== false]);
  G.meta.leagueName = eV("lname").trim() || G.meta.leagueName; G.meta.currency = eV("cur"); s.boardFiring = prestigeOn() ? "always" : eV("fire");
  s.moneyMode = eV("money"); if (s.moneyMode === "modern") G.meta.money = 1; else G.meta.money = moneyIndex(G.cal.season);
  s.academy = eV("acad");
  const nw = { subs: +eV("subs"), windows: eV("win") === "1", bosman: eV("bos") === "1", foreigners: +eV("frg"), squadNumbers: eV("nums") === "1", pointsDraw: +eV("pd"), pointsWin: +eV("pw"), regMax: +eV("regm"), trainComp: eV("tcomp") === "1" };
  const after = JSON.stringify([nw.subs, nw.windows, nw.bosman, nw.foreigners, nw.squadNumbers, nw.pointsDraw, nw.pointsWin, nw.regMax, nw.trainComp]);
  let era = eV("era"); if (era === "history" && s.era === "history" && after !== before) era = "custom";
  if (era === "custom") { Object.assign(s, nw); for (const n of Object.values(G.nations)) delete n.rules; }
  s.era = era; if (era === "history") applyEra(G.cal.season, false);
  s.squadMax = clamp(Math.round(eN("sqmax", 30)), 18, 40); s.squadMin = clamp(Math.round(eN("sqmin", 18)), 14, 25); s.fog = eC("fog"); s.events = eC("events"); s.continental = eC("contc"); s.intl = eC("intl");
  if (s.squadNumbers) for (const c of Object.values(G.clubs)) ensureNumbers(c);
  STAND_CACHE = { key: "", data: {} }; touch(); render(); toast("Rules saved");
};

