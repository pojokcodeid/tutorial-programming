# Pelajaran 10 — Error Handling

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 8 (`Result<T, E>`), Pelajaran 9 (`match`, `if let`)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan filosofi Rust: **tanpa exception**, ada error *unrecoverable* (`panic!`) dan *recoverable* (`Result`).
- Memakai `unwrap()` / `expect()` dengan sadar kapan itu wajar dan kapan itu jebakan.
- Membaca `Err` dengan `match`, dan memakai operator `?` untuk meneruskan error lebih awal.
- Menulis `main` yang mengembalikan `Result<(), Box<dyn Error>>`.
- Memakai `unwrap_or`, `unwrap_or_else`, `map`, dan `map_err`.
- Mendefinisikan enum error sendiri plus `impl From<io::Error>` agar `?` bekerja otomatis.

---

## Dua jenis kesalahan, bukan exception

Rust **tidak punya `try/catch`**. Kalau ada yang salah, kamu harus memilih jalurnya sendiri sejak menulis kode:

| | **Unrecoverable** | **Recoverable** |
|---|---|---|
| Arti | Program tidak layak lanjut | Program masih bisa mencoba jalan terus |
| Alat | `panic!` | `Result<T, E>` |
| Contoh | Bug programmer, indeks di luar jangkauan | File hilang, input salah, jaringan putus |
| Setelahnya | Proses berhenti | Kamu yang memutuskan: coba lagi, ganti nilai, atau teruskan |

---

## Unrecoverable: `panic!`

```rust
fn main() {
    let nilai: Option<i32> = None;
    println!("sebelum panic");
    let _ = nilai.unwrap(); // "berikan isinya, kalau tidak ada — berhenti"
    println!("baris ini tidak pernah tercetak");
}
```

Keluaran:

```text
sebelum panic
thread 'main' panicked at src/main.rs:5:13:
called `Option::unwrap()` on a `None` value
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

**Kapan `panic!` wajar:** kondisi yang mustahil terjadi kalau kode benar — misalnya indeks hasil iterasi sendiri yang dijamin ada, atau pelanggaran asumsi internal program. Untuk masalah yang bisa datang dari dunia luar (file, input user, jaringan), jangan panic — pakai `Result`.

Tips praktis:

- `unwrap()` = "percaya buta". `expect("pesan")` = sama, tapi pesan panic jelas: `read_to_string("config.txt").expect("config.txt harus ada")` menghasilkan `config.txt harus ada: Os { code: 2, kind: NotFound, message: "No such file or directory" }`.
- Set `RUST_BACKTRACE=1` saat menjalankan supaya panic menampilkan jejak pemanggilan (di mana ia bermula):
  ```bash
  RUST_BACKTRACE=1 cargo run
  ```
- Di `Cargo.toml` kamu bisa mematikan mekanisme *unwind* (penggulungan tumpukan) saat panic:
  ```toml
  [profile.release]
  panic = "abort"
  ```
  Konsekuensinya: proses langsung mati, binary lebih kecil, tapi tidak ada `Drop` yang sempat membersihkan memori — umum untuk firmware atau binary yang memang selalu dipakai sampai selesai.

---

## Recoverable: `Result<T, E>`

`Result` punya dua varian: `Ok(isi)` dan `Err(keterangan)`. Kamu **wajib** memutuskan apa yang dilakukan pada `Err`.

```rust
use std::fs;

fn baca() -> Result<String, std::io::Error> {
    fs::read_to_string("data.txt")
}

fn main() {
    match baca() {
        Ok(isi) => println!("berhasil: {} byte", isi.len()),
        Err(e) => println!("gagal: {e}"),
    }
}
```

Keluaran (file `data.txt` tidak ada):

```text
gagal: No such file or directory (os error 2)
```

---

## Operator `?`: teruskan error, jangan ulangi

Rantai `match { Ok ... Err ... }` cepat berisik. Operator `?` meringkasnya: **kalau `Ok`, nilai diteruskan; kalau `Err`, fungsi langsung mengembalikan `Err` itu sekarang juga.**

```rust
use std::fs;

fn baca_angka(path: &str) -> Result<i32, Box<dyn std::error::Error>> {
    let isi = fs::read_to_string(path)?;   // gagal? return Err dari sini
    let angka: i32 = isi.trim().parse()?;  // gagal? return Err juga
    Ok(angka)
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let angka = baca_angka("angka.txt")?;
    println!("angka: {angka}");
    Ok(())
}
```

Bila file `angka.txt` berisi `42`, keluarannya `angka: 42`. Bila filenya hilang:

```text
Error: Os { code: 2, kind: NotFound, message: "No such file or directory" }
```

Dua detail penting:

- `main` mengembalikan `Result<(), Box<dyn Error>>`. `Box<dyn Error>` = "kotak yang menampung error apa pun". `main` selesai dengan `Ok(())`.
- `?` tidak sembarangan: ia **mengkonversi tipe error** lewat trait `From` (bagian dari mekanisme `Try` di Rust). `io::Error` dan `ParseIntError` otomatis bisa masuk ke `Box<dyn Error>` karena std sudah menyediakan konversinya. Untuk error buatanmu sendiri, konversinya harus kamu tulis — lihat bagian berikut.

Kalau `From` tidak ada, kamu dapat pesan ini:

```text
error[E0277]: `?` couldn't convert the error to `Kegagalan`
  --> src/main.rs:11:30
   |
11 |     let isi = fs::read_to_string(path)?;
   |                              ^^^^^^^^^^ the trait `From<io::Error>` is not implemented for `Kegagalan`
```

---

## Helper: `unwrap_or`, `map`, `map_err`

Kadang kamu tidak ingin `match` penuh, hanya ingin "pakai nilai cadangan" atau "rapikan errornya".

```rust
fn main() {
    let mungkin: Option<i32> = None;
    println!("{}", mungkin.unwrap_or(0)); // 0 — nilai cadangan langsung

    let biaya = mungkin.unwrap_or_else(|| { // cadangan yang dihitung saat dibutuhkan
        println!("menghitung ulang...");
        1000
    });
    println!("{biaya}");

    let teks = Some("42");
    let angka: Option<i32> = teks.map(|s| s.parse::<i32>().unwrap_or(0));
    println!("{angka:?}"); // Some(42) — isi diproses, None tetap None

    let hasil: Result<i32, String> = "abc".parse::<i32>().map_err(|e| e.to_string());
    println!("{hasil:?}"); // Err("invalid digit found in string") — error dirapikan
}
```

Keluaran:

```text
0
menghitung ulang...
1000
Some(42)
Err("invalid digit found in string")
```

| Fungsi | Untuk | Sikap terhadap kegagalan |
|--------|-------|--------------------------|
| `unwrap_or(x)` | `Option`/`Result` | pakai `x` saat kosong/gagal |
| `unwrap_or_else(f)` | `Option`/`Result` | hitung cadangan lewat closure saat kosong/gagal |
| `map(f)` | `Option`/`Result` | proses isi saat ada; `None`/`Err` diteruskan |
| `map_err(f)` | `Result` | ubah **errornya**; `Ok` diteruskan |

---

## Error enum sendiri + `impl From`

Untuk aplikasi nyata, definisikan tipe error milikmu sendiri agar `?` tetap bekerja dan user mendapat pesan yang rapi.

```rust
use std::fmt;
use std::fs;
use std::io;

#[derive(Debug)]
enum Kegagalan {
    File(io::Error),
    Angka(std::num::ParseIntError),
}

impl fmt::Display for Kegagalan {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Kegagalan::File(e) => write!(f, "gagal baca file: {e}"),
            Kegagalan::Angka(e) => write!(f, "gagal parse angka: {e}"),
        }
    }
}

impl std::error::Error for Kegagalan {} // syarat agar masuk Box<dyn Error>

impl From<io::Error> for Kegagalan {
    fn from(e: io::Error) -> Self { Kegagalan::File(e) }
}

impl From<std::num::ParseIntError> for Kegagalan {
    fn from(e: std::num::ParseIntError) -> Self { Kegagalan::Angka(e) }
}

fn baca_angka(path: &str) -> Result<i32, Kegagalan> {
    let isi = fs::read_to_string(path)?;    // io::Error → Kegagalan, otomatis
    let angka: i32 = isi.trim().parse()?;   // ParseIntError → Kegagalan, otomatis
    Ok(angka)
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let angka = baca_angka("angka.txt")?;
    println!("{angka}");
    Ok(())
}
```

Alur singkatnya: `?` melihat tipe error tujuan (`Kegagalan`), mencari `impl From<tipe_asli> for Kegagalan`, lalu memanggilnya. Dua `impl From` di atas membuat kedua langkah `?` di `baca_angka` bekerja tanpa konversi manual.

---

## Panduan: kapan `panic`, kapan ditangani

| Situasi | Pilihan | Contoh |
|---------|---------|--------|
| Bug programmer / asumsi internal program salah | `panic!` / `unwrap` | indeks hasil iterasi yang dijamin ada |
| Masalah dari dunia luar (file, input, jaringan) | `Result` + `?` | baca config, koneksi database |
| Menulis **library** | hampir selalu `Result` | jangan mematikan program orang lain |
| Menulis **CLI** | tangani lalu keluar jelas | `eprintln!` + `process::exit(1)` |
| Sudah di ujung program, tidak ada yang bisa dilakukan | `expect` dengan pesan jelas | file wajib ada agar program berguna |

---

## Kesalahan umum

- `unwrap()` di mana-mana — begitu `None`/`Err` muncul program mati mendadak tanpa pesan yang membantu.
- Pakai `?` di `fn main()` yang tidak mengembalikan `Result` — error **E0277**: *the `?` operator can only be used in a function that returns `Result` or `Option`*.
- Menulis `?` untuk error tipe sendiri tanpa `impl From` — E0277: *the trait `From<...>` is not implemented for ...*.
- Memakai `panic!` untuk masalah rutin produksi (file tidak ada, input kosong) — gunakan `Result`.
- Menelan error diam-diam (`let _ = hasil;` atau `Err(_) => {}`) — bug jadi hilang tanpa jejak.
- Mencetak `{:?}` (Debug) ke user; untuk pesan manusia gunakan `{e}` yang memakai `Display`.

---

## Rangkuman

- Rust tanpa exception: pilih **`panic!`** (tak bisa diteruskan) atau **`Result`** (bisa ditangani).
- `unwrap()` percaya buta; `expect("pesan")` memberi konteks; `RUST_BACKTRACE=1` menampilkan jejak.
- `panic = "abort"` di profil release mematikan proses langsung tanpa *unwind*.
- `?` meneruskan `Err` lebih awal dan mengkonversi tipe error via **`From`** (mekanisme `Try`).
- `main` boleh `fn main() -> Result<(), Box<dyn Error>>` — praktis untuk program kecil.
- `unwrap_or`/`unwrap_or_else` memberi cadangan, `map` mengolah isi, `map_err` mengolah error.
- Error enum sendiri + `impl From` = `?` tetap jalan dan pesan tetap rapi.

---

## Latihan

1. **(± 10 menit)** Tulis `fn bagi(a: i32, b: i32) -> Result<i32, String>` yang mengembalikan `Err("pembagian dengan nol")` saat `b == 0`. Panggil dari `fn main() -> Result<(), Box<dyn std::error::Error>>` memakai `?` untuk `b = 2` dan tangani `b = 0` dengan `match`.
2. **(± 8 menit)** Ambil program latihan 1, lalu tulis versi kedua yang memakai `.expect("pembagian harus valid")`. Jalankan kedua versi untuk `b = 0`, bandingkan pesannya, dan tulis 2 kalimat: kapan `expect` wajar dan kapan `?` wajar.
3. **(± 7 menit)** Buat enum `Kegagalan { File(std::io::Error), Angka(std::num::ParseIntError) }` plus `impl From` untuk keduanya, lalu tulis fungsi `baca_angka(path) -> Result<i32, Kegagalan>` yang memakai `?` dua kali.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **`panic!`** | Menghentikan program saat kesalahan tak bisa diteruskan. |
| **Unrecoverable** | Kesalahan yang membuat program tidak layak lanjut. |
| **Recoverable** | Kesalahan yang masih bisa ditangani program. |
| **`Result<T, E>`** | Enum `Ok(T)`/`Err(E)`; dasar penanganan error Rust. |
| **Operator `?`** | Meneruskan `Err` lebih awal dari fungsi sekarang. |
| **`From`** | Trait konversi yang membuat `?` bisa mengubah tipe error. |
| **`Box<dyn Error>`** | Penampung error bertipe apa pun, sering dipakai di `main`. |
| **`unwrap` / `expect`** | Mengambil isi `Ok`/`Some`, panik bila kosong. |
| **Backtrace** | Jejak pemanggilan yang menunjukkan asal panic. |

**Lanjut ke [Pelajaran 11 — Modul & Manajemen Proyek →](11-modul-dan-manajemen-proyek.md)**
