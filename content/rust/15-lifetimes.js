/* ============================================================
   Pelajaran Fase 4 — Lifetimes
   Sumber: materi/rust/15-lifetimes.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "lifetimes",
  title: "Lifetimes",
  chapter: "Fase 4 — Generics & Lifetimes",
  duration: "20 menit",
  intro: [
    "Kamu meminjam kunci rumah teman. Kalau rumahnya <b>dibongkar</b> sebelum kamu sempat memakai kunci itu, kunci yang kamu pegang jadi tak berguna — lebih buruk, bisa menunjuk ke rumah orang lain yang tak sengaja. Inilah <b>referensi <i>dangling</i></b>.",
    "Masalah klasik: fungsi yang mengembalikan salah satu dari dua referensi input. Mana yang harus dipertahankan hidupnya? Compiler tidak bisa menebak."
  ],
  objectives: [
    "Menjelaskan kenapa referensi punya <i>lifetime</i> dan apa yang dicegahnya (data <i>dangling</i>).",
    "Menulis anotasi lifetime <code>'a</code> pada fungsi dan membacanya sebagai <b>kontrak pemakaian</b>, bukan \"tambahan umur\".",
    "Menambahkan parameter lifetime pada struct yang menyimpan referensi (<code>struct Kutipan&lt;'a&gt;</code>).",
    "Menerapkan 3 <b>elision rules</b> untuk menentukan kapan anotasi bisa dilepas.",
    "Membedakan lifetime biasa dengan <b><code>'static</code></b> dan tahu kapan <code>Box&lt;dyn Trait + 'static&gt;</code> dipakai.",
    "Membaca error <b>E0106</b> (missing lifetime specifier) dan <b>E0621</b>, lalu memperbaikinya."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 6 (references &amp; borrowing), Pelajaran 14 (generics &amp; traits)</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: meminjam kunci rumah yang sedang dibongkar</h3><p>Rust menyelesaikan masalah ini dengan <b>borrow checker</b> (Pelajaran 6): compiler menolak kode yang meminjam melebihi umur data. <b>Lifetime</b> adalah \"versi bahasa\" dari pengecekan itu: label yang menandai <b>seberapa lama</b> sebuah referensi masih boleh dipakai.</p>"
    },
    {
      type: "example",
      title: "Contoh — Cerita pembuka: meminjam kunci rumah yang sedang dibongkar",
      lang: "rust",
      output: false,
      code: "fn main() {\n    let r;\n    {\n        let s = String::from(\"halo\");\n        r = &s;\n    } // String `s` mati di sini\n    println!(\"{}\", r); // tapi `r` masih dipakai → DITOLAK compiler\n}",
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0597]: `s` does not live long enough\n --&gt; src/main.rs:5:13\n  |\n5 |         r = &amp;s;\n  |             ^^ borrowed value does not live long enough\n6 |     } // String `s` mati di sini\n  |     - `s` dropped here while still borrowed\n7 |     println!(\"{}\", r);\n  |                   - borrow later used here</pre>",
        "Error di atas <b>tanpa satu pun anotasi lifetime pun</b> — inilah kerjaan sehari-hari borrow checker. Anotasi lifetime muncul hanya saat <b>kamu</b> yang harus menjelaskan rencana pemakaian ke compiler."
      ]
    },
    {
      type: "text",
      html: "<h3>Anotasi <code>'a</code> pada fungsi</h3>"
    },
    {
      type: "example",
      title: "Contoh — Anotasi 'a pada fungsi",
      lang: "rust",
      output: false,
      code: "fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {\n    if x.len() > y.len() {\n        x\n    } else {\n        y\n    }\n}\n\nfn main() {\n    let hasil;\n    {\n        let s1 = String::from(\"rust itu seru\");\n        let s2 = String::from(\"rust\");\n        hasil = longest(&s1, &s2);\n        println!(\"terpanjang: {}\", hasil);\n    }\n    // println!(\"{}\", hasil); // error[E0597]: `s1` does not live long enough\n}",
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">terpanjang: rust itu seru</pre>",
        "Cara membacanya:"
      ]
    },
    {
      type: "text",
      html: "<ul><li><code>'a</code> adalah <b>nama lifetime</b> (huruf apa pun boleh: <code>'x</code>, <code>'data</code>, <code>'kunci</code>).</li><li><code>x: &amp;'a str</code> artinya: \"referensi <code>x</code> hidup setidaknya selama <code>'a</code>\".</li><li><code>-&gt; &amp;'a str</code> artinya: \"hasil keluaran juga hidup selama <code>'a</code>\".</li><li>Karena <code>x</code> dan <code>y</code> <b>sama-sama</b> <code>'a</code>, hasilnya dijamin hidup <b>minimal seumur yang lebih pendek</b> di antara keduanya — compiler menyatukannya ke yang paling cepat mati.</li></ul><h4>Anotasi ≠ memperpanjang umur</h4><p>Ini kesalahan paling umum sepanjang mempelajari Rust:</p><blockquote><b>Lifetime tidak menambah umur apa pun.</b> Anotasi hanya <b>mendeskripsikan</b> umur yang memang sudah ada, supaya compiler bisa memverifikasi. Kamu tidak bisa \"menyelamatkan\" data yang sudah mati dengan menulis <code>'a</code> — compiler tetap menolak.</blockquote><p>Analoginya: menulis label \"segar sampai 3 hari\" di kemasan tidak membuat makanannya bertahan 3 hari. Label hanya <b>mendeskripsikan</b> kenyataan.</p>"
    },
    {
      type: "text",
      html: "<h3>Struct yang menyimpan referensi</h3><p>Struct juga bisa berisi <code>&amp;T</code>. Karena struct-nya sendiri bisa hidup lama, kamu <b>wajib</b> memberi tahu umur referensi di dalamnya:</p>"
    },
    {
      type: "example",
      title: "Contoh — Struct yang menyimpan referensi",
      lang: "rust",
      output: false,
      code: `struct Kutipan<'a> {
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
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">\"Hidup adalah perjalanan.\" — Andrea Hirata</pre>",
        "<code>Kutipan&lt;'a&gt;</code> berarti: \"struct ini hanya boleh dibuat dari referensi yang hidup selama <code>'a</code>\". Tanpa <code>&lt;'a&gt;</code>, compiler tidak tahu umur <code>teks</code> → error <b>E0106</b> <code>expected lifetime parameter</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Elision rules — kapan anotasi bisa dilepas</h3><p>Menulis <code>'a</code> di mana-mana melelahkan. Untuk fungsi biasa, Rust punya <b>elision rules</b>: kalau polanya cocok, compiler mengisi sendiri.</p><ol><li><b>Tiap parameter referensi mendapat lifetime sendiri</b> (yang tidak kamu tulis pun berlaku sebagai lifetime terpisah).</li><li><b>Kalau ada tepat satu input lifetime</b>, semua output mengikutnya.</li><li><b>Kalau ada <code>&amp;self</code> atau <code>&amp;mut self</code></b> (metode), semua output mengikut lifetime <code>&amp;self</code>.</li></ol><p>Kalau setelah 3 aturan itu output masih <b>tidak jelas</b> → <b>error</b> (biasanya E0106). Saat itulah kamu menulis anotasi sendiri.</p>"
    },
    {
      type: "example",
      title: "Contoh — Elision rules — kapan anotasi bisa dilepas",
      lang: "rust",
      output: false,
      code: `// Aturan 1 & 2: satu referensi input → output ikut (boleh tanpa anotasi)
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
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">halo dunia
rust</pre>`,
        "<code>longest</code> di Pelajaran ini <b>tidak lolos</b> aturan mana pun (dua input, bukan metode) — makanya anotasi <code>'a</code> ditulis manual di sana."
      ]
    },
    {
      type: "text",
      html: "<h3><code>'static</code> — lifetime sepanjang program</h3><p>Ada satu lifetime khusus: <b><code>'static</code></b> = \"hidup selama program berjalan\".</p>"
    },
    {
      type: "example",
      title: "Contoh — 'static — lifetime sepanjang program",
      lang: "rust",
      output: false,
      code: "fn main() {\n    let pesan: &'static str = \"pesan ini hidup selamanya\"; // string literal di binary\n    let nama = String::from(\"rust\");\n    let pinjaman: &str = &nama; // hanya hidup selama `nama`\n\n    println!(\"{} / {}\", pesan, pinjaman);\n}",
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">pesan ini hidup selamanya / rust</pre>"
      ]
    },
    {
      type: "text",
      html: "<ul><li><b>String literal</b> selalu <code>&amp;'static str</code> — teksnya tertanam di binary.</li><li>Data di heap (<code>String</code>, <code>Vec</code>) <b>bukan</b> <code>'static</code> kecuali kamu <code>Box::leak</code>-kan (di luar cakupan pelajaran ini).</li><li><code>Box&lt;dyn Trait + 'static&gt;</code> dipakai saat trait object <b>tidak meminjam</b> data apa pun — misalnya object yang akan dikirim ke thread (Pelajaran 21) atau disimpan lama. Singkatnya: <code>'static</code> di sini berarti \"boleh hidup sepanjang program\", bukan \"wajib hidup selamanya\".</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tanpa menjalankan compiler, tentukan fungsi mana yang <b>lolos elision</b> dan mana yang minta anotasi: <code>fn a(s: &amp;str) -&gt; usize</code>, <code>fn b(x: &amp;str, y: &amp;str) -&gt; &amp;str</code>, <code>fn c(s: &amp;str) -&gt; &amp;str</code>, metode <code>fn d(&amp;self) -&gt; &amp;str</code> (di dalam <code>impl</code>), dan <code>fn e&lt;'a&gt;(x: &amp;'a str, y: &amp;str) -&gt; &amp;'a str</code>. Lalu buktikan dengan <code>cargo build</code>.</li><li>Tulis struct <code>Entri&lt;'a&gt;</code> dengan field <code>kunci: &amp;'a str</code> dan <code>nilai: &amp;'a str</code>, lengkapi <code>impl</code> dengan metode <code>fn tampilkan(&amp;self)</code> yang mencetak <code>kunci = nilai</code>, dan pakai di <code>main</code>.</li><li>Perbaiki kode ini (E0106) — jelaskan kenapa fix-mu benar: <code>fn terpanjang(a: &amp;str, b: &amp;str) -&gt; &amp;str { if a.len() &gt; b.len() { a } else { b } }</code>.</li></ol>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Mengira anotasi <code>'a</code> <b>menambah umur</b> data. Sebenarnya hanya mendeskripsikan umur yang sudah ada — data mati tetap ditolak.</li><li>Menulis <code>'a</code> di semua fungsi padahal elision rules sudah menyelesaikan. Anotasi hanya untuk kasus ambigu (≥2 referensi input, bukan metode).</li><li>Membuat struct dengan field referensi tapi lupa parameter lifetime-nya → <b>E0106</b> <code>expected lifetime parameter</code>.</li><li>Mengembalikan referensi ke variabel lokal → error \"does not live long enough\" (E0597) atau \"cannot return value referencing function parameter\" (E0515) — anotasi tidak bisa menolong.</li><li>Memberi <code>'a</code> hanya pada satu parameter padahal hasil bisa berasal dari keduanya → <b>E0621</b>, perbaiki dengan menyamakan lifetime.</li><li>Menganggap <code>'static</code> berarti \"data harus di-hardcode\" — yang dimaksud hanya \"boleh hidup selama program\".</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><h4>Kasus 1 — E0106: anotasi hilang</h4><p><b>Membaca:</b> ada dua referensi input dan hasilnya memakai referensi juga → elision rules tidak bisa menebak → compiler minta nama lifetime. <b>Perbaikan:</b> tulis <code>'a</code> di ketiga tempat seperti saran compiler.</p><h4>Kasus 2 — E0621: anotasi dipasang di tempat yang salah</h4><p><b>Membaca:</b> fungsi berjanji hasilnya hidup <code>'a</code>, tapi kadang mengembalikan <code>y</code> yang lifetime-nya bebas (bisa lebih pendek). <b>Perbaikan:</b> samakan — beri <code>'a</code> pada <code>y</code> juga:</p><p>Atau ubah tubuhnya agar <b>hanya</b> mengembalikan <code>x</code>. Prinsipnya: <b>tanda tangan dan isi fungsi harus bercerita sama.</b></p>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Lifetime</b>",
          "Interval umur sebuah referensi, dicegah agar tidak melebihi data yang dipinjam."
        ],
        [
          "<b>Anotasi <code>'a</code></b>",
          "Label di tanda tangan yang mengikat umur input dan output."
        ],
        [
          "<b>Elision rules</b>",
          "3 aturan otomatis supaya anotasi sering tidak perlu ditulis."
        ],
        [
          "<b><code>'static</code></b>",
          "Lifetime sepanjang program berjalan; literal string selalu <code>'static</code>."
        ],
        [
          "<b>Borrow checker</b>",
          "Bagian compiler yang memverifikasi aturan pinjaman &amp; umur data."
        ],
        [
          "<b>Dangling reference</b>",
          "Referensi ke data yang sudah dibuang — selalu dicegah Rust."
        ],
        [
          "<b>Kontrak tanda tangan</b>",
          "Janji umur pada signature yang harus cocok dengan isi fungsi."
        ]
      ]
    }
  ],
  recap: [
    "<b>Lifetime</b> = label umur referensi; dicegah oleh borrow checker agar tidak ada <i>dangling reference</i>.",
    "Anotasi <code>'a</code> adalah <b>kontrak pemakaian</b>, bukan cara memperpanjang umur data.",
    "Struct dengan field referensi butuh parameter: <code>struct Kutipan&lt;'a&gt; { teks: &amp;'a str }</code>.",
    "<b>Elision rules</b>: (1) tiap input punya lifetime, (2) satu input → output ikut, (3) ada <code>&amp;self</code> → output ikut <code>self</code>; kalau masih bingung → error.",
    "<b><code>'static</code></b> = hidup sepanjang program; string literal adalah <code>&amp;'static str</code>.",
    "E0106 = anotasi hilang; E0621 = anotasi tidak cocok dengan isi fungsi. Keduanya diperbaiki dengan menyamakan tanda tangan dan kenyataan data."
  ]
});
