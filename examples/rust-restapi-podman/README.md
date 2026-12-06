# 🦀 Restful API di Rust — Sample Project (Axum + SQLx + MariaDB + Podman)

Sample project untuk tutorial **Rust REST API + MariaDB** (`materi/rustrestapi/`).
Seluruh 19 pelajaran memakai proyek yang sama, dibangun bertahap dari pelajaran 1
sampai proyek akhir.

| Komponen | Pilihan |
|---|---|
| HTTP server | Axum 0.8 (Tokio + Hyper + Tower) |
| Database | MariaDB 11.4 lewat SQLx (`mysql` driver) |
| Auth | Argon2 (hash) + JWT access/refresh |
| Dokumentasi | utoipa → `/api-docs` |
| Orkestrasi | Podman Compose (`db` + `api` + `proxy`) |

---

## Menjalankan

```bash
cd examples/rust-restapi-podman

# seluruh stack: MariaDB + API + reverse proxy
podman compose up --build -d

# hanya database, untuk pengembangan lokal dengan `cargo run`
podman compose up -d db
```

Uji cepat:

```bash
curl -s http://localhost:8080/api/health   # {"status":"ok"}
curl -s http://localhost:8080/api/ready    # {"database":"up","status":"ready"}
```

| Service | Port | Fungsi |
|---|---|---|
| `db` | 3306 | MariaDB, skema dibuat otomatis oleh SQLx saat boot |
| `api` | 8080 | REST API Rust |
| `proxy` | 8081 | Nginx reverse proxy ke `api` (Pelajaran 17) |

Berhenti + hapus data (fresh start): `podman compose down -v`

### Akun seed

Dibuat otomatis saat aplikasi boot pertama kali:

| Email | Password | Role |
|---|---|---|
| `admin@example.com` | `admin12345` | `admin` |

Ganti password ini sebelum dipakai di luar lab.

---

## Menjalankan lokal (tanpa container API)

```bash
cp .env.example .env          # lalu sesuaikan DATABASE_URL
podman compose up -d db       # nyalakan MariaDB saja

cargo run                     # API di http://localhost:8080
cargo test                    # 7 unit test + 7 integration test
```

`build.rs` membersihkan berkas `._*` (AppleDouble) di `migrations/` supaya
`sqlx::migrate!` tidak gagal membacanya di macOS.

---

## Daftar endpoint

| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| GET | `/api/health` | publik | Proses aplikasi hidup |
| GET | `/api/ready` | publik | Kesiapan termasuk koneksi database |
| POST | `/api/auth/register` | publik | Registrasi akun baru |
| POST | `/api/auth/login` | publik | Login → access + refresh token |
| POST | `/api/auth/refresh` | publik | Memperbarui access token |
| POST | `/api/auth/logout` | login | Mencabut refresh token |
| GET | `/api/profile` | login | Profil pengguna yang login |
| GET | `/api/users` | admin | Daftar pengguna + pagination + search |
| POST | `/api/users` | admin | Tambah pengguna |
| GET | `/api/users/{id}` | admin | Detail pengguna |
| PUT | `/api/users/{id}` | admin | Ubah pengguna |
| PATCH | `/api/users/{id}` | admin | Ubah sebagian field |
| DELETE | `/api/users/{id}` | admin | Hapus pengguna |
| GET | `/api/categories` | login | Daftar kategori + jumlah produk |
| POST | `/api/categories` | admin | Tambah kategori |
| GET | `/api/categories/{id}` | login | Detail kategori |
| PUT | `/api/categories/{id}` | admin | Ubah kategori |
| DELETE | `/api/categories/{id}` | admin | Hapus kategori (bila belum dipakai) |
| GET | `/api/products` | login | Daftar produk: filter, sort, pagination |
| POST | `/api/products` | admin | Tambah produk + stok awal |
| GET | `/api/products/{id}` | login | Detail produk |
| PUT | `/api/products/{id}` | admin | Ubah produk |
| DELETE | `/api/products/{id}` | admin | Hapus produk |
| POST | `/api/inventory/adjustments` | admin | Penyesuaian stok (+/-) dengan alasan |
| GET | `/api/inventory/movements` | admin | Riwayat perubahan stok |
| POST | `/api/orders` | login | Membuat order (transaksi + total dihitung server) |
| GET | `/api/orders` | login | Daftar order + pagination + filter status |
| GET | `/api/orders/{id}` | login | Detail order (ownership check) |
| PATCH | `/api/orders/{id}/status` | admin | Ubah status order |
| GET | `/api/reports/sales` | admin | Ringkasan penjualan per periode |
| GET | `/api-docs` | publik | Swagger UI |
| GET | `/api-docs/openapi.json` | publik | Dokumentasi OpenAPI |

---

## Contoh curl

```bash
B=http://localhost:8080

# 1) login — balasan langsung berisi token (bukan envelope `data`)
TOKEN=$(curl -s -X POST $B/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"admin12345"}' \
  | sed -E 's/.*"access_token":"([^"]+)".*/\1/')

# 2) buat kategori & produk (perhatikan header Location)
curl -s -i -X POST $B/api/categories \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Elektronik"}'

curl -s -i -X POST $B/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"category_id":1,"name":"Keyboard Mekanik","price":750000,"stock":10}'

# 3) daftar dengan pagination & search
curl -s "$B/api/products?page=1&per_page=2&q=keyboard&sort=price&order=asc" \
  -H "Authorization: Bearer $TOKEN"

# 4) buat order — total dihitung server, stok berkurang dalam SATU transaksi
curl -s -X POST $B/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"items":[{"product_id":1,"quantity":2}]}'

# 5) laporan penjualan
curl -s "$B/api/reports/sales" -H "Authorization: Bearer $TOKEN"
```

### Konvensi respons

```jsonc
// sukses — list punya `meta`
{"success":true,"message":"Daftar produk","data":[...],"meta":{"page":1,"per_page":20,"total":1,"total_pages":1}}

// gagal
{"success":false,"message":"Produk tidak ditemukan"}
{"success":false,"message":"Validation failed","errors":{"name":["name wajib diisi"]}}
```

| Status | Kapan |
|---|---|
| `200` / `201` / `204` | Operasi berhasil (`201` + header `Location`) |
| `400` | Validasi gagal, body tidak sesuai kontrak |
| `401` | Token hilang, salah, atau kedaluwarsa |
| `403` | Role tidak cukup / bukan pemilik data |
| `404` | Resource tidak ada |
| `409` | Konflik (email sudah terdaftar, stok kurang) |
| `429` | Rate limit login tercapai (5 percobaan / 60 detik / IP+email) |
| `500` | Galat server — detail hanya di log |

---

## Konfigurasi

Seluruh konfigurasi lewat environment (lihat `.env.example`):

| Variabel | Default | Fungsi |
|---|---|---|
| `APP_PORT` | `8080` | Port HTTP |
| `DATABASE_URL` | — | Koneksi MariaDB |
| `JWT_SECRET` | — | **GANTI di produksi**, minimal 32 karakter |
| `JWT_ACCESS_TTL_SECONDS` | `900` | Access token 15 menit |
| `JWT_REFRESH_TTL_SECONDS` | `604800` | Refresh token 7 hari |
| `RUST_LOG` | `info,...` | Level log tracing |
| `CORS_ORIGINS` | localhost:3000/5173 | Origin yang diizinkan |
| `BODY_LIMIT_BYTES` | `2097152` | Batas ukuran body (2 MB) |
| `REQUEST_TIMEOUT_SECONDS` | `30` | Batas waktu per request |
| `LOGIN_RATE_MAX` / `LOGIN_RATE_WINDOW_SECONDS` | `5` / `60` | Kuota login per IP+email |

---

## Struktur proyek

```text
examples/rust-restapi-podman/
├── Cargo.toml
├── build.rs               # membersihkan berkas ._*
├── Dockerfile             # multi-stage build (dependency di-cache)
├── compose.yaml           # db + api + proxy
├── .env.example
├── migrations/            # 0001..0006 — dijalankan SQLx saat boot
├── nginx/
│   ├── Dockerfile           # image nginx kecil (conf dibakar, bukan bind mount)
│   └── reverse-proxy.conf
├── src/
│   ├── main.rs            # wiring: config, pool, router, graceful shutdown
│   ├── lib.rs             # daftar seluruh route + fallback 404 JSON
│   ├── config.rs          # baca environment
│   ├── database.rs        # pool + ping
│   ├── state.rs           # AppState (config, pool, limiter)
│   ├── error.rs           # AppError → mapping status code
│   ├── response.rs        # envelope sukses/list/created
│   ├── pagination.rs      # batas page/per_page + whitelist sort
│   ├── limiter.rs         # rate limit login in-memory
│   ├── docs.rs            # utoipa + Swagger UI
│   ├── middleware/        # auth (JWT/RBAC), client IP
│   └── modules/           # health, auth, users, categories,
│                          # products, inventory, orders, reports
└── tests/api_test.rs      # integration test via tower::ServiceExt
```

---

## Pengujian

```bash
cargo check --all-targets   # tanpa warning
cargo test                  # 7 unit (pagination + limiter) + 7 integration test
```

Integration test memakai `tower::ServiceExt::oneshot` — request dikirim langsung
ke router tanpa port. Bila `DATABASE_URL` tidak tersedia, test dilewati (return
`None`) sehingga `cargo test` tetap aman di mesin tanpa database.

---

## Troubleshooting

| Gejala | Penyebab & solusi |
|---|---|
| `mismatched types ... DATETIME` / `BIGINT` | Tipe kolom tidak cocok dengan struct Rust — samakan tipe di migration (kolom waktu pakai `DATETIME`, angka bertanda) |
| `_sqlx_migrations` checksum mismatch | Migration diubah setelah DB terpakai → `podman compose down -v` lalu `up -d db` |
| `Address already in use` | Port 8080/8099 masih dipakai → `pkill -f target/debug/api` |
| Login balas `429` | Rate limit 5 percobaan/60 detik tercapai → tunggu jendela berlalu atau naikkan `LOGIN_RATE_MAX` |
| Container `api` tidak sehat | `podman compose logs api` — biasanya `DATABASE_URL` atau `JWT_SECRET` belum terisi |
| Query `?page=abc` → `400` | Memang sengaja: pesan galat menyebut nama parameter yang salah |

---

## Rujukan

- [Axum](https://docs.rs/axum/latest/axum/) · [SQLx](https://docs.rs/sqlx/latest/sqlx/) · [Serde](https://serde.rs/) · [Tokio](https://docs.rs/tokio/latest/tokio/) · [utoipa](https://docs.rs/utoipa/latest/utoipa/)
- [MariaDB](https://mariadb.com/kb/en/documentation/) · [Podman](https://docs.podman.io/) · [Argon2 (RFC 9106)](https://www.rfc-editor.org/rfc/rfc9106)
- Materi tutorial: [`materi/rustrestapi/`](../../materi/rustrestapi/) · Roadmap: [`roadmap/roadmap-rust-restful-api-mariadb.md`](../../roadmap/roadmap-rust-restful-api-mariadb.md)
