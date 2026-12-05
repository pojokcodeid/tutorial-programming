# Pelajaran 15 — Lifetimes

> **Durasi:** ± 20 menit
> **Prasyarat:** Pelajaran 6 (references & borrowing), Pelajaran 14 (generics & traits)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan kenapa referensi punya *lifetime* dan apa yang dicegahnya (data *dangling*).
- Menulis anotasi lifetime `'a` pada fungsi dan membacanya sebagai **kontrak pemakaian**, bukan "tambahan umur".
- Menambahkan parameter lifetime pada struct yang menyimpan referensi (`struct Kutipan<'a>`).
- Menerapkan 3 **elision rules** untuk menentukan kapan anotasi bisa dilepas.
- Membedakan lifetime biasa dengan **`'static`** dan tahu kapan `Box<dyn Trait + 'static>` dipakai.
- Membaca error **E0106** (missing lifetime specifier) dan **E0621**, lalu memperbaikinya.

---

## Cerita pembuka: meminjam kunci rumah yang sedang dibongkar

Kamu meminjam kunci rumah teman. Kalau rumahnya **dibongkar** sebelum kamu sempat memakai kunci itu, kunci yang kamu pegang jadi tak berguna — lebih buruk, bisa menunjuk ke rumah orang lain yang tak sengaja. Inilah **referensi *dangling***.

Rust menyelesaikan masalah ini dengan **borrow checker** (Pelajaran 6): compiler menolak kode yang meminjam melebihi umur data. **Lifetime** adalah "versi bahasa" dari pengecekan itu: label yang menandai **seberapa lama** sebuah referensi masih boleh dipakai.

```rust
fn main() {
    let r;
    {
        let s = String::from("halo");
        r = &s;
    } // String `s` mati di sini
    println!("{}", r); // tapi `r` masih dipakai → DITOLAK compiler
}
```

```text
error[E0597]: `s` does not live long enough
 --> src/main.rs:5:13
  |
5 |         r = &s;
  |             ^^ borrowed value does not live long enough
6 |     } // String `s` mati di sini
  |     - `s` dropped here while still borrowed
7 |     println!("{}", r);
  |                   - borrow later used here
```

Error di atas **tanpa satu pun anotasi lifetime pun** — inilah kerjaan sehari-hari borrow checker. Anotasi lifetime muncul hanya saat **kamu** yang harus menjelaskan rencana pemakaian ke compiler.

---

## Anotasi `'a` pada fungsi

Masalah klasik: fungsi yang mengembalikan salah satu dari dua referensi input. Mana yang harus dipertahankan hidupnya? Compiler tidak bisa menebak.

```rust
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() {
        x
    } else {
        y
    }
}

fn main() {
    let hasil;
    {
        let s1 = String::from("rust itu seru");
        let s2 = String::from("rust");
        hasil = longest(&s1, &s2);
        println!("terpanjang: {}", hasil);
    }
    // println!("{}", hasil); // error[E0597]: `s1` does not live long enough
}
```

```text
terpanjang: rust itu seru
```

Cara membacanya:

- `'a` adalah **nama lifetime** (huruf apa pun boleh: `'x`, `'data`, `'kunci`).
- `x: &'a str` artinya: "referensi `x` hidup setidaknya selama `'a`".
- `-> &'a str` artinya: "hasil keluaran juga hidup selama `'a`".
- Karena `x` dan `y` **sama-sama** `'a`, hasilnya dijamin hidup **minimal seumur yang lebih pendek** di antara keduanya — compiler menyatukannya ke yang paling cepat mati.

### Anotasi ≠ memperpanjang umur

Ini kesalahan paling umum sepanjang mempelajari Rust:

> **Lifetime tidak menambah umur apa pun.** Anotasi hanya **mendeskripsikan** umur yang memang sudah ada, supaya compiler bisa memverifikasi. Kamu tidak bisa "menyelamatkan" data yang sudah mati dengan menulis `'a` — compiler tetap menolak.

Analoginya: menulis label "segar sampai 3 hari" di kemasan tidak membuat makanannya bertahan 3 hari. Label hanya **mendeskripsikan** kenyataan.

---

## Struct yang menyimpan referensi

Struct juga bisa berisi `&T`. Karena struct-nya sendiri bisa hidup lama, kamu **wajib** memberi tahu umur referensi di dalamnya:

```rust
struct Kutipan<'a> {
    teks: &'a str,
    penulis: &'a str,
}

fn main() {
    let penulis = String::from("Andrea Hirata");
    let teks = String::from("Hidup adalah perjalanan.");
    let kutipan = Kutipan {
        teks: &teks,
        penulis: &penulis,
    };
    println!("\"{}\" — {}", kutipan.teks, kutipan.penulis);
}
```

```text
"Hidup adalah perjalanan." — Andrea Hirata
```

`Kutipan<'a>` berarti: "struct ini hanya boleh dibuat dari referensi yang hidup selama `'a`". Tanpa `<'a>`, compiler tidak tahu umur `teks` → error **E0106** `expected lifetime parameter`.

---

## Elision rules — kapan anotasi bisa dilepas

Menulis `'a` di mana-mana melelahkan. Untuk fungsi biasa, Rust punya **elision rules**: kalau polanya cocok, compiler mengisi sendiri.

1. **Tiap parameter referensi mendapat lifetime sendiri** (yang tidak kamu tulis pun berlaku sebagai lifetime terpisah).
2. **Kalau ada tepat satu input lifetime**, semua output mengikutnya.
3. **Kalau ada `&self` atau `&mut self`** (metode), semua output mengikut lifetime `&self`.

Kalau setelah 3 aturan itu output masih **tidak jelas** → **error** (biasanya E0106). Saat itulah kamu menulis anotasi sendiri.

```rust
// Aturan 1 & 2: satu referensi input → output ikut (boleh tanpa anotasi)
fn ambil(s: &str) -> &str {
    s
}

struct Dokumen {
    isi: String,
}

impl Dokumen {
    // Aturan 3: ada &self → output ikut lifetime self
    fn kata_pertama(&self) -> &str {
        self.isi.split_whitespace().next().unwrap_or("")
    }
}

fn main() {
    let d = Dokumen {
        isi: String::from("rust cepat dan aman"),
    };
    println!("{}", ambil("halo dunia"));
    println!("{}", d.kata_pertama());
}
```

```text
halo dunia
rust
```

`longest` di Pelajaran ini **tidak lolos** aturan mana pun (dua input, bukan metode) — makanya anotasi `'a` ditulis manual di sana.

---

## `'static` — lifetime sepanjang program

Ada satu lifetime khusus: **`'static`** = "hidup selama program berjalan".

```rust
fn main() {
    let pesan: &'static str = "pesan ini hidup selamanya"; // string literal di binary
    let nama = String::from("rust");
    let pinjaman: &str = &nama; // hanya hidup selama `nama`

    println!("{} / {}", pesan, pinjaman);
}
```

```text
pesan ini hidup selamanya / rust
```

- **String literal** selalu `&'static str` — teksnya tertanam di binary.
- Data di heap (`String`, `Vec`) **bukan** `'static` kecuali kamu `Box::leak`-kan (di luar cakupan pelajaran ini).
- `Box<dyn Trait + 'static>` dipakai saat trait object **tidak meminjam** data apa pun — misalnya object yang akan dikirim ke thread (Pelajaran 21) atau disimpan lama. Singkatnya: `'static` di sini berarti "boleh hidup sepanjang program", bukan "wajib hidup selamanya".

---

## Latihan membaca error

### Kasus 1 — E0106: anotasi hilang

```rust
fn longest(x: &str, y: &str) -> &str {
    if x.len() > y.len() {
        x
    } else {
        y
    }
}
```

```text
error[E0106]: missing lifetime specifier
 --> src/main.rs:1:33
  |
1 | fn longest(x: &str, y: &str) -> &str {
  |               ----      ----        ^ expected named lifetime parameter
  |
help: consider introducing a named lifetime parameter
  |
1 | fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
  |               ++           ++              ++
```

**Membaca:** ada dua referensi input dan hasilnya memakai referensi juga → elision rules tidak bisa menebak → compiler minta nama lifetime. **Perbaikan:** tulis `'a` di ketiga tempat seperti saran compiler.

### Kasus 2 — E0621: anotasi dipasang di tempat yang salah

```rust
fn salah<'a>(x: &'a i32, y: &i32) -> &'a i32 {
    if x > y {
        x
    } else {
        y // hasil kadang datang dari `y`, padahal `y` tidak diberi 'a
    }
}
```

```text
error[E0621]: explicit lifetime required in the type of `y`
 --> src/main.rs:1:40
  |
1 | fn salah<'a>(x: &'a i32, y: &i32) -> &'a i32 {
  |                                    ------ returning this value requires that `y` is valid for `'a`
2 |     if x > y {
  |            - ...tapi `y` hanya hidup untuk periode yang lebih pendek
```

**Membaca:** fungsi berjanji hasilnya hidup `'a`, tapi kadang mengembalikan `y` yang lifetime-nya bebas (bisa lebih pendek). **Perbaikan:** samakan — beri `'a` pada `y` juga:

```rust
fn benar<'a>(x: &'a i32, y: &'a i32) -> &'a i32 {
    if x > y {
        x
    } else {
        y
    }
}
```

Atau ubah tubuhnya agar **hanya** mengembalikan `x`. Prinsipnya: **tanda tangan dan isi fungsi harus bercerita sama.**

---

## Kesalahan umum

- Mengira anotasi `'a` **menambah umur** data. Sebenarnya hanya mendeskripsikan umur yang sudah ada — data mati tetap ditolak.
- Menulis `'a` di semua fungsi padahal elision rules sudah menyelesaikan. Anotasi hanya untuk kasus ambigu (≥2 referensi input, bukan metode).
- Membuat struct dengan field referensi tapi lupa parameter lifetime-nya → **E0106** `expected lifetime parameter`.
- Mengembalikan referensi ke variabel lokal → error "does not live long enough" (E0597) atau "cannot return value referencing function parameter" (E0515) — anotasi tidak bisa menolong.
- Memberi `'a` hanya pada satu parameter padahal hasil bisa berasal dari keduanya → **E0621**, perbaiki dengan menyamakan lifetime.
- Menganggap `'static` berarti "data harus di-hardcode" — yang dimaksud hanya "boleh hidup selama program".

---

## Rangkuman

- **Lifetime** = label umur referensi; dicegah oleh borrow checker agar tidak ada *dangling reference*.
- Anotasi `'a` adalah **kontrak pemakaian**, bukan cara memperpanjang umur data.
- Struct dengan field referensi butuh parameter: `struct Kutipan<'a> { teks: &'a str }`.
- **Elision rules**: (1) tiap input punya lifetime, (2) satu input → output ikut, (3) ada `&self` → output ikut `self`; kalau masih bingung → error.
- **`'static`** = hidup sepanjang program; string literal adalah `&'static str`.
- E0106 = anotasi hilang; E0621 = anotasi tidak cocok dengan isi fungsi. Keduanya diperbaiki dengan menyamakan tanda tangan dan kenyataan data.

---

## Latihan

1. Tanpa menjalankan compiler, tentukan fungsi mana yang **lolos elision** dan mana yang minta anotasi: `fn a(s: &str) -> usize`, `fn b(x: &str, y: &str) -> &str`, `fn c(s: &str) -> &str`, metode `fn d(&self) -> &str` (di dalam `impl`), dan `fn e<'a>(x: &'a str, y: &str) -> &'a str`. Lalu buktikan dengan `cargo build`.
2. Tulis struct `Entri<'a>` dengan field `kunci: &'a str` dan `nilai: &'a str`, lengkapi `impl` dengan metode `fn tampilkan(&self)` yang mencetak `kunci = nilai`, dan pakai di `main`.
3. Perbaiki kode ini (E0106) — jelaskan kenapa fix-mu benar: `fn terpanjang(a: &str, b: &str) -> &str { if a.len() > b.len() { a } else { b } }`.

---

## Istilah baru

| Istilah | Arti singkat |
|---|---|
| **Lifetime** | Interval umur sebuah referensi, dicegah agar tidak melebihi data yang dipinjam. |
| **Anotasi `'a`** | Label di tanda tangan yang mengikat umur input dan output. |
| **Elision rules** | 3 aturan otomatis supaya anotasi sering tidak perlu ditulis. |
| **`'static`** | Lifetime sepanjang program berjalan; literal string selalu `'static`. |
| **Borrow checker** | Bagian compiler yang memverifikasi aturan pinjaman & umur data. |
| **Dangling reference** | Referensi ke data yang sudah dibuang — selalu dicegah Rust. |
| **Kontrak tanda tangan** | Janji umur pada signature yang harus cocok dengan isi fungsi. |

**Lanjut ke [Pelajaran 16 — Testing →](16-testing.md)**
