# 🧪 gin-api — REST API Produk & Pengguna dengan Go Gin

Proyek contoh nyata untuk [bab materi Gin](../../materi/gin/README.md) — REST API
produksi dengan **Gin Web Framework**, autentikasi JWT, otorisasi berbasis peran,
database MariaDB, upload gambar, unit & integration test, serta deployment lewat **Podman**.

> ⚠️ **Ini lab belajar, bukan produksi.** Secret memakai nilai default, rate limit longgar,
> dan tanpa HTTPS — jangan dipakai apa adanya di server sungguhan.

## Fitur

- **Gin Web Framework** — routing, binding, validasi, middleware, graceful shutdown
- **Authentication** register/login dengan hash password **bcrypt**
- **JWT (HS256)** untuk sesi stateless
- **Authorization** berbasis peran: `admin` (CRUD + upload) vs `user` (baca)
- **CRUD produk** dengan pagination, filtering, sorting, dan pencarian
- **Upload gambar** dengan validasi ekstensi + MIME + ukuran dan nama file acak
- **Arsitektur modular/layered**: handler → service → repository → database
- **Response API konsisten** (`success/message/data/meta/errors`)
- **Middleware**: RequestID, logging, CORS, rate limit, auth, RBAC
- **Unit test** (mock repository/service, table-style, `httptest`)
- **Integration test** (build tag `integration`, butuh MariaDB)
- **Deployment Podman**: `compose.yaml` (app + MariaDB + seed + Nginx reverse proxy)

## Struktur Proyek

```
gin-api/
├── cmd/
│   ├── api/main.go            # titik masuk server (wire-up + graceful shutdown)
│   └── seed/main.go           # menanam akun admin untuk development
├── internal/
│   ├── config/                # baca konfigurasi dari env / .env
│   ├── database/              # koneksi & connection pool MariaDB
│   ├── model/                 # entitas User, Product
│   ├── dto/                   # request/response DTO + validasi kustom
│   ├── apperr/                # error sentinel tingkat aplikasi
│   ├── response/              # response & error mapping yang konsisten
│   ├── repository/            # akses data (interface + implementasi MariaDB)
│   ├── service/               # logika bisnis (auth JWT, produk)
│   ├── handler/               # lapisan HTTP (binding + encode response)
│   ├── middleware/            # RequestID, Logging, CORS, RateLimit, Auth, RBAC
│   ├── router/                # registrasi seluruh route
│   └── server/                # HTTP server + graceful shutdown
├── migrations/001_init.sql    # skema tabel users & products
├── nginx/reverse-proxy.conf   # Nginx reverse proxy (pelajaran 16)
├── tests/                     # integration test (build tag integration)
├── Dockerfile                 # multi-stage build
├── compose.yaml               # api + db + seed + proxy
├── .env.example
└── go.mod
```

## Prasyarat

- **Go 1.26+** (untuk menjalankan & test lokal)
- **Podman** (+ `podman compose`) untuk menjalankan seluruh stack

## Cara Menjalankan (Podman — disarankan)

```bash
cd examples/gin-api

# 1. Nyalakan seluruh stack: MariaDB + API + seed admin + Nginx proxy
podman compose up --build

# 2. Tunggu sampai sehat, lalu uji cepat
curl -s http://localhost:8080/health          # {"status":"ok"}
curl -s http://localhost:8080/ready           # {"status":"ready","database":"up"}
curl -s http://localhost:8081/health          # lewat Nginx reverse proxy
```

Akun admin dibuat otomatis oleh service `seed`: **admin / admin12345**.

### Hanya database (untuk menjalankan aplikasi di host)

```bash
podman compose up -d db
cp .env.example .env
go run ./cmd/seed     # tanam akun admin
go run ./cmd/api      # server di http://localhost:8080
```

## Troubleshooting

### `Error: statfs .../examples/gin-api/...: no such file or directory`

`podman compose up` gagal dengan pesan `statfs ... no such file atau directory` **walau file jelas ada**.

**Penyebab:** folder proyek berada di path yang tidak dibagikan ke VM Podman. Secara default `podman machine` membagikan `/Users`, `/private`, `/var/folders`, dan `/etc/containers` — drive eksternal di `/Volumes/...` biasanya tidak termasuk, jadi container tidak bisa melihat bind mount (`./migrations`, `./nginx/...`).

**Solusi cepat (disarankan):** jalankan dari folder bersama:

```bash
cp -R examples/gin-api ~/gin-api-lab
cd ~/gin-api-lab && podman compose up --build -d
```

**Solusi permanen:** buat ulang Podman machine sambil menambahkan path repo:

```bash
podman machine stop && podman machine rm   # HATI-HATI: menghapus semua container lama
podman machine init -v /Volumes/Asep:/Volumes/Asep
```

### Perubahan kode tidak terbawa saat `podman compose up -d`

`podman-compose` kadang tidak mendeteksi image hasil build ulang sehingga container tetap memakai image lama.

```bash
podman compose build api
podman compose up -d --force-recreate api
```

## Menjalankan Test

```bash
# Unit test (tanpa database — pakai mock)
go test ./... -v

# Integration test (butuh database ginapi_test)
podman compose up -d db
mysql -uroot -proot-local -e "CREATE DATABASE IF NOT EXISTS ginapi_test"
mysql -uroot -proot-local ginapi_test < migrations/001_init.sql
go test -tags=integration ./tests/ -v
```

## Daftar Endpoint

| Method | Path                                | Auth        | Keterangan                        |
|--------|-------------------------------------|-------------|-----------------------------------|
| GET    | `/`                                 | publik      | Halo dari API                     |
| GET    | `/health`                           | publik      | Health check (proses hidup)       |
| GET    | `/ready`                            | publik      | Readiness check (database OK)     |
| POST   | `/api/v1/auth/register`             | publik      | Daftar akun baru (peran user)     |
| POST   | `/api/v1/auth/login`                | publik + rate limit | Login, mengembalikan JWT |
| GET    | `/api/v1/auth/me`                   | token       | Klaim user dari token             |
| GET    | `/api/v1/profile`                   | token       | Profil user setelah login         |
| GET    | `/api/v1/products`                  | publik      | Daftar produk (pagination/filter) |
| GET    | `/api/v1/products/:id`              | publik      | Detail produk                     |
| POST   | `/api/v1/admin/products`            | token admin | Tambah produk                     |
| PUT    | `/api/v1/admin/products/:id`        | token admin | Ubah produk                       |
| DELETE | `/api/v1/admin/products/:id`        | token admin | Hapus produk                      |
| POST   | `/api/v1/admin/products/:id/image`  | token admin | Upload gambar produk (multipart)  |
| GET    | `/uploads/:file`                    | publik      | Unduh gambar produk               |

### Query parameter `GET /api/v1/products`

| Param   | Nilai                       | Default | Keterangan            |
|---------|-----------------------------|---------|-----------------------|
| `page`  | ≥ 1                         | 1       | Nomor halaman         |
| `limit` | 1–100                       | 20      | Ukuran halaman        |
| `status`| `active` \| `inactive`      | semua   | Filter status         |
| `sort`  | `name` \| `price` \| `stock` \| `created_at` | `name` | Kolom urut |
| `order` | `asc` \| `desc`             | `asc`   | Arah urut             |
| `q`     | teks bebas                  | —       | Pencarian nama/deskripsi |

## Contoh Penggunaan (curl)

```bash
# Register
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"budi","email":"budi@mail.com","password":"rahasia123"}'

# Login → salin nilai token
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}'

# Tambah produk (butuh token admin)
curl -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop Gaming","description":"RTX 4060","price":15000000,"stock":3,"status":"active"}'

# Daftar produk + filter & urut
curl "http://localhost:8080/api/v1/products?page=1&limit=5&status=active&sort=price&order=desc"

# Upload gambar produk
curl -X POST http://localhost:8080/api/v1/admin/products/1/image \
  -H "Authorization: Bearer <TOKEN>" \
  -F "image=@foto.jpg"
```

## Pola Response API

Sukses:

```json
{ "success": true, "message": "produk dibuat", "data": { "id": 1 } }
```

Daftar (dengan pagination):

```json
{ "success": true, "message": "daftar produk", "data": [ ... ], "meta": { "page": 1, "limit": 20, "total": 42 } }
```

Gagal:

```json
{ "success": false, "message": "permintaan tidak valid", "errors": { "Price": "harus lebih besar dari 0" } }
```

## Keamanan

- Password di-hash dengan **bcrypt** (salt acak), tidak pernah disimpan/dikirim mentah.
- JWT ditandatangani HS256; token kedaluwarsa/salah secret/`alg` palsu ditolak.
- Pesan error login sengaja sama untuk username tak dikenal & password salah (anti user-enumeration).
- Query database selalu memakai **prepared statement** (`?`) → aman dari SQL injection.
- Upload membatasi ekstensi, MIME sungguhan (deteksi isi file), dan ukuran; nama file diganti acak → bebas path traversal.
- `JWT_SECRET` di lewat environment, jangan di-commit ke version control.
- Rate limit pada endpoint login untuk melawan brute force.

> **Catatan:** contoh ini untuk pembelajaran. Untuk produksi, tambahkan refresh token,
> HTTPS/TLS, monitoring, dan penanganan error yang lebih rinci.

## Materi pendukung

Panduan konsep, lab per tahap, dan kuis:
**[Bab: Gin dari 0 sampai Mahir](../../materi/gin/README.md)** — proyek ini dipakai
sebagai sample project sepanjang bab, dari [Pelajaran 1](../../materi/gin/01-pengenalan-gin.md)
sampai [Pelajaran 18 (Proyek Akhir)](../../materi/gin/18-proyek-akhir.md).
