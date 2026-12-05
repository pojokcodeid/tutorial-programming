# Pelajaran 17 — Proyek Fase 4: minigrep

> **Durasi:** ± 30 menit
> **Prasyarat:** Pelajaran 13–16 (koleksi, generics/traits, lifetimes, testing), paham modul dari Pelajaran 11

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Membaca argumen command line dengan `std::env::args()` dan memvalidasinya lewat `Config::new(...) -> Result<Config, &'static str>`.
- Membaca file dengan `fs::read_to_string` dan menangani error lewat `Box<dyn Error>` di `main`.
- Menulis fungsi pencarian `cari<'a>(kueri: &str, isi: &'a str) -> Vec<&'a str>` beserta anotasi lifetime yang benar.
- Menambahkan flag `-i` dan env var `CASE_INSENSITIVE` untuk pencarian case-insensitive.
- Memisahkan logika ke `src/lib.rs` dan menyisakan `src/main.rs` yang tipis.
- Menulis 2–3 unit test `#[cfg(test)]` dan membuktikan programmu bekerja dengan contoh output.

---

## Cerita pembuka: kloning `grep`

`grep` adalah salah satu perintah paling legendaris di terminal: dia mencari teks di dalam file. Kalau kamu punya 10.000 baris log server dan ingin tahu di baris mana kata `error` muncul, `grep error log.txt` menyelesaikannya dalam sekejap.

Hari ini kamu akan menulis **minigrep** — versi mini dari `grep` — sebagai proyek penutup Fase 4. Semua yang sudah dipelajari dari Pelajaran 13 sampai 16 dipakai di sini: `Vec`, `String`, lifetime, error handling `Result`, modul, dan unit test.

```text
Proyek baru
└── minigrep/
    ├── Cargo.toml
    └── src/
        ├── main.rs    <- argumen, baca file, cetak (tipis)
        └── lib.rs     <- Config, cari(), test (logika)
```

---

## Langkah 1 — Buat proyek

```bash
cargo new minigrep
cd minigrep
```

```text
     Created binary (application) `minigrep` package
```

Struktur awalnya hanya `src/main.rs`. Kita bangun bertahap di situ, lalu di Langkah 6 logikanya dipindah ke `lib.rs`.

---

## Langkah 2 — Baca argumen & `Config`

`std::env::args()` menghasilkan iterasi `String`: elemen pertama selalu nama program, sisanya argumen user.

```rust
// potongan inti: src/main.rs
fn main() {
    let args: Vec<String> = std::env::args().collect();
    println!("{:?}", args); // ["minigrep", "rust", "puisi.txt"]
}
```

Daripada memvalidasi di `main`, kita bungkus jadi struct `Config` yang mengembalikan `Result`:

```rust
// src/main.rs (atau lib.rs setelah Langkah 6)
pub struct Config {
    pub kueri: String,
    pub path: String,
    pub case_sensitive: bool,
}

impl Config {
    /// `args` = hasil `std::env::args().collect()`.
    pub fn new(mut args: Vec<String>) -> Result<Config, &'static str> {
        args.remove(0); // buang nama program, sisanya argumen user

        // default: case-sensitive. Env CASE_INSENSITIVE apa pun nilainya → nonaktifkan
        let mut case_sensitive = std::env::var("CASE_INSENSITIVE").is_err();

        // flag -i juga mematikan case-sensitivity
        if args.first().map(String::as_str) == Some("-i") {
            case_sensitive = false;
            args.remove(0);
        }

        if args.len() < 2 {
            return Err("penggunaan: minigrep [-i] <kueri> <path-file>");
        }

        Ok(Config {
            kueri: args[0].clone(),
            path: args[1].clone(),
            case_sensitive,
        })
    }
}
```

Kenapa `&'static str`? Pesan error-nya adalah string literal yang hidup sepanjang program — cukup, tidak perlu `String` yang dialokasikan. (Kalau error-nya butuh data dinamis, baru pakai `String` atau error type khusus, seperti di Pelajaran 10.)

---

## Langkah 3 — Baca file & tangani error

```rust
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().collect();
    let config = Config::new(args)?; // Err(&'static str) otomatis jadi Box<dyn Error>

    let isi = std::fs::read_to_string(&config.path)?; // Err(io::Error) juga otomatis
    println!("{}", isi); // sementara: tampilkan isi file dulu, pencarian menyusul
    Ok(())
}
```

Dua hal penting:

- **`Box<dyn Error>`** = "kotak berisi error tipe apa pun" — cocok untuk `main` karena `?` bisa mengubah `&str`, `io::Error`, dan error lain ke dalamnya.
- Kalau `main` mengembalikan `Err`, Rust mencetak `Error: ...` dan keluar dengan kode status 1. Tidak perlu `unwrap()` yang memunculkan panik.

Contoh dua skenario gagal:

```text
$ cargo run -- rust
Error: "penggunaan: minigrep [-i] <kueri> <path-file>"

$ cargo run -- rust hilang.txt
Error: Os { code: 2, kind: NotFound, message: "No such file or directory" }
```

(Pesan `Os` di atas untuk Linux/macOS; di Windows isinya sedikit berbeda.)

---

## Langkah 4 — Fungsi pencarian dengan lifetime

Inti minigrep adalah satu fungsi: ambil seluruh isi file (`&str`), kembalikan daftar baris yang cocok (`Vec<&str>`). Hasilnya **meminjam** dari `isi`, jadi lifetime-nya harus dinyatakan:

```rust
pub fn cari<'a>(kueri: &str, isi: &'a str, case_sensitive: bool) -> Vec<&'a str> {
    let kueri = if case_sensitive {
        kueri.to_string()
    } else {
        kueri.to_lowercase()
    };

    isi.lines()
        .filter(|baris| {
            if case_sensitive {
                baris.contains(&kueri)
            } else {
                baris.to_lowercase().contains(&kueri)
            }
        })
        .collect()
}
```

- `'a` terikat pada `isi`, **bukan** `kueri` — karena yang dikembalikan adalah potongan dari `isi`.
- `lines()` memecah per baris (tanpa `\n`), `filter` menyaring, `collect` mengumpulkan ke `Vec<&str>`.
- `kueri` sengaja tidak diberi `'a`: ia hanya dipakai selama fungsi berjalan.

Sekarang ganti baris `println!("{}", isi)` di `main` dengan loop pencarian:

```rust
for baris in cari(&config.kueri, &isi, config.case_sensitive) {
    println!("{}", baris);
}
```

Kalau anotasi kamu hapus:

```rust
fn cari(kueri: &str, isi: &str) -> Vec<&str> {
    isi.lines().filter(|b| b.contains(kueri)).collect()
}
```

```text
error[E0106]: missing lifetime specifier
 --> src/main.rs:1:37
  |
1 | fn cari(kueri: &str, isi: &str) -> Vec<&str> {
  |               ----      ----        ^ expected named lifetime parameter
  |
help: consider introducing a named lifetime parameter: `<'a>`
```

**Baca errornya:** ada dua referensi input dan referensi di keluaran → elision rules (Pelajaran 15) bingung → kamu harus menulis `'a` sendiri. Solusinya persis seperti tanda tangan di Langkah 4.

---

## Langkah 5 — Flag `-i` dan env var `CASE_INSENSITIVE`

Sudah tertanam di `Config::new` pada Langkah 2. Dua pintu masuk untuk mengubah perilaku (file `puisi.txt` kita buat di Langkah 8):

```bash
# lewat flag
cargo run -- -i RUST puisi.txt

# lewat environment variable (hanya satu baris, cocok untuk konfigurasi global)
CASE_INSENSITIVE=1 cargo run -- RUST puisi.txt
```

Keduanya menghasilkan `case_sensitive = false`, sehingga `cari()` menormalisasi huruf ke huruf kecil sebelum membandingkan.

---

## Langkah 6 — Pisahkan `lib.rs` dan `main.rs`

Kenapa dipisah? Karena **unit test tidak bisa memakai fungsi dari biner**. Dengan logika di `lib.rs`, `main.rs` jadi tipis dan semua fungsi bisa ditest.

**`src/lib.rs`** — pindahkan ke sini isi Langkah 2 (`Config` + `impl`), Langkah 4 (`cari`), dan Langkah 7 (modul test). Bentuk akhirnya kira-kira:

```text
src/lib.rs
├── pub struct Config { kueri, path, case_sensitive }
├── impl Config { pub fn new(args) -> Result<Config, &'static str> }
├── pub fn cari<'a>(kueri, isi) -> Vec<&'a str>
└── #[cfg(test)] mod tests { ... }
```

**`src/main.rs`** (hanya orkestrasi):

```rust
use minigrep::Config; // nama crate = nama package di Cargo.toml
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().collect();
    let config = Config::new(args)?;
    let isi = std::fs::read_to_string(&config.path)?;

    for baris in minigrep::cari(&config.kueri, &isi, config.case_sensitive) {
        println!("{}", baris);
    }
    Ok(())
}
```

Cargo otomatis mendeteksi `src/lib.rs` (library) **dan** `src/main.rs` (binary) — tidak perlu konfigurasi tambahan di `Cargo.toml`.

---

## Langkah 7 — Unit test

Tambahkan di bagian bawah `src/lib.rs`:

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn satu_hasil() {
        let isi = "satu\ndua\nsatu lagi";
        assert_eq!(cari("satu", isi, true), vec!["satu", "satu lagi"]);
    }

    #[test]
    fn tidak_ada_hasil() {
        let isi = "hanya baris ini";
        assert!(cari("tidak-ada", isi, true).is_empty());
    }

    #[test]
    fn case_insensitive() {
        let isi = "Rust itu Seru\nrust keren\nPYTHON";
        assert_eq!(cari("rust", isi, false), vec!["Rust itu Seru", "rust keren"]);
        assert_eq!(cari("rust", isi, true), vec!["rust keren"]);
    }
}
```

```bash
cargo test
```

```text
running 3 tests
tests::case_insensitive ... ok
tests::satu_hasil ... ok
tests::tidak_ada_hasil ... ok

test result: ok. 3 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; 0 finished in 0.00s
```

---

## Langkah 8 — Jalankan dan lihat hasilnya

Buat file `puisi.txt`:

```text
belajar rust itu seru
rust cepat dan aman
python juga oke
```

Lalu coba tiga skenario:

```bash
cargo run -- rust puisi.txt
cargo run -- -i RUST puisi.txt
CASE_INSENSITIVE=1 cargo run -- RUST puisi.txt
```

Ketiganya menghasilkan output sama:

```text
belajar rust itu seru
rust cepat dan aman
```

Dan kalau kueri tidak ada di file mana pun, program selesai **tanpa output dan tanpa panik** — perilaku yang benar untuk alat pencari.

---

## Checklist menyelesaikan proyek

```text
[ ] cargo new minigrep && cd minigrep
[ ] Config::new(args) -> Result<Config, &'static str> dengan validasi argumen
[ ] Baca file pakai fs::read_to_string + ? di main() -> Result<(), Box<dyn Error>>
[ ] Tulis cari<'a>(kueri: &str, isi: &'a str, ...) -> Vec<&'a str>
[ ] Tambahkan flag -i dan env CASE_INSENSITIVE
[ ] Pindahkan logika ke src/lib.rs, main.rs hanya orkestrasi
[ ] Tulis 3 unit test #[cfg(test)] dan pastikan cargo test hijau
[ ] Uji 3 skenario run + 2 skenario error (argumen kurang, file tidak ada)
```

---

## Kesalahan umum

- Lupa `args.remove(0)` → argumen pertama yang dibaca justru nama program, bukan kueri.
- Menghapus anotasi `'a` dari `cari` → **E0106 missing lifetime specifier** (dua input, satu output referensi).
- Memakai `unwrap()` pada `read_to_string` → program panik saat file tidak ada; seharusnya lewat `?` dan `Box<dyn Error>`.
- Menaruh logika di `main.rs` → integration test dan unit test tidak bisa memakainya; pindahkan ke `lib.rs`.
- Membandingkan string case-insensitive dengan `to_lowercase()` hanya di satu sisi (kueri atau baris, bukan keduanya) → hasil salah.
- Lupa `#[cfg(test)]` pada modul test → test ikut terkompilasi ke binary produksi.

---

## Rangkuman

- CLI Rust: `std::env::args().collect()` → `Vec<String>`; validasi lewat `Config::new` yang mengembalikan `Result<_, &'static str>`.
- Baca file: `fs::read_to_string`; semua error dialirkan `?` ke `main() -> Result<(), Box<dyn Error>>`.
- Fungsi pencarian memakai **lifetime `'a`** karena hasilnya meminjam dari `isi`.
- `-i` dan `CASE_INSENSITIVE` mengubah `case_sensitive` → memicu normalisasi huruf kecil di `cari()`.
- Struktur idiomatik: **logika + test di `lib.rs`**, `main.rs` hanya membaca input dan mencetak.
- Test memakai `#[cfg(test)]` + `assert_eq!`; jalankan dengan `cargo test`.

---

## Latihan

1. Ubah `cari` menjadi `pub fn cari<'a>(...) -> Vec<(usize, &'a str)>` yang juga mengembalikan **nomor baris** (mulai dari 1, pakai `enumerate`). Sesuaikan test dan output jadi `2:rust cepat dan aman`.
2. Tambahkan flag `-c`: kalau aktif, program hanya mencetak **jumlah** kemunculan (bukan barisnya), mis. `ditemukan 2 baris`. Catatan: ubah `main` saja, `cari` tetap bisa dipakai.
3. Tambahkan mode balik `-v` (seperti `grep -v`): tampilkan baris yang **tidak** mengandung kueri. Tulis minimal 1 unit test baru untuk mode ini dan pastikan `cargo test` tetap hijau.

---

## Istilah baru

| Istilah | Arti singkat |
|---|---|
| **`grep`** | Perintah klasik Unix untuk mencari teks di file. |
| **Argumen CLI** | Input tambahan setelah nama program di terminal. |
| **`Config`** | Struct penampung hasil validasi argumen program. |
| **`Box<dyn Error>`** | Error bertipe apa pun yang bisa dikembalikan `main`. |
| **`&'static str`** | String literal yang hidup sepanjang program. |
| **Lib vs bin crate** | Crate perpustakaan (`lib.rs`) vs crate executable (`main.rs`). |
| **`lines()` / `filter()` / `collect()`** | Rangkaian iterator: pecah baris → saring → kumpulkan. |
| **`#[cfg(test)]`** | Kode yang hanya dikompilasi saat `cargo test`. |

**Lanjut ke [Pelajaran 18 — Closures & Function Traits →](18-closures-dan-function-traits.md)**
