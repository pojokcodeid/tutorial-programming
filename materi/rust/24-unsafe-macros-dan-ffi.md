# Pelajaran 24 — Unsafe, Macros & FFI

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 14 (Generics & Traits), 11 (Modul & Manajemen Proyek), paham pointer/referensi dasar dari Pelajaran 5–6

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan **5 kekuatan `unsafe`** dan kenapa Rust tetap membutuhnya.
- Menjaga **kontrak keamanan** setiap blok `unsafe` dan mengamankannya dengan *wrapper* aman.
- Memanggil fungsi C (`extern "C"`) dari Rust dan mengekspor fungsi Rust ke C (`#[no_mangle]`, `#[repr(C)]`).
- Menulis makro **deklaratif** `macro_rules!` beserta pola repetisi `$( ...)`.
- Menjelaskan perbedaan makro *prosedural* (`TokenStream`, `syn`/`quote`) dengan makro deklaratif.
- Mengenal jalur integrasi ke Python (**PyO3**) dan Node.js (**napi-rs**) secara singkat.

---

## Cerita pembuka: ruang mesin pesawat

Pesawat tidak dirancang agar penumpang membuka panel mesin — tapi mekanik **harus** bisa, asal tahu setiap mur mana yang boleh diputar. `unsafe` di Rust persis begitu: **pintu ke ruang mesin**. Compiler menyerahkan sebagian pemeriksaan kepadamu; yang berubah bukan cara kerja kode, melainkan **siapa yang bertanggung jawab atas keamanannya**.

| Pesawat | Rust |
|---------|------|
| Penumpang — tidak boleh buka panel | Kode aman — tidak bisa menyentuh pointer mentah |
| Mekanik berlisensi — boleh buka panel | Blok `unsafe { }` |
| Prosedur & kontrak tiap baut | **Kontrak keamanan** tiap operasi unsafe |

---

## Lima kekuatan `unsafe`

Blok `unsafe { }` memberi **lima hak istimewa** — tidak lebih, tidak kurang:

### 1. Men-*dereference* raw pointer (`*const T` / `*mut T`)

```rust
fn main() {
    let mut angka = 42;
    let p_mut = &mut angka as *mut i32;
    let p_const = &angka as *const i32;

    unsafe {
        println!("dibaca via raw pointer: {p_const}");
        *p_mut = 100; // menulis lewat raw pointer
    }
    println!("setelah diubah: {angka}");
}
```

```text
dibaca via raw pointer: 42
setelah diubah: 100
```

Tanpa `unsafe`, compiler menolak:

```text
error[E0133]: dereference of raw pointer is unsafe
  = help: consider wrapping this expression in `unsafe`
```

### 2. Memanggil fungsi `unsafe` (termasuk fungsi pointer)

```rust
unsafe fn rahasia() -> i32 {
    7
}

fn main() {
    let f: fn() -> i32 = rahasia; // fungsi pointer — tidak ada unsafe di sini
    let hasil = unsafe { f() }; // pemanggilan tetap butuh unsafe
    println!("hasil: {hasil}");
}
```

Tanpa blok `unsafe`: `error[E0133]: call to unsafe function is unsafe and requires unsafe block`.

### 3. Mengakses/memodifikasi static mutable

```rust
static mut HITUNGAN: u32 = 0;

fn main() {
    unsafe {
        HITUNGAN += 1; // memodifikasi static mutable
        println!("hitungan: {HITUNGAN}");
    }
}
```

```text
hitungan: 1
```

> Static mutable adalah ladang *data race*. Alternatif yang lebih aman: `AtomicU32` atau `Mutex<T>`.

### 4. Mengimplementasikan trait `unsafe`

Trait unsafe dipakai saat **compiler tidak bisa memverifikasi** janji itu sendiri — contoh paling terkenal: `unsafe impl Send for Penanda {}` dan `unsafe impl Sync for Penanda {}`, tempat kamu menjamin sebuah tipe aman dipindah/berbagi lintas thread.

### 5. Mengakses field `union` (dan field yang dijaga invarian internal)

```rust
#[repr(C)]
union Data {
    bilangan: i32,
    byte: [u8; 4],
}

fn main() {
    let d = Data { bilangan: 42 };
    unsafe {
        println!("byte: {:?}", d.byte); // field kedua tanpa jaminan tipe
    }
}
```

```text
byte: [42, 0, 0, 0]   // urutan little-endian (LSB dulu) — tergantung CPU kamu
```

`union` menyimpan semua field di tempat yang sama — membaca field yang bukan yang terakhir ditulis bisa memberi makna aneh. Itulah kenapa aksesnya `unsafe`.

---

## Kontrak keamanan: setiap `unsafe` punya invarian

`unsafe` **tidak mematikan keamanan** — ia memindahkan buktinya kepadamu. Pola pikirnya selalu: kenapa operasi ini berbahaya, apa syarat agar aman (invarian/*contract*), dan siapa yang menjamin syarat itu terpenuhi?

Contoh: `slice::get_unchecked(i)` menjanjikan `i` ada di dalam slice. Kalau salah, ia membaca memori orang lain. Karena itu ia `unsafe fn` — dan **pemanggilnya** yang wajib memastikan indeks valid.

**Kapan dibenarkan?** Tiga alasan umum: **FFI** (berbicara dengan C), **optimasi** (hindari *bounds check* di hot path), dan **bindings** ke library sistem yang sisi Rust-nya tidak bisa memverifikasi. Selebihnya — jangan. Pola emasnya: **bungkus dengan API aman** — `unsafe` bersembunyi di dalam, pengguna tidak pernah tahu:

```rust
pub fn ambil_dengan_index(data: &[u8], i: usize) -> Option<&u8> {
    if i < data.len() {
        // SAFETY: syarat i < data.len() sudah diverifikasi di atas.
        Some(unsafe { data.get_unchecked(i) })
    } else {
        None
    }
}
```

Prinsipnya: inilah cara `Vec`, `HashMap`, dan seluruh standar library Rust ditulis — aman di luar, berisi `unsafe` terukur di dalam.

---

## FFI: bicara dengan C

**FFI (Foreign Function Interface)** adalah jembatan antar bahasa. Rust dan C sepakat soal *ABI* (cara memanggil fungsi, tata letak argumen, pengembalian nilai): `extern "C"`.

### Memanggil fungsi C dari Rust

```rust
unsafe extern "C" {
    fn abs(x: i32) -> i32;
}

fn main() {
    let hasil = unsafe { abs(-42) };
    println!("abs(-42) = {hasil}");
}
```

```text
abs(-42) = 42
```

(Pada edition 2021 cukup `extern "C" { ... }`; sejak edition 2024 blok eksternal juga ditandai `unsafe`.)

### Mengekspor fungsi Rust ke C

```rust
// src/lib.rs — dipakai program C
#[no_mangle] // jangan ubah nama simbolnya (supaya C bisa memanggil)
pub extern "C" fn hitung_dua_kali(x: i32) -> i32 {
    x * 2
}

#[repr(C)] // tata letak field persis seperti di C (urutan & padding terjamin)
pub struct Poin {
    pub x: f32,
    pub y: f32,
}
```

| Atribut | Fungsi |
|---------|--------|
| `#[no_mangle]` | Nama simbol tidak di-*mangle* compiler — bisa dicari linker/program C |
| `extern "C"` | Mengikuti *calling convention* C |
| `#[repr(C)]` | Tata letak struct mengikuti aturan C |

Untuk ratusan fungsi, jangan mengetik `extern` manual: **`bindgen`** membaca header `.h` C lalu menghasilkan deklarasi Rust otomatis; **`cbindgen`** kebalikannya — menulis header `.h` dari struct/fungsi `extern "C"` milikmu.

### `Cargo.toml` & `build.rs` (ringkas)

Kalau perlu mengompilasi library C saat build, tulis `links = "contohlib"` di `Cargo.toml` (menyatakan crate ini menautkan native library), lalu di `build.rs`:

```rust
// build.rs — dijalankan Cargo sebelum kompilasi crate
fn main() {
    println!("cargo:rustc-link-search=native=/usr/local/lib");
    println!("cargo:rustc-link-lib=dylib=contohlib");
}
```

---

## Makro: kode yang menulis kode

**Makro** diperluas (*expands*) **sebelum** kompilasi, menghasilkan lebih banyak kode Rust. Beda dengan fungsi: makro bisa menerima tipe, jumlah argumen, bahkan blok kode yang berbeda-beda.

### Makro deklaratif: `macro_rules!` — pola → transkripsi

Mirip `match` untuk *sintaks*: cocokkan pola `($(...))`, tulis ulang (*transcribe*) ke kode Rust.

```rust
macro_rules! vec_of {
    // Pola: ekspresi dipisah koma, koma akhir opsional — lalu ulangi transkripsinya
    ( $( $x:expr ),* $(,)? ) => {
        {
            let mut v = Vec::new();
            $( v.push($x); )*
            v
        }
    };
}

fn main() {
    let angka = vec_of![1, 2, 3, 4];
    println!("{angka:?}");
}
```

```text
[1, 2, 3, 4]
```

| Bagian | Arti |
|--------|------|
| `$x:expr` | Tangkap satu *expression* sebagai variabel `$x` |
| `$( ... ),*` | Ulangi sebanyak mungkin, dipisah koma |
| `$(,)?` | Koma terakhir boleh ada atau tidak (`?` = nol atau satu) |
| `$( v.push($x); )*` | Transkripsi: ulangi untuk tiap `$x` |

Keunggulan: ringkas, bebas *compile time*, mudah dibaca. Kekurangan: untuk transformasi kompleks, pola `macro_rules!` jadi sulit dipelihara.

### Makro prosedural: fungsi makro yang menerima `TokenStream`

*Procedural macro* adalah **fungsi Rust sungguhan** yang menerima deretan token (`TokenStream`), memprosesnya, lalu mengembalikan token baru. Ia hidup di **crate terpisah** dengan tipe `proc-macro`.

```rust
// Di crate bertipe proc-macro: parse → ubah → print (pakai `syn` dan `quote`)
use proc_macro::TokenStream;
#[proc_macro]
pub fn makro_kustom(input: TokenStream) -> TokenStream {
    input // contoh paling sederhana: biarkan apa adanya
}
```

| Jenis makro prosedural | Bentuk | Contoh paling dekat |
|-------|--------|---------------------|
| **Derive** | `#[derive(Nama)]` | `#[derive(Debug, Serialize)]` — menghasilkan `impl Trait` |
| **Attribute** | `#[nama_makro]` di atas item | `#[route("/")]`, `#[instrument]` |
| **Function-like** | `nama_makro!(...)` | `sqlx::query!(...)`, `format_args!(...)` |

Yang kamu pakai sehari-hari — `#[derive(Debug)]` — sebenarnya makro prosedural: compiler mengirim struct-mu sebagai `TokenStream`, lalu menulis ulang menjadi `impl Debug for Struct { ... }` secara otomatis.

---

## Integrasi eksternal: Python & Node.js

Dua cara paling umum membawa Rust ke runtime lain — keduanya hanya **menjembatani**, tidak menulis ulang aplikasi.

### PyO3 — panggil Rust dari Python

```rust
use pyo3::prelude::*;
#[pyfunction] // mengekspor fungsi ini sebagai fungsi Python
fn dua_kali(x: i64) -> i64 {
    x * 2
}
#[pymodule] // "modul" Python yang berisi fungsi-fungsi kita
fn rust_cepat(m: &Bound<'_, PyModule>) -> PyResult<()> {
    m.add_function(wrap_pyfunction!(dua_kali, m)?)?;
    Ok(())
}
```

Dibangun dengan **`maturin`** (`maturin develop`), lalu dipakai dari Python: `import rust_cepat` lalu `rust_cepat.dua_kali(21)` → `42`. Skenario klasik: validasi data atau kalkulasi berat ditulis sekali di Rust, dipakai tim data yang tetap di Python.

### napi-rs — panggil Rust dari Node.js

```rust
use napi_derive::napi;
#[napi] // langsung jadi ekspor di modul Node.js
fn dua_kali(x: u32) -> u32 {
    x * 2
}
```

---

## Kesalahan umum

- Menulis `unsafe` di mana-mana "biar cepat" — setiap blok adalah tempat potensial bug mematikan (*undefined behavior*); bungkus dan minimalisir.
- Lupa menyebut **invarian** yang dijaga — komentar `// SAFETY:` di atas setiap `unsafe` bukan formalitas, itu "bukti" untuk reviewer masa depan.
- Mengekspor fungsi Rust ke C **tanpa `#[no_mangle]`** — nama simbol di-*mangle*, program C gagal *link* dengan `undefined reference to ...`.
- Menempatkan makro `macro_rules!` setelah pemakaian — makro harus terdefinisi dulu (atau pakai `#[macro_export]`).
- Mengira PyO3/napi-rs menulis ulang aplikasi — keduanya hanya **menjembatani** Rust ke runtime bahasa lain.

---

## Rangkuman

- `unsafe` memberi **5 kekuatan**: deref raw pointer, memanggil fungsi unsafe, mengubah static mutable, mengimplementasikan trait unsafe, dan mengakses field `union`.
- Setiap `unsafe` punya **kontrak keamanan** yang wajib kamu jaga — compiler menyerahkan buktinya kepadamu.
- Pola emas: **`unsafe` di dalam, API aman di luar** — begitu standar library Rust dibuat.
- FFI: `extern "C"` (memanggil C), `#[no_mangle]` + `#[repr(C)]` (diekspor ke C), `bindgen`/`cbindgen` untuk otomatisasi, `links`/`build.rs` untuk mengompilasi native library.
- Makro deklaratif `macro_rules!` = pola → transkripsi dengan repetisi `$( )`; makro prosedural = fungsi `TokenStream` (`syn`/`quote`) berjenis *derive*, *attribute*, dan *function-like*.
- **PyO3** (Python) dan **napi-rs** (Node.js) membawa Rust ke ekosistem bahasa lain tanpa menulis ulang aplikasi.

---

## Latihan

1. Tulis makro `sapa!` yang menerima satu string literal dan mencetak `Halo, <isi>!`, lalu pakai `sapa!["dunia"]` dan `sapa!["Rust"]`.
2. Buat fungsi aman `jumlah_besar(data: &[i64]) -> i64` yang memakai `unsafe` **hanya setelah** memastikan slice tidak kosong — jelaskan invarianmu dalam komentar `// SAFETY:`.
3. Tulis fungsi `#[no_mangle] pub extern "C" fn kelipatan(x: i32) -> i32` (mengembalikan `x * 10`), lalu sebutkan **3 hal** yang harus diperhatikan supaya program C bisa memakainya.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **unsafe** | Blok yang menyerahkan sebagian pemeriksaan compiler ke programmer. |
| **Raw pointer** | `*const T`/`*mut T` — pointer tanpa jaminan borrow checker. |
| **Kontrak keamanan** | Invarian yang wajib dijaga agar operasi unsafe tidak berbahaya. |
| **FFI** | Foreign Function Interface — jembatan pemanggilan antar bahasa. |
| **`macro_rules!`** | Makro deklaratif: pola sintaks ditranskripsi jadi kode Rust. |
| **TokenStream** | Deretan token yang masuk/keluar dari makro prosedural. |
| **Proc macro** | Makro berupa fungsi Rust yang memproses `TokenStream`. |
| **PyO3 / napi-rs** | Binding Rust ke Python / Node.js. |

**Lanjut ke [Pelajaran 25 — Ekosistem & Jalur Spesialisasi →](25-ekosistem-dan-spesialisasi.md)**
