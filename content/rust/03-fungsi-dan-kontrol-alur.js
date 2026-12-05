/* ============================================================
   Pelajaran Fase 1 — Fungsi & Kontrol Alur
   Sumber: materi/rust/03-fungsi-dan-kontrol-alur.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "fungsi-dan-kontrol-alur",
  title: "Fungsi & Kontrol Alur",
  chapter: "Fase 1 — Dasar & Tooling",
  duration: "25 menit",
  intro: [
    "Analoginya: resep masakan — <b>bahan</b> (parameter) di depan, <b>langkah kerja</b> di badan, <b>hasilnya</b> (return value) di akhir.",
    "<code>return</code> dipakai bila ingin <b>keluar lebih awal</b> (mis. di tengah <code>loop</code>). Di akhir fungsi cukup tulis nilainya <b>tanpa <code>return</code> dan tanpa titik koma</b>. Kalau kamu menambah titik koma, nilainya jadi <code>()</code>:"
  ],
  objectives: [
    "Mendefinisikan fungsi dengan parameter bertipe dan mengembalikan nilai (eksplisit <code>return</code> vs ekspresi terakhir).",
    "Menjelaskan kenapa <code>if</code>, <code>loop</code>, dan blok bisa menjadi <b>nilai</b> di Rust.",
    "Memakai <code>if</code> / <code>else if</code> / <code>else</code> sebagai ekspresi dan memastikan kondisinya bertipe <code>bool</code>.",
    "Memakai <code>loop</code> + <code>break</code> bernilai, <code>while</code>, dan <code>for</code> dengan range <code>..</code> / <code>..=</code> serta iterasi array.",
    "Menggunakan <code>break</code> / <code>continue</code>, termasuk <b>label loop</b> <code>'label</code> untuk keluar dari perulangan bersarang.",
    "Menulis program faktorial dan deret angka yang menggabungkan fungsi + perulangan."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 2 — Variabel, Tipe Data &amp; Ekspresi (<code>let</code>, tipe, ekspresi vs pernyataan)</p>"
    },
    {
      type: "text",
      html: "<h3>Mendefinisikan fungsi</h3>"
    },
    {
      type: "example",
      title: "Contoh — Mendefinisikan fungsi",
      lang: "rust",
      output: false,
      code: "fn tambah(a: i32, b: i32) -> i32 {\n    a + b // ekspresi terakhir tanpa titik koma = nilai kembalian\n}\nfn sapa(nama: &str) {\n    println!(\"Halo, {}!\", nama); // tanpa `-> ...` berarti tidak mengembalikan nilai\n}\nfn main() {\n    let hasil = tambah(10, 32);\n    sapa(\"Budi\");\n    println!(\"10 + 32 = {}\", hasil);\n}",
      explain: [
        "Aturan mainnya: <b>setiap parameter wajib bertipe</b> (Rust tidak menebak dari pemanggilan), return type ditulis setelah kurung parameter dengan <code>-&gt;</code>, dan tanpa <code>-&gt; ...</code> artinya fungsi mengembalikan unit <code>()</code>.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error: expected one of `!`, `:`, `-&gt;`, `=`, `where`, or an identifier, found `,`\n --&gt; src/main.rs:1:12\n  |\n1 | fn tambah(a, b: i32) -&gt; i32 {\n  |            ^ expected one of `!`, `:`, `-&gt;`, `=`, `where`, or an identifier</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3>Return eksplisit vs ekspresi terakhir</h3>"
    },
    {
      type: "example",
      title: "Contoh — Return eksplisit vs ekspresi terakhir",
      lang: "rust",
      output: false,
      code: "fn cek_suhu(c: f64) -> &'static str {\n    if c > 40.0 {\n        return \"panas!\";   // return eksplisit: keluar seketika\n    }\n    \"aman\"                 // ekspresi terakhir tanpa `return`\n}\nfn main() {\n    println!(\"{}\", cek_suhu(41.0)); // panas!\n    println!(\"{}\", cek_suhu(30.0)); // aman\n}",
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0308]: mismatched types\n --&gt; src/main.rs:3:1\n  |\n2 | fn dobel(n: i32) -&gt; i32 {\n  |                     --- expected `i32` because of this\n3 |     n * 2;\n  |     ^^^^^ expected `i32`, found `()`\nhelp: try removing this semicolon</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3>Kenapa <code>if</code> dan <code>loop</code> bisa jadi nilai?</h3><p>Karena di Rust <b>hampir semua hal adalah ekspresi</b> (sudah kamu buktikan di Pelajaran 2). Cabang yang terakhir dieksekusi <i>itulah</i> nilai ekspresinya. Karena itu Rust tidak butuh <code>switch</code>/<code>?:</code> — cukup <code>if</code> yang dipakai sebagai nilai.</p>"
    },
    {
      type: "example",
      title: "Contoh — Kenapa if dan loop bisa jadi nilai?",
      lang: "rust",
      output: false,
      code: `fn main() {
    let skor = 78;
    // if sebagai ekspresi — wajib ada else, karena kedua cabang harus bernilai sama
    let status = if skor >= 75 { "lulus" } else { "remedial" };
    println!("{} → {}", skor, status);
    // Blok juga bisa bernilai
    let nilai = {
        let a = 40;
        let b = 38;
        a + b
    };
    println!("nilai akhir = {}", nilai); // 78
}`,
      explain: [
        "Dua syarat <code>if</code>: (1) kondisi <b>harus bertipe <code>bool</code></b> — tidak ada <code>1</code>/<code>0</code>, dan <code>if x = 5</code> berarti assignment, bukan perbandingan; (2) semua cabang yang dipakai sebagai nilai harus <b>bertipe sama</b>."
      ]
    },
    {
      type: "example",
      title: "Contoh — Kenapa if dan loop bisa jadi nilai?",
      lang: "rust",
      output: false,
      code: `fn main() {
    let n = 5;
    if n { // n bertipe i32, bukan bool!
        println!("lima");
    } else {
        println!("bukan lima");
    }
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0308]: mismatched types\n --&gt; src/main.rs:4:8\n  |\n4 |     if n {\n  |        ^ expected `bool`, found `i32`</pre>",
        "Kalau cabangnya beda tipe (mis. <code>if skor &gt;= 75 { 90 } else { \"remedial\" }</code>), muncul <b>error E0308: <code>if</code> and <code>else</code> have incompatible types</b> — cabang harus satu tipe.",
        "Untuk percabangan panjang, tulis <code>else if</code> berantai:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Kenapa if dan loop bisa jadi nilai?",
      lang: "rust",
      output: false,
      code: `fn main() {
    let ipk = 3.4;
    let predikat = if ipk >= 3.75 { "cum laude" }
        else if ipk >= 3.0 { "sangat memuaskan" }
        else { "memuaskan" };
    println!("IPK {} → {}", ipk, predikat);
}`
    },
    {
      type: "text",
      html: "<h3><code>loop</code> + <code>break</code> bernilai</h3><p><code>loop</code> = perulangan tanpa batas, <b>selalu butuh <code>break</code></b>. Keunikannya: <code>break</code> bisa membawa nilai keluar dari loop.</p>"
    },
    {
      type: "example",
      title: "Contoh — loop + break bernilai",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut hitung = 0;
    let target = loop {
        hitung += 1;
        if hitung * hitung > 30 {
            break hitung; // loop menghasilkan nilai ini
        }
    };
    println!("kuadrat pertama > 30 dicapai di {}", target); // 6 (6*6 = 36)
}`
    },
    {
      type: "text",
      html: "<h3><code>while</code>: berhenti saat kondisi tak lagi benar</h3><p><code>while</code> cocok bila jumlah iterasi <b>tidak diketahui di awal</b> dan bergantung pada kondisi — mis. <code>while sisa &gt; 0 { sisa -= 100; }</code> sampai nilai habis. Kamu juga melihat <code>while</code> dipakai di fungsi <code>jumlah_deret</code> pada latihan gabungan di bawah.</p>"
    },
    {
      type: "text",
      html: "<h3><code>for</code>: iterasi range dan array</h3>"
    },
    {
      type: "example",
      title: "Contoh — for: iterasi range dan array",
      lang: "rust",
      output: false,
      code: `fn main() {
    // Range: .. (tanpa batas akhir) dan ..= (batas akhir ikut)
    for i in 1..5 {
        print!("{} ", i); // 1 2 3 4
    }
    println!();
    for i in 1..=5 {
        print!("{} ", i); // 1 2 3 4 5
    }
    println!();

    // Iterasi array
    let buah = ["apel", "mangga", "jeruk"];
    for b in buah.iter() {
        println!("{}", b);
    }
}`,
      explain: [
        "Kalau kamu menulis <code>for i in 5 { ... }</code> (lupa range), compiler menolak karena <code>i32</code> bukan iterator:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0277]: `i32` is not an iterator\n --&gt; src/main.rs:4:14\n  |\n4 |     for i in 5 {\n  |              ^ `i32` is not an iterator\n  = help: the trait `Iterator` is not implemented for `i32`</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3><code>break</code>, <code>continue</code>, dan label loop</h3><ul><li><code>break</code> — keluar dari loop sekarang.</li><li><code>continue</code> — lewati sisa iterasi, lanjut ke iterasi berikutnya.</li></ul><p>Saat loop <b>bersarang</b>, <code>break</code> biasanya hanya memutus loop terdalam. Solusinya: <b>label</b> — beri nama di depan loop (<code>'nama: loop { ... }</code> atau <code>'nama: for ...</code>), lalu pakai <code>break 'nama</code> atau <code>continue 'nama</code> untuk mengarahkannya.</p>"
    },
    {
      type: "example",
      title: "Contoh — break, continue, dan label loop",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut ditemukan = false;
    'cari: for baris in 1..=3 {
        for kolom in 1..=3 {
            if baris == 2 && kolom == 3 {
                ditemukan = true;
                break 'cari; // langsung keluar dari KEDUA loop
            }
        }
    }

    println!("ditemukan = {}", ditemukan); // true
}`
    },
    {
      type: "text",
      html: "<h3>Bonus ringkas: pola <code>while let</code></h3><p><code>while let</code> = \"ulangi selama polanya cocok\" — praktis saat mengekstrak nilai satu per satu, mis. membaca <code>Option</code> sampai nilainya habis. <code>Option</code> dibahas tuntas di Pelajaran 8, jadi cukup kenalan dulu: bentuknya <code>while let Some(n) = nilai { ... }</code> dan loop berhenti saat hasilnya bukan <code>Some</code>. Contoh lengkapnya ada di materi Pelajaran 9.</p>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tulis fungsi <code>fn celsius_ke_fahrenheit(c: f64) -&gt; f64</code> dan fungsi <code>fn kategori(usia: u8) -&gt; &amp;str</code> (anak/remaja/dewasa) memakai <code>if</code>/<code>else if</code> sebagai nilai. Panggil keduanya dari <code>main</code>.</li><li>Hitung <b>faktorial rekursif</b> <code>fn faktorial(n: u64) -&gt; u64</code> (basis: <code>n == 0</code> → <code>1</code>), lalu bandingkan hasilnya dengan versi loop dari materi untuk <code>n = 0</code> sampai <code>10</code>.</li><li>Cetak <b>segitiga bintang</b> 5 baris memakai <code>for</code> bersarang, lalu ulangi tapi berhenti di baris ke-3 memakai <b>label loop</b> + <code>break 'label</code>.</li></ol>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li><b>Parameter tanpa tipe</b> (<code>fn tambah(a, b)</code>) — Rust tidak menebak dari pemanggilan; tulis <code>a: i32</code>.</li><li><b>Menaruh titik koma di ekspresi terakhir fungsi</b> → fungsi jadi mengembalikan <code>()</code> → error <code>expected i32, found ()</code>.</li><li><b>Kondisi bukan <code>bool</code></b>: <code>if x</code> (angka) atau <code>if x = 5</code> (pakai <code>=</code> yang berarti <i>assignment</i>). Bandingkan pakai <code>==</code>.</li><li><b><code>for i in 5</code></b> tanpa range/iterator → <code>i32</code> is not an iterator. Pakai <code>1..=5</code>.</li><li><b>Lupa <code>break</code> di <code>loop</code></b> — loop tanpa <code>break</code> berjalan selamanya; pastikan ada jalur keluar.</li><li><b>Mengira <code>if</code> tanpa <code>else</code> bisa jadi nilai</b> — cabang tanpa <code>else</code> menghasilkan <code>()</code>; bila dipakai sebagai nilai, cabang lain juga harus <code>()</code>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><p>Gabungkan fungsi, <code>for</code>, <code>while</code>, dan \"ekspresi terakhir\":</p><p>Output contoh:</p>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>fungsi / <code>fn</code></b>",
          "Blok kode bernama yang bisa dipanggil ulang."
        ],
        [
          "<b>parameter vs argumen</b>",
          "Deklarasi bertipe di definisi vs nilai nyata saat dipanggil."
        ],
        [
          "<b>return value</b>",
          "Nilai yang dikembalikan; default dari ekspresi terakhir."
        ],
        [
          "<b>ekspresi</b>",
          "Kode yang menghasilkan nilai (blok, <code>if</code>, <code>loop</code> ikut bernilai)."
        ],
        [
          "<b>range</b>",
          "Rentang <code>1..5</code> (tanpa batas akhir) atau <code>1..=5</code> (inklusif)."
        ],
        [
          "<b>iterator</b>",
          "Objek yang bisa \"dikonsumsi\" oleh <code>for</code>, mis. <code>1..=5</code> atau <code>arr.iter()</code>."
        ],
        [
          "<b>label loop</b>",
          "Nama <code>'label</code> pada loop untuk <code>break</code>/<code>continue</code> lintas perulangan."
        ],
        [
          "<b>rekursi</b>",
          "Fungsi yang memanggil dirinya sendiri (wajib punya basis berhenti)."
        ]
      ]
    }
  ],
  recap: [
    "Fungsi: <code>fn nama(param: Tipe) -&gt; Tipe { ... }</code>; nilai kembalian = <b>ekspresi terakhir tanpa titik koma</b> (atau <code>return</code> eksplisit).",
    "<b>Semua cabang <code>if</code> yang jadi nilai harus bertipe sama</b>, dan kondisi wajib <code>bool</code>.",
    "<code>loop</code> tanpa batas + <code>break</code> (boleh <b>membawa nilai</b>); <code>while</code> untuk kondisi; <code>for</code> untuk <b>range</b> (<code>..</code>, <code>..=</code>) dan <b>array/iterator</b>.",
    "<code>break</code>/<code>continue</code> memotong loop saat ini; label <code>'nama</code> mengatasi loop <b>bersarang</b>.",
    "<code>while let</code> = pintasan pendek untuk \"ulangi selama pola cocok\" (praktik penuh di Pelajaran 9).",
    "Program gabungan: faktorial dengan <code>for</code>, jumlah deret dengan <code>while</code> — keduanya memakai ekspresi terakhir sebagai nilai kembalian."
  ]
});
