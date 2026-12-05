# Pelajaran 4 — Proyek Fase 1: CLI Konverter Suhu & Guessing Game

> **Durasi:** ± 30 menit
> **Prasyarat:** Pelajaran 3 — Fungsi & Kontrol Alur (fungsi, `if`/`loop`/`for`, `match` dasar dari tipe)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Memulai proyek baru dengan `cargo new` dan menjalankannya dengan argumen lewat `cargo run -- ...`.
- Membaca **argumen CLI** (`std::env::args`) dan **input stdin** (`io::stdin().read_line`) dalam satu program.
- Mengubah teks jadi angka dengan `parse::<T>()` dan menangani gagal parse memakai `match` pada `Err`.
- Menambahkan **dependency** `rand` ke `Cargo.toml` / `cargo add rand` lalu memakainya.
- Menulis loop permainan tebak angka dengan `match` pada `std::cmp::Ordering` (Too low / Too high / Correct).
- Menjalankan dua program CLI lengkap dan membaca outputnya — tanda Fase 1 selesai.

---

## Struktur proyek

Kita membuat dua proyek terpisah supaya rapi:

```bash
cargo new konverter-suhu
cargo new tebak-angka
```

Struktur masing-masing sama seperti Pelajaran 1 (`Cargo.toml`, `src/main.rs`, `target/`). Kode di bawah **menimpa seluruh isi** `src/main.rs`.

---

## Proyek 1 — Konverter Suhu (Celcius ↔ Fahrenheit)

### Rencana

1. Ambil input: dari **argumen command line** (mis. `cargo run -- c2f 100`), atau kalau tidak lengkap — **tanya lewat stdin**.
2. Ubah teks → `f64` dengan `parse()`. Kalau gagal, cetak pesan error dan keluar.
3. Hitung sesuai mode `c2f` (Celcius→Fahrenheit) atau `f2c` (Fahrenheit→Celcius), cetak hasilnya rapi.

Rumusnya: `°F = °C × 9/5 + 32` dan `°C = (°F − 32) × 5/9`.

> Catatan: pelajaran ini memakai `match` — percabangan berdasarkan nilai/pola (mirip `switch`, tapi tiap kasus ditulis eksplisit). Kamu akan memakainya dulu di sini; penjelasan tuntasnya ada di Pelajaran 9.

### Kode lengkap (`src/main.rs`)

```rust
use std::env;
use std::io;

fn main() {
    let args: Vec<String> = env::args().collect();

    // Mode dan nilai: dari argumen CLI, atau tanya manual lewat stdin.
    let (mode, raw) = if args.len() == 3 {
        (args[1].clone(), args[2].clone())
    } else {
        println!("Pilih mode: c2f (Celcius->Fahrenheit) atau f2c (Fahrenheit->Celcius)");
        println!("Mode: ");
        let mut mode = String::new();
        io::stdin().read_line(&mut mode).expect("Gagal membaca mode");
        println!("Suhu: ");
        let mut raw = String::new();
        io::stdin().read_line(&mut raw).expect("Gagal membaca suhu");
        (mode.trim().to_string(), raw.trim().to_string())
    };

    // parse() menghasilkan Result: Ok(nilai) atau Err(pesan).
    let value: f64 = match raw.parse::<f64>() {
        Ok(v) => v,
        Err(_) => {
            eprintln!("Error: '{}' bukan angka yang valid.", raw);
            std::process::exit(1);
        }
    };

    match mode.as_str() {
        "c2f" => {
            let hasil = value * 9.0 / 5.0 + 32.0;
            println!("{:.2} °C = {:.2} °F", value, hasil);
        }
        "f2c" => {
            let hasil = (value - 32.0) * 5.0 / 9.0;
            println!("{:.2} °F = {:.2} °C", value, hasil);
        }
        _ => {
            eprintln!("Error: mode '{}' tidak dikenal. Pakai c2f atau f2c.", mode);
            std::process::exit(1);
        }
    }
}
```

### Penjelasan singkat

| Potongan | Arti |
|---|---|
| `env::args().collect::<Vec<String>>()` | Kumpulkan argumen program: `[nama_bin, mode, nilai]` |
| `if args.len() == 3 { ... } else { ... }` | **`if` sebagai ekspresi** — kedua cabang menghasilkan tuple `(String, String)` |
| `read_line(&mut mode)` | Baca satu baris dari keyboard ke `String` yang bertipe `mut` (termasuk newline) |
| `match raw.parse::<f64>()` | `parse` mengembalikan `Result`; kita tangani `Ok` **dan** `Err` |
| `eprintln!` | Cetak ke **stderr** (jalur error), bukan stdout |
| `{:.2}` | Format angka desimal dengan 2 angka di belakang koma |
| `match mode.as_str()` | `match` atas string; `_` = cabang default (mode tidak dikenal) |

### Cara menjalankan

```bash
cd konverter-suhu
cargo run -- c2f 100
cargo run -- f2c 212
cargo run            # mode interaktif (stdin)
cargo run -- c2f abc # menguji input salah
```

> Perhatikan `--` pada `cargo run -- c2f 100` — tanda itu memberi tahu Cargo bahwa argumen sesudahnya untuk **program kamu**, bukan untuk Cargo.

### Output contoh

```text
$ cargo run --quiet -- c2f 100
100.00 °C = 212.00 °F

$ cargo run --quiet -- f2c 212
212.00 °F = 100.00 °C

$ cargo run --quiet -- c2f abc
Error: 'abc' bukan angka yang valid.
```

---

## Proyek 2 — Guessing Game (Tebak Angka)

### Menambah dependency `rand`

Program ini butuh angka acak, yang **tidak** disediakan standar Rust. Solusinya: crate **rand** dari ekosistem.

```bash
cd tebak-angka
cargo add rand
```

Atau tulis manual di `Cargo.toml`:

```toml
[dependencies]
rand = "0.9"
```

Lupa langkah ini? Compiler menuntutnya dengan jelas:

```text
error[E0433]: failed to resolve: use of undeclared crate or module `rand`
 --> src/main.rs:2:19
  |
2 |     let rahasia = rand::random::<u32>() % 100 + 1;
  |                   ^^^^ use of undeclared crate or module `rand`
```

### Kode lengkap (`src/main.rs`)

```rust
use std::cmp::Ordering;
use std::io::{self, Write};

fn main() {
    println!("=== Tebak Angka (1 - 100) ===");

    // Angka acak 1..=100: random() menghasilkan u32 tak terbatas, dibagi 100 lalu +1.
    let rahasia: u32 = rand::random::<u32>() % 100 + 1;
    let mut percobaan: u32 = 0;

    loop {
        print!("Tebakan: ");
        io::stdout().flush().expect("Gagal flush stdout");

        let mut input = String::new();
        io::stdin().read_line(&mut input).expect("Gagal membaca baris");

        // Baca -> ubah jadi angka. Gagal parse? Minta ulang tanpa menghitung percobaan.
        let tebakan: u32 = match input.trim().parse() {
            Ok(n) => n,
            Err(_) => {
                println!("Itu bukan angka. Coba lagi.");
                continue;
            }
        };

        if tebakan < 1 || tebakan > 100 {
            println!("Angkanya di antara 1 dan 100.");
            continue;
        }

        percobaan += 1;

        // Ordering: Less (terlalu kecil) / Greater (terlalu besar) / Equal (benar)
        match tebakan.cmp(&rahasia) {
            Ordering::Less => println!("Terlalu kecil!"),
            Ordering::Greater => println!("Terlalu besar!"),
            Ordering::Equal => {
                println!(
                    "Benar! Angkanya {} dan kamu menebaknya dalam {} kali.",
                    rahasia, percobaan
                );
                break; // keluar dari loop → program selesai
            }
        }
    }
}
```

### Penjelasan singkat

- **`rand::random::<u32>() % 100 + 1`** — `random()` dulu tak terbatas; `% 100` membuatnya `0..99`; `+ 1` menjadi `1..=100`.
- **`read_line`** selalu mengisi `String` yang **mut** — ia menambah isi, bukan mengganti.
- **`trim()`** membuang newline/ruang dari keyboard sebelum `parse()`.
- **`match` pada `parse()`** — `Ok(n)` berarti berhasil jadi angka, `Err(_)` berarti bukan angka; `continue` memutar `loop` lagi.
- **`match tebakan.cmp(&rahasia)`** — `cmp` membandingkan dua angka dan menghasilkan salah satu dari tiga varian `Ordering`.
- **`expect(...)`** — kalau `read_line` gagal (jarang), program berhenti dengan pesan yang jelas, bukan diam misterius.

### Cara menjalankan

```bash
cd tebak-angka
cargo run
```

### Output contoh

```text
$ cargo run --quiet
=== Tebak Angka (1 - 100) ===
Tebakan: 50
Terlalu besar!
Tebakan: 25
Terlalu kecil!
Tebakan: 30
Terlalu kecil!
Tebakan: abc
Itu bukan angka. Coba lagi.
Tebakan: 37
Benar! Angkanya 37 dan kamu menebaknya dalam 4 kali.
```

---

## Checklist: kamu sudah menyelesaikan Fase 1! 🎉

- [ ] Rust terpasang lewat `rustup`, `rustc`/`cargo` terverifikasi.
- [ ] Paham peran `rustc` vs `cargo` dan siklus `check` → `run` → `fmt`/`clippy`.
- [ ] Paham `let` vs `let mut`, shadowing, tipe skalar, tuple, array, ekspresi vs pernyataan.
- [ ] Bisa menulis fungsi, `if` sebagai nilai, `loop`/`while`/`for`, `break`/`continue` berlabel.
- [ ] Proyek **konverter suhu** jalan (argumen + stdin + penanganan error parse).
- [ ] Proyek **guessing game** jalan (dependency `rand`, loop, `match` Ordering).

Fase 1 selesai — kamu sudah bisa menulis program CLI Rust yang utuh. Selanjutnya: **Fase 2, jantung bahasa Rust — ownership.**

---

## Kesalahan umum

- **Lupa `--`** saat `cargo run c2f 100` — Cargo menelan argumennya sendiri. Selalu tulis `cargo run -- c2f 100`.
- **Lupa menambah `rand`** ke `Cargo.toml` → error **E0433** `use of undeclared crate or module`.
- **`unwrap()`/langsung pakai** hasil `parse()` — input "abc" membuat program panic. Tangani `Err` dengan `match` (atau `unwrap_or`).
- **Lupa `trim()`** sebelum `parse()` — newline dari keyboard ikut terbaca dan parse gagal.
- **Lupa `io::stdout().flush()`** setelah `print!` tanpa newline — prompt "Tebakan: " tertahan di buffer dan tidak muncul sebelum input dibaca.
- **`args[1]` tanpa cek panjang** — program langsung panic (`index out of bounds`) bila argumen kurang. Selalu cek `args.len()` dulu.

---

## Rangkuman

- `cargo new` membuat proyek; `cargo run -- <arg>` menjalankan dengan argumen program.
- Input program CLI punya dua jalur: **argumen** (`std::env::args`) dan **stdin** (`io::stdin().read_line`).
- `parse::<T>()` menghasilkan `Result<T, E>` → tangani `Ok` dan `Err` dengan `match`.
- Dependency eksternal ditambahkan lewat `cargo add rand` / `[dependencies]` di `Cargo.toml`.
- Perbandingan memakai `cmp()` → `Ordering::Less | Greater | Equal`, dinikmati lewat `match`.
- Dua program Fase 1 kini jalan: **konverter suhu** dan **guessing game** — fondasi untuk proyek-proyek berikutnya.

---

## Latihan

1. **Konverter Reamur:** tambahkan mode `c2r` (`°R = °C × 4/5`) ke program konverter suhu, termasuk cabang error untuk mode asing.
2. **Batas percobaan:** ubah guessing game agar maksimal **7 kali** tebakan; kalau habis, cetak "Kalah! Jawabannya: <angka>" lalu keluar dari loop.
3. **Anti-panic:** ganti seluruh `expect` pada input dengan penanganan `Err` yang ramah (cetak pesan + keluar), lalu uji dengan menutup stdin (`cargo run < /dev/null`) dan pastikan program tidak panik.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **argumen CLI** | Nilai yang kamu tulis setelah nama program, mis. `c2f 100`. |
| **stdin** | Jalur input standar (keyboard), dibaca dengan `read_line`. |
| **`Result<T, E>`** | Tipe "berhasil `Ok(T)` atau gagal `Err(E)`" — dasar penanganan error Rust. |
| **`parse()`** | Mengubah `String`/`&str` menjadi tipe lain, menghasilkan `Result`. |
| **crate** | Paket pustaka siap pakai dari ekosistem Rust (mis. `rand`). |
| **dependency** | Pustaka yang dinyatakan di `[dependencies]` `Cargo.toml`. |
| **`Ordering`** | Enum hasil perbandingan: `Less`, `Greater`, `Equal`. |
| **`expect`** | `unwrap` + pesan kustom: berhenti dengan pesan bila `Result` adalah `Err`. |

**Lanjut ke [Pelajaran 5 — Stack, Heap & Ownership →](05-stack-heap-dan-ownership.md)**
