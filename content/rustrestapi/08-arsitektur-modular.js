/* ============================================================
   Pelajaran Arsitektur, Validasi & Transaksi — Arsitektur & Modularisasi Proyek
   Sumber: materi/rustrestapi/08-arsitektur-modular.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "arsitektur-modular",
  title: "Arsitektur & Modularisasi Proyek",
  chapter: "Arsitektur, Validasi & Transaksi",
  duration: "15 menit",
  intro: [
    "Pada pelajaran sebelumnya semua kode bisa muat di beberapa file, tetapi begitu modul <code>auth</code>, <code>inventory</code>, dan <code>orders</code> masuk, kebiasaan buruk mulai terasa: <code>main.rs</code> membengkak, handler menyimpan SQL, dan menambah satu endpoint berarti membuka lima file sekaligus. Masalahnya baru terasa ketika kamu harus mengubah satu aturan bisnis tetapi tidak tahu harus mulai dari file yang mana.",
    "Berikut struktur lengkap <code>examples/rust-restapi-podman/</code> yang akan dipakai dari pelajaran ini sampai proyek akhir. Setiap folder punya alasan keberadaan sendiri, dan kamu akan menemukan pola yang sama ketika menambah modul baru. Bacalah sekali sekarang — di pelajaran berikutnya kamu akan bekerja di dalam struktur ini setiap hari."
  ],
  objectives: [
    "Menjelaskan peran <code>pub</code>, <code>pub(crate)</code>, dan visibility privat pada module Rust.",
    "Membaca struktur folder sample project dan menyebutkan tanggung jawab tiap layer.",
    "Menerapkan pemisahan routes, handlers, services, repositories, models, DTOs, errors, dan config.",
    "Mendefinisikan application state terpusat dan melakukan dependency injection lewat state serta parameter.",
    "Memutuskan kapan sebuah abstraksi trait dibutuhkan dan kapan justru berlebihan.",
    "Memisahkan domain logic dari detail HTTP dan SQL."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 7 (CRUD REST API), paham konsep <code>mod</code>, <code>pub</code>, dan <code>use</code> di Rust</p>"
    },
    {
      type: "text",
      html: "<h3>Kenapa struktur menentukan umur proyek</h3><p>Struktur yang rapi bukan soal estetika — ia menentukan berapa lama proyekmu bisa bertahan saat tim dan fitur terus bertambah. <b>Setiap keputusan perubahan kode seharusnya hanya mengganggu satu modul, bukan seluruh proyek.</b></p>"
    },
    {
      type: "example",
      title: "Contoh — Kenapa struktur menentukan umur proyek",
      lang: "text",
      output: false,
      code: `# bentuk yang sehat                    # bentuk yang sakit
src/main.rs        (40 baris)          src/main.rs       (900 baris)
src/app.rs         (wiring)            ├─ routes, handler,
src/modules/                           │  service, SQL,
  auth/    (6 file)                    │  DTO, semua campur
  users/   (6 file)                    └─ satu file untuk
  products/ (6 file)                       12 endpoint`,
      explain: [
        "Perbandingan ini menegaskan bahwa ukuran <code>main.rs</code> yang tipis adalah tanda sehat: file itu hanya merangkai komponen, sedangkan logika hidup di dalam module masing-masing."
      ]
    },
    {
      type: "text",
      html: "<h3>Struktur folder sample project</h3>"
    },
    {
      type: "example",
      title: "Contoh — Struktur folder sample project",
      lang: "text",
      output: false,
      code: `examples/rust-restapi-podman/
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
    └── api_test.rs        # integration test lewat HTTP ke server nyata`,
      explain: [
        "Struktur di atas bersifat kontrak: menambah modul berarti menambah satu folder baru di <code>src/modules/</code> tanpa mengubah module lain, dan folder <code>migrations/</code> tetap berada di root karena menyangkut seluruh aplikasi."
      ]
    },
    {
      type: "text",
      html: "<h3>Module dan visibility di Rust</h3><p>Rust memberi kontrol ketat terhadap apa yang bisa diakses dari luar module. Kebiasaan yang dipakai sample project: semua <i>entry point</i> modul bersifat <code>pub</code>, sedangkan detail implementasi tetap privat.</p>"
    },
    {
      type: "example",
      title: "Contoh — Module dan visibility di Rust",
      lang: "rust",
      output: false,
      code: `// src/modules/users/mod.rs
pub mod dto;         // tipe request/response, dipakai handler & tests
pub mod handlers;    // fungsi endpoint
pub mod repository;  // seluruh query users
pub mod routes;      // daftar endpoint
pub mod service;     // alur bisnis users
mod model;           // hanya dipakai di dalam modul users`,
      explain: [
        "Dengan <code>mod model;</code> tanpa <code>pub</code>, tipe internal <code>User</code> tidak bisa disentuh dari modul lain — pintu keluar yang tersedia hanyalah DTO yang kamu eksposikan secara sadar."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Visibilitas</th><th>Arti</th><th>Contoh pemakaian</th></tr></thead><tbody><tr><td><code>pub</code></td><td>Bisa diakses dari mana saja dalam dependency graph</td><td><code>pub struct AppState</code>, <code>pub mod handlers</code></td></tr><tr><td><code>pub(crate)</code></td><td>Hanya dalam satu crate/binary ini</td><td>util yang dipakai semua modul tapi bukan API publik</td></tr><tr><td>privat (tanpa awalan)</td><td>Hanya dalam module itu sendiri &amp; anaknya</td><td>field repository, helper internal</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Tanggung jawab tiap layer</h3><p>Setiap layer menjawab satu pertanyaan. Begitu satu layer mencoba menjawab dua pertanyaan sekaligus, di situlah kode mulai sulit dirawat.</p><table><thead><tr><th>Layer</th><th>File</th><th>Menjawab pertanyaan</th><th>Tidak boleh berisi</th></tr></thead><tbody><tr><td>Routes</td><td><code>routes.rs</code></td><td>Endpoint mana yang tersedia?</td><td>Logika bisnis &amp; SQL</td></tr><tr><td>Handlers</td><td><code>handlers.rs</code></td><td>Request ini mau apa &amp; balas status berapa?</td><td>String SQL</td></tr><tr><td>Services</td><td><code>service.rs</code></td><td>Apa aturan bisnisnya? Urutan langkahnya bagaimana?</td><td><code>Json&lt;T&gt;</code>, <code>Path&lt;i64&gt;</code> Axum</td></tr><tr><td>Repositories</td><td><code>repository.rs</code></td><td>Bagaimana cara bertanya ke MariaDB?</td><td>Pemilihan status code</td></tr><tr><td>Models &amp; DTO</td><td><code>model.rs</code>, <code>dto.rs</code></td><td>Seperti apa bentuk data?</td><td>Query &amp; perhitungan HTTP</td></tr><tr><td>Errors</td><td><code>errors/mod.rs</code></td><td>Error ini jadi status berapa?</td><td>Logika bisnis</td></tr><tr><td>Config</td><td><code>config/mod.rs</code></td><td>Nilai environment apa yang dipakai?</td><td>Koneksi jaringan</td></tr></tbody></table><p>Kalau kamu menemukan string <code>SELECT</code> di file selain <code>repository.rs</code>, atau status code <code>404</code> di luar <code>handlers.rs</code>/<code>errors/</code>, struktur itu sudah melanggar batas layer dan sebaiknya segera diperbaiki.</p>"
    },
    {
      type: "text",
      html: "<h3>Application state terpusat</h3><p>Axum menyediakan <code>State&lt;T&gt;</code> untuk berbagi data ke seluruh handler. Alih-alih mendaftarkan lima state terpisah, sample project menggabungkannya dalam satu struct <code>AppState</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Application state terpusat",
      lang: "rust",
      output: false,
      code: `// src/app.rs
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
}`,
      explain: [
        "Karena <code>AppState</code> meng-<code>derive(Clone)</code> dan Axum membagikannya lewat <code>Arc</code> di balik layar, seluruh handler dapat memakai <code>State&lt;AppState&gt;</code> yang sama tanpa biaya koneksi ganda — pool database tetap satu untuk seluruh aplikasi."
      ]
    },
    {
      type: "text",
      html: "<h3>Dependency injection lewat state dan parameter</h3><p>Dependency injection di Rust tidak membutuhkan framework: cukup lewat parametrisasi. Handler menerima state dari Axum, lalu service dan repository menerima data yang mereka butuhkan sebagai argumen biasa.</p>"
    },
    {
      type: "example",
      title: "Contoh — Dependency injection lewat state dan parameter",
      lang: "rust",
      output: false,
      code: `use axum::extract::{Query, State};
use axum::Json;
use crate::app::{ApiResponse, AppState};

pub async fn list_products(
    State(state): State<AppState>,
    Query(params): Query<ListProductsParams>,
) -> Result<Json<ApiResponse<Vec<ProductResponse>>>, AppError> {
    let items = state.products.list(params).await?;
    Ok(Json(ApiResponse::success(items)))
}`,
      explain: [
        "Dua bentuk injeksi dipakai bergantian: <b>state</b> untuk dependensi berat yang hidup sepanjang aplikasi (pool, config, service), dan <b>parameter</b> untuk data milik request (path, query, body). Manfaatnya langsung terasa saat testing — cukup ganti <code>MySqlPool</code> dengan pool ke database uji, seluruh rantai tetap berjalan tanpa ada kode yang diubah."
      ]
    },
    {
      type: "text",
      html: "<h3>Repository tanpa berlebihan</h3><p>Pola repository berarti semua query berkumpul di satu tempat, tetapi itu tidak otomatis berarti menulis trait untuk setiap hal. Mulailah dari bentuk paling sederhana yang tetap rapi.</p>"
    },
    {
      type: "example",
      title: "Contoh — Repository tanpa berlebihan",
      lang: "rust",
      output: false,
      code: `// src/modules/products/repository.rs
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
}`,
      explain: [
        "Bentuk <code>struct</code> plus <code>impl</code> seperti ini sudah cukup untuk hampir semua proyek. Penambahan trait baru sebaiknya ditunda sampai kebutuhannya nyata terlihat."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Situasi</th><th>Perlu trait abstraksi?</th><th>Alasan</th></tr></thead><tbody><tr><td>Hanya ada satu implementasi MariaDB</td><td>Tidak</td><td>Trait hanya menambah lapisan tanpa manfaat</td></tr><tr><td>Unit test perlu mock repository</td><td>Biasanya tidak</td><td>Injeksi service sudah cukup, atau pakai database uji nyata</td></tr><tr><td>Ada dua backend berbeda (MariaDB &amp; SQLite)</td><td>Ya</td><td>Dua implementasi harus bisa dipakai bergantian</td></tr><tr><td>Tim besar &amp; modul dimiliki tim berbeda</td><td>Ya</td><td>Kontrak eksplisit mengurangi komunikasi</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Memisahkan domain logic dari HTTP dan SQL</h3><p>Aturan bisnis yang tidak tergantung HTTP maupun database sebaiknya hidup sebagai fungsi Rust murni: mudah diuji tanpa server, tanpa pool, dan tanpa mock.</p>"
    },
    {
      type: "example",
      title: "Contoh — Memisahkan domain logic dari HTTP dan SQL",
      lang: "rust",
      output: false,
      code: `// src/modules/orders/domain.rs — murni Rust, tanpa Axum dan tanpa SQL
pub fn order_total(items: &[(u32, i64)]) -> i64 {
    items.iter().map(|(qty, unit_price)| i64::from(*qty) * unit_price).sum()
}

pub fn can_apply_stock_change(current: i32, delta: i32) -> bool {
    current + delta >= 0
}`,
      explain: [
        "Fungsi seperti <code>order_total</code> dan <code>can_apply_stock_change</code> tidak pernah tahu dari mana <code>items</code> berasal — mau dari body JSON, dari database, atau dari data test, hasilnya sama. HTTP hanya mengurus transportasi, SQL hanya mengurus penyimpanan, dan domain logic tetap menjadi satu-satunya tempat aturan bisnis didefinisikan."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab — tinjau struktur nyata</h3><p>Buktikan dengan perintah bahwa layer sample project benar-benar terpisah:</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab — tinjau struktur nyata",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d

# 1) seluruh file Rust beserta urutannya
find src -name "*.rs" | sort

# 2) file mana saja yang memuat SQL?
grep -rln "SELECT\|INSERT\|UPDATE " src --include=*.rs

# 3) seberapa tipis entry point-nya?
wc -l src/main.rs src/app.rs`,
      explain: [
        "<b>Ekspektasi:</b> perintah kedua hanya menunjukkan file <code>repository.rs</code> (dan sedikit <code>migrations/</code> yang tidak ikut tercetak), sementara <code>main.rs</code> dan <code>app.rs</code> tetap di kisaran puluhan baris karena keduanya hanya membaca config, membuat pool, lalu merangkai router."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menaruh string SQL di dalam handler karena \"cuma satu query ini\" — kebiasaan kecil ini yang membuat file handler membengkak di proyek produksi.</li><li>Membuat trait untuk setiap repository sejak baris pertama, padahal baru ada satu implementasi; abstraksi dini bikin kode susah dibaca tanpa manfaat.</li><li>Membuat <code>AppState</code> versi dua, tiga, dan seterusnya per modul, sehingga pool database terpisah-pisah dan koneksi cepat habis.</li><li>Membiarkan modul saling menyatu seperti <code>orders</code> mengimpor <code>products::repository</code> langsung — biarkan <code>service</code> menjadi perantara.</li><li>Menaruh aturan bisnis di dalam handler atau di dalam query SQL, sehingga aturan itu tidak bisa diuji tanpa server dan tanpa database.</li><li>Menambahkan module baru tanpa mendaftarkannya di <code>mod.rs</code>, lalu bingung ketika <code>cargo build</code> melaporkan <code>file not found for module</code>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Gambar struktur folder proyekmu sendiri memakai pola <code>modules/&lt;nama&gt;/</code> dan tuliskan 6 file apa saja yang wajib ada di dalamnya.</li><li>Jelaskan perbedaan <code>pub</code>, <code>pub(crate)</code>, dan module privat dengan satu contoh konkret dari struktur di atas.</li><li>Tuliskan daftar 7 layer beserta satu \"tidak boleh\" untuk tiap layer seperti tabel tanggung jawab di pelajaran ini.</li><li>Kapan kamu akan menulis trait untuk repository, dan kapan kamu menolaknya? Berikan dua skenario berbeda.</li><li>Pindahkan aturan \"harga tidak boleh negatif\" dari handler ke fungsi domain murni, lalu jelaskan kenapa unit test-nya jadi lebih mudah.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Module</b>",
          "Satuan organisasi kode Rust yang punya batas visibilitas sendiri."
        ],
        [
          "<b>Visibility</b>",
          "Aturan <code>pub</code>, <code>pub(crate)</code>, privat yang menentukan siapa boleh mengakses item."
        ],
        [
          "<b>Layer</b>",
          "Satu tingkat tanggung jawab seperti routes, handler, service, repository."
        ],
        [
          "<b>Application state</b>",
          "Data bersama (pool, config, service) yang dibagikan ke seluruh handler."
        ],
        [
          "<b>Dependency injection</b>",
          "Pola memberi sebuah komponen kebutuhannya lewat state atau parameter."
        ],
        [
          "<b>Trait abstraksi</b>",
          "Kontrak Rust yang memungkinkan beberapa implementasi dipakai bergantian."
        ]
      ]
    }
  ],
  recap: [
    "<b><code>pub</code> mengontrol pintu module</b>: ekspos entry point, simpan detail implementasi sebagai privat.",
    "Struktur sample project: <code>config</code>, <code>database</code>, <code>errors</code>, <code>middleware</code>, <code>modules/*</code>, <code>utils</code>, <code>migrations</code>, <code>tests</code>.",
    "Tiap layer punya satu tanggung jawab: routes mendaftar, handler memilih status, service mengatur bisnis, repository menjalankan SQL.",
    "<b><code>AppState</code> terpusat</b> menjadi wadah dependency (pool, config, service) yang di-<code>clone</code> aman karena di-balik <code>Arc</code>.",
    "Dependency injection cukup lewat <code>State&lt;T&gt;</code> untuk dependensi berat dan parameter untuk data request.",
    "Trait abstraksi baru ditulis ketika ada lebih dari satu implementasi atau kebutuhan mock yang nyata — bukan sekadar \"siapa tahu nanti\".",
    "Domain logic berupa fungsi murni, bebas dari HTTP dan SQL, sehingga mudah diuji."
  ]
});
