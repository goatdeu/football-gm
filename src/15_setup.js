/* =====================================================================
   15 SETUP — start screen, new league wizard, opening files, settings
   ===================================================================== */

function saveKeyFor() {
  const f = G.meta.fileId;
  const home = App.gmId && G.gms[App.gmId] && G.gms[App.gmId].clubId || App.clubId;
  if (App.role === "gm") return "gm:" + f + ":" + home;
  if (App.role === "viewer") return null;
  return (App.role === "commissioner" ? "comm:" : "solo:") + f;
}
function applyTheme() { const r = document.documentElement; if (PREFS.theme === "auto") delete r.dataset.theme; else r.dataset.theme = PREFS.theme; }

/* ---------- Start screen ---------- */
const START = { view: "home", saves: null };
const WIZ = { step: 1, mode: "solo", role: "gm", prestige: false, name: "", year: 2026, cur: "€", nat: { de: 2 }, cfg: null, club: null, gmName: "", pw: "", filter: "", era: "history", moneyMode: "history", academy: "simple", rules: null, women: {} };
function wizRulesDefault() { const g = eraGlobal(WIZ.year); return { pointsWin: eraNation(WIZ.year, Object.keys(WIZ.nat)[0] || "de").pw, pointsDraw: 1, subs: g.subs, windows: g.windows, bosman: g.bosman, foreigners: g.foreigners, squadNumbers: g.squadNumbers, trainComp: g.trainComp, regMax: g.regMax || 25 }; }
const CURRENCIES = Object.values(CURRENCY_INFO).map(c => [c.sym, `${c.name} (${c.sym.trim()})`]);

function renderStart() {
  const root = document.getElementById("boot");
  if (START.saves === null) { START.saves = []; DB.all("saves").then(list => { START.saves = list.map(x => x.value).sort((a, b) => (b.savedAt || "").localeCompare(a.savedAt || "")); if (!G) renderStart(); }).catch(() => { START.saves = []; }); }
  let inner;
  if (START.view === "wizard") inner = wizardHtml();
  else inner = homeHtml();
  root.innerHTML = `<div class="start"><div class="inner">
    <div class="brand"><svg width="44" height="50" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 1.5 L38 6.5 V22 C38 33.5 30.5 40.5 20 44.5 C9.5 40.5 2 33.5 2 22 V6.5 Z" fill="var(--accent)"/><circle cx="20" cy="21" r="8" fill="none" stroke="#fff" stroke-width="2"/><path d="M20 13 v16 M12 21 h16" stroke="#fff" stroke-width="1.4" opacity=".7"/></svg>
      <div style="flex:1"><div class="t">Football GM</div><div class="s">Run the club. Hire the coach. Build a dynasty — alone or with friends.</div></div>${langSelect()}</div>
    ${inner}</div></div>`;
}

function homeHtml() {
  const saves = START.saves || [];
  const onl = onlineHomeHtml();
  const roleL = { solo: "Single player", commissioner: "Commissioner", gm: "General manager" };
  return `${onl}<div class="cols c3" style="margin-bottom:22px">
      <button class="choice" data-a="startNew"><span class="t">New league</span><span class="d">Pick real countries, set up divisions and choose your club. Play alone or as commissioner for friends.</span></button>
      <button class="choice" data-a="openLeague"><span class="t">Open league file</span><span class="d trp">Got a <b>.fgmleague</b> file from your commissioner? Open it here to run your club.</span></button>
      <button class="choice" data-a="quickStart"><span class="t">Quick start</span><span class="d">Germany, two divisions, single player. You pick a club and go.</span></button>
    </div>
    <section class="panel"><div class="panel-h"><h2>Continue</h2><span class="small muted">Saved in this browser</span></div>
      ${saves.length ? `<div class="list">${saves.map(s => `<div class="li"><span><b>${esc(s.name)}</b>${s.club ? " · " + esc(s.club) : ""}<br><span class="small muted">${roleL[s.role] || s.role} · ${seasonLabel(s.season)} · ${esc(s.date ? new Date(s.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "")} · sim #${s.simNo} · saved ${new Date(s.savedAt).toLocaleString()}</span></span>
        <span class="row"><button class="btn sm ghost" data-a="delSave" data-k="${esc(s.key)}">Delete</button><button class="btn sm pri" data-a="loadSave" data-k="${esc(s.key)}">Continue</button></span></div>`).join("")}</div>` : `<div class="empty">No saved leagues yet. Start a new one above.</div>`}
    </section>
    <div style="margin-top:14px"><button class="btn" data-a="hofHome">Hall of fame</button></div>
    <p class="small muted trp" style="margin-top:14px">Your games are stored in this browser only. Use <b>Export league file</b> inside the game to keep a backup or move to another device.</p>`;
}
A.startNew = () => { Object.assign(WIZ, { step: 1, cfg: null, club: null }); START.view = "wizard"; renderStart(); };
A.quickStart = async () => { Object.assign(WIZ, { step: 4, mode: "solo", name: "Bundesliga Dynasty", year: 2026, cur: "€", nat: { de: 2 }, club: null, era: "history", moneyMode: "history", academy: "simple", rules: null, women: {} }); WIZ.cfg = buildWizCfg(); START.view = "wizard"; await wizCreateWorld(); };
A.delSave = d => confirmBox("Delete this save?", "It is removed from this browser. Exported files are not affected.", "Delete", async () => { await DB.del("saves", d.k); START.saves = null; renderStart(); }, true);
A.loadSave = async d => { const rec = await DB.get("saves", d.k); if (!rec) { toast("Save not found"); return; } loadRecord(rec); };
function loadRecord(rec) {
  G = rec.data; migrate();
  Object.assign(App, { role: rec.role, clubId: rec.clubId, gmId: rec.gmId, pinHash: rec.pinHash || "", saveKey: rec.key, lastExport: rec.lastExport || null, lastExportSim: rec.lastExportSim ?? null, changedAt: 0, online: rec.online || null });
  if (!App.online && G.meta.onlineId && ONLINE.me && rec.role === "commissioner") { const l = ONLINE.me.leagues.find(x => x.id === G.meta.onlineId && x.my.role === "commissioner"); if (l) App.online = { id: l.id, role: "comm", name: l.name }; }
  if (App.online) { App.online.info = null; olStartPoll(); if (App.online.role === "gm") setTimeout(() => olCheckNew(false), 500); }
  markDirty(); PR_CACHE = new Map(); STAND_CACHE = { key: "", data: {} }; UNDO = null;
  START.view = "home";
  go(App.clubId ? "office" : isComm() ? "sim" : "news");
  render();
}
function migrate() {
  try { installClubProxy(); } catch (e) { console.warn("proxy", e); }
  try { applyHistoricNames(G.cal.season); migrateFamilies(); if (!G.refs) setupReferees(); syncWomenColors(); } catch (e) { console.warn("migrate", e); }
  G.gms = G.gms || {}; G.submissions = G.submissions || {}; G.retired = G.retired || {}; G.pendingKids = G.pendingKids || [];
  try { for (const c of Object.values(G.clubs)) { const rev = estRevenue(c), bill = wageBill(c.id); const maxW = Math.max(bill * 2.5, rev * 1.2 / 52); if (c.budget.wage > maxW) c.budget.wage = niceRound(Math.max(bill * 1.15, rev * .55 / 52)); const maxT = Math.max(c.cash, 0) + rev * 1.5; if (c.budget.transfer > maxT) c.budget.transfer = niceRound(Math.max(0, c.cash * .5)); } } catch (e) { console.warn("budget repair", e); }
  for (const c of Object.values(G.clubs)) { c.orders = c.orders || []; c.interventions = c.interventions || []; c.sponsorOffers = c.sponsorOffers || []; }
}

/* ---------- Wizard ---------- */
function buildWizCfg() {
  const ids = Object.keys(WIZ.nat);
  const cfg = defaultWorldConfig(ids, 2);
  cfg.nations.forEach(n => { n.women = WIZ.women[n.id] || 0; const want = WIZ.nat[n.id]; const all = NATIONS[n.id].tiers; n.tiers = all.slice(0, Math.min(want, all.length)).map((t, i) => { const prev = WIZ.cfg && WIZ.cfg.nations.find(x => x.id === n.id); const pt = prev && prev.tiers[i]; return pt || { name: t.name, size: t.size, rep: t.rep, regional: !!t.regional, promo: t.promo || (t.size >= 20 ? 3 : 2), groups: t.regional ? Object.keys(NATIONS[n.id].groups) : null }; }); n.cupTiers = Math.min(n.cupTiers || 3, n.tiers.length); const dp = (WIZ.deep || {})[n.id]; n.deep = dp && dp.scale && n.tiers.length >= 4 && hasDeep(n.id) ? { scale: dp.scale, to: Math.max(dp.to, n.tiers.length) } : null; });
  Object.assign(cfg, { leagueName: WIZ.name || defaultLeagueName(), mode: WIZ.mode, currency: WIZ.cur, startYear: WIZ.year });
  return cfg;
}
function defaultLeagueName() { const ids = Object.keys(WIZ.nat); if (ids.length === 1) return NATIONS[ids[0]].region ? NATIONS[ids[0]].name : NATIONS[ids[0]].name + " League"; const cf = new Set(ids.map(i => NATIONS[i].conf)); return cf.size === 1 && !cf.has("UEFA") ? (CONFEDERATIONS[[...cf][0]] + " Football League") : "European Football League"; }
function wizardHtml() {
  const st = WIZ.step;
  const steps = ["Basics", "Countries", "Divisions", "Your club"];
  let body = "", foot = "";
  if (st === 1) {
    body = `<div class="cols c2" style="margin-bottom:16px">
        <button class="choice ${WIZ.mode === "solo" ? "on" : ""}" data-a="wizMode" data-v="solo"><span class="t">Single player</span><span class="d">You run one club and press "Play sim" yourself.</span></button>
        <button class="choice ${WIZ.mode === "multi" ? "on" : ""}" data-a="wizMode" data-v="multi" ${canHostMulti() ? "" : "disabled"}><span class="t">Multiplayer (commissioner)</span><span class="d">${canHostMulti() ? "You host the league. Friends run clubs and send you team files; you import them and run the sims. OOTP-style." : `🔒 <span>${hostMultiWhy()}</span>`}</span></button></div>
      ${wizRoleHtml()}
      <section class="panel"><div class="form g3">
        <label class="f">League name<input type="text" data-i="wiz" data-k="name" value="${esc(WIZ.name)}" placeholder="${esc(defaultLeagueName())}"></label>
        <label class="f">First season<input type="number" min="1950" max="2060" data-c="wiz" data-k="year" value="${WIZ.year}"><span class="h">Any year from 1950. ${seasonLabel(WIZ.year)} season.</span></label>
        <label class="f">Currency<select data-c="wiz" data-k="cur">${CURRENCIES.map(([v, l]) => `<option value="${v}" ${WIZ.cur === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
        ${WIZ.mode === "multi" ? `<label class="f">Commissioner password<input type="password" data-i="wiz" data-k="pw" value="${esc(WIZ.pw)}" placeholder="At least 3 characters"><span class="h">Protects the commissioner role when the league file is opened.</span></label>` : ""}
      </div></section>
      <section class="panel"><div class="panel-h"><h3>Rules</h3><span class="small muted">You can change these later in Editors → Rules</span></div>
        <div class="cols c2" style="margin-bottom:12px">
          <button class="choice ${WIZ.era === "history" ? "on" : ""}" data-a="wizEra" data-v="history"><span class="t">Follow football history</span><span class="d">Rules match the year and change as seasons pass: two points for a win before the mid-90s, fewer substitutes, no transfer windows before 2002, the Bosman ruling in 1996, foreign-player limits, fixed shirt numbers from 1994.</span></button>
          <button class="choice ${WIZ.era === "custom" ? "on" : ""}" data-a="wizEra" data-v="custom"><span class="t">Custom rules</span><span class="d">Pick every rule yourself. They stay fixed until you change them.</span></button></div>
        ${WIZ.era === "history" ? `<p class="small ink2" style="margin:0">In ${seasonLabel(WIZ.year)}: ${(() => { const g = eraGlobal(WIZ.year); return `${eraNation(WIZ.year, Object.keys(WIZ.nat)[0] || "de").pw} points for a win, ${g.subs ? plural(g.subs, "substitute") : "no substitutes"}, ${g.windows ? "transfer windows" : "transfers all season"}, ${g.bosman ? "free transfers when contracts end" : "compensation for out-of-contract players"}${g.foreigners ? `, max ${g.foreigners} foreign players per team` : ""}${g.squadNumbers ? ", squad numbers" : ", shirts numbered 1–11"}`; })()}.</p>` : (() => { const r = WIZ.rules || (WIZ.rules = wizRulesDefault()); const sel = (k, opts) => `<select data-c="wizR" data-k="${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(r[k]) === String(v) ? "selected" : ""}>${l}</option>`).join("")}</select>`; return `<div class="form g4">
          <label class="f">Points for a win${sel("pointsWin", [[2, "2 points"], [3, "3 points"]])}</label>
          <label class="f">Points for a draw${sel("pointsDraw", [[1, "1 point"], [0, "0 points"]])}</label>
          <label class="f">Substitutes${sel("subs", [[0, "None"], [1, "1"], [2, "2"], [3, "3"], [5, "5"]])}</label>
          <label class="f">Transfer windows${sel("windows", [[true, "Summer + January"], [false, "Transfers all season"]])}</label>
          <label class="f">Out-of-contract players${sel("bosman", [[true, "Leave for free (Bosman)"], [false, "Need compensation"]])}</label>
          <label class="f">Foreign players per team${sel("foreigners", [[0, "No limit"], [2, "Max 2"], [3, "Max 3"], [4, "Max 4"], [5, "Max 5"]])}</label>
          <label class="f">Shirt numbers${sel("squadNumbers", [[true, "Fixed squad numbers"], [false, "1–11 per match"]])}</label>
          <label class="f">Squad registration${sel("regMax", [[0, "Off"], [22, "22 players (U21 free)"], [25, "25 players (U21 free)"], [30, "30 players (U21 free)"]])}</label>
          <label class="f">Training compensation${sel("trainComp", [[true, "Yes — youth clubs get paid on moves abroad"], [false, "No"]])}</label></div>`; })()}
        <div class="form g2" style="margin-top:14px">
          <label class="f">Money<select data-c="wiz" data-k="moneyMode"><option value="history" ${WIZ.moneyMode === "history" ? "selected" : ""}>Historic levels — wages, fees and prices of ${WIZ.year}, with inflation over time</option><option value="modern" ${WIZ.moneyMode === "modern" ? "selected" : ""}>Modern levels, fixed</option></select></label>
          <label class="check" style="grid-column:1/-1"><input type="checkbox" data-c="wizCont" ${WIZ.cont !== false ? "checked" : ""}> Continental club competitions (European Cup, Champions League … depending on the year)</label>
          <label class="check" style="grid-column:1/-1"><input type="checkbox" data-c="wizCar" ${WIZ.careers !== false ? "checked" : ""}> Invent career histories for existing players (past clubs, appearances and goals)</label>
          <label class="f">Youth academies<select data-c="wiz" data-k="academy"><option value="simple" ${WIZ.academy === "simple" ? "selected" : ""}>Simple — head of youth runs it, you make key decisions</option><option value="complex" ${WIZ.academy === "complex" ? "selected" : ""}>Complex — GMs set up youth teams, staff, budget split and youth leagues</option></select></label>
        </div></section>`;
    foot = `<button class="btn" data-a="wizHome">Back</button><button class="btn pri" data-a="wizNext">Next: countries</button>`;
  } else if (st === 2) {
    const q = (WIZ.natQ || "").trim().toLowerCase(); const allN = WIZ.natF === "all" || !!q;
    const natOk = n => !n.region && nationAvailable(n.id, WIZ.year);
    const shown = n => natOk(n) && (allN || isMajorNation(n.id) || WIZ.nat[n.id]) && (!q || wizName(n.id).toLowerCase().includes(q) || tr(wizName(n.id)).toLowerCase().includes(q));
    const hidden = Object.values(NATIONS).filter(n => natOk(n) && !shown(n)).length;
    const card = n => `<button class="${WIZ.nat[n.id] ? "on" : ""}" data-a="wizNat" data-v="${n.id}"><span style="font-size:20px">${wizFlag(n.id)}</span><span>${esc(wizName(n.id))}${n.historic ? ` <span class="badge">until ${n.historic.until + 1}</span>` : ""}${hasDeep(n.id) ? ` <span class="badge info">full pyramid</span>` : ""}<br><span class="tiny muted">${n.tiers.length} tiers available</span></span></button>`;
    const regs = regionList().filter(r => !q || r.name.toLowerCase().includes(q) || tr(r.name).toLowerCase().includes(q) || r.members.some(m => NATIONS[m] && wizName(m).toLowerCase().includes(q)));
    body = `<p class="ink2" style="margin-top:0">Choose one or more countries — or a fictional region that crosses borders. Each has its own divisions, cup and newspaper, with local club, player and city names. All club and player names are fictional. You can also add women's leagues.</p>
      <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:4px">${btnGroup("natf", [["major", "Major nations"], ["all", "All nations"]], allN && !q ? "all" : WIZ.natF === "all" ? "all" : "major", "wizNatF")}<input type="text" data-i="wizNatQ" value="${esc(WIZ.natQ || "")}" placeholder="Find a country or region" style="max-width:260px"></div>
      ${Object.entries(CONFEDERATIONS).map(([cf, label]) => { const ns = Object.values(NATIONS).filter(n => n.conf === cf && shown(n)).sort((a, b) => (isMajorNation(b.id) - isMajorNation(a.id)) || b.strength - a.strength); return ns.length ? `<h3 style="margin:14px 0 6px">${label}</h3><div class="nat-pick">${ns.map(card).join("")}</div>` : ""; }).join("")}
      ${hidden && !allN ? `<p class="small muted" style="margin:10px 0 0">${hidden} smaller nations are hidden. <button class="btn sm" data-a="wizNatF" data-t="natf" data-v="all">Show all nations</button></p>` : ""}
      ${regs.length ? `<h3 style="margin:18px 0 2px">Fictional regions</h3><p class="small muted" style="margin:0 0 6px">Leagues that cross borders or cover one region. Every city keeps its real country: clubs are named the local way and sign local players.</p>
      <div class="nat-pick reg-pick">${regs.map(r => `<button class="${WIZ.nat[r.id] ? "on" : ""}" data-a="wizNat" data-v="${r.id}"><span style="font-size:20px">${wizFlag(r.id)}</span><span><b>${esc(r.name)}</b><br><span class="tiny muted">${esc(r.blurb || "")}</span><br><span class="tiny">${r.members.map(m => wizFlag(m)).join(" ")}</span></span></button>`).join("")}</div>` : ""}
      ${Object.keys(WIZ.nat).length ? `<section class="panel" style="margin-top:16px"><div class="panel-h"><h3>How many divisions per country?</h3><span class="small muted">More divisions = more clubs = slower sims</span></div>
        <div class="list">${Object.keys(WIZ.nat).map(id => { const n = NATIONS[id]; const W = WOMEN_TIERS[id] || []; const dp = (WIZ.deep || {})[id]; const DD = DEEP_DATA[id];
          return `<div class="li" style="flex-wrap:wrap;gap:8px"><span>${wizFlag(id)} <b>${esc(wizName(id))}</b> <span class="small muted">${n.tiers.slice(0, WIZ.nat[id]).map(t => t.name + (t.regional ? " (regional)" : "")).join(" · ")}${WIZ.women[id] ? " · " + W.slice(0, WIZ.women[id]).map(t => t.name).join(" · ") : ""}</span></span><span class="row" style="gap:10px;flex-wrap:wrap"><span class="small muted">Men</span>${btnGroup("wn-" + id, n.tiers.map((t, i) => [String(i + 1), String(i + 1)]), String(WIZ.nat[id]), "wizTiers")}${W.length ? `<span class="small muted">Women</span>${btnGroup("ww-" + id, [["0", "None"], ...W.map((t, i) => [String(i + 1), String(i + 1)])], String(WIZ.women[id] || 0), "wizWomen")}` : ""}</span>
          ${DD ? `<div class="deep-row" style="flex-basis:100%;display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding-top:4px"><span class="small muted">Amateur pyramid below</span>${btnGroup("wd-" + id, [["0", "Off"], ["c", "Compact"], ["r", "Realistic"]], dp && dp.scale ? dp.scale : "0", "wizDeep")}${dp && dp.scale ? `<label class="small" style="display:flex;gap:6px;align-items:center">down to <select data-c="wizDeepTo" data-n="${id}" style="width:auto">${DD.names.map((nm, a) => a >= WIZ.nat[id] ? `<option value="${a}" ${dp.to === a ? "selected" : ""}>${esc(nm)} (tier ${a + 1})</option>` : "").join("")}</select></label><span class="tiny muted">≈ ${deepEstimate(id).toLocaleString()} amateur clubs, simulated lightly (results & tables, no squads)</span>` : ""}</div>` : ""}</div>`; }).join("")}</div>
        <p class="small muted" style="margin-top:8px">About ${wizClubCount()} fully simulated clubs in total.</p></section>` : ""}`;
    foot = `<button class="btn" data-a="wizBack">Back</button><button class="btn pri" data-a="wizNext" ${Object.keys(WIZ.nat).length ? "" : "disabled"}>Next: divisions</button>`;
  } else if (st === 3) {
    const cfg = WIZ.cfg;
    body = `<p class="ink2" style="margin-top:0">Fine-tune each division, or just press Create. Regional divisions split into groups by region (for example North and South); each group winner goes up.</p>
      ${cfg.nations.map((n, ni) => `<section class="panel"><div class="panel-h"><h3>${wizFlag(n.id)} ${esc(wizName(n.id))}</h3>
        <label class="f" style="flex-direction:row;align-items:center;gap:8px">Cup for top <select data-c="wizCup" data-n="${ni}" style="width:auto">${n.tiers.map((t, i) => `<option value="${i + 1}" ${n.cupTiers === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select> tiers</label></div>
        <div class="tw"><table class="t compact"><thead><tr><th>Tier</th><th>Name</th><th class="num">Clubs</th><th class="num">Level</th><th>Regional</th><th class="num">Up</th></tr></thead><tbody>
        ${n.tiers.map((t, ti) => `<tr><td class="num">${ti + 1}</td><td><input type="text" data-c="wizT" data-n="${ni}" data-t="${ti}" data-k="name" value="${esc(t.name)}"></td>
          <td><select data-c="wizT" data-n="${ni}" data-t="${ti}" data-k="size">${[8, 10, 12, 14, 16, 18, 20, 22, 24].map(v => `<option ${t.size === v ? "selected" : ""}>${v}</option>`).join("")}</select></td>
          <td><input type="number" min="10" max="99" data-c="wizT" data-n="${ni}" data-t="${ti}" data-k="rep" value="${t.rep}" style="width:70px"></td>
          <td>${ti > 0 ? `<label class="check"><input type="checkbox" data-c="wizT" data-n="${ni}" data-t="${ti}" data-k="regional" ${t.regional ? "checked" : ""}> ${t.regional ? esc((t.groups || Object.keys(NATIONS[n.id].groups)).join(", ")) : "No"}</label>` : '<span class="muted small">—</span>'}</td>
          <td>${ti > 0 ? `<select data-c="wizT" data-n="${ni}" data-t="${ti}" data-k="promo">${[1, 2, 3, 4].map(v => `<option ${t.promo === v ? "selected" : ""}>${v}</option>`).join("")}</select>` : '<span class="muted small">—</span>'}</td></tr>`).join("")}
        </tbody></table></div><p class="tiny muted" style="margin-top:6px">"Level" is the division's reputation: it drives player quality, wages and TV money. "Up" = promotion places per division (relegation matches automatically).</p>
        <details style="margin-top:10px" ${WIZ.advOpen || n.tiers.some(t => t.fmt && (t.fmt.split || t.fmt.po || (t.fmt.rr && t.fmt.rr !== 2))) ? "open" : ""}><summary class="small" style="cursor:pointer"><b>Advanced: season format</b> <span class="muted">rounds, championship groups, play-offs</span></summary><div style="margin-top:8px">${fmtEditor(n.tiers, "wiz", ni, ["de", "dd", "at", "nl", "dk", "se", "be"].includes(n.id) || !!NATIONS[n.id].winter)}</div></details></section>`).join("")}
      ${WIZ.cont !== false ? `<section class="panel"><details ${WIZ.intl ? "open" : ""}><summary style="cursor:pointer"><b>Advanced: international competitions</b> <span class="small muted">continental cups, Club World Cup, your own international cups</span></summary><div style="margin-top:10px">${intlEditor(WIZ.intl || {}, Object.keys(WIZ.nat), WIZ.year, "wiz")}</div></details></section>` : ""}`;
    foot = `<button class="btn" data-a="wizBack">Back</button><button class="btn pri" data-a="wizCreate">Create the world</button>`;
  } else if (st === 4) {
    if (!G) return `<section class="panel"><div class="empty">Creating the world…</div></section>`;
    const q = WIZ.filter.toLowerCase();
    body = `<p class="ink2 trp" style="margin-top:0">${WIZ.mode === "multi" ? "Pick the club <b>you</b> want to run as a GM — or none if you only want to be the commissioner. You add your friends' clubs afterwards under <b>General managers</b>." : WIZ.prestige ? "Prestige mode: you can't pick just any club. Choose one of the clubs that would hire you. With only a few divisions even the smallest club is a big job — add lower divisions for a real climb from the bottom." : "Pick the club you want to run. Bigger clubs have higher expectations — a small club is a gentler start."}</p>
      ${wizProfileHtml()}${WIZ.prestige && WIZ.mode !== "multi" ? wizOffersHtml() : `<div class="form g2" style="margin-bottom:12px"><label class="f">Find a club<input type="text" data-i="wizFilter" value="${esc(WIZ.filter)}" placeholder="Club or city"></label></div>
      ${Object.values(G.nations).map(n => allTiers(n).map(t => t.divisions.map(did => { const d = G.divisions[did]; const cs = d.clubIds.map(id => G.clubs[id]).filter(c => !q || c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q)).sort((a, b) => b.rep - a.rep); if (!cs.length) return ""; return `<section class="panel"><div class="panel-h"><h3>${flagSvg(n.id)} ${esc(d.name)}</h3><span class="small muted">${plural(cs.length, "club")}</span></div>
        <div class="tw"><table class="t compact"><thead><tr><th>Club</th><th>City</th><th class="num">Reputation</th><th class="num">Squad</th><th class="num">Budget</th><th>Expectation</th><th></th></tr></thead><tbody>${cs.map(c => `<tr class="${WIZ.club === c.id ? "sel" : ""}"><td><span class="clubname">${crest(c, 16)} <b>${esc(c.name)}</b></span></td><td>${esc(c.city)}</td><td class="num">${c.rep}</td><td class="num">${Math.round(squadStrength(c.id))}</td><td class="num">${fmtMoney(c.budget.transfer)}</td><td class="small">${esc(c.objectives.label)}</td><td><button class="btn sm ${WIZ.club === c.id ? "pri" : ""}" data-a="wizClub" data-id="${c.id}">${WIZ.club === c.id ? "Selected" : "Choose"}</button></td></tr>`).join("")}</tbody></table></div></section>`; }).join("")).join("")).join("")}`}`;
    foot = `<button class="btn" data-a="wizRestart">Start over</button>${WIZ.mode === "multi" ? `<button class="btn" data-a="wizFinish" data-none="1">Commissioner only</button>` : ""}<button class="btn pri" data-a="wizFinish" ${WIZ.club ? "" : "disabled"}>${WIZ.club ? "Start with " + esc(G.clubs[WIZ.club].name) : "Choose a club"}</button>`;
  }
  return `<div class="steps">${steps.map((s, i) => `<span class="${i + 1 === st ? "on" : i + 1 < st ? "done" : ""}">${i + 1}. ${s}</span>`).join("")}</div>
    ${body}<div class="row" style="justify-content:flex-end;margin-top:16px;position:sticky;bottom:0;padding:12px 0;background:var(--bg)">${foot}</div>`;
}
function wizClubCount() { let n = 0; for (const id in WIZ.nat) { for (const w of (WOMEN_TIERS[id] || []).slice(0, WIZ.women[id] || 0)) n += w.size; const t = NATIONS[id].tiers.slice(0, WIZ.nat[id]); for (const x of t) n += x.size * (x.regional ? Object.keys(NATIONS[id].groups).length : 1); } return n; }
A.wizHome = () => { START.view = "home"; renderStart(); };
A.wizMode = d => { if (d.v === "multi" && !canHostMulti()) { toast(hostMultiWhy(), 4000); return; } WIZ.mode = d.v; renderStart(); };
A.wizBack = () => { WIZ.step = Math.max(1, WIZ.step - 1); renderStart(); };
A.wizNext = () => {
  if (WIZ.mode === "multi" && !canHostMulti()) { WIZ.mode = "solo"; toast(hostMultiWhy(), 4000); renderStart(); return; }
  if (WIZ.step === 1 && WIZ.mode === "multi" && WIZ.pw.length < 3) { toast("Set a commissioner password (3+ characters)"); return; }
  if (WIZ.step === 2) WIZ.cfg = buildWizCfg();
  WIZ.step++; renderStart(); window.scrollTo(0, 0);
};
A.wizNat = d => { if (WIZ.nat[d.v]) { delete WIZ.nat[d.v]; if (WIZ.deep) delete WIZ.deep[d.v]; } else WIZ.nat[d.v] = Math.min(2, NATIONS[d.v].tiers.length); renderStart(); };
A.wizTiers = d => { const id = d.t.slice(3); WIZ.nat[id] = +d.v; const dp = (WIZ.deep || {})[id]; if (dp && dp.scale) { if (+d.v < 4) dp.scale = null; else dp.to = Math.max(dp.to, +d.v); } renderStart(); };
A.wizNatF = d => { WIZ.natF = d.v; if (d.v === "major") WIZ.natQ = ""; renderStart(); };
I.wizNatQ = el => { WIZ.natQ = el.value; clearTimeout(WIZ._tq); WIZ._tq = setTimeout(() => { const pos = el.selectionStart; renderStart(); const n = document.querySelector('[data-i="wizNatQ"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 250); };
A.wizDeep = d => { const id = d.t.slice(3); WIZ.deep = WIZ.deep || {}; if (d.v === "0") { delete WIZ.deep[id]; renderStart(); return; } const DD = DEEP_DATA[id]; if (WIZ.nat[id] < 4) WIZ.nat[id] = 4; const prev = WIZ.deep[id]; WIZ.deep[id] = { scale: d.v, to: prev && prev.to ? Math.max(prev.to, WIZ.nat[id]) : Math.min(DD.names.length - 1, d.v === "r" ? DD.names.length - 1 : WIZ.nat[id] + 4) }; renderStart(); };
C.wizDeepTo = el => { const id = el.dataset.n; if (WIZ.deep && WIZ.deep[id]) WIZ.deep[id].to = +el.value; renderStart(); };
function wizName(id) { const h = histNat(id, WIZ.year); return h ? h.name : NATIONS[id] ? NATIONS[id].name : id; }
function deepEstimate(id) { const dp = WIZ.deep && WIZ.deep[id]; const DD = DEEP_DATA[id]; if (!dp || !dp.scale || !DD) return 0; let n = 0, prev = 0; for (let a = WIZ.nat[id]; a <= dp.to; a++) { const c = Math.max((DD.counts[dp.scale] || {})[a] || prev, a === WIZ.nat[id] ? 5 : 1); n += c * (DD.sizes[a] || 14); prev = c; } return n; }
A.wizWomen = d => { WIZ.women[d.t.slice(3)] = +d.v; renderStart(); };
I.wiz = el => { WIZ[el.dataset.k] = el.value; };
I.wizFilter = el => { WIZ.filter = el.value; clearTimeout(WIZ._t); WIZ._t = setTimeout(() => { const pos = el.selectionStart; renderStart(); const n = document.querySelector('[data-i="wizFilter"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 250); };
C.wiz = el => { const k = el.dataset.k; if (k === "year") { WIZ.year = clamp(Math.round(+el.value || 2026), 1950, 2060); WIZ.rules = null; for (const id in WIZ.nat) if (!nationAvailable(id, WIZ.year)) delete WIZ.nat[id]; renderStart(); } else WIZ[k] = el.value; };
C.wizCont = el => { WIZ.cont = el.checked; };
C.wizCar = el => { WIZ.careers = el.checked; };
A.wizEra = d => { WIZ.era = d.v; if (d.v === "custom" && !WIZ.rules) WIZ.rules = wizRulesDefault(); renderStart(); };
C.wizR = el => { const k = el.dataset.k; const v = el.value; WIZ.rules[k] = v === "true" ? true : v === "false" ? false : +v; };
C.wizCup = el => { WIZ.cfg.nations[+el.dataset.n].cupTiers = +el.value; };
C.wizT = el => { const n = WIZ.cfg.nations[+el.dataset.n]; const t = n.tiers[+el.dataset.t]; const k = el.dataset.k;
  if (k === "regional") { t.regional = el.checked; t.groups = el.checked ? Object.keys(NATIONS[n.id].groups) : null; renderStart(); }
  else if (k === "name") t.name = el.value; else t[k] = clamp(+el.value || 0, 1, 99); };
A.wizCreate = () => wizCreateWorld();
async function wizCreateWorld() {
  WIZ.cfg.leagueName = WIZ.name.trim() || defaultLeagueName(); WIZ.cfg.mode = WIZ.mode; WIZ.cfg.currency = WIZ.cur; WIZ.cfg.startYear = WIZ.year; WIZ.cfg.era = WIZ.era; WIZ.cfg.moneyMode = WIZ.moneyMode; WIZ.cfg.academy = WIZ.academy; WIZ.cfg.careers = WIZ.careers !== false; WIZ.cfg.rules = { ...(WIZ.era === "custom" ? (WIZ.rules || wizRulesDefault()) : {}), continental: WIZ.cont !== false, ...(WIZ.intl || {}) };
  if (WIZ.mode === "multi") WIZ.cfg.commPwHash = await sha("comm|" + WIZ.pw);
  showBusy("Building the world — clubs, players, staff, history…"); await tick(); await tick();
  try { createWorld(WIZ.cfg); markDirty(); }
  catch (e) { console.error(e); hideBusy(); G = null; toast("World creation failed: " + e.message, 5000); return; }
  hideBusy(); WIZ.step = 4; WIZ.club = null; G_PENDING = G; renderStart();
}
let G_PENDING = null;
// While picking a club G exists but the app isn't "running" yet — render() would switch frames, so keep the wizard in charge.
A.wizClub = d => { WIZ.club = d.id; renderStart(); };
A.wizRestart = () => { G = null; G_PENDING = null; WIZ.step = 1; renderStart(); };
A.wizFinish = d => {
  const cid = d.none ? null : WIZ.club;
  if (WIZ.prestige && WIZ.mode !== "multi" && cid && !wizOffers().some(c => c.id === cid)) { toast("In prestige mode you can only pick one of your job offers"); return; }
  const prof = { ...wizProf() }; const name = [prof.fn, prof.ln].filter(Boolean).join(" ").trim() || WIZ.gmName.trim() || (WIZ.role === "manager" ? "The Manager" : "The GM");
  const g = d._g || { id: "g" + randomId(6), name, clubId: null, pinHash: "", joined: G.cal.date, sacked: null, local: true, role: WIZ.role || "gm", profile: prof };
  G.settings.role = WIZ.role || "gm";
  if (WIZ.prestige && WIZ.mode !== "multi") { G.meta.prestige = true; G.settings.boardFiring = "always"; if (!g.prestige) prestigeInit(g); }
  if (cid && (WIZ.blocked || []).includes(cid)) { toast("This club has ended the talks — pick another one"); return; }
  if (cid && WIZ.mode !== "multi" && !d.terms) {
    const talks = boost => openConTalks(g, G.clubs[cid], { boost, onSign: t => A.wizFinish({ terms: t, gid: g.id, _g: g }), onOff: () => { (WIZ.blocked = WIZ.blocked || []).push(cid); WIZ.club = null; renderStart(); } });
    if (WIZ.prestige) openInterview(g, G.clubs[cid], { noFail: true, onPass: talks }); else talks(0);
    return;
  }
  if (cid) { G.gms[g.id] = g; assignGM(G.clubs[cid], g); if (d.terms) negApply(g, G.clubs[cid], d.terms); }
  G.news = G.news || [];
  newsSeasonPreviewSafe();
  App.role = WIZ.mode === "multi" ? "commissioner" : "solo";
  App.clubId = cid; App.gmId = cid ? g.id : null; App.pinHash = ""; App.lastExport = null; App.lastExportSim = null; App.changedAt = 0; App.online = null;
  App.saveKey = saveKeyFor(); G_PENDING = null; START.view = "home"; START.saves = null;
  saveNow();
  location.hash = cid ? "#/office" : "#/gms"; parseHash(); render();
  toast(cid ? "Welcome to " + G.clubs[cid].name + "!" : "League created. Add your GMs next.", 3500);
};
function newsSeasonPreviewSafe() { try { if (!G.news.some(n => n.type === "preview")) newsSeasonPreview(); } catch (e) { console.warn("preview", e); } }

/* ---------- Opening a league file ---------- */
let LOADED = null;
A.openLeague = () => { const inp = document.getElementById("file-in"); inp.value = ""; inp.accept = ".fgmleague,.json,.gz"; inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const obj = await readFileSmart(f); if (obj.format !== "fgm-league" || !obj.data) throw new Error(obj.format === "fgm-team" ? "This is a team file. Team files are imported by the commissioner in the Sim center." : "This is not a Football GM league file."); LOADED = obj; showModal(roleWindow); } catch (e) { toast(e.message, 5000); } }; inp.click(); };
function roleWindow() {
  const d = LOADED.data; const hum = Object.values(d.clubs).filter(c => c.human).sort((a, b) => a.name.localeCompare(b.name));
  const sel = App.tabs.roleSel || (hum[0] ? hum[0].id : "");
  return { title: `<h2>${esc(d.meta.leagueName)}</h2>`, sub: `Sim #${d.meta.simNo} · ${esc(slotLabelFor(d))}`, size: "narrow",
    body: `<div class="stack">
      ${hum.length ? `<section class="panel"><h3 style="margin:0 0 8px">I'm a general manager</h3><div class="form"><label class="f">My club<select id="ro-club">${hum.map(c => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.name)} — ${esc(d.gms[c.human] ? d.gms[c.human].name : "GM")}</option>`).join("")}</select></label><label class="f">PIN<input id="ro-pin" type="password" autocomplete="off"><span class="h">Your commissioner gave you this PIN.</span></label><button class="btn pri" data-a="roleGM">Open my club</button></div></section>` : ""}
      <section class="panel"><h3 style="margin:0 0 8px">I'm the commissioner</h3><div class="form"><label class="f">Commissioner password<input id="ro-pw" type="password" autocomplete="off"></label><button class="btn" data-a="roleComm">Open as commissioner</button></div></section>
      <button class="btn ghost" data-a="roleView">Just look around (read-only)</button></div>`,
    foot: `<button class="btn" data-a="close">Cancel</button>` };
}
function slotLabelFor(d) { const g0 = G; G = d; try { return slotLabel(d.cal.date); } finally { G = g0; } }
A.roleGM = async () => {
  const cid = document.getElementById("ro-club").value; const pin = document.getElementById("ro-pin").value.trim();
  const d = LOADED.data; const c = d.clubs[cid]; const gm = c && d.gms[c.human];
  if (!gm) { toast("No GM for that club"); return; }
  const h = await sha("pin|" + pin); if (gm.pinHash && h !== gm.pinHash) { toast("Wrong PIN"); return; }
  const key = "gm:" + d.meta.fileId + ":" + cid;
  const prev = await DB.get("saves", key).catch(() => null);
  const start = () => { closeModal(); G = d; migrate(); Object.assign(App, { role: "gm", clubId: cid, gmId: gm.id, pinHash: h, saveKey: key, lastExport: null, lastExportSim: null, changedAt: 0, online: null }); markDirty(); PR_CACHE = new Map(); STAND_CACHE = { key: "", data: {} }; LOADED = null; saveNow(); location.hash = "#/office"; parseHash(); render(); toast(`Sim #${G.meta.simNo} loaded. Make your moves, then export your team file.`, 4200); };
  if (prev && prev.simNo > d.meta.simNo) confirmBox("This file is older than your save", `Your saved game is at sim #${prev.simNo}, this file at sim #${d.meta.simNo}. Open the older file anyway?`, "Open anyway", start, true);
  else if (prev && prev.simNo === d.meta.simNo && prev.data && prev.data.clubs[cid] && prev.data.clubs[cid].orders.length) confirmBox("Keep your work?", `You already worked on sim #${d.meta.simNo} in this browser (${plural(prev.data.clubs[cid].orders.length, "order")}). Continue with that, or start fresh from the file?`, "Continue my work", () => { closeModal(); LOADED = null; loadRecord(prev); });
  else start();
};
A.roleComm = async () => {
  const d = LOADED.data; const pw = document.getElementById("ro-pw").value;
  if (d.meta.commPwHash && (await sha("comm|" + pw)) !== d.meta.commPwHash) { toast("Wrong password"); return; }
  const key = (d.meta.mode === "multi" ? "comm:" : "solo:") + d.meta.fileId;
  const prev = await DB.get("saves", key).catch(() => null);
  const start = () => { closeModal(); G = d; migrate(); const own = Object.values(G.gms).find(g => g.local && g.clubId); Object.assign(App, { role: d.meta.mode === "multi" ? "commissioner" : "solo", clubId: own ? own.clubId : null, gmId: own ? own.id : null, pinHash: "", saveKey: key, lastExport: null, lastExportSim: null, changedAt: 0, online: null }); markDirty(); PR_CACHE = new Map(); STAND_CACHE = { key: "", data: {} }; LOADED = null; saveNow(); location.hash = App.clubId && App.role === "solo" ? "#/office" : "#/sim"; parseHash(); render(); };
  if (prev && prev.simNo > d.meta.simNo) confirmBox("Your save is newer", `Your saved league is at sim #${prev.simNo}; the file is at sim #${d.meta.simNo}. Replace your save with the file?`, "Replace", start, true);
  else start();
};
A.roleView = () => { closeModal(); G = LOADED.data; migrate(); Object.assign(App, { role: "viewer", clubId: null, gmId: null, saveKey: null, online: null }); markDirty(); LOADED = null; location.hash = "#/news"; parseHash(); render(); };

/* ---------- Settings & help ---------- */
VIEWS.settings = () => {
  const role = App.role;
  const c = viewerClub();
  return `<div class="page-h"><div><h1>Settings & help</h1><div class="sub">${esc(G.meta.leagueName)} · ${role === "gm" ? "General manager of " + esc(c ? c.name : "") : role === "commissioner" ? "Commissioner" : role === "viewer" ? "Read-only view" : "Single player"}</div></div></div>
  <div class="cols c2">
    <section class="panel"><div class="panel-h"><h3>Display</h3></div>
      <div class="between" style="margin-bottom:12px"><span>Language</span>${langSelect()}</div>
      <div class="between" style="margin-bottom:12px"><span>Show wages</span>${btnGroup("wage", [["weekly", "Weekly"], ["monthly", "Monthly"], ["annual", "Annual"]], PREFS.wage, "setWageMode")}</div>
      <div class="between" style="margin-bottom:12px"><span>Theme</span>${btnGroup("theme", [["auto", "Automatic"], ["light", "Light"], ["dark", "Dark"]], PREFS.theme, "setTheme")}</div>
      <div class="between"><span>Money<br><span class="tiny muted">Local: foreign clubs' amounts in their own currency, ${esc(CUR().trim())} in brackets</span></span>${btnGroup("lc", [["0", "One currency"], ["1", "Local currencies"]], PREFS.localCur ? "1" : "0", "setLocalCur")}</div>
    </section>
    <section class="panel"><div class="panel-h"><h3>Files</h3></div>
      <div class="stack">
        ${role === "gm" ? `<button class="btn pri" data-a="exportTeam">Export team file</button><button class="btn" data-a="openLeague">Open a newer league file</button>` : ""}
        ${isComm() ? `<button class="btn pri" data-a="exportLeague">Export league file</button><button class="btn" data-a="exportSite">Export league website</button>` : ""}
        ${role === "gm" || role === "viewer" ? `<button class="btn" data-a="exportSite">Export league website</button>` : ""}
        ${App.saveKey ? `<button class="btn" data-a="saveManual">Save now</button>` : ""}
        <button class="btn ghost" data-a="quit">Back to the main menu</button>
      </div>
      <p class="tiny muted" style="margin-top:8px">Games save automatically in this browser after every change.</p>
    </section>
  </div>
  <section class="panel" style="margin-top:14px"><div class="panel-h"><h2>How this game works</h2></div>
    <div class="cols c2 small ink2" style="line-height:1.65">
      <div><h3>You are the general manager</h3>
        <p class="trp">You run the club: you hire and fire the head coach and staff, buy and sell players, negotiate contracts, manage money, the stadium and sponsors. The <b>head coach</b> runs the team — picks the XI, sets tactics and plans training.</p>
        <p class="trp">You <i>can</i> overrule him under <b>Tactics & coach</b>, but every intervention costs relationship points. Some personalities refuse certain orders outright: a Disciplinarian never accepts a lineup, a Philosopher guards his formation. If the relationship falls apart he leaks to the press, asks to leave or resigns.</p>
        <h3>The calendar</h3>
        <p class="trp">Every game week has two sims: <b>midweek</b> (Wednesday) and <b>weekend</b> (Saturday). League games are mostly at weekends, cup ties midweek. Each sim you can negotiate, change training and — if you have a game — set match tactics.</p>
        <h3>Orders</h3>
        <p class="trp">Anything that involves another club, a player or money becomes an <b>order</b> that is carried out at the next sim: bids, contract offers, staff hires, sponsor choices, building projects. Check <b>Orders</b> in the top bar.</p></div>
      <div><h3>Multiplayer, step by step</h3>
        <ol style="padding-left:18px;margin-top:4px">
          <li class="trp"><b>Commissioner</b> creates a multiplayer league, adds GMs with PINs and presses <b>Export league file</b>.</li>
          <li class="trp">The file goes to every GM (group chat, cloud folder, e-mail) together with this HTML game file.</li>
          <li class="trp"><b>GMs</b> open the game, choose <b>Open league file</b>, pick their club and enter their PIN.</li>
          <li class="trp">GMs make their moves, then press <b>Export team file</b> and send that small file back.</li>
          <li class="trp">The commissioner clicks <b>Import team files</b> in the Sim center, then <b>Play sim</b>, then exports the new league file. Repeat.</li>
        </ol>
        <p class="trp">A team file only works for the sim number it was made for. Clubs whose GM didn't send one keep their settings; their coach picks the team.</p>
        <h3>Life goes on</h3>
        <p class="trp">Players age, peak and retire. Good ex-players can return as coaches and scouts. Former players have children who may come through an academy — often at the club their parent played for.</p>
        <h3>Eras and rules</h3>
        <p class="trp">Start in any year from 1950. With historical rules, the game follows real changes: two points for a win until the mid-90s, the first substitutes in the 60s, the Bosman ruling in 1996, transfer windows from 2002. Money levels match the era and rise with inflation.</p>
        <h3>Women's football</h3>
        <p class="trp">Leagues can include women's divisions. If your club has a women's section you run both teams: switch between them at the top of the menu. Clubs without one can found a women's team from the Office.</p></div>
    </div></section>`;
};
A.setLocalCur = d => { PREFS.localCur = d.v === "1"; savePrefs(); rerender(); };
A.setTheme = d => { PREFS.theme = d.v; savePrefs(); applyTheme(); rerender(); };
A.saveManual = async () => { await saveNow(); toast("Saved"); };
A.quit = () => { const go2 = () => { G = null; App.role = null; App.online = null; clearInterval(OL_POLL); if (ONLINE.user) onlineLoadMe().then(() => { if (!G) renderStart(); }); App.clubId = null; App.saveKey = null; UNDO = null; closeModal(); START.view = "home"; START.saves = null; history.replaceState(null, "", location.pathname + location.search); render(); }; if (App.role === "gm" && !(App.lastExport && App.lastExport > App.changedAt) && App.changedAt) confirmBox(App.online ? "Leave without submitting?" : "Leave without exporting?", App.online ? "Your work is saved in this browser, but the commissioner only sees it once you press Submit moves." : "Your work is saved in this browser, but the commissioner only sees it once you export and send your team file.", "Leave", go2); else { saveNow().then(go2); } };

function wizFlag(id) { const h = histNat(id, WIZ.year) || {}; return h.svg ? HIST_FLAG_SVG[h.svg] : FLAG_SVG[id] || ""; }

/* ---------- advanced: season formats & international competitions ---------- */
const SPLIT_PRESETS = { none: ["Nothing", null], be: ["Championship group: top 6, points halved (Belgium)", { top: 6, half: true, legs: 2 }], be4: ["Championship group: top 4, points halved", { top: 4, half: true, legs: 2 }], sc: ["Split: top 6 and bottom 6, one more round (Scotland)", { top: 6, bot: 6, legs: 1 }], top8: ["Championship & relegation groups of 8, points kept", { top: 8, bot: 8, legs: 1 }] };
const PO_PRESETS = { none: ["No play-offs", null], promo2: ["Promotion play-off: 2 teams, two legs", { type: "promo", spots: 2, finalSingle: false }], promo4: ["Promotion play-offs: 4 teams, final at a neutral ground (England)", { type: "promo", spots: 4 }], promo6: ["Promotion play-offs: 6 teams", { type: "promo", spots: 6 }], releg: ["Relegation play-off against the league above (Germany)", { type: "releg" }], dutch: ["Period play-offs incl. a team from the league above (Netherlands)", { type: "dutch", spots: 4, upper: 1 }], dutch0: ["Period play-offs, no team from above", { type: "dutch", spots: 4, upper: 0 }] };
const presetKey = (P, v) => { const s = JSON.stringify(v || null); return Object.keys(P).find(k => JSON.stringify(P[k][1]) === s) || "none"; };
function fmtEditor(tiers, scope, n, winter) {
  return `<div class="tw"><table class="t compact"><thead><tr><th>Tier</th><th>Rounds</th><th>After the regular season</th><th>Play-offs</th><th>Calendar</th></tr></thead><tbody>${tiers.map((t, ti) => {
    const f = t.fmt || {}; const size = t.size || (t.divisions ? Math.max(...t.divisions.map(id => G.divisions[id].clubIds.length)) : 18); const adv = scheduleAdvice(size, f, winter);
    const multi = t.regional || (t.divisions && t.divisions.length > 1);
    const sel = (k, opts, cur, dis) => `<select style="min-width:${k === "rr" ? 130 : 250}px" data-c="fmtSet" data-s="${scope}" data-n="${n}" data-t="${ti}" data-k="${k}" ${dis ? "disabled" : ""}>${opts.map(([v, l]) => `<option value="${v}" ${String(cur) === String(v) ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    return `<tr><td class="num">${ti + 1}</td><td>${sel("rr", [[1, "1×"], [2, "2× (home & away)"], [3, "3×"], [4, "4×"]], f.rr || 2)}</td><td>${sel("split", Object.entries(SPLIT_PRESETS).map(([k, v]) => [k, v[0]]), presetKey(SPLIT_PRESETS, f.split))}</td>
      <td>${ti === 0 ? '<span class="muted small">—</span>' : multi ? '<span class="muted small">Needs a single division</span>' : sel("po", Object.entries(PO_PRESETS).map(([k, v]) => [k, v[0]]), presetKey(PO_PRESETS, f.po))}</td>
      <td class="small ${adv.lvl === "bad" ? "bad" : adv.lvl === "warn" ? "warn" : "muted"}">${adv.msg}</td></tr>`; }).join("")}</tbody></table></div>`;
}
function fmtTiersFor(scope, n) { return scope === "wiz" ? WIZ.cfg.nations[n].tiers : G.nations[n].tiers; }
C.fmtSet = el => {
  const t = fmtTiersFor(el.dataset.s, el.dataset.n)[+el.dataset.t]; const f = t.fmt = { ...(t.fmt || {}) }; const k = el.dataset.k; const v = el.value;
  if (k === "rr") f.rr = +v; else if (k === "split") f.split = SPLIT_PRESETS[v][1]; else if (k === "po") { f.po = PO_PRESETS[v][1]; f.periods = v === "dutch" || v === "dutch0" ? 4 : 0; }
  if (el.dataset.s === "ed") touch(); else WIZ.advOpen = true;
  el.dataset.s === "wiz" ? renderStart() : rerender();
};
/* international competitions: continental club cups, Club World Cup, own cups */
function contChoices(year, natIds) { const confs = new Set(natIds.map(n => NATIONS[n] ? NATIONS[n].conf : "UEFA")); const out = []; for (const cf of confs) for (const d of CONT_DEFS[cf] || []) if (year >= d.from && year <= d.to) out.push({ key: d.key, name: compLabel(d, year) }); return out; }
function intlEditor(st, natIds, year, scope) {
  const off = st.contOff || []; const cups = st.customCups || [];
  const ch = (a, extra, on, label) => `<label class="check"><input type="checkbox" data-c="intlSet" data-s="${scope}" data-k="${a}" ${extra} ${on ? "checked" : ""}> ${label}</label>`;
  return `<div class="stack" style="gap:8px">
    <div class="small muted">Continental club competitions (${seasonLabel(year)})</div>
    <div class="row" style="gap:16px;flex-wrap:wrap">${contChoices(year, natIds).map(c => ch("cont", `data-v="${c.key}"`, !off.includes(c.key), esc(c.name))).join("") || '<span class="small muted">None in this year.</span>'}</div>
    ${ch("cwc", "", st.cwc !== false, year < 2005 ? "Intercontinental Cup (continental champions, December)" : "Club World Cup (continental champions, December)")}
    <div class="small muted" style="margin-top:6px">Your own international club cups — for example a cup between the countries of this world</div>
    ${cups.map((cc, i) => `<div class="panel" style="padding:10px 12px;margin:0"><div class="form g4">
      <label class="f">Name<input type="text" value="${esc(cc.name)}" data-c="intlCup" data-s="${scope}" data-i="${i}" data-k="name"></label>
      <label class="f">Clubs per country<select data-c="intlCup" data-s="${scope}" data-i="${i}" data-k="slots">${[1, 2, 3, 4, 6, 8].map(v => `<option ${cc.slots === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      <label class="f">Format<select data-c="intlCup" data-s="${scope}" data-i="${i}" data-k="fmt"><option value="ko" ${cc.fmt !== "groups" ? "selected" : ""}>Knockout, two legs</option><option value="groups" ${cc.fmt === "groups" ? "selected" : ""}>Groups, then knockout</option></select></label>
      <label class="f">Entry<select data-c="intlCup" data-s="${scope}" data-i="${i}" data-k="cupWinner"><option value="0" ${!cc.cupWinner ? "selected" : ""}>Best league teams</option><option value="1" ${cc.cupWinner ? "selected" : ""}>Cup winner + best league teams</option></select></label></div>
      <div class="row" style="gap:14px;flex-wrap:wrap;margin-top:6px">${natIds.map(n => `<label class="check"><input type="checkbox" data-c="intlCupNat" data-s="${scope}" data-i="${i}" data-v="${n}" ${(cc.nats || []).includes(n) ? "checked" : ""}> ${esc((histNat(n, year) || NATIONS[n]).name)}</label>`).join("")}<button class="btn sm ghost" data-a="intlCupDel" data-s="${scope}" data-i="${i}">Remove</button></div>
      <p class="tiny muted" style="margin:6px 0 0">Clubs already in a continental competition are skipped. Missing places are filled with guest clubs. Plays on the continental Wednesdays.</p></div>`).join("")}
    ${cups.length < 3 ? `<div><button class="btn sm" data-a="intlCupAdd" data-s="${scope}">Add an international cup</button></div>` : ""}
  </div>`;
}
const intlSt = s => s === "wiz" ? (WIZ.intl = WIZ.intl || {}) : G.settings;
const intlRe = s => { if (s === "ed") { touch(); rerender(); } else renderStart(); };
C.intlSet = el => { const st = intlSt(el.dataset.s); if (el.dataset.k === "cwc") st.cwc = el.checked; else { const off = new Set(st.contOff || []); el.checked ? off.delete(el.dataset.v) : off.add(el.dataset.v); st.contOff = [...off]; } intlRe(el.dataset.s); };
C.intlCup = el => { const cc = intlSt(el.dataset.s).customCups[+el.dataset.i]; const k = el.dataset.k; cc[k] = k === "slots" ? +el.value : k === "cupWinner" ? el.value === "1" : el.value; if (el.dataset.s === "ed") touch(); };
C.intlCupNat = el => { const cc = intlSt(el.dataset.s).customCups[+el.dataset.i]; const s = new Set(cc.nats || []); el.checked ? s.add(el.dataset.v) : s.delete(el.dataset.v); cc.nats = [...s]; if (el.dataset.s === "ed") touch(); };
A.intlCupAdd = d => { const st = intlSt(d.s); st.customCups = st.customCups || []; const nats = d.s === "wiz" ? Object.keys(WIZ.nat) : Object.keys(G.nations); st.customCups.push({ key: "X" + randomId(4), name: nats.length > 1 ? nats.map(n => (NATIONS[n].name || n).slice(0, 3)).join("") + " Cup" : "International Cup", nats, slots: 2, fmt: "ko" }); intlRe(d.s); };
A.intlCupDel = d => { const st = intlSt(d.s); st.customCups.splice(+d.i, 1); intlRe(d.s); };

