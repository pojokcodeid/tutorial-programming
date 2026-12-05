/* ============================================================
   Pelajaran Fase 2 — Slice: String & Array
   Sumber: materi/rust/07-slice-string-dan-array.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "slice-string-dan-array",
  title: "Slice: String & Array",
  chapter: "Fase 2 — Ownership & Borrowing",
  duration: "30 menit",
  intro: [
    "<b>Slice</b> adalah referensi ke <b>sebagian</b> data yang dimiliki orang lain. Slice <b>tidak memilikinya</b> — dia hanya \"meminjam\" potongan, ikut aturan borrowing dari Pelajaran 6: tidak bisa mengubah, tidak bisa membuat dangling, dan data aslinya bebas kapan pun slice-nya sudah selesai dipakai.",
    "Karena <code>&amp;str</code> menerima <b>semuanya</b>: literal, hasil slicing, dan <code>&amp;String</code> — tanpa memindahkan kepemilikan, tanpa menyalin. Kalau kamu menulis <code>fn sapa(nama: String)</code>, pemanggil yang pakai literal harus <code>.to_string()</code> dulu (membuang-buang alokasi) dan <code>String</code>-nya ikut hilang dari pemanggil."
  ],
  objectives: [
    "Menjelaskan apa itu <b>slice</b>: referensi ke potongan data <b>tanpa memilikinya</b>.",
    "Membedakan <b><code>String</code></b> (milik sendiri, bisa berubah) dan <b><code>&amp;str</code></b> (pinjaman teks).",
    "Memotong teks dengan <code>&amp;s[a..b]</code> dan memahami bahwa indeksnya <b>byte</b>, bukan huruf.",
    "Membaca panic <b>\"byte index ... is not a char boundary\"</b> dan memperbaikinya dengan <code>chars()</code>.",
    "Memakai slice array <code>&amp;[T]</code> sebagai parameter fungsi.",
    "Membangun <b>program pemroses teks</b> yang menerima <code>&amp;str</code> tanpa membuat <code>String</code> baru."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 5–6 (ownership, move, referensi <code>&amp;T</code>/<code>&amp;mut T</code>)</p>"
    },
    {
      type: "text",
      html: "<h3>Apa itu slice?</h3><blockquote>Analoginya: kamu <b>meminjam halaman 10–20 dari buku teman</b>. Kamu tidak membeli bukunya, tidak boleh merobek halamannya, dan begitu selesai membaca, buku itu tetap milik teman — utuh seperti semula.</blockquote><p>Rust punya dua jenis slice yang paling sering dipakai: <b>string slice</b> (<code>&amp;str</code>) dan <b>array slice</b> (<code>&amp;[T]</code>).</p>"
    },
    {
      type: "text",
      html: "<h3><code>String</code> vs <code>&amp;str</code>: siapa punya, siapa pinjam?</h3><table><thead><tr><th></th><th><b><code>String</code></b></th><th><b><code>&amp;str</code> (string slice)</b></th></tr></thead><tbody><tr><td>Kepemilikan</td><td>Milik sendiri, pemiliknya bertanggung jawab <i>drop</i></td><td>Meminjam — tidak memilikinya</td></tr><tr><td>Penyimpanan</td><td>Selalu heap</td><td>Bisa literal (di program) atau potongan <code>String</code></td></tr><tr><td>Bisa berubah?</td><td>Ya, kalau <code>mut</code> (<code>push_str</code>, <code>push</code>, ...)</td><td>Tidak — hanya bisa membaca</td></tr><tr><td>Asal</td><td><code>String::from(...)</code>, <code>.to_string()</code>, input pengguna</td><td>Literal <code>\"teks\"</code>, <code>&amp;s[a..b]</code></td></tr></tbody></table>"
    },
    {
      type: "example",
      title: "Contoh — String vs &str: siapa punya, siapa pinjam?",
      lang: "rust",
      output: false,
      code: `fn tampilkan(pesan: &str) {
    println!("{pesan}");
}

fn main() {
    let dimiliki = String::from("saya punya teks");
    let literal = "saya cuma literal"; // tipenya &str sejak awal

    tampilkan(&dimiliki); // &String otomatis jadi &str (deref coercion)
    tampilkan(literal);
    tampilkan(&dimiliki[0..4]); // slice potongan String -> &str
}`
    },
    {
      type: "text",
      html: "<h4>Kenapa parameter fungsi selalu <code>&amp;str</code>?</h4><blockquote><b>Aturan praktis:</b> fungsi yang hanya membaca teks → terima <b><code>&amp;str</code></b>. Fungsi yang butuh mengubah isi → terima <b><code>&amp;mut String</code></b>.</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Memotong teks: <code>&amp;s[a..b]</code></h3>"
    },
    {
      type: "example",
      title: "Contoh — Memotong teks: &s[a..b]",
      lang: "rust",
      output: false,
      code: `fn main() {
    let s = String::from("halo dunia");
    let awal = &s[0..4];  // 0 inclusive, 4 exclusive -> "halo"
    let sisanya = &s[5..]; // dari byte 5 sampai akhir -> "dunia"
    let semuanya = &s[..]; // seluruh teks
    println!("{awal} | {sisanya} | {semuanya}");
}`,
      explain: [
        "Rentang <code>a..b</code> bersifat <b>mulai termasuk, akhir tidak termasuk</b>. <code>&amp;s[..4]</code> = dari awal, <code>&amp;s[5..]</code> = sampai akhir, <code>&amp;s[..]</code> = semuanya."
      ]
    },
    {
      type: "text",
      html: "<h4>Fear of Rust #1: indeks = byte, bukan huruf</h4><p>String di Rust disimpan sebagai <b>UTF-8</b>, di mana satu huruf bisa memakai 1–4 byte. <code>\"abc\"</code> = 3 byte, tapi <code>\"élan\"</code> = 5 byte (<code>é</code> memakai 2). Kalau kamu memotong di <b>tengah karakter</b>, program <i>panic</i>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Fear of Rust #1: indeks = byte, bukan huruf",
      lang: "rust",
      output: false,
      code: `fn main() {
    let s = "élève"; // 5 huruf, 6 byte
    println!("{}", &s[0..1]);
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">thread 'main' panicked at src/main.rs:3:15:\nbyte index 1 is not a char boundary; it is inside 'é' (bytes 0..2) of `élève`\nnote: run with `RUST_BACKTRACE=1` environment variable to display a backtrace</pre>",
        "Pesannya sangat deskriptif: <i>\"indeks byte 1 bukan batas karakter; ia berada di dalam 'é' (byte 0–2).\"</i> Panic seperti ini sengaja dibuat Rust — lebih baik program berhenti di situ daripada menghasilkan teks korup diam-diam.",
        "Kalau rentangnya melewati panjang teks, pesannya berbeda:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Fear of Rust #1: indeks = byte, bukan huruf",
      lang: "rust",
      output: false,
      code: `fn main() {
    let s = "abc";
    println!("{}", &s[0..5]);
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">thread 'main' panicked at src/main.rs:3:15:\nbyte index 5 is out of bounds of `abc`, which contains 3 bytes\nnote: run with `RUST_BACKTRACE=1` environment variable to display a backtrace</pre>",
        "<b>Solusinya:</b> jangan asal memakai angka untuk non-ASCII — pakai iterasi <code>chars()</code> (bahas di bawah), atau pastikan kamu tahu batas byte yang benar."
      ]
    },
    {
      type: "text",
      html: "<h3>Slice array: <code>&amp;[T]</code></h3><p>Prinsipnya sama — pinjam sebagian elemen array/slice, tanpa memilikinya:</p>"
    },
    {
      type: "example",
      title: "Contoh — Slice array: &[T]",
      lang: "rust",
      output: false,
      code: `fn total(arr: &[i32]) -> i32 {
    arr.iter().sum()
}

fn main() {
    let angka = [10, 20, 30, 40, 50];
    let tengah = &angka[1..3]; // [20, 30]
    println!("tengah = {tengah:?}");
    println!("total semua = {}", total(&angka)); // 150
    println!("total tengah = {}", total(tengah)); // 50
}`,
      explain: [
        "Fungsi <code>total</code> menerima <b><code>&amp;[i32]</code></b> — bukan array berukuran tertentu, bukan <code>Vec</code>. Karena slice sudah membawa <b>alamat + panjang</b>, fungsi ini bisa menerima array berapa pun panjangnya, bahkan hasil slicing lain. Inilah salah satu kekuatan slice: <b>satu fungsi, banyak ukuran data</b>."
      ]
    },
    {
      type: "text",
      html: "<h3>Iterasi teks: <code>chars()</code> dan <code>bytes()</code></h3><p>Karena <code>len()</code> dan indexing bekerja di level <b>byte</b>, untuk teks non-ASCII pakai iterator yang benar:</p>"
    },
    {
      type: "example",
      title: "Contoh — Iterasi teks: chars() dan bytes()",
      lang: "rust",
      output: false,
      code: `fn main() {
    let s = "héllo"; // 5 huruf, 6 byte (é = 2 byte)

    println!("len()          : {}", s.len());           // 6 (byte!)
    println!("chars().count(): {}", s.chars().count()); // 5 (huruf)

    for c in s.chars() {
        print!("{c}|");
    }
    println!(); // h|é|l|l|o|

    for b in s.bytes().take(3) {
        print!("{b} ");
    }
    println!(); // 104 195 169  (kode byte UTF-8 'h', 'é')
}`
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Iterator</th><th>Menghasilkan</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><code>chars()</code></td><td>Setiap karakter <code>char</code></td><td>Menghitung huruf, menampilkan teks, mencari kata</td></tr><tr><td><code>bytes()</code></td><td>Setiap byte <code>u8</code></td><td>Encoding/hex, debugging level bawah</td></tr></tbody></table><p>Karena itu <code>&amp;s[0..1]</code> <b>tidak aman</b> untuk non-ASCII: byte pertama belum tentu satu karakter utuh. Kalau kamu perlu memotong di posisi karakter, cari dulu posisinya dengan <code>s.char_indices()</code> lalu potong memakai indeks byte yang dijamin berada di batas karakter.</p>"
    },
    {
      type: "text",
      html: "<h3>Proyek mini: program pemroses teks</h3><p>Sekarang rangkum semuanya. Program berikut menerima teks sebagai <b><code>&amp;str</code></b> (bukan <code>String</code> baru!) lalu menghitung jumlah kata, panjang rata-rata, dan kata terpanjang — semuanya lewat slice, tanpa alokasi teks tambahan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Proyek mini: program pemroses teks",
      lang: "rust",
      output: false,
      code: `fn analisis(teks: &str) {
    let jumlah_kata = teks.split_whitespace().count();

    let total_panjang: usize = teks
        .split_whitespace()
        .map(|k| k.len())
        .sum();

    let rata_rata = if jumlah_kata > 0 {
        total_panjang as f64 / jumlah_kata as f64
    } else {
        0.0
    };

    let kata_terpanjang = teks.split_whitespace().max_by_key(|k| k.len());

    println!("Jumlah kata      : {jumlah_kata}");
    println!("Rata-rata panjang: {rata_rata:.2}");
    match kata_terpanjang {
        Some(k) => println!("Kata terpanjang  : {k} ({} karakter)", k.len()),
        None => println!("Kata terpanjang  : (tidak ada kata)"),
    }
}

fn main() {
    let teks = "Rust itu seru sekali karena memori aman tanpa garbage collector";
    analisis(teks);
    println!("---");
    analisis(""); // kasus teks kosong
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">Jumlah kata      : 10
Rata-rata panjang: 5.30
Kata terpanjang  : collector (9 karakter)
---
Jumlah kata      : 0
Rata-rata panjang: 0.00
Kata terpanjang  : (tidak ada kata)</pre>`,
        "Perhatikan trik-triknya:"
      ]
    },
    {
      type: "text",
      html: "<ul><li><b><code>split_whitespace()</code></b> membagi teks jadi potongan <code>&amp;str</code> — <b>meminjam</b>, bukan menyalin. Tidak ada <code>String</code> baru yang dibuat di sepanjang program.</li><li><b><code>max_by_key(|k| k.len())</code></b> mengembalikan <code>Option&lt;&amp;str&gt;</code>: <code>Some(kata)</code> kalau ada kata, <code>None</code> kalau teks kosong (makanya program tetap aman untuk <code>analisis(\"\")</code>).</li><li>Kalau ada dua kata sama panjangnya, <code>max_by_key</code> mengembalikan <b>kata terakhir</b> yang ditemui — cukup, karena pertanyaannya hanya \"yang paling panjang\".</li><li>Fungsi menerima <code>&amp;str</code>, jadi pemanggil boleh literal, hasil slicing, atau <code>&amp;String</code> — semuanya bekerja tanpa perubahan kode.</li></ul>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menganggap <code>s.len()</code> = jumlah huruf — untuk UTF-8 <code>s.len()</code> adalah <b>jumlah byte</b>; jumlah huruf pakai <code>s.chars().count()</code>.</li><li>Memotong teks non-ASCII dengan indeks huruf (<code>&amp;s[0..1]</code>) — bisa panic \"byte index ... is not a char boundary\".</li><li>Lupa rentang <code>a..b</code> <b>tidak termasuk</b> <code>b</code> — <code>&amp;s[0..4]</code> menghasilkan 4 byte pertama, bukan 5.</li><li>Menyalin teks ke <code>String</code> baru (<code>to_string()</code>) hanya untuk membaca — padahal parameter <code>&amp;str</code> langsung menerima pinjaman tanpa alokasi.</li><li>Mengabaikan teks kosong: <code>split_whitespace().max_by_key(...)</code> mengembalikan <code>None</code> — tangani dengan <code>match</code>/<code>unwrap_or</code>, jangan <code>unwrap()</code> membabi buta.</li><li>Memakai <code>&amp;arr[1..3]</code> tanpa tahu panjang array → panic \"range end index ... out of bounds\"; cek panjang dulu (<code>arr.len()</code>) bila indeksnya dihitung dari input.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>Potongan aman.</b> Dari <code>let s = \"Pemrograman\";</code>, cetak <code>\"Pemo\"</code> dan <code>\"raman\"</code> dengan slicing, lalu jelaskan kenapa <code>&amp;s[0..1]</code> tidak akan dipakai walau sifatnya ASCII. Estimasi: 6 menit.</li><li><b>Hitung huruf benar.</b> Tulis fungsi <code>fn jumlah_huruf(t: &amp;str) -&gt; usize</code> yang menghitung huruf memakai <code>chars().count()</code>, lalu buktikan hasilnya benar untuk <code>\"café\"</code> (4 huruf, 5 byte). Estimasi: 7 menit.</li><li><b>Slice array.</b> Tulis <code>fn rata_rata(arr: &amp;[f64]) -&gt; f64</code> (kembalikan <code>0.0</code> bila array kosong), panggil dengan seluruh array dan dengan <code>&amp;arr[1..4]</code>. Estimasi: 9 menit.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Slice</b>",
          "Referensi ke sebagian data (<code>&amp;str</code>, <code>&amp;[T]</code>) tanpa memilikinya."
        ],
        [
          "<b><code>&amp;str</code></b>",
          "String slice: pinjaman teks, sering jadi idiom parameter."
        ],
        [
          "<b><code>String</code></b>",
          "Teks milik sendiri di heap, bisa tumbuh dan diubah."
        ],
        [
          "<b>UTF-8</b>",
          "Encoding teks: 1 huruf = 1–4 byte, jadi indeks byte ≠ indeks huruf."
        ],
        [
          "<b>Char boundary</b>",
          "Posisi awal/akhir satu karakter <code>char</code> di antara byte UTF-8."
        ],
        [
          "<b><code>split_whitespace()</code></b>",
          "Iterator pemisah kata yang meminjam, tidak menyalin teks."
        ],
        [
          "<b><code>chars()</code> / <code>bytes()</code></b>",
          "Iterator per karakter / per byte untuk teks."
        ],
        [
          "<b><code>max_by_key</code></b>",
          "Ambil elemen dengan kunci terbesar, mengembalikan <code>Option</code>."
        ],
        [
          "<b>Panic</b>",
          "Berhentinya program saat runtime karena pelanggaran (mis. indeks salah)."
        ],
        [
          "<b>Deref coercion</b>",
          "<code>&amp;String</code> otomatis diperlakukan sebagai <code>&amp;str</code> di titik pemanggilan."
        ]
      ]
    }
  ],
  recap: [
    "<b>Slice = referensi ke potongan data</b>, tidak memilikinya, ikut aturan borrowing.",
    "<b><code>String</code></b> = teks milik sendiri di heap yang bisa berubah; <b><code>&amp;str</code></b> = pinjaman teks (literal atau potongan).",
    "Parameter fungsi yang hanya membaca teks sebaiknya <b><code>&amp;str</code></b> — menerima literal, slice, dan <code>&amp;String</code>.",
    "<code>&amp;s[a..b]</code> memotong pada <b>byte</b>, mulai termasuk, akhir tidak termasuk; salah batas → panic <i>char boundary</i> atau <i>out of bounds</i>.",
    "Untuk non-ASCII pakai <b><code>chars()</code></b> (huruf) dan <b><code>bytes()</code></b> (byte) — jangan asal indeks.",
    "Slice array <b><code>&amp;[T]</code></b> membuat fungsi bisa menerima data berapa pun panjangnya.",
    "Proyek mini: pemroses teks <code>&amp;str</code> dengan <code>split_whitespace</code> + <code>max_by_key</code> — <b>nol alokasi <code>String</code> baru</b>."
  ]
});
