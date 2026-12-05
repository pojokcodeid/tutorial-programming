# Pelajaran 18 — Closures & Function Traits

> **Durasi:** ± 20 menit
> **Prasyarat:** Pelajaran 3 (Fungsi & Kontrol Alur), Pelajaran 6 (References & Borrowing), Pelajaran 14 (Generics & Traits)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menulis closure dengan sintaks `|x| x + 1` dan tahu kapan perlu memberi anotasi tipe.
- Menjelaskan 3 mode penangkapan *environment*: meminjam `&`, meminjam mutabel `&mut`, dan memindahkan `move`.
- Membedakan closure dari `fn` biasa dan menjelaskan kenapa tiap closure punya tipe unik.
- Menerima closure sebagai parameter pakai bound generik `<F: Fn(i32) -> i32>` atau `impl Fn(...)`.
- Membedakan trait `Fn`, `FnMut`, dan `FnOnce` beserta hierarkinya.
- Memakai closure nyata: `sort_by`, `unwrap_or_else`, dan `iter().filter`.

---

## Cerita pembuka: fungsi yang "membawa bekal"

`fn` biasa seperti mesin penjual otomatis: masukkan koin, keluar minuman — tidak bawa apa-apa dari tempat ia dipasang. **Closure justru "resep yang membawa bumbunya"**: ia *mengingat* variabel di sekitarnya saat dibuat. Bukan cuma fungsi anonim — ia **fungsi + tas berisi data lingkungannya**.

```rust
fn main() {
    let faktor = 3;
    let kali = |x| x * faktor; // membawa `faktor` di dalam "tas"-nya
    println!("{}", kali(10));  // 30
    println!("faktor masih dipakai di sini: {}", faktor);
}
```

---

## Sintaks closure

Bentuk dasarnya memakai pipe `|` untuk daftar parameter, mirip `fn` tanpa nama:

```rust
fn main() {
    let tanpa_anotasi = |x| x + 1;        // tipe disimpulkan compiler
    let pakai_anotasi = |x: f64| x / 2.0; // anotasi saat dibutuhkan

    println!("{}", tanpa_anotasi(41)); // 42
    println!("{}", pakai_anotasi(9.0)); // 4.5
}
```

Aturannya simpel: **beri anotasi tipe hanya kalau compiler tidak bisa menebak.** Kalau closure langsung dipakai di tempat yang jelas (`sort_by`, `map`, dkk.), biasanya cukup `|x| ...`. Anotasi dibutuhkan saat closure disimpan dulu sebelum dipakai, misal `let f: Box<dyn Fn(i32) -> i32> = Box::new(|x| x * 2);`.

Blok kurawal juga boleh dipakai kalau closure butuh lebih dari satu ekspresi — nilai terakhirnya yang jadi hasil.

---

## Closure menangkap environment: 3 mode

Saat closure dibuat, compiler memutuskan sendiri **bagaimana** ia membawa variabel di sekitarnya. Kamu tidak perlu memilih — kecuali satu kasus.

### 1. Meminjam immutabel (`&`) — default kalau hanya dibaca

```rust
fn main() {
    let sapa = String::from("Halo");
    let cetak = || println!("{}, dunia!", sapa); // meminjam `sapa` sebagai &String
    cetak();
    cetak(); // boleh, karena hanya meminjam
    println!("sapa masih milik kita: {}", sapa);
}
```

### 2. Meminjam mutabel (`&mut`) — kalau closure mengubah state

```rust
fn main() {
    let mut hitung = 0;
    let tambah = || hitung += 1; // meminjam `hitung` sebagai &mut i32

    tambah();
    tambah();
    println!("hitung = {}", hitung); // 2
}
```

Kalau kamu mencoba membuat **dua** closure mutabel dari variabel yang sama dan keduanya dipakai, borrow checker menolak:

```rust
fn main() {
    let mut angka = vec![1, 2, 3];
    let ubah1 = || angka.push(4);
    let ubah2 = || angka.push(5);
    ubah1();
    ubah2();
}
```

```text
error[E0499]: cannot borrow `angka` as mutable more than once at a time
 --> src/main.rs:5:17
  |
4 |     let ubah1 = || angka.push(4);
  |                 ---------------- first mutable borrow occurs here
5 |     let ubah2 = || angka.push(5);
  |                 ^^^^^^^^^^^^^^^^ second mutable borrow occurs here
6 |     ubah1();
  |     ----- first borrow later used here
```

Solusinya: gabung jadi satu closure, atau pakai satu closure secara bergantian — bukan dua-duanya hidup bersamaan.

### 3. Memindahkan (`move`) — wajib untuk thread & data heap

Kalau closure akan **hidup lebih lama** dari tempat data itu berada (dikirim ke `thread::spawn`, disimpan di collection, dikembalikan dari fungsi), pinjaman biasa tidak aman. Kata kunci `move` memaksa semua yang ditangkap **pindah kepemilikan** ke dalam closure:

```rust
use std::thread;

fn main() {
    let pesan = String::from("Halo dari thread!");

    let pekerja = thread::spawn(move || {
        // `pesan` sudah pindah ke sini — main() tidak memakainya lagi
        println!("{}", pesan);
    });

    pekerja.join().unwrap();
    // println!("{}", pesan); // ERROR: nilai sudah dipindahkan (E0382)
}
```

> **Catatan:** `move` menentukan **di mana** data disimpan, bukan trait apa yang diimplementasi — closure `move` yang hanya membaca tetap boleh dipanggil berkali-kali.

---

## Closure vs `fn`

| | **Closure** | **`fn` biasa** |
|---|---|---|
| Nama | Tidak perlu (anonim) | Wajib ada nama |
| Bisa bawa data lingkungan? | Ya (menangkap environment) | Tidak |
| Tipe | Unik per lokasi kode | Satu tipe tetap |
| Kapan dipakai | Fleksibel, singkat, butuh konteks | API publik, fungsi level modul |

Satu fungsi bisa menerima keduanya — `fn` bisa "naik kelas" jadi closure karena semua `fn` mengimplementasikan trait closure:

```rust
fn dua_kali(x: i32) -> i32 { x * 2 }

fn terapkan(v: Vec<i32>, f: fn(i32) -> i32) -> Vec<i32> {
    v.into_iter().map(f).collect()
}

fn main() {
    println!("{:?}", terapkan(vec![1, 2, 3], dua_kali));  // fungsi biasa
    println!("{:?}", terapkan(vec![1, 2, 3], |x| x + 1)); // closure tanpa capture → fn pointer
}
```

---

## Kenapa tiap closure tipe-nya beda?

Compiler membuat **tipe anonim** (seperti struct kecil rahasia) untuk setiap closure di setiap lokasi. Dua closure yang kelihatan identik tetap tipe berbeda — karena bisa menangkap data berbeda. Coba simpan dua closure di satu `Vec`:

```text
error[E0308]: mismatched types
 --> src/main.rs:3:18
  |
3 |     let v = vec![|x: i32| x + 1, |x: i32| x + 2];
  |                  ------------   ^^^^^^^^^^^^ expected `i32`, found a different closure
  = note: no two closures, even if they look alike, have the same type
  = note: consider boxing your closures: `Box<dyn Fn(i32) -> i32>`
```

Solusinya dua: **(a)** terima closure lewat fungsi generik (tidak perlu menyimpan campuran), atau **(b)** simpan sebagai trait object `Box<dyn Fn(...)>`.

### Menerima closure di fungsi

Cara paling umum — dua bentuk yang secara fungsi sama:

```rust
// Bentuk 1: bound generik
fn dua_kali<F: Fn(i32) -> i32>(nilai: i32, f: F) -> i32 {
    f(f(nilai))
}

// Bentuk 2: impl Trait (lebih ringkas)
fn sapa(nama: &str, buat: impl Fn(&str) -> String) -> usize {
    buat(nama).len()
}

fn main() {
    println!("{}", dua_kali(3, |x| x + 10));        // 23
    println!("{}", sapa("Rust", |n| format!("Halo, {}!", n))); // 11
}
```

`F` di sini adalah tipe generik — tiap closure yang kamu kirim jadi tipe `F` berbeda, tapi kode-nya tetap **ditulis sekali** (polimorfisme statis, tanpa biaya virtual).

---

## `Fn`, `FnMut`, `FnOnce` — tiga tingkat kemampuan

| Trait | Bisa dipanggil... | Menangkap | Contoh penggunaan |
|---|---|---|---|
| **`Fn`** | berkali-kali | hanya pinjam immut `&` | `unwrap_or_else`, predicate |
| **`FnMut`** | berkali-kali | bisa ubah state `&mut` | `sort_by`, `map`, `filter` |
| **`FnOnce`** | sekali saja | boleh **memakai/memindahkan** data | `thread::spawn`, `Box<dyn FnOnce>` |

**Hierarki (yang paling kuat di kiri):** `Fn` → `FnMut` → `FnOnce`

Artinya: closure `Fn` otomatis bisa dipakai di tempat yang minta `FnMut` atau `FnOnce`, dan `FnMut` bisa dipakai di tempat yang minta `FnOnce`. Kebalikannya tidak berlaku. Jadi saat menulis API, **pilih trait paling lemah yang cukup** — makin lemah, makin banyak closure yang bisa masuk.

```rust
fn main() {
    let pesan = String::from("penting");
    let habiskan = move || drop(pesan); // `pesan` dipindahkan keluar → FnOnce
    habiskan();
    // habiskan(); // ERROR E0382: dipanggil kedua kalinya
}
```

### Pemetaan ke API nyata

- **`Vec::iter().map(f)` / `filter(f)`** → minta `FnMut` (tiap elemen boleh memproses dengan keadaan berubah, misal penampung berjalan).
- **`sort_by(compare)`** → minta `FnMut(&T, &T) -> Ordering`.
- **`thread::spawn(closure)`** → minta `FnOnce` + `Send + 'static` (job dijalankan sekali lalu closure hilang).
- **`Option::unwrap_or_else(f)`** → minta `FnOnce` (dihitung hanya saat `None`).

---

## Pemakaian nyata

```rust
fn main() {
    // 1. sort_by — pembanding berupa closure
    let mut nama = vec!["Budi", "Andi", "Citra"];
    nama.sort_by(|a, b| a.len().cmp(&b.len()));
    println!("{:?}", nama); // ["Budi", "Andi", "Citra"]

    // 2. unwrap_or_else — fallback malas (baru dihitung kalau kosong)
    let kosong: Option<i32> = None;
    let nilai = kosong.unwrap_or_else(|| {
        println!("tidak ada nilai, pakai default");
        42
    });
    println!("nilai = {}", nilai); // 42

    // 3. iter().filter — menyaring elemen
    let angka = vec![1, 2, 3, 4, 5, 6];
    let genap: Vec<&i32> = angka.iter().filter(|&&x| x % 2 == 0).collect();
    println!("{:?}", genap); // [2, 4, 6]
}
```

```text
["Budi", "Andi", "Citra"]
tidak ada nilai, pakai default
nilai = 42
[2, 4, 6]
```

---

## Kesalahan umum

- Menganggap closure hanya "fungsi tanpa nama" — padahal closure **membawa environment**, itu yang membuatnya istimewa.
- Lupa `move` saat closure dikirim ke `thread::spawn` atau disimpan melewati akhir scope → error E0373 ("closure may outlive the current function") atau data tiba-tiba pindah kepemilikan.
- Membuat dua closure `&mut` dari satu variabel lalu memakai keduanya → E0499, karena dua pinjaman mutabel bertabrakan.
- Menyimpan banyak closure berbeda tipe dalam satu `Vec` tanpa `Box<dyn Fn(...)>` → E0308, karena tiap closure tipe unik.
- Salah memilih trait: `FnOnce` untuk closure yang dipanggil berkali-kali, atau mengira `move` otomatis membuat closure `FnOnce` — `move` soal *lokasi data*, trait soal *apakah data dikonsumsi*.

---

## Rangkuman

- Closure = fungsi anonim + **penangkapan environment**; sintaks `|params| body`, anotasi tipe hanya saat compiler tidak bisa menyimpulkan.
- Tiga mode penangkapan: `&` (baca), `&mut` (ubah), `move` (pindah) — compiler memilih otomatis, `move` untuk thread/heap.
- Tiap closure **tipe unik**; terima lewat `<F: Fn(...)>` atau `impl Fn(...)` untuk kode sekali tulis.
- Hierarki `Fn` → `FnMut` → `FnOnce`: makin kanan makin berkuasa (sekali pakai, konsumsi data).
- API nyata: `sort_by` (FnMut), `unwrap_or_else` (FnOnce), `filter` (FnMut), `thread::spawn` (FnOnce + Send + 'static).

---

## Latihan

1. **Diskon malas** (± 5 menit): buat `Option<f64>` berisi `None`, lalu ambil harga akhir dengan `unwrap_or_else` yang mencetak "harga normal tidak ada" dan mengembalikan `100.0`. Jalankan dan cocokkan outputnya.
2. **Predikat generik** (± 10 menit): tulis fungsi `hitung_lebih(v: &[i32], batas: i32, banding: impl Fn(i32) -> bool) -> usize` yang menghitung elemen yang lolos `banding`. Panggil dua kali dengan closure berbeda (mis. `|x| x > batas` dan `|x| x % 2 == 0`).
3. **Perbaiki error** (± 10 menit): salin kode di bawah, jalankan, lalu perbaiki dengan `move` dan jelaskan kenapa penambahan `move` membuat kode lolos kompilasi.

   ```rust
   fn buat_cetak(teks: String) -> Box<dyn Fn()> {
       Box::new(|| println!("{}", teks))
   }

   fn main() {
       let cetak = buat_cetak(String::from("Halo"));
       cetak();
   }
   ```

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Closure** | Fungsi anonim yang bisa menangkap variabel di sekitarnya. |
| **Environment** | Variabel dari scope tempat closure dibuat. |
| **`move`** | Kata kunci yang memaksa data pindah kepemilikan ke closure. |
| **`Fn` / `FnMut` / `FnOnce`** | Tiga tingkat trait closure: baca-saja, boleh ubah, sekali pakai. |
| **Trait object** | `Box<dyn Fn(...)>` — cara menyimpan closure beda tipe dalam satu wadah. |
| **Tipe unik closure** | Tiap lokasi closure punya tipe rahasia buatan compiler. |

**Lanjut ke [Pelajaran 19 — Iterators →](19-iterators.md)**
