# Pelajaran 9 — Pattern Matching

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 8 (struct, enum, `Option<T>`), Pelajaran 3 (fungsi & kontrol alur)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menulis `match` yang ekshaustif dan membaca error **E0004** sebagai panduan, bukan rem merepotkan.
- Memakai binding variabel, klausa alternatif `|`, range `1..=5`, wildcard `_`, dan `..` dalam pola.
- Mendekonstruksi tuple, struct, dan enum ber-payload di dalam `match`.
- Menambahkan guard `if` dan memanfaatkan `match` sebagai **ekspresi** yang menghasilkan nilai.
- Memakai `if let`, `if let ... else`, `while let`, dan `let else` untuk kasus yang cuma satu.
- Memodelkan state machine sederhana (misal status misi permainan) dengan enum + `match`.

---

## `match`: switch yang tidak boleh lupa case

Di bahasa lain, `switch` bisa jalan terus dengan case yang lupa ditutup — bug sunyi yang baru ketahuan di produksi. Rust memaksa **semua kemungkinan tertutup**. Kalau ada satu yang bolong, compiler bilang:

```rust
fn main() {
    let nilai: Option<i32> = Some(3);
    match nilai {
        Some(n) => println!("dapet {n}"),
    }
}
```

```text
error[E0004]: non-exhaustive patterns: `None` not covered
 --> src/main.rs:3:11
  |
3 |     match nilai {
  |           ^^^^^ pattern `None` not covered
  |
note: the matched value is of type `Option<i32>`
```

Pesannya jelas: tipe `Option` punya dua varian, kamu baru menutup `Some`. Tambahkan `None` — selesai. **E0004 bukan bug, itu proteksi.**

### Bentuk dasar

```rust
fn main() {
    let angka = 7;
    let kategori = match angka {
        1..=5 => "kecil",     // range inklusif
        6..=10 => "sedang",
        _ => "besar",         // wildcard: sisa semua kemungkinan
    };
    println!("{angka} termasuk {kategori}");
}
// Keluaran: 7 termasuk sedang
```

Bagian kiri `=>` disebut **pola** (*pattern*), bagian kanan hasilnya. Yang di-*match* (disini `angka`) disebut *scrutinee*.

### Binding, klausa alternatif `|`, dan `_`

```rust
fn main() {
    let huruf = 'b';
    match huruf {
        'a' | 'e' | 'i' | 'o' | 'u' => println!("{huruf} adalah vokal"),
        'b' | 'c' | 'd' | 'f' | 'g' => println!("{huruf} adalah konsonan awal"),
        lain => println!("{huruf} termasuk kategori lain: {lain}"),
    }
}
// Keluaran: b adalah konsonan awal
```

- `|` = klausa alternatif ("ini **atau** itu").
- `lain` = **binding**: menangkap nilai yang cocok supaya bisa dipakai di kanan; `_` kebalikannya — **tidak** menangkap nilai apa pun dan tidak memindah.

### Pola pada tuple dan struct

Untuk tuple, polanya mengikuti bentuknya: `match titik { (0, 0) => ..., (x, 0) => ..., (x, y) => ... }`. Untuk struct:

```rust
#[derive(Debug)]
struct Titik { x: i32, y: i32 }

fn main() {
    let t = Titik { x: 0, y: 7 };
    match t {
        Titik { x: 0, y: 0 } => println!("asal"),
        Titik { x: 0, y } => println!("di sumbu Y: {y}"),
        Titik { x, .. } => println!("x = {x}"), // `..` menutupi sisa field
    }
}
// Keluaran: di sumbu Y: 7
```

### Guard: pola + syarat `if`

```rust
fn main() {
    let nilai = 85;
    let grade = match nilai {
        n if n >= 90 => "A",
        n if n >= 80 => "B",
        n if n >= 70 => "C",
        _ => "D",
    };
    println!("Nilai {nilai} dapat grade {grade}");
}
// Keluaran: Nilai 85 dapat grade B
```

Pola `n` menangkap dulu nilainya, baru `if n >= 80` menyaring. Guard dievaluasi **setelah** pola cocok.

---

## Menangkap payload enum

Inilah alasan enum di Pelajaran 8 begitu berguna: varian ber-payload bisa dibongkar di dalam pola.

```rust
#[derive(Debug)]
enum Perintah { Pindah { x: i32, y: i32 }, Tulis(String), Berhenti }

fn main() {
    let perintah = Perintah::Tulis(String::from("halo"));
    match perintah {
        Perintah::Pindah { x, y } => println!("pindah ke ({x}, {y})"),
        Perintah::Tulis(teks) => println!("tulis: {teks}"),
        Perintah::Berhenti => println!("berhenti"),
    }
}
// Keluaran: tulis: halo
```

Karena `Perintah` punya tiga varian, pola harus menutup ketiganya — persis seperti error E0004 tadi.

---

## `match` adalah ekspresi

`match` menghasilkan **nilai**, bukan cuma perintah. Karena itu ia sering menggantikan rantai `if/else` panjang:

```rust
fn main() {
    let nilai = 85;
    let huruf = match nilai {
        90..=100 => 'A',
        80..=89 => 'B',
        70..=79 => 'C',
        _ => 'D',
    };
    println!("Nilai {nilai} → huruf {huruf}");
}
// Keluaran: Nilai 85 → huruf B
```

Semua lengan `match` dalam satu ekspresi **wajib menghasilkan tipe yang sama**. Kalau beda:

```rust
fn main() {
    let ada = true;
    let angka = match ada {
        true => 1,
        false => "satu",
    };
    println!("{angka}");
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:5:18
  |
5 |         false => "satu",
  |                  ^^^^^^ expected `i32`, found `&str`
```

---

## Ringkas: `if let`, `while let`, `let else`

Kadang kamu cuma peduli **satu** pola. Menulis `match` penuh untuk itu terasa berisik — makanya ada sintaks pendek.

```rust
fn main() {
    let hasil: Option<i32> = Some(42);

    // if let: satu pola saja, plus blok else opsional
    if let Some(n) = hasil {
        println!("nilai: {n}");
    } else {
        println!("tidak ada nilai");
    }
}
// Keluaran: nilai: 42
```

```rust
fn main() {
    let mut tumpukan = vec![1, 2, 3];
    // while let: selama pola masih cocok, terus loop
    while let Some(angka) = tumpukan.pop() {
        println!("{angka}"); // 3, 2, 1 per baris — `vec!` dibahas di Pelajaran 13
    }
}
```

```rust
fn gandakan(hasil: Option<i32>) -> i32 {
    // let else: kalau pola TIDAK cocok, langsung keluar dari fungsi
    let Some(n) = hasil else {
        return 0; // blok else wajib "berhenti": return / panic / exit
    };
    n * 2
}

fn main() {
    println!("{}", gandakan(Some(21))); // 42
    println!("{}", gandakan(None));     // 0
}
```

Pilihannya: **banyak kasus → `match`**, **satu kasus → `if let`**, **progresif → `while let`**, **tak ada nilai → `let else`**.

---

## Contoh: state machine status misi

Permainan punya status yang berpindah secara sah: enum memodelkan statusnya, `match` memodelkan aturan perpindahannya — dan compiler menjamin tidak ada status yang terlupa.

```rust
#[derive(Debug)]
enum StatusMisi {
    Antre,
    Berjalan(u8),   // persen progres
    Selesai,
    Gagal(String),  // alasan
}

fn maju(status: StatusMisi) -> StatusMisi {
    match status {
        StatusMisi::Antre => StatusMisi::Berjalan(10),
        StatusMisi::Berjalan(p) if p >= 100 => StatusMisi::Selesai,
        StatusMisi::Berjalan(p) => StatusMisi::Berjalan(p + 30),
        StatusMisi::Selesai => StatusMisi::Selesai,
        StatusMisi::Gagal(alasan) => StatusMisi::Gagal(alasan),
    }
}

fn main() {
    let mut status = StatusMisi::Antre;
    for _ in 0..5 {
        println!("{status:?}");
        status = maju(status);
    }
    println!("{status:?}");
}
```

Keluaran:

```text
Antre
Berjalan(10)
Berjalan(40)
Berjalan(70)
Berjalan(100)
Selesai
```

Perhatikan urutan lengan: guard `p >= 100` diletakkan **sebelum** `Berjalan(p)` biasa, supaya progres 100% tidak tertangkap lebih dulu.

---

## Kesalahan umum

- Panik secara mental saat melihat **E0004** — padahal itu compiler sedang mengingatkan kasus yang belum kamu tutup; tambahkan polanya.
- Menaruh `_` (atau pola paling longgar) di **urutan pertama** — lengan setelahnya jadi tak terjangkau dan tidak pernah dieksekusi (muncul *warning: unreachable pattern*).
- Mengira `match` hanya untuk perintah — ia ekspresi; kalau tipenya beda antar lengan, muncul **E0308: mismatched types**.
- Memakai `if let` untuk banyak kasus — ringkas memang, tapi kamu kehilangan proteksi ekshaustif yang jadi alasan `match` ada.
- Menangkap payload lalu memakai variabelnya setelah ikut dipindah (E0382), atau mengandalkan `_` padahal butuh nilainya (`_` tidak mengikat apa pun).

---

## Rangkuman

- `match` wajib **ekshaustif**; yang bolong dilaporkan **E0004** — itu fitur, bukan hambatan.
- Pola bisa berupa literal, range `1..=5`, alternatif `|`, wildcard `_`, penutup `..`, binding variabel, guard `if`, serta dekonstruksi tuple/struct/enum.
- `match` adalah **ekspresi** yang menghasilkan nilai; semua lengan harus satu tipe (E0308 bila tidak).
- `if let` / `if let else` untuk satu pola, `while let` untuk loop selama pola cocok, `let else` untuk langsung keluar saat pola gagal.
- State machine (status permainan, status pesanan, status koneksi) adalah peran alami enum + `match`.

---

## Latihan

1. **(± 8 menit)** Buat fungsi `fn kategori(nilai: u32) -> &'static str` yang memakai `match` + range: `90..=100` → `"luar biasa"`, `70..=89` → `"baik"`, selain itu `"perlu latihan"` (pakai `_`). Panggil untuk 3 nilai berbeda.
2. **(± 10 menit)** Buat enum `StatusKirim { Menunggu, DalamPerjalanan(u8), Sampai, Gagal(String) }` dan fungsi `fn laporkan(s: &StatusKirim)` yang mencetak deskripsi tiap status, **termasuk** guard untuk menandai `DalamPerjalanan(100)` sebagai `"hampir sampai"`.
3. **(± 7 menit)** Ambil fungsi `kategori` di soal 1, lalu tulis versi kedua memakai `if let` yang hanya menangani kasus `Some` dari `Option<u32>` — misal `fn kategori_opt(v: Option<u32>)` yang mencetak hanya saat ada nilai. Bandingkan mana yang lebih jelas dan jelaskan dalam 2 kalimat.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Pattern (pola)** | Ekspresi yang mendeskripsikan bentuk nilai yang dicocokkan. |
| **`match`** | Ekspresi Rust yang mencocokkan nilai ke banyak pola, wajib ekshaustif. |
| **Ekshaustif** | Semua kemungkinan pada tipe sudah tertutup oleh pola. |
| **Arm / klausa** | Satu baris `pola => hasil` di dalam `match`. |
| **Binding** | Variabel yang menangkap nilai dari pola yang cocok. |
| **Guard `if`** | Syarat tambahan setelah pola, mis. `n if n > 80`. |
| **Dekonstruksi** | Membongkar isi tuple/struct/enum menjadi variabel. |
| **Wildcard `_`** | Pola "sisanya"; tidak menangkap nilai. |
| **`if let` / `while let`** | Sintaks ringkas untuk satu pola saja. |

**Lanjut ke [Pelajaran 10 — Error Handling →](10-error-handling.md)**
