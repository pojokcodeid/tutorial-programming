# Pelajaran 8 — Arsitektur & Modularisasi Proyek

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 7 (CRUD REST API), paham konsep `mod`, `pub`, dan `use` di Rust

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan peran `pub`, `pub(crate)`, dan visibility privat pada module Rust.
- Membaca struktur folder sample project dan menyebutkan tanggung jawab tiap layer.
- Menerapkan pemisahan routes, handlers, services, repositories, models, DTOs, errors, dan config.
- Mendefinisikan application state terpusat dan melakukan dependency injection lewat state serta parameter.
- Memutuskan kapan sebuah abstraksi trait dibutuhkan dan kapan justru berlebihan.
- Memisahkan domain logic dari detail HTTP dan SQL.

---

## Kenapa struktur menentukan umur proyek

Pada pelajaran sebelumnya semua kode bisa muat di beberapa file, tetapi begitu modul `auth`, `inventory`, dan `orders` masuk, kebiasaan buruk mulai terasa: `main.rs` membengkak, handler menyimpan SQL, dan menambah satu endpoint berarti membuka lima file sekaligus. Masalahnya baru terasa ketika kamu harus mengubah satu aturan bisnis tetapi tidak tahu harus mulai dari file yang mana.

Struktur yang rapi bukan soal estetika — ia menentukan berapa lama proyekmu bisa bertahan saat tim dan fitur terus bertambah. **Setiap keputusan perubahan kode seharusnya hanya mengganggu satu modul, bukan seluruh proyek.**

```text
# bentuk yang sehat                    # bentuk yang sakit
src/main.rs        (40 baris)          src/main.rs       (900 baris)
src/app.rs         (wiring)            ├─ routes, handler,
src/modules/                           │  service, SQL,
  auth/    (6 file)                    │  DTO, semua campur
  users/   (6 file)                    └─ satu file untuk
  products/ (6 file)                       12 endpoint
```

Perbandingan ini menegaskan bahwa ukuran `main.rs` yang tipis adalah tanda sehat: file itu hanya merangkai komponen, sedangkan logika hidup di dalam module masing-masing.

---

## Struktur folder sample project

Berikut struktur lengkap `examples/rust-restapi-podman/` yang akan dipakai dari pelajaran ini sampai proyek akhir. Setiap folder punya alasan keberadaan sendiri, dan kamu akan menemukan pola yang sama ketika menambah modul baru. Bacalah sekali sekarang — di pelajaran berikutnya kamu akan bekerja di dalam struktur ini setiap hari.

```text
examples/rust-restapi-podman/
├── Cargo.toml
├── podman-compose.yml
├── migrations/
│   ├── 20261205090001_create_users_categories_products.sql
│   ├── 20261205091500_create_inventory.sql
│   └── 20261206103000_create_orders.sql
├── src/
│   ├── main.rs            # titik masuk: baca config, connect DB, jalankan server
│   ├── lib.rs             # deklarasi module publik agar bisa dipakai tests/
│   ├── app.rs             # AppState + perakitan seluruh router
│   ├── config/
│   │   └── mod.rs         # baca environment variable dengan fallback aman
│   ├── database/
│   │   ├── mod.rs
│   │   └── pool.rs        # pembuatan MySqlPool + opsi koneksi
│   ├── errors/
│   │   └── mod.rs         # AppError + pemetaan ke HTTP status
│   ├── middleware/
│   │   ├── mod.rs
│   │   ├── auth.rs        # ekstraksi JWT → CurrentUser
│   │   └── request_id.rs  # request ID untuk logging
│   ├── modules/
│   │   ├── auth/          # routes, handlers, service, repository, dto
│   │   ├── users/
│   │   ├── categories/
│   │   ├── products/
│   │   ├── inventory/     # stock adjustments & movements
│   │   ├── orders/        # order + order_items + transaksi
│   │   └── reports/       # agregasi penjualan
│   └── utils/
│       └── mod.rs
└── tests/
    └── api_test.rs        # integration test lewat HTTP ke server nyata
```

Struktur di atas bersifat kontrak: menambah modul berarti menambah satu folder baru di `src/modules/` tanpa mengubah module lain, dan folder `migrations/` tetap berada di root karena menyangkut seluruh aplikasi.

---

## Module dan visibility di Rust

Rust memberi kontrol ketat terhadap apa yang bisa diakses dari luar module. Kebiasaan yang dipakai sample project: semua *entry point* modul bersifat `pub`, sedangkan detail implementasi tetap privat.

```rust
// src/modules/users/mod.rs
pub mod dto;         // tipe request/response, dipakai handler & tests
pub mod handlers;    // fungsi endpoint
pub mod repository;  // seluruh query users
pub mod routes;      // daftar endpoint
pub mod service;     // alur bisnis users
mod model;           // hanya dipakai di dalam modul users
```

Dengan `mod model;` tanpa `pub`, tipe internal `User` tidak bisa disentuh dari modul lain — pintu keluar yang tersedia hanyalah DTO yang kamu eksposikan secara sadar.

| Visibilitas | Arti | Contoh pemakaian |
|-------------|------|-----------------|
| `pub` | Bisa diakses dari mana saja dalam dependency graph | `pub struct AppState`, `pub mod handlers` |
| `pub(crate)` | Hanya dalam satu crate/binary ini | util yang dipakai semua modul tapi bukan API publik |
| privat (tanpa awalan) | Hanya dalam module itu sendiri & anaknya | field repository, helper internal |

---

## Tanggung jawab tiap layer

Setiap layer menjawab satu pertanyaan. Begitu satu layer mencoba menjawab dua pertanyaan sekaligus, di situlah kode mulai sulit dirawat.

| Layer | File | Menjawab pertanyaan | Tidak boleh berisi |
|-------|------|--------------------|--------------------|
| Routes | `routes.rs` | Endpoint mana yang tersedia? | Logika bisnis & SQL |
| Handlers | `handlers.rs` | Request ini mau apa & balas status berapa? | String SQL |
| Services | `service.rs` | Apa aturan bisnisnya? Urutan langkahnya bagaimana? | `Json<T>`, `Path<i64>` Axum |
| Repositories | `repository.rs` | Bagaimana cara bertanya ke MariaDB? | Pemilihan status code |
| Models & DTO | `model.rs`, `dto.rs` | Seperti apa bentuk data? | Query & perhitungan HTTP |
| Errors | `errors/mod.rs` | Error ini jadi status berapa? | Logika bisnis |
| Config | `config/mod.rs` | Nilai environment apa yang dipakai? | Koneksi jaringan |

Kalau kamu menemukan string `SELECT` di file selain `repository.rs`, atau status code `404` di luar `handlers.rs`/`errors/`, struktur itu sudah melanggar batas layer dan sebaiknya segera diperbaiki.

---

## Application state terpusat

Axum menyediakan `State<T>` untuk berbagi data ke seluruh handler. Alih-alih mendaftarkan lima state terpisah, sample project menggabungkannya dalam satu struct `AppState`.

```rust
// src/app.rs
use sqlx::MySqlPool;

#[derive(Clone)]
pub struct AppState {
    pub pool: MySqlPool,
    pub config: crate::config::Config,
    pub users: crate::modules::users::service::UserService,
    pub products: crate::modules::products::service::ProductService,
    pub orders: crate::modules::orders::service::OrderService,
}

pub fn build(state: AppState) -> axum::Router {
    axum::Router::new()
        .nest("/api/health", crate::modules::health::routes())
        .nest("/api/users", crate::modules::users::routes::routes(state.clone()))
        .nest("/api/products", crate::modules::products::routes::routes(state.clone()))
        .with_state(state)
}
```

Karena `AppState` meng-`derive(Clone)` dan Axum membagikannya lewat `Arc` di balik layar, seluruh handler dapat memakai `State<AppState>` yang sama tanpa biaya koneksi ganda — pool database tetap satu untuk seluruh aplikasi.

---

## Dependency injection lewat state dan parameter

Dependency injection di Rust tidak membutuhkan framework: cukup lewat parametrisasi. Handler menerima state dari Axum, lalu service dan repository menerima data yang mereka butuhkan sebagai argumen biasa.

```rust
use axum::extract::{Query, State};
use axum::Json;
use crate::app::{ApiResponse, AppState};

pub async fn list_products(
    State(state): State<AppState>,
    Query(params): Query<ListProductsParams>,
) -> Result<Json<ApiResponse<Vec<ProductResponse>>>, AppError> {
    let items = state.products.list(params).await?;
    Ok(Json(ApiResponse::success(items)))
}
```

Dua bentuk injeksi dipakai bergantian: **state** untuk dependensi berat yang hidup sepanjang aplikasi (pool, config, service), dan **parameter** untuk data milik request (path, query, body). Manfaatnya langsung terasa saat testing — cukup ganti `MySqlPool` dengan pool ke database uji, seluruh rantai tetap berjalan tanpa ada kode yang diubah.

---

## Repository tanpa berlebihan

Pola repository berarti semua query berkumpul di satu tempat, tetapi itu tidak otomatis berarti menulis trait untuk setiap hal. Mulailah dari bentuk paling sederhana yang tetap rapi.

```rust
// src/modules/products/repository.rs
pub struct ProductRepository {
    pool: MySqlPool,
}

impl ProductRepository {
    pub fn new(pool: MySqlPool) -> Self {
        Self { pool }
    }

    pub async fn find_by_category(&self, category_id: i64) -> Result<Vec<Product>, sqlx::Error> {
        sqlx::query_as::<_, Product>(
            "SELECT id, category_id, name, price, stock, created_at, updated_at
             FROM products WHERE category_id = ? ORDER BY id",
        )
        .bind(category_id)
        .fetch_all(&self.pool)
        .await
    }
}
```

Bentuk `struct` plus `impl` seperti ini sudah cukup untuk hampir semua proyek. Penambahan trait baru sebaiknya ditunda sampai kebutuhannya nyata terlihat.

| Situasi | Perlu trait abstraksi? | Alasan |
|---------|------------------------|--------|
| Hanya ada satu implementasi MariaDB | Tidak | Trait hanya menambah lapisan tanpa manfaat |
| Unit test perlu mock repository | Biasanya tidak | Injeksi service sudah cukup, atau pakai database uji nyata |
| Ada dua backend berbeda (MariaDB & SQLite) | Ya | Dua implementasi harus bisa dipakai bergantian |
| Tim besar & modul dimiliki tim berbeda | Ya | Kontrak eksplisit mengurangi komunikasi |

---

## Memisahkan domain logic dari HTTP dan SQL

Aturan bisnis yang tidak tergantung HTTP maupun database sebaiknya hidup sebagai fungsi Rust murni: mudah diuji tanpa server, tanpa pool, dan tanpa mock.

```rust
// src/modules/orders/domain.rs — murni Rust, tanpa Axum dan tanpa SQL
pub fn order_total(items: &[(u32, i64)]) -> i64 {
    items.iter().map(|(qty, unit_price)| i64::from(*qty) * unit_price).sum()
}

pub fn can_apply_stock_change(current: i32, delta: i32) -> bool {
    current + delta >= 0
}
```

Fungsi seperti `order_total` dan `can_apply_stock_change` tidak pernah tahu dari mana `items` berasal — mau dari body JSON, dari database, atau dari data test, hasilnya sama. HTTP hanya mengurus transportasi, SQL hanya mengurus penyimpanan, dan domain logic tetap menjadi satu-satunya tempat aturan bisnis didefinisikan.

---

## Lab — tinjau struktur nyata

Buktikan dengan perintah bahwa layer sample project benar-benar terpisah:

```bash
cd examples/rust-restapi-podman && podman compose up --build -d

# 1) seluruh file Rust beserta urutannya
find src -name "*.rs" | sort

# 2) file mana saja yang memuat SQL?
grep -rln "SELECT\|INSERT\|UPDATE " src --include=*.rs

# 3) seberapa tipis entry point-nya?
wc -l src/main.rs src/app.rs
```

**Ekspektasi:** perintah kedua hanya menunjukkan file `repository.rs` (dan sedikit `migrations/` yang tidak ikut tercetak), sementara `main.rs` dan `app.rs` tetap di kisaran puluhan baris karena keduanya hanya membaca config, membuat pool, lalu merangkai router.

---

## Kesalahan umum

- Menaruh string SQL di dalam handler karena "cuma satu query ini" — kebiasaan kecil ini yang membuat file handler membengkak di proyek produksi.
- Membuat trait untuk setiap repository sejak baris pertama, padahal baru ada satu implementasi; abstraksi dini bikin kode susah dibaca tanpa manfaat.
- Membuat `AppState` versi dua, tiga, dan seterusnya per modul, sehingga pool database terpisah-pisah dan koneksi cepat habis.
- Membiarkan modul saling menyatu seperti `orders` mengimpor `products::repository` langsung — biarkan `service` menjadi perantara.
- Menaruh aturan bisnis di dalam handler atau di dalam query SQL, sehingga aturan itu tidak bisa diuji tanpa server dan tanpa database.
- Menambahkan module baru tanpa mendaftarkannya di `mod.rs`, lalu bingung ketika `cargo build` melaporkan `file not found for module`.

---

## Rangkuman

- **`pub` mengontrol pintu module**: ekspos entry point, simpan detail implementasi sebagai privat.
- Struktur sample project: `config`, `database`, `errors`, `middleware`, `modules/*`, `utils`, `migrations`, `tests`.
- Tiap layer punya satu tanggung jawab: routes mendaftar, handler memilih status, service mengatur bisnis, repository menjalankan SQL.
- **`AppState` terpusat** menjadi wadah dependency (pool, config, service) yang di-`clone` aman karena di-balik `Arc`.
- Dependency injection cukup lewat `State<T>` untuk dependensi berat dan parameter untuk data request.
- Trait abstraksi baru ditulis ketika ada lebih dari satu implementasi atau kebutuhan mock yang nyata — bukan sekadar "siapa tahu nanti".
- Domain logic berupa fungsi murni, bebas dari HTTP dan SQL, sehingga mudah diuji.

---

## Latihan

1. Gambar struktur folder proyekmu sendiri memakai pola `modules/<nama>/` dan tuliskan 6 file apa saja yang wajib ada di dalamnya.
2. Jelaskan perbedaan `pub`, `pub(crate)`, dan module privat dengan satu contoh konkret dari struktur di atas.
3. Tuliskan daftar 7 layer beserta satu "tidak boleh" untuk tiap layer seperti tabel tanggung jawab di pelajaran ini.
4. Kapan kamu akan menulis trait untuk repository, dan kapan kamu menolaknya? Berikan dua skenario berbeda.
5. Pindahkan aturan "harga tidak boleh negatif" dari handler ke fungsi domain murni, lalu jelaskan kenapa unit test-nya jadi lebih mudah.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Module** | Satuan organisasi kode Rust yang punya batas visibilitas sendiri. |
| **Visibility** | Aturan `pub`, `pub(crate)`, privat yang menentukan siapa boleh mengakses item. |
| **Layer** | Satu tingkat tanggung jawab seperti routes, handler, service, repository. |
| **Application state** | Data bersama (pool, config, service) yang dibagikan ke seluruh handler. |
| **Dependency injection** | Pola memberi sebuah komponen kebutuhannya lewat state atau parameter. |
| **Trait abstraksi** | Kontrak Rust yang memungkinkan beberapa implementasi dipakai bergantian. |

**Lanjut ke [Pelajaran 9 — Validasi Request & Error Handling →](09-validasi-dan-error-handling.md)**
