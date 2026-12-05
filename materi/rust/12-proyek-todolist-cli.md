# Pelajaran 12 — Proyek Fase 3: To-Do List CLI

> **Durasi:** ± 35 menit
> **Prasyarat:** Pelajaran 8–11 (struct, enum, match, error handling `?`, modul)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Merancang program CLI kecil dari nol: model data, parsing perintah, dan penyimpanan.
- Memecah proyek menjadi beberapa modul (`main.rs`, `tugas.rs`, `penyimpanan.rs`).
- Menyimpan data ke file teks format `id|judul|selesai`, lalu naik versi ke **JSON** dengan crate `serde` + `serde_json`.
- Menerapkan error handling dengan `?` dan `fn main() -> Result<(), Box<dyn Error>>`.
- Melengkapi sendiri proyek dengan fitur tambahan yang terarah.

---

## Gambaran proyek

Kita bangun To-Do List berbasis terminal: menambah, menampilkan, menandai selesai, dan menghapus tugas — dengan data yang **bertahan setelah program ditutup** (disimpan ke file).

```text
todolist/
├── Cargo.toml
└── src/
    ├── main.rs         ← parse perintah + alur program
    ├── tugas.rs        ← struct Tugas (model data)
    └── penyimpanan.rs  ← baca/tulis file (teks, lalu JSON)
```

### Langkah 1: proyek baru dan dependency

```bash
cargo new todolist
cd todolist
```

Tambahkan serde (library serialisasi populer di ekosistem Rust):

```toml
# Cargo.toml
[package]
name = "todolist"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1", features = ["derive"] } # `derive` = izinkan #[derive(Serialize)]
serde_json = "1"                                  # encoder/decoder JSON
```

Bisa juga `cargo add serde --features derive` dan `cargo add serde_json`. Poinnya: **serde bekerja lewat trait derive** — cukup tulis `#[derive(Serialize, Deserialize)]`, compiler membuat kode ser/deser untukmu. Dokumentasi resmi: https://serde.rs/ dan https://docs.rs/serde_json .

### Langkah 2: model data (`src/tugas.rs`)

```rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Tugas {
    pub id: u32,
    pub judul: String,
    pub selesai: bool,
}

impl Tugas {
    pub fn baru(id: u32, judul: &str) -> Tugas {
        Tugas { id, judul: judul.to_string(), selesai: false }
    }

    // id baru = id terbesar + 1 (kalau daftar kosong, mulai dari 1)
    pub fn id_berikutnya(daftar: &[Tugas]) -> u32 {
        daftar.iter().map(|t| t.id).max().unwrap_or(0) + 1
    }
}
```

`Serialize` mengubah data menjadi teks (mis. JSON), `Deserialize` mengubah teks kembali menjadi data. Keduanya didapat dari derive, bukan ditulis manual.

### Langkah 3: parsing perintah (`src/main.rs`, bagian awal)

```rust
use std::env;
use std::error::Error;
use std::process;

mod penyimpanan;
mod tugas;

use tugas::Tugas;

const PATH: &str = "tugas.json";

enum Perintah {
    Tambah(String),
    Daftar,
    Selesai(u32),
    Hapus(u32),
}

fn parse() -> Result<Perintah, String> {
    let mut args = env::args().skip(1); // lewati nama program
    match args.next().as_deref() {
        Some("add") => {
            let judul = args.next().ok_or("pakai: todolist add <judul>")?;
            Ok(Perintah::Tambah(judul))
        }
        Some("list") => Ok(Perintah::Daftar),
        Some("done") => {
            let id = args.next().ok_or("pakai: todolist done <id>")?
                .parse::<u32>().map_err(|_| "id harus angka")?;
            Ok(Perintah::Selesai(id))
        }
        Some("delete") => {
            let id = args.next().ok_or("pakai: todolist delete <id>")?
                .parse::<u32>().map_err(|_| "id harus angka")?;
            Ok(Perintah::Hapus(id))
        }
        _ => Err("perintah tidak dikenal: todolist <add|list|done|delete>".into()),
    }
}
```

`env::args()` menghasilkan iterator argumen; `.skip(1)` membuang nama binary. `?` di sini dipakai pada `Option` dan `Result` — begitu ada argumen yang hilang atau bukan angka, fungsi langsung mengembalikan `Err`.

### Langkah 4: penyimpanan versi teks (`src/penyimpanan.rs`)

Format satu baris per tugas: `id|judul|selesai`.

```rust
use std::fs;
use std::io;
use std::path::Path;

use crate::tugas::Tugas;

pub fn muat_teks(path: &str) -> Result<Vec<Tugas>, io::Error> {
    if !Path::new(path).exists() {
        return Ok(Vec::new()); // file baru = daftar kosong
    }
    let isi = fs::read_to_string(path)?;
    let mut daftar = Vec::new();
    for baris in isi.lines() {
        let bagian: Vec<&str> = baris.split('|').collect();
        if bagian.len() != 3 { continue; } // baris rusak dilewati
        daftar.push(Tugas {
            id: bagian[0].parse().unwrap_or(0),
            judul: bagian[1].to_string(),
            selesai: bagian[2] == "true",
        });
    }
    Ok(daftar)
}

pub fn simpan_teks(path: &str, daftar: &[Tugas]) -> Result<(), io::Error> {
    let mut isi = String::new();
    for t in daftar {
        isi.push_str(&format!("{}|{}|{}\n", t.id, t.judul, t.selesai));
    }
    fs::write(path, isi)
}
```

**Kelemahan format ini:** judul yang mengandung `|` akan merusak parsing. Itu alasan kita naik ke JSON.

### Langkah 5: naik versi ke JSON

Ganti isi `penyimpanan.rs` dengan versi JSON (atau simpan kedua pasang fungsi dan pilih di `main`):

```rust
use std::fs;
use std::io;
use std::path::Path;

use crate::tugas::Tugas;

pub fn muat(path: &str) -> Result<Vec<Tugas>, io::Error> {
    if !Path::new(path).exists() {
        return Ok(Vec::new());
    }
    let isi = fs::read_to_string(path)?;
    serde_json::from_str(&isi)
        .map_err(|e| io::Error::new(io::ErrorKind::InvalidData, e))
}

pub fn simpan(path: &str, daftar: &[Tugas]) -> Result<(), io::Error> {
    let isi = serde_json::to_string_pretty(daftar)
        .map_err(|e| io::Error::new(io::ErrorKind::InvalidData, e))?;
    fs::write(path, isi)
}
```

- `to_string_pretty` mengubah `&[Tugas]` menjadi JSON rapi (indentasi) — bisa jadi karena `Tugas` meng-derive `Serialize`.
- `from_str` mengubah teks JSON menjadi `Vec<Tugas>` — bisa jadi karena `Deserialize`.
- Error serde dirapikan menjadi `io::Error` supaya tipe error tetap satu (ini latihan `map_err` dari Pelajaran 10).

### Langkah 6: alur program (`fn main`)

```rust
fn main() -> Result<(), Box<dyn Error>> {
    let perintah = match parse() {
        Ok(p) => p,
        Err(e) => {
            eprintln!("{e}");
            process::exit(1);
        }
    };

    let mut daftar = penyimpanan::muat(PATH)?;

    match perintah {
        Perintah::Tambah(judul) => {
            let id = Tugas::id_berikutnya(&daftar);
            daftar.push(Tugas::baru(id, &judul));
            penyimpanan::simpan(PATH, &daftar)?;
            println!("OK ditambahkan: #{id} {judul}");
        }
        Perintah::Daftar => {
            if daftar.is_empty() {
                println!("Belum ada tugas.");
            }
            for t in &daftar {
                let tanda = if t.selesai { "x" } else { " " };
                println!("#{} [{}] {}", t.id, tanda, t.judul);
            }
        }
        Perintah::Selesai(id) => {
            let mut ketemu = false;
            if let Some(t) = daftar.iter_mut().find(|t| t.id == id) {
                t.selesai = true;
                ketemu = true;
            }
            if ketemu {
                penyimpanan::simpan(PATH, &daftar)?;
                println!("OK selesai: #{id}");
            } else {
                println!("Tugas #{id} tidak ada.");
            }
        }
        Perintah::Hapus(id) => {
            let sebelum = daftar.len();
            daftar.retain(|t| t.id != id);
            if daftar.len() == sebelum {
                println!("Tugas #{id} tidak ada.");
            } else {
                penyimpanan::simpan(PATH, &daftar)?;
                println!("OK dihapus: #{id}");
            }
        }
    }
    Ok(())
}
```

### Jalankan dan lihat hasilnya

```bash
cargo run -- add "Belajar Rust"
cargo run -- list
cargo run -- done 1
cargo run -- list
cargo run -- delete 1
```

```text
OK ditambahkan: #1 Belajar Rust
#1 [ ] Belajar Rust
OK selesai: #1
#1 [x] Belajar Rust
OK dihapus: #1
```

Isi `tugas.json` setelah menambah satu tugas (JSON yang dihasilkan `to_string_pretty`):

```json
[
  {
    "id": 1,
    "judul": "Belajar Rust",
    "selesai": false
  }
]
```

### Arahan melengkapi

- Tambahkan subcommand `clear` (hapus semua tugas) dan `count` — ikuti pola di `parse()` dan `main`.
- Di akhir `list`, cetak ringkasan: `3 tugas, 1 selesai`.
- Pindahkan path file ke argumen kedua (`todolist list data.json`), dengan default `tugas.json`.
- Buat fungsi murni `fn ringkasan(daftar: &[Tugas]) -> String` di `tugas.rs` lalu pakai di `main` — ini memudahkan unit test (Pelajaran 16).

---

## Kesalahan umum

- Lupa `mod tugas;` / `mod penyimpanan;` di `main.rs` — error **E0583: file not found for module**.
- Field `Tugas` tidak diberi `pub` — modul lain tidak bisa membacanya (**E0616**).
- Menulis `?` di `fn main()` yang masih `fn main()` biasa — **E0277**: *the `?` operator can only be used in a function that returns `Result`*.
- File data lama berformat teks dibaca fungsi JSON (atau sebaliknya) — muncul error serde seperti `expected value at line 1 column 1`; pastikan `muat` dan `simpan` memakai format yang sama.
- Lupa `features = ["derive"]` pada `serde` — `use serde::{Deserialize, Serialize}` gagal (**E0432: unresolved import `serde::Serialize`**), karena macro derive-nya tidak ikut dimuat.
- Memanggil `.parse().unwrap()` untuk id — program panik saat user menulis `todolist done abc`; pakai `map_err` seperti di `parse()`.

---

## Rangkuman

- Struktur proyek: `main` (alur), `tugas` (model), `penyimpanan` (I/O) — satu tanggung jawab per modul.
- Perintah CLI dipetakan ke **enum `Perintah`** lewat `match` atas `env::args()`.
- Format teks `id|judul|selesai` sederhana tapi rapuh; **JSON** via `serde` + `serde_json` menanganinya dengan `#[derive(Serialize, Deserialize)]`.
- `?` + `fn main() -> Result<(), Box<dyn Error>>` membuat penanganan error singkat dan rapi.
- Serde memakai **trait derive**: kamu mendeklarasikan *apa* yang diserialisasi, library yang menulis *caranya*.
- Fungsi murni (tanpa I/O) seperti `id_berikutnya` membuat kode lebih mudah diuji.

---

## Latihan

1. **(± 10 menit)** Tambahkan subcommand `clear` yang menghapus semua tugas (simpan file kosong) dan mencetak `OK semua tugas dihapus`. Uji dengan menambah 2 tugas lalu `clear`.
2. **(± 8 menit)** Buat fungsi `fn ringkasan(daftar: &[Tugas]) -> String` yang mengembalikan `"3 tugas, 1 selesai"`, lalu cetak hasilnya setelah daftar tugas di `list`.
3. **(± 7 menit)** Ubah `PATH` menjadi argumen kedua: `todolist list data.json`. Kalau argumen kosong, pakai `tugas.json`. Pastikan `add` dan `done` ikut memakai path yang sama.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **CLI** | Program yang dijalankan dari terminal lewat perintah dan argumen. |
| **Subcommand** | Perintah turunan, mis. `todolist add`. |
| **Serde** | Ekosistem Rust untuk serialisasi data (serde.rs). |
| **Derive macro** | Macro yang ditulis `#[derive(...)]` untuk menghasilkan kode otomatis. |
| **JSON** | Format teks data sering dipakai: objek, array, string, angka. |
| **`Serialize` / `Deserialize`** | Trait serde: mengubah data ↔ teks. |
| **Serialisasi** | Mengubah data dalam memori menjadi teks/bentuk lain. |
| **Propagasi error** | Meneruskan `Err` ke pemanggil memakai `?`. |

**Lanjut ke [Pelajaran 13 — Standard Collections →](13-standard-collections.md)**
