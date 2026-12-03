# Pelajaran 18 — Proyek Akhir: Produk & Pengguna

> **Durasi:** ± 20 menit (baca + lab)
> **Prasyarat:** Pelajaran 1–17

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menyusun **seluruh bab** menjadi satu aplikasi utuh.
- Menjelaskan arsitektur **handler → service → repository** pada proyek nyata.
- Menjalankan, menguji, dan **mendeploy** aplikasi dengan Podman.
- Memverifikasi checklist **production readiness**.
- Menentukan langkah pengembangan berikutnya.

---

## Gambaran proyek

**`examples/gin-api/`** — REST API manajemen produk & pengguna yang memakai **semua** konsep dari Pelajaran 1–17:

| Aspek | Implementasi | Pelajaran |
|-------|--------------|-----------|
| Server & routing | `gin.New()` + route group `/api/v1`, `/api/v1/admin` | 1, 2 |
| Binding | JSON, query, URI, header, multipart | 3 |
| Validasi | Tag `binding` + validasi kustom `safe_text` | 4 |
| Middleware | RequestID, Logging, CORS, RateLimit, Auth, RBAC | 5, 6 |
| Arsitektur | handler → service → repository, DI via constructor | 7 |
| Response/error | `{success,message,data,meta,errors}` + `RespondError` | 8 |
| Auth | JWT HS256 + bcrypt + `/profile` | 9 |
| RBAC | `admin` vs `user`, group `/admin` | 10 |
| Database | MariaDB + `database/sql` + connection pool + context | 11 |
| CRUD | produk + pagination/filter/sort/search | 12 |
| Upload | `FormFile` + validasi MIME + nama acak | 13 |
| Testing | unit (mock, table-driven, httptest) + integration | 14 |
| Fitur lanjutan | graceful shutdown, SSE-ready | 15 |
| Security | CORS, trusted proxy, timeout, health, container non-root | 16 |
| Observability | request ID + structured log + health check | 17 |

---

## Peta struktur

```text
gin-api/
├── cmd/api/main.go           # wiring + graceful shutdown
├── cmd/seed/main.go          # tanam akun admin
├── internal/
│   ├── config/               # baca env / .env
│   ├── database/             # koneksi & pool MariaDB
│   ├── model/                # User, Product
│   ├── dto/                  # request DTO + validasi kustom
│   ├── apperr/               # error sentinel
│   ├── response/             # response & error mapping terpusat
│   ├── repository/           # akses data (interface + MySQL)
│   ├── service/              # logika bisnis (auth JWT, produk)
│   ├── handler/              # lapisan HTTP
│   ├── middleware/           # RequestID, Logging, CORS, RateLimit, Auth, RBAC
│   ├── router/               # registrasi seluruh route
│   └── server/               # HTTP server + graceful shutdown
├── migrations/001_init.sql   # skema users & products
├── nginx/reverse-proxy.conf  # reverse proxy (Pelajaran 16)
├── tests/                    # integration test (build tag integration)
├── Dockerfile                # multi-stage
├── compose.yaml              # db + api + seed + proxy
└── README.md                 # daftar endpoint + curl
```

---

## Endpoint lengkap

| Method | Path | Auth | Keterangan |
|--------|------|------|-----------|
| GET | `/` | publik | Halo dari API |
| GET | `/health` | publik | Proses hidup |
| GET | `/ready` | publik | Siap melayani (cek DB) |
| POST | `/api/v1/auth/register` | publik | Daftar akun |
| POST | `/api/v1/auth/login` | publik + rate limit | Login → JWT |
| GET | `/api/v1/auth/me` | token | Klaim user |
| GET | `/api/v1/profile` | token | Profil |
| GET | `/api/v1/products` | publik | Daftar + pagination/filter/sort |
| GET | `/api/v1/products/:id` | publik | Detail |
| POST | `/api/v1/admin/products` | token admin | Tambah |
| PUT | `/api/v1/admin/products/:id` | token admin | Ubah |
| DELETE | `/api/v1/admin/products/:id` | token admin | Hapus |
| POST | `/api/v1/admin/products/:id/image` | token admin | Upload gambar |
| GET | `/uploads/:file` | publik | Unduh gambar |

---

## Lab: jalankan proyek akhir

### 1. Nyalakan seluruh stack

```bash
cd examples/gin-api
podman compose up --build
```

> 💡 Bila proyek ada di path yang tidak dibagikan ke VM Podman (mis. drive eksternal), salin dulu ke `~/gin-api-lab` — lihat bagian Troubleshooting di [README proyek](../../examples/gin-api/README.md).

### 2. Verifikasi kesehatan

```bash
curl -s http://localhost:8080/health     # {"status":"ok"}
curl -s http://localhost:8080/ready      # {"status":"ready","database":"up"}
curl -s http://localhost:8081/health     # lewat Nginx proxy
```

### 3. Alur autentikasi lengkap

```bash
# Login admin (dibuat seed)
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# Profil
curl -s -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/v1/profile

# Register user biasa lalu login
curl -s -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"budi","email":"budi@mail.com","password":"rahasia123"}'
```

### 4. Alur CRUD lengkap

```bash
# Create (admin)
curl -s -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Laptop Gaming","description":"RTX 4060","price":15000000,"stock":3,"status":"active"}'

# List + pagination + filter + sort
curl -s "http://localhost:8080/api/v1/products?page=1&limit=5&status=active&sort=price&order=desc"

# Detail
curl -s http://localhost:8080/api/v1/products/1

# Update
curl -s -X PUT http://localhost:8080/api/v1/admin/products/1 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Laptop Gaming Pro","price":17000000,"stock":2,"status":"active"}'

# Delete -> 204
curl -s -o /dev/null -w "%{http_code}\n" -X DELETE \
  http://localhost:8080/api/v1/admin/products/2 -H "Authorization: Bearer $TOKEN"
```

### 5. Uji keamanan (wajib!)

```bash
# Validasi gagal -> 400 + errors
curl -s -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"X","price":-1,"stock":1,"status":"active"}'

# Tanpa token -> 401
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:8080/api/v1/admin/products

# User biasa -> 403
USER=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"budi","password":"rahasia123"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $USER" -H "Content-Type: application/json" \
  -d '{"name":"X","price":1,"stock":1,"status":"active"}'

# Route tak dikenal -> 404 terstruktur
curl -s http://localhost:8080/tidak-ada
```

### 6. Upload gambar

```bash
printf '\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82' > /tmp/foto.png

curl -s -X POST http://localhost:8080/api/v1/admin/products/1/image \
  -H "Authorization: Bearer $TOKEN" -F "image=@/tmp/foto.png"
```

### 7. Jalankan test

```bash
# Unit test (tanpa database)
go test ./... -v
go test ./... -cover

# Integration test (butuh MariaDB)
podman compose up -d db
podman exec gin-api_db_1 mariadb -uroot -proot-local -e "CREATE DATABASE IF NOT EXISTS ginapi_test"
podman exec gin-api_db_1 mariadb -uroot -proot-local ginapi_test < migrations/001_init.sql
go test -tags=integration ./tests/ -v
```

---

## Checklist akhir

Sebelum menyebut proyek "selesai", pastikan semuanya benar:

- [ ] `podman compose up --build` berjalan tanpa error
- [ ] `/health` dan `/ready` mengembalikan `200`
- [ ] Login admin & user biasa berfungsi
- [ ] CRUD produk lengkap (create → list → detail → update → delete)
- [ ] Validasi menolak input invalid dengan `400` + `errors`
- [ ] Tanpa token → `401`; user biasa → `403`; admin → `201`
- [ ] Upload gambar valid `200`, tipe salah `415`
- [ ] Rate limit login memunculkan `429`
- [ ] `X-Request-ID` muncul di setiap respons
- [ ] `go build`, `go vet`, `go test ./...` semua hijau
- [ ] Container berjalan sebagai **non-root**
- [ ] `JWT_SECRET` hanya dari environment, bukan di-commit

---

## Kesalahan umum saat menyusun proyek

- Menumpuk semua logika di `main.go` → sulit diuji & dirawat.
- Response berbeda-beda tiap endpoint → client bingung.
- Lupa menangani error → client dapat `200` saat seharusnya gagal.
- Test hanya success path → bug di jalur error lolos.
- Secret di-commit → bahaya keamanan nyata.
- Tidak ada graceful shutdown → request terputus saat deploy.

---

## Rangkuman

- **Proyek akhir** memadukan seluruh 17 pelajaran: routing, binding, validasi, middleware, arsitektur, error, JWT, RBAC, database, CRUD, upload, testing, fitur lanjutan, security, observability.
- **Arsitektur layered** (handler → service → repository) menjaga aplikasi tetap rapi & teruji.
- **Response konsisten** + **error terpusat** membuat kontrak API stabil.
- **Keamanan** diterapkan berlapis: bcrypt, JWT, RBAC, rate limit, validasi upload, non-root container.
- **Podman** hanya environment lab — konsep yang dipelajari berlaku untuk platform mana pun.
- **Checklist** adalah gerbang terakhir sebelum produksi.

---

## Langkah berikutnya

| Arah | Yang dipelajari |
|------|-----------------|
| **Refresh token & revoke** | Sesi lebih aman (Pelajaran 10, lanjutan) |
| **WebSocket** | Komunikasi dua arah real-time |
| **PostgreSQL / GORM** | Ganti database dengan ORM |
| **OpenTelemetry** | Tracing distribusi lintas layanan |
| **Kubernetes** | Orkestrasi container di skala besar |
| **CI/CD** | Otomasi test & deploy (GitHub Actions) |

> 🎉 **Selamat — kamu telah menyelesaikan bab Gin dari 0 sampai mahir!** Uji pemahamanmu dengan **[Kuis 40 Soal](kuis-40-soal.md)**.

**← [Pelajaran 17 — Observability & Performance](17-observability-performance.md)** | **Ke [Kuis 40 Soal →](kuis-40-soal.md)**
