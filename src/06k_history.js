/* =====================================================================
   06k HISTORY OF NATIONS — names, flags and states change with the years
   West & East Germany until 1990 (the GDR league joins the German one in
   1991), Yugoslavia until 1991, Czechoslovakia until 1993, Turkey until
   2022. Player nationalities, national teams, transfers and the wizard
   follow the calendar.
   ===================================================================== */

const NAT_BASE = {}; for (const k in NATIONALITIES) { NAT_BASE[k] = { name: NATIONALITIES[k].name, adj: NATIONALITIES[k].adj, flag: "" }; NATIONALITIES[k].flag = ""; }
const svgFlag = (stripes, extra = "") => `<svg width="20" height="14" viewBox="0 0 30 20" style="vertical-align:-2px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.12)">${stripes}${extra}</svg>`;
const HIST_FLAG_SVG = {
  su: svgFlag('<rect width="30" height="20" fill="#cc0000"/>', '<path d="M6 2.6l.7 2.1h2.2l-1.8 1.3.7 2.1-1.8-1.3-1.8 1.3.7-2.1-1.8-1.3h2.2z" fill="#ffd700"/><path d="M4.5 9.5l3 3M7.5 9.5l-2.5 3.5" stroke="#ffd700" stroke-width=".9"/>'),
  cs: svgFlag('<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#d7141a"/><path d="M0 0L15 10L0 20Z" fill="#11457e"/>'),
  dd: svgFlag('<rect width="30" height="7" fill="#000"/><rect y="6.6" width="30" height="6.8" fill="#dd0000"/><rect y="13.3" width="30" height="6.7" fill="#ffce00"/>', '<circle cx="15" cy="10" r="3.6" fill="#ffce00" stroke="#000" stroke-width=".6"/><path d="M13 10h4M15 8v4" stroke="#000" stroke-width=".7"/>'),
  yu: svgFlag('<rect width="30" height="7" fill="#0c4077"/><rect y="6.6" width="30" height="6.8" fill="#fff"/><rect y="13.3" width="30" height="6.7" fill="#c6363c"/>', '<path d="M15 5.6l1.3 3.9h4.1l-3.3 2.4 1.3 3.9-3.4-2.4-3.4 2.4 1.3-3.9-3.3-2.4h4.1z" fill="#c6363c" stroke="#ffce00" stroke-width=".6"/>'),
  scg: svgFlag('<rect width="30" height="7" fill="#0c4077"/><rect y="6.6" width="30" height="6.8" fill="#fff"/><rect y="13.3" width="30" height="6.7" fill="#c6363c"/>')
};
/* successor states: until which season they belong to the old state (national team + name) */
const SOVIET = ["ru", "ua", "by", "ee", "lv", "lt", "ge", "am", "az", "kz", "uz", "md"];
const SUCCESSOR = { hr: ["rs", 1990], si: ["rs", 1990], ba: ["rs", 1990], mk: ["rs", 1990], me: ["rs", 2005], xk: ["al", 2015], sk: ["cz", 1992] };
for (const k of SOVIET) if (k !== "ru") SUCCESSOR[k] = ["ru", 1991];
/* what a nationality is called in a given season */
function histNat(code, S) {
  const b = NAT_BASE[code]; if (!b) return null;
  if (code === "de" && S <= 1989) return { name: "West Germany", adj: "West German", flag: b.flag };
  if (code === "dd") return { name: S <= 1989 ? "East Germany" : "Former GDR", adj: "East German", flag: "", svg: "dd" };
  if ((code === "hr" || code === "rs") && S <= 1990) return { name: "Yugoslavia", adj: "Yugoslav", flag: "", svg: "yu" };
  if (code === "rs" && S <= 2002) return { name: "Yugoslavia", adj: "Yugoslav", flag: "", svg: "yu" };
  if (code === "rs" && S <= 2005) return { name: "Serbia and Montenegro", adj: "Serbian", flag: "", svg: "scg" };
  if (code === "cz" && S <= 1992) return { name: "Czechoslovakia", adj: "Czechoslovak", flag: b.flag };
  if (code === "sk" && S <= 1992) return { name: "Czechoslovakia", adj: "Czechoslovak", flag: "", svg: "cs" };
  if (SOVIET.includes(code) && S <= 1991) return { name: "Soviet Union", adj: "Soviet", flag: "", svg: "su" };
  if (["si", "ba", "mk"].includes(code) && S <= 1990) return { name: "Yugoslavia", adj: "Yugoslav", flag: "", svg: "yu" };
  if (code === "me" && S <= 2002) return { name: "Yugoslavia", adj: "Yugoslav", flag: "", svg: "yu" };
  if (code === "me" && S <= 2005) return { name: "Serbia and Montenegro", adj: "Montenegrin", flag: "", svg: "scg" };
  if (code === "cz" && S <= 2015) return { name: "Czech Republic", adj: "Czech", flag: b.flag };
  if (code === "tr" && S <= 2021) return { name: "Turkey", adj: "Turkish", flag: b.flag };
  return { ...b };
}
let HIST_SVG = {};
function applyHistoricNames(S) {
  HIST_SVG = {};
  for (const k in NAT_BASE) { const h = histNat(k, S); Object.assign(NATIONALITIES[k], { name: h.name, adj: h.adj, flag: h.flag }); if (h.svg) HIST_SVG[k] = h.svg; }
  if (!G) return;
  for (const id in G.nations) { const n = G.nations[id]; if (NATIONALITIES[id]) { n.name = NATIONALITIES[id].name; n.flag = NATIONALITIES[id].flag; } }
  for (const nat in (G.ntc || {})) { const t = G.ntc[nat]; if (NATIONALITIES[nat]) { t.name = NATIONALITIES[nat].name; t.short = stripAccents(t.name).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3); } }
}
/* a nation def for world creation: pre-1991 Germany is West Germany (no GDR cities) */
function nationDef(id, S) {
  const n = NATIONS[id];
  if (id === "de" && S <= 1990) { const groups = {}; for (const g in n.groups) if (g !== "Nordost") groups[g] = n.groups[g].slice(); groups.Nord = ["Berlin"].concat(groups.Nord || []); return { ...n, name: "West Germany", groups }; }
  return n;
}
const nationAvailable = (id, year) => !(NATIONS[id] && NATIONS[id].historic && year > NATIONS[id].historic.until) && !(SUCCESSOR[id] && year <= SUCCESSOR[id][1]);

/* national teams: Yugoslavia combines Croatian and Serbian players until 1991; the GDR plays until 1990 */
const ntNatOf = code => (SUCCESSOR[code] && G.cal.season <= SUCCESSOR[code][1]) ? SUCCESSOR[code][0] : code;
function activeNtNats() { const S = G.cal.season; return Object.keys(NT_STRENGTH).filter(n => !(SUCCESSOR[n] && S <= SUCCESSOR[n][1]) && !(n === "dd" && S > 1989)); }
NT_STRENGTH.dd = 76;

/* the Iron Curtain: no transfers between the GDR and the rest before 1990 */
function isEastSide(x) { return x && (x.nat === "dd" || (x.clubId && G.clubs[x.clubId] && G.clubs[x.clubId].nat === "dd")); }
function ironCurtain(p, buyer) { if (!G.nations.dd || G.cal.season > 1989 || !p || !buyer) return false; return (buyer.nat === "dd") !== !!isEastSide(p); }

/* season changes: nationality switch in 1990, league merger in 1991 */
function historySeason(S) {
  if (S >= 1990) { for (const coll of [G.players, G.staff, G.refs || {}, G.retired, G.ntpl || {}]) for (const x of Object.values(coll)) if (x.nat === "dd") { x.nat = "de"; x.bornGDR = true; } for (const k of G.pendingKids || []) if (k.nat === "dd") k.nat = "de"; }
  if (S === 1990) {
    if (G.nations.dd) { const n = G.nations.dd; n.tiers.forEach((t, i) => { t.name = i === 0 ? "NOFV-Oberliga" : "NOFV-Liga"; for (const id of t.divisions) G.divisions[id].name = G.divisions[id].name.replace("DDR-Oberliga", "NOFV-Oberliga").replace("DDR-Liga", "NOFV-Liga"); });
      addNews({ type: "rules", tag: "League", nat: "dd", imp: 5, h: "Germany is one country again", body: ["With German reunification, players from the former GDR are now German citizens. The NOFV-Oberliga plays one last season before its clubs join the German league system next summer."] }); }
    if (G.nations.de) addNews({ type: "rules", tag: "League", nat: "de", imp: 5, h: "Reunification: one Germany, one national team", body: ["The national team is simply Germany again — and players from the east are now eligible. Their clubs join the German leagues from 1991/92."] });
  }
  if (S === 1991 && G.nations.dd) reunifyLeagues();
  if (S === 1991) addNewsSafe("hr", "Croatia and Serbia go separate ways", "With the break-up of Yugoslavia, Croatia now has its own national team. Yugoslavia continues with Serbian players.");
  if (S === 1993) addNewsSafe("cz", "Czechoslovakia splits in two", "From this season the national team plays as the Czech Republic.");
}
function addNewsSafe(nat, h, body) { if (!intlOn()) return; addNews({ type: "rules", tag: "International", nat: G.nations[nat] ? nat : Object.keys(G.nations)[0], imp: 3, h, body: [body] }); }
function reunifyLeagues() {
  const dd = G.nations.dd; const de = G.nations.de;
  const rename = s => String(s).replace(/Karl-Marx-Stadt/g, "Chemnitz");
  const ddClubs = [];
  const lastS = G.history.seasons[0] || { divisions: {} };
  dd.tiers.forEach((t, ti) => { for (const did of t.divisions) { const rows = (lastS.divisions[did] || {}).rows || []; for (const id of G.divisions[did].clubIds) { const i = rows.findIndex(r => r.id === id); ddClubs.push({ c: G.clubs[id], ti, pos: i >= 0 ? i : 50 - G.clubs[id].rep / 10 }); } } });
  ddClubs.sort((a, b) => a.ti - b.ti || a.pos - b.pos);
  for (const x of ddClubs) { const c = x.c; c.nat = "de"; c.name = rename(c.name); c.city = rename(c.city); if (c.stadiumId && G.stadiums[c.stadiumId]) G.stadiums[c.stadiumId].name = rename(G.stadiums[c.stadiumId].name); }
  if (!de) {
    // only the GDR is in this world: it simply becomes Germany
    G.nations.de = { ...dd, id: "de", name: NATIONALITIES.de.name, flag: NATIONALITIES.de.flag, paper: "Fußball-Rundschau", cupName: "Deutscher Pokal" };
    dd.tiers.forEach((t, i) => { t.name = i === 0 ? "Bundesliga" : "2. Bundesliga"; for (const id of t.divisions) { const d = G.divisions[id]; d.nat = "de"; d.name = t.name + (d.group ? " " + d.group : ""); } });
    if (G.cups.dd) { G.cups.de = G.cups.dd; delete G.cups.dd; }
    delete G.nations.dd;
    addNews({ type: "rules", tag: "League", nat: "de", imp: 5, h: "One German league", body: ["The former GDR clubs now play in the all-German Bundesliga and 2. Bundesliga."] });
    return;
  }
  const move = (c, tier, group) => { const old = G.divisions[c.divId]; old.clubIds = old.clubIds.filter(id => id !== c.id); const ds = tier.divisions.map(id => G.divisions[id]); const d = (group && ds.find(x => x.group === group)) || ds.sort((a, b) => a.clubIds.length - b.clubIds.length)[0]; d.clubIds.push(c.id); c.divId = d.id; c.group = group || c.group; };
  const t0 = de.tiers[0], t1 = de.tiers[1] || de.tiers[0], last = de.tiers[de.tiers.length - 1];
  // the rest start one level below the existing German pyramid, in a new NOFV-Oberliga
  const rest = ddClubs.slice(t1 === t0 ? 2 : 8);
  let low = null;
  if (rest.length) {
    const ti = de.tiers.length; low = { name: "NOFV-Oberliga", rep: Math.max(25, last.rep - 12), regional: true, promo: 2, releg: 0, divisions: [] }; de.tiers.push(low);
    const groups = [...new Set(rest.map(x => x.c.group || "Nord"))];
    for (const g of groups) { const d = { id: nid("d"), nat: "de", tier: ti, name: "NOFV-Oberliga " + g, rep: low.rep, clubIds: [], group: g, size: rest.filter(x => (x.c.group || "Nord") === g).length }; G.divisions[d.id] = d; low.divisions.push(d.id); }
  }
  ddClubs.forEach((x, i) => { const tier = i < 2 ? t0 : (i < 8 && t1 !== t0) ? t1 : low; move(x.c, tier, tier === low ? (x.c.group || "Nord") : null); x.c.hist.push({ s: G.cal.season, moved: "up", to: G.divisions[x.c.divId].name }); });
  de.tiers.forEach((t, ti) => { const below = de.tiers[ti + 1]; t.releg = below ? below.promo * below.divisions.length : 0; });
  for (const did of dd.tiers.flatMap(t => t.divisions)) delete G.divisions[did];
  delete G.cups.dd; delete G.nations.dd;
  const top = ddClubs.slice(0, 2).map(x => x.c.name).join(" and ");
  addNews({ type: "rules", tag: "League", nat: "de", imp: 5, h: "The East joins the Bundesliga", body: [`${top} step straight into the Bundesliga. The next six former GDR clubs join the ${G.divisions[t1.divisions[0]].name}, the rest play in the new NOFV-Oberliga below. The Bundesliga plays with ${G.divisions[t0.divisions[0]].clubIds.length} clubs for a season and returns to its normal size through extra relegation places.`] });
}

