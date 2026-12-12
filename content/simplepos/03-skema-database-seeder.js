/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 3: Skema Database & Seeder
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-database',
  title: 'Skema Database & Seeder',
  chapter: 'Fondasi',
  duration: '15 menit',
  intro: [
    'Bab 2 sudah menyiapkan Podman dan container MariaDB; bab ini mengisi database itu dengan skema yang benar-benar dipakai aplikasi: <b>lima tabel</b> — users, categories, products, transactions, transaction_items — lengkap dengan constraint, foreign key, dan index yang menegakkan aturan bisnis di level database, bukan di level kode.',
    'Kita akan membaca <code>001_schema.sql</code> baris demi baris, memahami mengapa barcode dan nomor struk ditandai <code>UNIQUE</code>, mengapa semua uang memakai <code>DECIMAL(12,2)</code>, lalu membongkar seeder yang menanam dua akun ber-bcrypt dan empat belas produk dengan barcode EAN-13 yang digit ceknya valid.',
    'Di akhir bab, seluruh data SimplePOS siap menyambut backend Go: tabel terbentuk, data contoh tertanam, dan semua itu bisa kamu periksa sendiri dari terminal dalam satu perintah.'
  ],
  objectives: [
    'Mengidentifikasi peran lima tabel SimplePOS beserta kolom kunci masing-masing',
    'Membaca DDL 001_schema.sql dan menjelaskan keputusan ENUM, UNIQUE, DECIMAL, serta kebijakan ON DELETE',
    'Menjelaskan dua alasan berbeda di balik penulisan UNIQUE sekaligus INDEX pada kolom barcode',
    'Memahami cara kerja mount ke /docker-entrypoint-initdb.d beserta konsekuensi reset volume',
    'Memverifikasi hasil seeder dari terminal dan menghitung ulang digit cek barcode EAN-13'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Lima Tabel, Lima Tanggung Jawab</h3><p>SimplePOS adalah modular monolith dengan <b>satu database</b> bernama <code>simplepos</code>. Karena seluruh data berada dalam satu skema, relasi antar tabel dinyatakan langsung lewat foreign key — tanpa perantara seperti pada materi microservices. Sebelum membuka DDL-nya, peta berikut memberi gambaran besar: tabel mana yang menampung apa, dan kolom mana yang menjadi penjaganya.</p>'
    },
    {
      type: 'example',
      title: 'Peta lima tabel SimplePOS',
      lang: 'text',
      output: false,
      code: `Database: simplepos  (utf8mb4 / utf8mb4_unicode_ci)
│
├── users               akun login + peran
│    kunci : username UNIQUE, password_hash (bcrypt), role ENUM
│    tugas : admin (kelola produk/laporan) vs cashier (layar POS)
│
├── categories          daftar kategori produk
│    kunci : name UNIQUE (menolak kategori ganda, galat 1062)
│
├── products            katalog barang
│    kunci : barcode UNIQUE, price DECIMAL(12,2), stock
│    relasi: category_id → categories (ON DELETE SET NULL)
│
├── transactions        satu baris = satu pembayaran (struk)
│    kunci : invoice_number UNIQUE, total_amount, payment_method ENUM
│    relasi: user_id → users
│
└── transaction_items   rincian baris pada struk
     kunci : quantity, unit_price (snapshot harga), subtotal
     relasi: transaction_id → transactions (CASCADE)
             product_id     → products`,
      explain: [
        '<code>users</code> dan <code>categories</code> adalah tabel induk: hampir semua relasi berakhir di sana, sehingga penghapusan barisnya paling banyak menimbulkan efek — itulah alasan tiap foreign key memilih kebijakan ON DELETE yang berbeda.',
        '<code>transactions</code> menyimpan <code>invoice_number</code> dan <code>total_amount</code> sendiri, bukan menghitungnya ulang dari tabel anak — cetak ulang struk cukup membaca satu baris.',
        '<code>transaction_items</code> adalah satu-satunya tempat <code>unit_price</code> disimpan; kolom inilah yang membuat riwayat harga tetap benar walau harga produk sudah berubah.',
        'Urutan peta mengikuti alur data (akun → kategori → produk → transaksi → rincian) dan sekaligus urutan pembuatan tabel di <code>001_schema.sql</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Migrasi DDL: 001_schema.sql</h3><p>Seluruh pernyataan di bawah ditulis sekali di berkas <code>examples/simplepos/migrations/001_schema.sql</code>, lalu dieksekusi container MariaDB pada boot pertama. Perhatikan bahwa aturan bisnis tidak diserahkan sepenuhnya ke aplikasi: duplikasi data, jenis peran, dan nilai uang yang tidak masuk akal ditolak <b>di sini</b> — backend Go tinggal menerjemahkan galat database (kunci duplikat <code>1062</code>, pelanggaran foreign key <code>1451</code>/<code>1452</code>) menjadi respons HTTP.</p>'
    },
    {
      type: 'example',
      title: '001_schema.sql — cuplikan DDL lengkap',
      lang: 'sql',
      output: false,
      code: `-- Dijalankan otomatis saat MariaDB boot pertama (datadir kosong)
CREATE DATABASE IF NOT EXISTS simplepos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Akun aplikasi: dipakai backend (bukan root) — prinsip least privilege
CREATE USER IF NOT EXISTS 'simplepos'@'%' IDENTIFIED BY 'simplepos-local';
GRANT ALL PRIVILEGES ON simplepos.* TO 'simplepos'@'%';
FLUSH PRIVILEGES;
USE simplepos;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,   -- bcrypt, TIDAK pernah plaintext
  role          ENUM('admin','cashier') NOT NULL DEFAULT 'cashier',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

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
) ENGINE=InnoDB;`,
      explain: [
        '<code>ENUM(\'admin\',\'cashier\')</code> menutup daftar peran: menyimpan <code>\'manager\'</code> langsung ditolak MariaDB, dan <code>DEFAULT \'cashier\'</code> ikut valid di dalam enum. Alternatifnya <code>CHECK (role IN (...))</code> — berguna bila daftar panjang dan sering berubah, tetapi untuk dua peran tetap ENUM lebih ringkas sekaligus menolak nilai liar.',
        '<code>username</code>, <code>barcode</code>, dan <code>invoice_number</code> bertanda <code>UNIQUE</code>: saat aplikasi menyisipkan nilai ganda, INSERT kedua ditolak dengan kunci duplikat <b>1062 tanpa perlu SELECT pengecekan dulu</b>. Selain hemat satu query, pendekatan ini bebas race condition — dua kasir menyimpan produk bersamaan tidak akan pernah menghasilkan barcode ganda.',
        'Semua kolom uang memakai <code>DECIMAL(12,2)</code>: 12 digit total dengan 2 di belakang koma disimpan persis seperti yang ditulis. FLOAT menyimpan bilangan biner bulat-bulatan sehingga <code>0.1 + 0.2</code> bisa menjadi <code>0.30000000000000004</code> — pada struk dan laporan, selisih sen yang terakumulasi membuat total tidak pernah cocok. <code>TIMESTAMP DEFAULT CURRENT_TIMESTAMP</code> mencatat waktu di database, jadi aplikasi tidak perlu mengirim jam sendiri.',
        'Dua kebijakan foreign key dipilih berbeda dengan sengaja: kategori memakai <code>ON DELETE SET NULL</code> — produk tetap ada walau kategorinya dihapus sehingga riwayat struk tidak ikut rusak; baris anak transaksi memakai <code>ON DELETE CASCADE</code> — anaknya tidak mungkin berdiri tanpa induk, biar database yang membersihkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Barcode: Dua Objek, Dua Alasan</h3><p>Kolom <code>barcode</code> pada tabel <code>products</code> ditulis dua kali: sekali sebagai <code>UNIQUE</code>, sekali sebagai <code>INDEX</code>. Kedengarannya dobel, padahal keduanya menegakkan hal yang berbeda. <code>UNIQUE</code> adalah <b>aturan</b> — mustahil ada dua produk berbagi satu barcode. <code>INDEX</code> adalah <b>struktur pencarian</b> — ia menentukan seberapa cepat database menemukan baris yang cocok. Perintah EXPLAIN berikut memperlihatkan bedanya secara nyata.</p>'
    },
    {
      type: 'example',
      title: 'EXPLAIN pencarian barcode: dengan index vs tanpa index',
      lang: 'sql',
      output: false,
      code: `-- Scanner menembak barcode produk pertama hasil seeder
EXPLAIN SELECT id, name, price, stock
  FROM products
 WHERE barcode = '8991002143012';

-- Dengan idx_products_barcode (yang kita pasang di 001_schema.sql):
--   id  select_type  table     type  key                   rows  Extra
--    1   SIMPLE       products  ref   idx_products_barcode     1  Using where
--                                                      ^^^^ langsung 1 baris
--
-- Bayangkan INDEX idx_products_barcode dihapus, jalankan lagi:
--   id  select_type  table     type  key   rows  Extra
--    1   SIMPLE       products  ALL   NULL   14  Using where
--                        ^^^^^ full table scan: 14 baris dibaca semua
--                                    (100 produk → 100, 100.000 → 100.000)`,
      explain: [
        '<code>UNIQUE</code> menjaga integritas (tidak boleh ada dua produk dengan barcode sama), <code>INDEX</code> menjaga kecepatan (baris cocok ditemukan lewat struktur B-tree). Meski menempel pada kolom yang sama, yang dikejar berbeda — itulah kenapa keduanya ditulis eksplisit.',
        'Di InnoDB, constraint UNIQUE sebenarnya sudah membentuk index tersirat; menulis <code>INDEX idx_products_barcode</code> terpisah membuat niat "kolom ini sering dicari" tetap terdokumentasi dan bertahan bila suatu saat constraint itu dilepas.',
        'Tanpa index, EXPLAIN menampilkan <code>type = ALL</code> dan <code>key = NULL</code>: database memindai seluruh baris products hanya untuk menemukan satu barcode. Makin banyak produk, makin lambat — dan scanner menembak barcode ini di setiap baris penjualan.',
        'Dengan index, <code>type = ref</code>, <code>key = idx_products_barcode</code>, <code>rows = 1</code> — database melompat langsung ke barisnya. Inilah yang membuat layar POS tetap terasa instan ketika katalog bertambah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Indeks Lain yang Menyertai Skema</h3><p>Barcode bukan satu-satunya kolom yang layak diindex. <code>idx_trx_created</code> menampung <code>created_at</code> agar filter rentang tanggal pada riwayat dan laporan (misalnya <code>WHERE created_at BETWEEN ? AND ?</code>) tidak memindai seluruh tabel transaksi. <code>idx_item_trx</code> menampung <code>transaction_id</code> sehingga membuka detail satu struk cukup mengambil baris anaknya, bukan menyapu seluruh transaction_items. <code>idx_products_name</code> mempercepat pencarian produk berdasarkan nama di halaman kelola. Tambahan <code>idx_trx_user_created</code> (komposit) melayani riwayat per kasir, dan <code>idx_products_category</code> melayani filter kategori. Polanya sederhana: setiap kolom yang dipakai <code>WHERE</code>, <code>JOIN</code>, atau <code>ORDER BY</code> pada tabel besar layak mendapat index.</p>'
    },
    {
      type: 'example',
      title: 'Mengapa isi /docker-entrypoint-initdb.d?',
      lang: 'text',
      output: false,
      code: `# mariadb/Dockerfile — migrasi dibakar ke dalam image
FROM docker.io/library/mariadb:11.4
COPY migrations/ /docker-entrypoint-initdb.d/

# compose.yaml — bagian service mariadb (diringkas)
  mariadb:
    build:
      context: .
      dockerfile: mariadb/Dockerfile
    volumes:
      - db-data:/var/lib/mysql        ← datadir (di sini isinya disimpan)
      # TIDAK ada bind mount: berkas sudah hidup di dalam image

# Isi folder — dieksekusi urut alfabetis HANYA saat datadir masih KOSONG
migrations/
├── 001_schema.sql   ← pertama: database, user, 5 tabel, index
└── 002_seed.sql     ← kedua  : 2 akun, 4 kategori, 14 produk

# Reset volume untuk BELAJAR (semua data ikut hilang!)
podman compose down -v && podman compose up -d mariadb
# selesai? jalankan lagi podman compose up -d supaya api & web ikut hidup

# Produksi: jangan memakai jalur reset ini — pakai migrasi bernomor idempoten`,
      explain: [
        'Entrypoint MariaDB hanya memproses isi <code>/docker-entrypoint-initdb.d</code> ketika direktori data (<code>/var/lib/mysql</code> pada volume <code>db-data</code>) masih kosong — prasyarat yang sama dipakai untuk menyetel root password pertama kali. Berkasnya kini berada <b>di dalam image</b>, hasil <code>COPY</code> pada Dockerfile.',
        'Konsekuensinya tajam: mengedit <code>001_schema.sql</code> atau <code>002_seed.sql</code> setelah volume terisi <b>TIDAK mengubah apa pun</b>. Untuk belajar, reset dengan <code>down -v</code> lalu boot ulang; untuk produksi, gunakan strategi migrasi bernomor yang idempoten — entrypoint bukan mekanisme migrasi.',
        'Urutan eksekusi mengikuti urutan alfabetis nama berkas, itulah alasan penomoran <code>001_</code> dan <code>002_</code>: skema harus terbentuk lebih dulu sebelum seeder menanam data ke dalamnya. Menukar namanya menjadi <code>10_</code> dan <code>2_</code> akan membuat seeder jalan duluan dan gagal.',
        'Mengapa tidak memasang <code>./migrations</code> sebagai bind mount? Karena folder host harus dibagikan ke podman machine, dan <code>/Volumes/...</code> umumnya tidak ikut dibagikan — compose gagal dengan galat <code>statfs ... no such file or directory</code> sebelum MariaDB sempat start. Build image tidak terkena batasan itu karena konteks build dikirim lewat API, dan mekanisme initdb-nya sendiri tetap identik.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Seeder: Akun, Kategori, Produk</h3><p>Berkas kedua, <code>002_seed.sql</code>, mengisi data contoh supaya login, scan barcode, dan penjualan langsung bisa diuji tanpa input manual. Bagian paling sensitif adalah daftar pengguna: yang disimpan bukan kata sandi, melainkan hash bcrypt-nya.</p>'
    },
    {
      type: 'example',
      title: '002_seed.sql — INSERT pengguna dengan bcrypt',
      lang: 'sql',
      output: false,
      code: `-- Password disimpan sebagai bcrypt cost 10.
-- Hash di bawah dihasilkan dari plaintext "admin123" dan
-- "kasir123"; ubah password SEBELUM dipakai di produksi.
INSERT INTO users (name, username, password_hash, role) VALUES
  ('Administrator', 'admin', '$2a$10$QrXcMFCneHLHys0zo2.CY.0ROBSlnq.dW0DV74L1SZsbs69y2qKzi', 'admin'),
  ('Kasir Pagi',    'kasir', '$2a$10$nUpts0VLhL1PE57YCKSALuHnOq6k2efqMf0udh0ZRzWAODJNKjF.S', 'cashier');`,
      explain: [
        '<code>password_hash</code> menyimpan hasil <code>bcrypt.GenerateFromPassword</code>, bukan kata sandi: saat login server cukup memanggil perbandingan hash — database yang bocor pun tidak langsung membuka akun.',
        'Angka <code>10</code> pada awalan <code>$2a$10$</code> adalah <i>cost factor</i> (2^10 iterasi); semakin besar semakin berat dihitung, sehingga peretas dipaksa menebak hash satu per satu. Nilai 10 adalah titik seimbang antara aman dan tetap cepat untuk login.',
        'Setiap baris membawa salt acaknya sendiri di dalam string hash, sehingga literal di seeder bisa langsung dipakai tanpa menghitung ulang — dua user dengan password sama pun berbeda hash-nya dan tidak cocok lewat tabel pembanding baku.',
        '<code>admin/admin123</code> dan <code>kasir/kasir123</code> murni bahan uji agar login langsung jalan; <b>ganti sebelum produksi</b> dan jangan pernah menaruh password produksi di berkas seeder yang ikut ter-commit ke git.'
      ]
    },
    {
      type: 'example',
      title: '12 barcode EAN-13 valid + 2 SKU — menghitung digit cek',
      lang: 'text',
      output: false,
      code: `Aturan cek digit EAN-13 (12 digit pertama → 1 digit cek):
  posisi ganjil (1,3,5,...,11)  dikali 1
  posisi genap  (2,4,6,...,12)  dikali 3
  jumlahkan seluruhnya → cek = (10 - (jumlah mod 10)) mod 10

Contoh: barcode pertama pada seeder = 8991002143012
  12 digit awal : 8 9 9 1 0 0 2 1 4 3 0 1
  posisi        : 1 2 3 4 5 6 7 8 9 10 11 12

  ganjil (×1) : 8 + 9 + 0 + 2 + 4 + 0       = 23
  genap  (×3) : (9 + 1 + 0 + 1 + 3 + 1) × 3 = 15 × 3 = 45
  jumlah      : 23 + 45                      = 68
  68 mod 10   : 8
  10 - 8      : 2   → digit cek = 2
  lengkap     : 899100214301 + 2 = 8991002143012  ✓

Varian SKU — barcode bebas format, syaratnya hanya unik:
  SP-PKT-001  → Paket Hemat Kopi+Roti
  SP-REF-002  → Teh Botol Sosro 250ml
  Tidak ada checksum yang dihitung; yang menjamin validitasnya
  hanyalah UNIQUE pada kolom barcode.`,
      explain: [
        'Checksum EAN-13 bukan hiasan: scanner fisik menghitung ulang digit cek setiap kali menembak kode, dan kamera (html5-qrcode) memvalidasi formatnya — satu digit salah membuat pembacaan ditolak, jadi data yang masuk ke database selalu bersih.',
        'Bobot 1 dan 3 — bukan sekadar jumlah biasa — membuat <b>setiap</b> kesalahan mengetik satu digit pasti terdeteksi, dan pertukaran dua digit yang bersebelahan pun sebagian besar tertangkap.',
        'Seeder memakai 12 barcode EAN-13 yang checksum-nya benar supaya fitur scan langsung bisa diuji dari menit pertama tanpa error "barcode tidak dikenal".',
        'Dua barcode SKU sengaja non-EAN: membuktikan kolom <code>barcode VARCHAR(64)</code> bebas format — toko tetap boleh memakai kode internal lama selama nilainya unik.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Hubungan Antar Tabel</h3><p>Bacalah relasinya sebagai cerita: satu baris di <code>transactions</code> mewakili <b>satu pembayaran</b>, dan pembayaran itu bisa memuat banyak baris di <code>transaction_items</code> — hubungan satu-ke-banyak yang dipegang oleh <code>fk_item_trx</code> dengan <code>ON DELETE CASCADE</code>.</p><p>Relasi lain membawa kebijakan berbeda: <code>categories</code> → <code>products</code> memakai <code>ON DELETE SET NULL</code> sehingga produk tetap ada walau kategorinya dihapus, sementara <code>product_id</code> pada item dan <code>user_id</code> pada transaksi <b>tidak</b> menulis klausul apa pun — MariaDB memakai default <b>RESTRICT</b>. Artinya produk yang pernah terjual tidak bisa dihapus selama masih ada struk yang menunjuknya (galat 1451), dan akun kasir tidak bisa hilang begitu saja selama transaksinya masih ada.</p><p>Kenapa <code>unit_price</code> ikut disalin ke setiap item? Karena <code>products.price</code> bisa berubah kapan pun admin menaikkan harga, dan produknya pun bisa dihapus. Bila struk hanya menyimpan <code>product_id</code>, cetak ulang struk tahun lalu akan menampilkan harga <b>baru</b> — catatan keuangan berubah secara retroaktif. Dengan snapshot, tiap baris item membawa harga pada saat jual, persis seperti nota kertas yang tidak pernah menyesuaikan diri dengan harga hari ini.</p>'
    },
    {
      type: 'example',
      title: 'Memverifikasi hasil seeder dari terminal',
      lang: 'text',
      output: false,
      code: `# 1) Akun hasil seeder — harus muncul admin (admin) dan kasir (cashier)
podman exec -it mariadb mariadb -uroot -proot-local simplepos -e "SELECT id,username,role FROM users;"

# 2) Katalog — 12 barcode EAN-13 + 2 SKU non-EAN (LIMIT 5 supaya ringkas)
podman exec -it mariadb mariadb -uroot -proot-local simplepos -e "SELECT barcode,name,price,stock FROM products LIMIT 5;"

# Bila nama container berbeda di mesinmu, pakai jalur compose
# (selalu meneruskan ke service yang benar):
#   podman compose exec mariadb mariadb -uroot -proot-local simplepos -e "SELECT ...;"`,
      explain: [
        'Flag <code>-e</code> pada mariadb client mengeksekusi satu query langsung dari terminal — checklist cepat setelah boot tanpa perlu memasang tool GUI apa pun.',
        'Urutan pemeriksaan mengikuti urutan file: <code>users</code> dulu (bukti seeder jalan), baru <code>products</code> (bukti katalog dan barcode terpasang). Bila tabelnya kosong, berarti entrypoint belum memproses berkas — periksa <code>podman logs mariadb</code>.',
        'Kredensial <code>-uroot -proot-local</code> adalah root password bawaan dari compose.yaml; pada produksi gunakan akun aplikasi <code>simplepos</code> hasil GRANT, bukan root.'
      ]
    },
    {
      type: 'tip',
      title: 'Skema Hidup di Berkas, Bukan di Ingatan',
      text: 'Simpan seluruh DDL dan data contoh sebagai berkas <code>.sql</code> di folder <code>migrations/</code> — jangan pernah mengetik ulang perintah CREATE TABLE secara manual setiap kali database dibangun ulang. Skema yang hidup di git bisa ditinjau, di-review, di-rollback, dan direproduksi di mesin siapa pun; DDL yang hanya ada di kepala pengembang akan berbeda setelah dia cuti.'
    },
    {
      type: 'warn',
      title: 'Tiga Larangan yang Mahal Harganya',
      text: 'Jangan pernah memakai <code>FLOAT</code> untuk uang — selisih pembulatan biner akan menggerus total laporan; jangan menyimpan password <b>plaintext</b> — cukup satu kebocoran database dan seluruh akun ikut hilang; dan jangan mengandalkan <code>/docker-entrypoint-initdb.d</code> sebagai mekanisme migrasi di produksi — jalur itu hanya bekerja saat datadir masih kosong. Untuk produksi, pakai tool migrasi bernomor yang idempoten.'
    },
    {
      type: 'vocab',
      items: [
        ['ENUM', 'Tipe data yang hanya menerima daftar nilai tertulis di skema — di SimplePOS dipakai untuk role (admin/cashier) dan payment_method (cash/qris).'],
        ['DECIMAL(p,s)', 'Tipe angka desimal eksak: p digit total, s digit di belakang koma. Dipakai untuk seluruh kolom uang agar pembulatan tidak pernah terjadi.'],
        ['UNIQUE constraint', 'Constraint yang menolak duplikat pada satu kolom; pelanggarannya menghasilkan kunci duplikat MariaDB 1062 tanpa perlu SELECT pengecekan.'],
        ['Index', 'Struktur (umumnya B-tree) yang mempercepat pencarian WHERE/JOIN/ORDER BY; tanpa index, query menjadi full table scan yang melambat seiring jumlah baris.'],
        ['Foreign key & ON DELETE', 'Relasi tabel yang menegakkan rujukan; CASCADE menghapus baris anak bersama induknya, SET NULL mengosongkan kolom rujukan, dan tanpa klausul berarti RESTRICT.'],
        ['Entrypoint initdb', 'Mekanisme container MariaDB yang mengeksekusi semua berkas di /docker-entrypoint-initdb.d hanya saat datadir masih kosong (boot pertama).'],
        ['bcrypt', 'Algoritma hash kata sandi dengan salt acak dan cost factor; hash $2a$10$... berarti cost 10 dan salt sudah tertanam di dalam string.'],
        ['Checksum EAN-13', 'Satu digit terakhir kode batang yang dihitung dari 12 digit awal dengan bobot 1/3 — dipakai scanner untuk memvalidasi hasil bacaan.'],
        ['Snapshot harga', 'Penyalinan harga yang berlaku saat transaksi ke baris item, agar cetak ulang struk tetap menampilkan harga pada saat jual.']
      ]
    }
  ],
  recap: [
    'Skema SimplePOS terdiri dari lima tabel — users, categories, products, transactions, transaction_items — masing-masing dijaga constraint: UNIQUE pada username, nama kategori, barcode, dan nomor struk.',
    'Seluruh kolom uang memakai DECIMAL(12,2), bukan FLOAT; role dan metode bayar memakai ENUM; TIMESTAMP DEFAULT CURRENT_TIMESTAMP mencatat waktu langsung di database.',
    'Barcode memakai UNIQUE (integritas) sekaligus INDEX (kecepatan scan); tanpa index, WHERE barcode = ? menjadi full table scan yang melambat seiring jumlah produk.',
    'Berkas di /docker-entrypoint-initdb.d hanya berjalan saat datadir masih kosong, dan dieksekusi urut alfabetis — itulah sebab 001_schema.sql mendahului 002_seed.sql.',
    'Seeder menanam dua akun bcrypt cost 10 (admin/admin123, kasir/kasir123) serta 12 barcode EAN-13 valid dan 2 SKU non-EAN — semuanya siap diverifikasi dari terminal.'
  ]
});
