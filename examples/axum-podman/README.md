# Contoh Proyek Rust Axum + Podman (Manajemen Perusahaan)

Proyek ini adalah implementasi lengkap dari **Roadmap Belajar Rust Framework Axum: 0 sampai Mahir** (`roadmap/roadmap-belajar-rust-axum.md`), dilengkapi:

1. **Contoh Mini per Fase (Fase 1–6)** di folder `examples/` yang dapat langsung dijalankan dengan `cargo run --example ...`.
2. **Aplikasi Modular Lengkap (Fase 7–12)** di folder `src/` (REST API Manajemen Perusahaan: Auth JWT + Argon2, RBAC, Manajemen Pengguna, Manajemen Produk & Kategori, OpenAPI `/docs`, Rate Limiting, Security Headers, Tracing JSON, Graceful Shutdown) yang dijalankan lewat **Podman Compose** bersama **MariaDB 11.4** dan **Nginx Reverse Proxy**.

---

## Prasyarat

- **Podman** (`podman --version` dan `podman compose version`)
- **Rust toolchain** (opsional jika menjalankan semua lewat Podman; wajib jika ingin `cargo test` / `cargo run --example` di host)

---

## Cara Menjalankan dengan Podman Compose (Full Stack)

```bash
cd examples/axum-podman

# Bangun image Axum + jalankan MariaDB, API, dan Nginx Reverse Proxy
podman compose up --build -d

# Cek status container
podman compose ps

# Pantau log server Axum
podman compose logs -f api
```

Layanan yang berjalan:
- **API Axum langsung**: `http://localhost:8080`
- **Nginx Reverse Proxy**: `http://localhost:8081`
- **Dokumentasi OpenAPI**: `http://localhost:8080/docs` & `http://localhost:8080/api-docs/openapi.json`
- **MariaDB**: `127.0.0.1:3306` (`axum_company`)

---

## Mode Development (Database di Podman, API di Host)

Jika ingin iterasi cepat dengan `cargo run` saat coding:

```bash
cd examples/axum-podman
cp .env.example .env

# Jalankan MariaDB saja lewat Podman
podman compose up -d db

# Jalankan server Axum di host (otomatis migrasi & seed admin)
cargo run --bin axum-api
```

---

## Menjalankan Contoh Mini Fase 1–6

```bash
cargo run --example fase01_hello
cargo run --example fase02_routing
cargo run --example fase03_extractor_response
cargo run --example fase04_state
cargo run --example fase05_error_validation
cargo run --example fase06_middleware
```

---

## Uji Endpoint Cepat dengan `curl`

Akun admin default hasil seed otomatis:
- Email: `admin@axum.local`
- Password: `admin12345`

```bash
# 1. Health & Readiness
curl -s http://localhost:8080/health
curl -s http://localhost:8080/ready

# 2. Login sebagai admin
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@axum.local","password":"admin12345"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.access_token)")

# 3. Lihat profil saya
curl -s http://localhost:8080/api/v1/auth/me \
  -H "Authorization: Bearer $TOKEN"

# 4. Daftar produk (pagination, search, sort)
curl -s "http://localhost:8080/api/v1/products?page=1&per_page=5&sort=price_asc"

# 5. Buat produk baru (terautentikasi)
curl -s -X POST http://localhost:8080/api/v1/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sku":"ELK-099","name":"Mouse Wireless","category_id":1,"price":"250000.00","stock":30}'

# 6. Daftar user (khusus role admin)
curl -s http://localhost:8080/api/v1/users \
  -H "Authorization: Bearer $TOKEN"
```

---

## Menjalankan Unit & Integration Test

```bash
cd examples/axum-podman
cargo test
```

Untuk menghentikan container Podman:
```bash
podman compose down
# atau hapus sekalian volume database:
podman compose down -v
```
