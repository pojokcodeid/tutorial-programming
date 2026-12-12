-- ============================================================
-- SimplePOS — skema database (Fase 1: Setup & Database)
-- Dijalankan otomatis oleh container MariaDB saat PERTAMA boot
-- karena di-mount ke /docker-entrypoint-initdb.d (lihat compose.yaml).
--
-- Aturan entrypoint: berkas di folder itu hanya dieksekusi ketika
-- datadir masih KOSONG. Setelah volume terisi, menambah/mengubah
-- berkas ini TIDAK berefek apa pun — butuh reset volume atau
-- strategi migrasi bernomor yang idempoten.
-- ============================================================

CREATE DATABASE IF NOT EXISTS simplepos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Akun aplikasi: dipakai backend (bukan root) — prinsip least privilege.
CREATE USER IF NOT EXISTS 'simplepos'@'%' IDENTIFIED BY 'simplepos-local';
GRANT ALL PRIVILEGES ON simplepos.* TO 'simplepos'@'%';
FLUSH PRIVILEGES;

USE simplepos;

-- ------------------------------------------------------------
-- users — admin (kelola produk/laporan) dan cashier (layar POS)
-- role memakai ENUM agar nilainya tertutup: tidak ada peran
-- ketiga yang bisa tersimpan tanpa perubahan skema.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,   -- bcrypt, TIDAK pernah plaintext
  role          ENUM('admin','cashier') NOT NULL DEFAULT 'cashier',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- categories — UNIQUE pada nama menolak kategori ganda
-- (kunci duplikat MariaDB: 1062) tanpa harus SELECT dulu.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- products — barcode UNIQUE + INDEX: dua alasan berbeda.
-- UNIQUE menjamin tidak ada dua produk bersamaan barcode;
-- INDEX mempercepat pencarian saat scanner menembak barcode
-- (tanpa index, query jadi full table scan).
-- ON DELETE SET NULL pada kategori: produk tetap ada bila
-- kategorinya dihapus — riwayat transaksi tidak ikut rusak.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id INT UNSIGNED NULL,
  barcode     VARCHAR(64)  NOT NULL UNIQUE,
  name        VARCHAR(150) NOT NULL,
  price       DECIMAL(12,2) NOT NULL,
  stock       INT NOT NULL DEFAULT 0,
  image_url   VARCHAR(255) NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_category FOREIGN KEY (category_id)
    REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_products_barcode (barcode),
  INDEX idx_products_name (name),
  INDEX idx_products_category (category_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- transactions — invoice_number UNIQUE sebagai jaminan
-- nomor struk tidak pernah ganda, walau generator memakai
-- angka acak. created_at terindex agar filter rentang tanggal
-- pada riwayat & laporan tidak memindai seluruh tabel.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  user_id        INT UNSIGNED NOT NULL,
  total_amount   DECIMAL(12,2) NOT NULL,
  payment_method ENUM('cash','qris') NOT NULL,
  cash_received  DECIMAL(12,2) NOT NULL DEFAULT 0,
  change_amount  DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_trx_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_trx_created (created_at),
  INDEX idx_trx_user_created (user_id, created_at)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- transaction_items — SNAPSHOT harga: unit_price disalin pada
-- saat jual, bukan dirujuk ke products.price. Tanpa ini,
-- struk cetak ulang tahun depan akan menampilkan harga BARU.
-- ON DELETE CASCADE menghapus baris item bila transaksi ikut
-- dihapus (praktik umum untuk data yang tidak mungkin berdiri
-- sendiri tanpa induknya).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS transaction_items (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  transaction_id INT UNSIGNED NOT NULL,
  product_id     INT UNSIGNED NOT NULL,
  quantity       INT NOT NULL,
  unit_price     DECIMAL(12,2) NOT NULL,
  subtotal       DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_item_trx FOREIGN KEY (transaction_id)
    REFERENCES transactions(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_product FOREIGN KEY (product_id)
    REFERENCES products(id),
  INDEX idx_item_trx (transaction_id),
  INDEX idx_item_product (product_id)
) ENGINE=InnoDB;
