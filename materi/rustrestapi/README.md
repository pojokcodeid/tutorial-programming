# 🦀 Bab: Rust RESTful API dengan Axum, SQLx & MariaDB

> **Untuk siapa:** yang sudah paham dasar Rust — ownership, struct/enum, Result/Option, async dasar — serta dasar HTTP dan SQL.
> **Sifat:** fokus **Axum + SQLx + MariaDB**; Podman hanya dipakai untuk menjalankan lab (database & deployment).
> **Jumlah:** 19 pelajaran + 40 soal kuis.
> **Estimasi:** ± 15 menit baca + lab per pelajaran → mengikuti 18 tahap + Proyek Akhir di roadmap.
> **Sumber rujukan:** [roadmap-rust-restful-api-mariadb.md](../../roadmap/roadmap-rust-restful-api-mariadb.md) — Tahap 1 sampai Proyek Akhir.

---

## Apa yang akan kamu bisa setelah bab ini?

1. Menyiapkan environment Rust + MariaDB dan menentukan struktur proyek yang rapi.
2. Menjelaskan async/await, Tokio, task, dan batas executor untuk kebutuhan backend.
3. Membangun HTTP server dengan Axum: router, extractor, handler, dan state bersama.
4. Memetakan request/response ke DTO dengan Serde serta memvalidasinya dengan konsisten.
5. Menghubungkan aplikasi ke MariaDB dengan SQLx connection pool dan query async.
6. Mengelola skema database lewat migration yang berversi dan aman diulang.
7. Membangun CRUD REST API lengkap dengan pagination, filtering, dan sorting.
8. Menyusun arsitektur modular: route, handler, service, repository, model, DTO.
9. Menangani error secara terpusat sehingga response API selalu konsisten.
10. Menjalankan query relasional dan transaksi untuk proses yang butuh konsistensi data.
11. Mengamankan API dengan JWT (register/login/refresh/logout) dan RBAC.
12. Menulis middleware sendiri: logging, CORS, rate limit, dan auth.
13. Menulis unit test serta integration test untuk REST API.
14. Mendokumentasikan API dengan OpenAPI/utoipa beserta endpoint `/api-docs/openapi.json`.
15. Menerapkan logging terstruktur, health check, dan observability dasar.
16. Mengukur dan mengoptimalkan performa: pool, index, EXPLAIN, k6.
17. Mendeploy dengan Dockerfile multi-stage, Podman Compose, backup/restore, dan graceful shutdown.
18. Menerapkan pola mahir: outbox, idempotency, locking, versioning, dan kapan monolith modular menang.
19. Menyelesaikan proyek akhir: Inventory & Order Management API siap diperiksa dengan checklist.

---

## Peta 19 Pelajaran

| # | Pelajaran | Inti yang dipelajari | Tahap roadmap |
|---|-----------|----------------------|---------------|
| 1 | [Persiapan Environment & Arsitektur Proyek](01-persiapan-environment-dan-arsitektur.md) | Cargo, struktur proyek, MariaDB, env & kredensial | Tahap 1 |
| 2 | [Async Rust untuk Backend](02-async-rust-untuk-backend.md) | Future, async/await, Tokio, task, Send | Tahap 2 |
| 3 | [HTTP Server dengan Axum](03-http-server-dengan-axum.md) | Router, extractor, handler, state, status code | Tahap 3 |
| 4 | [DTO & Serde: Kontrak Request/Response](04-dto-dan-serde.md) | Struct serde, marshal JSON, kontrak API | Tahap 4 |
| 5 | [Koneksi MariaDB dengan SQLx](05-koneksi-mariadb-sqlx.md) | Pool, query async, error, env DATABASE_URL | Tahap 5 |
| 6 | [Database Migration & Pengelolaan Skema](06-migration-database.md) | sqlx migrate, versi skema, perubahan aman | Tahap 6 |
| 7 | [Membangun CRUD REST API](07-crud-rest-api.md) | Create/list/detail/update/delete + pagination | Tahap 7 |
| 8 | [Arsitektur & Modularisasi Proyek](08-arsitektur-modular.md) | Layer handler–service–repository, modul | Tahap 8 |
| 9 | [Validasi Request & Error Handling](09-validasi-dan-error-handling.md) | Validasi input, error terpusat, mapping status | Tahap 9 |
| 10 | [Query Relasional, Pagination & Transaksi](10-relasi-pagination-transaksi.md) | JOIN, relasi, transaksi, lock dasar | Tahap 10 |
| 11 | [Authentication & Authorization](11-authentication-authorization.md) | JWT, refresh, RBAC, `/api/profile` | Tahap 11 |
| 12 | [Middleware, CORS & Keamanan API](12-middleware-cors-keamanan.md) | Middleware, CORS, rate limit, header keamanan | Tahap 12 |
| 13 | [Testing REST API](13-testing-rest-api.md) | Unit + integration test, pola test yang hijau | Tahap 13 |
| 14 | [Dokumentasi API dengan OpenAPI](14-dokumentasi-openapi.md) | utoipa, `/api-docs/openapi.json` | Tahap 14 |
| 15 | [Logging, Monitoring & Observability](15-logging-observability.md) | tracing, `/api/health`, `/api/ready`, metrik | Tahap 15 |
| 16 | [Optimasi Performa API & MariaDB](16-optimasi-performa.md) | Pool, latency, EXPLAIN, index, k6, cache | Tahap 16 |
| 17 | [Deployment & Production Readiness](17-deployment-podman.md) | Dockerfile multi-stage, Compose, backup, rollback | Tahap 17 |
| 18 | [Materi Lanjutan untuk Level Mahir](18-materi-lanjutan-mahir.md) | Clean architecture, outbox, idempotency, locking | Tahap 18 |
| 19 | [Proyek Akhir: Inventory & Order Management API](19-proyek-akhir-inventory-order.md) | Seluruh bab dalam satu proyek + checklist | Proyek Akhir |

Setelahnya: **[Kuis 40 Soal](kuis-40-soal.md)** untuk mengukur pemahamanmu.

**Sample project:** seluruh pelajaran memakai proyek yang sama di [`examples/rust-restapi-podman/`](../../examples/rust-restapi-podman/) — REST API Axum + SQLx + MariaDB yang dijalankan lewat **Podman**, dibangun bertahap dari pelajaran 1 sampai 19.

---

## Urutan Belajar

| Fase | Pelajaran | Output |
|---|---|---|
| Fondasi | 1–3 | Proyek Cargo jalan, async & Axum dikuasai |
| Kontrak & data | 4–6 | DTO valid, terhubung MariaDB, skema berversi |
| API lengkap | 7–10 | CRUD + arsitektur rapi + error konsisten + transaksi |
| Keamanan | 11–12 | JWT login, RBAC, middleware & CORS aktif |
| Kualitas | 13–15 | Test hijau, OpenAPI terbit, logging & health check |
| Operasi | 16–17 | Performa terukur, container siap deploy |
| Mahir & proyek | 18–19 + kuis | Pola lanjutan dikuasai + proyek akhir lulus checklist |

> 💡 Kerjakan berurutan. Tiap pelajaran memakai konsep dari pelajaran sebelumnya, dan tiap pelajaran ditutup dengan **rangkuman** + **latihan** yang bisa selesai kurang dari 15 menit (termasuk lab).

---

## Prasyarat

- **Rust stable terpasang** (rustc + cargo + rustup) — bab ini tidak mengulang dasar bahasa.
- **Dasar HTTP:** request, response, method, status code, header.
- **Dasar SQL:** SELECT/INSERT/UPDATE/DELETE, primary key, relasi, transaksi.
- **Podman** sudah terpasang — hanya untuk menjalankan database, API, dan proxy, bukan fokus pembelajaran.

```bash
rustc --version    # butuh Rust stable terbaru
cargo --version
podman --version
```

---

## Cara Memakai Sample Project

```bash
cd examples/rust-restapi-podman

# Jalankan seluruh stack (MariaDB + API)
podman compose up --build -d

# Uji cepat
curl -s http://localhost:8080/api/health   # {"status":"ok"}
curl -s http://localhost:8080/api/ready    # siap melayani + koneksi database
```

Akun admin hasil seed: **admin / admin12345**. Daftar endpoint lengkap dan contoh curl ada di [README sample project](../../examples/rust-restapi-podman/README.md).

---

## Pemetaan ke Roadmap

| Tahap di roadmap | Pelajaran di bab ini |
|---|---|
| Tahap 1 — Persiapan Environment dan Arsitektur Proyek | 1 |
| Tahap 2 — Dasar Async Rust untuk Backend | 2 |
| Tahap 3 — Membangun HTTP Server dengan Axum | 3 |
| Tahap 4 — DTO dan Serde | 4 |
| Tahap 5 — Koneksi MariaDB dengan SQLx | 5 |
| Tahap 6 — Database Migration | 6 |
| Tahap 7 — Membangun CRUD REST API | 7 |
| Tahap 8 — Arsitektur dan Modularisasi | 8 |
| Tahap 9 — Validasi dan Error Handling | 9 |
| Tahap 10 — Query Relasional, Pagination, Transaksi | 10 |
| Tahap 11 — Authentication dan Authorization | 11 |
| Tahap 12 — Middleware dan Keamanan | 12 |
| Tahap 13 — Testing REST API | 13 |
| Tahap 14 — Dokumentasi OpenAPI | 14 |
| Tahap 15 — Logging, Monitoring, Observability | 15 |
| Tahap 16 — Optimasi Performa dan MariaDB | 16 |
| Tahap 17 — Deployment dan Production Readiness | 17 |
| Tahap 18 — Materi Lanjutan Level Mahir | 18 |
| Proyek Akhir — Inventory & Order Management API | 19 + `examples/rust-restapi-podman/` |

---

## Rujukan

- [Axum Documentation](https://docs.rs/axum/latest/axum/)
- [SQLx Documentation](https://docs.rs/sqlx/latest/sqlx/)
- [Tokio](https://tokio.rs/)
- [Serde](https://serde.rs/)
- [utoipa](https://docs.rs/utoipa/)
- [MariaDB Documentation](https://mariadb.com/docs/)
- [Podman Documentation](https://docs.podman.io/)
- [The Rust Programming Language Book](https://doc.rust-lang.org/book/)

> **Catatan:** contoh di bab ini untuk pembelajaran. Konfigurasi lab bukan otomatis konfigurasi produksi — selalu sesuaikan secret, batas koneksi, rate limit, HTTPS, backup, dan monitoring dengan kebutuhan nyata kamu.
