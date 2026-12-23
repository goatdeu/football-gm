/* =====================================================================
   01c NATIONS A — Western / Northern Europe (UEFA)
   ie ch no wa ni li lu fi is fo mt ad sm gi
   ===================================================================== */

/* ---------- Ireland (existing nationality) ---------- */
addNation("ie", {
  conf: "UEFA",
  major: true,
  guest: 44,
  foreign: { en: 5, sc: 3, ni: 3, wa: 1, us: 1, ng: 1, fr: 1, nl: 1, pl: 1, br: 1 },
  block: ["Cork City", "Derry City", "Sligo Rovers", "Galway United", "Drogheda United", "Dundalk FC", "Waterford FC", "Bray Wanderers", "Athlone Town", "Longford Town", "Limerick FC", "Wexford FC", "Shamrock Rovers", "Bohemians Dublin", "Shelbourne Dublin", "Dublin City", "Finn Harps", "Cobh Ramblers", "Kerry FC", "Treaty United"],
  nation: {
    name: "Ireland", lang: "en", strength: 44,
    paper: "Nuacht na Peile", cupName: "FAI Cup",
    groups: {
      "Leinster": ["Dublin", "Tallaght", "Swords", "Drogheda", "Dundalk", "Bray", "Navan", "Kilkenny", "Wexford", "Carlow", "Naas", "Athlone", "Mullingar", "Portlaoise", "Longford"],
      "Munster": ["Cork", "Limerick", "Waterford", "Tralee", "Ennis", "Clonmel", "Killarney", "Mallow", "Cobh", "Thurles"],
      "Connacht-Ulster": ["Galway", "Sligo", "Letterkenny", "Castlebar", "Ballina", "Cavan", "Monaghan", "Ballybofey", "Westport", "Roscommon"]
    },
    tiers: [ { name: "Premier Division", size: 10, rep: 44 }, { name: "First Division", size: 10, rep: 33 }, { name: "Senior League", size: 10, rep: 24, regional: true, promo: 1 } ],
    patterns: ["{c} FC", "{c} Rovers", "{c} City", "{c} United", "{c} Celtic", "{c} Town", "{c} Athletic", "{c} Wanderers", "{c} Harps", "{c} Albion", "{c} Rangers", "St. Patrick's {c}", "{c} Ramblers", "{c} Shamrocks"],
    yearSuffix: 0,
    stadiums: ["{c} Park", "{f} Park", "The {c} Showgrounds", "{p} Park", "{c} Stadium"],
    features: ["Liffey", "Shannon", "Lee", "Corrib", "Boyne", "Slaney", "Abbey", "Market"],
    ind: "en"
  }
});

/* ---------- Switzerland (existing nationality) ---------- */
addNation("ch", {
  conf: "UEFA",
  major: true,
  guest: 62,
  foreign: { de: 3, fr: 3, xk: 3, it: 2, pt: 2, al: 2, rs: 2, hr: 2, at: 2, br: 1, sn: 1, ci: 1 },
  block: ["FC Basel", "FC Zürich", "Grasshopper Zürich", "Grasshopper Club Zürich", "BSC Young Boys", "Young Boys Bern", "FC Sion", "FC Luzern", "FC St. Gallen", "FC Lugano", "Servette Genève", "FC Servette", "FC Thun", "FC Aarau", "FC Winterthur", "Lausanne-Sport", "FC Lausanne", "FC Schaffhausen", "Neuchâtel Xamax", "Young Fellows Zürich", "AC Bellinzona", "FC Chiasso", "Étoile Carouge", "FC Wil", "FC Biel", "FC Grenchen", "FC Vaduz"],
  nation: {
    name: "Switzerland", lang: "de", strength: 62,
    paper: "Schweizer Fussball-Zeitung", cupName: "Schweizer Cup",
    groups: {
      "Westschweiz": ["Genève", "Lausanne", "Fribourg", "Neuchâtel", "Sion", "Yverdon-les-Bains", "La Chaux-de-Fonds", "Montreux", "Nyon", "Carouge", "Vevey", "Martigny", "Monthey", "Bulle", "Meyrin", "Renens"],
      "Mittelland": ["Bern", "Basel", "Biel/Bienne", "Thun", "Köniz", "Solothurn", "Olten", "Aarau", "Grenchen", "Langenthal", "Burgdorf", "Delémont", "Baden", "Wohlen", "Liestal"],
      "Zentral- & Südschweiz": ["Luzern", "Lugano", "Zug", "Bellinzona", "Emmen", "Kriens", "Chiasso", "Locarno", "Schwyz", "Mendrisio", "Baar", "Buochs"],
      "Ostschweiz": ["Zürich", "Winterthur", "St. Gallen", "Schaffhausen", "Chur", "Uster", "Wil", "Rapperswil-Jona", "Kreuzlingen", "Frauenfeld", "Dietikon", "Wettingen", "Gossau", "Herisau"]
    },
    tiers: [ { name: "Super League", size: 12, rep: 62 }, { name: "Challenge League", size: 10, rep: 50 }, { name: "Promotion League", size: 18, rep: 40 }, { name: "1. Liga", size: 12, rep: 30, regional: true, promo: 1 } ],
    patterns: ["FC {c}", "SC {c}", "BSC {c}", "FC Stade {c}", "Étoile {c}", "AC {c}", "US {c}", "{c} Sports", "FC Concordia {c}", "FC Red Star {c}", "FC Blue Stars {c}", "Urania {c}", "FC Black Stars {c}", "SC Young Fellows {c}", "FC United {c}", "Racing Club {c}"],
    yearSuffix: 0.05,
    stadiums: ["Stadion {c}", "Stade de {c}", "Sportplatz {f}", "{c} Arena", "Stadion {p}", "Stade {f}"],
    features: ["Allmend", "Schützenwiese", "Lido", "Gurzelen", "Tourbillon", "Charmilles", "Neufeld", "Espenmoos"],
    ind: "de"
  }
});

/* ---------- Norway (existing nationality) ---------- */
addNation("no", {
  conf: "UEFA",
  major: true,
  guest: 54,
  foreign: { se: 4, dk: 4, is: 2, ng: 2, gh: 2, fi: 1, us: 1, en: 1, nl: 1, br: 1, sn: 1, ci: 1 },
  block: ["Molde FK", "Molde Fotball", "Rosenborg Trondheim", "Rosenborg BK", "Viking FK", "Viking Stavanger", "SK Brann", "Brann Bergen", "Vålerenga Oslo", "Lillestrøm SK", "Strømsgodset IF", "Odd Skien", "Tromsø IL", "Fredrikstad FK", "Aalesunds FK", "Ålesund FK", "Kristiansund BK", "Sandefjord Fotball", "FK Haugesund", "Haugesund FK", "IK Start", "Start Kristiansand", "Sogndal IL", "Bodø/Glimt", "FK Bodø/Glimt", "HamKam", "Lyn Oslo", "Mjøndalen IF", "Sarpsborg 08", "Stabæk Fotball", "Moss FK", "Raufoss IL", "Bryne FK", "Egersund IK", "Kongsvinger IL", "Ranheim Fotball", "Sandnes Ulf", "Skeid Oslo"],
  nation: {
    name: "Norway", lang: "en", strength: 54,
    paper: "Fotballbladet", cupName: "NM-cupen",
    groups: {
      "Østlandet": ["Oslo", "Bærum", "Drammen", "Fredrikstad", "Sarpsborg", "Lillestrøm", "Skien", "Sandefjord", "Tønsberg", "Moss", "Hamar", "Larvik", "Lillehammer", "Gjøvik", "Kongsvinger", "Jessheim", "Raufoss", "Mjøndalen"],
      "Vestlandet": ["Bergen", "Stavanger", "Kristiansand", "Sandnes", "Haugesund", "Arendal", "Bryne", "Egersund", "Førde", "Sogndal", "Florø", "Grimstad"],
      "Midt-Norge": ["Trondheim", "Ålesund", "Molde", "Kristiansund", "Levanger", "Stjørdal", "Steinkjer", "Ranheim", "Orkanger", "Brattvåg"],
      "Nord-Norge": ["Tromsø", "Bodø", "Harstad", "Narvik", "Alta", "Mo i Rana", "Hammerfest", "Finnsnes", "Mosjøen", "Sortland"]
    },
    tiers: [ { name: "Eliteserien", size: 16, rep: 54 }, { name: "OBOS-ligaen", size: 16, rep: 42 }, { name: "2. divisjon", size: 12, rep: 32, regional: true, promo: 1 } ],
    patterns: ["{c} FK", "{c} IL", "{c} BK", "{c} SK", "{c} IF", "FK {c}", "IK {c}", "SK {c}", "{c} Fotball", "{c} Ballklubb", "Sportsklubben {c}", "{c} TIL", "{c} Idrettslag"],
    yearSuffix: 0,
    stadiums: ["{c} Stadion", "{f} Stadion", "{c} Idrettspark", "Stadion {p}", "{c} Arena"],
    features: ["Fjordvangen", "Elveparken", "Nordlys", "Sjøsiden", "Furulund", "Bjerke", "Kjelsås", "Marienlyst"],
    ind: "da"
  }
});

/* ---------- Wales ---------- */
addNation("wa", {
  nationality: { name: "Wales", adj: "Welsh", pool: "wa" },
  pool: {
    first: ["Dafydd", "Rhys", "Iwan", "Gethin", "Owain", "Huw", "Emyr", "Ieuan", "Aled", "Gwilym", "Dylan", "Morgan", "Cai", "Tomos", "Elis", "Rhodri", "Geraint", "Ifan", "Osian", "Steffan", "Llŷr", "Carwyn", "Bryn", "Gruffydd", "Hywel", "Ioan", "Siôn", "Lewis", "Jac", "Wyn", "Ryan", "Ethan", "Harry", "Callum", "Jordan", "Liam", "Connor", "Jake", "Brennan", "Sam", "Joe", "Tyler"],
    last: ["Jones", "Williams", "Davies", "Evans", "Thomas", "Roberts", "Hughes", "Lewis", "Morgan", "Griffiths", "Owen", "Price", "Jenkins", "Powell", "Pritchard", "Parry", "Rees", "Bowen", "Howells", "Lloyd", "Pugh", "Probert", "Prosser", "Vaughan", "Llewellyn", "Gwynne", "Hopkins", "Phillips", "Edwards", "James", "Watkins", "Rowlands", "Meredith", "Bevan", "Ellis", "Harries", "Humphreys", "Gittins", "Tudor", "Wynne", "Maddocks", "Rhydderch", "Cadwaladr", "Gwilliam", "Pryce", "Beddoes", "Jarman", "Mostyn", "Nicholas", "Hamer", "Prydderch", "Bowles"],
    female: ["Cerys", "Seren", "Ffion", "Megan", "Angharad", "Bethan", "Carys", "Eleri", "Nia", "Lowri", "Siân", "Rhiannon", "Gwen", "Mali", "Elin", "Catrin", "Alys", "Hannah", "Jess", "Sophie", "Ella", "Tegan", "Manon", "Non"]
  },
  de: ["Wales", "Walisisch"], nl: ["Wales", "Welsh"],
  conf: "UEFA",
  major: false,
  nt: 74,
  guest: 34,
  foreign: { en: 6, ie: 2, sc: 2, ni: 1, gi: 1, pt: 1, es: 1, ng: 1 },
  flag: '<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#00b140"/><path fill="#c8102e" d="M6 13l2-3 3-1 1-3 2-1 1.2 1-1 1h2l2-2h3l-2 2 3 1-3 1h-3l-1 2 3 2-2 1-2-2-2 1 1 2h-2l-1-2h-3l1 2H8l-1-2z"/>',
  block: ["Cardiff City", "Swansea City", "Newport County", "Wrexham AFC", "Wrexham FC", "The New Saints", "Bangor City", "Connah's Quay Nomads", "Caernarfon Town", "Bala Town", "Barry Town", "Barry Town United", "Aberystwyth Town", "Newtown AFC", "Haverfordwest County", "Colwyn Bay FC", "Merthyr Town", "Llanelli Town", "Rhyl FC", "Flint Town United", "Cardiff Met", "Penybont FC", "Pontypridd United", "Briton Ferry Llansawel"],
  nation: {
    name: "Wales", lang: "en", strength: 34,
    paper: "Y Bêl-droed", cupName: "Welsh Cup",
    groups: {
      "North": ["Wrexham", "Bangor", "Rhyl", "Connah's Quay", "Colwyn Bay", "Caernarfon", "Llandudno", "Flint", "Holyhead", "Mold", "Prestatyn", "Newtown", "Aberystwyth", "Bala"],
      "South": ["Cardiff", "Swansea", "Newport", "Barry", "Bridgend", "Merthyr Tydfil", "Llanelli", "Port Talbot", "Pontypridd", "Cwmbran", "Carmarthen", "Haverfordwest", "Caerphilly", "Briton Ferry"]
    },
    tiers: [ { name: "Cymru Premier", size: 12, rep: 34 }, { name: "Cymru", size: 16, rep: 24, regional: true, promo: 1 } ],
    patterns: ["{c} Town", "{c} City", "{c} AFC", "{c} FC", "{c} Athletic", "{c} United", "{c} Borough", "{c} Nomads", "{c} Rovers", "{c} Albion", "CPD {c}", "{c} Rangers", "{c} Harlequins", "{c} Celts"],
    yearSuffix: 0,
    stadiums: ["{c} Park", "Parc {c}", "{f} Ground", "Maes {c}", "{c} Stadium"],
    features: ["Belle Vue", "Racecourse", "Latham", "Deeside", "Jenner", "Nantporth", "Oval", "Penydarren"],
    ind: "en"
  }
});

/* ---------- Northern Ireland ---------- */
addNation("ni", {
  nationality: { name: "Northern Ireland", adj: "Northern Irish", pool: "ni" },
  pool: {
    first: ["Jonny", "Kyle", "Conor", "Paddy", "Stuart", "Gavin", "Niall", "Shea", "Ciaran", "Ryan", "Jamie", "Mark", "David", "Gareth", "Aaron", "Liam", "Josh", "Ethan", "Daniel", "Michael", "Steven", "Darren", "Chris", "Matthew", "Andrew", "Robbie", "Marc", "Brad", "Eoin", "Caolan", "Oisin", "Declan", "Jordan", "Lewis", "Dale", "Ross", "Alan", "Rory", "Barry", "Sammy", "Billy", "Trevor"],
    last: ["Wilson", "Campbell", "Thompson", "Hamilton", "Johnston", "Stewart", "Robinson", "Moore", "Smyth", "Graham", "Patterson", "McCann", "McKeown", "Doherty", "Gallagher", "Quinn", "Kearney", "McGinn", "McCausland", "McCullough", "Boyce", "Lennon", "Mulgrew", "Devine", "Bradley", "McLaughlin", "Irvine", "Kerr", "Gillespie", "Hegarty", "Donnelly", "Cunningham", "Montgomery", "Craig", "Millar", "Armstrong", "Hutchinson", "Beattie", "Crothers", "Toner", "Morrow", "Shiels", "Magee", "McCartan", "Harkin", "O'Neill", "Mulholland", "Agnew", "Lyttle", "McVey", "Breen", "Coates"],
    female: ["Rachel", "Simone", "Marissa", "Kirsty", "Chloe", "Caitlin", "Ashley", "Megan", "Louise", "Emma", "Niamh", "Aoife", "Laura", "Sarah", "Rebecca", "Julie", "Abbie", "Lauren", "Kerry", "Toni", "Demi", "Erin", "Clare", "Orla"]
  },
  de: ["Nordirland", "Nordirisch"], nl: ["Noord-Ierland", "Noord-Iers"],
  conf: "UEFA",
  major: false,
  nt: 64,
  guest: 36,
  foreign: { en: 4, sc: 4, ie: 4, wa: 1, us: 1, ng: 1, pl: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect x="12.5" width="5" height="20" fill="#c8102e"/><rect y="7.5" width="30" height="5" fill="#c8102e"/><polygon points="15,6.7 16.1,8.6 18.29,8.6 17.19,10.5 18.29,12.4 16.1,12.4 15,14.3 13.9,12.4 11.71,12.4 12.81,10.5 11.71,8.6 13.9,8.6" fill="#fff"/><path d="M14.2 9.4h1.5v1.4l.6-.5v2.1h-2.1z" fill="#c8102e"/><path d="M13.3 6.2l.4-1.8.8 1 .5-1.4.5 1.4.8-1 .4 1.8z" fill="#ffcd00"/>',
  block: ["Linfield Belfast", "Glentoran Belfast", "Crusaders Belfast", "Cliftonville Belfast", "Larne FC", "Coleraine FC", "Ballymena United", "Portadown FC", "Glenavon Lurgan", "Dungannon Swifts", "Carrick Rangers", "Carrickfergus Rangers", "Newry City", "Derry City", "Institute FC", "Loughgall FC", "Ballinamallard United", "Lisburn Distillery", "Ards FC", "Bangor FC", "Belfast Celtic", "Armagh City", "Limavady United", "Annagh United", "Warrenpoint Town", "Harland & Wolff Welders"],
  nation: {
    name: "Northern Ireland", lang: "en", strength: 36,
    paper: "The Ulster Football Post", cupName: "Irish Cup",
    groups: {
      "Antrim": ["Belfast", "Lisburn", "Newtownabbey", "Ballymena", "Carrickfergus", "Larne", "Antrim", "Ballyclare", "Ballymoney"],
      "Down & Armagh": ["Bangor", "Newry", "Portadown", "Lurgan", "Newtownards", "Armagh", "Banbridge", "Downpatrick", "Warrenpoint", "Loughgall"],
      "West & North": ["Derry", "Coleraine", "Omagh", "Enniskillen", "Dungannon", "Limavady", "Cookstown", "Magherafelt", "Strabane", "Ballinamallard"]
    },
    tiers: [ { name: "NIFL Premiership", size: 12, rep: 36 }, { name: "NIFL Championship", size: 12, rep: 27 }, { name: "NIFL Premier Intermediate League", size: 12, rep: 20 } ],
    patterns: ["{c} United", "{c} FC", "{c} Town", "{c} Rangers", "{c} Celtic", "{c} Athletic", "{c} Swifts", "{c} Olympic", "{c} Rovers", "{c} Wanderers", "{c} Victoria", "{c} Institute", "{c} Corinthians", "{c} Star"],
    yearSuffix: 0,
    stadiums: ["{c} Showgrounds", "{f} Park", "The {c} Oval", "{c} Park", "{p} Park"],
    features: ["Seaview", "Solitude", "Mourneview", "Inver", "Stangmore", "Ferney", "Shamrock", "Riada"],
    ind: "en"
  }
});

/* ---------- Liechtenstein (Swiss name pool) ---------- */
addNation("li", {
  nationality: { name: "Liechtenstein", adj: "Liechtensteiner", pool: "ch" },
  de: ["Liechtenstein", "Liechtensteinisch"], nl: ["Liechtenstein", "Liechtensteins"],
  conf: "UEFA",
  major: false,
  nt: 38,
  guest: 28,
  foreign: { ch: 6, at: 4, de: 3, it: 1, pt: 1, xk: 1, hr: 1 },
  flag: '<rect width="30" height="10" fill="#002b7f"/><rect y="10" width="30" height="10" fill="#ce1126"/><path d="M4.5 7.5h5l.6-3-1.4 1-1-2-.7 1.4L7 2.6l-.5 1.9-.7-1.4-1 2-1.4-1z" fill="#ffd83d"/>',
  block: ["FC Vaduz", "USV Eschen/Mauren", "USV Eschen", "FC Balzers", "FC Schaan", "FC Triesen", "FC Ruggell", "FC Triesenberg", "FC Vaduz 1932"],
  nation: {
    name: "Liechtenstein", lang: "de", strength: 28,
    paper: "Liechtensteiner Fussballblatt", cupName: "Liechtensteiner Cup",
    groups: {
      "Oberland": ["Vaduz", "Schaan", "Triesen", "Balzers", "Triesenberg", "Planken", "Mäls", "Malbun", "Steg", "Ebenholz"],
      "Unterland": ["Eschen", "Mauren", "Ruggell", "Gamprin", "Schellenberg", "Nendeln", "Bendern", "Schaanwald"]
    },
    tiers: [ { name: "Liechtensteiner Liga", size: 8, rep: 28 }, { name: "2. Liga", size: 8, rep: 20 } ],
    patterns: ["FC {c}", "USV {c}", "SV {c}", "SC {c}", "FC Rot-Weiss {c}", "FC Blau-Weiss {c}", "FC Concordia {c}", "FC Union {c}", "FC Alpina {c}", "FC Eintracht {c}", "FC Rheintal {c}"],
    yearSuffix: 0.1,
    stadiums: ["Sportpark {c}", "Rheinpark {c}", "Sportplatz {f}", "Stadion {c}"],
    features: ["Rheinau", "Blumenau", "Widau", "Au", "Gapetsch", "Löwen"],
    ind: "de"
  }
});

/* ---------- Luxembourg ---------- */
addNation("lu", {
  nationality: { name: "Luxembourg", adj: "Luxembourgish", pool: "lu" },
  pool: {
    first: ["Gilles", "Laurent", "Mathias", "Dan", "Kevin", "Christophe", "Olivier", "Yves", "Jeff", "Ben", "Tom", "Lars", "Leandro", "Sébastien", "Maxime", "Vincent", "Florian", "Eric", "Marc", "Gérson", "Tiago", "Diogo", "Rúben", "Edvin", "Aldin", "Mica", "Léon", "Joé", "Luca", "Enes", "Mirza", "Marvin", "Chris", "Patrick", "Claude", "Raoul", "Pit", "Jos", "Lex", "Fränk", "Jérôme", "Steve", "Charel"],
    last: ["Schmit", "Muller", "Weber", "Wagner", "Hoffmann", "Thill", "Reuter", "Kremer", "Klein", "Schroeder", "Hansen", "Bernard", "Martins", "Pereira", "Ferreira", "Da Silva", "Rodrigues", "Fernandes", "Carvalho", "Lopes", "Gonçalves", "Kirsch", "Jans", "Mutsch", "Philipps", "Schon", "Bohnert", "Thelen", "Kieffer", "Mersch", "Bettendorf", "Feltes", "Ries", "Steichen", "Colling", "Hilger", "Majerus", "Diederich", "Reding", "Theis", "Ney", "Pinto", "Barreiro", "Mendes", "Dupont", "Lambert", "Kintziger", "Wilmes", "Kerger", "Schumacher", "Hamtiaux", "Bauler"],
    female: ["Laura", "Kimberley", "Jessica", "Mandy", "Joana", "Catarina", "Marie", "Julie", "Anne", "Lynn", "Tessy", "Nathalie", "Sophie", "Elisa", "Claire", "Lea", "Kim", "Michelle", "Sandy", "Ana", "Inês", "Carla", "Charlotte", "Noémie"]
  },
  de: ["Luxemburg", "Luxemburgisch"], nl: ["Luxemburg", "Luxemburgs"],
  conf: "UEFA",
  major: false,
  nt: 48,
  guest: 32,
  foreign: { pt: 6, fr: 5, be: 4, de: 3, br: 1, ba: 1, me: 1, it: 1, ma: 1, nl: 1 },
  flag: '<rect width="30" height="6.67" fill="#ea141d"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#51addc"/>',
  block: ["F91 Dudelange", "Jeunesse Esch", "Fola Esch", "CS Fola Esch", "Progrès Niederkorn", "Swift Hesperange", "FC Differdange 03", "Racing Union Luxembourg", "Union Luxembourg", "Racing Luxembourg", "Etzella Ettelbruck", "FC Etzella Ettelbruck", "US Mondorf-les-Bains", "UNA Strassen", "Union Titus Pétange", "FC Wiltz 71", "Red Boys Differdange", "Alliance Dudelange", "Spora Luxembourg", "Avenir Beggen", "Victoria Rosport", "Jeunesse Canach"],
  nation: {
    name: "Luxembourg", lang: "fr", strength: 32,
    paper: "Lëtzebuerger Fussball-Revue", cupName: "Coupe de Luxembourg",
    groups: {
      "Sud": ["Esch-sur-Alzette", "Differdange", "Dudelange", "Pétange", "Bettembourg", "Rumelange", "Niederkorn", "Rodange"],
      "Centre": ["Luxembourg", "Hesperange", "Strassen", "Mamer", "Mondorf-les-Bains"],
      "Nord & Est": ["Ettelbruck", "Diekirch", "Wiltz", "Grevenmacher", "Echternach"]
    },
    tiers: [ { name: "BGL Ligue", size: 16, rep: 32 }, { name: "Promotion d'Honneur", size: 12, rep: 22 } ],
    patterns: ["FC {c}", "CS {c}", "US {c}", "Progrès {c}", "Jeunesse {c}", "Union {c}", "Racing {c}", "Swift {c}", "Victoria {c}", "Sporting {c}", "Avenir {c}", "Alliance {c}", "Red Boys {c}", "Daring {c}"],
    yearSuffix: 0,
    stadiums: ["Stade {c}", "Stade {p}", "Stade Municipal de {c}", "Stade {f}"],
    features: ["du Parc", "de la Frontière", "Émile Mayrisch", "Jos Nosbaum", "du Thillenberg", "de l'Alzette"],
    ind: "fr"
  }
});

/* ---------- Finland ---------- */
addNation("fi", {
  nationality: { name: "Finland", adj: "Finnish", pool: "fi" },
  pool: {
    first: ["Teemu", "Jukka", "Mikko", "Joel", "Aleksi", "Juho", "Jesse", "Joni", "Lauri", "Eero", "Onni", "Eetu", "Ville", "Jere", "Niko", "Antti", "Sami", "Petri", "Jari", "Tuomas", "Markus", "Robin", "Daniel", "Rasmus", "Oliver", "Leo", "Elias", "Tero", "Pyry", "Santeri", "Topi", "Otto", "Arttu", "Riku", "Roope", "Valtteri", "Matias", "Juuso", "Henri", "Joonas", "Kasper", "Miro", "Veeti"],
    last: ["Virtanen", "Korhonen", "Mäkinen", "Nieminen", "Mäkelä", "Hämäläinen", "Laine", "Heikkinen", "Koskinen", "Järvinen", "Lehtonen", "Lehtinen", "Saarinen", "Salminen", "Heinonen", "Niemi", "Heikkilä", "Kinnunen", "Salonen", "Turunen", "Salo", "Laitinen", "Tuominen", "Rantanen", "Karjalainen", "Jokinen", "Mattila", "Savolainen", "Lahtinen", "Ahonen", "Hyvönen", "Väisänen", "Raitala", "Lappalainen", "Kauko", "Taipale", "Kallio", "Peltonen", "Lindström", "Forsell", "Granlund", "Sundqvist", "Holmström", "Kuusela", "Hakala", "Rautio", "Vähänen", "Ojala", "Sorsa", "Aaltonen", "Pesonen", "Hiltunen"],
    female: ["Linda", "Tinja", "Emma", "Natalia", "Eveliina", "Adelina", "Anna", "Essi", "Katariina", "Sanni", "Oona", "Aino", "Venla", "Sara", "Jutta", "Ronja", "Elli", "Iina", "Nora", "Heidi", "Riikka", "Milla", "Siiri", "Inka"]
  },
  de: ["Finnland", "Finnisch"], nl: ["Finland", "Fins"],
  conf: "UEFA",
  major: false,
  nt: 62,
  guest: 44,
  foreign: { se: 3, ee: 2, ng: 2, gh: 2, br: 2, us: 1, en: 1, es: 1, sn: 1, ci: 1, ru: 1, dk: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect x="8.5" width="5" height="20" fill="#002f6c"/><rect y="7.5" width="30" height="5" fill="#002f6c"/>',
  block: ["HJK Helsinki", "FC Inter Turku", "Inter Turku", "KuPS Kuopio", "FC Lahti", "SJK Seinäjoki", "Ilves Tampere", "FC Ilves Tampere", "FC Honka", "Honka Espoo", "Haka Valkeakoski", "FC Haka", "VPS Vaasa", "IFK Mariehamn", "AC Oulu", "FC Jaro", "Jaro Pietarsaari", "FF Jaro", "HIFK Helsinki", "RoPS Rovaniemi", "TPS Turku", "FC KTP", "KTP Kotka", "Reipas Lahti", "Tampere United", "Gnistan Helsinki", "Kuopio Palloseura", "Kokkola PV"],
  nation: {
    name: "Finland", lang: "en", strength: 44,
    paper: "Jalkapallolehti", cupName: "Suomen Cup",
    groups: {
      "Etelä": ["Helsinki", "Espoo", "Vantaa", "Lahti", "Kouvola", "Lappeenranta", "Kotka", "Porvoo", "Hyvinkää", "Järvenpää", "Lohja", "Kerava"],
      "Länsi": ["Tampere", "Turku", "Pori", "Vaasa", "Seinäjoki", "Hämeenlinna", "Rauma", "Salo", "Valkeakoski", "Pietarsaari", "Uusikaupunki", "Mariehamn"],
      "Itä & Pohjoinen": ["Oulu", "Jyväskylä", "Kuopio", "Joensuu", "Rovaniemi", "Kokkola", "Mikkeli", "Kajaani", "Savonlinna", "Kemi", "Tornio", "Iisalmi"]
    },
    tiers: [ { name: "Veikkausliiga", size: 12, rep: 44 }, { name: "Ykkösliiga", size: 10, rep: 33 }, { name: "Ykkönen", size: 12, rep: 24 } ],
    patterns: ["FC {c}", "{c} PS", "{c} JK", "{c} PK", "{c} Palloseura", "FC Inter {c}", "IFK {c}", "Ilves {c}", "Haka {c}", "Reipas {c}", "Honka {c}", "Jaro {c}", "{c} United", "AC {c}", "FF {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Arena", "Keskuskenttä {c}", "{f} stadion", "{p} Areena", "{f} Areena"],
    features: ["Tammela", "Väinölä", "Hietalahti", "Raatti", "Harju", "Kupittaa", "Teleranta", "Lahden"],
    ind: "sv"
  }
});

/* ---------- Iceland ---------- */
addNation("is", {
  nationality: { name: "Iceland", adj: "Icelandic", pool: "is" },
  pool: {
    first: ["Gylfi", "Aron", "Jóhann", "Birkir", "Kolbeinn", "Alfreð", "Hörður", "Ragnar", "Hannes", "Rúnar", "Arnór", "Albert", "Jón", "Sverrir", "Viðar", "Guðlaugur", "Hólmar", "Ísak", "Andri", "Hákon", "Willum", "Stefán", "Mikael", "Kristian", "Orri", "Daníel", "Brynjar", "Björn", "Sigurður", "Einar", "Ólafur", "Gunnar", "Atli", "Kári", "Elías", "Þórir", "Valgeir", "Óttar", "Hjörtur", "Emil", "Tryggvi", "Bjarki"],
    last: ["Gunnarsson", "Sigurðsson", "Jónsson", "Guðmundsson", "Kristjánsson", "Ólafsson", "Magnússon", "Einarsson", "Björnsson", "Stefánsson", "Árnason", "Jóhannsson", "Helgason", "Þórsson", "Pálsson", "Halldórsson", "Ragnarsson", "Sveinsson", "Karlsson", "Friðriksson", "Hermannsson", "Skúlason", "Eiríksson", "Haraldsson", "Bjarnason", "Gíslason", "Ingason", "Hauksson", "Baldursson", "Sævarsson", "Viðarsson", "Hallgrímsson", "Valdimarsson", "Arnarson", "Þorsteinsson", "Kjartansson", "Traustason", "Finnbogason", "Hafsteinsson", "Egilsson", "Davíðsson", "Óskarsson", "Atlason", "Brynjarsson", "Snorrason", "Benediktsson", "Grétarsson", "Ásgeirsson", "Leifsson", "Andrason"],
    female: ["Sara", "Dagný", "Glódís", "Sveindís", "Hallbera", "Margrét", "Guðrún", "Sigríður", "Katrín", "Anna", "Berglind", "Elín", "Hlín", "Karólína", "Alexandra", "Agla", "Ingibjörg", "Fanndís", "Selma", "Hildur", "Telma", "Amanda", "Áslaug", "Birta"]
  },
  de: ["Island", "Isländisch"], nl: ["IJsland", "IJslands"],
  conf: "UEFA",
  major: false,
  nt: 64,
  guest: 36,
  foreign: { dk: 3, se: 2, no: 2, en: 2, us: 2, es: 1, rs: 1, fo: 1, sc: 1, ng: 1 },
  flag: '<rect width="30" height="20" fill="#02529c"/><rect x="8" width="5.6" height="20" fill="#fff"/><rect y="7.2" width="30" height="5.6" fill="#fff"/><rect x="9.15" width="3.3" height="20" fill="#dc1e35"/><rect y="8.35" width="30" height="3.3" fill="#dc1e35"/>',
  block: ["Víkingur Reykjavík", "Valur Reykjavík", "KR Reykjavík", "Fram Reykjavík", "Þróttur Reykjavík", "Leiknir Reykjavík", "Fylkir Reykjavík", "Þór Akureyri", "KA Akureyri", "Víkingur Ólafsvík", "Haukar Hafnarfjörður", "FH Hafnarfjörður", "Breiðablik Kópavogur", "Stjarnan Garðabær", "ÍA Akranes", "ÍBV Vestmannaeyjar", "UMF Grindavík", "UMF Njarðvík", "UMF Selfoss", "ÍF Keflavík", "Keflavík ÍF", "KF Fjallabyggð"],
  nation: {
    name: "Iceland", lang: "en", strength: 36,
    paper: "Fótboltablaðið", cupName: "Bikarkeppni KSÍ",
    groups: {
      "Höfuðborgarsvæðið": ["Reykjavík", "Kópavogur", "Hafnarfjörður", "Garðabær", "Mosfellsbær", "Seltjarnarnes", "Álftanes"],
      "Suður & Vestur": ["Keflavík", "Akranes", "Selfoss", "Njarðvík", "Grindavík", "Vestmannaeyjar", "Borgarnes", "Hveragerði", "Ólafsvík", "Ísafjörður"],
      "Norður & Austur": ["Akureyri", "Húsavík", "Egilsstaðir", "Sauðárkrókur", "Dalvík", "Siglufjörður", "Fáskrúðsfjörður", "Neskaupstaður"]
    },
    tiers: [ { name: "Besta deild", size: 12, rep: 36 }, { name: "Lengjudeildin", size: 12, rep: 27 }, { name: "2. deild", size: 12, rep: 20 } ],
    patterns: ["ÍF {c}", "Víkingur {c}", "Þróttur {c}", "Fram {c}", "Leiknir {c}", "Ungmennafélag {c}", "Knattspyrnufélag {c}", "Íþróttafélag {c}", "UMF {c}", "KF {c}", "Valur {c}", "Haukar {c}", "Þór {c}", "Ægir {c}"],
    yearSuffix: 0,
    stadiums: ["{f}völlur", "Íþróttavöllurinn {c}", "Knattspyrnuvöllur {c}", "{c} Arena"],
    features: ["Laugardals", "Kópavogs", "Kaplakrika", "Hásteins", "Akureyrar", "Hlíðarenda", "Víkings"],
    ind: "da"
  }
});

/* ---------- Faroe Islands ---------- */
addNation("fo", {
  nationality: { name: "Faroe Islands", adj: "Faroese", pool: "fo" },
  pool: {
    first: ["Jóannes", "Rógvi", "Hallur", "Gilli", "Sølvi", "Brandur", "Klæmint", "Jákup", "Heini", "Pætur", "Andrias", "Árni", "Bárður", "Gunnar", "Jónas", "Hans", "Odmar", "Viljormur", "René", "Patrik", "Meinhard", "Magnus", "Hanus", "Jóhan", "Teitur", "Ári", "Símun", "Kaj", "Fróði", "Rói", "Jann", "Arnbjørn", "Hørður", "Atli", "Sámal", "Tróndur", "Bogi", "Høgni", "Óli", "Petur", "Eli", "Dánjal"],
    last: ["Hansen", "Jacobsen", "Olsen", "Joensen", "Poulsen", "Petersen", "Johannesen", "Danielsen", "Nielsen", "Mortensen", "Simonsen", "Rasmussen", "Thomsen", "Ellingsgaard", "Højgaard", "Djurhuus", "Vatnhamar", "Edmundsson", "Baldvinsson", "Benjaminsen", "Davidsen", "Færø", "Hammershaimb", "Justinussen", "Klettskarð", "Lamhauge", "Mikkelsen", "Nattestad", "Patursson", "Reinert", "Samuelsen", "Sørensen", "Thorsteinsson", "Vágadal", "Zachariasen", "Midjord", "Heinesen", "Clementsen", "Gregersen", "Hentze", "Lisberg", "Magnussen", "Næs", "Róin", "Skaale", "Sólstein", "Dam", "Kalsø", "Gaardbo", "Jakobsen", "Frederiksen", "Kjærbo"],
    female: ["Rannvá", "Ragna", "Durita", "Eyðgerð", "Guðrun", "Bára", "Ása", "Sunniva", "Marita", "Elin", "Turið", "Malena", "Lív", "Birita", "Jórun", "Kristina", "Heidi", "Sára", "Eir", "Unn", "Rakul", "Sanna", "Tóra", "Ronja"]
  },
  de: ["Färöer", "Färöisch"], nl: ["Faeröer", "Faeröers"],
  conf: "UEFA",
  major: false,
  nt: 40,
  guest: 28,
  foreign: { dk: 6, is: 3, rs: 2, no: 2, se: 1, ng: 1, gh: 1, hr: 1, br: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect x="8" width="5.5" height="20" fill="#0065bd"/><rect y="7.25" width="30" height="5.5" fill="#0065bd"/><rect x="9.1" width="3.3" height="20" fill="#ef303e"/><rect y="8.35" width="30" height="3.3" fill="#ef303e"/>',
  block: ["HB Tórshavn", "KÍ Klaksvík", "Víkingur Gøta", "NSÍ Runavík", "B36 Tórshavn", "ÍF Fuglafjørður", "B68 Toftir", "AB Argir", "TB Tvøroyri", "Skála ÍF", "EB/Streymur", "FC Suðuroy", "Royn Hvalba", "07 Vestur", "Streymur Vestmanna"],
  nation: {
    name: "Faroe Islands", lang: "en", strength: 28,
    paper: "Fótbóltsblaðið", cupName: "Løgmanssteypið",
    groups: {
      "Norður": ["Klaksvík", "Runavík", "Fuglafjørður", "Gøta", "Eiði", "Leirvík", "Toftir"],
      "Suður": ["Tórshavn", "Hoyvík", "Argir", "Vestmanna", "Sørvágur", "Miðvágur", "Sandur", "Tvøroyri", "Vágur", "Skála"]
    },
    tiers: [ { name: "Betri deildin", size: 10, rep: 28 }, { name: "1. deild", size: 10, rep: 20 } ],
    patterns: ["{c} ÍF", "ÍF {c}", "FC {c}", "{c} Bóltfelag", "Víkingur {c}", "Neistin {c}", "Streymur {c}", "Royn {c}", "Fram {c}", "Ítróttarfelag {c}"],
    yearSuffix: 0,
    stadiums: ["Við {f}", "Leikvøllurin {c}", "{c} Stadion", "{p} Vøllur"],
    features: ["Djúpumýrar", "Gundadal", "Svangaskarð", "Løkin", "Fløtuna", "Sandinum"],
    ind: "da"
  }
});

/* ---------- Malta ---------- */
addNation("mt", {
  nationality: { name: "Malta", adj: "Maltese", pool: "mt" },
  pool: {
    first: ["Joseph", "Andrei", "Clayton", "Ryan", "Jean", "Zach", "Jurgen", "Kurt", "Teddy", "Luke", "Matthew", "Jake", "Karl", "Neil", "Steve", "Shaun", "Nicholas", "Gianluca", "Paul", "Juan", "Yannick", "Kyrian", "Jodi", "Brandon", "Dunstan", "Alexander", "Emmanuel", "Trent", "Basil", "Owen", "Rowen", "Enrico", "Duncan", "Miguel", "Ferdinando", "Kean", "Jacob", "Ian", "Roderick", "Carlo", "Mark", "Gilbert"],
    last: ["Borg", "Camilleri", "Vella", "Farrugia", "Zammit", "Galea", "Micallef", "Grech", "Attard", "Spiteri", "Azzopardi", "Mifsud", "Agius", "Pace", "Sammut", "Cassar", "Fenech", "Caruana", "Bonello", "Xuereb", "Muscat", "Schembri", "Gauci", "Bugeja", "Calleja", "Debono", "Abela", "Zahra", "Cutajar", "Ellul", "Mallia", "Scicluna", "Aquilina", "Bartolo", "Buttigieg", "Tabone", "Psaila", "Briffa", "Dimech", "Camenzuli", "Cini", "Portelli", "Magri", "Busuttil", "Sciberras", "Formosa", "Saliba", "Bezzina", "Chetcuti", "Montebello", "Gatt", "Zerafa"],
    female: ["Rachel", "Haley", "Emma", "Dorianne", "Ylenia", "Stephania", "Shona", "Nicole", "Martina", "Charlene", "Kailey", "Jade", "Maria", "Gabriella", "Rebecca", "Alishia", "Mariah", "Giulia", "Sarah", "Kimberly", "Desiree", "Natasha", "Claire", "Leah"]
  },
  de: ["Malta", "Maltesisch"], nl: ["Malta", "Maltees"],
  conf: "UEFA",
  major: false,
  nt: 42,
  guest: 30,
  foreign: { br: 4, it: 3, rs: 3, ng: 2, ar: 2, es: 1, sn: 1, gh: 1, en: 1, me: 1, ci: 1 },
  flag: '<rect width="15" height="20" fill="#fff"/><rect x="15" width="15" height="20" fill="#cf142b"/><path d="M3.2 2h1.6v1.6h1.6v1.6H4.8v1.6H3.2V5.2H1.6V3.6h1.6z" fill="#b6b6b6" stroke="#cf142b" stroke-width=".3"/>',
  block: ["Valletta FC", "Birkirkara FC", "Ħamrun Spartans", "Hamrun Spartans", "Sliema Wanderers", "Floriana FC", "Gżira United", "Marsaxlokk FC", "Mosta FC", "Qormi FC", "Naxxar Lions", "Żebbuġ Rangers", "Pietà Hotspurs", "Tarxien Rainbows", "Balzan FC", "Paola Hibernians", "Victoria Hotspurs", "Victoria Wanderers", "Xewkija Tigers", "Nadur Youngsters", "Żabbar St. Patrick", "Sirens FC", "Melita FC"],
  nation: {
    name: "Malta", lang: "en", strength: 30,
    paper: "L-Arena tal-Futbol", cupName: "FA Trophy",
    groups: {
      "Tramuntana": ["Birkirkara", "Mosta", "Qormi", "Sliema", "Naxxar", "Gżira", "San Pawl il-Baħar"],
      "Nofsinhar": ["Valletta", "Żabbar", "Ħamrun", "Paola", "Żebbuġ", "Floriana", "Marsaxlokk"],
      "Għawdex": ["Victoria", "Xewkija", "Nadur", "Xagħra"]
    },
    tiers: [ { name: "Maltese Premier League", size: 12, rep: 30 }, { name: "Challenge League", size: 14, rep: 22 } ],
    patterns: ["{c} FC", "{c} United", "{c} Wanderers", "{c} Spartans", "{c} Rangers", "{c} Hotspurs", "{c} Lions", "{c} Athletic", "{c} Stars", "{c} St. Joseph", "{c} Rainbows", "{c} Swallows", "{c} Saints", "{c} Youngsters"],
    yearSuffix: 0,
    stadiums: ["{c} Ground", "{f} Stadium", "{c} Stadium", "{p} Ground"],
    features: ["Ta' Qali", "Centenary", "Corradino", "Marsa", "Tedesco", "Kerċem"],
    ind: "en"
  }
});

/* ---------- Andorra ---------- */
addNation("ad", {
  nationality: { name: "Andorra", adj: "Andorran", pool: "ad" },
  pool: {
    first: ["Jordi", "Marc", "Xavier", "Pau", "Àlex", "Albert", "Joan", "Josep", "Oriol", "Sergi", "Èric", "Cristian", "Gerard", "Adrià", "Arnau", "Biel", "Martí", "Pol", "Roger", "Jesús", "Iván", "Manel", "Ricard", "Ferran", "Guillem", "Aleix", "Max", "Joel", "David", "Moisés", "Emili", "Marcel", "Robert", "Víctor", "Daniel", "Lluís", "Carles", "Enric", "Nil", "Quim", "Ot", "Jan"],
    last: ["Lima", "Garcia", "Martínez", "Fernández", "Pujol", "Puig", "Vila", "Sánchez", "Rodríguez", "Vives", "Rebés", "Llovera", "Clemente", "Moreira", "Ayala", "Alavedra", "Riera", "Bové", "Font", "Casals", "Mas", "Ferrer", "Roca", "Serra", "Soler", "Batlle", "Pons", "Rovira", "Camps", "Pla", "Torres", "Coma", "Cerqueda", "Molné", "Vidal", "Rossell", "Santos", "Pereira", "Cervós", "Rubio", "Babot", "Gómez", "Cabanes", "Martí", "Grau", "Bonet", "Marsal", "Tomàs", "Fité", "Deu", "Escalé", "Naudi"],
    female: ["Laia", "Núria", "Montserrat", "Anna", "Marta", "Maria", "Clara", "Júlia", "Mireia", "Neus", "Èlia", "Carla", "Berta", "Ariadna", "Gemma", "Mariona", "Paula", "Jana", "Ona", "Aina", "Joana", "Lídia", "Roser", "Sílvia"]
  },
  de: ["Andorra", "Andorranisch"], nl: ["Andorra", "Andorrees"],
  conf: "UEFA",
  major: false,
  nt: 32,
  guest: 24,
  foreign: { es: 6, pt: 5, fr: 4, ar: 2, br: 1, ma: 1, uy: 1 },
  flag: '<rect width="9.6" height="20" fill="#10069f"/><rect x="9.6" width="10.8" height="20" fill="#fedf00"/><rect x="20.4" width="9.6" height="20" fill="#d50032"/><path d="M12.6 7h4.8v4.2c0 1.6-1.2 2.6-2.4 3-1.2-.4-2.4-1.4-2.4-3z" fill="#c7a750" stroke="#d50032" stroke-width=".3"/><rect x="13.4" y="7.8" width="1.4" height="2.2" fill="#d50032"/><rect x="15.2" y="7.8" width="1.4" height="2.2" fill="#fedf00" stroke="#d50032" stroke-width=".2"/>',
  block: ["FC Santa Coloma", "UE Santa Coloma", "UE Sant Julià", "FC Andorra", "Inter Club d'Escaldes", "Inter Escaldes", "CE Carroi", "UE Engordany", "FC Ordino", "Atlètic Club d'Escaldes", "FC Encamp", "CE Jenlai", "Penya Encarnada d'Andorra", "FC Lusitanos", "Lusitanos Andorra la Vella", "UE Extremenya", "FC Rànger's", "CE Principat"],
  nation: {
    name: "Andorra", lang: "es", strength: 24,
    paper: "El Periòdic del Futbol", cupName: "Copa Constitució",
    groups: {
      "Valira del Nord": ["La Massana", "Ordino", "Arinsal", "Sispony", "Anyós", "La Cortinada", "Erts"],
      "Valira d'Orient": ["Encamp", "Canillo", "Pas de la Casa", "Soldeu", "El Tarter"],
      "Sud": ["Andorra la Vella", "Escaldes-Engordany", "Sant Julià de Lòria", "Santa Coloma", "Aixovall"]
    },
    tiers: [ { name: "Primera Divisió", size: 10, rep: 24 }, { name: "Segona Divisió", size: 10, rep: 17 } ],
    patterns: ["FC {c}", "UE {c}", "CE {c}", "CF {c}", "Atlètic {c}", "Sporting {c}", "Inter {c}", "Esportiu {c}", "Unió {c}", "Penya {c}", "Lusitanos {c}", "Racing {c}"],
    yearSuffix: 0,
    stadiums: ["Estadi {c}", "Estadi Comunal de {c}", "Camp de Futbol de {c}", "Estadi {p}", "Camp {f}"],
    features: ["Prada de Moles", "Aixovall", "Borda Mateu", "Valira", "Pradó", "Font Negre"],
    ind: "es"
  }
});

/* ---------- San Marino (Italian name pool) ---------- */
addNation("sm", {
  nationality: { name: "San Marino", adj: "Sammarinese", pool: "it" },
  de: ["San Marino", "San-marinesisch"], nl: ["San Marino", "San Marinees"],
  conf: "UEFA",
  major: false,
  nt: 35,
  guest: 22,
  foreign: { it: 6, ar: 1, br: 1, al: 1, ro: 1, uy: 1 },
  flag: '<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#5eb6e4"/><path d="M13 7h4v4.5c0 1.4-1 2.3-2 2.7-1-.4-2-1.3-2-2.7z" fill="#5eb6e4" stroke="#c9a33a" stroke-width=".4"/><path d="M13.8 9.6h.6v-1h.3v1h.6V8.2h.4v1.4h.6v-1h.3v1h.6v1.6h-3.4z" fill="#fff"/>',
  block: ["SS Murata", "SC Faetano", "FC Domagnano", "SP Cailungo", "FC Fiorentino", "Folgore Falciano", "SS Folgore Falciano", "Juvenes Dogana", "AC Juvenes/Dogana", "Libertas Borgo Maggiore", "AC Libertas", "Tre Fiori Fiorentino", "SP Tre Fiori", "Virtus Acquaviva", "SS Virtus", "Cosmos Serravalle", "SS Cosmos", "Pennarossa Chiesanuova", "SS Pennarossa", "SP Tre Penne", "SP La Fiorita", "SS San Giovanni", "Victor San Marino"],
  nation: {
    name: "San Marino", lang: "it", strength: 22,
    paper: "Il Corriere del Titano", cupName: "Coppa Titano",
    groups: {
      "Nord": ["Serravalle", "Dogana", "Borgo Maggiore", "Domagnano", "Falciano", "Cailungo", "Fiorina", "Gualdicciolo", "Acquaviva"],
      "Sud": ["Città di San Marino", "Fiorentino", "Faetano", "Chiesanuova", "Montegiardino", "Murata", "Ventoso", "Rovereta"]
    },
    tiers: [ { name: "Campionato Sammarinese", size: 12, rep: 22 }, { name: "Serie B Sammarinese", size: 10, rep: 15 } ],
    patterns: ["SS {c}", "SP {c}", "AC {c}", "FC {c}", "SC {c}", "Polisportiva {c}", "Juvenes {c}", "Libertas {c}", "Virtus {c}", "Folgore {c}", "Tre Fiori {c}", "Cosmos {c}", "Victor {c}", "Pennarossa {c}"],
    yearSuffix: 0,
    stadiums: ["Stadio di {c}", "Campo Sportivo di {c}", "Stadio {p}", "Campo {f}"],
    features: ["Titano", "Ausa", "Marano", "Montecchio", "Fonte dell'Ovo", "Le Ville"],
    ind: "it"
  }
});

/* ---------- Gibraltar (English name pool) ---------- */
addNation("gi", {
  nationality: { name: "Gibraltar", adj: "Gibraltarian", pool: "en" },
  de: ["Gibraltar", "Gibraltarisch"], nl: ["Gibraltar", "Gibraltarees"],
  conf: "UEFA",
  major: false,
  nt: 35,
  guest: 24,
  foreign: { es: 6, en: 4, pt: 2, ar: 1, ma: 1, it: 1, br: 1 },
  flag: '<rect width="30" height="13.33" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#da000c"/><path d="M10.5 12.5v-4h1.2v-1h1v1h1.6v-2h-.6v-1h1v.6h.6v-.6h.6v.6h.6v-.6h1v1h-.6v2h1.6v-1h1v1h1.2v4z" fill="#da000c"/><path d="M14.6 13.3h.8v3.2h.8v.6h-.8v.5h.8v.6h-1.6z" fill="#f8d80f"/>',
  block: ["Lincoln Red Imps", "Europa FC", "Europa Point FC", "Glacis United", "St Joseph's", "Lions Gibraltar", "Manchester 62", "Bruno's Magpies", "Mons Calpe", "College 1975", "Lynx FC", "Boca Gibraltar", "Red Imps", "Gibraltar United"],
  nation: {
    name: "Gibraltar", lang: "en", strength: 24,
    paper: "The Rock Football Gazette", cupName: "Rock Cup",
    groups: {
      "North": ["Glacis", "Laguna", "Varyl Begg", "Westside", "Catalan Bay", "Eastern Beach", "Harbour Views", "Montagu"],
      "South": ["Town Area", "Upper Town", "South District", "Rosia", "Europa Point", "Camp Bay", "Moorish Castle", "Alameda"]
    },
    tiers: [ { name: "Gibraltar Football League", size: 11, rep: 24 }, { name: "Gibraltar Intermediate League", size: 10, rep: 16 } ],
    patterns: ["{c} FC", "{c} United", "{c} Athletic", "{c} Lions", "{c} Rangers", "{c} Magpies", "{c} Imps", "{c} Stars", "{c} Wanderers", "{c} Hound Dogs", "{c} Celtic", "{c} 1975"],
    yearSuffix: 0,
    stadiums: ["{f} Ground", "{c} Ground", "{c} Sports Park", "{p} Stadium"],
    features: ["Victoria", "Europa Point", "Bayside", "Lathbury", "Devil's Tower", "Grand Battery"],
    ind: "en"
  }
});

