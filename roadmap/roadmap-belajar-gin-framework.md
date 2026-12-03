# Roadmap Belajar Go Gin Framework: 0 sampai Mahir

> Fokus: **Gin Web Framework**\
> Prasyarat: sudah memahami dasar bahasa Go. Roadmap ini tidak mengulang
> sintaks dasar Go, OOP-style patterns, atau dasar HTTP secara
> mendalam.\
> Tujuan akhir: mampu merancang, membangun, menguji, dan menyiapkan REST
> API menggunakan Gin dengan struktur yang maintainable.

------------------------------------------------------------------------

## Cara Menggunakan Roadmap

-   Pelajari materi secara berurutan.
-   Selesaikan latihan setiap tahap sebelum lanjut.
-   Gunakan dokumentasi resmi Gin sebagai referensi utama:
    https://gin-gonic.com/
-   Simpan kode latihan dalam satu repository, misalnya `gin-learning`.
-   Gunakan Git sejak awal dan tulis README untuk setiap proyek.

## Tahap 1 --- Pengenalan Gin dan HTTP Server

### Materi

-   Apa itu Gin dan kapan digunakan
-   Perbedaan Gin dengan `net/http`
-   Instalasi Gin melalui Go modules
-   Membuat instance Gin:
    -   `gin.Default()`
    -   `gin.New()`
-   Menjalankan HTTP server dengan `Run()`
-   Gin Engine dan `gin.Context`
-   Handler function
-   Response sederhana:
    -   `c.String()`
    -   `c.JSON()`
    -   `c.Data()`
    -   `c.Status()`
-   HTTP status code yang umum digunakan

### Praktik

-   Buat server Gin sederhana.
-   Buat endpoint `GET /` yang mengembalikan pesan.
-   Buat endpoint `GET /health` untuk health check.
-   Buat endpoint yang mengembalikan JSON.

### Target

-   [ ] Memahami lifecycle dasar server Gin.
-   [ ] Dapat membuat handler dan mengirim response.
-   [ ] Memahami peran `gin.Context`.

------------------------------------------------------------------------

## Tahap 2 --- Routing dan Parameter

### Materi

-   HTTP method routing: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`
-   Path parameter: `/:id`
-   Query string dan query parameter
-   Route grouping dengan `Group()`
-   Nested route groups
-   Route naming dan pengelompokan endpoint
-   Static file dan static directory
-   Redirect
-   `NoRoute()` dan `NoMethod()`
-   Route conflict dan urutan route

### Praktik

Buat route berikut:

``` go
GET    /api/v1/products
GET    /api/v1/products/:id
POST   /api/v1/products
PUT    /api/v1/products/:id
PATCH  /api/v1/products/:id
DELETE /api/v1/products/:id
```

Tambahkan group `/api/v1` dan group `/admin`.

### Target

-   [ ] Dapat merancang route yang konsisten.
-   [ ] Dapat membaca path dan query parameter.
-   [ ] Dapat menggunakan route group untuk versioning dan area
    aplikasi.

------------------------------------------------------------------------

## Tahap 3 --- Request Binding

### Materi

-   Peran binding pada `gin.Context`
-   `ShouldBind()`
-   `ShouldBindJSON()`
-   `ShouldBindQuery()`
-   `ShouldBindUri()`
-   `ShouldBindHeader()`
-   Binding form dan multipart
-   Tag `json`, `form`, `uri`, `header`
-   Menggunakan struct request/DTO
-   Perbedaan `Bind` dan `ShouldBind`
-   Binding error dan response error yang konsisten

### Praktik

-   Bind JSON untuk membuat produk.
-   Bind query untuk filter dan pagination.
-   Bind URI untuk mengambil ID.
-   Bind form untuk upload metadata.
-   Buat response validasi yang mudah dipahami client.

### Target

-   [ ] Dapat memetakan request ke struct.
-   [ ] Dapat memilih binding yang sesuai sumber data.
-   [ ] Tidak mengandalkan parsing manual untuk request umum.

------------------------------------------------------------------------

## Tahap 4 --- Validasi Request

### Materi

-   Validasi menggunakan tag pada struct
-   Tag `binding:"required"`
-   Validasi format, panjang, dan rentang
-   Validasi email, enum, dan nilai numerik
-   Custom validation
-   Registrasi validator pada validator yang digunakan Gin
-   Mengubah validation error menjadi response API
-   Memisahkan validasi format dari aturan bisnis

### Praktik

Buat validasi untuk: - Nama produk wajib diisi. - Harga harus lebih
besar dari nol. - Email harus valid. - Status hanya menerima nilai yang
diizinkan. - ID harus sesuai aturan aplikasi.

### Target

-   [ ] Request invalid ditolak dengan status yang sesuai.
-   [ ] Pesan error tidak membocorkan detail internal.
-   [ ] Validasi request dan business rule tidak tercampur.

------------------------------------------------------------------------

## Tahap 5 --- Middleware Gin

### Materi

-   Apa itu middleware dan middleware chain
-   Middleware global
-   Middleware pada route group
-   Middleware khusus route
-   `gin.Default()` dibandingkan `gin.New()`
-   Middleware bawaan:
    -   Logger
    -   Recovery
-   Membuat custom middleware
-   `c.Next()` dan `c.Abort()`
-   Menyimpan data request dengan `c.Set()` dan mengambilnya dengan
    `c.Get()`
-   Urutan eksekusi middleware
-   Middleware untuk:
    -   Request ID
    -   Logging
    -   Authentication
    -   Authorization
    -   CORS
    -   Rate limiting

### Praktik

-   Buat middleware request ID.
-   Buat middleware untuk mencatat durasi request.
-   Buat middleware API key sederhana.
-   Terapkan middleware auth hanya pada group `/admin`.

### Target

-   [ ] Memahami alur middleware sebelum dan sesudah handler.
-   [ ] Dapat menghentikan request melalui `Abort`.
-   [ ] Dapat membatasi middleware sesuai route.

------------------------------------------------------------------------

## Tahap 6 --- Struktur Aplikasi Gin

### Materi

-   Memisahkan handler dari business logic
-   Struktur package dan folder
-   Router setup terpisah
-   Handler, service, repository
-   Dependency injection sederhana melalui constructor
-   DTO request dan response
-   Model domain dan model database
-   Interface untuk dependency
-   Konfigurasi aplikasi
-   Menghindari handler yang terlalu besar

### Contoh struktur

``` text
gin-app/
├── cmd/
│   └── api/
│       └── main.go
├── internal/
│   ├── config/
│   ├── handler/
│   ├── middleware/
│   ├── service/
│   ├── repository/
│   ├── dto/
│   └── router/
├── migrations/
├── tests/
├── .env.example
├── go.mod
└── README.md
```

### Praktik

-   Refactor proyek produk menjadi handler-service-repository.
-   Pisahkan router dari `main.go`.
-   Inject service ke handler melalui constructor.

### Target

-   [ ] Handler fokus pada HTTP request/response.
-   [ ] Business logic dapat diuji tanpa menjalankan server.
-   [ ] Dependency tidak dibuat sembarangan di dalam handler.

------------------------------------------------------------------------

## Tahap 7 --- Error Handling dan Response API

### Materi

-   Menentukan format response API
-   HTTP status code yang tepat
-   Error response terstruktur
-   Error bisnis dan error teknis
-   Centralized error handling
-   Error wrapping dan pemeriksaan error Go
-   Menghindari response error yang berbeda-beda
-   Logging error tanpa mengirim stack trace ke client

### Praktik

Buat format response yang konsisten, misalnya:

``` json
{
  "success": false,
  "message": "Product not found",
  "data": null
}
```

Implementasikan: - Not found - Validation error - Unauthorized -
Forbidden - Internal server error

### Target

-   [ ] API memiliki pola error yang konsisten.
-   [ ] Status code sesuai kondisi.
-   [ ] Detail internal hanya dicatat pada log server.

------------------------------------------------------------------------

## Tahap 8 --- Authentication dan Authorization

### Materi

-   Authentication vs authorization
-   Middleware autentikasi
-   JWT pada aplikasi Gin
-   Membaca token dari Authorization header
-   Validasi signature dan expiry
-   Menyimpan user claims pada context
-   Role-based access control (RBAC)
-   Refresh token secara konseptual
-   Password hashing dan integrasi dengan service
-   Proteksi endpoint berdasarkan role

### Praktik

-   Buat endpoint login.
-   Buat middleware JWT.
-   Buat endpoint `/profile` yang memerlukan login.
-   Buat group `/admin` khusus role admin.

### Target

-   [ ] Dapat mengamankan endpoint.
-   [ ] Dapat membaca identitas user dari context.
-   [ ] Dapat membedakan user terautentikasi dan user berizin.

> Jangan menyimpan password dalam bentuk plaintext. Gunakan hashing
> password yang sesuai, bukan enkripsi reversible.

------------------------------------------------------------------------

## Tahap 9 --- Database dan CRUD API

### Materi

-   Menghubungkan Gin dengan database
-   Penggunaan database/sql atau ORM
-   Repository pattern
-   Connection pool
-   Context untuk operasi database
-   Timeout dan cancellation
-   Transaction
-   Pagination, sorting, dan filtering
-   Menghindari N+1 query
-   Migrasi schema
-   Menangani database error

### Praktik

Bangun CRUD API produk dengan database: - Create product - List product
dengan pagination - Filter berdasarkan status - Detail product - Update
product - Delete product - Transaction untuk operasi multi-step

### Target

-   [ ] API CRUD berjalan dengan database.
-   [ ] Query memiliki batas waktu dan parameter yang aman.
-   [ ] Handler tidak berisi query database langsung.

------------------------------------------------------------------------

## Tahap 10 --- Upload File dan Multipart

### Materi

-   `FormFile()`
-   `MultipartForm`
-   Membatasi ukuran upload
-   Validasi ekstensi dan MIME type
-   Menyimpan file lokal atau object storage
-   Nama file aman
-   Menangani file yang gagal disimpan
-   Download file
-   Static file serving
-   Risiko path traversal

### Praktik

-   Buat endpoint upload foto produk.
-   Validasi tipe dan ukuran file.
-   Simpan metadata file ke database.
-   Buat endpoint download file.

### Target

-   [ ] Dapat menangani upload secara aman.
-   [ ] File tidak disimpan menggunakan nama asli tanpa validasi.
-   [ ] Ukuran upload dibatasi.

------------------------------------------------------------------------

## Tahap 11 --- Testing Gin

### Materi

-   Unit test handler
-   `httptest`
-   `gin.SetMode(gin.TestMode)`
-   Membuat router untuk test
-   Testing request dan response
-   Testing middleware
-   Mock service/repository
-   Table-driven tests
-   Integration test dengan database
-   Test error dan edge cases
-   Coverage dan test organization

### Praktik

Test: - Endpoint health - CRUD product - Request validation -
Authentication middleware - Unauthorized dan forbidden - Pagination -
Database error

### Target

-   [ ] Handler dapat diuji tanpa membuka port nyata.
-   [ ] Test mencakup success dan failure path.
-   [ ] Dependency dapat diganti dengan mock/fake.

------------------------------------------------------------------------

## Tahap 12 --- Fitur Gin Lanjutan

### Materi

-   Custom JSON rendering
-   Content negotiation
-   Response streaming
-   Server-Sent Events (SSE)
-   WebSocket dengan library pendukung
-   Graceful shutdown
-   Custom `http.Server`
-   TLS dan HTTPS
-   Trusted proxies
-   Binding dan rendering lanjutan
-   Menggunakan `Context` dengan benar
-   Membatasi penggunaan context setelah request selesai

### Praktik

-   Buat endpoint SSE untuk notifikasi sederhana.
-   Buat server dengan graceful shutdown.
-   Konfigurasi read/write/idle timeout.
-   Uji request yang dibatalkan client.

### Target

-   [ ] Memahami fitur Gin yang berhubungan dengan kebutuhan HTTP
    lanjutan.
-   [ ] Dapat mengelola shutdown server dengan benar.
-   [ ] Memahami batas lifecycle request context.

------------------------------------------------------------------------

## Tahap 13 --- Security dan Production Readiness

### Materi

-   CORS yang benar
-   Trusted proxy configuration
-   Rate limiting
-   Request size limit
-   Timeout server
-   Security headers
-   SQL injection prevention
-   Validasi input dan output
-   Secrets melalui environment/configuration
-   Logging terstruktur
-   Redaksi token dan data sensitif pada log
-   Health check dan readiness check
-   Graceful shutdown
-   Konfigurasi production
-   Docker container untuk Gin
-   Reverse proxy di depan Gin

### Praktik

-   Tambahkan CORS sesuai origin yang diizinkan.
-   Tambahkan rate limit untuk endpoint login.
-   Tambahkan timeout server.
-   Buat endpoint health/readiness.
-   Jalankan API melalui container dan reverse proxy.

### Target

-   [ ] API memiliki konfigurasi aman untuk production.
-   [ ] Server dapat shutdown tanpa memutus request aktif secara
    mendadak.
-   [ ] Log dan health check membantu observability.

------------------------------------------------------------------------

## Tahap 14 --- Observability dan Performance

### Materi

-   Structured logging
-   Request ID dan correlation ID
-   Metrics HTTP
-   Prometheus integration
-   Distributed tracing secara konsep
-   Profiling dengan pprof
-   Benchmark handler dan service
-   Load testing
-   Analisis latency dan throughput
-   Optimasi setelah pengukuran
-   Penggunaan connection pool yang tepat

### Praktik

-   Catat latency setiap request.
-   Expose metrics endpoint.
-   Jalankan load test menggunakan k6.
-   Identifikasi endpoint paling lambat.
-   Optimasi berdasarkan hasil profiling.

### Target

-   [ ] Dapat mengukur performa API.
-   [ ] Dapat menemukan bottleneck.
-   [ ] Tidak melakukan optimasi berdasarkan asumsi saja.

------------------------------------------------------------------------

## Tahap 15 --- Proyek Akhir

### Proyek: REST API Manajemen Produk dan Pengguna

Bangun API menggunakan Gin dengan fitur:

#### Authentication

-   [ ] Register
-   [ ] Login
-   [ ] JWT authentication
-   [ ] Role admin dan user
-   [ ] Protected routes

#### Product

-   [ ] CRUD produk
-   [ ] Pagination
-   [ ] Filtering dan sorting
-   [ ] Upload gambar
-   [ ] Validasi request

#### Arsitektur

-   [ ] Router terpisah
-   [ ] Handler-service-repository
-   [ ] DTO request/response
-   [ ] Dependency injection sederhana
-   [ ] Error response konsisten

#### Kualitas

-   [ ] Unit test
-   [ ] Integration test
-   [ ] Middleware logging
-   [ ] Request ID
-   [ ] Rate limiting
-   [ ] Graceful shutdown

#### Deployment

-   [ ] Dockerfile
-   [ ] Environment configuration
-   [ ] Health check
-   [ ] Reverse proxy
-   [ ] README dan dokumentasi endpoint

------------------------------------------------------------------------

## Checklist Kompetensi Akhir

-   [ ] Memahami struktur aplikasi Gin.
-   [ ] Dapat merancang routing dan route group.
-   [ ] Dapat melakukan request binding dan validasi.
-   [ ] Dapat membuat middleware sendiri.
-   [ ] Dapat membuat authentication dan authorization.
-   [ ] Dapat membangun CRUD API dengan database.
-   [ ] Dapat menangani upload file.
-   [ ] Dapat menulis unit dan integration test.
-   [ ] Dapat menerapkan security dasar.
-   [ ] Dapat mengukur dan meningkatkan performa.
-   [ ] Dapat menjalankan Gin API di environment production.

## Referensi

-   Gin official documentation: https://gin-gonic.com/
-   Gin GitHub repository: https://github.com/gin-gonic/gin
-   Go `net/http`: https://pkg.go.dev/net/http
-   Go `httptest`: https://pkg.go.dev/net/http/httptest
-   Go testing: https://pkg.go.dev/testing
