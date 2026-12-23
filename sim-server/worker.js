/* =====================================================================
   Football GM Online — the sim server
   Plays due sims of online leagues, so nobody needs to keep a browser
   open. It asks the website every few seconds whether a league is due,
   then runs the same game code as the browser (public/index.html) in a
   separate process and publishes the result.

   Settings (environment variables)
     SIM_TOKEN   shared secret, the same as in the website (16+ characters)
     GAME_URL    address of the website, e.g. http://app
     GAME_FILE   path of the game file (default: ./index.html)
     POLL        seconds between two checks (default: 20)
     JOB_MEMORY  memory limit for one sim in MB (default: 1536)
   ===================================================================== */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), { fork } = require("child_process");
const TOKEN = process.env.SIM_TOKEN || "", URL_ = (process.env.GAME_URL || "http://app").replace(/\/+$/, "");
const FILE = process.env.GAME_FILE || path.join(__dirname, "index.html");
const POLL = Math.max(1, +process.env.POLL || 20) * 1000, MEMORY = Math.max(256, +process.env.JOB_MEMORY || 1536);
const JOB_LIMIT = 8 * 60 * 1000;               // must stay below SIM_LOCK in public/api/index.php
const ALIVE = path.join(require("os").tmpdir(), "fgm-sim-alive");
const log = (...a) => console.log(new Date().toISOString(), ...a);
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- one job, in its own process ---------- */
function bootGame(lock) {
  const html = fs.readFileSync(FILE, "utf8");
  const src = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));
  const noop = () => {};
  /* the game never draws anything here: every page element is a stand-in that accepts everything */
  const stub = () => new Proxy(function () {}, {
    get: (t, k) => k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : k === "then" ? undefined : k === "length" ? 0 : k in t && k !== "name" ? t[k] : stub(),
    set: (t, k, v) => { try { t[k] = v; } catch (e) {} return true; }, apply: () => stub()
  });
  const g = {
    console, setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask, structuredClone, performance, crypto, Intl,
    Blob, Response, CompressionStream, DecompressionStream, TextEncoder, TextDecoder, URL, URLSearchParams,
    document: stub(), navigator: { language: "en" }, history: { replaceState: noop }, scrollTo: noop, addEventListener: noop,
    location: { protocol: "http:", origin: URL_, pathname: "/", hash: "", search: "" },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    fetch: (u, o = {}) => {
      if (!String(u).startsWith(URL_ + "/api/")) return Promise.reject(new Error("network: address not allowed"));
      return fetch(u, { ...o, redirect: "error", headers: { ...o.headers, "X-Sim-Token": TOKEN, "X-Sim-Lock": lock }, signal: AbortSignal.timeout(180000) });
    }
  };
  g.window = g.self = g; vm.createContext(g); vm.runInContext(src, g, { filename: "game.js" });
  return g;
}
async function runJob(job) {
  const g = bootGame(job.lock); await wait(0);   // let the start screen's server check finish first
  g.JOB = { league: job.league, kind: job.kind };
  return await vm.runInContext("serverJob(JOB)", g);
}

/* ---------- the loop ---------- */
async function call(action, body) {
  const r = await fetch(`${URL_}/api/index.php?a=${action}`, { method: body ? "POST" : "GET", headers: { "X-Sim-Token": TOKEN, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined, redirect: "error", signal: AbortSignal.timeout(60000) });
  let j; try { j = await r.json(); } catch (e) { throw new Error(`the website answered with error ${r.status}`); }
  if (!j.ok) throw new Error(j.error || `error ${r.status}`);
  return j;
}
let CHILD = null, JOB = null;
function inChild(job) {
  return new Promise(done => {
    const p = CHILD = fork(__filename, ["job"], { execArgv: [`--max-old-space-size=${MEMORY}`], stdio: ["ignore", "inherit", "inherit", "ipc"] });
    let res = null; const t = setTimeout(() => { res = { ok: false, error: "The sim took too long and was stopped." }; p.kill("SIGKILL"); }, JOB_LIMIT);
    p.on("message", m => { res = res || m; }); p.on("error", e => { res = res || { ok: false, error: e.message }; });
    p.on("close", (code, sig) => { clearTimeout(t); CHILD = null; done(res || { ok: false, error: `The sim stopped unexpectedly (${sig || code}). Maybe the server ran out of memory.` }); });
    p.send(job);
  });
}
async function loop() {
  if (TOKEN.length < 16) { log("SIM_TOKEN is not set (16+ characters). Automatic sims are off."); setInterval(() => fs.writeFileSync(ALIVE, ""), 60000); fs.writeFileSync(ALIVE, ""); return; }
  log(`sim server started, watching ${URL_}`); let down = "";
  for (;;) {
    fs.writeFileSync(ALIVE, "");
    let job = null;
    try { job = (await call("sim_next")).job; if (down) log("website reachable again"); down = ""; }
    catch (e) { if (down !== e.message) log("waiting for the website:", down = e.message); }
    if (!job) { await wait(POLL); continue; }
    log(`league ${job.league}: ${job.kind === "sim" ? "playing sim #" + (job.sim + 1) : "adding new GMs"}`); const t0 = Date.now();
    const beat = setInterval(() => { fs.writeFileSync(ALIVE, ""); call("sim_ping").catch(() => {}); }, 60000);
    JOB = job; const r = await inChild(job); JOB = null; clearInterval(beat);
    log(`league ${job.league}: ${r.ok ? `done, now at sim #${r.res.sim} (${r.res.date}), ${r.res.moves} team file(s) used${r.res.rejected ? `, ${r.res.rejected} rejected` : ""}` : "FAILED: " + r.error} — ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    for (let i = 0; i < 5; i++) { try { await call("sim_done", { league: job.league, lock: job.lock, ok: r.ok, error: r.error }); break; } catch (e) { log("could not report the result:", e.message); await wait(3000); } }
  }
}

if (process.argv[2] === "job") {
  process.once("message", async job => {
    let m; try { m = { ok: true, res: await runJob(job) }; } catch (e) { console.error(e); m = { ok: false, error: String(e && e.message || e).slice(0, 240) }; }
    process.send(m, () => process.exit(0));
  });
} else {
  /* a restart in the middle of a sim is harmless: nothing is published until the sim is complete.
     Hand the job back, so it starts again right after the restart. */
  for (const s of ["SIGTERM", "SIGINT"]) process.on(s, async () => {
    if (CHILD) { CHILD.kill("SIGKILL"); if (JOB) await Promise.race([call("sim_done", { league: JOB.league, lock: JOB.lock, release: 1 }).catch(() => {}), wait(5000)]); }
    process.exit(0);
  });
  loop().catch(e => { console.error(e); process.exit(1); });
}
