-- ============================================================
--  Database PEMBARUAN WEBSITE P2M POLIBATAM
--  MySQL 8 / MariaDB 10.4+
--
--  Cara pakai (dari folder backend):
--    mysql -u root -p < database/setup-mysql.sql
--    php artisan migrate --seed
--
--  Sesuaikan DB_USERNAME / DB_PASSWORD di backend/.env bila
--  memakai kata sandi lain.
-- ============================================================

-- utf8mb4: mendukung emoji & simbol; unicode_ci agar urutan abjad benar.
CREATE DATABASE IF NOT EXISTS `p2m_polibatam`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- User khusus aplikasi (bukan root), hak akses hanya pada database ini.
CREATE USER IF NOT EXISTS 'p2m_app'@'127.0.0.1' IDENTIFIED BY 'P2M_polibatam_2026';
CREATE USER IF NOT EXISTS 'p2m_app'@'localhost' IDENTIFIED BY 'P2M_polibatam_2026';

GRANT ALL PRIVILEGES ON `p2m_polibatam`.* TO 'p2m_app'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `p2m_polibatam`.* TO 'p2m_app'@'localhost';

FLUSH PRIVILEGES;

-- Verifikasi
SELECT SCHEMA_NAME AS `database`,
       DEFAULT_CHARACTER_SET_NAME AS `charset`,
       DEFAULT_COLLATION_NAME AS `collation`
FROM information_schema.SCHEMATA
WHERE SCHEMA_NAME = 'p2m_polibatam';
