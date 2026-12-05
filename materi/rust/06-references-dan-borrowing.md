# Pelajaran 6 — References & Borrowing

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 5 (ownership, move, clone, drop)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan perbedaan **`&T`** (pinjaman immutable) dan **`&mut T`** (pinjaman mutable).
- Menyebutkan aturan *borrow checker*: **banyak `&` ATAU satu `&mut`, tidak campur**.
- Menulis fungsi yang meminjam data (`hitung_panjang(s: &String)`) dan memilih idiom `&str`.
- Membaca error **E0499** dan **E0502** sampai bisa memperbaikinya.
- Mendefinisikan **data race** dan menjelaskan kenapa Rust bisa mencegahnya **saat kompilasi**.
- Menjelaskan **dangling reference** dan kenapa Rust menolaknya (E0515).

---

## Masalahnya: pindah kepemilikan atau tidak?

Pelajaran 5 membahas bahwa meneruskan `String` ke fungsi berarti **memindahkan kepemilikan**:

```rust
fn hitung_panjang(s: String) -> usize {
    s.len()
} // s ikut di-drop di sini

fn main() {
    let s = String::from("halo dunia");
    let n = hitung_panjang(s); // s pindah ke fungsi
    println!("panjang: {n}");
    // println!("{s}"); // kalau diaktifkan -> error E0382
}
```

Padahal kamu cuma mau **membaca** teksnya — tidak ada niat mengubah atau menyimpan. Memindahkan kepemilikan untuk sekadar membaca itu terlalu mahal dan merepotkan.

Solusinya: **pinjam** (*borrow*). Pemiliknya tetap di tempat; fungsi hanya memegang "kartu akses" sementara.

---

## Referensi immutable: `&T`

Tanda `&` berarti **referensi** (pinjaman) — kamu memberi orang lain *alamat* datanya, bukan datanya sendiri.

```rust
fn hitung_panjang(s: &String) -> usize {
    s.len() // boleh membaca, tidak boleh mengubah
}

fn main() {
    let s = String::from("halo dunia");
    let n = hitung_panjang(&s); // &s = pinjam, s tetap milik kita
    let r1 = &s; // boleh banyak sekaligus...
    let r2 = &s; // ...karena semua hanya membaca
    println!("{n} | {r1} | {r2}");
    println!("{s}"); // s masih hidup dan sah!
}
```

Aturan pertama: **sebanyak mungkin `&T` boleh hidup bersamaan.** Semua hanya pembaca, tidak ada yang bisa mengubah data, jadi tidak ada konflik.

## Referensi mutable: `&mut T`

Kalau fungsi memang harus **mengubah** datanya, pinjamannya jadi `&mut`:

```rust
fn tambah_tanda(s: &mut String) {
    s.push_str("!");
}

fn main() {
    let mut s = String::from("halo");
    tambah_tanda(&mut s); // pinjam mutabel, bukan dipindah
    println!("{s}"); // halo!
    println!("{s}"); // s tetap di sini — kepemilikan tidak berpindah
}
```

> Catatan: untuk meminjam secara mutable, variabel pemiliknya harus dideklarasikan `let mut`. Kalau tidak, error E0596: "cannot borrow `s` as mutable, as it is not declared as mutable".

---

## Aturan borrow checker, dirangkum

Cukup **dua aturan emas** — semua error borrowing berasal dari sini:

1. **Bisa banyak pinjaman immutable (`&T`) *atau* tepat satu pinjaman mutable (`&mut T`) pada satu waktu — tidak boleh campur.** (1 mut XOR banyak immut)
2. **Referensi harus selalu valid** — tidak boleh ada yang menunjuk data yang sudah keluar scope (*dangling*).

```text
Banyak pembaca:    &s    &s    &s    &s     ✅ boleh
Satu penulis:             &mut s           ✅ boleh (sendirian)
Campur:            &s          &mut s      ❌ ditolak compiler
Dua penulis:            &mut s  &mut s     ❌ ditolak compiler
```

---

## Contoh nyata: `hitung_panjang(s: &String)`

```rust
fn hitung_panjang(s: &String) -> usize {
    s.len()
}

fn main() {
    let s = String::from("rust itu seru");
    let n = hitung_panjang(&s);
    println!("{n} karakter — teks asli masih '{s}'");
}
```

### Lalu kenapa idiom yang dipakai `&str`, bukan `&String`?

`&String` selalu terikat pada tipe `String` tertentu. `&str` jauh lebih luas: literal `"halo"` *sudah* `&str`, dan `&String` otomatis bisa dikoersi jadi `&str`. Jadi fungsi berikut menerima **keduanya** tanpa ragu:

```rust
fn tampilkan(pesan: &str) {
    println!("{pesan}");
}

fn main() {
    let dimiliki = String::from("dari String");
    let literal = "dari literal";
    tampilkan(&dimiliki); // &String -> &str (deref coercion)
    tampilkan(literal);   // literal memang &str sejak awal
}
```

> **Aturan praktis:** kalau fungsi hanya *membaca* teks, terima `&str`. Kalau butuh mengubah isi, terima `&mut String`. Pembahasan `&str` lebih lengkap di Pelajaran 7.

---

## Error E0499: dua pinjaman mutable sekaligus

```rust
fn main() {
    let mut s = String::from("hello");
    let r1 = &mut s;
    let r2 = &mut s;
    println!("{r1} {r2}");
}
```

```text
error[E0499]: cannot borrow `s` as mutable more than once at a time
 --> src/main.rs:4:14
  |
3 |     let r1 = &mut s;
  |                  - first mutable borrow occurs here
4 |     let r2 = &mut s;
  |              ^^^^^^ second mutable borrow occurs here
5 |     println!("{r1} {r2}");
  |               --- first borrow later used here
```

Artinya: *"`s` dipinjam mutable dua kali pada saat yang bersamaan."* Kenapa dilarang? Kalau `r1` dan `r2` sama-sama menulis, perubahan siapa yang menang? Tidak ada jawaban yang benar — itu resep bug.

**Perbaikinya:** pakai bertahap — `r1` selesai dipakai *baru* `r2` mulai:

```rust
fn main() {
    let mut s = String::from("hello");
    let r1 = &mut s;
    println!("{r1}"); // r1 selesai dipakai
    let r2 = &mut s;
    println!("{r2}"); // r2 baru mulai — boleh!
}
```

---

## Error E0502: campur pembaca dan penulis

```rust
fn main() {
    let mut s = String::from("hello");
    let r1 = &s;
    let r2 = &mut s;
    println!("{r1} {r2}");
}
```

```text
error[E0502]: cannot borrow `s` as mutable because it is also borrowed as immutable
 --> src/main.rs:4:14
  |
3 |     let r1 = &s;
  |              -- immutable borrow occurs here
4 |     let r2 = &mut s;
  |               ^^^^^ mutable borrow occurs here
5 |     println!("{r1} {r2}");
  |               -- immutable borrow later used here
```

Artinya: *"`s` dipinjam mutable sementara masih ada pinjaman immutable yang belum selesai."* Bayangkan `r1` sedang membaca isi teks, tiba-tiba `r2` mengubahnya di tengah jalan — pembacaan `r1` jadi tidak konsisten.

**Perbaikinya:** pastikan semua pembaca selesai sebelum penulis mulai:

```rust
fn main() {
    let mut s = String::from("hello");
    let r1 = &s;
    println!("{r1}"); // pembacaan selesai
    let r2 = &mut s;
    s.push_str("!");
    println!("{r2}");
}
```

---

## Data race dan bagaimana Rust mencegahnya

**Data race** terjadi ketika **dua thread** mengakses data yang sama **secara bersamaan**, dengan syarat:

1. Minimal satu thread **menulis** (bukan dua pembaca), **dan**
2. Tidak ada sinkronisasi antar thread, **dan**
3. Aksesnya terjadi di **timing yang tidak menentu** (race) — makanya hasilnya tidak bisa direproduksi konsisten.

Contoh kasarnya: thread A membaca saldo sementara thread B menulis saldo — hasil akhirnya bisa saldo lama, saldo baru, atau setengah-setengah, tergantung siapa "menang" di nanosecond itu.

Di bahasa tanpa penjaga, bug ini **muncul di produksi dan sulit direproduksi**. Rust mencegahnya **sebelum program jalan**: karena hanya boleh ada **satu `&mut`** pada satu waktu dan tidak boleh ada `&` saat `&mut` aktif, kombinasi "dua penulis" atau "pembaca + penulis" **tidak bisa ditulis sama sekali** dalam kode yang lolos kompilasi. Itulah kenapa Rust menyebutnya *fearless concurrency* — bagian ini dibahas lagi mendalam di pelajaran Threads & Concurrency.

---

## Dangling reference: pinjaman yang menggantung

**Dangling reference** adalah referensi yang menunjuk ke memori yang sudah dibebaskan — "membeli" data yang sudah tidak ada. Di bahasa lain ini penyebab *use-after-free* yang berbahaya; Rust menolaknya sejak kompilasi.

```rust
fn pinjam_lokal() -> &String {
    let s = String::from("halo");
    &s // s di-drop saat fungsi selesai -> pinjaman jadi gantung!
}

fn main() {
    let r = pinjam_lokal();
    println!("{r}");
}
```

```text
error[E0515]: cannot return value referencing local variable `s`
 --> src/main.rs:3:5
  |
2 |     let s = String::from("halo");
  |         - local variable declared here
3 |     &s
  |     ^^ returns a value referencing data owned by the current function
```

> Analoginya: kamu **meminjam bayangan** orang yang sudah meninggalkan ruangan. Begitu `s` keluar scope, memorinya dilepas, dan `r` jadi penunjuk ke ruang kosong — Rust menolaknya dengan pesan yang jelas: *mengembalikan nilai yang merujuk variabel lokal*.

---

## Kenapa membatasi mutabilitas justru memudahkan?

Awalnya terasa "ketat", tapi begitu terbiasa, aturan ini justru menghemat otakmu:

- **Data yang hanya bisa dibaca bisa dipakai dari mana saja** — tidak ada yang diam-diam mengubahnya di tengah perjalanan fungsi, jadi kamu tidak perlu menebak-nebak isinya.
- **Perubahan selalu terlihat dan terpusat** — hanya pemegang `&mut` yang boleh menulis, jadi saat ada bug soal data, daftar tersangkanya kecil.
- **Bug pindah dari runtime ke kompilasi** — data race, dangling, dan pemakaian setelah move ditangkap `cargo build`, bukan crash tengah malam di server.
- **Alasan tentang kode jadi lokal** — cukup lihat siapa yang memegang `&mut` saat itu, tanpa harus membaca seluruh program.

> Baca lebih lanjut di [The Rust Programming Language](https://doc.rust-lang.org/book/) — bab References and Borrowing adalah inti dari seluruh bahasa ini.

---

## Kesalahan umum

- Mengira `&mut` bisa dipakai banyak orang sekaligus — aturannya **satu mut ATAU banyak immut**, tidak boleh campur (E0499/E0502).
- Menganggap fungsi dengan parameter `String` (bukan `&String`) hanya "membaca" — sebenarnya kepemilikan dipindah dan data di-drop di dalam fungsi.
- Mengembalikan referensi ke variabel lokal fungsi (E0515) — setelah fungsi selesai, datanya sudah dilepas.
- Lupa bahwa `println!` ikut "memegang" pinjaman — setelah `let r = &mut s;` dipakai di `println!`, pinjaman itu baru berakhir; jangan mulai pinjaman baru sebelumnya selesai.
- Mengira data race cuma masalah *runtime* — di Rust, kombinasi yang memicunya **sudah ditolak saat kompilasi**.
- Menambah `mut` di mana-mana karena malas membaca error — hampir semua error E0502 selesai dengan **mengatur urutan** pinjaman, bukan menambah `mut`.

---

## Rangkuman

- **Referensi (`&`)** meminjam data tanpa memindahkan kepemilikan — pemilik tetap hidup.
- **`&T`** = pinjaman baca; boleh **banyak sekaligus**. **`&mut T`** = pinjaman tulis; hanya **satu pada satu waktu**.
- Aturan borrow checker: **banyak `&` XOR satu `&mut`**, dan **referensi harus selalu valid**.
- Error **E0499** = dua `&mut` bertabrakan; **E0502** = `&mut` muncul saat `&` masih hidup. Keduanya selesai dengan mengatur urutan/ scope.
- **Data race** = dua thread, akses bersamaan, minimal satu menulis, tanpa sinkronisasi, tergantung timing — dicegah Rust saat kompilasi.
- **Dangling reference** = menunjuk data yang sudah dilepas (E0515); Rust menolaknya sejak awal.
- Untuk parameter yang hanya membaca teks, idiomnya **`&str`** (bahas tuntas di Pelajaran 7).

---

## Latihan

1. **Perbaiki E0499.** Kode ini gagal kompilasi: `let mut s = String::from("rust"); let a = &mut s; let b = &mut s; println!("{a} {b}");`. Ubah urutannya agar `a` dan `b` tidak hidup bersamaan, lalu pastikan hasil cetaknya sama. Estimasi: 6 menit.
2. **Perbaiki E0502.** `let mut s = String::from("halo"); let baca = &s; s.push_str("!"); println!("{baca} {s}");` — tentukan baris mana yang membuat pinjaman pembaca masih hidup saat penulis mulai, lalu tulis ulang agar lolos kompilasi. Estimasi: 7 menit.
3. **Tulis fungsi pinjam.** Buat `fn akhir_kalimat(s: &str) -> &str` yang mengembalikan teks setelah spasi pertama (bisa pakai `split_once(' ')`, kembalikan `None`-nya sebagai teks kosong bila tidak ada spasi), lalu panggil dari `String` pemilik di `main`. Estimasi: 10 menit.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Reference / borrow** | Pinjaman data lewat `&`; kepemilikan tetap di pemilik asli. |
| **`&T`** | Pinjaman immutable (hanya boleh membaca); banyak boleh bersamaan. |
| **`&mut T`** | Pinjaman mutable (boleh menulis); hanya satu pada satu waktu. |
| **Borrow checker** | Pemeriksa compiler yang menegakkan aturan pinjaman saat kompilasi. |
| **Data race** | Dua thread akses data sama tanpa sinkronisasi, minimal satu menulis. |
| **Dangling reference** | Referensi ke memori yang sudah dilepas ("menggantung"). |
| **E0499** | Error: `cannot borrow as mutable more than once at a time`. |
| **E0502** | Error: mutable dipinjam saat immutable masih hidup. |
| **E0515** | Error: mengembalikan nilai yang merujuk variabel lokal. |
| **Idiom `&str`** | Kebiasaan menerima parameter teks sebagai `&str` agar fleksibel. |

**Lanjut ke [Pelajaran 7 — Slice: String & Array →](07-slice-string-dan-array.md)**
