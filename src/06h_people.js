/* =====================================================================
   06h PEOPLE — birthplaces, height & weight, families
   Everything here is derived from the person's id with a hash, so the
   commissioner and every GM see the same birthplace for the same player.
   ===================================================================== */

const EXTRA_CITIES = {
  ie: ["Dublin", "Cork", "Limerick", "Galway", "Waterford", "Drogheda", "Dundalk", "Sligo", "Athlone", "Kilkenny", "Bray", "Wexford"],
  ch: ["Zürich", "Basel", "Bern", "Genève", "Lausanne", "Luzern", "St. Gallen", "Lugano", "Winterthur", "Sion", "Thun", "Aarau"],
  hr: ["Zagreb", "Split", "Rijeka", "Osijek", "Zadar", "Pula", "Slavonski Brod", "Karlovac", "Varaždin", "Šibenik", "Dubrovnik"],
  rs: ["Beograd", "Novi Sad", "Niš", "Kragujevac", "Subotica", "Čačak", "Kraljevo", "Smederevo", "Leskovac", "Pančevo"],
  pl: ["Warszawa", "Kraków", "Łódź", "Wrocław", "Poznań", "Gdańsk", "Szczecin", "Lublin", "Katowice", "Białystok", "Bydgoszcz", "Chorzów"],
  cz: ["Praha", "Brno", "Ostrava", "Plzeň", "Liberec", "Olomouc", "Hradec Králové", "Zlín", "Teplice", "Jablonec", "Příbram"],
  no: ["Oslo", "Bergen", "Trondheim", "Stavanger", "Tromsø", "Bodø", "Molde", "Kristiansand", "Drammen", "Ålesund", "Haugesund", "Lillestrøm"],
  tr: ["İstanbul", "Ankara", "İzmir", "Bursa", "Trabzon", "Antalya", "Konya", "Kayseri", "Gaziantep", "Adana", "Samsun", "Eskişehir"],
  uy: ["Montevideo", "Salto", "Paysandú", "Las Piedras", "Rivera", "Maldonado", "Tacuarembó", "Melo", "Mercedes", "Colonia"],
  sn: ["Dakar", "Thiès", "Rufisque", "Kaolack", "Ziguinchor", "Saint-Louis", "Mbour", "Touba", "Diourbel", "Pikine"],
  gh: ["Accra", "Kumasi", "Tamale", "Takoradi", "Cape Coast", "Tema", "Obuasi", "Sunyani", "Koforidua", "Ho"],
  ci: ["Abidjan", "Bouaké", "Daloa", "Yamoussoukro", "San-Pédro", "Korhogo", "Man", "Gagnoa", "Anyama", "Divo"],
  dz: ["Alger", "Oran", "Constantine", "Annaba", "Blida", "Sétif", "Tlemcen", "Béjaïa", "Batna", "Tizi Ouzou"]
};
const CITY_CACHE = {};
function citiesOf(nat) {
  if (CITY_CACHE[nat]) return CITY_CACHE[nat];
  const n = NATIONS[nat]; let list = EXTRA_CITIES[nat] || [];
  if (n && n.groups) list = [].concat(...Object.values(n.groups));
  return CITY_CACHE[nat] = list.length ? list : ["the capital"];
}
const hpick = (arr, key) => arr[hashStr(key) % arr.length];
const h01 = key => (hashStr(key) % 100000) / 100000;

/* birthplace, height, weight — created once, stored on the person */
function ensureBio(p) {
  if (!p || p.bp) return p;
  const home = p.clubId && G.clubs[p.clubId];
  const grp = home && home.nat === p.nat && NATIONS[p.nat] && NATIONS[p.nat].groups && home.group && NATIONS[p.nat].groups[home.group];
  const dad = p.fatherId ? player(p.fatherId) : null;
  if (dad && dad.bp && h01(p.id + "bpd") < .5) p.bp = dad.bp;
  else p.bp = grp && h01(p.id + "bpg") < .55 ? hpick(grp, p.id + "bp") : hpick(citiesOf(p.nat), p.id + "bp");
  if (p.a || p.pos) { // players only
    const f = p.g === "f"; const base = { GK: 190, CB: 187, ST: 183, DM: 181, RB: 177, LB: 177, CM: 179, AM: 176, RM: 176, LM: 176, RW: 175, LW: 175 }[p.pos] || 179;
    const hh = Math.round(base - (f ? 12 : 0) + (h01(p.id + "h") + h01(p.id + "h2") - 1) * 11);
    const bmi = (f ? 21 : 22.6) + (h01(p.id + "w") - .5) * 3 + ((p.a && p.a.strength) ? (p.a.strength - 60) / 40 : 0);
    p.h = hh; p.w = Math.round(bmi * (hh / 100) * (hh / 100));
  }
  return p;
}
const heightStr = p => p.h ? `${p.h} cm` : "–";

/* ---------- families ---------- */
/* p.rel = [{ id, t }] where t is sibling | twin | cousin. Fathers/children use fatherId & sons. */
function addRelation(a, b, t) {
  if (!a || !b || a.id === b.id) return;
  a.rel = a.rel || []; b.rel = b.rel || [];
  if (!a.rel.some(r => r.id === b.id)) a.rel.push({ id: b.id, t });
  if (!b.rel.some(r => r.id === a.id)) b.rel.push({ id: a.id, t });
}
const RELWORD = { sibling: ["Brother", "Sister"], twin: ["Twin brother", "Twin sister"], cousin: ["Cousin", "Cousin"], father: ["Father", "Mother"], child: ["Son", "Daughter"] };
const relWord = (t, other) => (RELWORD[t] || [t, t])[other && other.g === "f" ? 1 : 0];
/* every relative we know about, as { person, t } — players, retired players and ex-players now coaching */
function familyOf(p) {
  const out = []; const seen = new Set([p.id]);
  const add = (x, t) => { if (x && !seen.has(x.id)) { seen.add(x.id); out.push({ person: x, t }); } };
  if (p.fatherId) add(player(p.fatherId), "father");
  for (const id of (p.sons || [])) add(player(id), "child");
  for (const r of (p.rel || [])) add(player(r.id), r.t);
  if (p.fatherId) for (const q of Object.values(G.players)) if (q.fatherId === p.fatherId && q.id !== p.id) add(q, Math.abs(D.y(q.born) - D.y(p.born)) === 0 && h01(q.id + p.id) < .3 ? "twin" : "sibling");
  return out;
}
/* new world: turn a few pairs of compatriots into brothers, twins and cousins */
function seedFamilies() {
  const byNat = {};
  for (const p of Object.values(G.players)) if (p.a) (byNat[p.nat + (p.g || "m")] = byNat[p.nat + (p.g || "m")] || []).push(p);
  for (const list of Object.values(byNat)) {
    const n = Math.round(list.length * .018);
    for (let i = 0; i < n; i++) {
      const a = pick(list), b = pick(list); if (a === b || a.rel || b.rel) continue;
      const dy = Math.abs(D.y(a.born) - D.y(b.born)); if (dy > 8) continue;
      const kind = dy === 0 && chance(.35) ? "twin" : chance(.72) ? "sibling" : "cousin";
      if (kind !== "cousin") { b.ln = a.ln; if (kind === "twin") b.born = a.born; if (a.bp) b.bp = a.bp; }
      addRelation(a, b, kind);
    }
  }
}
/* older saves: compatriots with the same (not too common) surname and a similar age become brothers */
function migrateFamilies() {
  if (G.meta.famV) return; G.meta.famV = 1;
  const groups = {};
  for (const p of Object.values(G.players)) if (p.a) (groups[p.nat + "|" + p.ln + "|" + (p.g || "m")] = groups[p.nat + "|" + p.ln + "|" + (p.g || "m")] || []).push(p);
  for (const list of Object.values(groups)) {
    if (list.length < 2 || list.length > 4) continue;
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j]; if (a.fatherId && a.fatherId === b.fatherId) continue;
      if (Math.abs(D.y(a.born) - D.y(b.born)) <= 7 && h01(a.id + b.id + "fam") < .35) addRelation(a, b, "sibling");
    }
  }
}
/* a relative joining or facing you is a story */
function familyStory(p, c) {
  const fam = familyOf(p).filter(r => r.person.a && r.person.clubId);
  const same = fam.find(r => r.person.clubId === p.clubId);
  if (same && c) addNews({ type: "club", tag: "Transfers", nat: c.nat, clubs: [c.id], players: [p.id, same.person.id], imp: 2, h: `Family reunion at ${c.name}`, body: [`${pname(p)} joins ${relWord(same.t, same.person).toLowerCase()} ${pname(same.person)} at ${c.name}.`] });
}

