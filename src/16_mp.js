/* =====================================================================
   16 MULTIPLAYER — league file, team files, league website
   ===================================================================== */

/* ---------- League file (commissioner → GMs) ---------- */
async function buildLeagueBlob() {
  const payload = { format: "fgm-league", v: 6, fileId: G.meta.fileId, simNo: G.meta.simNo, exported: new Date().toISOString(), data: G };
  return await gzipString(JSON.stringify(payload));
}
A.exportLeague = async () => {
  showBusy("Packing the league file…"); await tick();
  try {
    const blob = await buildLeagueBlob();
    const name = `${safeFile(G.meta.leagueName)}_sim${String(G.meta.simNo).padStart(3, "0")}.fgmleague`;
    downloadBlob(blob, name);
    App.lastExport = Date.now(); App.lastExportSim = G.meta.simNo; await saveNow();
    hideBusy(); closeModal(); rerender();
    toast(`Saved ${name} (${Math.round(blob.size / 1024)} KB). Send it to your GMs.`, 4500);
  } catch (e) { hideBusy(); console.error(e); toast("Export failed: " + e.message, 5000); }
};

/* ---------- Team file (GM → commissioner) ---------- */
function teamBlock(c) {
  const box = G.inbox[c.id] || [];
  return {
    clubId: c.id,
    controls: { control: c.control, tactics: c.tactics, lineup: c.lineup, training: c.training, guidelines: c.guidelines, ticket: c.ticket, youthBudget: c.budget.youth, shortlist: c.shortlist || [], mreq: (c.mreq || []).filter(r => r.status === "open"), academy: c.academy || null, crest: c.crest || null, kits: c.kits || null, agm: c.agm || null, brief: c.brief || null, ownIdentity: !!c.ownIdentity, reg: c.reg || null, disc: c.disc || null },
    squads: clubPlayers(c.id).map(p => ({ id: p.id, squad: p.squad, listed: !!p.listed, ykeep: p.ykeep ?? null, num: p.num || null })),
    orders: c.orders, read: box.filter(m => m.read).map(m => m.id)
  };
}
const gmClubsOf = gid => Object.values(G.clubs).filter(c => c.human && c.human === gid);
function buildTeamFile() {
  const c0 = viewerClub(); const gid = App.gmId || c0.human; const gm = G.gms[gid] || {};
  const home = G.clubs[gm.clubId] || c0; const teams = gmClubsOf(gid).map(teamBlock);
  return { format: "fgm-team", v: 7, fileId: G.meta.fileId, simNo: G.meta.simNo, clubId: home.id, gmId: gid, pinHash: App.pinHash || "", exported: new Date().toISOString(), note: home._note || "", teams, ...teams.find(t => t.clubId === home.id) };
}
A.exportTeam = () => {
  const c = viewerClub(); if (!c) return;
  showModal(() => ({ title: "<h2>Export team file</h2>", sub: `${esc(c.name)} · for sim #${G.meta.simNo}`, size: "narrow",
    body: `<p class="ink2">This file carries your decisions to the commissioner: ${plural(gmClubsOf(App.gmId || c.human).reduce((n, x) => n + x.orders.length, 0), "order")}, your control settings, tactics, training, squad assignments and ticket prices${gmClubsOf(App.gmId || c.human).length > 1 ? " — for both of your teams" : ""}.</p>
      <label class="f">Note to the commissioner (optional)<input id="team-note" type="text" maxlength="140" value="${esc(c._note || "")}" placeholder="e.g. Please sim after 8pm"></label>
      <div class="note info small" style="margin-top:12px">Send the file to your commissioner. You can export again any time before the sim — the newest file counts.</div>`,
    foot: `<button class="btn" data-a="close">Cancel</button><button class="btn pri" data-a="exportTeamOk">Download team file</button>` }));
};
A.exportTeamOk = async () => {
  const c0 = viewerClub(); const gm = G.gms[App.gmId || c0.human]; const c = (gm && G.clubs[gm.clubId]) || c0; c._note = (document.getElementById("team-note") || {}).value || "";
  const tf = buildTeamFile();
  const blob = await gzipString(JSON.stringify(tf));
  const name = `${safeFile(c.short || c.name)}_sim${String(G.meta.simNo).padStart(3, "0")}.fgmteam`;
  downloadBlob(blob, name);
  App.lastExport = Date.now(); App.lastExportSim = G.meta.simNo; await saveNow();
  closeModal(); rerender(); toast(`Saved ${name}. Send it to your commissioner.`, 4500);
};

/* ---------- Importing a team file (commissioner) ---------- */
function importTeamFile(tf, fileName) {
  const res = { ok: false, file: fileName, club: null, msg: "" };
  if (!tf || tf.format !== "fgm-team") { res.msg = tf && tf.format === "fgm-league" ? "This is a league file, not a team file." : "Not a Football GM team file."; return res; }
  const c = G.clubs[tf.clubId]; res.club = c ? c.name : tf.clubId;
  if (tf.fileId !== G.meta.fileId) { res.msg = "This team file belongs to a different league."; return res; }
  if (!c) { res.msg = "Unknown club."; return res; }
  if (tf.simNo !== G.meta.simNo) { res.msg = tf.simNo < G.meta.simNo ? `Made for sim #${tf.simNo}, but the league is at sim #${G.meta.simNo}. The GM needs the newest league file.` : `Made for sim #${tf.simNo} — newer than this league (sim #${G.meta.simNo}). Are you on the right save?`; return res; }
  const gm = G.gms[c.human];
  if (!gm || gm.id !== tf.gmId) { res.msg = "This club's GM has changed since the file was made."; return res; }
  if (gm.pinHash && gm.pinHash !== tf.pinHash) { res.msg = "The PIN in this file doesn't match — rejected for safety."; return res; }
  const warn = []; const blocks = Array.isArray(tf.teams) && tf.teams.length ? tf.teams : [tf]; let nOrders = 0; const done = [];
  for (const blk of blocks) {
    const cc = G.clubs[blk.clubId]; if (!cc || cc.human !== gm.id) { warn.push("a team you no longer run was skipped"); continue; }
    applyTeamBlock(cc, blk, warn); nOrders += cc.orders.length; done.push(cc);
  }
  markDirty();
  for (const cc of done) (G.submissions[G.meta.simNo] = G.submissions[G.meta.simNo] || {})[cc.id] = { at: new Date().toISOString(), orders: cc.orders.length, note: String(tf.note || "").slice(0, 140), gm: gm.id };
  res.ok = true; res.msg = `${plural(nOrders, "order")}${done.length > 1 ? " for " + done.length + " teams" : ""}${warn.length ? " · " + warn.join(", ") : ""}${tf.note ? ` · “${String(tf.note).slice(0, 60)}”` : ""}`;
  return res;
}
function applyTeamBlock(c, tf, warn) {
  const k = tf.controls || {};
  if (k.agm && typeof k.agm === "object") { const a = agmCfg(c); a.vacation = !!k.agm.vacation; a.auto = clamp(Math.round(+k.agm.auto || 0), 0, 12); for (const x in AGM_PERMS) if (k.agm.perms && x in k.agm.perms) a.perms[x] = !!k.agm.perms[x]; if (k.agm.routine && typeof k.agm.routine === "object") { const R = routineCfg(c); for (const x in ROUTINE_TASKS) if (x in k.agm.routine) R[x] = !!k.agm.routine[x]; } }
  if (k.brief && typeof k.brief === "object" && BRIEF_FREQ.some(f => f[0] === k.brief.freq)) briefCfg(c).freq = k.brief.freq;
  if (gOf(c) === "f" && c.parent) c.ownIdentity = !!k.ownIdentity;
  if (womenHead(c)) { warn.push("the women's team is run by your head of women's football"); return; }
  // control settings
  const ctrl = {}; for (const a of ["lineup", "tactics", "training"]) ctrl[a] = k.control && k.control[a] === "gm" ? "gm" : "coach"; delete c._ctrlBak; c.control = ctrl;
  if (k.tactics && FORMATIONS[k.tactics.formation]) { const t = { formation: k.tactics.formation }; for (const s of ["mentality", "pressing", "tempo", "width", "defLine"]) t[s] = clamp(Math.round(+k.tactics[s] || 3), 1, 5); c.tactics = t; }
  if (k.lineup && Array.isArray(k.lineup.xi) && FORMATIONS[k.lineup.formation]) {
    const mine = id => id && G.players[id] && G.players[id].clubId === c.id ? id : null;
    const xi = k.lineup.xi.slice(0, 11).map(mine); while (xi.length < 11) xi.push(null);
    const bench = (k.lineup.bench || []).map(mine).filter(Boolean).filter(id => !xi.includes(id)).slice(0, 12);
    if (xi.filter(Boolean).length < k.lineup.xi.filter(Boolean).length) warn.push("some selected players had left the club");
    c.lineup = { formation: k.lineup.formation, xi, bench };
  } else if (k.lineup === null) c.lineup = null;
  if (k.training) c.training = { focus: TRAINING_FOCUS[k.training.focus] ? k.training.focus : "coach", intensity: clamp(Math.round(+k.training.intensity || 2), 1, 3) };
  if (k.guidelines) c.guidelines = { youth: !!k.guidelines.youth, rotation: clamp(Math.round(+k.guidelines.rotation || 2), 1, 3), cup: k.guidelines.cup === "rotate" ? "rotate" : "normal" };
  if (k.ticket) for (const t of ["standing", "seated", "vip"]) if (isFinite(+k.ticket[t])) c.ticket[t] = clamp(Math.round(+k.ticket[t] * 10) / 10, 0, 5000);
  if (isFinite(+k.youthBudget)) { const board = niceRound(estRevenue(c) * .03 * (0.6 + c.fac.youth / 10)); c.budget.youth = clamp(Math.round(+k.youthBudget), Math.round(board * .5), Math.round(board * 2)); }
  if (k.academy && complexAcademy()) { const A = academyOf(c), a = k.academy; for (const t of YOUTH_ORDER) if (a.teams && t in a.teams) A.teams[t] = !!a.teams[t]; A.manager = a.manager === "gm" ? "gm" : "hoy"; if (a.split) { const sp = {}; let tot = 0; for (const x of Object.keys(SPLIT_KEYS)) { sp[x] = clamp(Math.round(+a.split[x] || 0), 0, 100); tot += sp[x]; } if (tot > 0) { for (const x in sp) sp[x] = Math.round(sp[x] * 100 / tot); A.split = sp; } } A.coaches = {}; for (const t in (a.coaches || {})) { const s = G.staff[a.coaches[t]]; if (s && s.clubId === c.id && YOUTH_TEAMS[t]) A.coaches[t] = s.id; } for (const t in (a.size || {})) if (YOUTH_TEAMS[t]) A.size[t] = clamp(Math.round(+a.size[t] || 20), 11, 35); }
  const hex = v => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
  if (k.crest && typeof k.crest === "object") { const cr = k.crest; const ok = { shape: CREST_SHAPES[cr.shape] ? cr.shape : "shield", pattern: CREST_PATTERNS[cr.pattern] ? cr.pattern : "none", icon: CREST_ICONS[cr.icon] !== undefined ? cr.icon : "none", c1: hex(cr.c1) ? cr.c1 : c.colors[0], c2: hex(cr.c2) ? cr.c2 : c.colors[1], c3: hex(cr.c3) ? cr.c3 : "#ffffff", text: String(cr.text || "").slice(0, 5) }; if (typeof cr.img === "string" && cr.img.startsWith("data:image/png;base64,") && cr.img.length < 90000) ok.img = cr.img; c.crest = ok; c.colors = [ok.c1, ok.c2]; }
  if (k.kits && typeof k.kits === "object") { const kk = {}; for (const s of ["home", "away"]) { const x = k.kits[s] || {}; kk[s] = { tpl: KIT_TEMPLATES[x.tpl] ? x.tpl : "plain", c1: hex(x.c1) ? x.c1 : "#ffffff", c2: hex(x.c2) ? x.c2 : "#000000", sleeves: hex(x.sleeves) ? x.sleeves : undefined, collar: hex(x.collar) ? x.collar : undefined }; } c.kits = kk; }
  if (Array.isArray(k.reg) && regOn()) { const old = regList(c); if (regWindow()) { const want = k.reg.filter(id => G.players[id] && G.players[id].clubId === c.id); const senior = want.filter(id => !regFree(G.players[id])); if (senior.length > regMax()) warn.push("too many players on the squad list — the last ones were left off"); c.reg = want.filter(id => regFree(G.players[id])).concat(senior.slice(0, regMax())); } else c.reg = old; }
  if (k.disc && typeof k.disc === "object") c.disc = { red: [0, .5, 1, 2].includes(+k.disc.red) ? +k.disc.red : 0 };
  if (Array.isArray(k.shortlist)) c.shortlist = k.shortlist.filter(id => G.players[id]).slice(0, 200);
  if (Array.isArray(k.mreq) && mgrOnly(c)) { c.mreq = (c.mreq || []).filter(r => r.status !== "open"); for (const r of k.mreq.slice(0, 10)) if (r && ["sign", "extend", "sell", "need"].includes(r.t)) mreqAdd(c, { t: r.t, pid: r.pid && G.players[r.pid] ? r.pid : undefined, pos: POSITIONS.includes(r.pos) ? r.pos : undefined, minOvr: clamp(+r.minOvr || 0, 0, 99), maxAge: r.maxAge ? clamp(+r.maxAge, 16, 45) : null }); }
  // squads
  for (const s of tf.squads || []) {
    const p = G.players[s.id]; if (!p || p.clubId !== c.id || p.loan && p.loan.from === c.id) continue;
    if (s.squad && s.squad !== p.squad && squadAllowed(p, s.squad)) {
      if (s.squad === "first" && p.squad !== "first" && p.con && p.con.status === "youth") { p.con.status = "backup"; p.con.wage = Math.max(p.con.wage || 0, niceRound(wageFor(p.ovr, divOf(c).rep, c.g) * .5)); }
      p.squad = s.squad;
    }
    if (s.num && s.num !== p.num && s.num >= 1 && s.num <= 99) setShirtNumber(p, Math.round(s.num));
    p.listed = !!s.listed; p.ykeep = s.ykeep === true ? true : s.ykeep === false ? false : null;
  }
  // orders: the file replaces what was queued for this sim
  const known = new Set(Object.keys(ORDER_HANDLERS));
  const orders = (tf.orders || []).filter(o => o && known.has(o.t)).slice(0, 60);
  const dropped = (tf.orders || []).length - orders.length; if (dropped > 0) warn.push(plural(dropped, "unknown order") + " ignored");
  c.orders = orders.map(o => ({ ...o, created: G.meta.simNo }));
  // inbox read flags
  if (Array.isArray(tf.read)) { const set = new Set(tf.read); for (const m of G.inbox[c.id] || []) if (set.has(m.id)) m.read = true; }
}
/* ---------- League website ---------- */
A.exportSite = async () => {
  showBusy("Building the league website…"); await tick();
  try {
    const html = buildWebsite();
    downloadBlob(new Blob([html], { type: "text/html" }), `${safeFile(G.meta.leagueName)}_website.html`);
    hideBusy(); closeModal(); toast("Website saved. Upload it anywhere (or just share the file) — it works offline.", 4500);
  } catch (e) { hideBusy(); console.error(e); toast("Website export failed: " + e.message, 5000); }
};
function buildWebsite() {
  const L = G.meta.leagueName; const nats = Object.values(G.nations);
  const cname = id => G.clubs[id] ? G.clubs[id].name : "—";
  const cl = id => G.clubs[id] ? `<a href="#club-${id}" class="cl">${crest(G.clubs[id], 15)}<span>${esc(G.clubs[id].name)}</span></a>` : "—";
  const date = D.fmt(G.cal.last || G.cal.date);
  // News
  const arts = G.news.slice().sort((a, b) => b.sim - a.sim || b.imp - a.imp).slice(0, 90);
  const artHtml = a => `<article class="art" data-nat="${a.nat || ""}"><div class="tag">${esc(a.tag)}${G.nations[a.nat] ? " · " + esc(G.nations[a.nat].paper) : ""} · ${esc(D.fmt(a.d))}</div><h3>${esc(a.h)}</h3>${a.dek ? `<div class="dek">${esc(a.dek)}</div>` : ""}<details><summary>${esc(excerpt(a))}</summary><div class="body">${articleBody(a, false)}<div class="by">By ${esc(a.by || "Staff reporter")}</div></div></details></article>`;
  const news = `<section id="news" class="pg"><h1>Latest news</h1>${nats.length > 1 ? `<div class="chips">${`<button class="chip on" data-nat="">All</button>` + nats.map(n => `<button class="chip" data-nat="${n.id}">${flagSvg(n.id)} ${esc(n.name)}</button>`).join("")}</div>` : ""}<div class="grid">${arts.map(artHtml).join("") || "<p>No news yet.</p>"}</div></section>`;
  // Tables
  const tables = `<section id="tables" class="pg"><h1>Tables</h1>${nats.map(n => allTiers(n).map(t => t.divisions.map(did => { const d = G.divisions[did]; const ti = d.tier; const rows = standings(did); const up = ti > 0 ? t.promo : 0; const down = tiersFor(d)[ti + 1] ? Math.round(t.releg / t.divisions.length) : 0; return `<div class="card"><h2>${flagSvg(n.id)} ${esc(d.name)}</h2><div class="tw"><table><thead><tr><th>#</th><th class="l">Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>Pts</th><th class="l hide-s">Form</th></tr></thead><tbody>${rows.map(r => `<tr class="${r.pos <= up ? "up" : r.pos > rows.length - down ? "down" : ""}"><td>${r.pos}</td><td class="l">${cl(r.id)}${G.clubs[r.id].human ? ' <span class="gm">GM</span>' : ""}</td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf}</td><td>${r.ga}</td><td>${r.gd > 0 ? "+" : ""}${r.gd}</td><td><b>${r.pts}</b></td><td class="l hide-s">${(r.form || []).map(x => `<i class="f ${x}">${x}</i>`).join("")}</td></tr>`).join("")}</tbody></table></div></div>`; }).join("")).join("")).join("")}</section>`;
  // Results & fixtures
  const played = G.fixtures.filter(f => f.played && f.comp !== "F").sort((a, b) => b.date.localeCompare(a.date));
  const lastDates = [...new Set(played.map(f => f.date))].slice(0, 6);
  const upcoming = G.fixtures.filter(f => !f.played && f.comp !== "F").sort((a, b) => a.date.localeCompare(b.date));
  const nextDates = [...new Set(upcoming.map(f => f.date))].slice(0, 4);
  const fxRow = f => `<div class="fx"><span class="h">${esc(cname(f.h))}</span><b>${f.played ? `${f.res.hg}–${f.res.ag}${f.res.pens ? `<small> p${f.res.pens[0]}–${f.res.pens[1]}</small>` : f.res.et ? "<small> aet</small>" : ""}` : "v"}</b><span class="a">${esc(cname(f.a))}</span><em>${esc(compName(f))}</em></div>`;
  const results = `<section id="results" class="pg"><h1>Results</h1>${lastDates.map(dt => `<div class="card"><h2>${D.day(dt)} ${esc(D.fmt(dt))}</h2>${played.filter(f => f.date === dt).map(fxRow).join("")}</div>`).join("") || "<p>No matches played yet.</p>"}
    <h1 style="margin-top:28px">Coming up</h1>${nextDates.map(dt => `<div class="card"><h2>${D.day(dt)} ${esc(D.fmt(dt))}</h2>${upcoming.filter(f => f.date === dt).map(fxRow).join("")}</div>`).join("") || "<p>No fixtures scheduled.</p>"}</section>`;
  // Stats
  const stats = `<section id="stats" class="pg"><h1>Statistics</h1>${nats.map(n => n.tiers.slice(0, 2).concat((n.wtiers || []).slice(0, 1)).map(t => t.divisions.map(did => { const d = G.divisions[did]; const ps = Object.values(G.players).filter(p => p.clubId && G.clubs[p.clubId].divId === did); const top = (fn, fmt) => ps.filter(p => fn(p) > 0).sort((a, b) => fn(b) - fn(a)).slice(0, 10).map((p, i) => `<tr><td>${i + 1}</td><td class="l">${esc(pname(p))} <small>${esc(G.clubs[p.clubId].short)}</small></td><td><b>${fmt ? fmt(fn(p)) : fn(p)}</b></td></tr>`).join("") || `<tr><td colspan="3" class="l">No data yet</td></tr>`; return `<div class="card"><h2>${flagSvg(n.id)} ${esc(d.name)}</h2><div class="cols3"><div><h3>Goals</h3><table>${top(p => p.st.L.g)}</table></div><div><h3>Assists</h3><table>${top(p => p.st.L.a)}</table></div><div><h3>Average rating</h3><table>${top(p => p.st.L.ap >= 6 ? p.st.L.rs / (p.st.L.ap + p.st.L.sb) : 0, v => v.toFixed(2))}</table></div></div></div>`; }).join("")).join("")).join("")}</section>`;
  // Clubs
  const clubs = `<section id="clubs" class="pg"><h1>Clubs</h1>${nats.map(n => allTiers(n).map(t => t.divisions.map(did => { const d = G.divisions[did]; return `<div class="card"><h2>${flagSvg(n.id)} ${esc(d.name)}</h2>${d.clubIds.map(id => G.clubs[id]).sort((a, b) => a.name.localeCompare(b.name)).map(c => { const hc = headCoach(c); const st = G.stadiums[c.stadiumId]; const sq = clubPlayers(c.id, "first").sort((a, b) => POSITIONS.indexOf(a.pos) - POSITIONS.indexOf(b.pos) || b.ovr - a.ovr); return `<details id="club-${c.id}" class="club"><summary>${crest(c, 18)} <b>${esc(c.name)}</b> <small>${esc(c.city)}${c.human && G.gms[c.human] ? " · GM " + esc(G.gms[c.human].name) : ""}</small></summary>
      <div class="kv"><span>Stadium</span><b>${esc(st.name)} (${capacityOf(st).toLocaleString("en-GB")})</b><span>Head coach</span><b>${hc ? esc(sname(hc)) + " · " + esc(hc.per) : "Vacant"}</b><span>Founded</span><b>${c.founded}</b><span>Trophies</span><b>${c.trophies.length ? c.trophies.map(t => esc(t.name) + " " + seasonLabel(t.s)).join(", ") : "—"}</b></div>
      <div class="tw"><table><thead><tr><th class="l">Player</th><th>Pos</th><th>Age</th><th>Apps</th><th>Goals</th><th>Assists</th></tr></thead><tbody>${sq.map(p => `<tr><td class="l">${esc(pname(p))}${p.loan ? " <small>(loan)</small>" : ""}</td><td>${p.pos}</td><td>${age(p)}</td><td>${p.st.L.ap + p.st.C.ap}</td><td>${p.st.L.g + p.st.C.g}</td><td>${p.st.L.a + p.st.C.a}</td></tr>`).join("")}</tbody></table></div></details>`; }).join("")}</div>`; }).join("")).join("")).join("")}</section>`;
  // Transfers
  const tl = (G.transfersLog || []).slice(0, 60);
  const transfers = `<section id="transfers" class="pg"><h1>Transfers</h1><div class="card">${tl.length ? `<div class="tw"><table><thead><tr><th class="l">Date</th><th class="l">Player</th><th class="l">From</th><th class="l">To</th><th>Fee</th></tr></thead><tbody>${tl.map(t => `<tr><td class="l">${esc(D.fmt(t.d || G.cal.date))}</td><td class="l">${esc(t.name || "")} <small>${esc(t.pos || "")}</small></td><td class="l">${esc(t.fromName || "Free agent")}</td><td class="l">${esc(t.toName || cname(t.to))}</td><td>${t.type === "loan" ? "Loan" : t.fee ? fmtMoney(t.fee) : "Free"}</td></tr>`).join("")}</tbody></table></div>` : "<p>No transfers yet.</p>"}</div></section>`;
  // History
  const hist = `<section id="history" class="pg"><h1>History</h1>${G.history.seasons.slice().reverse().map(s => `<div class="card"><h2>${seasonLabel(s.season)}</h2><div class="kv">${Object.values(s.divisions).sort((a, b) => a.nat.localeCompare(b.nat) || a.tier - b.tier).map(d => `<span>${esc(d.name)}</span><b>${esc(d.rows[0] ? d.rows[0].n : "—")}</b>`).join("")}${Object.values(s.cups || {}).map(cu => `<span>${esc(cu.name || "Cup")}</span><b>${esc(cu.wn || (cu.winner ? cname(cu.winner) : "—"))}</b>`).join("")}${Object.values(s.cont || {}).map(cu => `<span>${esc(cu.name)}</span><b>${esc(cu.wn)}</b>`).join("")}</div></div>`).join("") || "<p>The first season is still being written.</p>"}</section>`;
  // GMs
  const gms = Object.values(G.gms);
  const gmHtml = `<section id="gms" class="pg"><h1>General managers</h1><div class="card">${gms.length ? `<div class="tw"><table><thead><tr><th class="l">GM</th><th class="l">Club</th><th class="l">Division</th><th>Position</th><th class="l">Board</th></tr></thead><tbody>${gms.map(g => { const c = G.clubs[g.clubId]; const r = c ? standings(c.divId).find(x => x.id === c.id) : null; return `<tr><td class="l"><b>${esc(g.name)}</b></td><td class="l">${c ? cl(c.id) : "Unemployed"}</td><td class="l">${c ? esc(divOf(c).name) : ""}</td><td>${r && r.p ? ord(r.pos) : "—"}</td><td class="l">${c ? (c.board >= 65 ? "Delighted" : c.board >= 45 ? "Satisfied" : c.board >= 30 ? "Concerned" : "Under pressure") : ""}</td></tr>`; }).join("")}</tbody></table></div>` : "<p>No human GMs.</p>"}</div></section>`;
  const navs = [["news", "News"], ["tables", "Tables"], ["results", "Results"], ["stats", "Stats"], ["transfers", "Transfers"], ["clubs", "Clubs"], ["history", "History"], ["gms", "GMs"]];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(L)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@500;600;700&family=Newsreader:opsz,wght@6..72,400;6..72,600;6..72,700&display=swap" rel="stylesheet">
<style>
:root{--bg:#edf0eb;--panel:#fff;--ink:#16202a;--ink2:#4a5561;--ink3:#7c8691;--line:#d8ddd5;--line2:#e7eae4;--acc:#1c6a44;--accs:#e1eee6;--good:#2d7a34;--bad:#b3261e;--gs:#e4f1e5;--bs:#fbe7e5}
@media (prefers-color-scheme:dark){:root{--bg:#0f1418;--panel:#161d24;--ink:#e4e9ee;--ink2:#a7b2bd;--ink3:#77838f;--line:#28333d;--line2:#212b34;--acc:#4cad7b;--accs:#18302a;--good:#6cc174;--bad:#ef6b62;--gs:#1c3120;--bs:#3a1f1e}}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 Barlow,system-ui,sans-serif}
header{background:var(--panel);border-bottom:1px solid var(--line);padding:18px 16px 0;position:sticky;top:0;z-index:5}
.wrap{max-width:1080px;margin:0 auto}.mast{font-family:Newsreader,Georgia,serif;font-size:34px;font-weight:700;line-height:1.05}.sub{color:var(--ink3);font-size:13.5px;margin:4px 0 10px}
nav{display:flex;gap:4px;overflow-x:auto}nav a{padding:8px 12px;color:var(--ink2);text-decoration:none;font-weight:600;border-bottom:2px solid transparent;white-space:nowrap}nav a.on{color:var(--acc);border-color:var(--acc)}
main{padding:20px 16px 60px}.pg{display:none}.pg.on{display:block}h1{font-family:"Barlow Condensed",sans-serif;font-size:28px;margin:0 0 14px}h2{font-size:17px;margin:0 0 10px}h3{font-size:14px;margin:4px 0 6px;color:var(--ink2)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:16px;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.art{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:16px}.art .tag{font-size:12px;color:var(--acc);font-weight:600}.art h3{font-family:Newsreader,Georgia,serif;font-size:21px;line-height:1.2;color:var(--ink);margin:4px 0 6px}.dek{color:var(--ink2);font-size:14px;margin-bottom:6px}
details summary{cursor:pointer;color:var(--ink2);font-family:Newsreader,Georgia,serif;font-size:15.5px;list-style:none}details summary::-webkit-details-marker{display:none}.art details[open] summary{display:none}
.body{font-family:Newsreader,Georgia,serif;font-size:16.5px;line-height:1.6}.body p{margin:0 0 10px}.body blockquote{margin:12px 0;padding-left:14px;border-left:3px solid var(--acc);font-style:italic}.body cite{display:block;font-style:normal;font-size:13px;color:var(--ink3)}.by{font-size:12.5px;color:var(--ink3);font-family:Barlow,sans-serif}
.body table,.body .t{font-family:Barlow,sans-serif}.between{display:flex;justify-content:space-between;gap:8px}
.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px}th{font-size:12px;color:var(--ink3);font-weight:600;text-align:right;padding:6px 8px;border-bottom:1px solid var(--line)}td{padding:6px 8px;border-bottom:1px solid var(--line2);text-align:right;font-variant-numeric:tabular-nums}.l{text-align:left}
tr.up td:first-child{box-shadow:inset 3px 0 var(--good)}tr.down td:first-child{box-shadow:inset 3px 0 var(--bad)}
.cl{display:inline-flex;align-items:center;gap:6px;color:var(--ink);text-decoration:none}.cl:hover span{text-decoration:underline}.gm{font-size:11px;background:var(--accs);color:var(--acc);border-radius:4px;padding:1px 5px;font-weight:600}
.f{display:inline-block;width:18px;height:18px;border-radius:4px;font-style:normal;font-size:11px;text-align:center;line-height:18px;margin-right:2px;color:#fff;font-weight:700}.f.W{background:var(--good)}.f.D{background:var(--ink3)}.f.L{background:var(--bad)}
.fx{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line2)}.fx .h{text-align:right}.fx b{font-family:"Barlow Condensed",sans-serif;font-size:18px;min-width:52px;text-align:center}.fx em{grid-column:1/-1;font-style:normal;font-size:12px;color:var(--ink3);text-align:center;margin-top:-4px}
.cols3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.club{border-bottom:1px solid var(--line2);padding:8px 0}.club summary{font-family:Barlow,sans-serif;color:var(--ink);display:flex;align-items:center;gap:8px}.club small,.l small{color:var(--ink3)}
.kv{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;font-size:14px;margin:10px 0}.kv span{color:var(--ink3)}.kv b{font-weight:500}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}.chip{border:1px solid var(--line);background:var(--panel);color:var(--ink2);border-radius:999px;padding:5px 12px;font:inherit;font-weight:600;cursor:pointer}.chip.on{background:var(--accs);color:var(--acc);border-color:var(--acc)}
footer{text-align:center;color:var(--ink3);font-size:12.5px;padding:20px}
@media(max-width:700px){.cols3{grid-template-columns:1fr}.mast{font-size:26px}.hide-s{display:none}}
</style></head><body>
<header><div class="wrap"><div class="mast">${esc(L)}</div><div class="sub">${esc(slotLabel(G.cal.last || G.cal.date))} · ${seasonLabel(G.cal.season)} · after sim #${G.meta.simNo} · ${esc(date)}</div>
<nav>${navs.map(([k, l]) => `<a href="#${k}" data-p="${k}">${l}</a>`).join("")}</nav></div></header>
<main class="wrap">${news}${tables}${results}${stats}${transfers}${clubs}${hist}${gmHtml}</main>
<footer>Generated by Football GM · ${new Date().toLocaleString("en-GB")}</footer>
<script>
(function(){
  function show(){var h=(location.hash||"#news").slice(1);var pg=h.indexOf("club-")===0?"clubs":h;if(!document.getElementById(pg))pg="news";
    document.querySelectorAll(".pg").forEach(function(s){s.classList.toggle("on",s.id===pg)});
    document.querySelectorAll("nav a").forEach(function(a){a.classList.toggle("on",a.dataset.p===pg)});
    if(h.indexOf("club-")===0){var d=document.getElementById(h);if(d){d.open=true;d.scrollIntoView();}}else window.scrollTo(0,0);}
  window.addEventListener("hashchange",show);show();
  document.querySelectorAll(".chip").forEach(function(b){b.addEventListener("click",function(){document.querySelectorAll(".chip").forEach(function(x){x.classList.toggle("on",x===b)});var n=b.dataset.nat;document.querySelectorAll(".art").forEach(function(a){a.style.display=!n||a.dataset.nat===n?"":"none"})})});
})();
<\/script></body></html>`;
}

