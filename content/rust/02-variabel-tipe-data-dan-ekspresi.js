/* ============================================================
   Pelajaran Fase 1 — Variabel, Tipe Data & Ekspresi
   Sumber: materi/rust/02-variabel-tipe-data-dan-ekspresi.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "variabel-tipe-data-dan-ekspresi",
  title: "Variabel, Tipe Data & Ekspresi",
  chapter: "Fase 1 — Dasar & Tooling",
  duration: "25 menit",
  intro: [
    "Di Rust, variabel <b>tidak bisa diubah</b> kecuali kamu minta eksplisit dengan <code>mut</code>. Analoginya: label di kotak arsip. Kalau labelnya tertulis \"DRAFT\", kamu tidak boleh diam-diam mengganti isinya — harus ubah statusnya secara resmi.",
    "<b>Shadowing</b> = mendeklarasikan variabel baru dengan <b>nama yang sama</b>. Beda mendasar dengan <code>mut</code>: shadowing boleh <b>mengganti tipe</b>, <code>mut</code> tidak."
  ],
  objectives: [
    "Membedakan <code>let</code> (imut) dan <code>let mut</code>, serta menjelaskan kenapa Rust default-nya imut.",
    "Memakai <b>shadowing</b> untuk \"menimpa\" nama variabel dengan aman.",
    "Memilih tipe skalar yang tepat: <code>i32</code>/<code>u64</code>/<code>usize</code>, <code>f32</code>/<code>f64</code>, <code>bool</code>, <code>char</code>.",
    "Membaca literal angka (<code>_</code>, hex, oktal, biner, suffix tipe) dan melakukan casting <code>as</code> dengan sadar risiko overflow.",
    "Mendeklarasikan <b>tuple</b> dan <b>array</b>, mengakses isinya, dan menghindari <i>index out of bounds</i>.",
    "Menjelaskan bedanya <b>ekspresi vs pernyataan</b> dan membaca error <code>mismatched types</code> yang muncul karena titik koma."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 1 — Pengenalan Rust &amp; Tooling (Rust terpasang, bisa <code>cargo new</code> dan <code>cargo run</code>)</p>"
    },
    {
      type: "text",
      html: "<h3><code>let</code>: imut adalah default</h3>"
    },
    {
      type: "example",
      title: "Contoh — let: imut adalah default",
      lang: "rust",
      output: false,
      code: `fn main() {
    let jumlah = 5;   // imut: tidak boleh diubah
    let mut skor = 0; // mut: boleh diubah
    skor = skor + 10;
    println!("{} {}", jumlah, skor); // 5 10
}`,
      explain: [
        "Coba tambahkan <code>jumlah = 10;</code> sebelum <code>println!</code> — compiler menolak:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0384]: cannot assign twice to immutable variable `jumlah`\n --&gt; src/main.rs:5:5\n  |\n2 |     let jumlah = 5;\n  |         ------ first assignment to immutable variable\n5 |     jumlah = 10;\n  |     ^^^^^^ cannot assign twice to immutable variable</pre>",
        "<b>Kenapa begini?</b> Perubahan tak terduga adalah sumber bug: nilai berubah di satu sudut kode sementara kode di sudut lain mengasumsikan nilai lama. Dengan imut sebagai default, perubahan hanya terjadi di tempat yang kamu izinkan — dan itu juga memudahkan saat multi-thread (Pelajaran 21)."
      ]
    },
    {
      type: "text",
      html: "<h3>Shadowing: menumpuk nama, bukan mengubah nilai lama</h3>"
    },
    {
      type: "example",
      title: "Contoh — Shadowing: menumpuk nama, bukan mengubah nilai lama",
      lang: "rust",
      output: false,
      code: `fn main() {
    let x = 5;
    let x = x + 1;   // x baru = 6 (x lama masih hidup di baliknya)
    let x = x * 2;   // x baru = 12
    println!("x = {}", x); // 12

    // Shadowing boleh mengganti tipe:
    let spasi = "   ";        // &str
    let spasi = spasi.len();  // sekarang usize
    println!("panjang spasi = {}", spasi); // 3
}`,
      explain: [
        "Shadowing berguna saat kamu ingin \"mengubah\" nilai jadi bentuk lain tanpa mempertahankan bentuk lama — mis. membaca input sebagai teks lalu mengubahnya jadi angka (dipakai di Pelajaran 4)."
      ]
    },
    {
      type: "text",
      html: "<h3>Tipe skalar</h3><table><thead><tr><th>Tipe</th><th>Rentang (umum)</th><th>Catatan</th></tr></thead><tbody><tr><td><code>i8</code> … <code>i64</code></td><td><code>i8</code>: −128…127 s/d <code>i64</code>: ±9.2 × 10¹⁸</td><td>Bilangan <b>bulat bertanda</b>. Default literal: <code>i32</code></td></tr><tr><td><code>u8</code> … <code>u64</code></td><td><code>u8</code>: 0…255 s/d <code>u64</code>: 0…18.4 × 10¹⁸</td><td>Bilangan <b>tanpa tanda</b> (tidak bisa negatif)</td></tr><tr><td><code>isize</code> / <code>usize</code></td><td>Ikut arsitektur (32 atau 64 bit)</td><td><code>usize</code> dipakai untuk <b>indeks array</b> dan panjang koleksi</td></tr><tr><td><code>f32</code> / <code>f64</code></td><td>±3.4 × 10³⁸ (7–8 / 15–16 digit)</td><td>Desimal. Default literal <code>1.0</code>: <code>f64</code></td></tr><tr><td><code>bool</code></td><td><code>true</code> / <code>false</code></td><td>1 byte; <b>tidak</b> ada <code>1</code>/<code>0</code> sebagai boolean</td></tr><tr><td><code>char</code></td><td>Semua karakter Unicode</td><td><b>4 byte</b>, kutip satu: <code>'a'</code>, <code>'🦀'</code>, <code>'😀'</code></td></tr></tbody></table>"
    },
    {
      type: "example",
      title: "Contoh — Tipe skalar",
      lang: "rust",
      output: false,
      code: `fn main() {
    let negatif: i8 = -128;
    let positif: u8 = 255;
    let panjang: usize = 10;  // ukuran/indeks, selalu non-negatif
    let pi: f64 = 3.141592653589793;
    let aktif: bool = true;
    let huruf: char = '🦀';   // char = 1 karakter Unicode, bukan 1 byte
    println!("{} {} {} {} {} {}", negatif, positif, panjang, pi, aktif, huruf);
}`
    },
    {
      type: "text",
      html: "<h3>Literal angka, casting, dan overflow</h3>"
    },
    {
      type: "example",
      title: "Contoh — Literal angka, casting, dan overflow",
      lang: "rust",
      output: false,
      code: `fn main() {
    let juta = 1_000_000;      // digit separator _
    let hex = 0xff;            // 255
    let oktal = 0o377;         // 255
    let biner = 0b1111_1111;   // 255
    let besar = 10u64;         // suffix tipe eksplisit
    let kecil = 3.14f32;       // suffix tipe eksplisit
    println!("{} {} {} {} {} {}", juta, hex, oktal, biner, besar, kecil);
}`,
      explain: [
        "<b>Casting dengan <code>as</code></b> — konversi ke tipe yang lebih kecil <b>memotong</b> (truncation), bukan error:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Literal angka, casting, dan overflow",
      lang: "rust",
      output: false,
      code: `fn main() {
    let besar: u16 = 300;
    let kecil: u8 = besar as u8;   // 300 = 0b1_0010_1100 → jadi 44
    let bulat: i32 = 3;
    let desimal: f64 = bulat as f64;
    println!("kecil = {}, desimal = {}", kecil, desimal); // kecil = 44, desimal = 3
}`
    },
    {
      type: "text",
      html: "<h4>Overflow: panik (debug) vs wrap (release)</h4>"
    },
    {
      type: "example",
      title: "Contoh — Overflow: panik (debug) vs wrap (release)",
      lang: "rust",
      output: false,
      code: `fn main() {
    let a: u8 = 200;
    let b: u8 = 100;
    let jumlah = a + b; // 300 melebihi 255!
    println!("{}", jumlah);
}`,
      explain: [
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">thread 'main' panicked at src/main.rs:5:18:\nattempt to add with overflow\nnote: run with `RUST_BACKTRACE=1` environment variable to display a backtrace</pre>"
      ]
    },
    {
      type: "text",
      html: "<ul><li><b><code>cargo run</code> (debug)</b> → panic saat program jalan:</li></ul><ul><li><b><code>cargo run --release</code></b> → <b>wrap-around</b>: 300 − 256 = <code>44</code>. Tidak error, tapi hasilnya \"aneh\".</li><li>Cara aman bila tahu nilainya bisa mentok: <code>a.saturating_add(b)</code> → hasilnya mentok di <code>255</code>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Komponen 1: tuple</h3><p><b>Tuple</b> = kumpulan nilai campuran tipe, panjangnya tetap.</p>"
    },
    {
      type: "example",
      title: "Contoh — Komponen 1: tuple",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mahasiswa: (&str, u8, f32) = ("Budi", 21, 3.75);
    // Destructuring: memecah tuple jadi beberapa variabel
    let (nama, umur, ipk) = mahasiswa;
    println!("{} umur {} IPK {}", nama, umur, ipk);
    // Akses lewat indeks (mulai dari 0)
    println!("elemen 0 = {}, elemen 1 = {}", mahasiswa.0, mahasiswa.1);
}`
    },
    {
      type: "text",
      html: "<ul><li>Indeks memakai <code>.0</code>, <code>.1</code> (titik, bukan kurung siku).</li><li><b>Unit <code>()</code></b> = tipe \"tidak ada nilai yang berguna\" — fungsi tanpa <code>return</code> mengembalikan <code>()</code>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Komponen 2: array</h3><p><b>Array</b> = semua elemen <b>satu tipe</b> dan <b>panjangnya tetap</b> saat deklarasi. Beda dari array di Python/JS yang bisa memanjang.</p>"
    },
    {
      type: "example",
      title: "Contoh — Komponen 2: array",
      lang: "rust",
      output: false,
      code: `fn main() {
    let nilai: [i32; 5] = [90, 85, 78, 92, 88]; // tipe [T; N]
    println!("nilai[0] = {}", nilai[0]);
    println!("panjang = {}", nilai.len());
    for n in nilai.iter() {
        println!("{}", n);
    }
    // println!("{}", nilai[5]); // panjangnya 5 → indeks 5 di luar rentang
}`,
      explain: [
        "Akses di luar rentang <b>bukan</b> error compiler, tapi panic saat program jalan:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">thread 'main' panicked at src/main.rs:8:19:
index out of bounds: the len is 5 but the index is 5</pre>`
      ]
    },
    {
      type: "text",
      html: "<h3><code>const</code> vs <code>static</code></h3>"
    },
    {
      type: "example",
      title: "Contoh — const vs static",
      lang: "rust",
      output: false,
      code: `const MAKS: u32 = 100;                  // konstanta kompilasi
static NAMA_APP: &str = "Belajar Rust"; // static: punya lokasi memori tetap

fn main() {
    println!("maks = {}, app = {}", MAKS, NAMA_APP);
}`
    },
    {
      type: "text",
      html: "<table><thead><tr><th></th><th><code>const</code></th><th><code>static</code></th></tr></thead><tbody><tr><td>Nilai</td><td>Wajib konstan saat kompilasi</td><td>Boleh ada lokasi memori tetap</td></tr><tr><td>Pemakaian</td><td>Di-<i>inline</i> di tempat dipakai</td><td>Dirujuk sebagai lokasi</td></tr><tr><td>Paling umum</td><td>Konstanta sederhana (yang 95% kamu pakai)</td><td>Status global, mis. tabel lookup</td></tr></tbody></table><p>Keduanya <b>imut secara default</b> — perubahannya tidak diizinkan sama sekali.</p>"
    },
    {
      type: "text",
      html: "<h3>Ekspresi vs pernyataan — inti yang paling penting</h3><p>Di Rust, <b>hampir semua hal adalah ekspresi</b> (punya nilai). <b>Pernyataan</b> adalah hal yang <i>tidak</i> punya nilai yang bisa dipakai.</p>"
    },
    {
      type: "example",
      title: "Contoh — Ekspresi vs pernyataan — inti yang paling penting",
      lang: "rust",
      output: false,
      code: "fn main() {\n    // PERNYATAAN: `let` tidak menghasilkan nilai\n    let a = 5;\n    // EKSPRESI: blok { } punya nilai — yaitu ekspresi terakhirnya\n    let b = {\n        let x = 3;\n        x * 2 // tanpa titik koma → inilah nilai blok\n    };\n    println!(\"a = {}, b = {}\", a, b); // a = 5, b = 6\n}",
      explain: [
        "Kalau kamu menambahkan titik koma pada <code>x * 2;</code>, ia berubah jadi pernyataan dan nilai blok menjadi <code>()</code>:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Ekspresi vs pernyataan — inti yang paling penting",
      lang: "rust",
      output: false,
      code: `fn main() {
    let hasil: i32 = {
        let x = 3;
        x * 2; // titik koma! nilai blok kini ()
    };
    println!("hasil = {}", hasil);
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0308]: mismatched types\n --&gt; src/main.rs:5:9\n  |\n4 |     let hasil: i32 = {\n  |                      - expected `i32` because of this\n...\n6 |         x * 2;\n  |         ^^^^^^ expected `i32`, found `()`\n  |\n  = note: expected type `i32`\n             found type `()`</pre>"
      ]
    },
    {
      type: "text",
      html: "<blockquote><b>Aturan jempol:</b> titik koma = \"buang nilainya\". Mau nilai dipakai? Jangan taruh titik koma di ekspresi terakhir.</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Type inference: Rust menebak tipe untukmu</h3><p>Kamu tidak perlu menulis tipe di mana-mana — Rust menyebarkan informasi tipe dari pemakaian:</p>"
    },
    {
      type: "example",
      title: "Contoh — Type inference: Rust menebak tipe untukmu",
      lang: "rust",
      output: false,
      code: `fn main() {
    let angka = 42;        // ditebak i32 (default integer)
    let desimal = 2.5;     // ditebak f64 (default float)
    let teks = "rust";     // ditebak &str
    let hasil = angka + 1; // ikut tipe angka → i32
    println!("{} {} {} {}", angka, desimal, teks, hasil);
}`,
      explain: [
        "Anotasi tipe tetap ditulis saat: (1) literal ambigu, (2) hasil <code>parse()</code>, atau (3) agar niatmu jelas — mis. <code>let panjang: u64 = 10_000;</code>."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li><b>Lupa <code>mut</code></b> lalu menyalahkan compiler: <code>let x = 5; x = 6;</code> → error <b>E0384</b>. Solusinya <code>let mut x</code>.</li><li><b>Mengira shadowing = <code>mut</code>.</b> Shadowing membuat <i>binding baru</i>; <code>mut</code> mengizinkan isi <i>binding yang sama</i> diubah. Shadowing juga satu-satunya cara aman mengganti <b>tipe</b> sebuah nama.</li><li><b>Campur tipe tanpa sadar</b>: <code>let x = 5; let y = x + 1.0;</code> → <code>i32</code> tidak bisa dijumlah <code>f64</code> (error E0308). Pilih satu: <code>5.0 + 1.0</code> atau <code>x as f64 + 1.0</code>.</li><li><b>Menambah titik koma di ekspresi terakhir</b> — nilai langsung jadi <code>()</code> dan muncul <code>mismatched types</code>. Juga hindari <code>let y = (let x = 5);</code> — <code>let</code> adalah pernyataan, bukan ekspresi.</li><li><b>Menganggap array bisa memanjang</b> seperti Python — panjang sudah dikunci <code>[i32; 5]</code>; dan indeksnya dicek <i>saat jalan</i>, bukan kompilasi → panik <code>index out of bounds</code>. Butuh dinamis? Itu <code>Vec&lt;T&gt;</code> (Pelajaran 13).</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tulis program yang menyimpan <b>suhu Celsius dan Fahrenheit</b> sebagai <code>const</code>, lalu cetak keduanya. Tambahkan <code>let mut</code> untuk \"pembacaan sensor\" yang berubah 3 kali, dan buktikan lewat error bahwa tanpa <code>mut</code> compiler menolak (catat kode errornya).</li><li>Deklarasikan tuple <code>(&amp;str, u32, [i32; 3])</code> berisi data temanmu, pecah dengan destructuring, lalu cetak elemen ke-3 dari array-nya. Setelah itu coba akses indeks <code>3</code> dan catat pesan paniknya.</li><li>Buat variabel <code>let angka = 255u8;</code> lalu tambahkan <code>1</code> dengan <code>+</code>. Jalankan versi debug dan <code>--release</code>, bandingkan hasilnya, lalu perbaiki kode memakai <code>saturating_add</code>.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>imut / <code>mut</code></b>",
          "Tidak boleh diubah / boleh diubah setelah deklarasi."
        ],
        [
          "<b>shadowing</b>",
          "Mendeklarasikan variabel baru dengan nama yang sama."
        ],
        [
          "<b>literal</b>",
          "Penulisan nilai langsung di kode (<code>0xff</code>, <code>1_000</code>, <code>3.14f32</code>)."
        ],
        [
          "<b>casting</b>",
          "Konversi tipe eksplisit dengan <code>as</code>."
        ],
        [
          "<b>overflow</b>",
          "Nilai keluar dari rentang tipe; panic (debug) atau wrap (release)."
        ],
        [
          "<b>tuple</b>",
          "Kumpulan nilai bertipe campuran dengan panjang tetap."
        ],
        [
          "<b>ekspresi vs pernyataan</b>",
          "Hal yang bernilai vs hal yang tidak menghasilkan nilai."
        ]
      ]
    }
  ],
  recap: [
    "<code>let</code> = imut (default), <code>let mut</code> = boleh diubah; imut dipilih untuk mencegah perubahan tak terduga.",
    "<b>Shadowing</b> = deklarasi baru bernama sama; boleh ganti tipe, beda dari <code>mut</code>.",
    "Tipe skalar: integer (<code>i</code>/<code>u</code>, default <code>i32</code>), float (<code>f32</code>/<code>f64</code>, default <code>f64</code>), <code>bool</code>, <code>char</code> (Unicode 4 byte).",
    "Literal: <code>_</code> pemisah digit, <code>0x</code>/<code>0o</code>/<code>0b</code>, suffix tipe (<code>10u64</code>), casting <code>as</code> (bisa <b>memotong</b>).",
    "<b>Overflow</b>: debug = panic, release = wrap. Pakai <code>saturating_add</code> bila perlu aman.",
    "<b>Tuple</b> (tipe campuran, indeks <code>.0</code>) dan <b>array</b> (<code>[T; N]</code>, panjang tetap, indeks <code>usize</code>); <code>const</code> untuk konstanta kompilasi, <code>static</code> untuk lokasi memori tetap.",
    "<b>Ekspresi vs pernyataan</b>: blok bernilai, titik koma membuang nilai → sumber error <code>mismatched types</code>."
  ]
});
