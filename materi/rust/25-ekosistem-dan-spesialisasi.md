# Pelajaran 25 — Ekosistem & Jalur Spesialisasi

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 11 (Modul & Cargo), 14 (Traits), 23 (Async Tokio) — seluruh bab ini sebaiknya sudah dibaca

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menilai kualitas sebuah crate di crates.io dengan **checklist objektif** (download, docs.rs, license, perawatan, dependensi).
- Menjelaskan **5 jalur spesialisasi** Rust beserta crate kuncinya: backend, CLI, WebAssembly, embedded, dan game.
- Menjalankan contoh kecil di tiap jalur: `serde`, Axum, `clap`, `wasm-bindgen`, Embassy, dan Bevy.
- Memilih **satu jalur** sesuai minat dan menyusun capstone project-nya.
- Menyiapkan proyek menuju **produksi**: clippy, rustfmt, `cargo deny`, CI, dokumentasi, unsafe seminimal mungkin.
- Menemukan **sumber lanjutan** yang tepat untuk belajar mandiri.

---

## Cerita pembuka: bukan hutan, tapi kota

Crates.io berisi puluhan ribu crate — kalau asal pilih, rasanya seperti masuk hutan tanpa peta. Tapi ekosistem Rust itu lebih mirip **kota**: ada distrik (jalur spesialisasi), ada pasar yang sudah teruji (crate populer), dan ada rambu-rambu (dokumentasi, license, changelog).

Pelajaran ini adalah **peta kotanya**. Kamu tidak perlu menghafal semuanya — cukup tahu: menilai crate itu bagaimana, tiap jalur memakai apa, dan bagaimana melangkah dari "bisa jalan" ke "layak produksi".

---

## Menilai crate: checklist sebelum memakai

Sebelum `cargo add`, tanyakan:

| Kriteria | Cara mengecek | Sinyal bagus |
|----------|---------------|--------------|
| **Populer** | Angka *download* di crates.io | Ratusan ribu–jutaan per bulan |
| **Ter-dokumentasi** | Buka docs.rs | Contoh kode jelas, tiap fungsi ada penjelasan |
| **Dirawat** | Changelog / riwayat rilis | Rilis rutin, issue dijawab, tidak stagnan bertahun-tahun |
| **License** | Badge license di crates.io | MIT, Apache-2.0, BSD — aman untuk produksi |
| **Dependensi** | Tab *dependencies* | Sedikit & dari penerbit tepercaya (lebih sedikit = rantai serangan lebih kecil) |
| **Dipakai siapa** | Crate populer yang memakainya | Dipakai proyek besar = sudah teruji |

Rujukan: [crates.io](https://crates.io), [docs.rs](https://docs.rs). Kalau ragu, cari dulu apakah standar library-nya sudah menyelesaikan masalahmu — sering kali `std` sudah cukup.

---

## Jalur 1 — Backend & Web

**Kunci: `serde` (data), `axum` (HTTP), `SQLx`/`SeaORM` (database).**

### serde — jantung serialisasi JSON

```rust
use serde::{Deserialize, Serialize};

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
}
```

```text
{"id":1,"nama":"Ayu","aktif":true}
Pengguna { id: 1, nama: "Ayu", aktif: true }
```

`derive`-nya berasal dari makro prosedural (Pelajaran 24) — satu baris menghasilkan konversi dua arah yang aman tipe.

### Axum — routing handler async

```rust
use axum::{routing::get, Json, Router};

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
}
```

```text
server jalan di http://127.0.0.1:3000
```

Handler-nya `async fn` (Pelajaran 23) karena framework menunggu I/O atas namamu. `actix-web` adalah alternatif yang setara — berbasis *actor model*, sangat cepat, tapi API-nya lebih "berat". **Pemula: mulai dari Axum**; keduanya sama-sama produksi-ready.

### SQLx — query database langsung tervalidasi

```rust
// Query dieksekusi async; versi compile-time memakai `sqlx::query_as!`
// yang memverifikasi SQL terhadap database saat build.
async fn ambil(pool: &sqlx::PgPool) -> sqlx::Result<(i64,)> {
    sqlx::query_as("SELECT 41 + 1")
        .fetch_one(pool)
        .await
}
```

**SeaORM** adalah alternatif berbasis ORM (model + migrasi + relasi) kalau kamu lebih suka bekerja di tingkat objek daripada SQL mentah.

---

## Jalur 2 — CLI Tools

**Kunci: `clap` (argumen), `ratatui` (terminal UI).**

```rust
use clap::Parser;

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
}
```

```bash
cargo run -- 4 5 --operasi kali
# hasil: 20
```

Dengan `#[derive(Parser)]`, struct-mu **menjadi** definisi CLI: `--help` dibuat otomatis, tipe divalidasi, error argumen bagus tanpa kerja manual. Untuk aplikasi interaktif bergaya dashboard terminal (seperti `htop`), kenali **`ratatui`**.

---

## Jalur 3 — WebAssembly (Wasm)

**Kunci: `wasm-bindgen`, framework `Leptos` / `Yew`.**

Rust dikompilasi ke bytecode Wasm lalu dijalankan browser — kecepatan mendekati native, tipe aman, satu bahasa untuk logika front-end. `wasm-bindgen` adalah jembatan antara kode Rust-mu dan JavaScript (panggil fungsi, terima `String`, kirim objek).

Framework SPA (single-page application) di atasnya:

- **Leptos** — model *reactive* modern, API dekat React/Svelte.
- **Yew** — model komponen + JSX-like, lebih dulu matang.

Cocok untuk: aplikasi web yang berat di kalkulasi (editor gambar, spreadsheet, simulator) yang tetap ingin satu codebase Rust.

---

## Jalur 4 — Embedded & Systems

**Kunci: `no_std`, `embassy`, OS/driver.**

Perangkat tanpa sistem operasi penuh (sensor, microcontroller) tidak punya `malloc`/thread — karena itu Rust punya **`no_std`**: compile dengan `#![no_std]` dan tanpa allocator, hanya core library. Konsepnya sudah kamu punya: ownership memastikan tidak ada *double free* di firmware yang tidak punya pelindung.

**Embassy** ([embassy.dev](https://embassy.dev/)) adalah framework async untuk microcontroller — `async`/`.await` yang sama dipakai untuk interrupt dan timer di chip kecil. Jalur ini juga mencakup menulis **driver perangkat** dan bahkan bagian **OS/kernel**, memakai `unsafe` yang terukur (Pelajaran 24).

---

## Jalur 5 — Game Development

**Kunci: `Bevy`** — engine modern berbasis **ECS** (*Entity Component System*): objek dunia = entitas, data = komponen, logika = sistem yang berjalan di atasnya.

```rust
use bevy::prelude::*;

fn main() {
    App::new()
        .add_plugins(DefaultPlugins)
        .add_systems(Startup, sapa)
        .run();
}

fn sapa() {
    println!("Halo dari Bevy!");
}
```

```text
Halo dari Bevy!
```

ECS membuat game data-oriented: sistem bisa dieksekusi paralel karena pemisahan data jelas. Kurva belajarnya curam, tapi hasilnya engine yang serba-Rust dan *hot-reload*.

---

## Panduan memilih jalur

| Kalau kamu... | Pilih jalur | Crate inti |
|---|---|---|
| Suka membangun produk web, API, aplikasi bisnis | **Backend/Web** | serde, axum, SQLx |
| Suka alat produktif, otomasi, "developer experience" | **CLI** | clap, ratatui |
| Suka UI browser + kalkulasi berat | **WebAssembly** | wasm-bindgen, Leptos |
| Suka hardware, firmware, OS | **Embedded & systems** | no_std, embassy |
| Suka logika game, ECS, grafis | **Game** | Bevy |

Tips: **pilih satu dulu.** Jalur mana pun tetap memakai ownership, traits, error handling, dan async yang sudah kamu kuasai — hanya ekosistemnya yang berbeda.

### Capstone project per jalur (proyek akhirmu)

1. **Backend:** REST API todo + database SQLx + migrasi + autentikasi token + halaman dokumentasi OpenAPI.
2. **CLI:** "Manajer snippet kode" — simpan, cari (fuzzy), dan bagikan snippet lewat CLI `clap`, dengan `ratatui` untuk mode interaktif.
3. **Wasm:** Kalkulator/konverter satuan yang jalan di browser, dikompilasi Rust + halaman web minimal.
4. **Embedded:** Firmware pembaca sensor suhu dengan Embassy — tampilkan ke LED/serial, plus deep-sleep untuk hemat baterai.
5. **Game:** Game jam 48 jam dengan Bevy — satu mekanik, satu level, selesai dan di-*publish*.

---

## Rencana melangkah ke produksi

Kode "bisa jalan" ≠ kode "layak jalan di server". Checklist minimum:

| Langkah | Perintah / cara | Fungsi |
|---------|-----------------|--------|
| Linter | `cargo clippy -- -D warnings` | Menangkap pola berisiko & gaya janggal |
| Formatter | `cargo fmt` | Gaya kode seragam seluruh tim |
| Audit dependensi | `cargo deny` | Cek license bermasalah, duplikat, advisori keamanan |
| CI | GitHub Actions / GitLab CI | `fmt` + `clippy` + `test` di tiap *push* |
| Dokumentasi | `cargo doc --open`, doc test | API yang bisa dibaca & diuji |
| Unsafe minim | Audit `grep -r "unsafe" src/` | Setiap blok punya komentar `// SAFETY:` |
| Observabilitas | `tracing` + struktur error | Bisa didebug saat produksi |

Dan yang paling penting: **`cargo test` hijau sebelum merge** — unit test, integration test, dan doc test (sudah kamu punya di Pelajaran 16).

---

## Sumber lanjutan (judul saja)

- **The Rust Programming Language ("The Book")** — rujukan resmi dari komunitas Rust.
- **Rust by Example** — konsep dijelaskan lewat contoh kode berjalan.
- **Rustlings** — latihan interaktif kecil untuk melatih insting compiler.
- **Comprehensive Rust (Google)** — kurikulum intensif untuk tim Android/Chromium.
- **Jon Gjengset — "Crust of Rust"** — mendalami topik menengah–mahir (lifetime, trait object, async).
- **Inside Rust Blog** — kabar dari balik layar pengembangan bahasa & compiler.

---

## Penutup bab

Selamat! Kamu sudah menempuh perjalanan dari `println!("Hello, world")` sampai async, unsafe, macros, FFI, dan peta ekosistem produksi. Ingat prinsip abadi sepanjang bab ini: **compiler adalah pair programmer-mu** — ownership, borrow checker, dan error-nya ada di pihakmu.

Setelah menyelesaikan **Latihan** dan mempelajari **Istilah baru** di bawah, ukur pemahamanmu dengan [Kuis 40 Soal](kuis-40-soal.md): kerjakan tanpa melihat materi dulu, lalu koreksi dan kembali ke pelajaran yang masih lemah. Setelah kuis, pilih satu jalur spesialisasi dan mulai capstone-mu.

---

## Kesalahan umum

- Menilai crate hanya dari namanya yang keren — tanpa cek **license, riwayat rilis, dan dependensi**, kamu bisa terjebak library mati atau lisensi yang melarang komersial.
- Memilih **banyak jalur sekaligus** (backend + game + embedded sebulan ini) — tidak ada yang selesai; pilih satu dulu, yang lain menyusul.
- Menyalin contoh Axum/clap apa adanya tanpa memahami `async` dan ownership — saat error muncul, kamu tidak tahu harus mulai dari mana.
- Langsung ke produksi tanpa `cargo clippy`, `cargo fmt`, dan `cargo test` — kode jadi tidak konsisten dan regresi lolos diam-diam.
- Menganggap ORM/SQLx menggantikan pemahaman SQL — tool membantu, tapi kamu tetap harus tahu apa yang dijalankan query-mu.
- Menambah dependensi untuk hal yang bisa diselesaikan `std` — rantai dependensi panjang memperbesar risiko keamanan dan build lambat.

---

## Rangkuman

- **Crate dinilai dengan:** download di crates.io, dokumentasi di docs.rs, aktif dirawat, license jelas, dan dependensi sedikit.
- **Lima jalur spesialisasi:** Backend/Web (serde, axum, SQLx/SeaORM), CLI (clap, ratatui), WebAssembly (wasm-bindgen, Leptos/Yew), Embedded (no_std, embassy), Game (Bevy ECS).
- Contoh inti: `#[derive(Serialize, Deserialize)]` untuk JSON, handler `async fn` + `axum::serve` untuk server, `#[derive(Parser)]` untuk CLI, `App::new().add_plugins(DefaultPlugins)` untuk Bevy.
- **Panduan memilih:** cocokkan minatmu dengan tabel jalur, lalu kerjakan **capstone project** sebagai bukti.
- Menuju produksi: `clippy`, `rustfmt`, `cargo deny`, CI, dokumentasi, `cargo test` hijau, dan `unsafe` seminimal mungkin.
- Lanjut belajar dari judul-judul di **Sumber lanjutan** — The Book, Rust by Example, Rustlings, Comprehensive Rust, Crust of Rust, Inside Rust Blog.

---

## Latihan

1. **(±10 menit)** Jalankan contoh Axum, lalu buka `curl http://127.0.0.1:3000` — ubah isi `pesan` menjadi kalimat sambutan milikmu.
2. **(±10 menit)** Buat CLI baru dengan `#[derive(Parser)]`: terima dua angka dan flag `--operasi`, buktikan `--help` muncul otomatis dan `cargo run -- 4 5 --operasi kali` mencetak `20`.
3. **(±5 menit)** Pilih satu crate yang belum kamu kenal di crates.io, nilai dengan checklist (download, docs.rs, license, dependensi), lalu tulis kesimpulan dalam 3 kalimat.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Crates.io** | Registri resmi crate milik ekosistem Rust. |
| **docs.rs** | Situs yang mendokumentasikan otomatis tiap rilis crate. |
| **serde** | Crate standar serialisasi/deserialisasi data (JSON, YAML, ...). |
| **Axum** | Web framework async yang berdiri di atas runtime Tokio. |
| **clap** | Parser argumen CLI dengan API *derive*. |
| **ECS** | Pola Entity-Component-System: data dipisah dari logika (game/Bevy). |
| **no_std** | Mode kompilasi tanpa `std` untuk firmware dan perangkat kecil. |
| **Capstone** | Proyek akhir yang membuktikan jalur spesialisasi sudah dikuasai. |

**Selesai! Ukur pemahamanmu dengan [Kuis 40 Soal →](kuis-40-soal.md)**
