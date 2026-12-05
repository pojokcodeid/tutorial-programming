# Pelajaran 14 — Generics & Traits

> **Durasi:** ± 22 menit
> **Prasyarat:** Pelajaran 13 (koleksi), paham `struct`/`impl` (Pelajaran 8), dan dasar `Vec<T>`

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menulis fungsi, struct, dan enum generik dengan parameter `<T>`.
- Menjelaskan *monomorphization*: compiler menggandakan kode, bukan menambah lapisan lambat.
- Mendefinisikan trait (`fn ...;` atau metode default), mengimplementasikannya, dan memakai trait bound `<T: Display + Clone>` serta sintaks `where`.
- Memakai `impl Trait` sebagai parameter dan `Box<dyn Trait>` sebagai trait object.
- Memakai derive `Debug`, `Clone`, `PartialEq`, `Default` beserta `{:?}`, `==`, dan `..Default::default()`.
- Menerapkan pola DRY: satu fungsi (`cetak_luas`) untuk banyak tipe.

---

## Cerita pembuka: cetakan yang sama dua kali

Bayangkan kamu menulis fungsi `terbesar` untuk `i32`, lalu menyadari butuh versi `f64`, lalu versi `String` — logika yang sama disalin tiga kali, dan bug-nya nanti harus diperbaiki di **tiga tempat**. **Generics** adalah solusinya: tulis logikanya **sekali** dengan placeholder tipe `T`. **Traits** adalah pelengkapnya: kontrak "tipe ini pasti bisa X" yang membuat placeholder `T` berguna (misalnya: bisa dibandingkan, bisa dicetak).

---

## Generics di fungsi

```rust
fn terbesar<T: PartialOrd>(daftar: &[T]) -> &T {
    let mut hasil = &daftar[0];
    for item in &daftar[1..] {
        if item > hasil { hasil = item; }
    }
    hasil
}

fn main() {
    let angka = vec![3, 7, 2, 9];
    println!("terbesar angka   = {}", terbesar(&angka));
    let desimal = vec![1.5, 0.3, 2.9];
    println!("terbesar desimal = {}", terbesar(&desimal));
    let kata = vec!["jeruk", "apel", "mangga"];
    println!("terbesar kata    = {}", terbesar(&kata));
}
```

```text
terbesar angka   = 9
terbesar desimal = 2.9
terbesar kata    = mangga
```

`<T: PartialOrd>` artinya: "ganti `T` dengan tipe apa pun **asalkan** tipe itu mengimplementasikan trait `PartialOrd` (bisa dibandingkan `>` `<`)". `i32`, `f64`, dan `&str` semuanya memenuhi.

Kalau bound-nya kamu hilangkan, `if item > hasil` ditolak:

```text
error[E0277]: the trait bound `T: PartialOrd` is not satisfied
 --> src/main.rs:5:13
  |
5 |     if item > hasil {
  |             ^ the trait `PartialOrd` is not implemented for `T`
  |
help: consider restricting type parameter `T` with `T: PartialOrd`
```

---

## Generics di struct dan enum

```rust
#[derive(Debug)]
struct Point<T> { x: T, y: T }

enum Hasil<T> { Angka(T), Kosong }

fn main() {
    let titik_int = Point { x: 1, y: 2 };
    let titik_float = Point { x: 1.5, y: 2.5 };
    println!("{:?} {:?}", titik_int, titik_float);

    let hasil: Hasil<i32> = Hasil::Angka(42);
    if let Hasil::Angka(n) = hasil { println!("angka = {}", n); }
}
```

```text
Point { x: 1, y: 2 } Point { x: 1.5, y: 2.5 }
angka = 42
```

Catatan: `Point<T>` memakai **satu** `T` untuk semua field. Kalau `x` beda tipe dengan `y`, tulis `Point<T, U>`.

**Monomorphization** — bagaimana generics dieksekusi: Rust **tidak** memakai generics saat runtime (tidak ada boxing atau pengecekan tipe ala Java). Compiler mengganti `T` dengan tipe konkret lalu menggandakan fungsi — untuk contoh di atas ada `terbesar` versi `i32`, `f64`, dan `&str` di dalam binary. Sama seperti template C++: digabung saat kompilasi, **biaya runtime nol** (*zero-cost abstraction*), dengan efek samping ukuran binary yang sedikit membesar.

---

## Traits = kontrak perilaku

**Trait** mirip *interface* di bahasa lain: daftar perilaku yang **dijanjikan** sebuah tipe. Bedanya, kamu bisa juga memberi **implementasi default** sehingga tidak semua tipe wajib menulis ulang.

```rust
trait Bentuk {
    fn nama(&self) -> String; // wajib diisi oleh setiap implementor
    fn luas(&self) -> f64;    // wajib juga
    fn cetak(&self) { // metode default — boleh di-override, boleh tidak
        println!("{} — luas {:.2}", self.nama(), self.luas());
    }
}

struct Persegi { sisi: f64 }
struct Lingkaran { radius: f64 }

impl Bentuk for Persegi {
    fn nama(&self) -> String { String::from("Persegi") }
    fn luas(&self) -> f64 { self.sisi * self.sisi }
}

impl Bentuk for Lingkaran {
    fn nama(&self) -> String { String::from("Lingkaran") }
    fn luas(&self) -> f64 { 3.14159 * self.radius * self.radius }
}

fn cetak_luas(b: &impl Bentuk) { b.cetak(); } // memakai metode default dari trait

fn main() {
    cetak_luas(&Persegi { sisi: 4.0 });
    cetak_luas(&Lingkaran { radius: 2.0 });
}
```

```text
Persegi — luas 16.00
Lingkaran — luas 12.57
```

Inilah pola **DRY**-nya: satu fungsi `cetak_luas` melayani tipe apa pun yang berjanji menjadi `Bentuk`. Tambah `Segitiga` nanti? Cukup `impl Bentuk for Segitiga` — `cetak_luas` tidak disentuh.

### Trait bounds dan sintaks `where`

Bound ditulis setelah `<T: ...>`; kalau daftarnya panjang, pakai klausa `where` supaya tetap terbaca:

```rust
use std::fmt::Display;

fn gandakan<T>(nilai: T) -> (T, T)
where
    T: Display + Clone, // bentuk singkatnya: <T: Display + Clone>
{
    (nilai.clone(), nilai)
}

fn main() {
    let (a, b) = gandakan(String::from("halo"));
    println!("{} | {}", a, b);
}
```

```text
halo | halo
```

**`impl Trait`** — cara singkat menulis parameter: `fn cetak_luas(b: &impl Bentuk)` adalah singkatan dari fungsi generik `fn cetak_luas<T: Bentuk>(b: &T)`. Cocok kalau `T` hanya dipakai **sekali** di tanda tangan. Kalau kamu butuh dua parameter dengan tipe yang sama, pakai bentuk `<T>` biasa.

---

## Trait objects: `Box<dyn Trait>`

Dua cara memanggil kode "yang punya trait":

| | **Static dispatch** (`impl Trait` / `<T>`) | **Dynamic dispatch** (`Box<dyn Trait>`) |
|---|---|---|
| Cara kerja | compiler tahu tipe pastinya, kode digandakan | tipe baru diketahui saat runtime, lewat *vtable* |
| Kecepatan | paling cepat, bisa di-inline | sedikit tambahan satu lompatan |
| Pemakaian | tipe diketahui saat kompilasi | tipe berbeda dalam satu koleksi/return |

```rust
trait Penulis {
    fn tulis(&self) -> String;
}

struct Buku { judul: String }
struct Surat { penerima: String }

impl Penulis for Buku {
    fn tulis(&self) -> String { format!("Buku: {}", self.judul) }
}

impl Penulis for Surat {
    fn tulis(&self) -> String { format!("Surat untuk: {}", self.penerima) }
}

// satu fungsi, tipe hasilnya sama, isinya bisa Buku atau Surat
fn pilih(jenis: u8) -> Box<dyn Penulis> {
    if jenis == 0 {
        Box::new(Buku { judul: String::from("Rust itu Seru") })
    } else {
        Box::new(Surat { penerima: String::from("Budi") })
    }
}

fn main() {
    let dokumen = pilih(0);
    println!("{}", dokumen.tulis());
}
```

```text
Buku: Rust itu Seru
```

`Box<dyn Penulis>` = "objek apapun yang menjanjikan `Penulis`, disimpan di heap agar ukurannya tetap". Mulailah dengan static dispatch; pakai `dyn` saat kamu memang butuh tipe campuran.

---

## Trait bawaan: derive dan `Display`

Sebagian besar trait tidak perlu kamu tulis sendiri — cukup minta compiler menghasilkannya lewat `#[derive(...)]`.

```rust
#[derive(Debug, Clone, PartialEq, Default)]
struct Mahasiswa {
    nama: String,
    nilai: f64,
}

fn main() {
    let a = Mahasiswa { nama: String::from("Andi"), nilai: 3.5 };
    let b = a.clone();

    println!("{:?}", a); // Debug: mencetak isi struct
    println!("sama? {}", a == b); // PartialEq: membandingkan

    let kosong = Mahasiswa::default(); // Default: semua field nilai awal
    println!("{:?}", kosong);

    let sebagian = Mahasiswa { nama: String::from("Budi"), ..Default::default() };
    println!("{:?}", sebagian);
}
```

```text
Mahasiswa { nama: "Andi", nilai: 3.5 }
sama? true
Mahasiswa { nama: "", nilai: 0.0 }
Mahasiswa { nama: "Budi", nilai: 0.0 }
```

Untuk tampilan yang **enak dibaca user** (bukan untuk debugging), implementasikan `Display`:

```rust
use std::fmt;

struct Suhu { celsius: f64 }

impl fmt::Display for Suhu {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:.1}°C", self.celsius)
    }
}

fn main() {
    println!("Suhu hari ini: {}", Suhu { celsius: 36.5 });
}
```

```text
Suhu hari ini: 36.5°C
```

`{:?}` untuk kamu (developer), `{}` untuk user. Itu saja perbedaannya.

---

## Kesalahan umum

- Lupa menulis bound saat memakai operator: `fn f<T>(a: T, b: T) -> bool { a > b }` → **E0277** `the trait bound T: PartialOrd is not satisfied`. Solusinya: tambah `<T: PartialOrd>`.
- Menulis `impl Bentuk for Persegi` tapi tidak mengisi metode **wajib** — compiler akan menolak dan menyebut metode yang hilang. Metode default boleh dilewat.
- Lupa `#[derive(Debug)]` lalu memakai `{:?}` atau `assert_eq!` → juga **E0277** (butuh `Debug`, dan `assert_eq!` juga butuh `PartialEq`).
- Mengira `Box<dyn Trait>` selalu lebih lambat dan harus dihindari — biayanya hanya satu lompatan *vtable*; tukar dengan fleksibilitas tipe campuran.
- Menumpuk bound yang tidak dipakai, atau memakai `<T: Trait>` pada dua parameter yang justru harus **sama tipenya** (`fn cocok(a: T, b: T)`). Tambahkan bound hanya yang dibutuhkan — kode jadi lebih mudah dibaca orang lain.

---

## Rangkuman

- **Generics `<T>`** menulis logika sekali untuk banyak tipe; ditambah **trait bound** (`<T: PartialOrd>`) untuk menyatakan syaratnya. **Monomorphization**: compiler menggandakan kode saat kompilasi → nol biaya runtime.
- **Trait** = kontrak perilaku; `impl Trait for Type` mengisi kontraknya, metode default boleh dilewat.
- Sintaks bound: `<T: Display + Clone>` atau `where T: Display + Clone`.
- **`impl Trait`** untuk parameter sekali pakai, **`Box<dyn Trait>`** untuk tipe yang baru diketahui saat runtime.
- **Derive** `Debug`, `Clone`, `PartialEq`, `Default` membuka `{:?}`, `.clone()`, `==`, dan `..Default::default()`.
- Pola DRY: satu fungsi generik melayani semua tipe yang mengimplementasikan trait yang sama.

---

## Latihan

1. Buat trait `Hewan` dengan metode wajib `fn suara(&self) -> String` dan metode default `fn perkenalan(&self)` yang mencetak `"Saya {}, suaranya {}"`. Implementasikan untuk `Kucing` dan `Sapi`, lalu cetak dari satu fungsi `sapa(h: &impl Hewan)`.
2. Tulis fungsi generik `fn ada_duplikat<T: PartialEq>(daftar: &[T]) -> bool` yang mengembalikan `true` kalau ada elemen kembar. Uji dengan `Vec<i32>` dan `Vec<String>` di `main`.
3. Buat struct `Akun` (field `nama`, `saldo`, `status`) dengan derive `Debug, Clone, PartialEq, Default`. Cetak dengan `{:?}`, bandingkan dua akun dengan `==`, dan buat satu akun baru memakai `..Default::default()`.

---

## Istilah baru

| Istilah | Arti singkat |
|---|---|
| **Generics** | Parameter tipe `<T>` supaya satu fungsi berlaku untuk banyak tipe. |
| **Trait** | Kontrak perilaku (mirip interface) yang bisa diimplementasikan tipe mana pun. |
| **Trait bound** | Syarat tipe pada generics, mis. `T: PartialOrd + Debug`. |
| **Klausa `where`** | Bentuk panjang menulis trait bounds agar tetap terbaca. |
| **Monomorphization** | Compiler mengganti `T` dengan tipe konkret dan menggandakan kodenya. |
| **`impl Trait`** | Sintaks singkat untuk parameter yang menerima tipe tertentu saja. |
| **Trait object** | `Box<dyn Trait>` — objek bertipe tak diketahui saat kompilasi. |
| **Dispatch statis vs dinamis** | Pemanggilan langsung (digandakan) vs lewat *vtable* saat runtime. |
| **Derive** | Meminta compiler menghasilkan implementasi trait otomatis. |

**Lanjut ke [Pelajaran 15 — Lifetimes →](15-lifetimes.md)**
