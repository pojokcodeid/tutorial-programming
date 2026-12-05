# Pelajaran 19 — Proyek Akhir: Inventory & Order Management API

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 1–18

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Merangkum seluruh bab menjadi satu aplikasi utuh di `examples/rust-restapi-podman/`.
- Menjelaskan tujuh modul aplikasi beserta tanggung jawabnya.
- Menjelaskan rancangan endpoint lengkap dari health check sampai laporan penjualan.
- Menjalankan urutan implementasi bertahap dan memverifikasinya lewat lab.
- Memeriksa diri dengan checklist kriteria kelulusan proyek akhir.
- Menjelaskan arsitektur deployment: Client → Nginx opsional → Rust API → MariaDB.

---

## Gambaran proyek

Pelajaran ini menutup bab dengan satu aplikasi utuh: **inventory & order management API** yang memakai seluruh konsep dari Pelajaran 1–18. Ini bukan proyek baru dari nol — kamu merangkum, menyempurnakan, lalu memverifikasi hasilnya dengan checklist. Semua materi beririsan di satu tempat yang sama.

| Aspek | Implementasi | Pelajaran |
|---|---|---|
| Server & routing | Axum `Router` + extractor | 3 |
| Kontrak data | DTO + Serde + validasi | 4, 9 |
| Database | SQLx pool + MariaDB + migration | 5, 6 |
| CRUD & relasi | pagination, filter, sort, transaksi | 7, 10 |
| Arsitektur | route → handler → service → repository | 8 |
| Keamanan | JWT + RBAC + CORS + rate limit | 11, 12 |
| Kualitas | unit & integration test, OpenAPI | 13, 14 |
| Operasi | logging, health check, container, backup | 15, 17 |
| Performa | pool, index, EXPLAIN, load test k6 | 16, 18 |

Sample project tetap satu dan sama: `examples/rust-restapi-podman/` — Axum + SQLx + MariaDB yang dijalankan dengan Podman Compose pada port API 8080.

---

## Tujuh modul aplikasi

Aplikasi dibagi tujuh modul yang saling terhubung. Tiap modul punya DTO, service, dan repository sendiri, sehingga bisa diuji dan dikembangkan terpisah tanpa menyentuh modul lain.

- **Authentication** — register, login, refresh token, logout, `/api/profile`, role-based authorization.
- **User Management** — CRUD user, detail, pencarian, pagination, pengaturan role dan status akun.
- **Category** — CRUD kategori, validasi nama, relasi kategori dengan produk.
- **Product** — CRUD produk, relasi kategori, harga dan stok, filter/sorting/pagination.
- **Inventory** — penambahan & pengurangan stok, riwayat perubahan, validasi stok tidak negatif, transaksi.
- **Order** — membuat order beserta item, total dihitung di sisi server, stok dicek dalam transaksi, ubah status, lihat riwayat.
- **Reporting** — total produk, kategori, dan order; ringkasan penjualan berdasarkan periode dengan filter tanggal.

Modul Inventory dan Order adalah inti proyek: keduanya memaksa kamu memakai transaksi, validasi bisnis, dan error handling secara bersamaan.

---

## Rancangan endpoint lengkap

Berikut daftar endpoint resmi proyek. Saat mengerjakan checklist, jangan menambah atau mengganti path di luar daftar ini — kontrak API adalah bagian dari kriteria kelulusan.

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/health` | Cek proses aplikasi hidup |
| GET | `/api/ready` | Cek kesiapan termasuk koneksi database |
| POST | `/api/auth/register` | Registrasi akun baru |
| POST | `/api/auth/login` | Login, menghasilkan token |
| POST | `/api/auth/refresh` | Memperbarui token |
| POST | `/api/auth/logout` | Mengeluarkan sesi |
| GET | `/api/profile` | Profil pengguna yang login |
| GET | `/api/users` | Daftar pengguna + pagination |
| POST | `/api/users` | Tambah pengguna |
| GET | `/api/users/{id}` | Detail pengguna |
| PUT | `/api/users/{id}` | Ubah pengguna |
| DELETE | `/api/users/{id}` | Hapus pengguna |
| GET | `/api/categories` | Daftar kategori |
| POST | `/api/categories` | Tambah kategori |
| GET | `/api/categories/{id}` | Detail kategori |
| PUT | `/api/categories/{id}` | Ubah kategori |
| DELETE | `/api/categories/{id}` | Hapus kategori |
| GET | `/api/products` | Daftar produk: filter, sort, pagination |
| POST | `/api/products` | Tambah produk |
| GET | `/api/products/{id}` | Detail produk |
| PUT | `/api/products/{id}` | Ubah produk |
| DELETE | `/api/products/{id}` | Hapus produk |
| POST | `/api/inventory/adjustments` | Penyesuaian stok (+/-) |
| GET | `/api/inventory/movements` | Riwayat perubahan stok |
| POST | `/api/orders` | Membuat order (transaksi + total server) |
| GET | `/api/orders` | Daftar order + pagination |
| GET | `/api/orders/{id}` | Detail order |
| PATCH | `/api/orders/{id}/status` | Ubah status order |
| GET | `/api/reports/sales` | Ringkasan penjualan per periode |
| GET | `/api-docs/openapi.json` | Dokumentasi OpenAPI |

---

## Arsitektur dan struktur proyek

Endpoint hanyalah permukaan; di baliknya alur satu request harus konsisten di semua modul. Struktur berikut adalah hasil akhir dari delapan pelajaran arsitektur, validasi, dan error handling yang sudah kamu lewati.

```text
examples/rust-restapi-podman/
├── src/
│   ├── main.rs          # wiring: config, pool, router, graceful shutdown
│   ├── routes.rs        # daftar seluruh route
│   ├── handler/         # lapisan HTTP + DTO request/response
│   ├── service/         # logika bisnis + transaksi
│   ├── repository/      # query SQLx
│   ├── model/           # struct domain & row
│   ├── middleware/      # auth, CORS, logging, rate limit
│   └── error.rs         # error terpusat + mapping status code
├── migrations/          # versi skema database
├── tests/               # unit test + integration test
├── loadtest/            # skrip k6 (Pelajaran 16)
├── Dockerfile           # multi-stage build (Pelajaran 17)
├── compose.yaml         # api + db + volume persisten
└── README.md            # daftar endpoint + contoh curl
```

Alur satu request selalu sama: route mencocokkan, middleware mencatat log dan memverifikasi token, handler mem-parse DTO lalu memanggil service, service menjalankan logika bisnis — dengan transaksi bila menyentuh stok — lewat repository, dan terakhir response JSON dikirim dalam format yang konsisten.

---

## Urutan implementasi bertahap

Kerjakan berurutan dan pastikan setiap langkah hijau sebelum lanjut ke langkah berikutnya. Langkah 1 adalah fondasinya: tanpa stack yang hidup, semua pekerjaan lain mustahil diverifikasi.

1. Nyalakan stack dan pastikan `GET /api/health` serta `GET /api/ready` mengembalikan `200`.
2. Modul Authentication: register, login, refresh, logout, lalu `/api/profile`.
3. CRUD kategori dan produk dengan validasi, pagination, filter, dan sorting.
4. User Management lengkap dengan RBAC (admin vs user).
5. Inventory: adjustments dan movements dalam transaksi, stok tidak boleh negatif.
6. Orders: total dihitung server, stok dicek dalam transaksi, `PATCH /api/orders/{id}/status`.
7. Reporting, dokumentasi OpenAPI, serta logging dan health check final.
8. Unit + integration test, Dockerfile & Compose, prosedur backup/restore.

```bash
cd examples/rust-restapi-podman
podman compose up --build -d
curl -s http://localhost:8080/api/health
```

```text
{"status":"ok"}
```

Stack yang sehat adalah langkah pertama yang harus tercapai — semua langkah berikutnya dijalankan pada stack yang sama, dan setiap kemunduran langsung terlihat lewat health check.

---

## Lab: uji alur inti

Sebelum membuka checklist, jalankan alur dari ujung ke ujung: kesehatan, autentikasi, data, sampai dokumentasi. Perintah di bawah tidak memerlukan token untuk tahap awal, sehingga bisa langsung dieksekusi.

```bash
# 1) kesehatan aplikasi dan database
curl -s -o /dev/null -w "health=%{http_code}\n" http://localhost:8080/api/health
curl -s -o /dev/null -w "ready=%{http_code}\n"  http://localhost:8080/api/ready

# 2) login akun admin hasil seed
curl -s -o /dev/null -w "login=%{http_code}\n" -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}'

# 3) daftar produk dan laporan penjualan
curl -s -o /dev/null -w "products=%{http_code}\n" "http://localhost:8080/api/products?page=1&limit=5"
curl -s -o /dev/null -w "sales=%{http_code}\n"    http://localhost:8080/api/reports/sales

# 4) dokumentasi OpenAPI
curl -s -o /dev/null -w "openapi=%{http_code}\n"  http://localhost:8080/api-docs/openapi.json
```

Keluaran `200` pada keenam perintah itu membuktikan endpoint inti terhubung dari HTTP sampai database. Sekarang uji jalur gagal — tanpa token dan dengan kredensial yang salah, keduanya wajib ditolak sebelum kamu menyebut lab ini lulus.

```bash
# 5) jalur gagal wajib diuji juga
curl -s -o /dev/null -w "no-token=%{http_code}\n" http://localhost:8080/api/profile
curl -s -o /dev/null -w "bad-login=%{http_code}\n" -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"salah"}'
```

```text
no-token=401
bad-login=401
```

`401` pada kedua percobaan membuktikan penjagaan token dan verifikasi password berjalan. Lanjutkan dengan `403` (user biasa ke endpoint admin) dan `400` (input tidak valid) — proyek dinilai bukan hanya saat skenario berhasil.

---

## Checklist kriteria kelulusan

Gerbang terakhir sebelum menyebut proyek selesai. Centang satu per satu; bila ada yang gagal, kembali ke pelajaran terkait alih-alih menambah kode baru.

- [ ] Menggunakan Axum dan Tokio.
- [ ] Terhubung ke MariaDB melalui SQLx connection pool.
- [ ] Semua perubahan skema dikelola dengan migration.
- [ ] Memiliki pemisahan route, handler, service, repository, model, dan DTO.
- [ ] Memiliki validasi dan error response yang konsisten.
- [ ] Menggunakan transaksi untuk proses order dan perubahan stok.
- [ ] Memiliki pagination, filtering, dan sorting.
- [ ] Memiliki authentication dan authorization (JWT + RBAC).
- [ ] Memiliki unit test dan integration test yang berjalan hijau.
- [ ] Memiliki dokumentasi OpenAPI di `/api-docs/openapi.json`.
- [ ] Memiliki logging terstruktur dan health check `/api/health` serta `/api/ready`.
- [ ] Memiliki Dockerfile dan Compose untuk API serta MariaDB.
- [ ] Memiliki prosedur backup dan restore database yang teruji.
- [ ] Tidak menyimpan secret di source code.
- [ ] Tidak membocorkan detail internal (stack trace, SQL) melalui response API.

Gerbang otomatis terakhir dijalankan lewat satu perintah sebelum kamu menyatakan proyek selesai:

```bash
cargo fmt --check && cargo clippy -- -D warnings && cargo test
```

Keluaran yang diterima hanya satu bentuk: tidak ada perbedaan format, tanpa peringatan clippy, dan seluruh unit serta integration test berstatus `ok`. Bila salah satu gagal, perbaiki dulu — checklist di atas tidak boleh dicentang berdasarkan asumsi.

---

## Arsitektur deployment

Proyek ini dijalankan di lab dengan Podman, tetapi gambarnya sama dengan produksi: satu wajah publik di depan, aplikasi di jaringan internal, database paling belakang.

```text
Client
  |
  v
Nginx opsional (TLS + reverse proxy)
  |
  v
Rust API — Axum (port 8080, jaringan internal)
  |
  v
MariaDB (port 3306, volume persisten, backup terjadwal)
```

TLS berhenti di Nginx, secret datang dari environment, migration berjalan sebelum kode baru menerima trafik, dan backup `mariadb-dump` dijadwalkan rutin — semuanya materi Pelajaran 17 yang kini kamu terapkan pada proyek sendiri. Untuk skala lanjutan, pola Pelajaran 18 (outbox, worker, tracing) siap dipasang tanpa membongkar arsitektur.

---

## Kesalahan umum

- Melompat ke modul Order tanpa stack dan health check hijau — debugging jadi kabur karena fondasi belum jelas.
- Total order dihitung dari data yang dikirim client — server harus mengambil harga dari database, bukan mempercayai request.
- Perubahan stok tanpa transaksi — order tercatat sementara stok tidak berkurang.
- Test hanya skenario berhasil — jalur 401/403/400 tidak pernah teruji dan bocor ke produksi.
- Secret ditulis di source code atau compose yang di-commit — keamanan gugur pada satu berkas.
- Response error membocorkan pesan SQL atau stack trace — memberi petunjuk gratis bagi penyerang.

---

## Rangkuman

- **Proyek akhir** memadukan 18 pelajaran: Axum, SQLx, MariaDB, arsitektur layered, auth, testing, OpenAPI, performa, dan deployment.
- **Tujuh modul** (auth, user, kategori, produk, inventory, order, reporting) berdiri di atas DTO, service, dan repository yang sama.
- **Daftar endpoint** adalah kontrak resmi: health, auth, users, categories, products, inventory, orders, reports, openapi.
- **Order dan inventory** adalah inti bisnis: total dihitung server, stok dicek, semuanya dalam satu transaksi.
- **Checklist kelulusan** menuntut kualitas menyeluruh — dari test hijau sampai tanpa secret di source.
- **Deployment** mengikuti pola Client → Nginx opsional → Rust API → MariaDB dengan volume, backup, dan graceful shutdown.

---

## Latihan

1. Sebutkan 4 modul aplikasi proyek akhir beserta tanggung jawab singkatnya.
2. Mengapa harga order harus diambil dari database, bukan dari request body?
3. Urutkan langkah implementasi: CRUD produk, health check, transaksi order, JWT login.
4. Uji apa saja yang wajib lulus selain skenario berhasil (minimal 3)?
5. Di lapisan mana TLS dihentikan pada arsitektur deployment proyek ini?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Inventory** | Modul pengelolaan stok beserta riwayat perubahannya. |
| **Order** | Pesanan berisi item, total, dan status yang diubah bertahap. |
| **RBAC** | Otorisasi berbasis peran: admin vs user. |
| **Idempotency** | Sifat request ulang yang tidak menghasilkan efek ganda. |
| **Checklist kelulusan** | Daftar kriteria wajib yang menandai proyek selesai. |
| **Reverse proxy** | Server depan (Nginx) yang meneruskan trafik ke API. |
| **Health check** | Endpoint pemeriksaan hidup (`/api/health`) dan kesiapan (`/api/ready`). |

**Selesai! Uji pemahamanmu dengan [Kuis 40 Soal →](kuis-40-soal.md)**
