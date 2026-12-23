/* =====================================================================
   01c NATIONS batch D — outside Europe (CONCACAF, CONMEBOL, CAF, AFC).
   ===================================================================== */

addNation("ca", {
  nationality: { name: "Canada", adj: "Canadian", pool: "ca" },
  pool: {
    first: ["Liam","Ethan","Noah","Jacob","Logan","Owen","Lucas","Nathan","Ryan","Tyler","Kyle","Cole","Mason","Dylan","Connor","Jordan","Brandon","Aidan","Tristan","Hunter","Mathieu","Jean-Philippe","Olivier","Félix","Gabriel","Samuel","Alexandre","Maxime","Étienne","Émile","Antoine","Xavier","Raphaël","Louis-Philippe","Marc-André","Zachary","Jayden","Malik","Ismaël","Theo"],
    last: ["Smith","Brown","Tremblay","Martin","Roy","Gagnon","Lee","Wilson","Johnson","MacDonald","Taylor","Campbell","Anderson","Côté","Bouchard","Gauthier","Morin","Lavoie","Fortin","Gagné","Ouellet","Pelletier","Bélanger","Lévesque","Bergeron","Leblanc","Paquette","Girard","Simard","Boucher","Caron","Beaulieu","Cloutier","Dubé","Poirier","Fraser","MacKenzie","Robertson","Stewart","Murray","Thompson","Clarke","Mitchell","Kennedy","Grant","Henry","Fisher","Sinclair","McLeod","Desrosiers"],
    female: ["Chloé","Émilie","Sarah","Jessie","Ashley","Kadeisha","Vanessa","Janine","Jordyn","Deanne","Évelyne","Gabrielle","Allysha","Adriana","Julia","Simone","Olivia","Cloé","Megan","Kailen","Shelina","Nichelle","Marie-Ève","Léa"]
  },
  de: ["Kanada", "Kanadisch"], nl: ["Canada", "Canadees"],
  conf: "CONCACAF",
  major: true,
  nt: 76,
  guest: 50,
  foreign: { us: 4, en: 3, mx: 2, fr: 2, co: 2, sc: 1, gh: 1, ng: 1, br: 1, jp: 1, ie: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#d52b1e"/><rect x="22.5" width="7.5" height="20" fill="#d52b1e"/><polygon fill="#d52b1e" points="15,3.5 16.2,5.8 17.4,5.2 17,8.6 18.8,6.8 19.2,8 21,7.6 20.4,9.6 21.4,10.2 18.2,12.8 18.6,14 15.4,13.6 15.4,16.5 14.6,16.5 14.6,13.6 11.4,14 11.8,12.8 8.6,10.2 9.6,9.6 9,7.6 10.8,8 11.2,6.8 13,8.6 12.6,5.2 13.8,5.8"/>',
  block: ["Toronto FC","CF Montréal","Montréal Impact","Vancouver Whitecaps","Vancouver FC","Halifax Wanderers","HFX Wanderers","Atlético Ottawa","Forge FC","Hamilton Forge","Cavalry FC","Calgary Cavalry","Pacific FC","Valour FC","Winnipeg Valour","York United","FC Edmonton","Edmonton FC","Ottawa Fury","Toronto Blizzard","Vancouver Royals"],
  nation: {
    name: "Canada", lang: "en", strength: 50,
    paper: "The Canadian Pitch", cupName: "Canadian Championship",
    groups: {
      "West": ["Vancouver","Calgary","Edmonton","Winnipeg","Surrey","Burnaby","Victoria","Saskatoon","Regina","Kelowna","Langley","Abbotsford","Coquitlam","Lethbridge","Red Deer","Nanaimo"],
      "Ontario": ["Toronto","Ottawa","Mississauga","Brampton","Hamilton","London","Markham","Vaughan","Kitchener","Windsor","Oakville","Burlington","Oshawa","Barrie","Guelph","Sudbury"],
      "Québec-Atlantic": ["Montréal","Québec","Laval","Gatineau","Longueuil","Sherbrooke","Halifax","Lévis","Trois-Rivières","Terrebonne","Saguenay","Moncton","St. John's","Saint John","Fredericton","Charlottetown"]
    },
    tiers: [ { name: "Canadian Premier League", size: 10, rep: 50 }, { name: "League1 Canada", size: 12, rep: 36, regional: true, promo: 1 } ],
    patterns: ["{c} FC","FC {c}","{c} United","{c} SC","{c} City","{c} Athletic","{c} Wanderers","{c} Rovers","{c} Impact","CS {c}","AS {c}","{c} Royals","{c} Strikers","{c} Blizzard"],
    yearSuffix: 0,
    stadiums: ["{c} Stadium","{p} Field","{c} Soccer Centre","{f} Park"],
    features: ["Lakeshore","Prairie","Maple","Harbour","Northern","Laurentian"],
    ind: "en"
  }
});

addNation("uy", {
  conf: "CONMEBOL",
  major: true,
  guest: 60,
  foreign: { ar: 5, br: 2, co: 2, py: 2, cl: 1, pe: 1, ec: 1, es: 1 },
  block: ["Club Atlético Peñarol","Club Nacional de Football","Nacional Montevideo","Peñarol Montevideo","Montevideo Wanderers","Racing Montevideo","Defensor Montevideo","Defensor Sporting","Progreso Montevideo","Club Atlético Progreso","Rampla Montevideo","Rampla Juniors","Fénix Montevideo","Central Montevideo","Central Español","Sud América Montevideo","Huracán Montevideo","Club Atlético Cerro","Juventud de Las Piedras","Plaza Colonia del Sacramento","Danubio Montevideo","Cerro Largo Melo","Deportivo Maldonado","Liverpool Montevideo"],
  nation: {
    name: "Uruguay", lang: "es", strength: 60,
    paper: "La Tribuna Celeste", cupName: "Copa AUF Uruguay",
    groups: {
      "Montevideo": ["Montevideo","Cerro","Malvín","Pocitos","Prado","Colón","La Teja","Carrasco","Sayago","Belvedere","Paso de la Arena","Jardines del Hipódromo"],
      "Interior": ["Salto","Ciudad de la Costa","Paysandú","Las Piedras","Rivera","Maldonado","Tacuarembó","Melo","Mercedes","Artigas","Minas","San José de Mayo","Durazno","Florida","Treinta y Tres","Rocha","Pando","Colonia del Sacramento","Fray Bentos","Canelones"]
    },
    tiers: [ { name: "Primera División", size: 16, rep: 60 }, { name: "Segunda División", size: 14, rep: 46 }, { name: "Primera División Amateur", size: 14, rep: 34 } ],
    patterns: ["Club Atlético {c}","{c} Wanderers","Racing {c}","Defensor {c}","Progreso {c}","Rampla {c}","Central {c}","Sud América {c}","Fénix {c}","Juventud de {c}","Deportivo {c}","{c} Fútbol Club","Plaza {c}","Huracán {c}"],
    yearSuffix: 0,
    stadiums: ["Estadio {c}","Parque {p}","Estadio {f}","Parque {c}"],
    features: ["Centenario","Charrúa","Artigas","Río de la Plata","Oriental"],
    ind: "es"
  }
});

addNation("sn", {
  conf: "CAF",
  major: false,
  guest: 40,
  foreign: { ci: 3, gh: 2, ng: 2, ma: 1, fr: 1, dz: 1 },
  block: ["ASC Jaraaf","Jaraaf Dakar","Génération Foot","Génération Foot Dakar","Teungueth Rufisque","Teungueth FC","Casa Sports","Casa Sports Ziguinchor","Linguère Saint-Louis","US Gorée","US Ouakam","AS Douanes","Douanes Dakar","AS Pikine","Stade de Mbour","Diambars","Sonacos Diourbel","Union Sportive Gorée"],
  nation: {
    name: "Senegal", lang: "fr", strength: 40,
    paper: "Le Lion Sportif", cupName: "Coupe du Sénégal",
    groups: {
      "Ouest": ["Dakar","Pikine","Guédiawaye","Rufisque","Thiès","Mbour","Tivaouane","Bargny","Joal-Fadiouth","Mékhé"],
      "Nord et Sud": ["Touba","Kaolack","Saint-Louis","Ziguinchor","Diourbel","Louga","Tambacounda","Kolda","Mbacké","Richard-Toll","Fatick","Kaffrine","Sédhiou","Linguère"]
    },
    tiers: [ { name: "Ligue 1", size: 14, rep: 40 }, { name: "Ligue 2", size: 14, rep: 30 } ],
    patterns: ["ASC {c}","US {c}","AS {c}","Jaraaf {c}","Génération Foot {c}","Teungueth {c}","Stade de {c}","Olympique de {c}","Linguère {c}","Union Sportive {c}","Sonacos {c}","Douanes {c}"],
    yearSuffix: 0,
    stadiums: ["Stade de {c}","Stade {p}","Stade Municipal de {c}","Stade {f}"],
    features: ["Léopold Senghor","Demba Diop","Lat Dior","Aline Sitoé"],
    ind: "fr"
  }
});

addNation("gh", {
  conf: "CAF",
  major: false,
  guest: 42,
  foreign: { ng: 3, ci: 3, sn: 2, ma: 1, dz: 1, za: 1 },
  block: ["Hearts of Oak","Accra Hearts","Asante Kotoko","Kumasi Kotoko","Great Olympics","Accra Olympics","Accra Great Olympics","Ebusua Dwarfs","Cape Coast Dwarfs","Sekondi Eleven Wise","Dreams FC","Medeama SC","Tamale City","Berekum Chelsea","Aduana Stars","Dormaa Ahenkro Stars","Bechem United","Obuasi Gold Stars","Ashanti Gold","Sekondi-Takoradi Mighty Jets","Tema Youth","Accra Lions","Legon Cities"],
  nation: {
    name: "Ghana", lang: "en", strength: 42,
    paper: "The Black Star Herald", cupName: "Ghana FA Cup",
    groups: {
      "Southern": ["Accra","Tema","Kasoa","Sekondi-Takoradi","Cape Coast","Koforidua","Winneba","Tarkwa","Nsawam","Ho","Madina","Aflao"],
      "Northern": ["Kumasi","Tamale","Obuasi","Sunyani","Techiman","Ejisu","Wa","Bolgatanga","Berekum","Nkawkaw","Dormaa Ahenkro","Konongo"]
    },
    tiers: [ { name: "Premier League", size: 18, rep: 42 }, { name: "Division One League", size: 16, rep: 30 } ],
    patterns: ["{c} Hearts","{c} Kotoko","{c} Olympics","{c} Dwarfs","{c} Stars","{c} United","{c} City","{c} Gold Stars","{c} Warriors","{c} Mighty Jets","{c} Royals","{c} Rangers","{c} Lions","{c} Youth"],
    yearSuffix: 0,
    stadiums: ["{c} Sports Stadium","{p} Park","{c} Stadium","{f} Park"],
    features: ["Baba Yara","Volta","Ashanti","Independence","Akwapim"],
    ind: "en"
  }
});

addNation("ci", {
  conf: "CAF",
  major: false,
  guest: 42,
  foreign: { gh: 3, sn: 2, ng: 2, fr: 1, ma: 1, dz: 1 },
  block: ["ASEC Abidjan","ASEC Mimosas","Africa Sports Abidjan","Africa Sports National","Stade d'Abidjan","Stade Abidjan","SO Armée","SOA Yamoussoukro","Séwé San-Pédro","Séwé Sport","AFAD Djékanou","Racing Club Abidjan","SC Gagnoa","Lys Sassandra","ASI Abengourou","FC San-Pédro","AS Tanda","ES Bingerville","USC Bassam","AS Indenié Abengourou"],
  nation: {
    name: "Ivory Coast", lang: "fr", strength: 42,
    paper: "L'Éléphant Sportif", cupName: "Coupe de Côte d'Ivoire",
    groups: {
      "Sud": ["Abidjan","Yopougon","Abobo","Cocody","San-Pédro","Grand-Bassam","Divo","Gagnoa","Dabou","Agboville","Adzopé","Aboisso"],
      "Centre et Nord": ["Bouaké","Daloa","Yamoussoukro","Korhogo","Man","Soubré","Abengourou","Séguéla","Odienné","Bondoukou","Katiola","Ferkessédougou"]
    },
    tiers: [ { name: "Ligue 1", size: 14, rep: 42 }, { name: "Ligue 2", size: 16, rep: 30 } ],
    patterns: ["ASEC {c}","Africa Sports {c}","Stade {c}","SC {c}","SO {c}","ASI {c}","Séwé {c}","AFAD {c}","Racing Club {c}","ES {c}","Lys {c}","USC {c}","FC {c}","AS {c}"],
    yearSuffix: 0,
    stadiums: ["Stade de {c}","Stade {p}","Stade Municipal de {c}","Stade {f}"],
    features: ["Félix Houphouët-Boigny","Robert Champroux","de la Paix","Ébrié","Lagune"],
    ind: "fr"
  }
});

addNation("dz", {
  conf: "CAF",
  major: false,
  guest: 48,
  foreign: { tn: 3, ma: 2, fr: 2, ci: 1, sn: 1, gh: 1, ng: 1, eg: 1 },
  block: ["MC Alger","USM Alger","CR Belouizdad","CR Belcourt","JS Kabylie","JS Tizi Ouzou","ES Sétif","CS Constantine","MC Oran","NA Hussein Dey","USM El Harrach","RC Kouba","ASM Oran","WA Tlemcen","MO Béjaïa","JSM Béjaïa","CA Bordj Bou Arréridj","USM Annaba","MC El Eulma","USM Blida","Paradou AC","JS Saoura","Olympique Médéa","CR Témouchent","RC Relizane","MC Saïda","ES Guelma","US Biskra","CA Batna","MO Constantine"],
  nation: {
    name: "Algeria", lang: "fr", strength: 48,
    paper: "Le Fennec Sportif", cupName: "Coupe d'Algérie",
    groups: {
      "Centre": ["Alger","Blida","Tizi Ouzou","Béjaïa","Boumerdès","Médéa","Chlef","Bouira","Tipaza","Hussein Dey","El Harrach","Kouba"],
      "Est": ["Constantine","Annaba","Sétif","Batna","Biskra","Skikda","Tébessa","Bordj Bou Arréridj","El Eulma","Guelma","Souk Ahras","Khenchela","Jijel"],
      "Ouest et Sud": ["Oran","Tlemcen","Sidi Bel Abbès","Mostaganem","Mascara","Tiaret","Relizane","Béchar","Ghardaïa","Ouargla","Saïda","Aïn Témouchent"]
    },
    tiers: [ { name: "Ligue Professionnelle 1", size: 16, rep: 48 }, { name: "Ligue 2 Amateur", size: 12, rep: 36, regional: true, promo: 1 } ],
    patterns: ["MC {c}","USM {c}","CR {c}","JS {c}","ES {c}","CS {c}","MO {c}","NA {c}","RC {c}","ASM {c}","WA {c}","CA {c}","JSM {c}","Olympique {c}"],
    yearSuffix: 0,
    stadiums: ["Stade {c}","Stade {p}","Stade du 1er Novembre de {c}","Stade du {f}"],
    features: ["5 Juillet","20 Août","1er Novembre","19 Mai"],
    ind: "fr"
  }
});

addNation("cl", {
  nationality: { name: "Chile", adj: "Chilean", pool: "cl" },
  pool: {
    first: ["Alexis","Arturo","Charles","Gary","Mauricio","Eduardo","Claudio","Gonzalo","Felipe","Matías","Diego","Cristián","Sebastián","Nicolás","Ignacio","Benjamín","Vicente","Joaquín","Tomás","Francisco","Bastián","Esteban","Marcelo","Rodrigo","Jean","Brayan","Darío","Pablo","Fabián","Óscar","Javier","Guillermo","Iván","Erick","Maximiliano","Cristóbal","Agustín","Martín","Lucas","Patricio"],
    last: ["González","Muñoz","Rojas","Díaz","Pérez","Soto","Contreras","Silva","Martínez","Sepúlveda","Morales","Rodríguez","López","Fuentes","Hernández","Torres","Araya","Flores","Espinoza","Valenzuela","Castillo","Tapia","Reyes","Gutiérrez","Castro","Pizarro","Álvarez","Vásquez","Sánchez","Fernández","Ramírez","Carrasco","Gómez","Cortés","Herrera","Núñez","Jara","Vergara","Rivera","Figueroa","Riquelme","García","Miranda","Bravo","Vera","Molina","Vega","Campos","Sandoval","Olivares"],
    female: ["Christiane","Francisca","Karen","Yanara","María José","Camila","Javiera","Fernanda","Valentina","Constanza","Catalina","Daniela","Yessenia","Rosario","Antonia","Belén","Ignacia","Josefa","Carla","Natalia","Romina","Paula","Macarena","Isidora"]
  },
  de: ["Chile", "Chilenisch"], nl: ["Chili", "Chileens"],
  conf: "CONMEBOL",
  major: true,
  nt: 72,
  guest: 58,
  foreign: { ar: 5, uy: 3, co: 3, py: 2, pe: 2, ec: 1, br: 1, es: 1 },
  flag: '<rect width="30" height="20" fill="#d52b1e"/><rect width="30" height="10" fill="#fff"/><rect width="10" height="10" fill="#0039a6"/><polygon fill="#fff" points="5,2.6 5.54,4.26 7.28,4.26 5.87,5.28 6.41,6.94 5,5.92 3.59,6.94 4.13,5.28 2.72,4.26 4.46,4.26"/>',
  block: ["Colo-Colo","Universidad de Chile","Universidad Católica","Universidad de Concepción","Everton de Viña del Mar","Unión Española","Audax Italiano","Club Deportivo Palestino","Club Deportivo Huachipato","Deportes Antofagasta","Deportes Iquique","Deportes La Serena","Deportes Concepción","Deportes Temuco","Deportes Copiapó","Deportes Puerto Montt","Deportes Melipilla","Deportes Valdivia","Unión La Calera","Unión San Felipe","Rangers de Talca","Provincial Osorno","Deportes Rancagua","Club Deportivo O'Higgins","Deportes Magallanes","Club Deportivo Cobresal","Deportivo Ñublense"],
  nation: {
    name: "Chile", lang: "es", strength: 58,
    paper: "Diario La Roja", cupName: "Copa Chile",
    groups: {
      "Norte": ["Antofagasta","Arica","Iquique","Calama","Copiapó","La Serena","Coquimbo","Ovalle","Vallenar","Tocopilla","La Calera","Quillota"],
      "Centro": ["Santiago","Puente Alto","Maipú","La Florida","Valparaíso","Viña del Mar","Rancagua","San Bernardo","Talca","Curicó","San Felipe","Melipilla","Los Andes","San Antonio","Ñuñoa","Quilpué"],
      "Sur": ["Concepción","Temuco","Talcahuano","Chillán","Los Ángeles","Puerto Montt","Valdivia","Osorno","Coronel","Punta Arenas","Linares","Angol"]
    },
    tiers: [ { name: "Primera División", size: 16, rep: 58 }, { name: "Primera B", size: 16, rep: 44 }, { name: "Segunda División Profesional", size: 14, rep: 32 } ],
    patterns: ["Deportes {c}","Club Deportivo {c}","Unión {c}","Audax {c}","Deportivo {c}","Rangers de {c}","Atlético {c}","Provincial {c}","Municipal {c}","Minero {c}","Real {c}","Sportiva {c}","Club Social y Deportivo {c}","Universidad de {c}"],
    yearSuffix: 0,
    stadiums: ["Estadio {c}","Estadio Municipal de {c}","Estadio {p}","Estadio {f}"],
    features: ["Nacional","El Teniente","Sausalito","Bicentenario","Monumental"],
    ind: "es"
  }
});

addNation("pe", {
  nationality: { name: "Peru", adj: "Peruvian", pool: "pe" },
  pool: {
    first: ["Paolo","Jefferson","Renato","André","Christian","Edison","Raziel","Luis","Carlos","Pedro","Gianluca","Yoshimar","Aldo","Miguel","Alexander","Piero","Bryan","Jhonatan","Marcos","Jesús","Wilder","Joao","Kevin","Erick","Josepmir","Sergio","Christofer","Alonso","Hernán","Jorge","Juan Pablo","Rodrigo","Diego","Franco","Anderson","Raúl","Iván","Gustavo","Ángel","Josué"],
    last: ["Quispe","Flores","Sánchez","Rodríguez","García","Rojas","Huamán","Mamani","Chávez","Ramos","Torres","Vásquez","Mendoza","Díaz","Castillo","Gutiérrez","Cueva","Advíncula","Tapia","Yotún","Carrillo","Peña","Callens","Zambrano","Abram","Polo","Valera","Ormeño","Cartagena","Aquino","Farfán","Solano","Palacios","Cáceres","Paredes","Salazar","Vargas","Espinoza","Cruz","Gonzales","Ruiz","Medina","Reyna","Cornejo","Inga","Lobatón","Ccahuana","Huanca","Condori","Aguirre"],
    female: ["Adriana","Pierina","Sandra","Xioczana","Claudia","Allison","Milagros","Fabiola","Gianella","Raquel","Mía","Rosa","Alessandra","Luciana","Ximena","Kiara","Yulissa","Jazmín","Silvana","Karla","Mariela","Nayeli","Tatiana","Valeria"]
  },
  de: ["Peru", "Peruanisch"], nl: ["Peru", "Peruaans"],
  conf: "CONMEBOL",
  major: false,
  nt: 68,
  guest: 52,
  foreign: { ar: 4, co: 3, uy: 3, py: 2, br: 2, ec: 2, cl: 1, es: 1 },
  flag: '<rect width="30" height="20" fill="#fff"/><rect width="10" height="20" fill="#d91023"/><rect x="20" width="10" height="20" fill="#d91023"/>',
  block: ["Alianza Lima","Sporting Cristal","Sporting Cristal Lima","Universitario de Deportes","Universitario Lima","Sport Huancayo","Sport Boys Callao","Cienciano Cusco","Club Cienciano","Melgar Arequipa","FBC Melgar","Deportivo Municipal Lima","Unión Huaral","Alianza Atlético Sullana","Atlético Grau Piura","Cultural Santa Rosa","Universidad Técnica de Cajamarca","Juan Aurich Chiclayo","Deportivo Binacional","Real Garcilaso Cusco","Comerciantes Unidos","Alianza Universidad Huánuco","Carlos A. Mannucci"],
  nation: {
    name: "Peru", lang: "es", strength: 52,
    paper: "Diario Blanquirrojo", cupName: "Copa Bicentenario",
    groups: {
      "Lima y Centro": ["Lima","Callao","Huancayo","Ica","Huánuco","Huaraz","Chimbote","Cerro de Pasco","Tarma","Huacho","Chincha Alta","Huancavelica"],
      "Norte": ["Trujillo","Chiclayo","Piura","Cajamarca","Sullana","Tumbes","Iquitos","Pucallpa","Tarapoto","Talara"],
      "Sur": ["Arequipa","Cusco","Juliaca","Puno","Tacna","Ayacucho","Moquegua","Abancay","Puerto Maldonado","Ilo"]
    },
    tiers: [ { name: "Liga 1", size: 18, rep: 52 }, { name: "Liga 2", size: 14, rep: 38 } ],
    patterns: ["Club {c}","Deportivo {c}","Sport {c}","Atlético {c}","Unión {c}","Sportivo {c}","Real {c}","Academia {c}","Juventud {c}","Universidad Técnica de {c}","Alianza {c}","Defensor {c}","Comerciantes {c}","Cultural {c}"],
    yearSuffix: 0,
    stadiums: ["Estadio {c}","Estadio Municipal de {c}","Estadio {p}","Estadio {f}"],
    features: ["Nacional","Monumental","Matute","Garcilaso","Andino"],
    ind: "es"
  }
});

addNation("ec", {
  nationality: { name: "Ecuador", adj: "Ecuadorian", pool: "ec" },
  pool: {
    first: ["Moisés","Piero","Pervis","Enner","Gonzalo","Ángelo","Jeremy","Kendry","Jhegson","Alan","Willian","Félix","Byron","Jordy","Michael","Joao","Kevin","Anthony","Jackson","Dixon","Cristian","Segundo","Édison","Walter","Ulises","Iván","Christian","Romario","Leonardo","Erick","Luis","Carlos","Antonio","Jaime","Junior","Washington","Gabriel","Alexander","Jhojan","Darwin"],
    last: ["Caicedo","Hincapié","Estupiñán","Valencia","Preciado","Plata","Torres","Sarmiento","Mena","Arboleda","Páez","Méndez","Franco","Rodríguez","Palacios","Mina","Quiñónez","Cortez","Ordóñez","Castillo","Ibarra","Angulo","Bolaños","Arroyo","Corozo","Delgado","Montaño","Estrada","Minda","Pacho","Porozo","Cabezas","Ayoví","Benítez","Chalá","Vera","Mendoza","Ramírez","Reasco","Folleco","Lastra","Cevallos","Zambrano","Moreira","Guerrero","Villacís","Saltos","Rivadeneira","Alcívar","Holguín"],
    female: ["Nicole","Ingrid","Mabel","Ligia","Kerlly","Madelin","Denise","Emily","Andrea","Nayely","Valeria","Daniela","Yerlin","Gabriela","Mariela","Joselyn","Katherine","Michelle","Lady","Estefanía","Karen","Doménica","Paula","Fernanda"]
  },
  de: ["Ecuador", "Ecuadorianisch"], nl: ["Ecuador", "Ecuadoraans"],
  conf: "CONMEBOL",
  major: false,
  nt: 74,
  guest: 56,
  foreign: { ar: 4, co: 4, uy: 3, py: 2, br: 2, pe: 1, cl: 1, es: 1 },
  flag: '<rect width="30" height="20" fill="#ed1c24"/><rect width="30" height="15" fill="#034ea2"/><rect width="30" height="10" fill="#ffdd00"/><circle cx="15" cy="10" r="2.8" fill="#ffdd00" stroke="#7a5230" stroke-width="0.5"/><circle cx="15" cy="10.3" r="1.4" fill="#6cace4"/>',
  block: ["Barcelona Guayaquil","Barcelona Sporting Club","Emelec Guayaquil","Club Sport Emelec","Liga de Quito","LDU Quito","Liga Deportiva Universitaria de Quito","Deportivo Quito","Deportivo Cuenca","Sociedad Deportiva Aucas","Universidad Católica de Quito","Técnico Universitario de Ambato","Delfín de Manta","Liga de Portoviejo","Liga de Loja","Club Deportivo El Nacional","Independiente del Valle","Macará Ambato","Mushuc Runa","Orense Machala","Guayaquil City","Club Sport Norte América","Deportivo Azogues"],
  nation: {
    name: "Ecuador", lang: "es", strength: 56,
    paper: "Diario Tricolor", cupName: "Copa Ecuador",
    groups: {
      "Costa": ["Guayaquil","Manta","Portoviejo","Machala","Durán","Esmeraldas","Quevedo","Milagro","Santa Elena","Babahoyo","Daule","La Libertad","Salinas","Chone"],
      "Sierra": ["Quito","Cuenca","Santo Domingo","Ambato","Riobamba","Loja","Ibarra","Latacunga","Tulcán","Otavalo","Sangolquí","Azogues","Macas","Puyo"]
    },
    tiers: [ { name: "LigaPro Serie A", size: 16, rep: 56 }, { name: "LigaPro Serie B", size: 10, rep: 42 }, { name: "Segunda Categoría", size: 8, rep: 30, regional: true, promo: 1 } ],
    patterns: ["Deportivo {c}","Club Deportivo {c}","Sociedad Deportiva {c}","Club Sport {c}","Liga de {c}","Técnico Universitario de {c}","Universidad Católica de {c}","Atlético {c}","Unión {c}","Juventud {c}","Delfín de {c}","Club Social y Deportivo {c}"],
    yearSuffix: 0,
    stadiums: ["Estadio {c}","Estadio Olímpico de {c}","Estadio {p}","Estadio {f}"],
    features: ["Monumental","Casa Blanca","Atahualpa","Capwell","Chimborazo"],
    ind: "es"
  }
});

addNation("py", {
  nationality: { name: "Paraguay", adj: "Paraguayan", pool: "py" },
  pool: {
    first: ["Miguel","Julio","Antonio","Gustavo","Omar","Derlis","Ramón","Ángel","Mathías","Junior","Alejandro","Diego","Fabián","Braian","Hernesto","Robert","Óscar","Néstor","Richard","Cristian","Carlos","Nelson","Blas","Rodrigo","Gastón","Iván","Juan","Celso","Hugo","Saúl","Damián","Matías","Sergio","Víctor","Luis","Alberto","Edgar","Rubén","Pablo","Josué"],
    last: ["Almirón","Enciso","Sanabria","Gómez","Balbuena","Alderete","Sosa","González","Benítez","Villasanti","Romero","Cubas","Bobadilla","Cáceres","Ojeda","Giménez","Ortiz","Martínez","Cardozo","Ayala","Riveros","Valdez","Aquino","Báez","Ramírez","Duarte","Fernández","Acosta","Galeano","Espínola","Vera","Insfrán","Brítez","Escobar","Rojas","Paredes","Florentín","Samudio","Arzamendia","Domínguez","Ferreira","Velázquez","Zárate","Recalde","Amarilla","Cabañas","Benegas","Morínigo","Caballero","Villalba"],
    female: ["Jessica","Lice","Fanny","Dulce","Graciela","Limpia","Rebeca","Ramona","Fabiola","Gloria","Cristina","Lorena","Larissa","Tania","Natalia","Fátima","Rosa","Belén","Mónica","Analía","Liz","Celeste","Verónica","Romina"]
  },
  de: ["Paraguay", "Paraguayisch"], nl: ["Paraguay", "Paraguayaans"],
  conf: "CONMEBOL",
  major: false,
  nt: 70,
  guest: 54,
  foreign: { ar: 5, uy: 3, co: 2, br: 2, cl: 1, pe: 1, ec: 1 },
  flag: '<rect width="30" height="20" fill="#0038a8"/><rect width="30" height="13.33" fill="#fff"/><rect width="30" height="6.67" fill="#d52b1e"/><circle cx="15" cy="10" r="2" fill="#fff" stroke="#2a7d2e" stroke-width="0.5"/><polygon fill="#fedf00" points="15,9 15.22,9.69 15.95,9.69 15.36,10.12 15.59,10.81 15,10.38 14.41,10.81 14.64,10.12 14.05,9.69 14.78,9.69"/>',
  block: ["Club Olimpia","Olimpia Asunción","Cerro Porteño","Club Libertad","Libertad Asunción","Club Guaraní","Guaraní Asunción","Nacional Asunción","Club Nacional","Sportivo Luqueño","Sportivo Luque","Sportivo San Lorenzo","Sol de América","Sol de Asunción","12 de Octubre Itauguá","3 de Febrero Ciudad del Este","2 de Mayo Pedro Juan Caballero","General Caballero","Sportivo Trinidense","Deportivo Capiatá","Sportivo Ameliano","Club Rubio Ñu","Club Atlético Tembetary"],
  nation: {
    name: "Paraguay", lang: "es", strength: 54,
    paper: "Diario Albirrojo", cupName: "Copa Paraguay",
    groups: {
      "Gran Asunción": ["Asunción","Luque","San Lorenzo","Capiatá","Lambaré","Fernando de la Mora","Limpio","Ñemby","Mariano Roque Alonso","Itauguá","Villa Elisa","Areguá"],
      "Interior": ["Ciudad del Este","Encarnación","Pedro Juan Caballero","Coronel Oviedo","Concepción","Villarrica","Caaguazú","Hernandarias","Pilar","Itá","Caacupé","Presidente Franco","San Estanislao","Paraguarí"]
    },
    tiers: [ { name: "División de Honor", size: 12, rep: 54 }, { name: "División Intermedia", size: 16, rep: 40 } ],
    patterns: ["Club {c}","Sportivo {c}","Deportivo {c}","Club Atlético {c}","General {c}","12 de Octubre {c}","3 de Febrero {c}","Unión {c}","Independiente {c}","Nacional {c}","Sol de {c}","2 de Mayo {c}"],
    yearSuffix: 0,
    stadiums: ["Estadio {c}","Estadio {p}","Estadio Defensores de {c}","Estadio {f}"],
    features: ["Defensores del Chaco","La Nueva Olla","Manuel Ferreira","Guaraní","Paraná"],
    ind: "es"
  }
});

addNation("cr", {
  nationality: { name: "Costa Rica", adj: "Costa Rican", pool: "cr" },
  pool: {
    first: ["Keylor","Joel","Bryan","Celso","Francisco","Óscar","Kendall","Randall","Yeltsin","Johan","Álvaro","Jewison","Ariel","Orlando","Manfred","Warren","Brandon","Anthony","Jefferson","Josimar","Allan","Esteban","Ronald","Christian","Michael","Jostin","Kenneth","Gerson","Douglas","Daniel","Andrés","Carlos","Luis","Juan Pablo","Fabricio","Marvin","Rodney","Yostin","Aarón","Diego"],
    last: ["Navas","Campbell","Ruiz","Borges","Calvo","Duarte","Waston","Fuller","Leal","Tejeda","Venegas","Saborío","Bolaños","Mora","Rodríguez","Vargas","Jiménez","Rojas","Solano","Chaves","Alvarado","Araya","Castro","Hernández","Salas","Quirós","Ramírez","Arias","Cubero","Madrigal","Sánchez","Brenes","Zúñiga","Gamboa","Ugalde","Murillo","Matarrita","Oviedo","Guzmán","Barrantes","Soto","Monge","Badilla","Vega","Aguilar","Montero","Segura","Villalobos","Umaña","Granados"],
    female: ["Raquel","Shirley","Melissa","Katherine","Priscila","Gloriana","Lixy","María Paula","Cristin","Daniela","Valeria","Karla","Fabiola","Mariana","Wendy","Yerling","Noelia","Sofía","Hazel","Paola","Stephannie","Lucía","Fernanda","Natalia"]
  },
  de: ["Costa Rica", "Costa-ricanisch"], nl: ["Costa Rica", "Costa Ricaans"],
  conf: "CONCACAF",
  major: false,
  nt: 66,
  guest: 50,
  foreign: { co: 3, mx: 2, ar: 2, uy: 2, br: 2, us: 1, ec: 1, es: 1 },
  flag: '<rect width="30" height="20" fill="#002b7f"/><rect y="3.33" width="30" height="13.33" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#ce1126"/>',
  block: ["Deportivo Saprissa","Saprissa San José","Liga Deportiva Alajuelense","Alajuelense Alajuela","Club Sport Herediano","Club Sport Cartaginés","Municipal Pérez Zeledón","Santos de Guápiles","AD San Carlos","Asociación Deportiva San Carlos","Municipal Grecia","Municipal Liberia","Puntarenas FC","Fútbol Club Puntarenas","Limón FC","Sporting San José","AD Guanacasteca","Municipal Santa Ana","Club Sport Uruguay de Coronado","Jicaral Sercoba","Asociación Deportiva Ramonense"],
  nation: {
    name: "Costa Rica", lang: "es", strength: 50,
    paper: "Diario La Sele", cupName: "Copa de Costa Rica",
    groups: {
      "Valle Central": ["San José","Alajuela","Heredia","Cartago","Desamparados","Tibás","Moravia","Escazú","San Carlos","Grecia","Pérez Zeledón","Santa Ana","Goicoechea","Curridabat","Turrialba"],
      "Costas y Llanuras": ["Limón","Puntarenas","Liberia","Nicoya","Santa Cruz","Guápiles","Siquirres","Quepos","Jacó","Golfito","Cañas","Upala"]
    },
    tiers: [ { name: "Primera División", size: 12, rep: 50 }, { name: "Liga de Ascenso", size: 14, rep: 36 } ],
    patterns: ["Club Sport {c}","Deportivo {c}","AD {c}","Municipal {c}","Asociación Deportiva {c}","Sporting {c}","Santos de {c}","Real {c}","Atlético {c}","Universidad de {c}","Juventud {c}","Fútbol Club {c}"],
    yearSuffix: 0,
    stadiums: ["Estadio {c}","Estadio {p}","Estadio Municipal de {c}","Estadio {f}"],
    features: ["Nacional","Morera Soto","Rosabal Cordero","Fello Meza","Ebal Rodríguez"],
    ind: "es"
  }
});

addNation("eg", {
  nationality: { name: "Egypt", adj: "Egyptian", pool: "eg" },
  pool: {
    first: ["Mohamed","Ahmed","Mahmoud","Mostafa","Omar","Ali","Hossam","Tarek","Karim","Amr","Ramadan","Emam","Marwan","Hamdi","Akram","Ibrahim","Youssef","Hany","Ayman","Sherif","Walid","Abdallah","Islam","Hussein","Nabil","Saad","Khaled","Ashraf","Hazem","Essam","Taher","Ziad","Osama","Emad","Ramy","Mohanad","Shady","Hamza","Wael","Yasser"],
    last: ["El-Shenawy","Hegazy","Fathy","Elneny","Gamal","Hamdy","Abdelmonem","Sobhi","Mohsen","Ashour","Attia","Hassan","Ibrahim","Kamal","Fouad","Mansour","Lasheen","El-Said","Fawzy","Tawfik","Rabia","Soliman","Saber","Shehata","Abdelaziz","Hamed","Hafez","Ragab","Zaki","El-Masry","Farouk","Nasser","Adel","Morsy","Osman","Yassin","Gaber","Sami","Sayed","Abdelhamid","Khalil","Barakat","Shawky","Galal","Moustafa","Wahba","Emara","Metwally","Hosny","Ezzat"],
    female: ["Sarah","Nour","Mariam","Habiba","Yasmin","Salma","Farida","Malak","Hana","Rana","Aya","Nada","Shahd","Dina","Mona","Heba","Reem","Laila","Jana","Menna","Esraa","Noha","Rahma","Amira"]
  },
  de: ["Ägypten", "Ägyptisch"], nl: ["Egypte", "Egyptisch"],
  conf: "CAF",
  major: true,
  nt: 72,
  guest: 58,
  foreign: { tn: 3, ma: 3, dz: 2, gh: 2, ng: 2, ci: 2, sn: 2, za: 1, br: 1 },
  flag: '<rect width="30" height="20" fill="#000"/><rect width="30" height="13.33" fill="#fff"/><rect width="30" height="6.67" fill="#ce1126"/><path fill="#c09300" d="M15,7.6 L16.2,8.4 L17.8,8 L16.9,10 L17.2,12 L15,11.4 L12.8,12 L13.1,10 L12.2,8 L13.8,8.4 Z"/>',
  block: ["Al Ahly","Al Ahly SC","Zamalek","Zamalek SC","Ittihad Alexandria","Al Ittihad Alexandria","Ismaily SC","Al Masry","Al Masry Port Said","Ghazl El Mahalla","Ghazl El Mahalla El Kubra","Baladiyat El Mahalla El Kubra","Haras El Hodoud Alexandria","Olympic Alexandria","Telephonat Beni Suef","Tersana Giza","Petrojet Suez","El Mokawloon Cairo","Arab Contractors","Pyramids FC","Smouha SC","Al Nasr Cairo","Aswan SC","Enppi Cairo","El Gouna FC"],
  nation: {
    name: "Egypt", lang: "en", strength: 58,
    paper: "Al-Malaab Al-Masry", cupName: "Egypt Cup",
    groups: {
      "Cairo": ["Cairo","Giza","Shubra El Kheima","6th of October City","Helwan","Nasr City","Banha","Qalyub","El Obour","New Cairo"],
      "Delta & Canal": ["Alexandria","Port Said","Suez","El Mahalla El Kubra","Mansoura","Tanta","Ismailia","Zagazig","Damietta","Damanhur","Kafr El Sheikh","Shibin El Kom","Arish","Marsa Matruh"],
      "Upper Egypt": ["Asyut","Faiyum","Minya","Sohag","Luxor","Aswan","Qena","Beni Suef","Hurghada","Mallawi","Kom Ombo","Edfu"]
    },
    tiers: [ { name: "Egyptian Premier League", size: 18, rep: 58 }, { name: "Second Division A", size: 16, rep: 44 } ],
    patterns: ["{c} SC","{c} FC","Ittihad {c}","Ghazl {c}","Petrojet {c}","Baladiyat {c}","Tersana {c}","Olympic {c}","Telephonat {c}","El Mokawloon {c}","Haras El Hodoud {c}","Al Nasr {c}","Raja {c}","Al Shams {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Stadium","{p} Stadium","{c} Military Stadium","{f} Stadium"],
    features: ["Nile","Pharaohs","Delta","Sinai","Canal"],
    ind: "en"
  }
});

addNation("za", {
  nationality: { name: "South Africa", adj: "South African", pool: "za" },
  pool: {
    first: ["Percy","Ronwen","Teboho","Themba","Lyle","Thapelo","Sipho","Bongani","Siyabonga","Thabo","Mandla","Lebogang","Kaizer","Sibusiso","Tebogo","Katlego","Mthokozisi","Andile","Lucky","Bafana","Evidence","Relebohile","Oswin","Aubrey","Grant","Keagan","Dean","Brandon","Darren","Ethan","Pieter","Jaco","Riaan","Ruan","Mihlali","Luyolo","Sphephelo","Tshepo","Kamogelo","Nkosinathi"],
    last: ["Mokoena","Nkosi","Dlamini","Ndlovu","Khumalo","Mkhize","Zulu","Mthembu","Ngcobo","Shabalala","Sithole","Mahlangu","Mabaso","Maluleke","Mathebula","Baloyi","Molefe","Mokwena","Mofokeng","Modise","Masilela","Tau","Morena","Zwane","Xaba","Cele","Hlongwane","Radebe","Makhanya","Mudau","Ntuli","Phiri","Sibiya","Buthelezi","Van der Merwe","Botha","Pienaar","Du Plessis","Nel","Williams","Adams","Jacobs","Petersen","Hendricks","Mokotjo","Mvala","Kekana","Mashego","Moloi","Letsoalo"],
    female: ["Thembi","Refiloe","Jermaine","Linda","Hildah","Noko","Kholosa","Bambanani","Amogelang","Nthabiseng","Lerato","Zanele","Sinoxolo","Karabo","Andisiwe","Kaylin","Robyn","Nompumelelo","Gabriela","Busisiwe","Thato","Palesa","Wendy","Naledi"]
  },
  de: ["Südafrika", "Südafrikanisch"], nl: ["Zuid-Afrika", "Zuid-Afrikaans"],
  conf: "CAF",
  major: false,
  nt: 64,
  guest: 54,
  foreign: { ng: 3, gh: 3, ci: 2, sn: 1, br: 1, ar: 1, eg: 1, co: 1, en: 1 },
  flag: '<rect width="30" height="10" fill="#e03c31"/><rect y="10" width="30" height="10" fill="#001489"/><path d="M0,0 L15,10 L0,20 M15,10 H30" stroke="#fff" stroke-width="6.67" fill="none"/><path d="M0,0 L15,10 L0,20 M15,10 H30" stroke="#007749" stroke-width="4" fill="none"/><polygon fill="#ffb81c" points="0,3 10.5,10 0,17"/><polygon fill="#000" points="0,4.6 8.1,10 0,15.4"/>',
  block: ["Kaizer Chiefs","Orlando Pirates","Mamelodi Sundowns","SuperSport United","Cape Town City","Durban City","Golden Arrows","Lamontville Golden Arrows","Durban Arrows","Bloemfontein Celtic","Cape Town Spurs","Moroka Swallows","Polokwane City","Chippa United","Maritzburg United","Pietermaritzburg United","Stellenbosch FC","Black Leopards","Thohoyandou Leopards","Jomo Cosmos","Highlands Park","Johannesburg Highlands","TS Galaxy","Mbombela Galaxy","Richards Bay FC","Sekhukhune United","Ajax Cape Town","Santos Cape Town","Pretoria Callies","Bidvest Wits","Free State Stars","Platinum Stars"],
  nation: {
    name: "South Africa", lang: "en", strength: 54,
    paper: "The Bafana Chronicle", cupName: "National Knockout Cup",
    groups: {
      "Gauteng & North": ["Johannesburg","Soweto","Pretoria","Tembisa","Polokwane","Mbombela","Rustenburg","Benoni","Germiston","Vereeniging","Krugersdorp","Thohoyandou"],
      "Coastal": ["Durban","Cape Town","Gqeberha","East London","Pietermaritzburg","Richards Bay","Mthatha","Stellenbosch","George","Paarl","Mossel Bay","Ballito","Newcastle"],
      "Interior": ["Bloemfontein","Kimberley","Welkom","Potchefstroom","Klerksdorp","eMalahleni","Secunda","Kroonstad","Upington","Bethlehem","Mahikeng"]
    },
    tiers: [ { name: "Premiership", size: 16, rep: 54 }, { name: "Motsepe Foundation Championship", size: 16, rep: 40 }, { name: "ABC Motsepe League", size: 8, rep: 28, regional: true, promo: 1 } ],
    patterns: ["{c} City","{c} United","{c} Stars","{c} Arrows","{c} Celtic","{c} Rovers","{c} Rangers","{c} Spurs","{c} Leopards","{c} Galaxy","{c} Tigers","{c} Highlands","{c} Callies","{c} FC"],
    yearSuffix: 0,
    stadiums: ["{c} Stadium","{p} Stadium","{c} Arena","{f} Park"],
    features: ["Soccer City","Vaal","Highveld","Table Bay","Drakensberg"],
    ind: "en"
  }
});

addNation("tn", {
  nationality: { name: "Tunisia", adj: "Tunisian", pool: "tn" },
  pool: {
    first: ["Youssef","Wahbi","Ellyes","Hannibal","Montassar","Aïssa","Ali","Mohamed","Seifeddine","Hamza","Firas","Anis","Naïm","Ferjani","Saif","Mortadha","Yassine","Bilel","Oussama","Nader","Ghailene","Haythem","Fakhreddine","Taha","Wajdi","Achraf","Mehdi","Khalil","Omar","Iheb","Aymen","Chiheb","Amine","Karim","Hichem","Slim","Zied","Rami","Moez","Sami"],
    last: ["Msakni","Khazri","Skhiri","Laïdouni","Talbi","Meriah","Bronn","Ben Romdhane","Ben Slimane","Jaziri","Sliti","Dahmen","Maâloul","Abdi","Rafia","Haddadi","Ifa","Hassen","Chaâlali","Ben Mohamed","Trabelsi","Jebali","Gharbi","Hamdi","Mejbri","Bouazizi","Ayari","Sassi","Khaoui","Mathlouthi","Dridi","Ben Youssef","Chikhaoui","Jemal","Mansouri","Abdennour","Haggui","Zaouali","Kechrida","Belaïli","Romdhane","Ghandri","Nafti","Mestiri","Karoui","Bedoui","Hamrouni","Chouchane","Souissi","Fekih"],
    female: ["Mariem","Sabrine","Leila","Imen","Rania","Ons","Yasmine","Siwar","Amal","Nour","Ines","Sirine","Rim","Chaima","Fatma","Emna","Asma","Salma","Malek","Hana","Wafa","Eya","Nesrine","Khouloud"]
  },
  de: ["Tunesien", "Tunesisch"], nl: ["Tunesië", "Tunesisch"],
  conf: "CAF",
  major: false,
  nt: 70,
  guest: 52,
  foreign: { dz: 3, ma: 2, ng: 2, ci: 2, sn: 2, gh: 1, fr: 1, br: 1 },
  flag: '<rect width="30" height="20" fill="#e70013"/><circle cx="15" cy="10" r="5" fill="#fff"/><circle cx="15" cy="10" r="3.75" fill="#e70013"/><circle cx="16" cy="10" r="3" fill="#fff"/><polygon fill="#e70013" points="15.52,7.91 16.46,9.2 17.98,8.71 17.04,10 17.98,11.29 16.46,10.8 15.52,12.09 15.52,10.49 14,10 15.52,9.51"/>',
  block: ["Espérance de Tunis","Espérance Tunis","Club Africain","Club Africain Tunis","Étoile du Sahel","Étoile Sousse","CS Sfaxien","CS Sfax","US Monastir","Stade Tunisien","Stade Tunis","US Ben Guerdane","US Ben Gardane","CA Bizertin","CA Bizerte","AS Marsa","AS La Marsa","Avenir La Marsa","ES Zarzis","JS Kairouan","Olympique Béja","ES Métlaoui","EGS Gafsa","CS Hammam-Lif","Stade Gabèsien","ES Hammam-Sousse"],
  nation: {
    name: "Tunisia", lang: "fr", strength: 52,
    paper: "La Presse Sportive", cupName: "Coupe de Tunisie",
    groups: {
      "Nord": ["Tunis","Ariana","Ben Arous","La Marsa","Bizerte","Nabeul","Béja","Le Bardo","Hammamet","Jendouba","Le Kram","Menzel Bourguiba","Radès"],
      "Centre et Sud": ["Sfax","Sousse","Kairouan","Gabès","Monastir","Gafsa","Médenine","Kasserine","Mahdia","Zarzis","Ben Gardane","Métlaoui","Tataouine","Hammam-Sousse"]
    },
    tiers: [ { name: "Ligue Professionnelle 1", size: 16, rep: 52 }, { name: "Ligue Professionnelle 2", size: 12, rep: 38, regional: true, promo: 1 } ],
    patterns: ["Espérance {c}","Club Africain {c}","Étoile {c}","CS {c}","US {c}","Stade {c}","AS {c}","ES {c}","JS {c}","CA {c}","Olympique {c}","Avenir {c}","EGS {c}","Croissant {c}"],
    yearSuffix: 0,
    stadiums: ["Stade {c}","Stade Olympique de {c}","Stade {p}","Stade {f}"],
    features: ["Hammadi Agrebi","Taïeb Mhiri","Olympique","Carthage","Sahel"],
    ind: "fr"
  }
});

addNation("cn", {
  nationality: { name: "China", adj: "Chinese", pool: "cn" },
  pool: {
    first: ["Lei","Wei","Hao","Jun","Tao","Peng","Yang","Bin","Chao","Xin","Long","Feng","Gang","Jian","Kai","Ming","Qiang","Rui","Yu","Zhen","Zhiwei","Junjie","Haoran","Zihao","Yuhang","Jiahao","Xiaodong","Jianfeng","Dalei","Yunfei","Shuai","Tianyi","Zhenyu","Wenjun","Xiaolong","Chenglong","Guowei","Yuxuan","Mingyang","Hongbo"],
    last: ["Wang","Li","Zhang","Liu","Chen","Yang","Huang","Zhao","Wu","Zhou","Xu","Sun","Ma","Zhu","Hu","Guo","He","Gao","Lin","Luo","Zheng","Liang","Xie","Song","Tang","Han","Feng","Deng","Cao","Peng","Zeng","Xiao","Tian","Dong","Pan","Yuan","Cai","Jiang","Yu","Du","Ye","Cheng","Wei","Su","Lü","Ding","Ren","Shen","Yao","Lu"],
    female: ["Shuang","Lina","Jiali","Shanshan","Yan","Xiaoxu","Rong","Linyan","Mengyu","Ying","Jing","Xue","Fang","Min","Hui","Yuxin","Xinyi","Siqi","Ruoxi","Meng","Lingwei","Yaqi","Jiayi","Wenwen"]
  },
  de: ["China", "Chinesisch"], nl: ["China", "Chinees"],
  conf: "AFC",
  major: true,
  nt: 58,
  guest: 56,
  foreign: { br: 6, kr: 3, rs: 2, ar: 1, co: 1, ng: 1, gh: 1, pt: 1, es: 1, au: 1, jp: 1 },
  flag: '<rect width="30" height="20" fill="#ee1c25"/><polygon fill="#ff0" points="5,2 5.7,4.1 7.9,4.1 6.1,5.4 6.8,7.4 5,6.1 3.2,7.4 3.9,5.4 2.1,4.1 4.3,4.1"/><polygon fill="#ff0" points="10.4,1.1 10.3,1.8 11,2.1 10.3,2.3 10.2,3 9.9,2.4 9.1,2.5 9.6,2 9.2,1.3 9.9,1.6"/><polygon fill="#ff0" points="12.7,3.3 12.4,3.9 12.9,4.5 12.2,4.3 11.8,5 11.7,4.3 11,4.2 11.7,3.8 11.5,3.1 12.1,3.6"/><polygon fill="#ff0" points="12.9,6.7 12.4,7.1 12.6,7.8 12,7.4 11.4,7.8 11.6,7.1 11,6.7 11.8,6.7 12,6 12.2,6.7"/><polygon fill="#ff0" points="10.3,8.1 10.3,8.8 11,9 10.3,9.2 10.3,10 9.9,9.4 9.2,9.6 9.6,9 9.2,8.4 9.9,8.6"/>',
  block: ["Beijing Guoan","Shanghai Shenhua","Shanghai Port","Shanghai SIPG","Guangzhou Evergrande","Guangzhou FC","Guangzhou City","Tianjin Jinmen Tiger","Tianjin Tigers","Tianjin Teda","Chengdu Rongcheng","Wuhan Three Towns","Dalian Pro","Dalian Shide","Changchun Yatai","Qingdao Hainiu","Qingdao Jonoon","Shandong Taishan","Henan Songshan Longmen","Shenzhen FC","Shenzhen Peng City","Meizhou Hakka","Zhejiang FC","Hangzhou Greentown","Nantong Zhiyun","Jiangsu Suning","Chongqing Lifan","Yanbian Funde","Shijiazhuang Kungfu"],
  nation: {
    name: "China", lang: "en", strength: 56,
    paper: "Lüyin Zhoubao", cupName: "Chinese FA Cup",
    groups: {
      "North": ["Beijing","Tianjin","Shenyang","Dalian","Harbin","Changchun","Qingdao","Jinan","Shijiazhuang","Taiyuan","Tangshan","Hohhot","Baotou","Zibo","Yanji"],
      "East": ["Shanghai","Nanjing","Hangzhou","Suzhou","Wuhan","Hefei","Changsha","Zhengzhou","Wuxi","Ningbo","Nantong","Nanchang","Xiamen","Fuzhou","Jiaxing","Luoyang"],
      "South-West": ["Guangzhou","Shenzhen","Chongqing","Chengdu","Xi'an","Kunming","Dongguan","Foshan","Guiyang","Nanning","Meizhou","Lanzhou","Haikou","Urumqi","Zhuhai"]
    },
    tiers: [ { name: "Chinese Super League", size: 16, rep: 56 }, { name: "China League One", size: 16, rep: 42 }, { name: "China League Two", size: 12, rep: 30, regional: true, promo: 1 } ],
    patterns: ["{c} FC","{c} City","{c} United","{c} Dragons","{c} Lions","{c} Tigers","{c} Hongyun","{c} Xingfu","{c} Jinlong","{c} Huanghe","{c} Changjiang","{c} Kunpeng","{c} Shengli","{c} Hailong"],
    yearSuffix: 0,
    stadiums: ["{c} Sports Centre","{c} Olympic Sports Centre","{c} Stadium","{f} Stadium"],
    features: ["Workers'","Yellow River","Pearl River","Hongkou","Tianhe","Yangtze"],
    ind: "en"
  }
});

addNation("sa", {
  nationality: { name: "Saudi Arabia", adj: "Saudi", pool: "sa" },
  pool: {
    first: ["Salem","Saud","Mohammed","Abdulrahman","Abdullah","Fahad","Nawaf","Sultan","Yasser","Firas","Hattan","Ali","Saleh","Hassan","Abdulelah","Turki","Khalid","Faisal","Majed","Nasser","Bandar","Mansour","Riyadh","Ayman","Ziyad","Hamad","Waleed","Musab","Haitham","Osama","Talal","Rakan","Meshari","Omar","Mukhtar","Ahmed","Naif","Badr","Saad","Mohannad"],
    last: ["Al-Dawsari","Al-Shehri","Al-Faraj","Al-Owais","Al-Ghannam","Al-Bulayhi","Al-Tambakti","Al-Malki","Kanno","Al-Najei","Al-Buraikan","Al-Amri","Al-Harbi","Al-Qahtani","Al-Ghamdi","Al-Zahrani","Al-Otaibi","Al-Mutairi","Al-Shammari","Al-Anazi","Al-Juhani","Al-Subaie","Al-Hamdan","Al-Rashidi","Al-Khaibari","Al-Abed","Al-Sahafi","Al-Breik","Al-Muwallad","Al-Shahrani","Al-Yami","Al-Hassan","Al-Saleh","Al-Jaber","Al-Hawsawi","Al-Sulaiheem","Al-Muqren","Al-Asmari","Al-Ruwaili","Al-Bishi","Al-Khaldi","Al-Hamad","Al-Obaid","Al-Kuwaykibi","Al-Nabit","Al-Oboud","Al-Qarni","Al-Shamrani","Al-Fahad","Al-Mehyani"],
    female: ["Farah","Sara","Lina","Nora","Reem","Shahad","Al-Jawhara","Bayan","Dana","Ghada","Haya","Joud","Lama","Mashael","Nouf","Rawan","Raghad","Sadeem","Waad","Wejdan","Layan","Deema","Jana","Maha"]
  },
  de: ["Saudi-Arabien", "Saudi-arabisch"], nl: ["Saoedi-Arabië", "Saoedisch"],
  conf: "AFC",
  major: true,
  nt: 66,
  guest: 68,
  foreign: { br: 5, pt: 3, fr: 2, ar: 2, es: 2, ma: 2, eg: 2, sn: 2, co: 2, ng: 1, en: 1, dz: 1 },
  flag: '<rect width="30" height="20" fill="#006c35"/><path d="M7,8.5 q2,-3 4,0 t4,0 t4,0 t4,0" stroke="#fff" stroke-width="1.2" fill="none"/><rect x="8" y="13" width="14" height="0.9" fill="#fff"/><polygon fill="#fff" points="22,12.6 23.4,13.45 22,14.3"/><rect x="9" y="12.4" width="0.7" height="2.1" fill="#fff"/>',
  block: ["Al-Hilal","Al-Nassr","Al-Ittihad","Al-Ahli","Al-Shabab","Al-Ettifaq","Al-Hilal Riyadh","Al-Nassr Riyadh","Al-Shabab Riyadh","Al-Ittihad Jeddah","Al-Ahli Jeddah","Al-Ettifaq Dammam","Al-Wehda Mecca","Al-Raed Buraidah","Al-Taawoun Buraidah","Al-Fateh Al-Mubarraz","Al-Fateh Al-Hofuf","Al-Khaleej Qatif","Al-Najma Unaizah","Al-Orobah Sakaka","Al-Ansar Medina","Al-Shoulla Al-Kharj","Al-Adalah Al-Hofuf","Al-Qadsiah Al-Khobar","Al-Nahda Dammam","Al-Faisaly Al-Majma'ah"],
  nation: {
    name: "Saudi Arabia", lang: "en", strength: 68,
    paper: "Al-Malaab Al-Saudi", cupName: "King's Cup",
    groups: {
      "Central & East": ["Riyadh","Dammam","Buraidah","Al-Hofuf","Al-Khobar","Al-Mubarraz","Jubail","Unaizah","Hafar Al-Batin","Al-Kharj","Qatif","Ar Rass","Al-Majma'ah","Zulfi","Dhahran","Shaqra","Al-Duwadimi"],
      "West & South": ["Jeddah","Mecca","Medina","Taif","Tabuk","Abha","Khamis Mushait","Hail","Najran","Jazan","Yanbu","Al-Bahah","Sakaka","Arar","Bisha","Rabigh","Al-Qunfudhah","Al-Ula"]
    },
    tiers: [ { name: "Saudi Pro League", size: 18, rep: 68 }, { name: "First Division League", size: 18, rep: 52 }, { name: "Second Division League", size: 8, rep: 38, regional: true, promo: 1 } ],
    patterns: ["{c} Club","{c} FC","Al-Nahda {c}","Al-Wehda {c}","Al-Raed {c}","Al-Taawoun {c}","Al-Fateh {c}","Al-Khaleej {c}","Al-Najma {c}","Al-Orobah {c}","Al-Ansar {c}","Al-Shoulla {c}","Al-Adalah {c}","Al-Qadsiah {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Stadium","Prince {p} Stadium","{c} Sports City","King {f} Sports City"],
    features: ["Fahd","Abdullah","Abdulaziz","Faisal","Saud"],
    ind: "en"
  }
});

addNation("ir", {
  nationality: { name: "Iran", adj: "Iranian", pool: "ir" },
  pool: {
    first: ["Mehdi","Alireza","Sardar","Saman","Ehsan","Milad","Morteza","Hossein","Ali","Majid","Saeid","Ramin","Shoja","Ahmad","Omid","Karim","Vahid","Reza","Mohammad","Amir","Hamid","Payam","Arash","Kaveh","Kamran","Behrouz","Mohsen","Masoud","Sina","Aria","Allahyar","Abolfazl","Mehrdad","Farshid","Siavash","Pejman","Roozbeh","Hadi","Javad","Shahab"],
    last: ["Beiranvand","Jahanbakhsh","Ezatolahi","Hosseini","Pouraliganji","Mohammadi","Karimi","Rezaei","Ahmadi","Moradi","Hashemi","Rahimi","Kazemi","Ghorbani","Sadeghi","Jafari","Mousavi","Hosseinzadeh","Nourollahi","Gholizadeh","Kanaani","Cheshmi","Torabi","Ghoddos","Amiri","Shojaei","Nekounam","Khalilzadeh","Niazmand","Abedzadeh","Rezaeian","Sayyadmanesh","Moharrami","Esmaeili","Ansarifard","Hajsafi","Teymourian","Navidkia","Asadi","Yousefi","Faraji","Shirazi","Tabrizi","Mahini","Bagheri","Nazari","Safari","Salehi","Golmohammadi","Heidari"],
    female: ["Zahra","Fatemeh","Maryam","Sara","Narges","Mahsa","Niloufar","Shirin","Parisa","Leila","Behnaz","Negin","Elham","Azadeh","Mina","Samira","Hanieh","Kosar","Yasaman","Ghazal","Tara","Golnaz","Setareh","Roya"]
  },
  de: ["Iran", "Iranisch"], nl: ["Iran", "Iraans"],
  conf: "AFC",
  major: false,
  nt: 76,
  guest: 52,
  foreign: { br: 3, uz: 2, ge: 2, hr: 2, rs: 2, tn: 1, pt: 1, co: 1 },
  flag: '<rect width="30" height="20" fill="#da0000"/><rect width="30" height="13.33" fill="#fff"/><rect width="30" height="6.67" fill="#239f40"/><path d="M15,7.9 V12.1 M13.4,8.6 Q12.6,10 13.6,11.6 M16.6,8.6 Q17.4,10 16.4,11.6" stroke="#da0000" stroke-width="0.7" fill="none"/>',
  block: ["Persepolis Tehran","Esteghlal Tehran","Esteghlal Khuzestan","Esteghlal Ahvaz","Sepahan Isfahan","Tractor Tabriz","Foolad Ahvaz","Foolad Khuzestan","Zob Ahan Isfahan","Mes Kerman","Mes Rafsanjan","Malavan Bandar Anzali","Sanat Naft Abadan","Paykan Tehran","Aluminium Arak","Saipa Tehran","Machine Sazi Tabriz","Nassaji Qaem Shahr","Nassaji Mazandaran","Gol Gohar Sirjan","Pars Jonoubi Jam","Shahrdari Tabriz","Naft Masjed Soleyman","Havadar Tehran","Shahin Bushehr"],
  nation: {
    name: "Iran", lang: "en", strength: 52,
    paper: "Donya-ye Football", cupName: "Hazfi Cup",
    groups: {
      "Tehran & North": ["Tehran","Karaj","Qom","Rasht","Qazvin","Sari","Babol","Arak","Gorgan","Zanjan","Amol","Bandar Anzali","Qaem Shahr","Semnan"],
      "West": ["Tabriz","Urmia","Kermanshah","Hamadan","Ardabil","Sanandaj","Khorramabad","Ilam","Maragheh","Malayer"],
      "South & East": ["Mashhad","Isfahan","Shiraz","Ahvaz","Kerman","Bandar Abbas","Yazd","Zahedan","Abadan","Bushehr","Masjed Soleyman","Neyshabur","Sirjan","Dezful"]
    },
    tiers: [ { name: "Persian Gulf Pro League", size: 16, rep: 52 }, { name: "Azadegan League", size: 18, rep: 40 }, { name: "League 2", size: 8, rep: 30, regional: true, promo: 1 } ],
    patterns: ["Esteghlal {c}","Shahrdari {c}","Mes {c}","Foolad {c}","Malavan {c}","Sanat Naft {c}","Paykan {c}","Zob Ahan {c}","Aluminium {c}","Saipa {c}","Machine Sazi {c}","Nassaji {c}","Gol Gohar {c}","Pars Jonoubi {c}","{c} FC"],
    yearSuffix: 0,
    stadiums: ["{c} Stadium","Shahid {p} Stadium","{f} Stadium","{c} Sports Complex"],
    features: ["Azadi","Naghsh-e Jahan","Yadegar-e Emam","Takhti","Alborz"],
    ind: "en"
  }
});

addNation("qa", {
  nationality: { name: "Qatar", adj: "Qatari", pool: "qa" },
  pool: {
    first: ["Akram","Hassan","Abdulaziz","Almoez","Karim","Mohammed","Abdulkarim","Assim","Tarek","Homam","Ahmed","Ismaeel","Bassam","Meshaal","Saad","Khalid","Yusuf","Ali","Jassem","Salem","Abdulrahman","Nasser","Hamad","Mubarak","Sultan","Fahad","Ibrahim","Rashid","Jaber","Ayoub","Khalifa","Mustafa","Hazem","Yousef","Abdullah","Tameem","Nayef","Saoud","Hamza","Faisal"],
    last: ["Al-Haydos","Afif","Al-Rawi","Khoukhi","Madibo","Hatem","Al-Sheeb","Barsham","Hassan","Salman","Mohammad","Al-Yazidi","Ahmed","Al-Ahrak","Waad","Al-Hajri","Al-Marri","Al-Kuwari","Al-Kaabi","Al-Naimi","Al-Mohannadi","Al-Sulaiti","Al-Abdulla","Al-Mannai","Al-Emadi","Al-Romaihi","Al-Hamad","Al-Dosari","Al-Ansari","Al-Mahmoud","Al-Malki","Al-Khater","Al-Jaber","Al-Hashmi","Al-Attiyah","Al-Shammari","Al-Ali","Al-Bakri","Al-Sada","Al-Darwish","Al-Saadi","Al-Obaidly","Al-Fardan","Al-Jassim","Fadlalla","Hussein","Gaber","Meshal","Al-Kubaisi","Al-Muftah"],
    female: ["Noora","Maryam","Aisha","Fatima","Hessa","Moza","Al-Anoud","Shaikha","Latifa","Sara","Dana","Reem","Amna","Haya","Lulwa","Nouf","Alya","Ghalia","Mona","Asma","Hind","Shamma","Jawaher","Wadha"]
  },
  de: ["Katar", "Katarisch"], nl: ["Qatar", "Qatarees"],
  conf: "AFC",
  major: false,
  nt: 62,
  guest: 54,
  foreign: { br: 3, dz: 3, ma: 2, tn: 2, eg: 2, ir: 1, es: 1, kr: 1, jp: 1, gh: 1, pt: 1 },
  flag: '<rect width="30" height="20" fill="#8a1538"/><polygon fill="#fff" points="0,0 8,0 11,1.11 8,2.22 11,3.33 8,4.44 11,5.56 8,6.67 11,7.78 8,8.89 11,10 8,11.11 11,12.22 8,13.33 11,14.44 8,15.56 11,16.67 8,17.78 11,18.89 8,20 0,20"/>',
  block: ["Al Sadd SC","Al Sadd Club","Al Sadd FC","Al Gharafa SC","Al Duhail SC","Al Duhail FC","Al Rayyan SC","Al Rayyan Club","Al Wakrah SC","Al Khor SC","Umm Salal SC","Al Shahaniya SC","Muaither SC","Al Sailiya SC","Al Shamal SC","Madinat ash Shamal SC","Al Markhiya SC","Lusail SC","Al Kharaitiyat SC","Mesaieed SC","Al Ahli Doha","Al Arabi Doha","Al Jaish Doha","Qatar SC"],
  nation: {
    name: "Qatar", lang: "en", strength: 54,
    paper: "Al-Annabi Al-Riyadi", cupName: "Emir of Qatar Cup",
    groups: {
      "Doha": ["Doha","Al Sadd","Al Gharafa","Al Duhail","Al Waab","Al Markhiya","Madinat Khalifa","Al Thumama","Musheireb","Al Hilal"],
      "Municipalities": ["Al Rayyan","Al Wakrah","Al Khor","Umm Salal","Lusail","Al Shahaniya","Muaither","Al Sailiya","Mesaieed","Dukhan","Madinat ash Shamal","Simaisma","Al Kharaitiyat","Al Ruwais"]
    },
    tiers: [ { name: "Qatar Stars League", size: 12, rep: 54 }, { name: "Qatari Second Division", size: 10, rep: 40 } ],
    patterns: ["{c} SC","{c} Club","{c} FC","{c} Sports Club","Al Ahli {c}","Al Arabi {c}","Al Shabab {c}","Al Nasr {c}","Al Ittihad {c}","Al Jaish {c}","Al Najma {c}","Al Taawun {c}"],
    yearSuffix: 0,
    stadiums: ["{c} Stadium","{f} Stadium","{p} Stadium","{c} Sports Club Stadium"],
    features: ["Khalifa International","Jassim bin Hamad","Hamad bin Khalifa","Al Bayt","Education City"],
    ind: "en"
  }
});

