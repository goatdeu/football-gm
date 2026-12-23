// Joins src/* (in the order of src/ORDER) into the single game file public/index.html.
//   node tools/build.mjs          write the file
//   node tools/build.mjs --check  only verify that public/index.html matches src/
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src"), out = join(root, "public/index.html");
const order = readFileSync(join(src, "ORDER"), "utf8").split("\n").map(s => s.trim()).filter(s => s && !s.startsWith("#"));
const missing = readdirSync(src).filter(f => /\.(js|html)$/.test(f) && !order.includes(f));
if (missing.length) { console.error("Not listed in src/ORDER: " + missing.join(", ")); process.exit(1); }
const html = order.map(f => readFileSync(join(src, f), "utf8")).join("") + "</script></body></html>\n";
if (process.argv.includes("--check")) {
  if (readFileSync(out, "utf8") !== html) { console.error("public/index.html is out of date. Run: npm run build"); process.exit(1); }
  console.log("build is up to date");
} else { writeFileSync(out, html); console.log(`built public/index.html (${(Buffer.byteLength(html) / 1e6).toFixed(2)} MB, ${order.length} files)`); }
