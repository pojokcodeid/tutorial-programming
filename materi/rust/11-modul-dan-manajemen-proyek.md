# Pelajaran 11 — Modul & Manajemen Proyek

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 8–10 (struct, match, `Result` + `?`), sudah bisa `cargo new` dan `cargo run`

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan hierarki **package → crate (lib/bin) → module → item**.
- Memecah program ke beberapa file dengan `mod`, `src/main.rs`, `src/lib.rs`, dan folder `src/modules/`.
- Membedakan modul inline vs file terpisah, serta aturan visibility `pub` dan `pub(crate)`.
- Memakai `use` (impor, alias `as`, grup `{a, b}`), `pub use` untuk re-export, dan path `self`/`super`/`crate`.
- Menambahkan dependency lewat `[dependencies]`, memahami versi semver, `cargo add`, dan docs.rs.
- Membangun proyek yang punya binary **dan** library crate bersamaan (plus gambaran workspace).

---

## Hierarki: dari folder sampai fungsi

```text
Package  (folder + Cargo.toml)
└── Crate       1 library crate + 0..n binary crate
      └── Module      file/folder yang menyatukan item sekelas
            └── Item       fn, struct, enum, konstanta, trait, ...
```

- **Package**: folder yang punya `Cargo.toml`. Satu package membangun satu crate lib (opsional) dan bisa banyak crate bin.
- **Crate**: unit kompilasi. **Library crate** (`src/lib.rs`) bisa dipakai program lain; **binary crate** (`src/main.rs`) punya `fn main` dan jadi program yang dieksekusi.
- **Module**: cara memecah kode agar rapi dan menjaga privasi. Definisi pakai `mod`, akses pakai path.
- **Item**: apa pun yang bisa kamu deklarasikan di dalam module.

---

## Anatomi proyek: `kalkulator`

Contoh yang akan kita pakai sepanjang pelajaran ini:

```text
kalkulator/
├── Cargo.toml
└── src/
    ├── main.rs        ← binary crate (punya fn main)
    ├── lib.rs         ← library crate (bisa dipakai lain)
    └── matematika.rs  ← module (dideklarasikan di lib.rs)
```

```toml
# Cargo.toml
[package]
name = "kalkulator"
version = "0.1.0"
edition = "2021"

[dependencies]
rand = "0.8"
```

```rust
// src/matematika.rs — defaultnya privat, buka dengan `pub`
pub fn tambah(a: i32, b: i32) -> i32 { a + b }
pub fn kurang(a: i32, b: i32) -> i32 { a - b }

fn kunci_rahasia() -> i32 { 42 } // privat: hanya modul ini yang boleh memanggil
```

```rust
// src/lib.rs — deklarasikan modulnya, lalu tinggal pakai
pub mod matematika;

pub fn ringkas(a: i32, b: i32) -> i32 {
    matematika::tambah(a, b) // di dalam crate: langsung nama modul
}
```

```rust
// src/main.rs — binary crate memakai library crate-nya dengan nama package
use kalkulator::matematika::{kurang, tambah};

fn main() {
    println!("3 + 5 = {}", tambah(3, 5));
    println!("9 - 4 = {}", kurang(9, 4));
    println!("ringkas(10, 2) = {}", kalkulator::ringkas(10, 2));
}
```

Keluaran:

```text
3 + 5 = 8
9 - 4 = 5
ringkas(10, 2) = 12
```

### `mod` inline vs file terpisah

`mod` juga bisa ditulis langsung di dalam file — berguna untuk modul kecil:

```rust
mod matematika {
    pub fn tambah(a: i32, b: i32) -> i32 { a + b }
}
// matematika::tambah(1, 2) bisa dipanggil dari file yang sama
```

Untuk proyek nyata, pilih file terpisah: tulis `mod matematika;` lalu buat `src/matematika.rs` (atau folder `src/matematika/mod.rs` untuk banyak file). Aturan praktisnya: **satu `mod` = satu deklarasi**, dan nama file harus persis sama dengan nama modul.

### `pub` vs privat vs `pub(crate)`

Jika `matematika` dideklarasikan sebagai `mod matematika;` (tanpa `pub`) di `lib.rs`, `main.rs` akan menolak aksesnya:

```text
error[E0603]: module `matematika` is private
 --> src/main.rs:1:5
  |
1 | use kalkulator::matematika::{kurang, tambah};
  |     ^^^^^^^^^^^^^^^^^^^^^^
  |
note: the module is defined here
 --> src/lib.rs:1:1
  |
1 | mod matematika;
  | ^^^^^^^^^^^^^^^
```

Tiga level visibility:

| Ditulis | Arti |
|---------|------|
| (kosong) | privat: hanya modul ini (dan anak modulnya) |
| `pub(crate)` | terbuka di seluruh crate ini saja |
| `pub` | terbuka sampai ke pemakai crate lain |

---

## `use`, alias, dan re-export

```rust
use std::collections::HashMap as Peta;   // alias: ganti nama panjang
use std::io::{self, Write};             // grup: dua item sekaligus (self = std::io)
use std::fs::{self as berkas, read_to_string};
```

- `use` hanya **impor nama** — tidak menyalin kode, tidak ada biaya runtime.
- `pub use` = **re-export**: kamu membuka ulang item milik modul lain agar pemakai tidak perlu tahu struktur dalam.

```rust
// lib.rs — pemakai cukup menulis kalkulator::tambah, tanpa tahu ia dari matematika
pub use matematika::tambah;
```

### Path relatif: `self`, `super`, `crate`

```rust
// src/matematika.rs
pub fn tambah(a: i32, b: i32) -> i32 { a + b }
pub fn kurang(a: i32, b: i32) -> i32 { a - b }

pub mod turunan {
    use super::tambah;                    // `super` = modul induk (matematika)
    use crate::matematika::kurang as k;   // `crate` = akar crate, `as` = alias

    pub fn dua_kali(a: i32) -> i32 { tambah(a, a) }
    pub fn selisih(a: i32, b: i32) -> i32 { k(a, b) }
}

use self::turunan::dua_kali; // `self` = modul ini (contoh ilustrasi path)
```

Pemakaiannya: **`self`** = modul sekarang, **`super`** = satu tingkat ke atas, **`crate`** = akar crate tempat file itu berada (hati-hati: di `main.rs` bin, `crate` berarti akar binary, bukan lib-nya).

---

## Dependency: memakai crate orang lain

```toml
[dependencies]
rand = "0.8"
serde = { version = "1", features = ["derive"] }
```

Cara termudah menambahnya adalah perintah Cargo:

```bash
cargo add rand
```

### Versi dan semver

| Ditulis | Arti (operator `^`, gaya Cargo) |
|---------|--------------------------------|
| `"1.0"` | `>=1.0.0` dan `<2.0.0` (patch/minor bebas) |
| `"1.2.3"` | `>=1.2.3` dan `<2.0.0` |
| `"0.3"` | `>=0.3.0` dan `<0.4.0` — di `0.x`, minor = perubahan besar |

Di mana mencari crate? Buka **https://docs.rs/**, ketik nama crate-nya: di sana ada dokumentasi API, versi yang tersedia, dan contoh pemakaian. Situs resmi serde: **https://serde.rs/**.

### Binary dan library dalam satu package

`kalkulator` tadi sudah begitu: `src/lib.rs` (lib) + `src/main.rs` (bin). Aturan mainnya: binary crate **otomatis** bisa memakai library crate milik package yang sama dengan nama package (`use kalkulator::...`). Untuk binary tambahan, buat `src/bin/nama_lain.rs` — Cargo menganggapnya program terpisah.

### Workspace (ringkas)

Saat project makin banyak, satukan beberapa package dalam satu folder kerja:

```toml
# Cargo.toml di folder induk
[workspace]
members = ["kalkulator", "server"]
```

Satu `cargo build` membangun semua anggota, dan `Cargo.lock` dipakai bersama. Untuk satu proyek kecil, kamu belum butuh ini — cukup tahu istilahnya.

---

## Kesalahan umum

- Lupa menulis `mod nama;` padahal filenya sudah ada — error **E0583: file not found for module `nama`**.
- Lupa `pub` pada modul/fungsi yang dipakai modul lain — error **E0603: ... is private**.
- Menyebut nama package (`use kalkulator::...`) dari **di dalam** library crate-nya sendiri — dari dalam pakai `crate::`; nama package hanya untuk pemakai dari luar (error E0433: *use of undeclared crate or module*).
- Nama file tidak sama dengan nama modul (`Matematika.rs` untuk `mod matematika`) — Rust mencari nama persis.
- Memakai `pub use` berlebihan hingga seluruh isi modul bocor — buka hanya apa yang memang publik API-mu.
- Menambahkan dependency ke `Cargo.toml` manual dengan versi yang tidak ada — biarkan `cargo add` yang menulisnya.

---

## Rangkuman

- Hierarki: **package → crate (lib/bin) → module → item**; `Cargo.toml` mendefinisikan package.
- `src/lib.rs` = library crate, `src/main.rs` = binary crate; keduanya boleh hidup berdampingan dalam satu package.
- `mod` dideklarasikan di parent, diimplementasikan di file/folder dengan nama sama; default **privat**, `pub` / `pub(crate)` membuka akses.
- `use` mengimpor nama (boleh grup `{a, b}` dan alias `as`), `pub use` melakukan **re-export**.
- Path: `self` (modul ini), `super` (modul induk), `crate` (akar crate).
- Dependency ditulis di `[dependencies]` dengan gaya semver (`"1.2.3"`), ditambah mudah lewat `cargo add`, dicari di docs.rs.

---

## Latihan

1. **(± 10 menit)** Buat project `cargo new kalkulator` dengan tiga file persis seperti contoh (`main.rs`, `lib.rs`, `matematika.rs`), jalankan, lalu **hapus** `pub` di `mod matematika` dan baca error E0603-nya. Kembalikan `pub`-nya.
2. **(± 8 menit)** Tambahkan fungsi `kali(a, b)` di `matematika.rs`, lalu re-export lewat `pub use matematika::kali;` di `lib.rs` dan panggil sebagai `kalkulator::kali(3, 4)` dari `main.rs`.
3. **(± 7 menit)** Jalankan `cargo add rand` di project itu, lalu buka halaman `rand` di docs.rs dan sebutkan 1 fungsi yang ditawarkannya (tanpa perlu memakainya di kode).

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Package** | Folder berisi `Cargo.toml`; satuan distribusi satu crate lib + bin. |
| **Crate** | Unit kompilasi; lib crate (`lib.rs`) atau bin crate (`main.rs`). |
| **Module** | Kelompok item dalam satu file/folder, dibuat dengan `mod`. |
| **Item** | `fn`, `struct`, `enum`, konstanta, trait — apa pun yang dideklarasikan. |
| **Visibility** | Tingkat keterbukaan: privat, `pub(crate)`, `pub`. |
| **`use`** | Impor path agar tidak menulisnya panjang-panjang. |
| **Re-export** | `pub use`: membuka ulang item modul lain sebagai API sendiri. |
| **Path** | Jalur menuju item: `self`, `super`, `crate`, atau nama modul. |
| **Dependency** | Crate pihak ketiga yang tercatat di `[dependencies]`. |
| **Semver** | Aturan penomoran versi `major.minor.patch` untuk kompatibilitas. |

**Lanjut ke [Pelajaran 12 — Proyek Fase 3: To-Do List CLI →](12-proyek-todolist-cli.md)**
