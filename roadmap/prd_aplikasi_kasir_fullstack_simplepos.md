# Product Requirements Document (PRD): Aplikasi Kasir (Point of Sale / POS) Fullstack

## 1. Informasi Umum & Tujuan Proyek
* **Nama Produk:** SimplePOS (Contoh Aplikasi Kasir Fullstack)
* **Tujuan Proyek:** Membangun aplikasi Point of Sale (POS) *end-to-end* yang bersih, terstruktur, dan siap produksi sebagai referensi pembelajaran atau portofolio arsitektur *fullstack* modern.
* **Target Pengguna (Developer):** Pengembang yang ingin mempelajari integrasi RESTful API berbasis Golang, manajemen relasi dan agregasi data di MariaDB, serta pengelolaan *state*, integrasi perangkat keras (*barcode scanner* & printer), dan visualisasi data di ReactJS.
* **Target Pengguna (End-User):** Pemilik toko ritel kecil/kafe (Admin) dan staf kasir (Cashier).

---

## 2. Arsitektur & Tech Stack
* **Frontend:** 
  * ReactJS (Vite + TypeScript)
  * Tailwind CSS untuk *styling*
  * Axios / Fetch untuk HTTP client
  * Zustand / React Context untuk *state management* keranjang belanja
  * **Recharts** (atau Chart.js) untuk visualisasi grafik
  * **`html5-qrcode`** untuk scan barcode via kamera perangkat
  * **`react-to-print`** / CSS `@media print` untuk cetak struk thermal
* **Backend:** 
  * Golang (Gin / Fiber / Echo) dengan pola arsitektur berlapis (*Handler → Service → Repository*)
  * **`encoding/csv`** (bawaan Go) atau **`excelize`** untuk generasi file laporan
* **Database:** 
  * MariaDB (`go-sql-driver/mysql` atau GORM/sqlx) dengan dukungan transaksi ACID dan *indexing* pada kolom `barcode`
* **Autentikasi:** 
  * JWT (JSON Web Token) dengan *role-based access control* (RBAC)

---

## 3. Ruang Lingkup Fitur (Scope)

### 3.1. Autentikasi & Manajemen Pengguna
* **Login:** Masuk menggunakan username/email dan password.
* **Role-Based Access Control (RBAC):**
  * **Admin:** Akses penuh ke manajemen produk, kategori, pengguna, grafik analitik, dan ekspor laporan.
  * **Kasir:** Akses terbatas pada layar transaksi kasir (POS), pemindaian barcode, cetak struk, dan riwayat transaksi harian miliknya.

### 3.2. Manajemen Produk & Kategori (Admin)
* **CRUD Kategori:** Membuat, melihat, mengubah, dan menghapus kategori produk.
* **CRUD Produk & Barcode:** Mengelola data produk meliputi **Kode Barcode / SKU (unik)**, nama, harga jual, stok saat ini, kategori, dan URL gambar. Mendukung input barcode menggunakan alat *scanner* fisik saat mendaftarkan produk baru.
* **Manajemen Stok Dasar:** Stok berkurang otomatis saat transaksi berhasil dan dapat diperbarui manual oleh Admin.

### 3.3. Layar Transaksi Kasir / POS (Kasir & Admin)
* **Katalog & Pencarian:** Menampilkan produk dalam bentuk *grid* dengan filter kategori dan pencarian cepat.
* **Baca Barcode (Dua Mode):**
  * **Hardware USB/Bluetooth Scanner (HID Mode):** Mendeteksi input ketikan cepat dari alat *barcode scanner* secara global di halaman POS (tanpa harus klik kolom pencarian terlebih dahulu) dan langsung menambahkan produk ke keranjang (atau menambah kuantitas jika sudah ada).
  * **Kamera Perangkat (Webcam / HP):** Tombol buka modal kamera menggunakan `html5-qrcode` untuk memindai barcode EAN-13, UPC, atau QR Code produk.
* **Keranjang Belanja (Cart):** Menambah/mengurangi kuantitas (`+`/`-`), menghapus item, dan menghitung subtotal, pajak (opsional), serta total akhir secara *real-time*.
* **Pembayaran & Checkout:** Mendukung metode Tunai (dengan kalkulator kembalian otomatis) dan Non-Tunai (QRIS/Kartu - simulasi), disertai validasi stok.
* **Cetak Struk (Thermal Receipt Printing):**
  * Tampilan pratinjau struk berformat kertas thermal (**58mm** atau **80mm**) berisi header toko, nomor invoice, tanggal/jam, nama kasir, daftar item, total, nominal bayar, dan kembalian.
  * Mendukung **Auto-Print** (opsional setelah checkout selesai) dan tombol **Cetak Ulang Struk** pada halaman riwayat transaksi menggunakan tata letak khusus `@media print`.

### 3.4. Riwayat Transaksi, Grafik & Download Laporan (Admin)
* **Grafik Analitik (Dashboard):**
  * **Grafik Tren Pendapatan (Line/Bar Chart):** Visualisasi omzet penjualan harian/bulanan berdasarkan rentang tanggal.
  * **Grafik Produk Terlaris (Horizontal Bar / Pie Chart):** Menampilkan 5–10 produk dengan kuantitas penjualan tertinggi atau kontribusi kategori.
* **Download Report (Ekspor Laporan):**
  * Mengunduh laporan penjualan dalam format **CSV** atau **Excel (`.xlsx`)** berdasarkan filter rentang tanggal (`start_date` & `end_date`) dan metode pembayaran.
  * Kolom laporan mencakup: Nomor Invoice, Tanggal & Waktu, Nama Kasir, Metode Pembayaran, Total Item, Total Nominal, dan rincian produk.
* **Riwayat & Detail Transaksi:** Daftar transaksi lengkap dengan filter tanggal/invoice serta modal pratinjau/cetak ulang struk.

---

## 4. Desain Skema Database (MariaDB)

| Nama Tabel | Kolom Utama | Tipe Data & Keterangan |
| :--- | :--- | :--- |
| **`users`** | `id`, `name`, `username`, `password_hash`, `role`, `created_at` | `role`: ENUM(`'admin'`, `'cashier'`) |
| **`categories`** | `id`, `name`, `created_at` | `name`: VARCHAR(100) UNIQUE |
| **`products`** | `id`, `category_id`, `barcode`, `name`, `price`, `stock`, `image_url`, `created_at` | `barcode`: VARCHAR(64) UNIQUE + INDEX untuk pencarian cepat saat scan, `price`: DECIMAL(12,2), `stock`: INT |
| **`transactions`** | `id`, `invoice_number`, `user_id`, `total_amount`, `payment_method`, `cash_received`, `change_amount`, `created_at` | `invoice_number`: VARCHAR(50) UNIQUE, `payment_method`: ENUM(`'cash'`, `'qris'`) |
| **`transaction_items`** | `id`, `transaction_id`, `product_id`, `quantity`, `unit_price`, `subtotal` | Menyimpan *snapshot* harga saat transaksi terjadi (`unit_price`) |

---

## 5. Spesifikasi API Endpoints (Golang Backend)

Semua *endpoint* (kecuali login) membutuhkan header `Authorization: Bearer <token>`.

### Autentikasi
* `POST /api/v1/auth/login` — Autentikasi user dan mengembalikan JWT token.
* `GET /api/v1/auth/me` — Mengambil profil dan *role* user yang sedang login.

### Kategori & Produk
* `GET /api/v1/categories` — Mengambil semua kategori.
* `POST /api/v1/categories` — Membuat kategori baru *(Admin only)*.
* `GET /api/v1/products` — Mengambil daftar produk (`?search=...&category_id=...`).
* `GET /api/v1/products/barcode/:code` — Mencari satu produk secara spesifik berdasarkan kode barcode hasil scan (mengembalikan `404` jika tidak terdaftar).
* `POST /api/v1/products` — Menambah produk baru beserta kode barcode *(Admin only)*.
* `PUT /api/v1/products/:id` — Mengubah data/stok produk *(Admin only)*.
* `DELETE /api/v1/products/:id` — Menghapus produk *(Admin only)*.

### Transaksi, Grafik & Laporan
* `POST /api/v1/transactions` — Memproses checkout keranjang belanja dengan **Database Transaction (`BEGIN` ... `COMMIT`/`ROLLBACK`)**.
* `GET /api/v1/transactions` — Mengambil riwayat transaksi (`?start_date=...&end_date=...`).
* `GET /api/v1/transactions/:id` — Mengambil detail item transaksi (digunakan juga untuk data cetak ulang struk).
* `GET /api/v1/reports/summary` — Metrik ringkasan hari ini (total omzet, jumlah transaksi, total item terjual) *(Admin only)*.
* `GET /api/v1/reports/charts` — Mengambil data agregasi untuk grafik tren penjualan harian dan top produk (`?start_date=...&end_date=...`) *(Admin only)*.
* `GET /api/v1/reports/export` — Menghasilkan dan mengunduh file laporan (`?format=csv|xlsx&start_date=...&end_date=...`) dengan header `Content-Disposition: attachment` *(Admin only)*.

---

## 6. Rancangan Antarmuka Utama (ReactJS Frontend)

1. **Halaman Login (`/login`):** Form login dengan validasi input dan penyimpanan token.
2. **Halaman POS Kasir (`/pos`):**
   * *Layout Split-Screen:* Panel kiri (65%) berisi filter kategori, *search bar*, tombol **Scan Kamera**, dan kartu produk; Panel kanan (35%) berisi daftar item di keranjang, kalkulasi total, dan tombol **Bayar**.
   * *Listener Barcode Global:* Custom React Hook (`useBarcodeScanner`) yang menangkap ketikan cepat diakhiri tombol `Enter` dari scanner fisik dan memanggil `GET /api/v1/products/barcode/:code`.
   * *Komponen Struk Thermal (Hidden on Screen, Visible on Print):* Komponen khusus berlebar `58mm`/`80mm` dengan font monospace agar hasil cetak rapi di printer kasir maupun PDF.
3. **Halaman Manajemen Produk (`/products`):** Tabel data produk, indikator stok menipis, serta form tambah/edit yang mendukung *auto-fill* barcode dari scanner.
4. **Halaman Dashboard & Laporan (`/dashboard`):**
   * *Baris 1:* Filter rentang tanggal & tombol **Download Report (CSV / Excel)**.
   * *Baris 2:* Kartu KPI ringkas (Pendapatan, Jumlah Transaksi, Rata-rata Keranjang).
   * *Baris 3:* Dua komponen grafik berdampingan (**Grafik Tren Penjualan** dan **Grafik Produk Terlaris**).
   * *Baris 4:* Tabel riwayat transaksi dengan tombol aksi **Lihat & Cetak Struk**.

---

## 7. Non-Functional Requirements (Standar Kualitas Fullstack)
* **Konsistensi Data:** Penggunaan `SQL Transaction` dan `SELECT ... FOR UPDATE` saat checkout untuk mencegah *race condition* stok.
* **Keamanan & Validasi:** Sanitasi parameter tanggal pada query laporan dan pembatasan akses endpoint laporan/grafik khusus role `admin`.
* **Pengalaman Cetak Optimal:** CSS `@media print` diatur untuk menyembunyikan seluruh elemen navigasi/tombol UI dan mengatur margin kertas ke `0` agar printer thermal tidak mencetak kertas kosong berlebih.
* **Setup Mudah:** Menyertakan `docker-compose.yml` untuk MariaDB, `.env.example`, serta *database seeder* (akun admin default dan produk dengan barcode valid seperti EAN-13 agar fitur scan langsung bisa diuji).

---

## 8. Tahapan Pengembangan (Milestones)

1. **Fase 1: Setup & Database** — Inisialisasi repositori, setup MariaDB via Docker, skema migrasi SQL dengan index barcode, dan *seeding* data contoh.
2. **Fase 2: Core Backend (Golang)** — Autentikasi JWT, CRUD Produk/Kategori, endpoint lookup barcode, dan endpoint Transaksi ACID.
3. **Fase 3: Reporting & Analytics Backend** — Pembuatan query agregasi SQL untuk data grafik (`GROUP BY DATE(...)`) serta generator file CSV/Excel.
4. **Fase 4: Core Frontend & Hardware Integration (ReactJS)** — Halaman POS, integrasi scanner fisik & kamera, serta komponen cetak struk thermal.
5. **Fase 5: Dashboard & Finalisasi** — Integrasi grafik Recharts, tombol unduh laporan, pengujian *end-to-end*, dan penulisan `README.md`.