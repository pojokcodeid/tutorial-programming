/* ============================================================
   Pelajaran Fase 2 — References & Borrowing
   Sumber: materi/rust/06-references-dan-borrowing.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "references-dan-borrowing",
  title: "References & Borrowing",
  chapter: "Fase 2 — Ownership & Borrowing",
  duration: "25 menit",
  intro: [
    "Pelajaran 5 membahas bahwa meneruskan <code>String</code> ke fungsi berarti <b>memindahkan kepemilikan</b>:",
    "Tanda <code>&amp;</code> berarti <b>referensi</b> (pinjaman) — kamu memberi orang lain <i>alamat</i> datanya, bukan datanya sendiri."
  ],
  objectives: [
    "Menjelaskan perbedaan <b><code>&amp;T</code></b> (pinjaman immutable) dan <b><code>&amp;mut T</code></b> (pinjaman mutable).",
    "Menyebutkan aturan <i>borrow checker</i>: <b>banyak <code>&amp;</code> ATAU satu <code>&amp;mut</code>, tidak campur</b>.",
    "Menulis fungsi yang meminjam data (<code>hitung_panjang(s: &amp;String)</code>) dan memilih idiom <code>&amp;str</code>.",
    "Membaca error <b>E0499</b> dan <b>E0502</b> sampai bisa memperbaikinya.",
    "Mendefinisikan <b>data race</b> dan menjelaskan kenapa Rust bisa mencegahnya <b>saat kompilasi</b>.",
    "Menjelaskan <b>dangling reference</b> dan kenapa Rust menolaknya (E0515)."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 5 (ownership, move, clone, drop)</p>"
    },
    {
      type: "text",
      html: "<h3>Masalahnya: pindah kepemilikan atau tidak?</h3>"
    },
    {
      type: "example",
      title: "Contoh — Masalahnya: pindah kepemilikan atau tidak?",
      lang: "rust",
      output: false,
      code: `fn hitung_panjang(s: String) -> usize {
    s.len()
} // s ikut di-drop di sini

fn main() {
    let s = String::from("halo dunia");
    let n = hitung_panjang(s); // s pindah ke fungsi
    println!("panjang: {n}");
    // println!("{s}"); // kalau diaktifkan -> error E0382
}`,
      explain: [
        "Padahal kamu cuma mau <b>membaca</b> teksnya — tidak ada niat mengubah atau menyimpan. Memindahkan kepemilikan untuk sekadar membaca itu terlalu mahal dan merepotkan.",
        "Solusinya: <b>pinjam</b> (<i>borrow</i>). Pemiliknya tetap di tempat; fungsi hanya memegang \"kartu akses\" sementara."
      ]
    },
    {
      type: "text",
      html: "<h3>Referensi immutable: <code>&amp;T</code></h3>"
    },
    {
      type: "example",
      title: "Contoh — Referensi immutable: &T",
      lang: "rust",
      output: false,
      code: `fn hitung_panjang(s: &String) -> usize {
    s.len() // boleh membaca, tidak boleh mengubah
}

fn main() {
    let s = String::from("halo dunia");
    let n = hitung_panjang(&s); // &s = pinjam, s tetap milik kita
    let r1 = &s; // boleh banyak sekaligus...
    let r2 = &s; // ...karena semua hanya membaca
    println!("{n} | {r1} | {r2}");
    println!("{s}"); // s masih hidup dan sah!
}`,
      explain: [
        "Aturan pertama: <b>sebanyak mungkin <code>&amp;T</code> boleh hidup bersamaan.</b> Semua hanya pembaca, tidak ada yang bisa mengubah data, jadi tidak ada konflik."
      ]
    },
    {
      type: "text",
      html: "<h3>Referensi mutable: <code>&amp;mut T</code></h3><p>Kalau fungsi memang harus <b>mengubah</b> datanya, pinjamannya jadi <code>&amp;mut</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Referensi mutable: &mut T",
      lang: "rust",
      output: false,
      code: `fn tambah_tanda(s: &mut String) {
    s.push_str("!");
}

fn main() {
    let mut s = String::from("halo");
    tambah_tanda(&mut s); // pinjam mutabel, bukan dipindah
    println!("{s}"); // halo!
    println!("{s}"); // s tetap di sini — kepemilikan tidak berpindah
}`
    },
    {
      type: "text",
      html: "<blockquote>Catatan: untuk meminjam secara mutable, variabel pemiliknya harus dideklarasikan <code>let mut</code>. Kalau tidak, error E0596: \"cannot borrow <code>s</code> as mutable, as it is not declared as mutable\".</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Aturan borrow checker, dirangkum</h3><p>Cukup <b>dua aturan emas</b> — semua error borrowing berasal dari sini:</p><ol><li><b>Bisa banyak pinjaman immutable (<code>&amp;T</code>) <i>atau</i> tepat satu pinjaman mutable (<code>&amp;mut T</code>) pada satu waktu — tidak boleh campur.</b> (1 mut XOR banyak immut)</li><li><b>Referensi harus selalu valid</b> — tidak boleh ada yang menunjuk data yang sudah keluar scope (<i>dangling</i>).</li></ol>"
    },
    {
      type: "example",
      title: "Contoh — Aturan borrow checker, dirangkum",
      lang: "text",
      output: false,
      code: `Banyak pembaca:    &s    &s    &s    &s     ✅ boleh
Satu penulis:             &mut s           ✅ boleh (sendirian)
Campur:            &s          &mut s      ❌ ditolak compiler
Dua penulis:            &mut s  &mut s     ❌ ditolak compiler`
    },
    {
      type: "text",
      html: "<h3>Contoh nyata: <code>hitung_panjang(s: &amp;String)</code></h3>"
    },
    {
      type: "example",
      title: "Contoh — Contoh nyata: hitung_panjang(s: &String)",
      lang: "rust",
      output: false,
      code: `fn hitung_panjang(s: &String) -> usize {
    s.len()
}

fn main() {
    let s = String::from("rust itu seru");
    let n = hitung_panjang(&s);
    println!("{n} karakter — teks asli masih '{s}'");
}`
    },
    {
      type: "text",
      html: "<h4>Lalu kenapa idiom yang dipakai <code>&amp;str</code>, bukan <code>&amp;String</code>?</h4><p><code>&amp;String</code> selalu terikat pada tipe <code>String</code> tertentu. <code>&amp;str</code> jauh lebih luas: literal <code>\"halo\"</code> <i>sudah</i> <code>&amp;str</code>, dan <code>&amp;String</code> otomatis bisa dikoersi jadi <code>&amp;str</code>. Jadi fungsi berikut menerima <b>keduanya</b> tanpa ragu:</p>"
    },
    {
      type: "example",
      title: "Contoh — Lalu kenapa idiom yang dipakai &str, bukan &String?",
      lang: "rust",
      output: false,
      code: `fn tampilkan(pesan: &str) {
    println!("{pesan}");
}

fn main() {
    let dimiliki = String::from("dari String");
    let literal = "dari literal";
    tampilkan(&dimiliki); // &String -> &str (deref coercion)
    tampilkan(literal);   // literal memang &str sejak awal
}`
    },
    {
      type: "text",
      html: "<blockquote><b>Aturan praktis:</b> kalau fungsi hanya <i>membaca</i> teks, terima <code>&amp;str</code>. Kalau butuh mengubah isi, terima <code>&amp;mut String</code>. Pembahasan <code>&amp;str</code> lebih lengkap di Pelajaran 7.</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Error E0499: dua pinjaman mutable sekaligus</h3>"
    },
    {
      type: "example",
      title: "Contoh — Error E0499: dua pinjaman mutable sekaligus",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut s = String::from("hello");
    let r1 = &mut s;
    let r2 = &mut s;
    println!("{r1} {r2}");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0499]: cannot borrow `s` as mutable more than once at a time\n --&gt; src/main.rs:4:14\n  |\n3 |     let r1 = &amp;mut s;\n  |                  - first mutable borrow occurs here\n4 |     let r2 = &amp;mut s;\n  |              ^^^^^^ second mutable borrow occurs here\n5 |     println!(\"{r1} {r2}\");\n  |               --- first borrow later used here</pre>",
        "Artinya: <i>\"<code>s</code> dipinjam mutable dua kali pada saat yang bersamaan.\"</i> Kenapa dilarang? Kalau <code>r1</code> dan <code>r2</code> sama-sama menulis, perubahan siapa yang menang? Tidak ada jawaban yang benar — itu resep bug.",
        "<b>Perbaikinya:</b> pakai bertahap — <code>r1</code> selesai dipakai <i>baru</i> <code>r2</code> mulai:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Error E0499: dua pinjaman mutable sekaligus",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut s = String::from("hello");
    let r1 = &mut s;
    println!("{r1}"); // r1 selesai dipakai
    let r2 = &mut s;
    println!("{r2}"); // r2 baru mulai — boleh!
}`
    },
    {
      type: "text",
      html: "<h3>Error E0502: campur pembaca dan penulis</h3>"
    },
    {
      type: "example",
      title: "Contoh — Error E0502: campur pembaca dan penulis",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut s = String::from("hello");
    let r1 = &s;
    let r2 = &mut s;
    println!("{r1} {r2}");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0502]: cannot borrow `s` as mutable because it is also borrowed as immutable\n --&gt; src/main.rs:4:14\n  |\n3 |     let r1 = &amp;s;\n  |              -- immutable borrow occurs here\n4 |     let r2 = &amp;mut s;\n  |               ^^^^^ mutable borrow occurs here\n5 |     println!(\"{r1} {r2}\");\n  |               -- immutable borrow later used here</pre>",
        "Artinya: <i>\"<code>s</code> dipinjam mutable sementara masih ada pinjaman immutable yang belum selesai.\"</i> Bayangkan <code>r1</code> sedang membaca isi teks, tiba-tiba <code>r2</code> mengubahnya di tengah jalan — pembacaan <code>r1</code> jadi tidak konsisten.",
        "<b>Perbaikinya:</b> pastikan semua pembaca selesai sebelum penulis mulai:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Error E0502: campur pembaca dan penulis",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut s = String::from("hello");
    let r1 = &s;
    println!("{r1}"); // pembacaan selesai
    let r2 = &mut s;
    s.push_str("!");
    println!("{r2}");
}`
    },
    {
      type: "text",
      html: "<h3>Data race dan bagaimana Rust mencegahnya</h3><p><b>Data race</b> terjadi ketika <b>dua thread</b> mengakses data yang sama <b>secara bersamaan</b>, dengan syarat:</p><ol><li>Minimal satu thread <b>menulis</b> (bukan dua pembaca), <b>dan</b></li><li>Tidak ada sinkronisasi antar thread, <b>dan</b></li><li>Aksesnya terjadi di <b>timing yang tidak menentu</b> (race) — makanya hasilnya tidak bisa direproduksi konsisten.</li></ol><p>Contoh kasarnya: thread A membaca saldo sementara thread B menulis saldo — hasil akhirnya bisa saldo lama, saldo baru, atau setengah-setengah, tergantung siapa \"menang\" di nanosecond itu.</p><p>Di bahasa tanpa penjaga, bug ini <b>muncul di produksi dan sulit direproduksi</b>. Rust mencegahnya <b>sebelum program jalan</b>: karena hanya boleh ada <b>satu <code>&amp;mut</code></b> pada satu waktu dan tidak boleh ada <code>&amp;</code> saat <code>&amp;mut</code> aktif, kombinasi \"dua penulis\" atau \"pembaca + penulis\" <b>tidak bisa ditulis sama sekali</b> dalam kode yang lolos kompilasi. Itulah kenapa Rust menyebutnya <i>fearless concurrency</i> — bagian ini dibahas lagi mendalam di pelajaran Threads &amp; Concurrency.</p>"
    },
    {
      type: "text",
      html: "<h3>Dangling reference: pinjaman yang menggantung</h3><p><b>Dangling reference</b> adalah referensi yang menunjuk ke memori yang sudah dibebaskan — \"membeli\" data yang sudah tidak ada. Di bahasa lain ini penyebab <i>use-after-free</i> yang berbahaya; Rust menolaknya sejak kompilasi.</p>"
    },
    {
      type: "example",
      title: "Contoh — Dangling reference: pinjaman yang menggantung",
      lang: "rust",
      output: false,
      code: `fn pinjam_lokal() -> &String {
    let s = String::from("halo");
    &s // s di-drop saat fungsi selesai -> pinjaman jadi gantung!
}

fn main() {
    let r = pinjam_lokal();
    println!("{r}");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0515]: cannot return value referencing local variable `s`\n --&gt; src/main.rs:3:5\n  |\n2 |     let s = String::from(\"halo\");\n  |         - local variable declared here\n3 |     &amp;s\n  |     ^^ returns a value referencing data owned by the current function</pre>"
      ]
    },
    {
      type: "text",
      html: "<blockquote>Analoginya: kamu <b>meminjam bayangan</b> orang yang sudah meninggalkan ruangan. Begitu <code>s</code> keluar scope, memorinya dilepas, dan <code>r</code> jadi penunjuk ke ruang kosong — Rust menolaknya dengan pesan yang jelas: <i>mengembalikan nilai yang merujuk variabel lokal</i>.</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Kenapa membatasi mutabilitas justru memudahkan?</h3><p>Awalnya terasa \"ketat\", tapi begitu terbiasa, aturan ini justru menghemat otakmu:</p><ul><li><b>Data yang hanya bisa dibaca bisa dipakai dari mana saja</b> — tidak ada yang diam-diam mengubahnya di tengah perjalanan fungsi, jadi kamu tidak perlu menebak-nebak isinya.</li><li><b>Perubahan selalu terlihat dan terpusat</b> — hanya pemegang <code>&amp;mut</code> yang boleh menulis, jadi saat ada bug soal data, daftar tersangkanya kecil.</li><li><b>Bug pindah dari runtime ke kompilasi</b> — data race, dangling, dan pemakaian setelah move ditangkap <code>cargo build</code>, bukan crash tengah malam di server.</li><li><b>Alasan tentang kode jadi lokal</b> — cukup lihat siapa yang memegang <code>&amp;mut</code> saat itu, tanpa harus membaca seluruh program.</li></ul><blockquote>Baca lebih lanjut di <a href=\"https://doc.rust-lang.org/book/\" target=\"_blank\" rel=\"noopener\">The Rust Programming Language</a> — bab References and Borrowing adalah inti dari seluruh bahasa ini.</blockquote>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Mengira <code>&amp;mut</code> bisa dipakai banyak orang sekaligus — aturannya <b>satu mut ATAU banyak immut</b>, tidak boleh campur (E0499/E0502).</li><li>Menganggap fungsi dengan parameter <code>String</code> (bukan <code>&amp;String</code>) hanya \"membaca\" — sebenarnya kepemilikan dipindah dan data di-drop di dalam fungsi.</li><li>Mengembalikan referensi ke variabel lokal fungsi (E0515) — setelah fungsi selesai, datanya sudah dilepas.</li><li>Lupa bahwa <code>println!</code> ikut \"memegang\" pinjaman — setelah <code>let r = &amp;mut s;</code> dipakai di <code>println!</code>, pinjaman itu baru berakhir; jangan mulai pinjaman baru sebelumnya selesai.</li><li>Mengira data race cuma masalah <i>runtime</i> — di Rust, kombinasi yang memicunya <b>sudah ditolak saat kompilasi</b>.</li><li>Menambah <code>mut</code> di mana-mana karena malas membaca error — hampir semua error E0502 selesai dengan <b>mengatur urutan</b> pinjaman, bukan menambah <code>mut</code>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>Perbaiki E0499.</b> Kode ini gagal kompilasi: <code>let mut s = String::from(\"rust\"); let a = &amp;mut s; let b = &amp;mut s; println!(\"{a} {b}\");</code>. Ubah urutannya agar <code>a</code> dan <code>b</code> tidak hidup bersamaan, lalu pastikan hasil cetaknya sama. Estimasi: 6 menit.</li><li><b>Perbaiki E0502.</b> <code>let mut s = String::from(\"halo\"); let baca = &amp;s; s.push_str(\"!\"); println!(\"{baca} {s}\");</code> — tentukan baris mana yang membuat pinjaman pembaca masih hidup saat penulis mulai, lalu tulis ulang agar lolos kompilasi. Estimasi: 7 menit.</li><li><b>Tulis fungsi pinjam.</b> Buat <code>fn akhir_kalimat(s: &amp;str) -&gt; &amp;str</code> yang mengembalikan teks setelah spasi pertama (bisa pakai <code>split_once(' ')</code>, kembalikan <code>None</code>-nya sebagai teks kosong bila tidak ada spasi), lalu panggil dari <code>String</code> pemilik di <code>main</code>. Estimasi: 10 menit.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Reference / borrow</b>",
          "Pinjaman data lewat <code>&amp;</code>; kepemilikan tetap di pemilik asli."
        ],
        [
          "<b><code>&amp;T</code></b>",
          "Pinjaman immutable (hanya boleh membaca); banyak boleh bersamaan."
        ],
        [
          "<b><code>&amp;mut T</code></b>",
          "Pinjaman mutable (boleh menulis); hanya satu pada satu waktu."
        ],
        [
          "<b>Borrow checker</b>",
          "Pemeriksa compiler yang menegakkan aturan pinjaman saat kompilasi."
        ],
        [
          "<b>Data race</b>",
          "Dua thread akses data sama tanpa sinkronisasi, minimal satu menulis."
        ],
        [
          "<b>Dangling reference</b>",
          "Referensi ke memori yang sudah dilepas (\"menggantung\")."
        ],
        [
          "<b>E0499</b>",
          "Error: <code>cannot borrow as mutable more than once at a time</code>."
        ],
        [
          "<b>E0502</b>",
          "Error: mutable dipinjam saat immutable masih hidup."
        ],
        [
          "<b>E0515</b>",
          "Error: mengembalikan nilai yang merujuk variabel lokal."
        ],
        [
          "<b>Idiom <code>&amp;str</code></b>",
          "Kebiasaan menerima parameter teks sebagai <code>&amp;str</code> agar fleksibel."
        ]
      ]
    }
  ],
  recap: [
    "<b>Referensi (<code>&amp;</code>)</b> meminjam data tanpa memindahkan kepemilikan — pemilik tetap hidup.",
    "<b><code>&amp;T</code></b> = pinjaman baca; boleh <b>banyak sekaligus</b>. <b><code>&amp;mut T</code></b> = pinjaman tulis; hanya <b>satu pada satu waktu</b>.",
    "Aturan borrow checker: <b>banyak <code>&amp;</code> XOR satu <code>&amp;mut</code></b>, dan <b>referensi harus selalu valid</b>.",
    "Error <b>E0499</b> = dua <code>&amp;mut</code> bertabrakan; <b>E0502</b> = <code>&amp;mut</code> muncul saat <code>&amp;</code> masih hidup. Keduanya selesai dengan mengatur urutan/ scope.",
    "<b>Data race</b> = dua thread, akses bersamaan, minimal satu menulis, tanpa sinkronisasi, tergantung timing — dicegah Rust saat kompilasi.",
    "<b>Dangling reference</b> = menunjuk data yang sudah dilepas (E0515); Rust menolaknya sejak awal.",
    "Untuk parameter yang hanya membaca teks, idiomnya <b><code>&amp;str</code></b> (bahas tuntas di Pelajaran 7)."
  ]
});
