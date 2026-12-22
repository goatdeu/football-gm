// Online server tests: accounts, permissions, publishing. Uses a throw-away SQLite database.
import { gzipSync } from "node:zlib";
import { checker } from "./lib.mjs";
import { startServer } from "./server.mjs";
const T = checker("api"); const S = await startServer(8096);
if (!S) { console.log("api: SKIPPED — PHP is not installed here, so the online server was NOT tested"); process.exit(0); }
const call = async (a, body, tok, q = "") => { const r = await fetch(`${S.url}/api/index.php?a=${a}${q}`, { method: body ? "POST" : "GET", headers: { ...(tok ? { "X-Auth": tok } : {}), ...(Buffer.isBuffer(body) ? {} : { "Content-Type": "application/json" }) }, body: body ? (Buffer.isBuffer(body) ? body : JSON.stringify(body)) : undefined }); const buf = Buffer.from(await r.arrayBuffer()); let j = null; try { j = JSON.parse(buf); } catch {} return { s: r.status, j, buf }; };
try {
  const pw = "test-only-pass-1";
  T.ok((await call("ping")).j?.first_user === true, "a new server asks for the first account");
  const adm = (await call("register", { email: "admin@example.test", name: "Admin", password: pw })).j;
  T.ok(adm?.user?.is_admin || adm?.user?.admin, "the first account is the site admin");
  T.ok((await call("register", { email: "x@example.test", name: "Stranger", password: pw })).s === 403, "invite-only sites refuse strangers");
  T.ok((await call("login", { email: "admin@example.test", password: "wrong-password" })).s === 401, "a wrong password is refused");
  T.ok((await call("league_create", { name: "L" })).s === 401, "guests can't put leagues online");
  const lg = (await call("league_create", { name: "Test League", join_mode: "code" }, adm.token)).j?.league;
  T.ok(!!lg?.id && !!(lg.join_code || lg.code), "the admin can put a league online");
  const gm = (await call("register", { email: "gm@example.test", name: "Second GM", password: pw, code: lg.join_code || lg.code })).j;
  T.ok(!!gm?.token && gm.joined === lg.id, "a join code lets a GM sign up and join");
  T.ok((await call("league_create", { name: "Nope" }, gm.token)).s === 403, "normal members can't put leagues online");
  const file = gzipSync(Buffer.from('{"v":6}')); const q = n => `&league=${lg.id}&sim=${n}&file_id=abc123&season=2026&date=2026-08-01`;
  T.ok((await call("publish", file, gm.token, q(1))).s === 403, "only the commissioner can publish a sim");
  T.ok((await call("publish", file, adm.token, q(3))).j?.ok, "the commissioner publishes a sim");
  T.ok((await call("publish", file, adm.token, q(2))).s === 409, "an older sim can't overwrite a newer one");
  T.ok((await call("league_file", null, null, `&league=${lg.id}`)).s === 401, "guests can't download the league file");
  T.ok((await call("league_file", null, adm.token, `&league=${lg.id}`)).buf.equals(file), "the league file comes back unchanged");
  T.ok((await call("league_delete", { league: lg.id }, gm.token)).s === 403, "a member can't delete the league");
} finally { S.stop(); }
T.done();
