/* =====================================================================
   FOOTBALL GM v6 — 01 DATA
   Localized world data: name pools, nationalities, nations with region
   groups (real cities), default league pyramids, naming patterns.
   ===================================================================== */

const NAME_POOLS = {
  de: {
    first: ["Lukas","Leon","Finn","Jonas","Paul","Ben","Felix","Elias","Julian","Maximilian","Tim","Niklas","Jan","Tobias","Sebastian","Florian","Moritz","Fabian","Simon","Kevin","Philipp","Marco","Dennis","Robin","Nico","Lennart","Jannik","Malte","Timo","Marvin","Kai","Lars","Sven","Dominik","Patrick","Christoph","Benedikt","Konstantin","Vincent","Luis","Mats","Henrik","Till","Ole","Joshua","Yannick","Leroy","Jamal","Serge","Karim"],
    last: ["Müller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Schulz","Hoffmann","Schäfer","Koch","Bauer","Richter","Klein","Wolf","Schröder","Neumann","Schwarz","Zimmermann","Braun","Krüger","Hofmann","Hartmann","Lange","Werner","Krause","Lehmann","Köhler","Herrmann","König","Walter","Huber","Kaiser","Fuchs","Peters","Scholz","Möller","Weiß","Jung","Hahn","Schubert","Vogel","Friedrich","Keller","Günther","Frank","Berger","Winkler","Roth","Beck","Lorenz","Baumann","Albrecht","Ludwig","Seidel","Engel","Brandt","Sommer","Voigt"]
  },
  en: {
    first: ["Jack","Oliver","Harry","George","Charlie","Jacob","Alfie","Freddie","Archie","Oscar","Theo","Leo","Mason","James","William","Ethan","Lewis","Isaac","Joshua","Dylan","Henry","Edward","Samuel","Tyler","Ryan","Daniel","Matthew","Joseph","Adam","Callum","Ben","Tom","Kieran","Scott","Connor","Jordan","Reece","Aaron","Declan","Marcus","Jamie","Luke","Nathan","Kyle","Bradley","Jude","Cole","Trent","Bukayo","Ollie"],
    last: ["Smith","Jones","Williams","Taylor","Brown","Davies","Evans","Wilson","Thomas","Johnson","Roberts","Walker","Wright","Thompson","Robinson","White","Hughes","Edwards","Green","Hall","Lewis","Harris","Clarke","Jackson","Wood","Turner","Martin","Cooper","Hill","Ward","Morris","Moore","Clark","King","Baker","Harrison","Mitchell","Bell","Phillips","Cook","Bailey","Cox","Richardson","Watson","Morgan","Rogers","Reed","Price","Bennett","Gray","Shaw","Palmer","Holmes","Mills","Barnes","Knight","Lloyd","Butler","Russell","Barker"]
  },
  es: {
    first: ["Pablo","Alejandro","David","Daniel","Adrián","Sergio","Carlos","Javier","Jorge","Antonio","Álvaro","Raúl","Miguel","Óscar","Víctor","Mario","Rubén","Iván","Fernando","Alberto","Marcos","Diego","Gonzalo","Andrés","Francisco","Rodrigo","Manuel","Rafael","Santiago","Nicolás","Ignacio","Mateo","Bruno","Héctor","Luis","Iker","Borja","Asier","Unai","Mikel","Aitor","Hugo","Pedro","Dani","Nacho","Koke","Rodri","Gerard","Jordi","Marc"],
    last: ["García","González","Rodríguez","Fernández","López","Martínez","Sánchez","Pérez","Gómez","Martín","Jiménez","Hernández","Díaz","Moreno","Álvarez","Muñoz","Alonso","Gutiérrez","Romero","Navarro","Torres","Domínguez","Vázquez","Ramos","Gil","Serrano","Blanco","Molina","Morales","Suárez","Ortega","Castro","Ruiz","Delgado","Ortiz","Rubio","Marín","Sanz","Iglesias","Núñez","Medina","Garrido","Cortés","Castillo","Santos","Lozano","Guerrero","Cano","Prieto","Méndez","Vidal","Puig","Ferrer","Soler","Arrieta","Etxeberria","Zubizarreta","Aguirre"]
  },
  it: {
    first: ["Matteo","Lorenzo","Francesco","Leonardo","Alessandro","Davide","Andrea","Marco","Luca","Riccardo","Simone","Alessio","Edoardo","Federico","Filippo","Giacomo","Giovanni","Giuseppe","Niccolò","Stefano","Antonio","Carlo","Claudio","Daniele","Emanuele","Fabio","Giorgio","Mario","Mauro","Paolo","Pietro","Roberto","Salvatore","Valerio","Vincenzo","Gianluca","Manuel","Nicolò","Tommaso","Gabriele","Samuele","Christian","Mattia","Alberto","Enrico","Raffaele","Domenico","Sandro","Ciro","Gennaro"],
    last: ["Rossi","Russo","Ferrari","Esposito","Bianchi","Romano","Colombo","Ricci","Marino","Greco","Bruno","Gallo","Conti","De Luca","Mancini","Costa","Giordano","Rizzo","Lombardi","Moretti","Barbieri","Fontana","Santoro","Marini","Rinaldi","Caruso","Ferrara","Galli","Martini","Leone","Longo","Gentile","Martinelli","Vitale","Serra","Coppola","De Angelis","Ferretti","Grassi","Palumbo","Pellegrini","Testa","Valenti","Villa","Monti","Neri","Pagano","Parisi","Sala","Bellini","Fabbri","Cattaneo","Orlando","Messina","Amato","Silvestri"]
  },
  fr: {
    first: ["Lucas","Théo","Nathan","Hugo","Tom","Mathis","Raphaël","Enzo","Louis","Ethan","Axel","Tristan","Clément","Baptiste","Maxime","Quentin","Antoine","Julien","Romain","Pierre","Nicolas","Thomas","Vincent","Guillaume","Alexis","Benoît","Florian","Jérémy","Kevin","Matthieu","Olivier","Rémi","Sébastien","Yann","Cédric","Damien","Adrien","Bastien","Corentin","Dylan","Kylian","Ousmane","Moussa","Aurélien","Jules","Kingsley","Wesley","Randal","Mattéo","Warren"],
    last: ["Martin","Bernard","Dubois","Thomas","Robert","Richard","Petit","Durand","Leroy","Moreau","Simon","Laurent","Lefebvre","Michel","David","Bertrand","Roux","Vincent","Fournier","Morel","Girard","André","Mercier","Dupont","Lambert","Bonnet","François","Legrand","Garnier","Faure","Rousseau","Blanc","Guérin","Henry","Roussel","Perrin","Morin","Mathieu","Clément","Gauthier","Fontaine","Giraud","Barbier","Lemaire","Duval","Joly","Gaillard","Lacroix","Renard","Chevalier","Picard","Masson","Caron","Brun","Marchand","Aubert"]
  },
  nl: {
    first: ["Daan","Sem","Lucas","Luuk","Finn","Milan","Jesse","Thijs","Thomas","Ruben","Julian","Lars","Tim","Bram","Sander","Joris","Niels","Bas","Wouter","Maarten","Rick","Robin","Martijn","Dennis","Mark","Stefan","Jasper","Kees","Arjan","Wout","Pieter","Guus","Joost","Dirk","Arjen","Wesley","Davy","Jurriën","Quinten","Teun","Stijn","Jordy","Xavi","Noa","Calvin","Jeremie","Tijjani","Micky","Brian","Jorrel"],
    last: ["de Jong","Jansen","de Vries","van den Berg","van Dijk","Bakker","Janssen","Visser","Smit","Meijer","de Boer","Mulder","de Groot","Bos","Vos","Peters","Hendriks","van Leeuwen","Dekker","Brouwer","Dijkstra","Kok","Kuipers","Vermeer","Willems","Lammers","Jacobs","Blom","Nieuwenhuis","van der Laan","Snel","Groen","Bosman","Postma","Hoekstra","Timmermans","Otten","van Riel","Stam","Veenstra","Koster","Prins","Huisman","Schouten","Verbeek","Wijnaldum","Kramer","van Beek","Mertens","Claes","Maes","Wouters","Goossens","Peeters"]
  },
  pt: {
    first: ["João","Pedro","Rodrigo","Tiago","Diogo","Rúben","Bernardo","Gonçalo","Renato","Bruno","Nuno","André","Rafael","Miguel","Ricardo","Luís","Fábio","Hugo","Filipe","Rui","Vítor","Nélson","Francisco","Tomás","Duarte","Martim","Afonso","Henrique","Gabriel","Matheus","Lucas","Gustavo","Thiago","Leandro","Guilherme","Felipe","Vinícius","Marcelo","Danilo","Paulo","Otávio","Wendel","Everton","Igor","Caio","Murilo","Raphinha","Endrick","Savinho","Luiz"],
    last: ["Silva","Santos","Ferreira","Pereira","Costa","Oliveira","Rodrigues","Alves","Fernandes","Gonçalves","Sousa","Carvalho","Martins","Pinto","Ribeiro","Lopes","Marques","Azevedo","Monteiro","Cardoso","Correia","Teixeira","Coelho","Cunha","Fonseca","Moreira","Mendes","Gomes","Nunes","Melo","Dias","Cruz","Vieira","Ramos","Castro","Antunes","Baptista","Branco","Paiva","Pires","Sá","Valente","Vaz","Almeida","Andrade","Barbosa","Araújo","Nascimento","Lima","Souza","Moura","Neves","Rocha","Freitas"]
  },
  sv: {
    first: ["Erik","Lars","Anders","Johan","Karl","Oskar","Viktor","Filip","Gustav","Albin","Emil","Hugo","Axel","Ludvig","Isak","Linus","Jesper","Mattias","Niklas","Pontus","Sebastian","Robin","Kristoffer","Marcus","Joel","Adam","Alexander","Dejan","Anton","Elias","Samuel","Jonathan","Rasmus","Victor","Hampus","Melker","Dennis","Mikael","Andreas","Olof"],
    last: ["Andersson","Johansson","Karlsson","Nilsson","Eriksson","Larsson","Olsson","Persson","Svensson","Gustafsson","Pettersson","Jonsson","Jansson","Hansson","Bengtsson","Jönsson","Lindberg","Jakobsson","Magnusson","Lindström","Olofsson","Lindqvist","Lindgren","Axelsson","Berg","Bergström","Lundberg","Lind","Lundgren","Lundqvist","Mattsson","Berglund","Fredriksson","Sandberg","Henriksson","Forsberg","Sjöberg","Wallin","Engström","Danielsson"]
  },
  da: {
    first: ["Mads","Mikkel","Rasmus","Frederik","Christian","Jonas","Oliver","Magnus","Mathias","Emil","Lucas","Anders","Kasper","Martin","Thomas","Jesper","Nicolai","Simon","Andreas","Jens","Morten","Søren","Kristian","Victor","Jakob","Anton","Tobias","Casper","Philip","Mathias","Pierre","Joakim","Pione","Yussuf","Rasmus","Viktor","Jannik","Alexander","Daniel","Henrik"],
    last: ["Nielsen","Jensen","Hansen","Pedersen","Andersen","Christensen","Larsen","Sørensen","Rasmussen","Jørgensen","Petersen","Madsen","Kristensen","Olsen","Thomsen","Christiansen","Poulsen","Johansen","Møller","Mortensen","Knudsen","Jakobsen","Mikkelsen","Olesen","Frederiksen","Laursen","Henriksen","Lund","Schmidt","Eriksen","Holm","Kristiansen","Clausen","Simonsen","Svendsen","Andreasen","Iversen","Jeppesen","Vestergaard","Kjær"]
  },
  sc: {
    first: ["Callum","Andrew","Scott","Ryan","Kieran","Stuart","Craig","Grant","Fraser","Euan","Lewis","Ross","Jamie","Liam","Kyle","Connor","Aaron","Billy","Lyndon","Stephen","John","Gary","Kenny","Graeme","Alan","Paul","Barry","Declan","Lennon","Rory","Finlay","Cameron","Hamish","Angus","Duncan","Iain","Murray","Blair","Calum","Nathan"],
    last: ["Smith","Brown","Wilson","Campbell","Stewart","Thomson","Robertson","Anderson","MacDonald","Scott","Reid","Murray","Taylor","Clark","Ross","Watson","Morrison","Paterson","Young","Mitchell","Walker","Fraser","Miller","McDonald","Gray","Henderson","Hamilton","Johnston","Duncan","Graham","Ferguson","Kerr","Davidson","Bell","Cameron","Kelly","Martin","Hunter","Allan","McKenzie","McGregor","Christie","Tierney","McGinn","Gilmour","Shankland"]
  },
  ie: { first: ["Seamus","Conor","Cian","Darragh","Eoin","Oisín","Liam","Seán","Shane","Robbie","Aiden","Niall","Ciarán","Evan","Jason","Troy","Mikey","Nathan","Callum","Dara"],
        last: ["Murphy","Kelly","O'Brien","Byrne","Ryan","O'Connor","Walsh","McCarthy","Doyle","Kennedy","Lynch","Quinn","O'Sullivan","Brennan","Duffy","Keane","Coleman","Egan","Hendrick","Collins"] },
  ch: { first: ["Luca","Noah","Nico","Fabian","Silvan","Remo","Granit","Denis","Manuel","Yann","Ricardo","Breel","Kevin","Dan","Cedric","Michel","Renato","Djibril","Ruben","Leonidas"],
        last: ["Müller","Meier","Schmid","Keller","Weber","Huber","Gerber","Brunner","Baumann","Frei","Moser","Widmer","Graf","Wyss","Steiner","Kälin","Suter","Bühler","Egli","Rüegg"] },
  hr: { first: ["Luka","Ivan","Marko","Mateo","Josip","Ante","Nikola","Dario","Domagoj","Mario","Toni","Filip","Lovro","Borna","Mislav","Duje","Joško","Martin","Petar","Dominik"],
        last: ["Horvat","Kovačević","Babić","Marić","Jurić","Novak","Knežević","Vuković","Pavlović","Perić","Tomić","Matić","Božić","Grgić","Šimić","Radić","Blažević","Lončar","Petrović","Kolar"] },
  rs: { first: ["Nemanja","Aleksandar","Dušan","Luka","Stefan","Nikola","Filip","Marko","Uroš","Miloš","Lazar","Strahinja","Sergej","Andrija","Veljko","Ognjen","Vanja","Darko","Nenad","Zoran"],
        last: ["Jovanović","Petrović","Nikolić","Marković","Đorđević","Stojanović","Ilić","Stanković","Pavlović","Milošević","Popović","Todorović","Živković","Radovanović","Lukić","Kostić","Gudelj","Maksimović","Babić","Obradović"] },
  pl: { first: ["Jakub","Kamil","Piotr","Mateusz","Krzysztof","Łukasz","Bartosz","Michał","Tomasz","Paweł","Szymon","Adrian","Karol","Przemysław","Sebastian","Kacper","Oskar","Maciej","Arkadiusz","Grzegorz"],
        last: ["Nowak","Kowalski","Wiśniewski","Wójcik","Kamiński","Zieliński","Szymański","Woźniak","Dąbrowski","Kozłowski","Jankowski","Mazur","Krawczyk","Piotrowski","Grabowski","Pawłowski","Michalski","Król","Wieczorek","Jabłoński"] },
  cz: { first: ["Tomáš","Jan","Jakub","Lukáš","Martin","Ondřej","Petr","David","Adam","Matěj","Filip","Vojtěch","Antonín","Pavel","Michal","Václav","Ladislav","Vladimír","Jiří","Patrik"],
        last: ["Novák","Svoboda","Novotný","Dvořák","Černý","Procházka","Kučera","Veselý","Horák","Němec","Marek","Pospíšil","Hájek","Jelínek","Král","Růžička","Beneš","Fiala","Sedláček","Doležal"] },
  no: { first: ["Martin","Ole","Kristian","Sander","Jonas","Magnus","Henrik","Mathias","Sondre","Fredrik","Eirik","Håkon","Morten","Stian","Jørgen","Tobias","Aksel","Oscar","Leo","Birger"],
        last: ["Hansen","Johansen","Olsen","Larsen","Andersen","Pedersen","Nilsen","Kristiansen","Jensen","Berg","Haugen","Dahl","Halvorsen","Moen","Bakken","Solberg","Strand","Lie","Ødegård","Thorsen"] },
  tr: { first: ["Emre","Burak","Cengiz","Hakan","Arda","Kerem","Mert","Ozan","Ferdi","Kaan","Orkun","Yusuf","Barış","Çağlar","Umut","Merih","Salih","Oğuz","Abdülkadir","Semih"],
        last: ["Yılmaz","Kaya","Demir","Şahin","Çelik","Yıldız","Yıldırım","Öztürk","Aydın","Özdemir","Arslan","Doğan","Kılıç","Aslan","Çetin","Kara","Koç","Kurt","Özkan","Şimşek"] },
  ar: { first: ["Lautaro","Julián","Enzo","Alexis","Rodrigo","Nicolás","Leandro","Gonzalo","Thiago","Facundo","Valentín","Exequiel","Nahuel","Lisandro","Germán","Cristian","Marcos","Franco","Agustín","Joaquín"],
        last: ["González","Rodríguez","Gómez","Fernández","López","Díaz","Martínez","Pérez","García","Sánchez","Romero","Sosa","Álvarez","Torres","Ruiz","Ramírez","Flores","Acosta","Benítez","Medina"] },
  uy: { first: ["Federico","Rodrigo","Darwin","Ronald","Matías","Facundo","Maximiliano","Giorgian","Sebastián","Agustín","Nahitan","Mathías","Manuel","Brian","Nicolás"],
        last: ["Pereira","Rodríguez","González","Fernández","Silva","Martínez","Sosa","Suárez","Méndez","Olivera","Araújo","Viña","Cáceres","Torreira","Ugarte"] },
  co: { first: ["James","Juan","Luis","Jhon","Davinson","Yerry","Wilmar","Jefferson","Duván","Rafael","Mateus","Carlos","Jorge","Andrés","Daniel"],
        last: ["Rodríguez","Cuadrado","Díaz","Sánchez","Mina","Barrios","Lerma","Zapata","Borja","Arias","Uribe","Muñoz","Mojica","Castaño","Ospina"] },
  sn: { first: ["Moussa","Cheikh","Ismaïla","Idrissa","Pape","Mamadou","Abdou","Youssouf","Ibrahima","Lamine","Boulaye","Nampalys","Krépin","Habib","Bamba"],
        last: ["Diop","Ndiaye","Sarr","Gueye","Sow","Fall","Faye","Diallo","Cissé","Mbaye","Thiam","Seck","Ba","Niang","Dieng"] },
  ng: { first: ["Victor","Samuel","Wilfred","Kelechi","Alex","Chidera","Emmanuel","Joe","Ahmed","Moses","Taiwo","Kenneth","Paul","Nnamdi","Ademola"],
        last: ["Okafor","Nwankwo","Adeyemi","Eze","Chukwu","Okonkwo","Balogun","Olatunji","Obi","Ajayi","Adebayo","Ibe","Nnaji","Okoro","Uche"] },
  gh: { first: ["Kwame","Kofi","Yaw","Kwabena","Kwasi","Thomas","Mohammed","Jordan","Andre","Daniel","Joseph","Abdul","Inaki","Tariq","Kamaldeen"],
        last: ["Mensah","Boateng","Asante","Owusu","Appiah","Addo","Amartey","Ofori","Adjei","Agyemang","Badu","Quaye","Sarpong","Opoku","Acheampong"] },
  ci: { first: ["Yaya","Serge","Wilfried","Franck","Sébastien","Seko","Max","Jean-Philippe","Ibrahim","Simon","Odilon","Evan","Christian","Oumar","Hamed"],
        last: ["Koné","Kouassi","Bamba","Fofana","Coulibaly","Yao","Kouamé","Konan","Traoré","Diomandé","Ouattara","N'Guessan","Sangaré","Zoro","Gbamin"] },
  ma: { first: ["Achraf","Hakim","Youssef","Sofiane","Noussair","Azzedine","Bilal","Ayoub","Selim","Munir","Nayef","Abdelhamid","Ilias","Amine","Zakaria"],
        last: ["Benali","El Amrani","Bennani","Alaoui","Tazi","Chraibi","Idrissi","Berrada","Fassi","Lahlou","Ouazzani","Kettani","El Haddadi","Ziani","Boukhari"] },
  dz: { first: ["Riyad","Ismaël","Islam","Youcef","Saïd","Aïssa","Rayan","Adam","Nabil","Farès","Ramy","Mehdi","Houssem","Anis","Yacine"],
        last: ["Belkacem","Bensaïd","Hamdi","Mansouri","Saadi","Boudiaf","Zerrouki","Haddad","Brahimi","Bouzid","Mahrez","Cherki","Aït-Nouri","Benrahma","Slimani"] },
  jp: { first: ["Takumi","Daichi","Kaoru","Ritsu","Wataru","Hiroki","Takehiro","Kou","Yuto","Shogo","Ao","Ayase","Takefusa","Junya","Keito"],
        last: ["Tanaka","Suzuki","Takahashi","Watanabe","Ito","Yamamoto","Nakamura","Kobayashi","Kato","Yoshida","Yamada","Sasaki","Matsumoto","Inoue","Kimura"] },
  kr: { first: ["Min-jae","Jae-sung","Kang-in","Hee-chan","Woo-yeong","Seung-ho","Ji-sung","In-beom","Gue-sung","Young-woo","Hyun-jun","Jun-ho","Tae-hwan","Dong-won","Sang-ho"],
        last: ["Kim","Lee","Park","Choi","Jung","Kang","Cho","Yoon","Jang","Lim","Han","Oh","Seo","Shin","Kwon"] },
  us: { first: ["Tyler","Christian","Weston","Brenden","Josh","Tim","Gio","Ricardo","Chris","Matt","Zack","Kellyn","Folarin","Malik","Cade"],
        last: ["Adams","Johnson","Miller","Davis","Wilson","Moore","Taylor","Anderson","Thomas","Jackson","White","Harris","Robinson","Carter","Turner"] },
  mx: { first: ["Hirving","Raúl","Edson","Guillermo","Andrés","Carlos","Jesús","Héctor","Diego","Alexis","Orbelín","Uriel","César","Luis","Santiago","Érick","Julián","Roberto","Jorge","Rodolfo","Marco","Fernando","Alan","Kevin","Ángel","Gerardo","Javier","Israel","Jonathan","Óscar"], last: ["Hernández","Jiménez","Álvarez","Lozano","Guardado","Herrera","Moreno","Ochoa","Corona","Vega","Pineda","Antuna","Gallardo","Montes","Sánchez","Romo","Araujo","Vásquez","Orozco","Rodríguez","Martínez","González","Ramírez","Flores","Torres","Gutiérrez","Chávez","Mendoza","Castillo","Ruiz","Salcedo","Aguirre","Pizarro","Reyes","Cervantes"], female: ["Charlyn","Kiana","Lizbeth","Katty","Alison","María","Jacqueline","Rebeca","Scarlett","Nicolette","Diana","Fernanda","Daniela","Karla","Ximena","Valeria","Paola","Andrea"] },
  br: { first: ["Gabriel","Lucas","Matheus","Guilherme","Rafael","Pedro","Thiago","Bruno","Felipe","Rodrigo","Vinícius","Marquinhos","Éder","Fabinho","Allan","Casemiro","Richarlison","Antony","Gabigol","Paulinho"],
        last: ["Silva","Santos","Oliveira","Souza","Lima","Pereira","Ferreira","Costa","Rodrigues","Alves","Nascimento","Carvalho","Barbosa","Ribeiro","Martins","Araújo","Gomes","Moreira","Rocha","Cavalcanti"] }
};

/* Nationality registry: code -> { name, adj, flag, pool, eu } */
/* female first names per pool (women's football) */
const FEMALE_NAMES = {
  de: ["Lena","Anna","Laura","Lea","Sophie","Marie","Julia","Hannah","Lisa","Sarah","Johanna","Paula","Carolin","Kathrin","Svenja","Melanie","Alexandra","Giulia","Klara","Lina","Merle","Pia","Jule","Sydney","Franziska","Nicole","Tabea","Selina","Vivien","Sara","Felicitas","Janina"],
  en: ["Lucy","Ellen","Beth","Chloe","Alex","Keira","Lauren","Millie","Georgia","Jess","Rachel","Leah","Mary","Alessia","Ella","Grace","Hannah","Jordan","Niamh","Katie","Lotte","Esme","Maya","Freya","Poppy","Sophie","Amber","Holly","Megan","Isobel"],
  es: ["Alexia","Aitana","Irene","Mariona","Jennifer","Olga","Laia","Salma","Patricia","Esther","Lucía","Ona","Cata","Teresa","Marta","Claudia","Athenea","Sheila","Vicky","Nerea","Andrea","Paula","Carla","Alba","Leila","Rocío","Maite","Amaiur","Inma","María"],
  it: ["Cristiana","Barbara","Sara","Valentina","Manuela","Martina","Elena","Lisa","Giulia","Arianna","Laura","Aurora","Chiara","Alia","Federica","Francesca","Benedetta","Michela","Eleonora","Sofia","Alice","Beatrice","Giorgia","Emma","Ilaria","Veronica","Roberta","Annamaria"],
  fr: ["Wendie","Eugénie","Kadidiatou","Grace","Marie-Antoinette","Sakina","Selma","Amandine","Delphine","Clara","Kenza","Élisa","Pauline","Laura","Estelle","Maëlle","Léa","Chloé","Manon","Inès","Camille","Julie","Sandie","Viviane","Ève","Aïssatou","Constance","Margaux","Oriane","Émilie"],
  nl: ["Vivianne","Lieke","Jill","Danielle","Sherida","Daniëlle","Victoria","Jackie","Lineth","Esmee","Damaris","Katja","Romée","Lize","Kerstin","Jill","Sanne","Anouk","Merel","Fleur","Lotte","Femke","Iris","Noor","Sanne","Wieke","Dominique","Stefanie","Renate"],
  pt: ["Jéssica","Kika","Dolores","Carole","Tatiana","Diana","Ana","Andreia","Lúcia","Catarina","Francisca","Inês","Joana","Beatriz","Mariana","Sara","Carolina","Rita","Marta","Filipa","Matilde","Daniela","Sílvia","Bárbara","Lara","Leonor","Alícia","Cláudia"],
  sv: ["Hedvig","Magdalena","Fridolina","Kosovare","Stina","Nathalie","Filippa","Amanda","Johanna","Julia","Elin","Linda","Hanna","Sofia","Madelen","Rebecka","Emma","Olivia","Moa","Anna","Ebba","Tove","Wilma","Alva","Klara","Maja","Freja","Lina"],
  da: ["Pernille","Nadia","Sanne","Signe","Katrine","Stine","Simone","Rikke","Sofie","Emma","Josefine","Kathrine","Amalie","Frederikke","Karen","Mathilde","Janni","Luna","Caroline","Line","Cecilie","Ida","Laura","Maja","Freja","Clara","Nanna"],
  sc: ["Kim","Erin","Caroline","Rachel","Jen","Claire","Lisa","Martha","Emma","Fiona","Kirsty","Lauren","Sophie","Nicola","Chloe","Rebecca","Christy","Hayley","Leanne","Megan","Kelly","Jane","Eilidh","Morven","Iona","Ailsa","Isla","Kirsten"],
  ie: ["Katie","Niamh","Denise","Louise","Ruesha","Megan","Aoife","Sinéad","Heather","Áine","Ciara","Saoirse","Orla","Roisin","Clodagh","Emma","Kyra","Chloe","Grainne","Siobhan","Caoimhe","Eabha","Dearbhla"],
  ch: ["Lia","Ramona","Géraldine","Ana-Maria","Noelle","Riola","Coumba","Nadine","Viola","Svenja","Luana","Sandrine","Seraina","Alisha","Meriame","Iman","Julia","Livia","Nina","Elvira","Lara","Malin","Leela"],
  hr: ["Ana","Iva","Petra","Maja","Lucija","Marija","Katarina","Ivana","Mateja","Sara","Nika","Dora","Ema","Lana","Tena","Klara","Mia","Lea","Paula","Martina","Helena","Barbara"],
  rs: ["Jovana","Jelena","Milica","Ana","Marija","Nevena","Tijana","Dragana","Vesna","Sofija","Teodora","Mina","Katarina","Nina","Anđela","Sanja","Ivana","Maja","Tamara","Jana","Andrea"],
  pl: ["Ewa","Katarzyna","Anna","Natalia","Dominika","Adriana","Paulina","Weronika","Julia","Magdalena","Aleksandra","Zofia","Martyna","Karolina","Agnieszka","Oliwia","Marta","Joanna","Kinga","Klaudia","Wiktoria"],
  cz: ["Kateřina","Tereza","Lucie","Eva","Petra","Barbora","Veronika","Michaela","Klára","Andrea","Aneta","Markéta","Simona","Karolína","Kristýna","Denisa","Adéla","Nikola","Lenka","Zuzana","Jana"],
  no: ["Ada","Caroline","Guro","Ingrid","Maren","Frida","Tuva","Julie","Vilde","Thea","Emilie","Karina","Lisa","Maria","Kristine","Synne","Elisabeth","Sophie","Signe","Marte","Hege"],
  tr: ["Didem","Ebru","Büşra","Ece","Eda","Zeynep","Elif","Melike","Yağmur","Selin","İpek","Derya","Gizem","Kübra","Nazlı","Sevgi","Cansu","Aylin","Esra","Sibel"],
  ar: ["Estefanía","Florencia","Yamila","Mariana","Vanina","Sofía","Belén","Romina","Camila","Agustina","Milagros","Lorena","Miriam","Paulina","Dalila","Micaela","Julieta","Aldana","Rocío"],
  uy: ["Esperanza","Pilar","Yamila","Carolina","Stephanie","Sindy","Wendy","Belén","Lucía","Valentina","Camila","Florencia","Juliana","Ximena","Josefina","Agustina"],
  co: ["Linda","Mayra","Catalina","Leicy","Daniela","Manuela","Lorena","Natalia","Sandra","Yoreli","Liana","Carolina","Isabella","Mariana","Ana María","Gabriela","Valentina"],
  sn: ["Nguénar","Safiétou","Mama","Awa","Fatou","Aminata","Khady","Ndèye","Mariama","Seynabou","Coumba","Dieynaba","Astou","Rokhaya","Adama","Binta"],
  ng: ["Asisat","Rasheedat","Uchenna","Chiamaka","Ifeoma","Osinachi","Onome","Francisca","Toni","Rita","Gift","Blessing","Esther","Halimat","Ngozi","Chioma","Peace","Deborah"],
  gh: ["Grace","Evelyn","Princella","Portia","Elizabeth","Abena","Akosua","Ama","Afua","Adwoa","Yaa","Efua","Esi","Mavis","Janet","Ruth","Doris","Priscilla"],
  ci: ["Josée","Ines","Rita","Sandrine","Nadège","Christelle","Aminata","Fatou","Mariam","Salimata","Awa","Nina","Laetitia","Rebecca","Rosine","Blandine"],
  ma: ["Ghizlane","Rosella","Sanaa","Najat","Ibtissam","Fatima","Salma","Yasmin","Nouhaila","Zineb","Kenza","Imane","Hanane","Sara","Anissa","Nesryne"],
  dz: ["Ines","Louisa","Naïma","Lina","Amira","Sarah","Yasmine","Nesrine","Meriem","Kenza","Samia","Rym","Lydia","Imane","Chahinez","Asma"],
  jp: ["Saki","Yui","Hina","Mana","Riko","Fuka","Aoba","Yuka","Momoko","Jun","Moeka","Aya","Nanami","Rikako","Miyabi","Kiko","Honoka","Ayaka"],
  kr: ["Ji-so","Min-ah","Hye-ri","So-hyun","Geum-min","Young-ju","Seul-gi","Da-bin","Ha-eun","Ye-eun","Soo-ah","Yu-jin","Seo-yeon","Ji-won","Chae-rin","Eun-ji"],
  us: ["Alex","Megan","Rose","Sophia","Trinity","Mallory","Lindsey","Crystal","Emily","Naomi","Ashley","Tierna","Casey","Kelley","Julie","Andi","Lynn","Savannah","Hailie","Olivia","Taylor","Morgan","Jaedyn"],
  br: ["Marta","Debinha","Beatriz","Kerolin","Adriana","Geyse","Ary","Tamires","Rafaelle","Lorena","Duda","Luana","Gabi","Antônia","Letícia","Thaís","Ludmila","Bruna","Yasmim","Kathellen"]
};
for (const k in FEMALE_NAMES) if (NAME_POOLS[k]) NAME_POOLS[k].female = FEMALE_NAMES[k];

/* women's leagues per nation — names are generic (no real sponsors) */
const WOMEN_TIERS = {
  de: [{ name: "Frauen-Bundesliga", size: 12, rep: 62 }, { name: "2. Frauen-Bundesliga", size: 14, rep: 44 }],
  en: [{ name: "Women's Super League", size: 12, rep: 66 }, { name: "Women's Championship", size: 12, rep: 46 }],
  es: [{ name: "Liga Femenina", size: 16, rep: 64 }, { name: "Segunda Femenina", size: 16, rep: 44 }],
  it: [{ name: "Serie A Femminile", size: 10, rep: 54 }, { name: "Serie B Femminile", size: 14, rep: 38 }],
  fr: [{ name: "Première Ligue", size: 12, rep: 62 }, { name: "Seconde Ligue", size: 12, rep: 42 }],
  nl: [{ name: "Vrouwen Eredivisie", size: 12, rep: 52 }, { name: "Vrouwen Eerste Divisie", size: 12, rep: 36 }],
  pt: [{ name: "Liga Feminina", size: 12, rep: 46 }, { name: "Segunda Liga Feminina", size: 12, rep: 32 }],
  be: [{ name: "Super League Vrouwen", size: 10, rep: 44 }, { name: "Eerste Nationale Vrouwen", size: 12, rep: 30 }],
  at: [{ name: "Frauen-Bundesliga", size: 10, rep: 44 }, { name: "2. Frauen-Liga", size: 12, rep: 30 }],
  se: [{ name: "Damallsvenskan", size: 14, rep: 56 }, { name: "Elitettan", size: 14, rep: 38 }],
  dk: [{ name: "Kvindeligaen", size: 8, rep: 46 }, { name: "Kvinde 1. Division", size: 10, rep: 32 }],
  sc: [{ name: "Women's Premier League", size: 12, rep: 44 }, { name: "Women's Championship", size: 10, rep: 30 }],
  us: [{ name: "Women's National League", size: 14, rep: 64 }, { name: "Women's Super Division", size: 12, rep: 44 }],
  br: [{ name: "Série A Feminina", size: 16, rep: 50 }, { name: "Série A2 Feminina", size: 16, rep: 34 }],
  mx: [{ name: "Liga Femenil", size: 18, rep: 50 }],
  jp: [{ name: "Japan Women's League", size: 12, rep: 54 }, { name: "Nadeshiko League", size: 12, rep: 38 }],
  au: [{ name: "A-Grade Women", size: 12, rep: 48 }],
  kr: [{ name: "Women's K League", size: 8, rep: 40 }],
  ar: [{ name: "Primera Femenina", size: 16, rep: 38 }],
  co: [{ name: "Liga Femenina", size: 16, rep: 36 }],
  ma: [{ name: "Botola Féminine", size: 12, rep: 32 }],
  ng: [{ name: "Women's Football League", size: 14, rep: 38 }]
};
const WOMEN_CLUB_PATTERNS = { us: ["{c} Courage", "{c} Spirit", "{c} Pride"], au: ["{c} Women FC"], jp: ["{c} Ladies", "{c} Beleza"], kr: ["{c} WFC"], ng: ["{c} Queens", "{c} Angels"], br: ["{c} Feminino", "Iranduba {c}"], ar: ["UAI {c}", "{c} Femenino"], co: ["{c} Femenino"], mx: ["{c} Femenil"], ma: ["AS {c} Féminine"], de: ["FFC {c}", "Turbine {c}", "Frauen-SC {c}", "SC {c} 1990"], at: ["FFC {c}", "SKN {c} Frauen"], en: ["{c} Ladies", "{c} Women FC", "{c} Belles"], sc: ["{c} Ladies", "{c} Women FC"], es: ["CD {c} Femenino", "{c} FF", "EDF {c}"], it: ["{c} Women", "ASD {c} Femminile"], fr: ["FCF {c}", "{c} Féminin", "AS {c} Féminines"], nl: ["VV {c} Vrouwen", "{c} Ladies"], be: ["{c} Ladies", "Femina {c}"], pt: ["{c} Feminino", "CF {c}"], se: ["{c} DFF", "{c} Damfotboll", "Kvarnsveden {c}"], dk: ["{c} Kvindefodbold", "Fortuna {c}"] };
const WOMEN_TEAM_SUFFIX = { us: "Women", au: "Women", jp: "Ladies", kr: "Women", ng: "Queens", br: "Feminino", ar: "Femenino", co: "Femenino", mx: "Femenil", ma: "Féminin", de: "Frauen", at: "Frauen", en: "Women", sc: "Women", es: "Femenino", it: "Women", fr: "Féminines", nl: "Vrouwen", be: "Women", pt: "Feminino", se: "Dam", dk: "Kvinder" };

const NATIONALITIES = {
  de:{name:"Germany",adj:"German",flag:"🇩🇪",pool:"de"},
  en:{name:"England",adj:"English",flag:"🏴",pool:"en"},
  es:{name:"Spain",adj:"Spanish",flag:"🇪🇸",pool:"es"},
  it:{name:"Italy",adj:"Italian",flag:"🇮🇹",pool:"it"},
  fr:{name:"France",adj:"French",flag:"🇫🇷",pool:"fr"},
  nl:{name:"Netherlands",adj:"Dutch",flag:"🇳🇱",pool:"nl"},
  pt:{name:"Portugal",adj:"Portuguese",flag:"🇵🇹",pool:"pt"},
  be:{name:"Belgium",adj:"Belgian",flag:"🇧🇪",pool:"be"},
  at:{name:"Austria",adj:"Austrian",flag:"🇦🇹",pool:"de"},
  se:{name:"Sweden",adj:"Swedish",flag:"🇸🇪",pool:"sv"},
  dk:{name:"Denmark",adj:"Danish",flag:"🇩🇰",pool:"da"},
  sc:{name:"Scotland",adj:"Scottish",flag:"🏴",pool:"sc"},
  ie:{name:"Ireland",adj:"Irish",flag:"🇮🇪",pool:"ie"},
  ch:{name:"Switzerland",adj:"Swiss",flag:"🇨🇭",pool:"ch"},
  hr:{name:"Croatia",adj:"Croatian",flag:"🇭🇷",pool:"hr"},
  rs:{name:"Serbia",adj:"Serbian",flag:"🇷🇸",pool:"rs"},
  pl:{name:"Poland",adj:"Polish",flag:"🇵🇱",pool:"pl"},
  cz:{name:"Czechia",adj:"Czech",flag:"🇨🇿",pool:"cz"},
  no:{name:"Norway",adj:"Norwegian",flag:"🇳🇴",pool:"no"},
  tr:{name:"Türkiye",adj:"Turkish",flag:"🇹🇷",pool:"tr"},
  ar:{name:"Argentina",adj:"Argentine",flag:"🇦🇷",pool:"ar"},
  uy:{name:"Uruguay",adj:"Uruguayan",flag:"🇺🇾",pool:"uy"},
  co:{name:"Colombia",adj:"Colombian",flag:"🇨🇴",pool:"co"},
  br:{name:"Brazil",adj:"Brazilian",flag:"🇧🇷",pool:"br"},
  sn:{name:"Senegal",adj:"Senegalese",flag:"🇸🇳",pool:"sn"},
  ng:{name:"Nigeria",adj:"Nigerian",flag:"🇳🇬",pool:"ng"},
  gh:{name:"Ghana",adj:"Ghanaian",flag:"🇬🇭",pool:"gh"},
  ci:{name:"Ivory Coast",adj:"Ivorian",flag:"🇨🇮",pool:"ci"},
  ma:{name:"Morocco",adj:"Moroccan",flag:"🇲🇦",pool:"ma"},
  dz:{name:"Algeria",adj:"Algerian",flag:"🇩🇿",pool:"dz"},
  jp:{name:"Japan",adj:"Japanese",flag:"🇯🇵",pool:"jp"},
  kr:{name:"South Korea",adj:"Korean",flag:"🇰🇷",pool:"kr"},
  us:{name:"USA",adj:"American",flag:"🇺🇸",pool:"us"},
  mx:{name:"Mexico",adj:"Mexican",flag:"🇲🇽",pool:"mx"},
  au:{name:"Australia",adj:"Australian",flag:"🇦🇺",pool:"en"},
  dd:{name:"East Germany",adj:"East German",flag:"",pool:"de"}
};

/* Foreign player origins per host language — weighted */
const FOREIGN_MIX = {
  de:{at:4,ch:4,pl:3,hr:3,rs:2,tr:3,cz:2,nl:2,dk:2,fr:2,gh:1,jp:2,kr:1,us:1,br:1,ci:1,no:1},
  en:{sc:4,ie:4,fr:2,es:2,pt:2,ng:2,gh:2,us:2,br:2,nl:2,de:1,be:2,ar:1,ma:1,jp:1,no:1,dk:1},
  es:{ar:4,uy:3,co:3,br:3,pt:2,fr:2,ma:2,sn:1,it:1,hr:1,rs:1},
  it:{ar:4,br:3,uy:2,rs:2,hr:2,fr:2,es:2,pl:2,sn:1,ng:1,ma:1,ch:1},
  fr:{sn:4,ci:4,ma:3,dz:3,be:2,pt:2,br:2,ng:1,gh:1,es:1,ch:1},
  nl:{be:4,ma:3,de:2,dk:2,se:2,no:1,br:1,gh:1,ng:1,jp:1,rs:1},
  pt:{br:6,ar:2,uy:2,co:2,es:2,ng:1,sn:1,ci:1,rs:1},
  be:{nl:4,fr:3,ma:2,ci:2,sn:1,ng:1,gh:1,dk:1,hr:1,br:1},
  at:{de:5,ch:2,hr:3,rs:2,cz:2,pl:1,tr:2,gh:1,ng:1,jp:1},
  se:{no:3,dk:3,ng:1,gh:1,rs:1,us:1,br:1,is:0},
  dk:{se:3,no:3,de:1,nl:1,ng:1,gh:1,rs:1},
  sc:{en:5,ie:4,no:1,dk:1,nl:1,us:1,au:0},
  br:{ar:2,uy:2,co:2,pt:1}, ar:{uy:3,co:2,br:1}, co:{ar:2,uy:1,br:1},
  us:{mx:3,co:2,ar:2,en:2,jp:1,gh:1,ng:1,br:2,de:1,fr:1}, mx:{ar:3,co:3,uy:2,br:1,us:1},
  jp:{br:3,kr:3,au:1,us:1}, kr:{br:3,jp:2,au:1}, dd:{dd:1}, ma:{sn:3,dz:2,ci:2,fr:1}, ng:{gh:3,ci:2,sn:1}, au:{en:3,sc:1,jp:1,kr:1,nl:1,us:1}
};

/* Nations with region groups. Cities listed roughly by size within each group.
   Region group names double as regional-division names. */
const NATIONS = {
  de: { id:"de", name:"Germany", flag:"🇩🇪", lang:"de", strength:88, paper:"Fußball-Rundschau", cupName:"Deutscher Pokal",
    groups: {
      "Nord":["Hamburg","Bremen","Hannover","Kiel","Lübeck","Braunschweig","Oldenburg","Osnabrück","Wolfsburg","Göttingen","Flensburg","Lüneburg","Wilhelmshaven","Emden","Celle","Hildesheim","Norderstedt","Meppen","Cuxhaven","Bremerhaven","Neumünster","Delmenhorst","Stade","Goslar"],
      "Nordost":["Berlin","Leipzig","Dresden","Rostock","Magdeburg","Halle","Chemnitz","Jena","Erfurt","Cottbus","Potsdam","Zwickau","Aue","Schwerin","Greifswald","Neubrandenburg","Plauen","Gera","Weimar","Görlitz","Stralsund","Dessau","Bautzen","Babelsberg"],
      "West":["Dortmund","Köln","Düsseldorf","Essen","Duisburg","Bochum","Gelsenkirchen","Mönchengladbach","Bielefeld","Münster","Aachen","Wuppertal","Oberhausen","Krefeld","Paderborn","Bonn","Leverkusen","Siegen","Hamm","Lippstadt","Solingen","Gütersloh","Wiedenbrück","Velbert"],
      "Südwest":["Frankfurt","Stuttgart","Mannheim","Karlsruhe","Freiburg","Mainz","Kaiserslautern","Saarbrücken","Offenbach","Darmstadt","Wiesbaden","Kassel","Heidelberg","Ulm","Pforzheim","Koblenz","Trier","Homburg","Heilbronn","Reutlingen","Aalen","Walldorf","Gießen","Fulda"],
      "Bayern":["München","Nürnberg","Augsburg","Fürth","Regensburg","Ingolstadt","Würzburg","Bayreuth","Burghausen","Unterhaching","Schweinfurt","Aschaffenburg","Memmingen","Rosenheim","Landshut","Erlangen","Bamberg","Passau","Kempten","Hof","Coburg","Straubing","Ansbach","Illertissen"]
    },
    tiers: [ {name:"Bundesliga",size:18,rep:88}, {name:"2. Bundesliga",size:18,rep:72}, {name:"3. Liga",size:20,rep:58},
             {name:"Regionalliga",size:18,rep:42,regional:true,promo:1} ],
    patterns:["FC {c}","SV {c}","VfB {c}","VfL {c}","1. FC {c}","SC {c}","TSV {c}","SpVgg {c}","Borussia {c}","Eintracht {c}","Fortuna {c}","Alemannia {c}","Rot-Weiss {c}","Union {c}","Arminia {c}","Kickers {c}","SSV {c}","FSV {c}","TuS {c}","Viktoria {c}","Preußen {c}","Dynamo {c}","Hansa {c}","Blau-Weiß {c}","Wacker {c}","Germania {c}","Sportfreunde {c}"],
    yearSuffix:0.25,
    stadiums:["Stadion {c}","Sportpark {c}","{c} Arena","Waldstadion {c}","Stadion am {f}","Volksstadion {c}","Parkstadion {c}"],
    features:["Rhein","Bruchweg","Stadtwald","Berg","See","Ring","Hafen","Wall","Zoo","Böllenfalltor"],
    ind:"de" },
  en: { id:"en", name:"England", flag:"🏴", lang:"en", strength:92, paper:"The Football Chronicle", cupName:"National Challenge Cup",
    groups: {
      "North":["Manchester","Liverpool","Leeds","Sheffield","Newcastle","Birmingham","Sunderland","Middlesbrough","Hull","Bradford","Nottingham","Leicester","Derby","Stoke","Coventry","Wolverhampton","Blackburn","Burnley","Preston","Bolton","Wigan","Blackpool","Huddersfield","Barnsley","Rotherham","Doncaster","Oldham","Stockport","Carlisle","York","Darlington","Hartlepool","Chester","Halifax","Rochdale","Walsall","Scunthorpe","Grimsby","Lincoln","Mansfield"],
      "South":["London","Bristol","Southampton","Portsmouth","Brighton","Reading","Oxford","Plymouth","Norwich","Ipswich","Luton","Watford","Bournemouth","Exeter","Swindon","Cambridge","Colchester","Gillingham","Crawley","Cheltenham","Bath","Maidstone","Dartford","Woking","Aldershot","Eastbourne","Torquay","Yeovil","Weymouth","Southend","Croydon","Barnet","Bromley","Enfield","Dagenham","Sutton","Ealing","Greenwich","Wycombe","Stevenage","Northampton","Peterborough"]
    },
    tiers: [ {name:"Premier League",size:20,rep:92}, {name:"Championship",size:24,rep:74}, {name:"League One",size:24,rep:60},
             {name:"League Two",size:24,rep:50}, {name:"National League",size:22,rep:40,regional:true,promo:2} ],
    patterns:["{c} United","{c} City","{c} Town","{c} Rovers","{c} Athletic","{c} Wanderers","{c} Albion","{c} County","{c} FC","AFC {c}","{c} Borough","{c} Rangers","{c} Villa","{c} Orient","Sporting {c}","{c} Dynamos"],
    yearSuffix:0,
    stadiums:["{c} Park","{c} Road","The {c} Stadium","{f} Park","{f} Lane","{f} Ground","The {f}"],
    features:["Victoria","Meadow","Riverside","Kingsway","Valley","Castle","Abbey","Station","Brunton","Fellows","Priestfield","Hillside"],
    ind:"en" },
  es: { id:"es", name:"Spain", flag:"🇪🇸", lang:"es", strength:90, paper:"Diario del Balón", cupName:"Copa Nacional",
    groups: {
      "Norte":["Bilbao","San Sebastián","Vitoria","Santander","Oviedo","Gijón","Pamplona","Logroño","Vigo","A Coruña","Ourense","Lugo","Pontevedra","Ferrol","Burgos","León","Valladolid","Salamanca","Zamora","Palencia","Ponferrada","Irún","Eibar","Avilés"],
      "Este":["Barcelona","Valencia","Zaragoza","Castellón","Alicante","Elche","Girona","Tarragona","Lleida","Sabadell","Terrassa","Badalona","Huesca","Teruel","Palma","Ibiza","Reus","Manresa","Villarreal","Alcoy","Gandía","Mataró","Figueres","Dénia"],
      "Centro":["Madrid","Getafe","Leganés","Alcorcón","Fuenlabrada","Móstoles","Alcalá","Toledo","Albacete","Guadalajara","Talavera","Ciudad Real","Cuenca","Badajoz","Cáceres","Mérida","Las Palmas","Santa Cruz","Segovia","Ávila","Majadahonda","Pozuelo","Tres Cantos","Puertollano"],
      "Sur":["Sevilla","Málaga","Granada","Córdoba","Almería","Cádiz","Huelva","Jaén","Murcia","Cartagena","Marbella","Algeciras","Jerez","Linares","Motril","Lorca","San Fernando","Écija","Antequera","Ceuta","Melilla","Estepona","Lucena","Úbeda"]
    },
    tiers: [ {name:"Primera División",size:20,rep:90}, {name:"Segunda División",size:22,rep:72}, {name:"Primera Federación",size:20,rep:56},
             {name:"Segunda Federación",size:18,rep:42,regional:true,promo:1} ],
    patterns:["Real {c}","{c} CF","CD {c}","UD {c}","Atlético {c}","Racing {c}","Deportivo {c}","SD {c}","CF {c}","Club {c}","Sporting {c}","Real Club {c}","{c} FC","CE {c}","Unión {c}","Arenas {c}"],
    yearSuffix:0,
    stadiums:["Estadio Municipal de {c}","Estadio {p}","Campo de {c}","Nuevo Estadio de {c}","Estadio de la Ciudad de {c}","Estadio {f}"],
    features:["El Sardinero","La Rosaleda","Los Cármenes","El Molinón","La Romareda","El Plantío","Anoeta","Riazor"],
    ind:"es" },
  it: { id:"it", name:"Italy", flag:"🇮🇹", lang:"it", strength:88, paper:"Corriere del Pallone", cupName:"Coppa Nazionale",
    groups: {
      "Nord":["Milano","Torino","Genova","Bergamo","Brescia","Verona","Venezia","Padova","Vicenza","Trieste","Udine","Como","Monza","Novara","Alessandria","Cremona","Piacenza","Parma","Mantova","Trento","Bolzano","Lecco","Pavia","Varese"],
      "Centro":["Roma","Firenze","Bologna","Modena","Reggio Emilia","Ferrara","Rimini","Cesena","Ancona","Pesaro","Perugia","Terni","Livorno","Pisa","Arezzo","Siena","Empoli","Lucca","Pescara","Ascoli","Latina","Frosinone","Viterbo","Carrara"],
      "Sud":["Napoli","Bari","Palermo","Catania","Salerno","Lecce","Taranto","Foggia","Cagliari","Messina","Reggio Calabria","Cosenza","Catanzaro","Crotone","Avellino","Benevento","Caserta","Potenza","Trapani","Siracusa","Andria","Brindisi","Sassari","Matera"]
    },
    tiers: [ {name:"Serie A",size:20,rep:88}, {name:"Serie B",size:20,rep:70}, {name:"Serie C",size:20,rep:52,regional:true,promo:1} ],
    patterns:["AC {c}","US {c}","SS {c}","{c} Calcio","AS {c}","FC {c}","Virtus {c}","Pro {c}","Real {c}","Unione {c}","Sporting {c}","Polisportiva {c}","{c} 1908","Città di {c}"],
    yearSuffix:0,
    stadiums:["Stadio Comunale {c}","Stadio {p}","Stadio Città di {c}","Arena {c}","Stadio {f}"],
    features:["del Mare","dei Pini","Olimpico","del Conero","delle Alpi","San Nicola"],
    ind:"it" },
  fr: { id:"fr", name:"France", flag:"🇫🇷", lang:"fr", strength:82, paper:"Le Ballon Quotidien", cupName:"Coupe Nationale",
    groups: {
      "Nord":["Paris","Lille","Lens","Amiens","Rouen","Le Havre","Caen","Valenciennes","Dunkerque","Reims","Beauvais","Boulogne","Calais","Versailles","Créteil","Saint-Denis","Orléans","Chartres","Cherbourg","Évreux","Arras","Douai","Compiègne","Saint-Quentin"],
      "Est":["Lyon","Strasbourg","Metz","Nancy","Saint-Étienne","Grenoble","Dijon","Besançon","Mulhouse","Troyes","Épinal","Colmar","Annecy","Chambéry","Clermont-Ferrand","Sochaux","Bourg-en-Bresse","Villefranche","Thionville","Sedan","Auxerre","Mâcon","Belfort","Chalon"],
      "Ouest":["Nantes","Bordeaux","Rennes","Brest","Angers","Le Mans","Lorient","Vannes","Laval","Tours","Quimper","Saint-Malo","La Roche-sur-Yon","Niort","Poitiers","Limoges","Cholet","Saint-Brieuc","Guingamp","Châteauroux","Saint-Nazaire","Concarneau","La Rochelle","Angoulême"],
      "Sud":["Marseille","Nice","Montpellier","Toulouse","Nîmes","Toulon","Perpignan","Ajaccio","Bastia","Pau","Bayonne","Béziers","Avignon","Cannes","Aix-en-Provence","Martigues","Narbonne","Sète","Rodez","Agen","Tarbes","Fréjus","Arles","Istres"]
    },
    tiers: [ {name:"Ligue 1",size:18,rep:82}, {name:"Ligue 2",size:18,rep:66}, {name:"National",size:18,rep:52},
             {name:"National 2",size:16,rep:40,regional:true,promo:1} ],
    patterns:["FC {c}","AS {c}","Olympique {c}","Stade {c}","RC {c}","SC {c}","US {c}","AJ {c}","En Avant {c}","Racing {c}","{c} FC","SM {c}","Stade Olympique {c}","ES {c}","Red Star {c}","Girondins {c}"],
    yearSuffix:0,
    stadiums:["Stade Municipal de {c}","Stade {p}","Stade de la Ville","Stade du {f}","Stade {c}"],
    features:["Parc","Lac","Moulin","Château","Ray","Moustoir","Roudourou","Hainaut"],
    ind:"fr" },
  nl: { id:"nl", name:"Netherlands", flag:"🇳🇱", lang:"nl", strength:76, paper:"Het Voetbal Dagblad", cupName:"Nationale Beker",
    groups: {
      "West":["Amsterdam","Rotterdam","Den Haag","Utrecht","Haarlem","Leiden","Alkmaar","Dordrecht","Delft","Zaandam","Almere","Amersfoort","Hilversum","Katwijk","Spakenburg","Velsen","Volendam","Hoofddorp","Gouda","Zoetermeer","Schiedam","Vlaardingen","Rijnsburg","Noordwijk"],
      "Oost":["Eindhoven","Groningen","Enschede","Nijmegen","Arnhem","Tilburg","Breda","Zwolle","Deventer","Heerenveen","Leeuwarden","Maastricht","Venlo","Sittard","Kerkrade","Heerlen","Emmen","Apeldoorn","Helmond","Oss","Doetinchem","Almelo","Waalwijk","Roermond"]
    },
    tiers: [ {name:"Eredivisie",size:18,rep:76}, {name:"Eerste Divisie",size:20,rep:60}, {name:"Tweede Divisie",size:18,rep:46},
             {name:"Derde Divisie",size:16,rep:36,regional:true,promo:1} ],
    patterns:["FC {c}","{c}","SC {c}","Go Ahead {c}","Sparta {c}","Vitesse {c}","VV {c}","SV {c}","Fortuna {c}","Roda {c}","Heracles {c}","RKC {c}","NAC {c}","PEC {c}","{c} Boys","Excelsior {c}","HFC {c}","De Graafschap {c}"],
    yearSuffix:0,
    stadiums:["Stadion {c}","Sportpark {f}","{c} Arena","Het {f}stadion","De {f}"],
    features:["Kuip","Vijverberg","Oosterpark","Goffert","Abe Lenstra","Galgenwaard","Polman","Adelaarshorst"],
    ind:"nl" },
  pt: { id:"pt", name:"Portugal", flag:"🇵🇹", lang:"pt", strength:76, paper:"Jornal da Bola", cupName:"Taça Nacional",
    groups: {
      "Norte":["Porto","Braga","Guimarães","Vila Nova de Gaia","Matosinhos","Famalicão","Barcelos","Chaves","Vizela","Paços de Ferreira","Penafiel","Viseu","Aveiro","Santa Maria da Feira","Covilhã","Vila Real","Bragança","Amarante","Fafe","Felgueiras","Trofa","Maia","Póvoa de Varzim","Espinho"],
      "Sul":["Lisboa","Setúbal","Faro","Portimão","Coimbra","Leiria","Estoril","Amadora","Sintra","Almada","Barreiro","Évora","Beja","Olhão","Loulé","Santarém","Torres Vedras","Caldas da Rainha","Mafra","Oeiras","Funchal","Ponta Delgada","Tomar","Alverca"]
    },
    tiers: [ {name:"Primeira Liga",size:18,rep:76}, {name:"Segunda Liga",size:18,rep:58}, {name:"Liga 3",size:12,rep:44,regional:true,promo:1} ],
    patterns:["SC {c}","FC {c}","CD {c}","GD {c}","Vitória {c}","Sporting {c}","União {c}","Académico {c}","Desportivo {c}","Atlético {c}","Clube {c}","CF {c}","Os {c}"],
    yearSuffix:0,
    stadiums:["Estádio Municipal de {c}","Estádio {p}","Estádio da Cidade de {c}","Estádio {f}"],
    features:["do Mar","da Luz Nova","do Bonfim","dos Arcos","do Restelo","Capital"],
    ind:"pt" },
  be: { id:"be", name:"Belgium", flag:"🇧🇪", lang:"be", strength:70, paper:"Het Voetbalnieuws", cupName:"Beker van België",
    groups: {
      "Vlaanderen":["Brugge","Antwerpen","Gent","Leuven","Mechelen","Genk","Hasselt","Kortrijk","Oostende","Aalst","Lier","Sint-Truiden","Beveren","Lokeren","Roeselare","Waregem","Westerlo","Deinze","Knokke","Turnhout","Geel","Tienen","Lommel","Denderleeuw"],
      "Wallonië":["Brussel","Liège","Charleroi","Namur","Mons","La Louvière","Tournai","Mouscron","Eupen","Seraing","Verviers","Virton","Tubize","Wavre","Arlon","Visé","Huy","Nivelles","Anderlecht","Molenbeek","Waterloo","Couvin","Durbuy","Sprimont"]
    },
    tiers: [ {name:"Pro League",size:16,rep:70}, {name:"Challenger Pro League",size:16,rep:54}, {name:"Nationale 1",size:16,rep:42},
             {name:"Tweede Afdeling",size:16,rep:32,regional:true,promo:1} ],
    patterns:["KV {c}","KRC {c}","RSC {c}","Standard {c}","Royal {c}","Club {c}","Cercle {c}","Sporting {c}","KAA {c}","RWD {c}","Union {c}","FC {c}","Excelsior {c}","Olympic {c}","Patro {c}"],
    yearSuffix:0,
    stadiums:["Stadion {c}","Stade {p}","Sportpark {c}","Stade du {f}","{f}stadion"],
    features:["Pairay","Tivoli","Kehrweg","Mambourg","Bosuil","Freethiel"],
    ind:"nl" },
  at: { id:"at", name:"Austria", flag:"🇦🇹", lang:"de", strength:62, paper:"Fußball-Echo", cupName:"ÖFB-Cup",
    groups: {
      "Ost":["Wien","Graz","Linz","St. Pölten","Wiener Neustadt","Klagenfurt","Villach","Eisenstadt","Mödling","Baden","Amstetten","Steyr","Wels","Horn","Kapfenberg","Leoben","Hartberg","Wolfsberg","Krems","Traiskirchen","Favoriten","Floridsdorf","Simmering","Donaustadt"],
      "West":["Salzburg","Innsbruck","Bregenz","Dornbirn","Lustenau","Altach","Kufstein","Wattens","Kitzbühel","Schwaz","Hohenems","Feldkirch","Saalfelden","Grödig","Wörgl","Imst","Telfs","Bischofshofen","Seekirchen","Anif"]
    },
    tiers: [ {name:"Bundesliga",size:12,rep:62}, {name:"2. Liga",size:16,rep:48}, {name:"Regionalliga",size:16,rep:36,regional:true,promo:1} ],
    patterns:["SK {c}","SV {c}","FC {c}","Austria {c}","Rapid {c}","Admira {c}","Wacker {c}","SC {c}","Blau-Weiß {c}","WSG {c}","Sturm {c}","ASK {c}","Union {c}","First Vienna"],
    yearSuffix:0.2,
    stadiums:["Stadion {c}","Sportzentrum {c}","Arena {c}","Waldstadion {c}"],
    features:[], ind:"de" },
  se: { id:"se", name:"Sweden", flag:"🇸🇪", lang:"sv", strength:58, paper:"Fotbollsbladet", cupName:"Svenska Cupen",
    groups: {
      "Södra":["Göteborg","Malmö","Helsingborg","Norrköping","Kalmar","Halmstad","Jönköping","Växjö","Trelleborg","Landskrona","Borås","Varberg","Lund","Kristianstad","Ljungskile","Skövde","Linköping","Karlskrona","Ängelholm","Falkenberg","Sölvesborg","Uddevalla","Trollhättan","Oskarshamn"],
      "Norra":["Stockholm","Solna","Uppsala","Västerås","Örebro","Eskilstuna","Gävle","Sundsvall","Umeå","Östersund","Luleå","Falun","Karlstad","Södertälje","Norrtälje","Nyköping","Enköping","Sandviken","Degerfors","Täby","Huddinge","Haninge","Skellefteå","Sundbyberg"]
    },
    tiers: [ {name:"Allsvenskan",size:16,rep:58}, {name:"Superettan",size:16,rep:44}, {name:"Ettan",size:16,rep:34,regional:true,promo:1} ],
    patterns:["{c} FF","{c}s IF","IFK {c}","{c} BK","IF {c}","{c} FK","BK {c}","{c} IS","GIF {c}","{c} AIK","Djurgårdens {c}","{c} SK"],
    yearSuffix:0,
    stadiums:["{c} Arena","{c} IP","{f}vallen","{c} Stadion"],
    features:["Gamla","Nya","Sjö","Strand","Rå","Guldfågel","Eleda"], ind:"sv" },
  dk: { id:"dk", name:"Denmark", flag:"🇩🇰", lang:"da", strength:60, paper:"Boldbladet", cupName:"Landspokalen",
    groups: {
      "Øst":["København","Lyngby","Helsingør","Hillerød","Roskilde","Køge","Næstved","Slagelse","Holbæk","Nykøbing","Ølstykke","Glostrup","Ballerup","Hvidovre","Frederiksberg","Østerbro","Valby","Amager","Taastrup","Kalundborg"],
      "Vest":["Aarhus","Aalborg","Odense","Esbjerg","Randers","Silkeborg","Viborg","Horsens","Vejle","Herning","Kolding","Fredericia","Skive","Thisted","Hobro","Hjørring","Middelfart","Svendborg","Holstebro","Ikast","Sønderborg","Aabenraa","Varde","Frederikshavn"]
    },
    tiers: [ {name:"Superligaen",size:12,rep:60}, {name:"1. Division",size:12,rep:46}, {name:"2. Division",size:12,rep:36,regional:true,promo:1} ],
    patterns:["{c} BK","{c} IF","FC {c}","{c} FF","Boldklubben {c}","{c} Fremad","AC {c}","B.{y} {c}","{c} Boldklub","AGF {c}"],
    yearSuffix:0,
    stadiums:["{c} Stadion","{c} Park","{f} Park","{c} Arena"],
    features:["Energi","Blue Water","Cepheus","Nature"], ind:"da" },
  sc: { id:"sc", name:"Scotland", flag:"🏴", lang:"sc", strength:60, paper:"The Terrace Herald", cupName:"Scottish Challenge Cup",
    groups: {
      "West":["Glasgow","Paisley","Kilmarnock","Greenock","Motherwell","Hamilton","Airdrie","Ayr","Dumbarton","Clydebank","Coatbridge","Stranraer","Dumfries","Cumbernauld","East Kilbride","Irvine","Govan","Partick","Maryhill","Troon"],
      "East":["Edinburgh","Aberdeen","Dundee","Inverness","Perth","Dunfermline","Falkirk","Kirkcaldy","Livingston","Stirling","Montrose","Arbroath","Forfar","Elgin","Peterhead","Brechin","Alloa","Cowdenbeath","Leith","Musselburgh"]
    },
    tiers: [ {name:"Premiership",size:12,rep:60}, {name:"Championship",size:10,rep:44}, {name:"League One",size:10,rep:34,regional:true,promo:1} ],
    patterns:["{c} FC","{c} Athletic","{c} Thistle","{c} Rovers","{c} United","{c} City","{c} Academicals","{c} Rangers","Heart of {c}","{c} Albion","{c} Star","Queen's Park {c}"],
    yearSuffix:0,
    stadiums:["{c} Park","{f} Park","The {c} Ground","{f} Road"],
    features:["Tynecastle","Firhill","Somerset","Recreation","Station","Links","Gayfield","Palmerston"], ind:"en" },
  br: { id:"br", name:"Brazil", flag:"🇧🇷", lang:"pt", pool:"br", conf:"CONMEBOL", strength:86, paper:"Gazeta do Futebol", cupName:"Copa do Brasil Nacional",
    groups: {
      "Sudeste":["São Paulo","Rio de Janeiro","Belo Horizonte","Santos","Campinas","Niterói","Juiz de Fora","Ribeirão Preto","Sorocaba","Uberlândia","Vitória","Bragança","Mirassol","Americana","Volta Redonda","Piracicaba"],
      "Sul":["Porto Alegre","Curitiba","Florianópolis","Caxias do Sul","Joinville","Criciúma","Londrina","Pelotas","Chapecó","Maringá","Blumenau","Ponta Grossa"],
      "Nordeste":["Salvador","Recife","Fortaleza","Natal","Maceió","João Pessoa","Aracaju","São Luís","Teresina","Campina Grande","Feira de Santana","Caruaru"],
      "Centro-Norte":["Goiânia","Brasília","Belém","Manaus","Cuiabá","Campo Grande","Anápolis","Palmas","Porto Velho","Macapá"]
    },
    tiers: [ {name:"Série A",size:20,rep:80}, {name:"Série B",size:20,rep:64}, {name:"Série C",size:20,rep:50} ],
    patterns:["{c} FC","Esporte Clube {c}","Atlético {c}","Sport {c}","América {c}","Clube Náutico {c}","União {c}","Ferroviário {c}","Grêmio {c}","Operário {c}","Guarani {c}","Associação {c}"],
    yearSuffix:0, stadiums:["Estádio {c}","Arena {c}","Estádio {p}","Estádio do {f}"], features:["Morumbi","Pacaembu","Castelão","Barradão","Couto","Serra Dourada","Mangueirão"], ind:"pt" },
  ar: { id:"ar", name:"Argentina", flag:"🇦🇷", lang:"es", pool:"ar", conf:"CONMEBOL", strength:84, paper:"El Gráfico Deportivo", cupName:"Copa Argentina Nacional",
    groups: {
      "Buenos Aires":["Buenos Aires","Avellaneda","La Plata","Quilmes","Lanús","Banfield","Lomas de Zamora","Morón","San Justo","Tigre","Florencio Varela","Sarandí","Victoria","Temperley"],
      "Interior":["Rosario","Córdoba","Mendoza","Santa Fe","Tucumán","Mar del Plata","Salta","San Juan","Paraná","Bahía Blanca","Jujuy","Santiago del Estero","Rafaela","Junín","Neuquén","Corrientes"]
    },
    tiers: [ {name:"Primera División",size:20,rep:78}, {name:"Primera Nacional",size:20,rep:60}, {name:"Primera B",size:18,rep:46} ],
    patterns:["Club Atlético {c}","{c} Juniors","Estudiantes de {c}","Gimnasia de {c}","Deportivo {c}","Sportivo {c}","Talleres de {c}","Unión de {c}","Colón de {c}","{c} Central","Defensores de {c}","Almirante {c}"],
    yearSuffix:0, stadiums:["Estadio {c}","Estadio {p}","El Monumental de {c}","Estadio del {f}"], features:["Bosque","Parque","Gigante","Cilindro","Fortín","Palacio"], ind:"es" },
  co: { id:"co", name:"Colombia", flag:"🇨🇴", lang:"es", pool:"co", conf:"CONMEBOL", strength:70, paper:"El Balón Colombiano", cupName:"Copa Colombia Nacional",
    groups: { "Andina":["Bogotá","Medellín","Cali","Bucaramanga","Manizales","Pereira","Ibagué","Tunja","Neiva","Pasto","Armenia","Envigado","Palmira","Popayán"], "Caribe":["Barranquilla","Cartagena","Santa Marta","Montería","Valledupar","Sincelejo","Riohacha","Villavicencio","Cúcuta","Yopal"] },
    tiers: [ {name:"Primera A",size:20,rep:66}, {name:"Primera B",size:16,rep:48} ],
    patterns:["Atlético {c}","Deportivo {c}","Independiente {c}","América de {c}","Real {c}","Unión {c}","Once {c}","Cortuluá {c}","Fortaleza {c}","Boyacá {c}"],
    yearSuffix:0, stadiums:["Estadio {c}","Estadio {p}","Estadio Metropolitano de {c}"], features:["Atanasio","Campín","Pascual"], ind:"es" },
  us: { id:"us", name:"USA", flag:"🇺🇸", lang:"en", pool:"us", conf:"CONCACAF", strength:72, paper:"The Soccer Dispatch", cupName:"National Open Cup",
    groups: { "East":["New York","Boston","Philadelphia","Atlanta","Miami","Washington","Charlotte","Orlando","Pittsburgh","Baltimore","Tampa","Nashville","Richmond","Louisville","Cincinnati","Columbus","Detroit","Cleveland"], "West":["Los Angeles","Seattle","Portland","San Jose","San Diego","Denver","Salt Lake City","Phoenix","Las Vegas","Sacramento","Dallas","Houston","Austin","Kansas City","Chicago","Minneapolis","St. Louis","Albuquerque"] },
    tiers: [ {name:"National Soccer League",size:24,rep:70}, {name:"Championship Soccer League",size:20,rep:52}, {name:"League Soccer One",size:16,rep:40,regional:true,promo:1} ],
    patterns:["{c} FC","{c} United","{c} SC","Sporting {c}","{c} Athletic","{c} Rovers","Real {c}","{c} City","{c} Galaxy Stars","{c} Legion","{c} Republic","{c} Blaze"],
    yearSuffix:0, stadiums:["{c} Stadium","{c} Soccer Park","{p} Field","{f} Park"], features:["Riverfront","Harbor","Lakeside","Union","Liberty","Pioneer"], ind:"en" },
  mx: { id:"mx", name:"Mexico", flag:"🇲🇽", lang:"es", pool:"mx", conf:"CONCACAF", strength:74, paper:"Diario del Futbol", cupName:"Copa México Nacional",
    groups: { "Centro":["Ciudad de México","Puebla","Toluca","Querétaro","Pachuca","León","Guadalajara","Aguascalientes","Morelia","Irapuato","Celaya","Cuernavaca","Zacatecas","San Luis Potosí"], "Norte":["Monterrey","Tijuana","Chihuahua","Torreón","Hermosillo","Culiacán","Mazatlán","Ciudad Juárez","Saltillo","Durango","Mexicali","Tampico","Veracruz","Mérida","Cancún","Oaxaca"] },
    tiers: [ {name:"Liga Nacional",size:18,rep:72}, {name:"Liga de Ascenso",size:16,rep:52} ],
    patterns:["Club {c}","Atlético {c}","Deportivo {c}","Real {c}","Tigres de {c}","Pumas de {c}","Rayos de {c}","Club Necaxa {c}","Cruz Azul {c}","Leones de {c}","Tuzos de {c}","Gallos de {c}"],
    yearSuffix:0, stadiums:["Estadio {c}","Estadio {p}","Estadio Universitario de {c}","Estadio {f}"], features:["Azteca","Jalisco","Cuauhtémoc","Nemesio","Victoria"], ind:"es" },
  jp: { id:"jp", name:"Japan", flag:"🇯🇵", lang:"en", pool:"jp", conf:"AFC", strength:72, paper:"Football Nippon Times", cupName:"Emperor's Challenge Cup",
    groups: { "East":["Tokyo","Yokohama","Kawasaki","Saitama","Sapporo","Sendai","Chiba","Kashima","Kashiwa","Niigata","Mito","Utsunomiya","Kofu","Machida"], "West":["Osaka","Kobe","Kyoto","Nagoya","Hiroshima","Fukuoka","Kumamoto","Okayama","Tokushima","Kagoshima","Nagasaki","Shizuoka","Iwata","Kanazawa","Matsumoto","Tosu"] },
    tiers: [ {name:"Japan Premier League",size:18,rep:70}, {name:"Japan League Two",size:20,rep:54}, {name:"Japan League Three",size:18,rep:42} ],
    patterns:["{c} FC","FC {c}","{c} United","{c} Blaze","{c} Frontale","Sanga {c}","{c} Gamba","{c} Trinity","{c} Ardija","{c} Wings","Sporting {c}","{c} Rovers"],
    yearSuffix:0, stadiums:["{c} Stadium","{c} Athletic Stadium","{c} Football Stadium","{f} Park"], features:["Bay","Castle","Sakura","River","Harbour"], ind:"en" },
  kr: { id:"kr", name:"South Korea", flag:"🇰🇷", lang:"en", pool:"kr", conf:"AFC", strength:66, paper:"Korea Football Daily", cupName:"National Football Cup",
    groups: { "North":["Seoul","Incheon","Suwon","Seongnam","Goyang","Anyang","Bucheon","Gimpo","Ansan","Hwaseong","Cheongju","Chuncheon","Gangneung"], "South":["Busan","Daegu","Ulsan","Gwangju","Daejeon","Jeonju","Pohang","Changwon","Gimhae","Jeju","Gimcheon","Mokpo","Suncheon"] },
    tiers: [ {name:"K Premier League",size:12,rep:64}, {name:"K League Two",size:13,rep:48} ],
    patterns:["{c} FC","FC {c}","{c} United","{c} Citizen","{c} Hyundai Stars","{c} Steelers","{c} Bluewings","{c} Dragons","{c} Tigers","{c} Suns"],
    yearSuffix:0, stadiums:["{c} Stadium","{c} World Cup Stadium","{c} Sports Complex"], features:["Bay","Mountain","Sea"], ind:"en" },
  ma: { id:"ma", name:"Morocco", flag:"🇲🇦", lang:"fr", pool:"ma", conf:"CAF", strength:60, paper:"Le Stade Marocain", cupName:"Coupe du Trône",
    groups: { "Nord":["Casablanca","Rabat","Tanger","Fès","Kénitra","Tétouan","Meknès","Salé","Mohammédia","El Jadida","Oujda","Nador"], "Sud":["Marrakech","Agadir","Safi","Béni Mellal","Khouribga","Settat","Laâyoune","Berrechid","Essaouira","Tiznit"] },
    tiers: [ {name:"Botola Première",size:16,rep:56}, {name:"Botola Deuxième",size:16,rep:40} ],
    patterns:["Raja {c}","Wydad {c}","FUS {c}","MAS {c}","Hassania {c}","Olympique {c}","Chabab {c}","Ittihad {c}","Moghreb {c}","Renaissance {c}","Difaâ {c}","Kawkab {c}"],
    yearSuffix:0, stadiums:["Stade de {c}","Stade {p}","Grand Stade de {c}"], features:["Honneur","Municipal","Adrar"], ind:"fr" },
  ng: { id:"ng", name:"Nigeria", flag:"🇳🇬", lang:"en", pool:"ng", conf:"CAF", strength:56, paper:"The Nigerian Football Times", cupName:"Federation Cup",
    groups: { "South":["Lagos","Ibadan","Port Harcourt","Benin City","Enugu","Aba","Owerri","Uyo","Calabar","Abeokuta","Akure","Warri","Ilorin","Asaba"], "North":["Kano","Abuja","Kaduna","Jos","Maiduguri","Sokoto","Katsina","Lafia","Makurdi","Bauchi","Gombe","Zaria"] },
    tiers: [ {name:"Premier Football League",size:20,rep:50}, {name:"National League",size:20,rep:36} ],
    patterns:["{c} United","{c} Rangers","{c} Stars","{c} Pillars","{c} Tornadoes","{c} Warriors","Sunshine {c}","{c} Sharks","{c} Dolphins","{c} Queens Park","{c} Babes","Heartland {c}"],
    yearSuffix:0, stadiums:["{c} Township Stadium","{c} Stadium","{p} Stadium"], features:["Liberation","Township","Unity"], ind:"en" },
  au: { id:"au", name:"Australia", flag:"🇦🇺", lang:"en", pool:"en", conf:"AFC", strength:60, paper:"The Southern Football Herald", cupName:"Australia Cup",
    groups: { "East":["Sydney","Brisbane","Newcastle","Gold Coast","Canberra","Wollongong","Central Coast","Townsville","Sunshine Coast","Cairns"], "South-West":["Melbourne","Adelaide","Perth","Geelong","Hobart","Ballarat","Bendigo","Launceston","Darwin","Fremantle"] },
    tiers: [ {name:"A-Grade League",size:12,rep:58}, {name:"National Premier League",size:16,rep:42} ],
    patterns:["{c} FC","{c} City","{c} Victory","{c} United","{c} Wanderers","{c} Jets","{c} Glory","{c} Roar","{c} Mariners","{c} Olympic","{c} Knights","{c} Strikers"],
    yearSuffix:0, stadiums:["{c} Oval","{c} Park","{c} Stadium","{f} Reserve"], features:["Harbour","Coastal","Parramatta","Hindmarsh","Olympic"], ind:"en" }
};
/* East Germany — only offered for start years before 1991; merges into Germany in 1991 */
NATIONS.dd = { id:"dd", name:"East Germany", flag:"", lang:"de", pool:"de", strength:70, paper:"Neue Fußball-Woche", cupName:"FDGB-Pokal", historic:{ until:1990 },
  groups: { "Nord":["Berlin","Rostock","Magdeburg","Schwerin","Potsdam","Frankfurt (Oder)","Cottbus","Neubrandenburg","Stralsund","Brandenburg","Halle","Dessau","Wismar","Greifswald","Stendal","Eisenhüttenstadt"],
            "Süd":["Leipzig","Dresden","Karl-Marx-Stadt","Jena","Erfurt","Zwickau","Aue","Gera","Riesa","Suhl","Plauen","Görlitz","Bautzen","Weimar","Merseburg","Meißen"] },
  tiers: [ {name:"DDR-Oberliga",size:14,rep:66}, {name:"DDR-Liga",size:16,rep:48,regional:true,promo:1} ],
  patterns:["BSG Motor {c}","BSG Chemie {c}","BSG Stahl {c}","SG Dynamo {c}","ASK Vorwärts {c}","BSG Aktivist {c}","BSG Lokomotive {c}","BSG Empor {c}","BSG Wismut {c}","BSG Energie {c}","BSG Turbine {c}","BSG Fortschritt {c}","BSG Aufbau {c}","FC Rot-Weiß {c}","TSG {c}","BSG Traktor {c}","BSG Post {c}","SC Einheit {c}"],
  yearSuffix:0.1, stadiums:["Stadion der Freundschaft {c}","Sportforum {c}","Stadion des Friedens {c}","Stadion {c}","Kurt-Wabbel-Stadion {c}"], features:["Elbe","Oder","Saale","Spree","Warnow"], ind:"de" };
for (const k in NATIONS) NATIONS[k].conf = NATIONS[k].conf || "UEFA";
const CONFEDERATIONS = { UEFA: "Europe", CONMEBOL: "South America", CONCACAF: "North & Central America", AFC: "Asia & Oceania", CAF: "Africa" };

/* Club names that would collide with world-famous real clubs — generator avoids these. */
const REAL_CLUB_BLOCKLIST = new Set(["Borussia Dortmund","Borussia Mönchengladbach","FC München","SC Freiburg","VfB Stuttgart","Eintracht Frankfurt","Hertha Berlin","Union Berlin","FC Köln","1. FC Köln","Hansa Rostock","Dynamo Dresden","Arminia Bielefeld","Fortuna Düsseldorf","Alemannia Aachen","Kickers Offenbach","Real Madrid","Atlético Madrid","FC Barcelona","Real Sociedad","Real Betis","Deportivo Alavés","Celta Vigo","Manchester United","Manchester City","Aston Villa","Newcastle United","Leeds United","West Ham United","Sheffield United","Sheffield Wednesday","Leicester City","Norwich City","Bristol City","Crystal Palace","AC Milano","AS Roma","SS Lazio","Inter Milano","Juventus Torino","Olympique Marseille","Olympique Lyon","Stade Rennes","PSV Eindhoven","Feyenoord Rotterdam","Ajax Amsterdam","FC Porto","Sporting Lisboa","Vitória Guimarães","Standard Liège","Club Brugge","Rapid Wien","Austria Wien","Sturm Graz","Celtic Glasgow","Rangers Glasgow","Glasgow Rangers","Aberdeen FC","Dundee United","Hibernian Edinburgh","Malmö FF","IFK Göteborg","FC København","Brøndby IF"]);

const INDUSTRY = [
  {k:"insurance", de:"Versicherung", en:"Insurance", es:"Seguros", it:"Assicurazioni", fr:"Assurances", nl:"Verzekeringen", pt:"Seguros", sv:"Försäkring", da:"Forsikring"},
  {k:"energy", de:"Energie", en:"Energy", es:"Energía", it:"Energia", fr:"Énergie", nl:"Energie", pt:"Energia", sv:"Energi", da:"Energi"},
  {k:"logistics", de:"Logistik", en:"Logistics", es:"Logística", it:"Logistica", fr:"Logistique", nl:"Logistiek", pt:"Logística", sv:"Logistik", da:"Logistik"},
  {k:"brewery", de:"Brauerei", en:"Brewery", es:"Cervezas", it:"Birra", fr:"Brasserie", nl:"Brouwerij", pt:"Cervejaria", sv:"Bryggeri", da:"Bryggeri"},
  {k:"bank", de:"Bank", en:"Building Society", es:"Banco", it:"Banca", fr:"Banque", nl:"Bank", pt:"Banco", sv:"Sparbank", da:"Sparekasse"},
  {k:"telecom", de:"Telekom", en:"Telecom", es:"Telecom", it:"Telecom", fr:"Télécom", nl:"Telecom", pt:"Telecom", sv:"Tele", da:"Tele"},
  {k:"motors", de:"Autohaus", en:"Motors", es:"Motor", it:"Motori", fr:"Automobiles", nl:"Autogroep", pt:"Motores", sv:"Bil", da:"Biler"},
  {k:"construction", de:"Bau", en:"Construction", es:"Construcciones", it:"Costruzioni", fr:"Construction", nl:"Bouw", pt:"Construções", sv:"Bygg", da:"Byg"},
  {k:"travel", de:"Reisen", en:"Holidays", es:"Viajes", it:"Viaggi", fr:"Voyages", nl:"Reizen", pt:"Viagens", sv:"Resor", da:"Rejser"},
  {k:"foods", de:"Feinkost", en:"Foods", es:"Alimentación", it:"Alimentari", fr:"Alimentaire", nl:"Voeding", pt:"Alimentar", sv:"Livs", da:"Fødevarer"},
  {k:"tech", de:"Digital", en:"Digital", es:"Digital", it:"Digitale", fr:"Numérique", nl:"Digitaal", pt:"Digital", sv:"Data", da:"Data"},
  {k:"steel", de:"Stahl", en:"Steel", es:"Aceros", it:"Acciai", fr:"Aciers", nl:"Staal", pt:"Aços", sv:"Stål", da:"Stål"},
  {k:"airline", de:"Air", en:"Airways", es:"Air", it:"Air", fr:"Air", nl:"Air", pt:"Air", sv:"Flyg", da:"Air"},
  {k:"pharma", de:"Pharma", en:"Pharma", es:"Farma", it:"Farma", fr:"Pharma", nl:"Farma", pt:"Farma", sv:"Farma", da:"Farma"}
];
const ROMANCE_LANGS = new Set(["es","it","fr","pt"]);
const KIT_BRANDS = ["Kestrel","Veloce","Nordhav","Arcos","Tempo","Falco","Vanta","Orbis","Hafnia","Meridian","Solace","Brisk"];

const CLUB_COLORS = [
  ["#b3202a","#ffffff"],["#1d3f8f","#ffffff"],["#136b3c","#ffffff"],["#e9b90c","#1b1b1b"],["#151515","#ffffff"],
  ["#6b1d3a","#7fb9e3"],["#d65a1e","#161616"],["#5a2a85","#ffffff"],["#1283c4","#ffffff"],["#b3202a","#e9b90c"],
  ["#0e2c5a","#e9b90c"],["#ffffff","#1d3f8f"],["#ffffff","#b3202a"],["#0f6b6b","#ffffff"],["#7d1f1f","#ffffff"],
  ["#2d7a2d","#e9b90c"],["#1b1b1b","#e9b90c"],["#8aa9d6","#1b1b1b"],["#c21f5b","#1b1b1b"],["#2a2a6e","#c21f1f"]
];

/* Positions (12) and their line group */
const POSITIONS = ["GK","RB","CB","LB","DM","CM","RM","LM","AM","RW","LW","ST"];
const POS_GROUP = {GK:"GK",RB:"DEF",CB:"DEF",LB:"DEF",DM:"MID",CM:"MID",RM:"MID",LM:"MID",AM:"MID",RW:"FWD",LW:"FWD",ST:"FWD"};
/* Familiarity between positions (symmetric, 0..1) */
const POS_ADJ = {
  GK:{},
  RB:{LB:.72,CB:.62,RM:.7,DM:.5,RW:.45},
  LB:{RB:.72,CB:.62,LM:.7,DM:.5,LW:.45},
  CB:{RB:.6,LB:.6,DM:.7},
  DM:{CB:.68,CM:.85,AM:.45},
  CM:{DM:.85,AM:.82,RM:.62,LM:.62},
  RM:{RW:.88,LM:.72,CM:.62,RB:.55,AM:.55},
  LM:{LW:.88,RM:.72,CM:.62,LB:.55,AM:.55},
  AM:{CM:.82,ST:.62,RW:.66,LW:.66,RM:.55,LM:.55},
  RW:{RM:.88,LW:.78,ST:.62,AM:.66},
  LW:{LM:.88,RW:.78,ST:.62,AM:.66},
  ST:{AM:.62,RW:.6,LW:.6}
};

/* Formations: slot positions + pitch coordinates (x 0-100 left→right, y 0-100 own goal→opp goal) */
const FORMATIONS = {
  "4-4-2":   [["GK",50,6],["RB",85,26],["CB",62,22],["CB",38,22],["LB",15,26],["RM",85,55],["CM",62,50],["CM",38,50],["LM",15,55],["ST",60,82],["ST",40,82]],
  "4-3-3":   [["GK",50,6],["RB",85,26],["CB",62,22],["CB",38,22],["LB",15,26],["DM",50,42],["CM",68,55],["CM",32,55],["RW",82,78],["ST",50,85],["LW",18,78]],
  "4-2-3-1": [["GK",50,6],["RB",85,26],["CB",62,22],["CB",38,22],["LB",15,26],["DM",62,42],["DM",38,42],["RW",82,68],["AM",50,66],["LW",18,68],["ST",50,86]],
  "4-1-4-1": [["GK",50,6],["RB",85,26],["CB",62,22],["CB",38,22],["LB",15,26],["DM",50,40],["RM",85,58],["CM",62,56],["CM",38,56],["LM",15,58],["ST",50,85]],
  "3-5-2":   [["GK",50,6],["CB",72,22],["CB",50,19],["CB",28,22],["RM",88,52],["DM",50,40],["CM",66,56],["CM",34,56],["LM",12,52],["ST",60,83],["ST",40,83]],
  "3-4-3":   [["GK",50,6],["CB",72,22],["CB",50,19],["CB",28,22],["RM",86,50],["CM",62,48],["CM",38,48],["LM",14,50],["RW",78,78],["ST",50,86],["LW",22,78]],
  "5-3-2":   [["GK",50,6],["RB",90,32],["CB",70,20],["CB",50,18],["CB",30,20],["LB",10,32],["CM",68,52],["DM",50,44],["CM",32,52],["ST",60,82],["ST",40,82]],
  "4-3-1-2": [["GK",50,6],["RB",85,26],["CB",62,22],["CB",38,22],["LB",15,26],["CM",70,48],["DM",50,42],["CM",30,48],["AM",50,64],["ST",60,84],["ST",40,84]]
};

/* Attribute keys */
const ATTR_TECH = ["finishing","longShots","passing","crossing","dribbling","firstTouch","heading","tackling","marking","setPieces"];
const ATTR_MENT = ["vision","decisions","positioning","composure","workRate","teamwork","leadership","aggression"];
const ATTR_PHYS = ["pace","stamina","strength","agility"];
const ATTR_GK   = ["reflexes","handling","oneOnOnes","aerial","distribution"];
const ATTR_ALL  = [...ATTR_TECH,...ATTR_MENT,...ATTR_PHYS,...ATTR_GK];
const ATTR_LABEL = {finishing:"Finishing",longShots:"Long shots",passing:"Passing",crossing:"Crossing",dribbling:"Dribbling",firstTouch:"First touch",heading:"Heading",tackling:"Tackling",marking:"Marking",setPieces:"Set pieces",vision:"Vision",decisions:"Decisions",positioning:"Positioning",composure:"Composure",workRate:"Work rate",teamwork:"Teamwork",leadership:"Leadership",aggression:"Aggression",pace:"Pace",stamina:"Stamina",strength:"Strength",agility:"Agility",reflexes:"Reflexes",handling:"Handling",oneOnOnes:"One-on-ones",aerial:"Aerial reach",distribution:"Distribution"};

/* Position rating weights */
const POS_WEIGHTS = {
  GK:{reflexes:5,handling:4,oneOnOnes:3,aerial:3,distribution:2,positioning:2,composure:1.5,decisions:1.2,agility:1.2},
  CB:{marking:4,tackling:4,heading:3.5,positioning:3.5,strength:2.5,decisions:2,composure:1.5,pace:1.5,passing:1,aggression:.8},
  RB:{tackling:3,marking:2.5,pace:3,crossing:2.5,stamina:2.5,positioning:2.2,passing:1.5,dribbling:1.2,workRate:1.5,decisions:1},
  LB:null,
  DM:{tackling:3.5,marking:2.5,positioning:3,passing:3,decisions:2.5,stamina:2,workRate:2,strength:1.5,composure:1.5,teamwork:1.2},
  CM:{passing:4,vision:3,decisions:3,firstTouch:2.2,stamina:2,workRate:2,teamwork:1.8,tackling:1.5,composure:1.5,longShots:1.2,dribbling:1},
  RM:{crossing:3,pace:3,dribbling:2.8,stamina:2.5,passing:2.2,workRate:2,firstTouch:1.5,vision:1.2,finishing:1},
  LM:null,
  AM:{vision:3.5,passing:3.2,dribbling:3,firstTouch:3,finishing:2,longShots:1.6,composure:2,decisions:2,agility:1.5},
  RW:{dribbling:3.5,pace:3.5,crossing:2.5,finishing:2.5,firstTouch:2,agility:2,composure:1.2,vision:1.2},
  LW:null,
  ST:{finishing:5,composure:3,firstTouch:2.5,positioning:3,heading:2,pace:2.2,strength:1.5,dribbling:1.5,agility:1.2}
};
POS_WEIGHTS.LB = POS_WEIGHTS.RB; POS_WEIGHTS.LM = POS_WEIGHTS.RM; POS_WEIGHTS.LW = POS_WEIGHTS.RW;

/* Staff */
const STAFF_ROLES = ["Head coach","Assistant coach","Goalkeeping coach","Fitness coach","Youth coach","Head of youth","Chief scout","Scout","Physio","Groundskeeper","Assistant GM","Head of women's football"];
const STAFF_LIMITS = {"Head coach":1,"Assistant coach":2,"Goalkeeping coach":1,"Fitness coach":1,"Youth coach":2,"Head of youth":1,"Chief scout":1,"Scout":2,"Physio":2,"Groundskeeper":1,"Assistant GM":1,"Head of women's football":1};
const STAFF_ATTRS = ["tactics","coaching","manManagement","motivation","youth","fitness","goalkeeping","judging","physio","discipline","pitch"];
/* which abilities matter for each role (the rest are hidden) */
const ROLE_ATTRS = { "Head coach": ["tactics","coaching","manManagement","motivation","discipline","youth"], "Assistant coach": ["coaching","tactics","manManagement","motivation"], "Goalkeeping coach": ["goalkeeping","coaching"], "Fitness coach": ["fitness","coaching"], "Youth coach": ["youth","coaching","manManagement"], "Head of youth": ["youth","judging","manManagement"], "Chief scout": ["judging"], "Scout": ["judging"], "Physio": ["physio","fitness"], "Groundskeeper": ["pitch"], "Assistant GM": ["judging","manManagement","discipline"], "Head of women's football": ["judging","manManagement","coaching"] };
const COACHING_ROLES = new Set(["Head coach", "Assistant coach"]);
const AUTO_VOLUNTEER_ROLES = ["Youth coach", "Physio", "Groundskeeper"];
const STAFF_ATTR_LABEL = {tactics:"Tactical knowledge",coaching:"Coaching",manManagement:"Man management",motivation:"Motivation",youth:"Youth development",fitness:"Fitness",goalkeeping:"Goalkeeping",judging:"Judging ability",physio:"Physiotherapy",discipline:"Discipline",pitch:"Pitch care"};
const PERSONALITIES = {
  "Tactician":     {desc:"Obsessed with systems. Hates having his formation and tactics touched.", train:1, tactics:2, formation:2, lineup:1, refuse:"formation"},
  "Motivator":     {desc:"Lives for the dressing room. Dislikes you picking the team over his head.", train:.8, tactics:.7, formation:.8, lineup:1.5},
  "Man-manager":   {desc:"Protective of his players. Team selection is his sacred ground.", train:.5, tactics:.9, formation:1, lineup:2},
  "Developer":     {desc:"Builds for the future. Welcomes youth guidelines, resents cutting young players' minutes.", train:1.5, tactics:1, formation:1, lineup:1.5},
  "Disciplinarian":{desc:"Demands full authority. Will not accept lineup instructions from anyone.", train:1.3, tactics:1.3, formation:1.3, lineup:9, refuse:"lineup"},
  "Pragmatist":    {desc:"Results over ego. Tolerates reasonable input from above.", train:.6, tactics:.6, formation:.6, lineup:.6},
  "Philosopher":   {desc:"Married to one style of play. Only a trusted GM may change his formation.", train:1, tactics:1.5, formation:3, lineup:1, refuse:"formation-strict"},
  "Maverick":      {desc:"Unpredictable. May simply ignore any instruction he dislikes.", train:1.2, tactics:1.2, formation:1.2, lineup:1.2, refuse:"random"}
};
const STYLES = {
  "Possession":    {formations:["4-3-3","4-2-3-1","4-1-4-1"], t:{mentality:3,pressing:3,tempo:2,width:3,defLine:4}},
  "High press":    {formations:["4-3-3","4-2-3-1","3-4-3"], t:{mentality:4,pressing:5,tempo:4,width:3,defLine:5}},
  "Counter-attack":{formations:["4-4-2","4-1-4-1","5-3-2"], t:{mentality:2,pressing:2,tempo:5,width:3,defLine:2}},
  "Direct play":   {formations:["4-4-2","3-5-2","4-3-1-2"], t:{mentality:3,pressing:3,tempo:5,width:4,defLine:3}},
  "Wing play":     {formations:["4-4-2","4-2-3-1","3-4-3"], t:{mentality:3,pressing:3,tempo:4,width:5,defLine:3}},
  "Catenaccio":    {formations:["5-3-2","4-1-4-1","3-5-2"], t:{mentality:1,pressing:2,tempo:2,width:2,defLine:1}},
  "Total football":{formations:["4-3-3","3-4-3","4-3-1-2"], t:{mentality:4,pressing:4,tempo:3,width:4,defLine:4}}
};
const TRAINING_FOCUS = {
  coach:     {label:"Let the coach decide", desc:"Coach balances match preparation and recovery."},
  balanced:  {label:"Balanced", desc:"Even development across all areas.", attrs:ATTR_ALL, fam:1, cond:0},
  attacking: {label:"Attacking", desc:"Finishing, dribbling, first touch, crossing.", attrs:["finishing","dribbling","firstTouch","crossing","composure","longShots"], fam:.6, cond:0},
  defending: {label:"Defending", desc:"Tackling, marking, positioning, heading.", attrs:["tackling","marking","positioning","heading","strength"], fam:.6, cond:0},
  tactical:  {label:"Tactical", desc:"Drills the system — big tactical familiarity gain.", attrs:["decisions","positioning","teamwork","vision"], fam:3, cond:0},
  technical: {label:"Technical", desc:"Passing, first touch, vision, set pieces.", attrs:["passing","firstTouch","vision","setPieces","dribbling"], fam:.6, cond:0},
  fitness:   {label:"Fitness", desc:"Stamina, pace, strength. Tiring now, fitter later.", attrs:["stamina","pace","strength","agility"], fam:.4, cond:-4},
  setpieces: {label:"Set pieces", desc:"Set-piece delivery and heading.", attrs:["setPieces","heading","crossing"], fam:.8, cond:0},
  youth:     {label:"Youth emphasis", desc:"Extra development for players under 23.", attrs:ATTR_ALL, fam:.4, cond:0, youth:1.6},
  recovery:  {label:"Recovery", desc:"Light sessions. Condition recovers fast, no development.", attrs:[], fam:.2, cond:10}
};

const NEWSPAPER_DEFAULT = "The League Gazette";

