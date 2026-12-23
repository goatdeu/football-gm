/* =====================================================================
   02 UTIL — random, ids, dates, formatting, storage, file I/O
   ===================================================================== */

let G = null; // the whole game state (one object, saved and shared as a file)
/* ---------- Eras: money and rules through football history ---------- */
const MONEY_PTS = [[1950, .004], [1960, .008], [1970, .018], [1980, .04], [1990, .09], [1995, .16], [2000, .33], [2005, .45], [2010, .6], [2015, .75], [2020, .9], [2026, 1]];
function moneyIndex(y) {
  if (y >= 2026) return Math.pow(1.025, y - 2026); if (y <= 1950) return .004;
  for (let i = 1; i < MONEY_PTS.length; i++) { const [y1, v1] = MONEY_PTS[i - 1], [y2, v2] = MONEY_PTS[i]; if (y <= y2) return Math.exp(Math.log(v1) + (Math.log(v2) - Math.log(v1)) * (y - y1) / (y2 - y1)); }
  return 1;
}
const MX = () => (G && G.meta && G.meta.money) || 1;        // wages, fees, TV, sponsors
const TX = () => Math.pow(MX(), .82);                         // tickets, merchandise, running costs
const THREE_POINTS = { en: 1981, se: 1990, sc: 1994, it: 1994, fr: 1994, de: 1995, es: 1995, nl: 1995, pt: 1995, be: 1995, at: 1995, dk: 1995 };
function eraGlobal(y) { return { subs: y < 1966 ? 0 : y < 1970 ? 1 : y < 1995 ? 2 : y < 2020 ? 3 : 5, windows: y >= 2002, bosman: y >= 1996, foreigners: y < 1996 ? 3 : 0, squadNumbers: y >= 1994, trainComp: y >= 2001, regMax: y >= 2005 ? 25 : 0 }; }
function eraNation(y, nat) { return { pw: y >= (THREE_POINTS[nat] || 1995) ? 3 : 2, pd: 1 }; }

/* ---------- Random ---------- */
const R = () => Math.random();
const rnd = (a, b) => Math.floor(R() * (b - a + 1)) + a;
const rndf = (a, b) => R() * (b - a) + a;
const pick = arr => arr[Math.floor(R() * arr.length)];
const chance = p => R() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const round1 = v => Math.round(v * 10) / 10;
function gauss(mean = 0, sd = 1) { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function wpick(obj) { // weighted pick from {key: weight}
  let tot = 0; for (const k in obj) if (obj[k] > 0) tot += obj[k];
  let r = R() * tot; for (const k in obj) { if (obj[k] <= 0) continue; r -= obj[k]; if (r <= 0) return k; }
  return Object.keys(obj)[0];
}
function wpickArr(arr, wfn) { let tot = 0; const ws = arr.map(x => { const w = Math.max(0, wfn(x)); tot += w; return w; }); if (tot <= 0) return arr[0]; let r = R() * tot; for (let i = 0; i < arr.length; i++) { r -= ws[i]; if (r <= 0) return arr[i]; } return arr[arr.length - 1]; }
/* deterministic noise in [-1,1] from a string key (used for scouting fog) */
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const hnoise = key => (hashStr(key) % 20001) / 10000 - 1;

/* ---------- IDs ---------- */
function nid(prefix) { G.meta.seq = (G.meta.seq || 0) + 1; return prefix + G.meta.seq.toString(36); }
function randomId(n = 10) { const c = "abcdefghijkmnpqrstuvwxyz23456789"; let s = ""; for (let i = 0; i < n; i++) s += c[Math.floor(R() * c.length)]; return s; }

/* ---------- Dates (ISO yyyy-mm-dd, UTC) ---------- */
const D = {
  mk: (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10),
  parse: s => new Date(s + "T00:00:00Z"),
  add: (s, days) => { const d = D.parse(s); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); },
  diff: (a, b) => Math.round((D.parse(b) - D.parse(a)) / 864e5),
  wd: s => D.parse(s).getUTCDay(), // 0 Sun .. 6 Sat
  y: s => +s.slice(0, 4), m: s => +s.slice(5, 7), d: s => +s.slice(8, 10),
  fmt: s => { const d = D.parse(s); return d.getUTCDate() + " " + ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getUTCMonth()] + " " + d.getUTCFullYear(); },
  fmtShort: s => { const d = D.parse(s); return d.getUTCDate() + " " + ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getUTCMonth()]; },
  day: s => ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][D.wd(s)],
  nextWd: (s, wd) => { let x = s; while (D.wd(x) !== wd) x = D.add(x, 1); return x; },
};
function ageOn(born, date) { const by = +born.slice(0, 4), bm = +born.slice(5, 7), bd = +born.slice(8, 10); const y = +date.slice(0, 4), m = +date.slice(5, 7), d = +date.slice(8, 10); let a = y - by; if (m < bm || (m === bm && d < bd)) a--; return a; }
const age = p => ageOn(p.born, G.cal.date);
const seasonLabel = s => s + "/" + String((s + 1) % 100).padStart(2, "0");

/* ---------- Formatting ---------- */
const CUR = () => (G && G.meta && G.meta.currency) || "€";
function fmtCurSym(v, sym, short = true) {
  const neg = v < 0; const n = Math.abs(Math.round(v)); let s;
  if (short) { if (n >= 1e9) s = (n / 1e9).toFixed(2).replace(/\.?0+$/, "") + "B"; else if (n >= 1e6) s = (n / 1e6).toFixed(n >= 1e8 ? 0 : n >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + "M"; else if (n >= 1e4) s = Math.round(n / 1e3) + "K"; else s = (Math.abs(v) < 10 && Math.abs(v) % 1 ? Math.abs(v).toFixed(1) : n.toLocaleString("en-GB")); }
  else s = n.toLocaleString("en-GB");
  return (neg ? "−" : "") + sym + s;
}
function fmtMoney(v, short = true) { return fmtCurSym(v, CUR(), short); }
/* currencies: the game currency is what all numbers are stored in; local currencies are for display */
const CURRENCY_INFO = { EUR: { sym: "€", name: "Euro", rate: 1 }, DDM: { sym: "M ", name: "Mark (GDR)", rate: 1.95583 }, GBP: { sym: "£", name: "Pound", rate: .85 }, USD: { sym: "$", name: "US dollar", rate: 1.08 }, DEM: { sym: "DM ", name: "Deutsche Mark", rate: 1.95583 }, NLG: { sym: "ƒ", name: "Guilder", rate: 2.20371 }, FRF: { sym: "FF ", name: "French franc", rate: 6.55957 }, ESP: { sym: "Pts ", name: "Peseta", rate: 166.386 }, ITL: { sym: "L. ", name: "Lira", rate: 1936.27 }, PTE: { sym: "Esc ", name: "Escudo", rate: 200.482 }, BEF: { sym: "BF ", name: "Belgian franc", rate: 40.3399 }, ATS: { sym: "S ", name: "Schilling", rate: 13.7603 }, SEK: { sym: "SEK ", name: "Swedish krona", rate: 11.3 }, DKK: { sym: "DKK ", name: "Danish krone", rate: 7.46 }, CHF: { sym: "CHF ", name: "Swiss franc", rate: .95 }, BRL: { sym: "R$ ", name: "Real", rate: 5.9 }, ARS: { sym: "AR$ ", name: "Argentine peso", rate: 1050 }, COP: { sym: "COL$ ", name: "Colombian peso", rate: 4500 }, MXN: { sym: "MX$ ", name: "Mexican peso", rate: 19.5 }, JPY: { sym: "¥", name: "Yen", rate: 162 }, KRW: { sym: "₩", name: "Won", rate: 1480 }, MAD: { sym: "DH ", name: "Dirham", rate: 10.9 }, NGN: { sym: "₦", name: "Naira", rate: 1650 }, AUD: { sym: "A$", name: "Australian dollar", rate: 1.65 } };
const EURO_LEGACY = { de: "DEM", nl: "NLG", fr: "FRF", es: "ESP", it: "ITL", pt: "PTE", be: "BEF", at: "ATS" };
const NATION_CUR = { dd: "DDM", en: "GBP", sc: "GBP", se: "SEK", dk: "DKK", br: "BRL", ar: "ARS", co: "COP", us: "USD", mx: "MXN", jp: "JPY", kr: "KRW", ma: "MAD", ng: "NGN", au: "AUD" };
function localCurCode(nat) { if (EURO_LEGACY[nat]) return G && G.cal.season < 2002 ? EURO_LEGACY[nat] : "EUR"; return NATION_CUR[nat] || "EUR"; }
function gameCurCode() { const sym = CUR(); for (const k in CURRENCY_INFO) if (CURRENCY_INFO[k].sym === sym || CURRENCY_INFO[k].sym.trim() === sym.trim()) return k; return "EUR"; }
/* amount belonging to a club/player of nation `nat`: local currency, with game currency in brackets */
function moneyAt(v, nat, short = true) {
  if (!PREFS.localCur || !nat || !G) return fmtMoney(v, short);
  const lc = localCurCode(nat), gc = gameCurCode(); if (lc === gc) return fmtMoney(v, short);
  const r = CURRENCY_INFO[lc].rate / CURRENCY_INFO[gc].rate;
  return `${fmtCurSym(v * r, CURRENCY_INFO[lc].sym, short)} <span class="muted">(${fmtMoney(v, short)})</span>`;
}
function wageAt(w, nat) { if (!PREFS.localCur || !nat || !G || localCurCode(nat) === gameCurCode()) return fmtWage(w); const lc = localCurCode(nat); const r = CURRENCY_INFO[lc].rate / CURRENCY_INFO[gameCurCode()].rate; const k = PREFS.wage === "annual" ? 52 : PREFS.wage === "monthly" ? 52 / 12 : 1; return `${fmtCurSym(w * k * r, CURRENCY_INFO[lc].sym)}${PREFS.wage === "annual" ? "/yr" : PREFS.wage === "monthly" ? "/mo" : "/wk"} <span class="muted">(${fmtWage(w)})</span>`; }
const natOfPlayer = p => p && p.clubId && G.clubs[p.clubId] ? G.clubs[p.clubId].nat : p ? p.nat : null;
const PREFS = { wage: "weekly", theme: "auto", localCur: false };
try { Object.assign(PREFS, JSON.parse(localStorage.getItem("fgm6_prefs") || "{}")); } catch (e) {}
function savePrefs() { try { localStorage.setItem("fgm6_prefs", JSON.stringify(PREFS)); } catch (e) {} }
function fmtWage(weekly) {
  if (PREFS.wage === "annual") return fmtMoney(weekly * 52) + "/yr";
  if (PREFS.wage === "monthly") return fmtMoney(weekly * 52 / 12) + "/mo";
  return fmtMoney(weekly) + "/wk";
}
const wageUnit = () => PREFS.wage === "annual" ? "per year" : PREFS.wage === "monthly" ? "per month" : "per week";
const toDisplayWage = w => PREFS.wage === "annual" ? w * 52 : PREFS.wage === "monthly" ? w * 52 / 12 : w;
const fromDisplayWage = v => PREFS.wage === "annual" ? v / 52 : PREFS.wage === "monthly" ? v * 12 / 52 : v;
const ord = n => { const s = ["th","st","nd","rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plural = (n, w, pl) => n + " " + (n === 1 ? w : (pl || w + "s"));
function niceRound(v) { if (v < 20) return Math.max(1, Math.round(v)); if (v < 200) return Math.round(v / 5) * 5; if (v < 1000) return Math.round(v / 50) * 50; if (v < 100000) return Math.round(v / 500) * 500; if (v < 1e6) return Math.round(v / 5000) * 5000; if (v < 1e7) return Math.round(v / 25000) * 25000; return Math.round(v / 100000) * 100000; }
function stripAccents(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, ""); }

/* ---------- Names ---------- */
function poolFor(code) {
  if (code === "be") return R() < .6 ? NAME_POOLS.nl : NAME_POOLS.fr;
  return NAME_POOLS[code] || NAME_POOLS.en;
}
function femSurname(ln, code) {
  if (code === "pl") return ln.replace(/ski$/, "ska").replace(/cki$/, "cka").replace(/dzki$/, "dzka");
  if (code === "cz") { if (/ý$/.test(ln)) return ln.replace(/ý$/, "á"); if (/ová$/.test(ln)) return ln; return ln.replace(/[aeo]$/, "") + "ová"; }
  return ln;
}
function nameFor(natCode, g) { if (typeof isRegion === "function" && isRegion(natCode)) natCode = pnat(natCode); const code = NATIONALITIES[natCode]?.pool || natCode; const pool = poolFor(code); if (g === "f") return [pick(pool.female || poolFor("en").female), femSurname(pick(pool.last), code)]; return [pick(pool.first), pick(pool.last)]; }
function localPool(nationId) { const n = NATIONS[nationId]; if (!n) return NATIONALITIES[nationId] ? NATIONALITIES[nationId].pool : "en"; if (n.region) return localPool(pnat(nationId)); if (n.pool) return n.pool; return { de: "de", at: "de", en: "en", sc: "sc", es: "es", it: "it", fr: "fr", nl: "nl", be: "be", pt: "pt", se: "sv", dk: "da" }[nationId] || n.lang; }

/* ---------- Storage (IndexedDB) ---------- */
const DB = {
  _db: null,
  open() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error("IndexedDB not available"));
      const rq = indexedDB.open("fgm6", 1);
      rq.onupgradeneeded = () => { const db = rq.result; if (!db.objectStoreNames.contains("saves")) db.createObjectStore("saves"); if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta"); };
      rq.onsuccess = () => { this._db = rq.result; res(this._db); };
      rq.onerror = () => rej(rq.error);
    });
  },
  async put(store, key, val) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction(store, "readwrite"); tx.objectStore(store).put(val, key); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); },
  async get(store, key) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction(store, "readonly"); const rq = tx.objectStore(store).get(key); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); }); },
  async del(store, key) { const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction(store, "readwrite"); tx.objectStore(store).delete(key); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); },
  async all(store) { const db = await this.open(); return new Promise((res, rej) => { const out = []; const tx = db.transaction(store, "readonly"); const rq = tx.objectStore(store).openCursor(); rq.onsuccess = () => { const c = rq.result; if (c) { out.push({ key: c.key, value: c.value }); c.continue(); } else res(out); }; rq.onerror = () => rej(rq.error); }); }
};

/* ---------- File I/O with gzip ---------- */
async function gzipString(str) {
  if (typeof CompressionStream === "undefined") return new Blob([str], { type: "application/json" });
  const cs = new CompressionStream("gzip");
  const stream = new Blob([str]).stream().pipeThrough(cs);
  return await new Response(stream).blob();
}
async function readFileSmart(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  if (buf[0] === 0x1f && buf[1] === 0x8b) {
    if (typeof DecompressionStream === "undefined") throw new Error("This browser cannot open compressed files. Use a current Chrome, Edge, Firefox or Safari.");
    const ds = new DecompressionStream("gzip");
    const stream = new Blob([buf]).stream().pipeThrough(ds);
    return JSON.parse(await new Response(stream).text());
  }
  return JSON.parse(new TextDecoder().decode(buf));
}
function downloadBlob(blob, filename) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function safeFile(s) { return stripAccents(s).replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, ""); }
async function sha(s) {
  try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("fgm6|" + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 32); }
  catch (e) { return "h" + hashStr("fgm6|" + s).toString(16); }
}

