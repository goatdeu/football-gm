/* =====================================================================
   01e DEEP PYRAMIDS — data for the full amateur pyramids of Germany
   (Bundesliga → Kreisliga D) and the Netherlands (Eredivisie → 6e klasse).
   Levels below the last fully simulated tier are "light": clubs with a
   name, a home town and a strength — results, tables, promotion and
   relegation, but no squads. Index = absolute level (0 = top flight).
   ===================================================================== */
const DEEP_DATA = {
  de: {
    names: ["Bundesliga", "2. Bundesliga", "3. Liga", "Regionalliga", "Oberliga", "Verbandsliga", "Landesliga", "Bezirksliga", "Kreisliga A", "Kreisliga B", "Kreisliga C", "Kreisliga D"],
    reps: [88, 72, 58, 42, 34, 28, 24, 20, 16, 13, 10, 8],
    sizes: { 4: 18, 5: 16, 6: 16, 7: 16, 8: 15, 9: 14, 10: 12, 11: 10 },
    counts: { c: { 4: 10, 5: 15, 6: 25, 7: 40, 8: 60, 9: 75, 10: 75, 11: 40 }, r: { 4: 14, 5: 32, 6: 64, 7: 128, 8: 256, 9: 300, 10: 220, 11: 80 } },
    reserve: " II", reserve3: " III",
    areas: {
      "Nord": ["Niedersachsen", "Hamburg", "Schleswig-Holstein", "Bremen", "Weser-Ems", "Lüneburg", "Braunschweig", "Hannover", "Stade", "Verden", "Rotenburg", "Cloppenburg", "Vechta", "Aurich", "Leer", "Nienburg", "Peine", "Gifhorn", "Uelzen", "Harburg", "Pinneberg", "Segeberg", "Ostholstein", "Dithmarschen", "Nordfriesland", "Rendsburg", "Plön", "Stormarn", "Emsland", "Diepholz", "Celle", "Hameln", "Holzminden", "Wesermarsch", "Friesland", "Ammerland", "Cuxhaven", "Heidekreis", "Schaumburg", "Wolfenbüttel"],
      "Nordost": ["Berlin", "Brandenburg", "Mecklenburg-Vorpommern", "Sachsen", "Sachsen-Anhalt", "Thüringen", "Uckermark", "Barnim", "Oberhavel", "Prignitz", "Spree-Neiße", "Elbe-Elster", "Vogtland", "Erzgebirge", "Mittelsachsen", "Börde", "Harz", "Altmark", "Saalekreis", "Eichsfeld", "Wartburgkreis", "Ilm-Kreis", "Rügen", "Ludwigslust", "Nordsachsen", "Lausitz", "Havelland", "Teltow-Fläming", "Oder-Spree", "Märkisch-Oderland", "Meißen", "Zwickau", "Leipziger Land", "Burgenland", "Anhalt", "Gotha", "Saale-Holzland", "Greiz", "Vorpommern", "Mecklenburgische Seenplatte"],
      "West": ["Westfalen", "Niederrhein", "Mittelrhein", "Sauerland", "Münsterland", "Ostwestfalen", "Lippe", "Siegerland", "Ruhr", "Emscher", "Kleve", "Wesel", "Viersen", "Heinsberg", "Düren", "Rhein-Erft", "Oberberg", "Rhein-Sieg", "Euskirchen", "Soest", "Borken", "Coesfeld", "Steinfurt", "Warendorf", "Paderborn", "Höxter", "Minden", "Herford", "Gütersloh", "Bielefeld", "Unna", "Hochsauerland", "Olpe", "Märkischer Kreis", "Ennepe-Ruhr", "Mettmann", "Neuss", "Krefeld", "Aachen", "Bonn"],
      "Südwest": ["Hessen", "Baden-Württemberg", "Rheinland-Pfalz/Saar", "Odenwald", "Taunus", "Wetterau", "Vogelsberg", "Rheingau", "Schwarzwald", "Bodensee", "Hohenlohe", "Alb", "Kraichgau", "Ortenau", "Breisgau", "Pfalz", "Westerwald", "Hunsrück", "Eifel", "Mosel", "Saarpfalz", "Bergstraße", "Neckar", "Main-Kinzig", "Fulda", "Kassel", "Marburg", "Gießen", "Lahn-Dill", "Darmstadt", "Offenbach", "Heilbronn", "Rems-Murr", "Esslingen", "Böblingen", "Tübingen", "Zollernalb", "Ulm", "Konstanz", "Südpfalz"],
      "Bayern": ["Bayern Nord", "Bayern Süd", "Oberbayern", "Niederbayern", "Schwaben", "Oberpfalz", "Oberfranken", "Mittelfranken", "Unterfranken", "Allgäu", "Chiemgau", "Werdenfels", "Inn/Salzach", "Donau/Isar", "Rhön", "Spessart", "Fichtelgebirge", "Altmühltal", "Ries", "Zugspitze", "Bayerwald", "Steigerwald", "München", "Augsburg", "Regensburg", "Würzburg", "Bamberg", "Bayreuth", "Landshut", "Passau", "Rosenheim", "Ingolstadt", "Kempten", "Amberg", "Hof", "Coburg", "Schweinfurt", "Aschaffenburg", "Neumarkt", "Erlangen"]
    },
    village: {
      pre: ["Ober", "Unter", "Nieder", "Groß", "Klein", "Alt", "Neu", "Hohen", "Mittel", "Wald", "Bad ", "Kirch", "Holz", "Burg"],
      root: ["Bach", "Brunn", "Eich", "Linden", "Rosen", "Mühl", "Stein", "Wolf", "Hirsch", "Buch", "Tann", "Fels", "Hasel", "Erl", "Weiden", "Birken", "Wester", "Oster", "Sonnen", "Schön", "Lieb", "Herb", "Ett", "Gött", "Wend", "Wil", "Hild", "Ross", "Lauter", "Kalten", "Wart", "Hain", "Mar", "Bern", "Dorn", "Elm", "Frank", "Gries", "Hart", "Kling", "Lang", "Mett", "Rein", "Scharn", "Wals", "Zell", "Asch", "Bins", "Dahl", "Eber", "Falken", "Gold", "Heid", "Ilm", "Kron", "Lohr", "Moos", "Nass", "Ohr", "Pfaff", "Rot", "Sulz", "Trau", "Ulm", "Vohr", "Wiesen", "Zieg", "Adel", "Berg", "Dietz", "Fried", "Grün", "Hof", "Iser", "Kalk", "Leh"],
      suf: ["dorf", "hausen", "heim", "bach", "feld", "berg", "ingen", "stedt", "rode", "kirchen", "weiler", "au", "burg", "hagen", "born", "beck", "walde", "furt", "leben", "stadt", "hofen", "brück", "wiesen", "thal"],
      bySuf: { "Nord": ["büttel", "stedt", "wedel", "rade", "horst", "fleth", "moor", "sen", "ede", "loh"], "Nordost": ["itz", "ow", "witz", "au", "nitz", "zig", "en", "ritz", "ewitz", "dorf"], "West": ["kamp", "scheid", "hoven", "rath", "ich", "beck", "loh", "kotten", "bruch", "kirchen"], "Südwest": ["weiler", "heim", "ingen", "bach", "hausen", "rod", "born", "wald", "stein", "zell"], "Bayern": ["ing", "hofen", "reuth", "kirchen", "ried", "zell", "moos", "hausen", "egg", "wang"] }
    },
    patterns: ["SV {c}", "TSV {c}", "FC {c}", "TuS {c}", "SpVgg {c}", "SC {c}", "DJK {c}", "VfB {c}", "VfL {c}", "SG {c}/{c2}", "FC Rot-Weiß {c}", "SV Blau-Weiß {c}", "TSG {c}", "FSV {c}", "SSV {c}", "Germania {c}", "Viktoria {c}", "Eintracht {c}", "Fortuna {c}", "Borussia {c}", "SV {c} {yy}", "TuS {c} {yy}", "FC {c} {yy}", "SC Grün-Weiß {c}", "SpVgg {c}-{c2}", "VfR {c}", "ASV {c}", "BSC {c}", "TV {c}", "Sportfreunde {c}", "SG {c}", "Concordia {c}", "Teutonia {c}", "Union {c}", "SuS {c}", "Westfalia {c}", "Olympia {c}", "Phönix {c}"],
    years: ["04", "05", "06", "07", "08", "09", "10", "12", "13", "19", "20", "21", "22", "24", "46", "48", "49", "58", "62", "1900", "1910", "1920", "1946"]
  },
  nl: {
    names: ["Eredivisie", "Eerste Divisie", "Tweede Divisie", "Derde Divisie", "Vierde Divisie", "1e klasse", "2e klasse", "3e klasse", "4e klasse", "5e klasse", "6e klasse"],
    reps: [76, 60, 46, 36, 30, 26, 22, 18, 15, 12, 9],
    sizes: { 4: 16, 5: 14, 6: 14, 7: 12, 8: 12, 9: 12, 10: 10 },
    counts: { c: { 4: 4, 5: 8, 6: 12, 7: 20, 8: 32, 9: 32, 10: 12 }, r: { 4: 4, 5: 12, 6: 24, 7: 48, 8: 80, 9: 64, 10: 24 } },
    reserve: " 2", reserve3: " 3",
    districts: { "West": ["West I", "West II", "Zuid I"], "Oost": ["Oost", "Noord", "Zuid II"] },
    satSun: true,
    areas: {
      "West": ["Noord-Holland", "Zuid-Holland", "Utrecht", "Flevoland", "West-Brabant", "Zeeland", "Haarlem", "Leiden", "Den Haag", "Rotterdam", "Gouda", "Alkmaar", "Hoorn", "Zaanstreek", "Gooi", "Amstelland", "Westland", "Hoeksche Waard", "Drechtsteden", "Voorne-Putten"],
      "Oost": ["Gelderland", "Overijssel", "Limburg", "Oost-Brabant", "Groningen", "Friesland", "Drenthe", "Twente", "Achterhoek", "Veluwe", "Betuwe", "Peel", "Kempen", "Westhoek", "Zuid-Limburg", "Noord-Limburg", "Salland", "Westerkwartier", "Ommelanden", "Zuidwest-Friesland"]
    },
    village: {
      pre: ["Nieuw-", "Oud-", "Groot-", "Klein-", "Sint ", "Zuid-", "Noord-", "Oost-", "West-", "Ter ", "Den "],
      root: ["Berg", "Bosch", "Brug", "Dal", "Dijk", "Eem", "Haar", "Heer", "Hoog", "Kerk", "Laar", "Lin", "Maas", "Meer", "Mol", "Ooster", "Ree", "Rijn", "Ros", "Schoon", "Sloot", "Stein", "Veen", "Vliet", "Wester", "Wil", "Zand", "Zwart", "Beek", "Born", "Elst", "Gel", "Hul", "Lith", "Mier", "Nuen", "Oir", "Ples", "Swal", "Tegel", "Ulf", "Wijl", "Aal", "Bark", "Duiven", "Echt", "Ginne", "Helden", "Ijssel", "Kessel", "Lunte", "Merk", "Nijver", "Oost", "Putte", "Rha", "Spran", "Tien", "Ven", "Wouw"],
      suf: ["dorp", "huizen", "veen", "wijk", "broek", "hoven", "rode", "loo", "horst", "ingen", "um", "dam", "drecht", "meer", "sel", "beek", "zijl", "werd", "oord", "stein", "rade", "haar", "gein", "kerk", "burg"],
      bySuf: { "West": ["dam", "drecht", "wijk", "veen", "dijk", "meer", "woude", "kerk", "broek", "zande"], "Oost": ["um", "wolde", "zijl", "hoven", "rade", "broek", "loo", "lo", "horst", "ingen"] }
    },
    patterns: ["VV {c}", "SV {c}", "RKVV {c}", "RKSV {c}", "VC {c}", "SC {c}", "{c} Boys", "Sportclub {c}", "VV {c} '{yy}", "RKHSV {c}", "SVV {c}", "VV {c}-{c2}", "Sportvereniging {c}", "FC {c}", "VVO {c}", "RKVVO {c}", "Quick {c}", "Velocitas {c}", "Hercules {c}", "Rood-Wit {c}", "Blauw-Wit {c}", "Sparta {c}", "{c} Vooruit", "DOS {c}", "Olympia {c}", "Victoria {c}", "Germania {c}", "Juliana {c}"],
    years: ["03", "08", "10", "16", "20", "28", "31", "45", "46", "48", "53", "58", "64", "70", "77", "81", "88"]
  }
};
/* deeper fully simulated tiers that can be chosen in the wizard (regional, one division per region) */
NATIONS.de.tiers.push({ name: "Oberliga", size: 18, rep: 34, regional: true, promo: 1 }, { name: "Verbandsliga", size: 16, rep: 28, regional: true, promo: 1 });
NATIONS.nl.tiers.push({ name: "Vierde Divisie", size: 16, rep: 30, regional: true, promo: 1 }, { name: "1e klasse", size: 14, rep: 26, regional: true, promo: 1 });
const hasDeep = id => !!DEEP_DATA[id];

