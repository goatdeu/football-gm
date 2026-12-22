/* =====================================================================
   03 MODEL — ratings, economics, entity generation, world creation
   ===================================================================== */

/* ---------- Ratings ---------- */
function posRating(p, pos) {
  const w = POS_WEIGHTS[pos]; let s = 0, t = 0;
  for (const k in w) { s += (p.a[k] || 1) * w[k]; t += w[k]; }
  return s / t;
}
function posFam(p, pos) {
  if (p.pos === pos) return 1;
  if (p.alt && p.alt[pos]) return p.alt[pos];
  if (p.pos === "GK" || pos === "GK") return 0.2;
  return (POS_ADJ[p.pos] && POS_ADJ[p.pos][pos]) ? POS_ADJ[p.pos][pos] * 0.85 : 0.45;
}
/* effective rating at a position incl. familiarity (display & match use) */
function effAt(p, pos) { const f = posFam(p, pos); return posRating(p, pos) * (0.55 + 0.45 * f); }
function calcOvr(p) { return Math.round(posRating(p, p.pos)); }
function refreshOvr(p) { p.ovr = calcOvr(p); if (!p.peak || p.ovr > p.peak) p.peak = p.ovr; return p.ovr; }

/* ---------- Economics ---------- */
function wageFor(ovr, rep, g) { return niceRound(MX() * 110 * Math.pow(1.125, ovr - 40) * Math.pow(1.035, rep - 60) * (g === "f" ? .28 : 1)); }
function playerValue(p) { return p.value > 0 ? p.value : valueTarget(p); }
function playerValueOld(p) {
  const a = age(p), yrs = contractYears(p);
  let v = MX() * 16000 * Math.pow(1.155, p.ovr - 40);
  const af = a <= 19 ? 1.3 : a <= 23 ? 1.2 : a <= 27 ? 1 : a <= 29 ? .85 : a === 30 ? .7 : a === 31 ? .55 : a === 32 ? .42 : .3;
  const pf = 1 + Math.max(0, (p.pot || p.ovr) - p.ovr) / 40 * (a < 24 ? 1 : .3);
  const cf = !p.clubId ? .25 : yrs <= 0 ? .4 : yrs === 1 ? .75 : 1;
  return niceRound(v * af * pf * cf);
}
/* seasons left incl. the current one; contract "until 2028" ends 30 June 2028 */
function contractYears(p) { if (!p.con) return 0; return p.con.until - G.cal.season; }
function tvFor(rep) { return MX() * 300000 * Math.pow(1.09, rep - 40); }
function sponsorValue(type, rep, fans) {
  const base = MX() * 22000 * Math.pow(1.085, rep - 30) * (0.7 + Math.min(1.2, fans / 30000) * 0.5);
  return niceRound(base * ({ shirt: 1, kit: .4, boards: .3, stadium: .6, sleeve: .22, training: .14, partner: .07 }[type] || .3));
}
function ticketDefaults(rep) { const t = TX(); const r = v => v < 2 ? Math.max(.1, Math.round(v * 10) / 10) : v < 10 ? Math.round(v * 2) / 2 : Math.round(v); return { standing: r((5 + rep * .12) * t), seated: r((8 + rep * .22) * t), vip: r((40 + rep * 1.2) * t) }; }
function capacityOf(st) { return st.stands.reduce((s, x) => s + x.seats + x.standing, 0); }
function vipOf(st) { return st.stands.reduce((s, x) => s + (x.vip || 0), 0); }

/* ---------- Player generation ---------- */
function genAttrs(pos, target) {
  const a = {};
  const w = POS_WEIGHTS[pos];
  const isGK = pos === "GK";
  for (const k of ATTR_ALL) {
    let v;
    if (ATTR_GK.includes(k)) v = isGK ? target + gauss(0, 6) : rnd(4, 22);
    else if (isGK) v = ["positioning","decisions","composure","agility"].includes(k) ? target * .85 + gauss(0, 7) : target * .45 + gauss(0, 9);
    else v = target * .66 + gauss(0, 10);
    if (w[k]) v = target + (w[k] - 2.5) * 2.2 + gauss(0, 6);
    a[k] = v;
  }
  a.leadership = 30 + R() * 55; a.aggression = 25 + R() * 60; a.teamwork = 35 + R() * 50;
  const p = { a, pos };
  for (let it = 0; it < 4; it++) {
    const r = posRating(p, pos), d = target - r;
    for (const k in w) a[k] += d * (0.7 + R() * .6);
  }
  for (const k of ATTR_ALL) a[k] = round1(clamp(a[k], 1, 99));
  return a;
}
function genAlt(pos) {
  const alt = {}; if (pos === "GK") return alt;
  const adj = Object.entries(POS_ADJ[pos] || {}); shuffle(adj);
  const n = chance(.25) ? 0 : chance(.6) ? 1 : 2;
  for (let i = 0; i < Math.min(n, adj.length); i++) alt[adj[i][0]] = round1(clamp(adj[i][1] + rndf(-.05, .18), .6, .97));
  return alt;
}
function bornFor(ageYears, refDate) { const y = D.y(refDate) - ageYears - (R() < .5 ? 1 : 0); return D.mk(y, rnd(1, 12), rnd(1, 28)); }

function makePlayer(opt) {
  // opt: {pos, age, ovr, pot, nat, clubId, squad, rep}
  let nat = opt.nat === "dd" && G.cal.season >= 1990 ? "de" : (opt.nat || "de"); if (isRegion(nat)) nat = pnat(nat);
  const [fn, ln] = opt.name || nameFor(nat, opt.g);
  const born = opt.born || bornFor(opt.age, G.cal.date);
  const p = {
    id: nid("p"), fn, ln, nat, born, pos: opt.pos, alt: genAlt(opt.pos), foot: chance(.22) ? "L" : chance(.06) ? "B" : "R",
    a: genAttrs(opt.pos, opt.ovr), pot: 0, ovr: 0, peak: 0,
    per: { prof: rnd(20, 95), amb: rnd(20, 95), loy: rnd(20, 95), temp: rnd(20, 95), cons: rnd(25, 95), inj: rnd(5, 70), adapt: rnd(20, 95) },
    clubId: opt.clubId || null, squad: opt.squad || "first", loan: null, listed: false,
    con: null, cond: rnd(86, 100), morale: rnd(58, 84), form: 6.5, inj: null, susp: 0,
    st: blankSeasonStats(), car: [], hist: [], fatherId: opt.fatherId || null, kids: [], kidsLeft: chance(.55) ? rnd(1, 3) : 0,
    ag: rnd(3, 10), tot: { ap: 0, g: 0, a: 0 },
    lastOvr: 0, value: 0
  };
  if (opt.g === "f") p.g = "f";
  refreshOvr(p);
  p.pot = Math.max(p.ovr, Math.round(opt.pot || p.ovr));
  p.lastOvr = p.ovr; p.sOvr = p.ovr;
  if (!opt.youth && opt.age >= 19) { const yrs = opt.age - 18; p.tot.ap = Math.round(yrs * rndf(12, 30) * clamp((p.ovr - 30) / 45, .4, 1.2)); const gr = { FWD: .42, MID: .12, DEF: .04, GK: 0 }[POS_GROUP[p.pos]]; p.tot.g = Math.round(p.tot.ap * gr * rndf(.5, 1.3)); p.tot.a = Math.round(p.tot.ap * (POS_GROUP[p.pos] === "MID" ? .15 : .06) * rndf(.5, 1.3)); }
  if (opt.clubId) {
    const wage = opt.youth ? niceRound(Math.max(80 * MX(), wageFor(p.ovr, opt.rep || 50, opt.g) * .12)) : niceRound(wageFor(p.ovr, opt.rep || 50, opt.g) * rndf(.8, 1.25));
    p.con = { wage, until: G.cal.season + (opt.youth ? rnd(1, 3) : rnd(1, 4)), rel: 0, bonusGoal: 0, status: opt.youth ? "youth" : "rotation", signed: G.cal.season };
  }
  p.value = valueTarget(p);
  G.players[p.id] = p;
  if (IDX && p.clubId) (IDX.byClub[p.clubId] = IDX.byClub[p.clubId] || []).push(p);
  return p;
}
function blankSeasonStats() { const z = () => ({ ap: 0, sb: 0, mi: 0, g: 0, a: 0, yc: 0, rc: 0, rs: 0, cs: 0, mom: 0 }); return { L: z(), C: z() }; }
const pname = p => p ? p.fn + " " + p.ln : "—";
const sname = s => s ? s.fn + " " + s.ln : "—";

/* ---------- Staff generation ---------- */
function makeStaff(opt) {
  let nat = opt.nat === "dd" && G.cal.season >= 1990 ? "de" : (opt.nat || "de"); if (isRegion(nat)) nat = pnat(nat); const [fn, ln] = opt.name || nameFor(nat, opt.g);
  const q = opt.q || 50;
  const a = {}; for (const k of STAFF_ATTRS) a[k] = clamp(Math.round(q + gauss(0, 10)), 5, 99);
  const role = opt.role || "Assistant coach";
  const boost = { "Head coach": ["tactics","coaching","manManagement","motivation"], "Assistant coach": ["coaching","tactics"], "Goalkeeping coach": ["goalkeeping","coaching"], "Fitness coach": ["fitness"], "Youth coach": ["youth","coaching"], "Head of youth": ["youth","judging"], "Chief scout": ["judging"], "Scout": ["judging"], "Physio": ["physio"], "Groundskeeper": ["pitch"], "Assistant GM": ["judging","manManagement"], "Head of women's football": ["judging","manManagement","coaching"] }[role] || [];
  for (const k of boost) a[k] = clamp(a[k] + rnd(4, 12), 5, 99);
  const styleKey = opt.style || pick(Object.keys(STYLES));
  const s = {
    id: nid("s"), fn, ln, nat, born: opt.born || bornFor(opt.age || rnd(34, 62), G.cal.date), role, clubId: opt.clubId || null,
    a, per: opt.per || pick(Object.keys(PERSONALITIES)), style: styleKey, formation: opt.formation || pick(STYLES[styleKey].formations),
    stubborn: opt.stubborn ?? rnd(15, 90), ego: rnd(15, 90), adapt: rnd(15, 90), loyal: rnd(20, 90),
    rep: clamp(Math.round(q + gauss(0, 8)), 5, 99), exp: opt.exp ?? rnd(0, 20), exPlayerId: opt.exPlayerId || null, exCareer: opt.exCareer || null,
    con: opt.clubId ? { wage: staffWageFor(q, role), until: G.cal.season + rnd(1, 3) } : null, hist: []
  };
  if (opt.g === "f") s.g = "f";
  G.staff[s.id] = s;
  if (IDX && s.clubId) (IDX.staffByClub[s.clubId] = IDX.staffByClub[s.clubId] || []).push(s);
  return s;
}
/* move helpers keep the lookup index honest */
function setPlayerClub(p, cid, squad) { if ((cid || null) !== p.clubId) { p.num = null; if (p.clubId && G.clubs[p.clubId]) p.lastNat = G.clubs[p.clubId].nat; } p.clubId = cid || null; if (squad !== undefined) p.squad = squad; markDirty(); }

/* ---------- Shirt numbers ---------- */
const NUM_PREF = { GK: [1, 12, 13, 25, 30, 31], RB: [2, 22, 20, 15], CB: [4, 5, 3, 6, 15, 16, 24], LB: [3, 23, 17, 21], DM: [6, 16, 18, 8, 14], CM: [8, 14, 16, 18, 20, 6], RM: [7, 17, 19, 21], LM: [11, 17, 21, 19], AM: [10, 20, 8, 14, 18], RW: [7, 17, 19, 27], LW: [11, 19, 27, 17], ST: [9, 19, 18, 29, 21, 10] };
function ensureNumbers(c) {
  const ps = clubPlayers(c.id).filter(p => !p.loan || p.loan.to === c.id);
  const used = new Map();
  // keep existing numbers, drop duplicates (the better player keeps it)
  ps.filter(p => p.num).sort((a, b) => b.ovr - a.ovr).forEach(p => { if (used.has(p.num) || p.num < 1 || p.num > 99) p.num = null; else used.set(p.num, p); });
  const need = ps.filter(p => !p.num && (p.squad === "first" || p.squad === "res")).sort((a, b) => (a.squad === "first" ? 0 : 1) - (b.squad === "first" ? 0 : 1) || b.ovr - a.ovr);
  for (const p of need) {
    let n = (NUM_PREF[p.pos] || []).find(x => !used.has(x) && (p.squad === "first" || x > 20));
    if (!n) for (let x = p.squad === "first" ? 13 : 26; x <= 99; x++) if (!used.has(x)) { n = x; break; }
    p.num = n; used.set(n, p);
  }
}
function setShirtNumber(p, n) {
  const c = G.clubs[p.clubId]; if (!c || n < 1 || n > 99) return null;
  const other = clubPlayers(c.id).find(x => x.num === n && x.id !== p.id);
  if (other) other.num = p.num || null; p.num = n; return other || null;
}
function setStaffClub(s, cid) { s.clubId = cid || null; markDirty(); }
function staffWageFor(q, role) { const m = role === "Head coach" ? 2.4 : role === "Assistant coach" || role === "Head of youth" || role === "Chief scout" || role === "Assistant GM" || role === "Head of women's football" ? 1.15 : .85; return niceRound(MX() * 120 * Math.pow(1.085, q - 30) * m); }
function hcRating(s) { if (!s) return 35; return (s.a.tactics + s.a.coaching + s.a.manManagement + s.a.motivation) / 4; }
function staffRating(s) {
  if (!s) return 0; const a = s.a;
  switch (s.role) {
    case "Head coach": return hcRating(s);
    case "Assistant coach": return (a.coaching * 2 + a.tactics + a.manManagement) / 4;
    case "Goalkeeping coach": return (a.goalkeeping * 2 + a.coaching) / 3;
    case "Fitness coach": return (a.fitness * 2 + a.coaching) / 3;
    case "Youth coach": return (a.youth * 2 + a.coaching) / 3;
    case "Head of youth": return (a.youth * 2 + a.judging) / 3;
    case "Chief scout": case "Scout": return a.judging;
    case "Physio": return a.physio;
    case "Groundskeeper": return a.pitch ?? 40;
    case "Assistant GM": return (a.judging * 2 + a.manManagement + a.discipline) / 4;
    case "Head of women's football": return (a.judging + a.manManagement + a.coaching) / 3;
  }
  return 50;
}

/* ---------- Volunteers at amateur clubs ---------- */
const VOLUNTEER_ROLES = ["Youth coach", "Scout", "Physio", "Groundskeeper", "Goalkeeping coach"];
function volunteerClub(c) { const d = divOf(c); return d.rep < 48 || (d.tier >= 3); }
function makeVolunteer(s) { s.volunteer = true; if (s.con) s.con.wage = 0; else s.con = { wage: 0, until: G.cal.season + 1 }; for (const k of STAFF_ATTRS) s.a[k] = clamp(Math.round(s.a[k] * .85), 5, 70); return s; }

/* ---------- Club naming ---------- */
function clubNameFor(nation, city, used, second) {
  const pats = nation.patterns;
  for (let t = 0; t < 40; t++) {
    let name;
    if (nation.yearSuffix && chance(nation.yearSuffix)) name = pick(["SV","FC","TSV","VfR","SC"]) + " " + city + " " + pick(["04","05","07","08","09","1860","1899","96","98","1900","1912","1920"]);
    else name = pick(pats).replace("{c}", city).replace("{y}", pick(["93","1903","1909"]));
    if (second && pats.length && name === city) continue;
    if (!used.has(name) && !REAL_CLUB_BLOCKLIST.has(name)) { used.add(name); return name; }
  }
  const n = city + " " + rnd(1900, 1990); used.add(n); return n;
}
/* naming inside a fictional region: each city keeps the club-name style of its own country */
function regionNamer(nation, home) {
  const H = NATIONS[home] || nation;
  const pats = nation.regionPatterns || (H.patterns || []).concat((nation.extraPatterns || {})[home] || []);
  return { id: home, patterns: pats, yearSuffix: nation.regionPatterns ? 0 : H.yearSuffix, stadiums: H.stadiums || ["{c} Stadium"], features: H.features || [] };
}
function shortFor(city, usedShort) {
  const s = stripAccents(city).toUpperCase().replace(/[^A-Z]/g, "");
  const cands = [s.slice(0, 3), s[0] + s.slice(2, 4), s[0] + s[1] + s[s.length - 1], s[0] + s.replace(/[AEIOU]/g, "").slice(1, 3)];
  for (const c of cands) if (c.length === 3 && !usedShort.has(c)) { usedShort.add(c); return c; }
  for (let i = 2; i < 10; i++) { const c = s.slice(0, 2) + i; if (!usedShort.has(c)) { usedShort.add(c); return c; } }
  return s.slice(0, 3);
}
function stadiumNameFor(nation, city) {
  const pat = pick(nation.stadiums);
  const pool = poolFor(localPool(nation.id));
  return pat.replace("{c}", city).replace("{f}", pick(nation.features.length ? nation.features : ["Park"])).replace("{p}", pick(pool.first) + " " + pick(pool.last));
}
function sponsorNameFor(nationId) {
  const n = NATIONS[nationId]; const lang = { de: "de", at: "de", en: "en", sc: "en", es: "es", it: "it", fr: "fr", nl: "nl", be: "nl", pt: "pt", se: "sv", dk: "da", br: "pt", ar: "es", co: "es", mx: "es", ma: "fr" }[nationId] || (n && n.ind) || "en";
  const ind = pick(INDUSTRY); const word = ind[lang] || ind.en;
  const groups = Object.keys(n.groups); const allCities = Object.values(n.groups).flat();
  const nature = { de: ["Alpen","Nordsee","Hanse","Rhein","Elbe","Main","Donau","Harz","Spree","Weser","Mosel","Ruhr","Isar","Eifel"], en: ["Pennine","Thames","Severn","Mersey","Crown","Albion","Summit","Harbour","Oak","Northern"], es: ["Ibérica","Sierra","Meseta","Atlántico","Levante","Cantábrico","Sol","Mediterráneo"], it: ["Alpi","Adriatica","Tirrena","Appennino","Lario","Padana"], fr: ["Atlantique","Alpes","Loire","Provence","Rhône","Gironde","Armor"], nl: ["Delta","Polder","Waddenzee","IJssel","Maas","Rijn","Kempen"], pt: ["Atlântico","Douro","Tejo","Minho","Algarve"], sv: ["Norr","Väst","Fjäll","Skåne","Mälar","Göta"], da: ["Nord","Vest","Øresund","Jylland","Fyn"] }[lang] || ["North"];
  const place = chance(.5) ? pick(nature) : pick(allCities);
  const name = ROMANCE_LANGS.has(lang) ? `${word} ${place}` : ind.k === "airline" ? `${place} ${word}` : `${place} ${word}`;
  return { name, ind: ind.k };
}

/* ---------- World creation ---------- */
function defaultWorldConfig(nationIds, tiersCount) {
  return {
    leagueName: "", mode: "solo", currency: "€", startYear: 2026,
    nations: nationIds.map(id => {
      const n = NATIONS[id]; const tc = Math.min(tiersCount || 2, n.tiers.length);
      return { id, women: 0, cupTiers: Math.min(3, tc), tiers: n.tiers.slice(0, tc).map((t, i) => ({ name: t.name, size: t.size, rep: t.rep, regional: !!t.regional, promo: t.promo || (t.size >= 20 ? 3 : 2), groups: t.regional ? Object.keys(n.groups) : null })) };
    })
  };
}

function newGameState(cfg) {
  G = {
    v: 6,
    meta: { leagueName: cfg.leagueName || "Football GM League", fileId: randomId(12), created: new Date().toISOString(), simNo: 0, seq: 0, mode: cfg.mode || "solo", commPwHash: cfg.commPwHash || "", currency: cfg.currency || "€", startYear: cfg.startYear || 2026 },
    settings: { fog: true, windows: true, boardFiring: cfg.mode === "multi" ? "never" : "solo", squadMax: 30, squadMin: 18, pointsWin: 3, pointsDraw: 1, subs: 5, newsDetail: "normal", era: cfg.era || "custom", moneyMode: cfg.moneyMode || "history", bosman: true, foreigners: 0, squadNumbers: true, trainComp: true, regMax: 25, events: true, academy: cfg.academy || "simple", women: !!cfg.women, ...(cfg.rules || {}) },
    cal: { date: "", last: "", season: cfg.startYear || 2026, phase: "preseason", seasonEndDone: false },
    nations: {}, divisions: {}, clubs: {}, players: {}, staff: {}, stadiums: {}, sponsors: {}, scontracts: {},
    fixtures: [], cups: {}, news: [], offers: {}, transfersLog: [], gms: {}, submissions: {},
    history: { seasons: [], records: {} }, retired: {}, pendingKids: [], inbox: {}, lastSimReport: null
  };
  const S = G.meta.startYear;
  G.meta.money = G.settings.moneyMode === "modern" ? 1 : moneyIndex(S);
  G.cal.date = D.nextWd(D.mk(S, 7, 1), 3); // first Wednesday of July
  G.cal.last = D.add(G.cal.date, -4);
  return G;
}

function createWorld(cfg) {
  newGameState(cfg);
  const S = G.cal.season;
  const usedNames = new Set();
  for (const nc of cfg.nations) {
    const nation = nationDef(nc.id, S);
    const nat = { id: nc.id, name: nation.name, flag: nation.flag, lang: nation.lang, paper: nation.paper, cupName: nation.cupName, cupTiers: nc.cupTiers || 3, winter: ["de", "dd", "at", "nl", "dk", "se", "be", "ch", "pl", "cz", "sk", "hu", "ru", "ua", "by", "ee", "lv", "lt", "fi", "no", "is", "fo", "ro", "bg", "rs", "hr", "si", "ba", "kz"].includes(nc.id) || !!nation.winter, tiers: [] };
    if (nation.region) { nat.region = true; nat.members = nation.members.slice(); }
    G.nations[nc.id] = nat;
    // city slots
    const allSlots = [];
    for (const g of Object.keys(nation.groups)) {
      const cities = nation.groups[g];
      cities.forEach((c, i) => {
        const size = 1 - i / cities.length;
        const home = nation.cityNat ? nation.cityNat[c] : undefined;
        allSlots.push({ city: c, group: g, home, size: size + rndf(-.12, .12) });
        if (i < 5 && chance(.45)) allSlots.push({ city: c, group: g, home, size: size * .6 + rndf(-.08, .08), second: true });
      });
    }
    allSlots.sort((a, b) => b.size - a.size);
    const usedShort = new Set();
    nc.tiers.forEach((t, ti) => {
      const tier = { name: t.name, rep: t.rep, regional: !!t.regional, promo: t.promo, releg: 0, divisions: [], fmt: t.fmt || null };
      nat.tiers.push(tier);
      const makeDiv = (name, group) => { const d = { id: nid("d"), nat: nc.id, tier: ti, name, rep: t.rep, clubIds: [], group: group || null, size: t.size }; G.divisions[d.id] = d; tier.divisions.push(d.id); return d; };
      const divs = t.regional && ti > 0 ? (t.groups || Object.keys(nation.groups)).filter(g => nation.groups[g]).map(g => makeDiv(t.name + " " + g, g)) : [makeDiv(t.name, null)];
      for (const d of divs) {
        for (let k = 0; k < t.size; k++) {
          let idx = d.group ? allSlots.findIndex(s => s.group === d.group) : 0;
          let slot;
          if (idx >= 0 && allSlots.length) slot = allSlots.splice(idx, 1)[0];
          else { const g = d.group || pick(Object.keys(nation.groups)); const city = pick(nation.groups[g]); slot = { city, group: g, home: nation.cityNat ? nation.cityNat[city] : undefined, size: .05, second: true }; }
          const club = makeClub(nation, nat, d, slot, usedNames, usedShort, ti);
          d.clubIds.push(club.id);
        }
      }
    });
    // relegation counts derived from promotions below
    nat.tiers.forEach((t, ti) => { const below = nat.tiers[ti + 1]; t.releg = below ? below.promo * below.divisions.length : 0; if (ti === 0) t.promo = 0; });
    createWomenLeagues(nation, nat, nc, usedNames, usedShort);
    // sponsor companies
    for (let i = 0; i < 36; i++) { const sn = sponsorNameFor(nc.id); const sp = { id: nid("sp"), name: sn.name, ind: sn.ind, nat: nc.id, tier: i < 5 ? 5 : i < 11 ? 4 : i < 19 ? 3 : i < 28 ? 2 : 1 }; G.sponsors[sp.id] = sp; }
  }
  for (const nc of cfg.nations) if (nc.deep && nc.deep.scale && hasDeep(nc.id)) createDeep(nc.id, nc.deep);
  applyEra(S, false);
  if (cfg.careers !== false) generateCareers();
  // kit brands (global sponsors)
  for (const b of KIT_BRANDS) { const sp = { id: nid("sp"), name: b, ind: "kit", nat: null, tier: 5, kit: true }; G.sponsors[sp.id] = sp; }
  for (const c of Object.values(G.clubs)) { if (c.parent && G.clubs[c.parent].owner) c.owner = { ...G.clubs[c.parent].owner }; else makeOwner(c); makeLocalSponsors(c); c.pop = clamp(Math.round(45 + (c.rep - divOf(c).rep) * .8 + rnd(-8, 8)), 15, 90); initialSponsors(c); }
  // legends, kids, free agents, staff pool
  for (const c of Object.values(G.clubs)) makeLegends(c);
  const nClubs = Object.keys(G.clubs).length;
  const wShare = Object.values(G.clubs).filter(c => c.g === "f").length / nClubs;
  for (let i = 0; i < Math.round(nClubs * .9); i++) makeFreeAgent(chance(wShare) ? "f" : undefined);
  for (let i = 0; i < Math.round(nClubs * 1.3); i++) {
    const natId = pick(Object.keys(G.nations)); const role = pick(STAFF_ROLES);
    makeStaff({ nat: chance(.8) ? natId : wpick(FOREIGN_MIX[natId] || { de: 1 }), role, q: rnd(30, 78) });
  }
  seedFamilies(); G.meta.famV = 1; setupReferees();
  // season setup
  for (const c of Object.values(G.clubs)) { setBudgets(c, true); setObjectives(c); }
  buildSeasonSchedule();
  for (const c of Object.values(G.clubs)) generateSponsorOffers(c);
  assignRefs(G.cal.date);
  if (S === 1990 && G.nations.dd) G.nations.dd.tiers.forEach((t, i) => { t.name = i === 0 ? "NOFV-Oberliga" : "NOFV-Liga"; for (const id of t.divisions) G.divisions[id].name = G.divisions[id].name.replace("DDR-Oberliga", "NOFV-Oberliga").replace("DDR-Liga", "NOFV-Liga"); });
  return G;
}

/* ---------- Local businesses around each club ---------- */
const LOCAL_BIZ = {
  de: ["Autohaus {n}", "Bäckerei {n}", "Brauerei {c}", "Stadtwerke {c}", "Sparkasse {c}", "Elektro {n}", "{n} Bau GmbH", "Metzgerei {n}", "{c}er Zeitung", "Gasthaus {n}", "Optik {n}", "Druckerei {n}"],
  en: ["{n} Motors", "{c} Building Society", "{n} & Sons", "{c} Brewery", "{n} Plumbing", "{c} Evening Post", "{n} Estate Agents", "{n}'s Bakery", "{c} Taxis", "{n} Solicitors", "{c} Car Wash", "{n} Builders"],
  es: ["Talleres {n}", "Panadería {n}", "Cervezas {c}", "Construcciones {n}", "Caja {c}", "Muebles {n}", "Diario de {c}", "Restaurante {n}"],
  it: ["Autofficina {n}", "Panificio {n}", "Birra {c}", "Costruzioni {n}", "Banca di {c}", "Mobili {n}", "Gazzetta di {c}", "Trattoria {n}"],
  fr: ["Garage {n}", "Boulangerie {n}", "Brasserie de {c}", "Bâtiment {n}", "Crédit de {c}", "Meubles {n}", "Le Journal de {c}", "Restaurant {n}"],
  nl: ["Autobedrijf {n}", "Bakkerij {n}", "Brouwerij {c}", "Bouwbedrijf {n}", "{c} Dagblad", "Installatiebedrijf {n}", "Makelaardij {n}", "Café {n}"],
  pt: ["Oficina {n}", "Padaria {n}", "Cervejaria {c}", "Construções {n}", "Banco de {c}", "Móveis {n}", "Jornal de {c}", "Restaurante {n}"],
  sv: ["Bilhandel {n}", "Bageri {n}", "{c} Bryggeri", "{n} Bygg", "{c} Sparbank", "{c} Tidning", "El-{n}", "Restaurang {n}"],
  da: ["Autohus {n}", "Bageri {n}", "{c} Bryggeri", "{n} Byg", "{c} Sparekasse", "{c} Avis", "El-{n}", "Restaurant {n}"]
};
function makeLocalSponsors(c) {
  const h = c.home || c.nat; const lang = { de: "de", at: "de", en: "en", sc: "en", es: "es", ar: "es", co: "es", mx: "es", it: "it", fr: "fr", ma: "fr", nl: "nl", be: "nl", pt: "pt", br: "pt", se: "sv", dk: "da" }[h] || (NATIONS[h] && NATIONS[h].ind) || "en";
  const pool = poolFor(localPool(h)); const pats = shuffle((LOCAL_BIZ[lang] || LOCAL_BIZ.en).slice());
  for (let i = 0; i < 7; i++) { const name = pats[i % pats.length].replace("{n}", pick(pool.last)).replace("{c}", c.city); const sp = { id: nid("sp"), name, ind: "local", nat: c.nat, tier: 0, local: c.id, city: c.city }; G.sponsors[sp.id] = sp; }
}
/* ---------- Invented past careers so veterans don't start with empty records ---------- */
const FOREIGN_CITIES = { gh: ["Accra", "Kumasi", "Tema"], ci: ["Abidjan", "Bouaké", "San-Pédro"], sn: ["Dakar", "Thiès", "Ziguinchor"], dz: ["Algiers", "Oran", "Constantine"], hr: ["Zagreb", "Split", "Rijeka", "Osijek"], rs: ["Belgrade", "Novi Sad", "Niš"], pl: ["Warsaw", "Kraków", "Poznań", "Gdańsk"], cz: ["Prague", "Brno", "Plzeň", "Ostrava"], no: ["Oslo", "Bergen", "Trondheim", "Stavanger"], tr: ["Istanbul", "Ankara", "İzmir", "Trabzon"], ie: ["Dublin", "Cork", "Limerick"], ch: ["Zürich", "Basel", "Bern", "Geneva"], uy: ["Montevideo", "Maldonado", "Salto"] };
const FOREIGN_PATTERNS = ["{c} FC", "FK {c}", "Dinamo {c}", "Sporting {c}", "{c} City", "Athletic {c}", "Real {c}", "Olympic {c}"];
function pastClubName(nat) {
  if (NATIONS[nat]) { const n = NATIONS[nat]; const city = pick(Object.values(n.groups).flat()); return pick(n.patterns).replace("{c}", city).replace("{y}", "1905"); }
  const cities = FOREIGN_CITIES[nat]; return cities ? pick(FOREIGN_PATTERNS).replace("{c}", pick(cities)) : "Club " + (NATIONALITIES[nat] ? NATIONALITIES[nat].name : "abroad");
}
function generateCareers() {
  const S = G.cal.season; const byNat = {};
  for (const c of Object.values(G.clubs)) (byNat[c.nat + gOf(c)] = byNat[c.nat + gOf(c)] || []).push(c);
  for (const p of Object.values(G.players)) {
    const a = age(p); if (a < 18) continue;
    const yrs = Math.min(20, a - 17); const home = p.clubId ? G.clubs[p.clubId] : null; if (!yrs) continue;
    const grpRate = { FWD: .42, MID: .12, DEF: .04, GK: 0 }[POS_GROUP[p.pos]];
    const lines = []; let s = S - 1; let left = yrs;
    const spell = (club, cn, len, levelRep, loan) => {
      for (let k = 0; k < len && left > 0; k++, left--, s--) {
        const ageThen = a - (S - s); const lvl = 36 + levelRep * .42; const ovrThen = p.ovr - Math.max(0, (p.ovr - 40) * Math.max(0, 25 - ageThen) / 14);
        const share = clamp((ovrThen - lvl + 16) / 18, .05, 1) * (ageThen < 19 ? .45 : 1);
        const ap = Math.round(rnd(26, 40) * share * rndf(.75, 1.05)); if (!ap) continue;
        const g = Math.round(ap * grpRate * rndf(.4, 1.4)), as = Math.round(ap * (POS_GROUP[p.pos] === "MID" ? .15 : .06) * rndf(.4, 1.4));
        lines.push({ s, c: club ? club.id : null, cn: club ? club.name : cn, ap, g, a: as, r: round1(6.3 + (ovrThen - lvl) / 40 + rndf(-.3, .3)), loan: loan || undefined });
      }
    };
    if (home) spell(home, null, Math.min(left, p.con && p.con.signed ? Math.max(1, rnd(1, 5)) : rnd(1, 4)), divOf(home).rep);
    let guard = 0;
    while (left > 0 && guard++ < 12) {
      const back = S - s; const foreignPhase = p.nat !== (home ? home.nat : p.nat) && back > rnd(2, 6);
      const len = Math.min(left, rnd(1, 4));
      if (foreignPhase || !home) {
        const pool = byNat[p.nat + gOf(p)];
        const cl = pool && pool.length ? pick(pool) : null;
        spell(cl, cl ? null : pastClubName(p.nat), len, cl ? divOf(cl).rep : 50);
      } else {
        const pool = (byNat[home.nat + gOf(home)] || []).filter(x => x.id !== home.id);
        const target = home.rep - back * 1.5 + rnd(-10, 10);
        const cl = pool.sort((x, y) => Math.abs(x.rep - target) - Math.abs(y.rep - target))[rnd(0, Math.min(6, pool.length - 1))];
        const loan = a - back <= 21 && chance(.18);
        spell(cl, null, len, cl ? divOf(cl).rep : 50, loan);
      }
    }
    lines.sort((x, y) => x.s - y.s); p.car = lines;
    p.tot = { ap: lines.reduce((t, l) => t + l.ap, 0), g: lines.reduce((t, l) => t + l.g, 0), a: lines.reduce((t, l) => t + l.a, 0) };
    const clubsSeen = [...new Set(lines.map(l => l.cn))]; if (clubsSeen.length > 1) p.hist.push({ d: G.cal.date, t: "career", txt: `Career so far: ${clubsSeen.slice(-4).join(" → ")}` });
  }
}
/* women's divisions: many clubs are women's sections of men's clubs, others are independent */
function createWomenLeagues(nation, nat, nc, usedNames, usedShort) {
  nat.wtiers = [];
  const defs = WOMEN_TIERS[nc.id] || []; const wn = Math.min(nc.women || 0, defs.length); if (!wn) return;
  G.settings.women = true;
  const suffix = WOMEN_TEAM_SUFFIX[nc.id] || "Women";
  nat.wcupName = nation.cupName + " · " + suffix;
  const men = nat.tiers.flatMap(t => t.divisions).flatMap(id => G.divisions[id].clubIds).map(id => G.clubs[id]).sort((a, b) => b.rep - a.rep);
  const cities = Object.entries(nation.groups).flatMap(([g, cs]) => cs.map(c => ({ city: c, group: g })));
  let pi = 0;
  for (let ti = 0; ti < wn; ti++) {
    const T = (nc.wtiers && nc.wtiers[ti]) || defs[ti];
    const tier = { name: T.name, rep: T.rep, regional: false, promo: ti > 0 ? (T.promo || 1) : 0, releg: 0, divisions: [] };
    nat.wtiers.push(tier);
    const d = { id: nid("d"), nat: nc.id, tier: ti, name: T.name, rep: T.rep, clubIds: [], group: null, size: T.size, g: "f" };
    G.divisions[d.id] = d; tier.divisions.push(d.id);
    for (let k = 0; k < T.size; k++) {
      while (pi < men.length && chance(.25)) pi++;
      const parent = chance(ti === 0 ? .72 : .5) && pi < men.length ? men[pi++] : null;
      let c;
      if (parent) c = makeClub(nation, nat, d, { city: parent.city, group: parent.group, home: parent.home, size: clamp(parent.rep / 100 + rndf(-.1, .1), 0, 1) }, usedNames, usedShort, ti, { g: "f", parent: parent.id, name: parent.name + " " + suffix, short: parent.short, colors: parent.colors });
      else { const sl = pick(cities); let name = ""; for (let t = 0; t < 20 && (!name || usedNames.has(name)); t++) name = pick(WOMEN_CLUB_PATTERNS[nc.id] || ["{c} Ladies"]).replace("{c}", sl.city); usedNames.add(name); c = makeClub(nation, nat, d, { city: sl.city, group: sl.group, size: rndf(.25, .85) }, usedNames, usedShort, ti, { g: "f", name }); }
      d.clubIds.push(c.id);
    }
  }
  nat.wtiers.forEach((t, ti) => { const below = nat.wtiers[ti + 1]; t.releg = below ? below.promo * below.divisions.length : 0; });
}
function makeClub(nation, nat, div, slot, usedNames, usedShort, tierIndex, o = {}) {
  const tierRep = div.rep;
  const rep = clamp(Math.round(tierRep + (slot.size - .5) * 14 + gauss(0, 4)), 5, 99);
  const fans = Math.round(400 * Math.pow(1.075, rep - 30) * (0.6 + clamp(slot.size, 0, 1)) / 10) * 10;
  const home = nation.region ? (slot.home || (nation.cityNat && nation.cityNat[slot.city]) || pnat(nation.id)) : nation.id;
  const hn = nation.region ? regionNamer(nation, home) : nation;
  const name = o.name || clubNameFor(hn, slot.city, usedNames, slot.second);
  const colors = o.colors || pick(CLUB_COLORS);
  const c = {
    id: nid("c"), name, short: o.short || shortFor(slot.city, usedShort), city: slot.city, group: slot.group, nat: nation.id, divId: div.id,
    colors: [...colors], founded: o.g === "f" ? (o.parent ? rnd(1970, 2018) : rnd(1965, 2005)) : rnd(1880, tierIndex <= 1 ? 1935 : 1985), rep, fans, mood: rnd(50, 70), board: rnd(55, 70), media: rnd(45, 65),
    stadiumId: null, cash: 0, budget: { transfer: 0, wage: 0, youth: 0 }, fac: { train: clamp(Math.round(rep / 11 + rndf(-1, 1)), 1, 10), youth: clamp(Math.round(rep / 11 + rndf(-2, 2)), 1, 10) },
    projects: [], fin: { inc: {}, exp: {}, weeks: [], last: null },
    human: null, control: { lineup: "coach", tactics: "coach", training: "coach" },
    tactics: { formation: "4-4-2", mentality: 3, pressing: 3, tempo: 3, width: 3, defLine: 3 }, lineup: null,
    training: { focus: "coach", intensity: 2 }, guidelines: { youth: false, rotation: 2, cup: "normal" },
    fam: {}, coachRel: 60, interventions: [], applied: {}, orders: [], objectives: null,
    ticket: ticketDefaults(rep), form: [], hist: [], trophies: [], sponsorOffers: [], coachRequest: null, statement: null,
    prestige: rep
  };
  if (nation.region) c.home = home;
  if (o.g === "f") c.g = "f"; if (o.parent) { c.parent = o.parent; G.clubs[o.parent].women = c.id; }
  G.clubs[c.id] = c;
  // stadium
  const cap = Math.max(800, Math.round(fans * rndf(.95, 1.35) / 100) * 100);
  const standShare = tierIndex >= 2 ? rndf(.35, .7) : nation.id === "de" ? rndf(.15, .3) : nation.id === "en" || nation.id === "es" || nation.id === "it" ? 0 : rndf(0, .2);
  const split = [.34, .3, .18, .18]; const names = ["Main stand", "Opposite stand", "North end", "South end"];
  const st = { id: nid("st"), name: stadiumNameFor(hn, slot.city), clubId: c.id, city: slot.city, built: rnd(1920, 2015), pitch: clamp(Math.round(rep * .6 + rnd(20, 40)), 30, 99), stands: [], projects: [] };
  names.forEach((n, i) => { const tot = Math.round(cap * split[i]); const standing = i >= 2 ? Math.round(tot * clamp(standShare * 1.8, 0, .95)) : 0; st.stands.push({ name: n, seats: tot - standing, standing, roof: rep > 55 || chance(.4), vip: i === 0 ? Math.round(cap / 900) : 0 }); });
  G.stadiums[st.id] = st; c.stadiumId = st.id;
  // squad
  const avg = 36 + rep * .42;
  const tmpl = tierIndex <= 1 ? ["GK","GK","GK","RB","RB","CB","CB","CB","CB","LB","LB","DM","DM","CM","CM","CM","CM","RM","LM","AM","AM","RW","LW","ST","ST","ST"] : ["GK","GK","RB","RB","CB","CB","CB","LB","LB","DM","CM","CM","CM","RM","LM","AM","RW","LW","ST","ST","ST","CB","DM"];
  const localShare = [.6, .74, .84, .9, .93][Math.min(4, tierIndex)];
  for (const pos of tmpl) {
    const a = clamp(Math.round(gauss(26, 4.2)), 17, 36);
    let ovr = clamp(Math.round(avg + gauss(0, 5.2) + (a < 21 ? -4 : 0)), 28, 94);
    const pot = a <= 23 ? ovr + Math.abs(gauss(0, 6)) + (23 - a) * 1.3 : a <= 27 ? ovr + rnd(0, 3) : ovr;
    const natc = chance(localShare) ? home : wpick(FOREIGN_MIX[nation.id] || { de: 1 });
    const p = makePlayer({ pos, age: a, ovr, pot, nat: NATIONALITIES[natc] ? natc : home, clubId: c.id, squad: "first", rep, g: o.g });
  }
  // youth squads
  const yq = c.fac.youth;
  const ysizes = tierIndex <= 2 ? { res: 5, u21: 7, u18: 8, u16: 0 } : { res: 0, u21: 5, u18: 6, u16: 0 };
  if (G.settings.academy === "complex") { const A = academyOf(c); ysizes.res = A.teams.res ? Math.max(ysizes.res, 8) : 0; ysizes.u21 = Math.max(ysizes.u21, 11) + 3; ysizes.u18 = Math.max(ysizes.u18, 11) + 4; ysizes.u16 = A.teams.u16 ? 12 : 0; }
  const mkY = (sq, amin, amax, base) => { const a = rnd(amin, amax); const ovr = clamp(Math.round(base + (a - amin) * 3 + gauss(0, 5)), 20, 80); let pot = clamp(Math.round(ovr + 8 + Math.abs(gauss(0, 8)) + yq * .8 + (amax - a) * 1.5), ovr, 92); if (pot > 85 && !chance(.2)) pot = Math.max(ovr, rnd(80, 85)); makePlayer({ pos: pick(POSITIONS.concat(["CB","CM","ST"])), age: a, ovr, pot, nat: chance(.85) ? home : wpick(FOREIGN_MIX[nation.id] || { de: 1 }), clubId: c.id, squad: sq, rep, youth: true, g: o.g }); };
  for (let i = 0; i < ysizes.res; i++) mkY("res", 21, 23, avg - 10);
  for (let i = 0; i < ysizes.u21; i++) mkY("u21", 18, 20, avg - 18);
  for (let i = 0; i < ysizes.u18; i++) mkY("u18", 15, 17, avg - 28);
  for (let i = 0; i < ysizes.u16; i++) mkY("u16", 13, 14, avg - 36);
  // statuses by rank
  assignStatuses(c);
  // staff
  const sq = clamp(28 + rep * .52, 25, 92);
  const roles = tierIndex <= 1 ? ["Head coach","Assistant coach","Goalkeeping coach","Fitness coach","Physio","Head of youth","Youth coach","Chief scout","Scout"] : tierIndex === 2 ? ["Head coach","Assistant coach","Goalkeeping coach","Physio","Youth coach","Chief scout"] : ["Head coach","Assistant coach","Physio","Youth coach","Scout"];
  for (const r of roles) makeStaff({ nat: chance(.85) ? home : wpick(FOREIGN_MIX[nation.id] || { de: 1 }), role: r, q: sq + gauss(0, 5), clubId: c.id, g: chance(o.g === "f" ? .45 : .04) ? "f" : undefined });
  if (volunteerClub(c)) { for (const s of clubStaff(c.id)) if (VOLUNTEER_ROLES.includes(s.role)) makeVolunteer(s); makeVolunteer(makeStaff({ nat: home, role: "Groundskeeper", q: rnd(30, 55), clubId: c.id, age: rnd(45, 70) })); }
  else makeStaff({ nat: home, role: "Groundskeeper", q: sq * .8 + gauss(0, 6), clubId: c.id, age: rnd(35, 62) });
  const hc = headCoach(c); if (hc) { c.tactics = coachTactics(hc); c.fam[c.tactics.formation] = rnd(55, 80); }
  return c;
}

function assignStatuses(c) {
  const ps = clubPlayers(c.id, "first").sort((a, b) => b.ovr - a.ovr);
  ps.forEach((p, i) => { if (p.con && p.con.status !== "youth") p.con.status = i < 3 ? "key" : i < 11 ? "first" : i < 17 ? "rotation" : "backup"; else if (p.con) p.con.status = i < 11 ? "first" : "rotation"; });
}

function makeFreeAgent(g) {
  const natId = pick(Object.keys(G.nations).filter(n => g !== "f" || (G.nations[n].wtiers || []).length)); const nation = NATIONS[natId];
  const a = clamp(Math.round(gauss(28, 4)), 19, 35); const tierRep = pick(g === "f" ? G.nations[natId].wtiers : G.nations[natId].tiers).rep;
  const ovr = clamp(Math.round(36 + tierRep * .42 + gauss(-3, 6)), 30, 85);
  const p = makePlayer({ pos: pick(POSITIONS.concat(["CB","CM","ST","GK"])), age: a, ovr, pot: a < 24 ? ovr + rnd(2, 10) : ovr, nat: chance(.7) ? natId : wpick(FOREIGN_MIX[natId] || { de: 1 }), g });
  p.squad = null; return p;
}

function makeLegends(c) {
  const n = chance(.6) ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const nat = hnat(c); const [fn, ln] = nameFor(localPool(nat), c.g);
    const retireAge = rnd(33, 37); const yearsAgo = rnd(2, 30); const retiredSeason = G.cal.season - yearsAgo;
    const born = D.mk(retiredSeason - retireAge, rnd(1, 12), rnd(1, 28));
    const pos = pick(POSITIONS); const peak = clamp(Math.round(36 + c.rep * .42 + rnd(5, 14)), 50, 95);
    const apps = rnd(260, 520); const goals = POS_GROUP[pos] === "FWD" ? rnd(90, 230) : POS_GROUP[pos] === "MID" ? rnd(25, 90) : pos === "GK" ? 0 : rnd(5, 30);
    const r = { id: nid("p"), fn, ln, nat, born, pos, peak, retiredSeason, apps, goals, lastClubId: c.id, clubs: [c.id], legend: c.id, car: [{ s: retiredSeason - 1, c: c.id, cn: c.name, ap: apps, g: goals, a: 0, r: 0, total: true }], kids: [] };
    if (c.g === "f") r.g = "f";
    G.retired[r.id] = r;
    const ageNow = G.cal.season - D.y(born);
    // becomes coach?
    if (ageNow >= 36 && ageNow <= 64 && chance(.45)) exPlayerToStaff(r, c, ageNow, true);
    // sons
    if (ageNow >= 36 && ageNow <= 58 && chance(.55)) {
      const kidAge = rnd(Math.max(8, ageNow - 42), Math.min(19, ageNow - 22));
      if (kidAge >= 8) addPendingKid(r, G.cal.season - kidAge, c.id);
    }
  }
}

function addPendingKid(father, birthYear, clubAffinity, sex) {
  const k = { id: nid("k"), fatherId: father.id, surname: father.ln, nat: father.nat, birthYear, pos: chance(.55) ? father.pos : pick(POSITIONS), potBias: father.peak || father.ovr || 60, club: clubAffinity || father.clubId || father.lastClubId || null, sex: sex || (G.settings.women && chance(.5) ? "f" : "m"), parentG: gOf(father) };
  G.pendingKids.push(k);
  (father.kids = father.kids || []).push(k.id);
  return k;
}

function exPlayerToStaff(r, club, ageNow, initial) {
  const q = clamp(Math.round((r.peak || 60) * .55 + rnd(8, 26)), 25, 88);
  const grp = POS_GROUP[r.pos];
  const style = grp === "DEF" ? pick(["Catenaccio","Counter-attack","Direct play"]) : grp === "MID" ? pick(["Possession","Total football","High press"]) : grp === "FWD" ? pick(["High press","Wing play","Direct play"]) : pick(["Counter-attack","Possession"]);
  const per = r.pa ? personalityFromAttrs(r.pa) : pick(Object.keys(PERSONALITIES));
  const role = r.pos === "GK" && chance(.6) ? "Goalkeeping coach" : ageNow > 44 && q > 55 ? "Head coach" : pick(["Assistant coach","Youth coach","Scout","Assistant coach"]);
  const s = makeStaff({ g: r.g, nat: r.nat, name: [r.fn, r.ln], born: r.born, role, q, per, style, exPlayerId: r.id, exCareer: { apps: r.apps, goals: r.goals, clubs: (r.clubs || []).length, peak: r.peak }, exp: initial ? rnd(0, Math.max(0, ageNow - 36)) : 0 });
  if (r.pa) { s.a.tactics = clamp(Math.round((r.pa.decisions + r.pa.vision + r.pa.positioning) / 3 * .7 + rnd(5, 20)), 5, 95); s.a.manManagement = clamp(Math.round((r.pa.leadership + r.pa.teamwork) / 2 * .75 + rnd(5, 18)), 5, 95); s.a.motivation = clamp(Math.round((r.pa.leadership + r.pa.aggression) / 2 * .7 + rnd(5, 20)), 5, 95); if (r.pos === "GK") s.a.goalkeeping = clamp(Math.round(r.peak * .85 + rnd(0, 10)), 5, 95); }
  // stays at his old club if a slot is free
  if (club && chance(initial ? .45 : .5) && staffSlotsFree(club.id, role) > 0) {
    setStaffClub(s, club.id); s.con = { wage: staffWageFor(q, role), until: G.cal.season + rnd(1, 3) };
  }
  r.coachId = s.id;
  return s;
}
function personalityFromAttrs(a) {
  const sc = { Motivator: a.leadership + a.aggression * .5, Tactician: a.decisions + a.vision * .6, "Man-manager": a.teamwork + a.leadership * .5, Developer: a.teamwork * .7 + a.composure * .5, Disciplinarian: a.workRate + a.aggression * .6, Pragmatist: a.decisions * .8 + a.composure * .5, Philosopher: a.vision * 1.1, Maverick: a.aggression * .9 + (100 - a.teamwork) * .5 };
  for (const k in sc) sc[k] += rnd(0, 25);
  return Object.entries(sc).sort((x, y) => y[1] - x[1])[0][0];
}

/* ---------- Gender helpers (women's football) ---------- */
const gOf = x => x && x.g === "f" ? "f" : "m";
const sameG = (p, c) => gOf(p) === gOf(c);
const tiersFor = d => (d.g === "f" ? G.nations[d.nat].wtiers : G.nations[d.nat].tiers) || [];
const tierOf = d => tiersFor(d)[d.tier];
const allTiers = n => n.tiers.concat(n.wtiers || []);
const allDivIds = n => allTiers(n).flatMap(t => t.divisions);
const womenOf = c => c.women && G.clubs[c.women] ? G.clubs[c.women] : null;
const pr = (x, he, she) => gOf(x) === "f" ? she : he;

/* ---------- Lookups ---------- */
let IDX = null;
function markDirty() { IDX = null; }
function buildIdx() {
  IDX = { byClub: {}, staffByClub: {} };
  for (const id in G.players) { const p = G.players[id]; if (!p.clubId) continue; (IDX.byClub[p.clubId] = IDX.byClub[p.clubId] || []).push(p); }
  for (const id in G.staff) { const s = G.staff[id]; if (!s.clubId) continue; (IDX.staffByClub[s.clubId] = IDX.staffByClub[s.clubId] || []).push(s); }
}
function clubPlayers(cid, squad) { if (!IDX) buildIdx(); const all = IDX.byClub[cid] || []; return squad ? all.filter(p => p.squad === squad) : all.slice(); }
function clubStaff(cid, role) { if (!IDX) buildIdx(); const all = IDX.staffByClub[cid] || []; return role ? all.filter(s => s.role === role) : all.slice(); }
function headCoach(c) { const id = c.id || c; const cc = G.clubs[id]; if (cc && cc.human && playerCoaches(cc)) return playerCoachOf(cc); return clubStaff(id, "Head coach")[0] || null; }
function staffLimit(role) { return role === "Youth coach" && G.settings.academy === "complex" ? 4 : (STAFF_LIMITS[role] || 1); }
function staffSlotsFree(cid, role) { return staffLimit(role) - clubStaff(cid, role).length; }
const club = id => G.clubs[id];
const player = id => G.players[id] || G.retired[id] || (G.gp && G.gp[id]) || (G.ntpl && G.ntpl[id]);
const divOf = c => G.divisions[c.divId] || { tier: 0, rep: c.rep || 60, name: "", clubIds: [], nat: c.nat };
const natOf = c => G.nations[c.nat];
function coachTactics(hc) { const st = STYLES[hc.style] || STYLES.Possession; return { formation: hc.formation, ...st.t }; }
function freeAgents(g) { return Object.values(G.players).filter(p => !p.clubId && !p.retired && (!g || gOf(p) === g)); }
function freeStaff() { return Object.values(G.staff).filter(s => !s.clubId && !s.retired); }

/* ---------- Budgets & objectives ---------- */
function squadStrength(cid) { const ps = clubPlayers(cid, "first").map(p => p.ovr).sort((a, b) => b - a).slice(0, 16); return ps.length ? ps.reduce((s, x) => s + x, 0) / ps.length : 40; }
function estRevenue(c) {
  const st = G.stadiums[c.stadiumId]; const d = divOf(c);
  const att = Math.min(capacityOf(st), c.fans * .85); const t = c.ticket;
  const gate = att * (t.seated * .7 + t.standing * .3) * 17;
  return gate + tvFor(d.rep) + sponsorValue("shirt", c.rep, c.fans) * 1.7 + c.fans * 50 * TX();
}
function setBudgets(c, initial) {
  const rev = estRevenue(c);
  const wageBill = clubPlayers(c.id).reduce((s, p) => s + (p.con ? p.con.wage : 0), 0);
  if (initial) c.cash = niceRound(rev * rndf(.12, .5));
  c.budget.wage = niceRound(Math.max(wageBill * rndf(1.04, 1.18), rev * .55 / 52));
  c.budget.transfer = niceRound(Math.max(0, c.cash * rndf(.3, .6) * ownerBudgetMult(c)));
  c.budget.youth = niceRound(rev * .03 * (0.6 + c.fac.youth / 10));
}
function setObjectives(c) {
  const d = divOf(c); const ranked = d.clubIds.map(id => G.clubs[id]).sort((a, b) => squadStrength(b.id) - squadStrength(a.id));
  const exp = ranked.findIndex(x => x.id === c.id) + 1; const n = d.clubIds.length; const tier = tierOf(d);
  let type, target;
  if (d.tier === 0 && exp <= 2) { type = "title"; target = 1; }
  else if (d.tier > 0 && exp <= tier.promo + 1) { type = "promotion"; target = tier.promo; }
  else if (exp <= Math.ceil(n * .3)) { type = "top"; target = Math.ceil(n * .3); }
  else if (exp <= Math.ceil(n * .6)) { type = "tophalf"; target = Math.ceil(n / 2); }
  else { type = "survive"; target = tier.releg ? n - tier.releg : n - 3; }
  const label = { title: "Win the league", promotion: "Win promotion", top: "Finish in the top " + target, tophalf: "Finish in the top half", survive: tier.releg ? "Avoid relegation" : "Finish " + ord(target) + " or better" }[type];
  c.objectives = { type, target, expected: exp, label, cup: d.tier === 0 && exp <= 4 ? "Reach the semi-final" : "Win a round", finance: "Stay within the wage budget" };
}

