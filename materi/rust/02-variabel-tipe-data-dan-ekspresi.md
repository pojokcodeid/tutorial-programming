# Pelajaran 2 — Variabel, Tipe Data & Ekspresi

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 1 — Pengenalan Rust & Tooling (Rust terpasang, bisa `cargo new` dan `cargo run`)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Membedakan `let` (imut) dan `let mut`, serta menjelaskan kenapa Rust default-nya imut.
- Memakai **shadowing** untuk "menimpa" nama variabel dengan aman.
- Memilih tipe skalar yang tepat: `i32`/`u64`/`usize`, `f32`/`f64`, `bool`, `char`.
- Membaca literal angka (`_`, hex, oktal, biner, suffix tipe) dan melakukan casting `as` dengan sadar risiko overflow.
- Mendeklarasikan **tuple** dan **array**, mengakses isinya, dan menghindari *index out of bounds*.
- Menjelaskan bedanya **ekspresi vs pernyataan** dan membaca error `mismatched types` yang muncul karena titik koma.

---

## `let`: imut adalah default

Di Rust, variabel **tidak bisa diubah** kecuali kamu minta eksplisit dengan `mut`. Analoginya: label di kotak arsip. Kalau labelnya tertulis "DRAFT", kamu tidak boleh diam-diam mengganti isinya — harus ubah statusnya secara resmi.

```rust
fn main() {
    let jumlah = 5;   // imut: tidak boleh diubah
    let mut skor = 0; // mut: boleh diubah
    skor = skor + 10;
    println!("{} {}", jumlah, skor); // 5 10
}
```

Coba tambahkan `jumlah = 10;` sebelum `println!` — compiler menolak:

```text
error[E0384]: cannot assign twice to immutable variable `jumlah`
 --> src/main.rs:5:5
  |
2 |     let jumlah = 5;
  |         ------ first assignment to immutable variable
5 |     jumlah = 10;
  |     ^^^^^^ cannot assign twice to immutable variable
```

**Kenapa begini?** Perubahan tak terduga adalah sumber bug: nilai berubah di satu sudut kode sementara kode di sudut lain mengasumsikan nilai lama. Dengan imut sebagai default, perubahan hanya terjadi di tempat yang kamu izinkan — dan itu juga memudahkan saat multi-thread (Pelajaran 21).

---

## Shadowing: menumpuk nama, bukan mengubah nilai lama

**Shadowing** = mendeklarasikan variabel baru dengan **nama yang sama**. Beda mendasar dengan `mut`: shadowing boleh **mengganti tipe**, `mut` tidak.

```rust
fn main() {
    let x = 5;
    let x = x + 1;   // x baru = 6 (x lama masih hidup di baliknya)
    let x = x * 2;   // x baru = 12
    println!("x = {}", x); // 12

    // Shadowing boleh mengganti tipe:
    let spasi = "   ";        // &str
    let spasi = spasi.len();  // sekarang usize
    println!("panjang spasi = {}", spasi); // 3
}
```

Shadowing berguna saat kamu ingin "mengubah" nilai jadi bentuk lain tanpa mempertahankan bentuk lama — mis. membaca input sebagai teks lalu mengubahnya jadi angka (dipakai di Pelajaran 4).

---

## Tipe skalar

| Tipe | Rentang (umum) | Catatan |
|---|---|---|
| `i8` … `i64` | `i8`: −128…127 s/d `i64`: ±9.2 × 10¹⁸ | Bilangan **bulat bertanda**. Default literal: `i32` |
| `u8` … `u64` | `u8`: 0…255 s/d `u64`: 0…18.4 × 10¹⁸ | Bilangan **tanpa tanda** (tidak bisa negatif) |
| `isize` / `usize` | Ikut arsitektur (32 atau 64 bit) | `usize` dipakai untuk **indeks array** dan panjang koleksi |
| `f32` / `f64` | ±3.4 × 10³⁸ (7–8 / 15–16 digit) | Desimal. Default literal `1.0`: `f64` |
| `bool` | `true` / `false` | 1 byte; **tidak** ada `1`/`0` sebagai boolean |
| `char` | Semua karakter Unicode | **4 byte**, kutip satu: `'a'`, `'🦀'`, `'😀'` |

```rust
fn main() {
    let negatif: i8 = -128;
    let positif: u8 = 255;
    let panjang: usize = 10;  // ukuran/indeks, selalu non-negatif
    let pi: f64 = 3.141592653589793;
    let aktif: bool = true;
    let huruf: char = '🦀';   // char = 1 karakter Unicode, bukan 1 byte
    println!("{} {} {} {} {} {}", negatif, positif, panjang, pi, aktif, huruf);
}
```

---

## Literal angka, casting, dan overflow

```rust
fn main() {
    let juta = 1_000_000;      // digit separator _
    let hex = 0xff;            // 255
    let oktal = 0o377;         // 255
    let biner = 0b1111_1111;   // 255
    let besar = 10u64;         // suffix tipe eksplisit
    let kecil = 3.14f32;       // suffix tipe eksplisit
    println!("{} {} {} {} {} {}", juta, hex, oktal, biner, besar, kecil);
}
```

**Casting dengan `as`** — konversi ke tipe yang lebih kecil **memotong** (truncation), bukan error:

```rust
fn main() {
    let besar: u16 = 300;
    let kecil: u8 = besar as u8;   // 300 = 0b1_0010_1100 → jadi 44
    let bulat: i32 = 3;
    let desimal: f64 = bulat as f64;
    println!("kecil = {}, desimal = {}", kecil, desimal); // kecil = 44, desimal = 3
}
```

### Overflow: panik (debug) vs wrap (release)

```rust
fn main() {
    let a: u8 = 200;
    let b: u8 = 100;
    let jumlah = a + b; // 300 melebihi 255!
    println!("{}", jumlah);
}
```

- **`cargo run` (debug)** → panic saat program jalan:

```text
thread 'main' panicked at src/main.rs:5:18:
attempt to add with overflow
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

- **`cargo run --release`** → **wrap-around**: 300 − 256 = `44`. Tidak error, tapi hasilnya "aneh".
- Cara aman bila tahu nilainya bisa mentok: `a.saturating_add(b)` → hasilnya mentok di `255`.

---

## Komponen 1: tuple

**Tuple** = kumpulan nilai campuran tipe, panjangnya tetap.

```rust
fn main() {
    let mahasiswa: (&str, u8, f32) = ("Budi", 21, 3.75);
    // Destructuring: memecah tuple jadi beberapa variabel
    let (nama, umur, ipk) = mahasiswa;
    println!("{} umur {} IPK {}", nama, umur, ipk);
    // Akses lewat indeks (mulai dari 0)
    println!("elemen 0 = {}, elemen 1 = {}", mahasiswa.0, mahasiswa.1);
}
```

- Indeks memakai `.0`, `.1` (titik, bukan kurung siku).
- **Unit `()`** = tipe "tidak ada nilai yang berguna" — fungsi tanpa `return` mengembalikan `()`.

---

## Komponen 2: array

**Array** = semua elemen **satu tipe** dan **panjangnya tetap** saat deklarasi. Beda dari array di Python/JS yang bisa memanjang.

```rust
fn main() {
    let nilai: [i32; 5] = [90, 85, 78, 92, 88]; // tipe [T; N]
    println!("nilai[0] = {}", nilai[0]);
    println!("panjang = {}", nilai.len());
    for n in nilai.iter() {
        println!("{}", n);
    }
    // println!("{}", nilai[5]); // panjangnya 5 → indeks 5 di luar rentang
}
```

Akses di luar rentang **bukan** error compiler, tapi panic saat program jalan:

```text
thread 'main' panicked at src/main.rs:8:19:
index out of bounds: the len is 5 but the index is 5
```

---

## `const` vs `static`

```rust
const MAKS: u32 = 100;                  // konstanta kompilasi
static NAMA_APP: &str = "Belajar Rust"; // static: punya lokasi memori tetap

fn main() {
    println!("maks = {}, app = {}", MAKS, NAMA_APP);
}
```

| | `const` | `static` |
|---|---|---|
| Nilai | Wajib konstan saat kompilasi | Boleh ada lokasi memori tetap |
| Pemakaian | Di-*inline* di tempat dipakai | Dirujuk sebagai lokasi |
| Paling umum | Konstanta sederhana (yang 95% kamu pakai) | Status global, mis. tabel lookup |

Keduanya **imut secara default** — perubahannya tidak diizinkan sama sekali.

---

## Ekspresi vs pernyataan — inti yang paling penting

Di Rust, **hampir semua hal adalah ekspresi** (punya nilai). **Pernyataan** adalah hal yang *tidak* punya nilai yang bisa dipakai.

```rust
fn main() {
    // PERNYATAAN: `let` tidak menghasilkan nilai
    let a = 5;
    // EKSPRESI: blok { } punya nilai — yaitu ekspresi terakhirnya
    let b = {
        let x = 3;
        x * 2 // tanpa titik koma → inilah nilai blok
    };
    println!("a = {}, b = {}", a, b); // a = 5, b = 6
}
```

Kalau kamu menambahkan titik koma pada `x * 2;`, ia berubah jadi pernyataan dan nilai blok menjadi `()`:

```rust
fn main() {
    let hasil: i32 = {
        let x = 3;
        x * 2; // titik koma! nilai blok kini ()
    };
    println!("hasil = {}", hasil);
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:5:9
  |
4 |     let hasil: i32 = {
  |                      - expected `i32` because of this
...
6 |         x * 2;
  |         ^^^^^^ expected `i32`, found `()`
  |
  = note: expected type `i32`
             found type `()`
```

> **Aturan jempol:** titik koma = "buang nilainya". Mau nilai dipakai? Jangan taruh titik koma di ekspresi terakhir.

---

## Type inference: Rust menebak tipe untukmu

Kamu tidak perlu menulis tipe di mana-mana — Rust menyebarkan informasi tipe dari pemakaian:

```rust
fn main() {
    let angka = 42;        // ditebak i32 (default integer)
    let desimal = 2.5;     // ditebak f64 (default float)
    let teks = "rust";     // ditebak &str
    let hasil = angka + 1; // ikut tipe angka → i32
    println!("{} {} {} {}", angka, desimal, teks, hasil);
}
```

Anotasi tipe tetap ditulis saat: (1) literal ambigu, (2) hasil `parse()`, atau (3) agar niatmu jelas — mis. `let panjang: u64 = 10_000;`.

---

## Kesalahan umum

- **Lupa `mut`** lalu menyalahkan compiler: `let x = 5; x = 6;` → error **E0384**. Solusinya `let mut x`.
- **Mengira shadowing = `mut`.** Shadowing membuat *binding baru*; `mut` mengizinkan isi *binding yang sama* diubah. Shadowing juga satu-satunya cara aman mengganti **tipe** sebuah nama.
- **Campur tipe tanpa sadar**: `let x = 5; let y = x + 1.0;` → `i32` tidak bisa dijumlah `f64` (error E0308). Pilih satu: `5.0 + 1.0` atau `x as f64 + 1.0`.
- **Menambah titik koma di ekspresi terakhir** — nilai langsung jadi `()` dan muncul `mismatched types`. Juga hindari `let y = (let x = 5);` — `let` adalah pernyataan, bukan ekspresi.
- **Menganggap array bisa memanjang** seperti Python — panjang sudah dikunci `[i32; 5]`; dan indeksnya dicek *saat jalan*, bukan kompilasi → panik `index out of bounds`. Butuh dinamis? Itu `Vec<T>` (Pelajaran 13).

---

## Rangkuman

- `let` = imut (default), `let mut` = boleh diubah; imut dipilih untuk mencegah perubahan tak terduga.
- **Shadowing** = deklarasi baru bernama sama; boleh ganti tipe, beda dari `mut`.
- Tipe skalar: integer (`i`/`u`, default `i32`), float (`f32`/`f64`, default `f64`), `bool`, `char` (Unicode 4 byte).
- Literal: `_` pemisah digit, `0x`/`0o`/`0b`, suffix tipe (`10u64`), casting `as` (bisa **memotong**).
- **Overflow**: debug = panic, release = wrap. Pakai `saturating_add` bila perlu aman.
- **Tuple** (tipe campuran, indeks `.0`) dan **array** (`[T; N]`, panjang tetap, indeks `usize`); `const` untuk konstanta kompilasi, `static` untuk lokasi memori tetap.
- **Ekspresi vs pernyataan**: blok bernilai, titik koma membuang nilai → sumber error `mismatched types`.

---

## Latihan

1. Tulis program yang menyimpan **suhu Celsius dan Fahrenheit** sebagai `const`, lalu cetak keduanya. Tambahkan `let mut` untuk "pembacaan sensor" yang berubah 3 kali, dan buktikan lewat error bahwa tanpa `mut` compiler menolak (catat kode errornya).
2. Deklarasikan tuple `(&str, u32, [i32; 3])` berisi data temanmu, pecah dengan destructuring, lalu cetak elemen ke-3 dari array-nya. Setelah itu coba akses indeks `3` dan catat pesan paniknya.
3. Buat variabel `let angka = 255u8;` lalu tambahkan `1` dengan `+`. Jalankan versi debug dan `--release`, bandingkan hasilnya, lalu perbaiki kode memakai `saturating_add`.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **imut / `mut`** | Tidak boleh diubah / boleh diubah setelah deklarasi. |
| **shadowing** | Mendeklarasikan variabel baru dengan nama yang sama. |
| **literal** | Penulisan nilai langsung di kode (`0xff`, `1_000`, `3.14f32`). |
| **casting** | Konversi tipe eksplisit dengan `as`. |
| **overflow** | Nilai keluar dari rentang tipe; panic (debug) atau wrap (release). |
| **tuple** | Kumpulan nilai bertipe campuran dengan panjang tetap. |
| **ekspresi vs pernyataan** | Hal yang bernilai vs hal yang tidak menghasilkan nilai. |

**Lanjut ke [Pelajaran 3 — Fungsi & Kontrol Alur →](03-fungsi-dan-kontrol-alur.md)**
