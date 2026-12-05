# Pelajaran 7 — Slice: String & Array

> **Durasi:** ± 30 menit
> **Prasyarat:** Pelajaran 5–6 (ownership, move, referensi `&T`/`&mut T`)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan apa itu **slice**: referensi ke potongan data **tanpa memilikinya**.
- Membedakan **`String`** (milik sendiri, bisa berubah) dan **`&str`** (pinjaman teks).
- Memotong teks dengan `&s[a..b]` dan memahami bahwa indeksnya **byte**, bukan huruf.
- Membaca panic **"byte index ... is not a char boundary"** dan memperbaikinya dengan `chars()`.
- Memakai slice array `&[T]` sebagai parameter fungsi.
- Membangun **program pemroses teks** yang menerima `&str` tanpa membuat `String` baru.

---

## Apa itu slice?

**Slice** adalah referensi ke **sebagian** data yang dimiliki orang lain. Slice **tidak memilikinya** — dia hanya "meminjam" potongan, ikut aturan borrowing dari Pelajaran 6: tidak bisa mengubah, tidak bisa membuat dangling, dan data aslinya bebas kapan pun slice-nya sudah selesai dipakai.

> Analoginya: kamu **meminjam halaman 10–20 dari buku teman**. Kamu tidak membeli bukunya, tidak boleh merobek halamannya, dan begitu selesai membaca, buku itu tetap milik teman — utuh seperti semula.

Rust punya dua jenis slice yang paling sering dipakai: **string slice** (`&str`) dan **array slice** (`&[T]`).

---

## `String` vs `&str`: siapa punya, siapa pinjam?

| | **`String`** | **`&str` (string slice)** |
|---|---|---|
| Kepemilikan | Milik sendiri, pemiliknya bertanggung jawab *drop* | Meminjam — tidak memilikinya |
| Penyimpanan | Selalu heap | Bisa literal (di program) atau potongan `String` |
| Bisa berubah? | Ya, kalau `mut` (`push_str`, `push`, ...) | Tidak — hanya bisa membaca |
| Asal | `String::from(...)`, `.to_string()`, input pengguna | Literal `"teks"`, `&s[a..b]` |

```rust
fn tampilkan(pesan: &str) {
    println!("{pesan}");
}

fn main() {
    let dimiliki = String::from("saya punya teks");
    let literal = "saya cuma literal"; // tipenya &str sejak awal

    tampilkan(&dimiliki); // &String otomatis jadi &str (deref coercion)
    tampilkan(literal);
    tampilkan(&dimiliki[0..4]); // slice potongan String -> &str
}
```

### Kenapa parameter fungsi selalu `&str`?

Karena `&str` menerima **semuanya**: literal, hasil slicing, dan `&String` — tanpa memindahkan kepemilikan, tanpa menyalin. Kalau kamu menulis `fn sapa(nama: String)`, pemanggil yang pakai literal harus `.to_string()` dulu (membuang-buang alokasi) dan `String`-nya ikut hilang dari pemanggil.

> **Aturan praktis:** fungsi yang hanya membaca teks → terima **`&str`**. Fungsi yang butuh mengubah isi → terima **`&mut String`**.

---

## Memotong teks: `&s[a..b]`

```rust
fn main() {
    let s = String::from("halo dunia");
    let awal = &s[0..4];  // 0 inclusive, 4 exclusive -> "halo"
    let sisanya = &s[5..]; // dari byte 5 sampai akhir -> "dunia"
    let semuanya = &s[..]; // seluruh teks
    println!("{awal} | {sisanya} | {semuanya}");
}
```

Rentang `a..b` bersifat **mulai termasuk, akhir tidak termasuk**. `&s[..4]` = dari awal, `&s[5..]` = sampai akhir, `&s[..]` = semuanya.

### Fear of Rust #1: indeks = byte, bukan huruf

String di Rust disimpan sebagai **UTF-8**, di mana satu huruf bisa memakai 1–4 byte. `"abc"` = 3 byte, tapi `"élan"` = 5 byte (`é` memakai 2). Kalau kamu memotong di **tengah karakter**, program *panic*:

```rust
fn main() {
    let s = "élève"; // 5 huruf, 6 byte
    println!("{}", &s[0..1]);
}
```

```text
thread 'main' panicked at src/main.rs:3:15:
byte index 1 is not a char boundary; it is inside 'é' (bytes 0..2) of `élève`
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

Pesannya sangat deskriptif: *"indeks byte 1 bukan batas karakter; ia berada di dalam 'é' (byte 0–2)."* Panic seperti ini sengaja dibuat Rust — lebih baik program berhenti di situ daripada menghasilkan teks korup diam-diam.

Kalau rentangnya melewati panjang teks, pesannya berbeda:

```rust
fn main() {
    let s = "abc";
    println!("{}", &s[0..5]);
}
```

```text
thread 'main' panicked at src/main.rs:3:15:
byte index 5 is out of bounds of `abc`, which contains 3 bytes
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

**Solusinya:** jangan asal memakai angka untuk non-ASCII — pakai iterasi `chars()` (bahas di bawah), atau pastikan kamu tahu batas byte yang benar.

---

## Slice array: `&[T]`

Prinsipnya sama — pinjam sebagian elemen array/slice, tanpa memilikinya:

```rust
fn total(arr: &[i32]) -> i32 {
    arr.iter().sum()
}

fn main() {
    let angka = [10, 20, 30, 40, 50];
    let tengah = &angka[1..3]; // [20, 30]
    println!("tengah = {tengah:?}");
    println!("total semua = {}", total(&angka)); // 150
    println!("total tengah = {}", total(tengah)); // 50
}
```

Fungsi `total` menerima **`&[i32]`** — bukan array berukuran tertentu, bukan `Vec`. Karena slice sudah membawa **alamat + panjang**, fungsi ini bisa menerima array berapa pun panjangnya, bahkan hasil slicing lain. Inilah salah satu kekuatan slice: **satu fungsi, banyak ukuran data**.

---

## Iterasi teks: `chars()` dan `bytes()`

Karena `len()` dan indexing bekerja di level **byte**, untuk teks non-ASCII pakai iterator yang benar:

```rust
fn main() {
    let s = "héllo"; // 5 huruf, 6 byte (é = 2 byte)

    println!("len()          : {}", s.len());           // 6 (byte!)
    println!("chars().count(): {}", s.chars().count()); // 5 (huruf)

    for c in s.chars() {
        print!("{c}|");
    }
    println!(); // h|é|l|l|o|

    for b in s.bytes().take(3) {
        print!("{b} ");
    }
    println!(); // 104 195 169  (kode byte UTF-8 'h', 'é')
}
```

| Iterator | Menghasilkan | Cocok untuk |
|---|---|---|
| `chars()` | Setiap karakter `char` | Menghitung huruf, menampilkan teks, mencari kata |
| `bytes()` | Setiap byte `u8` | Encoding/hex, debugging level bawah |

Karena itu `&s[0..1]` **tidak aman** untuk non-ASCII: byte pertama belum tentu satu karakter utuh. Kalau kamu perlu memotong di posisi karakter, cari dulu posisinya dengan `s.char_indices()` lalu potong memakai indeks byte yang dijamin berada di batas karakter.

---

## Proyek mini: program pemroses teks

Sekarang rangkum semuanya. Program berikut menerima teks sebagai **`&str`** (bukan `String` baru!) lalu menghitung jumlah kata, panjang rata-rata, dan kata terpanjang — semuanya lewat slice, tanpa alokasi teks tambahan.

```rust
fn analisis(teks: &str) {
    let jumlah_kata = teks.split_whitespace().count();

    let total_panjang: usize = teks
        .split_whitespace()
        .map(|k| k.len())
        .sum();

    let rata_rata = if jumlah_kata > 0 {
        total_panjang as f64 / jumlah_kata as f64
    } else {
        0.0
    };

    let kata_terpanjang = teks.split_whitespace().max_by_key(|k| k.len());

    println!("Jumlah kata      : {jumlah_kata}");
    println!("Rata-rata panjang: {rata_rata:.2}");
    match kata_terpanjang {
        Some(k) => println!("Kata terpanjang  : {k} ({} karakter)", k.len()),
        None => println!("Kata terpanjang  : (tidak ada kata)"),
    }
}

fn main() {
    let teks = "Rust itu seru sekali karena memori aman tanpa garbage collector";
    analisis(teks);
    println!("---");
    analisis(""); // kasus teks kosong
}
```

```text
Jumlah kata      : 10
Rata-rata panjang: 5.30
Kata terpanjang  : collector (9 karakter)
---
Jumlah kata      : 0
Rata-rata panjang: 0.00
Kata terpanjang  : (tidak ada kata)
```

Perhatikan trik-triknya:

- **`split_whitespace()`** membagi teks jadi potongan `&str` — **meminjam**, bukan menyalin. Tidak ada `String` baru yang dibuat di sepanjang program.
- **`max_by_key(|k| k.len())`** mengembalikan `Option<&str>`: `Some(kata)` kalau ada kata, `None` kalau teks kosong (makanya program tetap aman untuk `analisis("")`).
- Kalau ada dua kata sama panjangnya, `max_by_key` mengembalikan **kata terakhir** yang ditemui — cukup, karena pertanyaannya hanya "yang paling panjang".
- Fungsi menerima `&str`, jadi pemanggil boleh literal, hasil slicing, atau `&String` — semuanya bekerja tanpa perubahan kode.

---

## Kesalahan umum

- Menganggap `s.len()` = jumlah huruf — untuk UTF-8 `s.len()` adalah **jumlah byte**; jumlah huruf pakai `s.chars().count()`.
- Memotong teks non-ASCII dengan indeks huruf (`&s[0..1]`) — bisa panic "byte index ... is not a char boundary".
- Lupa rentang `a..b` **tidak termasuk** `b` — `&s[0..4]` menghasilkan 4 byte pertama, bukan 5.
- Menyalin teks ke `String` baru (`to_string()`) hanya untuk membaca — padahal parameter `&str` langsung menerima pinjaman tanpa alokasi.
- Mengabaikan teks kosong: `split_whitespace().max_by_key(...)` mengembalikan `None` — tangani dengan `match`/`unwrap_or`, jangan `unwrap()` membabi buta.
- Memakai `&arr[1..3]` tanpa tahu panjang array → panic "range end index ... out of bounds"; cek panjang dulu (`arr.len()`) bila indeksnya dihitung dari input.

---

## Rangkuman

- **Slice = referensi ke potongan data**, tidak memilikinya, ikut aturan borrowing.
- **`String`** = teks milik sendiri di heap yang bisa berubah; **`&str`** = pinjaman teks (literal atau potongan).
- Parameter fungsi yang hanya membaca teks sebaiknya **`&str`** — menerima literal, slice, dan `&String`.
- `&s[a..b]` memotong pada **byte**, mulai termasuk, akhir tidak termasuk; salah batas → panic *char boundary* atau *out of bounds*.
- Untuk non-ASCII pakai **`chars()`** (huruf) dan **`bytes()`** (byte) — jangan asal indeks.
- Slice array **`&[T]`** membuat fungsi bisa menerima data berapa pun panjangnya.
- Proyek mini: pemroses teks `&str` dengan `split_whitespace` + `max_by_key` — **nol alokasi `String` baru**.

---

## Latihan

1. **Potongan aman.** Dari `let s = "Pemrograman";`, cetak `"Pemo"` dan `"raman"` dengan slicing, lalu jelaskan kenapa `&s[0..1]` tidak akan dipakai walau sifatnya ASCII. Estimasi: 6 menit.
2. **Hitung huruf benar.** Tulis fungsi `fn jumlah_huruf(t: &str) -> usize` yang menghitung huruf memakai `chars().count()`, lalu buktikan hasilnya benar untuk `"café"` (4 huruf, 5 byte). Estimasi: 7 menit.
3. **Slice array.** Tulis `fn rata_rata(arr: &[f64]) -> f64` (kembalikan `0.0` bila array kosong), panggil dengan seluruh array dan dengan `&arr[1..4]`. Estimasi: 9 menit.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Slice** | Referensi ke sebagian data (`&str`, `&[T]`) tanpa memilikinya. |
| **`&str`** | String slice: pinjaman teks, sering jadi idiom parameter. |
| **`String`** | Teks milik sendiri di heap, bisa tumbuh dan diubah. |
| **UTF-8** | Encoding teks: 1 huruf = 1–4 byte, jadi indeks byte ≠ indeks huruf. |
| **Char boundary** | Posisi awal/akhir satu karakter `char` di antara byte UTF-8. |
| **`split_whitespace()`** | Iterator pemisah kata yang meminjam, tidak menyalin teks. |
| **`chars()` / `bytes()`** | Iterator per karakter / per byte untuk teks. |
| **`max_by_key`** | Ambil elemen dengan kunci terbesar, mengembalikan `Option`. |
| **Panic** | Berhentinya program saat runtime karena pelanggaran (mis. indeks salah). |
| **Deref coercion** | `&String` otomatis diperlakukan sebagai `&str` di titik pemanggilan. |

**Lanjut ke [Pelajaran 8 — Struct & Enum →](08-struct-dan-enum.md)**
