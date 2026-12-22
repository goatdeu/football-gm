// Claude Code guard. "pre": the built game file can't be edited by hand. "post": lint after every edit in src/.
import { spawnSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let raw = ""; for await (const c of process.stdin) raw += c;
let file = ""; try { file = JSON.parse(raw).tool_input?.file_path || ""; } catch {}
const rel = file ? relative(root, file).replaceAll("\\", "/") : "";
if (process.argv[2] === "pre" && rel === "public/index.html") { console.error("public/index.html is built from src/. Edit the matching file in src/ and run: npm run build"); process.exit(2); }
if (process.argv[2] === "post" && rel.startsWith("src/")) { const r = spawnSync(process.execPath, [join(root, "tools/lint.mjs")], { encoding: "utf8" }); if (r.status) { console.error(r.stderr + r.stdout); process.exit(2); } }
