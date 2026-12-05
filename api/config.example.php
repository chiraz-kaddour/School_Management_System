<?php
// Copy this file to config.php and set your MySQL details. Never share config.php.
return [
  'db' => [
    'host' => '127.0.0.1',
    'port' => '3306',
    'database' => 'wahiba_help_academy',
    // XAMPP default (local testing only). For a real server create a dedicated MySQL user.
    'username' => 'root',
    'password' => '',
    'charset' => 'utf8mb4',
  ],
  'timezone' => 'Africa/Algiers',   // PHP time zone
  'mysql_offset' => '+01:00',       // same zone for MySQL NOW()/CURDATE() (Algeria = UTC+1, no DST)
  'email_domain' => 'wahiba-academy.dz', // used when the admin leaves the e-mail empty at registration
  // Only needed if the React app is opened from another origin (not needed with `npm run dev` proxy).
  'allowed_origins' => ['http://localhost:5173', 'http://127.0.0.1:5173'],
  'session_name' => 'wahiba_session',
];
