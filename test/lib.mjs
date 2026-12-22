// Loads the game engine (no browser) into a sandbox. run("code") evaluates inside the game's global scope.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export function loadEngine() {
  const order = readFileSync(join(root, "src/ORDER"), "utf8").split("\n").map(s => s.trim()).filter(s => s.endsWith(".js"));
  const files = order.slice(0, order.indexOf("07_news.js") + 1);   // everything before the UI
  const warnings = [];
  const ctx = { console: { log() {}, error: (...a) => warnings.push(a.map(x => x?.stack || String(x)).join(" ")), warn: (...a) => warnings.push(a.map(x => x?.stack || String(x)).join(" ")) },
    crypto: globalThis.crypto, TextEncoder, TextDecoder, setTimeout, clearTimeout, structuredClone, localStorage: { getItem: () => null, setItem() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  // top-level const/let become var so tests can reach them
  const code = files.map(f => readFileSync(join(root, "src", f), "utf8")).join("\n").replace(/^(const|let) /gm, "var ");
  vm.runInContext(code, ctx, { filename: "engine.js" });
  return { run: s => vm.runInContext(s, ctx), warnings };
}
export function checker(name) {
  let bad = 0;
  return { ok(cond, msg, extra = "") { if (!cond) bad++; console.log(`${cond ? "✓" : "✗"} ${msg}${extra !== "" ? "  (" + extra + ")" : ""}`); },
    done() { console.log(bad ? `${name}: ${bad} FAILED` : `${name}: all passed`); process.exitCode = bad ? 1 : 0; return bad; } };
}
