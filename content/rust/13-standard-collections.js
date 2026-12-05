/* ============================================================
   Pelajaran Fase 4 — Standard Collections
   Sumber: materi/rust/13-standard-collections.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "standard-collections",
  title: "Standard Collections",
  chapter: "Fase 4 — Generics & Lifetimes",
  duration: "20 menit",
  intro: [
    "Bayangkan kamu punya tiga wadah di kantor:",
    "<code>Vec&lt;T&gt;</code> (dibaca \"vek\") adalah daftar elemen bertipe sama yang disimpan di <i>heap</i> dan panjangnya bisa berubah."
  ],
  objectives: [
    "Membuat dan memodifikasi <code>Vec&lt;T&gt;</code>: <code>push</code>, <code>pop</code>, <code>insert</code>, <code>remove</code>.",
    "Memilih antara indeks <code>v[i]</code> (langsung, bisa panik) dan <code>v.get(i)</code> (aman, menghasilkan <code>Option&lt;&amp;T&gt;</code>).",
    "Menjelaskan <code>String</code> sebagai pembungkus <code>Vec&lt;u8&gt;</code> dan memakai <code>push_str</code>, <code>+</code>, <code>format!</code>, <code>as_str</code>, serta slice.",
    "Memakai <code>HashMap&lt;K, V&gt;</code>: <code>insert</code>, <code>get</code>, <code>entry().or_insert()</code>, <code>contains_key</code>, dan iterasi pasangan kunci-nilai.",
    "Menjelaskan syarat kunci <code>HashMap</code> (<code>Hash + Eq</code>) dan kenapa tidak ada indeks <code>[]</code> yang aman.",
    "Menerapkan aturan borrowing saat mengubah koleksi di tengah iterasi."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 12 (modul &amp; error handling), paham <code>&amp;</code> vs <code>&amp;mut</code>, <code>Option&lt;T&gt;</code>, dan dasar <code>String</code>/<code>&amp;str</code> dari Pelajaran 7</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: laci, gudang berlabel, dan papan nama</h3><ul><li><b>Laci berurutan</b> — kamu ambil berdasarkan nomor urut: \"laci ke-3\". Inilah <code>Vec&lt;T&gt;</code>: data berurutan, ada indeks.</li><li><b>Gudang berlabel</b> — setiap barang punya label unik: \"kardus <code>garam</code>\". Urutan tidak penting, yang penting labelnya cocok. Inilah <code>HashMap&lt;K, V&gt;</code>.</li><li><b>Papan nama yang bisa ditambah hurufnya</b> — teks yang bisa kamu tulis, hapus, dan gabung. Inilah <code>String</code>.</li></ul><p>Rust tidak punya <code>list</code>, <code>dict</code>, atau <code>array</code> dinamis seperti Python/JavaScript. Sebagai gantinya kamu memilih <b>koleksi standar</b> dari <code>std::collections</code> — dan pilihan yang tepat membuat kode lebih cepat sekaligus lebih aman dari bug.</p>"
    },
    {
      type: "text",
      html: "<h3><code>Vec&lt;T&gt;</code> — daftar yang bisa tumbuh</h3>"
    },
    {
      type: "example",
      title: "Contoh — Vec<T> — daftar yang bisa tumbuh",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut kosong: Vec<i32> = Vec::new(); // kosong, tipenya harus ditulis manual
    let mut angka = vec![10, 20, 30];       // makro vec![], tipe disimpulkan

    kosong.push(1);
    kosong.push(2);
    angka.push(40);            // tambah di akhir
    angka.insert(0, 5);        // sisipkan di indeks 0 (elemen lain bergeser)
    let terakhir = angka.pop(); // hapus & ambil elemen terakhir -> Option<i32>

    println!("kosong = {:?}", kosong);
    println!("angka  = {:?}", angka);
    println!("pop    = {:?}", terakhir);
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">kosong = [1, 2]
angka  = [5, 10, 20, 30]
pop    = Some(40)</pre>`,
        "Pakai <code>Vec::new()</code> saat kamu akan mengisi lewat <code>push</code> bertahap, dan <code>vec![...]</code> saat elemennya sudah jelas sejak awal. Nanti kamu juga sering memakai <code>v.remove(i)</code> (hapus di indeks → <code>T</code>), <code>v.len()</code> (jumlah elemen), dan <code>v.iter()</code> untuk meminjam saat iterasi."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Metode</th><th>Contoh</th><th>Catatan</th></tr></thead><tbody><tr><td><code>push</code></td><td><code>v.push(x)</code></td><td>tambah di akhir</td></tr><tr><td><code>pop</code></td><td><code>v.pop()</code></td><td>hapus akhir → <code>Option&lt;T&gt;</code> (<code>None</code> kalau kosong)</td></tr><tr><td><code>insert</code></td><td><code>v.insert(0, x)</code></td><td>sisipkan di indeks, geser elemen lain</td></tr></tbody></table><p>Ada dua cara mengakses elemen: indeks langsung (<code>v[0]</code>) atau <code>v.get(i)</code> yang selalu aman:</p>"
    },
    {
      type: "example",
      title: "Contoh — Vec<T> — daftar yang bisa tumbuh",
      lang: "rust",
      output: false,
      code: `fn main() {
    let v = vec![10, 20, 30];

    println!("pertama = {}", v[0]); // aman karena indeks 0 pasti ada

    match v.get(99) {
        Some(nilai) => println!("ada: {}", nilai),
        None => println!("indeks 99 tidak ada"),
    }

    for (i, item) in v.iter().enumerate() {
        println!("v[{}] = {}", i, item);
    }
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">pertama = 10
indeks 99 tidak ada
v[0] = 10
v[1] = 20
v[2] = 30</pre>`,
        "Kalau kamu memaksa <code>v[99]</code>, program <b>panik</b>: <code>index out of bounds: the len is 3 but the index is 99</code>.",
        "Aturan praktis: <b>data datang dari luar (file, input user, API) → pakai <code>get</code></b>. Data yang kamu kontrol sendiri dan indeksnya sudah terbukti benar → indeks biasa boleh."
      ]
    },
    {
      type: "text",
      html: "<h3><code>String</code> lebih dalam</h3><p><code>String</code> pada dasarnya adalah <b><code>Vec&lt;u8&gt;</code> yang dijamin isinya UTF-8 valid</b>. Karena itu:</p><ul><li><code>s.len()</code> menghitung <b>byte</b>, bukan karakter (<code>\"á\".len()</code> = 2).</li><li>Kamu tidak bisa sembarangan <code>s[0..2]</code> — harus di batas karakter UTF-8.</li></ul>"
    },
    {
      type: "example",
      title: "Contoh — String lebih dalam",
      lang: "rust",
      output: false,
      code: "fn main() {\n    let mut s = String::from(\"halo\");\n    s.push_str(\", dunia\"); // tambah &str\n    s.push('!');           // tambah satu char\n\n    let s2 = String::from(\"rust\");\n    let s3 = s + &s2; // `+` MEMINDAHKAN s — sesudah ini s tidak boleh dipakai\n    // println!(\"{}\", s);   // error[E0382]: borrow of moved value: `s`\n\n    let s4 = format!(\"{} + {}\", s3, s2); // format! hanya meminjam, s3 & s2 aman\n    println!(\"{}\", s4);\n    println!(\"panjang byte = {}\", s3.len());\n    println!(\"slice = {:?}\", &s3[..]);\n    println!(\"as_str = {}\", s3.as_str());\n}",
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">rust + rust
panjang byte = 4
slice = "rust"
as_str = rust</pre>`,
        "<code>s1 + &amp;s2</code> memindahkan <code>s1</code> ke <code>s4</code> (cocok untuk \"gabung sekali\"), sedangkan <code>format!(\"{} {}\", a, b)</code> tidak memindahkan apa pun (cocok untuk banyak gabungan).",
        "Kembalikan <code>&amp;str</code> dari fungsimu, bukan <code>String</code>, kecuali fungsi itu memang membuat teks baru. Cara menukarnya: <code>s.as_str()</code> eksplisit, atau cukup tulis <code>&amp;s</code> karena <code>&amp;String</code> otomatis diubah jadi <code>&amp;str</code> (<i>deref coercion</i>). Dengan begitu fungsimu bisa dipakai untuk data <code>String</code> maupun literal."
      ]
    },
    {
      type: "text",
      html: "<h3><code>HashMap&lt;K, V&gt;</code> — gudang berlabel</h3><p><code>HashMap</code> menyimpan pasangan <b>kunci → nilai</b>. Pencarian kunci rata-rata O(1), jauh lebih cepat daripada menelusuri <code>Vec</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — HashMap<K, V> — gudang berlabel",
      lang: "rust",
      output: false,
      code: `use std::collections::HashMap;

fn main() {
    let mut skor: HashMap<String, u32> = HashMap::new();
    skor.insert(String::from("andi"), 90);
    skor.insert(String::from("budi"), 85);
    skor.insert(String::from("andi"), 95); // kunci sama → nilai lama DIGANTI

    println!("andi = {:?}", skor.get("andi")); // get -> Option<&u32>, nilainya 95

    println!("ada cici? {}", skor.contains_key("cici"));

    for (kunci, nilai) in &skor {
        println!("{} -> {}", kunci, nilai);
    }
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">andi = Some(95)
ada cici? false
andi -&gt; 95
budi -&gt; 85</pre>`
      ]
    },
    {
      type: "text",
      html: "<blockquote>⚠️ Urutan iterasi <code>HashMap</code> <b>tidak dijamin</b> dan bisa berbeda tiap kali program dijalankan. Jangan pernah mengandalkannya untuk output yang harus konsisten.</blockquote><h4>Entry API: cara idiomatik menghitung</h4><p>Tanpa <code>entry</code>, kamu akan menulis <code>if</code> panjang. Dengan <code>entry().or_insert()</code>, kalimatnya jadi satu baris:</p>"
    },
    {
      type: "example",
      title: "Contoh — Entry API: cara idiomatik menghitung",
      lang: "rust",
      output: false,
      code: `use std::collections::HashMap;

fn main() {
    let teks = "rus itu seru rus cepat rus";
    let mut hitung: HashMap<&str, u32> = HashMap::new();

    for kata in teks.split_whitespace() {
        let jumlah = hitung.entry(kata).or_insert(0); // ada? pakai. tidak ada? sisipkan 0
        *jumlah += 1; // or_insert menghasilkan &mut V, jadi di-deref
    }

    println!("{:?}", hitung);
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">{\"rus\": 3, \"itu\": 1, \"seru\": 1, \"cepat\": 1}</pre>",
        "<code>or_insert</code> mengembalikan <code>&amp;mut V</code>, itulah kenapa hasilnya di-<code>*</code> dulu sebelum ditambah. Pola \"hitung frekuensi kata\" ini sangat sering muncul di soal dan wawancara — dan urutan hasilnya bisa berbeda tiap kali program dijalankan."
      ]
    },
    {
      type: "text",
      html: "<h4>Syarat kunci: <code>Hash + Eq</code></h4><p>Kunci harus bisa <b>di-hash</b> (untuk mencari cepat) dan <b>dibandingkan kesamaannya</b> (untuk tahu ketemu atau tidak). Karena itu tipe seperti <code>i32</code>, <code>String</code>, dan <code>&amp;str</code> boleh, sedangkan <code>f64</code> tidak (NaN tidak sama dengan dirinya sendiri).</p><p>Dua hal penting lain:</p><ul><li><b>Tidak ada indeks aman</b>: <code>skor[\"andi\"]</code> akan <b>panik</b> kalau kunci tidak ada. Selalu pakai <code>get</code> → <code>Option&lt;&amp;V&gt;</code>.</li><li><b>Satu kunci, satu nilai</b>: <code>insert</code> dengan kunci yang sama menimpa nilai lama.</li></ul><h4>Kapan <code>Vec</code> dan kapan <code>HashMap</code>?</h4><table><thead><tr><th>Pertanyaan</th><th>Pilih</th><th>Alasan</th></tr></thead><tbody><tr><td>Urutan penting, akses per nomor?</td><td><code>Vec</code></td><td>indeks O(1), data berurutan</td></tr><tr><td>\"Semua yang kuncinya X\"?</td><td><code>HashMap</code></td><td>lookup rata-rata O(1)</td></tr><tr><td>Sering tambah/hapus di akhir?</td><td><code>Vec</code></td><td><code>push</code>/<code>pop</code> sangat murah</td></tr><tr><td>Kunci tidak boleh duplikat?</td><td><code>HashMap</code></td><td>kunci unik secara alami</td></tr><tr><td>Data kecil (&lt;10) dan jarang dicari?</td><td><code>Vec</code></td><td>iterasi <code>Vec</code> lebih cepat, HashMap ada biaya hash</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Aturan emas borrowing di koleksi</h3><p>Aturan dari Pelajaran 6 tetap berlaku: <b>satu <code>&amp;mut</code> ATAU banyak <code>&amp;</code>, bukan keduanya bersamaan.</b></p>"
    },
    {
      type: "example",
      title: "Contoh — Aturan emas borrowing di koleksi",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut daftar = vec!["satu", "dua"];
    let tambahan = vec!["tiga", "empat"];

    // 1) Saat iterasi: cukup meminjam, jangan modifikasi
    for item in &daftar {
        println!("{}", item);
    }

    // 2) Setelah iterasi SELESAI, baru boleh memodifikasi
    for item in tambahan {
        daftar.push(item);
    }

    println!("akhir: {:?}", daftar);
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">satu
dua
akhir: ["satu", "dua", "tiga", "empat"]</pre>`,
        "Kalau kamu memaksa <code>push</code> di dalam <code>for ... in &amp;daftar</code>, compiler menolak:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0502]: cannot borrow `daftar` as mutable because it is also borrowed as immutable\n --&gt; src/main.rs:6:13\n  |\n5 |     for item in &amp;daftar {\n  |                ------ immutable borrow occurs here\n6 |         daftar.push(item);\n  |         ^^^^^^ mutable borrow occurs here</pre>",
        "Siasat yang sah kalau memang harus mengubah saat iterasi: pakai loop indeks — <code>for i in 0..daftar.len() { daftar[i] *= 10; }</code> — karena <code>0..daftar.len()</code> dievaluasi sekali di awal, <code>daftar</code> bebas dimodifikasi di dalam loop. Hasilnya <code>[10, 20, 30]</code>."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Langsung <code>v[i]</code> untuk data dari luar (input user, file) → panik <code>index out of bounds</code>. Pakai <code>get()</code> yang menghasilkan <code>Option&lt;&amp;T&gt;</code>.</li><li>Mengira <code>+</code> pada <code>String</code> tidak berbahaya — <code>s1 + &amp;s2</code> <b>memindahkan</b> <code>s1</code>. Untuk banyak perakitan pakai <code>format!</code>.</li><li><code>for x in &amp;v { v.push(...) }</code> → error <b>E0502</b>. Kumpulkan dulu perubahan, ubah setelah loop, atau pakai loop indeks.</li><li>Mengandalkan urutan iterasi <code>HashMap</code> — urutannya tidak dijamin dan bisa berubah tiap run.</li><li>Menyimpan data referensi di <code>HashMap&lt;&amp;str, ...&gt;</code> padahal sumbernya <code>String</code> lokal yang sudah dipakai/dibuang → data jadi <i>dangling</i>. Simpan <code>String</code> milik sendiri, atau pastikan hidupnya cukup lama.</li><li>Memilih <code>Vec</code> + penelusuran linear saat data sudah besar — cari dengan kunci = <code>HashMap</code>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Buat <code>Vec&lt;f64&gt;</code> berisi 5 suhu, hitung <b>rata-ratanya</b> dengan iterasi <code>&amp;v</code> (tanpa indeks), lalu cetak nilai tertinggi dengan <code>v.iter().fold(...)</code> atau loop biasa. Hapus elemen terakhir dengan <code>pop</code> dan cetak hasilnya.</li><li>Tulis program hitung <b>frekuensi huruf</b> dari string <code>\"rust itu seru\"</code> ke <code>HashMap&lt;char, u32&gt;</code> memakai <code>entry().or_insert()</code>. Cetak seluruh pasangan huruf → jumlah.</li><li>Buat <code>HashMap&lt;&amp;str, u32&gt;</code> berisi 3 kategori nilaimu. Tampilkan nilai kunci <code>\"makan\"</code> <b>tanpa <code>unwrap()</code></b> — kalau tidak ada, cetak <code>\"belum ada nilai\"</code>. Bandingkan: apa yang terjadi kalau kamu pakai <code>skor[\"makan\"]</code> langsung?</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b><code>Vec&lt;T&gt;</code></b>",
          "Daftar dinamis bertipe sama, berurutan, berbasis indeks."
        ],
        [
          "<b><code>String</code></b>",
          "Teks yang dimiliki &amp; bisa diubah, dibangun di atas <code>Vec&lt;u8&gt;</code> UTF-8."
        ],
        [
          "<b><code>&amp;str</code></b>",
          "Slice teks yang dipinjam, tidak dimiliki."
        ],
        [
          "<b><code>HashMap&lt;K, V&gt;</code></b>",
          "Koleksi pasangan kunci → nilai dengan pencarian cepat."
        ],
        [
          "<b>Entry API</b>",
          "<code>entry(kunci).or_insert(v)</code> — ambil atau sisipkan dalam satu langkah."
        ],
        [
          "<b><code>Hash</code> + <code>Eq</code></b>",
          "Dua trait syarat kunci <code>HashMap</code>: bisa di-hash dan bisa dibandingkan."
        ],
        [
          "<b>Deref coercion</b>",
          "Periwa <code>&amp;String</code> otomatis diubah jadi <code>&amp;str</code> saat memanggil fungsi."
        ],
        [
          "<b>Borrow checker</b>",
          "Pemeriksa compiler yang menolak pinjaman yang saling bentrok."
        ]
      ]
    }
  ],
  recap: [
    "<code>Vec&lt;T&gt;</code> = daftar berurutan; buat dengan <code>Vec::new()</code> atau <code>vec![]</code>.",
    "<code>v[i]</code> bisa panik; <code>v.get(i)</code> aman dan menghasilkan <code>Option&lt;&amp;T&gt;</code>.",
    "<code>String</code> = <code>Vec&lt;u8&gt;</code> ber-UTF-8; <code>push_str</code> menambah, <code>+</code> memindahkan, <code>format!</code> hanya meminjam.",
    "<code>HashMap&lt;K, V&gt;</code> memakai <code>insert</code>, <code>get</code> → <code>Option&lt;&amp;V&gt;</code>, dan <code>entry().or_insert()</code> untuk hitungan.",
    "Kunci <code>HashMap</code> wajib <code>Hash + Eq</code>; tidak ada indeks aman — selalu <code>get</code>.",
    "Iterasi = meminjam. Mau mengubah koleksi? Lakukan setelah loop selesai."
  ]
});
