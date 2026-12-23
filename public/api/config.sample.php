<?php
/* ---------------------------------------------------------------
   Football GM Online — settings
   1. Copy this file to  config.php  (same folder)
   2. Fill in the database details from Plesk → Databases
   3. Save. That's it.
   --------------------------------------------------------------- */
return [
  'db' => [
    'driver' => 'mysql',          // 'mysql' (ZAP / Plesk)  or  'sqlite' (no database needed)
    'host'   => 'localhost',      // Plesk shows this next to the database, usually localhost
    'port'   => 3306,
    'name'   => 'YOUR_DATABASE_NAME',
    'user'   => 'YOUR_DATABASE_USER',
    'pass'   => 'YOUR_DATABASE_PASSWORD',
    // 'path' => __DIR__ . '/../data/fgm.sqlite',   // only for driver 'sqlite'
  ],
  'site_name'    => 'Football GM Online',
  // Address the emails come from. Create this mailbox in Plesk → Mail. Leave '' to turn emails off.
  'mail_from'    => 'noreply@your-domain.com',
  // Optional: send emails through a mailbox (SMTP) instead of PHP mail(). Better delivery, less spam.
  // ZAP webspace: host and login are shown in the panel under E-Mail → the mailbox → "Connection details".
  // 'smtp' => ['host' => 'mail.your-domain.com', 'port' => 587, 'secure' => 'tls', 'user' => 'noreply@your-domain.com', 'pass' => 'MAILBOX_PASSWORD'],
  // Your site address, e.g. 'https://fgm.your-domain.com'. Leave '' to detect it automatically.
  'base_url'     => '',
  // Who may create accounts before you change it in the game's admin panel: 'open', 'invite' or 'closed'.
  'registration' => 'invite',
  'data_dir'     => __DIR__ . '/../data',
  // Automatic sims without an open browser need the sim server (see README). Same secret on both sides, 16+ characters. '' = off.
  'sim_token'    => '',
];
