/* =====================================================================
   01c NATIONS B — Central & South-East Europe (UEFA)
   pl cz hr rs tr (existing nationalities) + sk hu si ba me mk xk al gr cy bg ro md
   ===================================================================== */

/* ---------- Poland ---------- */
addNation("pl", {
  conf: "UEFA", major: true, guest: 58,
  foreign: { ua: 4, cz: 2, sk: 2, es: 2, pt: 2, hr: 2, rs: 1, br: 1, ng: 1, by: 1, ge: 1, lt: 1 },
  block: ["Legia Warszawa", "Lech Poznań", "Wisła Kraków", "Cracovia Kraków", "Górnik Zabrze", "Lechia Gdańsk", "Arka Gdynia", "Pogoń Szczecin", "Ruch Chorzów", "Zagłębie Lubin", "Zagłębie Sosnowiec", "Polonia Warszawa", "Warta Poznań", "Stal Mielec", "Stal Rzeszów", "Odra Opole", "Motor Lublin", "Wisła Płock", "GKS Katowice", "GKS Tychy", "GKS Bełchatów", "Śląsk Wrocław", "Piast Gliwice", "Olimpia Grudziądz", "Unia Tarnów", "Polonia Bytom", "Widzew Łódź", "ŁKS Łódź"],
  nation: {
    name: "Poland", lang: "en", strength: 58,
    paper: "Gazeta Piłkarska", cupName: "Puchar Polski",
    groups: {
      "Północ": ["Gdańsk", "Szczecin", "Bydgoszcz", "Gdynia", "Białystok", "Toruń", "Olsztyn", "Elbląg", "Koszalin", "Grudziądz", "Słupsk", "Włocławek", "Ełk", "Suwałki"],
      "Wschód": ["Warszawa", "Lublin", "Radom", "Rzeszów", "Kielce", "Płock", "Siedlce", "Ostrołęka", "Zamość", "Stalowa Wola", "Puławy", "Biała Podlaska", "Mielec", "Pruszków"],
      "Zachód": ["Poznań", "Wrocław", "Łódź", "Zielona Góra", "Gorzów Wielkopolski", "Legnica", "Kalisz", "Wałbrzych", "Lubin", "Ostrów Wielkopolski", "Głogów", "Bełchatów", "Konin", "Grodzisk Wielkopolski"],
      "Południe": ["Kraków", "Katowice", "Gliwice", "Zabrze", "Sosnowiec", "Bytom", "Częstochowa", "Bielsko-Biała", "Chorzów", "Tychy", "Opole", "Rybnik", "Tarnów", "Nowy Sącz", "Jastrzębie-Zdrój"]
    },
    tiers: [ { name: "Ekstraklasa", size: 18, rep: 58 }, { name: "I liga", size: 18, rep: 46 }, { name: "II liga", size: 18, rep: 35 } ],
    patterns: ["KS {c}", "GKS {c}", "MKS {c}", "Stal {c}", "Górnik {c}", "Polonia {c}", "Lechia {c}", "Pogoń {c}", "Zagłębie {c}", "Warta {c}", "Olimpia {c}", "Unia {c}", "Odra {c}", "Wisła {c}", "Ruch {c}", "Motor {c}"],
    yearSuffix: 0,
    stadiums: ["Stadion Miejski {c}", "Stadion im. {p}", "Arena {c}", "Stadion nad {f}", "Stadion Miejski w {c}"],
    features: ["Wisłą", "Odrą", "Wartą", "Bugiem", "Notecią", "Pilicą"],
    ind: "en"
  }
});

/* ---------- Czechia ---------- */
addNation("cz", {
  conf: "UEFA", major: true, guest: 60,
  foreign: { sk: 5, ua: 2, ng: 2, pl: 1, hr: 1, ba: 1, si: 1, rs: 1, gh: 1, ci: 1, br: 1 },
  block: ["Sparta Praha", "Slavia Praha", "Bohemians Praha", "Dukla Praha", "Viktoria Plzeň", "FC Viktoria Plzeň", "Baník Ostrava", "FC Baník Ostrava", "Sigma Olomouc", "Slovan Liberec", "Zbrojovka Brno", "FC Zbrojovka Brno", "Dynamo České Budějovice", "FK Teplice", "FK Mladá Boleslav", "FC Hradec Králové", "FK Jablonec", "FK Pardubice", "MFK Karviná", "FC Zlín", "FK Příbram", "SK Kladno", "FC Slovan Liberec"],
  nation: {
    name: "Czechia", lang: "en", strength: 60,
    paper: "Fotbalový zpravodaj", cupName: "Pohár FAČR",
    groups: {
      "Čechy": ["Praha", "Plzeň", "Liberec", "Hradec Králové", "Ústí nad Labem", "Pardubice", "České Budějovice", "Kladno", "Most", "Karlovy Vary", "Mladá Boleslav", "Teplice", "Děčín", "Chomutov", "Jablonec nad Nisou", "Příbram", "Tábor", "Chrudim", "Sokolov", "Varnsdorf", "Domažlice", "Benešov"],
      "Morava": ["Brno", "Ostrava", "Olomouc", "Zlín", "Havířov", "Opava", "Frýdek-Místek", "Karviná", "Jihlava", "Prostějov", "Přerov", "Třinec", "Znojmo", "Kroměříž", "Uherské Hradiště", "Vyškov", "Hodonín", "Blansko"]
    },
    tiers: [ { name: "Chance Liga", size: 16, rep: 60 }, { name: "Chance Národní liga", size: 16, rep: 46 }, { name: "ČFL/MSFL", size: 14, rep: 34, regional: true, promo: 1 } ],
    patterns: ["FK {c}", "SK {c}", "FC {c}", "MFK {c}", "1. FC {c}", "TJ {c}", "Baník {c}", "Slavoj {c}", "Dukla {c}", "Viktoria {c}", "Slovan {c}", "Zbrojovka {c}", "Bohemians {c}", "Spartak {c}", "Jiskra {c}", "Tatran {c}"],
    yearSuffix: 0,
    stadiums: ["Městský stadion {c}", "Stadion {p}", "Stadion {f}", "{c} Aréna", "Sportovní areál {c}"],
    features: ["Na Výsluní", "Za Lužánkami", "U Nisy", "Na Stínadlech", "Pod Hradem", "U Hřiště"],
    ind: "en"
  }
});

/* ---------- Croatia ---------- */
addNation("hr", {
  conf: "UEFA", major: true, guest: 60,
  foreign: { ba: 5, si: 2, ng: 2, rs: 1, mk: 1, me: 1, xk: 1, al: 1, ci: 1, br: 1, es: 1 },
  block: ["Dinamo Zagreb", "GNK Dinamo Zagreb", "Hajduk Split", "HNK Hajduk Split", "HNK Rijeka", "NK Rijeka", "NK Osijek", "Lokomotiva Zagreb", "NK Lokomotiva Zagreb", "NK Varaždin", "Slaven Koprivnica", "NK Slaven Koprivnica", "HNK Šibenik", "NK Istra Pula", "NK Zadar", "HNK Cibalia Vinkovci", "NK Inter Zaprešić", "HNK Gorica", "HNK Vukovar", "NK Zagreb", "NK Dubrovnik", "NK Karlovac", "NK Solin"],
  nation: {
    name: "Croatia", lang: "en", strength: 60,
    paper: "Nogometni list", cupName: "Hrvatski nogometni kup",
    groups: {
      "Sjever": ["Zagreb", "Osijek", "Slavonski Brod", "Varaždin", "Karlovac", "Sisak", "Velika Gorica", "Vinkovci", "Koprivnica", "Bjelovar", "Čakovec", "Vukovar", "Zaprešić", "Samobor", "Đakovo", "Požega", "Virovitica"],
      "Jug": ["Split", "Rijeka", "Zadar", "Pula", "Šibenik", "Dubrovnik", "Kaštela", "Solin", "Sinj", "Poreč", "Rovinj", "Makarska", "Knin", "Metković", "Imotski", "Omiš", "Opatija"]
    },
    tiers: [ { name: "SuperSport HNL", size: 10, rep: 60 }, { name: "Prva NL", size: 10, rep: 46 }, { name: "Druga NL", size: 16, rep: 34 } ],
    patterns: ["NK {c}", "HNK {c}", "GNK {c}", "Dinamo {c}", "Lokomotiva {c}", "Slaven {c}", "Jadran {c}", "Mladost {c}", "Zrinski {c}", "Croatia {c}", "Radnik {c}", "Sloga {c}", "Primorac {c}", "Uskok {c}"],
    yearSuffix: 0,
    stadiums: ["Gradski stadion {c}", "Stadion {p}", "Stadion {f}", "Gradski vrt {c}", "ŠRC {c}"],
    features: ["Kantrida", "Poljud", "Maksimir", "Rujevica", "Šubićevac", "Lapad"],
    ind: "en"
  }
});

/* ---------- Serbia ---------- */
addNation("rs", {
  conf: "UEFA", major: true, guest: 58,
  foreign: { me: 3, ba: 3, mk: 2, ng: 2, gh: 2, ci: 1, br: 1, hr: 1, si: 1, ru: 1, sn: 1 },
  block: ["Crvena Zvezda Beograd", "Partizan Beograd", "FK Partizan Beograd", "Vojvodina Novi Sad", "FK Vojvodina Novi Sad", "Radnički Niš", "Radnički Kragujevac", "OFK Beograd", "Rad Beograd", "Čukarički Beograd", "Napredak Kruševac", "Spartak Subotica", "Mladost Lučani", "Javor Ivanjica", "Borac Čačak", "Metalac Gornji Milanovac", "FK Novi Pazar", "Proleter Novi Sad", "Železničar Pančevo", "Dinamo Vranje", "Radnik Surdulica", "Sloboda Užice", "Jedinstvo Ub", "Smederevo FK", "FK Smederevo"],
  nation: {
    name: "Serbia", lang: "en", strength: 58,
    paper: "Fudbalske novine", cupName: "Kup Srbije",
    groups: {
      "Vojvodina": ["Novi Sad", "Subotica", "Zrenjanin", "Pančevo", "Sombor", "Kikinda", "Sremska Mitrovica", "Vršac", "Inđija", "Ruma", "Bačka Topola", "Bečej", "Vrbas", "Stara Pazova"],
      "Beograd i Zapad": ["Beograd", "Kragujevac", "Čačak", "Šabac", "Smederevo", "Valjevo", "Kraljevo", "Užice", "Gornji Milanovac", "Jagodina", "Obrenovac", "Lazarevac", "Lučani", "Ivanjica"],
      "Istok i Jug": ["Niš", "Novi Pazar", "Leskovac", "Kruševac", "Vranje", "Zaječar", "Pirot", "Bor", "Prokuplje", "Paraćin", "Ćuprija", "Surdulica", "Smederevska Palanka", "Negotin"]
    },
    tiers: [ { name: "Superliga", size: 16, rep: 58 }, { name: "Prva liga", size: 16, rep: 44 }, { name: "Srpska liga", size: 16, rep: 32 } ],
    patterns: ["FK {c}", "OFK {c}", "Radnički {c}", "Proleter {c}", "Mladost {c}", "Spartak {c}", "Napredak {c}", "Borac {c}", "Metalac {c}", "Sloga {c}", "Železničar {c}", "Jedinstvo {c}", "Radnik {c}", "Dinamo {c}", "Budućnost {c}"],
    yearSuffix: 0,
    stadiums: ["Gradski stadion {c}", "Stadion {p}", "Stadion {f}", "Stadion kraj {c}", "SC {c}"],
    features: ["Čair", "Karađorđe", "Mladost", "Kraj Bistrice", "Zdravlje", "Banjica"],
    ind: "en"
  }
});

/* ---------- Türkiye ---------- */
addNation("tr", {
  conf: "UEFA", major: true, guest: 70,
  foreign: { br: 3, ng: 2, sn: 2, pt: 2, fr: 2, nl: 2, de: 2, rs: 1, hr: 1, ci: 1, gh: 1, ge: 1, az: 1 },
  block: ["Galatasaray İstanbul", "Fenerbahçe İstanbul", "Beşiktaş İstanbul", "İstanbulspor", "Bursaspor", "Trabzonspor", "Konyaspor", "Kayserispor", "Sivasspor", "Samsunspor", "Antalyaspor", "Denizlispor", "Eskişehirspor", "Gaziantepspor", "Ankaraspor", "Adanaspor", "Malatyaspor", "Rizespor", "Kocaelispor", "Sakaryaspor", "Manisaspor", "Erzurumspor", "Ankara Demirspor", "Adana Demirspor", "Ankara Gençlerbirliği", "Göztepe İzmir", "Altay İzmir", "Karşıyaka İzmir", "Kasımpaşa İstanbul", "Hatayspor", "Alanyaspor", "Kahramanmaraşspor"],
  nation: {
    name: "Türkiye", lang: "en", strength: 70,
    paper: "Futbol Postası", cupName: "Türkiye Kupası",
    groups: {
      "Marmara": ["İstanbul", "Bursa", "Kocaeli", "Sakarya", "Tekirdağ", "Balıkesir", "Edirne", "Çanakkale", "Gebze", "İnegöl", "Yalova", "Bandırma", "Kırklareli", "Bilecik"],
      "Ege ve Akdeniz": ["İzmir", "Antalya", "Adana", "Mersin", "Hatay", "Manisa", "Denizli", "Kahramanmaraş", "Aydın", "Muğla", "Afyonkarahisar", "Alanya", "Uşak", "Isparta", "Osmaniye", "Tarsus"],
      "İç Anadolu ve Karadeniz": ["Ankara", "Konya", "Kayseri", "Eskişehir", "Samsun", "Trabzon", "Sivas", "Çorum", "Zonguldak", "Ordu", "Kırıkkale", "Giresun", "Rize", "Bolu", "Karabük", "Tokat", "Kastamonu", "Amasya"],
      "Doğu ve Güneydoğu": ["Gaziantep", "Şanlıurfa", "Diyarbakır", "Malatya", "Erzurum", "Van", "Elazığ", "Batman", "Adıyaman", "Mardin", "Kars", "Erzincan"]
    },
    tiers: [ { name: "Süper Lig", size: 18, rep: 70 }, { name: "1. Lig", size: 20, rep: 56 }, { name: "2. Lig", size: 20, rep: 44 } ],
    patterns: ["{c}spor", "{c} Belediyespor", "{c} FK", "{c} İdmanyurdu", "{c} Gençlerbirliği", "{c} Demirspor", "{c} Büyükşehir Belediyespor", "{c} Şekerspor", "{c} Gücü", "{c} Yıldızspor", "{c} Anadolu Spor", "{c} Kartalspor", "{c} Sanayi Spor", "{c} Gençlik Spor", "{c} 1965 SK"],
    yearSuffix: 0,
    stadiums: ["{c} Stadyumu", "{c} Atatürk Stadyumu", "{p} Stadyumu", "{c} Arena", "{f} Stadyumu", "{c} Şehir Stadyumu"],
    features: ["Boğaziçi", "Karadeniz", "Ege", "Toros", "Fırat", "Kızılırmak"],
    ind: "en"
  }
});

/* ---------- Slovakia ---------- */
addNation("sk", {
  nationality: { name: "Slovakia", adj: "Slovak", pool: "sk" },
  pool: {
    first: ["Marek", "Martin", "Peter", "Tomáš", "Michal", "Jakub", "Lukáš", "Patrik", "Róbert", "Juraj", "Ľubomír", "Matúš", "Dávid", "Adam", "Samuel", "Filip", "Marián", "Miroslav", "Ján", "Dominik", "Erik", "Richard", "Stanislav", "Vladimír", "Branislav", "Radoslav", "Dušan", "Igor", "Milan", "Pavol", "Rastislav", "Roman", "Ondrej", "Šimon", "Kristián", "Denis", "Norbert", "Ivan", "Jozef", "Boris"],
    last: ["Kováč", "Horváth", "Varga", "Tóth", "Nagy", "Baláž", "Szabó", "Molnár", "Lukáč", "Novák", "Kollár", "Németh", "Oravec", "Polák", "Kráľ", "Hudák", "Šimko", "Gajdoš", "Mráz", "Kubík", "Šulek", "Holub", "Mikuš", "Ďuriš", "Gregor", "Benko", "Michalík", "Bednár", "Šoltés", "Hronec", "Janík", "Mrva", "Zaťko", "Krajčovič", "Jakubech", "Rusnák", "Kuchta", "Lacko", "Halás", "Hrdlička", "Petráš", "Majer", "Fábry", "Ševčík", "Galbavý", "Medveď", "Blaho", "Čarnogurský", "Vavro", "Sedlák"],
    female: ["Lucia", "Zuzana", "Katarína", "Martina", "Petra", "Jana", "Simona", "Veronika", "Mária", "Dominika", "Kristína", "Lenka", "Barbora", "Natália", "Michaela", "Ivana", "Monika", "Andrea", "Nikola", "Laura", "Tímea", "Soňa", "Patrícia", "Eva"]
  },
  de: ["Slowakei", "Slowakisch"], nl: ["Slowakije", "Slowaaks"],
  conf: "UEFA", major: false, nt: 68, guest: 50,
  foreign: { cz: 4, hu: 2, ua: 2, rs: 2, ng: 2, hr: 1, ba: 1, si: 1, br: 1, gh: 1 },
  flag: '<rect width="30" height="20" fill="#ee1c25"/><rect width="30" height="13.33" fill="#0b4ea2"/><rect width="30" height="6.67" fill="#fff"/><path d="M5.5 4.5h8v6.5c0 3-2 4.5-4 5.5-2-1-4-2.5-4-5.5z" fill="#ee1c25" stroke="#fff" stroke-width=".6"/><path d="M9.5 6v7.5M8 7.6h3M7.4 9.6h4.2" stroke="#fff" stroke-width=".9"/><path d="M6.3 13.4c1-1.3 2-1.3 3.2-.7 1.2-.6 2.2-.6 3.2.7-.6 1-1.7 1.8-3.2 2.6-1.5-.8-2.6-1.6-3.2-2.6z" fill="#0b4ea2"/>',
  block: ["Slovan Bratislava", "ŠK Slovan Bratislava", "Spartak Trnava", "FC Spartak Trnava", "MŠK Žilina", "DAC Dunajská Streda", "AS Trenčín", "Tatran Prešov", "FC Nitra", "Inter Bratislava", "Dukla Banská Bystrica", "MFK Ružomberok", "Lokomotíva Košice", "FC Košice", "MFK Zemplín Michalovce", "FK Železiarne Podbrezová", "FC ViOn Zlaté Moravce", "MFK Skalica"],
  nation: {
    name: "Slovakia", lang: "en", strength: 50,
    paper: "Futbalový spravodaj", cupName: "Slovenský pohár",
    groups: {
      "Západ": ["Bratislava", "Nitra", "Trnava", "Trenčín", "Nové Zámky", "Komárno", "Piešťany", "Topoľčany", "Pezinok", "Dunajská Streda", "Senec", "Skalica", "Šaľa", "Zlaté Moravce", "Šamorín", "Myjava"],
      "Stred a Východ": ["Košice", "Prešov", "Žilina", "Banská Bystrica", "Martin", "Poprad", "Zvolen", "Michalovce", "Spišská Nová Ves", "Humenné", "Lučenec", "Bardejov", "Liptovský Mikuláš", "Ružomberok", "Rimavská Sobota", "Vranov nad Topľou", "Rožňava", "Podbrezová"]
    },
    tiers: [ { name: "Niké liga", size: 12, rep: 50 }, { name: "2. liga", size: 16, rep: 38 }, { name: "3. liga", size: 12, rep: 28, regional: true, promo: 1 } ],
    patterns: ["MFK {c}", "FK {c}", "ŠK {c}", "FC {c}", "AS {c}", "TJ {c}", "Slovan {c}", "Spartak {c}", "Tatran {c}", "Dukla {c}", "Inter {c}", "Lokomotíva {c}", "Baník {c}", "Družstevník {c}", "Dynamo {c}"],
    yearSuffix: 0,
    stadiums: ["Štadión {c}", "Mestský štadión {c}", "Štadión {p}", "{c} Aréna", "Štadión pri {f}"],
    features: ["Dunaji", "Váhu", "Hrone", "Hornáde", "Nitre", "Ondave"],
    ind: "en"
  }
});

/* ---------- Hungary ---------- */
addNation("hu", {
  nationality: { name: "Hungary", adj: "Hungarian", pool: "hu" },
  pool: {
    first: ["Bence", "Dániel", "Ádám", "Máté", "Balázs", "Dávid", "Gergő", "Zsolt", "Péter", "Tamás", "Attila", "Gábor", "Roland", "Krisztián", "Norbert", "Levente", "Botond", "Barnabás", "Márton", "Milán", "Dominik", "Kristóf", "Zoltán", "László", "István", "András", "Ákos", "Bálint", "Csaba", "Szabolcs", "Richárd", "Patrik", "Tibor", "Ferenc", "Gyula", "József", "Marcell", "Olivér", "Benedek", "Zalán"],
    last: ["Nagy", "Kovács", "Tóth", "Szabó", "Horváth", "Varga", "Kiss", "Molnár", "Németh", "Farkas", "Balogh", "Papp", "Takács", "Juhász", "Lakatos", "Mészáros", "Oláh", "Simon", "Rácz", "Fekete", "Szilágyi", "Török", "Fehér", "Balázs", "Gál", "Szűcs", "Kocsis", "Pintér", "Fodor", "Szalai", "Sipos", "Magyar", "Lukács", "Gulyás", "Bíró", "Király", "Katona", "László", "Jakab", "Bogdán", "Sándor", "Boros", "Fazekas", "Kelemen", "Antal", "Orosz", "Somogyi", "Vörös", "Bodnár", "Hegedűs"],
    female: ["Anna", "Zsófia", "Réka", "Eszter", "Dóra", "Fanni", "Lilla", "Petra", "Nóra", "Boglárka", "Kitti", "Viktória", "Henrietta", "Vivien", "Brigitta", "Fruzsina", "Csilla", "Tímea", "Krisztina", "Gréta", "Luca", "Hanna", "Zsanett", "Evelin"]
  },
  de: ["Ungarn", "Ungarisch"], nl: ["Hongarije", "Hongaars"],
  conf: "UEFA", major: false, nt: 72, guest: 52,
  foreign: { rs: 2, ro: 2, sk: 2, ua: 2, hr: 1, ba: 1, si: 1, me: 1, br: 1, ng: 1, de: 1 },
  flag: '<rect width="30" height="20" fill="#436f4d"/><rect width="30" height="13.33" fill="#fff"/><rect width="30" height="6.67" fill="#cd2a3e"/>',
  block: ["Ferencváros Budapest", "Újpest Budapest", "MTK Budapest", "Honvéd Budapest", "Budapest Honvéd", "Vasas Budapest", "Debrecen VSC", "Debreceni VSC", "Győr ETO", "Győri ETO", "Videoton Székesfehérvár", "Haladás Szombathely", "Zalaegerszeg TE", "Zalaegerszegi TE", "Pécs MFC", "Diósgyőr VTK", "Kecskemét TE", "Kecskeméti TE", "Paks FC", "Nyíregyháza Spartacus", "Békéscsaba Előre", "Kaposvár Rákóczi", "Dunaújváros FC", "Siófok BFC", "Kisvárda FC", "Mezőkövesd SE"],
  nation: {
    name: "Hungary", lang: "en", strength: 52,
    paper: "Labdarúgó Hírlap", cupName: "Magyar Kupa",
    groups: {
      "Nyugat": ["Budapest", "Győr", "Pécs", "Székesfehérvár", "Szombathely", "Kaposvár", "Zalaegerszeg", "Sopron", "Veszprém", "Tatabánya", "Dunaújváros", "Nagykanizsa", "Szekszárd", "Mosonmagyaróvár", "Pápa", "Ajka", "Esztergom", "Komárom", "Siófok", "Paks"],
      "Kelet": ["Debrecen", "Szeged", "Miskolc", "Nyíregyháza", "Kecskemét", "Szolnok", "Eger", "Békéscsaba", "Hódmezővásárhely", "Salgótarján", "Cegléd", "Gödöllő", "Vác", "Ózd", "Kazincbarcika", "Gyula", "Jászberény", "Karcag", "Kisvárda", "Mezőkövesd"]
    },
    tiers: [ { name: "NB I", size: 12, rep: 52 }, { name: "NB II", size: 16, rep: 40 }, { name: "NB III", size: 16, rep: 29, regional: true, promo: 1 } ],
    patterns: ["{c} FC", "{c} ETO", "Vasas {c}", "{c} VSC", "Haladás {c}", "{c} SE", "Dózsa {c}", "Honvéd {c}", "{c} TE", "{c} VSE", "{c} AC", "Bányász {c}", "{c} MTE", "Spartacus {c}", "Előre {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Stadion", "{p} Stadion", "{c} Aréna", "{f} Stadion", "{c} Városi Stadion"],
    features: ["Duna", "Tisza", "Balaton", "Mátra", "Bakony", "Rába"],
    ind: "en"
  }
});

/* ---------- Slovenia ---------- */
addNation("si", {
  nationality: { name: "Slovenia", adj: "Slovenian", pool: "si" },
  pool: {
    first: ["Jan", "Luka", "Žan", "Nejc", "Tim", "Jaka", "Rok", "Matej", "Žiga", "Miha", "Gregor", "Jure", "Andraž", "Blaž", "Aljaž", "Domen", "Erik", "Gašper", "Klemen", "Matic", "Nik", "Tilen", "Urban", "Vid", "Jakob", "Lovro", "Anže", "Aleš", "Boštjan", "Primož", "Dejan", "Marko", "Mitja", "Robert", "Sandi", "Uroš", "Zlatko", "Benjamin", "Timi", "David"],
    last: ["Novak", "Horvat", "Kovačič", "Krajnc", "Zupančič", "Potočnik", "Kovač", "Mlakar", "Kos", "Vidmar", "Golob", "Turk", "Kralj", "Zupan", "Bizjak", "Hribar", "Korošec", "Rozman", "Kotnik", "Kavčič", "Petek", "Kolar", "Žagar", "Kastelic", "Košir", "Koren", "Breznik", "Pirc", "Majcen", "Vrhovec", "Medved", "Zorko", "Bezjak", "Kristan", "Jerman", "Sever", "Štrukelj", "Šturm", "Gorenc", "Mavrič", "Leban", "Erjavec", "Rupnik", "Pečnik", "Lešnik", "Žibert", "Zajc", "Pavlin", "Hočevar", "Rebernik"],
    female: ["Ana", "Maja", "Nina", "Eva", "Sara", "Lara", "Tjaša", "Špela", "Urška", "Nika", "Ema", "Zala", "Kaja", "Lana", "Manja", "Mateja", "Petra", "Katja", "Tina", "Barbara", "Neža", "Anja", "Klara", "Ajda"]
  },
  de: ["Slowenien", "Slowenisch"], nl: ["Slovenië", "Sloveens"],
  conf: "UEFA", major: false, nt: 66, guest: 46,
  foreign: { hr: 3, ba: 3, rs: 2, mk: 1, me: 1, xk: 1, ng: 1, br: 1, at: 1, gh: 1 },
  flag: '<rect width="30" height="20" fill="#ed1c24"/><rect width="30" height="13.33" fill="#005da4"/><rect width="30" height="6.67" fill="#fff"/><path d="M6.5 3.5h5v4.5c0 2-1.3 3-2.5 3.6-1.2-.6-2.5-1.6-2.5-3.6z" fill="#005da4" stroke="#ed1c24" stroke-width=".5"/><path d="M6.8 8.6l1.2-1.6.9 1 .8-1.4.9 1.3 1-1.1.6 1.6c-.5 1.3-1.4 2-2.4 2.6-1-.6-2.2-1.3-3-2.4z" fill="#fff"/><circle cx="8" cy="5" r=".35" fill="#fd0"/><circle cx="10" cy="5" r=".35" fill="#fd0"/><circle cx="9" cy="6" r=".35" fill="#fd0"/>',
  block: ["Olimpija Ljubljana", "NK Olimpija Ljubljana", "NK Maribor", "NK Celje", "NK Domžale", "ND Gorica", "NK Mura", "Mura Murska Sobota", "Rudar Velenje", "NK Rudar Velenje", "Triglav Kranj", "NK Triglav Kranj", "FC Koper", "NK Koper", "Aluminij Kidričevo", "NK Aluminij", "NK Krka", "Bravo Ljubljana", "NK Bravo", "Tabor Sežana", "Primorje Ajdovščina", "Drava Ptuj", "Nafta Lendava", "NK Radomlje"],
  nation: {
    name: "Slovenia", lang: "en", strength: 46,
    paper: "Nogometni vestnik", cupName: "Pokal Slovenije",
    groups: {
      "Vzhod": ["Maribor", "Celje", "Velenje", "Ptuj", "Murska Sobota", "Slovenska Bistrica", "Krško", "Brežice", "Ravne na Koroškem", "Šentjur", "Lendava", "Rogaška Slatina", "Ormož", "Kidričevo"],
      "Zahod": ["Ljubljana", "Kranj", "Koper", "Novo Mesto", "Nova Gorica", "Domžale", "Kamnik", "Jesenice", "Izola", "Škofja Loka", "Postojna", "Ajdovščina", "Sežana", "Radomlje"]
    },
    tiers: [ { name: "PrvaLiga", size: 10, rep: 46 }, { name: "2. SNL", size: 16, rep: 33 } ],
    patterns: ["NK {c}", "ND {c}", "FC {c}", "Rudar {c}", "Triglav {c}", "Aluminij {c}", "Bravo {c}", "Nafta {c}", "Drava {c}", "Primorje {c}", "Svoboda {c}", "Železničar {c}", "Ilirija {c}", "Tabor {c}"],
    yearSuffix: 0,
    stadiums: ["Športni park {c}", "Mestni stadion {c}", "Stadion {p}", "Stadion ob {f}"],
    features: ["Dravi", "Savi", "Muri", "Krki", "Soči", "Savinji"],
    ind: "en"
  }
});

/* ---------- Bosnia and Herzegovina ---------- */
addNation("ba", {
  nationality: { name: "Bosnia and Herzegovina", adj: "Bosnian", pool: "ba" },
  pool: {
    first: ["Edin", "Haris", "Amer", "Emir", "Adnan", "Armin", "Benjamin", "Dženan", "Ermin", "Kenan", "Mirza", "Nermin", "Sead", "Tarik", "Elvir", "Vedad", "Anel", "Amar", "Dino", "Ajdin", "Senad", "Muhamed", "Eldin", "Samir", "Asmir", "Admir", "Rijad", "Kerim", "Ivan", "Marko", "Stefan", "Nemanja", "Ognjen", "Jovan", "Luka", "Mario", "Toni", "Dejan", "Darko", "Srđan"],
    last: ["Hodžić", "Hadžić", "Begić", "Mehmedović", "Delić", "Kovačević", "Hasanović", "Ibrahimović", "Salihović", "Alić", "Čolić", "Husić", "Mujić", "Omerović", "Smajić", "Avdić", "Mešić", "Bešić", "Zukić", "Hrustić", "Muratović", "Softić", "Sarić", "Kurtić", "Dedić", "Hajrović", "Ahmetović", "Šehić", "Imamović", "Bajrić", "Duraković", "Jusić", "Karić", "Ćosić", "Halilović", "Spahić", "Gojak", "Tatar", "Jurić", "Marić", "Perić", "Babić", "Stanić", "Vasić", "Petrović", "Đurić", "Savić", "Simić", "Lukić", "Todorović"],
    female: ["Amra", "Lejla", "Amina", "Selma", "Emina", "Ajla", "Merima", "Aida", "Alma", "Belma", "Dženana", "Elma", "Ena", "Hana", "Lamija", "Mirela", "Nejra", "Sanela", "Zerina", "Jelena", "Ivana", "Maja", "Milica", "Sara"]
  },
  de: ["Bosnien und Herzegowina", "Bosnisch"], nl: ["Bosnië en Herzegovina", "Bosnisch"],
  conf: "UEFA", major: false, nt: 64, guest: 42,
  foreign: { hr: 3, rs: 3, me: 2, si: 1, mk: 1, ng: 1, br: 1, gh: 1, xk: 1, at: 1 },
  flag: '<rect width="30" height="20" fill="#002395"/><path d="M8 0h14.5v20z" fill="#fecb00"/><path d="M5.3-.4l.3.7h.8l-.6.5.2.8-.7-.4-.7.4.2-.8-.6-.5h.8zM7.1 1.9l.3.7h.8l-.6.5.2.8-.7-.4-.7.4.2-.8-.6-.5h.8zM8.9 4.3l.3.7h.8l-.6.5.2.8-.7-.4-.7.4.2-.8-.6-.5h.8zM10.7 6.6l.3.7h.8l-.6.5.2.8-.7-.4-.7.4.2-.8-.6-.5h.8zM12.5 9l.3.7h.8l-.6.5.2.8-.7-.4-.7.4.2-.8-.6-.5h.8zM14.3 11.3l.3.7h.8l-.6.5.2.8-.7-.4-.7.4.2-.8-.6-.5h.8zM16.1 13.7l.3.7h.8l-.6.5.2.8-.7-.4-.7.4.2-.8-.6-.5h.8zM17.9 16l.3.7h.8l-.6.5.2.8-.7-.4-.7.4.2-.8-.6-.5h.8zM19.7 18.4l.3.7h.8l-.6.5.2.8-.7-.4-.7.4.2-.8-.6-.5h.8z" fill="#fff"/>',
  block: ["FK Sarajevo", "Željezničar Sarajevo", "FK Željezničar Sarajevo", "Borac Banja Luka", "FK Borac Banja Luka", "Zrinjski Mostar", "HŠK Zrinjski Mostar", "Velež Mostar", "FK Velež Mostar", "Sloboda Tuzla", "Čelik Zenica", "NK Čelik Zenica", "NK Široki Brijeg", "Radnik Bijeljina", "Leotar Trebinje", "Sloga Doboj", "Rudar Prijedor", "Jedinstvo Bihać", "Igman Konjic", "Olimpik Sarajevo", "HŠK Posušje", "NK Posušje", "NK Vitez", "NK Travnik"],
  nation: {
    name: "Bosnia and Herzegovina", lang: "en", strength: 42,
    paper: "Nogometni glasnik", cupName: "Kup Bosne i Hercegovine",
    groups: {
      "FBiH": ["Sarajevo", "Zenica", "Tuzla", "Mostar", "Bihać", "Cazin", "Travnik", "Velika Kladuša", "Široki Brijeg", "Goražde", "Visoko", "Bugojno", "Konjic", "Livno", "Gradačac", "Vitez", "Posušje", "Orašje"],
      "Republika Srpska": ["Banja Luka", "Bijeljina", "Prijedor", "Doboj", "Brčko", "Istočno Sarajevo", "Zvornik", "Gradiška", "Trebinje", "Laktaši", "Foča"]
    },
    tiers: [ { name: "Premijer liga", size: 12, rep: 42 }, { name: "Prva liga", size: 12, rep: 30, regional: true, promo: 1 } ],
    patterns: ["FK {c}", "NK {c}", "HŠK {c}", "Željezničar {c}", "Sloga {c}", "Borac {c}", "Velež {c}", "Radnik {c}", "Rudar {c}", "Igman {c}", "Olimpik {c}", "Jedinstvo {c}", "Sloboda {c}", "Čelik {c}", "Leotar {c}"],
    yearSuffix: 0,
    stadiums: ["Gradski stadion {c}", "Stadion {p}", "Stadion {f}", "SRC {c}"],
    features: ["Grbavica", "Koševo", "Pecara", "Bilino Polje", "Tušanj", "Vrapčići"],
    ind: "en"
  }
});

/* ---------- Montenegro ---------- */
addNation("me", {
  nationality: { name: "Montenegro", adj: "Montenegrin", pool: "rs" },
  de: ["Montenegro", "Montenegrinisch"], nl: ["Montenegro", "Montenegrijns"],
  conf: "UEFA", major: false, nt: 60, guest: 36,
  foreign: { rs: 4, ba: 2, hr: 1, mk: 1, al: 1, ng: 1, br: 1, ru: 1, gh: 1 },
  flag: '<rect width="30" height="20" fill="#d4af37"/><rect x="1" y="1" width="28" height="18" fill="#c40308"/><path d="M15 5c-1 0-1.5.8-1.5 1.6-1.6-1.4-3.6-1.6-4.5-1 .6 1.4 1.4 3.4 3.2 4.6-.8.7-1 1.8-.6 2.8 1-.3 1.8-.6 2.2-1.2l.4 2.8h1.6l.4-2.8c.4.6 1.2.9 2.2 1.2.4-1 .2-2.1-.6-2.8 1.8-1.2 2.6-3.2 3.2-4.6-.9-.6-2.9-.4-4.5 1 0-.8-.5-1.6-1.5-1.6z" fill="#d4af37"/><path d="M14 9.5h2v2c0 .6-.5 1-1 1.2-.5-.2-1-.6-1-1.2z" fill="#1d5e91"/>',
  block: ["Budućnost Podgorica", "FK Budućnost Podgorica", "Sutjeska Nikšić", "FK Sutjeska Nikšić", "Rudar Pljevlja", "Lovćen Cetinje", "Mornar Bar", "Jedinstvo Bijelo Polje", "Iskra Danilovgrad", "Arsenal Tivat", "Bokelj Kotor", "Jezero Plav", "Ibar Rožaje", "Dečić Tuzi", "Mladost Podgorica", "Kom Podgorica", "OFK Petrovac", "FK Berane"],
  nation: {
    name: "Montenegro", lang: "en", strength: 36,
    paper: "Fudbalski vjesnik", cupName: "Kup Crne Gore",
    groups: {
      "Primorje i Centar": ["Podgorica", "Nikšić", "Bar", "Herceg Novi", "Budva", "Cetinje", "Ulcinj", "Kotor", "Tivat", "Danilovgrad", "Tuzi"],
      "Sjever": ["Bijelo Polje", "Pljevlja", "Berane", "Rožaje", "Mojkovac", "Plav", "Kolašin", "Andrijevica", "Žabljak"]
    },
    tiers: [ { name: "Prva CFL", size: 10, rep: 36 }, { name: "Druga CFL", size: 10, rep: 26 } ],
    patterns: ["FK {c}", "OFK {c}", "Budućnost {c}", "Sutjeska {c}", "Rudar {c}", "Lovćen {c}", "Mornar {c}", "Jedinstvo {c}", "Iskra {c}", "Zeta {c}", "Mladost {c}", "Arsenal {c}", "Bokelj {c}", "Ibar {c}"],
    yearSuffix: 0,
    stadiums: ["Gradski stadion {c}", "Stadion {p}", "Stadion pod {f}", "SC {c}"],
    features: ["Goricom", "Lovćenom", "Durmitorom", "Trebjesom", "Malim brdom"],
    ind: "en"
  }
});

/* ---------- North Macedonia ---------- */
addNation("mk", {
  nationality: { name: "North Macedonia", adj: "Macedonian", pool: "mk" },
  pool: {
    first: ["Aleksandar", "Goran", "Darko", "Stefan", "Bojan", "Dragan", "Filip", "Igor", "Ivan", "Marko", "Nikola", "Vlatko", "Zoran", "Blagoja", "Dimitar", "Kire", "Riste", "Toni", "Viktor", "Jovan", "Hristijan", "Daniel", "Mario", "Boban", "Ezgjan", "Arijan", "Enis", "Agon", "Besart", "Visar", "Muhamed", "Egzon", "Milan", "Petar", "Kristijan", "Tihomir", "Gjorgji", "Ljupčo", "Vasil", "Sašo"],
    last: ["Trajkovski", "Nikolovski", "Stojanovski", "Petrovski", "Ristovski", "Jovanovski", "Dimitrovski", "Angelovski", "Velkovski", "Spirovski", "Todorovski", "Stojanov", "Ristov", "Georgiev", "Iliev", "Mitrevski", "Kostovski", "Pavlovski", "Atanasov", "Alimi", "Ademi", "Elmazi", "Musliu", "Ismaili", "Zeqiri", "Ibraimi", "Gjorgjievski", "Tasevski", "Siljanovski", "Krstevski", "Markovski", "Bogdanovski", "Popovski", "Blažeski", "Zdravkovski", "Gligorov", "Mitrov", "Najdovski", "Ilievski", "Mladenovski", "Lazarevski", "Dimovski", "Kocevski", "Stankovski", "Hristov", "Gavrilovski", "Simonovski", "Šopov", "Babunski", "Sulejmani"],
    female: ["Elena", "Ana", "Marija", "Ivana", "Jovana", "Simona", "Nataša", "Katerina", "Biljana", "Sanja", "Aleksandra", "Teodora", "Angela", "Monika", "Kristina", "Sara", "Dragana", "Bojana", "Mila", "Nina", "Arlinda", "Blerta", "Elmedina", "Ljubica"]
  },
  de: ["Nordmazedonien", "Nordmazedonisch"], nl: ["Noord-Macedonië", "Noord-Macedonisch"],
  conf: "UEFA", major: false, nt: 60, guest: 38,
  foreign: { rs: 2, al: 2, xk: 2, bg: 1, ba: 1, me: 1, hr: 1, ng: 2, br: 1, gh: 1, jp: 1 },
  flag: '<rect width="30" height="20" fill="#d20000"/><path d="M13 0h4l-2 10zM13 20h4l-2-10zM0 8v4l15-2zM30 8v4l-15-2zM0 0h4l11 10L0 3zM30 0h-4L15 10l15-7zM0 20h4l11-10L0 17zM30 20h-4L15 10l15 7z" fill="#ffe600"/><circle cx="15" cy="10" r="3.4" fill="#ffe600" stroke="#d20000" stroke-width=".7"/>',
  block: ["Vardar Skopje", "FK Vardar Skopje", "Pelister Bitola", "Pobeda Prilep", "Rabotnički Skopje", "Shkëndija Tetovo", "Sileks Kratovo", "Belasica Strumica", "Bregalnica Štip", "Teteks Tetovo", "Napredok Kičevo", "Borec Veles", "Shkupi Skopje", "Makedonija Skopje", "FK Skopje", "Renova Tetovo", "Akademija Skopje", "FK Struga", "FK Kumanovo"],
  nation: {
    name: "North Macedonia", lang: "en", strength: 38,
    paper: "Fudbalski Vesnik", cupName: "Kup na Makedonija",
    groups: {
      "Zapad": ["Skopje", "Bitola", "Kumanovo", "Tetovo", "Gostivar", "Ohrid", "Struga", "Kičevo", "Debar", "Resen", "Makedonski Brod"],
      "Istok": ["Prilep", "Veles", "Štip", "Strumica", "Kavadarci", "Kočani", "Gevgelija", "Radoviš", "Negotino", "Sveti Nikole", "Probištip", "Delčevo", "Kratovo"]
    },
    tiers: [ { name: "Prva MFL", size: 12, rep: 38 }, { name: "Vtora MFL", size: 16, rep: 27 } ],
    patterns: ["FK {c}", "FC {c}", "Vardar {c}", "Pelister {c}", "Pobeda {c}", "Rabotnički {c}", "Makedonija {c}", "Sileks {c}", "Belasica {c}", "Napredok {c}", "Renova {c}", "Bregalnica {c}", "Teteks {c}", "Shkëndija {c}", "Borec {c}"],
    yearSuffix: 0,
    stadiums: ["Gradski stadion {c}", "Stadion {p}", "Stadion {f}", "Arena {c}"],
    features: ["Vardar", "Ohrid", "Šar Planina", "Pelister", "Kozjak", "Bregalnica"],
    ind: "en"
  }
});

/* ---------- Kosovo ---------- */
addNation("xk", {
  nationality: { name: "Kosovo", adj: "Kosovar", pool: "al" },
  de: ["Kosovo", "Kosovarisch"], nl: ["Kosovo", "Kosovaars"],
  conf: "UEFA", major: false, nt: 56, guest: 36,
  foreign: { al: 5, mk: 2, me: 1, hr: 1, ba: 1, ng: 1, br: 1, ch: 1, de: 1, gh: 1 },
  flag: '<rect width="30" height="20" fill="#244aa5"/><path d="M11.4 9.6l1.7-1.5 1.5.3 1.8-.9 1.9.7.9 1.5 1.3.4-.4 1.8 1 1.4-1.5 1-.8 1.7-1.8.4-1.6 1.4-1.9-.7-.7-1.5-1.6-.7.4-1.6-1-1.5z" fill="#d0a650"/><path d="M9.4 5.3l.3.6h.7l-.5.4.2.7-.6-.4-.6.4.2-.7-.5-.4h.7zM11.6 4.1l.3.6h.7l-.5.4.2.7-.6-.4-.6.4.2-.7-.5-.4h.7zM13.9 3.5l.3.6h.7l-.5.4.2.7-.6-.4-.6.4.2-.7-.5-.4h.7zM16.1 3.5l.3.6h.7l-.5.4.2.7-.6-.4-.6.4.2-.7-.5-.4h.7zM18.4 4.1l.3.6h.7l-.5.4.2.7-.6-.4-.6.4.2-.7-.5-.4h.7zM20.6 5.3l.3.6h.7l-.5.4.2.7-.6-.4-.6.4.2-.7-.5-.4h.7z" fill="#fff"/>',
  block: ["FC Prishtina", "KF Prishtina", "Drita Gjilan", "KF Drita", "Ballkani Suhareka", "KF Ballkani", "Llapi Podujeva", "KF Llapi", "Trepça Mitrovica", "KF Trepça", "Feronikeli Drenas", "Vëllaznimi Gjakova", "Liria Prizren", "KF Liria", "Besa Peja", "Dukagjini Klina", "Ulpiana Lipjan", "Flamurtari Prishtina", "KF Gjilani", "KF Prizren", "KF Ferizaj", "KF Malisheva", "KF Dukagjini"],
  nation: {
    name: "Kosovo", lang: "en", strength: 36,
    paper: "Gazeta e Futbollit", cupName: "Kupa e Kosovës",
    groups: {
      "Lindja": ["Prishtina", "Ferizaj", "Gjilan", "Mitrovica", "Podujeva", "Vushtrri", "Lipjan", "Fushë Kosova", "Drenas", "Kamenica", "Obiliq", "Shtime"],
      "Perëndimi": ["Prizren", "Peja", "Gjakova", "Suhareka", "Rahovec", "Malisheva", "Skenderaj", "Klina", "Istog", "Deçan", "Dragash"]
    },
    tiers: [ { name: "Superliga", size: 10, rep: 36 }, { name: "Liga e Parë", size: 16, rep: 26 } ],
    patterns: ["KF {c}", "FC {c}", "Drita {c}", "Ballkani {c}", "Llapi {c}", "Trepça {c}", "Vëllaznimi {c}", "Liria {c}", "Feronikeli {c}", "Flamurtari {c}", "Besa {c}", "Dukagjini {c}", "Ulpiana {c}", "Rilindja {c}"],
    yearSuffix: 0,
    stadiums: ["Stadiumi {c}", "Stadiumi i Qytetit {c}", "Stadiumi {p}", "Stadiumi {f}"],
    features: ["Sharri", "Drini", "Ibri", "Bjeshkët", "Rugova"],
    ind: "en"
  }
});

/* ---------- Albania ---------- */
addNation("al", {
  nationality: { name: "Albania", adj: "Albanian", pool: "al" },
  pool: {
    first: ["Armando", "Elseid", "Ermir", "Klaus", "Arbër", "Erion", "Kristjan", "Taulant", "Ledian", "Sokol", "Ylber", "Bekim", "Lorik", "Valon", "Besnik", "Dritan", "Endri", "Florian", "Gentian", "Ilir", "Kastriot", "Mergim", "Odise", "Qazim", "Redon", "Shpëtim", "Arlind", "Altin", "Rudi", "Jasir", "Klajdi", "Edon", "Ardit", "Fatos", "Genc", "Leart", "Driton", "Albion", "Blerim", "Ergys", "Indrit", "Marsel"],
    last: ["Hoxha", "Shehu", "Gashi", "Krasniqi", "Berisha", "Kola", "Dervishi", "Basha", "Çani", "Lika", "Bajrami", "Abrashi", "Muçi", "Ramadani", "Ismajli", "Mitaj", "Seferi", "Asani", "Daku", "Uzuni", "Selmani", "Hajdari", "Kryeziu", "Morina", "Rexhepi", "Sadiku", "Tahiri", "Zeneli", "Bytyqi", "Halili", "Lleshi", "Prenga", "Meta", "Doda", "Marku", "Gjoni", "Leka", "Përlala", "Dushku", "Bregu", "Kaçe", "Veseli", "Agolli", "Hyka", "Qorri", "Rrahmani", "Shala", "Bakiu", "Toska", "Duka", "Nika", "Hasani"],
    female: ["Ana", "Arta", "Blerina", "Besiana", "Dafina", "Elona", "Erza", "Fjolla", "Gentiana", "Klea", "Kaltrina", "Lindita", "Megi", "Mirela", "Rina", "Sara", "Teuta", "Valentina", "Vesa", "Xhesika", "Kejsi", "Albana", "Drita", "Era"]
  },
  de: ["Albanien", "Albanisch"], nl: ["Albanië", "Albanees"],
  conf: "UEFA", major: false, nt: 64, guest: 38,
  foreign: { xk: 4, mk: 2, ng: 2, br: 2, me: 1, gh: 1, ci: 1, it: 1, gr: 1, hr: 1 },
  flag: '<rect width="30" height="20" fill="#e41e20"/><path d="M15 4.5c-.9 0-1.4.7-1.4 1.4-1.8-1.6-4.2-1.9-5.4-1.2.7 1.6 1.8 3.8 3.8 5.2-1 .8-1.2 2.1-.7 3.2 1.2-.3 2.1-.7 2.6-1.4l.4 3.3h1.4v.9l-.7.6.7.5h.6l.7-.5-.7-.6v-.9h1.4l.4-3.3c.5.7 1.4 1.1 2.6 1.4.5-1.1.3-2.4-.7-3.2 2-1.4 3.1-3.6 3.8-5.2-1.2-.7-3.6-.4-5.4 1.2 0-.7-.5-1.4-1.4-1.4z" fill="#000"/>',
  block: ["KF Tirana", "Partizani Tiranë", "Dinamo Tiranë", "Vllaznia Shkodër", "Teuta Durrës", "Flamurtari Vlorë", "Skënderbeu Korçë", "Tomori Berat", "Apolonia Fier", "Bylis Ballsh", "Luftëtari Gjirokastër", "Besa Kavajë", "KF Elbasani", "KF Laçi", "Kastrioti Krujë", "KS Kastrioti Krujë", "FK Kukësi", "KF Kukësi", "KS Lushnja", "KF Tiranë", "Egnatia Rrogozhinë"],
  nation: {
    name: "Albania", lang: "en", strength: 38,
    paper: "Futbolli Shqiptar", cupName: "Kupa e Shqipërisë",
    groups: {
      "Veriu": ["Tiranë", "Durrës", "Shkodër", "Elbasan", "Kamëz", "Kavajë", "Lezhë", "Kukës", "Laç", "Krujë", "Burrel", "Peshkopi"],
      "Jugu": ["Vlorë", "Fier", "Korçë", "Berat", "Lushnjë", "Pogradec", "Gjirokastër", "Sarandë", "Patos", "Kuçovë", "Ballsh", "Tepelenë", "Përmet"]
    },
    tiers: [ { name: "Kategoria Superiore", size: 10, rep: 38 }, { name: "Kategoria e Parë", size: 10, rep: 28, regional: true, promo: 1 } ],
    patterns: ["KF {c}", "FK {c}", "KS {c}", "Vllaznia {c}", "Teuta {c}", "Partizani {c}", "Dinamo {c}", "Flamurtari {c}", "Skënderbeu {c}", "Tomori {c}", "Apolonia {c}", "Bylis {c}", "Luftëtari {c}", "Besa {c}", "Egnatia {c}"],
    yearSuffix: 0,
    stadiums: ["Stadiumi {c}", "Stadiumi {p}", "Arena {c}", "Stadiumi {f}"],
    features: ["Drini", "Vjosa", "Shkumbini", "Tomorri", "Dajti", "Butrinti"],
    ind: "en"
  }
});

/* ---------- Greece ---------- */
addNation("gr", {
  nationality: { name: "Greece", adj: "Greek", pool: "gr" },
  pool: {
    first: ["Giorgos", "Dimitris", "Konstantinos", "Nikos", "Christos", "Panagiotis", "Vasilis", "Ioannis", "Kostas", "Thanasis", "Michalis", "Stelios", "Antonis", "Manolis", "Petros", "Apostolos", "Theodoros", "Spyros", "Evangelos", "Alexandros", "Stavros", "Lazaros", "Anastasios", "Sotiris", "Charalampos", "Athanasios", "Andreas", "Pavlos", "Fotis", "Leonidas", "Marios", "Taxiarchis", "Sokratis", "Dimosthenis", "Kyriakos", "Zisis", "Thodoris", "Lefteris", "Angelos", "Grigoris"],
    last: ["Papadopoulos", "Papadakis", "Georgiou", "Nikolaidis", "Konstantinidis", "Dimitriou", "Papageorgiou", "Ioannou", "Karagiannis", "Vlachos", "Oikonomou", "Pappas", "Antoniou", "Christodoulou", "Makris", "Theodorou", "Athanasiou", "Alexiou", "Panagiotou", "Michailidis", "Kyriakidis", "Petridis", "Stamatopoulos", "Lambropoulos", "Tsakalidis", "Chatzigiannis", "Kouris", "Zervas", "Raptis", "Samaras", "Lykos", "Kalogeropoulos", "Spanos", "Moraitis", "Diamantis", "Sarris", "Tsoukalas", "Nikolaou", "Kostopoulos", "Anagnostou", "Chatzidakis", "Fragkos", "Vasileiou", "Stergiou", "Gkikas", "Lazaridis", "Papanikolaou", "Triantafyllou", "Daskalakis", "Exarchos", "Zachariadis", "Liapis"],
    female: ["Maria", "Eleni", "Katerina", "Georgia", "Sofia", "Dimitra", "Ioanna", "Anna", "Christina", "Vasiliki", "Panagiota", "Konstantina", "Angeliki", "Despoina", "Evangelia", "Athina", "Chrysa", "Stella", "Marina", "Eirini", "Theodora", "Kyriaki", "Niki", "Zoi"]
  },
  de: ["Griechenland", "Griechisch"], nl: ["Griekenland", "Grieks"],
  conf: "UEFA", major: true, nt: 72, guest: 60,
  foreign: { pt: 3, es: 3, ar: 2, br: 2, rs: 2, al: 2, cy: 2, fr: 1, ng: 1, hr: 1, pl: 1, nl: 1 },
  flag: '<rect width="30" height="20" fill="#0d5eaf"/><path d="M0 2.22h30v2.22H0zM0 6.67h30v2.22H0zM0 11.11h30v2.22H0zM0 15.56h30v2.22H0z" fill="#fff"/><rect width="11.11" height="11.11" fill="#0d5eaf"/><path d="M4.44 0h2.22v11.11H4.44zM0 4.44h11.11v2.22H0z" fill="#fff"/>',
  block: ["AEK Athens", "Panathinaikos Athens", "Olympiakos Piraeus", "Olympiacos Piraeus", "PAOK Thessaloniki", "Aris Thessaloniki", "Iraklis Thessaloniki", "Apollon Athens", "Apollon Smyrnis", "Ethnikos Piraeus", "Atromitos Athens", "Asteras Tripoli", "Panionios Athens", "AE Larissa", "AEL Larissa", "Niki Volos", "Olympiakos Volos", "Doxa Drama", "Proodeftiki Piraeus", "OFI Heraklion", "Ergotelis Heraklion", "PAS Ioannina", "PAS Giannina", "Kalamata FC", "Panserraikos Serres", "Panetolikos Agrinio", "Levadiakos Levadeia", "Xanthi FC", "Kerkyra FC"],
  nation: {
    name: "Greece", lang: "en", strength: 60,
    paper: "Podosfairikos Typos", cupName: "Kypello Elladas",
    groups: {
      "Voreia Ellada": ["Thessaloniki", "Larissa", "Volos", "Serres", "Kavala", "Katerini", "Trikala", "Komotini", "Xanthi", "Drama", "Veria", "Kozani", "Alexandroupoli", "Giannitsa", "Kilkis", "Karditsa", "Kastoria", "Florina", "Naoussa", "Edessa"],
      "Notia Ellada": ["Athens", "Piraeus", "Patras", "Heraklion", "Ioannina", "Chania", "Chalkida", "Lamia", "Rhodes", "Agrinio", "Kalamata", "Tripoli", "Corinth", "Levadeia", "Rethymno", "Corfu", "Pyrgos", "Nafplio", "Aigio", "Sparta"]
    },
    tiers: [ { name: "Super League", size: 14, rep: 60 }, { name: "Super League 2", size: 10, rep: 46, regional: true, promo: 1 }, { name: "Gamma Ethniki", size: 12, rep: 34, regional: true, promo: 1 } ],
    patterns: ["AE {c}", "AO {c}", "GS {c}", "PAS {c}", "AEK {c}", "Aris {c}", "Olympiakos {c}", "Atromitos {c}", "Asteras {c}", "Ethnikos {c}", "Apollon {c}", "Iraklis {c}", "Doxa {c}", "Niki {c}", "Proodeftiki {c}", "{c} FC"],
    yearSuffix: 0,
    stadiums: ["Dimotiko Gipedo {c}", "Stadio {p}", "{c} Arena", "Gipedo {f}", "Ethniko Stadio {c}"],
    features: ["Olympos", "Parnassos", "Akropolis", "Aigaio", "Thermaikos", "Pindos"],
    ind: "en"
  }
});

/* ---------- Cyprus ---------- */
addNation("cy", {
  nationality: { name: "Cyprus", adj: "Cypriot", pool: "gr" },
  de: ["Zypern", "Zyprisch"], nl: ["Cyprus", "Cypriotisch"],
  conf: "UEFA", major: false, nt: 48, guest: 46,
  foreign: { gr: 5, pt: 3, es: 2, br: 2, ng: 2, rs: 1, hr: 1, pl: 1, nl: 1, ar: 1, ge: 1, il: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><path d="M8 7.5l3-.8 2.5-.9 3 .3 3.2-.8 2.8-1.6 1.6.2-2 1.9-1.4 1.6.6 1.3-1.8.9-2.4.2-1.4 1.6-2.2.4-2.4-.3-1.6-1.1-1.8-.5z" fill="#d57800"/><path d="M10.5 13.6c1.4 1.8 2.8 2.4 4.2 2.6M19.5 13.6c-1.4 1.8-2.8 2.4-4.2 2.6" stroke="#4e5b31" stroke-width="1.1" fill="none"/>',
  block: ["APOEL Nicosia", "Omonia Nicosia", "Olympiakos Nicosia", "AEL Limassol", "Apollon Limassol", "Aris Limassol", "Anorthosis Famagusta", "AEK Larnaca", "Ethnikos Achna", "Nea Salamina Famagusta", "Enosis Neon Paralimni", "Ermis Aradippou", "Doxa Katokopia", "Digenis Morphou", "Pafos FC", "AEP Paphos", "Karmiotissa Pano Polemidia", "Omonia Aradippou", "Onisilos Sotira"],
  nation: {
    name: "Cyprus", lang: "en", strength: 46,
    paper: "Podosfairo Kyprou", cupName: "Kypello Kyprou",
    groups: {
      "Kentro kai Anatoli": ["Nicosia", "Larnaca", "Strovolos", "Lakatamia", "Paralimni", "Aradippou", "Latsia", "Ayia Napa", "Deryneia", "Dali", "Xylofagou", "Ormideia"],
      "Dysi": ["Limassol", "Paphos", "Ypsonas", "Germasogeia", "Pano Polemidia", "Geroskipou", "Polis Chrysochous", "Peyia", "Erimi", "Episkopi"]
    },
    tiers: [ { name: "First Division", size: 14, rep: 46 }, { name: "Second Division", size: 16, rep: 32 } ],
    patterns: ["AE {c}", "AEK {c}", "Anorthosis {c}", "Apollon {c}", "Omonia {c}", "Ethnikos {c}", "Nea Salamina {c}", "Olympiakos {c}", "Doxa {c}", "Enosis {c}", "Ermis {c}", "Digenis {c}", "Onisilos {c}", "Aris {c}", "{c} FC"],
    yearSuffix: 0,
    stadiums: ["Dimotiko Stadio {c}", "Stadio {p}", "{c} Arena", "Stadio {f}"],
    features: ["Troodos", "Akamas", "Pentadaktylos", "Kourion"],
    ind: "en"
  }
});

/* ---------- Bulgaria ---------- */
addNation("bg", {
  nationality: { name: "Bulgaria", adj: "Bulgarian", pool: "bg" },
  pool: {
    first: ["Georgi", "Ivan", "Dimitar", "Nikolay", "Stoyan", "Martin", "Petar", "Hristo", "Todor", "Aleksandar", "Kristian", "Valentin", "Stanislav", "Borislav", "Radoslav", "Plamen", "Zdravko", "Yordan", "Atanas", "Kiril", "Vasil", "Ilian", "Emil", "Svetoslav", "Momchil", "Preslav", "Kaloyan", "Bozhidar", "Ventsislav", "Spas", "Tsvetomir", "Anton", "Viktor", "Lyuben", "Rumen", "Andrey", "Galin", "Simeon", "Denislav", "Filip"],
    last: ["Ivanov", "Georgiev", "Dimitrov", "Petrov", "Nikolov", "Hristov", "Stoyanov", "Todorov", "Iliev", "Atanasov", "Angelov", "Vasilev", "Kolev", "Marinov", "Yordanov", "Popov", "Mihaylov", "Petkov", "Kostov", "Stefanov", "Tsvetkov", "Zhelev", "Penev", "Bozhinov", "Radev", "Kirilov", "Genchev", "Slavchev", "Kraev", "Delev", "Mladenov", "Yankov", "Bonev", "Velev", "Chochev", "Minchev", "Gospodinov", "Kamenov", "Tonev", "Bachev", "Hadzhiev", "Dobrev", "Stamenov", "Lazarov", "Pavlov", "Grozev", "Kalchev", "Naydenov", "Simeonov", "Valchev", "Rusev", "Mitov"],
    female: ["Maria", "Ivana", "Elena", "Gergana", "Desislava", "Nikol", "Teodora", "Viktoriya", "Yoana", "Radostina", "Silvia", "Petya", "Simona", "Kristina", "Svetlana", "Mihaela", "Gabriela", "Dimitrina", "Tsvetelina", "Polina", "Aleksandra", "Boryana", "Vanya", "Raya"]
  },
  de: ["Bulgarien", "Bulgarisch"], nl: ["Bulgarije", "Bulgaars"],
  conf: "UEFA", major: false, nt: 58, guest: 46,
  foreign: { pt: 3, br: 2, es: 2, mk: 2, ng: 2, ro: 1, rs: 1, fr: 1, nl: 1, gh: 1, ar: 1 },
  flag: '<rect width="30" height="20" fill="#d62612"/><rect width="30" height="13.33" fill="#00966e"/><rect width="30" height="6.67" fill="#fff"/>',
  block: ["Levski Sofia", "CSKA Sofia", "Lokomotiv Sofia", "Slavia Sofia", "Septemvri Sofia", "Akademik Sofia", "Lokomotiv Plovdiv", "Botev Plovdiv", "Spartak Varna", "Cherno More Varna", "Chernomorets Burgas", "Neftochimic Burgas", "Beroe Stara Zagora", "Ludogorets Razgrad", "Minyor Pernik", "Etar Veliko Tarnovo", "Dunav Ruse", "Pirin Blagoevgrad", "Hebar Pazardzhik", "Arda Kardzhali", "Marek Dupnitsa", "Litex Lovech", "Botev Vratsa", "Spartak Pleven", "Lokomotiv Mezdra"],
  nation: {
    name: "Bulgaria", lang: "en", strength: 46,
    paper: "Futbolen Vestnik", cupName: "Kupa na Bulgaria",
    groups: {
      "Zapad": ["Sofia", "Plovdiv", "Pleven", "Pernik", "Pazardzhik", "Blagoevgrad", "Vratsa", "Asenovgrad", "Kyustendil", "Montana", "Lovech", "Dupnitsa", "Vidin", "Smolyan", "Petrich", "Velingrad", "Sandanski", "Samokov", "Botevgrad", "Gotse Delchev"],
      "Iztok": ["Varna", "Burgas", "Ruse", "Stara Zagora", "Sliven", "Dobrich", "Shumen", "Haskovo", "Yambol", "Veliko Tarnovo", "Gabrovo", "Kardzhali", "Targovishte", "Razgrad", "Silistra", "Nova Zagora", "Karnobat", "Pomorie", "Svilengrad"]
    },
    tiers: [ { name: "Parva liga", size: 16, rep: 46 }, { name: "Vtora liga", size: 16, rep: 34 }, { name: "Treta liga", size: 12, rep: 25, regional: true, promo: 1 } ],
    patterns: ["FK {c}", "PFK {c}", "Levski {c}", "Lokomotiv {c}", "Slavia {c}", "Botev {c}", "Spartak {c}", "Chernomorets {c}", "Minyor {c}", "Etar {c}", "Dunav {c}", "Septemvri {c}", "Pirin {c}", "Hebar {c}", "Arda {c}", "Akademik {c}"],
    yearSuffix: 0,
    stadiums: ["Stadion {c}", "Gradski stadion {c}", "Stadion {p}", "Stadion {f}"],
    features: ["Balkan", "Rodopi", "Pirin", "Rila", "Dunav", "Maritsa"],
    ind: "en"
  }
});

/* ---------- Romania ---------- */
addNation("ro", {
  nationality: { name: "Romania", adj: "Romanian", pool: "ro" },
  pool: {
    first: ["Andrei", "Alexandru", "Mihai", "Ionuț", "Florin", "Adrian", "Cristian", "Gabriel", "Bogdan", "Răzvan", "Ciprian", "Vlad", "Ștefan", "Marius", "Nicolae", "Dragoș", "Sorin", "Cosmin", "Darius", "Denis", "Alin", "Claudiu", "Dan", "Lucian", "Valentin", "Tudor", "Rareș", "Sergiu", "Robert", "Cătălin", "Victor", "Octavian", "Dorin", "Horia", "Iulian", "Laurențiu", "Paul", "Raul", "Daniel", "Costin"],
    last: ["Popescu", "Ionescu", "Popa", "Radu", "Dumitru", "Stan", "Stoica", "Gheorghe", "Matei", "Ciobanu", "Rusu", "Munteanu", "Constantin", "Marin", "Mihai", "Tudor", "Moldovan", "Dobre", "Barbu", "Nistor", "Florea", "Ene", "Dinu", "Lungu", "Toma", "Sârbu", "Neagu", "Cristea", "Ungureanu", "Manea", "Mocanu", "Pop", "Vasile", "Iordache", "Roman", "Zamfir", "Dragomir", "Pârvu", "Bălan", "Lazăr", "Oprea", "Niculae", "Tănase", "Chiriac", "Ursu", "Grigore", "Petrescu", "Anghel", "Voicu", "Moraru"],
    female: ["Ioana", "Andreea", "Maria", "Elena", "Alexandra", "Ana", "Mihaela", "Cristina", "Raluca", "Bianca", "Diana", "Alina", "Georgiana", "Larisa", "Roxana", "Irina", "Daria", "Teodora", "Adelina", "Laura", "Florentina", "Simona", "Carmen", "Ștefania"]
  },
  de: ["Rumänien", "Rumänisch"], nl: ["Roemenië", "Roemeens"],
  conf: "UEFA", major: false, nt: 70, guest: 52,
  foreign: { pt: 3, md: 3, br: 2, hr: 2, rs: 2, es: 2, fr: 1, ng: 1, it: 1, bg: 1, gr: 1, hu: 1 },
  flag: '<rect width="30" height="20" fill="#ce1126"/><rect width="20" height="20" fill="#fcd116"/><rect width="10" height="20" fill="#002b7f"/>',
  block: ["Steaua București", "FCSB București", "Dinamo București", "Rapid București", "Sportul Studențesc București", "Progresul București", "Universitatea Craiova", "Universitatea Cluj", "CFR Cluj", "Petrolul Ploiești", "Farul Constanța", "Oțelul Galați", "Politehnica Timișoara", "Poli Timișoara", "Gloria Bistrița", "FC Argeș Pitești", "Argeș Pitești", "UTA Arad", "FC Botoșani", "Gloria Buzău", "Corvinul Hunedoara", "FC Brașov", "Viitorul Constanța", "Unirea Slobozia", "CSM Iași", "Politehnica Iași", "FC Voluntari", "Chindia Târgoviște", "Hermannstadt Sibiu", "FC Hermannstadt", "Unirea Urziceni"],
  nation: {
    name: "Romania", lang: "en", strength: 52,
    paper: "Gazeta Fotbalului", cupName: "Cupa României",
    groups: {
      "Sud și Est": ["București", "Iași", "Constanța", "Galați", "Ploiești", "Brăila", "Bacău", "Pitești", "Buzău", "Suceava", "Botoșani", "Focșani", "Piatra Neamț", "Târgoviște", "Vaslui", "Giurgiu", "Slobozia", "Călărași", "Mioveni", "Voluntari"],
      "Transilvania": ["Cluj-Napoca", "Brașov", "Oradea", "Sibiu", "Târgu Mureș", "Baia Mare", "Satu Mare", "Bistrița", "Alba Iulia", "Deva", "Hunedoara", "Mediaș", "Sfântu Gheorghe", "Miercurea Ciuc", "Petroșani", "Zalău"],
      "Vest și Oltenia": ["Timișoara", "Craiova", "Arad", "Râmnicu Vâlcea", "Drobeta-Turnu Severin", "Târgu Jiu", "Reșița", "Slatina", "Lugoj", "Caracal", "Motru", "Calafat"]
    },
    tiers: [ { name: "Liga I", size: 16, rep: 52 }, { name: "Liga II", size: 20, rep: 40 }, { name: "Liga III", size: 10, rep: 29, regional: true, promo: 1 } ],
    patterns: ["FC {c}", "CS {c}", "ACS {c}", "CSM {c}", "Universitatea {c}", "Dinamo {c}", "Rapid {c}", "Petrolul {c}", "Oțelul {c}", "Gloria {c}", "Politehnica {c}", "Farul {c}", "Metalul {c}", "Unirea {c}", "Progresul {c}", "Minerul {c}"],
    yearSuffix: 0,
    stadiums: ["Stadionul {c}", "Stadionul Municipal {c}", "Stadionul {p}", "Arena {c}", "Stadionul {f}"],
    features: ["Carpați", "Dunărea", "Mureș", "Olt", "Siret", "Bucegi"],
    ind: "it"
  }
});

/* ---------- Moldova ---------- */
addNation("md", {
  nationality: { name: "Moldova", adj: "Moldovan", pool: "ro" },
  de: ["Moldau", "Moldauisch"], nl: ["Moldavië", "Moldavisch"],
  conf: "UEFA", major: false, nt: 46, guest: 36,
  foreign: { ro: 4, ua: 3, br: 2, ng: 2, gh: 1, ci: 1, ru: 1, ge: 1, by: 1, sn: 1 },
  flag: '<rect width="30" height="20" fill="#cc092f"/><rect width="20" height="20" fill="#ffd200"/><rect width="10" height="20" fill="#0046ae"/><path d="M15 5.5c-.6 0-1 .5-1 1-1.2-1-2.6-1-3.2-.6.4 1 1 2.4 2.4 3.2v4.4l1.8 1.5 1.8-1.5V9.1c1.4-.8 2-2.2 2.4-3.2-.6-.4-2-.4-3.2.6 0-.5-.4-1-1-1z" fill="#b07e56"/><path d="M13.8 9.6h2.4v2.6c0 .7-.6 1.1-1.2 1.4-.6-.3-1.2-.7-1.2-1.4z" fill="#cc092f"/><path d="M13.8 11.2h2.4v1c0 .7-.6 1.1-1.2 1.4-.6-.3-1.2-.7-1.2-1.4z" fill="#0046ae"/>',
  block: ["Sheriff Tiraspol", "FC Sheriff Tiraspol", "Zimbru Chișinău", "Dacia Chișinău", "Milsami Orhei", "Petrocub Hîncești", "Zaria Bălți", "Olimpia Bălți", "FC Bălți", "Dinamo-Auto Tiraspol", "Speranța Nisporeni", "Tighina Bender", "Sfîntul Gheorghe Suruceni", "Codru Lozova", "Dacia Buiucani", "FC Tiraspol", "Spartanii Sportul", "Iskra-Stal Rîbnița"],
  nation: {
    name: "Moldova", lang: "en", strength: 36,
    paper: "Fotbal Moldovenesc", cupName: "Cupa Moldovei",
    groups: {
      "Nord": ["Bălți", "Orhei", "Ungheni", "Soroca", "Edineț", "Drochia", "Florești", "Rîșcani", "Fălești", "Rezina"],
      "Centru și Sud": ["Chișinău", "Tiraspol", "Bender", "Cahul", "Comrat", "Strășeni", "Hîncești", "Ialoveni", "Căușeni", "Ceadîr-Lunga", "Criuleni", "Anenii Noi"]
    },
    tiers: [ { name: "Super Liga", size: 8, rep: 36 }, { name: "Liga 1", size: 12, rep: 26 } ],
    patterns: ["FC {c}", "CS {c}", "Zimbru {c}", "Dacia {c}", "Petrocub {c}", "Zaria {c}", "Olimpia {c}", "Speranța {c}", "Spartanii {c}", "Dinamo {c}", "Codru {c}", "Iskra {c}", "Tighina {c}", "Sfîntul Gheorghe {c}"],
    yearSuffix: 0,
    stadiums: ["Stadionul {c}", "Stadionul Municipal {c}", "Stadionul {p}", "Stadionul {f}"],
    features: ["Nistru", "Prut", "Codru", "Răut"],
    ind: "it"
  }
});

