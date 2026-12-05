# Roadmap Belajar Rust Framework Axum: 0 sampai Mahir

> Fokus roadmap ini adalah **Axum sebagai web framework**. Diasumsikan
> sudah memahami dasar Rust seperti ownership, borrowing, struct, enum,
> pattern matching, error handling, module, trait, generics, dan dasar
> async/await.
>
> Target akhir: mampu membangun REST API yang terstruktur, aman, teruji,
> siap di-deploy, dan mudah dikembangkan menggunakan Axum.

## Cara Menggunakan Roadmap

-   Pelajari setiap fase secara berurutan.
-   Praktikkan setiap konsep melalui mini-project.
-   Jangan hanya membaca dokumentasi: implementasikan endpoint dan uji
    dengan HTTP client.
-   Gunakan dokumentasi resmi Axum dan ekosistem Tower sebagai referensi
    utama.
-   Tandai checklist setelah benar-benar memahami dan mempraktikkannya.

## Peta Perjalanan

  -----------------------------------------------------------------------
  Fase                    Materi                  Hasil yang diharapkan
  ----------------------- ----------------------- -----------------------
  1                       Pengenalan Axum dan     Server HTTP berjalan
                          proyek pertama          

  2                       Routing dan handler     Endpoint terstruktur

  3                       Extractor dan response  Request dapat
                                                  divalidasi dan response
                                                  dikendalikan

  4                       State dan dependency    Akses layanan dan
                          sharing                 konfigurasi bersama

  5                       Error handling          Format error konsisten

  6                       Middleware dan Tower    Cross-cutting concern
                                                  terkelola

  7                       REST API dan integrasi  API CRUD lengkap
                          database                

  8                       Authentication dan      Endpoint terlindungi
                          authorization           

  9                       Testing dan dokumentasi API dapat diuji dan
                          API                     didokumentasikan

  10                      Arsitektur dan performa Aplikasi siap
                                                  dikembangkan

  11                      Deployment dan          Aplikasi siap
                          observability           production

  12                      Proyek akhir            Portfolio API tingkat
                                                  mahir
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# Fase 1 --- Pengenalan Axum dan Proyek Pertama

**Tujuan:** memahami posisi Axum dalam ekosistem web Rust dan
menjalankan server HTTP sederhana.

### Materi

-   [ ] Mengenal Axum dan karakteristik utamanya.
-   [ ] Memahami hubungan Axum dengan Tokio sebagai async runtime.
-   [ ] Memahami peran Hyper sebagai fondasi HTTP.
-   [ ] Mengenal Tower dan konsep `Service` secara garis besar.
-   [ ] Membuat proyek menggunakan Cargo.
-   [ ] Menambahkan dependency Axum dan Tokio.
-   [ ] Menjalankan server menggunakan `TcpListener`.
-   [ ] Memahami alur request masuk hingga response dikirim.
-   [ ] Menjalankan server dengan konfigurasi host dan port.
-   [ ] Mengelola konfigurasi sederhana melalui environment variable.

### Praktik

Buat server sederhana dengan endpoint:

-   `GET /` --- menampilkan pesan selamat datang.
-   `GET /health` --- mengembalikan status aplikasi.

**Target:** memahami struktur minimal aplikasi Axum dan dapat
menjalankan server secara lokal.

------------------------------------------------------------------------

# Fase 2 --- Routing dan Handler

**Tujuan:** menguasai cara Axum memetakan URL dan HTTP method ke
handler.

### Materi

-   [ ] Mengenal `Router`.
-   [ ] Menggunakan `route()` untuk mendaftarkan endpoint.
-   [ ] Memahami handler dan aturan fungsi handler Axum.
-   [ ] Menggunakan method routing:
    -   `get()`
    -   `post()`
    -   `put()`
    -   `patch()`
    -   `delete()`
-   [ ] Menggabungkan beberapa route.
-   [ ] Menggunakan nested router dengan `nest()`.
-   [ ] Mengelompokkan route berdasarkan resource.
-   [ ] Menggunakan path parameter, misalnya `/users/{id}`.
-   [ ] Memahami perbedaan path parameter dan query parameter.
-   [ ] Menggunakan fallback route untuk endpoint yang tidak ditemukan.
-   [ ] Memahami urutan dan komposisi router.
-   [ ] Membuat router modular berdasarkan fitur.

### Praktik

Buat routing untuk resource produk:

``` text
GET     /products
GET     /products/{id}
POST    /products
PUT     /products/{id}
PATCH   /products/{id}
DELETE  /products/{id}
```

**Target:** dapat menyusun routing API yang rapi dan mudah diperluas.

------------------------------------------------------------------------

# Fase 3 --- Extractor dan Response

**Tujuan:** memahami cara Axum membaca data request dan membentuk
response HTTP.

## 3.1 Extractor

-   [ ] Memahami konsep extractor.
-   [ ] Menggunakan `Path` untuk mengambil parameter URL.
-   [ ] Menggunakan `Query` untuk mengambil query string.
-   [ ] Menggunakan `Json` untuk membaca request body JSON.
-   [ ] Menggunakan `HeaderMap` untuk membaca header.
-   [ ] Menggunakan `TypedHeader` melalui crate pendukung bila
    diperlukan.
-   [ ] Menggunakan `State` untuk mengambil application state.
-   [ ] Memahami urutan extractor dan extractor yang membaca body.
-   [ ] Memahami penanganan kegagalan extractor.
-   [ ] Menggunakan extractor khusus melalui implementasi trait yang
    relevan.

## 3.2 Response

-   [ ] Mengembalikan teks sederhana.
-   [ ] Mengembalikan JSON menggunakan `Json`.
-   [ ] Menggunakan status code HTTP.
-   [ ] Menggunakan tuple response untuk mengatur status dan header.
-   [ ] Menggunakan `IntoResponse`.
-   [ ] Membuat tipe response sendiri.
-   [ ] Mengatur header response.
-   [ ] Mengembalikan response kosong jika sesuai.
-   [ ] Memahami perbedaan status `200`, `201`, `202`, `204`, `400`,
    `401`, `403`, `404`, dan `500`.

### Praktik

Buat endpoint registrasi pengguna yang:

1.  Menerima JSON.
2.  Mengambil parameter dan header yang diperlukan.
3.  Memvalidasi input.
4.  Mengembalikan status `201 Created` beserta data JSON.

**Target:** mampu menangani request dan response secara idiomatis
menggunakan Axum.

------------------------------------------------------------------------

# Fase 4 --- State dan Dependency Sharing

**Tujuan:** mengelola dependency yang digunakan oleh banyak handler.

### Materi

-   [ ] Memahami konsep application state.
-   [ ] Menggunakan `State` dan `with_state()`.
-   [ ] Membuat struct `AppState`.
-   [ ] Menyimpan konfigurasi aplikasi di dalam state.
-   [ ] Membagikan koneksi atau connection pool database.
-   [ ] Membagikan service antar-handler.
-   [ ] Memahami kebutuhan `Clone`, `Send`, dan `Sync` pada state.
-   [ ] Menggunakan `Arc` bila memang diperlukan.
-   [ ] Memisahkan state berdasarkan tanggung jawab.
-   [ ] Menghindari global mutable state yang tidak diperlukan.
-   [ ] Mengelola inisialisasi dependency saat aplikasi mulai berjalan.

### Praktik

Buat `AppState` yang berisi:

-   Konfigurasi aplikasi.
-   Database connection pool.
-   Service pengguna.
-   Service produk.

Gunakan state tersebut dari beberapa router dan handler.

**Target:** dapat membangun aplikasi Axum dengan dependency yang
dibagikan secara aman.

------------------------------------------------------------------------

# Fase 5 --- Error Handling dan Validasi

**Tujuan:** menghasilkan error yang konsisten dan mudah dipahami client
API.

### Materi

-   [ ] Memahami error pada handler Axum.
-   [ ] Menggunakan `Result` sebagai return type handler.
-   [ ] Memahami hubungan error domain dan HTTP response.
-   [ ] Membuat enum error aplikasi.
-   [ ] Mengimplementasikan `IntoResponse` untuk error aplikasi.
-   [ ] Memetakan error menjadi status HTTP yang tepat.
-   [ ] Membuat format error JSON yang konsisten.
-   [ ] Memisahkan error validasi, autentikasi, otorisasi, dan internal.
-   [ ] Menggunakan crate validasi seperti `validator` bila sesuai.
-   [ ] Melakukan validasi request secara terstruktur.
-   [ ] Menghindari kebocoran detail internal pada response production.
-   [ ] Mencatat detail error internal melalui logging.

### Contoh format error

``` json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["Email format is invalid"]
  }
}
```

### Praktik

Buat sistem error terpusat yang menangani:

-   Data tidak valid.
-   Resource tidak ditemukan.
-   Data duplikat.
-   Token tidak valid.
-   Akses ditolak.
-   Kesalahan database.
-   Kesalahan internal server.

**Target:** semua endpoint menggunakan pola error yang konsisten.

------------------------------------------------------------------------

# Fase 6 --- Middleware dan Ekosistem Tower

**Tujuan:** memahami middleware untuk kebutuhan yang berlaku lintas
endpoint.

### Materi

-   [ ] Memahami konsep middleware.
-   [ ] Memahami hubungan Axum dengan Tower.
-   [ ] Menggunakan `layer()`.
-   [ ] Mengenal `tower::Service` secara konseptual.
-   [ ] Menggunakan `tower-http`.
-   [ ] Mengatur CORS menggunakan `CorsLayer`.
-   [ ] Mengatur HTTP tracing menggunakan `TraceLayer`.
-   [ ] Mengatur compression bila dibutuhkan.
-   [ ] Mengatur request timeout.
-   [ ] Mengatur limit ukuran request body.
-   [ ] Mengatur request ID.
-   [ ] Membuat middleware khusus.
-   [ ] Memahami perbedaan middleware global dan per-route.
-   [ ] Memahami urutan penerapan layer.
-   [ ] Menguji efek middleware terhadap request dan response.

### Praktik

Tambahkan middleware untuk:

-   Logging request dan response.
-   CORS.
-   Request ID.
-   Timeout.
-   Pembatasan ukuran body.

**Target:** dapat menerapkan middleware tanpa mencampuradukkan tanggung
jawabnya dengan handler.

------------------------------------------------------------------------

# Fase 7 --- Membangun REST API dan Integrasi Database

**Tujuan:** menggabungkan kemampuan Axum menjadi API yang terhubung ke
database.

> Fokus bagian ini adalah integrasi Axum. Pelajari API crate database
> yang dipilih sesuai dokumentasinya.

### Materi

-   [ ] Memahami pola async database access dari handler.
-   [ ] Memilih library database, misalnya SQLx atau SeaORM.
-   [ ] Membuat database connection pool saat startup.
-   [ ] Menyimpan pool di `AppState`.
-   [ ] Menggunakan query database secara asynchronous.
-   [ ] Memahami parameterized query.
-   [ ] Menghindari SQL injection.
-   [ ] Mengelola transaksi.
-   [ ] Memahami mapping row ke struct model.
-   [ ] Memisahkan model database dan DTO API.
-   [ ] Membuat pagination.
-   [ ] Membuat filtering dan sorting.
-   [ ] Mengelola relasi data.
-   [ ] Menangani unique constraint dan foreign key error.
-   [ ] Mengatur timeout dan pool connection.
-   [ ] Memahami migrasi database.
-   [ ] Mengelola konfigurasi koneksi melalui environment variable.

### Praktik: API Manajemen Produk

Buat endpoint:

``` text
GET     /api/v1/products
GET     /api/v1/products/{id}
POST    /api/v1/products
PUT     /api/v1/products/{id}
PATCH   /api/v1/products/{id}
DELETE  /api/v1/products/{id}
```

Tambahkan fitur:

-   Pagination.
-   Pencarian berdasarkan nama.
-   Filter kategori.
-   Sorting harga.
-   Validasi input.
-   Transaksi untuk operasi yang membutuhkan atomicity.

**Target:** mampu membangun REST API CRUD yang benar-benar menggunakan
database.

------------------------------------------------------------------------

# Fase 8 --- Authentication dan Authorization

**Tujuan:** mengamankan endpoint API menggunakan mekanisme autentikasi
dan otorisasi.

### Materi

-   [ ] Memahami perbedaan authentication dan authorization.
-   [ ] Memahami alur login dan logout.
-   [ ] Memahami penggunaan password hashing.
-   [ ] Menggunakan Argon2 atau algoritma hashing password yang sesuai.
-   [ ] Memahami konsep JWT.
-   [ ] Membuat access token.
-   [ ] Memvalidasi signature dan expiry token.
-   [ ] Mengambil token dari header `Authorization`.
-   [ ] Membuat extractor atau middleware autentikasi.
-   [ ] Menyimpan informasi user yang sudah terautentikasi pada request
    context/state sesuai pola Axum.
-   [ ] Menerapkan role-based access control (RBAC).
-   [ ] Menerapkan permission berdasarkan resource.
-   [ ] Mengamankan endpoint tertentu.
-   [ ] Memahami refresh token dan pencabutan token.
-   [ ] Menghindari penyimpanan secret di source code.
-   [ ] Mengatur CORS dan cookie dengan benar bila menggunakan
    autentikasi berbasis cookie.
-   [ ] Memahami CSRF bila menggunakan cookie untuk autentikasi.

### Praktik

Buat modul autentikasi:

``` text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

Buat endpoint admin yang hanya dapat diakses oleh user dengan role
tertentu.

**Target:** dapat menerapkan autentikasi dan otorisasi secara konsisten
pada aplikasi Axum.

------------------------------------------------------------------------

# Fase 9 --- Testing dan Dokumentasi API

**Tujuan:** memastikan endpoint dapat diuji dan kontrak API mudah
dipahami.

## 9.1 Testing

-   [ ] Memahami unit test pada handler dan service.
-   [ ] Menggunakan integration test.
-   [ ] Menguji router tanpa harus menjalankan server TCP sungguhan.
-   [ ] Membuat request test menggunakan `tower::ServiceExt`.
-   [ ] Memeriksa status code dan response body.
-   [ ] Menguji extractor dan validasi.
-   [ ] Menguji error response.
-   [ ] Menguji middleware.
-   [ ] Menguji autentikasi dan authorization.
-   [ ] Menggunakan database test terpisah.
-   [ ] Mengelola data fixture dan cleanup.
-   [ ] Menguji alur end-to-end yang penting.

## 9.2 Dokumentasi

-   [ ] Memahami OpenAPI.
-   [ ] Mengenal `utoipa` atau alternatif dokumentasi OpenAPI.
-   [ ] Mendokumentasikan request dan response schema.
-   [ ] Mendokumentasikan status code.
-   [ ] Mendokumentasikan authentication scheme.
-   [ ] Menyediakan Swagger UI atau Scalar bila sesuai.
-   [ ] Menjaga dokumentasi tetap sesuai dengan implementasi.

### Praktik

Buat test untuk seluruh endpoint produk dan autentikasi. Sediakan
dokumentasi OpenAPI yang dapat dibuka melalui browser.

**Target:** API memiliki test yang bermakna dan dokumentasi yang dapat
digunakan developer lain.

------------------------------------------------------------------------

# Fase 10 --- Arsitektur Aplikasi Axum

**Tujuan:** menyusun aplikasi besar agar mudah dirawat dan dikembangkan.

### Materi

-   [ ] Memahami pemisahan layer aplikasi.
-   [ ] Memisahkan route, handler, service, repository, model, dan DTO.
-   [ ] Memahami tanggung jawab handler agar tidak terlalu gemuk.
-   [ ] Memindahkan business logic ke service.
-   [ ] Memisahkan akses database ke repository bila pola tersebut
    dibutuhkan.
-   [ ] Mengelompokkan modul berdasarkan domain/fitur.
-   [ ] Mengelola dependency antar-modul.
-   [ ] Memahami dependency injection melalui state dan konstruksi
    aplikasi.
-   [ ] Membuat router per modul.
-   [ ] Membuat versi API, misalnya `/api/v1`.
-   [ ] Memahami graceful shutdown.
-   [ ] Mengelola konfigurasi untuk development, testing, dan
    production.
-   [ ] Memahami kapan perlu workspace Cargo dan beberapa crate.
-   [ ] Menghindari abstraksi berlebihan.

### Contoh struktur proyek

``` text
src/
├── main.rs
├── lib.rs
├── config/
│   └── mod.rs
├── app/
│   ├── mod.rs
│   └── state.rs
├── routes/
│   ├── mod.rs
│   ├── auth.rs
│   └── product.rs
├── handlers/
│   ├── mod.rs
│   ├── auth.rs
│   └── product.rs
├── services/
│   ├── mod.rs
│   ├── auth.rs
│   └── product.rs
├── repositories/
│   ├── mod.rs
│   └── product.rs
├── models/
│   ├── mod.rs
│   └── product.rs
├── dto/
│   ├── mod.rs
│   └── product.rs
├── middleware/
│   └── mod.rs
└── errors/
    └── mod.rs
```

Struktur ini hanya contoh. Sesuaikan dengan ukuran aplikasi dan
kompleksitas domain.

### Praktik

Refactor API produk dan autentikasi dari fase sebelumnya ke struktur
modular. Pastikan handler hanya menangani HTTP concern dan business
logic berada pada layer yang tepat.

**Target:** mampu merancang aplikasi Axum yang modular tanpa membuat
abstraksi yang tidak diperlukan.

------------------------------------------------------------------------

# Fase 11 --- Performa, Keamanan, dan Production

**Tujuan:** menyiapkan aplikasi Axum agar dapat dijalankan pada
lingkungan production.

## 11.1 Performa

-   [ ] Memahami concurrency pada Tokio.
-   [ ] Memahami perbedaan concurrency dan parallelism.
-   [ ] Menghindari operasi blocking di async handler.
-   [ ] Menggunakan `spawn_blocking` untuk pekerjaan blocking yang
    sesuai.
-   [ ] Mengelola connection pool database.
-   [ ] Mengatur timeout request dan query.
-   [ ] Mengatur pagination untuk dataset besar.
-   [ ] Menghindari query database berulang yang tidak perlu.
-   [ ] Memahami streaming response untuk kebutuhan tertentu.
-   [ ] Melakukan load testing dan profiling.

## 11.2 Keamanan

-   [ ] Membatasi ukuran request body.
-   [ ] Memvalidasi seluruh input dari client.
-   [ ] Menggunakan parameterized query.
-   [ ] Mengatur CORS berdasarkan origin yang diizinkan.
-   [ ] Menyimpan secret di secret manager atau environment yang aman.
-   [ ] Menghindari informasi sensitif pada error response.
-   [ ] Mengatur rate limiting.
-   [ ] Mengatur security header yang relevan.
-   [ ] Menggunakan HTTPS melalui reverse proxy atau terminasi TLS yang
    tepat.
-   [ ] Memperbarui dependency dan memeriksa advisori keamanan.
-   [ ] Menghindari log token, password, dan data sensitif.

## 11.3 Observability

-   [ ] Menggunakan `tracing` dan `tracing-subscriber`.
-   [ ] Mengatur log level.
-   [ ] Menggunakan structured logging.
-   [ ] Menambahkan request ID atau trace ID.
-   [ ] Mencatat latency dan status request.
-   [ ] Memahami metrics dan health check.
-   [ ] Mengenal distributed tracing bila aplikasi terdiri dari beberapa
    service.

## 11.4 Deployment

-   [ ] Membuat build release.
-   [ ] Mengatur konfigurasi production.
-   [ ] Membuat Dockerfile multi-stage.
-   [ ] Menjalankan aplikasi dalam container.
-   [ ] Menggunakan reverse proxy seperti Nginx atau HAProxy bila
    diperlukan.
-   [ ] Mengatur health check container.
-   [ ] Mengatur graceful shutdown.
-   [ ] Menjalankan migrasi database dengan aman.
-   [ ] Mengatur restart policy.
-   [ ] Menyiapkan CI/CD.
-   [ ] Memantau log dan performa aplikasi setelah deployment.

### Praktik

Jalankan API menggunakan container, database terpisah, dan reverse
proxy. Tambahkan health check, tracing, rate limiting, serta konfigurasi
production.

**Target:** aplikasi dapat di-deploy dan memiliki dasar operasional yang
layak untuk production.

------------------------------------------------------------------------

# Fase 12 --- Proyek Akhir: REST API Manajemen Perusahaan

**Tujuan:** menggabungkan seluruh materi menjadi satu aplikasi Axum yang
utuh.

## Fitur

### Authentication

-   [ ] Register.
-   [ ] Login.
-   [ ] Refresh token.
-   [ ] Logout.
-   [ ] Profile pengguna.
-   [ ] Role dan permission.

### Manajemen Pengguna

-   [ ] CRUD pengguna.
-   [ ] Pagination.
-   [ ] Pencarian pengguna.
-   [ ] Filter berdasarkan status.
-   [ ] Validasi data.

### Manajemen Produk

-   [ ] CRUD produk.
-   [ ] Kategori produk.
-   [ ] Filter dan sorting.
-   [ ] Pagination.
-   [ ] Validasi stok dan harga.

### Infrastruktur API

-   [ ] Router modular.
-   [ ] Application state.
-   [ ] Database connection pool.
-   [ ] Error handling terpusat.
-   [ ] Middleware logging.
-   [ ] CORS.
-   [ ] Request ID.
-   [ ] Rate limiting.
-   [ ] OpenAPI documentation.
-   [ ] Unit dan integration test.
-   [ ] Docker deployment.
-   [ ] Graceful shutdown.
-   [ ] Health check dan observability.

### Kriteria Kelulusan

-   [ ] Semua endpoint memiliki HTTP method dan status code yang tepat.
-   [ ] Request divalidasi sebelum diproses.
-   [ ] Error response konsisten.
-   [ ] Endpoint privat dilindungi autentikasi.
-   [ ] Authorization diperiksa pada operasi yang relevan.
-   [ ] Query database aman dan efisien.
-   [ ] Test mencakup alur utama dan kasus error.
-   [ ] Dokumentasi API dapat digunakan.
-   [ ] Aplikasi dapat dijalankan melalui container.
-   [ ] Log dan health check tersedia.

------------------------------------------------------------------------

# Referensi Belajar

Gunakan dokumentasi resmi dan referensi berikut sebagai sumber utama.
Periksa dokumentasi versi dependency yang digunakan di proyek.

1.  [Axum Documentation](https://docs.rs/axum/latest/axum/)
2.  [Axum Repository](https://github.com/tokio-rs/axum)
3.  [Tokio Documentation](https://docs.rs/tokio/latest/tokio/)
4.  [Tower Documentation](https://docs.rs/tower/latest/tower/)
5.  [tower-http
    Documentation](https://docs.rs/tower-http/latest/tower_http/)
6.  [Hyper Documentation](https://docs.rs/hyper/latest/hyper/)
7.  [Tracing Documentation](https://docs.rs/tracing/latest/tracing/)
8.  [SQLx Documentation](https://docs.rs/sqlx/latest/sqlx/)
9.  [Utoipa Documentation](https://docs.rs/utoipa/latest/utoipa/)
10. [Rust API Guidelines](https://rust-lang.github.io/api-guidelines/)

## Dependency yang Umum Digunakan

Daftar ini adalah referensi ekosistem, bukan daftar dependency wajib.
Pilih sesuai kebutuhan dan pastikan kompatibilitas versinya.

  Kebutuhan                Pilihan
  ------------------------ --------------------------------------------------
  Web framework            `axum`
  Async runtime            `tokio`
  Middleware dan service   `tower`
  HTTP middleware          `tower-http`
  Serialization JSON       `serde`, `serde_json`
  Database SQL             `sqlx` atau `sea-orm`
  Validasi                 `validator`
  Error handling           `thiserror`, `anyhow`
  Logging/tracing          `tracing`, `tracing-subscriber`
  Environment config       `dotenvy`, `config`
  JWT                      `jsonwebtoken` atau library JWT yang terpelihara
  Password hashing         `argon2`
  OpenAPI                  `utoipa`
  Testing HTTP service     `tower` (`ServiceExt`)
  API testing manual       `curl`, HTTPie, Postman, atau Bruno

------------------------------------------------------------------------

# Checklist Penguasaan Axum

Gunakan checklist berikut untuk menilai kemampuan secara bertahap.

## Beginner

-   [ ] Dapat membuat server Axum.
-   [ ] Dapat membuat route dan handler.
-   [ ] Dapat menggunakan path, query, dan JSON extractor.
-   [ ] Dapat mengembalikan response JSON dan status code.
-   [ ] Dapat menggunakan application state.

## Intermediate

-   [ ] Dapat membuat REST API CRUD.
-   [ ] Dapat mengintegrasikan database secara asynchronous.
-   [ ] Dapat membuat error handling terpusat.
-   [ ] Dapat membuat middleware.
-   [ ] Dapat menerapkan authentication dan authorization.
-   [ ] Dapat membuat integration test.
-   [ ] Dapat membuat dokumentasi OpenAPI.

## Advanced

-   [ ] Dapat merancang struktur aplikasi modular.
-   [ ] Memahami integrasi Axum dengan Tower.
-   [ ] Dapat mengelola concurrency dan operasi blocking.
-   [ ] Dapat mengoptimalkan query dan connection pool.
-   [ ] Dapat menerapkan observability dan rate limiting.
-   [ ] Dapat melakukan deployment dengan container.
-   [ ] Dapat melakukan graceful shutdown.
-   [ ] Dapat menganalisis bottleneck dan meningkatkan performa.

## Expert

-   [ ] Mampu merancang arsitektur API berskala besar.
-   [ ] Mampu membuat middleware atau extractor khusus untuk kebutuhan
    aplikasi.
-   [ ] Memahami batas abstraksi Axum, Tower, Hyper, dan Tokio.
-   [ ] Mampu mengevaluasi trade-off desain dan performa.
-   [ ] Mampu menjaga keamanan, kompatibilitas, dan maintainability
    aplikasi dalam jangka panjang.

------------------------------------------------------------------------

## Saran Urutan Pengerjaan

Jangan langsung memulai dari authentication atau deployment. Kuasai alur
request-response Axum terlebih dahulu, kemudian lanjutkan ke state,
error handling, middleware, dan database. Setelah API CRUD stabil,
tambahkan keamanan, testing, dokumentasi, arsitektur, dan deployment.

**Prinsip utama:** fokus memahami bagaimana Axum mengelola router,
handler, extractor, response, state, dan middleware. Konsep Rust dasar
diasumsikan sudah dikuasai sehingga waktu belajar dapat dipusatkan pada
pola kerja dan ekosistem Axum.
