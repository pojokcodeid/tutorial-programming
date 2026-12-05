/* ============================================================
   Pelajaran Fase 3 — Struct & Enum
   Sumber: materi/rust/08-struct-dan-enum.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "struct-dan-enum",
  title: "Struct & Enum",
  chapter: "Fase 3 — Data & Error Handling",
  duration: "25 menit",
  intro: [
    "Bayangkan belanja tanpa struk: semua nilai diingat sebagai angka-angka telanjang — <code>12000</code>, <code>3</code>, <code>true</code>. Lalu kamu bingung, <i>angka mana yang harga, mana yang status?</i> <b>Struct adalah struknya</b>: setiap nilai diberi nama field. <b>Enum adalah kartu identitas</b>: satu nama (<code>Status</code>), isinya salah satu kemungkinan (<code>Antre</code>, <code>Berjalan</code>, <code>Selesai</code>) — dan tiap kemungkinan boleh membawa data tambahan.",
    "Keluaran:"
  ],
  objectives: [
    "Mendefinisikan dan menginstansiasi <code>struct</code>, termasuk field init shorthand dan struct update syntax <code>..</code>.",
    "Membedakan struct biasa, <i>tuple struct</i>, dan <i>unit struct</i>, serta field <code>pub</code> vs privat.",
    "Menulis method dengan <code>&amp;self</code>, <code>&amp;mut self</code>, <code>self</code>, dan associated function di blok <code>impl</code>.",
    "Mendefinisikan <code>enum</code> yang menyimpan data dan menjelaskan keunggulannya dibanding switch.",
    "Memakai <code>Option&lt;T&gt;</code> sebagai pengganti <code>null</code> dan mengenal bentuk dasar <code>Result&lt;T, E&gt;</code>.",
    "Memodelkan data domain nyata (bentuk geometri / jenis pesan) dengan struct + enum."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 3 (fungsi &amp; kontrol alur), Pelajaran 5–7 (ownership, borrowing, slice)</p>"
    },
    {
      type: "text",
      html: "<h3>Struct: mengelompokkan data dengan nama</h3>"
    },
    {
      type: "example",
      title: "Contoh — Struct: mengelompokkan data dengan nama",
      lang: "rust",
      output: false,
      code: "#[derive(Debug)] // meminta compiler membuatkan pencetak Debug (detail di Pelajaran 14)\nstruct Tugas {\n    id: u32,\n    judul: String,\n    selesai: bool,\n}\n\nfn main() {\n    // Cara eksplisit: sebutkan setiap field\n    let t1 = Tugas { id: 1, judul: String::from(\"Belajar struct\"), selesai: false };\n\n    // Field init shorthand: nama variabel sama dengan nama field, cukup `judul`\n    let judul = String::from(\"Belajar enum\");\n    let t2 = Tugas { id: 2, judul, selesai: false };\n\n    println!(\"{t1:?}\");\n    println!(\"{t2:?}\");\n}",
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">Tugas { id: 1, judul: "Belajar struct", selesai: false }
Tugas { id: 2, judul: "Belajar enum", selesai: false }</pre>`
      ]
    },
    {
      type: "text",
      html: "<h4>Struct update syntax <code>..</code></h4><p>Ketika hanya beda sedikit dari nilai lama, salin sisanya dengan <code>..</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Struct update syntax ..",
      lang: "rust",
      output: false,
      code: `let t3 = Tugas { selesai: true, ..t2 };
println!("{t3:?}");
// Keluaran: Tugas { id: 2, judul: "Belajar enum", selesai: true }`,
      explain: [
        "Field yang tidak kamu sebut (<code>id</code>, <code>judul</code>) diambil dari <code>t2</code>. Karena <code>judul</code> bertipe <code>String</code> (bukan <code>Copy</code>), ia <b>dipindah</b> dari <code>t2</code> — setelah ini <code>t2</code> tidak boleh dipakai lagi sebagai keseluruhan (aturan ownership, Pelajaran 5).",
        "Kalau lupa satu field, compiler tidak pernah mengisi sisanya diam-diam:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0063]: missing field `selesai` in initializer of `Tugas`\n --&gt; src/main.rs:16:14\n  |\n16 |     let t4 = Tugas { id: 4, judul: String::from(\"Lupa\") };\n  |              ^^^^^^ missing `selesai`</pre>"
      ]
    },
    {
      type: "text",
      html: "<h4>Tuple struct &amp; unit struct</h4>"
    },
    {
      type: "example",
      title: "Contoh — Tuple struct & unit struct",
      lang: "rust",
      output: false,
      code: `struct Titik(f64, f64); // tuple struct — akses dengan .0, .1
struct Kosong;           // unit struct — tidak menyimpan data apa pun

fn main() {
    let pusat = Titik(0.0, 0.0);
    let _marka = Kosong;
    println!("({}, {})", pusat.0, pusat.1);
}
// Keluaran: (0, 0)`,
      explain: [
        "Tuple struct cocok untuk nilai kecil yang urutannya jelas (koordinat, RGB). Unit struct dipakai sebagai penanda kosong."
      ]
    },
    {
      type: "text",
      html: "<h4>Field privat vs <code>pub</code></h4><p>Secara default <b>semua field privat</b>: hanya bisa diakses dari dalam modul yang sama.</p>"
    },
    {
      type: "example",
      title: "Contoh — Field privat vs pub",
      lang: "rust",
      output: false,
      code: `pub struct Akun {
    pub nama: String, // siapa pun boleh baca/tulis
    saldo: i64,       // hanya modul ini yang boleh menyentuh
}`,
      explain: [
        "Mencoba membaca <code>akun.saldo</code> dari modul lain menghasilkan error <b>E0616: field <code>saldo</code> of struct <code>Akun</code> is private</b>. Aturannya sederhana: <code>pub</code> = terbuka, tanpa <code>pub</code> = tertutup. Detail antar-modul menanti di Pelajaran 11."
      ]
    },
    {
      type: "text",
      html: "<h3>Method &amp; associated function di blok <code>impl</code></h3><p><code>impl</code> (implementation) adalah tempat kamu memberi <b>perilaku</b> pada struct.</p>"
    },
    {
      type: "example",
      title: "Contoh — Method & associated function di blok impl",
      lang: "rust",
      output: false,
      code: "#[derive(Debug)]\nstruct Tugas { id: u32, judul: String, selesai: bool }\n\nimpl Tugas {\n    // Associated function: TIDAK punya self, dipanggil dengan `::`\n    // (contoh dari std: String::new(), Vec::new())\n    fn baru(id: u32, judul: &str) -> Tugas {\n        Tugas { id, judul: judul.to_string(), selesai: false }\n    }\n\n    fn ringkasan(&self) -> String { // &self: meminjam, tidak mengubah\n        format!(\"#{} {} — {}\", self.id, self.judul, if self.selesai { \"selesai\" } else { \"belum\" })\n    }\n\n    fn tandai_selesai(&mut self) { // &mut self: meminjam mutable\n        self.selesai = true;\n    }\n\n    fn laporan(self) -> String { // self: memakai (menghabiskan) nilai\n        format!(\"#{} {} diproses\", self.id, self.judul)\n    }\n}\n\nfn main() {\n    let mut tugas = Tugas::baru(1, \"Belajar method\"); // `::` untuk associated function\n    println!(\"{}\", tugas.ringkasan());\n\n    tugas.tandai_selesai(); // butuh `mut` karena &mut self\n    println!(\"{}\", tugas.ringkasan());\n\n    let laporan = tugas.laporan(); // tugas ikut \"dipindah\" ke dalam metode\n    println!(\"{laporan}\");\n}",
      explain: [
        "Keluaran:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">#1 Belajar method — belum
#1 Belajar method — selesai
#1 Belajar method diproses</pre>`
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Ditulis</th><th>Arti</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><code>&amp;self</code></td><td>meminjam immutable</td><td>membaca/menghitung, nilai tetap milik pemilik</td></tr><tr><td><code>&amp;mut self</code></td><td>meminjam mutable</td><td>mengubah isi</td></tr><tr><td><code>self</code></td><td>memakai nilai (move)</td><td>mengonversi/menghabiskan nilai</td></tr></tbody></table><p>Karena <code>laporan(self)</code> menghabiskan <code>tugas</code>, baris <code>println!(\"{tugas:?}\")</code> setelahnya gagal dengan <b>E0382: borrow of moved value: <code>tugas</code></b>.</p><p>Satu tipe boleh punya <b>beberapa blok <code>impl</code></b> — berguna saat kode dipecah, misalnya blok kedua untuk menampung <code>fn cetak(&amp;self)</code> atau untuk fitur opsional.</p>"
    },
    {
      type: "text",
      html: "<h3>Enum: satu nama, banyak kemungkinan</h3><p><code>enum</code> (dari <i>enumeration</i>) mendefinisikan varian-varian yang sah. Kelebihannya: <b>tiap varian boleh menyimpan data dengan tipe dan jumlah berbeda-beda.</b></p>"
    },
    {
      type: "example",
      title: "Contoh — Enum: satu nama, banyak kemungkinan",
      lang: "rust",
      output: false,
      code: `#[derive(Debug)]
enum Pesan {
    Teks(String),
    Gambar { url: String, lebar: u32 },
    PanggilanMasuk(String),
    Sistem, // varian tanpa data
}

fn main() {
    let kotak_masuk = [
        Pesan::Teks(String::from("Halo!")),
        Pesan::Gambar { url: String::from("foto.png"), lebar: 800 },
        Pesan::PanggilanMasuk(String::from("Budi")),
        Pesan::Sistem,
    ];
    for p in kotak_masuk {
        println!("{p:?}");
    }
}`,
      explain: [
        "Keluaran:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">Teks("Halo!")
Gambar { url: "foto.png", lebar: 800 }
PanggilanMasuk("Budi")
Sistem</pre>`
      ]
    },
    {
      type: "text",
      html: "<h4>Contoh domain: bentuk geometri</h4>"
    },
    {
      type: "example",
      title: "Contoh — Contoh domain: bentuk geometri",
      lang: "rust",
      output: false,
      code: "#[derive(Debug)]\nenum Bentuk {\n    Lingkaran(f64),           // isi: radius\n    Persegi(f64),             // isi: sisi\n    PersegiPanjang(f64, f64), // isi: panjang, lebar\n}\n\nfn main() {\n    println!(\"{:?}\", Bentuk::Lingkaran(5.0));\n    println!(\"{:?}\", Bentuk::PersegiPanjang(3.0, 4.0));\n    // Mengambil isi tiap varian memakai `match` → Pelajaran 9.\n}\n// Keluaran:\n// Lingkaran(5.0)\n// PersegiPanjang(3.0, 4.0)"
    },
    {
      type: "text",
      html: "<h4>Kenapa enum lebih kuat dari \"switch\"</h4><table><thead><tr><th>Switch di bahasa lain</th><th><code>enum</code> + Rust</th></tr></thead><tbody><tr><td>Kasus berupa angka/string, mudah salah ketik</td><td>Varian ditulis <code>Bentuk::Lingkaran</code>, dicek compiler</td></tr><tr><td>Case bisa lupa ditutup tanpa error</td><td>Wajib ekshaustif (E0004, Pelajaran 9)</td></tr><tr><td>Value tiap case sering seragam</td><td>Tiap varian boleh beda tipe &amp; jumlah data</td></tr><tr><td>Tipe \"terbuka\", nilai apa pun boleh masuk</td><td>Tipe \"tertutup\": hanya varian yang sudah didefinisikan</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3><code>Option&lt;T&gt;</code>: pengganti <code>null</code></h3><p>Rust <b>tidak punya <code>null</code></b>. Untuk \"mungkin ada, mungkin tidak\" ada <code>Option&lt;T&gt;</code>: varian <code>Some(isi)</code> atau <code>None</code>. Ini enum bawaan std.</p>"
    },
    {
      type: "example",
      title: "Contoh — Option<T>: pengganti null",
      lang: "rust",
      output: false,
      code: `fn cari_tugas(id: u32) -> Option<String> {
    if id == 1 { Some(String::from("Belajar Rust")) } else { None }
}

fn main() {
    let ada = cari_tugas(1);
    println!("ditemukan? {} — isi: {ada:?}", ada.is_some());
    let hilang = cari_tugas(99);
    println!("ditemukan? {}", hilang.is_some());
}
// Keluaran:
// ditemukan? true — isi: Some("Belajar Rust")
// ditemukan? false`,
      explain: [
        "Poin penting: tipenya eksplisit <code>Option&lt;String&gt;</code> — <b>tidak ada generic mistis</b>, tidak ada <code>String</code> yang \"mungkin null\"; <code>None</code> punya tipe yang sama dengan <code>Some</code>. Cara membacanya (<code>match</code>, <code>if let</code>) → Pelajaran 9; <code>unwrap()</code> yang panic saat <code>None</code> → Pelajaran 10."
      ]
    },
    {
      type: "text",
      html: "<h3><code>Result&lt;T, E&gt;</code>: \"berhasil atau gagal\" (singkat)</h3><p>Bentuk kedua dari enum bawaan: <code>Ok(isi_sukses)</code> atau <code>Err(pesan_gagal)</code> — fondasi error handling Rust, dibahas tuntas di Pelajaran 10.</p>"
    },
    {
      type: "example",
      title: "Contoh — Result<T, E>: \"berhasil atau gagal\" (singkat)",
      lang: "rust",
      output: false,
      code: `fn bagi(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 { Err(String::from("pembagian dengan nol")) } else { Ok(a / b) }
}

fn main() {
    println!("{:?}", bagi(10, 2)); // Ok(5)
    println!("{:?}", bagi(10, 0)); // Err("pembagian dengan nol")
}`
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Memanggil associated function dengan <code>.</code> alih-alih <code>::</code> — <code>t.baru(...)</code> gagal; yang benar <code>Tugas::baru(...)</code> (error E0599: <i>no method named</i>).</li><li>Lupa <code>let mut</code> saat memanggil method <code>&amp;mut self</code> — error E0596: <i>cannot borrow ... as mutable, as it is not declared as mutable</i>.</li><li>Mengisi sedikit saja lalu mengharap sisanya terisi otomatis — compiler selalu minta <b>semua</b> field (E0063).</li><li>Mengekspos terlalu sedikit: lupa <code>pub</code> pada field yang dibutuhkan modul lain (E0616), atau sebaliknya membuka semua field padahal seharusnya dijaga lewat method.</li><li>Meng-<code>derive(Copy)</code> pada struct berisi <code>String</code> — gagal karena <code>String</code> bukan <code>Copy</code> (E0277: <i>the trait bound <code>String: Copy</code> is not satisfied</i>).</li><li>Menganggap enum cuma \"kumpulan konstanta\" — justru kekuatannya menyimpan data berbeda per varian.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>(± 10 menit)</b> Buat struct <code>Mahasiswa { nim: u32, nama: String, ipk: f64 }</code> plus associated function <code>baru</code> dan dua method: <code>perkenalan(&amp;self)</code> mengembalikan <code>String</code>, dan <code>set_ipk(&amp;mut self, ipk: f64)</code>. Cetak hasilnya dari <code>main</code>.</li><li><b>(± 8 menit)</b> Buat enum <code>MetodeBayar</code> dengan varian <code>Tunai</code>, <code>Kartu(String)</code>, dan <code>Transfer { rekening: String, bank: String }</code>. Instansiasi ketiganya, simpan dalam satu array, cetak dengan <code>{:?}</code>.</li><li><b>(± 7 menit)</b> Tulis <code>fn cek_login(username: &amp;str) -&gt; Option&lt;String&gt;</code> yang mengembalikan <code>Some(\"token-rahasia\")</code> untuk <code>\"admin\"</code>, selain itu <code>None</code>. Cetak <code>is_some()</code> untuk dua username, lalu jelaskan kenapa ini lebih aman daripada <code>String</code> yang bisa <code>null</code>.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Struct</b>",
          "Tipe data yang mengelompokkan field bernama."
        ],
        [
          "<b>Field</b>",
          "Satu data di dalam struct, punya nama dan tipe."
        ],
        [
          "<b>Method</b>",
          "Fungsi milik tipe, dipanggil dengan <code>.</code> dan punya <code>self</code>."
        ],
        [
          "<b>Associated function</b>",
          "Fungsi di <code>impl</code> tanpa <code>self</code>, dipanggil dengan <code>::</code>."
        ],
        [
          "<b>Enum</b>",
          "Tipe tertutup yang terdiri dari beberapa varian."
        ],
        [
          "<b>Varian / payload</b>",
          "Salah satu kemungkinan enum; data di dalamnya disebut payload."
        ],
        [
          "<b><code>Option&lt;T&gt;</code></b>",
          "Enum bawaan <code>Some(T)</code>/<code>None</code>, pengganti <code>null</code>."
        ],
        [
          "<b><code>Result&lt;T, E&gt;</code></b>",
          "Enum bawaan <code>Ok(T)</code>/<code>Err(E)</code> untuk sukses atau gagal."
        ],
        [
          "<b>Visibility (<code>pub</code>)</b>",
          "Penanda bahwa item boleh diakses dari modul lain."
        ]
      ]
    }
  ],
  recap: [
    "<b>Struct</b> = data bernama (field); <b>method</b> diberi di blok <code>impl</code>.",
    "<code>&amp;self</code> membaca, <code>&amp;mut self</code> mengubah, <code>self</code> menghabiskan; <b>associated function</b> tanpa <code>self</code> dan dipanggil dengan <code>::</code>.",
    "Struct update syntax <code>..</code> menyalin sisa field; field non-<code>Copy</code> akan <b>dipindah</b>.",
    "Field <b>privat secara default</b>; <code>pub</code> membukanya.",
    "<b>Enum</b> = tipe tertutup dengan beberapa varian, tiap varian boleh membawa data sendiri — lebih kuat dan lebih aman daripada switch.",
    "<b><code>Option&lt;T&gt;</code></b> menggantikan <code>null</code>, <b><code>Result&lt;T, E&gt;</code></b> menggantikan exception; keduanya enum bawaan Rust."
  ]
});
