# Pelajaran 20 — Smart Pointers

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 5 (Stack, Heap & Ownership), Pelajaran 6 (References & Borrowing), Pelajaran 14 (Traits)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan apa itu smart pointer dan bedanya dengan pointer biasa.
- Memakai `Box<T>` untuk data rekursif, data besar, dan trait object `Box<dyn Trait>`.
- Menjelaskan trait `Deref` (koersi dereference) dan `Drop` (pelepasan sumber daya, termasuk `mem::drop`).
- Memakai `Rc<T>` untuk kepemilikan ganda *single-threaded* dan membedakannya dari `clone` biasa.
- Memakai `RefCell<T>` (interior mutability) serta membaca error "already borrowed".
- Memilih antara `Rc`, `RefCell`, `Rc<RefCell<T>>`, dan `Arc` lewat tabel keputusan.

---

## Cerita pembuka: pinjaman dengan buku catatan

Pointer biasa hanya "alamat rumah". **Smart pointer** adalah alamat rumah **plus buku catatan**: siapa yang berhak masuk, berapa banyak orang memegang kunci, dan kapan bangunan harus dibongkar.

Tiga "buku catatan" yang akan kita pelajari:

| Smart pointer | Buku catatan-nya |
|---|---|
| `Box<T>` | Satu pemilik, data di heap, otomatis dibuang saat selesai (`Drop`). |
| `Rc<T>` | Buku hitung: berapa banyak pemilik yang berbagi data. |
| `RefCell<T>` | Izin istimewa: meminjam mutabel dicek saat runtime, bukan kompilasi. |

---

## `Box<T>` — data pindah ke heap

`Box<T>` adalah kepemilikan biasa yang isinya disimpan di **heap**, bukan stack. Sederhana, tanpa biaya tambahan selain alokasi.

### Kasus wajib 1: tipe rekursif

Rust tidak tahu ukuran `Daftar` kalau isinya bisa berisi `Daftar` lagi — ukurannya jadi tak terhingga. Solusinya, "bentangkan" ukurannya dengan `Box` (yang selalu berukuran tetap, yaitu ukuran pointer):

```rust
enum Daftar {
    Elemen(i32, Box<Daftar>),
    Kosong,
}

fn main() {
    let daftar = Daftar::Elemen(
        1,
        Box::new(Daftar::Elemen(2, Box::new(Daftar::Kosong))),
    );

    match &daftar {
        Daftar::Elemen(nilai, _) => println!("elemen pertama: {}", nilai),
        Daftar::Kosong => println!("daftar kosong"),
    }
}
```

```text
elemen pertama: 1
```

### Kasus wajib 2: data besar agar muat di stack

Fungsi yang menerima `Box<[u8]>` hanya memindahkan **pointer** (16 byte di 64-bit) di stack, bukan seluruh megabita data — memanggil fungsi tetap murah.

### Kasus wajib 3: trait object

Saat isinya harus **campuran tipe** yang satu keluarga trait, ukurannya tidak bisa disatukan tanpa indirection:

```rust
trait Bentuk {
    fn luas(&self) -> f64;
}

struct Lingkaran { r: f64 }
struct Persegi { sisi: f64 }

impl Bentuk for Lingkaran {
    fn luas(&self) -> f64 { 3.14159 * self.r * self.r }
}

impl Bentuk for Persegi {
    fn luas(&self) -> f64 { self.sisi * self.sisi }
}

fn total_luas(bentuk: &[Box<dyn Bentuk>]) -> f64 {
    bentuk.iter().map(|b| b.luas()).sum()
}

fn main() {
    let semua: Vec<Box<dyn Bentuk>> = vec![
        Box::new(Lingkaran { r: 1.0 }),
        Box::new(Persegi { sisi: 2.0 }),
    ];
    println!("total luas = {:.2}", total_luas(&semua));
}
```

```text
total luas = 7.14
```

---

## `Deref` dan `Drop`: perilaku bawaan smart pointer

### `Deref` — operator `*` dan koersi

`Box<T>` mengimplementasikan `Deref<Target = T>`, sehingga `*box` berperilaku seperti nilai aslinya, dan Rust **otomatis** menurunkan tipe saat dibutuhkan (*deref coercion*):

```rust
fn panjang_teks(s: &str) -> usize {
    s.len()
}

fn main() {
    let kotak = Box::new(String::from("Halo"));
    // &Box<String> → &String → &str, semua otomatis
    println!("{}", panjang_teks(&kotak));
}
```

```text
4
```

### `Drop` — dijalankan saat keluar scope

Trait `Drop` punya satu method `drop(&mut self)`. Ini tempat melepas file, koneksi, atau lock. `std::mem::drop(x)` memaksa nilai keluar **lebih awal** (memanggil `Drop` sekarang, bukan di akhir scope):

```rust
use std::mem;

struct SumberDaya {
    nama: &'static str,
}

impl Drop for SumberDaya {
    fn drop(&mut self) {
        println!("  {} dilepas", self.nama);
    }
}

fn main() {
    {
        let a = SumberDaya { nama: "file" };
        println!("memakai a");
    } // a jatuh di sini

    let b = SumberDaya { nama: "koneksi" };
    println!("lepas b lebih awal");
    mem::drop(b);
    println!("b sudah tidak ada");
}
```

```text
memakai a
  file dilepas
lepas b lebih awal
  koneksi dilepas
b sudah tidak ada
```

---

## `Rc<T>` — banyak pemilik, satu thread

Selama ini aturannya: **satu pemilik**. Tapi ada data yang wajib dibaca banyak pihak (mis. graph, cache bersama) tanpa ingin menggandakan isinya. `Rc<T>` (*Reference Counting*) menghitung berapa `Rc` yang menunjuk data yang sama; data baru dibuang saat hitungan mencapai nol.

```rust
use std::rc::Rc;

fn main() {
    let a = Rc::new(String::from("data bersama"));
    let b = Rc::clone(&a); // menambah hitungan, BUKAN menyalin String
    let c = Rc::clone(&a);

    println!("strong_count = {}", Rc::strong_count(&a)); // 3
    drop(c);
    println!("strong_count = {}", Rc::strong_count(&a)); // 2
    println!("{} / {}", a, b); // data bersama / data bersama
}
```

```text
strong_count = 3
strong_count = 2
data bersama / data bersama
```

**Kenapa `String` biasa tidak bisa begini?** Karena aturan ownership memaksa satu pindah:

```rust
fn main() {
    let a = String::from("halo");
    let b = a;
    println!("{} {}", a, b);
}
```

```text
error[E0382]: borrow of moved value: `a`
 --> src/main.rs:5:23
  |
3 |     let b = a;
  |             - value moved here
4 |     println!("{} {}", a, b);
  |                       ^ value borrowed here after move
```

`Rc` menyelesaikan masalah itu **khusus untuk satu thread**. Anjurkan menulis `Rc::clone(&a)` (eksplisit, jelas ini menambah hitungan) daripada `a.clone()` yang bisa disalahartikan sebagai salinan dalam.

---

## `RefCell<T>` — aturan borrowing saat runtime

`RefCell<T>` memindahkan pengecekan aturan pinjaman dari **kompilasi ke runtime**. Berguna saat kamu *tahu* datanya aman, tapi struktur kode membuat compiler tidak bisa membuktikannya (*interior mutability*).

```rust
use std::cell::RefCell;

fn main() {
    let data = RefCell::new(vec![1, 2, 3]);

    {
        let mut peminjam = data.borrow_mut();
        peminjam.push(4);
    } // borrow_mut dilepas di sini

    let peminjam = data.borrow();
    println!("{:?}", peminjam); // [1, 2, 3, 4]
}
```

Aturannya sama seperti borrowing biasa — **hanya beda waktunya**:

- `borrow()` — pinjaman immutabel, boleh banyak bersamaan.
- `borrow_mut()` — pinjaman mutabel, **harus satu-satunya**.

Kalau aturan dilanggar, program **panik** di runtime (bukan error kompilasi):

```rust
use std::cell::RefCell;

fn main() {
    let data = RefCell::new(vec![1, 2, 3]);
    let mut a = data.borrow_mut();
    let b = data.borrow(); // panik: masih ada pinjaman mutabel
    println!("{:?}", b);
    drop(a);
}
```

```text
thread 'main' panicked at src/main.rs:6:13:
already borrowed: BorrowMutError
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

Pesan `already borrowed` berarti: "kamu minta izin saat izin lain masih dipegang" — debugging-nya jauh lebih mudah daripada error use-after-free di bahasa lain.

---

## Pola `Rc<RefCell<T>>` — data dibagi **dan** dimodifikasi

Kombinasi ini sangat umum: `Rc` agar banyak pihak boleh memegang, `RefCell` agar isi boleh diubah:

```rust
use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let data = Rc::new(RefCell::new(vec![1, 2, 3]));

    let salinan1 = Rc::clone(&data);
    let salinan2 = Rc::clone(&data);

    salinan1.borrow_mut().push(4);
    salinan2.borrow_mut().push(5);

    println!("{:?}", data.borrow()); // [1, 2, 3, 4, 5]
}
```

```text
[1, 2, 3, 4, 5]
```

`Rc` menjamin data hidup selama masih ada yang memegang; `RefCell` menjamin perubahan dilakukan satu per satu. Kalau dua `borrow_mut()` tumpang tindih, kamu tetap dapat panic `already borrowed` — hanya kali ini kamu bisa menemukannya lewat logika bisnismu, bukan kebetulan saat program jalan.

---

## `Rc` vs `Arc` — tunggal vs multi-thread

`Arc<T>` (*Atomic* Reference Counting) adalah saudara `Rc` yang menghitung dengan **operasi atomik**, sehingga aman diakses dari banyak thread. Harganya: sedikit lebih lambat dari `Rc`.

```rust
use std::sync::Arc;
use std::thread;

fn main() {
    let data = Arc::new(String::from("dibagi banyak thread"));
    let mut handles = Vec::new();

    for _ in 0..3 {
        let data = Arc::clone(&data);
        handles.push(thread::spawn(move || {
            println!("{}", data);
        }));
    }

    for h in handles {
        h.join().unwrap();
    }
}
```

> `Rc` **tidak** mengimplementasikan `Send`, jadi mencoba memindahkannya ke `thread::spawn` akan ditolak kompiler dengan error E0277 — pembahasannya di Pelajaran 21.

### Tabel keputusan: kapan pakai mana?

| Situasi | Pilihan |
|---------|---------|
| Satu pemilik, data besar / rekursif / trait object | `Box<T>` |
| Banyak pembaca, **satu thread**, tanpa ubah isi | `Rc<T>` |
| Perlu ubah isi saat runtime, satu thread | `RefCell<T>` |
| Dibagi banyak pihak **dan** perlu diubah, satu thread | `Rc<RefCell<T>>` |
| Dibagi antar **thread** | `Arc<T>` (dan `Arc<Mutex<T>>` bila ada penulisan) |
| Satu pemilik per thread, aturan cukup dengan kompilasi | Tipe biasa, tanpa smart pointer |

---

## Kesalahan umum

- Memakai `Rc` untuk data yang akan pindah ke thread — kompilasi menolak (`Rc` bukan `Send`); gunakan `Arc`.
- Mengira `Rc::clone` menyalin isi data — ia hanya menambah hitungan; isi yang sama dibagi semua pemegang.
- Lupa bahwa `borrow_mut()` `RefCell` bisa **panic** — cek dulu atau pastikan tidak ada pinjaman lain yang hidup (pola `try_borrow()` untuk penanganan halus).
- Menyimpan `RefCell` tanpa `Rc` padahal datanya butuh dibagi — `RefCell` sendiri tidak menambah hitungan kepemilikan.
- Memanggil `drop(var)` untuk "menghapus" memori lebih cepat tanpa alasan — `Drop` dijalankan otomatis di akhir scope; `mem::drop` hanya untuk melepas *lebih awal* (mis. melepas lock).
- Menumpuk `Box<Rc<RefCell<T>>>` tanpa perlu — pilih smart pointer sesuai masalahnya, jangan karena ikut-ikutan.

---

## Rangkuman

- Smart pointer = pointer + metadata/perilaku (`Deref`, `Drop`, hitungan referensi).
- `Box<T>`: heap, satu pemilik — untuk tipe rekursif, data besar, dan `Box<dyn Trait>`.
- `Deref` memberi operator `*` + koersi otomatis; `Drop` dijalankan saat keluar scope, `mem::drop` untuk release awal.
- `Rc<T>`: hitungan referensi untuk kepemilikan ganda **single-threaded** (`Rc::clone`, `strong_count`).
- `RefCell<T>`: interior mutability — aturan pinjaman dijalankan saat runtime (`borrow`/`borrow_mut`), pelanggaran = panic "already borrowed".
- `Rc<RefCell<T>>` = data dibagi + bisa dimodifikasi; `Arc` = versi atomik yang aman multi-thread.

---

## Latihan

1. **Linked list bertingkat** (± 8 menit): buat enum `Daftar` berisi `Elemen(String, Box<Daftar>)` dan `Kosong`, lalu cetak semua isi list dengan `match` rekursif (atau loop `while let`).
2. **Hitung kepemilikan** (± 7 menit): buat `Rc<RefCell<Vec<&str>>>`, tambahkan entri dari 3 "pihak" berbeda (`Rc::clone` + `borrow_mut`), lalu cetak `Rc::strong_count` sebelum dan sesudah `drop` satu salinan.
3. **Prediksi panic** (± 10 menit): tanpa menjalankan, tuliskan output (atau error) dari kode berikut, lalu perbaiki agar tanpa panic:

   ```rust
   use std::cell::RefCell;

   fn main() {
       let data = RefCell::new(5);
       let a = data.borrow();
       let mut b = data.borrow_mut();
       *b += 1;
       println!("{} {}", a, b);
   }
   ```

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Smart pointer** | Pointer dengan perilaku tambahan (Drop, hitungan referensi, dst.). |
| **`Box<T>`** | Kepemilikan tunggal di heap; dasar trait object & tipe rekursif. |
| **`Deref`** | Trait yang memberi operator `*` dan koersi tipe otomatis. |
| **`Drop`** | Trait untuk kode pelepasan saat nilai keluar scope. |
| **`Rc<T>`** | Reference counting untuk berbagi kepemilikan satu thread. |
| **`RefCell<T>`** | Interior mutability — cek aturan pinjaman saat runtime. |
| **Interior mutability** | Pola mengubah isi data lewat pinjaman immutabel (di luar kompilasi). |
| **`Arc<T>`** | Versi atomik `Rc`, aman dipakai antar thread. |

**Lanjut ke [Pelajaran 21 — Fearless Concurrency →](21-concurrency.md)**
