<?php
/* =====================================================================
   Football GM Online — tiny PHP backend (PHP 8, MySQL/MariaDB or SQLite)
   Accounts, leagues, invites, club claims, league/team file storage.
   Everything is one file on purpose: upload, configure, done.
   ===================================================================== */
declare(strict_types=1);
error_reporting(E_ALL & ~E_DEPRECATED);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

const FGM_VERSION = 5;
const MAX_LEAGUE_BYTES = 24 * 1024 * 1024;   // gzipped league file
const MAX_TEAM_BYTES = 2 * 1024 * 1024;      // gzipped team file
const MAX_SITE_BYTES = 12 * 1024 * 1024;     // league website html
const SIM_LOCK = 600;                        // seconds the sim server may take for one sim
const SIM_ACTIONS = ['sim_next', 'sim_ping', 'sim_done', 'league_info', 'league_file', 'submissions', 'submission_file', 'publish', 'meta', 'member_update', 'trades', 'trade_done', 'site_publish'];

$CFG_FILE = __DIR__ . '/config.php';
if (!is_file($CFG_FILE)) fail(500, 'Setup needed: copy api/config.sample.php to api/config.php and fill in your database details.');
$CFG = require $CFG_FILE;
$DATA = rtrim($CFG['data_dir'] ?? (__DIR__ . '/../data'), '/');

/* ---------------- helpers ---------------- */
function fail(int $code, string $msg, string $why = ''): never { http_response_code($code); echo json_encode(['ok' => false, 'error' => $msg] + ($why ? ['code' => $why] : [])); exit; }
function out(array $data = []): never { echo json_encode(['ok' => true] + $data); exit; }
function now(): int { return time(); }
function body(): array { static $b = null; if ($b === null) { $raw = file_get_contents('php://input'); $b = $raw && ($raw[0] === '{' || $raw[0] === '[') ? (json_decode($raw, true) ?: []) : []; } return $b; }
function arg(string $k, $def = null) { $b = body(); return $b[$k] ?? ($_GET[$k] ?? $def); }
function rawBody(int $max): string { $raw = file_get_contents('php://input', false, null, 0, $max + 1); if ($raw === false || $raw === '') fail(400, 'Empty upload.'); if (strlen($raw) > $max) fail(413, 'File too large.'); return $raw; }
function randTok(int $bytes = 20): string { return bin2hex(random_bytes($bytes)); }
function cleanStr($s, int $max): string { $s = trim((string)$s); $s = preg_replace('/[\x00-\x1F\x7F]/u', '', $s) ?? ''; return mb_substr($s, 0, $max); }
function baseUrl(): string {
  global $CFG; if (!empty($CFG['base_url'])) return rtrim($CFG['base_url'], '/');
  if (isWorker() && ($u = setting('site_url'))) return $u;   // the sim server calls us by an internal name — never put that in an email
  $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
  $dir = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/api/index.php'))), '/');
  return ($https ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . $dir;
}
function sendMail(string $to, string $subject, string $text): bool {
  global $CFG; $from = $CFG['mail_from'] ?? ''; if (!$from || !filter_var($to, FILTER_VALIDATE_EMAIL)) return false;
  $site = setting('site_name', $CFG['site_name'] ?? 'Football GM Online');
  if (!empty($CFG['smtp']['host'])) return smtpSend($to, $subject, $text, $from, $site);
  $headers = "From: " . mb_encode_mimeheader($site) . " <$from>\r\nReply-To: $from\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit";
  return @mail($to, mb_encode_mimeheader($subject), $text, $headers, '-f' . $from);
}
/* minimal SMTP client (SSL on 465 or STARTTLS on 587), for hosts where mail() lands in spam */
function smtpSend(string $to, string $subject, string $text, string $from, string $site): bool {
  global $CFG; $c = $CFG['smtp']; $host = $c['host']; $port = (int)($c['port'] ?? 587); $sec = $c['secure'] ?? ($port === 465 ? 'ssl' : 'tls');
  $fp = @stream_socket_client(($sec === 'ssl' ? 'ssl://' : 'tcp://') . "$host:$port", $en, $es, 15); if (!$fp) { error_log("[fgm] smtp connect: $es"); return false; }
  stream_set_timeout($fp, 15);
  $read = function () use ($fp) { $r = ''; while (($l = fgets($fp, 515)) !== false) { $r .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; } return $r; };
  $cmd = function (string $c, array $ok) use ($fp, $read) { if ($c !== '') fwrite($fp, $c . "\r\n"); $r = $read(); if (!in_array((int)substr($r, 0, 3), $ok, true)) { error_log('[fgm] smtp: ' . trim($r)); return false; } return true; };
  $me = parse_url(baseUrl(), PHP_URL_HOST) ?: 'localhost';
  if (!$cmd('', [220]) || !$cmd("EHLO $me", [250])) { fclose($fp); return false; }
  if ($sec === 'tls') { if (!$cmd('STARTTLS', [220]) || !stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) || !$cmd("EHLO $me", [250])) { fclose($fp); return false; } }
  if (!empty($c['user']) && (!$cmd('AUTH LOGIN', [334]) || !$cmd(base64_encode($c['user']), [334]) || !$cmd(base64_encode($c['pass'] ?? ''), [235]))) { fclose($fp); return false; }
  if (!$cmd("MAIL FROM:<$from>", [250]) || !$cmd("RCPT TO:<$to>", [250, 251]) || !$cmd('DATA', [354])) { fclose($fp); return false; }
  $msg = "From: " . mb_encode_mimeheader($site) . " <$from>\r\nTo: <$to>\r\nSubject: " . mb_encode_mimeheader($subject) . "\r\nDate: " . date('r') . "\r\nMessage-ID: <" . randTok(12) . "@$me>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n" . preg_replace('/^\./m', '..', str_replace(["\r\n", "\n"], ["\n", "\r\n"], $text));
  $ok = $cmd($msg . "\r\n.", [250]); $cmd('QUIT', [221]); fclose($fp); return $ok;
}

/* ---------------- database ---------------- */
function db(): PDO {
  static $pdo = null; global $CFG, $DATA; if ($pdo) return $pdo;
  $d = $CFG['db'] ?? [];
  try {
    if (($d['driver'] ?? 'mysql') === 'sqlite') { $path = $d['path'] ?? ($DATA . '/fgm.sqlite'); @mkdir(dirname($path), 0775, true); $pdo = new PDO('sqlite:' . $path); $pdo->exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;'); }
    else $pdo = new PDO('mysql:host=' . ($d['host'] ?? 'localhost') . ';port=' . ($d['port'] ?? 3306) . ';dbname=' . ($d['name'] ?? '') . ';charset=utf8mb4', $d['user'] ?? '', $d['pass'] ?? '', [PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"]);
  } catch (Throwable $e) { fail(500, 'Database connection failed. Check api/config.php. (' . $e->getMessage() . ')'); }
  $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
  $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
  migrate($pdo);
  return $pdo;
}
function isSqlite(): bool { return db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite'; }
function migrate(PDO $pdo): void {
  $sqlite = $pdo->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
  $pk = $sqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT AUTO_INCREMENT PRIMARY KEY';
  $tail = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4';
  try { $v = (int)$pdo->query("SELECT v FROM fgm_settings WHERE k='schema'")->fetchColumn(); } catch (Throwable $e) { $v = 0; }
  if ($v >= FGM_VERSION) return;
  $pdo->exec("CREATE TABLE IF NOT EXISTS fgm_settings (k VARCHAR(64) PRIMARY KEY, v TEXT)$tail");
  $pdo->exec("CREATE TABLE IF NOT EXISTS fgm_users (id $pk, email VARCHAR(190) NOT NULL UNIQUE, name VARCHAR(80) NOT NULL, pass VARCHAR(255) NOT NULL, is_admin INT NOT NULL DEFAULT 0, created INT NOT NULL, reset_token VARCHAR(64), reset_exp INT)$tail");
  $pdo->exec("CREATE TABLE IF NOT EXISTS fgm_sessions (token CHAR(64) PRIMARY KEY, user_id INT NOT NULL, created INT NOT NULL, last INT NOT NULL)$tail");
  $pdo->exec("CREATE TABLE IF NOT EXISTS fgm_leagues (id $pk, name VARCHAR(120) NOT NULL, owner INT NOT NULL, join_mode VARCHAR(10) NOT NULL DEFAULT 'invite', join_code VARCHAR(20), file_id VARCHAR(40), sim_no INT NOT NULL DEFAULT 0, rev INT NOT NULL DEFAULT 0, season INT, game_date VARCHAR(12), public_site INT NOT NULL DEFAULT 0, auto_approve INT NOT NULL DEFAULT 0, has_site INT NOT NULL DEFAULT 0, created INT NOT NULL, updated INT NOT NULL)$tail");
  $pdo->exec("CREATE TABLE IF NOT EXISTS fgm_members (id $pk, league_id INT NOT NULL, user_id INT NOT NULL, role VARCHAR(12) NOT NULL, club_id VARCHAR(24), club_name VARCHAR(120), status VARCHAR(10) NOT NULL, created INT NOT NULL, UNIQUE (league_id, user_id))$tail");
  $pdo->exec("CREATE TABLE IF NOT EXISTS fgm_invites (id $pk, league_id INT NOT NULL DEFAULT 0, email VARCHAR(190), token CHAR(40) NOT NULL UNIQUE, created INT NOT NULL, created_by INT NOT NULL, used_by INT, used_at INT, max_uses INT NOT NULL DEFAULT 1, uses INT NOT NULL DEFAULT 0)$tail");
  if ($v === 1) { try { $pdo->exec("ALTER TABLE fgm_invites ADD COLUMN max_uses INT NOT NULL DEFAULT 1"); } catch (Throwable $e) {} try { $pdo->exec("ALTER TABLE fgm_invites ADD COLUMN uses INT NOT NULL DEFAULT 0"); } catch (Throwable $e) {} try { $pdo->exec("UPDATE fgm_invites SET uses=1 WHERE used_by IS NOT NULL"); } catch (Throwable $e) {} }
  $pdo->exec("CREATE TABLE IF NOT EXISTS fgm_submissions (id $pk, league_id INT NOT NULL, sim_no INT NOT NULL, user_id INT NOT NULL, club_id VARCHAR(24), note VARCHAR(160), size INT NOT NULL, created INT NOT NULL, UNIQUE (league_id, sim_no, user_id))$tail");
  $pdo->exec("CREATE TABLE IF NOT EXISTS fgm_posts (id $pk, league_id INT NOT NULL, user_id INT NOT NULL, body TEXT NOT NULL, created INT NOT NULL)$tail");
  $pdo->exec("CREATE TABLE IF NOT EXISTS fgm_trades (id $pk, league_id INT NOT NULL, sim_no INT NOT NULL, from_club VARCHAR(24) NOT NULL, to_club VARCHAR(24) NOT NULL, from_user INT NOT NULL, to_user INT NOT NULL, pid VARCHAR(24) NOT NULL, pname VARCHAR(120), from_name VARCHAR(120), to_name VARCHAR(120), fee BIGINT NOT NULL DEFAULT 0, deal TEXT, terms TEXT, status VARCHAR(12) NOT NULL, turn VARCHAR(6) NOT NULL DEFAULT 'seller', note VARCHAR(240), result VARCHAR(240), created INT NOT NULL, updated INT NOT NULL)$tail");
  foreach (["sched TEXT", "next_due INT", "reminded INT NOT NULL DEFAULT -1", "all_in_sent INT NOT NULL DEFAULT -1", "hold_until INT NOT NULL DEFAULT 0",
    // sim server: comm_state = what we know about the commissioner's own club (-1 never uploaded, 0 no club, 1 not ready, 2 ready)
    "comm_state INT NOT NULL DEFAULT -1", "comm_seen INT NOT NULL DEFAULT 0", "lock_until INT NOT NULL DEFAULT 0", "lock_tok VARCHAR(40)", "auto_next INT NOT NULL DEFAULT 0", "auto_fails INT NOT NULL DEFAULT 0", "auto_err VARCHAR(240)", "auto_at INT NOT NULL DEFAULT 0", "auto_sim INT NOT NULL DEFAULT 0"] as $col) { try { $pdo->exec("ALTER TABLE fgm_leagues ADD COLUMN $col"); } catch (Throwable $e) {} }
  $st = $pdo->prepare($sqlite ? "INSERT OR REPLACE INTO fgm_settings (k, v) VALUES ('schema', ?)" : "REPLACE INTO fgm_settings (k, v) VALUES ('schema', ?)"); $st->execute([(string)FGM_VERSION]);
}
function q(string $sql, array $p = []): PDOStatement { $st = db()->prepare($sql); $st->execute($p); return $st; }
function one(string $sql, array $p = []): ?array { $r = q($sql, $p)->fetch(); return $r ?: null; }
function setting(string $k, ?string $def = null): ?string { $v = q("SELECT v FROM fgm_settings WHERE k=?", [$k])->fetchColumn(); return $v === false ? $def : (string)$v; }
function setSetting(string $k, string $v): void { if (one("SELECT k FROM fgm_settings WHERE k=?", [$k])) q("UPDATE fgm_settings SET v=? WHERE k=?", [$v, $k]); else q("INSERT INTO fgm_settings (k, v) VALUES (?, ?)", [$k, $v]); }

/* ---------------- auth ---------------- */
/* The sim server signs in with a shared secret. It acts for the commissioner of the league it is
   working on, and only for the few actions a sim needs (SIM_ACTIONS). */
function isWorker(): bool {
  static $w = null; if ($w !== null) return $w; global $CFG; $t = (string)($CFG['sim_token'] ?? '');
  return $w = strlen($t) >= 16 && hash_equals($t, (string)($_SERVER['HTTP_X_SIM_TOKEN'] ?? ''));
}
function currentUser(): ?array {
  static $u = false; if ($u !== false) return $u;
  if (isWorker()) { if (!in_array((string)($_GET['a'] ?? ''), SIM_ACTIONS, true)) return $u = null; return $u = one("SELECT u.id, u.email, u.name, u.is_admin FROM fgm_users u JOIN fgm_leagues l ON l.owner=u.id WHERE l.id=?", [(int)($_GET['league'] ?? arg('league', 0))]); }
  $tok = $_SERVER['HTTP_X_AUTH'] ?? ($_GET['auth'] ?? '');
  if (!$tok || !preg_match('/^[a-f0-9]{64}$/', $tok)) return $u = null;
  $h = hash('sha256', $tok);
  $s = one("SELECT user_id, last FROM fgm_sessions WHERE token=?", [$h]); if (!$s) return $u = null;
  if ($s['last'] < now() - 60 * 60 * 24 * 60) { q("DELETE FROM fgm_sessions WHERE token=?", [$h]); return $u = null; }
  if ($s['last'] < now() - 300) q("UPDATE fgm_sessions SET last=? WHERE token=?", [now(), $h]);
  $u = one("SELECT id, email, name, is_admin FROM fgm_users WHERE id=?", [$s['user_id']]); return $u;
}
function needUser(): array { $u = currentUser(); if (!$u) fail(401, 'Please log in.'); return $u; }
function newSession(int $uid): string { $raw = randTok(32); q("INSERT INTO fgm_sessions (token, user_id, created, last) VALUES (?, ?, ?, ?)", [hash('sha256', $raw), $uid, now(), now()]); return $raw; }
function publicUser(array $u): array { return ['id' => (int)$u['id'], 'email' => $u['email'], 'name' => $u['name'], 'admin' => (bool)$u['is_admin']]; }

/* ---------------- leagues ---------------- */
function league(int $id): array { $l = one("SELECT * FROM fgm_leagues WHERE id=?", [$id]); if (!$l) fail(404, 'League not found.'); return $l; }
function membership(int $lid, int $uid): ?array { return one("SELECT * FROM fgm_members WHERE league_id=? AND user_id=?", [$lid, $uid]); }
function needCommissioner(int $lid): array { $u = needUser(); $l = league($lid); if ((int)$l['owner'] !== (int)$u['id']) fail(403, 'Only the commissioner can do that.'); return [$u, $l]; }
function needMember(int $lid): array { $u = needUser(); $l = league($lid); $m = membership($lid, (int)$u['id']); if ((int)$l['owner'] !== (int)$u['id'] && (!$m || $m['status'] === 'rejected')) fail(403, 'You are not a member of this league.'); return [$u, $l, $m]; }
function salt(): string { $s = setting('salt'); if (!$s) { $s = randTok(16); setSetting('salt', $s); } return $s; }
/* folder names are unguessable, in case the web server ignores data/.htaccess */
function leagueDir(int $id): string { global $DATA; $d = "$DATA/leagues/$id-" . substr(hash('sha256', salt() . "|$id"), 0, 20); if (!is_dir("$d/sub")) @mkdir("$d/sub", 0775, true); return $d; }
function leagueMeta(int $id): array { $f = leagueDir($id) . '/meta.dat'; return is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : []; }
function publicLeague(array $l, ?int $uid = null): array {
  $r = ['id' => (int)$l['id'], 'name' => $l['name'], 'join_mode' => $l['join_mode'], 'sim_no' => (int)$l['sim_no'], 'rev' => (int)$l['rev'], 'season' => $l['season'] !== null ? (int)$l['season'] : null, 'date' => $l['game_date'], 'file_id' => $l['file_id'], 'public_site' => (bool)$l['public_site'], 'has_site' => (bool)$l['has_site'], 'auto_approve' => (bool)$l['auto_approve'], 'updated' => (int)$l['updated'], 'published' => (int)$l['rev'] > 0];
  if ($uid !== null) { $r['commissioner'] = (int)$l['owner'] === $uid; if ($r['commissioner']) { $r['join_code'] = $l['join_code']; $r['comm_state'] = (int)($l['comm_state'] ?? -1); } }
  $o = one("SELECT name FROM fgm_users WHERE id=?", [$l['owner']]); $r['owner_name'] = $o['name'] ?? '?';
  return $r;
}
/* a lock is held while the sim server plays a sim; only the holder may publish or change it */
function simLocked(array $l): bool { return (int)($l['lock_until'] ?? 0) > now(); }
function holdsLock(array $l): bool { return isWorker() && simLocked($l) && hash_equals((string)$l['lock_tok'], (string)($_SERVER['HTTP_X_SIM_LOCK'] ?? '')); }
function workerAlive(): bool { return (int)setting('worker_at', '0') > now() - 180; }
function rememberUrl(): void { if (isWorker()) return; $u = baseUrl(); if (setting('site_url') !== $u) setSetting('site_url', $u); }
/* one publish at a time per league */
function leagueMutex(int $id) { $h = @fopen(leagueDir($id) . '/lock', 'c'); if ($h) flock($h, LOCK_EX); return $h; }
function takenClubs(int $lid): array { $out = []; foreach (q("SELECT club_id FROM fgm_members WHERE league_id=? AND club_id IS NOT NULL AND status IN ('pending','approved','active')", [$lid])->fetchAll() as $r) $out[$r['club_id']] = true; return $out; }
function leagueByCode(): ?array { $c = strtoupper(trim((string)arg('code', ''))); if (!preg_match('/^[A-F0-9]{6}$/', $c)) return null; return one("SELECT * FROM fgm_leagues WHERE join_code=? AND join_mode='code'", [$c]); }
function leagueArg(): array { $id = (int)arg('league', 0); if ($id) return league($id); $l = leagueByCode(); if (!$l) fail(404, 'No league found with that join code.'); return $l; }
function inviteOk(?array $i): bool { return $i && ((int)$i['max_uses'] === 0 || (int)$i['uses'] < (int)$i['max_uses']); }
function inviteUse(array $i, int $uid): void { q("UPDATE fgm_invites SET uses=uses+1, used_by=?, used_at=? WHERE id=?", [$uid, now(), $i['id']]); }
function inviteRow(string $t): ?array { if (!preg_match('/^[a-f0-9]{40}$/', $t)) return null; return one("SELECT * FROM fgm_invites WHERE token=?", [$t]); }

/* ---------------- schedule, reminders, "all moves in" ---------------- */
function schedOf(array $l): array { $s = json_decode((string)($l['sched'] ?? ''), true); return is_array($s) ? $s : []; }
/* next sim deadline: weekdays (1 = Monday … 7 = Sunday) at HH:MM in the commissioner's time zone */
function nextDue(array $s, int $from): ?int {
  if (empty($s['days']) || empty($s['time']) || !preg_match('/^(\d{1,2}):(\d{2})$/', (string)$s['time'], $m)) return null;
  if (!empty($s['zone'])) { // a named time zone keeps 20:00 at 20:00 when the clocks change
    try { $d = (new DateTimeImmutable('@' . $from))->setTimezone(new DateTimeZone((string)$s['zone']));
      for ($i = 0; $i < 15; $i++) { $x = $d->modify("+$i day")->setTime((int)$m[1], (int)$m[2]); if (in_array((int)$x->format('N'), array_map('intval', $s['days']), true) && $x->getTimestamp() > $from + 60) return $x->getTimestamp(); }
      return null; } catch (Throwable $e) { /* unknown zone: use the offset below */ } }
  $off = (int)($s['tz'] ?? 0) * 60; // minutes west of UTC, like JavaScript's getTimezoneOffset()
  for ($i = 0; $i < 15; $i++) { $local = $from - $off + 86400 * $i; $dow = (int)gmdate('N', $local); if (!in_array($dow, array_map('intval', $s['days']), true)) continue;
    $t = gmmktime((int)$m[1], (int)$m[2], 0, (int)gmdate('n', $local), (int)gmdate('j', $local), (int)gmdate('Y', $local)) + $off; if ($t > $from + 60) return $t; }
  return null;
}
function leagueTime(array $s, int $t): string { if (!empty($s['zone'])) { try { return (new DateTimeImmutable('@' . $t))->setTimezone(new DateTimeZone((string)$s['zone']))->format('D j M, H:i'); } catch (Throwable $e) {} } return gmdate('D j M, H:i', $t - (int)($s['tz'] ?? 0) * 60); }
function activeGms(int $lid): array { return q("SELECT m.user_id, m.club_id, u.email, u.name FROM fgm_members m JOIN fgm_users u ON u.id=m.user_id WHERE m.league_id=? AND m.role='gm' AND m.status='active' AND m.club_id IS NOT NULL", [$lid])->fetchAll(); }
function missingGms(array $l): array { $out = []; foreach (activeGms((int)$l['id']) as $g) if (!one("SELECT id FROM fgm_submissions WHERE league_id=? AND sim_no=? AND user_id=?", [$l['id'], $l['sim_no'], $g['user_id']])) $out[] = $g; return $out; }
function openTrades(int $lid): int { return (int)q("SELECT COUNT(*) FROM fgm_trades WHERE league_id=? AND status IN ('pending','countered')", [$lid])->fetchColumn(); }
/* runs at most every 10 minutes, on any request: reminder emails before a deadline */
function cronTick(): void {
  if (isWorker() && !setting('site_url') && empty($GLOBALS['CFG']['base_url'])) return;   // we would not know our own address for the links
  if ((int)setting('cron_at', '0') > now() - 600) return; setSetting('cron_at', (string)now());
  foreach (q("SELECT * FROM fgm_leagues WHERE next_due IS NOT NULL AND next_due > 0")->fetchAll() as $l) {
    $s = schedOf($l); $h = (int)($s['remind'] ?? 0);
    if ($h > 0 && (int)$l['reminded'] !== (int)$l['sim_no'] && now() >= (int)$l['next_due'] - $h * 3600 && now() < (int)$l['next_due']) {
      foreach (missingGms($l) as $g) sendMail($g['email'], "{$l['name']}: moves due " . ($h >= 24 ? 'tomorrow' : 'soon'), "Hi {$g['name']},\n\nthe next sim in {$l['name']} is planned for " . leagueTime($s, (int)$l['next_due']) . " (league time). You haven't submitted your moves yet:\n\n" . baseUrl() . "/\n");
      q("UPDATE fgm_leagues SET reminded=? WHERE id=?", [$l['sim_no'], $l['id']]);
    }
  }
}
/* what should the sim server do for this league right now? 'sim', 'join' (put approved GMs into the game) or nothing */
function simDue(array $l): string {
  $s = schedOf($l); if ((int)$l['rev'] < 1 || (empty($s['auto']) && empty($s['deadline']))) return '';
  if ((int)$l['comm_state'] < 0 || (int)$l['auto_next'] > now() || simLocked($l)) return '';
  if (!empty($s['deadline']) && (int)$l['next_due'] > 0 && now() >= (int)$l['next_due']) return 'sim';
  if (!empty($s['auto']) && (int)$l['comm_state'] !== 1 && (int)$l['hold_until'] <= now() && count(activeGms((int)$l['id'])) && !missingGms($l) && !openTrades((int)$l['id'])
    && !one("SELECT id FROM fgm_members WHERE league_id=? AND status IN ('pending','approved')", [$l['id']])) return 'sim';
  // while the commissioner has the league open, their browser adds new GMs itself
  if ((int)$l['comm_seen'] < now() - 180 && one("SELECT id FROM fgm_members WHERE league_id=? AND status='approved'", [$l['id']])) return 'join';
  return '';
}
function tradeRow(array $t): array { return ['id' => (int)$t['id'], 'sim' => (int)$t['sim_no'], 'from_club' => $t['from_club'], 'to_club' => $t['to_club'], 'from_user' => (int)$t['from_user'], 'to_user' => (int)$t['to_user'], 'pid' => $t['pid'], 'pname' => $t['pname'], 'from_name' => $t['from_name'], 'to_name' => $t['to_name'], 'fee' => (int)$t['fee'], 'deal' => json_decode((string)$t['deal'], true), 'terms' => json_decode((string)$t['terms'], true), 'status' => $t['status'], 'turn' => $t['turn'], 'note' => $t['note'], 'result' => $t['result'], 'updated' => (int)$t['updated']]; }
function cleanDealArr($d): ?array { if (!is_array($d)) return null; $inst = max(1, min(4, (int)($d['inst'] ?? 1))); $so = in_array((int)($d['sellOn'] ?? 0), [0, 5, 10, 15, 20, 25, 30], true) ? (int)$d['sellOn'] : 0; $ad = []; foreach (array_slice((array)($d['addOns'] ?? []), 0, 5) as $a) { if (!is_array($a) || !in_array($a['c'] ?? '', ['apps', 'goals', 'promo', 'trophy', 'cap'], true)) continue; $amt = max(0, min(500000000, (int)($a['amt'] ?? 0))); if ($amt) $ad[] = ['c' => $a['c'], 'n' => max(0, min(200, (int)($a['n'] ?? 0))), 'amt' => $amt]; } return ['inst' => $inst, 'sellOn' => $so, 'addOns' => $ad]; }
function mailUser(int $uid, string $subj, string $body): void { $g = one("SELECT email, name FROM fgm_users WHERE id=?", [$uid]); if ($g) sendMail($g['email'], $subj, "Hi {$g['name']},\n\n$body\n\n" . baseUrl() . "/\n"); }

/* ---------------- router ---------------- */
$a = (string)($_GET['a'] ?? '');
try { if ($a !== 'site' && $a !== 'league_file' && $a !== 'submission_file') { try { cronTick(); } catch (Throwable $e) { error_log('[fgm] cron ' . $e->getMessage()); } } switch ($a) {

case 'ping': {
  db(); $u = currentUser(); $users = (int)q("SELECT COUNT(*) FROM fgm_users")->fetchColumn();
  out(['version' => FGM_VERSION, 'site_name' => setting('site_name', $CFG['site_name'] ?? 'Football GM Online'), 'registration' => $users === 0 ? 'open' : setting('registration', $CFG['registration'] ?? 'invite'), 'first_user' => $users === 0, 'user' => $u ? publicUser($u) : null, 'mail' => !empty($CFG['mail_from']), 'league_create' => setting('league_create', 'admins')]);
}

case 'register': {
  $email = strtolower(cleanStr(arg('email'), 190)); $name = cleanStr(arg('name'), 40); $pass = (string)arg('password', ''); $inv = (string)arg('invite', '');
  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail(400, 'Please enter a valid email address.');
  if (mb_strlen($name) < 2) fail(400, 'Please enter a name (2+ characters).');
  if (strlen($pass) < 8) fail(400, 'Passwords need at least 8 characters.');
  $first = (int)q("SELECT COUNT(*) FROM fgm_users")->fetchColumn() === 0;
  $mode = setting('registration', $CFG['registration'] ?? 'invite');
  $invite = $inv ? inviteRow($inv) : null; $codeLeague = arg('code') ? leagueByCode() : null;
  if (arg('code') && !$codeLeague) fail(400, 'That join code is not valid.');
  if (!$first && $mode !== 'open') {
    if ($mode === 'closed') fail(403, 'Registration is closed on this site.');
    if (!$codeLeague) { if (!inviteOk($invite)) fail(403, $invite ? 'This invite link has been used up.' : 'This site is invite-only. Use the invite link or join code you received.'); if ($invite['email'] && strtolower($invite['email']) !== $email) fail(403, 'This invite was sent to a different email address.'); }
  }
  if (one("SELECT id FROM fgm_users WHERE email=?", [$email])) fail(409, 'An account with this email already exists. Log in instead.');
  q("INSERT INTO fgm_users (email, name, pass, is_admin, created) VALUES (?, ?, ?, ?, ?)", [$email, $name, password_hash($pass, PASSWORD_DEFAULT), $first ? 1 : 0, now()]);
  $uid = (int)db()->lastInsertId();
  if ($invite && !$invite['league_id'] && inviteOk($invite)) inviteUse($invite, $uid);
  if ($codeLeague) q("INSERT INTO fgm_members (league_id, user_id, role, status, created) VALUES (?, ?, 'gm', 'joined', ?)", [$codeLeague['id'], $uid, now()]);
  $u = one("SELECT id, email, name, is_admin FROM fgm_users WHERE id=?", [$uid]);
  out(['token' => newSession($uid), 'user' => publicUser($u), 'joined' => $codeLeague ? (int)$codeLeague['id'] : null]);
}

case 'login': {
  $email = strtolower(cleanStr(arg('email'), 190)); $pass = (string)arg('password', '');
  $u = one("SELECT * FROM fgm_users WHERE email=?", [$email]);
  if (!$u || !password_verify($pass, $u['pass'])) { usleep(400000); fail(401, 'Wrong email or password.'); }
  if (password_needs_rehash($u['pass'], PASSWORD_DEFAULT)) q("UPDATE fgm_users SET pass=? WHERE id=?", [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
  out(['token' => newSession((int)$u['id']), 'user' => publicUser($u)]);
}

case 'logout': { $tok = $_SERVER['HTTP_X_AUTH'] ?? ''; if ($tok) q("DELETE FROM fgm_sessions WHERE token=?", [hash('sha256', $tok)]); out(); }

case 'forgot': {
  $email = strtolower(cleanStr(arg('email'), 190)); $u = one("SELECT * FROM fgm_users WHERE email=?", [$email]);
  if ($u) { $t = randTok(24); q("UPDATE fgm_users SET reset_token=?, reset_exp=? WHERE id=?", [hash('sha256', $t), now() + 3600 * 2, $u['id']]);
    sendMail($email, 'Reset your password', "Hi {$u['name']},\n\nopen this link to choose a new password (valid for 2 hours):\n\n" . baseUrl() . "/?reset=$t\n\nIf you didn't ask for this, ignore this email."); }
  out(['message' => 'If an account exists for that address, a reset link is on its way.']);
}

case 'reset': {
  $t = (string)arg('token', ''); $pass = (string)arg('password', '');
  if (strlen($pass) < 8) fail(400, 'Passwords need at least 8 characters.');
  $u = one("SELECT * FROM fgm_users WHERE reset_token=? AND reset_exp>?", [hash('sha256', $t), now()]); if (!$u) fail(400, 'This reset link is invalid or has expired.');
  q("UPDATE fgm_users SET pass=?, reset_token=NULL, reset_exp=NULL WHERE id=?", [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
  q("DELETE FROM fgm_sessions WHERE user_id=?", [$u['id']]);
  out(['token' => newSession((int)$u['id']), 'user' => publicUser($u)]);
}

case 'password': { $u = needUser(); $row = one("SELECT pass FROM fgm_users WHERE id=?", [$u['id']]); if (!password_verify((string)arg('old', ''), $row['pass'])) fail(403, 'Your current password is wrong.'); $new = (string)arg('new', ''); if (strlen($new) < 8) fail(400, 'Passwords need at least 8 characters.'); q("UPDATE fgm_users SET pass=? WHERE id=?", [password_hash($new, PASSWORD_DEFAULT), $u['id']]); out(); }

case 'me': {
  $u = needUser(); $uid = (int)$u['id'];
  $rows = q("SELECT l.*, m.role, m.club_id, m.club_name, m.status FROM fgm_leagues l LEFT JOIN fgm_members m ON m.league_id=l.id AND m.user_id=? WHERE l.owner=? OR (m.user_id=? AND m.status<>'rejected') ORDER BY l.updated DESC", [$uid, $uid, $uid])->fetchAll();
  $leagues = []; foreach ($rows as $r) { $pl = publicLeague($r, $uid); $pl['my'] = ['role' => (int)$r['owner'] === $uid ? 'commissioner' : 'gm', 'club_id' => $r['club_id'], 'club_name' => $r['club_name'], 'status' => $r['status']]; $sub = one("SELECT created FROM fgm_submissions WHERE league_id=? AND sim_no=? AND user_id=?", [$r['id'], $r['sim_no'], $uid]); $pl['my']['submitted'] = $sub ? (int)$sub['created'] : null; $leagues[] = $pl; }
  $open = []; foreach (q("SELECT * FROM fgm_leagues WHERE join_mode='open' AND rev>0 ORDER BY updated DESC LIMIT 50")->fetchAll() as $r) if (!array_filter($leagues, fn($x) => $x['id'] === (int)$r['id'])) $open[] = publicLeague($r);
  out(['user' => publicUser($u), 'leagues' => $leagues, 'open_leagues' => $open]);
}

/* ----- admin ----- */
case 'admin': {
  $u = needUser(); if (!$u['is_admin']) fail(403, 'Admins only.');
  $op = (string)arg('op', 'get');
  if ($op === 'set') { $mode = (string)arg('registration', 'invite'); if (!in_array($mode, ['open', 'invite', 'closed'], true)) fail(400, 'Bad mode.'); setSetting('registration', $mode); $sn = cleanStr(arg('site_name', ''), 80); if ($sn !== '') setSetting('site_name', $sn);
    if (arg('league_create') !== null) setSetting('league_create', arg('league_create') === 'admins' ? 'admins' : 'all');
    if (arg('max_leagues') !== null) setSetting('max_leagues', (string)max(0, min(50, (int)arg('max_leagues')))); }
  if ($op === 'invite') { $email = strtolower(cleanStr(arg('email', ''), 190)); $t = randTok(20); $uses = $email ? 1 : max(0, min(500, (int)arg('uses', 1))); q("INSERT INTO fgm_invites (league_id, email, token, created, created_by, max_uses) VALUES (0, ?, ?, ?, ?, ?)", [$email ?: null, $t, now(), $u['id'], $uses]); $link = baseUrl() . "/?invite=$t"; $mailed = $email ? sendMail($email, 'You are invited to ' . setting('site_name', $CFG['site_name'] ?? 'Football GM Online'), "Hi,\n\n{$u['name']} invites you to join " . setting('site_name', 'Football GM Online') . ".\n\nCreate your account here:\n$link\n") : false; out(['link' => $link, 'mailed' => $mailed]); }
  if ($op === 'testmail') { $ok = sendMail($u['email'], 'Test email from ' . setting('site_name', $CFG['site_name'] ?? 'Football GM Online'), "Hi {$u['name']},\n\nif you can read this, emails from your game server work.\n\nSent via " . (!empty($CFG['smtp']['host']) ? "SMTP ({$CFG['smtp']['host']})" : "PHP mail()") . " from " . ($CFG['mail_from'] ?? '') . ".\n"); out(['sent' => $ok, 'to' => $u['email'], 'via' => !empty($CFG['smtp']['host']) ? 'smtp' : 'mail', 'from' => $CFG['mail_from'] ?? '']); }
  if ($op === 'role') { $id = (int)arg('user'); if ($id === (int)$u['id']) fail(400, "You can't change your own admin status."); q("UPDATE fgm_users SET is_admin=? WHERE id=?", [arg('admin') ? 1 : 0, $id]); }
  if ($op === 'delete') { $id = (int)arg('user'); if ($id === (int)$u['id']) fail(400, "You can't delete yourself."); if (one("SELECT id FROM fgm_leagues WHERE owner=?", [$id])) fail(400, 'This user is commissioner of a league. Delete or hand over the league first.'); q("DELETE FROM fgm_members WHERE user_id=?", [$id]); q("DELETE FROM fgm_sessions WHERE user_id=?", [$id]); q("DELETE FROM fgm_users WHERE id=?", [$id]); }
  $users = array_map(fn($r) => ['id' => (int)$r['id'], 'email' => $r['email'], 'name' => $r['name'], 'admin' => (bool)$r['is_admin'], 'created' => (int)$r['created']], q("SELECT * FROM fgm_users ORDER BY created")->fetchAll());
  $bytes = 0; if (is_dir("$DATA/leagues")) foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator("$DATA/leagues", FilesystemIterator::SKIP_DOTS)) as $f) $bytes += $f->getSize();
  out(['registration' => setting('registration', $CFG['registration'] ?? 'invite'), 'site_name' => setting('site_name', $CFG['site_name'] ?? 'Football GM Online'), 'users' => $users, 'leagues' => (int)q("SELECT COUNT(*) FROM fgm_leagues")->fetchColumn(), 'league_create' => setting('league_create', 'admins'), 'max_leagues' => (int)setting('max_leagues', '3'), 'storage' => $bytes, 'worker' => workerAlive()]);
}

/* ----- leagues ----- */
case 'league_create': {
  $u = needUser(); $name = cleanStr(arg('name', ''), 120); if ($name === '') fail(400, 'Give the league a name.');
  if (!$u['is_admin']) {
    if (setting('league_create', 'admins') === 'admins') fail(403, 'On this site only admins can put leagues online.');
    $max = (int)setting('max_leagues', '3'); $have = (int)q("SELECT COUNT(*) FROM fgm_leagues WHERE owner=?", [$u['id']])->fetchColumn();
    if ($have >= $max) fail(403, "You already run $have online league(s) — the limit on this site is $max. Take one offline first.");
  }
  $mode = (string)arg('join_mode', 'invite'); if (!in_array($mode, ['open', 'code', 'invite'], true)) $mode = 'invite';
  q("INSERT INTO fgm_leagues (name, owner, join_mode, join_code, created, updated, auto_approve) VALUES (?, ?, ?, ?, ?, ?, ?)", [$name, $u['id'], $mode, strtoupper(substr(randTok(4), 0, 6)), now(), now(), arg('auto_approve') ? 1 : 0]);
  $id = (int)db()->lastInsertId(); q("INSERT INTO fgm_members (league_id, user_id, role, status, created) VALUES (?, ?, 'commissioner', 'active', ?)", [$id, $u['id'], now()]);
  leagueDir($id); out(['league' => publicLeague(league($id), (int)$u['id'])]);
}

case 'league_update': {
  [$u, $l] = needCommissioner((int)arg('league'));
  $sets = []; $p = [];
  if (arg('name') !== null) { $sets[] = 'name=?'; $p[] = cleanStr(arg('name'), 120) ?: $l['name']; }
  if (arg('join_mode') !== null && in_array(arg('join_mode'), ['open', 'code', 'invite'], true)) { $sets[] = 'join_mode=?'; $p[] = arg('join_mode'); }
  if (arg('public_site') !== null) { $sets[] = 'public_site=?'; $p[] = arg('public_site') ? 1 : 0; }
  if (arg('auto_approve') !== null) { $sets[] = 'auto_approve=?'; $p[] = arg('auto_approve') ? 1 : 0; }
  if (arg('new_code')) { $sets[] = 'join_code=?'; $p[] = strtoupper(substr(randTok(4), 0, 6)); }
  if ($sets) { $sets[] = 'updated=?'; $p[] = now(); $p[] = $l['id']; q("UPDATE fgm_leagues SET " . implode(',', $sets) . " WHERE id=?", $p); }
  out(['league' => publicLeague(league((int)$l['id']), (int)$u['id'])]);
}

case 'league_delete': {
  [$u, $l] = needCommissioner((int)arg('league')); $id = (int)$l['id'];
  q("DELETE FROM fgm_members WHERE league_id=?", [$id]); q("DELETE FROM fgm_invites WHERE league_id=?", [$id]); q("DELETE FROM fgm_submissions WHERE league_id=?", [$id]); q("DELETE FROM fgm_posts WHERE league_id=?", [$id]); q("DELETE FROM fgm_trades WHERE league_id=?", [$id]); q("DELETE FROM fgm_leagues WHERE id=?", [$id]);
  $d = leagueDir($id); foreach (array_merge(glob("$d/sub/*") ?: [], glob("$d/*") ?: []) as $f) if (is_file($f)) @unlink($f); @rmdir("$d/sub"); @rmdir($d);
  out();
}

/* commissioner uploads the league file after every sim (raw gzip body) */
case 'publish': {
  [$u, $l] = needCommissioner((int)($_GET['league'] ?? 0));
  $sim = (int)($_GET['sim'] ?? -1); $fid = preg_replace('/[^a-z0-9]/i', '', (string)($_GET['file_id'] ?? ''));
  if ($sim < 0 || !$fid) fail(400, 'Missing sim number or file id.');
  $data = rawBody(MAX_LEAGUE_BYTES); if (substr($data, 0, 2) !== "\x1f\x8b" && $data[0] !== '{') fail(400, 'Not a league file.');
  rememberUrl(); $d = leagueDir((int)$l['id']); $mx = leagueMutex((int)$l['id']); $l = league((int)$l['id']);
  if (isWorker() ? !holdsLock($l) : simLocked($l)) fail(409, 'The server is playing a sim right now. Try again in a minute.', 'locked');
  if ($l['file_id'] && $l['file_id'] !== $fid) fail(409, 'This league online belongs to a different game file.');
  if (isset($_GET['base']) && (int)$l['rev'] > 0 && (int)$_GET['base'] !== (int)$l['rev']) fail(409, 'The league on the server has changed since you loaded it.', 'conflict');
  if ($sim < (int)$l['sim_no']) fail(409, "The online league is already at sim #{$l['sim_no']}. You are publishing an older state (sim #$sim).", 'conflict');
  // a draft is the commissioner's unfinished work between two sims: only the commissioner and the sim server can read it
  $draft = ($_GET['draft'] ?? '') === '1'; if ($draft && ($sim !== (int)$l['sim_no'] || (int)$l['rev'] < 1)) fail(409, 'Publish the league first.');
  $file = $draft ? 'draft' : 'league'; $newSim = $sim > (int)$l['sim_no'];
  if (file_put_contents("$d/$file.tmp", $data) !== strlen($data)) fail(500, 'Could not save the league file (check that the data folder is writable and has free space).');
  if ($newSim && is_file("$d/league.fgmleague")) @copy("$d/league.fgmleague", "$d/previous.fgmleague");
  if (!rename("$d/$file.tmp", "$d/$file.fgmleague")) fail(500, 'Could not save the league file (check that the data folder is writable).');
  if (!$draft && ($_GET['keep_draft'] ?? '') !== '1') @unlink("$d/draft.fgmleague");
  // one sim per deadline: a sim played before the deadline uses up that slot — the next one counts from the deadline, not from now
  if ($newSim) { $prev = (int)($l['next_due'] ?? 0); $hold = $prev > now() ? $prev : 0; q("UPDATE fgm_leagues SET next_due=?, hold_until=? WHERE id=?", [nextDue(schedOf($l), max(now(), $prev)), $hold, $l['id']]); }
  $own = isset($_GET['own']) ? max(0, min(2, (int)$_GET['own'])) : (int)$l['comm_state'];
  q("UPDATE fgm_leagues SET file_id=?, sim_no=?, rev=?, season=?, game_date=?, updated=?, comm_state=? WHERE id=?", [$fid, $sim, (int)$l['rev'] + 1, (int)($_GET['season'] ?? 0), substr(preg_replace('/[^0-9-]/', '', (string)($_GET['date'] ?? '')), 0, 12), now(), $own, $l['id']]);
  if (isWorker() && $newSim) q("UPDATE fgm_leagues SET lock_until=0, auto_at=?, auto_sim=? WHERE id=?", [now(), $sim, $l['id']]);   // GMs can submit for the next sim straight away
  if ($mx) { flock($mx, LOCK_UN); fclose($mx); }
  // email GMs about a new sim (optional)
  if ($newSim && ($_GET['notify'] ?? '') === '1') foreach (q("SELECT u.email, u.name FROM fgm_members m JOIN fgm_users u ON u.id=m.user_id WHERE m.league_id=? AND m.status='active' AND (m.role='gm' OR ?=1)", [$l['id'], isWorker() ? 1 : 0])->fetchAll() as $g) sendMail($g['email'], "{$l['name']}: sim #$sim is ready", "Hi {$g['name']},\n\nsim #$sim in {$l['name']} has been played. Log in to see the results and make your next moves:\n\n" . baseUrl() . "/\n");
  out(['league' => publicLeague(league((int)$l['id']), (int)$u['id'])]);
}

/* ----- sim server ----- */
case 'sim_ping': { if (!isWorker()) fail(403, 'Sim server only.'); setSetting('worker_at', (string)now()); out(); }
case 'sim_next': {
  if (!isWorker()) fail(403, 'Sim server only.'); setSetting('worker_at', (string)now());
  foreach (q("SELECT * FROM fgm_leagues WHERE sched IS NOT NULL AND rev>0 ORDER BY auto_at")->fetchAll() as $l) {
    $kind = simDue($l); if (!$kind) continue; $tok = randTok(16);
    if (q("UPDATE fgm_leagues SET lock_until=?, lock_tok=? WHERE id=? AND lock_until<=? AND rev=?", [now() + SIM_LOCK, $tok, $l['id'], now(), $l['rev']])->rowCount() === 1) out(['job' => ['league' => (int)$l['id'], 'kind' => $kind, 'lock' => $tok, 'sim' => (int)$l['sim_no'], 'name' => $l['name']]]);
  }
  out(['job' => null]);
}
case 'sim_done': {
  if (!isWorker()) fail(403, 'Sim server only.'); $l = league((int)arg('league'));
  if (!hash_equals((string)$l['lock_tok'], (string)arg('lock', ''))) fail(409, 'This job has expired.');
  if (arg('release')) { q("UPDATE fgm_leagues SET lock_until=0, lock_tok=NULL WHERE id=?", [$l['id']]); out(); }   // the sim server is restarting
  if (arg('ok')) { q("UPDATE fgm_leagues SET lock_until=0, lock_tok=NULL, auto_fails=0, auto_err=NULL, auto_next=0 WHERE id=?", [$l['id']]); out(); }
  $n = (int)$l['auto_fails'] + 1; $wait = [60, 300, 900, 3600][min(3, $n - 1)]; $err = cleanStr(arg('error', 'Unknown error'), 240);
  q("UPDATE fgm_leagues SET lock_until=0, lock_tok=NULL, auto_fails=?, auto_err=?, auto_next=? WHERE id=?", [$n, $err, now() + $wait, $l['id']]);
  if ($n === 3) mailUser((int)$l['owner'], "{$l['name']}: the automatic sim needs you", "the server could not play the next sim in {$l['name']} after 3 tries. Nothing is lost: the league is unchanged and the server keeps trying every hour.\n\nYou can open the league and press \"Play sim\" yourself.\n\nError: $err");
  out(['retry_in' => $wait]);
}

/* club list for the claim screen (JSON) */
case 'meta': {
  [$u, $l] = needCommissioner((int)arg('league'));
  $clubs = []; foreach ((array)arg('clubs', []) as $c) { if (!is_array($c)) continue; $clubs[] = ['id' => cleanStr($c['id'] ?? '', 24), 'name' => cleanStr($c['name'] ?? '', 120), 'div' => cleanStr($c['div'] ?? '', 120), 'nat' => cleanStr($c['nat'] ?? '', 6), 'tier' => (int)($c['tier'] ?? 0), 'rep' => (int)($c['rep'] ?? 0), 'gm' => cleanStr($c['gm'] ?? '', 80), 'uid' => isset($c['uid']) ? (int)$c['uid'] : null]; if (count($clubs) > 3000) break; }
  file_put_contents(leagueDir((int)$l['id']) . '/meta.dat', json_encode(['clubs' => $clubs, 'at' => now()]));
  out(['count' => count($clubs)]);
}

case 'league_file': {
  [$u, $l, $m] = needMember((int)($_GET['league'] ?? 0));
  $f = leagueDir((int)$l['id']) . '/league.fgmleague'; $dr = leagueDir((int)$l['id']) . '/draft.fgmleague'; if ((int)$l['owner'] === (int)$u['id'] && is_file($dr)) $f = $dr;
  if (!is_file($f)) fail(404, 'The commissioner has not published this league yet.');
  header('Content-Type: application/octet-stream'); header('X-Sim: ' . $l['sim_no']); header('X-Rev: ' . $l['rev']); header('Content-Length: ' . filesize($f)); readfile($f); exit;
}

case 'league_info': {
  $u = needUser(); $l = leagueArg(); $uid = (int)$u['id']; $isComm = (int)$l['owner'] === $uid; $m = membership((int)$l['id'], $uid);
  $inv = (string)arg('invite', ''); $invite = $inv ? inviteRow($inv) : null;
  if ($isComm && !isWorker() && (int)$l['comm_seen'] < now() - 45) q("UPDATE fgm_leagues SET comm_seen=? WHERE id=?", [now(), $l['id']]);
  $canSee = $isComm || ($m && $m['status'] !== 'rejected') || $l['join_mode'] === 'open' || ($l['join_mode'] === 'code' && strtoupper((string)arg('code', '')) === $l['join_code']) || ($invite && (int)$invite['league_id'] === (int)$l['id'] && inviteOk($invite));
  if (!$canSee) fail(403, 'You need an invite or join code for this league.');
  $meta = leagueMeta((int)$l['id']); $taken = takenClubs((int)$l['id']);
  $free = array_values(array_filter($meta['clubs'] ?? [], fn($c) => empty($c['gm']) && empty($taken[$c['id']])));
  $r = ['league' => publicLeague($l, $uid), 'me' => $m ? ['role' => $m['role'], 'club_id' => $m['club_id'], 'club_name' => $m['club_name'], 'status' => $m['status']] : null, 'free_clubs' => $free];
  if ($isComm || ($m && $m['status'] === 'active')) $r['members'] = array_map(fn($x) => ['id' => (int)$x['id'], 'user_id' => (int)$x['user_id'], 'name' => $x['name'], 'email' => $isComm ? $x['email'] : null, 'role' => $x['role'], 'club_id' => $x['club_id'], 'club_name' => $x['club_name'], 'status' => $x['status'], 'submitted' => $x['sub'] ? (int)$x['sub'] : null], q("SELECT m.*, u.name, u.email, s.created AS sub FROM fgm_members m JOIN fgm_users u ON u.id=m.user_id LEFT JOIN fgm_submissions s ON s.league_id=m.league_id AND s.user_id=m.user_id AND s.sim_no=? WHERE m.league_id=? ORDER BY m.created", [$l['sim_no'], $l['id']])->fetchAll());
  if ($isComm || ($m && $m['status'] === 'active')) { $s = schedOf($l); $mi = missingGms($l); $r['sched'] = $s ?: null; $r['next_due'] = $l['next_due'] ? (int)$l['next_due'] : null; $r['hold_until'] = (int)($l['hold_until'] ?? 0) > now() ? (int)$l['hold_until'] : 0; $r['all_in'] = count(activeGms((int)$l['id'])) > 0 && !$mi; $r['open_trades'] = openTrades((int)$l['id']); $lp = one("SELECT MAX(id) AS id FROM fgm_posts WHERE league_id=?", [$l['id']]); $r['last_post'] = (int)($lp['id'] ?? 0); $r['worker'] = workerAlive(); $r['simming'] = simLocked($l); $r['auto_at'] = (int)$l['auto_at'] ?: null; $r['auto_sim'] = (int)$l['auto_sim']; }
  if ($isComm) { $r['auto_err'] = (int)$l['auto_fails'] ? $l['auto_err'] : null; $r['comm_state'] = (int)$l['comm_state']; }
  if ($isComm) { $r['invites'] = array_map(fn($x) => ['id' => (int)$x['id'], 'email' => $x['email'], 'link' => baseUrl() . '/?invite=' . $x['token'], 'used' => !inviteOk($x), 'uses' => (int)$x['uses'], 'max' => (int)$x['max_uses'], 'created' => (int)$x['created']], q("SELECT * FROM fgm_invites WHERE league_id=? ORDER BY created DESC LIMIT 100", [$l['id']])->fetchAll()); }
  out($r);
}

/* a user joins (open league, join code or invite) */
case 'join': {
  $u = needUser(); $l = leagueArg(); $uid = (int)$u['id'];
  if ((int)$l['owner'] === $uid) fail(400, 'You are the commissioner of this league.');
  $m = membership((int)$l['id'], $uid); if ($m && $m['status'] !== 'rejected') out(['status' => $m['status'], 'league' => (int)$l['id']]);
  $ok = $l['join_mode'] === 'open';
  if ($l['join_mode'] === 'code' && strtoupper(trim((string)arg('code', ''))) === $l['join_code']) $ok = true;
  $invite = arg('invite') ? inviteRow((string)arg('invite')) : null;
  if ($invite && (int)$invite['league_id'] === (int)$l['id'] && inviteOk($invite) && (!$invite['email'] || strtolower($invite['email']) === strtolower($u['email']))) { $ok = true; inviteUse($invite, $uid); }
  if (!$ok) fail(403, $l['join_mode'] === 'code' ? 'Wrong join code.' : 'This league is invite-only.');
  if ($m) q("UPDATE fgm_members SET status='joined', club_id=NULL, club_name=NULL WHERE id=?", [$m['id']]);
  else q("INSERT INTO fgm_members (league_id, user_id, role, status, created) VALUES (?, ?, 'gm', 'joined', ?)", [$l['id'], $uid, now()]);
  out(['status' => 'joined', 'league' => (int)$l['id']]);
}

case 'claim': {
  [$u, $l, $m] = needMember((int)arg('league')); if (!$m || $m['role'] !== 'gm') fail(400, 'Join the league first.');
  if ($m['status'] === 'active' && $m['club_id']) fail(400, 'You already run a club in this league.');
  $cid = cleanStr(arg('club_id', ''), 24); $meta = leagueMeta((int)$l['id']);
  $club = null; foreach ($meta['clubs'] ?? [] as $c) if ($c['id'] === $cid) $club = $c;
  if (!$club || !empty($club['gm'])) fail(400, 'That club is not available.');
  $taken = takenClubs((int)$l['id']); if (!empty($taken[$cid])) fail(409, 'Someone else has already asked for that club.');
  $status = $l['auto_approve'] ? 'approved' : 'pending';
  q("UPDATE fgm_members SET club_id=?, club_name=?, status=? WHERE id=?", [$cid, $club['name'], $status, $m['id']]);
  if (!$l['auto_approve']) { $o = one("SELECT email, name FROM fgm_users WHERE id=?", [$l['owner']]); if ($o) sendMail($o['email'], "{$l['name']}: {$u['name']} wants {$club['name']}", "{$u['name']} has asked to run {$club['name']} in {$l['name']}.\n\nOpen the league as commissioner to approve:\n" . baseUrl() . "/\n"); }
  out(['status' => $status]);
}

/* commissioner approves/rejects, and marks approved claims as applied once the game file includes them */
case 'member_update': {
  [$u, $l] = needCommissioner((int)arg('league')); $mid = (int)arg('member'); $m = one("SELECT * FROM fgm_members WHERE id=? AND league_id=?", [$mid, $l['id']]); if (!$m) fail(404, 'Member not found.');
  $st = (string)arg('status'); if (!in_array($st, ['approved', 'active', 'rejected', 'joined', 'removed'], true)) fail(400, 'Bad status.');
  if ($st === 'removed') q("DELETE FROM fgm_members WHERE id=?", [$mid]);
  else q("UPDATE fgm_members SET status=?" . ($st === 'rejected' || $st === 'joined' ? ", club_id=NULL, club_name=NULL" : "") . " WHERE id=?", [$st, $mid]);
  if ($st === 'rejected' || $st === 'active') { $g = one("SELECT email, name FROM fgm_users WHERE id=?", [$m['user_id']]); if ($g) sendMail($g['email'], $l['name'] . ': ' . ($st === 'active' ? "you now run {$m['club_name']}" : 'club request declined'), $st === 'active' ? "Hi {$g['name']},\n\nthe commissioner has handed you {$m['club_name']}. Log in to start:\n" . baseUrl() . "/\n" : "Hi {$g['name']},\n\nyour request for {$m['club_name']} was declined. You can pick another club:\n" . baseUrl() . "/\n"); }
  out();
}

case 'invite': {
  [$u, $l] = needCommissioner((int)arg('league')); $email = strtolower(cleanStr(arg('email', ''), 190));
  if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail(400, 'That email address looks wrong.');
  $uses = $email ? 1 : max(0, min(500, (int)arg('uses', 1)));
  $t = randTok(20); q("INSERT INTO fgm_invites (league_id, email, token, created, created_by, max_uses) VALUES (?, ?, ?, ?, ?, ?)", [$l['id'], $email ?: null, $t, now(), $u['id'], $uses]);
  $link = baseUrl() . "/?invite=$t";
  $mailed = $email ? sendMail($email, "Join {$l['name']} — Football GM", "Hi,\n\n{$u['name']} invites you to run a club in the league \"{$l['name']}\".\n\nOpen this link to create an account (or log in) and pick your club:\n$link\n") : false;
  out(['link' => $link, 'mailed' => $mailed]);
}
case 'invite_delete': { [$u, $l] = needCommissioner((int)arg('league')); q("DELETE FROM fgm_invites WHERE id=? AND league_id=?", [(int)arg('invite_id'), $l['id']]); out(); }

case 'invite_info': {
  $i = inviteRow((string)arg('t', '')); if (!$i) fail(404, 'This invite link is not valid.');
  if (!inviteOk($i)) fail(410, 'This invite link has been used up.');
  $l = $i['league_id'] ? one("SELECT id, name FROM fgm_leagues WHERE id=?", [$i['league_id']]) : null;
  out(['league' => $l ? ['id' => (int)$l['id'], 'name' => $l['name']] : null, 'email' => $i['email'], 'site' => setting('site_name', $CFG['site_name'] ?? 'Football GM Online')]);
}

/* GM submits a team file for the current sim (raw gzip body) */
case 'submit': {
  [$u, $l, $m] = needMember((int)($_GET['league'] ?? 0));
  if (!$m || $m['role'] !== 'gm' || $m['status'] !== 'active') fail(403, 'You need an approved club to submit moves.');
  $sim = (int)($_GET['sim'] ?? -1); if ($sim !== (int)$l['sim_no']) fail(409, "The league is at sim #{$l['sim_no']}, your moves are for sim #$sim. Reload the league first.");
  if (simLocked($l)) fail(409, 'The sim is being played right now. Reload the league in a minute — new moves count for the next sim.', 'locked');
  $data = rawBody(MAX_TEAM_BYTES); $d = leagueDir((int)$l['id']);
  file_put_contents("$d/sub/{$sim}_{$u['id']}.fgmteam", $data);
  $note = cleanStr($_GET['note'] ?? '', 160);
  if (one("SELECT id FROM fgm_submissions WHERE league_id=? AND sim_no=? AND user_id=?", [$l['id'], $sim, $u['id']])) q("UPDATE fgm_submissions SET size=?, note=?, created=?, club_id=? WHERE league_id=? AND sim_no=? AND user_id=?", [strlen($data), $note, now(), $m['club_id'], $l['id'], $sim, $u['id']]);
  else q("INSERT INTO fgm_submissions (league_id, sim_no, user_id, club_id, note, size, created) VALUES (?, ?, ?, ?, ?, ?, ?)", [$l['id'], $sim, $u['id'], $m['club_id'], $note, strlen($data), now()]);
  foreach (glob("$d/sub/*.fgmteam") ?: [] as $f) { if ((int)explode('_', basename($f))[0] < $sim - 4) @unlink($f); }
  $l = league((int)$l['id']); $allIn = !missingGms($l);
  if ($allIn && (int)$l['all_in_sent'] !== $sim) { q("UPDATE fgm_leagues SET all_in_sent=? WHERE id=?", [$sim, $l['id']]); $ot = openTrades((int)$l['id']); mailUser((int)$l['owner'], "{$l['name']}: all moves are in", "every GM has submitted their moves for sim #$sim." . ($ot ? " $ot transfer proposal(s) between GMs are still open." : "") . " " . (workerAlive() && !empty(schedOf($l)['auto']) ? " The server plays the next sim by itself" . ((int)$l['comm_state'] === 1 ? " once you mark your own moves as ready." : ".") : " You can play the next sim.")); }
  out(['at' => now(), 'all_in' => $allIn]);
}

case 'submissions': {
  [$u, $l] = needCommissioner((int)arg('league'));
  $rows = q("SELECT s.*, u.name FROM fgm_submissions s JOIN fgm_users u ON u.id=s.user_id WHERE s.league_id=? AND s.sim_no=? ORDER BY s.created", [$l['id'], $l['sim_no']])->fetchAll();
  out(['sim' => (int)$l['sim_no'], 'items' => array_map(fn($r) => ['id' => (int)$r['id'], 'user_id' => (int)$r['user_id'], 'name' => $r['name'], 'club_id' => $r['club_id'], 'note' => $r['note'], 'size' => (int)$r['size'], 'at' => (int)$r['created']], $rows)]);
}
case 'submission_file': {
  [$u, $l] = needCommissioner((int)($_GET['league'] ?? 0)); $s = one("SELECT * FROM fgm_submissions WHERE id=? AND league_id=?", [(int)($_GET['id'] ?? 0), $l['id']]); if (!$s) fail(404, 'Not found.');
  $f = leagueDir((int)$l['id']) . "/sub/{$s['sim_no']}_{$s['user_id']}.fgmteam"; if (!is_file($f)) fail(404, 'File missing.');
  header('Content-Type: application/octet-stream'); header('Content-Length: ' . filesize($f)); readfile($f); exit;
}

/* league website */
case 'site_publish': {
  [$u, $l] = needCommissioner((int)($_GET['league'] ?? 0)); $html = rawBody(MAX_SITE_BYTES);
  file_put_contents(leagueDir((int)$l['id']) . '/site.dat', $html); q("UPDATE fgm_leagues SET has_site=1 WHERE id=?", [$l['id']]);
  out(['url' => baseUrl() . '/api/?a=site&league=' . $l['id']]);
}
case 'site': {
  $l = league((int)($_GET['league'] ?? 0));
  if (!$l['public_site']) { $u = currentUser(); if (!$u || ((int)$l['owner'] !== (int)$u['id'] && !membership((int)$l['id'], (int)$u['id']))) { header('Content-Type: text/plain; charset=utf-8'); http_response_code(403); echo "This league website is private."; exit; } }
  $f = leagueDir((int)$l['id']) . '/site.dat'; if (!is_file($f)) { header('Content-Type: text/plain; charset=utf-8'); http_response_code(404); echo "No website published yet."; exit; }
  header('Content-Type: text/html; charset=utf-8'); header("Content-Security-Policy: default-src 'self' 'unsafe-inline' data: https://fonts.googleapis.com https://fonts.gstatic.com"); readfile($f); exit;
}

/* ----- schedule ----- */
case 'league_sched': {
  [$u, $l] = needCommissioner((int)arg('league')); $s = (array)arg('sched', []);
  $clean = ['days' => array_values(array_filter(array_map('intval', (array)($s['days'] ?? [])), fn($d) => $d >= 1 && $d <= 7)), 'time' => preg_match('/^\d{1,2}:\d{2}$/', (string)($s['time'] ?? '')) ? (string)$s['time'] : '', 'tz' => max(-900, min(900, (int)($s['tz'] ?? 0))), 'remind' => max(0, min(72, (int)($s['remind'] ?? 0))), 'zone' => in_array((string)($s['zone'] ?? ''), DateTimeZone::listIdentifiers(DateTimeZone::ALL_WITH_BC), true) ? (string)$s['zone'] : '', 'auto' => !empty($s['auto']), 'deadline' => !empty($s['deadline'])];
  rememberUrl(); q("UPDATE fgm_leagues SET sched=?, next_due=?, reminded=-1, hold_until=0, auto_fails=0, auto_next=0, auto_err=NULL WHERE id=?", [json_encode($clean), nextDue($clean, now()), $l['id']]);
  $l = league((int)$l['id']); out(['sched' => $clean, 'next_due' => $l['next_due'] ? (int)$l['next_due'] : null]);
}

/* ----- message board ----- */
case 'posts': {
  [$u, $l, $m] = needMember((int)arg('league')); $before = (int)arg('before', 0);
  $rows = q("SELECT p.id, p.user_id, p.body, p.created, u.name FROM fgm_posts p JOIN fgm_users u ON u.id=p.user_id WHERE p.league_id=?" . ($before ? " AND p.id<$before" : "") . " ORDER BY p.id DESC LIMIT 60", [$l['id']])->fetchAll();
  $clubs = []; foreach (q("SELECT user_id, club_name FROM fgm_members WHERE league_id=?", [$l['id']])->fetchAll() as $x) $clubs[(int)$x['user_id']] = $x['club_name'];
  out(['posts' => array_map(fn($r) => ['id' => (int)$r['id'], 'user_id' => (int)$r['user_id'], 'name' => $r['name'], 'club' => $clubs[(int)$r['user_id']] ?? null, 'body' => $r['body'], 'at' => (int)$r['created'], 'comm' => (int)$r['user_id'] === (int)$l['owner']], $rows)]);
}
case 'post': {
  [$u, $l, $m] = needMember((int)arg('league')); $body = trim(mb_substr(str_replace("\r", '', (string)arg('body', '')), 0, 2000)); if ($body === '') fail(400, 'Write something first.');
  $last = one("SELECT created FROM fgm_posts WHERE league_id=? AND user_id=? ORDER BY id DESC LIMIT 1", [$l['id'], $u['id']]); if ($last && (int)$last['created'] > now() - 5) fail(429, 'Slow down a little.');
  q("INSERT INTO fgm_posts (league_id, user_id, body, created) VALUES (?, ?, ?, ?)", [$l['id'], $u['id'], $body, now()]);
  $newId = (int)db()->lastInsertId();
  if (arg('notify')) { $uids = array_map(fn($g) => (int)$g['user_id'], activeGms((int)$l['id'])); $uids[] = (int)$l['owner']; foreach (array_unique($uids) as $id) if ($id !== (int)$u['id']) mailUser($id, "{$l['name']}: {$u['name']} posted on the league board", mb_substr($body, 0, 600)); }
  out(['id' => $newId]);
}
case 'post_delete': {
  [$u, $l, $m] = needMember((int)arg('league')); $p = one("SELECT * FROM fgm_posts WHERE id=? AND league_id=?", [(int)arg('id'), $l['id']]); if (!$p) fail(404, 'Post not found.');
  if ((int)$p['user_id'] !== (int)$u['id'] && (int)$l['owner'] !== (int)$u['id']) fail(403, 'You can only delete your own posts.');
  q("DELETE FROM fgm_posts WHERE id=?", [$p['id']]); out();
}

/* ----- transfers between human GMs ----- */
case 'trade_create': {
  [$u, $l, $m] = needMember((int)arg('league'));
  $from = cleanStr(arg('from_club', ''), 24); $to = cleanStr(arg('to_club', ''), 24);
  $mine = one("SELECT * FROM fgm_members WHERE league_id=? AND user_id=? AND club_id=? AND status='active'", [$l['id'], $u['id'], $from]) ?: ((int)$l['owner'] === (int)$u['id'] ? ['user_id' => $u['id']] : null);
  if (!$mine) fail(403, 'You can only make offers for your own club.');
  $seller = one("SELECT * FROM fgm_members WHERE league_id=? AND club_id=? AND status='active' AND role='gm'", [$l['id'], $to]);
  $sellerUid = $seller ? (int)$seller['user_id'] : (((string)arg('to_owner', '') === 'comm') ? (int)$l['owner'] : 0);
  if (!$sellerUid) fail(400, 'That club is not run by another GM.');
  if ($sellerUid === (int)$u['id']) fail(400, 'You run both clubs.');
  $pid = cleanStr(arg('pid', ''), 24); if (one("SELECT id FROM fgm_trades WHERE league_id=? AND pid=? AND from_club=? AND status IN ('pending','countered','accepted')", [$l['id'], $pid, $from])) fail(409, 'You already have an open offer for this player.');
  $terms = (array)arg('terms', []); $t = []; foreach (['wage', 'years', 'bonus', 'rel', 'bonusGoal', 'appFee', 'rise', 'relCut', 'loyalty', 'promoBonus'] as $k) $t[$k] = max(0, (int)($terms[$k] ?? 0)); $t['status'] = in_array($terms['status'] ?? '', ['key', 'first', 'rotation', 'backup'], true) ? $terms['status'] : 'rotation';
  q("INSERT INTO fgm_trades (league_id, sim_no, from_club, to_club, from_user, to_user, pid, pname, from_name, to_name, fee, deal, terms, status, turn, note, created, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'seller', ?, ?, ?)", [$l['id'], $l['sim_no'], $from, $to, $u['id'], $sellerUid, $pid, cleanStr(arg('pname', ''), 120), cleanStr(arg('from_name', ''), 120), cleanStr(arg('to_name', ''), 120), max(0, min(2000000000, (int)arg('fee', 0))), json_encode(cleanDealArr(arg('deal'))), json_encode($t), cleanStr(arg('note', ''), 240), now(), now()]);
  $newId = (int)db()->lastInsertId();   // read it now: later queries reset it
  mailUser($sellerUid, "{$l['name']}: offer for " . cleanStr(arg('pname', ''), 120), "{$u['name']} (" . cleanStr(arg('from_name', ''), 120) . ") offers " . number_format((int)arg('fee', 0), 0, '.', ',') . " for " . cleanStr(arg('pname', ''), 120) . ".\n" . (cleanStr(arg('note', ''), 240) ? "Message: " . cleanStr(arg('note', ''), 240) . "\n" : "") . "\nOpen your club in the league to accept, decline or make a counter-offer.");
  out(['id' => $newId]);
}
case 'trades': {
  [$u, $l, $m] = needMember((int)arg('league')); $isComm = (int)$l['owner'] === (int)$u['id'];
  $rows = q("SELECT * FROM fgm_trades WHERE league_id=? AND (from_user=? OR to_user=?" . ($isComm ? " OR 1=1" : "") . ") AND (status IN ('pending','countered','accepted') OR updated > ?) ORDER BY updated DESC LIMIT 100", [$l['id'], $u['id'], $u['id'], now() - 86400 * 21])->fetchAll();
  out(['trades' => array_map('tradeRow', $rows)]);
}
case 'trade_respond': {
  [$u, $l, $m] = needMember((int)arg('league')); $t = one("SELECT * FROM fgm_trades WHERE id=? AND league_id=?", [(int)arg('id'), $l['id']]); if (!$t) fail(404, 'Offer not found.');
  $uid = (int)$u['id']; $act = (string)arg('action'); $isSeller = $uid === (int)$t['to_user']; $isBuyer = $uid === (int)$t['from_user'];
  if (!in_array($t['status'], ['pending', 'countered'], true)) fail(409, 'This offer is closed.');
  $myTurn = ($t['turn'] === 'seller' && $isSeller) || ($t['turn'] === 'buyer' && $isBuyer);
  $note = cleanStr(arg('note', ''), 240); $other = $isSeller ? (int)$t['from_user'] : (int)$t['to_user']; $pn = $t['pname'];
  if ($act === 'withdraw') { if (!$isBuyer) fail(403, 'Only the bidder can withdraw.'); q("UPDATE fgm_trades SET status='withdrawn', updated=? WHERE id=?", [now(), $t['id']]); mailUser($other, "{$l['name']}: offer for $pn withdrawn", "{$u['name']} has withdrawn the offer for $pn."); out(); }
  if (!$myTurn) fail(403, "It's the other GM's turn.");
  if ($act === 'accept') { q("UPDATE fgm_trades SET status='accepted', note=?, updated=? WHERE id=?", [$note ?: $t['note'], now(), $t['id']]); mailUser($other, "{$l['name']}: deal agreed for $pn", "{$u['name']} accepted the deal for $pn (" . number_format((int)$t['fee'], 0, '.', ',') . "). It goes through at the next sim — the player still has to agree to his personal terms."); $o = one("SELECT name FROM fgm_users WHERE id=?", [$l['owner']]); out(); }
  if ($act === 'decline') { q("UPDATE fgm_trades SET status='declined', note=?, updated=? WHERE id=?", [$note, now(), $t['id']]); mailUser($other, "{$l['name']}: offer for $pn declined", "{$u['name']} declined." . ($note ? "\nMessage: $note" : "")); out(); }
  if ($act === 'counter') { $fee = max(0, min(2000000000, (int)arg('fee', 0))); $deal = arg('deal') !== null ? json_encode(cleanDealArr(arg('deal'))) : $t['deal'];
    q("UPDATE fgm_trades SET status='countered', fee=?, deal=?, turn=?, note=?, updated=? WHERE id=?", [$fee, $deal, $isSeller ? 'buyer' : 'seller', $note, now(), $t['id']]);
    mailUser($other, "{$l['name']}: counter-offer for $pn", "{$u['name']} answered with " . number_format($fee, 0, '.', ',') . " for $pn." . ($note ? "\nMessage: $note" : "") . "\n\nOpen your club to accept, decline or answer."); out(); }
  fail(400, 'Unknown action.');
}
case 'trade_done': {
  [$u, $l] = needCommissioner((int)arg('league')); $t = one("SELECT * FROM fgm_trades WHERE id=? AND league_id=?", [(int)arg('id'), $l['id']]); if (!$t) fail(404, 'Offer not found.');
  if (in_array($t['status'], ['done', 'failed'], true)) out();   // reported before (the sim server may repeat a report after a crash)
  $st = arg('status') === 'failed' ? 'failed' : 'done'; $res = cleanStr(arg('result', ''), 240);
  q("UPDATE fgm_trades SET status=?, result=?, updated=? WHERE id=?", [$st, $res, now(), $t['id']]);
  foreach ([(int)$t['from_user'], (int)$t['to_user']] as $id) mailUser($id, "{$l['name']}: {$t['pname']} — " . ($st === 'done' ? 'transfer processed' : 'transfer failed'), $res ?: ($st === 'done' ? 'The transfer was processed in the last sim.' : 'The transfer could not be completed.'));
  out();
}

default: fail(404, 'Unknown action.');
} } catch (Throwable $e) { error_log('[fgm] ' . $e->getMessage() . ' @' . $e->getLine()); fail(500, 'Server error: ' . $e->getMessage()); }
