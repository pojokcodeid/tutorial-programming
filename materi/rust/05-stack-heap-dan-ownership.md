# Pelajaran 5 — Stack, Heap & Ownership

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 1–4 (variabel, tipe data, fungsi, `cargo run`)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan kenapa Rust **tidak punya garbage collector** dan siapa penggantinya.
- Membedakan **stack** (LIFO, ukuran tetap) dan **heap** (alokasi manual, bisa berubah) beserta contoh datanya.
- Menyebutkan **tiga aturan ownership** dengan kalimatmu sendiri.
- Mengenali *move* dan membaca error **E0382 "borrow of moved value"** sampai bisa memperbaikinya.
- Memilih antara **mengembalikan kepemilikan**, **`clone()`**, dan **`Copy`** di waktu yang tepat.
- Menjelaskan kapan sebuah nilai di-*drop* (dilepas) di akhir scope.

---

## Kenapa Rust tanpa garbage collector?

Di banyak bahasa (Java, Python, Go, JavaScript), memori diurus **garbage collector (GC)**: program jalan terus, lalu di sela-sela ada "petugas kebersihan" yang mencari memori yang sudah tidak dipakai dan membuangnya. Praktis buat programmer, tapi ada harganya — GC makan CPU di saat tak terduga, membuat *latency* naik, dan kita tidak pernah tahu kapan pembersihan terjadi.

Rust memilih jalan lain: **tidak ada GC, tidak ada `free()` manual ala C/C++.** Sebagai gantinya, aturan memori dipastikan **saat kompilasi** oleh *borrow checker* (pemeriksa pinjaman). Kalau kode kamu lolos kompilasi, kamu boleh yakin: tidak ada memori yang bocor dan tidak ada yang dipakai setelah dilepas.

> Analoginya: daripada petugas kebersihan datang sewaktu-waktu (GC) atau kamu harus mengunci pintu sendiri setiap keluar ruangan (C), Rust memasang **pintu yang mengunci otomatis** — pintu terkunci saat penghuninya pergi, dan hanya **satu orang** yang memegang kunci.

Aturan "siapa memegang kunci" inilah yang disebut **ownership**. Pelajaran ini membahasnya tuntas; rujukan resminya ada di [The Rust Programming Language](https://doc.rust-lang.org/book/) dan dokumentasi tipe di [std](https://doc.rust-lang.org/std/).

---

## Stack vs Heap

Dua wilayah memori yang wajib kamu kenal:

| | **Stack** | **Heap** |
|---|---|---|
| Cara ambil memori | Otomatis, **LIFO** (last in, first out) | Manual, dicari saat dibutuhkan |
| Kecepatan | Sangat cepat (cukup geser penunjuk) | Lebih lambat (cari ruang kosong) |
| Ukuran data | **Tetap**, sudah diketahui saat kompilasi | Bisa berubah saat program jalan |
| Pembebasan | Otomatis saat keluar scope | Otomatis saat pemiliknya di-*drop* |
| Contoh | `i32`, `bool`, tuple kecil, alamat `String` | isi `String`, `Vec<T>` |

Bayangkan **stack = laci meja** dan **heap = gudang**. Laci meja tertutup, muatnya pas, dan kamu bisa mengambilnya dalam hitungan nanosecond — tapi isinya harus berukuran tetap. Gudang luas dan isinya bisa bertambah, tapi kamu harus **mencari ruang** dan menyimpan **alamat** (penunjuk) ke barangmu di laci meja.

### Variabel lokal duduk di stack

```rust
fn main() {
    let umur = 25;             // i32: 4 byte, muat persis di stack
    let aktif = true;          // bool: 1 byte, stack
    let koordinat = (10, 20);  // tuple kecil, stack
    println!("{umur} {aktif} {koordinat:?}");
}
```

Saat `main` selesai, semua variabel di atas **otomatis** dibebaskan dari stack — urutannya kebalikan dari urutan deklarasi. Tidak ada satu pun yang perlu kamu "bersihkan" secara manual.

---

## Kalau stack cukup, kenapa butuh heap?

Karena ada data yang **ukurannya berubah**. `String` tumbuh saat kamu menambah teks:

```rust
fn main() {
    let mut s = String::from("halo");
    s.push_str(" dunia");
    println!("{s}"); // halo dunia
}
```

`String` disusun begini:

```text
String (di stack)                 Isi teks (di heap)
┌──────────────────┐              ┌───┬───┬───┬───┬───┬───┐
│ ptr ─────────────┼─────────────▶│ h │ a │ l │ o │   │...│
│ panjang: 4       │              └───┴───┴───┴───┴───┴───┘
│ kapasitas: 8     │
└──────────────────┘
```

Bagian *struct*-nya (penunjuk, panjang, kapasitas) berukuran tetap → **stack**. Isinya bisa bertambah → **heap**. Karena isinya bisa berubah ukuran dan berpindah tempat, Rust harus punya aturan jelas soal **siapa yang bertanggung jawab melepasnya**. Di situlah ownership bekerja.

---

## Tiga aturan ownership

Hafalkan tiga kalimat ini — semuanya tentang satu hal: **satu pemilik**.

1. **Setiap nilai punya tepat satu pemilik.** Tidak ada "milik bersama" yang tidak jelas.
2. **Kepemilikan bisa pindah** (*move*) ke variabel atau fungsi lain. Setelah pindah, pemilik lama sudah tidak berlaku.
3. **Saat pemilik keluar scope, nilai di-*drop*** — memori yang dipegangnya langsung dilepas.

---

## Move: kepemilikan pindah

```rust
fn main() {
    let s1 = String::from("hello");
    let s2 = s1; // s1 "move" ke s2: sekarang s2 pemiliknya
    println!("{s2}"); // hello
}
```

Kenapa `String` tidak disalin diam-diam seperti `i32`? Karena salinannya berarti **menggandakan seluruh isi heap** — mahal, dan dua pemilik berarti dua kali pelepasan. Rust tidak mau menyalin data besar tanpa kamu minta. Jadi yang terjadi: **alamatnya dipindahkan**, `s1` resmi pensiun.

### Kalau `s1` dipakai lagi → error E0382

```rust
fn main() {
    let s1 = String::from("hello");
    let s2 = s1;
    println!("{s2}");
    println!("{s1}");
}
```

```text
error[E0382]: borrow of moved value: `s1`
 --> src/main.rs:5:15
  |
2 |     let s1 = String::from("hello");
  |         -- move occurs because `s1` has type `String`, which does not implement the `Copy` trait
3 |     let s2 = s1;
  |              -- value moved here
5 |     println!("{s1}");
  |                ^^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable
  |
3 |     let s2 = s1.clone();
  |                ++++++++
```

Baca pesannya pelan-pelan: compiler bilang *"nilai sudah dipindah di baris 3, kamu memakainya lagi di baris 5."* Perbaikannya sesuai situasi — pakai `.clone()` kalau memang butuh dua salinan, atau jangan pakai `s1` lagi, atau... pinjam saja (Pelajaran 6!).

### Move ke fungsi juga terjadi

Saat kamu meneruskan `String` ke fungsi, kepemilikan ikut pindah:

```rust
fn panjang_kalimat(s: String) -> usize {
    s.len()
} // s keluar scope di sini -> di-drop

fn main() {
    let s = String::from("belajar rust");
    let n = panjang_kalimat(s); // s pindah ke parameter
    println!("panjang: {n}");
}
```

Setelah `panjang_kalimat(s)` selesai, `s` sudah "milik fungsi" dan ikut lenyap bersamanya — `println!("{s}")` akan memicu E0382.

---

## Mengembalikan kepemilikan

Kalau kepemilikan harus pindah ke fungsi, **kembalikan lagi** supaya pemanggil kadi pemilik.

### 1. Mengembalikan nilai langsung

```rust
fn buat_kalimat() -> String {
    let s = String::from("halo dari fungsi");
    s // nilai terakhir dievaluasi -> kepemilikan pindah ke pemanggil
}

fn main() {
    let s = buat_kalimat();
    println!("{s}");
}
```

### 2. Mengembalikan tuple (data + hasil sekaligus)

Sering dipakai kalau fungsi butuh memakai data sekaligus menghasilkan angka:

```rust
fn hitung(s: String) -> (String, usize) {
    let n = s.len();
    (s, n) // s dikembalikan ke pemanggil, jadi tidak hilang
}

fn main() {
    let (teks, n) = hitung(String::from("rust seru"));
    println!("{teks} -> {n} karakter");
    println!("{teks} masih boleh dipakai lagi");
}
```

---

## Clone: salinan penuh

Kalau kamu memang butuh dua pemilik yang **terpisah**, minta salinan secara eksplisit dengan `.clone()`:

```rust
fn main() {
    let s1 = String::from("hello");
    let s2 = s1.clone(); // salinan penuh: stack DAN heap ikut digandakan
    println!("s1 = {s1}, s2 = {s2}");
}
```

`clone()` selalu berhasil, tapi harganya nyata: seluruh isi heap digandakan, dan nanti ada **dua tempat yang harus di-drop**. Aturan mainnya: **pakai hanya kalau kamu benar-benar butuh dua salinan.**

---

## Copy: untuk data yang cuma di stack

Beberapa tipe **tidak pernah butuh heap**, jadi Rust menyalinnya diam-diam tanpa bikin `s1` pensiun. Tipe ini mengimplementasikan trait `Copy`:

```rust
fn main() {
    let x = 42;
    let y = x; // i32: Copy -> x tetap berlaku
    println!("x = {x}, y = {y}");

    let aktif = true; // bool: juga Copy
    let cadangan = aktif;
    println!("{aktif} {cadangan}");

    let koordinat = (3, 7); // tuple berisi tipe Copy -> ikut Copy
    let titik = koordinat;
    println!("{:?} dan {:?}", koordinat, titik);
}
```

Kapan `Copy` dan kapan `Clone`?

| | **`Copy`** | **`Clone`** |
|---|---|---|
| Cara pakai | Otomatis saat di-assign, difungsi, dll. | Harus eksplisit `.clone()` |
| Apa yang disalin | Hanya yang di stack (bit demi bit) | Semua, termasuk isi heap |
| Tipe umum | `i32`, `f64`, `bool`, `char`, `&T`, tuple/array berisi `Copy` | Hampir semua tipe, termasuk `String`, `Vec<T>` |
| Bisa dua pemilik? | Ya, tanpa memindahkan | Ya, dengan menyalin data |

Catatan penting: tipe yang butuh pelepasan khusus (implementasi `Drop`, misalnya `String`) **otomatis tidak bisa** `Copy` — itu memang larangan bahasa, supaya tidak ada dua "pemilik" yang sama-sama merasa berhak melepas memori yang sama.

---

## Drop: pelepasan di akhir scope

**Scope** adalah blok `{ ... }` tempat suatu variabel hidup. Saat eksekusi melewati kurung tutup, pemilik keluar dan nilai langsung di-*drop*:

```rust
fn main() {
    {
        let kunci = String::from("kunci-gudang");
        println!("memakai {kunci}");
    } // <- kunci di-drop DI SINI: heap langsung dibebaskan

    let kunci = String::from("kunci-laci");
    println!("{kunci}");
}
```

Tidak ada yang perlu kamu ingat, tidak ada yang bocor. Kalau kamu penasaran detail teknisnya, trait `Drop` didokumentasikan di [std](https://doc.rust-lang.org/std/) dan dibahas lagi di pelajaran Smart Pointers.

---

## Kesalahan umum

- Menganggap `let s2 = s1;` menyalin `String` — yang terjadi adalah **move**, `s1` langsung tidak berlaku.
- Memakai variabel setelah di-move (E0382) lalu bingung kenapa `println!` juga disalahkan — sebenarnya `println!` hanya meminjam, masalahnya sudah terjadi di baris pemindahan sebelumnya.
- Memanggil `.clone()` di mana-mana "untuk jaga-jaga" — clone berat bikin program lambat; tunggu sampai kamu butuh dua salinan sungguhan.
- Lupa bahwa fungsi yang menerima `String` (bukan `&String`) akan **meng-drop** datanya di akhir fungsi — pemanggil kehilangan akses.
- Mengira tipe seperti `i32` perlu `.clone()` — tipe `Copy` menyalin dirinya sendiri, cukup pakai biasa.
- Menyimpan "sisa-sisa" nilai setelah scope ditutup dan berharap memorinya masih ada — scope selesai berarti data selesai.

---

## Rangkuman

- Rust **tanpa garbage collector**; kepemilikan memori dijamin **borrow checker saat kompilasi**.
- **Stack**: cepat, LIFO, ukuran tetap, otomatis bebas saat keluar scope. **Heap**: untuk data berukuran berubah, dialokasikan manual.
- `String` = metadata di stack + isi di heap → butuh aturan kepemilikan.
- **Tiga aturan ownership**: satu pemilik; kepemilikan bisa pindah (*move*); di-*drop* saat keluar scope.
- Setelah move, pemilik lama dipakai lagi → **error E0382**. Perbaikinya: jangan pakai lagi, `clone()`, atau kembalikan nilainya.
- Fungsi bisa **mengembalikan kepemilikan** lewat nilai kembali atau tuple.
- **`clone()`** = salinan penuh (termasuk heap), **`Copy`** = penyalinan otomatis khusus tipe yang seluruhnya di stack.

---

## Latihan

1. **Prediksi dulu, lalu buktikan.** Untuk kode `let a = String::from("x"); let b = a; println!("{a}");` — tulis pesan error apa yang muncul (sebutkan kode errornya), lalu perbaiki dengan dua cara berbeda: (i) memakai `clone()`, (ii) tanpa `clone()`. Estimasi: 8 menit.
2. **Hitung drop.** Buat program dengan dua variabel `String` di dalam satu blok `{ ... }` lalu satu lagi di luar. Tulis di mana saja `println!` masih boleh dipakai dan di mana muncul E0382. Estimasi: 7 menit.
3. **Kembalikan data.** Tulis fungsi `pisah(teks: String) -> (String, usize)` yang mengembalikan teks asli dan panjangnya, lalu cetak keduanya di `main` — pastikan teks masih bisa dipakai setelah fungsi dipanggil. Estimasi: 8 menit.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Ownership** | Aturan bahwa setiap nilai punya tepat satu pemilik. |
| **Stack** | Wilayah memori LIFO, cepat, untuk data berukuran tetap. |
| **Heap** | Wilayah memori alokasi manual untuk data berukuran berubah. |
| **Move** | Perpindahan kepemilikan; pemilik lama berhenti berlaku. |
| **Clone** | Salinan penuh yang diminta eksplisit, termasuk isi heap. |
| **Copy** | Tipe yang menyalin dirinya sendiri otomatis (khusus data stack). |
| **Drop** | Pelepasan nilai saat pemiliknya keluar scope. |
| **Scope** | Blok `{ ... }` tempat suatu variabel hidup dan mati. |
| **Garbage collector** | Pembersih memori otomatis saat runtime — tidak dipakai Rust. |
| **E0382** | Error "borrow of moved value": memakai nilai setelah dipindah. |

**Lanjut ke [Pelajaran 6 — References & Borrowing →](06-references-dan-borrowing.md)**
