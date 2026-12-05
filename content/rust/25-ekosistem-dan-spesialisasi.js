/* ============================================================
   Pelajaran Fase 6 — Ekosistem & Jalur Spesialisasi
   Sumber: materi/rust/25-ekosistem-dan-spesialisasi.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "ekosistem-dan-spesialisasi",
  title: "Ekosistem & Jalur Spesialisasi",
  chapter: "Fase 6 — Tingkat Mahir",
  duration: "25 menit",
  intro: [
    "Crates.io berisi puluhan ribu crate — kalau asal pilih, rasanya seperti masuk hutan tanpa peta. Tapi ekosistem Rust itu lebih mirip <b>kota</b>: ada distrik (jalur spesialisasi), ada pasar yang sudah teruji (crate populer), dan ada rambu-rambu (dokumentasi, license, changelog).",
    "Sebelum <code>cargo add</code>, tanyakan:"
  ],
  objectives: [
    "Menilai kualitas sebuah crate di crates.io dengan <b>checklist objektif</b> (download, docs.rs, license, perawatan, dependensi).",
    "Menjelaskan <b>5 jalur spesialisasi</b> Rust beserta crate kuncinya: backend, CLI, WebAssembly, embedded, dan game.",
    "Menjalankan contoh kecil di tiap jalur: <code>serde</code>, Axum, <code>clap</code>, <code>wasm-bindgen</code>, Embassy, dan Bevy.",
    "Memilih <b>satu jalur</b> sesuai minat dan menyusun capstone project-nya.",
    "Menyiapkan proyek menuju <b>produksi</b>: clippy, rustfmt, <code>cargo deny</code>, CI, dokumentasi, unsafe seminimal mungkin.",
    "Menemukan <b>sumber lanjutan</b> yang tepat untuk belajar mandiri."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 11 (Modul &amp; Cargo), 14 (Traits), 23 (Async Tokio) — seluruh bab ini sebaiknya sudah dibaca</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: bukan hutan, tapi kota</h3><p>Pelajaran ini adalah <b>peta kotanya</b>. Kamu tidak perlu menghafal semuanya — cukup tahu: menilai crate itu bagaimana, tiap jalur memakai apa, dan bagaimana melangkah dari \"bisa jalan\" ke \"layak produksi\".</p>"
    },
    {
      type: "text",
      html: "<h3>Menilai crate: checklist sebelum memakai</h3><table><thead><tr><th>Kriteria</th><th>Cara mengecek</th><th>Sinyal bagus</th></tr></thead><tbody><tr><td><b>Populer</b></td><td>Angka <i>download</i> di crates.io</td><td>Ratusan ribu–jutaan per bulan</td></tr><tr><td><b>Ter-dokumentasi</b></td><td>Buka docs.rs</td><td>Contoh kode jelas, tiap fungsi ada penjelasan</td></tr><tr><td><b>Dirawat</b></td><td>Changelog / riwayat rilis</td><td>Rilis rutin, issue dijawab, tidak stagnan bertahun-tahun</td></tr><tr><td><b>License</b></td><td>Badge license di crates.io</td><td>MIT, Apache-2.0, BSD — aman untuk produksi</td></tr><tr><td><b>Dependensi</b></td><td>Tab <i>dependencies</i></td><td>Sedikit &amp; dari penerbit tepercaya (lebih sedikit = rantai serangan lebih kecil)</td></tr><tr><td><b>Dipakai siapa</b></td><td>Crate populer yang memakainya</td><td>Dipakai proyek besar = sudah teruji</td></tr></tbody></table><p>Rujukan: <a href=\"https://crates.io\" target=\"_blank\" rel=\"noopener\">crates.io</a>, <a href=\"https://docs.rs\" target=\"_blank\" rel=\"noopener\">docs.rs</a>. Kalau ragu, cari dulu apakah standar library-nya sudah menyelesaikan masalahmu — sering kali <code>std</code> sudah cukup.</p>"
    },
    {
      type: "text",
      html: "<h3>Jalur 1 — Backend &amp; Web</h3><p><b>Kunci: <code>serde</code> (data), <code>axum</code> (HTTP), <code>SQLx</code>/<code>SeaORM</code> (database).</b></p><h4>serde — jantung serialisasi JSON</h4>"
    },
    {
      type: "example",
      title: "Contoh — serde — jantung serialisasi JSON",
      lang: "rust",
      output: false,
      code: `use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
struct Pengguna {
    id: u32,
    nama: String,
    aktif: bool,
}

fn main() {
    let u = Pengguna { id: 1, nama: "Ayu".into(), aktif: true };
    let json = serde_json::to_string(&u).unwrap();
    println!("{json}");

    let balik: Pengguna = serde_json::from_str(&json).unwrap();
    println!("{balik:?}");
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">{"id":1,"nama":"Ayu","aktif":true}
Pengguna { id: 1, nama: "Ayu", aktif: true }</pre>`,
        "<code>derive</code>-nya berasal dari makro prosedural (Pelajaran 24) — satu baris menghasilkan konversi dua arah yang aman tipe."
      ]
    },
    {
      type: "text",
      html: "<h4>Axum — routing handler async</h4>"
    },
    {
      type: "example",
      title: "Contoh — Axum — routing handler async",
      lang: "rust",
      output: false,
      code: `use axum::{routing::get, Json, Router};

#[derive(serde::Serialize)]
struct Sapaan {
    pesan: String,
    angka: u32,
}

async fn sapa() -> Json<Sapaan> {
    Json(Sapaan { pesan: "Halo dari Axum".into(), angka: 42 })
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(sapa));
    let alamat = "127.0.0.1:3000";
    println!("server jalan di http://{alamat}");

    let listener = tokio::net::TcpListener::bind(alamat).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">server jalan di http://127.0.0.1:3000</pre>",
        "Handler-nya <code>async fn</code> (Pelajaran 23) karena framework menunggu I/O atas namamu. <code>actix-web</code> adalah alternatif yang setara — berbasis <i>actor model</i>, sangat cepat, tapi API-nya lebih \"berat\". <b>Pemula: mulai dari Axum</b>; keduanya sama-sama produksi-ready."
      ]
    },
    {
      type: "text",
      html: "<h4>SQLx — query database langsung tervalidasi</h4>"
    },
    {
      type: "example",
      title: "Contoh — SQLx — query database langsung tervalidasi",
      lang: "rust",
      output: false,
      code: "// Query dieksekusi async; versi compile-time memakai `sqlx::query_as!`\n// yang memverifikasi SQL terhadap database saat build.\nasync fn ambil(pool: &sqlx::PgPool) -> sqlx::Result<(i64,)> {\n    sqlx::query_as(\"SELECT 41 + 1\")\n        .fetch_one(pool)\n        .await\n}",
      explain: [
        "<b>SeaORM</b> adalah alternatif berbasis ORM (model + migrasi + relasi) kalau kamu lebih suka bekerja di tingkat objek daripada SQL mentah."
      ]
    },
    {
      type: "text",
      html: "<h3>Jalur 2 — CLI Tools</h3><p><b>Kunci: <code>clap</code> (argumen), <code>ratatui</code> (terminal UI).</b></p>"
    },
    {
      type: "example",
      title: "Contoh — Jalur 2 — CLI Tools",
      lang: "rust",
      output: false,
      code: `use clap::Parser;

#[derive(Parser, Debug)]
#[command(name = "kalkulator", about = "Kalkulator CLI sederhana")]
struct Args {
    /// Angka pertama
    a: f64,
    /// Angka kedua
    b: f64,
    /// Operasi: tambah atau kali
    #[arg(short, long, default_value = "tambah")]
    operasi: String,
}

fn main() {
    let args = Args::parse();
    let hasil = if args.operasi == "kali" {
        args.a * args.b
    } else {
        args.a + args.b
    };
    println!("hasil: {hasil}");
}`
    },
    {
      type: "example",
      title: "Contoh — Jalur 2 — CLI Tools",
      lang: "bash",
      output: false,
      code: `cargo run -- 4 5 --operasi kali
# hasil: 20`,
      explain: [
        "Dengan <code>#[derive(Parser)]</code>, struct-mu <b>menjadi</b> definisi CLI: <code>--help</code> dibuat otomatis, tipe divalidasi, error argumen bagus tanpa kerja manual. Untuk aplikasi interaktif bergaya dashboard terminal (seperti <code>htop</code>), kenali <b><code>ratatui</code></b>."
      ]
    },
    {
      type: "text",
      html: "<h3>Jalur 3 — WebAssembly (Wasm)</h3><p><b>Kunci: <code>wasm-bindgen</code>, framework <code>Leptos</code> / <code>Yew</code>.</b></p><p>Rust dikompilasi ke bytecode Wasm lalu dijalankan browser — kecepatan mendekati native, tipe aman, satu bahasa untuk logika front-end. <code>wasm-bindgen</code> adalah jembatan antara kode Rust-mu dan JavaScript (panggil fungsi, terima <code>String</code>, kirim objek).</p><p>Framework SPA (single-page application) di atasnya:</p><ul><li><b>Leptos</b> — model <i>reactive</i> modern, API dekat React/Svelte.</li><li><b>Yew</b> — model komponen + JSX-like, lebih dulu matang.</li></ul><p>Cocok untuk: aplikasi web yang berat di kalkulasi (editor gambar, spreadsheet, simulator) yang tetap ingin satu codebase Rust.</p>"
    },
    {
      type: "text",
      html: "<h3>Jalur 4 — Embedded &amp; Systems</h3><p><b>Kunci: <code>no_std</code>, <code>embassy</code>, OS/driver.</b></p><p>Perangkat tanpa sistem operasi penuh (sensor, microcontroller) tidak punya <code>malloc</code>/thread — karena itu Rust punya <b><code>no_std</code></b>: compile dengan <code>#![no_std]</code> dan tanpa allocator, hanya core library. Konsepnya sudah kamu punya: ownership memastikan tidak ada <i>double free</i> di firmware yang tidak punya pelindung.</p><p><b>Embassy</b> (<a href=\"https://embassy.dev/\" target=\"_blank\" rel=\"noopener\">embassy.dev</a>) adalah framework async untuk microcontroller — <code>async</code>/<code>.await</code> yang sama dipakai untuk interrupt dan timer di chip kecil. Jalur ini juga mencakup menulis <b>driver perangkat</b> dan bahkan bagian <b>OS/kernel</b>, memakai <code>unsafe</code> yang terukur (Pelajaran 24).</p>"
    },
    {
      type: "text",
      html: "<h3>Jalur 5 — Game Development</h3><p><b>Kunci: <code>Bevy</code></b> — engine modern berbasis <b>ECS</b> (<i>Entity Component System</i>): objek dunia = entitas, data = komponen, logika = sistem yang berjalan di atasnya.</p>"
    },
    {
      type: "example",
      title: "Contoh — Jalur 5 — Game Development",
      lang: "rust",
      output: false,
      code: `use bevy::prelude::*;

fn main() {
    App::new()
        .add_plugins(DefaultPlugins)
        .add_systems(Startup, sapa)
        .run();
}

fn sapa() {
    println!("Halo dari Bevy!");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">Halo dari Bevy!</pre>",
        "ECS membuat game data-oriented: sistem bisa dieksekusi paralel karena pemisahan data jelas. Kurva belajarnya curam, tapi hasilnya engine yang serba-Rust dan <i>hot-reload</i>."
      ]
    },
    {
      type: "text",
      html: "<h3>Panduan memilih jalur</h3><table><thead><tr><th>Kalau kamu...</th><th>Pilih jalur</th><th>Crate inti</th></tr></thead><tbody><tr><td>Suka membangun produk web, API, aplikasi bisnis</td><td><b>Backend/Web</b></td><td>serde, axum, SQLx</td></tr><tr><td>Suka alat produktif, otomasi, \"developer experience\"</td><td><b>CLI</b></td><td>clap, ratatui</td></tr><tr><td>Suka UI browser + kalkulasi berat</td><td><b>WebAssembly</b></td><td>wasm-bindgen, Leptos</td></tr><tr><td>Suka hardware, firmware, OS</td><td><b>Embedded &amp; systems</b></td><td>no_std, embassy</td></tr><tr><td>Suka logika game, ECS, grafis</td><td><b>Game</b></td><td>Bevy</td></tr></tbody></table><p>Tips: <b>pilih satu dulu.</b> Jalur mana pun tetap memakai ownership, traits, error handling, dan async yang sudah kamu kuasai — hanya ekosistemnya yang berbeda.</p><h4>Capstone project per jalur (proyek akhirmu)</h4><ol><li><b>Backend:</b> REST API todo + database SQLx + migrasi + autentikasi token + halaman dokumentasi OpenAPI.</li><li><b>CLI:</b> \"Manajer snippet kode\" — simpan, cari (fuzzy), dan bagikan snippet lewat CLI <code>clap</code>, dengan <code>ratatui</code> untuk mode interaktif.</li><li><b>Wasm:</b> Kalkulator/konverter satuan yang jalan di browser, dikompilasi Rust + halaman web minimal.</li><li><b>Embedded:</b> Firmware pembaca sensor suhu dengan Embassy — tampilkan ke LED/serial, plus deep-sleep untuk hemat baterai.</li><li><b>Game:</b> Game jam 48 jam dengan Bevy — satu mekanik, satu level, selesai dan di-<i>publish</i>.</li></ol>"
    },
    {
      type: "text",
      html: "<h3>Rencana melangkah ke produksi</h3><p>Kode \"bisa jalan\" ≠ kode \"layak jalan di server\". Checklist minimum:</p><table><thead><tr><th>Langkah</th><th>Perintah / cara</th><th>Fungsi</th></tr></thead><tbody><tr><td>Linter</td><td><code>cargo clippy -- -D warnings</code></td><td>Menangkap pola berisiko &amp; gaya janggal</td></tr><tr><td>Formatter</td><td><code>cargo fmt</code></td><td>Gaya kode seragam seluruh tim</td></tr><tr><td>Audit dependensi</td><td><code>cargo deny</code></td><td>Cek license bermasalah, duplikat, advisori keamanan</td></tr><tr><td>CI</td><td>GitHub Actions / GitLab CI</td><td><code>fmt</code> + <code>clippy</code> + <code>test</code> di tiap <i>push</i></td></tr><tr><td>Dokumentasi</td><td><code>cargo doc --open</code>, doc test</td><td>API yang bisa dibaca &amp; diuji</td></tr><tr><td>Unsafe minim</td><td>Audit <code>grep -r \"unsafe\" src/</code></td><td>Setiap blok punya komentar <code>// SAFETY:</code></td></tr><tr><td>Observabilitas</td><td><code>tracing</code> + struktur error</td><td>Bisa didebug saat produksi</td></tr></tbody></table><p>Dan yang paling penting: <b><code>cargo test</code> hijau sebelum merge</b> — unit test, integration test, dan doc test (sudah kamu punya di Pelajaran 16).</p>"
    },
    {
      type: "text",
      html: "<h3>Sumber lanjutan (judul saja)</h3><ul><li><b>The Rust Programming Language (\"The Book\")</b> — rujukan resmi dari komunitas Rust.</li><li><b>Rust by Example</b> — konsep dijelaskan lewat contoh kode berjalan.</li><li><b>Rustlings</b> — latihan interaktif kecil untuk melatih insting compiler.</li><li><b>Comprehensive Rust (Google)</b> — kurikulum intensif untuk tim Android/Chromium.</li><li><b>Jon Gjengset — \"Crust of Rust\"</b> — mendalami topik menengah–mahir (lifetime, trait object, async).</li><li><b>Inside Rust Blog</b> — kabar dari balik layar pengembangan bahasa &amp; compiler.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Penutup bab</h3><p>Selamat! Kamu sudah menempuh perjalanan dari <code>println!(\"Hello, world\")</code> sampai async, unsafe, macros, FFI, dan peta ekosistem produksi. Ingat prinsip abadi sepanjang bab ini: <b>compiler adalah pair programmer-mu</b> — ownership, borrow checker, dan error-nya ada di pihakmu.</p><p>Setelah menyelesaikan <b>Latihan</b> dan mempelajari <b>Istilah baru</b> di bawah, ukur pemahamanmu dengan <a href=\"kuis-40-soal.md\" target=\"_blank\" rel=\"noopener\">Kuis 40 Soal</a>: kerjakan tanpa melihat materi dulu, lalu koreksi dan kembali ke pelajaran yang masih lemah. Setelah kuis, pilih satu jalur spesialisasi dan mulai capstone-mu.</p>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menilai crate hanya dari namanya yang keren — tanpa cek <b>license, riwayat rilis, dan dependensi</b>, kamu bisa terjebak library mati atau lisensi yang melarang komersial.</li><li>Memilih <b>banyak jalur sekaligus</b> (backend + game + embedded sebulan ini) — tidak ada yang selesai; pilih satu dulu, yang lain menyusul.</li><li>Menyalin contoh Axum/clap apa adanya tanpa memahami <code>async</code> dan ownership — saat error muncul, kamu tidak tahu harus mulai dari mana.</li><li>Langsung ke produksi tanpa <code>cargo clippy</code>, <code>cargo fmt</code>, dan <code>cargo test</code> — kode jadi tidak konsisten dan regresi lolos diam-diam.</li><li>Menganggap ORM/SQLx menggantikan pemahaman SQL — tool membantu, tapi kamu tetap harus tahu apa yang dijalankan query-mu.</li><li>Menambah dependensi untuk hal yang bisa diselesaikan <code>std</code> — rantai dependensi panjang memperbesar risiko keamanan dan build lambat.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>(±10 menit)</b> Jalankan contoh Axum, lalu buka <code>curl http://127.0.0.1:3000</code> — ubah isi <code>pesan</code> menjadi kalimat sambutan milikmu.</li><li><b>(±10 menit)</b> Buat CLI baru dengan <code>#[derive(Parser)]</code>: terima dua angka dan flag <code>--operasi</code>, buktikan <code>--help</code> muncul otomatis dan <code>cargo run -- 4 5 --operasi kali</code> mencetak <code>20</code>.</li><li><b>(±5 menit)</b> Pilih satu crate yang belum kamu kenal di crates.io, nilai dengan checklist (download, docs.rs, license, dependensi), lalu tulis kesimpulan dalam 3 kalimat.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Crates.io</b>",
          "Registri resmi crate milik ekosistem Rust."
        ],
        [
          "<b>docs.rs</b>",
          "Situs yang mendokumentasikan otomatis tiap rilis crate."
        ],
        [
          "<b>serde</b>",
          "Crate standar serialisasi/deserialisasi data (JSON, YAML, ...)."
        ],
        [
          "<b>Axum</b>",
          "Web framework async yang berdiri di atas runtime Tokio."
        ],
        [
          "<b>clap</b>",
          "Parser argumen CLI dengan API <i>derive</i>."
        ],
        [
          "<b>ECS</b>",
          "Pola Entity-Component-System: data dipisah dari logika (game/Bevy)."
        ],
        [
          "<b>no_std</b>",
          "Mode kompilasi tanpa <code>std</code> untuk firmware dan perangkat kecil."
        ],
        [
          "<b>Capstone</b>",
          "Proyek akhir yang membuktikan jalur spesialisasi sudah dikuasai."
        ]
      ]
    }
  ],
  recap: [
    "<b>Crate dinilai dengan:</b> download di crates.io, dokumentasi di docs.rs, aktif dirawat, license jelas, dan dependensi sedikit.",
    "<b>Lima jalur spesialisasi:</b> Backend/Web (serde, axum, SQLx/SeaORM), CLI (clap, ratatui), WebAssembly (wasm-bindgen, Leptos/Yew), Embedded (no_std, embassy), Game (Bevy ECS).",
    "Contoh inti: <code>#[derive(Serialize, Deserialize)]</code> untuk JSON, handler <code>async fn</code> + <code>axum::serve</code> untuk server, <code>#[derive(Parser)]</code> untuk CLI, <code>App::new().add_plugins(DefaultPlugins)</code> untuk Bevy.",
    "<b>Panduan memilih:</b> cocokkan minatmu dengan tabel jalur, lalu kerjakan <b>capstone project</b> sebagai bukti.",
    "Menuju produksi: <code>clippy</code>, <code>rustfmt</code>, <code>cargo deny</code>, CI, dokumentasi, <code>cargo test</code> hijau, dan <code>unsafe</code> seminimal mungkin.",
    "Lanjut belajar dari judul-judul di <b>Sumber lanjutan</b> — The Book, Rust by Example, Rustlings, Comprehensive Rust, Crust of Rust, Inside Rust Blog."
  ]
});
