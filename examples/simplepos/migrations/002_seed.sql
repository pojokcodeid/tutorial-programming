-- ============================================================
-- SimplePOS — data contoh (seeder)
-- Dijalankan setelah 001_schema.sql pada boot pertama MariaDB.
-- Akun & produk di sini membuat fitur login, scan barcode, dan
-- penjualan langsung bisa diuji tanpa input manual.
-- ============================================================

USE simplepos;

-- ------------------------------------------------------------
-- Pengguna — password disimpan sebagai bcrypt cost 10.
-- Hash di bawah dihasilkan dari plaintext "admin123" dan
-- "kasir123"; ubah password SEBELUM dipakai di produksi.
-- ------------------------------------------------------------
INSERT INTO users (name, username, password_hash, role) VALUES
  ('Administrator', 'admin', '$2a$10$QrXcMFCneHLHys0zo2.CY.0ROBSlnq.dW0DV74L1SZsbs69y2qKzi', 'admin'),
  ('Kasir Pagi',    'kasir', '$2a$10$nUpts0VLhL1PE57YCKSALuHnOq6k2efqMf0udh0ZRzWAODJNKjF.S', 'cashier');

-- ------------------------------------------------------------
-- Kategori
-- ------------------------------------------------------------
INSERT INTO categories (id, name) VALUES
  (1, 'Minuman'),
  (2, 'Makanan'),
  (3, 'Snack'),
  (4, 'Kebersihan');

-- ------------------------------------------------------------
-- Produk — 12 barcode EAN-13 dengan digit cek yang BENAR
-- (bisa diverifikasi scanner fisik maupun kamera), plus 2
-- barcode SKU internal untuk memperlihatkan bahwa barcode
-- bebas format selama unik.
-- Cek digit EAN-13: jumlah digit ganjil x1 + genap x3,
-- lalu (10 - sisa bagai 10) mod 10.
-- ------------------------------------------------------------
INSERT INTO products (category_id, barcode, name, price, stock) VALUES
  (1, '8991002143012', 'Kopi Susu Gula Aren',    18000.00,  60),
  (1, '8991002143029', 'Es Teh Manis',             8000.00,  80),
  (1, '8991002143036', 'Air Mineral 600ml',        5000.00, 120),
  (1, '8991002143043', 'Jus Alpukat',             22000.00,  30),
  (2, '8991002143050', 'Nasi Goreng Spesial',     25000.00,  40),
  (2, '8991002143067', 'Mie Goreng Jawa',         20000.00,  35),
  (2, '8991002143074', 'Ayam Geprek Sambal',      28000.00,  25),
  (3, '8991002143081', 'Keripik Singkong 80g',    12000.00,  50),
  (3, '8991002143098', 'Roti Bakar Cokelat',      15000.00,  20),
  (3, '8991002143104', 'Pisang Goreng (5 pcs)',   10000.00,   4),  -- stok menipis: uji indikator
  (4, '8991002143111', 'Tisu Wajah 150s',         14000.00,  45),
  (4, '8991002143128', 'Sabun Cuci Piring 500ml', 19500.00,  30),
  (3, 'SP-PKT-001',    'Paket Hemat Kopi+Roti',   25000.00,  10),
  (1, 'SP-REF-002',    'Teh Botol Sosro 250ml',    6000.00, 100);
