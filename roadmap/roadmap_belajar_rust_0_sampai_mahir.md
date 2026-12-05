# 🦀 Roadmap Belajar Rust: Dari Nol Sampai Mahir

Rust adalah bahasa pemrograman sistem modern yang berfokus pada **kecepatan (speed)**, **keamanan memori (memory safety)**, dan **konkurensi (concurrency)** tanpa memerlukan *garbage collector*. Roadmap ini dirancang terstruktur dari dasar hingga topik tingkat lanjut.

---

## 📌 Fase 1: Persiapan & Dasar-Dasar Rust (Minggu 1–2)
Pada tahap ini, fokuslah pada pengenalan sintaks dasar dan cara kerja ekosistem Rust.

- [ ] **Instalasi & Tooling**
  - Install Rust menggunakan `rustup`.
  - Pahami penggunaan `rustc` (compiler) dan `cargo` (package manager & build system).
  - Setup IDE/Editor (VS Code dengan ekstensi **rust-analyzer**, atau RustRover).
- [ ] **Konsep Pemrograman Umum di Rust**
  - Variabel dan *Mutability* (`let` vs `let mut`).
  - Tipe Data Skalar (`i32`, `u64`, `f64`, `bool`, `char`) dan Kompon (`Tuple`, `Array`).
  - Fungsi, parameter, dan *return values* (ekspresi vs pernyataan).
  - Kontrol Alur (`if/else`, `loop`, `while`, `for`).
- [ ] **Proyek Mini Fase 1:**
  - *Konverter suhu (Celcius ke Fahrenheit).*
  - *Game tebak angka (Guessing Game) berbasis CLI.*

---

## 🧠 Fase 2: Jantung Bahasa Rust — Ownership & Borrowing (Minggu 3–4)
Ini adalah konsep paling unik dan krusial di Rust. Jangan terburu-buru melewati bagian ini.

- [ ] **Manajemen Memori**
  - Perbedaan memori *Stack* dan *Heap*.
  - Aturan **Ownership** (Setiap nilai punya satu pemilik, nilai di-*drop* saat keluar *scope*).
  - Perpindahan kepemilikan (*Move*), *Clone*, dan *Copy*.
- [ ] **References & Borrowing**
  - Referensi *Immutable* (`&T`) vs *Mutable* (`&mut T`).
  - Aturan *Borrow Checker* (mencegah *data race* saat kompilasi).
  - *Dangling References* dan bagaimana Rust mencegahnya.
- [ ] **Tipe Slice**
  - String Slices (`&str`) vs `String`.
  - Array Slices (`&[T]`).
- [ ] **Proyek Mini Fase 2:**
  - *Program pemroses teks sederhana (menghitung kata, mencari kata terpanjang tanpa alokasi memori berlebih).*

---

## 🏗️ Fase 3: Struktur Data, Pattern Matching & Error Handling (Minggu 5–6)
Mempelajari cara memodelkan data dan menangani kesalahan secara aman (tanpa `null` atau `exceptions`).

- [ ] **Structs & Enums**
  - Mendefinisikan dan menginstansiasi `struct`.
  - `Method` dan *Associated Functions* menggunakan blok `impl`.
  - `Enum` yang kuat (bisa menyimpan data di dalamnya).
  - Enum bawaan penting: `Option<T>` (pengganti `null`) dan `Result<T, E>`.
- [ ] **Pattern Matching**
  - Penggunaan ekspresi `match` yang menyeluruh (*exhaustive*).
  - Sintaks ringkas dengan `if let` dan `while let`.
- [ ] **Error Handling**
  - *Unrecoverable errors* dengan `panic!`.
  - *Recoverable errors* dengan `Result<T, E>`.
  - Operator propagasi error `?` (*question mark operator*).
- [ ] **Manajemen Proyek**
  - *Packages*, *Crates*, *Modules*, dan *Paths* (`mod`, `pub`, `use`).
- [ ] **Proyek Mini Fase 3:**
  - *Aplikasi To-Do List berbasis CLI dengan penyimpanan ke file JSON/teks.*

---

## 📦 Fase 4: Collections, Generics, Traits & Lifetimes (Minggu 7–9)
Tahap transisi menuju penulisan kode Rust yang idiomatik, fleksibel, dan *reusable*.

- [ ] **Standard Collections**
  - `Vec<T>` (Vector), `String`, dan `HashMap<K, V>`.
- [ ] **Generics & Traits**
  - Menulis fungsi, struct, dan enum generik (`<T>`).
  - **Traits** (mirip *interface* di bahasa lain) untuk berbagi perilaku.
  - *Trait Bounds* (`impl Trait` dan klausa `where`).
  - *Derivable Traits* umum (`Debug`, `Clone`, `PartialEq`, `Default`).
- [ ] **Lifetimes**
  - Memahami cara kerja *Lifetime Annotations* (`'a`).
  - *Lifetime Elision Rules* dan `'static` lifetime.
- [ ] **Testing**
  - Menulis *Unit Tests* dan *Integration Tests* menggunakan `cargo test`.
- [ ] **Proyek Mini Fase 4:**
  - *Clone sederhana dari perintah `grep` (`minigrep`) untuk mencari teks dalam file.*

---

## ⚙️ Fase 5: Functional Rust, Smart Pointers & Concurrency (Minggu 10–12)
Memanfaatkan fitur tingkat menengah-lanjut untuk performa dan ekspresivitas maksimal.

- [ ] **Functional Language Features**
  - **Closures** (fungsi anonim dan cara menangkap *environment*).
  - **Iterators** (`map`, `filter`, `collect`, *zero-cost abstractions*).
- [ ] **Smart Pointers**
  - `Box<T>` (alokasi di *heap*).
  - `Rc<T>` (*Reference Counting* untuk kepemilikan ganda *single-threaded*).
  - `RefCell<T>` dan pola *Interior Mutability*.
  - `Arc<T>` (*Atomic Reference Counting* untuk *multi-threading*).
- [ ] **Fearless Concurrency**
  - Membuat *Threads* (`std::thread`).
  - *Message Passing* menggunakan *Channels* (`mpsc`).
  - *Shared-State Concurrency* menggunakan `Mutex<T>` dan `Arc<T>`.
- [ ] **Proyek Mini Fase 5:**
  - *Multi-threaded Web Server dari nol (tanpa framework eksternal).*

---

## 🚀 Fase 6: Tingkat Mahir & Ekosistem Produksi (Bulan ke-4 ke atas)
Setelah menguasai inti bahasa, pilih spesialisasi dan pelajari ekosistem dunia nyata.

### 1. Asynchronous Rust
- [ ] Memahami konsep `Future`, `async`, dan `.await`.
- [ ] Menggunakan runtime **Tokio** untuk aplikasi jaringan berskala tinggi.

### 2. Topik Tingkat Lanjut (Advanced Rust)
- [ ] **Unsafe Rust**: Memahami 5 kekuatan super `unsafe` (dereferencing *raw pointers*, memanggil fungsi FFI C/C++, dll).
- [ ] **Macros**: Perbedaan *Declarative Macros* (`macro_rules!`) dan *Procedural Macros* (`#[derive(...)]`).
- [ ] **FFI (Foreign Function Interface)**: Mengintegrasikan Rust dengan C, Python (PyO3), atau Node.js (napi-rs).

### 3. Pilih Jalur Spesialisasi (Crates Populer)
- 🌐 **Backend & Web Development:** `Axum`, `Actix-web`, `SQLx`, `SeaORM`, `Serde` (serialisasi JSON).
- 🕸️ **WebAssembly (Wasm):** `wasm-bindgen`, `Leptos`, atau `Yew`.
- 🛠️ **CLI Tools:** `Clap` (argument parser), `Ratatui` (Terminal UI).
- Embedded & Systems:** `embassy`, `no_std` programming, pengembangan OS atau driver.
- 🎮 **Game Development:** `Bevy` engine (berbasis ECS).

---

## 📚 Sumber Belajar Rekomendasi

1. **The Rust Programming Language ("The Book")** – Dokumentasi resmi gratis dan terbaik.
2. **Rustlings** – Kumpulan latihan kecil interaktif untuk membiasakan diri dengan compiler Rust.
3. **Rust by Example** – Belajar konsep Rust langsung melalui contoh kode yang bisa dijalankan.
4. **Jon Gjengset (YouTube)** – Seri *Crust of Rust* untuk mendalami topik tingkat menengah hingga mahir.
5. **Comprehensive Rust (by Google)** – Kurikulum intensif Rust yang digunakan oleh tim Android/Chromium.

---

> 💡 **Tips Sukses Belajar Rust:** Jangan bertarung melawan *Borrow Checker*. Anggap pesan error dari compiler Rust sebagai *pair programmer* yang sangat teliti yang sedang membantumu mencegah bug sebelum kode dijalankan!