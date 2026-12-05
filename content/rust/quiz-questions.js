/* ============================================================
   Soal kuis rust — 40 soal (rust01–rust40)
   Sumber: materi/rust/kuis-40-soal.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_QUIZ_POOL = window.RUST_QUIZ_POOL || [];

window.RUST_QUIZ_POOL.push(
{
    id: "rust01",
    q: "Manakah perintah yang berfungsi mengelola instalasi dan versi toolchain Rust (termasuk `rustc` dan `cargo`), sehingga menjadi gerbang utama saat pertama kali memasang Rust?",
    options: [
      "`rustc install --stable`",
      "`rustup`",
      "`cargo install rust`",
      "`rust-analyzer setup`"
    ],
    answer: 1,
    explain: "<code>rustup</code> adalah toolchain manager resmi yang memasang dan mengelola versi <code>rustc</code>, <code>cargo</code>, serta komponen Rust; <code>cargo build</code> hanya mengompilasi dan <code>cargo install</code> memasang krate dari registry."
  },
{
    id: "rust02",
    q: "Apa yang terjadi pada kode berikut saat proses kompilasi? `let x = 5; x = 10;`",
    options: [
      "Program berjalan normal dan mencetak 10",
      "Muncul warning saja, lalu nilai berubah jadi 10 saat runtime",
      "Compile error — `x` perlu dideklarasikan dengan `let mut` agar bisa diubah",
      "Program panic saat runtime dengan pesan \"variable is immutable\""
    ],
    answer: 2,
    explain: "<code>let</code> tanpa <code>mut</code> membuat binding immutable, jadi penulisan ulang <code>x = 10</code> ditolak saat kompilasi — bukan warning atau panic runtime."
  },
{
    id: "rust03",
    q: "Manakah pernyataan yang BENAR tentang `if` di Rust?",
    options: [
      "`if` hanya pernyataan dan tidak pernah punya nilai",
      "`if` wajib selalu memiliki blok `else`",
      "`if` hanya boleh dipakai di dalam fungsi `main`",
      "`if` adalah ekspresi — `let kelas = if x > 10 { \"besar\" } else { \"kecil\" };` valid selama kedua cabang bertipe sama"
    ],
    answer: 3,
    explain: "Di Rust <code>if</code> adalah ekspresi yang bernilai, sehingga bisa langsung menjadi nilai <code>let</code> asalkan kedua cabang bertipe sama."
  },
{
    id: "rust04",
    q: "Kamu ingin membuat proyek CLI baru bernama `konverter` beserta struktur `Cargo.toml` dan `src/main.rs` secara otomatis. Perintah yang tepat adalah...",
    options: [
      "`cargo new konverter`",
      "`cargo build konverter`",
      "`rustc --init konverter`",
      "`cargo install konverter`"
    ],
    answer: 0,
    explain: "<code>cargo new &lt;nama&gt;</code> membuat proyek baru lengkap dengan <code>Cargo.toml</code> dan <code>src/main.rs</code>; <code>build</code> mengompilasi dan <code>install</code> memasang krate."
  },
{
    id: "rust05",
    q: "Manakah yang paling tepat merangkum aturan *ownership* di Rust?",
    options: [
      "Sebuah nilai boleh punya banyak *owner* sekaligus selama tidak dihapus manual",
      "Semua nilai di Rust selalu tersimpan di stack",
      "Setiap nilai punya tepat satu *owner*; saat *owner* keluar scope, nilai itu di-*drop* otomatis",
      "Nilai boleh berpindah antar variabel tanpa batas selama tidak ada error runtime"
    ],
    answer: 2,
    explain: "Inilah inti aturan ownership: satu nilai satu <i>owner</i>, dan nilai di-<i>drop</i> otomatis saat <i>owner</i>-nya keluar scope (tanpa GC)."
  },
{
    id: "rust06",
    q: "Kode berikut gagal dikompilasi. Penjelasan yang paling tepat untuk error tersebut adalah... `let s1 = String::from(\"halo\"); let s2 = s1; println!(\"{}\", s1);`",
    options: [
      "`String` tidak boleh dideklarasikan dengan `let`",
      "`println!` tidak bisa mencetak teks",
      "`s2` harus dideklarasikan sebelum `s1`",
      "`s1` sudah kehilangan kepemilikan (di-*move* ke `s2`) sehingga tidak boleh dipakai lagi"
    ],
    answer: 3,
    explain: "<code>let s2 = s1</code> memindahkan kepemilikan <code>String</code> (tipe ini tidak <code>Copy</code>), sehingga <code>s1</code> menjadi tidak berlaku dan pemakaian ulangnya ditolak compiler."
  },
{
    id: "rust07",
    q: "Diberikan `let mut angka = 5;`, manakah yang benar-benar mengubah nilai `angka` menjadi 6?",
    options: [
      "`let r = &angka; *r += 1;`",
      "`let r = &mut angka; *r += 1;`",
      "`let r = &angka; println!(\"{}\", r);`",
      "`let r = angka; r += 1;`"
    ],
    answer: 1,
    explain: "Hanya <code>&amp;mut T</code> yang memberi izin mengubah data lewat referensi; <code>&amp;angka</code> bersifat immutable sehingga <code>*r += 1</code> ditolak, sedangkan <code>r = angka</code> hanya menyalin (<code>i32</code> <code>Copy</code>) sehingga <code>angka</code> tetap 5."
  },
{
    id: "rust08",
    q: "Kenapa Rust menolak fungsi yang mengembalikan referensi ke variabel lokalnya sendiri?",
    options: [
      "Karena variabel lokal di-*drop* saat fungsi selesai, sehingga referensinya akan menggantung (*dangling*)",
      "Karena fungsi tidak boleh memakai tipe `String`",
      "Karena data di stack tidak bisa direferensikan sama sekali",
      "Karena fungsi harus selalu mengembalikan `()`"
    ],
    answer: 0,
    explain: "Variabel lokal di-<i>drop</i> saat fungsi selesai, jadi mengembalikan referensinya akan menghasilkan <i>dangling reference</i> yang dicegah borrow checker."
  },
{
    id: "rust09",
    q: "Manakah pernyataan yang BENAR tentang tipe `String` dan `&str`?",
    options: [
      "`&str` dimiliki program dan bisa tumbuh, sedangkan `String` hanya referensi",
      "Keduanya tipe yang identik, hanya namanya berbeda",
      "`String` memiliki datanya sendiri (owned, di heap, bisa bertambah), sedangkan `&str` adalah tampilan teks yang dipinjam (*borrowed view*)",
      "`String` hanya boleh berisi angka, `&str` untuk teks"
    ],
    answer: 2,
    explain: "<code>String</code> memiliki datanya sendiri (owned, heap, bisa bertambah), sedangkan <code>&amp;str</code> hanya meminjam tampilan teks sehingga tidak punya kepemilikan."
  },
{
    id: "rust10",
    q: "Apa yang terjadi pada kode berikut saat index 3 tidak ada? `let v = vec![10, 20, 30]; let a = v[3]; let b = v.get(3);`",
    options: [
      "Keduanya menghasilkan `Option<&i32>`",
      "`a` bernilai 40 dan `b` bernilai `Some(&40)`",
      "Keduanya menghasilkan nilai 0",
      "`a` memicu panic (*index out of bounds*), sedangkan `b` menghasilkan `None`"
    ],
    answer: 3,
    explain: "Indexing <code>v[3]</code> memicu panic saat di luar jangkauan, sementara <code>v.get(3)</code> mengembalikan <code>Option</code> bernilai <code>None</code> sehingga aman."
  },
{
    id: "rust11",
    q: "Kata kunci `impl` dipakai untuk...",
    options: [
      "Mendefinisikan method atau fungsi yang terkait dengan sebuah tipe (`struct`, `enum`, dsb.)",
      "Mendeklarasikan variabel global baru",
      "Menghapus tipe dari memori setelah kompilasi selesai",
      "Mengimpor krate dari registry"
    ],
    answer: 0,
    explain: "<code>impl</code> adalah blok tempat mendefinisikan method atau fungsi terkait suatu tipe; variabel global memakai <code>static</code>/<code>const</code> dan impor memakai <code>use</code>."
  },
{
    id: "rust12",
    q: "Fungsi berikut dikembalikan ke pemanggil. Dalam situasi apa pemanggil akan menerima `None`? `fn bagi(a: i32, b: i32) -> Option<i32> { if b == 0 { None } else { Some(a / b) } }`",
    options: [
      "Ketika `a` lebih besar dari `b`",
      "Ketika hasil pembagian bukan bilangan bulat",
      "Ketika `b` bernilai 0, sehingga hasilnya memang tidak ada",
      "Fungsi ini tidak pernah mengembalikan `None`"
    ],
    answer: 2,
    explain: "Pembagian dengan 0 tidak menghasilkan nilai apa pun, jadi fungsi sengaja mengembalikan <code>None</code> yang berarti \"hasilnya tidak ada\"."
  },
{
    id: "rust13",
    q: "Kenapa kode berikut gagal dikompilasi? `enum Koin { Angka(i32), Kepala, Ekor } let k = Koin::Angka(5); match k { Koin::Angka(n) => println!(\"{}\", n), Koin::Kepala => println!(\"kepala\"), }`",
    options: [
      "`enum` tidak boleh punya varian yang membawa data",
      "`match` belum ekshaustif — varian `Koin::Ekor` belum ditangani",
      "`println!` tidak bisa mencetak tipe `i32`",
      "`k` harus dideklarasikan dengan `mut`"
    ],
    answer: 1,
    explain: "<code>match</code> wajib ekshaustif menangani semua varian enum; varian <code>Koin::Ekor</code> belum punya arm sehingga kompilasi gagal."
  },
{
    id: "rust14",
    q: "Pada potongan `match nilai { n if n > 5 => ..., _ => ... }`, bagian `n if n > 5` disebut...",
    options: [
      "*type alias*",
      "*trait bound*",
      "anotasi lifetime",
      "*guard* (penjaga pola) yang menyaring kondisi tambahan"
    ],
    answer: 3,
    explain: "<code>n if n &gt; 5</code> adalah <i>guard</i>: kondisi tambahan agar arm tersebut hanya cocok bila nilai memenuhi syarat."
  },
{
    id: "rust15",
    q: "Ketika `read_to_string` mengembalikan `Err`, apa yang dilakukan `?` pada kode berikut? `fn baca() -> Result<String, std::io::Error> { let isi = std::fs::read_to_string(\"data.txt\")?; Ok(isi) }`",
    options: [
      "Mengubah `Err` menjadi `Ok` agar eksekusi tetap lanjut",
      "Mencetak error lalu melanjutkan eksekusi ke baris berikutnya",
      "Mengembalikan `Err` tersebut dari fungsi `baca` lebih awal (*early return*)",
      "Mengabaikan error dan mengembalikan string kosong"
    ],
    answer: 2,
    explain: "<code>?</code> pada <code>Err</code> melakukan <i>early return</i> <code>Err</code> dari fungsi, sehingga sisa kode tidak dijalankan — bukan mengubah error jadi sukses."
  },
{
    id: "rust16",
    q: "Skenario: program memproses input pengguna yang bisa saja kosong atau salah format. Penerapan yang paling tepat adalah...",
    options: [
      "Mengembalikan `Result` untuk kegagalan yang wajar ditangani pemanggil; pakai `panic!` hanya untuk kondisi yang mustahil terjadi",
      "Selalu memakai `panic!` karena input buruk sudah pasti bug program",
      "Selalu memakai `unwrap()` agar kode lebih pendek",
      "Mengabaikan error dan mencetak hasilnya apa adanya"
    ],
    answer: 0,
    explain: "Kegagalan yang wajar terjadi (input buruk/kosong) adalah tanggung jawab pemanggil sehingga dikembalikan sebagai <code>Result</code>; <code>panic!</code> dipakai untuk bug atau kondisi mustahil."
  },
{
    id: "rust17",
    q: "Apa fungsi kata kunci `pub` pada sebuah item modul?",
    options: [
      "Membuat variabel menjadi immutable",
      "Membuka visibilitas item agar bisa diakses dari modul lain",
      "Menandai modul agar hanya dikompilasi saat test",
      "Menghapus item dari binary akhir"
    ],
    answer: 1,
    explain: "Default item modul bersifat private; <code>pub</code> membukanya agar bisa diakses dari modul lain."
  },
{
    id: "rust18",
    q: "Proyek To-Do List CLI kamu menerapkan pola CRUD pada tugasnya. Manakah yang BUKAN bagian dari CRUD?",
    options: [
      "Menambah tugas baru (*Create*)",
      "Menampilkan daftar tugas (*Read*)",
      "Mengubah status tugas menjadi selesai (*Update*)",
      "Mengompres file penyimpanan tugas"
    ],
    answer: 3,
    explain: "CRUD hanya mencakup Create, Read, Update, dan Delete — mengompres file bukan bagian dari pola tersebut."
  },
{
    id: "rust19",
    q: "Apa tipe dan nilai yang diperoleh dari `umur.get(\"budi\")` pada kode berikut? `let mut umur: HashMap<&str, u32> = HashMap::new(); umur.insert(\"budi\", 20); let x = umur.get(\"budi\");`",
    options: [
      "`u32` bernilai `20`",
      "`Option<&u32>` bernilai `None`",
      "`Option<&u32>` bernilai `Some(&20)`",
      "Program panik karena `get` tidak aman dipakai"
    ],
    answer: 2,
    explain: "<code>HashMap::get</code> selalu mengembalikan <code>Option&lt;&amp;V&gt;</code>: <code>Some(&amp;20)</code> saat kunci ada dan <code>None</code> saat tidak ada, tanpa pernah panic."
  },
{
    id: "rust20",
    q: "Manakah pernyataan yang BENAR tentang tipe `String`?",
    options: [
      "Ketiganya benar: `push_str` menerima `&str`, operator `+` mengambil `String` di kiri *by value* (jadi `s1` pindah kepemilikan), dan buffer `String` berada di heap",
      "Hanya pernyataan pertama yang benar, dua sisanya salah",
      "`String` menyimpan karakternya di stack, bukan heap",
      "`s1 + s2` selalu menyalin tanpa memengaruhi kepemilikan `s1`"
    ],
    answer: 0,
    explain: "<code>push_str</code> memang menerima <code>&amp;str</code>, operator <code>+</code> mengambil <code>String</code> kiri <i>by value</i> (ownership <code>s1</code> pindah), dan buffer <code>String</code> berada di heap — jadi ketiganya benar."
  },
{
    id: "rust21",
    q: "Pada fungsi `fn cetak<T: Display>(x: T) { ... }`, arti penulisan `<T: Display>` adalah...",
    options: [
      "Memaksa `T` bertipe `String`",
      "Membatasi `T` hanya pada tipe yang mengimplementasikan trait `Display`",
      "Menandai `T` sebagai `'static`",
      "Menghapus semua batasan pada `T`"
    ],
    answer: 1,
    explain: "<code>&lt;T: Display&gt;</code> adalah <i>trait bound</i> yang membatasi <code>T</code> hanya pada tipe yang mengimplementasikan <code>Display</code>."
  },
{
    id: "rust22",
    q: "Perbedaan utama antara `fn f(x: impl Shape)` dan `fn f(x: Box<dyn Shape>)` adalah...",
    options: [
      "Keduanya identik, hanya berbeda gaya penulisan",
      "`impl Trait` hanya bisa dipakai untuk nilai balik, bukan parameter",
      "`dyn Trait` memilih implementasi saat kompilasi, `impl Trait` saat runtime",
      "`impl Trait` melakukan dispatch statis (didespesialisasi per tipe saat kompilasi), sedangkan `dyn Trait` melakukan dispatch dinamis lewat vtable saat runtime"
    ],
    answer: 3,
    explain: "<code>impl Trait</code> pada parameter adalah sugar untuk generik yang dispesialisasi per tipe saat kompilasi (static dispatch), sedangkan <code>Box&lt;dyn Trait&gt;</code> memilih implementasi lewat vtable saat runtime."
  },
{
    id: "rust23",
    q: "Anotasi lifetime seperti `'a` pada `fn panjang<'a>(s: &'a str) -> &'a str` berarti...",
    options: [
      "Batas umur pakai fungsi di runtime, misalnya hanya satu detik",
      "Menentukan kapan variabel di-*drop*",
      "Kontrak waktu-kompilasi bahwa referensi keluar tidak akan hidup lebih lama dari data yang ditunjuknya — bukan umur hidup variabel",
      "Menandai tipe data agar tidak bisa diubah"
    ],
    answer: 2,
    explain: "Lifetime adalah kontrak waktu-kompilasi tentang hubungan umur antar referensi, bukan penentu umur hidup variabel di runtime."
  },
{
    id: "rust24",
    q: "Kenapa fungsi berikut tetap lolos kompilasi tanpa menulis anotasi lifetime secara eksplisit? `fn pertama(s: &str) -> &str { &s[..1] }`",
    options: [
      "Karena aturan *elision*: ada tepat satu parameter referensi input, sehingga lifetime nilai keluar otomatis diikat ke parameter itu",
      "Karena semua nilai keluar dari fungsi selalu bertipe `'static`",
      "Karena `&str` tidak pernah memerlukan lifetime",
      "Karena fungsi ini tidak mengembalikan referensi"
    ],
    answer: 0,
    explain: "Aturan <i>elision</i> mengikatkan lifetime nilai keluar ke satu-satunya parameter referensi input, jadi anotasi <code>'a</code> tidak diperlukan."
  },
{
    id: "rust25",
    q: "Apa fungsi atribut `#[cfg(test)]` pada kode berikut? `#[cfg(test)] mod tests { #[test] fn tes_jumlah() { assert_eq!(2 + 2, 4); } }`",
    options: [
      "Menjalankan test otomatis setiap kali program dieksekusi",
      "Hanya menyertakan modul tersebut saat kompilasi dalam mode test (`cargo test`), sehingga kode tes tidak ikut ke binary produksi",
      "Menandai modul sebagai `pub`",
      "Mengaktifkan optimasi kompilasi"
    ],
    answer: 1,
    explain: "<code>#[cfg(test)]</code> adalah kondisi kompilasi: modul tes hanya ikut dikompilasi saat <code>cargo test</code> dan tidak masuk binary rilis."
  },
{
    id: "rust26",
    q: "Skenario: kamu menjalankan `cargo run -- pola file-yang-tidak-ada.txt` dan file itu memang tidak ada. Perilaku CLI yang paling baik adalah...",
    options: [
      "Panic dengan traceback penuh agar bug cepat terlihat",
      "Membuat file kosong tersebut secara otomatis lalu keluar sukses",
      "Menganggap file kosong lalu keluar dengan kode status 0",
      "Keluar dengan pesan error yang jelas ke stderr dan kode keluar (*exit code*) non-zero, agar mudah ditangani skrip/shell"
    ],
    answer: 3,
    explain: "CLI yang baik membedakan sukses dan kegagalan: pesan jelas ke stderr plus <i>exit code</i> non-zero membuatnya bisa ditangani skrip dan shell."
  },
{
    id: "rust27",
    q: "Kenapa pemanggilan `c()` kedua pada kode berikut gagal dikompilasi? `let s = String::from(\"halo\"); let c = move || drop(s); c(); c(); // error di baris ini`",
    options: [
      "`drop` tidak boleh dipanggil dari dalam closure",
      "Variabel `c` harus dideklarasikan `mut` agar bisa dipanggil dua kali",
      "Closure hanya bisa dipanggil sekali karena mengkonsumsi `s`, sehingga bersifat `FnOnce`",
      "`String` tidak bisa ditangkap oleh closure"
    ],
    answer: 2,
    explain: "Closure yang mengkonsumsi variabelnya (<code>drop(s)</code>) hanya memenuhi <code>FnOnce</code>, sehingga pemanggilan kedua berarti <i>use of moved value</i>."
  },
{
    id: "rust28",
    q: "Manakah pernyataan yang BENAR tentang `Fn`, `FnMut`, dan `FnOnce`?",
    options: [
      "Setiap closure yang memenuhi `Fn` juga memenuhi `FnMut` dan `FnOnce`, tetapi tidak sebaliknya",
      "`FnOnce` adalah trait paling ketat dan selalu bisa dipanggil berkali-kali",
      "Ketiganya selalu bisa dipanggil berkali-kali tanpa syarat apa pun",
      "`Fn` berarti closure tidak menangkap variabel apa pun"
    ],
    answer: 0,
    explain: "Hierarkinya <code>Fn: FnMut: FnOnce</code> (supertrait), jadi semua <code>Fn</code> juga <code>FnMut</code> dan <code>FnOnce</code>, tetapi <code>FnOnce</code> belum tentu <code>Fn</code>."
  },
{
    id: "rust29",
    q: "Kapan eksekusi closure `|x| x * 2` untuk tiap elemen benar-benar terjadi pada kode berikut? `let v = vec![1, 2, 3]; let it = v.iter().map(|x| x * 2); // belum ada yang dievaluasi let hasil: Vec<i32> = it.collect();`",
    options: [
      "Saat baris `let it = ...` dieksekusi",
      "Saat nilai iterator diminta (yakni saat `collect()` mengambilnya) — adapter iterator bersifat malas (*lazy*)",
      "Saat program mulai berjalan, sebelum `main`",
      "Tidak pernah; `map` hanya menampilkan angka tanpa menghitung"
    ],
    answer: 1,
    explain: "Adapter iterator bersifat malas: eksekusi baru terjadi saat nilainya diminta, misalnya lewat <code>collect()</code>, <code>for</code>, atau <code>sum</code>."
  },
{
    id: "rust30",
    q: "Untuk mengubah setiap elemen `Vec<i32>` menjadi `Vec<String>` dengan memakai iterator, adapter yang tepat adalah...",
    options: [
      "`filter`",
      "`position`",
      "`any`",
      "`map` lalu `collect`"
    ],
    answer: 3,
    explain: "<code>map</code> mengubah tiap elemen lalu <code>collect</code> mengumpulkannya menjadi <code>Vec&lt;String&gt;</code>; <code>filter</code> menyaring, sedangkan <code>position</code> dan <code>any</code> menghasilkan posisi/boolean."
  },
{
    id: "rust31",
    q: "`Box<T>` paling tepat dipakai ketika...",
    options: [
      "Data perlu dimiliki banyak tempat sekaligus tanpa menghitung referensi",
      "Data perlu dikirim ke banyak thread",
      "Data perlu disimpan di heap, misalnya tipe besar atau tipe rekursif yang ukurannya tidak diketahui kompilator",
      "Data perlu diubah saat runtime tanpa batasan borrowing"
    ],
    answer: 2,
    explain: "<code>Box&lt;T&gt;</code> adalah <i>smart pointer</i> yang menyimpan nilainya di heap — tepat untuk tipe besar atau rekursif yang ukurannya tidak bisa ditentukan kompilator."
  },
{
    id: "rust32",
    q: "Skenario: kamu memakai `Rc<T>` untuk berbagi data ke banyak pemilik, lalu mencoba mengirimnya ke thread lain dan kompilasi menolak. Penyebab dan solusi paling tepat adalah...",
    options: [
      "`Rc` bukan thread-safe (bukan `Send`/`Sync` dan hitungan referensinya tidak atomik); gunakan `Arc` untuk multi-thread",
      "`Rc` terlalu lambat; ganti saja dengan `Box`",
      "`Rc` hanya boleh memegang tipe `String`; ganti dengan `Vec`",
      "Tambahkan `unsafe` agar aturan thread dilewati"
    ],
    answer: 0,
    explain: "<code>Rc</code> tidak <code>Send</code>/<code>Sync</code> karena penghitung referensinya tidak atomik, jadi hanya aman di satu thread; untuk multi-thread gunakan <code>Arc</code>."
  },
{
    id: "rust33",
    q: "Kenapa closure pada kode berikut wajib diberi `move`? `let data = vec![1, 2, 3]; std::thread::spawn(move || { println!(\"{:?}\", data); });`",
    options: [
      "Agar thread berjalan lebih cepat",
      "Agar kepemilikan `data` pindah ke closure/thread, sehingga data tetap hidup selama thread memakainya",
      "Agar `data` berubah tipe menjadi `Copy`",
      "`move` hanya gaya penulisan; tanpa itu pun selalu aman"
    ],
    answer: 1,
    explain: "Tanpa <code>move</code> closure hanya meminjam <code>data</code> yang bisa di-<i>drop</i> main thread lebih dulu; <code>move</code> memindahkan kepemilikan sehingga data aman dipakai thread."
  },
{
    id: "rust34",
    q: "Skenario: dua thread perlu menambah angka yang sama pada `counter` secara bersamaan. Struktur data yang tepat adalah...",
    options: [
      "`Rc<u32>`",
      "`Arc<u32>` tanpa penguncian",
      "`Box<u32>` terpisah di tiap thread",
      "`Arc<Mutex<u32>>`"
    ],
    answer: 3,
    explain: "Berbagi data ke banyak thread membutuhkan <code>Arc</code> (penghitungan referensi atomik) dan <code>Mutex</code> (penguncian) agar mutasi terjadi tanpa <i>data race</i>."
  },
{
    id: "rust35",
    q: "Peran utama *thread pool* pada proyek web server multithread adalah...",
    options: [
      "Menyimpan file konfigurasi server",
      "Mengompresi response HTTP sebelum dikirim",
      "Menjalankan koneksi dari antrean memakai jumlah thread yang sudah ditentukan, alih-alih membuat thread baru untuk tiap koneksi",
      "Menggantikan seluruh proses OS"
    ],
    answer: 2,
    explain: "Thread pool membatasi jumlah thread dan mengeksekusi antrean koneksi — inilah inti proyek web server multithread agar tidak membuat thread per koneksi."
  },
{
    id: "rust36",
    q: "Apa yang dilakukan `.await` pada sebuah `Future`?",
    options: [
      "Menyerahkan kontrol ke runtime async dan menunggu future selesai tanpa memblokir thread, lalu melanjutkan kode setelahnya",
      "Menjalankan future secara sinkron dan memblokir thread sampai selesai",
      "Menghapus future dari memori",
      "Mengubah future menjadi thread baru"
    ],
    answer: 0,
    explain: "<code>.await</code> menyerahkan kontrol ke runtime async dan melanjutkan kode setelah future siap, tanpa memblokir thread yang menjalankannya."
  },
{
    id: "rust37",
    q: "Perilaku blok `select!` pada kode berikut adalah... `tokio::select! { hasil = terima() => println!(\"diterima: {:?}\", hasil), _ = tokio::time::sleep(Duration::from_secs(5)) => println!(\"timeout\"), }`",
    options: [
      "Menjalankan kedua cabang sampai selesai semua baru melanjutkan",
      "Mengambil cabang yang selesai pertama, lalu membatalkan cabang lainnya",
      "Menjalankan cabang berurutan dari atas ke bawah tanpa membatalkan apa pun",
      "Hanya cabang kedua yang pernah dijalankan"
    ],
    answer: 1,
    explain: "<code>select!</code> menunggu semua cabang lalu mengambil cabang yang selesai pertama; cabang yang kalah otomatis dibatalkan."
  },
{
    id: "rust38",
    q: "Manakah yang BUKAN termasuk lima kekuatan `unsafe`?",
    options: [
      "Memanggil fungsi `unsafe fn`",
      "Mendereferensikan pointer mentah",
      "Mengakses field `union`",
      "Menulis kode yang sepenuhnya bebas dari aturan ownership dan borrow checker"
    ],
    answer: 3,
    explain: "<code>unsafe</code> hanya memberi lima kekuatan terbatas (fungsi <code>unsafe</code>, pointer mentah, static mut, trait <code>unsafe</code>, field <code>union</code>); aturan ownership/borrow tetap berlaku."
  },
{
    id: "rust39",
    q: "Kapan kode pada definisi makro berikut dievaluasi? `macro_rules! sapa { ($nama:expr) => { println!(\"Halo, {}!\", $nama); }; }`",
    options: [
      "Saat runtime, tepat sebelum `println!` mencetak ke layar",
      "Saat kompilasi — pola dicocokkan dan kode diperluas sebelum program berjalan",
      "Hanya saat program dijalankan dengan `cargo run --release`",
      "Saat fungsi `main` dipanggil untuk kedua kalinya"
    ],
    answer: 1,
    explain: "Makro dievaluasi saat kompilasi: pola dicocokkan dan token diperluas menjadi kode sebelum program dijalankan."
  },
{
    id: "rust40",
    q: "Skenario: kamu akan membangun REST API di Rust yang perlu menerima request JSON lalu menyimpannya. Kombinasi crate yang paling lazim dipakai adalah...",
    options: [
      "Axum (framework web) + Serde/serde_json (serialisasi)",
      "Bevy (game engine) + clap (argumen CLI)",
      "wasm-bindgen + napi-rs (binding peramban & Node.js)",
      "pyo3 (binding Python) + rand (angka acak)"
    ],
    answer: 0,
    explain: "Axum plus Serde/serde_json adalah kombinasi standar untuk REST API JSON; pilihan lain dipakai untuk game, CLI, atau binding peramban/Node/Python."
  }
);
