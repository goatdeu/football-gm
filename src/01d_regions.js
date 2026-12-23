/* =====================================================================
   01d FICTIONAL REGIONS — leagues that cross borders (BeNeLux, DACH …)
   or cover one region of a country (Ruhr, Bavaria). A region behaves
   like a nation in the game (own pyramid, cup, newspaper, continental
   places), but every city keeps its real country: clubs are named the
   local way and sign local players from that country.
   Group values: "nl:West" (copy a group of a nation), "nl:*" (all
   cities), several joined by "," — or an array of cities where
   "Genk@be" overrides the group's default country (gnat).
   ===================================================================== */
const REGION_IDS = [];
function addRegion(id, s) {
  const groups = {}, cityNat = {};
  for (const [g, v] of Object.entries(s.groups)) {
    const list = [];
    if (typeof v === "string") for (const ref of v.split(",")) {
      const [nat, grp] = ref.trim().split(":"); const N = NATIONS[nat]; if (!N) continue;
      const src = grp === "*" ? Object.values(N.groups).flat() : N.groups[grp] || [];
      for (const c of src) { if (list.includes(c)) continue; list.push(c); cityNat[c] = cityNat[c] || nat; }
    } else for (const e of v) { const [c, nat] = e.split("@"); const home = nat || (s.gnat && s.gnat[g]) || s.members[0]; if (!list.includes(c)) list.push(c); cityNat[c] = home; }
    groups[g] = list;
  }
  const mix = {};
  for (const m of s.members) { mix[m] = (mix[m] || 0) + 5; for (const [k, w] of Object.entries(FOREIGN_MIX[m] || {})) if (!s.members.includes(k)) mix[k] = (mix[k] || 0) + w / s.members.length; }
  for (const k in mix) mix[k] = Math.max(1, Math.round(mix[k]));
  FOREIGN_MIX[id] = mix;
  const lead = NATIONS[s.members[0]] || {};
  NATIONS[id] = { id, region: true, fictional: true, name: s.name, flag: "", lang: s.lang || lead.lang || "en", pool: lead.pool || s.members[0], conf: s.conf || lead.conf || "UEFA", strength: s.strength, paper: s.paper, cupName: s.cupName,
    groups, cityNat, members: s.members, tiers: s.tiers, patterns: s.patterns || lead.patterns, regionPatterns: s.patterns || null, extraPatterns: s.extra || {}, yearSuffix: 0, stadiums: lead.stadiums, features: lead.features || [], ind: s.ind || lead.ind || "en", blurb: s.blurb, winter: !!s.winter, within: !!s.within };
  if (s.flag) NAT_EXTRA.flags[id] = s.flag;
  if (s.de && s.nl) NAT_EXTRA.tr[id] = [[s.de, s.blurbDe || ""], [s.nl, s.blurbNl || ""]];
  for (const b of s.block || []) REAL_CLUB_BLOCKLIST.add(b);
  REGION_IDS.push(id);
}
/* the real country of a city / club / nation id (regions → one of their members) */
const isRegion = id => !!(NATIONS[id] && NATIONS[id].region);
function pnat(id) { const n = NATIONS[id]; return n && n.region ? pick(n.members.filter(m => NATIONALITIES[m])) : id; }
/* is a player "local" for a club? In a cross-border region every member country counts as local */
function localTo(p, c) { if (!p || !c) return false; const n = NATIONS[c.nat]; if (n && n.region) return n.members.includes(p.nat) || (p.nat === "dd" && n.members.includes("de")); return p.nat === c.nat; }
const hnat = c => c && (c.home || pnat(c.nat));

addRegion("benelux", { name: "BeNeLux League", de: "BeNeLux-Liga", nl: "BeNeLux League", members: ["nl", "be", "lu"], strength: 80, lang: "nl", ind: "nl", winter: true,
  paper: "De BeNeLux Courant", cupName: "BeNeLux Beker",
  blurb: "Dutch, Belgian and Luxembourg clubs in one pyramid.", blurbDe: "Niederländische, belgische und luxemburgische Klubs in einer Pyramide.", blurbNl: "Nederlandse, Belgische en Luxemburgse clubs in één piramide.",
  groups: { "Holland": "nl:West", "Oost-Nederland": "nl:Oost", "Vlaanderen": "be:Vlaanderen", "Wallonie": "be:Wallonië", "Luxembourg": "lu:*" },
  tiers: [{ name: "BeNeLux Premier League", size: 18, rep: 80 }, { name: "BeNeLux Championship", size: 20, rep: 64 }, { name: "Eerste Klasse", size: 18, rep: 50 }, { name: "Regionale Divisie", size: 14, rep: 38, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#21468b"/><rect width="10" height="20" fill="#ae1c28"/><rect x="10" width="10" height="20" fill="#fdda24"/><rect x="20" width="10" height="20" fill="#00a2e1"/><circle cx="15" cy="10" r="4" fill="#fff" opacity=".9"/><path d="M13 10h4M15 8v4" stroke="#21468b" stroke-width="1.2"/>' });

addRegion("nal", { name: "North American League", de: "Nordamerikanische Liga", nl: "Noord-Amerikaanse League", members: ["us", "ca", "mx"], strength: 76, conf: "CONCACAF", lang: "en", ind: "en",
  paper: "The Continental Soccer Dispatch", cupName: "North American Open Cup",
  blurb: "USA, Canada and Mexico share one league system.", blurbDe: "USA, Kanada und Mexiko in einem Ligasystem.", blurbNl: "VS, Canada en Mexico in één competitiesysteem.",
  groups: { "Eastern": "us:East", "Western": "us:West", "Canada": "ca:*", "México": "mx:*" },
  tiers: [{ name: "NAL Premier", size: 24, rep: 76 }, { name: "NAL Championship", size: 22, rep: 60 }, { name: "NAL One", size: 16, rep: 46, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#0b2a5b"/><rect y="14" width="30" height="6" fill="#c8102e"/><path d="M15 3l1.5 4.5h4.7l-3.8 2.8 1.5 4.5-3.9-2.8-3.9 2.8 1.5-4.5-3.8-2.8h4.7z" fill="#fff"/><rect y="13" width="30" height="1.2" fill="#006847"/>' });

addRegion("sov", { name: "Soviet Top League", de: "Sowjetische Oberste Liga", nl: "Sovjet Top League", members: ["ru", "ua", "by", "ee", "lv", "lt", "ge", "am", "az", "kz", "uz", "md"], strength: 74, lang: "en", ind: "en", winter: true,
  paper: "Sovetsky Sport Weekly", cupName: "Soviet Cup",
  blurb: "The (former) Soviet republics united again — Moscow to Tashkent.", blurbDe: "Die (ehemaligen) Sowjetrepubliken wieder vereint — von Moskau bis Taschkent.", blurbNl: "De (voormalige) Sovjetrepublieken weer samen — van Moskou tot Tasjkent.",
  groups: { "Rossiya": "ru:Centre,ru:North-West", "Volga i Ural": "ru:South & Volga,ru:Urals & Siberia", "Ukraina i Moldova": "ua:*,md:*", "Belarus i Pribaltika": "by:*,lt:*,lv:*,ee:*", "Kavkaz": "ge:*,am:*,az:*", "Srednyaya Aziya": "kz:*,uz:*" },
  patterns: ["Dinamo {c}", "Spartak {c}", "Lokomotiv {c}", "Torpedo {c}", "Shakhtyor {c}", "Metallurg {c}", "Neftyanik {c}", "Zenit {c}", "Krylya Sovetov {c}", "Traktor {c}", "Stroitel {c}", "Khimik {c}", "SKA {c}", "Iskra {c}", "Avangard {c}", "Burevestnik {c}", "Trud {c}", "Energetik {c}"],
  block: ["Dinamo Moskva", "Spartak Moskva", "Lokomotiv Moskva", "Torpedo Moskva", "Dinamo Kyiv", "Dinamo Tbilisi", "Dinamo Minsk", "Zenit Sankt-Peterburg", "Shakhtyor Donetsk", "Krylya Sovetov Samara", "Dinamo Moscow", "Spartak Moscow", "Lokomotiv Moscow", "Torpedo Moscow", "SKA Rostov-na-Donu"],
  tiers: [{ name: "Vysshaya Liga", size: 18, rep: 74 }, { name: "Pervaya Liga", size: 22, rep: 58 }, { name: "Vtoraya Liga", size: 18, rep: 44, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#cc0000"/><path d="M6 3.2l.9 2.7h2.8l-2.3 1.7.9 2.7-2.3-1.7-2.3 1.7.9-2.7-2.3-1.7h2.8z" fill="#ffd700"/><rect x="0" y="17" width="30" height="3" fill="#a00000"/>' });

addRegion("dach", { name: "DACH Liga", de: "DACH-Liga", nl: "DACH Liga", members: ["de", "at", "ch", "li"], strength: 88, lang: "de", ind: "de", winter: true,
  paper: "Alpen-Rhein Fußballzeitung", cupName: "DACH-Pokal",
  blurb: "Germany, Austria, Switzerland and Liechtenstein in one Bundesliga.", blurbDe: "Deutschland, Österreich, Schweiz und Liechtenstein in einer Bundesliga.", blurbNl: "Duitsland, Oostenrijk, Zwitserland en Liechtenstein in één Bundesliga.",
  groups: { "Nord": "de:Nord,de:Nordost", "West": "de:West", "Süd": "de:Südwest,de:Bayern", "Österreich": "at:*", "Schweiz": "ch:*,li:*" },
  tiers: [{ name: "DACH Bundesliga", size: 20, rep: 88 }, { name: "2. DACH Liga", size: 20, rep: 72 }, { name: "3. Liga", size: 20, rep: 58 }, { name: "Regionalliga", size: 18, rep: 44, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#000"/><rect y="6.67" width="30" height="6.67" fill="#dd0000"/><rect y="13.33" width="30" height="6.67" fill="#ffce00"/><rect x="18" width="12" height="20" fill="#c8102e"/><rect x="18" y="7" width="12" height="6" fill="#fff"/><rect x="22.5" y="4" width="3" height="12" fill="#fff"/><rect x="20" y="8.5" width="8" height="3" fill="#fff"/>' });

addRegion("gb", { name: "Great Britain League", de: "Großbritannien-Liga", nl: "Groot-Brittannië League", members: ["en", "sc", "wa"], strength: 92, lang: "en", ind: "en",
  paper: "The British Football Chronicle", cupName: "Britannia Cup",
  blurb: "English, Scottish and Welsh clubs in one British pyramid.", blurbDe: "Englische, schottische und walisische Klubs in einer britischen Pyramide.", blurbNl: "Engelse, Schotse en Welshe clubs in één Britse piramide.",
  groups: { "England North": "en:North", "England South": "en:South", "Scotland": "sc:*", "Wales": "wa:*" },
  tiers: [{ name: "British Premier League", size: 20, rep: 92 }, { name: "British Championship", size: 24, rep: 76 }, { name: "League One", size: 24, rep: 62 }, { name: "League Two", size: 24, rep: 52 }, { name: "Conference", size: 20, rep: 42, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/><rect x="12" width="6" height="20" fill="#fff"/><rect y="7" width="30" height="6" fill="#fff"/><rect x="13.2" width="3.6" height="20" fill="#c8102e"/><rect y="8.2" width="30" height="3.6" fill="#c8102e"/>' });

addRegion("coal", { name: "Coal Belt League", de: "Kohlenrevier-Liga", nl: "Mijnstreek League", members: ["de", "nl", "be", "fr"], strength: 70, lang: "de", ind: "de", winter: true,
  paper: "Glück auf! – De Koempel", cupName: "Grubenlampen-Pokal",
  blurb: "From the Ruhr via Aachen and Dutch & Belgian Limburg to Liège, the Borinage and the Bassin minier.", blurbDe: "Vom Ruhrgebiet über Aachen, Süd- und Belgisch-Limburg bis Lüttich, Borinage und Bassin minier.", blurbNl: "Van het Ruhrgebied via Aken, Zuid- en Belgisch-Limburg naar Luik, de Borinage en het Bassin minier.",
  gnat: { "Ruhrgebiet": "de", "Aachener Revier & Saar": "de", "Mijnstreek": "nl", "Kempen": "be", "Sillon industriel": "be", "Bassin minier": "fr" },
  groups: {
    "Ruhrgebiet": ["Dortmund", "Essen", "Duisburg", "Bochum", "Gelsenkirchen", "Oberhausen", "Herne", "Bottrop", "Recklinghausen", "Hamm", "Mülheim", "Gladbeck", "Castrop-Rauxel", "Marl", "Unna", "Lünen", "Wanne-Eickel", "Witten", "Dorsten", "Kamen", "Moers", "Dinslaken", "Datteln", "Hattingen", "Wattenscheid", "Herten"],
    "Aachener Revier & Saar": ["Aachen", "Alsdorf", "Eschweiler", "Herzogenrath", "Würselen", "Baesweiler", "Stolberg", "Übach-Palenberg", "Saarbrücken", "Neunkirchen", "Völklingen", "Homburg", "Saarlouis", "Dudweiler", "Sulzbach", "Ensdorf"],
    "Mijnstreek": ["Heerlen", "Kerkrade", "Sittard", "Geleen", "Brunssum", "Landgraaf", "Maastricht", "Stein", "Beek", "Hoensbroek", "Schinveld", "Nuth", "Simpelveld", "Voerendaal", "Elsloo", "Born", "Eygelshoven", "Schaesberg"],
    "Kempen": ["Genk", "Beringen", "Houthalen", "Maasmechelen", "Heusden-Zolder", "As", "Lommel", "Hasselt", "Eisden", "Waterschei", "Winterslag", "Lanaken", "Bilzen", "Zwartberg", "Koersel", "Opglabbeek"],
    "Sillon industriel": ["Liège", "Charleroi", "Seraing", "Mons", "La Louvière", "Herstal", "Châtelet", "Boussu", "Frameries", "Quaregnon", "Flémalle", "Jemappes", "Marcinelle", "Montignies-sur-Sambre", "Fleurus", "Saint-Nicolas"],
    "Bassin minier": ["Lens", "Valenciennes", "Douai", "Liévin", "Béthune", "Hénin-Beaumont", "Bruay-la-Buissière", "Denain", "Carvin", "Anzin", "Oignies", "Somain", "Noeux-les-Mines", "Harnes", "Courrières", "Auchel"]
  },
  extra: { de: ["SV Glückauf {c}", "Zeche {c}", "SpVgg Erle {c}", "Westfalia {c}", "Sportfreunde {c}"], nl: ["Roda {c}", "RKSV {c}", "Fortuna {c}", "Rapid {c}"], be: ["Patro {c}", "Thor {c}", "Olympic {c}", "Mineurs {c}", "Racing {c}"], fr: ["US Mineurs {c}", "RC {c}", "Stade {c}"] },
  tiers: [{ name: "Kohlenliga", size: 18, rep: 70 }, { name: "Revier-Liga", size: 18, rep: 54 }, { name: "Schacht-Liga", size: 14, rep: 40, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#1d1d1b"/><path d="M0 14l7-6 5 4 6-7 5 5 7-4v14H0z" fill="#3a3a38"/><path d="M10 4l10 10M20 4L10 14" stroke="#f2c230" stroke-width="2"/><circle cx="15" cy="9" r="1.4" fill="#f2c230"/>' });

addRegion("nordic", { name: "Nordic League", de: "Nordische Liga", nl: "Noordse League", members: ["se", "no", "dk", "fi", "is", "fo"], strength: 66, lang: "sv", ind: "sv", winter: true,
  paper: "Nordisk Fotboll", cupName: "Nordic Cup",
  blurb: "Sweden, Norway, Denmark, Finland, Iceland and the Faroes together.", blurbDe: "Schweden, Norwegen, Dänemark, Finnland, Island und die Färöer zusammen.", blurbNl: "Zweden, Noorwegen, Denemarken, Finland, IJsland en de Faeröer samen.",
  groups: { "Sverige Syd": "se:Södra", "Sverige Nord": "se:Norra", "Norge": "no:*", "Danmark": "dk:*", "Suomi": "fi:*", "Ísland & Føroyar": "is:*,fo:*" },
  tiers: [{ name: "Nordic Premier League", size: 16, rep: 66 }, { name: "Nordic First Division", size: 16, rep: 52 }, { name: "Nordic Regional League", size: 14, rep: 40, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#0b3a6e"/><rect x="8" width="4" height="20" fill="#fecc00"/><rect y="8" width="30" height="4" fill="#fecc00"/><rect x="9.2" width="1.6" height="20" fill="#c8102e"/><rect y="9.2" width="30" height="1.6" fill="#c8102e"/>' });

addRegion("iberia", { name: "Iberian League", de: "Iberische Liga", nl: "Iberische League", members: ["es", "pt", "ad", "gi"], strength: 90, lang: "es", ind: "es",
  paper: "Diário Ibérico del Balón", cupName: "Copa Ibérica",
  blurb: "Spain, Portugal, Andorra and Gibraltar — one peninsula, one league.", blurbDe: "Spanien, Portugal, Andorra und Gibraltar — eine Halbinsel, eine Liga.", blurbNl: "Spanje, Portugal, Andorra en Gibraltar — één schiereiland, één competitie.",
  groups: { "Norte": "es:Norte", "Este": "es:Este,ad:*", "Centro": "es:Centro", "Sur": "es:Sur,gi:*", "Portugal Norte": "pt:Norte", "Portugal Sul": "pt:Sul" },
  tiers: [{ name: "Liga Ibérica", size: 20, rep: 90 }, { name: "Segunda Ibérica", size: 22, rep: 72 }, { name: "Tercera Ibérica", size: 16, rep: 50, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/><path d="M30 0v20H18z" fill="#006600"/><circle cx="23" cy="10" r="2.6" fill="#ff0000" stroke="#ffcc00" stroke-width=".8"/>' });

addRegion("yugo", { name: "Yugoslav League", de: "Jugoslawische Liga", nl: "Joegoslavische League", members: ["rs", "hr", "si", "ba", "me", "mk", "xk"], strength: 66, lang: "en", ind: "en", winter: true,
  paper: "Sportski Glasnik", cupName: "Marshal's Cup",
  blurb: "The former Yugoslav republics reunite on the pitch.", blurbDe: "Die ehemaligen jugoslawischen Republiken spielen wieder zusammen.", blurbNl: "De voormalige Joegoslavische republieken spelen weer samen.",
  groups: { "Srbija": "rs:*", "Hrvatska": "hr:*", "Slovenija": "si:*", "Bosna i Hercegovina": "ba:*", "Jug": "me:*,mk:*,xk:*" },
  tiers: [{ name: "Prva savezna liga", size: 18, rep: 66 }, { name: "Druga savezna liga", size: 20, rep: 50 }, { name: "Republička liga", size: 14, rep: 38, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#0c4077"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#c6363c"/><path d="M15 5.6l1.3 3.9h4.1l-3.3 2.4 1.3 3.9-3.4-2.4-3.4 2.4 1.3-3.9-3.3-2.4h4.1z" fill="#c6363c" stroke="#ffce00" stroke-width=".6"/>' });

addRegion("baltic", { name: "Baltic League", de: "Baltische Liga", nl: "Baltische League", members: ["ee", "lv", "lt"], strength: 44, lang: "en", ind: "en", winter: true,
  paper: "Baltic Football Review", cupName: "Baltic Cup",
  blurb: "Estonia, Latvia and Lithuania in one league.", blurbDe: "Estland, Lettland und Litauen in einer Liga.", blurbNl: "Estland, Letland en Litouwen in één competitie.",
  groups: { "Eesti": "ee:*", "Latvija": "lv:*", "Lietuva": "lt:*" },
  tiers: [{ name: "Baltic League", size: 14, rep: 44 }, { name: "Baltic First League", size: 14, rep: 34 }, { name: "Baltic Regional League", size: 12, rep: 26, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#fdb913"/><rect width="10" height="20" fill="#0072ce"/><rect x="10" width="10" height="20" fill="#9e3039"/><rect x="20" width="10" height="20" fill="#006a44"/><rect y="9" width="30" height="2" fill="#fff"/>' });

addRegion("mitropa", { name: "Mitropa League", de: "Mitropa-Liga", nl: "Mitropa League", members: ["at", "hu", "cz", "sk", "si"], strength: 70, lang: "de", ind: "de", winter: true,
  paper: "Mitteleuropäische Sportzeitung", cupName: "Mitropa Cup",
  blurb: "Central Europe's old football heartland: Austria, Hungary, Czechia, Slovakia and Slovenia.", blurbDe: "Das alte Fußball-Herz Mitteleuropas: Österreich, Ungarn, Tschechien, Slowakei und Slowenien.", blurbNl: "Het oude voetbalhart van Midden-Europa: Oostenrijk, Hongarije, Tsjechië, Slowakije en Slovenië.",
  groups: { "Österreich": "at:*", "Magyarország": "hu:*", "Čechy": "cz:Čechy", "Morava a Slovensko": "cz:Morava,sk:*", "Slovenija": "si:*" },
  tiers: [{ name: "Mitropa Liga", size: 18, rep: 70 }, { name: "2. Mitropa Liga", size: 18, rep: 54 }, { name: "Landesliga", size: 14, rep: 40, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="5" fill="#c8102e"/><rect y="15" width="30" height="5" fill="#436f4d"/><circle cx="15" cy="10" r="3.6" fill="#11457e"/><path d="M15 7.4v5.2M12.4 10h5.2" stroke="#fff" stroke-width="1.1"/>' });

addRegion("med", { name: "Mediterranean League", de: "Mittelmeer-Liga", nl: "Middellandse Zee League", members: ["it", "es", "fr", "gr", "tr", "cy", "mt", "hr", "me", "al"], strength: 84, lang: "it", ind: "it",
  paper: "Gazzetta del Mediterraneo", cupName: "Coppa del Mediterraneo",
  blurb: "Coastal football from Valencia to Antalya.", blurbDe: "Küstenfußball von Valencia bis Antalya.", blurbNl: "Kustvoetbal van Valencia tot Antalya.",
  groups: { "Iberia": "es:Este,es:Sur", "Midi & Corse": "fr:Sud", "Italia Centro": "it:Centro", "Mezzogiorno": "it:Sud", "Adriatico": "hr:Jug,me:Primorje i Centar,al:Jugu,mt:*", "Hellas & Kypros": "gr:*,cy:*", "Türkiye": "tr:Marmara,tr:Ege ve Akdeniz" },
  tiers: [{ name: "Mediterranean Super League", size: 20, rep: 84 }, { name: "Mediterranean League 2", size: 20, rep: 66 }, { name: "Coastal League", size: 14, rep: 48, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#0a5c8f"/><path d="M0 13c5-3 10 3 15 0s10-3 15 0v7H0z" fill="#1a8ac2"/><circle cx="22" cy="6" r="3" fill="#ffcf3f"/>' });

addRegion("alpine", { name: "Alpine League", de: "Alpenliga", nl: "Alpen League", members: ["at", "ch", "li", "de", "it", "si"], strength: 74, lang: "de", ind: "de", winter: true,
  paper: "Alpen-Kurier Sport", cupName: "Alpenpokal",
  blurb: "Bavaria, Austria, Switzerland, Liechtenstein, Northern Italy and Slovenia.", blurbDe: "Bayern, Österreich, Schweiz, Liechtenstein, Norditalien und Slowenien.", blurbNl: "Beieren, Oostenrijk, Zwitserland, Liechtenstein, Noord-Italië en Slovenië.",
  groups: { "Bayern": "de:Bayern", "Österreich": "at:*", "Schweiz & Liechtenstein": "ch:*,li:*", "Norditalia": "it:Nord", "Slovenija": "si:*" },
  tiers: [{ name: "Alpenliga", size: 18, rep: 74 }, { name: "2. Alpenliga", size: 18, rep: 58 }, { name: "Bergliga", size: 14, rep: 42, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#7fb7e0"/><path d="M0 20l8-12 4 5 6-9 12 16z" fill="#fff"/><path d="M0 20l8-12 4 5 6-9 12 16z" fill="none" stroke="#5a6b7c" stroke-width=".6"/><rect y="17" width="30" height="3" fill="#2f6b3a"/>' });

addRegion("celtic", { name: "Celtic League", de: "Keltische Liga", nl: "Keltische League", members: ["ie", "ni", "sc", "wa"], strength: 60, lang: "en", ind: "en",
  paper: "The Celtic Football Herald", cupName: "Celtic Cup",
  blurb: "Ireland, Northern Ireland, Scotland and Wales.", blurbDe: "Irland, Nordirland, Schottland und Wales.", blurbNl: "Ierland, Noord-Ierland, Schotland en Wales.",
  groups: { "Ireland": "ie:*", "Ulster": "ni:*", "Scotland": "sc:*", "Wales": "wa:*" },
  tiers: [{ name: "Celtic Premier League", size: 16, rep: 60 }, { name: "Celtic Championship", size: 16, rep: 46 }, { name: "Celtic Regional League", size: 12, rep: 34, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#0f6b3a"/><circle cx="15" cy="10" r="5" fill="none" stroke="#f2c230" stroke-width="1.4"/><path d="M15 4v12M9 10h12" stroke="#f2c230" stroke-width="1.4"/>' });

addRegion("eastasia", { name: "East Asian Super League", de: "Ostasiatische Superliga", nl: "Oost-Aziatische Super League", members: ["jp", "kr", "cn"], strength: 74, conf: "AFC", lang: "en", ind: "en",
  paper: "East Asia Football Times", cupName: "East Asian Cup",
  blurb: "Japan, South Korea and China in one league.", blurbDe: "Japan, Südkorea und China in einer Liga.", blurbNl: "Japan, Zuid-Korea en China in één competitie.",
  groups: { "Japan East": "jp:East", "Japan West": "jp:West", "Korea": "kr:*", "China North": "cn:North", "China East": "cn:East", "China South-West": "cn:South-West" },
  tiers: [{ name: "Super League", size: 20, rep: 74 }, { name: "East Asian League One", size: 20, rep: 58 }, { name: "Regional League", size: 14, rep: 44, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/><circle cx="15" cy="10" r="3" fill="#003478"/>' });

addRegion("maghreb", { name: "Maghreb & Nile League", de: "Maghreb- & Nil-Liga", nl: "Maghreb & Nijl League", members: ["ma", "dz", "tn", "eg"], strength: 64, conf: "CAF", lang: "fr", ind: "fr",
  paper: "Le Stade d'Afrique du Nord", cupName: "Coupe du Maghreb",
  blurb: "Morocco, Algeria, Tunisia and Egypt.", blurbDe: "Marokko, Algerien, Tunesien und Ägypten.", blurbNl: "Marokko, Algerije, Tunesië en Egypte.",
  groups: { "Maroc": "ma:*", "Algérie": "dz:*", "Tunisie": "tn:*", "Misr": "eg:*" },
  tiers: [{ name: "Ligue du Maghreb", size: 18, rep: 64 }, { name: "Ligue 2 Maghreb", size: 18, rep: 48 }],
  flag: '<rect width="30" height="20" fill="#c1272d"/><rect y="14" width="30" height="6" fill="#006233"/><circle cx="13" cy="9" r="4" fill="#fff"/><circle cx="14.3" cy="9" r="3.2" fill="#c1272d"/>' });

addRegion("plata", { name: "Río de la Plata League", de: "Río-de-la-Plata-Liga", nl: "Río de la Plata League", members: ["ar", "uy"], strength: 82, conf: "CONMEBOL", lang: "es", ind: "es",
  paper: "El Rioplatense", cupName: "Copa del Río de la Plata",
  blurb: "Argentina and Uruguay — both banks of the river.", blurbDe: "Argentinien und Uruguay — beide Ufer des Flusses.", blurbNl: "Argentinië en Uruguay — beide oevers van de rivier.",
  groups: { "Buenos Aires": "ar:Buenos Aires", "Interior": "ar:Interior", "Montevideo": "uy:Montevideo", "Interior Oriental": "uy:Interior" },
  tiers: [{ name: "Primera Rioplatense", size: 20, rep: 82 }, { name: "Nacional B", size: 20, rep: 62 }, { name: "Primera C", size: 12, rep: 46, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="6" fill="#74acdf"/><rect y="14" width="30" height="6" fill="#0038a8"/><circle cx="15" cy="10" r="2.6" fill="#f6b40e"/>' });

/* regions within one country */
addRegion("revier", { name: "Revierliga (Ruhr)", de: "Revierliga (Ruhrgebiet)", nl: "Revierliga (Ruhrgebied)", members: ["de"], within: true, strength: 56, lang: "de", ind: "de", winter: true,
  paper: "Revier-Sport am Montag", cupName: "Kumpel-Pokal",
  blurb: "Only the Ruhr: city districts, pits and rivalries on every corner.", blurbDe: "Nur das Revier: Stadtteile, Zechen und Derbys an jeder Ecke.", blurbNl: "Alleen het Ruhrgebied: stadswijken, mijnen en derby's op elke hoek.",
  gnat: { "Westliches Revier": "de", "Mittleres Revier": "de", "Östliches Revier": "de", "Vest & Lippe": "de" },
  groups: {
    "Westliches Revier": ["Duisburg", "Oberhausen", "Mülheim", "Moers", "Dinslaken", "Hamborn", "Meiderich", "Rheinhausen", "Homberg", "Sterkrade", "Osterfeld", "Walsum", "Kamp-Lintfort", "Neukirchen-Vluyn", "Voerde", "Rheinberg", "Styrum"],
    "Mittleres Revier": ["Essen", "Gelsenkirchen", "Bochum", "Bottrop", "Wattenscheid", "Schalke", "Altenessen", "Katernberg", "Rüttenscheid", "Steele", "Kray", "Horst", "Buer", "Erle", "Hattingen", "Langendreer", "Linden", "Gladbeck"],
    "Östliches Revier": ["Dortmund", "Hamm", "Unna", "Lünen", "Kamen", "Witten", "Herdecke", "Schwerte", "Hörde", "Eving", "Huckarde", "Brackel", "Aplerbeck", "Mengede", "Bergkamen", "Holzwickede", "Wetter", "Werne"],
    "Vest & Lippe": ["Recklinghausen", "Herne", "Castrop-Rauxel", "Marl", "Datteln", "Dorsten", "Herten", "Wanne-Eickel", "Oer-Erkenschwick", "Haltern", "Waltrop", "Henrichenburg", "Suderwich", "Hüls", "Sodingen", "Börnig"]
  },
  extra: { de: ["SV Glückauf {c}", "Zeche {c}", "Sportfreunde {c}", "Westfalia {c}", "DJK {c}", "Rot-Weiß {c}", "SpVgg {c}", "Arminia {c}", "TuS {c}", "Teutonia {c}"] },
  tiers: [{ name: "Revier-Oberliga", size: 18, rep: 56 }, { name: "Revier-Landesliga", size: 18, rep: 44 }, { name: "Revier-Bezirksliga", size: 14, rep: 34, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#1e5aa8"/><rect y="10" width="30" height="10" fill="#fff"/><path d="M8 4l14 12M22 4L8 16" stroke="#1d1d1b" stroke-width="2.2"/>' });

addRegion("bayern", { name: "Bayern-Liga", de: "Bayern-Liga", nl: "Beierse League", members: ["de"], within: true, strength: 60, lang: "de", ind: "de", winter: true,
  paper: "Bayerischer Fußball-Bote", cupName: "Toto-Pokal Bayern",
  blurb: "Free State football: from the Allgäu to Upper Franconia.", blurbDe: "Freistaat-Fußball: vom Allgäu bis Oberfranken.", blurbNl: "Voetbal in de Vrijstaat: van de Allgäu tot Opper-Franken.",
  gnat: { "Oberbayern": "de", "Niederbayern & Oberpfalz": "de", "Schwaben": "de", "Mittelfranken": "de", "Ober- & Unterfranken": "de" },
  groups: {
    "Oberbayern": ["München", "Ingolstadt", "Rosenheim", "Freising", "Dachau", "Erding", "Fürstenfeldbruck", "Garmisch-Partenkirchen", "Burghausen", "Traunstein", "Unterhaching", "Pullach", "Wasserburg", "Pfaffenhofen", "Landsberg", "Weilheim", "Bad Tölz", "Starnberg"],
    "Niederbayern & Oberpfalz": ["Regensburg", "Landshut", "Passau", "Straubing", "Deggendorf", "Amberg", "Weiden", "Neumarkt", "Schwandorf", "Cham", "Dingolfing", "Vilshofen", "Kelheim", "Plattling", "Pocking", "Neustadt an der Waldnaab"],
    "Schwaben": ["Augsburg", "Kempten", "Memmingen", "Neu-Ulm", "Kaufbeuren", "Illertissen", "Günzburg", "Lindau", "Füssen", "Sonthofen", "Nördlingen", "Donauwörth", "Gersthofen", "Königsbrunn", "Krumbach", "Dillingen"],
    "Mittelfranken": ["Nürnberg", "Fürth", "Erlangen", "Ansbach", "Schwabach", "Zirndorf", "Roth", "Weißenburg", "Feucht", "Stein", "Herzogenaurach", "Dinkelsbühl", "Rothenburg", "Gunzenhausen", "Lauf", "Neustadt an der Aisch"],
    "Ober- & Unterfranken": ["Würzburg", "Bamberg", "Bayreuth", "Schweinfurt", "Aschaffenburg", "Coburg", "Hof", "Kulmbach", "Forchheim", "Kitzingen", "Lichtenfels", "Kronach", "Bad Kissingen", "Haßfurt", "Selb", "Alzenau"]
  },
  extra: { de: ["FC {c}", "TSV {c}", "SpVgg {c}", "ASV {c}", "FC Bayern {c}", "SV Viktoria {c}", "1. FC {c}", "TSV 1860 {c}", "SSV Jahn {c}", "DJK {c}", "Wacker {c}"] },
  block: ["FC Bayern München", "TSV 1860 München", "SSV Jahn Regensburg", "1. FC Nürnberg", "SpVgg Fürth", "FC Augsburg", "FC Ingolstadt", "SpVgg Unterhaching", "Wacker Burghausen", "FC Bayern Hof"],
  tiers: [{ name: "Bayernliga", size: 18, rep: 60 }, { name: "Landesliga", size: 16, rep: 46, regional: true, promo: 1 }, { name: "Bezirksliga", size: 14, rep: 34, regional: true, promo: 1 }],
  flag: '<rect width="30" height="20" fill="#fff"/><path d="M0 0l6 4-6 4zM6 4l6-4v8zM12 0l6 4-6 4zM18 4l6-4v8zM24 0l6 4-6 4zM0 8l6 4-6 4zM6 12l6-4v8zM12 8l6 4-6 4zM18 12l6-4v8zM24 8l6 4-6 4zM0 16l6 4H0zM12 16l6 4h-6zM24 16l6 4h-6z" fill="#0098d4"/>' });

const regionList = () => REGION_IDS.map(id => NATIONS[id]);

