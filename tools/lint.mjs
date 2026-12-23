// Fast static checks that need no build: syntax, clashing global names, build order.
// All files share ONE global scope in the browser, so a second `function foo` silently replaces the first.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
let acorn = null; try { acorn = await import("acorn"); } catch {}   // after npm install; without it the check is rougher
const src = join(dirname(fileURLToPath(import.meta.url)), "../src");
const order = readFileSync(join(src, "ORDER"), "utf8").split("\n").map(s => s.trim()).filter(s => s && !s.startsWith("#"));
const KNOWN = new Set(["poisson"]);           // defined twice on purpose-ish: same maths in 06d and 06p
const seen = new Map(); let bad = 0;
const fail = m => { bad++; console.error("✗ " + m); };
for (const f of readdirSync(src).filter(f => /\.(js|html)$/.test(f))) if (!order.includes(f)) fail(`${f} is not listed in src/ORDER`);
for (const f of order.filter(f => f.endsWith(".js"))) {
  const code = readFileSync(join(src, f), "utf8");
  try { new vm.Script(code, { filename: f }); } catch (e) { fail(`${f}: ${e.message}\n${String(e.stack).split("\n").slice(0, 3).join("\n")}`); }
  const note = (name, line) => { const at = `${f}:${line}`; if (seen.has(name) && !KNOWN.has(name)) fail(`"${name}" is defined twice: ${seen.get(name)} and ${at}`); else seen.set(name, at); };
  if (acorn) {
    let tree; try { tree = acorn.parse(code, { ecmaVersion: "latest", locations: true }); } catch { continue; }
    for (const n of tree.body) {
      const line = n.loc.start.line;
      if (n.type === "FunctionDeclaration" || n.type === "ClassDeclaration") note(n.id.name, line);
      else if (n.type === "VariableDeclaration") { for (const d of n.declarations) if (d.id.type === "Identifier") note(d.id.name, line); }
      else if (n.type === "ExpressionStatement") for (let e = n.expression; e?.type === "AssignmentExpression"; e = e.right) if (e.left.type === "MemberExpression" && !e.left.computed && ["A", "C", "I", "VIEWS"].includes(e.left.object.name)) note(`${e.left.object.name}.${e.left.property.name}`, line);
    }
    continue;
  }
  code.split("\n").forEach((line, i) => {   // without acorn: only the first name on each line
    const m = line.match(/^(?:async )?(?:function\*?|const|let|var|class) +([A-Za-z_$][\w$]*)/) || line.match(/^((?:A|C|I|VIEWS)\.[\w$]+) *=[^=]/);
    if (m) note(m[1], i + 1);
  });
}
try { new vm.Script(order.filter(f => f.endsWith(".js")).map(f => readFileSync(join(src, f), "utf8")).join("")); } catch (e) { fail("the joined game does not parse: " + e.message); }
if (!acorn) console.log("note: run npm install for the full name check");
console.log(bad ? `${bad} problem(s)` : `lint ok — ${order.length} files, ${seen.size} global names`);
process.exit(bad ? 1 : 0);
