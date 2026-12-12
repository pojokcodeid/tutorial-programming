# Planning — Tutorial "Contoh Project Fullstack SimplePOS" (12 Bab)

> Sumber acuan: `roadmap/prd_aplikasi_kasir_fullstack_simplepos.md`
> Deliverable: (1) proyek contoh runnable di `examples/simplepos/`, (2) menu tutorial
> 12 pelajaran di `content/simplepos/` + 40 soal kuis.

---

## 1. Ringkasan Proyek

**SimplePOS** — aplikasi kasir (Point of Sale) end-to-end untuk toko ritel/kafe:
admin mengelola produk, kategori, pengguna, melihat grafik & mengunduh laporan;
kasir menjual lewat layar POS dengan pemindai barcode (scanner fisik HID dan kamera),
membayar tunai/non-tunai, lalu mencetak struk thermal 58mm/80mm.

Perbedaan mendasar dengan materi **Contoh Fullstack Microservices (TokoKita)**:
SimplePOS adalah **modular monolith** — SATU service Go bertingkat
(Handler → Service → Repository) dengan SATU database. Materi microservices sudah
membahas pemisahan layanan; materi ini mengajarkan **kedalaman satu aplikasi**:
transaksi ACID, RBAC, agregasi laporan, dan integrasi perangkat keras (barcode/printer).

---

## 2. Tech Stack & Keputusan

| Lapis | Pilihan | Alasan |
| :--- | :--- | :--- |
| Backend | Go + **Gin** | Sesuai PRD; pola berlapis Handler → Service → Repository |
| DB | **MariaDB 11.4** + `go-sql-driver/mysql` | ACID, `SELECT ... FOR UPDATE`, index barcode |
| Auth | **JWT** (HS256, `golang-jwt/jwt/v5`) + **bcrypt** | RBAC role `admin` / `cashier` |
| Laporan | `encoding/csv` (bawaan) + **excelize** | Ekspor CSV & XLSX |
| Frontend | **Vite + React 18 + TypeScript** | Sesuai PRD |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`) | Tanpa `tailwind.config` — cukup `@import "tailwindcss"` |
| State | **Zustand** (cart + auth) | Keranjang lintas komponen |
| HTTP | **Axios** (interceptor Bearer token) | Satu titik panggilan |
| Grafik | **Recharts** | Tren pendapatan + produk terlaris |
| Barcode kamera | **html5-qrcode** | Modal scan EAN-13/UPC/QR |
| Cetak struk | Komponen `Receipt` + `@media print` + `window.print()` | `react-to-print` disebut sebagai alternatif di materi |
| Container | **Podman** (`compose.yaml`, rootless) | Port host ≥ 1024 |

**Port (rootless-safe):** `8080` web (nginx) · `8081` API Go · `3306` MariaDB.

---

## 3. Struktur Folder

```
examples/simplepos/
├── README.md
├── compose.yaml               # mariadb + api + web, healthcheck & depends_on
├── .env.example               # salin ke .env bila ingin menimpa nilai (WEB_PORT/API_PORT/DB_PORT)
├── .gitignore
├── .dockerignore              # konteks build: hanya migrations/ yang ikut ke image mariadb
├── mariadb/
│   └── Dockerfile             # FROM mariadb:11.4 + COPY migrations/ → /docker-entrypoint-initdb.d
├── migrations/
│   ├── 001_schema.sql         # CREATE DATABASE + 5 tabel + index + user aplikasi
│   └── 002_seed.sql           # admin, cashier, 4 kategori, 14 produk (12 EAN-13 valid + 2 SKU)
├── backend/
│   ├── Dockerfile             # multi-stage: golang:1.27 → alpine:3.20 (CGO_ENABLED=0)
│   ├── .dockerignore
│   ├── go.mod / go.sum
│   ├── cmd/server/main.go
│   └── internal/
│       ├── config/config.go       # env() + waitDB retry
│       ├── database/database.go   # Open + Ping + SetMaxOpenConns
│       ├── model/model.go         # struct domain + enum
│       ├── dto/dto.go             # request/response body + validasi
│       ├── response/response.go   # envelope JSON {success,data,message}
│       ├── apperr/apperr.go       # galat berdomain -> kode status HTTP
│       ├── repository/            # user.go category.go product.go transaction.go report.go
│       ├── service/               # auth.go category.go product.go transaction.go report.go
│       ├── handler/               # auth.go category.go product.go transaction.go report.go health.go
│       ├── middleware/auth.go     # Bearer JWT + RequireRole("admin")
│       └── pkg/
│           ├── token.go           # Buat/Parse JWT
│           ├── password.go        # Hash/Compare bcrypt
│           └── export.go          # GenerateCSV / GenerateXLSX
└── frontend/
    ├── Dockerfile             # node:24-alpine build → nginx:1.27-alpine
    ├── nginx.conf             # SPA fallback + proxy /api → api:8081
    ├── package.json
    ├── vite.config.ts         # dev server proxy /api → localhost:8081
    ├── tsconfig.json / tsconfig.node.json
    ├── index.html
    └── src/
        ├── main.tsx / App.tsx         # BrowserRouter + rute + guard peran
        ├── index.css                  # @import "tailwindcss" + @media print
        ├── api/client.ts              # axios instance + interceptor token
        ├── api/types.ts               # tipe DTO bersama
        ├── store/auth.ts              # zustand: token, user, login/logout
        ├── store/cart.ts              # zustand: items, tambah/kurang/hapus, total
        ├── hooks/useBarcodeScanner.ts # listener ketikan cepat + Enter (HID)
        ├── components/
        │   ├── Layout.tsx             # sidebar + navigasi per peran
        │   ├── Receipt.tsx            # struk 58mm/80mm (hidden di layar)
        │   ├── CameraScanner.tsx      # modal html5-qrcode
        │   ├── PaymentModal.tsx       # kalkulator kembalian + metode bayar
        │   └── ProductCard.tsx
        └── pages/
            ├── Login.tsx
            ├── POS.tsx                # split-screen 65/35
            ├── Products.tsx           # tabel + form (admin)
            ├── Categories.tsx         # CRUD (admin)
            ├── Transactions.tsx       # riwayat + cetak ulang struk
            └── Dashboard.tsx          # KPI + Recharts + unduh laporan (admin)
```

---

## 4. Skema Database (MariaDB)

```sql
-- 001_schema.sql
CREATE DATABASE IF NOT EXISTS simplepos
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'simplepos'@'%' IDENTIFIED BY 'simplepos-local';
GRANT ALL PRIVILEGES ON simplepos.* TO 'simplepos'@'%';
USE simplepos;

CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin','cashier') NOT NULL DEFAULT 'cashier',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categories (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE products (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id INT UNSIGNED NULL,
  barcode     VARCHAR(64)  NOT NULL UNIQUE,     -- + INDEX utk scan
  name        VARCHAR(150) NOT NULL,
  price       DECIMAL(12,2) NOT NULL,
  stock       INT NOT NULL DEFAULT 0,
  image_url   VARCHAR(255) NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_category FOREIGN KEY (category_id)
    REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_products_barcode (barcode),
  INDEX idx_products_name (name)
) ENGINE=InnoDB;

CREATE TABLE transactions (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  user_id        INT UNSIGNED NOT NULL,
  total_amount   DECIMAL(12,2) NOT NULL,
  payment_method ENUM('cash','qris') NOT NULL,
  cash_received  DECIMAL(12,2) NOT NULL DEFAULT 0,
  change_amount  DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_trx_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_trx_created (created_at),
  INDEX idx_trx_user_created (user_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE transaction_items (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  transaction_id INT UNSIGNED NOT NULL,
  product_id     INT UNSIGNED NOT NULL,
  quantity       INT NOT NULL,
  unit_price     DECIMAL(12,2) NOT NULL,   -- SNAPSHOT harga saat jual
  subtotal       DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_item_trx FOREIGN KEY (transaction_id)
    REFERENCES transactions(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES products(id),
  INDEX idx_item_trx (transaction_id)
) ENGINE=InnoDB;
```

**Seed (`002_seed.sql`)** — bcrypt hash cost 10 (dihasilkan sekali, disisipkan sebagai literal):

| user | password | role |
| :--- | :--- | :--- |
| `admin` | `admin123` | admin |
| `kasir` | `kasir123` | cashier |

Kategori: Minuman, Makanan, Snack, Kebersihan.
Produk 12 item dengan **EAN-13 valid** (checksum benar) agar fitur scan langsung bisa diuji, mis.
`8991002143017`, `8991002143024`, dst. + beberapa barcode non-EAN (SKU internal) untuk variasi.

---

## 5. Kontrak API

Envelope respons (konsisten di seluruh endpoint):

```jsonc
// sukses
{ "success": true,  "data": { ... }, "message": "opsional" }
// gagal
{ "success": false, "message": "penjelasan manusiawi" }
```

Semua endpoint di bawah prefix `/api/v1`. Kecuali `POST /auth/login` dan `GET /healthz`,
semua butuh `Authorization: Bearer <token>`.

### 5.1 Autentikasi
| Method | Path | Akses | Catatan |
| :--- | :--- | :--- | :--- |
| POST | `/auth/login` | publik | body `{username,password}` → `{token, user:{id,name,username,role}}` |
| GET | `/auth/me` | semua login | profil user dari klaim JWT |
| GET | `/healthz` | publik | `{"status":"ok"}` tanpa envelope |

### 5.2 Kategori
| Method | Path | Akses |
| :--- | :--- | :--- |
| GET | `/categories` | semua login |
| POST | `/categories` | admin — body `{name}` → 201 |
| PUT | `/categories/:id` | admin — body `{name}` |
| DELETE | `/categories/:id` | admin → 204 |

### 5.3 Produk
| Method | Path | Akses | Query |
| :--- | :--- | :--- | :--- |
| GET | `/products` | semua login | `search`, `category_id`, `page`, `limit` → `{items, total, page, limit}` |
| GET | `/products/barcode/:code` | semua login | 404 bila tak terdaftar |
| POST | `/products` | admin | `{category_id,barcode,name,price,stock,image_url}` → 201 |
| PUT | `/products/:id` | admin | sebagian field boleh kosong; `stock` juga bisa diubah manual |
| DELETE | `/products/:id` | admin → 204 |

### 5.4 Transaksi (checkout ACID)
`POST /transactions` — body:

```jsonc
{
  "payment_method": "cash",           // "cash" | "qris"
  "cash_received": 100000,            // wajib bila cash, >= total
  "items": [ { "product_id": 3, "quantity": 2 } ]
}
```

Alur service: `BEGIN` → per item `SELECT price, stock FROM products WHERE id=? FOR UPDATE`
→ bila `stock < qty` maka `ROLLBACK` + **422** → `UPDATE products SET stock=stock-qty`
→ `INSERT transactions` (snapshot total dihitung **di server** dari harga DB)
→ `INSERT transaction_items` (unit_price = harga hasil lock) → `COMMIT`.

Balas **201** dengan `{transaction:{...,items:[...]}}` (data lengkap untuk cetak struk).

`GET /transactions?start_date=&end_date=&page=&limit=` — daftar (kasir hanya miliknya sendiri).
`GET /transactions/:id` — detail lengkap + items (untuk cetak ulang).

### 5.5 Laporan (admin only)
| Method | Path | Query | Isi `data` |
| :--- | :--- | :--- | :--- |
| GET | `/reports/summary` | — | `{today_revenue, today_transactions, today_items, avg_cart}` |
| GET | `/reports/charts` | `start_date`, `end_date` | `{revenue:[{date,revenue,transactions}], top_products:[{name,qty,revenue}]}` |
| GET | `/reports/export` | `format=csv\|xlsx`, `start_date`, `end_date`, `payment_method` | file unduhan (`Content-Disposition: attachment`) |

Kolom ekspor: `invoice_number, created_at, cashier, payment_method, total_items, total_amount, items_detail`.

**Sanitasi tanggal:** format `YYYY-MM-DD` divalidasi dengan `time.Parse("2006-01-02", ...)`;
nilai rusak → **422**, bukan diteruskan ke query.

---

## 6. Outline 12 Bab

| # | File | id | Judul | Chapter | Durasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `01-pengenalan-simplepos.js` | `sp-pengenalan` | Pengenalan & Arsitektur SimplePOS | Fondasi | 14 menit |
| 2 | `02-setup-podman-mariadb.js` | `sp-podman` | Setup Podman & MariaDB | Fondasi | 13 menit |
| 3 | `03-skema-database-seeder.js` | `sp-database` | Skema Database & Seeder | Fondasi | 15 menit |
| 4 | `04-fondasi-backend-go.js` | `sp-go-fondasi` | Fondasi Backend Go: Lapisan & Konfigurasi | Backend Go | 16 menit |
| 5 | `05-auth-jwt-rbac.js` | `sp-auth` | Autentikasi JWT & RBAC | Backend Go | 16 menit |
| 6 | `06-crud-produk-kategori.js` | `sp-crud` | CRUD Produk, Kategori & Lookup Barcode | Backend Go | 18 menit |
| 7 | `07-transaksi-acid.js` | `sp-transaksi` | Transaksi Kasir ACID & Konsistensi Stok | Backend Go | 18 menit |
| 8 | `08-laporan-analitik.js` | `sp-laporan` | Laporan & Agregasi SQL untuk Grafik | Laporan | 15 menit |
| 9 | `09-ekspor-csv-excel.js` | `sp-ekspor` | Ekspor CSV & Excel | Laporan | 13 menit |
| 10 | `10-frontend-pos-cart.js` | `sp-frontend` | Frontend POS & Keranjang (Zustand) | Frontend | 17 menit |
| 11 | `11-scanner-struk.js` | `sp-scanner` | Scanner Barcode & Cetak Struk Thermal | Frontend | 17 menit |
| 12 | `12-dashboard-integrasi-rilis.js` | `sp-rilis` | Dashboard, Integrasi & Rilis Container | Rilis | 16 menit |

### Isi pokok tiap bab

1. **Pengenalan** — alur data POS dari scan sampai struk; perbandingan monolith-berlapis vs
   microservices (TokoKita); diagram arsitektur (SVG); susunan folder; daftar endpoint.
2. **Podman** — `podman machine start`, `compose.yaml` tiga service, healthcheck MariaDB,
   `depends_on: condition: service_healthy`, port rootless ≥1024, `podman logs/ps/stats`.
3. **Database** — DDL lima tabel, ENUM vs CHECK, FK + `ON DELETE SET NULL`, index barcode
   (mengapa UNIQUE + INDEX), **migrasi dibakar ke image** MariaDB lewat `mariadb/Dockerfile`
   (`COPY migrations/ /docker-entrypoint-initdb.d/`) — bukan bind mount, karena folder host
   harus dibagikan ke podman machine dan galat `statfs ... no such file or directory` membuat
   compose gagal — anatomi seeder bcrypt & EAN-13 checksum.
4. **Fondasi Go** — pola berlapis (handler→service→repository) dan alasan pemisahannya,
   `config.env()` 12-factor, `waitDB` retry, response envelope, `apperr` → kode status,
   urutan shutdown, wiring manual di `main.go`.
5. **Auth & RBAC** — bcrypt cost, alasan tidak menyimpan plaintext, klaim JWT (`sub`,`role`,`exp`),
   middleware Bearer, penjaga peran `RequireRole("admin")`, kenapa token bukan sesi di DB.
6. **CRUD Produk** — validasi body, `sql.ErrNoRows` → 404, 422 vs 400, pagination/search,
   endpoint barcode (404 saat scan gagal), `DELETE` kategori dengan `ON DELETE SET NULL`.
7. **Transaksi ACID** — `BEGIN/COMMIT/ROLLBACK`, `SELECT ... FOR UPDATE` vs race condition,
   snapshot harga, total dihitung server, stok minus, rollback saat stok kurang, invoice harian.
8. **Laporan** — `GROUP BY DATE(created_at)`, top produk via JOIN + `SUM(quantity)`,
   filter tanggal tersanitasi, beda `summary` vs `charts`, N+1 query.
9. **Ekspor** — `encoding/csv` (writer buffered, BOM UTF-8 untuk Excel), excelize, header
   `Content-Disposition`, streaming vs buffer, batas baris.
10. **Frontend POS** — Vite+TS+Tailwind v4, axios interceptor, store Zustand cart (aksi + selector
    total), split-screen 65/35, filter kategori + search, guard rute per peran.
11. **Scanner & Struk** — hook `useBarcodeScanner` (ketikan cepat + Enter), debounce/timeout,
    modal html5-qrcode, komponen Receipt 58mm/80mm, `@media print` menyembunyikan UI,
    kembalian otomatis, cetak ulang dari riwayat.
12. **Dashboard & Rilis** — Recharts (LineChart tren, BarChart top produk), KPI cards,
    tombol unduh CSV/XLSX, integrasi E2E checklist, Dockerfile multi-stage, nginx proxy `/api`,
    `podman compose up --build`.

---

## 7. Kuis — 40 soal (`content/simplepos/quiz-questions.js`)

- Namespace: `window.SIMPLEPOS_QUIZ_POOL`
- id: `simplepos01` … `simplepos40`
- Sebaran indeks jawaban: **10 soal tiap opsi 0/1/2/3**
- Cakupan seimbang: bab 1–3 (10 soal), bab 4–7 (14 soal), bab 8–9 (6 soal), bab 10–12 (10 soal)
- Gaya penjelasan: seperti `content/fullstack/quiz-questions.js` — `explain` panjang,
  menjelaskan mengapa jawaban benar DAN mengapa opsi lain salah.

---

## 8. Registrasi di Situs

1. `content/simplepos/*.js` → push ke `window.SIMPLEPOS_LESSONS` (dan `SIMPLEPOS_QUIZ_POOL`).
2. `js/content.js` → tambah entri `simplepos:` tepat **setelah** `fullstack:`,
   `icon: 'assets/logos/simplepos.svg'`, `color: '#16A34A'`,
   `lessons: (window.SIMPLEPOS_LESSONS || []).slice()`,
   `quizPool: (window.SIMPLEPOS_QUIZ_POOL || []).slice()`, plus `refs`.
   Tambahkan `simplepos: t.simplepos` pada baris `return`.
3. `index.html` → sisipkan `<script>` 13 file (quiz + 12 bab) **setelah** blok `content/fullstack/`,
   sebelum `js/content.js`.
4. `README.md` → tambah ke daftar materi, baris struktur folder, dan baris referensi.
5. Ikon: `assets/logos/simplepos.svg` (baru).

---

## 9. Checklist Pengerjaan

- [x] Dokumen planning ini
- [ ] `examples/simplepos/` lengkap & terverifikasi build (`go build`, `npm run build`)
- [ ] `compose.yaml` valid (podman compose config)
- [ ] 12 file pelajaran + 1 file kuis, sintaks JS valid (`node --check`)
- [ ] Registrasi content.js + index.html + README
- [ ] Ikon SVG
