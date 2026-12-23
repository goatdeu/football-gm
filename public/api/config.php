<?php
/* ---------------------------------------------------------------
   Football GM Online — settings for the Docker / Coolify setup.
   Everything comes from environment variables (set in Coolify),
   so this file holds no passwords and is safe in the repository.
   For the old webspace setup, see config.sample.php instead.
   --------------------------------------------------------------- */
$env = fn(string $k, $def = '') => ($v = getenv($k)) !== false && $v !== '' ? $v : $def;
$cfg = [
  'db' => [
    'driver' => $env('DB_DRIVER', 'mysql'),
    'host'   => $env('DB_HOST', 'db'),
    'port'   => (int)$env('DB_PORT', 3306),
    'name'   => $env('DB_NAME', 'fgm'),
    'user'   => $env('DB_USER', 'fgm'),
    'pass'   => $env('DB_PASS', ''),
    'path'   => $env('DB_PATH', __DIR__ . '/../data/fgm.sqlite'),
  ],
  'site_name'    => $env('SITE_NAME', 'Football GM Online'),
  'mail_from'    => $env('MAIL_FROM', ''),
  'base_url'     => $env('BASE_URL', ''),
  'registration' => $env('REGISTRATION', 'invite'),
  'data_dir'     => __DIR__ . '/../data',
  'sim_token'    => $env('SIM_TOKEN', ''),   // shared secret with the sim server (automatic sims)
];
if ($env('SMTP_HOST')) $cfg['smtp'] = ['host' => $env('SMTP_HOST'), 'port' => (int)$env('SMTP_PORT', 587), 'secure' => $env('SMTP_SECURE', 'tls'), 'user' => $env('SMTP_USER'), 'pass' => $env('SMTP_PASS')];
return $cfg;
