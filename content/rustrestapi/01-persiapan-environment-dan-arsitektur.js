/* ============================================================
   Pelajaran Fondasi & Async — Persiapan Environment & Arsitektur Proyek
   Sumber: materi/rustrestapi/01-persiapan-environment-dan-arsitektur.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "persiapan-environment-dan-arsitektur",
  title: "Persiapan Environment & Arsitektur Proyek",
  chapter: "Fondasi & Async",
  duration: "15 menit",
  intro: [
    "Membangun REST API dengan Rust itu seperti menyiapkan bengkel sebelum menghidupkan mesin. Kalau compiler, database, dan konfigurasi sudah siap sejak awal, pelajaran berikutnya tinggal menambah kode — bukan memperbaiki setelan yang lupa dipasang. Karena itu kita mulai dari lingkungan kerja: Rust stable, MariaDB dalam Podman, dan konfigurasi environment yang rapi.",
    "Rust dipasang lewat <b>rustup</b>, yaitu manajer toolchain resmi dari tim Rust. Lewat rustup kamu bisa mengganti versi compiler per proyek, tapi untuk tutorial ini kita cukup memakai kanal <code>stable</code>. Kalau Rust sudah terpasang, lewati perintah instalasi dan langsung ke langkah verifikasi."
  ],
  objectives: [
    "Memasang Rust lewat <code>rustup</code> dan mengunci toolchain ke kanal <code>stable</code>.",
    "Menjelaskan isi <code>Cargo.toml</code>, <code>src/</code>, <code>tests/</code>, dan <code>Cargo.lock</code>.",
    "Menjalankan siklus kerja harian: <code>cargo new</code>, <code>check</code>, <code>build</code>, <code>run</code>, <code>test</code>, <code>fmt</code>, <code>clippy</code>, dan <code>add</code>.",
    "Menjalankan MariaDB lewat Podman Compose beserta database khusus pengembangan.",
    "Menyimpan connection string di environment variable lewat file <code>.env</code> dan crate <code>dotenvy</code>.",
    "Memisahkan konfigurasi development, test, dan production sejak awal.",
    "Menyusun struktur direktori proyek modular yang dipakai sepanjang tutorial ini."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Dasar terminal (<code>cd</code>, <code>ls</code>, menjalankan perintah), Podman terpasang, dan pemahaman dasar REST API</p>"
    },
    {
      type: "text",
      html: "<h3>Bengkel dulu, mesin kemudian</h3><p>Sample project seri ini bernama <code>examples/rust-restapi-podman/</code>, yaitu proyek Axum + SQLx + MariaDB yang dijalankan dengan Podman Compose dan memakai port API 8080. Sepanjang 19 pelajaran kita menambahkan fitur ke proyek yang sama, jadi setelan yang kamu kerjakan di pelajaran ini tidak akan dibuang.</p><table><thead><tr><th>Komponen</th><th>Teknologi</th><th>Peran</th></tr></thead><tbody><tr><td>Bahasa</td><td>Rust (kanal stable)</td><td>Bahasa utama backend</td></tr><tr><td>HTTP framework</td><td>Axum</td><td>Routing, handler, extractor</td></tr><tr><td>Async runtime</td><td>Tokio</td><td>Menjalankan operasi asynchronous</td></tr><tr><td>Database</td><td>MariaDB</td><td>Penyimpanan data relasional</td></tr><tr><td>Driver database</td><td>SQLx</td><td>Query async dan connection pool</td></tr><tr><td>Container</td><td>Podman Compose</td><td>Menjalankan API dan database bersama</td></tr><tr><td>Konfigurasi</td><td>dotenvy + <code>std::env</code></td><td>Membaca environment variable</td></tr></tbody></table><p>Setiap komponen punya satu tugas yang jelas dan kita memakainya bertahap: Rust dan Tokio sejak Pelajaran 2, Axum sejak Pelajaran 3, lalu SQLx dan MariaDB sejak Pelajaran 5.</p>"
    },
    {
      type: "text",
      html: "<h3>Memasang toolchain Rust</h3>"
    },
    {
      type: "example",
      title: "Contoh — Memasang toolchain Rust",
      lang: "bash",
      output: false,
      code: `# macOS / Linux
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# buka terminal baru, lalu kunci ke kanal stable
rustup default stable
rustup update
rustc --version
cargo --version`,
      explain: [
        "Perintah <code>rustup default stable</code> membuat proyek baru selalu memakai compiler stable, sedangkan <code>rustup update</code> menyamakan toolchain dengan rilis terbaru. Verifikasi dengan <code>rustc --version</code> dan <code>cargo --version</code> supaya kamu tahu compiler mana yang akan dipanggil Cargo.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">rustc 1.90.0
cargo 1.90.0</pre>`,
        "Angka versinya bisa berbeda mengikuti rilis terbaru — yang penting kedua perintah terdeteksi dan tidak mengembalikan error \"command not found\"."
      ]
    },
    {
      type: "text",
      html: "<h3>Anatomi proyek Cargo</h3><p>Cargo adalah build system sekaligus package manager untuk Rust. Perintah <code>cargo new</code> membuat kerangka proyek dengan struktur yang sudah baku, sehingga kamu dan tools lain selalu tahu di mana kode, konfigurasi, dan test berada.</p>"
    },
    {
      type: "example",
      title: "Contoh — Anatomi proyek Cargo",
      lang: "text",
      output: false,
      code: `rustrestapi-podman/
├── Cargo.toml        # manifest: dependensi, edition, profil build
├── Cargo.lock        # versi persis tiap dependency (dikunci, ikut di-commit)
├── .env              # kredensial & setelan lokal (tidak di-commit)
├── src/
│   ├── main.rs       # titik masuk aplikasi
│   └── lib.rs        # deklarasi modul seluruh aplikasi
├── tests/            # integration test (dijalankan cargo test)
├── migrations/       # file migrasi SQLx (dibahas di Pelajaran 6)
└── target/           # hasil build (diabaikan git)`,
      explain: [
        "<code>Cargo.lock</code> wajib ikut di-commit untuk aplikasi (bukan library) supaya seluruh tim dan container memakai versi dependency yang identik. Folder <code>target/</code> bisa dibuang kapan saja karena selalu dibangun ulang dari nol.",
        "Folder <code>tests/</code> berisi integration test berformat <code>*_test.rs</code>, dijalankan terpisah dari unit test yang hidup di dalam <code>src/</code>. Dengan pemisahan itu kamu bisa menguji logika kecil di dalam modul sekaligus menguji alur lengkap dari luar aplikasi."
      ]
    },
    {
      type: "example",
      title: "Contoh — Anatomi proyek Cargo",
      lang: "toml",
      output: false,
      code: `[package]
name = "rust-restapi-podman"
version = "0.1.0"
edition = "2021"

[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }`,
      explain: [
        "Blok <code>[dependencies]</code> adalah daftar crate yang dipakai proyek; angka <code>\"0.8\"</code> berarti versi minor apa pun di seri 0.8 yang kompatibel. Blok <code>[package]</code> menyimpan identitas proyek, dan <code>edition</code> menentukan gaya sintaks Rust yang dipakai compiler.",
        "Saat <code>cargo check</code> dijalankan pertama kali, Cargo mengunduh versi yang cocok lalu mengunci hasilnya ke <code>Cargo.lock</code>. File itulah yang membuat proyekmu, container, dan mesin tim lain membangun aplikasi dari dependency yang persis sama."
      ]
    },
    {
      type: "text",
      html: "<h3>Perintah cargo harian</h3><p>Sebagian besar waktu kamu akan berputar di delapan perintah ini. Hafalkan alurnya: <code>check</code> untuk umpan balik cepat, <code>run</code> untuk melihat hasil, <code>test</code> untuk memastikan tidak ada yang rusak, lalu <code>fmt</code> dan <code>clippy</code> sebelum menganggap pekerjaan selesai.</p>"
    },
    {
      type: "example",
      title: "Contoh — Perintah cargo harian",
      lang: "bash",
      output: false,
      code: `cargo new hello && cd hello   # buat proyek baru
cargo check                   # compile cepat tanpa menghasilkan binary
cargo build                   # build profil debug
cargo build --release         # build optimasi untuk produksi
cargo run                     # build lalu jalankan
cargo test                    # jalankan unit & integration test
cargo fmt                     # format kode sesuai gaya baku
cargo clippy                  # lint: peringatan dan saran perbaikan
cargo add serde --features derive   # tambah dependency ke Cargo.toml`,
      explain: [
        "<code>cargo check</code> jauh lebih cepat dari <code>cargo build</code> karena tidak menulis binary, jadi pakai ini saat menulis kode. <code>cargo add</code> menambahkan baris dependency ke <code>Cargo.toml</code> secara otomatis sehingga kamu tidak perlu mengetik versi crate sendiri.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.18s\n     Running `target/debug/hello`\nHalo dari Rust!</pre>",
        "Keluaran di atas adalah hasil <code>cargo run</code>: Cargo mengompilasi dulu bila ada perubahan, lalu menjalankan binary hasil build. Pesan <code>warning</code> dari <code>clippy</code> bukan error — perbaiki dulu sebelum lanjut agar kode tetap bersih."
      ]
    },
    {
      type: "text",
      html: "<h3>MariaDB lewat Podman</h3><p>Database untuk tutorial ini dijalankan dalam container supaya tidak memengaruhi MariaDB yang mungkin sudah terpasang di mesin kamu, dan supaya lingkungan semua pembaca identik. Cukup satu perintah untuk mengangkat seluruh stack.</p>"
    },
    {
      type: "example",
      title: "Contoh — MariaDB lewat Podman",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
podman compose ps`,
      explain: [
        "Flag <code>-d</code> membuat container berjalan di background sehingga terminal tetap bisa dipakai. Perintah <code>ps</code> menampilkan status tiap service; pastikan kolom <code>STATUS</code> menunjukkan <code>Up</code> sebelum melanjutkan.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">NAME            IMAGE                     STATUS
rustrestapi-db  docker.io/library/mariadb:11.4  Up 10 seconds
rustrestapi-api docker.io/library/rust:1.85     Up 10 seconds</pre>`,
        "Setelah database hidup, buat database khusus pengembangan. Pisahkan database dev dari database test sejak awal supaya data eksperimenmu tidak mengotori data uji dan sebaliknya."
      ]
    },
    {
      type: "example",
      title: "Contoh — MariaDB lewat Podman",
      lang: "bash",
      output: false,
      code: `podman compose exec db mariadb -uroot -pRootPass123 \
  -e "CREATE DATABASE IF NOT EXISTS rustrestapi_dev CHARACTER SET utf8mb4"

podman compose exec db mariadb -uroot -pRootPass123 -e "SHOW DATABASES"`,
      explain: [
        "Perintah pertama membuat <code>rustrestapi_dev</code> dengan encoding <code>utf8mb4</code> (wajib untuk mendukung emoji dan karakter internasional). Perintah kedua memverifikasi database benar-benar terdaftar sebelum aplikasi mencoba menyambung.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">+----------------------+
| Database             |
+----------------------+
| information_schema   |
| mysql                |
| rustrestapi_dev      |
| performance_schema   |
+----------------------+</pre>`,
        "Daftar di atas menunjukkan database aplikasi sudah berdampingan dengan database bawaan MariaDB. Catat nama database ini karena akan menjadi bagian terakhir dari connection string di bagian berikutnya."
      ]
    },
    {
      type: "text",
      html: "<h3>Connection string dan environment variable</h3><p>Kredensial tidak boleh ditulis di source code: source code bisa ter-commit ke git, ikut ter-build ke binary, dan bocor lewat log. Semua setelan sensitif disimpan di environment variable, dan untuk pengembangan lokal kita isi lewat file <code>.env</code> yang dibaca crate <code>dotenvy</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Connection string dan environment variable",
      lang: "text",
      output: false,
      code: `APP_ENV=development
DATABASE_URL=mysql://app:rahasia123@mariadb:3306/rustrestapi_dev
SERVER_ADDR=0.0.0.0:8080
RUST_LOG=info`,
      explain: [
        "Connection string mengikuti pola <code>mysql://user:password@host:port/nama_database</code>. Bagian terakhir adalah nama database yang tadi kita buat lewat Podman.",
        "Host <code>mariadb</code> adalah nama service di dalam network Podman Compose, bukan <code>localhost</code> — kode yang berjalan di container tidak melihat container lain lewat <code>localhost</code>. Selain <code>DATABASE_URL</code>, file ini juga memuat alamat server dan level log supaya satu tempat menjadi rujukan konfigurasi lokal."
      ]
    },
    {
      type: "example",
      title: "Contoh — Connection string dan environment variable",
      lang: "rust",
      output: false,
      code: `use std::env;

fn main() {
    // baca .env bila ada; abaikan bila tidak (produksi memakai environment container)
    dotenvy::dotenv().ok();

    let database_url = env::var("DATABASE_URL")
        .expect("DATABASE_URL belum diset — periksa file .env");

    // jangan pernah mencetak isi connection string: di dalamnya ada password
    println!("DATABASE_URL terbaca, panjang {} karakter", database_url.len());
}`,
      explain: [
        "Panggilan <code>dotenvy::dotenv().ok()</code> sebaiknya menjadi baris pertama <code>main</code> supaya semua variabel tersedia sebelum konfigurasi dibaca. Fungsi <code>env::var</code> mengembalikan <code>Result</code>, jadi <code>.expect</code> dipakai untuk menggagalkan aplikasi dengan pesan yang jelas ketika variabel belum diisi.",
        "Contoh ini sengaja hanya mencetak panjang string: mencetak isi connection string lewat <code>println!</code> akan membocorkan password ke log aplikasi, dan kebocoran semacam itu sering terjadi tanpa disadari siapa pun."
      ]
    },
    {
      type: "text",
      html: "<h3>Konfigurasi development, test, production</h3><p>Satu proyek harus bisa berubah perilaku tanpa mengubah kode. Caranya dengan membedakan nilai environment variable per lingkungan, lalu aplikasi cukup membaca <code>APP_ENV</code> untuk menentukan perilaku mana yang aktif.</p><table><thead><tr><th>Aspek</th><th>Development</th><th>Test</th><th>Production</th></tr></thead><tbody><tr><td>Sumber konfigurasi</td><td>file <code>.env</code></td><td><code>.env.test</code> / environment CI</td><td>environment container / secret manager</td></tr><tr><td>Database</td><td><code>rustrestapi_dev</code></td><td><code>rustrestapi_test</code></td><td>database produksi</td></tr><tr><td><code>RUST_LOG</code></td><td><code>debug</code></td><td><code>warn</code></td><td><code>info</code> dengan format JSON</td></tr><tr><td><code>APP_ENV</code></td><td><code>development</code></td><td><code>test</code></td><td><code>production</code></td></tr></tbody></table><p>Aturan praktisnya: file <code>.env</code> tidak pernah di-commit, secret produksi tidak pernah lewat file sama sekali, dan test selalu menunjuk database sendiri agar bisa dijalankan berulang kali tanpa takut menghapus data development.</p>"
    },
    {
      type: "text",
      html: "<h3>Struktur direktori modular</h3><p>Sejak awal kita menyusun struktur modular agar penambahan endpoint baru tidak mengharuskan perubahan pada kode yang sudah ada. Tiap direktori punya satu tanggung jawab, dan Pelajaran 8 akan membahas pembagian layer ini secara mendalam.</p>"
    },
    {
      type: "example",
      title: "Contoh — Struktur direktori modular",
      lang: "text",
      output: false,
      code: `src/
├── main.rs              # membaca konfigurasi, lalu memanggil app.rs
├── lib.rs               # deklarasi seluruh modul
├── app.rs               # penyusunan Router dan application state
├── config/mod.rs        # pemetaan environment variable ke struct Config
├── database/pool.rs     # pembuatan MySqlPool
├── errors/mod.rs        # tipe error aplikasi
├── modules/
│   ├── users/           # routes, handlers, service, repository, model, dto
│   ├── products/
│   ├── orders/
│   └── auth/
└── utils/mod.rs

migrations/              # versi skema database
tests/                   # integration test`,
      explain: [
        "Setiap modul di <code>modules/</code> berisi berkas dengan pola yang sama: <code>routes.rs</code> mendaftarkan endpoint, <code>handlers.rs</code> menangani HTTP, <code>service.rs</code> memegang logika bisnis, <code>repository.rs</code> menulis SQL, <code>model.rs</code> memetakan tabel, dan <code>dto.rs</code> memetakan JSON kontrak API.",
        "Pembagian ini membuat penambahan modul baru — misalnya <code>inventory</code> — cukup meniru pola yang sudah ada tanpa menyentuh modul <code>users</code> atau <code>products</code>. Kita akan membuktikannya saat membangun CRUD di Pelajaran 7."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab</h3><p>Buktikan seluruh lingkungan siap sebelum masuk ke materi berikutnya. Jalankan stack sample project, pastikan tidak ada error kompilasi, lalu sentuh endpoint health untuk memastikan API dan database merespons.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
cargo check
curl -s http://localhost:8080/api/health`,
      explain: [
        "Perintah <code>cargo check</code> memvalidasi bahwa seluruh dependency terunduh dan kode terkompilasi tanpa menjalankan aplikasi. Endpoint <code>/api/health</code> merespons tanpa perlu database, jadi keberhasilannya membuktikan router API sudah hidup di port 8080.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">{\"status\":\"ok\"}</pre>",
        "Bila keluaran di atas muncul, tahap persiapan selesai: compiler, database, konfigurasi, dan API sudah saling terhubung. Simpan juga <code>curl -s http://localhost:8080/api/ready</code> — endpoint itu memeriksa koneksi database dan akan kita pakai lagi di Pelajaran 5."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menaruh password database langsung di source code — pindahkan ke file <code>.env</code> atau environment variable, dan jangan pernah meng-commit <code>.env</code>.</li><li>Menjalankan <code>cargo build --release</code> pada setiap iterasi pengembangan — lambat; pakai <code>cargo check</code> atau <code>cargo run</code> untuk umpan balik cepat.</li><li>Lupa <code>rustup default stable</code> sehingga proyek memakai toolchain beta atau nightly yang tidak kompatibel dengan contoh.</li><li>Memakai database yang sama untuk development dan test sehingga data eksperimen mengotori hasil pengujian.</li><li>Menjalankan <code>podman compose up</code> tanpa flag <code>-d</code> lalu menutup terminal — container ikut berhenti dan data kerja terputus.</li><li>Menyimpan connection string dengan host <code>localhost</code> di dalam container, padahal service database punya nama service sendiri.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Jalankan <code>rustup default stable</code> lalu <code>cargo --version</code>, dan catat versi compiler yang terpasang di mesinmu.</li><li>Sebutkan isi empat folder wajib proyek Cargo dan satu tugas tiap folder.</li><li>Buat database <code>rustrestapi_test</code> lewat Podman, lalu tulis connection string untuknya dalam format <code>mysql://</code>.</li><li>Jelaskan dalam 2 kalimat kenapa password database tidak boleh ditulis di source code.</li><li>Cocokkan konfigurasi <code>APP_ENV=production</code> dengan dua pengaturan yang harus berbeda dari development.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>rustup</b>",
          "Manajer toolchain resmi untuk memasang dan berganti versi Rust."
        ],
        [
          "<b>Cargo</b>",
          "Build system dan package manager bawaan Rust."
        ],
        [
          "<b>Cargo.lock</b>",
          "File yang mengunci versi persis seluruh dependency proyek."
        ],
        [
          "<b>Connection string</b>",
          "Satu string berisi user, password, host, port, dan nama database."
        ],
        [
          "<b>Environment variable</b>",
          "Variabel lingkungan tempat kredensial dan setelan aplikasi disimpan."
        ],
        [
          "<b>Podman Compose</b>",
          "Tool menjalankan banyak container sebagai satu stack layanan."
        ],
        [
          "<b>Database khusus dev</b>",
          "Database terpisah untuk pengembangan agar tidak bercampur dengan data test."
        ]
      ]
    }
  ],
  recap: [
    "Rust dipasang lewat <code>rustup</code> dan dikunci ke kanal <code>stable</code> agar proyek selalu kompatibel.",
    "Struktur baku Cargo: <code>Cargo.toml</code> (manifest), <code>src/</code> (kode), <code>tests/</code> (integration test), dan <code>Cargo.lock</code> (versi dependency terkunci).",
    "Siklus kerja harian: <code>cargo check</code>, <code>cargo run</code>, <code>cargo test</code>, <code>cargo fmt</code>, dan <code>cargo clippy</code>.",
    "MariaDB dijalankan dengan <code>podman compose up --build -d</code>, dilengkapi database khusus <code>rustrestapi_dev</code>.",
    "Kredensial hidup di environment variable yang dibaca dari file <code>.env</code> oleh <code>dotenvy</code>, bukan di source code.",
    "Development, test, dan production dipisahkan lewat nilai environment variable, bukan lewat perubahan kode.",
    "Struktur <code>src/modules/</code> disiapkan sejak awal agar tiap endpoint punya routes, handlers, service, repository, model, dan DTO sendiri."
  ]
});
