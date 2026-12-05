# Roadmap Belajar Rust untuk Membangun RESTful API dengan MariaDB
## Dari 0 sampai Mahir

> **Fokus:** membangun backend RESTful API menggunakan Rust dan MariaDB, mulai dari fondasi pengembangan API dengan Rust hingga aplikasi production-ready.  
> **Asumsi awal:** sudah memahami dasar bahasa Rust, dasar MariaDB/SQL, serta konsep dasar RESTful API. Roadmap ini tidak mengulang materi dasar tersebut.

---

## Gambaran Umum

Roadmap ini menggunakan **Axum** sebagai framework HTTP utama dan **SQLx** sebagai library akses database. Keduanya merupakan pilihan yang cocok untuk membangun layanan async dengan Rust.

| Komponen | Teknologi | Peran |
|---|---|---|
| Bahasa | Rust | Bahasa utama backend |
| HTTP framework | Axum | Routing, handler, middleware, dan extractor |
| Async runtime | Tokio | Menjalankan operasi asynchronous |
| Database | MariaDB | Penyimpanan data relasional |
| Database driver | SQLx | Query SQL asynchronous dan pemetaan hasil |
| Serialization | Serde | Konversi JSON ke/dari struct Rust |
| Validasi | validator (atau validasi manual) | Validasi input request |
| Konfigurasi | dotenvy + std::env | Environment variables |
| Logging/tracing | tracing + tracing-subscriber | Log terstruktur dan observability |
| API documentation | utoipa + Swagger UI | Dokumentasi OpenAPI |
| Authentication | Argon2 + JWT | Password hashing dan token |
| Testing | cargo test + testcontainers (opsional) | Pengujian unit dan integrasi |
| Deployment | Docker/Podman | Packaging dan menjalankan layanan |

**Catatan kompatibilitas:** gunakan versi crate yang saling kompatibel dan dokumentasi versi terbaru saat memulai proyek. Pastikan konfigurasi SQLx menggunakan driver MySQL (`mysql`), yang juga digunakan untuk koneksi ke MariaDB.

## Target Akhir

Setelah menyelesaikan roadmap, diharapkan mampu:

- Merancang struktur proyek backend Rust yang modular.
- Membangun RESTful API dengan Axum.
- Menghubungkan aplikasi ke MariaDB menggunakan SQLx.
- Membuat CRUD, relasi tabel, transaksi, pagination, filtering, dan sorting.
- Mengimplementasikan validasi, error handling, authentication, dan authorization.
- Menulis unit test, integration test, serta pengujian API.
- Membuat dokumentasi OpenAPI.
- Mengoptimalkan query dan menangani koneksi database secara benar.
- Menjalankan API melalui container dan menyiapkannya untuk deployment.

---

# Tahap 1 — Persiapan Environment dan Arsitektur Proyek

**Tujuan:** menyiapkan toolchain dan memahami alur kerja aplikasi backend Rust.

### Materi

- [ ] Memastikan instalasi Rust stable, Cargo, dan rustup.
- [ ] Memahami kembali struktur proyek Cargo: `Cargo.toml`, `src/`, `tests/`, dan `Cargo.lock`.
- [ ] Mengenal perintah penting:
  - `cargo new`
  - `cargo check`
  - `cargo build`
  - `cargo run`
  - `cargo test`
  - `cargo fmt`
  - `cargo clippy`
  - `cargo add`
- [ ] Menyiapkan MariaDB dan membuat database khusus pengembangan.
- [ ] Memahami connection string dan kredensial database melalui environment variable.
- [ ] Menyiapkan REST client seperti `.http` file, Bruno, Postman, atau Insomnia.
- [ ] Memahami pemisahan konfigurasi development, test, dan production.
- [ ] Menentukan struktur direktori proyek sejak awal.

### Praktik

Buat proyek `rust-mariadb-api` yang dapat dijalankan dengan `cargo run`. Siapkan MariaDB, database kosong, dan konfigurasi environment tanpa menaruh password langsung di source code.

### Hasil yang harus dikuasai

- Mampu membuat dan menjalankan proyek Rust.
- Memahami siklus compile, run, format, lint, dan test.
- Mampu mengelola konfigurasi aplikasi dan koneksi database secara aman.

---

# Tahap 2 — Dasar Async Rust untuk Backend

**Tujuan:** memahami asynchronous programming yang digunakan oleh framework web dan driver database.

### Materi

- [ ] Memahami perbedaan synchronous dan asynchronous.
- [ ] Memahami konsep Future.
- [ ] Memahami `async` dan `.await`.
- [ ] Mengenal Tokio sebagai async runtime.
- [ ] Memahami task dengan `tokio::spawn`.
- [ ] Memahami kapan menggunakan `tokio::join!` dan `tokio::select!`.
- [ ] Memahami `Send` dan alasan beberapa future harus memenuhi batasan tersebut.
- [ ] Memahami error pada operasi asynchronous.
- [ ] Mengenal timeout dan cancellation secara konseptual.
- [ ] Memahami bahwa operasi database dan I/O tidak boleh memblokir executor secara tidak perlu.

### Praktik

- [ ] Membuat fungsi async sederhana.
- [ ] Menjalankan beberapa operasi async secara bersamaan.
- [ ] Membuat simulasi pemanggilan service yang memiliki jeda.
- [ ] Menangani error dari fungsi async.

### Hasil yang harus dikuasai

Memahami pola async/await dan dapat membaca kode asynchronous pada Axum maupun SQLx.

---

# Tahap 3 — Membangun HTTP Server dengan Axum

**Tujuan:** memahami komponen utama framework Axum untuk membuat REST API.

### Materi

- [ ] Mengenal Axum dan integrasinya dengan Tokio.
- [ ] Membuat HTTP server.
- [ ] Memahami `Router`.
- [ ] Membuat routing berdasarkan HTTP method:
  - `GET`
  - `POST`
  - `PUT`
  - `PATCH`
  - `DELETE`
- [ ] Memahami handler dan return type handler.
- [ ] Menggunakan path parameter, misalnya `/users/{id}` sesuai sintaks versi Axum yang digunakan.
- [ ] Menggunakan query parameter.
- [ ] Menggunakan `Json<T>` untuk request dan response JSON.
- [ ] Menggunakan `Path<T>` dan `Query<T>`.
- [ ] Memahami request header dan HTTP status code.
- [ ] Menggunakan `State<T>` untuk berbagi state aplikasi.
- [ ] Menggabungkan router dengan `nest` dan `merge`.
- [ ] Mengatur fallback route dan endpoint health check.

### Praktik

Buat API sederhana tanpa database:

```text
GET    /api/health
GET    /api/products
GET    /api/products/{id}
POST   /api/products
PUT    /api/products/{id}
DELETE /api/products/{id}
```

Gunakan `Vec` atau struktur data in-memory sebagai penyimpanan sementara.

### Hasil yang harus dikuasai

Mampu membuat HTTP server, routing, handler, menerima request JSON, dan mengirim response JSON menggunakan Axum.

---

# Tahap 4 — Struktur Data Request dan Response

**Tujuan:** mengelola data API dengan struct yang jelas dan tidak mengekspos struktur internal database.

### Materi

- [ ] Menggunakan Serde (`Serialize` dan `Deserialize`).
- [ ] Memahami `serde(rename)`, `rename_all`, `default`, dan `skip_serializing`.
- [ ] Memisahkan model database, DTO request, dan DTO response.
- [ ] Membuat struct untuk:
  - `CreateUserRequest`
  - `UpdateUserRequest`
  - `UserResponse`
- [ ] Memahami `Option<T>` untuk field opsional.
- [ ] Menangani field yang tidak dikirim, `null`, dan nilai default.
- [ ] Mengatur format tanggal dan waktu.
- [ ] Menangani tipe data desimal dan angka yang sesuai kebutuhan.
- [ ] Membuat response envelope yang konsisten bila memang diperlukan API.
- [ ] Menentukan aturan penamaan JSON dan konsistensi response.

### Contoh pola DTO

```rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct CreateUserRequest {
    pub name: String,
    pub email: String,
}

#[derive(Debug, Serialize)]
pub struct UserResponse {
    pub id: i64,
    pub name: String,
    pub email: String,
}
```

### Praktik

Buat DTO untuk entitas `User`, `Product`, dan `Category`. Pastikan response API tidak langsung menggunakan struct database.

### Hasil yang harus dikuasai

Mampu mendesain kontrak JSON yang stabil dan memisahkan kebutuhan API dari bentuk tabel database.

---

# Tahap 5 — Koneksi MariaDB dengan SQLx

**Tujuan:** menghubungkan Axum ke MariaDB dan menjalankan query secara asynchronous.

### Materi

- [ ] Mengenal SQLx dan fitur driver MySQL.
- [ ] Menambahkan dependency SQLx dengan fitur yang dibutuhkan, misalnya `runtime-tokio`, `mysql`, dan `macros`.
- [ ] Memahami `MySqlPool`.
- [ ] Membuat connection pool saat aplikasi mulai berjalan.
- [ ] Mengatur `max_connections`, `min_connections`, dan timeout sesuai kebutuhan.
- [ ] Menyimpan pool dalam application state Axum.
- [ ] Menjalankan query dengan `query` dan `query_as`.
- [ ] Memahami bind parameter (`.bind()`).
- [ ] Memahami perbedaan `fetch_one`, `fetch_optional`, `fetch_all`, dan `execute`.
- [ ] Memetakan hasil query ke struct dengan `FromRow`.
- [ ] Memahami compile-time checked query macro dan kebutuhan metadata database saat compile.
- [ ] Menggunakan query runtime ketika skema atau workflow proyek membutuhkannya.
- [ ] Memahami bahwa query harus menggunakan parameter binding, bukan menyusun SQL dari input pengguna.

### Praktik

- [ ] Membuat tabel `users` di MariaDB.
- [ ] Membuat koneksi pool dari aplikasi.
- [ ] Mengambil seluruh data user.
- [ ] Mengambil user berdasarkan ID.
- [ ] Menambahkan user baru.
- [ ] Mengubah data user.
- [ ] Menghapus user.
- [ ] Menangani kondisi data tidak ditemukan.

### Hasil yang harus dikuasai

Mampu menghubungkan Axum ke MariaDB dan melakukan operasi database menggunakan SQLx dengan aman.

---

# Tahap 6 — Database Migration dan Pengelolaan Skema

**Tujuan:** mengelola perubahan struktur database secara terkontrol.

### Materi

- [ ] Memahami fungsi migration.
- [ ] Menggunakan SQLx CLI.
- [ ] Membuat migration baru.
- [ ] Menjalankan migration.
- [ ] Melakukan rollback migration bila diperlukan.
- [ ] Menentukan strategi penamaan file migration.
- [ ] Mengelola index, foreign key, unique constraint, dan default value.
- [ ] Memahami migration yang aman untuk deployment.
- [ ] Memahami keterbatasan rollback untuk perubahan data atau operasi DDL tertentu.
- [ ] Menyiapkan migration untuk environment test dan production.

### Praktik

Buat migration untuk skema berikut:

```text
users
- id
- name
- email
- password_hash
- created_at
- updated_at

categories
- id
- name
- created_at

products
- id
- category_id
- name
- price
- stock
- created_at
- updated_at
```

Tambahkan primary key, foreign key, unique constraint, dan index yang relevan.

### Hasil yang harus dikuasai

Mampu mengelola versi skema MariaDB melalui migration, bukan mengubah database production secara manual tanpa jejak perubahan.

---

# Tahap 7 — Membangun CRUD REST API dengan MariaDB

**Tujuan:** menggabungkan Axum, DTO, SQLx, dan MariaDB menjadi REST API yang berfungsi.

### Materi

- [ ] Mengimplementasikan endpoint Create.
- [ ] Mengimplementasikan endpoint Read.
- [ ] Mengimplementasikan endpoint Update.
- [ ] Mengimplementasikan endpoint Delete.
- [ ] Mengambil record berdasarkan ID.
- [ ] Menangani record yang tidak ditemukan.
- [ ] Memilih status code yang tepat (`200`, `201`, `204`, `400`, `404`, dan lainnya).
- [ ] Mengembalikan response JSON yang konsisten.
- [ ] Memisahkan handler dari query database.
- [ ] Memahami alur request → handler → service → repository → database.
- [ ] Menghindari duplikasi query dan logika bisnis.

### Praktik

Buat modul `users` dan `products` dengan endpoint:

```text
GET     /api/users
GET     /api/users/{id}
POST    /api/users
PUT     /api/users/{id}
PATCH   /api/users/{id}
DELETE  /api/users/{id}

GET     /api/products
GET     /api/products/{id}
POST    /api/products
PUT     /api/products/{id}
PATCH   /api/products/{id}
DELETE  /api/products/{id}
```

### Hasil yang harus dikuasai

Mampu membangun CRUD REST API yang terhubung ke MariaDB dengan pemisahan tanggung jawab yang baik.

---

# Tahap 8 — Arsitektur dan Modularisasi Project

**Tujuan:** membuat struktur kode yang mudah dirawat ketika jumlah endpoint dan aturan bisnis bertambah.

### Materi

- [ ] Memahami module dan visibility (`pub`, `pub(crate)`, private).
- [ ] Memahami pemisahan layer:
  - routes
  - handlers/controllers
  - services
  - repositories
  - models/entities
  - DTOs
  - errors
  - config
- [ ] Memahami tanggung jawab setiap layer.
- [ ] Menghindari handler yang berisi terlalu banyak logika bisnis.
- [ ] Membuat application state terpusat.
- [ ] Mengelola dependency antar-module.
- [ ] Mengenal dependency injection melalui state dan parameter.
- [ ] Memahami kapan abstraksi trait dibutuhkan dan kapan justru membuat kode terlalu rumit.
- [ ] Memahami pola repository tanpa memaksakan abstraksi yang tidak diperlukan.
- [ ] Memisahkan domain logic dari detail HTTP dan SQL.

### Contoh struktur proyek

```text
src/
├── main.rs
├── lib.rs
├── app.rs
├── config/
│   └── mod.rs
├── database/
│   ├── mod.rs
│   └── pool.rs
├── errors/
│   └── mod.rs
├── modules/
│   ├── users/
│   │   ├── mod.rs
│   │   ├── routes.rs
│   │   ├── handlers.rs
│   │   ├── service.rs
│   │   ├── repository.rs
│   │   ├── model.rs
│   │   └── dto.rs
│   └── products/
│       ├── mod.rs
│       ├── routes.rs
│       ├── handlers.rs
│       ├── service.rs
│       ├── repository.rs
│       ├── model.rs
│       └── dto.rs
└── utils/
    └── mod.rs

migrations/
tests/
```

### Praktik

Refactor proyek CRUD sebelumnya ke struktur modular. Pastikan penambahan modul baru tidak mengharuskan perubahan besar pada modul yang sudah ada.

### Hasil yang harus dikuasai

Mampu menyusun proyek API menengah hingga besar dengan module dan layer yang jelas.

---

# Tahap 9 — Validasi Request dan Error Handling

**Tujuan:** memastikan input API valid dan kesalahan ditangani secara konsisten.

### Materi

- [ ] Memahami validasi pada boundary request.
- [ ] Memvalidasi field wajib, panjang string, format email, rentang angka, dan nilai enum.
- [ ] Menggunakan crate `validator` atau membuat validasi manual.
- [ ] Memahami `Result<T, E>` dalam alur handler dan service.
- [ ] Membuat tipe error aplikasi sendiri.
- [ ] Menggunakan `thiserror` untuk mendefinisikan error.
- [ ] Memetakan error internal ke HTTP status code.
- [ ] Membuat response error yang konsisten.
- [ ] Membedakan validation error, not found, conflict, unauthorized, forbidden, dan internal error.
- [ ] Tidak mengirim detail SQL, stack trace, atau credential ke client.
- [ ] Mencatat detail teknis error melalui log internal.

### Contoh format error

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["Email format is invalid"]
  }
}
```

### Praktik

- [ ] Validasi email dan nama user.
- [ ] Tolak harga produk bernilai negatif.
- [ ] Tangani email duplikat sebagai conflict.
- [ ] Tangani ID yang tidak ditemukan sebagai not found.
- [ ] Buat error handler terpusat untuk seluruh API.

### Hasil yang harus dikuasai

Mampu memberikan respons error yang informatif untuk client tanpa membocorkan informasi internal aplikasi.

---

# Tahap 10 — Query Relasional, Pagination, dan Transaksi

**Tujuan:** menangani kebutuhan database yang lebih kompleks daripada CRUD sederhana.

### Materi

- [ ] Mengambil data dengan JOIN.
- [ ] Menggunakan relasi one-to-one, one-to-many, dan many-to-many.
- [ ] Memetakan hasil JOIN ke DTO response.
- [ ] Menghindari N+1 query.
- [ ] Membuat pagination berbasis `LIMIT` dan `OFFSET`.
- [ ] Memahami kelebihan dan kekurangan offset pagination.
- [ ] Mengenal cursor pagination untuk dataset besar.
- [ ] Membuat filtering berdasarkan query parameter.
- [ ] Membuat sorting dengan daftar kolom yang diizinkan.
- [ ] Menggunakan transaksi SQLx.
- [ ] Memahami commit dan rollback.
- [ ] Menentukan batas transaksi agar tidak terlalu lama.
- [ ] Menggunakan locking secara tepat untuk proses yang rawan race condition.
- [ ] Memahami isolation level dan dampaknya pada aplikasi.

### Praktik

- [ ] Endpoint daftar produk dengan pagination.
- [ ] Filter produk berdasarkan kategori dan rentang harga.
- [ ] Sorting berdasarkan nama, harga, atau tanggal.
- [ ] Detail produk beserta kategori.
- [ ] Pembuatan order beserta order items dalam satu transaksi.
- [ ] Pengurangan stok produk secara konsisten.
- [ ] Uji kasus ketika salah satu query transaksi gagal.

### Hasil yang harus dikuasai

Mampu membangun API yang melibatkan relasi tabel, query kompleks, pagination, dan transaksi database.

---

# Tahap 11 — Authentication dan Authorization

**Tujuan:** mengamankan API dengan identitas pengguna dan pembatasan akses.

### Materi

- [ ] Memahami authentication dan authorization.
- [ ] Membuat endpoint register dan login.
- [ ] Melakukan hashing password menggunakan Argon2.
- [ ] Memahami perbedaan hashing dan encryption.
- [ ] Membuat access token berbasis JWT.
- [ ] Memvalidasi signature, expiry, issuer, dan audience sesuai rancangan.
- [ ] Membuat extractor atau middleware autentikasi di Axum.
- [ ] Mengambil identitas user dari token.
- [ ] Menerapkan role-based access control (RBAC).
- [ ] Menerapkan ownership check pada resource.
- [ ] Merancang refresh token dan mekanisme pencabutan token jika diperlukan.
- [ ] Menentukan penyimpanan token yang aman sesuai jenis client.
- [ ] Menghindari penyimpanan password atau token mentah di database/log.

### Praktik

Buat endpoint:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout

GET  /api/profile
GET  /api/admin/users
```

Terapkan role `admin` dan `user`. Pastikan user biasa tidak dapat mengakses endpoint admin.

### Hasil yang harus dikuasai

Mampu membuat autentikasi dan otorisasi yang aman, termasuk proteksi endpoint berdasarkan role dan kepemilikan data.

---

# Tahap 12 — Middleware, CORS, dan Keamanan API

**Tujuan:** menerapkan kebutuhan lintas endpoint dan mengurangi risiko keamanan.

### Materi

- [ ] Memahami middleware/layer pada Axum dan Tower.
- [ ] Membuat request ID.
- [ ] Menambahkan tracing untuk request dan response.
- [ ] Mengatur CORS sesuai origin yang diizinkan.
- [ ] Mengatur timeout request.
- [ ] Membatasi ukuran body request.
- [ ] Menerapkan rate limiting.
- [ ] Mengatur security headers bila relevan.
- [ ] Mencegah SQL injection dengan parameter binding.
- [ ] Mencegah mass assignment melalui DTO yang eksplisit.
- [ ] Menerapkan prinsip least privilege pada akun MariaDB.
- [ ] Menyimpan secret melalui secret manager atau environment yang terlindungi.
- [ ] Menghindari kebocoran data sensitif melalui log.
- [ ] Memahami risiko brute force, enumeration, dan penyalahgunaan endpoint.

### Praktik

- [ ] Tambahkan CORS untuk origin frontend tertentu.
- [ ] Tambahkan request ID pada setiap request.
- [ ] Terapkan rate limit pada login.
- [ ] Batasi ukuran payload.
- [ ] Pastikan error response production tidak menampilkan detail internal.

### Hasil yang harus dikuasai

Mampu menerapkan middleware dan kontrol keamanan dasar yang dibutuhkan API production.

---

# Tahap 13 — Testing REST API

**Tujuan:** memastikan fungsi API, business logic, dan interaksi database berjalan sesuai harapan.

### Materi

- [ ] Memahami unit test dengan `#[test]`.
- [ ] Memahami asynchronous test dengan `#[tokio::test]`.
- [ ] Menguji fungsi validasi dan business logic.
- [ ] Menguji service tanpa harus menjalankan HTTP server.
- [ ] Membuat integration test pada folder `tests/`.
- [ ] Mengirim request ke router Axum untuk menguji handler.
- [ ] Menggunakan database khusus testing.
- [ ] Menjalankan migration sebelum integration test.
- [ ] Membersihkan data antar-test.
- [ ] Memahami isolation antar-test dan risiko test yang berbagi database.
- [ ] Menguji skenario sukses dan gagal.
- [ ] Mengenal mock/fake untuk dependency eksternal.
- [ ] Mengenal testcontainers untuk menjalankan MariaDB sementara bila sesuai lingkungan.

### Skenario pengujian

- [ ] Register dengan data valid.
- [ ] Register dengan email duplikat.
- [ ] Login dengan password benar dan salah.
- [ ] Mengakses endpoint tanpa token.
- [ ] Mengakses endpoint admin dengan role user.
- [ ] CRUD data.
- [ ] Pagination dan filtering.
- [ ] Transaksi order dan pengurangan stok.
- [ ] Database tidak tersedia atau query gagal.
- [ ] Validasi payload kosong dan format yang salah.

### Hasil yang harus dikuasai

Mampu menulis unit test dan integration test yang dapat dijalankan berulang kali secara konsisten.

---

# Tahap 14 — Dokumentasi API dengan OpenAPI

**Tujuan:** menyediakan dokumentasi API yang dapat digunakan frontend dan developer lain.

### Materi

- [ ] Memahami OpenAPI.
- [ ] Mengenal `utoipa`.
- [ ] Mendefinisikan schema request dan response.
- [ ] Mendokumentasikan endpoint, parameter, dan status code.
- [ ] Mendokumentasikan authentication JWT.
- [ ] Mengintegrasikan Swagger UI atau Scalar jika sesuai.
- [ ] Menjaga dokumentasi tetap sinkron dengan implementasi.
- [ ] Menyediakan contoh request dan response.

### Praktik

Dokumentasikan seluruh endpoint `users`, `products`, `auth`, dan `orders`. Pastikan endpoint yang memerlukan token ditandai dengan benar.

### Hasil yang harus dikuasai

Mampu menyediakan dokumentasi API yang dapat dieksplorasi dan diuji oleh developer frontend maupun integrator.

---

# Tahap 15 — Logging, Monitoring, dan Observability

**Tujuan:** memudahkan investigasi masalah saat API dijalankan di lingkungan nyata.

### Materi

- [ ] Mengenal `tracing` dan `tracing-subscriber`.
- [ ] Mengatur level log berdasarkan environment.
- [ ] Menggunakan structured logging.
- [ ] Menambahkan span untuk request dan operasi penting.
- [ ] Menghubungkan request ID dengan log.
- [ ] Mencatat durasi request dan query yang relevan.
- [ ] Menghindari pencatatan password, token, dan data pribadi sensitif.
- [ ] Membuat health check aplikasi.
- [ ] Membuat readiness check untuk database.
- [ ] Memahami metrik latency, throughput, dan error rate.
- [ ] Mengenal OpenTelemetry untuk tracing terdistribusi bila dibutuhkan.

### Praktik

- [ ] Log setiap request dengan method, path, status, dan durasi.
- [ ] Log error database dengan konteks yang cukup.
- [ ] Buat endpoint `/health` dan `/ready`.
- [ ] Simulasikan database tidak tersedia dan amati hasil readiness check.

### Hasil yang harus dikuasai

Mampu memantau kesehatan API dan menelusuri error tanpa mengandalkan `println!` atau membocorkan data sensitif.

---

# Tahap 16 — Optimasi Performa Rust API dan MariaDB

**Tujuan:** meningkatkan performa berdasarkan hasil pengukuran, bukan asumsi.

### Materi

- [ ] Memahami connection pool dan batas koneksi database.
- [ ] Menghindari membuat koneksi baru untuk setiap request.
- [ ] Mengukur latency endpoint.
- [ ] Menggunakan `EXPLAIN` dan `EXPLAIN ANALYZE` sesuai dukungan versi MariaDB.
- [ ] Mengevaluasi index berdasarkan pola query.
- [ ] Menghindari `SELECT *` jika kolom yang dibutuhkan sudah diketahui.
- [ ] Menghindari N+1 query.
- [ ] Mengoptimalkan pagination untuk dataset besar.
- [ ] Memahami query yang lambat dan lock contention.
- [ ] Memahami penggunaan transaksi dan locking.
- [ ] Menghindari pekerjaan CPU-bound berat di executor async.
- [ ] Menggunakan cache hanya jika pola akses dan konsistensi datanya memungkinkan.
- [ ] Mengenal Redis sebagai cache opsional, bukan komponen wajib.
- [ ] Melakukan load test dengan k6 atau tool sejenis.
- [ ] Membandingkan performa sebelum dan sesudah optimasi.

### Praktik

- [ ] Isi database dengan data simulasi berukuran besar.
- [ ] Uji endpoint list dengan berbagai ukuran data.
- [ ] Analisis query menggunakan `EXPLAIN`.
- [ ] Tambahkan atau perbaiki index berdasarkan hasil analisis.
- [ ] Uji pengaruh ukuran connection pool.
- [ ] Lakukan load test dan dokumentasikan hasilnya.

### Hasil yang harus dikuasai

Mampu mengidentifikasi bottleneck pada aplikasi Rust maupun MariaDB dan melakukan optimasi berdasarkan data.

---

# Tahap 17 — Deployment dan Production Readiness

**Tujuan:** menjalankan API dan MariaDB dalam lingkungan yang mendekati production.

### Materi

- [ ] Membuat Dockerfile multi-stage untuk Rust.
- [ ] Menjalankan API dan MariaDB dengan Docker Compose atau Podman Compose.
- [ ] Menggunakan volume persisten untuk data MariaDB.
- [ ] Mengelola environment variable dan secret.
- [ ] Menjalankan migration sebagai bagian dari proses deployment yang terkontrol.
- [ ] Mengatur port dan network antar-container.
- [ ] Menempatkan reverse proxy seperti Nginx di depan API bila diperlukan.
- [ ] Mengatur HTTPS/TLS pada lapisan yang tepat.
- [ ] Menangani graceful shutdown.
- [ ] Mengatur restart policy dan health check container.
- [ ] Menyiapkan backup dan restore MariaDB.
- [ ] Memahami strategi deployment dan rollback aplikasi.
- [ ] Memisahkan konfigurasi development, staging, dan production.
- [ ] Menjalankan dependency audit dan memperbarui crate secara terkontrol.

### Praktik

Jalankan komposisi layanan berikut:

```text
Client
  |
  v
Nginx (opsional)
  |
  v
Rust API (Axum)
  |
  v
MariaDB
```

- [ ] Build image API.
- [ ] Jalankan API dan MariaDB.
- [ ] Pastikan data MariaDB tetap ada setelah container dibuat ulang.
- [ ] Jalankan migration.
- [ ] Uji health check.
- [ ] Uji backup dan restore database.
- [ ] Uji graceful shutdown dan restart.

### Hasil yang harus dikuasai

Mampu mengemas, menjalankan, memantau, dan memelihara Rust REST API beserta MariaDB menggunakan container.

---

# Tahap 18 — Materi Lanjutan untuk Level Mahir

**Tujuan:** memperluas kemampuan untuk membangun backend skala lebih besar dan kebutuhan enterprise.

### Materi

- [ ] Memahami clean architecture dan domain-driven design (DDD) secara praktis.
- [ ] Memahami batas antara domain, application, dan infrastructure.
- [ ] Memahami trait object dan generic untuk abstraksi dependency jika memang diperlukan.
- [ ] Memahami lifetime dan ownership pada desain API internal yang lebih kompleks.
- [ ] Menerapkan background job dengan worker.
- [ ] Mengenal message broker seperti RabbitMQ atau Kafka untuk komunikasi asynchronous.
- [ ] Menerapkan pola transactional outbox bila dibutuhkan.
- [ ] Memahami idempotency pada endpoint yang memicu operasi penting.
- [ ] Membuat API versioning.
- [ ] Menerapkan soft delete dan audit trail.
- [ ] Menerapkan optimistic/pessimistic locking sesuai kebutuhan bisnis.
- [ ] Mengenal read replica dan strategi pemisahan beban baca/tulis.
- [ ] Memahami caching dan invalidation.
- [ ] Menerapkan distributed tracing.
- [ ] Memahami service-to-service authentication.
- [ ] Mengenal strategi migrasi database tanpa downtime.
- [ ] Mengevaluasi kapan monolith modular lebih tepat daripada microservices.

### Praktik

Kembangkan fitur order yang memiliki proses pembayaran simulasi:

1. Client membuat order.
2. API memvalidasi stok dan membuat order dalam transaksi.
3. Event order dibuat untuk diproses worker.
4. Worker memproses simulasi pembayaran.
5. Status order diperbarui.
6. Sistem mencatat audit trail.
7. API menyediakan endpoint untuk memeriksa status order.

### Hasil yang harus dikuasai

Mampu merancang backend yang modular, dapat diuji, terukur, dan siap dikembangkan untuk kebutuhan bisnis yang lebih kompleks.

---

# Proyek Akhir — Inventory & Order Management API

Bangun aplikasi RESTful API menggunakan Rust, Axum, SQLx, dan MariaDB. Proyek ini menggabungkan seluruh materi roadmap.

## Modul aplikasi

### 1. Authentication

- Register.
- Login.
- Refresh token.
- Logout.
- Profile.
- Role-based authorization.

### 2. User Management

- CRUD user.
- Detail user.
- Pencarian user.
- Pagination.
- Pengaturan role dan status akun.

### 3. Category Management

- CRUD kategori.
- Validasi nama kategori.
- Relasi kategori dengan produk.

### 4. Product Management

- CRUD produk.
- Relasi produk dengan kategori.
- Harga dan stok.
- Filter, sorting, dan pagination.

### 5. Inventory

- Penambahan stok.
- Pengurangan stok.
- Riwayat perubahan stok.
- Validasi agar stok tidak negatif.
- Transaksi untuk menjaga konsistensi data.

### 6. Order Management

- Membuat order.
- Menambahkan item order.
- Menghitung total transaksi di sisi server.
- Memastikan stok tersedia.
- Memproses order dalam transaksi database.
- Mengubah status order.
- Melihat riwayat order.

### 7. Reporting

- Total produk.
- Total kategori.
- Total order.
- Ringkasan penjualan berdasarkan periode.
- Filter laporan berdasarkan tanggal.

## Rancangan endpoint

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Registrasi |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh token |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/profile` | Profil pengguna |
| GET | `/api/users` | Daftar pengguna |
| POST | `/api/users` | Tambah pengguna |
| GET | `/api/users/{id}` | Detail pengguna |
| PUT | `/api/users/{id}` | Ubah pengguna |
| DELETE | `/api/users/{id}` | Hapus pengguna |
| GET | `/api/categories` | Daftar kategori |
| POST | `/api/categories` | Tambah kategori |
| GET | `/api/products` | Daftar produk |
| POST | `/api/products` | Tambah produk |
| GET | `/api/products/{id}` | Detail produk |
| PUT | `/api/products/{id}` | Ubah produk |
| DELETE | `/api/products/{id}` | Hapus produk |
| POST | `/api/inventory/adjustments` | Penyesuaian stok |
| GET | `/api/inventory/movements` | Riwayat stok |
| POST | `/api/orders` | Membuat order |
| GET | `/api/orders` | Daftar order |
| GET | `/api/orders/{id}` | Detail order |
| PATCH | `/api/orders/{id}/status` | Ubah status order |
| GET | `/api/reports/sales` | Laporan penjualan |

## Kriteria kelulusan proyek akhir

- [ ] Menggunakan Axum dan Tokio.
- [ ] Terhubung ke MariaDB melalui SQLx connection pool.
- [ ] Semua perubahan skema dikelola dengan migration.
- [ ] Memiliki pemisahan route, handler, service, repository, model, dan DTO.
- [ ] Memiliki validasi dan error response konsisten.
- [ ] Menggunakan transaksi untuk proses order dan perubahan stok.
- [ ] Memiliki pagination, filtering, dan sorting.
- [ ] Memiliki authentication dan authorization.
- [ ] Memiliki unit test dan integration test.
- [ ] Memiliki dokumentasi OpenAPI.
- [ ] Memiliki logging dan health check.
- [ ] Memiliki Dockerfile dan Compose untuk API serta MariaDB.
- [ ] Memiliki backup dan prosedur restore database.
- [ ] Tidak menyimpan secret di source code.
- [ ] Tidak membocorkan detail internal melalui response API.

---

# Rekomendasi Urutan Belajar

Urutan ini dapat digunakan sebagai checklist progres. Jangan terburu-buru berpindah tahap sebelum praktik utama tahap sebelumnya berhasil.

| Urutan | Fokus | Target hasil |
|---|---|---|
| 1 | Environment & struktur Cargo | Proyek siap dijalankan |
| 2 | Async Rust & Tokio | Memahami async/await |
| 3 | Axum dasar | HTTP server dan routing |
| 4 | DTO & Serde | Kontrak JSON |
| 5 | SQLx & MariaDB | Koneksi dan query |
| 6 | Migration | Versi skema database |
| 7 | CRUD API | API terhubung database |
| 8 | Modularisasi | Struktur proyek teratur |
| 9 | Validasi & error handling | Error konsisten |
| 10 | Relasi, pagination, transaksi | API data kompleks |
| 11 | Authentication & authorization | API terlindungi |
| 12 | Middleware & keamanan | Kontrol lintas endpoint |
| 13 | Testing | API dapat diuji |
| 14 | OpenAPI | Dokumentasi API |
| 15 | Observability | Log dan health check |
| 16 | Optimasi | Performa terukur |
| 17 | Deployment | API berjalan dalam container |
| 18 | Materi lanjutan | Siap menangani sistem kompleks |

## Referensi Belajar

Gunakan dokumentasi resmi sebagai sumber utama karena API crate Rust dapat berubah antarversi.

- Rust: https://www.rust-lang.org/learn
- The Rust Book: https://doc.rust-lang.org/book/
- Cargo Book: https://doc.rust-lang.org/cargo/
- Tokio: https://tokio.rs/
- Axum: https://docs.rs/axum/latest/axum/
- SQLx: https://docs.rs/sqlx/latest/sqlx/
- Serde: https://serde.rs/
- Tower: https://docs.rs/tower/latest/tower/
- Validator: https://docs.rs/validator/latest/validator/
- Thiserror: https://docs.rs/thiserror/latest/thiserror/
- Tracing: https://docs.rs/tracing/latest/tracing/
- Utoipa: https://docs.rs/utoipa/latest/utoipa/
- MariaDB Documentation: https://mariadb.com/docs/
- SQLx CLI: https://github.com/launchbadge/sqlx/tree/main/sqlx-cli

---

## Saran Pola Belajar

1. **Belajar per fitur, bukan hanya membaca crate.** Setelah mempelajari routing, langsung buat endpoint. Setelah mempelajari SQLx, langsung hubungkan endpoint ke MariaDB.
2. **Gunakan satu proyek yang terus dikembangkan.** Proyek inventory dan order pada bagian akhir dapat dimulai sejak tahap CRUD, lalu ditingkatkan secara bertahap.
3. **Biasakan membaca dokumentasi crate.** Perhatikan fitur Cargo yang diaktifkan dan contoh untuk versi crate yang sedang digunakan.
4. **Jangan menambahkan abstraksi terlalu dini.** Mulai dari struktur sederhana, lalu pisahkan layer ketika tanggung jawab kode mulai bertambah.
5. **Uji skenario gagal.** API yang baik tidak hanya berhasil saat input benar, tetapi juga menangani input salah, data duplikat, database gagal, dan akses tanpa izin.
6. **Ukur sebelum mengoptimasi.** Gunakan log, query plan MariaDB, dan load test untuk menemukan bottleneck yang nyata.

**Target akhir:** mampu membangun RESTful API menggunakan Rust + Axum + SQLx + MariaDB yang modular, aman, teruji, terdokumentasi, dan siap dijalankan di lingkungan production.
