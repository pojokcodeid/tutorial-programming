# Pelajaran 16 — Optimasi Performa API & MariaDB

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 10 (pagination & transaksi), Pelajaran 15 (logging & health check), lab berjalan dengan Podman

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Mengatur **connection pool** SQLx dan memilih batas koneksi yang masuk akal.
- Mengukur **latency** tiap endpoint sebelum dan sesudah mengubah kode.
- Membaca hasil `EXPLAIN` dan `EXPLAIN ANALYZE` MariaDB, lalu mengevaluasi index.
- Menjauhi `SELECT *`, pola **N+1**, serta pagination offset yang berat pada dataset besar.
- Memutuskan kapan **cache Redis** layak ditambahkan dan kapan justru tidak perlu.
- Menjalankan **load test k6** dan membandingkan hasil sebelum serta sesudah optimasi.

---

## Optimasi dimulai dari pengukuran

API yang terasa lambat jarang sekali karena Rust-nya — biasanya karena query tanpa index, pool yang salah ukuran, atau pekerjaan berat yang diletakkan di tempat keliru. Sebelum mengubah satu baris kode pun, kamu perlu tahu titik terberatnya. Prinsip yang dipakai di pelajaran ini sederhana: **ukur, temukan bottleneck, ubah satu hal, lalu ukur lagi.**

| Metrik | Pertanyaan yang dijawab | Sumber datanya |
|---|---|---|
| Latency p95 | Berapa lama user paling lama menunggu? | log request & k6 |
| Throughput (RPS) | Berapa request per detik yang sanggup dilayani? | k6 |
| Error rate | Berapa persen request yang gagal saat beban naik? | log & k6 |

Data datang dari tiga tempat: log durasi request yang sudah ada sejak Pelajaran 15, pengukuran langsung dengan `curl` atau k6, dan query plan MariaDB. Pelajaran ini membahas ketiganya berurutan, dimulai dari lapisan yang paling sering jadi bottleneck pada aplikasi data: koneksi database.

---

## Connection pool: koneksi dipakai bergantian

Setiap koneksi MariaDB mahal karena harus menjalankan handshake, sedangkan SQLx menyimpannya dalam **pool** agar dipakai bergantian oleh banyak request. Membuat pool baru di dalam handler berarti tiap request menanggung biaya pembukaan koneksi yang seharusnya tidak perlu. Ukuran pool yang tepat justru membuat API tetap stabil saat beban naik.

```rust
use std::time::Duration;
use sqlx::mysql::MySqlPoolOptions;

pub async fn connect(url: &str) -> Result<sqlx::MySqlPool, sqlx::Error> {
    MySqlPoolOptions::new()
        .max_connections(20)                     // batas koneksi terbuka
        .min_connections(5)                      // koneksi siap saat traffic datang
        .acquire_timeout(Duration::from_secs(3)) // antre maksimal 3 detik
        .connect(url)
        .await
}
```

`max_connections` adalah batas atas: bila habis, request berikutnya menunggu sampai ada yang melepas koneksi, dan `acquire_timeout` memastikan mereka menunggu paling lama 3 detik lalu gagal cepat alih-alih menggantung. Di sample project, pool dibuat **sekali** di `main` lalu dibagikan ke semua handler lewat `State`.

```rust
// salah: pool baru untuk tiap request — handshake MariaDB diulang tiap kali
let pool = MySqlPoolOptions::new().connect(&database_url).await?;
let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM products").fetch_one(&pool).await?;
```

Kode di atas membuat latensi melonjak dan MariaDB kebanjiran koneksi baru. Simpan satu `MySqlPool` di `AppState`, lalu cukup panggil fungsi `query_*` yang otomatis mengambil koneksi dari pool tersebut.

---

## Mengukur latency endpoint

Log memberi gambaran rata-rata, tapi kamu tetap perlu pengukuran per endpoint agar tahu posisi masalahnya. `curl` sudah cukup untuk pengukuran cepat karena bisa mencetak waktu total request tanpa alat tambahan.

```bash
curl -s -o /dev/null -w "status=%{http_code} time=%{time_total}s\n" \
  "http://localhost:8080/api/products?page=1&limit=20"
```

```text
status=200 time=0.041s
```

`time_total` adalah durasi dari koneksi dibuka sampai respons selesai, termasuk waktu server mengerjakan query. Jalankan perintah yang sama belasan kali — satu sampel menipu; yang kamu butuhkan adalah pola seperti p95, bukan angka tunggal.

---

## Membaca query plan dengan EXPLAIN

MariaDB bisa menceritakan cara ia membaca sebuah tabel. `EXPLAIN` menampilkan rencana pembacaan, sedangkan `EXPLAIN ANALYZE` pada versi MariaDB yang mendukung menjalankan query sekaligus menampilkan waktu nyata — selalu cek dokumentasi versi yang kamu pakai sebelum memakainya.

```sql
EXPLAIN SELECT id, name, price, stock
FROM products
WHERE category_id = 3
ORDER BY created_at DESC
LIMIT 20;
```

```text
+------+-------+--------+
| type | key   | rows   |
+------+-------+--------+
| ALL  | NULL  | 125430 |
+------+-------+--------+
```

Perhatikan dua baris: `type=ALL` berarti **full table scan** dan `key=NULL` berarti tidak ada index yang dipakai — MariaDB membaca 125.430 baris hanya untuk mengembalikan 20. Ini bottleneck paling umum pada endpoint daftar produk.

---

## Evaluasi index dari pola query

Sebelum menambah index, lihat dulu index yang sudah ada supaya tidak menumpuk tanpa guna. Index paling berguna untuk kombinasi `WHERE` + `ORDER BY` yang konsisten tiap request.

```sql
SHOW INDEX FROM products;
```

```text
+------------+------------+---------------------+--------------+-------------+
| Table      | Non_unique | Key_name            | Seq_in_index| Column_name |
+------------+------------+---------------------+-------------+-------------+
| products   |          0 | PRIMARY             |           1 | id          |
+------------+------------+---------------------+-------------+-------------+
```

Daftar itu menunjukkan hanya primary key yang dipakai — kolom `category_id` dan `created_at` tidak punya index sama sekali. Tambahkan index gabungan dengan urutan kolom sesuai pola query: kolom yang di-`WHERE` dulu, lalu kolom `ORDER BY`.

```sql
CREATE INDEX idx_products_cat_created ON products (category_id, created_at);
```

Index dua kolom ini melayani sekaligus filter kategori dan pengurutan tanggal, sehingga satu index cukup untuk dua kebutuhan. Setelah index dibuat, jalankan ulang `EXPLAIN` pada query yang sama untuk memastikan MariaDB benar-benar memakainya.

```sql
EXPLAIN SELECT id, name, price, stock
FROM products
WHERE category_id = 3
ORDER BY created_at DESC
LIMIT 20;
```

```text
+------+--------------------------+------+
| type | key                      | rows |
+------+--------------------------+------+
| ref  | idx_products_cat_created | 40   |
+------+--------------------------+------+
```

Hasilnya berubah drastis: `type=ref` dengan `key=idx_products_cat_created` dan hanya sekitar 40 baris yang dibaca. Pola "ukur → tambah index → ukur ulang" inilah yang harus menjadi kebiasaan, bukan menambah index menebak-tebak.

---

## Menjauhi SELECT * dan pola N+1

Dua kebiasaan membuat endpoint daftar jauh lebih berat dari seharusnya: mengambil semua kolom padahal hanya dipakai sebagian, dan menjalankan satu query per baris hasil (N+1). Keduanya terlihat jelas begitu kamu membaca query plan atau menghitung jumlah query per request.

```sql
-- boros: semua kolom, termasuk description teks panjang
SELECT * FROM products WHERE category_id = 3;

-- hemat: hanya kolom yang benar-benar dipakai response
SELECT id, name, price, stock FROM products WHERE category_id = 3;
```

`description` yang panjang ikut terbawa lalu dilempar begitu saja oleh response JSON — bandwidth dan memori terbuang percuma. Sebutkan kolomnya eksplisit, dan pastikan DTO response memang hanya memetakan kolom tersebut.

```rust
// N+1: satu query daftar + satu query ekstra untuk tiap produk
for p in &products {
    let kategori = sqlx::query_scalar::<_, String>("SELECT name FROM categories WHERE id = ?")
        .bind(p.category_id)
        .fetch_one(&pool)
        .await?;
}

// lebih baik: satu query JOIN menggantikan puluhan query
let rows = sqlx::query_as::<_, (String, String)>(
    "SELECT p.name, c.name FROM products p JOIN categories c ON c.id = p.category_id",
)
.fetch_all(&pool)
.await?;
```

Tiga produk berarti tiga query tambahan, tiga ribu produk berarti tiga ribu query — inilah pola N+1. Satu `JOIN` (atau `WHERE id IN (...)` bila datanya dari hasil query lain) mengubah puluhan round-trip menjadi satu.

---

## Pagination untuk dataset besar

`LIMIT` + `OFFSET` nyaman, tetapi MariaDB tetap membaca dan membuang semua baris sebelum offset. Untuk halaman awal efeknya kecil, untuk halaman dalam dataset besar ia jadi penyebab latency yang menonjol.

```sql
-- offset: server tetap membaca lalu membuang baris sebelum offset
SELECT id, name, price FROM products ORDER BY id LIMIT 20 OFFSET 100000;

-- keyset: lanjut tepat dari baris terakhir halaman sebelumnya
SELECT id, name, price FROM products WHERE id > 51234 ORDER BY id LIMIT 20;
```

```text
OFFSET 100000 : 412 ms (membaca 100.020 baris)
id > 51234    :   3 ms (membaca 20 baris)
```

Keyset pagination memakai kunci stabil (misalnya `id` atau `(created_at, id)`) sebagai posisi terakhir, sehingga biaya baca selalu konstan berapa pun kedalaman halaman. Untuk halaman awal dataset kecil offset masih wajar; begitu data ratusan ribu baris, sediakan mode keyset pada endpoint daftar seperti `GET /api/products` dan `GET /api/orders`.

---

## Query lambat dan lock contention

Selain rencana baca, ada dua penyebab latency melonjak: query yang berat dan antrean lock. Bila satu transaksi memegang lock terlalu lama, transaksi lain pada baris yang sama ikut menunggu — gejalanya adalah lonjakan durasi pada endpoint tertentu saja.

```sql
SELECT trx_id, trx_started, trx_state, trx_rows_locked, trx_query
FROM information_schema.INNODB_TRX;
```

Daftar transaksi yang sedang berjalan membantumu menemukan pelakunya: transaksi lama dengan `trx_rows_locked` besar berarti ada yang menahan lock. Transaksi yang membuka koneksi, menghitung di memori, lalu menunggu respons client sebelum `COMMIT` adalah contoh klasiknya.

Karena itu prinsip dari Pelajaran 10 tetap berlaku: baca stok, hitung, lalu tulis dalam **satu transaksi pendek**. Pada endpoint seperti `POST /api/orders` dan `POST /api/inventory/adjustments`, jangan ada jeda antara `SELECT ... FOR UPDATE` dan `UPDATE` — dua baris SQL itu sebaiknya berdekatan.

---

## Menjaga executor async tetap ringan

Tokio menjalankan semua task pada beberapa thread. Pekerjaan CPU-bound yang berat — hashing Argon2, kompresi, parsing file besar — memblokir thread tersebut dan menahan request lain yang kebetulan berbagi thread. Async tidak membuat komputasi menjadi cepat; ia hanya efisien saat menunggu I/O.

```rust
// pindahkan pekerjaan CPU-bound ke thread pool terpisah
let hashed = tokio::task::spawn_blocking(move || {
    hash_password(&password) // bisa memblokir puluhan milidetik
})
.await
.expect("worker hashing gagal");
```

`spawn_blocking` menjalankan kode pada thread pool khusus yang tidak dipakai executor async, sehingga request lain tetap dilayani selama hashing berlangsung. Pola yang sama berlaku untuk kompresi backup, kripto, dan pembuatan laporan besar; untuk I/O file pakai `tokio::fs`, bukan `std::fs`.

---

## Cache opsional: kapan Redis perlu

Cache menambah kecepatan membaca, tetapi menambah satu masalah baru: data basi. Redis adalah komponen **opsional** — sample project tetap berjalan tanpanya — dan hanya layak masuk bila pola akses serta konsistensi datanya mendukung.

```toml
[dependencies]
redis = { version = "0.27", features = ["tokio-comp"] }
```

Begitu ketergantungan ini masuk, kamu juga menerima pekerjaan invalidation: menghapus cache tepat saat data berubah. Satu lupa meng-invalidate membuat user melihat harga lama, dan bug semacam ini lebih mahal daripada query yang lambat.

| Tambah cache bila | Tunda dulu bila |
|---|---|
| Data jarang berubah (kategori, konfigurasi) | Data berubah tiap menit (stok, order) |
| Endpoint dibaca ribuan kali per detik | Traffic masih ratusan request per menit |
| Bisa mentolerir data tertunda beberapa detik | Setiap pembacaan wajib terbaru saat itu juga |

---

## Load test dengan k6

Beban nyata baru terlihat saat request datang bersamaan. k6 menirunya dengan virtual user, sekaligus memberi angka p95 dan error rate yang bisa kamu bandingkan antar versi.

```bash
cat > loadtest/products.js <<'EOF'
import http from "k6/http";
import { check } from "k6";

export const options = {
  stages: [
    { duration: "30s", target: 20 },
    { duration: "1m", target: 20 },
    { duration: "30s", target: 0 },
  ],
  thresholds: { http_req_duration: ["p(95)<500"] },
};

export default function () {
  const res = http.get("http://localhost:8080/api/products?page=1&limit=20");
  check(res, { "status 200": (r) => r.status === 200 });
}
EOF
k6 run loadtest/products.js
```

```text
http_req_duration......: avg=18.4ms min=2.1ms med=11ms max=412ms p(95)=63ms
http_req_failed........: 0.08% ✓ 96 out of 120000
```

Threshold `p(95)<500` membuat k6 gagal bila latency melebihi batas, sehingga regresi performa tertangkap otomatis. Jalankan skrip yang sama sebelum dan sesudah perubahan supaya perbandingannya adil.

---

## Membandingkan performa sebelum dan sesudah

Hasil optimasi hanya berarti bila dibandingkan dengan baseline yang sama: endpoint sama, dataset sama, beban sama. Catat angkanya, jangan mengandalkan ingatan.

```text
GET /api/products (100rb baris, 20 VU, 1 menit)
sebelum : p95=412ms  rps=118  err=0.2%
sesudah : p95= 63ms  rps=402  err=0.1%
```

Selisihnya berasal dari perubahan kecil yang berurutan: index menurunkan pembacaan baris, kolom eksplisit memangkas transfer, dan pool yang benar menghapus biaya handshake berulang. Tanpa catatan "sebelum" dan "sesudah", kamu tidak akan pernah tahu perubahan mana yang benar-benar berpengaruh.

| Perubahan | Dampak terukur |
|---|---|
| Index `(category_id, created_at)` | p95 turun dari 412ms ke 120ms |
| Kolom eksplisit menggantikan `SELECT *` | p95 turun ke 80ms |
| Pool dibuat sekali + batas koneksi wajar | rps naik, error antrean hilang |
| N+1 diganti satu `JOIN` | p95 turun ke 63ms |

---

## Lab

```bash
cd examples/rust-restapi-podman
podman compose up --build -d

# ukur latency endpoint daftar produk
curl -s -o /dev/null -w "products=%{time_total}s\n" \
  "http://localhost:8080/api/products?page=1&limit=20"

# periksa rencana query langsung di container MariaDB
podman compose exec db mariadb -uroot -proot-local inventory \
  -e "EXPLAIN SELECT id, name, price FROM products WHERE category_id = 3 LIMIT 20;"
```

```text
products=0.041s
+------+-------+------+
| type | key   | rows |
+------+-------+------+
| ALL  | NULL  | 125430 |
+------+-------+------+
```

**Ekspektasi:** hasil `EXPLAIN` awal menunjukkan `type=ALL` tanpa index — titik awalmu untuk menambah index, mengukur ulang, lalu membandingkan angka `products=` sebelum dan sesudah perubahan.

---

## Kesalahan umum

- Mengubah kode tanpa mengukur dulu — waktu habis untuk hal yang bukan bottleneck.
- `max_connections` diset sangat besar — MariaDB justru kehabisan memori dan semua request melambat.
- `SELECT *` dibiarkan pada endpoint daftar — kolom besar ikut terbawa tiap request.
- Pagination `OFFSET` dalam untuk dataset ratusan ribu baris — tiap halaman membaca ulang baris sebelumnya.
- Hashing atau kompresi berat dijalankan langsung di handler — thread executor tersendat dan request lain tertahan.
- Redis ditambahkan sebelum pola akses dipahami — cache jadi sumber data basi tanpa manfaat nyata.

---

## Rangkuman

- **Ukur dulu, ubah satu hal, ukur lagi** — optimasi tanpa data hanya tebakan.
- **Connection pool** dibuat sekali dan dibagikan; batas koneksi disesuaikan dengan beban nyata.
- **`EXPLAIN`** mengungkap full scan (`type=ALL`) sebagai penyebab umum endpoint lambat.
- **Index** dibentuk dari pola query: kolom `WHERE` lebih dulu, lalu `ORDER BY`.
- **`SELECT *` dan N+1** membebani bandwidth serta round-trip tanpa nilai tambah.
- **Pagination keyset**, transaksi pendek, dan `spawn_blocking` menjaga API tetap ringan.
- **Cache dan k6** dipakai sesuai kebutuhan: cache bila invalidation jelas, k6 untuk perbandingan sebelum–sesudah.

---

## Latihan

1. Jelaskan dalam 2 kalimat kenapa membuat `MySqlPool` di dalam handler berbahaya.
2. Apa arti `type=ALL` dan `key=NULL` pada hasil `EXPLAIN`?
3. Tulis query keyset untuk halaman berikutnya setelah produk terakhir `id = 51234`.
4. Sebutkan 2 contoh pekerjaan CPU-bound yang harus dipindah dengan `spawn_blocking`.
5. Kapan kamu menolak menambahkan Redis meski API mulai terasa lambat?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Connection pool** | Kumpulan koneksi database yang dipakai bergantian oleh banyak request. |
| **p95** | Nilai di mana 95% request selesai lebih cepat daripadanya. |
| **EXPLAIN** | Perintah MariaDB yang menampilkan rencana pembacaan sebuah query. |
| **Index** | Struktur data yang mempercepat pencarian pada kolom tertentu. |
| **N+1 query** | Satu query daftar ditambah satu query ekstra untuk tiap barisnya. |
| **Keyset pagination** | Pagination yang melanjutkan dari kunci baris terakhir, bukan offset. |
| **spawn_blocking** | Menjalankan pekerjaan CPU-bound di thread pool terpisah dari executor async. |

**Lanjut ke [Pelajaran 17 — Deployment & Production Readiness →](17-deployment-podman.md)**
