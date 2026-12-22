// Fast static checks that need no build: syntax, clashing global names, build order.
// All files share ONE global scope in the browser, so a second `function foo` silently replaces the first.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
const src = join(dirname(fileURLToPath(import.meta.url)), "../src");
const order = readFileSync(join(src, "ORDER"), "utf8").split("\n").map(s => s.trim()).filter(s => s && !s.startsWith("#"));
const KNOWN = new Set(["poisson"]);           // defined twice on purpose-ish: same maths in 06d and 06p
const seen = new Map(); let bad = 0;
const fail = m => { bad++; console.error("✗ " + m); };
for (const f of readdirSync(src).filter(f => /\.(js|html)$/.test(f))) if (!order.includes(f)) fail(`${f} is not listed in src/ORDER`);
for (const f of order.filter(f => f.endsWith(".js"))) {
  const code = readFileSync(join(src, f), "utf8");
  try { new vm.Script(code, { filename: f }); } catch (e) { fail(`${f}: ${e.message}\n${String(e.stack).split("\n").slice(0, 3).join("\n")}`); }
  code.split("\n").forEach((line, i) => {
    const m = line.match(/^(?:async )?(?:function\*?|const|let|var|class) +([A-Za-z_$][\w$]*)/) || line.match(/^((?:A|C|I|VIEWS)\.[\w$]+) *=[^=]/);
    if (!m) return; const at = `${f}:${i + 1}`;
    if (seen.has(m[1]) && !KNOWN.has(m[1])) fail(`"${m[1]}" is defined twice: ${seen.get(m[1])} and ${at}`); else seen.set(m[1], at);
  });
}
console.log(bad ? `${bad} problem(s)` : `lint ok — ${order.length} files, ${seen.size} global names`);
process.exit(bad ? 1 : 0);
