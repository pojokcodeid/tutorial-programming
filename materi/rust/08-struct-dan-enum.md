# Pelajaran 8 — Struct & Enum

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 3 (fungsi & kontrol alur), Pelajaran 5–7 (ownership, borrowing, slice)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Mendefinisikan dan menginstansiasi `struct`, termasuk field init shorthand dan struct update syntax `..`.
- Membedakan struct biasa, *tuple struct*, dan *unit struct*, serta field `pub` vs privat.
- Menulis method dengan `&self`, `&mut self`, `self`, dan associated function di blok `impl`.
- Mendefinisikan `enum` yang menyimpan data dan menjelaskan keunggulannya dibanding switch.
- Memakai `Option<T>` sebagai pengganti `null` dan mengenal bentuk dasar `Result<T, E>`.
- Memodelkan data domain nyata (bentuk geometri / jenis pesan) dengan struct + enum.

---

## Cerita pembuka: struk belanja

Bayangkan belanja tanpa struk: semua nilai diingat sebagai angka-angka telanjang — `12000`, `3`, `true`. Lalu kamu bingung, *angka mana yang harga, mana yang status?* **Struct adalah struknya**: setiap nilai diberi nama field. **Enum adalah kartu identitas**: satu nama (`Status`), isinya salah satu kemungkinan (`Antre`, `Berjalan`, `Selesai`) — dan tiap kemungkinan boleh membawa data tambahan.

---

## Struct: mengelompokkan data dengan nama

```rust
#[derive(Debug)] // meminta compiler membuatkan pencetak Debug (detail di Pelajaran 14)
struct Tugas {
    id: u32,
    judul: String,
    selesai: bool,
}

fn main() {
    // Cara eksplisit: sebutkan setiap field
    let t1 = Tugas { id: 1, judul: String::from("Belajar struct"), selesai: false };

    // Field init shorthand: nama variabel sama dengan nama field, cukup `judul`
    let judul = String::from("Belajar enum");
    let t2 = Tugas { id: 2, judul, selesai: false };

    println!("{t1:?}");
    println!("{t2:?}");
}
```

Keluaran:

```text
Tugas { id: 1, judul: "Belajar struct", selesai: false }
Tugas { id: 2, judul: "Belajar enum", selesai: false }
```

### Struct update syntax `..`

Ketika hanya beda sedikit dari nilai lama, salin sisanya dengan `..`:

```rust
let t3 = Tugas { selesai: true, ..t2 };
println!("{t3:?}");
// Keluaran: Tugas { id: 2, judul: "Belajar enum", selesai: true }
```

Field yang tidak kamu sebut (`id`, `judul`) diambil dari `t2`. Karena `judul` bertipe `String` (bukan `Copy`), ia **dipindah** dari `t2` — setelah ini `t2` tidak boleh dipakai lagi sebagai keseluruhan (aturan ownership, Pelajaran 5).

Kalau lupa satu field, compiler tidak pernah mengisi sisanya diam-diam:

```text
error[E0063]: missing field `selesai` in initializer of `Tugas`
 --> src/main.rs:16:14
  |
16 |     let t4 = Tugas { id: 4, judul: String::from("Lupa") };
  |              ^^^^^^ missing `selesai`
```

### Tuple struct & unit struct

```rust
struct Titik(f64, f64); // tuple struct — akses dengan .0, .1
struct Kosong;           // unit struct — tidak menyimpan data apa pun

fn main() {
    let pusat = Titik(0.0, 0.0);
    let _marka = Kosong;
    println!("({}, {})", pusat.0, pusat.1);
}
// Keluaran: (0, 0)
```

Tuple struct cocok untuk nilai kecil yang urutannya jelas (koordinat, RGB). Unit struct dipakai sebagai penanda kosong.

### Field privat vs `pub`

Secara default **semua field privat**: hanya bisa diakses dari dalam modul yang sama.

```rust
pub struct Akun {
    pub nama: String, // siapa pun boleh baca/tulis
    saldo: i64,       // hanya modul ini yang boleh menyentuh
}
```

Mencoba membaca `akun.saldo` dari modul lain menghasilkan error **E0616: field `saldo` of struct `Akun` is private**. Aturannya sederhana: `pub` = terbuka, tanpa `pub` = tertutup. Detail antar-modul menanti di Pelajaran 11.

---

## Method & associated function di blok `impl`

`impl` (implementation) adalah tempat kamu memberi **perilaku** pada struct.

```rust
#[derive(Debug)]
struct Tugas { id: u32, judul: String, selesai: bool }

impl Tugas {
    // Associated function: TIDAK punya self, dipanggil dengan `::`
    // (contoh dari std: String::new(), Vec::new())
    fn baru(id: u32, judul: &str) -> Tugas {
        Tugas { id, judul: judul.to_string(), selesai: false }
    }

    fn ringkasan(&self) -> String { // &self: meminjam, tidak mengubah
        format!("#{} {} — {}", self.id, self.judul, if self.selesai { "selesai" } else { "belum" })
    }

    fn tandai_selesai(&mut self) { // &mut self: meminjam mutable
        self.selesai = true;
    }

    fn laporan(self) -> String { // self: memakai (menghabiskan) nilai
        format!("#{} {} diproses", self.id, self.judul)
    }
}

fn main() {
    let mut tugas = Tugas::baru(1, "Belajar method"); // `::` untuk associated function
    println!("{}", tugas.ringkasan());

    tugas.tandai_selesai(); // butuh `mut` karena &mut self
    println!("{}", tugas.ringkasan());

    let laporan = tugas.laporan(); // tugas ikut "dipindah" ke dalam metode
    println!("{laporan}");
}
```

Keluaran:

```text
#1 Belajar method — belum
#1 Belajar method — selesai
#1 Belajar method diproses
```

| Ditulis | Arti | Cocok untuk |
|---------|------|-------------|
| `&self` | meminjam immutable | membaca/menghitung, nilai tetap milik pemilik |
| `&mut self` | meminjam mutable | mengubah isi |
| `self` | memakai nilai (move) | mengonversi/menghabiskan nilai |

Karena `laporan(self)` menghabiskan `tugas`, baris `println!("{tugas:?}")` setelahnya gagal dengan **E0382: borrow of moved value: `tugas`**.

Satu tipe boleh punya **beberapa blok `impl`** — berguna saat kode dipecah, misalnya blok kedua untuk menampung `fn cetak(&self)` atau untuk fitur opsional.

---

## Enum: satu nama, banyak kemungkinan

`enum` (dari *enumeration*) mendefinisikan varian-varian yang sah. Kelebihannya: **tiap varian boleh menyimpan data dengan tipe dan jumlah berbeda-beda.**

```rust
#[derive(Debug)]
enum Pesan {
    Teks(String),
    Gambar { url: String, lebar: u32 },
    PanggilanMasuk(String),
    Sistem, // varian tanpa data
}

fn main() {
    let kotak_masuk = [
        Pesan::Teks(String::from("Halo!")),
        Pesan::Gambar { url: String::from("foto.png"), lebar: 800 },
        Pesan::PanggilanMasuk(String::from("Budi")),
        Pesan::Sistem,
    ];
    for p in kotak_masuk {
        println!("{p:?}");
    }
}
```

Keluaran:

```text
Teks("Halo!")
Gambar { url: "foto.png", lebar: 800 }
PanggilanMasuk("Budi")
Sistem
```

### Contoh domain: bentuk geometri

```rust
#[derive(Debug)]
enum Bentuk {
    Lingkaran(f64),           // isi: radius
    Persegi(f64),             // isi: sisi
    PersegiPanjang(f64, f64), // isi: panjang, lebar
}

fn main() {
    println!("{:?}", Bentuk::Lingkaran(5.0));
    println!("{:?}", Bentuk::PersegiPanjang(3.0, 4.0));
    // Mengambil isi tiap varian memakai `match` → Pelajaran 9.
}
// Keluaran:
// Lingkaran(5.0)
// PersegiPanjang(3.0, 4.0)
```

### Kenapa enum lebih kuat dari "switch"

| Switch di bahasa lain | `enum` + Rust |
|----------------------|---------------|
| Kasus berupa angka/string, mudah salah ketik | Varian ditulis `Bentuk::Lingkaran`, dicek compiler |
| Case bisa lupa ditutup tanpa error | Wajib ekshaustif (E0004, Pelajaran 9) |
| Value tiap case sering seragam | Tiap varian boleh beda tipe & jumlah data |
| Tipe "terbuka", nilai apa pun boleh masuk | Tipe "tertutup": hanya varian yang sudah didefinisikan |

---

## `Option<T>`: pengganti `null`

Rust **tidak punya `null`**. Untuk "mungkin ada, mungkin tidak" ada `Option<T>`: varian `Some(isi)` atau `None`. Ini enum bawaan std.

```rust
fn cari_tugas(id: u32) -> Option<String> {
    if id == 1 { Some(String::from("Belajar Rust")) } else { None }
}

fn main() {
    let ada = cari_tugas(1);
    println!("ditemukan? {} — isi: {ada:?}", ada.is_some());
    let hilang = cari_tugas(99);
    println!("ditemukan? {}", hilang.is_some());
}
// Keluaran:
// ditemukan? true — isi: Some("Belajar Rust")
// ditemukan? false
```

Poin penting: tipenya eksplisit `Option<String>` — **tidak ada generic mistis**, tidak ada `String` yang "mungkin null"; `None` punya tipe yang sama dengan `Some`. Cara membacanya (`match`, `if let`) → Pelajaran 9; `unwrap()` yang panic saat `None` → Pelajaran 10.

## `Result<T, E>`: "berhasil atau gagal" (singkat)

Bentuk kedua dari enum bawaan: `Ok(isi_sukses)` atau `Err(pesan_gagal)` — fondasi error handling Rust, dibahas tuntas di Pelajaran 10.

```rust
fn bagi(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 { Err(String::from("pembagian dengan nol")) } else { Ok(a / b) }
}

fn main() {
    println!("{:?}", bagi(10, 2)); // Ok(5)
    println!("{:?}", bagi(10, 0)); // Err("pembagian dengan nol")
}
```

---

## Kesalahan umum

- Memanggil associated function dengan `.` alih-alih `::` — `t.baru(...)` gagal; yang benar `Tugas::baru(...)` (error E0599: *no method named*).
- Lupa `let mut` saat memanggil method `&mut self` — error E0596: *cannot borrow ... as mutable, as it is not declared as mutable*.
- Mengisi sedikit saja lalu mengharap sisanya terisi otomatis — compiler selalu minta **semua** field (E0063).
- Mengekspos terlalu sedikit: lupa `pub` pada field yang dibutuhkan modul lain (E0616), atau sebaliknya membuka semua field padahal seharusnya dijaga lewat method.
- Meng-`derive(Copy)` pada struct berisi `String` — gagal karena `String` bukan `Copy` (E0277: *the trait bound `String: Copy` is not satisfied*).
- Menganggap enum cuma "kumpulan konstanta" — justru kekuatannya menyimpan data berbeda per varian.

---

## Rangkuman

- **Struct** = data bernama (field); **method** diberi di blok `impl`.
- `&self` membaca, `&mut self` mengubah, `self` menghabiskan; **associated function** tanpa `self` dan dipanggil dengan `::`.
- Struct update syntax `..` menyalin sisa field; field non-`Copy` akan **dipindah**.
- Field **privat secara default**; `pub` membukanya.
- **Enum** = tipe tertutup dengan beberapa varian, tiap varian boleh membawa data sendiri — lebih kuat dan lebih aman daripada switch.
- **`Option<T>`** menggantikan `null`, **`Result<T, E>`** menggantikan exception; keduanya enum bawaan Rust.

---

## Latihan

1. **(± 10 menit)** Buat struct `Mahasiswa { nim: u32, nama: String, ipk: f64 }` plus associated function `baru` dan dua method: `perkenalan(&self)` mengembalikan `String`, dan `set_ipk(&mut self, ipk: f64)`. Cetak hasilnya dari `main`.
2. **(± 8 menit)** Buat enum `MetodeBayar` dengan varian `Tunai`, `Kartu(String)`, dan `Transfer { rekening: String, bank: String }`. Instansiasi ketiganya, simpan dalam satu array, cetak dengan `{:?}`.
3. **(± 7 menit)** Tulis `fn cek_login(username: &str) -> Option<String>` yang mengembalikan `Some("token-rahasia")` untuk `"admin"`, selain itu `None`. Cetak `is_some()` untuk dua username, lalu jelaskan kenapa ini lebih aman daripada `String` yang bisa `null`.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Struct** | Tipe data yang mengelompokkan field bernama. |
| **Field** | Satu data di dalam struct, punya nama dan tipe. |
| **Method** | Fungsi milik tipe, dipanggil dengan `.` dan punya `self`. |
| **Associated function** | Fungsi di `impl` tanpa `self`, dipanggil dengan `::`. |
| **Enum** | Tipe tertutup yang terdiri dari beberapa varian. |
| **Varian / payload** | Salah satu kemungkinan enum; data di dalamnya disebut payload. |
| **`Option<T>`** | Enum bawaan `Some(T)`/`None`, pengganti `null`. |
| **`Result<T, E>`** | Enum bawaan `Ok(T)`/`Err(E)` untuk sukses atau gagal. |
| **Visibility (`pub`)** | Penanda bahwa item boleh diakses dari modul lain. |

**Lanjut ke [Pelajaran 9 — Pattern Matching →](09-pattern-matching.md)**
