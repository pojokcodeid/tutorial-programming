# Pelajaran 1 — Pengenalan Rust & Tooling

> **Durasi:** ± 20 menit
> **Prasyarat:** belum ada pelajaran sebelumnya (ini pelajaran pertama). Prasyarat umum: dasar terminal (`cd`, `ls`, menjalankan perintah) dan VS Code terpasang

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan apa itu Rust beserta tiga keunggulan utamanya: **kecepatan, memory safety tanpa garbage collector, dan konkurensi**.
- Memasang Rust lewat `rustup` lalu memverifikasi dengan `rustc --version` dan `cargo --version`.
- Membedakan peran `rustc` (compiler) dan `cargo` (build system + package manager).
- Menjalankan siklus kerja harian: `cargo new` → `cargo run` → `cargo build --release` → `cargo check` → `cargo fmt` → `cargo clippy`.
- Membaca struktur folder proyek Cargo: `Cargo.toml`, `src/`, dan `target/`.
- Menulis Hello World serta menjelaskan anatomi `fn main()`, `println!`, dan peran titik koma.

---

## Kenapa Rust? Analogi mobil balap

- **C/C++** memproduksi mobil balap paling cepat di dunia, tapi sabuk pengamannya dipasang sendiri oleh supirnya. Kalau telat pasang, kecelakaannya fatal — dan baru ketahuan saat mobil melaju (di *runtime*).
- **Bahasa ber-GC** (Python, Java, Go, JavaScript) memasang sabuk pengaman otomatis, tapi ada "petugas kebersihan" (garbage collector) yang tiba-tiba menyetirkan mobil ke pinggir setiap beberapa saat untuk membuang sampah — mobil aman, tapi ada jeda yang terasa.

**Rust mengambil jalan tengah yang langka:** mobil balap dengan sabuk pengaman yang dipasang sejak di pabrik. Artinya:

1. **Kecepatan** — hasil kompilasi sedekat mungkin mesin, tanpa lapisan runtime tambahan.
2. **Memory safety tanpa garbage collector** — Rust memastikan tidak ada *use-after-free*, *double free*, atau *dangling pointer* lewat aturan **ownership** yang dicek **compiler** saat kompilasi. Tidak ada "petugas kebersihan" yang menyetir mobil ke pinggir.
3. **Konkurensi aman** — bug seperti *data race* (dua thread menulis memori yang sama) juga ditangkap compiler, bukan muncul di tengah malam saat server ramai.

---

## Rust vs bahasa lain (posisinya di mana?)

| Bahasa | Kecepatan | Keamanan memori | Kelola memori | Pemakaian khas |
|---|---|---|---|---|
| C / C++ | Sangat cepat | Ditangani programmer | Manual | Game engine, OS, embedded |
| **Rust** | Sangat cepat | **Dijamin compiler** | Ownership (tanpa GC) | CLI, backend, sistem, WASM |
| Go | Cepat | Cukup | Garbage collector | Server, microservices |
| Java / C# | Sedang | Cukup | Garbage collector | Enterprise, Android |
| Python / JS | Lambat | Cukup | Garbage collector | Scripting, web |

Rust bukan pengganti semua bahasa — ia hidup di **ceruk C/C++**: tempat performa penting *dan* kebugaran memori tidak boleh ditawar.

---

## Instalasi dengan rustup

Cara resmi memasang Rust adalah lewat **rustup** (bukan "Rust"-nya langsung — rustup adalah *manajer toolchain*-nya). Di macOS/Linux:

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

Ikuti pertanyaannya (default saja aman), lalu **buka terminal baru** dan verifikasi:

```bash
rustc --version   # versi compiler, mis. rustc 1.83.0 (...)
cargo --version   # versi cargo, mis. cargo 1.83.0 (...)
rustup update     # perbarui toolchain ke versi terbaru
rustup doc        # buka dokumentasi Rust resmi (tersimpan lokal) di browser
```

Pengguna Windows: jalankan installer resmi yang disediakan rustup — petunjuknya muncul di layar, dan perintah `rustc`/`cargo`/`rustup` sama persis.

---

## `rustc` vs `cargo`

```text
src/main.rs ──▶ cargo ──▶ rustc ──▶ binary (target/debug/nama-proyek)
```

- **`rustc`** = compiler murni: menerima file `.rs` → menghasilkan binary. Ia tidak tahu soal dependency, test, atau folder proyek.
- **`cargo`** = mandor proyek: membuat struktur proyek, mengunduh dependency, memanggil `rustc`, menjalankan program, mengurus test, format, dan linting.

Analoginya: `rustc` adalah tukang las yang hebat, `cargo` adalah mandor yang mengatur bahan, jadwal, dan memanggil tukang tersebut. **Hampir selalu kamu pakai `cargo`.**

---

## Siklus kerja harian dengan Cargo

| Perintah | Fungsi |
|---|---|
| `cargo new nama` | Membuat proyek baru (folder + `Cargo.toml` + `src/main.rs`) |
| `cargo run` | Kompilasi lalu jalankan (profil debug) |
| `cargo build` | Kompilasi saja → `target/debug/` |
| `cargo build --release` | Kompilasi dioptimalkan → `target/release/` (lebih cepat saat jalan, kompilasi lebih lama) |
| `cargo check` | Cek validitas kode **tanpa** menghasilkan binary (paling cepat — pakai saat menulis kode) |
| `cargo fmt` | Rapikan format kode otomatis (gaya resmi Rust) |
| `cargo clippy` | Linter: memberi saran perbaikan kode bergaya "Rust-an" |

---

## Struktur folder proyek Cargo

Saat kamu menjalankan `cargo new belajar-rust`, Cargo membuat:

```text
belajar-rust/
├── Cargo.toml      ← metadata proyek + daftar dependency
├── .gitignore      ← otomatis mengabaikan target/
├── src/
│   └── main.rs     ← titik masuk program (berisi fn main)
└── target/         ← hasil kompilasi — jangan diedit, jangan di-commit
```

Isi `Cargo.toml` kira-kira begini (dibuat otomatis, kamu tidak perlu menulis dari nol):

```toml
[package]
name = "belajar-rust"
version = "0.1.0"
edition = "2024"

[dependencies]
```

- **`edition`** = set aturan bahasa yang dipakai. Nilainya dibuat otomatis sesuai versi toolchain kamu — abaikan dulu, dibahas di pelajaran modul.
- **`[dependencies]`** = daftar crate (pustaka pihak ketiga) yang dipakai proyek ini.

---

## Editor: VS Code + rust-analyzer

1. Buka VS Code → **Extensions** (Ctrl/Cmd+Shift+X) → cari **rust-analyzer** (publisher: Rust-lang) → Install.
2. Buka folder proyek: **File → Open Folder** (bukan hanya membuka satu file).
3. Nikmati: error merah *inline* saat mengetik, autocomplete, *hover* untuk melihat tipe, dan *jump to definition*. Alternatifnya **RustRover** dari JetBrains — yang penting ekstensinya `rust-analyzer`.

---

## Hello World dan anatomi kodenya

Buat proyek dengan `cargo new hello`, masuk foldernya, lalu tulis kode ini di `src/main.rs` dan jalankan dengan `cargo run`:

```rust
fn main() {
    println!("Halo, dunia!");
}
```

```bash
cargo new hello
cd hello
cargo run
```

Output contoh:

```text
   Compiling hello v0.1.0 (/Users/kamu/hello)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.02s
     Running `target/debug/hello`
Halo, dunia!
```

Anatomi kode:

| Bagian | Arti |
|---|---|
| `fn main()` | **Function** `main` — satu-satunya titik masuk program Rust. Wajib ada di binary. |
| `{ ... }` | Blok isi fungsi (tanda kurung buka-tutup, bukan kurung di `main()` — itu daftar parameter, kosong di sini). |
| `println!("...")` | Macro (ada tanda `!`) — mencetak teks **plus newline**. Tanda `{}` di dalam string adalah *placeholder* nilai. |
| `;` | Menutup sebuah **pernyataan**. |

### Titik koma vs blok (cuplikan, dibahas tuntas di Pelajaran 2)

```rust
fn main() {
    let a = 5;   // pernyataan (statement): ditutup titik koma, TIDAK menghasilkan nilai
    println!("a = {}", a);
}
```

Inti yang perlu kamu tanam sekarang: **di Rust, hampir semua hal adalah ekspresi yang bisa bernilai**, dan titik koma berarti "tolong jadikan ini pernyataan" (artinya: buang nilainya). Itu sebabnya gaya Rust sedikit beda dari bahasa lain.

---

## Kesalahan umum

- **`command not found: cargo`** setelah instalasi — terminal lama belum memuat PATH baru. Buka terminal baru, atau jalankan `source $HOME/.cargo/env`.
- **Menjalankan `rustc main.rs` langsung** untuk proyek Cargo — lewati saja; pakai `cargo run`. `rustc` tidak tahu soal dependency di `Cargo.toml`.
- **`cargo run` tidak jalan** — pastikan kamu berada di folder yang berisi `Cargo.toml` (Cargo mencari ke atas sampai ketemu). Cek dengan `ls`.
- **Mengedit isi `target/`** — folder itu hasil kompilasi. Kalau terasa aneh, hapus saja dengan `cargo clean`, lalu build ulang.
- **Lupa `fn main()`** — tanpa `main`, binary tidak bisa dijalankan (kompilasi perpustakaan memang tidak butuh `main`, tapi program binary wajib).

---

## Rangkuman

- **Rust** = bahasa sistem yang cepat, **memory safety tanpa GC**, dan aman untuk konkurensi — kepatuhannya dicek compiler.
- **rustup** memasang dan mengelola toolchain; **rustc** mengompilasi; **cargo** mengelola proyek dan memanggil rustc.
- Perintah harian: `cargo new`, `cargo run`, `cargo build --release`, `cargo check`, `cargo fmt`, `cargo clippy`.
- Struktur proyek: `Cargo.toml` (metadata + dependency), `src/main.rs` (titik masuk), `target/` (hasil build).
- Editor VS Code + ekstensi **rust-analyzer** memberi error inline dan autocomplete.

---

## Latihan

1. Pasang Rust dengan perintah resmi di atas, lalu tuliskan **persis** output `rustc --version` dan `cargo --version` kamu.
2. Buat proyek `cargo new tantangan-hello`, ubah isi `main.rs` agar mencetak **namamu dan tahun berjalan**. Jalankan dengan `cargo run`, lalu `cargo build --release` dan bandingkan folder `target/debug/` vs `target/release/`.
3. Jalankan `cargo fmt` dan `cargo clippy` pada proyek tadi. Sebutkan **satu saran perbaikan** yang diberikan clippy (atau tulis "tidak ada saran" bila kodenya sudah bersih).

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **rustup** | Manajer instalasi & versi toolchain Rust (memasang, update, ganti versi). |
| **rustc** | Compiler Rust: dari kode `.rs` menjadi binary. |
| **cargo** | Build system + package manager: proyek, dependency, run, test, fmt. |
| **crate** | Satu unit pustaka/ paket Rust yang bisa dipakai proyekmu (dependency). |
| **rust-analyzer** | Ekstensi editor yang memberi autocomplete, error inline, dan navigasi kode. |
| **macro** | Fitur `nama!()` yang "mengembangkan" kode saat kompilasi, mis. `println!`. |

**Lanjut ke [Pelajaran 2 — Variabel, Tipe Data & Ekspresi →](02-variabel-tipe-data-dan-ekspresi.md)**
