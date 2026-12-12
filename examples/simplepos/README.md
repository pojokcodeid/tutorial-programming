# SimplePOS — Aplikasi Kasir Fullstack (Go + React + MariaDB)

Contoh proyek nyata untuk materi tutorial **Contoh Project Fullstack SimplePOS**
(`content/simplepos/`). Aplikasi Point of Sale end-to-end: admin mengelola produk,
kategori, melihat grafik, dan mengunduh laporan; kasir menjual lewat layar POS
dengan pemindai barcode (scanner fisik maupun kamera), membayar tunai/non-tunai,
lalu mencetak struk thermal.

Seluruh stack berjalan di container **Podman** (rootless) dan dinyalakan dengan
satu perintah.

## Fitur

| Area | Fitur |
| :--- | :--- |
| Autentikasi | Login JWT (HS256) + bcrypt, **RBAC** `admin` / `cashier` |
| Produk & Kategori | CRUD lengkap, barcode/SKU unik, pencarian, pagination, indikator stok menipis |
| Layar POS | Split-screen 65/35, filter kategori, grid produk, keranjang real-time (Zustand) |
| Barcode | **Dua mode**: listener global untuk scanner fisik (HID, akhir `Enter`) + kamera (`html5-qrcode`) |
| Pembayaran | Tunai (kalkulator kembalian otomatis) & QRIS (simulasi), validasi stok di server |
| Transaksi | Checkout **ACID**: `BEGIN` → `SELECT ... FOR UPDATE` → kurangi stok → snapshot harga → `COMMIT` |
| Struk | Pratinjau thermal 58mm/80mm, `@media print`, auto-print & cetak ulang dari riwayat |
| Laporan | KPI harian, grafik tren pendapatan & produk terlaris (Recharts), ekspor **CSV** & **Excel** |
| Container | `compose.yaml` Podman: MariaDB (healthcheck) + API Go + nginx SPA |

**Catatan soal migrasi:** `migrations/` **dibakar ke image** MariaDB lewat
`mariadb/Dockerfile`, bukan lewat bind mount. Bind mount membaca berkas dari
host lewat virtiofs milik `podman machine`, dan hanya folder tertentu
(`/Users`, `/private`, `/var/folders`, plus folder yang ditambahkan saat
`podman machine init -v`) yang dibagikan ke VM. Folder proyek di luar daftar
itu membuat compose gagal sebelum MariaDB sempat start, dengan galat khas
`statfs ... no such file or directory`. Build image tidak punya masalah itu
karena konteks build dikirim ke engine lewat API sebagai arsip.

## Tech Stack

- **Backend**: Go 1.27 + Gin, pola berlapis `Handler → Service → Repository`,
  `go-sql-driver/mysql`, `golang-jwt/jwt/v5`, `golang.org/x/crypto` (bcrypt), `excelize`
- **Database**: MariaDB 11.4 — 5 tabel, index `barcode`, migrasi + seeder otomatis
- **Frontend**: Vite + React 18 + TypeScript, Tailwind CSS v4, Zustand, Axios,
  React Router, Recharts, html5-qrcode
- **Container**: Podman (`compose.yaml`), nginx sebagai proxy & penyaji SPA

## Menjalankan

```bash
cd examples/simplepos

# 1. Nyalakan seluruh stack (build image + migrasi + seeder otomatis)
podman compose up --build

# 2. Buka
#    Aplikasi : http://localhost:8080
#    API      : http://localhost:8081/healthz
#    MariaDB  : localhost:3306
```

> **macOS/Windows**: jalankan `podman machine start` terlebih dahulu.
> Bila `podman compose` tidak tersedia, pakai `podman-compose up --build`.

### Akun bawaan (dari seeder)

| Username | Password | Peran |
| :--- | :--- | :--- |
| `admin` | `admin123` | Admin — produk, kategori, dashboard, laporan |
| `kasir` | `kasir123` | Kasir — layar POS & riwayat transaksi miliknya |

> Ganti kedua password sebelum memakai di luar latihan.

### Mencoba fitur scan barcode

Buka `/pos`, lalu arahkan kamera (tombol **Scan Kamera**) atau ketik cepat barcode
berikut diakhiri `Enter` (scanner fisik HID):

```
8991002143012   Kopi Susu Gula Aren
8991002143029   Es Teh Manis
8991002143050   Nasi Goreng Spesial
```

Semua barcode EAN-13 di `migrations/002_seed.sql` memiliki digit cek yang benar.

## Struktur Proyek

```
simplepos/
├── compose.yaml            # mariadb + api + web, healthcheck & depends_on
├── .env.example            # contoh environment (opsional)
├── .dockerignore           # jaga konteks build: hanya migrations/ yang ikut
├── mariadb/
│   └── Dockerfile          # FROM mariadb:11.4 + COPY migrations/ → initdb
├── migrations/
│   ├── 001_schema.sql      # 5 tabel + index + user aplikasi
│   └── 002_seed.sql        # admin, kasir, 4 kategori, 14 produk
├── backend/
│   ├── Dockerfile          # multi-stage: golang-alpine → alpine
│   ├── cmd/server/main.go  # config → DB → wiring → server → shutdown
│   └── internal/
│       ├── config/         # env() 12-factor + waitDB retry
│       ├── database/       # open, ping, pool
│       ├── model/          # struct domain + enum
│       ├── dto/            # request/response body + validasi
│       ├── response/       # envelope {success, data, message}
│       ├── apperr/         # galat berdomain → kode status HTTP
│       ├── repository/     # akses SQL (placeholder ?)
│       ├── service/        # aturan bisnis + transaksi ACID
│       ├── handler/        # handler HTTP + validasi body
│       ├── middleware/     # Bearer JWT + RequireRole + logging
│       └── pkg/            # token JWT, bcrypt, generator CSV/XLSX
└── frontend/
    ├── Dockerfile          # node build → nginx
    ├── nginx.conf          # SPA fallback + proxy /api → api:8081
    ├── vite.config.ts      # dev proxy /api → localhost:8081
    └── src/
        ├── api/            # axios instance + tipe DTO
        ├── store/          # zustand: auth, cart
        ├── hooks/          # useBarcodeScanner (listener global HID)
        ├── components/     # Layout, Receipt, CameraScanner, PaymentModal, ProductCard
        └── pages/          # Login, POS, Products, Categories, Transactions, Dashboard
```

## Ringkasan API

Semua endpoint berada di `/api/v1` **kecuali `GET /healthz`** yang sengaja
dipasang di root (`http://localhost:8081/healthz`): itu probe kesehatan
container, bukan bagian dari API berversi — dan dipanggil `wget` oleh
healthcheck compose, bukan oleh aplikasi.

Kecuali `POST /auth/login` dan `GET /healthz`, semua endpoint membutuhkan
`Authorization: Bearer <token>`. Envelope respons:
`{"success":true,"data":...}` atau `{"success":false,"message":"..."}`.

| Metode | Path | Akses |
| :--- | :--- | :--- |
| POST | `/auth/login` | publik |
| GET | `/auth/me` | semua login |
| GET | `/healthz` | publik — di **root**, bukan di `/api/v1` |
| GET/POST/PUT/DELETE | `/categories[/:id]` | baca: semua · tulis: admin |
| GET | `/products?search=&category_id=&page=&limit=` | semua login |
| GET | `/products/barcode/:code` | semua login (404 bila tak terdaftar) |
| POST/PUT/DELETE | `/products[/:id]` | admin |
| POST | `/transactions` | semua login (checkout ACID) |
| GET | `/transactions?start_date=&end_date=` | kasir: miliknya sendiri · admin: semua |
| GET | `/transactions/:id` | semua login |
| GET | `/reports/summary` | admin |
| GET | `/reports/charts?start_date=&end_date=` | admin |
| GET | `/reports/export?format=csv\|xlsx&start_date=&end_date=` | admin |

## Mode Pengembangan

**Penuh container** (paling mendekati produksi):

```bash
podman compose up --build
```

**Hybrid** (MariaDB + API di container, frontend dikembangkan langsung):

```bash
podman compose up -d mariadb api
cd frontend
npm install
npm run dev          # Vite di http://localhost:5173, proxy /api → :8081
```

**Backend saja di host** (tanpa container API):

```bash
cd backend
DB_DSN='simplepos:simplepos-local@tcp(localhost:3306)/simplepos?parseTime=true&charset=utf8mb4&loc=UTC' \
JWT_SECRET=belajar go run ./cmd/server
```

## Mereset Data Latihan

```bash
podman compose down -v      # -v menghapus volume db-data BESERTA isinya
podman compose up --build   # migrasi + seeder berjalan lagi dari nol
```

> `down` tanpa `-v` mempertahankan data. `down -v` **menghapus seluruh data**.

## Troubleshooting

| Gejala | Penyebab & solusi |
| :--- | :--- |
| `api` exit, log: `connection refused` | MariaDB belum siap — pastikan `depends_on: condition: service_healthy` dan healthcheck hijau (`podman ps`) |
| Login 401 padahal password benar | Seeded hash tidak cocok — reset volume agar `002_seed.sql` berjalan ulang |
| Scan barcode selalu 404 | Barcode belum terdaftar — cek `SELECT barcode FROM products;` |
| Port `8080`/`8081` sudah terpakai | Ubah sisi kiri pemetaan port di `compose.yaml` |
| Perubahan SQL tidak muncul | Initdb hanya jalan saat volume kosong — pakai `down -v` |
| CORS error saat `npm run dev` | Pastikan memakai jalur relatif `/api`, bukan `http://localhost:8081` |

## Referensi

- PRD lengkap: `roadmap/prd_aplikasi_kasir_fullstack_simplepos.md`
- Rencana materi: `plan/planning-bab-simplepos.md`
- Materi tutorial: `content/simplepos/`
