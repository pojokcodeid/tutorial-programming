# 📝 Kuis Rust — 40 Soal

> **Cara pakai:** kerjakan seluruh soal **tanpa membuka materi dulu**, dan **tandai soal yang kamu ragu** — jujur pada diri sendiri lebih berguna daripada skor tinggi yang dibantu. Kuis ini berisi **40 soal pilihan ganda** (A–D) yang tersebar di 25 pelajaran [Rust dari 0 sampai Mahir](README.md).
>
> **Skor kamu:**
> - **30–40 = Mahir** — paham konsep sampai praktik, boleh langsung ke proyek akhir.
> - **20–29 = Perlu ulang pelajaran X** — lihat soal mana yang salah, lalu baca ulang pelajaran yang tertulis di judul soal itu.
> - **< 20 = Ulang dari pelajaran 1** — baca berurutan perlahan, jangan buru-buru ke materi lanjutan.
>
> Buka [Kunci Jawaban](#kunci-jawaban) **setelah** selesai; kolom pembahasan menjelaskan *kenapa* jawabannya benar.

### No. 1 — Rustup & toolchain (Pelajaran 1)
Manakah perintah yang berfungsi mengelola instalasi dan versi toolchain Rust (termasuk `rustc` dan `cargo`), sehingga menjadi gerbang utama saat pertama kali memasang Rust?

- A. `rustc install --stable`
- B. `rustup`
- C. `cargo install rust`
- D. `rust-analyzer setup`

### No. 2 — `let` bersifat immutable (Pelajaran 2)
Apa yang terjadi pada kode berikut saat proses kompilasi?

```rust
let x = 5;
x = 10;
```

- A. Program berjalan normal dan mencetak 10
- B. Muncul warning saja, lalu nilai berubah jadi 10 saat runtime
- C. Compile error — `x` perlu dideklarasikan dengan `let mut` agar bisa diubah
- D. Program panic saat runtime dengan pesan "variable is immutable"

### No. 3 — `if` sebagai ekspresi (Pelajaran 3)
Manakah pernyataan yang **BENAR** tentang `if` di Rust?

- A. `if` hanya pernyataan dan tidak pernah punya nilai
- B. `if` wajib selalu memiliki blok `else`
- C. `if` hanya boleh dipakai di dalam fungsi `main`
- D. `if` adalah ekspresi — `let kelas = if x > 10 { "besar" } else { "kecil" };` valid selama kedua cabang bertipe sama

### No. 4 — Membuat proyek CLI (Pelajaran 4)
Kamu ingin membuat proyek CLI baru bernama `konverter` beserta struktur `Cargo.toml` dan `src/main.rs` secara otomatis. Perintah yang tepat adalah...

- A. `cargo new konverter`
- B. `cargo build konverter`
- C. `rustc --init konverter`
- D. `cargo install konverter`

### No. 5 — Aturan ownership (Pelajaran 5)
Manakah yang paling tepat merangkum aturan *ownership* di Rust?

- A. Sebuah nilai boleh punya banyak *owner* sekaligus selama tidak dihapus manual
- B. Semua nilai di Rust selalu tersimpan di stack
- C. Setiap nilai punya tepat satu *owner*; saat *owner* keluar scope, nilai itu di-*drop* otomatis
- D. Nilai boleh berpindah antar variabel tanpa batas selama tidak ada error runtime

### No. 6 — Move pada `String` (Pelajaran 5)
Kode berikut gagal dikompilasi. Penjelasan yang paling tepat untuk error tersebut adalah...

```rust
let s1 = String::from("halo");
let s2 = s1;
println!("{}", s1);
```

- A. `String` tidak boleh dideklarasikan dengan `let`
- B. `println!` tidak bisa mencetak teks
- C. `s2` harus dideklarasikan sebelum `s1`
- D. `s1` sudah kehilangan kepemilikan (di-*move* ke `s2`) sehingga tidak boleh dipakai lagi

### No. 7 — Hanya `&mut` yang bisa mengubah (Pelajaran 6)
Diberikan `let mut angka = 5;`, manakah yang benar-benar mengubah nilai `angka` menjadi 6?

- A. `let r = &angka; *r += 1;`
- B. `let r = &mut angka; *r += 1;`
- C. `let r = &angka; println!("{}", r);`
- D. `let r = angka; r += 1;`

### No. 8 — Referensi yang menggantung (Pelajaran 6)
Kenapa Rust menolak fungsi yang mengembalikan referensi ke variabel lokalnya sendiri?

- A. Karena variabel lokal di-*drop* saat fungsi selesai, sehingga referensinya akan menggantung (*dangling*)
- B. Karena fungsi tidak boleh memakai tipe `String`
- C. Karena data di stack tidak bisa direferensikan sama sekali
- D. Karena fungsi harus selalu mengembalikan `()`

### No. 9 — `String` vs `&str` (Pelajaran 7)
Manakah pernyataan yang **BENAR** tentang tipe `String` dan `&str`?

- A. `&str` dimiliki program dan bisa tumbuh, sedangkan `String` hanya referensi
- B. Keduanya tipe yang identik, hanya namanya berbeda
- C. `String` memiliki datanya sendiri (owned, di heap, bisa bertambah), sedangkan `&str` adalah tampilan teks yang dipinjam (*borrowed view*)
- D. `String` hanya boleh berisi angka, `&str` untuk teks

### No. 10 — Indexing vs `get` (Pelajaran 7)
Apa yang terjadi pada kode berikut saat index 3 tidak ada?

```rust
let v = vec![10, 20, 30];
let a = v[3];
let b = v.get(3);
```

- A. Keduanya menghasilkan `Option<&i32>`
- B. `a` bernilai 40 dan `b` bernilai `Some(&40)`
- C. Keduanya menghasilkan nilai 0
- D. `a` memicu panic (*index out of bounds*), sedangkan `b` menghasilkan `None`

### No. 11 — Peran `impl` (Pelajaran 8)
Kata kunci `impl` dipakai untuk...

- A. Mendefinisikan method atau fungsi yang terkait dengan sebuah tipe (`struct`, `enum`, dsb.)
- B. Mendeklarasikan variabel global baru
- C. Menghapus tipe dari memori setelah kompilasi selesai
- D. Mengimpor krate dari registry

### No. 12 — `Option` sebagai hasil (Pelajaran 8)
Fungsi berikut dikembalikan ke pemanggil. Dalam situasi apa pemanggil akan menerima `None`?

```rust
fn bagi(a: i32, b: i32) -> Option<i32> {
    if b == 0 { None } else { Some(a / b) }
}
```

- A. Ketika `a` lebih besar dari `b`
- B. Ketika hasil pembagian bukan bilangan bulat
- C. Ketika `b` bernilai 0, sehingga hasilnya memang tidak ada
- D. Fungsi ini tidak pernah mengembalikan `None`

### No. 13 — `match` wajib ekshaustif (Pelajaran 9)
Kenapa kode berikut gagal dikompilasi?

```rust
enum Koin { Angka(i32), Kepala, Ekor }

let k = Koin::Angka(5);
match k {
    Koin::Angka(n) => println!("{}", n),
    Koin::Kepala => println!("kepala"),
}
```

- A. `enum` tidak boleh punya varian yang membawa data
- B. `match` belum ekshaustif — varian `Koin::Ekor` belum ditangani
- C. `println!` tidak bisa mencetak tipe `i32`
- D. `k` harus dideklarasikan dengan `mut`

### No. 14 — Guard pada `match` (Pelajaran 9)
Pada potongan `match nilai { n if n > 5 => ..., _ => ... }`, bagian `n if n > 5` disebut...

- A. *type alias*
- B. *trait bound*
- C. anotasi lifetime
- D. *guard* (penjaga pola) yang menyaring kondisi tambahan

### No. 15 — Operator `?` (Pelajaran 10)
Ketika `read_to_string` mengembalikan `Err`, apa yang dilakukan `?` pada kode berikut?

```rust
fn baca() -> Result<String, std::io::Error> {
    let isi = std::fs::read_to_string("data.txt")?;
    Ok(isi)
}
```

- A. Mengubah `Err` menjadi `Ok` agar eksekusi tetap lanjut
- B. Mencetak error lalu melanjutkan eksekusi ke baris berikutnya
- C. Mengembalikan `Err` tersebut dari fungsi `baca` lebih awal (*early return*)
- D. Mengabaikan error dan mengembalikan string kosong

### No. 16 — `panic!` vs `Result` (Pelajaran 10)
Skenario: program memproses input pengguna yang bisa saja kosong atau salah format. Penerapan yang paling tepat adalah...

- A. Mengembalikan `Result` untuk kegagalan yang wajar ditangani pemanggil; pakai `panic!` hanya untuk kondisi yang mustahil terjadi
- B. Selalu memakai `panic!` karena input buruk sudah pasti bug program
- C. Selalu memakai `unwrap()` agar kode lebih pendek
- D. Mengabaikan error dan mencetak hasilnya apa adanya

### No. 17 — Visibilitas `pub` (Pelajaran 11)
Apa fungsi kata kunci `pub` pada sebuah item modul?

- A. Membuat variabel menjadi immutable
- B. Membuka visibilitas item agar bisa diakses dari modul lain
- C. Menandai modul agar hanya dikompilasi saat test
- D. Menghapus item dari binary akhir

### No. 18 — CRUD pada proyek To-Do (Pelajaran 12)
Proyek To-Do List CLI kamu menerapkan pola CRUD pada tugasnya. Manakah yang **BUKAN** bagian dari CRUD?

- A. Menambah tugas baru (*Create*)
- B. Menampilkan daftar tugas (*Read*)
- C. Mengubah status tugas menjadi selesai (*Update*)
- D. Mengompres file penyimpanan tugas

### No. 19 — `HashMap::get` (Pelajaran 13)
Apa tipe dan nilai yang diperoleh dari `umur.get("budi")` pada kode berikut?

```rust
let mut umur: HashMap<&str, u32> = HashMap::new();
umur.insert("budi", 20);
let x = umur.get("budi");
```

- A. `u32` bernilai `20`
- B. `Option<&u32>` bernilai `None`
- C. `Option<&u32>` bernilai `Some(&20)`
- D. Program panik karena `get` tidak aman dipakai

### No. 20 — Sifat tipe `String` (Pelajaran 13)
Manakah pernyataan yang **BENAR** tentang tipe `String`?

- A. Ketiganya benar: `push_str` menerima `&str`, operator `+` mengambil `String` di kiri *by value* (jadi `s1` pindah kepemilikan), dan buffer `String` berada di heap
- B. Hanya pernyataan pertama yang benar, dua sisanya salah
- C. `String` menyimpan karakternya di stack, bukan heap
- D. `s1 + s2` selalu menyalin tanpa memengaruhi kepemilikan `s1`

### No. 21 — Trait bound (Pelajaran 14)
Pada fungsi `fn cetak<T: Display>(x: T) { ... }`, arti penulisan `<T: Display>` adalah...

- A. Memaksa `T` bertipe `String`
- B. Membatasi `T` hanya pada tipe yang mengimplementasikan trait `Display`
- C. Menandai `T` sebagai `'static`
- D. Menghapus semua batasan pada `T`

### No. 22 — `impl Trait` vs `dyn Trait` (Pelajaran 14)
Perbedaan utama antara `fn f(x: impl Shape)` dan `fn f(x: Box<dyn Shape>)` adalah...

- A. Keduanya identik, hanya berbeda gaya penulisan
- B. `impl Trait` hanya bisa dipakai untuk nilai balik, bukan parameter
- C. `dyn Trait` memilih implementasi saat kompilasi, `impl Trait` saat runtime
- D. `impl Trait` melakukan dispatch statis (didespesialisasi per tipe saat kompilasi), sedangkan `dyn Trait` melakukan dispatch dinamis lewat vtable saat runtime

### No. 23 — Makna lifetime (Pelajaran 15)
Anotasi lifetime seperti `'a` pada `fn panjang<'a>(s: &'a str) -> &'a str` berarti...

- A. Batas umur pakai fungsi di runtime, misalnya hanya satu detik
- B. Menentukan kapan variabel di-*drop*
- C. Kontrak waktu-kompilasi bahwa referensi keluar tidak akan hidup lebih lama dari data yang ditunjuknya — **bukan** umur hidup variabel
- D. Menandai tipe data agar tidak bisa diubah

### No. 24 — Aturan elision (Pelajaran 15)
Kenapa fungsi berikut tetap lolos kompilasi tanpa menulis anotasi lifetime secara eksplisit?

```rust
fn pertama(s: &str) -> &str {
    &s[..1]
}
```

- A. Karena aturan *elision*: ada tepat satu parameter referensi input, sehingga lifetime nilai keluar otomatis diikat ke parameter itu
- B. Karena semua nilai keluar dari fungsi selalu bertipe `'static`
- C. Karena `&str` tidak pernah memerlukan lifetime
- D. Karena fungsi ini tidak mengembalikan referensi

### No. 25 — `#[cfg(test)]` (Pelajaran 16)
Apa fungsi atribut `#[cfg(test)]` pada kode berikut?

```rust
#[cfg(test)]
mod tests {
    #[test]
    fn tes_jumlah() { assert_eq!(2 + 2, 4); }
}
```

- A. Menjalankan test otomatis setiap kali program dieksekusi
- B. Hanya menyertakan modul tersebut saat kompilasi dalam mode test (`cargo test`), sehingga kode tes tidak ikut ke binary produksi
- C. Menandai modul sebagai `pub`
- D. Mengaktifkan optimasi kompilasi

### No. 26 — minigrep: file tidak ada (Pelajaran 17)
Skenario: kamu menjalankan `cargo run -- pola file-yang-tidak-ada.txt` dan file itu memang tidak ada. Perilaku CLI yang paling baik adalah...

- A. Panic dengan traceback penuh agar bug cepat terlihat
- B. Membuat file kosong tersebut secara otomatis lalu keluar sukses
- C. Menganggap file kosong lalu keluar dengan kode status 0
- D. Keluar dengan pesan error yang jelas ke stderr dan kode keluar (*exit code*) non-zero, agar mudah ditangani skrip/shell

### No. 27 — Closure `FnOnce` (Pelajaran 18)
Kenapa pemanggilan `c()` kedua pada kode berikut gagal dikompilasi?

```rust
let s = String::from("halo");
let c = move || drop(s);
c();
c(); // error di baris ini
```

- A. `drop` tidak boleh dipanggil dari dalam closure
- B. Variabel `c` harus dideklarasikan `mut` agar bisa dipanggil dua kali
- C. Closure hanya bisa dipanggil sekali karena mengkonsumsi `s`, sehingga bersifat `FnOnce`
- D. `String` tidak bisa ditangkap oleh closure

### No. 28 — Hierarki trait closure (Pelajaran 18)
Manakah pernyataan yang **BENAR** tentang `Fn`, `FnMut`, dan `FnOnce`?

- A. Setiap closure yang memenuhi `Fn` juga memenuhi `FnMut` dan `FnOnce`, tetapi tidak sebaliknya
- B. `FnOnce` adalah trait paling ketat dan selalu bisa dipanggil berkali-kali
- C. Ketiganya selalu bisa dipanggil berkali-kali tanpa syarat apa pun
- D. `Fn` berarti closure tidak menangkap variabel apa pun

### No. 29 — Iterator bersifat malas (Pelajaran 19)
Kapan eksekusi closure `|x| x * 2` untuk tiap elemen benar-benar terjadi pada kode berikut?

```rust
let v = vec![1, 2, 3];
let it = v.iter().map(|x| x * 2); // belum ada yang dievaluasi
let hasil: Vec<i32> = it.collect();
```

- A. Saat baris `let it = ...` dieksekusi
- B. Saat nilai iterator diminta (yakni saat `collect()` mengambilnya) — adapter iterator bersifat malas (*lazy*)
- C. Saat program mulai berjalan, sebelum `main`
- D. Tidak pernah; `map` hanya menampilkan angka tanpa menghitung

### No. 30 — `map` vs `filter` (Pelajaran 19)
Untuk mengubah setiap elemen `Vec<i32>` menjadi `Vec<String>` dengan memakai iterator, adapter yang tepat adalah...

- A. `filter`
- B. `position`
- C. `any`
- D. `map` lalu `collect`

### No. 31 — Kapan memakai `Box<T>` (Pelajaran 20)
`Box<T>` paling tepat dipakai ketika...

- A. Data perlu dimiliki banyak tempat sekaligus tanpa menghitung referensi
- B. Data perlu dikirim ke banyak thread
- C. Data perlu disimpan di heap, misalnya tipe besar atau tipe rekursif yang ukurannya tidak diketahui kompilator
- D. Data perlu diubah saat runtime tanpa batasan borrowing

### No. 32 — `Rc` tidak untuk multi-thread (Pelajaran 20)
Skenario: kamu memakai `Rc<T>` untuk berbagi data ke banyak pemilik, lalu mencoba mengirimnya ke thread lain dan kompilasi menolak. Penyebab dan solusi paling tepat adalah...

- A. `Rc` bukan thread-safe (bukan `Send`/`Sync` dan hitungan referensinya tidak atomik); gunakan `Arc` untuk multi-thread
- B. `Rc` terlalu lambat; ganti saja dengan `Box`
- C. `Rc` hanya boleh memegang tipe `String`; ganti dengan `Vec`
- D. Tambahkan `unsafe` agar aturan thread dilewati

### No. 33 — `move` ke thread (Pelajaran 21)
Kenapa closure pada kode berikut wajib diberi `move`?

```rust
let data = vec![1, 2, 3];
std::thread::spawn(move || {
    println!("{:?}", data);
});
```

- A. Agar thread berjalan lebih cepat
- B. Agar kepemilikan `data` pindah ke closure/thread, sehingga data tetap hidup selama thread memakainya
- C. Agar `data` berubah tipe menjadi `Copy`
- D. `move` hanya gaya penulisan; tanpa itu pun selalu aman

### No. 34 — Counter bersama antar thread (Pelajaran 21)
Skenario: dua thread perlu menambah angka yang sama pada `counter` secara bersamaan. Struktur data yang tepat adalah...

- A. `Rc<u32>`
- B. `Arc<u32>` tanpa penguncian
- C. `Box<u32>` terpisah di tiap thread
- D. `Arc<Mutex<u32>>`

### No. 35 — Peran thread pool (Pelajaran 22)
Peran utama *thread pool* pada proyek web server multithread adalah...

- A. Menyimpan file konfigurasi server
- B. Mengompresi response HTTP sebelum dikirim
- C. Menjalankan koneksi dari antrean memakai jumlah thread yang sudah ditentukan, alih-alih membuat thread baru untuk tiap koneksi
- D. Menggantikan seluruh proses OS

### No. 36 — Makna `.await` (Pelajaran 23)
Apa yang dilakukan `.await` pada sebuah `Future`?

- A. Menyerahkan kontrol ke runtime async dan menunggu future selesai tanpa memblokir thread, lalu melanjutkan kode setelahnya
- B. Menjalankan future secara sinkron dan memblokir thread sampai selesai
- C. Menghapus future dari memori
- D. Mengubah future menjadi thread baru

### No. 37 — `tokio::select!` (Pelajaran 23)
Perilaku blok `select!` pada kode berikut adalah...

```rust
tokio::select! {
    hasil = terima() => println!("diterima: {:?}", hasil),
    _ = tokio::time::sleep(Duration::from_secs(5)) => println!("timeout"),
}
```

- A. Menjalankan kedua cabang sampai selesai semua baru melanjutkan
- B. Mengambil cabang yang selesai **pertama**, lalu membatalkan cabang lainnya
- C. Menjalankan cabang berurutan dari atas ke bawah tanpa membatalkan apa pun
- D. Hanya cabang kedua yang pernah dijalankan

### No. 38 — Kekuatan `unsafe` (Pelajaran 24)
Manakah yang **BUKAN** termasuk lima kekuatan `unsafe`?

- A. Memanggil fungsi `unsafe fn`
- B. Mendereferensikan pointer mentah
- C. Mengakses field `union`
- D. Menulis kode yang sepenuhnya bebas dari aturan ownership dan borrow checker

### No. 39 — Kapan makro dievaluasi (Pelajaran 24)
Kapan kode pada definisi makro berikut dievaluasi?

```rust
macro_rules! sapa {
    ($nama:expr) => { println!("Halo, {}!", $nama); };
}
```

- A. Saat runtime, tepat sebelum `println!` mencetak ke layar
- B. Saat kompilasi — pola dicocokkan dan kode diperluas sebelum program berjalan
- C. Hanya saat program dijalankan dengan `cargo run --release`
- D. Saat fungsi `main` dipanggil untuk kedua kalinya

### No. 40 — Memilih crate (Pelajaran 25)
Skenario: kamu akan membangun REST API di Rust yang perlu menerima request JSON lalu menyimpannya. Kombinasi crate yang paling lazim dipakai adalah...

- A. Axum (framework web) + Serde/serde_json (serialisasi)
- B. Bevy (game engine) + clap (argumen CLI)
- C. wasm-bindgen + napi-rs (binding peramban & Node.js)
- D. pyo3 (binding Python) + rand (angka acak)

---

## Kunci Jawaban

| No | Jawaban | Pembahasan |
|----|---------|------------|
| 1 | B | `rustup` adalah toolchain manager resmi yang memasang dan mengelola versi `rustc`, `cargo`, serta komponen Rust; `cargo build` hanya mengompilasi dan `cargo install` memasang krate dari registry. |
| 2 | C | `let` tanpa `mut` membuat binding immutable, jadi penulisan ulang `x = 10` ditolak saat kompilasi — bukan warning atau panic runtime. |
| 3 | D | Di Rust `if` adalah ekspresi yang bernilai, sehingga bisa langsung menjadi nilai `let` asalkan kedua cabang bertipe sama. |
| 4 | A | `cargo new <nama>` membuat proyek baru lengkap dengan `Cargo.toml` dan `src/main.rs`; `build` mengompilasi dan `install` memasang krate. |
| 5 | C | Inilah inti aturan ownership: satu nilai satu *owner*, dan nilai di-*drop* otomatis saat *owner*-nya keluar scope (tanpa GC). |
| 6 | D | `let s2 = s1` memindahkan kepemilikan `String` (tipe ini tidak `Copy`), sehingga `s1` menjadi tidak berlaku dan pemakaian ulangnya ditolak compiler. |
| 7 | B | Hanya `&mut T` yang memberi izin mengubah data lewat referensi; `&angka` bersifat immutable sehingga `*r += 1` ditolak, sedangkan `r = angka` hanya menyalin (`i32` `Copy`) sehingga `angka` tetap 5. |
| 8 | A | Variabel lokal di-*drop* saat fungsi selesai, jadi mengembalikan referensinya akan menghasilkan *dangling reference* yang dicegah borrow checker. |
| 9 | C | `String` memiliki datanya sendiri (owned, heap, bisa bertambah), sedangkan `&str` hanya meminjam tampilan teks sehingga tidak punya kepemilikan. |
| 10 | D | Indexing `v[3]` memicu panic saat di luar jangkauan, sementara `v.get(3)` mengembalikan `Option` bernilai `None` sehingga aman. |
| 11 | A | `impl` adalah blok tempat mendefinisikan method atau fungsi terkait suatu tipe; variabel global memakai `static`/`const` dan impor memakai `use`. |
| 12 | C | Pembagian dengan 0 tidak menghasilkan nilai apa pun, jadi fungsi sengaja mengembalikan `None` yang berarti "hasilnya tidak ada". |
| 13 | B | `match` wajib ekshaustif menangani semua varian enum; varian `Koin::Ekor` belum punya arm sehingga kompilasi gagal. |
| 14 | D | `n if n > 5` adalah *guard*: kondisi tambahan agar arm tersebut hanya cocok bila nilai memenuhi syarat. |
| 15 | C | `?` pada `Err` melakukan *early return* `Err` dari fungsi, sehingga sisa kode tidak dijalankan — bukan mengubah error jadi sukses. |
| 16 | A | Kegagalan yang wajar terjadi (input buruk/kosong) adalah tanggung jawab pemanggil sehingga dikembalikan sebagai `Result`; `panic!` dipakai untuk bug atau kondisi mustahil. |
| 17 | B | Default item modul bersifat private; `pub` membukanya agar bisa diakses dari modul lain. |
| 18 | D | CRUD hanya mencakup Create, Read, Update, dan Delete — mengompres file bukan bagian dari pola tersebut. |
| 19 | C | `HashMap::get` selalu mengembalikan `Option<&V>`: `Some(&20)` saat kunci ada dan `None` saat tidak ada, tanpa pernah panic. |
| 20 | A | `push_str` memang menerima `&str`, operator `+` mengambil `String` kiri *by value* (ownership `s1` pindah), dan buffer `String` berada di heap — jadi ketiganya benar. |
| 21 | B | `<T: Display>` adalah *trait bound* yang membatasi `T` hanya pada tipe yang mengimplementasikan `Display`. |
| 22 | D | `impl Trait` pada parameter adalah sugar untuk generik yang dispesialisasi per tipe saat kompilasi (static dispatch), sedangkan `Box<dyn Trait>` memilih implementasi lewat vtable saat runtime. |
| 23 | C | Lifetime adalah kontrak waktu-kompilasi tentang hubungan umur antar referensi, bukan penentu umur hidup variabel di runtime. |
| 24 | A | Aturan *elision* mengikatkan lifetime nilai keluar ke satu-satunya parameter referensi input, jadi anotasi `'a` tidak diperlukan. |
| 25 | B | `#[cfg(test)]` adalah kondisi kompilasi: modul tes hanya ikut dikompilasi saat `cargo test` dan tidak masuk binary rilis. |
| 26 | D | CLI yang baik membedakan sukses dan kegagalan: pesan jelas ke stderr plus *exit code* non-zero membuatnya bisa ditangani skrip dan shell. |
| 27 | C | Closure yang mengkonsumsi variabelnya (`drop(s)`) hanya memenuhi `FnOnce`, sehingga pemanggilan kedua berarti *use of moved value*. |
| 28 | A | Hierarkinya `Fn: FnMut: FnOnce` (supertrait), jadi semua `Fn` juga `FnMut` dan `FnOnce`, tetapi `FnOnce` belum tentu `Fn`. |
| 29 | B | Adapter iterator bersifat malas: eksekusi baru terjadi saat nilainya diminta, misalnya lewat `collect()`, `for`, atau `sum`. |
| 30 | D | `map` mengubah tiap elemen lalu `collect` mengumpulkannya menjadi `Vec<String>`; `filter` menyaring, sedangkan `position` dan `any` menghasilkan posisi/boolean. |
| 31 | C | `Box<T>` adalah *smart pointer* yang menyimpan nilainya di heap — tepat untuk tipe besar atau rekursif yang ukurannya tidak bisa ditentukan kompilator. |
| 32 | A | `Rc` tidak `Send`/`Sync` karena penghitung referensinya tidak atomik, jadi hanya aman di satu thread; untuk multi-thread gunakan `Arc`. |
| 33 | B | Tanpa `move` closure hanya meminjam `data` yang bisa di-*drop* main thread lebih dulu; `move` memindahkan kepemilikan sehingga data aman dipakai thread. |
| 34 | D | Berbagi data ke banyak thread membutuhkan `Arc` (penghitungan referensi atomik) dan `Mutex` (penguncian) agar mutasi terjadi tanpa *data race*. |
| 35 | C | Thread pool membatasi jumlah thread dan mengeksekusi antrean koneksi — inilah inti proyek web server multithread agar tidak membuat thread per koneksi. |
| 36 | A | `.await` menyerahkan kontrol ke runtime async dan melanjutkan kode setelah future siap, tanpa memblokir thread yang menjalankannya. |
| 37 | B | `select!` menunggu semua cabang lalu mengambil cabang yang selesai pertama; cabang yang kalah otomatis dibatalkan. |
| 38 | D | `unsafe` hanya memberi lima kekuatan terbatas (fungsi `unsafe`, pointer mentah, static mut, trait `unsafe`, field `union`); aturan ownership/borrow tetap berlaku. |
| 39 | B | Makro dievaluasi saat kompilasi: pola dicocokkan dan token diperluas menjadi kode sebelum program dijalankan. |
| 40 | A | Axum plus Serde/serde_json adalah kombinasi standar untuk REST API JSON; pilihan lain dipakai untuk game, CLI, atau binding peramban/Node/Python. |

**Selesai! → kembali ke [Daftar Pelajaran](README.md)**
