// Starts a throw-away copy of the online server (PHP + SQLite) in a temp folder. Never touches real data.
import { createServer } from "node:net";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { root } from "./lib.mjs";
const freePort = () => new Promise(r => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => r(port)); }); });
export async function startServer() {
  if (spawnSync("php", ["-v"]).status !== 0) return null;
  const port = await freePort();   // any free port, so several test runs can go side by side
  const dir = mkdtempSync(join(tmpdir(), "fgm-")); cpSync(join(root, "public"), dir, { recursive: true });
  const php = spawn("php", ["-S", `127.0.0.1:${port}`, "-t", dir], { env: { ...process.env, DB_DRIVER: "sqlite", DB_PATH: join(dir, "data/test.sqlite"), MAIL_FROM: "", REGISTRATION: "invite" }, stdio: "ignore" });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) { try { if ((await fetch(url + "/api/index.php?a=ping")).ok) break; } catch {} await new Promise(r => setTimeout(r, 100)); }
  return { url, stop() { php.kill(); rmSync(dir, { recursive: true, force: true }); } };
}
