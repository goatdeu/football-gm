/* =====================================================================
   01c NATIONS batch C — Eastern Europe & former Soviet Union
   ru ua by ee lv lt ge am az kz il uz
   ===================================================================== */

addNation("ru", {
  nationality: { name: "Russia", adj: "Russian", pool: "ru" },
  pool: {
    first: ["Aleksandr","Dmitri","Sergei","Andrei","Aleksei","Maksim","Ivan","Artyom","Nikita","Mikhail","Daniil","Kirill","Yegor","Roman","Pavel","Vladimir","Denis","Ilya","Anton","Igor","Konstantin","Yuri","Oleg","Vladislav","Stanislav","Vyacheslav","Fyodor","Georgi","Matvei","Timur","Arseni","Gleb","Vadim","Viktor","Nikolai","Ruslan","Danila","Leonid","Valeri","Bogdan","Rodion","Zakhar"],
    last: ["Ivanov","Smirnov","Kuznetsov","Popov","Sokolov","Lebedev","Kozlov","Novikov","Morozov","Petrov","Volkov","Solovyov","Vasiliev","Zaitsev","Pavlov","Semyonov","Golubev","Vinogradov","Bogdanov","Vorobyov","Fyodorov","Mikhailov","Belyaev","Tarasov","Belov","Komarov","Orlov","Kiselyov","Makarov","Andreev","Kovalyov","Ilyin","Gusev","Titov","Kuzmin","Kudryavtsev","Baranov","Kulikov","Alekseev","Stepanov","Yakovlev","Sorokin","Sergeev","Romanov","Zakharov","Borisov","Korolyov","Gerasimov","Ponomaryov","Grigoriev","Lazarev","Yershov","Nikitin","Sobolev"],
    female: ["Anastasia","Maria","Daria","Anna","Yelena","Olga","Yekaterina","Natalia","Tatiana","Irina","Svetlana","Yulia","Ksenia","Polina","Alina","Viktoria","Sofia","Valeria","Kristina","Veronika","Margarita","Alyona","Elvira","Nadezhda"]
  },
  de: ["Russland", "Russisch"], nl: ["Rusland", "Russisch"],
  conf: "UEFA",
  major: true,
  nt: 76,
  guest: 66,
  foreign: { br: 4, rs: 3, by: 2, ar: 2, co: 2, ng: 2, ge: 2, ci: 1, hr: 1, uz: 1, am: 1, kz: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#0039a6"/><rect y="13.33" width="30" height="6.67" fill="#d52b1e"/>',
  block: ["Spartak Moscow","Dinamo Moscow","Lokomotiv Moscow","Torpedo Moscow","Zenit Saint Petersburg","Rotor Volgograd","Shinnik Yaroslavl","Fakel Voronezh","Baltika Kaliningrad","Dinamo Makhachkala","SKA Khabarovsk","Spartak Vladikavkaz","Metallurg Lipetsk","Volga Nizhny Novgorod","Tekstilshchik Ivanovo","Avangard Kursk","Dinamo Bryansk","Spartak Nalchik","Krylia Sovetov Samara","Akhmat Grozny","FK Krasnodar","FK Orenburg","FK Sochi","FK Ufa","FK Khimki","SKA Rostov-on-Don","Torpedo Nizhny Novgorod","Energiya Khabarovsk"],
  nation: {
    name: "Russia", lang: "en", strength: 66,
    paper: "Futbolny Vestnik", cupName: "Russian Cup",
    groups: {
      "Centre": ["Moscow","Nizhny Novgorod","Voronezh","Yaroslavl","Tula","Ryazan","Lipetsk","Tver","Kursk","Bryansk","Ivanovo","Belgorod","Vladimir","Kaluga","Khimki"],
      "North-West": ["Saint Petersburg","Kaliningrad","Murmansk","Arkhangelsk","Vologda","Pskov","Petrozavodsk","Veliky Novgorod","Cherepovets","Syktyvkar","Smolensk","Kostroma","Gatchina","Severodvinsk","Vyborg"],
      "South & Volga": ["Rostov-on-Don","Krasnodar","Volgograd","Samara","Kazan","Saratov","Sochi","Makhachkala","Grozny","Stavropol","Astrakhan","Vladikavkaz","Nalchik","Penza","Tolyatti"],
      "Urals & Siberia": ["Yekaterinburg","Novosibirsk","Omsk","Chelyabinsk","Ufa","Perm","Krasnoyarsk","Tyumen","Orenburg","Izhevsk","Barnaul","Irkutsk","Khabarovsk","Vladivostok","Tomsk"]
    },
    tiers: [ { name: "Premier Liga", size: 16, rep: 66 }, { name: "Pervaya Liga", size: 18, rep: 52 }, { name: "Vtoraya Liga", size: 14, rep: 38, regional: true, promo: 1 } ],
    patterns: ["FK {c}","Spartak {c}","Dinamo {c}","Lokomotiv {c}","Torpedo {c}","Zenit {c}","Rotor {c}","Shinnik {c}","Metallurg {c}","Avangard {c}","Fakel {c}","Tekstilshchik {c}","Volga {c}","Baltika {c}","Khimik {c}","SKA {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Arena","Tsentralny Stadion {c}","Stadion {p}","Stadion {f}","Stadion Trud {c}"],
    features: ["Volga","Neva","Don","Ural","Kama","Yenisei"],
    ind: "en"
  }
});

addNation("ua", {
  nationality: { name: "Ukraine", adj: "Ukrainian", pool: "ua" },
  pool: {
    first: ["Oleksandr","Andriy","Serhiy","Mykola","Volodymyr","Dmytro","Oleksiy","Yuriy","Vitaliy","Bohdan","Taras","Ihor","Roman","Maksym","Artem","Mykhailo","Vladyslav","Denys","Ruslan","Yevhen","Viktor","Anatoliy","Vasyl","Ivan","Petro","Ostap","Yaroslav","Danylo","Nazar","Heorhiy","Oleh","Valeriy","Illia","Kyrylo","Mykyta","Yehor","Stepan","Pavlo","Vadym","Matviy","Anton"],
    last: ["Kovalenko","Bondarenko","Tkachenko","Kravchenko","Melnyk","Boyko","Kovalchuk","Oliynyk","Shevchuk","Polishchuk","Lysenko","Marchenko","Moroz","Tkachuk","Savchenko","Rudenko","Petrenko","Klymenko","Pavlenko","Kozak","Ponomarenko","Sydorchuk","Hrytsenko","Vasylenko","Karpenko","Levchenko","Fedorenko","Honcharuk","Kuzmenko","Nazarenko","Prykhodko","Demchenko","Ostapenko","Herasymenko","Babych","Kostenko","Didenko","Maksymenko","Panchenko","Hnatyuk","Romanyuk","Andriyenko","Kushnir","Voloshyn","Hordiyenko","Semenyuk","Dmytruk","Lytvyn","Kyrychenko","Bilyk","Holub","Yurchenko","Martynyuk","Mazur","Pylypenko","Sushko"],
    female: ["Olena","Oksana","Iryna","Nataliya","Tetiana","Yuliya","Kateryna","Anastasiya","Mariya","Daryna","Sofiya","Viktoriya","Khrystyna","Solomiya","Halyna","Svitlana","Lyudmyla","Anna","Valeriya","Alina","Yana","Ulyana","Zlata","Oleksandra"]
  },
  de: ["Ukraine", "Ukrainisch"], nl: ["Oekraïne", "Oekraïens"],
  conf: "UEFA",
  major: true,
  nt: 76,
  guest: 58,
  foreign: { br: 4, ge: 2, ng: 2, by: 1, ci: 1, gh: 1, co: 1, ar: 1, rs: 1, pl: 1, md: 1, cz: 1 },
  flag: '<rect width="30" height="10" fill="#0057b7"/><rect y="10" width="30" height="10" fill="#ffd700"/>',
  block: ["Dynamo Kyiv","Shakhtar Donetsk","Metalist Kharkiv","Karpaty Lviv","Zorya Luhansk","Chornomorets Odesa","Metalurh Zaporizhzhia","Metalurh Donetsk","Arsenal Kyiv","Rukh Lviv","Nyva Ternopil","Nyva Vinnytsia","FC Dnipro","FC Oleksandriia","FC Lviv","FC Mariupol","Vorskla Poltava","Desna Chernihiv","Kryvbas Kryvyi Rih","Obolon Kyiv","Avanhard Kramatorsk","Hirnyk Kryvyi Rih","Polissia Zhytomyr","Kolos Kovalivka","Inhulets Petrove","Veres Rivne","Dynamo Kharkiv"],
  nation: {
    name: "Ukraine", lang: "en", strength: 58,
    paper: "Futbolnyi Visnyk", cupName: "Kubok Ukrainy",
    groups: {
      "Zakhid": ["Lviv","Vinnytsia","Khmelnytskyi","Chernivtsi","Rivne","Ivano-Frankivsk","Ternopil","Lutsk","Uzhhorod","Mukachevo","Kovel","Kolomyia","Drohobych","Kalush","Stryi","Kamianets-Podilskyi"],
      "Tsentr": ["Kyiv","Odesa","Mykolaiv","Poltava","Chernihiv","Cherkasy","Zhytomyr","Kropyvnytskyi","Kherson","Kremenchuk","Bila Tserkva","Brovary","Irpin","Uman","Oleksandriia","Izmail"],
      "Skhid": ["Kharkiv","Dnipro","Donetsk","Zaporizhzhia","Kryvyi Rih","Mariupol","Luhansk","Sumy","Kamianske","Kramatorsk","Nikopol","Pavlohrad","Melitopol","Berdiansk","Sloviansk","Horishni Plavni"]
    },
    tiers: [ { name: "Premier Liha", size: 16, rep: 58 }, { name: "Persha Liha", size: 16, rep: 45 }, { name: "Druha Liha", size: 14, rep: 32, regional: true, promo: 1 } ],
    patterns: ["FC {c}","Dynamo {c}","Shakhtar {c}","Metalist {c}","Karpaty {c}","Zorya {c}","Chornomorets {c}","Metalurh {c}","Arsenal {c}","Nyva {c}","Rukh {c}","Avanhard {c}","Hirnyk {c}","Lokomotyv {c}","Naftovyk {c}","Kolos {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Arena","Tsentralnyi Stadion {c}","Stadion {p}","Stadion {f}","Stadion Avanhard {c}"],
    features: ["Dnipro","Dnister","Karpaty","Buh","Desna"],
    ind: "en"
  }
});

addNation("by", {
  nationality: { name: "Belarus", adj: "Belarusian", pool: "by" },
  pool: {
    first: ["Aleksandr","Sergei","Dmitri","Pavel","Artem","Maksim","Ivan","Vitali","Yegor","Nikita","Denis","Vladislav","Kirill","Ilya","Andrei","Anton","Igor","Yuri","Mikhail","Stanislav","Valeri","Evgeni","Roman","Nikolai","Vadim","Gleb","Timofei","Daniil","Artur","Ruslan","Vasili","Yaroslav","Aleksei","Oleg","Viktor","Anatoli","Uladzislau","Mikita","Yauheni","Zakhar"],
    last: ["Kovalevich","Martynovich","Yablonsky","Putilo","Kiselevich","Gordeichuk","Bykov","Volodko","Yevseenko","Stasevich","Kendysh","Yarotsky","Pechenin","Sachivko","Kalachev","Nekhaichik","Drahun","Korytko","Kislyak","Zuev","Polyakov","Savitsky","Shitov","Matveichik","Plotnikov","Veretilo","Zhavnerchik","Bordachev","Filipenko","Kovalchuk","Klimovich","Lukashevich","Romanovich","Tishkevich","Ignatovich","Shimanovich","Antilevsky","Bogdanovich","Zhuk","Karpovich","Malyshko","Gromyko","Sokol","Pavlovets","Yanush","Kontsevoy","Ostrovsky","Grechko","Zayats","Sakovich"],
    female: ["Anastasia","Darya","Alena","Ekaterina","Yulia","Olga","Tatyana","Natalya","Svetlana","Kristina","Volha","Hanna","Maryia","Palina","Aliaksandra","Irina","Veronika","Valeryia","Anna","Elizaveta","Sofya","Viktoryia","Yana","Karina"]
  },
  de: ["Belarus", "Belarussisch"], nl: ["Wit-Rusland", "Wit-Russisch"],
  conf: "UEFA",
  major: false,
  nt: 56,
  guest: 40,
  foreign: { ru: 4, ua: 3, br: 2, ng: 2, rs: 1, ge: 1, gh: 1, lt: 1, ci: 1, am: 1 },
  flag: '<rect width="30" height="20" fill="#c8313e"/><rect y="13.33" width="30" height="6.67" fill="#4aa657"/><rect width="3.4" height="20" fill="#fff"/><path d="M1.7 1l1 2-1 2-1-2zM1.7 6l1 2-1 2-1-2zM1.7 11l1 2-1 2-1-2zM1.7 16l1 2-1 2-1-2z" fill="#c8313e"/>',
  block: ["Dinamo Minsk","Dinamo Brest","BATE Borisov","Shakhtyor Soligorsk","Neman Grodno","Naftan Novopolotsk","Slavia Mozyr","Dnepr Mogilev","Torpedo Zhodino","Belshina Bobruisk","FC Gomel","FC Minsk","FC Vitebsk","Torpedo Minsk","Energetik-BGU Minsk","FC Slutsk","FC Smorgon","Isloch Minsk"],
  nation: {
    name: "Belarus", lang: "en", strength: 40,
    paper: "Futbolnaya Hazeta", cupName: "Belarusian Cup",
    groups: {
      "Zakhad": ["Grodno","Brest","Baranovichi","Pinsk","Lida","Molodechno","Kobrin","Slonim","Volkovysk","Smorgon","Ivatsevichi"],
      "Tsentr": ["Minsk","Bobruisk","Borisov","Soligorsk","Slutsk","Zhodino","Dzerzhinsk","Osipovichi","Smolevichi","Maryina Gorka"],
      "Uskhod": ["Gomel","Mogilev","Vitebsk","Orsha","Mozyr","Novopolotsk","Polotsk","Zhlobin","Svetlogorsk","Rechitsa","Rogachev","Gorki"]
    },
    tiers: [ { name: "Vysshaya Liga", size: 16, rep: 40 }, { name: "Pershaya Liga", size: 16, rep: 30 }, { name: "Druhaya Liga", size: 14, rep: 21 } ],
    patterns: ["FC {c}","Dinamo {c}","Torpedo {c}","Neman {c}","Shakhtyor {c}","Naftan {c}","Slavia {c}","Dnepr {c}","Belshina {c}","Energetik {c}","Lokomotiv {c}","Khimik {c}","Granit {c}","Spartak {c}"],
    yearSuffix: 0,
    stadiums: ["Stadion {c}","Tsentralny Stadion {c}","Stadion {p}","Stadion {f}","{c} Arena"],
    features: ["Dnepr","Neman","Pripyat","Berezina","Dvina"],
    ind: "en"
  }
});

addNation("ee", {
  nationality: { name: "Estonia", adj: "Estonian", pool: "ee" },
  pool: {
    first: ["Martin","Karl","Rasmus","Kristjan","Mattias","Henri","Markus","Robin","Oliver","Siim","Andres","Mihkel","Rauno","Joonas","Kaspar","Erik","Tanel","Taavi","Märten","Sander","Ragnar","Indrek","Ott","Priit","Märt","Kert","Hannes","Gert","Tõnis","Kevin","Aleksander","Henrik","Mairo","Artur","Ilja","Nikita","Maksim","Daniil","Sergei","Vladislav","Kaarel","Joosep"],
    last: ["Tamm","Saar","Sepp","Mägi","Kask","Kukk","Rebane","Ilves","Pärn","Koppel","Lepik","Kuusk","Karu","Lõhmus","Raudsepp","Oja","Vaher","Kivi","Mets","Toom","Teder","Paju","Laur","Kallas","Luik","Ots","Kaasik","Põder","Uibo","Lill","Jõgi","Hein","Sild","Liiv","Mänd","Kruus","Org","Jürgenson","Kuresoo","Puri","Unt","Pikk","Sooäär","Tšernõšov","Ivanov","Kulinitš","Morozov","Sorokin","Kuznetsov","Mošnikov"],
    female: ["Maria","Liis","Kristiina","Mari","Anna","Laura","Kätlin","Triin","Getter","Kadri","Merilin","Helen","Kertu","Grete","Eliis","Karoliina","Sandra","Anastassia","Viktoria","Elisabeth","Hanna","Mirjam","Marleen","Signe"]
  },
  de: ["Estland", "Estnisch"], nl: ["Estland", "Estisch"],
  conf: "UEFA",
  major: false,
  nt: 46,
  guest: 32,
  foreign: { ru: 3, ua: 2, lv: 2, fi: 2, br: 1, ng: 1, lt: 1, by: 1, gh: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#0072ce"/><rect y="6.67" width="30" height="6.67" fill="#000"/>',
  block: ["FC Flora Tallinn","Flora Tallinn","FCI Levadia Tallinn","Levadia Tallinn","Nõmme Kalju","Kalju Tallinn","Tallinn Kalev","Trans Narva","JK Narva Trans","Pärnu Vaprus","Viljandi Tulevik","Tartu Tammeka","JK Tammeka Tartu","Paide Linnameeskond","FC Kuressaare","Tallinn Legion","Tallinna Kalev"],
  nation: {
    name: "Estonia", lang: "en", strength: 32,
    paper: "Jalgpalli Leht", cupName: "Eesti Karikas",
    groups: {
      "Põhja": ["Tallinn","Narva","Kohtla-Järve","Maardu","Rakvere","Sillamäe","Jõhvi","Haapsalu","Keila","Paide","Saue","Rapla","Tapa"],
      "Lõuna": ["Tartu","Pärnu","Viljandi","Kuressaare","Valga","Võru","Elva","Põlva","Türi","Jõgeva","Otepää"]
    },
    tiers: [ { name: "Meistriliiga", size: 10, rep: 32 }, { name: "Esiliiga", size: 10, rep: 24 }, { name: "Esiliiga B", size: 10, rep: 17 } ],
    patterns: ["{c} JK","FC {c}","JK {c}","{c} Kalev","Kalju {c}","{c} Tulevik","{c} Vaprus","Trans {c}","{c} Linnameeskond","Levadia {c}","{c} SK","{c} Legion"],
    yearSuffix: 0,
    stadiums: ["{c} staadion","{c} Linnastaadion","{p} nimeline staadion","{f} staadion","{c} Arena"],
    features: ["Emajõe","Pirita","Toompea","Peipsi","Kalevi"],
    ind: "en"
  }
});

addNation("lv", {
  nationality: { name: "Latvia", adj: "Latvian", pool: "lv" },
  pool: {
    first: ["Jānis","Andris","Kristaps","Mārtiņš","Artūrs","Edgars","Roberts","Raivis","Dāvis","Gints","Kārlis","Aleksandrs","Vladislavs","Deniss","Antons","Ivans","Maksims","Vitālijs","Valērijs","Oļegs","Rihards","Dmitrijs","Aivars","Emīls","Gļebs","Eduards","Ritvars","Toms","Alvis","Ēriks","Normunds","Igors","Kaspars","Reinis","Krišjānis","Elvis","Daniels","Niks","Vadims","Raimonds","Pāvels"],
    last: ["Bērziņš","Kalniņš","Ozoliņš","Jansons","Ozols","Liepiņš","Krūmiņš","Balodis","Eglītis","Zariņš","Pētersons","Vītols","Kļaviņš","Kārkliņš","Vanags","Lācis","Siliņš","Kazaks","Gailis","Freimanis","Zjuzins","Cigaņiks","Tarasovs","Gutkovskis","Uldriķis","Saveļjevs","Jaunzems","Tobers","Sorokins","Ivanovs","Kuzņecovs","Petrovs","Smirnovs","Vasiļjevs","Mihailovs","Grīnbergs","Rudzītis","Strautiņš","Žagars","Purmalis","Dambis","Lapsa","Avotiņš","Krastiņš","Āboliņš","Kalējs","Sproģis","Ločmelis","Vilks","Riekstiņš"],
    female: ["Anna","Laura","Elīna","Kristīne","Līga","Ilze","Inese","Sanita","Dace","Agnese","Marta","Katrīna","Evelīna","Sintija","Alise","Annija","Paula","Diāna","Anastasija","Viktorija","Olga","Jeļena","Madara","Rūta"]
  },
  de: ["Lettland", "Lettisch"], nl: ["Letland", "Lets"],
  conf: "UEFA",
  major: false,
  nt: 48,
  guest: 34,
  foreign: { ru: 3, ua: 2, lt: 2, ee: 2, br: 2, ng: 1, by: 1, gh: 1, rs: 1, ci: 1 },
  flag: '<rect width="30" height="20" fill="#9e3039"/><rect y="8" width="30" height="4" fill="#fff"/>',
  block: ["Skonto Rīga","Daugava Daugavpils","Daugava Rīga","Spartaks Jūrmala","Metalurgs Liepāja","FK Liepāja","FK Ventspils","FK Jelgava","Valmiera FK","FK Valmiera","Rīgas FS","FS Rīga","Auda Ķekava","Super Nova Rīga","FK Tukums","Dinamo Rīga"],
  nation: {
    name: "Latvia", lang: "en", strength: 34,
    paper: "Futbola Ziņas", cupName: "Latvijas Kauss",
    groups: {
      "Vidzeme un Latgale": ["Rīga","Daugavpils","Rēzekne","Valmiera","Jūrmala","Ogre","Salaspils","Cēsis","Jēkabpils","Sigulda","Smiltene","Valka","Ludza","Preiļi","Gulbene","Krāslava"],
      "Kurzeme un Zemgale": ["Liepāja","Jelgava","Ventspils","Tukums","Dobele","Kuldīga","Bauska","Talsi","Saldus","Aizkraukle","Olaine","Auce"]
    },
    tiers: [ { name: "Virslīga", size: 10, rep: 34 }, { name: "1. līga", size: 14, rep: 25 }, { name: "2. līga", size: 10, rep: 17, regional: true, promo: 1 } ],
    patterns: ["FK {c}","{c} FK","FS {c}","SK {c}","Daugava {c}","Spartaks {c}","Dinamo {c}","Metalurgs {c}","Auda {c}","{c} United","Progress {c}","Olimps {c}"],
    yearSuffix: 0,
    stadiums: ["{c} stadions","{c} pilsētas stadions","{p} stadions","{f} stadions","{c} Arēna"],
    features: ["Daugava","Gauja","Venta","Lielupe"],
    ind: "en"
  }
});

addNation("lt", {
  nationality: { name: "Lithuania", adj: "Lithuanian", pool: "lt" },
  pool: {
    first: ["Tomas","Mantas","Lukas","Matas","Paulius","Justas","Darius","Deividas","Donatas","Edgaras","Gediminas","Giedrius","Arvydas","Vytautas","Andrius","Marius","Linas","Rokas","Karolis","Nojus","Dovydas","Ignas","Žygimantas","Arnas","Domantas","Vilius","Artūras","Kęstutis","Saulius","Ernestas","Gytis","Laurynas","Modestas","Eimantas","Titas","Kipras","Aurimas","Simonas","Rimantas","Algirdas","Ovidijus","Faustas"],
    last: ["Kazlauskas","Jankauskas","Petrauskas","Stankevičius","Vasiliauskas","Žukauskas","Butkus","Paulauskas","Urbonas","Kavaliauskas","Baranauskas","Pocius","Navickas","Sakalauskas","Rimkus","Mockus","Kairys","Žilinskas","Lukoševičius","Mažeika","Šimkus","Ramanauskas","Grigas","Gudelis","Vaitkus","Adomaitis","Jonaitis","Norkus","Bagdonas","Malinauskas","Girdvainis","Slivka","Kuklys","Megelaitis","Novikovas","Matulevičius","Dapkus","Utkus","Vėževičius","Laukžemis","Golubickas","Šešplaukis","Antanaitis","Jasaitis","Valskis","Paplauskas","Dambrauskas","Zubas","Sirgedas","Gaigalas"],
    female: ["Gabija","Austėja","Ugnė","Emilija","Kamilė","Rugilė","Gabrielė","Ieva","Monika","Indrė","Greta","Rūta","Simona","Aistė","Eglė","Viktorija","Agnė","Justina","Karolina","Lina","Miglė","Goda","Urtė","Vaiva"]
  },
  de: ["Litauen", "Litauisch"], nl: ["Litouwen", "Litouws"],
  conf: "UEFA",
  major: false,
  nt: 50,
  guest: 34,
  foreign: { br: 2, ua: 2, lv: 2, by: 2, pl: 2, ru: 1, ee: 1, ng: 1, gh: 1, rs: 1, es: 1 },
  flag: '<rect width="30" height="6.67" fill="#fdb913"/><rect y="6.67" width="30" height="6.67" fill="#006a44"/><rect y="13.33" width="30" height="6.67" fill="#c1272d"/>',
  block: ["Žalgiris Vilnius","Žalgiris Kaunas","Kauno Žalgiris","Sūduva Marijampolė","Ekranas Panevėžys","Atlantas Klaipėda","Banga Gargždai","Dainava Alytus","Nevėžis Kėdainiai","FK Panevėžys","FA Šiauliai","FK Šiauliai","Tauras Tauragė","Džiugas Telšiai","Riteriai Vilnius","Hegelmann Kaunas","Kražantė Kelmė"],
  nation: {
    name: "Lithuania", lang: "en", strength: 34,
    paper: "Futbolo Žinios", cupName: "LFF taurė",
    groups: {
      "Rytai": ["Vilnius","Kaunas","Panevėžys","Alytus","Jonava","Utena","Kėdainiai","Marijampolė","Ukmergė","Visaginas","Elektrėnai","Prienai","Kaišiadorys","Trakai"],
      "Vakarai": ["Klaipėda","Šiauliai","Mažeikiai","Telšiai","Tauragė","Palanga","Plungė","Kretinga","Radviliškis","Gargždai","Šilutė","Jurbarkas","Akmenė"]
    },
    tiers: [ { name: "A lyga", size: 10, rep: 34 }, { name: "Pirma lyga", size: 16, rep: 24 }, { name: "Antra lyga", size: 14, rep: 16 } ],
    patterns: ["FK {c}","{c} FK","FA {c}","Žalgiris {c}","Sūduva {c}","Ekranas {c}","Atlantas {c}","Banga {c}","Dainava {c}","Nevėžis {c}","Kražantė {c}","Tauras {c}"],
    yearSuffix: 0,
    stadiums: ["{c} stadionas","{c} centrinis stadionas","{p} stadionas","{f} stadionas","{c} Arena"],
    features: ["Nemuno","Neries","Nevėžio","Šventosios"],
    ind: "en"
  }
});

addNation("ge", {
  nationality: { name: "Georgia", adj: "Georgian", pool: "ge" },
  pool: {
    first: ["Giorgi","Levan","Davit","Nika","Luka","Saba","Lasha","Otar","Zurab","Irakli","Giga","Beka","Vakhtang","Tornike","Nikoloz","Guram","Jaba","Mate","Budu","Anzor","Shota","Revaz","Merab","Tamaz","Lado","Sandro","Temur","Gocha","Akaki","Valiko","Mikheil","Aleksandre","Dachi","Gela","Zviad","Kakha","Archil","Ilia","Badri","Vato","Rati","Data"],
    last: ["Beridze","Kapanadze","Gelashvili","Maisuradze","Giorgadze","Lomidze","Tsiklauri","Bolkvadze","Nozadze","Khutsishvili","Mikadze","Abuladze","Tabatadze","Chikhladze","Kvirikashvili","Gogichaishvili","Kvaratskhelia","Kakabadze","Kashia","Lobjanidze","Kiteishvili","Davitashvili","Shengelia","Tsitaishvili","Zivzivadze","Kvekveskiri","Dvali","Gvelesiani","Lochoshvili","Mekvabishvili","Chakvetadze","Kiknadze","Mchedlidze","Okriashvili","Kankava","Ananidze","Qazaishvili","Jigauri","Kobakhidze","Dvalishvili","Arabidze","Papunashvili","Gugeshashvili","Tevzadze","Sikharulidze","Javakhishvili","Chachua","Jikia","Gamkrelidze","Basilashvili"],
    female: ["Nino","Mariam","Ana","Tamar","Natia","Salome","Ketevan","Elene","Nana","Eka","Sopio","Lika","Teona","Maia","Tekla","Nini","Keti","Lela","Medea","Manana","Tamta","Gvantsa","Khatia","Nato"]
  },
  de: ["Georgien", "Georgisch"], nl: ["Georgië", "Georgisch"],
  conf: "UEFA",
  major: false,
  nt: 66,
  guest: 40,
  foreign: { br: 2, ua: 2, ng: 2, ru: 1, am: 1, az: 1, ci: 1, rs: 1, gh: 1, sn: 1, fr: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect x="13" width="4" height="20" fill="#ff0000"/><rect y="8" width="30" height="4" fill="#ff0000"/><path d="M6 2.2h1v1.3h1.3v1H7v1.3H6V4.5H4.7v-1H6zM23 2.2h1v1.3h1.3v1H24v1.3h-1V4.5h-1.3v-1H23zM6 14.2h1v1.3h1.3v1H7v1.3H6v-1.3H4.7v-1H6zM23 14.2h1v1.3h1.3v1H24v1.3h-1v-1.3h-1.3v-1H23z" fill="#ff0000"/>',
  block: ["Dinamo Tbilisi","Dinamo Batumi","Torpedo Kutaisi","Lokomotivi Tbilisi","Dila Gori","Samgurali Tskaltubo","Metalurgi Rustavi","Sioni Bolnisi","Shukura Kobuleti","Kolkheti Poti","Merani Tbilisi","Merani Martvili","Spartaki Tskhinvali","FC Zugdidi","FC Samtredia","FC Telavi","Iberia Tbilisi","Saburtalo Tbilisi","FC Gagra"],
  nation: {
    name: "Georgia", lang: "en", strength: 40,
    paper: "Pekhburtis Matsne", cupName: "David Kipiani Cup",
    groups: {
      "Dasavleti": ["Kutaisi","Batumi","Zugdidi","Poti","Samtredia","Senaki","Zestaponi","Ozurgeti","Chiatura","Tkibuli","Kobuleti","Sachkhere","Tskaltubo","Khoni"],
      "Aghmosavleti": ["Tbilisi","Rustavi","Gori","Telavi","Marneuli","Akhaltsikhe","Khashuri","Mtskheta","Gardabani","Sagarejo","Borjomi","Kaspi"]
    },
    tiers: [ { name: "Erovnuli Liga", size: 10, rep: 40 }, { name: "Erovnuli Liga 2", size: 10, rep: 30 }, { name: "Liga 3", size: 16, rep: 21 } ],
    patterns: ["FC {c}","Dinamo {c}","Torpedo {c}","Lokomotivi {c}","Merani {c}","Samgurali {c}","Dila {c}","Spartaki {c}","Metalurgi {c}","Sioni {c}","Shukura {c}","Kolkheti {c}","Iberia {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Arena","{c} Central Stadium","{p} Stadium","{f} Stadium","Stadioni {c}"],
    features: ["Mtkvari","Rioni","Kazbegi","Narikala"],
    ind: "en"
  }
});

addNation("am", {
  nationality: { name: "Armenia", adj: "Armenian", pool: "am" },
  pool: {
    first: ["Aram","Armen","Arman","Artur","Davit","Gor","Hovhannes","Karen","Levon","Narek","Tigran","Vahe","Varazdat","Gevorg","Edgar","Erik","Hayk","Grigor","Sargis","Arsen","Arayik","Artak","Ruben","Samvel","Vardan","Zaven","Suren","Hrayr","Norayr","Kamo","Sevak","Ashot","Taron","Vigen","Gagik","Robert","Arshak","Mher","Vazgen","Khoren"],
    last: ["Hovhannisyan","Grigoryan","Harutyunyan","Sargsyan","Khachatryan","Petrosyan","Hakobyan","Vardanyan","Gevorgyan","Karapetyan","Avetisyan","Ghazaryan","Mkrtchyan","Martirosyan","Poghosyan","Hambardzumyan","Galstyan","Manukyan","Asatryan","Davtyan","Arakelyan","Muradyan","Mnatsakanyan","Babayan","Yeghiazaryan","Aleksanyan","Tadevosyan","Movsisyan","Ghukasyan","Zakaryan","Barseghyan","Simonyan","Mirzoyan","Avagyan","Badalyan","Melkonyan","Arzumanyan","Torosyan","Adamyan","Stepanyan","Baghdasaryan","Abrahamyan","Ohanyan","Sahakyan","Navasardyan","Kirakosyan","Shahinyan","Voskanyan","Yedigaryan","Hakhnazaryan"],
    female: ["Anna","Mariam","Ani","Lilit","Nare","Gayane","Arpine","Narine","Lusine","Anahit","Hasmik","Tatevik","Sona","Mane","Elen","Milena","Siranush","Armine","Astghik","Nune","Karine","Shushan","Seda","Inessa"]
  },
  de: ["Armenien", "Armenisch"], nl: ["Armenië", "Armeens"],
  conf: "UEFA",
  major: false,
  nt: 54,
  guest: 34,
  foreign: { ru: 3, br: 2, ua: 2, ng: 2, ge: 1, ci: 1, gh: 1, rs: 1, ar: 1, co: 1 },
  flag: '<rect width="30" height="6.67" fill="#d90012"/><rect y="6.67" width="30" height="6.67" fill="#0033a0"/><rect y="13.33" width="30" height="6.67" fill="#f2a800"/>',
  block: ["Ararat Yerevan","Pyunik Yerevan","Shirak Gyumri","Banants Yerevan","Alashkert Yerevan","Alashkert Martuni","Urartu Yerevan","Gandzasar Kapan","Lori Vanadzor","Mika Ashtarak","Van Charentsavan","Kotayk Abovyan","FC Yerevan","FC Noah","Ararat-Armenia","FC Ararat-Armenia","West Armenia Yerevan"],
  nation: {
    name: "Armenia", lang: "en", strength: 34,
    paper: "Futboli Lraber", cupName: "Armenian Cup",
    groups: {
      "Hyusis": ["Yerevan","Gyumri","Vanadzor","Abovyan","Hrazdan","Ijevan","Gavar","Charentsavan","Sevan","Spitak","Dilijan","Alaverdi","Stepanavan","Artik"],
      "Harav": ["Vagharshapat","Kapan","Armavir","Artashat","Goris","Ararat","Masis","Ashtarak","Sisian","Vedi","Meghri"]
    },
    tiers: [ { name: "Armenian Premier League", size: 10, rep: 34 }, { name: "Armenian First League", size: 12, rep: 22 } ],
    patterns: ["FC {c}","Ararat {c}","Shirak {c}","Pyunik {c}","Banants {c}","Alashkert {c}","Gandzasar {c}","Lori {c}","Mika {c}","Urartu {c}","Van {c}","Kotayk {c}","Spartak {c}","Zvartnots {c}"],
    yearSuffix: 0,
    stadiums: ["{c} City Stadium","{c} Republican Stadium","{p} Stadium","{f} Stadium","{c} Arena"],
    features: ["Ararat","Hrazdan","Sevan","Aragats"],
    ind: "en"
  }
});

addNation("az", {
  nationality: { name: "Azerbaijan", adj: "Azerbaijani", pool: "az" },
  pool: {
    first: ["Rəşad","Elvin","Emin","Mahir","Ramil","Tural","Cavid","Orxan","Elnur","Namiq","Qara","Ruslan","Bəhlul","Vüqar","Bədavi","Anar","Rüfət","Şəhriyar","Əli","Murad","İsmayıl","Toral","Elşən","Kamran","Fərid","Nicat","Hüseyn","Rəhman","Samir","İlkin","Ayxan","Mustafa","Emil","Afran","Ramin","Tərlan","Rauf","Zaur","Aqil","Ülvi","Ceyhun"],
    last: ["Məmmədov","Əliyev","Hüseynov","Həsənov","Quliyev","İsmayılov","Abbasov","Rəhimov","Nəbiyev","Cəfərov","Kərimov","Sadıqov","Bayramov","Qurbanov","Nəsirov","Mustafayev","Ağayev","Hacıyev","Rzayev","Səfərov","Musayev","Əhmədov","Babayev","Zeynalov","Qasımov","Şükürov","Salahlı","Dadaşov","Paşayev","Hümbətov","Mahmudov","Bağırov","Allahverdiyev","İbrahimli","Novruzov","Rüstəmov","Vəliyev","Xəlilov","Orucov","Sultanov","Əsgərov","Heydərov","Nağıyev","Cəlilov","Seyidov","Əzizov","Məlikov","Yusifov","Qarayev","Hacızadə"],
    female: ["Aysel","Leyla","Günay","Nərmin","Aynur","Səbinə","Fidan","Lalə","Nigar","Gülnar","Aytən","Ülviyyə","Sevinc","Könül","Zəhra","Nərgiz","Aidə","Xədicə","Fatimə","Rəna","Türkan","Elmira","Şəbnəm","Günel"]
  },
  de: ["Aserbaidschan", "Aserbaidschanisch"], nl: ["Azerbeidzjan", "Azerbeidzjaans"],
  conf: "UEFA",
  major: false,
  nt: 52,
  guest: 40,
  foreign: { br: 3, tr: 3, ge: 2, ng: 2, ua: 1, ru: 1, ci: 1, rs: 1, ma: 1, es: 1, pt: 1 },
  flag: '<rect width="30" height="6.67" fill="#00b5e2"/><rect y="6.67" width="30" height="6.67" fill="#ef3340"/><rect y="13.33" width="30" height="6.67" fill="#509e2f"/><circle cx="14.4" cy="10" r="2.5" fill="#fff"/><circle cx="15.05" cy="10" r="2.05" fill="#ef3340"/><polygon points="17.70,8.85 17.89,9.54 18.51,9.19 18.16,9.81 18.85,10.00 18.16,10.19 18.51,10.81 17.89,10.46 17.70,11.15 17.51,10.46 16.89,10.81 17.24,10.19 16.55,10.00 17.24,9.81 16.89,9.19 17.51,9.54" fill="#fff"/>',
  block: ["Neftçi Bakı","Neftçi Baku","Qarabağ Ağdam","FK Qarabağ","Kəpəz Gəncə","Xəzər Lənkəran","Turan Tovuz","Simurq Zaqatala","Energetik Mingəçevir","FK Sumqayıt","FK Qəbələ","FK Zirə","Araz Naxçıvan","FK Şamaxı","FK Bakı","Inter Bakı","Səbail Bakı","FK Kəpəz"],
  nation: {
    name: "Azerbaijan", lang: "en", strength: 40,
    paper: "Futbol Xəbərləri", cupName: "Azərbaycan Kuboku",
    groups: {
      "Abşeron": ["Bakı","Sumqayıt","Xırdalan","Sabunçu","Mərdəkan","Buzovna","Zirə","Qaradağ"],
      "Regionlar": ["Gəncə","Mingəçevir","Lənkəran","Şəki","Şirvan","Naxçıvan","Yevlax","Qəbələ","Quba","Şamaxı","Zaqatala","Masallı","İmişli","Göyçay","Sabirabad"]
    },
    tiers: [ { name: "Premyer Liqa", size: 10, rep: 40 }, { name: "Birinci Liqa", size: 12, rep: 28 } ],
    patterns: ["FK {c}","{c} FK","Neftçi {c}","Kəpəz {c}","Turan {c}","Simurq {c}","Xəzər {c}","Energetik {c}","Araz {c}","Olimpik {c}","Şahdağ {c}","Dinamo {c}"],
    yearSuffix: 0,
    stadiums: ["{c} şəhər stadionu","{c} Olimpiya Stadionu","{p} adına stadion","{f} Stadionu","{c} Arena"],
    features: ["Xəzər","Kür","Abşeron","Şahdağ"],
    ind: "en"
  }
});

addNation("kz", {
  nationality: { name: "Kazakhstan", adj: "Kazakh", pool: "kz" },
  pool: {
    first: ["Nurlan","Yerlan","Askhat","Baurzhan","Dauren","Aibol","Azamat","Islambek","Arman","Bekzat","Damir","Timur","Ruslan","Marat","Serikzhan","Yerkebulan","Abzal","Didar","Galymzhan","Kuanysh","Maksat","Nursultan","Olzhas","Samat","Sanzhar","Temirlan","Zhaslan","Aslan","Alibek","Abylaikhan","Nurbol","Dastan","Daniyar","Yerzhan","Madi","Rauan","Aidos","Yeldos","Sergei","Dmitriy","Aleksandr","Vladislav"],
    last: ["Abdrakhmanov","Akhmetov","Baizhanov","Bekov","Dzhaksybekov","Kenzhebekov","Kuat","Mukhtarov","Nurgaliyev","Omarov","Seitkali","Suyumbayev","Tagybergen","Valiullin","Yerlanov","Zhakupov","Zhumabekov","Zhunusov","Abiken","Aimbetov","Alip","Amanov","Baimukhanov","Beisebekov","Dosmagambetov","Gabbasov","Ibrayev","Iskakov","Kairov","Kasymov","Kuantayev","Mukanov","Nusserbayev","Orazov","Rakhimov","Sadykov","Sarsenbayev","Tazhimbetov","Tolebayev","Tursunov","Utegenov","Yessimov","Zhaksylykov","Zhanysbayev","Bystrov","Pokatilov","Logvinenko","Kuznetsov","Marochkin","Karpovich"],
    female: ["Aigerim","Aruzhan","Dana","Aizhan","Madina","Asel","Dinara","Saule","Gulnara","Kamila","Zhanna","Aliya","Akbota","Togzhan","Ainur","Balnur","Karina","Svetlana","Yekaterina","Anastasia","Zarina","Moldir","Ayana","Inkar"]
  },
  de: ["Kasachstan", "Kasachisch"], nl: ["Kazachstan", "Kazachs"],
  conf: "UEFA",
  major: false,
  nt: 54,
  guest: 44,
  foreign: { ru: 4, br: 2, ua: 2, by: 2, rs: 2, ge: 1, uz: 1, ng: 1, gh: 1, ci: 1, hr: 1, ar: 1 },
  flag: '<rect width="30" height="20" fill="#00afca"/><circle cx="15" cy="8.3" r="3.6" fill="none" stroke="#fec50c" stroke-width="0.8" stroke-dasharray="0.5 0.6"/><circle cx="15" cy="8.3" r="2.6" fill="#fec50c"/><path d="M9.6 12.6c2.1.2 3.8.9 5.4 1.9 1.6-1 3.3-1.7 5.4-1.9-1.4 1.4-3.2 2.3-5.4 2.9-2.2-.6-4-1.5-5.4-2.9z" fill="#fec50c"/><path d="M2.6 1l.9 1.5-.9 1.5-.9-1.5zM2.6 5l.9 1.5-.9 1.5-.9-1.5zM2.6 9l.9 1.5-.9 1.5-.9-1.5zM2.6 13l.9 1.5-.9 1.5-.9-1.5zM2.6 17l.9 1.5-.9 1.5-.9-1.5z" fill="#fec50c"/>',
  block: ["Kairat Almaty","FC Astana","Tobol Kostanay","Irtysh Pavlodar","Shakhter Karaganda","Ordabasy Shymkent","FC Aktobe","Zhetysu Taldykorgan","Kaisar Kyzylorda","Okzhetpes Kokshetau","Vostok Oskemen","Akzhayik Oral","Yelimay Semey","Kyzylzhar Petropavl","FC Atyrau","FC Taraz","Zhenis Astana","FC Turan","Ulytau Zhezkazgan","FC Ekibastuz","Spartak Semey"],
  nation: {
    name: "Kazakhstan", lang: "en", strength: 44,
    paper: "Futbol Zhanalyktary", cupName: "Kazakhstan Cup",
    groups: {
      "North-East": ["Astana","Karaganda","Pavlodar","Oskemen","Semey","Kostanay","Petropavl","Kokshetau","Temirtau","Ekibastuz","Rudny","Zhezkazgan","Balkhash","Satbayev","Stepnogorsk","Ridder","Shchuchinsk","Lisakovsk","Saran"],
      "South-West": ["Almaty","Shymkent","Aktobe","Taraz","Atyrau","Kyzylorda","Oral","Aktau","Turkistan","Taldykorgan","Zhanaozen","Konaev","Kaskelen","Talgar","Zhetisay","Kulsary","Khromtau","Kentau","Arys"]
    },
    tiers: [ { name: "Premier League", size: 14, rep: 44 }, { name: "First League", size: 16, rep: 32 }, { name: "Second League", size: 14, rep: 22, regional: true, promo: 1 } ],
    patterns: ["FC {c}","Kairat {c}","Tobol {c}","Irtysh {c}","Shakhter {c}","Ordabasy {c}","Zhetysu {c}","Kaisar {c}","Okzhetpes {c}","Vostok {c}","Akzhayik {c}","Yelimay {c}","Kyzylzhar {c}","Zhenis {c}","Spartak {c}","Ulytau {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Central Stadium","{c} Arena","{p} Stadium","{f} Stadium","Stadion {c}"],
    features: ["Esil","Irtysh","Alatau","Ili"],
    ind: "en"
  }
});

addNation("il", {
  nationality: { name: "Israel", adj: "Israeli", pool: "il" },
  pool: {
    first: ["Eran","Yossi","Omer","Dor","Itay","Liel","Shon","Dan","Tomer","Nir","Ohad","Gil","Yonatan","Idan","Amit","Roy","Ofir","Ben","Elad","Avi","Moshe","Yarden","Nadav","Ori","Lior","Matan","Shai","Tal","Yuval","Noam","Itamar","Raz","Ziv","Sagiv","Maor","Eyal","Guy","Alon","Ofek","Mahmoud","Mohammad","Ahmad","Bilal","Hatem"],
    last: ["Cohen","Levi","Mizrahi","Peretz","Biton","Dahan","Avraham","Friedman","Azoulay","Katz","Malka","Amar","Ohana","Gabay","Hadad","Shalom","Ben Haim","Ben Shimon","Golan","Revivo","Elbaz","Barda","Solomon","Glazer","Rosenthal","Weissman","Lavi","Kahlon","Shechter","Turgeman","Tibi","Yeini","Atar","Dasa","Gozlan","Saba","Hemed","Safouri","Haziza","Kanaan","Suissa","Ezra","Vaknin","Sharabi","Nachmias","Baruch","Tzedek","Goldberg","Elmaliach","Abu Fani","Dabbur","Ganem"],
    female: ["Noa","Shira","Maya","Yael","Tamar","Talia","Michal","Inbar","Hila","Adi","Gal","Neta","Ella","Roni","Avital","Sapir","Dana","Rotem","Moran","Shani","Keren","Liat","Orly","Lihi"]
  },
  de: ["Israel", "Israelisch"], nl: ["Israël", "Israëlisch"],
  conf: "UEFA",
  major: false,
  nt: 64,
  guest: 50,
  foreign: { ng: 2, br: 2, rs: 2, pt: 1, hr: 1, ci: 1, gh: 1, ua: 1, ge: 1, fr: 1, co: 1, sn: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect y="2" width="30" height="3" fill="#0038b8"/><rect y="15" width="30" height="3" fill="#0038b8"/><polygon points="15,6.4 18.12,11.8 11.88,11.8" fill="none" stroke="#0038b8" stroke-width="0.8"/><polygon points="15,13.6 18.12,8.2 11.88,8.2" fill="none" stroke="#0038b8" stroke-width="0.8"/>',
  block: ["Maccabi Tel Aviv","Hapoel Tel Aviv","Maccabi Haifa","Hapoel Haifa","Beitar Jerusalem","Hapoel Jerusalem","Hapoel Be'er Sheva","Maccabi Netanya","Maccabi Petah Tikva","Hapoel Petah Tikva","Bnei Sakhnin","Bnei Yehuda","Ironi Kiryat Shmona","Hapoel Ironi Kiryat Shmona","F.C. Ashdod","Hapoel Ra'anana","Hapoel Hadera","Sektzia Ness Ziona","Hapoel Ramat Gan","Maccabi Ahi Nazareth","Hapoel Ashkelon","Hapoel Rishon LeZion","Hapoel Kfar Saba","Beitar Tel Aviv","Maccabi Herzliya","Hapoel Nof HaGalil","Maccabi Bnei Reineh"],
  nation: {
    name: "Israel", lang: "en", strength: 50,
    paper: "Kaduregel Hayom", cupName: "Israel State Cup",
    groups: {
      "Tsafon": ["Haifa","Netanya","Hadera","Nazareth","Sakhnin","Kiryat Shmona","Tiberias","Afula","Nahariya","Acre","Karmiel","Umm al-Fahm","Tamra","Kiryat Ata","Kiryat Bialik","Kiryat Yam","Tira","Nesher","Ma'alot-Tarshiha","Nof HaGalil","Beit She'an"],
      "Darom": ["Tel Aviv","Jerusalem","Be'er Sheva","Petah Tikva","Rishon LeZion","Ashdod","Holon","Bnei Brak","Ramat Gan","Rehovot","Herzliya","Kfar Saba","Ra'anana","Ashkelon","Bat Yam","Ness Ziona","Kiryat Gat","Sderot","Dimona","Eilat","Ramla","Lod","Yavne"]
    },
    tiers: [ { name: "Ligat ha'Al", size: 14, rep: 50 }, { name: "Liga Leumit", size: 16, rep: 38 }, { name: "Liga Alef", size: 16, rep: 27, regional: true, promo: 1 } ],
    patterns: ["Maccabi {c}","Hapoel {c}","Beitar {c}","Bnei {c}","Ironi {c}","Sektzia {c}","F.C. {c}","Maccabi Ironi {c}","Hapoel Ironi {c}","Ihud Bnei {c}","Maccabi Ahi {c}","Beitar Ironi {c}","Agudat Sport {c}","Hapoel Bnei {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Stadium","{c} Municipal Stadium","{p} Stadium","{f} Stadium","{c} Arena"],
    features: ["Carmel","Yarkon","Kinneret","Negev","Galil"],
    ind: "en"
  }
});

addNation("uz", {
  nationality: { name: "Uzbekistan", adj: "Uzbek", pool: "uz" },
  pool: {
    first: ["Eldor","Jaloliddin","Otabek","Abbosbek","Oston","Khojiakbar","Jasur","Sardor","Dostonbek","Azizbek","Bobur","Sherzod","Odil","Ikromjon","Server","Timur","Islom","Ulugbek","Rustam","Farrukh","Akmal","Anvar","Nodir","Shokhrukh","Jamshid","Kamoliddin","Asilbek","Ruslan","Abdukodir","Umar","Bekhruz","Mukhammadali","Khusniddin","Dilshod","Javokhir","Davron","Ilkhom","Bakhodir","Alisher","Abror","Mirjalol","Zafar"],
    last: ["Abdullaev","Akhmedov","Alikulov","Ashurmatov","Bozorov","Davronov","Ergashev","Fayzullaev","Gafurov","Hamrobekov","Iskanderov","Jaloliddinov","Juraev","Karimov","Khamdamov","Kholmatov","Masharipov","Mirzaev","Mukhammadiev","Nasrullaev","Normatov","Nurmatov","Ochilov","Rakhimov","Rashidov","Saidov","Salomov","Sayfiev","Sharipov","Shukurov","Sultonov","Tukhtasinov","Turgunbaev","Umarov","Urinboev","Usmonov","Yuldoshev","Yusupov","Zokirov","Alijonov","Bakhromov","Ganiev","Ismoilov","Kobilov","Mamatov","Nematov","Qosimov","Rahmonov","Sobirov","Tursunov","Valiev","Kholiqov"],
    female: ["Dilnoza","Nilufar","Madina","Zarina","Gulnora","Shakhnoza","Malika","Kamila","Sevara","Nodira","Feruza","Diyora","Mokhira","Lola","Umida","Gulsanam","Nigora","Dilfuza","Sabina","Munisa","Shahzoda","Laylo","Mavluda","Iroda"]
  },
  de: ["Usbekistan", "Usbekisch"], nl: ["Oezbekistan", "Oezbeeks"],
  conf: "AFC",
  major: false,
  nt: 64,
  guest: 42,
  foreign: { ua: 2, rs: 2, ng: 2, br: 1, ru: 1, by: 1, kz: 1, ge: 1, ci: 1, hr: 1, me: 1, gh: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.4" fill="#0099b5"/><rect y="13.6" width="30" height="6.4" fill="#1eb53a"/><rect y="6.4" width="30" height="0.4" fill="#ce1126"/><rect y="13.2" width="30" height="0.4" fill="#ce1126"/><circle cx="5" cy="3.2" r="2.2" fill="#fff"/><circle cx="5.8" cy="3.2" r="2" fill="#0099b5"/><path d="M10.8 1.6H14.6M9.3 3.3H14.6M7.8 5H14.6" stroke="#fff" stroke-width="0.45" stroke-dasharray="0.45 1.05"/>',
  block: ["Pakhtakor Tashkent","Navbahor Namangan","Nasaf Qarshi","FC Nasaf","Bunyodkor Tashkent","Lokomotiv Tashkent","Neftchi Fergana","Metallurg Bekabad","Sogdiana Jizzakh","Dinamo Samarkand","Qizilqum Zarafshon","Mash'al Muborak","Surkhon Termez","FC Bukhara","FC Andijan","FC AGMK","AGMK Almalyk","Turon Yaypan","Dustlik Tashkent","FC Kokand 1912","Olympic Tashkent","FC Samarkand"],
  nation: {
    name: "Uzbekistan", lang: "en", strength: 42,
    paper: "Futbol Xabarlari", cupName: "Uzbekistan Cup",
    groups: {
      "Sharq": ["Tashkent","Namangan","Andijan","Fergana","Kokand","Margilan","Chirchiq","Almalyk","Angren","Bekabad","Gulistan","Chust","Asaka","Quvasoy","Yangiyer","Rishton"],
      "Gʻarb": ["Samarkand","Bukhara","Nukus","Qarshi","Termez","Jizzakh","Navoiy","Urgench","Shahrisabz","Denov","Zarafshon","Kattakurgan","Khiva","Kogon","Muborak","Kitob"]
    },
    tiers: [ { name: "Super League", size: 14, rep: 42 }, { name: "Pro League", size: 16, rep: 31 }, { name: "First League", size: 16, rep: 21 } ],
    patterns: ["FC {c}","Pakhtakor {c}","Navbahor {c}","Nasaf {c}","Bunyodkor {c}","Lokomotiv {c}","Neftchi {c}","Metallurg {c}","Sogdiana {c}","Dinamo {c}","Qizilqum {c}","Mash'al {c}","Surkhon {c}","Dustlik {c}","Turon {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Central Stadium","{c} Arena","{p} Stadium","{f} Stadium","Markaziy Stadion {c}"],
    features: ["Amu Darya","Syr Darya","Registon","Chimgan"],
    ind: "en"
  }
});

