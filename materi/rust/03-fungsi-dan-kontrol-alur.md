# Pelajaran 3 — Fungsi & Kontrol Alur

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 2 — Variabel, Tipe Data & Ekspresi (`let`, tipe, ekspresi vs pernyataan)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Mendefinisikan fungsi dengan parameter bertipe dan mengembalikan nilai (eksplisit `return` vs ekspresi terakhir).
- Menjelaskan kenapa `if`, `loop`, dan blok bisa menjadi **nilai** di Rust.
- Memakai `if` / `else if` / `else` sebagai ekspresi dan memastikan kondisinya bertipe `bool`.
- Memakai `loop` + `break` bernilai, `while`, dan `for` dengan range `..` / `..=` serta iterasi array.
- Menggunakan `break` / `continue`, termasuk **label loop** `'label` untuk keluar dari perulangan bersarang.
- Menulis program faktorial dan deret angka yang menggabungkan fungsi + perulangan.

---

## Mendefinisikan fungsi

Analoginya: resep masakan — **bahan** (parameter) di depan, **langkah kerja** di badan, **hasilnya** (return value) di akhir.

```rust
fn tambah(a: i32, b: i32) -> i32 {
    a + b // ekspresi terakhir tanpa titik koma = nilai kembalian
}
fn sapa(nama: &str) {
    println!("Halo, {}!", nama); // tanpa `-> ...` berarti tidak mengembalikan nilai
}
fn main() {
    let hasil = tambah(10, 32);
    sapa("Budi");
    println!("10 + 32 = {}", hasil);
}
```

Aturan mainnya: **setiap parameter wajib bertipe** (Rust tidak menebak dari pemanggilan), return type ditulis setelah kurung parameter dengan `->`, dan tanpa `-> ...` artinya fungsi mengembalikan unit `()`.

```text
error: expected one of `!`, `:`, `->`, `=`, `where`, or an identifier, found `,`
 --> src/main.rs:1:12
  |
1 | fn tambah(a, b: i32) -> i32 {
  |            ^ expected one of `!`, `:`, `->`, `=`, `where`, or an identifier
```

---

## Return eksplisit vs ekspresi terakhir

```rust
fn cek_suhu(c: f64) -> &'static str {
    if c > 40.0 {
        return "panas!";   // return eksplisit: keluar seketika
    }
    "aman"                 // ekspresi terakhir tanpa `return`
}
fn main() {
    println!("{}", cek_suhu(41.0)); // panas!
    println!("{}", cek_suhu(30.0)); // aman
}
```

`return` dipakai bila ingin **keluar lebih awal** (mis. di tengah `loop`). Di akhir fungsi cukup tulis nilainya **tanpa `return` dan tanpa titik koma**. Kalau kamu menambah titik koma, nilainya jadi `()`:

```text
error[E0308]: mismatched types
 --> src/main.rs:3:1
  |
2 | fn dobel(n: i32) -> i32 {
  |                     --- expected `i32` because of this
3 |     n * 2;
  |     ^^^^^ expected `i32`, found `()`
help: try removing this semicolon
```

---

## Kenapa `if` dan `loop` bisa jadi nilai?

Karena di Rust **hampir semua hal adalah ekspresi** (sudah kamu buktikan di Pelajaran 2). Cabang yang terakhir dieksekusi *itulah* nilai ekspresinya. Karena itu Rust tidak butuh `switch`/`?:` — cukup `if` yang dipakai sebagai nilai.

```rust
fn main() {
    let skor = 78;
    // if sebagai ekspresi — wajib ada else, karena kedua cabang harus bernilai sama
    let status = if skor >= 75 { "lulus" } else { "remedial" };
    println!("{} → {}", skor, status);
    // Blok juga bisa bernilai
    let nilai = {
        let a = 40;
        let b = 38;
        a + b
    };
    println!("nilai akhir = {}", nilai); // 78
}
```

Dua syarat `if`: (1) kondisi **harus bertipe `bool`** — tidak ada `1`/`0`, dan `if x = 5` berarti assignment, bukan perbandingan; (2) semua cabang yang dipakai sebagai nilai harus **bertipe sama**.

```rust
fn main() {
    let n = 5;
    if n { // n bertipe i32, bukan bool!
        println!("lima");
    } else {
        println!("bukan lima");
    }
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:4:8
  |
4 |     if n {
  |        ^ expected `bool`, found `i32`
```

Kalau cabangnya beda tipe (mis. `if skor >= 75 { 90 } else { "remedial" }`), muncul **error E0308: `if` and `else` have incompatible types** — cabang harus satu tipe.

Untuk percabangan panjang, tulis `else if` berantai:

```rust
fn main() {
    let ipk = 3.4;
    let predikat = if ipk >= 3.75 { "cum laude" }
        else if ipk >= 3.0 { "sangat memuaskan" }
        else { "memuaskan" };
    println!("IPK {} → {}", ipk, predikat);
}
```

---

## `loop` + `break` bernilai

`loop` = perulangan tanpa batas, **selalu butuh `break`**. Keunikannya: `break` bisa membawa nilai keluar dari loop.

```rust
fn main() {
    let mut hitung = 0;
    let target = loop {
        hitung += 1;
        if hitung * hitung > 30 {
            break hitung; // loop menghasilkan nilai ini
        }
    };
    println!("kuadrat pertama > 30 dicapai di {}", target); // 6 (6*6 = 36)
}
```

---

## `while`: berhenti saat kondisi tak lagi benar

`while` cocok bila jumlah iterasi **tidak diketahui di awal** dan bergantung pada kondisi — mis. `while sisa > 0 { sisa -= 100; }` sampai nilai habis. Kamu juga melihat `while` dipakai di fungsi `jumlah_deret` pada latihan gabungan di bawah.

---

## `for`: iterasi range dan array

```rust
fn main() {
    // Range: .. (tanpa batas akhir) dan ..= (batas akhir ikut)
    for i in 1..5 {
        print!("{} ", i); // 1 2 3 4
    }
    println!();
    for i in 1..=5 {
        print!("{} ", i); // 1 2 3 4 5
    }
    println!();

    // Iterasi array
    let buah = ["apel", "mangga", "jeruk"];
    for b in buah.iter() {
        println!("{}", b);
    }
}
```

Kalau kamu menulis `for i in 5 { ... }` (lupa range), compiler menolak karena `i32` bukan iterator:

```text
error[E0277]: `i32` is not an iterator
 --> src/main.rs:4:14
  |
4 |     for i in 5 {
  |              ^ `i32` is not an iterator
  = help: the trait `Iterator` is not implemented for `i32`
```

---

## `break`, `continue`, dan label loop

- `break` — keluar dari loop sekarang.
- `continue` — lewati sisa iterasi, lanjut ke iterasi berikutnya.

Saat loop **bersarang**, `break` biasanya hanya memutus loop terdalam. Solusinya: **label** — beri nama di depan loop (`'nama: loop { ... }` atau `'nama: for ...`), lalu pakai `break 'nama` atau `continue 'nama` untuk mengarahkannya.

```rust
fn main() {
    let mut ditemukan = false;
    'cari: for baris in 1..=3 {
        for kolom in 1..=3 {
            if baris == 2 && kolom == 3 {
                ditemukan = true;
                break 'cari; // langsung keluar dari KEDUA loop
            }
        }
    }

    println!("ditemukan = {}", ditemukan); // true
}
```

---

## Bonus ringkas: pola `while let`

`while let` = "ulangi selama polanya cocok" — praktis saat mengekstrak nilai satu per satu, mis. membaca `Option` sampai nilainya habis. `Option` dibahas tuntas di Pelajaran 8, jadi cukup kenalan dulu: bentuknya `while let Some(n) = nilai { ... }` dan loop berhenti saat hasilnya bukan `Some`. Contoh lengkapnya ada di materi Pelajaran 9.

---

## Latihan gabungan: faktorial dan deret

Gabungkan fungsi, `for`, `while`, dan "ekspresi terakhir":

```rust
fn faktorial(n: u64) -> u64 {
    let mut hasil = 1;
    for i in 1..=n {
        hasil *= i;
    }
    hasil // nilai kembalian tanpa `return`
}

fn jumlah_deret(n: u64) -> u64 {
    let mut total = 0;
    let mut i = 1;
    while i <= n {
        total += i;
        i += 1;
    }
    total
}

fn main() {
    println!("5! = {}", faktorial(5));               // 120
    println!("10! = {}", faktorial(10));             // 3628800
    println!("jumlah 1..=100 = {}", jumlah_deret(100)); // 5050
}
```

Output contoh:

```text
5! = 120
10! = 3628800
jumlah 1..=100 = 5050
```

---

## Kesalahan umum

- **Parameter tanpa tipe** (`fn tambah(a, b)`) — Rust tidak menebak dari pemanggilan; tulis `a: i32`.
- **Menaruh titik koma di ekspresi terakhir fungsi** → fungsi jadi mengembalikan `()` → error `expected i32, found ()`.
- **Kondisi bukan `bool`**: `if x` (angka) atau `if x = 5` (pakai `=` yang berarti *assignment*). Bandingkan pakai `==`.
- **`for i in 5`** tanpa range/iterator → `i32` is not an iterator. Pakai `1..=5`.
- **Lupa `break` di `loop`** — loop tanpa `break` berjalan selamanya; pastikan ada jalur keluar.
- **Mengira `if` tanpa `else` bisa jadi nilai** — cabang tanpa `else` menghasilkan `()`; bila dipakai sebagai nilai, cabang lain juga harus `()`.

---

## Rangkuman

- Fungsi: `fn nama(param: Tipe) -> Tipe { ... }`; nilai kembalian = **ekspresi terakhir tanpa titik koma** (atau `return` eksplisit).
- **Semua cabang `if` yang jadi nilai harus bertipe sama**, dan kondisi wajib `bool`.
- `loop` tanpa batas + `break` (boleh **membawa nilai**); `while` untuk kondisi; `for` untuk **range** (`..`, `..=`) dan **array/iterator**.
- `break`/`continue` memotong loop saat ini; label `'nama` mengatasi loop **bersarang**.
- `while let` = pintasan pendek untuk "ulangi selama pola cocok" (praktik penuh di Pelajaran 9).
- Program gabungan: faktorial dengan `for`, jumlah deret dengan `while` — keduanya memakai ekspresi terakhir sebagai nilai kembalian.

---

## Latihan

1. Tulis fungsi `fn celsius_ke_fahrenheit(c: f64) -> f64` dan fungsi `fn kategori(usia: u8) -> &str` (anak/remaja/dewasa) memakai `if`/`else if` sebagai nilai. Panggil keduanya dari `main`.
2. Hitung **faktorial rekursif** `fn faktorial(n: u64) -> u64` (basis: `n == 0` → `1`), lalu bandingkan hasilnya dengan versi loop dari materi untuk `n = 0` sampai `10`.
3. Cetak **segitiga bintang** 5 baris memakai `for` bersarang, lalu ulangi tapi berhenti di baris ke-3 memakai **label loop** + `break 'label`.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **fungsi / `fn`** | Blok kode bernama yang bisa dipanggil ulang. |
| **parameter vs argumen** | Deklarasi bertipe di definisi vs nilai nyata saat dipanggil. |
| **return value** | Nilai yang dikembalikan; default dari ekspresi terakhir. |
| **ekspresi** | Kode yang menghasilkan nilai (blok, `if`, `loop` ikut bernilai). |
| **range** | Rentang `1..5` (tanpa batas akhir) atau `1..=5` (inklusif). |
| **iterator** | Objek yang bisa "dikonsumsi" oleh `for`, mis. `1..=5` atau `arr.iter()`. |
| **label loop** | Nama `'label` pada loop untuk `break`/`continue` lintas perulangan. |
| **rekursi** | Fungsi yang memanggil dirinya sendiri (wajib punya basis berhenti). |

**Lanjut ke [Pelajaran 4 — Proyek Fase 1: CLI Konverter Suhu & Guessing Game →](04-proyek-cli-fase-1.md)**
