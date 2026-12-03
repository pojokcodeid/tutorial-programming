# 🍸 Bab: Go Gin Framework dari 0 sampai Mahir

> **Untuk siapa:** yang sudah memahami dasar Go (sintaks, struct, interface, error) dan ingin membangun REST API rapi dengan framework Gin.
> **Sifat:** fokus penuh pada **Gin Web Framework** — Podman hanya dipakai untuk menjalankan database & deployment lab.
> **Jumlah:** 18 pelajaran + 40 soal kuis + 1 proyek akhir.
> **Estimasi:** ± 10–15 menit baca + lab per pelajaran → mengikuti 15 tahap roadmap.
> **Sumber rujukan:** [roadmap-belajar-gin-framework.md](../../roadmap/roadmap-belajar-gin-framework.md) — Tahap 1 sampai Proyek Akhir.

---

## Apa yang akan kamu bisa setelah bab ini?

1. Menjelaskan apa itu Gin dan kapan memilihnya dibanding `net/http`.
2. Merancang routing + route group yang konsisten untuk API berversi.
3. Memetakan request ke struct lewat binding (JSON, query, URI, header, form).
4. Memvalidasi input dengan tag dan validasi kustom, lalu menolak request invalid dengan pesan yang aman.
5. Menulis middleware sendiri dan mengatur urutan, `Abort`, serta penyimpanan data di context.
6. Menyusun struktur aplikasi handler–service–repository dengan dependency injection sederhana.
7. Membangun pola error & response API yang konsisten di seluruh endpoint.
8. Mengamankan endpoint dengan JWT, password hashing, dan role-based access control.
9. Menghubungkan Gin ke database serta membangun CRUD lengkap dengan pagination, filter, dan sorting.
10. Menangani upload file secara aman (validasi tipe, ukuran, nama file acak, anti path traversal).
11. Menulis unit test dan integration test untuk handler, service, dan middleware.
12. Memakai fitur Gin lanjutan: SSE, streaming, custom rendering, dan graceful shutdown.
13. Menerapkan security & production readiness: CORS, rate limit, timeout, health check, container.
14. Mengukur performa API dengan logging terstruktur, metrics, dan load test k6.
15. Menyelesaikan proyek akhir: REST API manajemen produk & pengguna yang siap dideploy.

---

## Peta 18 Pelajaran

| # | Pelajaran | Inti yang dipelajari | Tahap roadmap |
|---|-----------|----------------------|---------------|
| 1 | [Pengenalan Gin & HTTP Server](01-pengenalan-gin.md) | `gin.Default/New`, `Run`, `gin.Context`, response, status code | Tahap 1 |
| 2 | [Routing & Parameter](02-routing-dan-parameter.md) | Method routing, path/query param, `Group()`, static, `NoRoute` | Tahap 2 |
| 3 | [Request Binding](03-request-binding.md) | `ShouldBind*`, tag `json/form/uri/header`, DTO, `Bind` vs `ShouldBind` | Tahap 3 |
| 4 | [Validasi Request](04-validasi-request.md) | Tag `binding`, validasi kustom, response validasi | Tahap 4 |
| 5 | [Middleware Dasar](05-middleware-dasar.md) | Rantai middleware, `c.Next/Abort`, `c.Set/Get`, Logger & Recovery | Tahap 5 |
| 6 | [Middleware Lanjutan](06-middleware-lanjutan.md) | Request ID, logging durasi, API key/auth, CORS, rate limit | Tahap 5 |
| 7 | [Struktur Aplikasi Gin](07-struktur-aplikasi.md) | Handler–service–repository, router terpisah, DI via constructor | Tahap 6 |
| 8 | [Error Handling & Response API](08-error-handling.md) | Pola response, status code, error terpusat, error wrapping | Tahap 7 |
| 9 | [Authentication JWT](09-authentication-jwt.md) | Login, JWT, klaim di context, password hashing, `/profile` | Tahap 8 |
| 10 | [Authorization & RBAC](10-authorization-rbac.md) | Role admin/user, middleware peran, group `/admin` | Tahap 8 |
| 11 | [Database & Repository](11-database-dan-repository.md) | Koneksi, pool, context, timeout, transaction, migrasi | Tahap 9 |
| 12 | [CRUD API & Pagination](12-crud-api.md) | Create/list/detail/update/delete, filter, sort, N+1 | Tahap 9 |
| 13 | [Upload File & Multipart](13-upload-file.md) | `FormFile`, validasi MIME/ukuran, nama aman, download | Tahap 10 |
| 14 | [Testing Gin](14-testing-gin.md) | `httptest`, `TestMode`, mock, table-driven, integration | Tahap 11 |
| 15 | [Fitur Gin Lanjutan](15-fitur-lanjutan.md) | SSE, streaming, custom rendering, graceful shutdown, TLS | Tahap 12 |
| 16 | [Security & Production Readiness](16-security-production.md) | CORS, trusted proxy, rate limit, timeout, health, container | Tahap 13 |
| 17 | [Observability & Performance](17-observability-performance.md) | Structured logging, request ID, metrics, pprof, load test k6 | Tahap 14 |
| 18 | [Proyek Akhir: Produk & Pengguna](18-proyek-akhir.md) | REST API lengkap sesuai checklist roadmap | Tahap 15 |

Setelahnya: **[Kuis 40 Soal](kuis-40-soal.md)** untuk mengukur pemahamanmu.

**Sample project:** seluruh pelajaran memakai proyek yang sama di [`examples/gin-api/`](../../examples/gin-api/) — REST API Gin + MariaDB yang dijalankan lewat **Podman**, dibangun bertahap dari pelajaran 1 sampai 18.

---

## Urutan Belajar

| Fase | Pelajaran | Output |
|---|---|---|
| Fondasi | 1–2 | Server Gin berjalan, routing & parameter dikuasai |
| Input | 3–4 | Request di-binding & divalidasi dengan rapi |
| Middleware | 5–6 | Middleware custom: request ID, logging, CORS, rate limit |
| Arsitektur | 7–8 | Struktur layered + response/error konsisten |
| Keamanan | 9–10 | JWT login & otorisasi peran berfungsi |
| Data | 11–12 | CRUD produk dengan database, pagination, filter |
| File & tes | 13–14 | Upload aman + unit/integration test hijau |
| Lanjutan | 15–17 | SSE, graceful shutdown, security, observability |
| Proyek | 18 + kuis | REST API produk & pengguna siap deploy |

> 💡 Kerjakan berurutan. Tiap pelajaran memakai konsep dari pelajaran sebelumnya, dan tiap pelajaran ditutup dengan **rangkuman** + **latihan** yang bisa selesai kurang dari 15 menit (termasuk lab).

---

## Prasyarat

- **Dasar Go:** sintaks, struct, interface, pointer, error handling, dan Go modules. (Bab ini tidak mengulang dasar Go.)
- **Dasar HTTP:** request, response, method, status code, header. (Materi di [http.md](../../http.md))
- **Podman** sudah terpasang — hanya untuk menjalankan database, API, dan reverse proxy, bukan fokus pembelajaran.

```bash
go version     # butuh Go 1.26+
podman --version
```

---

## Cara Memakai Sample Project

```bash
cd examples/gin-api

# Jalankan seluruh stack (MariaDB + API + seed admin + Nginx proxy)
podman compose up --build

# Uji cepat
curl -s http://localhost:8080/health     # {"status":"ok"}
curl -s http://localhost:8080/ready      # {"status":"ready","database":"up"}
```

Akun admin hasil seed: **admin / admin12345**. Detail endpoint ada di [README sample project](../../examples/gin-api/README.md).

---

## Pemetaan ke Roadmap

| Tahap di roadmap | Pelajaran di bab ini |
|---|---|
| Tahap 1 — Pengenalan Gin dan HTTP Server | 1 |
| Tahap 2 — Routing dan Parameter | 2 |
| Tahap 3 — Request Binding | 3 |
| Tahap 4 — Validasi Request | 4 |
| Tahap 5 — Middleware Gin | 5, 6 |
| Tahap 6 — Struktur Aplikasi Gin | 7 |
| Tahap 7 — Error Handling dan Response API | 8 |
| Tahap 8 — Authentication dan Authorization | 9, 10 |
| Tahap 9 — Database dan CRUD API | 11, 12 |
| Tahap 10 — Upload File dan Multipart | 13 |
| Tahap 11 — Testing Gin | 14 |
| Tahap 12 — Fitur Gin Lanjutan | 15 |
| Tahap 13 — Security dan Production Readiness | 16 |
| Tahap 14 — Observability dan Performance | 17 |
| Tahap 15 — Proyek Akhir | 18 + `examples/gin-api/` |

---

## Rujukan

- [Gin Official Documentation](https://gin-gonic.com/)
- [Gin GitHub Repository](https://github.com/gin-gonic/gin)
- [Go `net/http`](https://pkg.go.dev/net/http)
- [Go `httptest`](https://pkg.go.dev/net/http/httptest)
- [Go testing](https://pkg.go.dev/testing)
- [go-playground/validator](https://github.com/go-playground/validator) (validasi bawaan Gin)
- [golang-jwt/jwt](https://github.com/golang-jwt/jwt) (JWT)
- [Podman Documentation](https://docs.podman.io/) (hanya environment lab)

> **Catatan:** contoh di bab ini untuk pembelajaran. Konfigurasi lab bukan otomatis konfigurasi produksi — selalu sesuaikan secret, rate limit, HTTPS, dan monitoring dengan kebutuhan nyata kamu.
