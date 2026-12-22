// Browser tests: starts new games through the wizard, opens every page, looks for errors, overflow and missing translations.
//   npm run test:ui                  all setups
//   npm run test:ui -- de-manager    one setup
// Screenshots go to test/shots/ (not committed) — LOOK at them after a visual change.
import { existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { checker, root } from "./lib.mjs";
import { startServer } from "./server.mjs";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { try { pw = require(join(process.env.NODE_GLOBAL || "/opt/npm-tools/node_modules", "playwright")); } catch { console.log("ui: SKIPPED — Playwright is missing. Run: npm install && npx playwright install chromium"); process.exit(1); } }
const T = checker("ui"); const shots = join(root, "test/shots"); mkdirSync(shots, { recursive: true });
const SETUPS = [
  { id: "en-gm", lang: "en", role: "gm", w: 1300, h: 900 },
  { id: "de-manager", lang: "de", role: "manager", prestige: true, w: 390, h: 844 },
  { id: "de-gm-phone", lang: "de", role: "gm", w: 390, h: 844 },
  { id: "nl-gmmgr", lang: "nl", role: "gmmgr", w: 1300, h: 900 }
].filter(s => !process.argv[2] || s.id === process.argv[2]);
const srv = await startServer(); const url = srv ? srv.url + "/" : pathToFileURL(join(root, "public/index.html")).href;
// use Playwright's own browser, or else any Chromium/Chrome that is already on this machine
async function launch() {
  const tries = [undefined, process.env.CHROME_PATH, "/opt/pw-browsers/chromium", "/usr/bin/chromium", "/usr/bin/google-chrome"].filter((x, i) => i === 0 || (x && existsSync(x)));
  for (const executablePath of tries) { try { return await pw.chromium.launch({ executablePath }); } catch {} }
  console.error("ui: NOT TESTED — no usable browser. Run: npx playwright install chromium (or set CHROME_PATH)"); srv?.stop(); process.exit(1);
}
const br = await launch();
for (const s of SETUPS) {
  console.log(`\n— ${s.id} (${s.w}px)`);
  const ctx = await br.newContext({ viewport: { width: s.w, height: s.h } }); await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await ctx.addInitScript(l => { if (!localStorage.getItem("fgm6_prefs")) localStorage.setItem("fgm6_prefs", JSON.stringify({ lang: l, liveFast: true })); }, s.lang);
  // same random world every run, so a failure can be repeated; try others with: SEED=7 npm run test:ui
  await ctx.addInitScript(n => { let s = n; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +process.env.SEED || 2);
  const p = await ctx.newPage(); p.setDefaultTimeout(30000); const errs = []; p.on("pageerror", e => errs.push(String(e.stack || e.message).slice(0, 400))); p.on("dialog", d => d.dismiss());
  const click = async q => { await p.click(q); await p.waitForTimeout(150); };
  try {
    await p.goto(url); await click('[data-a="startNew"]'); await click(`[data-a="wizRole"][data-v="${s.role}"]`); if (s.prestige) await p.check('[data-c="wizPrestige"]');
    await click('[data-a="wizNext"]'); await click('[data-a="wizNext"]'); await p.click('[data-a="wizCreate"]'); await p.waitForSelector('[data-a="wizClub"]', { timeout: 120000 });
    await p.fill('[data-i="wizProf"][data-k="fn"]', "Test"); await p.fill('[data-i="wizProf"][data-k="ln"]', "Manager");
    await p.locator('[data-a="wizClub"]').first().click(); await p.waitForTimeout(150); await click('[data-a="wizFinish"]:not([data-none])');
    for (let i = 0; i < 6 && await p.$('[data-a="ivwA"]'); i++) await click('[data-a="ivwA"]');
    if (await p.$('[data-a="ivwNext"]')) await click('[data-a="ivwNext"]');
    await p.waitForSelector('[data-a="conAccept"]'); await p.screenshot({ path: join(shots, s.id + "-talks.png") }); await click('[data-a="conAccept"]'); await p.waitForSelector("#main .page-h");
    T.ok(true, "a new game starts through the wizard");
    await p.evaluate(() => { for (let i = 0; i < 12; i++) simStep(); render(); });
    const views = await p.evaluate(() => Object.keys(VIEWS)); const wide = [], dead = [];
    await p.evaluate(() => { I18N_COLLECT = true; });
    for (const v of views) {
      const before = errs.length; await p.evaluate(v => { location.hash = "#/" + v; }, v); await p.waitForTimeout(180);
      const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, len: document.getElementById("main").innerText.length }));
      if (r.over > 2) wide.push(`${v} +${r.over}px`); if (r.len < 20 || errs.length > before) dead.push(v);
      if (["office", "squad", "tactics", "transfers", "career", "managers"].includes(v)) await p.screenshot({ path: join(shots, `${s.id}-${v}.png`), fullPage: true });
    }
    T.ok(!dead.length, `all ${views.length} pages open`, dead.join(", ")); T.ok(!wide.length, "no page is wider than the screen", wide.join(", "));
    if (s.role === "manager") { const leak = await p.evaluate(async () => { const out = new Set(); for (const v of Object.keys(VIEWS)) { location.hash = "#/" + v; await new Promise(r => setTimeout(r, 80)); document.querySelectorAll("#main [data-a],#main [data-c]").forEach(e => { const k = e.dataset.a || e.dataset.c; if (!e.disabled && e.offsetParent && GM_ONLY.has(k)) out.add(v + ":" + k); }); } return [...out]; }); T.ok(!leak.length, "manager mode shows no GM-only buttons", leak.join(", ")); }
    if (s.role !== "gm") {
      await p.evaluate(() => { let g = 0; while (g++ < 60) { const f = fixtureInSlot(App.clubId, G.cal.date); if (f && f.comp === "L") break; simStep(); } render(); }); p.evaluate(() => { runSims({ n: 1 }); });
      await p.waitForSelector('[data-a="liveSkip"]'); await click('[data-a="liveSkip"]'); await p.waitForSelector('[data-a="live2nd"]'); await p.screenshot({ path: join(shots, s.id + "-halftime.png") }); await click('[data-a="live2nd"]'); await click('[data-a="liveSkip"]'); await click('[data-a="liveDone"]');
      await p.waitForFunction(() => !App.simming); T.ok(true, "a live match can be played with a half-time talk");
    }
    if (s.lang !== "en") { const miss = await p.evaluate(() => [...I18N_MISS.keys()]); console.log(`  note: ${miss.length} untranslated texts seen${miss.length ? ", e.g. " + miss.slice(0, 5).map(x => JSON.stringify(x.slice(0, 50))).join(", ") : ""}`); }
  } catch (e) { T.ok(false, "the walkthrough finished", String(e.message).split("\n")[0]); await p.screenshot({ path: join(shots, s.id + "-FAILED.png") }).catch(() => {}); }
  T.ok(!errs.length, "no script errors", errs.slice(0, 2).join(" | ")); await ctx.close();
}
await br.close(); srv?.stop(); T.done(); process.exit(process.exitCode);
