/* ============================================================
   Pelajaran Fase 4 — Generics & Traits
   Sumber: materi/rust/14-generics-dan-traits.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "generics-dan-traits",
  title: "Generics & Traits",
  chapter: "Fase 4 — Generics & Lifetimes",
  duration: "22 menit",
  intro: [
    "Bayangkan kamu menulis fungsi <code>terbesar</code> untuk <code>i32</code>, lalu menyadari butuh versi <code>f64</code>, lalu versi <code>String</code> — logika yang sama disalin tiga kali, dan bug-nya nanti harus diperbaiki di <b>tiga tempat</b>. <b>Generics</b> adalah solusinya: tulis logikanya <b>sekali</b> dengan placeholder tipe <code>T</code>. <b>Traits</b> adalah pelengkapnya: kontrak \"tipe ini pasti bisa X\" yang membuat placeholder <code>T</code> berguna (misalnya: bisa dibandingkan, bisa dicetak).",
    "<code>&lt;T: PartialOrd&gt;</code> artinya: \"ganti <code>T</code> dengan tipe apa pun <b>asalkan</b> tipe itu mengimplementasikan trait <code>PartialOrd</code> (bisa dibandingkan <code>&gt;</code> <code>&lt;</code>)\". <code>i32</code>, <code>f64</code>, dan <code>&amp;str</code> semuanya memenuhi."
  ],
  objectives: [
    "Menulis fungsi, struct, dan enum generik dengan parameter <code>&lt;T&gt;</code>.",
    "Menjelaskan <i>monomorphization</i>: compiler menggandakan kode, bukan menambah lapisan lambat.",
    "Mendefinisikan trait (<code>fn ...;</code> atau metode default), mengimplementasikannya, dan memakai trait bound <code>&lt;T: Display + Clone&gt;</code> serta sintaks <code>where</code>.",
    "Memakai <code>impl Trait</code> sebagai parameter dan <code>Box&lt;dyn Trait&gt;</code> sebagai trait object.",
    "Memakai derive <code>Debug</code>, <code>Clone</code>, <code>PartialEq</code>, <code>Default</code> beserta <code>{:?}</code>, <code>==</code>, dan <code>..Default::default()</code>.",
    "Menerapkan pola DRY: satu fungsi (<code>cetak_luas</code>) untuk banyak tipe."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 13 (koleksi), paham <code>struct</code>/<code>impl</code> (Pelajaran 8), dan dasar <code>Vec&lt;T&gt;</code></p>"
    },
    {
      type: "text",
      html: "<h3>Generics di fungsi</h3>"
    },
    {
      type: "example",
      title: "Contoh — Generics di fungsi",
      lang: "rust",
      output: false,
      code: `fn terbesar<T: PartialOrd>(daftar: &[T]) -> &T {
    let mut hasil = &daftar[0];
    for item in &daftar[1..] {
        if item > hasil { hasil = item; }
    }
    hasil
}

fn main() {
    let angka = vec![3, 7, 2, 9];
    println!("terbesar angka   = {}", terbesar(&angka));
    let desimal = vec![1.5, 0.3, 2.9];
    println!("terbesar desimal = {}", terbesar(&desimal));
    let kata = vec!["jeruk", "apel", "mangga"];
    println!("terbesar kata    = {}", terbesar(&kata));
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">terbesar angka   = 9
terbesar desimal = 2.9
terbesar kata    = mangga</pre>`,
        "Kalau bound-nya kamu hilangkan, <code>if item &gt; hasil</code> ditolak:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0277]: the trait bound `T: PartialOrd` is not satisfied\n --&gt; src/main.rs:5:13\n  |\n5 |     if item &gt; hasil {\n  |             ^ the trait `PartialOrd` is not implemented for `T`\n  |\nhelp: consider restricting type parameter `T` with `T: PartialOrd`</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3>Generics di struct dan enum</h3>"
    },
    {
      type: "example",
      title: "Contoh — Generics di struct dan enum",
      lang: "rust",
      output: false,
      code: `#[derive(Debug)]
struct Point<T> { x: T, y: T }

enum Hasil<T> { Angka(T), Kosong }

fn main() {
    let titik_int = Point { x: 1, y: 2 };
    let titik_float = Point { x: 1.5, y: 2.5 };
    println!("{:?} {:?}", titik_int, titik_float);

    let hasil: Hasil<i32> = Hasil::Angka(42);
    if let Hasil::Angka(n) = hasil { println!("angka = {}", n); }
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">Point { x: 1, y: 2 } Point { x: 1.5, y: 2.5 }
angka = 42</pre>`,
        "Catatan: <code>Point&lt;T&gt;</code> memakai <b>satu</b> <code>T</code> untuk semua field. Kalau <code>x</code> beda tipe dengan <code>y</code>, tulis <code>Point&lt;T, U&gt;</code>.",
        "<b>Monomorphization</b> — bagaimana generics dieksekusi: Rust <b>tidak</b> memakai generics saat runtime (tidak ada boxing atau pengecekan tipe ala Java). Compiler mengganti <code>T</code> dengan tipe konkret lalu menggandakan fungsi — untuk contoh di atas ada <code>terbesar</code> versi <code>i32</code>, <code>f64</code>, dan <code>&amp;str</code> di dalam binary. Sama seperti template C++: digabung saat kompilasi, <b>biaya runtime nol</b> (<i>zero-cost abstraction</i>), dengan efek samping ukuran binary yang sedikit membesar."
      ]
    },
    {
      type: "text",
      html: "<h3>Traits = kontrak perilaku</h3><p><b>Trait</b> mirip <i>interface</i> di bahasa lain: daftar perilaku yang <b>dijanjikan</b> sebuah tipe. Bedanya, kamu bisa juga memberi <b>implementasi default</b> sehingga tidak semua tipe wajib menulis ulang.</p>"
    },
    {
      type: "example",
      title: "Contoh — Traits = kontrak perilaku",
      lang: "rust",
      output: false,
      code: `trait Bentuk {
    fn nama(&self) -> String; // wajib diisi oleh setiap implementor
    fn luas(&self) -> f64;    // wajib juga
    fn cetak(&self) { // metode default — boleh di-override, boleh tidak
        println!("{} — luas {:.2}", self.nama(), self.luas());
    }
}

struct Persegi { sisi: f64 }
struct Lingkaran { radius: f64 }

impl Bentuk for Persegi {
    fn nama(&self) -> String { String::from("Persegi") }
    fn luas(&self) -> f64 { self.sisi * self.sisi }
}

impl Bentuk for Lingkaran {
    fn nama(&self) -> String { String::from("Lingkaran") }
    fn luas(&self) -> f64 { 3.14159 * self.radius * self.radius }
}

fn cetak_luas(b: &impl Bentuk) { b.cetak(); } // memakai metode default dari trait

fn main() {
    cetak_luas(&Persegi { sisi: 4.0 });
    cetak_luas(&Lingkaran { radius: 2.0 });
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">Persegi — luas 16.00
Lingkaran — luas 12.57</pre>`,
        "Inilah pola <b>DRY</b>-nya: satu fungsi <code>cetak_luas</code> melayani tipe apa pun yang berjanji menjadi <code>Bentuk</code>. Tambah <code>Segitiga</code> nanti? Cukup <code>impl Bentuk for Segitiga</code> — <code>cetak_luas</code> tidak disentuh."
      ]
    },
    {
      type: "text",
      html: "<h4>Trait bounds dan sintaks <code>where</code></h4><p>Bound ditulis setelah <code>&lt;T: ...&gt;</code>; kalau daftarnya panjang, pakai klausa <code>where</code> supaya tetap terbaca:</p>"
    },
    {
      type: "example",
      title: "Contoh — Trait bounds dan sintaks where",
      lang: "rust",
      output: false,
      code: `use std::fmt::Display;

fn gandakan<T>(nilai: T) -> (T, T)
where
    T: Display + Clone, // bentuk singkatnya: <T: Display + Clone>
{
    (nilai.clone(), nilai)
}

fn main() {
    let (a, b) = gandakan(String::from("halo"));
    println!("{} | {}", a, b);
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">halo | halo</pre>",
        "<b><code>impl Trait</code></b> — cara singkat menulis parameter: <code>fn cetak_luas(b: &amp;impl Bentuk)</code> adalah singkatan dari fungsi generik <code>fn cetak_luas&lt;T: Bentuk&gt;(b: &amp;T)</code>. Cocok kalau <code>T</code> hanya dipakai <b>sekali</b> di tanda tangan. Kalau kamu butuh dua parameter dengan tipe yang sama, pakai bentuk <code>&lt;T&gt;</code> biasa."
      ]
    },
    {
      type: "text",
      html: "<h3>Trait objects: <code>Box&lt;dyn Trait&gt;</code></h3><p>Dua cara memanggil kode \"yang punya trait\":</p><table><thead><tr><th></th><th><b>Static dispatch</b> (<code>impl Trait</code> / <code>&lt;T&gt;</code>)</th><th><b>Dynamic dispatch</b> (<code>Box&lt;dyn Trait&gt;</code>)</th></tr></thead><tbody><tr><td>Cara kerja</td><td>compiler tahu tipe pastinya, kode digandakan</td><td>tipe baru diketahui saat runtime, lewat <i>vtable</i></td></tr><tr><td>Kecepatan</td><td>paling cepat, bisa di-inline</td><td>sedikit tambahan satu lompatan</td></tr><tr><td>Pemakaian</td><td>tipe diketahui saat kompilasi</td><td>tipe berbeda dalam satu koleksi/return</td></tr></tbody></table>"
    },
    {
      type: "example",
      title: "Contoh — Trait objects: Box<dyn Trait>",
      lang: "rust",
      output: false,
      code: `trait Penulis {
    fn tulis(&self) -> String;
}

struct Buku { judul: String }
struct Surat { penerima: String }

impl Penulis for Buku {
    fn tulis(&self) -> String { format!("Buku: {}", self.judul) }
}

impl Penulis for Surat {
    fn tulis(&self) -> String { format!("Surat untuk: {}", self.penerima) }
}

// satu fungsi, tipe hasilnya sama, isinya bisa Buku atau Surat
fn pilih(jenis: u8) -> Box<dyn Penulis> {
    if jenis == 0 {
        Box::new(Buku { judul: String::from("Rust itu Seru") })
    } else {
        Box::new(Surat { penerima: String::from("Budi") })
    }
}

fn main() {
    let dokumen = pilih(0);
    println!("{}", dokumen.tulis());
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">Buku: Rust itu Seru</pre>",
        "<code>Box&lt;dyn Penulis&gt;</code> = \"objek apapun yang menjanjikan <code>Penulis</code>, disimpan di heap agar ukurannya tetap\". Mulailah dengan static dispatch; pakai <code>dyn</code> saat kamu memang butuh tipe campuran."
      ]
    },
    {
      type: "text",
      html: "<h3>Trait bawaan: derive dan <code>Display</code></h3><p>Sebagian besar trait tidak perlu kamu tulis sendiri — cukup minta compiler menghasilkannya lewat <code>#[derive(...)]</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Trait bawaan: derive dan Display",
      lang: "rust",
      output: false,
      code: `#[derive(Debug, Clone, PartialEq, Default)]
struct Mahasiswa {
    nama: String,
    nilai: f64,
}

fn main() {
    let a = Mahasiswa { nama: String::from("Andi"), nilai: 3.5 };
    let b = a.clone();

    println!("{:?}", a); // Debug: mencetak isi struct
    println!("sama? {}", a == b); // PartialEq: membandingkan

    let kosong = Mahasiswa::default(); // Default: semua field nilai awal
    println!("{:?}", kosong);

    let sebagian = Mahasiswa { nama: String::from("Budi"), ..Default::default() };
    println!("{:?}", sebagian);
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">Mahasiswa { nama: "Andi", nilai: 3.5 }
sama? true
Mahasiswa { nama: "", nilai: 0.0 }
Mahasiswa { nama: "Budi", nilai: 0.0 }</pre>`,
        "Untuk tampilan yang <b>enak dibaca user</b> (bukan untuk debugging), implementasikan <code>Display</code>:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Trait bawaan: derive dan Display",
      lang: "rust",
      output: false,
      code: `use std::fmt;

struct Suhu { celsius: f64 }

impl fmt::Display for Suhu {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:.1}°C", self.celsius)
    }
}

fn main() {
    println!("Suhu hari ini: {}", Suhu { celsius: 36.5 });
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">Suhu hari ini: 36.5°C</pre>",
        "<code>{:?}</code> untuk kamu (developer), <code>{}</code> untuk user. Itu saja perbedaannya."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Lupa menulis bound saat memakai operator: <code>fn f&lt;T&gt;(a: T, b: T) -&gt; bool { a &gt; b }</code> → <b>E0277</b> <code>the trait bound T: PartialOrd is not satisfied</code>. Solusinya: tambah <code>&lt;T: PartialOrd&gt;</code>.</li><li>Menulis <code>impl Bentuk for Persegi</code> tapi tidak mengisi metode <b>wajib</b> — compiler akan menolak dan menyebut metode yang hilang. Metode default boleh dilewat.</li><li>Lupa <code>#[derive(Debug)]</code> lalu memakai <code>{:?}</code> atau <code>assert_eq!</code> → juga <b>E0277</b> (butuh <code>Debug</code>, dan <code>assert_eq!</code> juga butuh <code>PartialEq</code>).</li><li>Mengira <code>Box&lt;dyn Trait&gt;</code> selalu lebih lambat dan harus dihindari — biayanya hanya satu lompatan <i>vtable</i>; tukar dengan fleksibilitas tipe campuran.</li><li>Menumpuk bound yang tidak dipakai, atau memakai <code>&lt;T: Trait&gt;</code> pada dua parameter yang justru harus <b>sama tipenya</b> (<code>fn cocok(a: T, b: T)</code>). Tambahkan bound hanya yang dibutuhkan — kode jadi lebih mudah dibaca orang lain.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Buat trait <code>Hewan</code> dengan metode wajib <code>fn suara(&amp;self) -&gt; String</code> dan metode default <code>fn perkenalan(&amp;self)</code> yang mencetak <code>\"Saya {}, suaranya {}\"</code>. Implementasikan untuk <code>Kucing</code> dan <code>Sapi</code>, lalu cetak dari satu fungsi <code>sapa(h: &amp;impl Hewan)</code>.</li><li>Tulis fungsi generik <code>fn ada_duplikat&lt;T: PartialEq&gt;(daftar: &amp;[T]) -&gt; bool</code> yang mengembalikan <code>true</code> kalau ada elemen kembar. Uji dengan <code>Vec&lt;i32&gt;</code> dan <code>Vec&lt;String&gt;</code> di <code>main</code>.</li><li>Buat struct <code>Akun</code> (field <code>nama</code>, <code>saldo</code>, <code>status</code>) dengan derive <code>Debug, Clone, PartialEq, Default</code>. Cetak dengan <code>{:?}</code>, bandingkan dua akun dengan <code>==</code>, dan buat satu akun baru memakai <code>..Default::default()</code>.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Generics</b>",
          "Parameter tipe <code>&lt;T&gt;</code> supaya satu fungsi berlaku untuk banyak tipe."
        ],
        [
          "<b>Trait</b>",
          "Kontrak perilaku (mirip interface) yang bisa diimplementasikan tipe mana pun."
        ],
        [
          "<b>Trait bound</b>",
          "Syarat tipe pada generics, mis. <code>T: PartialOrd + Debug</code>."
        ],
        [
          "<b>Klausa <code>where</code></b>",
          "Bentuk panjang menulis trait bounds agar tetap terbaca."
        ],
        [
          "<b>Monomorphization</b>",
          "Compiler mengganti <code>T</code> dengan tipe konkret dan menggandakan kodenya."
        ],
        [
          "<b><code>impl Trait</code></b>",
          "Sintaks singkat untuk parameter yang menerima tipe tertentu saja."
        ],
        [
          "<b>Trait object</b>",
          "<code>Box&lt;dyn Trait&gt;</code> — objek bertipe tak diketahui saat kompilasi."
        ],
        [
          "<b>Dispatch statis vs dinamis</b>",
          "Pemanggilan langsung (digandakan) vs lewat <i>vtable</i> saat runtime."
        ],
        [
          "<b>Derive</b>",
          "Meminta compiler menghasilkan implementasi trait otomatis."
        ]
      ]
    }
  ],
  recap: [
    "<b>Generics <code>&lt;T&gt;</code></b> menulis logika sekali untuk banyak tipe; ditambah <b>trait bound</b> (<code>&lt;T: PartialOrd&gt;</code>) untuk menyatakan syaratnya. <b>Monomorphization</b>: compiler menggandakan kode saat kompilasi → nol biaya runtime.",
    "<b>Trait</b> = kontrak perilaku; <code>impl Trait for Type</code> mengisi kontraknya, metode default boleh dilewat.",
    "Sintaks bound: <code>&lt;T: Display + Clone&gt;</code> atau <code>where T: Display + Clone</code>.",
    "<b><code>impl Trait</code></b> untuk parameter sekali pakai, <b><code>Box&lt;dyn Trait&gt;</code></b> untuk tipe yang baru diketahui saat runtime.",
    "<b>Derive</b> <code>Debug</code>, <code>Clone</code>, <code>PartialEq</code>, <code>Default</code> membuka <code>{:?}</code>, <code>.clone()</code>, <code>==</code>, dan <code>..Default::default()</code>.",
    "Pola DRY: satu fungsi generik melayani semua tipe yang mengimplementasikan trait yang sama."
  ]
});
