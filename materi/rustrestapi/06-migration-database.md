# Pelajaran 6 — Database Migration & Pengelolaan Skema

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 5 (koneksi MariaDB dengan SQLx) dan pemahaman dasar SQL (`CREATE TABLE`, `ALTER TABLE`)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan fungsi migration dan kenapa skema database tidak boleh diubah manual.
- Memasang SQLx CLI dan memakai `sqlx migrate add`, `run`, `info`, serta `revert`.
- Menulis file migration untuk tabel `users`, `categories`, dan `products`.
- Menerapkan primary key, foreign key, unique constraint, index, dan default value dengan benar.
- Menjalankan migration otomatis saat aplikasi start dengan `sqlx::migrate!`.
- Menyusun strategi migration yang aman untuk deployment dan memahami keterbatasan rollback DDL.

---

## Kenapa skema harus berversi

Bayangkan database kamu sudah dipakai di tiga tempat: laptop developer, server staging, dan server produksi. Suatu hari kamu menambah kolom `role` lewat phpMyAdmin di laptop, lalu lupa melakukan hal yang sama di produksi — malamnya aplikasi production error karena kolom tidak ditemukan.

Perubahan skema yang dilakukan lewat GUI atau konsol manual tidak meninggalkan jejak: tidak ada yang tahu kapan perubahan itu dibuat, oleh siapa, dan karena alasan apa. **Migration adalah jawabannya: setiap perubahan skema ditulis sebagai file SQL berversi yang bisa dijalankan ulang secara deterministik di semua environment.**

| Aspek | Ubah manual via GUI | Pakai migration |
|-------|--------------------|-----------------|
| Jejak perubahan | Tidak ada | Tercatat di file + tabel riwayat |
| Konsistensi antar environment | Mudah selisih | Seluruh environment ikut urutan yang sama |
| Bisa diulang (idempoten untuk environment baru) | Tidak | Ya, tinggal `sqlx migrate run` |
| Review di Git | Tidak bisa | Bisa lewat pull request |
| Rollback | Mengandalkan ingatan | Ada skrip `down` (dengan batasan) |

Sample project menyimpan seluruh perubahan skema di folder `migrations/` di root proyek, sehingga siapa pun yang menjalankan project mendapat struktur tabel yang identik.

---

## SQLx CLI: alat migration kamu

SQLx menyediakan CLI resmi khusus untuk urusan database, termasuk membuat dan menjalankan migration. Pasang sekali di mesin developer, lalu pakai dari terminal selama masa hidup proyek.

```bash
cargo install sqlx-cli --no-default-features --features mysql
export DATABASE_URL="mysql://app:app@localhost:3306/appdb"
sqlx database create
```

Setelah terpasang, `sqlx` mengenali perintah `database`, `migrate`, dan `prepare` yang akan dipakai berulang kali di pelajaran ini. Nilai `DATABASE_URL` di sample project mengikuti file `.env` dan konfigurasi `podman-compose.yml`.

Perintah migration yang paling sering dipakai:

```bash
sqlx migrate add create_users_categories_products   # membuat file migration baru
sqlx migrate run                                    # menjalankan semua migration yang belum jalan
sqlx migrate info                                   # melihat versi skema di database
sqlx migrate revert                                 # mengembalikan 1 migration terakhir
```

Empat perintah itu adalah toolbox harianmu: `add` untuk membuat perubahan, `run` untuk menerapkan, `info` untuk memeriksa, `revert` untuk mundur ketika ada masalah di staging.

---

## Anatomi file dan strategi penamaan

Setiap perubahan skema adalah satu file SQL. SQLx memberi nama file dari timestamp agar urutannya tidak pernah berubah, bahkan ketika dua developer membuat migration di hari yang sama.

```text
examples/rust-restapi-podman/
├── Cargo.toml
├── podman-compose.yml
├── migrations/
│   ├── 20261205090001_create_users_categories_products.sql
│   ├── 20261205091500_add_products_stock_index.sql
│   └── 20261206103000_create_orders.sql
└── src/
    └── main.rs
```

Struktur di atas menunjukkan bahwa isi folder `migrations/` dibaca berdasarkan awalan angka, bukan berdasarkan urutan abjad nama yang kamu tulis sendiri.

Konvensi penamaan yang dipakai sample project:

- Format: `YYYYMMDDHHMMSS_nama_pendek_dengan_underscore.sql`.
- Satu file berisi satu keputusan skema (misalnya hanya membuat tabel, atau hanya menambah index).
- Nama menjelaskan *apa* yang berubah, bukan *siapa* yang mengubah.
- Jangan pernah mengedit file migration yang sudah pernah `run` — checksum-nya tersimpan di database dan SQLx akan menolaknya.

---

## Menulis skema awal: users, categories, products

Sekarang kita tulis migration pertama sesuai rancangan skema project. Perhatikan penggunaan constraint dan default value di setiap tabel.

```sql
-- migrations/20261205090001_create_users_categories_products.sql
CREATE TABLE users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL,
    email         VARCHAR(255)  NOT NULL,
    password_hash VARCHAR(255)  NOT NULL,
    role          VARCHAR(20)   NOT NULL DEFAULT 'customer',
    created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categories (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE products (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT        NOT NULL,
    name        VARCHAR(150)  NOT NULL,
    price       BIGINT        NOT NULL DEFAULT 0,
    stock       INT           NOT NULL DEFAULT 0,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_products_category (category_id),
    KEY idx_products_name (name),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id)
        REFERENCES categories (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

Ketiga tabel memakai `ENGINE=InnoDB` karena hanya InnoDB yang mendukung foreign key dan transaksi — dua hal yang akan kamu andalkan di Pelajaran 10. Perhatikan juga bahwa `id`, `price`, dan `stock` sengaja memakai tipe numerik bertanda (tanpa `UNSIGNED`) supaya pemetaan ke `i64`/`i32` di Rust mulus dan penolakan harga negatif bisa dilakukan baik oleh kode maupun constraint `CHECK`.

```text
$ sqlx migrate run
Applied migrations/20261205090001 create users categories products (14.218ms)
```

Keluaran singkat di atas berarti satu baris baru masuk ke tabel `_sqlx_migrations` di database kamu; sejak saat itu siapa pun yang menjalankan `sqlx migrate run` akan mendapat tabel yang sama.

---

## Constraint, index, dan default value

Constraint bukan hiasan — ia adalah penjaga integritas data terakhir ketika aplikasi salah menulis. Tabel berikut merangkum yang dipakai di sample project.

| Constraint | Fungsi | Penerapan |
|-----------|--------|-----------|
| `PRIMARY KEY` | Mengidentifikasi baris secara unik & permanen | `id` di semua tabel |
| `UNIQUE` | Mencegah nilai duplikat | `email` user, `name` kategori |
| `FOREIGN KEY` | Menjaga relasi tetap valid | `products.category_id → categories.id` |
| `INDEX` | Mempercepat pencarian & pengurutan | `idx_products_category`, `idx_products_name` |
| `DEFAULT` | Memberi nilai saat aplikasi tidak mengirim | `role`, `price`, `stock`, `created_at` |

Terkadang kamu baru menyadari kebutuhan constraint setelah tabel dibuat. Tambahkan lewat migration baru, bukan dengan mengedit file lama:

```sql
-- migrations/20261205091500_add_products_stock_index.sql
ALTER TABLE products
    ADD CONSTRAINT chk_products_stock CHECK (stock >= 0),
    ADD INDEX idx_products_price (price);
```

Skrip ini menolak stok negatif langsung di level database dan mempercepat query filter harga yang akan dibuat di Pelajaran 10, tanpa menyentuh file migration sebelumnya sama sekali.

---

## Menjalankan migration dari aplikasi

Di developer mesin, CLI sudah cukup. Tetapi untuk deployment container yang bersih — Podman membuka image baru setiap kali rilis — migration sebaiknya dijalankan oleh aplikasi saat start, supaya tidak ada langkah manual yang terlupa.

```rust
use sqlx::migrate::Migrator;
use std::path::Path;

pub async fn run_migrations(pool: &sqlx::MySqlPool) -> Result<(), sqlx::migrate::MigrateError> {
    let migrator = Migrator::new(Path::new("./migrations")).await?;
    migrator.run(pool).await
}
```

Versi alternatif yang lebih umum dipakai adalah macro embedded, di mana seluruh isi folder `migrations/` ikut dikompilasi ke dalam binary sehingga container tidak perlu membawa folder itu:

```rust
// cukup dipanggil sekali sebelum membuat listener Axum
sqlx::migrate!("./migrations").run(&pool).await?;
```

Karena migration ikut ter-embed, `migrator.run()` hanya menjalankan file yang belum tercatat — aman dipanggil di setiap boot dan bersifat idempoten.

---

## Migration aman untuk deployment

Deployment produksi tidak boleh menebak-nebak. Praktik yang dipakai di sample project: jalankan migration dulu, baru buka trafik ke versi aplikasi baru.

```bash
# langkah urut di pipeline deployment
podman compose -f podman-compose.prod.yml pull
podman compose run --rm api sqlx migrate run
podman compose up -d api
curl -s http://localhost:8080/api/ready
```

Urutan `migrate` → `deploy` → `ready check` memastikan kode lama yang masih berjalan selalu kompatibel dengan skema yang sudah naik. Panduan aman yang dipegang:

- **Expand, lalu contract.** Tambah kolom dulu (skema lama tetap jalan), deploy kode yang memakainya, hapus kolom lama di migration terpisah belakangan.
- Satu migration = satu perubahan kecil yang bisa direview.
- Selalu sediakan skrip `down` (`-r`) untuk perubahan yang berisiko, tapi jangan mengandalkannya sebagai satu-satunya rencana.
- Backup sebelum menjalankan migration di produksi; migration bukan pengganti backup.

```bash
sqlx migrate add -r drop_legacy_product_column
# membuat dua file:
# migrations/20261206110000_drop_legacy_product_column.up.sql
# migrations/20261206110000_drop_legacy_product_column.down.sql
```

Flag `-r` membuat pasangan file `.up.sql` dan `.down.sql`, sehingga `sqlx migrate revert` tahu persis perintah apa yang harus dijalankan untuk mundur satu langkah.

---

## Keterbatasan rollback DDL

Inilah bagian yang paling sering disepelekan. Pada MariaDB/MySQL, **sebagian besar perintah DDL menyebabkan *implicit commit*** — begitu `CREATE TABLE` atau `ALTER TABLE` dieksekusi, perubahannya langsung permanen dan tidak bisa dibatalkan oleh `ROLLBACK`.

| Perubahan | Bisa di-rollback dengan `revert`? | Catatan |
|-----------|----------------------------------|---------|
| Tambah tabel / index | Ya | `DROP` di file `.down.sql` |
| Tambah kolom dengan `DEFAULT` | Ya | `ALTER TABLE ... DROP COLUMN` |
| Ubah tipe kolom (`VARCHAR(50)` → `VARCHAR(20)`) | Berisiko | Data yang sudah kepanjangan bisa hilang |
| Drop tabel berisi data | Tidak | `down` hanya mengembalikan struktur kosong |
| Perubahan data (`UPDATE` massal) | Tidak otomatis | Tulis skrip kompensasi manual |

Karena itu, rencana rollback terbaik selalu kombinasi: skrip `down` untuk struktur, backup untuk data, dan migrasi dua tahap untuk perubahan yang merusak. Uji dulu di environment test sebelum menyentuh produksi.

```bash
sqlx migrate info
# 20261205090001 | create users categories products | Applied
# 20261205091500 | add products stock index         | Applied
# 20261206103000 | create orders                    | Pending
```

Perintah `info` inilah yang wajib kamu cek sebelum deploy; kolom `Pending` menunjukkan migration yang belum dijalankan di database target.

---

## Lab

Jalankan sample project dan praktikkan seluruh alur migration dari terminal:

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
export DATABASE_URL="mysql://app:app@localhost:3306/appdb"

# 1) pastikan skema sudah terpasang lewat startup aplikasi
sqlx migrate info

# 2) health check API
curl -s http://localhost:8080/api/health

# 3) buat migration baru untuk menguji alur harian developer
sqlx migrate add add_products_price_index
sqlx migrate run
```

**Ekspektasi:** `sqlx migrate info` menampilkan semua migration dengan status `Applied`, endpoint health mengembalikan `{"status":"ok"}`, dan `sqlx migrate run` yang kedua hanya mencetak `No Pending Migrations` karena seluruh perubahan sudah tercatat di tabel `_sqlx_migrations`.

---

## Kesalahan umum

- Mengedit file migration yang sudah pernah `run` — checksum berubah dan SQLx menolak menjalankannya; buat migration baru sebagai gantinya.
- Menjalankan `sqlx migrate run` pertama kali langsung ke database produksi tanpa backup dan tanpa uji di environment test.
- Menulis satu file migration raksasa yang mencampur pembuatan tabel, perubahan data, dan penghapusan kolom sekaligus.
- Mengandalkan `revert` untuk mengembalikan data yang sudah `DELETE` — DDL di MariaDB menyebabkan implicit commit dan data hilang tidak bisa dipulihkan oleh migration.
- Lupa menambahkan `migrate` di fitur dependency `sqlx` di `Cargo.toml`, sehingga `sqlx::migrate!` gagal dikompilasi.
- Menjalankan migration bersamaan dengan dua replica aplikasi tanpa kunci — cukup satu instance yang menjalankan `migrator.run()` saat startup.

---

## Rangkuman

- **Migration = skema berversi di file**, setiap perubahan struktur database tercatat di Git dan bisa diulang di semua environment.
- SQLx CLI menyediakan `add`, `run`, `info`, dan `revert`; tambah `-r` untuk membuat pasangan `.up.sql` / `.down.sql`.
- Penamaan file memakai timestamp `YYYYMMDDHHMMSS_nama_perubahan.sql` dan tidak boleh diubah setelah dijalankan.
- Constraint (`PRIMARY KEY`, `UNIQUE`, `FOREIGN KEY`, `INDEX`, `DEFAULT`) menjaga integritas data di luar kode aplikasi.
- `sqlx::migrate!("./migrations")` men-embed migration ke binary sehingga container produksi cukup menjalankan aplikasi.
- Deployment aman mengikuti urutan: backup → `migrate` → deploy kode → cek `/api/ready`, dengan strategi expand-then-contract.
- Rollback DDL terbatas: migration mengembalikan struktur, bukan data.

---

## Latihan

1. Jelaskan dengan bahasamu sendiri apa yang terjadi ketika seorang developer menambah kolom lewat phpMyAdmin tanpa membuat file migration.
2. Tuliskan perintah SQLx CLI untuk membuat migration baru bernama `create_orders` lalu menjalankannya dan memeriksa statusnya.
3. Buat migration `create_orders` yang membuat tabel `orders (id, user_id, total_amount, status, created_at, updated_at)` lengkap dengan foreign key ke `users`.
4. Sebutkan 3 jenis perubahan skema yang aman di-rollback dan 2 yang tidak, beserta alasannya.
5. Susun urutan langkah deployment yang benar antara `sqlx migrate run`, `curl /api/ready`, dan `podman compose up -d api`, lalu jelaskan kenapa urutannya tidak boleh dibalik.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Migration** | File berversi berisi SQL untuk membuat atau mengubah skema database. |
| **SQLx CLI** | Alat baris perintah SQLx untuk kelola database, migration, dan mode offline. |
| **Constraint** | Aturan di level tabel (primary key, unique, foreign key) yang menjaga integritas data. |
| **Index** | Struktur bantu database untuk mempercepat pencarian dan pengurutan. |
| **Implicit commit** | Perilaku MariaDB di mana perintah DDL langsung menyimpan perubahan tanpa bisa rollback. |
| **Idempoten** | Operasi yang boleh dijalankan berulang dan tetap menghasilkan hasil yang sama. |

**Lanjut ke [Pelajaran 7 — Membangun CRUD REST API →](07-crud-rest-api.md)**
