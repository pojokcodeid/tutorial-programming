# Pelajaran 19 — Iterators

> **Durasi:** ± 20 menit
> **Prasyarat:** Pelajaran 18 (Closures), Pelajaran 13 (Vec & collection), kenalan dengan trait dari Pelajaran 14

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan trait `Iterator` dan fungsi inti `fn next(&mut self) -> Option<Self::Item>`.
- Membedakan `iter()` (`&T`), `iter_mut()` (`&mut T`), dan `into_iter()` (`T`).
- Memakai adapter malas: `map`, `filter`, `enumerate`, `zip`, `take`, `skip`, `chain`, `flat_map`, `peekable`.
- Memakai konsumen: `collect`, `sum`, `count`, `fold`, `any`, `all`, `find`, `position`, `max_by_key`, `min_by_key`.
- Menulis iterasi sendiri dengan `impl Iterator for StructKamu`.
- Menjelaskan kenapa iterasi Rust disebut *zero-cost abstraction*.

---

## Cerita pembuka: pabrik roti berantai

Bayangkan lini produksi roti. **Iterator adalah konveyor** yang mengangkut adonan satu per satu. **Adapter** (`map`, `filter`, ...) adalah stasiun di atas konveyor yang **tidak bekerja selama konveyor belum dinyalakan**; **konsumen** (`collect`, `sum`, `for`) adalah tuas yang menghidupkan mesin. Itulah inti iterasi Rust: **perencanaan murah, eksekusi sekali jalan, tanpa array sementara yang membuang memori.**

---

## Trait `Iterator`: satu fungsi saja

Seluruh kekuatan iterasi bertumpu pada satu trait dari `std`:

```rust
pub trait Iterator {
    type Item;
    fn next(&mut self) -> Option<Self::Item>;
}
```

`next()` mengembalikan `Some(item)` kalau masih ada elemen, dan `None` kalau sudah habis — semua metode lain (`map`, `filter`, `sum`, ...) hanya perpanjangan yang ditulis di atas `next()`. Paling dasar, `for` loop hanyalah pemanggil `next()` berulang:

```rust
fn main() {
    let angka = vec![10, 20, 30];
    let mut it = angka.iter(); // `mut` wajib: next() butuh &mut self
    while let Some(x) = it.next() {
        println!("{}", x); // mencetak 10, 20, 30
    }
}
```

---

## Tiga cara memulai iterasi

Metode pembuka menentukan **bentuk yang kamu terima** di dalam loop:

| Metode | Item yang dihasilkan | Kepemilikan |
|--------|----------------------|-------------|
| `iter()` | `&T` | meminjam, collection masih milikmu |
| `iter_mut()` | `&mut T` | meminjam mutabel, boleh diubah |
| `into_iter()` | `T` | **memindahkan** collection ke iterasi |

```rust
fn main() {
    let mut angka = vec![1, 2, 3];

    for x in angka.iter() { print!("{} ", x); }       // x: &i32
    println!();

    for x in angka.iter_mut() { *x *= 2; }            // boleh mengubah isi
    println!("{:?}", angka); // [2, 4, 6]

    for x in angka.into_iter() { print!("{} ", x); }  // x: i32, angka sudah "dimakan"
    println!();
}
```

```text
1 2 3
[2, 4, 6]
2 4 6
```

> `for x in v` pada `Vec` sama saja dengan `for x in v.into_iter()` — loop memindahkan koleksi. Kalau tidak ingin itu terjadi, tulis `v.iter()`.

---

## Adapter: malas tapi powerful

Adapter **mengubah** iterasi menjadi iterasi baru, dan **tidak mengerjakan apa pun** sampai ada konsumen. Ini disebut *lazy* (malas).

```rust
fn main() {
    let angka = vec![1, 2, 3];
    println!("sebelum dikonsumsi:");
    let hasil = angka.iter().map(|x| {
        println!("  map memproses {}", x);
        x * 2
    });
    println!("setelah menulis .map(), belum ada yang diproses");
    let total: Vec<i32> = hasil.collect(); // di sini mesin dinyalakan
    println!("{:?}", total);
}
```

```text
sebelum dikonsumsi:
setelah menulis .map(), belum ada yang diproses
  map memproses 1
  map memproses 2
  map memproses 3
[2, 4, 6]
```

Adapter yang wajib kamu hafal:

| Adapter | Fungsi |
|---------|--------|
| `map(f)` | ubah tiap elemen |
| `filter(p)` | buang elemen yang tidak lolos predikat |
| `enumerate()` | tambahkan nomor urut `(index, item)` |
| `zip(other)` | satukan dua iterasi jadi pasangan |
| `take(n)` | ambil n elemen pertama lalu berhenti |
| `skip(n)` | lewati n elemen pertama |
| `chain(other)` | sambungkan iterasi lain di belakangnya |
| `flat_map(f)` | `map` lalu ratakan (hasilnya iterasi dalam iterasi) |
| `peekable()` | izinkan `peek()` melihat elemen berikutnya tanpa memakannya |

```rust
fn main() {
    let a = vec![1, 2, 3];
    let b = vec![4, 5];

    // chain + map: sambung, lalu kalikan
    let gabung: Vec<i32> = a.iter().chain(b.iter()).map(|&x| x * 2).collect();
    println!("{:?}", gabung); // [2, 4, 6, 8, 10]

    // zip: dua vec jadi satu pasangan
    let nama = vec!["Andi", "Budi", "Citra"];
    let nilai = vec![90, 85, 88];
    let pasangan: Vec<(&str, i32)> = nama.into_iter().zip(nilai).collect();
    println!("{:?}", pasangan); // [("Andi", 90), ("Budi", 85), ("Citra", 88)]

    // flat_map: ratakan hasil map
    let berlapis = vec![vec![1, 2], vec![3, 4]];
    let datar: Vec<i32> = berlapis.into_iter().flatten().collect();
    println!("{:?}", datar); // [1, 2, 3, 4]
}
```

```text
[2, 4, 6, 8, 10]
[("Andi", 90), ("Budi", 85), ("Citra", 88)]
[1, 2, 3, 4]
```

---

## Konsumen: titik eksekusi

Adapter menyusun rencana; **konsumen menarik tuas** dan menghasilkan nilai akhir.

```rust
fn main() {
    let angka = vec![5, 2, 9, 1, 7];

    let total: i32 = angka.iter().sum();                 // 24
    let jumlah = angka.iter().count();                   // 5 (usize)
    let lipat = angka.iter().fold(0, |acc, x| acc + x);  // 24
    let ada_genap = angka.iter().any(|&x| x % 2 == 0);   // true
    let semua_besar = angka.iter().all(|&x| x > 3);      // false
    let pertama = angka.iter().find(|&&x| x > 6);        // Some(&9)
    let posisi = angka.iter().position(|&x| x == 1);     // Some(3)
    let terbesar = angka.iter().max_by_key(|&&x| x);     // Some(&9)
    let terkecil = angka.iter().min_by_key(|&&x| x);     // Some(&1)

    println!("total={total} jumlah={jumlah} lipat={lipat} ada={ada_genap} semua={semua_besar}");
    println!("{pertama:?} {posisi:?} {terbesar:?} {terkecil:?}");
}
```

```text
total=24 jumlah=5 lipat=24 ada=true semua=false
pertama=Some(&9) posisi=Some(3) terbesar=Some(&9) terkecil=Some(&1)
```

Dua catatan penting:

- **`_` pada `collect::<Vec<_>>()`** artinya "biarkan compiler menebak tipe elemennya" dari rantai adapter-nya, mis. `let hasil: Vec<_> = angka.iter().map(|x| x * 2).collect();`.
- **`count()` menghasilkan `usize`**, bukan `i32` — salah tipe akan ditolak compiler:

  ```text
  error[E0308]: mismatched types
   --> src/main.rs:4:26
    |
  4 |     let jumlah: i32 = angka.iter().count();
    |            ------   ^^^^^^^^^^^^^^^^^^^^^^ expected `i32`, found `usize`
  ```

`fold` layak diberi sorotan: ia mesin serba bisa (akumulator + aksi per elemen), dan `sum`/`count`/`product` pada dasarnya kerabat dekatnya.

---

## Menulis iterasi sendiri

Cukup implementasikan `Iterator` — semua adapter di atas langsung kamu dapatkan gratis.

```rust
struct HitungMundur {
    sisa: i32,
}

impl Iterator for HitungMundur {
    type Item = i32;

    fn next(&mut self) -> Option<i32> {
        if self.sisa > 0 {
            let sekarang = self.sisa;
            self.sisa -= 1;
            Some(sekarang)
        } else {
            None
        }
    }
}

fn main() {
    let hitung = HitungMundur { sisa: 3 };

    // Tidak perlu menulis map/filter/sendiri — semua gratis dari Iterator
    let hasil: Vec<String> = hitung
        .map(|x| format!("[{}]", x))
        .collect();

    println!("{:?}", hasil); // ["[3]", "[2]", "[1]"]
}
```

```text
["[3]", "[2]", "[1]"]
```

Pola umum: beri struct satu field posisi/keadaan, lalu ubah field itu di `next()` dan kembalikan `Some` selama masih ada, `None` saat selesai. Ini cara Rust menulis *generator* tanpa fitur khusus.

---

## Kapan `collect`, kapan loop manual?

| Situasi | Pilih |
|---------|-------|
| Hasil akhirnya satu koleksi dari rantai transformasi | `collect` |
| Butuh `break`/`continue` rumit atau akses index acak | `for`/`while` biasa |
| Memodifikasi collection saat dibaca (mis. remove) | loop manual |
| Performa kritis setelah diukur dan ternyata loop menang | loop manual |

**Zero-cost abstraction:** compiler Rust menerjemahkan `iter().map().filter().collect()` menjadi **kode yang kira-kira sama persis** dengan versi `for` + `push` tulisan tangan — tidak ada fungsi perantara yang dipanggil di runtime, tidak ada array sementara per tahap.

```rust
fn kali_dua_loop(angka: &[i32]) -> Vec<i32> {
    let mut hasil = Vec::new();
    for x in angka {
        hasil.push(x * 2);
    }
    hasil
}

fn kali_dua_iter(angka: &[i32]) -> Vec<i32> {
    angka.iter().map(|x| x * 2).collect()
}

fn main() {
    let v = vec![1, 2, 3];
    println!("{:?}", kali_dua_loop(&v));
    println!("{:?}", kali_dua_iter(&v)); // output sama, performa ~sama
}
```

Versi iterator lebih pendek, lebih sulit salah, dan kecepatannya setara. **Inilah alasan Rust sering terlihat "fungsional" tanpa berkorban performa.**

---

## Kesalahan umum

- Lupa bahwa adapter **malas** — menulis `map` tanpa konsumen (`collect`, `for`, `sum`, ...) tidak melakukan apa-apa.
- Salah memilih pembuka: butuh isi collection masih utuh tapi pakai `into_iter()` → collection jadi kepemilikan iterasi dan tidak bisa dipakai lagi.
- Mengharapkan `count()` jadi `i32` — ia `usize`, cocokkan tipe variabelnya.
- Menulis `while let Some(x) = it.next()` pada iterasi yang tidak dibuat `mut` → error "cannot borrow as mutable".
- Mengira `iter().map()` membuat salinan tiap elemen — `iter()` hanya meminjam `&T`; salinan baru terjadi kalau kamu memang memanggil `.cloned()` atau memakai `into_iter()`.
- Menumpuk banyak `collect()` di tengah rantai — tiap `collect` mengakhiri iterasi dan membuat koleksi baru; biarkan satu konsumen di ujung.

---

## Rangkuman

- Inti iterasi = `Iterator::next(&mut self) -> Option<Self::Item>`; `for` hanyalah pembungkus `next()`.
- Pembuka: `iter()` (`&T`), `iter_mut()` (`&mut T`), `into_iter()` (`T`).
- Adapter (`map`, `filter`, `enumerate`, `zip`, `take`, `skip`, `chain`, `flat_map`) **malas** — baru jalan saat ada konsumen.
- Konsumen: `collect::<Vec<_>>`, `sum`, `count`, `fold`, `any`, `all`, `find`, `position`, `max_by_key`, `min_by_key`.
- Struct + `impl Iterator` langsung mewarisi seluruh adapter.
- Iterasi = *zero-cost abstraction*: kenyamanan fungsi, kecepatan loop manual.

---

## Latihan

1. **Ubah loop jadi chain adapter** (± 8 menit): ubah kode berikut menjadi satu rantai adapter tanpa `for` dan tanpa `push` manual.

   ```rust
   fn main() {
       let a = vec![1, 2, 3, 4, 5, 6];
       let mut hasil = Vec::new();
       for x in a {
           if x % 2 == 0 {
               hasil.push(x * 10);
           }
       }
       println!("{:?}", hasil); // [20, 40, 60]
   }
   ```

2. **`fold` untuk rata-rata** (± 7 menit): dengan `v.iter().fold((0, 0), |(jumlah, jumlah_elemen), &x| ...)` hitung jumlah dan banyak elemen sekaligus, lalu bagi — tanpa `sum()` dan `count()`.

3. **Iterasi sendiri: Fibonacci** (± 10 menit): buat struct `Fibonacci { a: u64, b: u64 }` dengan `impl Iterator` yang menghasilkan 0, 1, 1, 2, 3, 5, ... Ambil 10 bilangan pertama dengan `.take(10).collect::<Vec<_>>()`.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Iterator** | Objek yang menghasilkan elemen satu per satu lewat `next()`. |
| **Adapter** | Metode yang mengubah iterasi jadi iterasi baru (malas). |
| **Konsumen** | Metode yang mengeksekusi iterasi dan menghasilkan nilai (`collect`, `sum`). |
| **Lazy / malas** | Tidak ada pekerjaan sebelum hasilnya benar-benar diminta. |
| **`into_iter()`** | Iterasi yang memindahkan kepemilikan koleksi. |
| **Zero-cost abstraction** | Fitur abstrak yang kompilasi jadi kode setara tulisan manual. |
| **`_` (inferred)** | Penanda agar compiler menebak tipe elemen `collect` sendiri. |

**Lanjut ke [Pelajaran 20 — Smart Pointers →](20-smart-pointers.md)**
