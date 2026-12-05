-- Only needed if you ALREADY imported the original schema and want to keep your data.
-- Run once in phpMyAdmin (SQL tab) on the wahiba_help_academy database.
USE wahiba_help_academy;
ALTER TABLE users
  ADD COLUMN login_code VARCHAR(30) NULL UNIQUE AFTER email,
  ADD COLUMN must_change_password TINYINT(1) NOT NULL DEFAULT 0 AFTER password_hash;
