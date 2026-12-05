# Pelajaran 13 — Standard Collections

> **Durasi:** ± 20 menit
> **Prasyarat:** Pelajaran 12 (modul & error handling), paham `&` vs `&mut`, `Option<T>`, dan dasar `String`/`&str` dari Pelajaran 7

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Membuat dan memodifikasi `Vec<T>`: `push`, `pop`, `insert`, `remove`.
- Memilih antara indeks `v[i]` (langsung, bisa panik) dan `v.get(i)` (aman, menghasilkan `Option<&T>`).
- Menjelaskan `String` sebagai pembungkus `Vec<u8>` dan memakai `push_str`, `+`, `format!`, `as_str`, serta slice.
- Memakai `HashMap<K, V>`: `insert`, `get`, `entry().or_insert()`, `contains_key`, dan iterasi pasangan kunci-nilai.
- Menjelaskan syarat kunci `HashMap` (`Hash + Eq`) dan kenapa tidak ada indeks `[]` yang aman.
- Menerapkan aturan borrowing saat mengubah koleksi di tengah iterasi.

---

## Cerita pembuka: laci, gudang berlabel, dan papan nama

Bayangkan kamu punya tiga wadah di kantor:

- **Laci berurutan** — kamu ambil berdasarkan nomor urut: "laci ke-3". Inilah `Vec<T>`: data berurutan, ada indeks.
- **Gudang berlabel** — setiap barang punya label unik: "kardus `garam`". Urutan tidak penting, yang penting labelnya cocok. Inilah `HashMap<K, V>`.
- **Papan nama yang bisa ditambah hurufnya** — teks yang bisa kamu tulis, hapus, dan gabung. Inilah `String`.

Rust tidak punya `list`, `dict`, atau `array` dinamis seperti Python/JavaScript. Sebagai gantinya kamu memilih **koleksi standar** dari `std::collections` — dan pilihan yang tepat membuat kode lebih cepat sekaligus lebih aman dari bug.

---

## `Vec<T>` — daftar yang bisa tumbuh

`Vec<T>` (dibaca "vek") adalah daftar elemen bertipe sama yang disimpan di *heap* dan panjangnya bisa berubah.

```rust
fn main() {
    let mut kosong: Vec<i32> = Vec::new(); // kosong, tipenya harus ditulis manual
    let mut angka = vec![10, 20, 30];       // makro vec![], tipe disimpulkan

    kosong.push(1);
    kosong.push(2);
    angka.push(40);            // tambah di akhir
    angka.insert(0, 5);        // sisipkan di indeks 0 (elemen lain bergeser)
    let terakhir = angka.pop(); // hapus & ambil elemen terakhir -> Option<i32>

    println!("kosong = {:?}", kosong);
    println!("angka  = {:?}", angka);
    println!("pop    = {:?}", terakhir);
}
```

```text
kosong = [1, 2]
angka  = [5, 10, 20, 30]
pop    = Some(40)
```

Pakai `Vec::new()` saat kamu akan mengisi lewat `push` bertahap, dan `vec![...]` saat elemennya sudah jelas sejak awal. Nanti kamu juga sering memakai `v.remove(i)` (hapus di indeks → `T`), `v.len()` (jumlah elemen), dan `v.iter()` untuk meminjam saat iterasi.

| Metode | Contoh | Catatan |
|---|---|---|
| `push` | `v.push(x)` | tambah di akhir |
| `pop` | `v.pop()` | hapus akhir → `Option<T>` (`None` kalau kosong) |
| `insert` | `v.insert(0, x)` | sisipkan di indeks, geser elemen lain |

Ada dua cara mengakses elemen: indeks langsung (`v[0]`) atau `v.get(i)` yang selalu aman:

```rust
fn main() {
    let v = vec![10, 20, 30];

    println!("pertama = {}", v[0]); // aman karena indeks 0 pasti ada

    match v.get(99) {
        Some(nilai) => println!("ada: {}", nilai),
        None => println!("indeks 99 tidak ada"),
    }

    for (i, item) in v.iter().enumerate() {
        println!("v[{}] = {}", i, item);
    }
}
```

```text
pertama = 10
indeks 99 tidak ada
v[0] = 10
v[1] = 20
v[2] = 30
```

Kalau kamu memaksa `v[99]`, program **panik**: `index out of bounds: the len is 3 but the index is 99`.

Aturan praktis: **data datang dari luar (file, input user, API) → pakai `get`**. Data yang kamu kontrol sendiri dan indeksnya sudah terbukti benar → indeks biasa boleh.

---

## `String` lebih dalam

`String` pada dasarnya adalah **`Vec<u8>` yang dijamin isinya UTF-8 valid**. Karena itu:

- `s.len()` menghitung **byte**, bukan karakter (`"á".len()` = 2).
- Kamu tidak bisa sembarangan `s[0..2]` — harus di batas karakter UTF-8.

```rust
fn main() {
    let mut s = String::from("halo");
    s.push_str(", dunia"); // tambah &str
    s.push('!');           // tambah satu char

    let s2 = String::from("rust");
    let s3 = s + &s2; // `+` MEMINDAHKAN s — sesudah ini s tidak boleh dipakai
    // println!("{}", s);   // error[E0382]: borrow of moved value: `s`

    let s4 = format!("{} + {}", s3, s2); // format! hanya meminjam, s3 & s2 aman
    println!("{}", s4);
    println!("panjang byte = {}", s3.len());
    println!("slice = {:?}", &s3[..]);
    println!("as_str = {}", s3.as_str());
}
```

```text
rust + rust
panjang byte = 4
slice = "rust"
as_str = rust
```

`s1 + &s2` memindahkan `s1` ke `s4` (cocok untuk "gabung sekali"), sedangkan `format!("{} {}", a, b)` tidak memindahkan apa pun (cocok untuk banyak gabungan).

Kembalikan `&str` dari fungsimu, bukan `String`, kecuali fungsi itu memang membuat teks baru. Cara menukarnya: `s.as_str()` eksplisit, atau cukup tulis `&s` karena `&String` otomatis diubah jadi `&str` (*deref coercion*). Dengan begitu fungsimu bisa dipakai untuk data `String` maupun literal.

---

## `HashMap<K, V>` — gudang berlabel

`HashMap` menyimpan pasangan **kunci → nilai**. Pencarian kunci rata-rata O(1), jauh lebih cepat daripada menelusuri `Vec`.

```rust
use std::collections::HashMap;

fn main() {
    let mut skor: HashMap<String, u32> = HashMap::new();
    skor.insert(String::from("andi"), 90);
    skor.insert(String::from("budi"), 85);
    skor.insert(String::from("andi"), 95); // kunci sama → nilai lama DIGANTI

    println!("andi = {:?}", skor.get("andi")); // get -> Option<&u32>, nilainya 95

    println!("ada cici? {}", skor.contains_key("cici"));

    for (kunci, nilai) in &skor {
        println!("{} -> {}", kunci, nilai);
    }
}
```

```text
andi = Some(95)
ada cici? false
andi -> 95
budi -> 85
```

> ⚠️ Urutan iterasi `HashMap` **tidak dijamin** dan bisa berbeda tiap kali program dijalankan. Jangan pernah mengandalkannya untuk output yang harus konsisten.

### Entry API: cara idiomatik menghitung

Tanpa `entry`, kamu akan menulis `if` panjang. Dengan `entry().or_insert()`, kalimatnya jadi satu baris:

```rust
use std::collections::HashMap;

fn main() {
    let teks = "rus itu seru rus cepat rus";
    let mut hitung: HashMap<&str, u32> = HashMap::new();

    for kata in teks.split_whitespace() {
        let jumlah = hitung.entry(kata).or_insert(0); // ada? pakai. tidak ada? sisipkan 0
        *jumlah += 1; // or_insert menghasilkan &mut V, jadi di-deref
    }

    println!("{:?}", hitung);
}
```

```text
{"rus": 3, "itu": 1, "seru": 1, "cepat": 1}
```

`or_insert` mengembalikan `&mut V`, itulah kenapa hasilnya di-`*` dulu sebelum ditambah. Pola "hitung frekuensi kata" ini sangat sering muncul di soal dan wawancara — dan urutan hasilnya bisa berbeda tiap kali program dijalankan.

### Syarat kunci: `Hash + Eq`

Kunci harus bisa **di-hash** (untuk mencari cepat) dan **dibandingkan kesamaannya** (untuk tahu ketemu atau tidak). Karena itu tipe seperti `i32`, `String`, dan `&str` boleh, sedangkan `f64` tidak (NaN tidak sama dengan dirinya sendiri).

Dua hal penting lain:

- **Tidak ada indeks aman**: `skor["andi"]` akan **panik** kalau kunci tidak ada. Selalu pakai `get` → `Option<&V>`.
- **Satu kunci, satu nilai**: `insert` dengan kunci yang sama menimpa nilai lama.

### Kapan `Vec` dan kapan `HashMap`?

| Pertanyaan | Pilih | Alasan |
|---|---|---|
| Urutan penting, akses per nomor? | `Vec` | indeks O(1), data berurutan |
| "Semua yang kuncinya X"? | `HashMap` | lookup rata-rata O(1) |
| Sering tambah/hapus di akhir? | `Vec` | `push`/`pop` sangat murah |
| Kunci tidak boleh duplikat? | `HashMap` | kunci unik secara alami |
| Data kecil (<10) dan jarang dicari? | `Vec` | iterasi `Vec` lebih cepat, HashMap ada biaya hash |

---

## Aturan emas borrowing di koleksi

Aturan dari Pelajaran 6 tetap berlaku: **satu `&mut` ATAU banyak `&`, bukan keduanya bersamaan.**

```rust
fn main() {
    let mut daftar = vec!["satu", "dua"];
    let tambahan = vec!["tiga", "empat"];

    // 1) Saat iterasi: cukup meminjam, jangan modifikasi
    for item in &daftar {
        println!("{}", item);
    }

    // 2) Setelah iterasi SELESAI, baru boleh memodifikasi
    for item in tambahan {
        daftar.push(item);
    }

    println!("akhir: {:?}", daftar);
}
```

```text
satu
dua
akhir: ["satu", "dua", "tiga", "empat"]
```

Kalau kamu memaksa `push` di dalam `for ... in &daftar`, compiler menolak:

```text
error[E0502]: cannot borrow `daftar` as mutable because it is also borrowed as immutable
 --> src/main.rs:6:13
  |
5 |     for item in &daftar {
  |                ------ immutable borrow occurs here
6 |         daftar.push(item);
  |         ^^^^^^ mutable borrow occurs here
```

Siasat yang sah kalau memang harus mengubah saat iterasi: pakai loop indeks — `for i in 0..daftar.len() { daftar[i] *= 10; }` — karena `0..daftar.len()` dievaluasi sekali di awal, `daftar` bebas dimodifikasi di dalam loop. Hasilnya `[10, 20, 30]`.

---

## Kesalahan umum

- Langsung `v[i]` untuk data dari luar (input user, file) → panik `index out of bounds`. Pakai `get()` yang menghasilkan `Option<&T>`.
- Mengira `+` pada `String` tidak berbahaya — `s1 + &s2` **memindahkan** `s1`. Untuk banyak perakitan pakai `format!`.
- `for x in &v { v.push(...) }` → error **E0502**. Kumpulkan dulu perubahan, ubah setelah loop, atau pakai loop indeks.
- Mengandalkan urutan iterasi `HashMap` — urutannya tidak dijamin dan bisa berubah tiap run.
- Menyimpan data referensi di `HashMap<&str, ...>` padahal sumbernya `String` lokal yang sudah dipakai/dibuang → data jadi *dangling*. Simpan `String` milik sendiri, atau pastikan hidupnya cukup lama.
- Memilih `Vec` + penelusuran linear saat data sudah besar — cari dengan kunci = `HashMap`.

---

## Rangkuman

- `Vec<T>` = daftar berurutan; buat dengan `Vec::new()` atau `vec![]`.
- `v[i]` bisa panik; `v.get(i)` aman dan menghasilkan `Option<&T>`.
- `String` = `Vec<u8>` ber-UTF-8; `push_str` menambah, `+` memindahkan, `format!` hanya meminjam.
- `HashMap<K, V>` memakai `insert`, `get` → `Option<&V>`, dan `entry().or_insert()` untuk hitungan.
- Kunci `HashMap` wajib `Hash + Eq`; tidak ada indeks aman — selalu `get`.
- Iterasi = meminjam. Mau mengubah koleksi? Lakukan setelah loop selesai.

---

## Latihan

1. Buat `Vec<f64>` berisi 5 suhu, hitung **rata-ratanya** dengan iterasi `&v` (tanpa indeks), lalu cetak nilai tertinggi dengan `v.iter().fold(...)` atau loop biasa. Hapus elemen terakhir dengan `pop` dan cetak hasilnya.
2. Tulis program hitung **frekuensi huruf** dari string `"rust itu seru"` ke `HashMap<char, u32>` memakai `entry().or_insert()`. Cetak seluruh pasangan huruf → jumlah.
3. Buat `HashMap<&str, u32>` berisi 3 kategori nilaimu. Tampilkan nilai kunci `"makan"` **tanpa `unwrap()`** — kalau tidak ada, cetak `"belum ada nilai"`. Bandingkan: apa yang terjadi kalau kamu pakai `skor["makan"]` langsung?

---

## Istilah baru

| Istilah | Arti singkat |
|---|---|
| **`Vec<T>`** | Daftar dinamis bertipe sama, berurutan, berbasis indeks. |
| **`String`** | Teks yang dimiliki & bisa diubah, dibangun di atas `Vec<u8>` UTF-8. |
| **`&str`** | Slice teks yang dipinjam, tidak dimiliki. |
| **`HashMap<K, V>`** | Koleksi pasangan kunci → nilai dengan pencarian cepat. |
| **Entry API** | `entry(kunci).or_insert(v)` — ambil atau sisipkan dalam satu langkah. |
| **`Hash` + `Eq`** | Dua trait syarat kunci `HashMap`: bisa di-hash dan bisa dibandingkan. |
| **Deref coercion** | Periwa `&String` otomatis diubah jadi `&str` saat memanggil fungsi. |
| **Borrow checker** | Pemeriksa compiler yang menolak pinjaman yang saling bentrok. |

**Lanjut ke [Pelajaran 14 — Generics & Traits →](14-generics-dan-traits.md)**
