/* =====================================================================
   01b MORE NATIONS — helper used by the nation batches (01c_*).
   addNation(code, spec) fills NATIONALITIES, NAME_POOLS, NATIONS,
   FOREIGN_MIX and keeps flags / national-team / guest strengths /
   translations in NAT_EXTRA for the modules that load later.
   ===================================================================== */
const NAT_EXTRA = { flags: {}, nt: {}, ntConf: {}, guest: {}, tr: {}, major: new Set(["de","en","es","it","fr","nl","pt","be","at","se","dk","sc","br","ar","us","mx","jp","kr","au","ma","ng","dd"]), hist: {} };
function addNation(code, s) {
  if (s.nationality && !NATIONALITIES[code]) NATIONALITIES[code] = { name: s.nationality.name, adj: s.nationality.adj, flag: "", pool: s.nationality.pool || code };
  if (s.pool && !NAME_POOLS[s.nationality && s.nationality.pool || code]) NAME_POOLS[s.nationality && s.nationality.pool || code] = s.pool;
  if (s.foreign && !FOREIGN_MIX[code]) FOREIGN_MIX[code] = s.foreign;
  if (s.flag && !NAT_EXTRA.flags[code]) NAT_EXTRA.flags[code] = s.flag;
  if (s.nt) NAT_EXTRA.nt[code] = s.nt;
  const conf = s.conf || "UEFA";
  if (conf !== "UEFA") NAT_EXTRA.ntConf[code] = conf;
  if (s.de && s.nl) NAT_EXTRA.tr[code] = [s.de, s.nl];
  if (s.major) NAT_EXTRA.major.add(code);
  if (s.block) for (const b of s.block) REAL_CLUB_BLOCKLIST.add(b);
  if (s.nation && !NATIONS[code]) {
    const n = s.nation;
    NATIONS[code] = { id: code, name: n.name || (NATIONALITIES[code] || {}).name || code, flag: "", lang: n.lang || "en", pool: (NATIONALITIES[code] || {}).pool || code, conf, strength: n.strength || 50, paper: n.paper || "Football Daily", cupName: n.cupName || "National Cup", groups: n.groups, tiers: n.tiers, patterns: n.patterns, yearSuffix: n.yearSuffix || 0, stadiums: n.stadiums || ["{c} Stadium"], features: n.features || [], ind: n.ind || "en" };
    if (s.hist) NATIONS[code].hist = s.hist;
    NAT_EXTRA.guest[code] = s.guest || n.strength || 50;
  }
}
const isMajorNation = id => NAT_EXTRA.major.has(id);

