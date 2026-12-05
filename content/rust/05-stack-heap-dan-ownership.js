/* ============================================================
   Pelajaran Fase 2 — Stack, Heap & Ownership
   Sumber: materi/rust/05-stack-heap-dan-ownership.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "stack-heap-dan-ownership",
  title: "Stack, Heap & Ownership",
  chapter: "Fase 2 — Ownership & Borrowing",
  duration: "25 menit",
  intro: [
    "Di banyak bahasa (Java, Python, Go, JavaScript), memori diurus <b>garbage collector (GC)</b>: program jalan terus, lalu di sela-sela ada \"petugas kebersihan\" yang mencari memori yang sudah tidak dipakai dan membuangnya. Praktis buat programmer, tapi ada harganya — GC makan CPU di saat tak terduga, membuat <i>latency</i> naik, dan kita tidak pernah tahu kapan pembersihan terjadi.",
    "Dua wilayah memori yang wajib kamu kenal:"
  ],
  objectives: [
    "Menjelaskan kenapa Rust <b>tidak punya garbage collector</b> dan siapa penggantinya.",
    "Membedakan <b>stack</b> (LIFO, ukuran tetap) dan <b>heap</b> (alokasi manual, bisa berubah) beserta contoh datanya.",
    "Menyebutkan <b>tiga aturan ownership</b> dengan kalimatmu sendiri.",
    "Mengenali <i>move</i> dan membaca error <b>E0382 \"borrow of moved value\"</b> sampai bisa memperbaikinya.",
    "Memilih antara <b>mengembalikan kepemilikan</b>, <b><code>clone()</code></b>, dan <b><code>Copy</code></b> di waktu yang tepat.",
    "Menjelaskan kapan sebuah nilai di-<i>drop</i> (dilepas) di akhir scope."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 1–4 (variabel, tipe data, fungsi, <code>cargo run</code>)</p>"
    },
    {
      type: "text",
      html: "<h3>Kenapa Rust tanpa garbage collector?</h3><p>Rust memilih jalan lain: <b>tidak ada GC, tidak ada <code>free()</code> manual ala C/C++.</b> Sebagai gantinya, aturan memori dipastikan <b>saat kompilasi</b> oleh <i>borrow checker</i> (pemeriksa pinjaman). Kalau kode kamu lolos kompilasi, kamu boleh yakin: tidak ada memori yang bocor dan tidak ada yang dipakai setelah dilepas.</p><blockquote>Analoginya: daripada petugas kebersihan datang sewaktu-waktu (GC) atau kamu harus mengunci pintu sendiri setiap keluar ruangan (C), Rust memasang <b>pintu yang mengunci otomatis</b> — pintu terkunci saat penghuninya pergi, dan hanya <b>satu orang</b> yang memegang kunci.</blockquote><p>Aturan \"siapa memegang kunci\" inilah yang disebut <b>ownership</b>. Pelajaran ini membahasnya tuntas; rujukan resminya ada di <a href=\"https://doc.rust-lang.org/book/\" target=\"_blank\" rel=\"noopener\">The Rust Programming Language</a> dan dokumentasi tipe di <a href=\"https://doc.rust-lang.org/std/\" target=\"_blank\" rel=\"noopener\">std</a>.</p>"
    },
    {
      type: "text",
      html: "<h3>Stack vs Heap</h3><table><thead><tr><th></th><th><b>Stack</b></th><th><b>Heap</b></th></tr></thead><tbody><tr><td>Cara ambil memori</td><td>Otomatis, <b>LIFO</b> (last in, first out)</td><td>Manual, dicari saat dibutuhkan</td></tr><tr><td>Kecepatan</td><td>Sangat cepat (cukup geser penunjuk)</td><td>Lebih lambat (cari ruang kosong)</td></tr><tr><td>Ukuran data</td><td><b>Tetap</b>, sudah diketahui saat kompilasi</td><td>Bisa berubah saat program jalan</td></tr><tr><td>Pembebasan</td><td>Otomatis saat keluar scope</td><td>Otomatis saat pemiliknya di-<i>drop</i></td></tr><tr><td>Contoh</td><td><code>i32</code>, <code>bool</code>, tuple kecil, alamat <code>String</code></td><td>isi <code>String</code>, <code>Vec&lt;T&gt;</code></td></tr></tbody></table><p>Bayangkan <b>stack = laci meja</b> dan <b>heap = gudang</b>. Laci meja tertutup, muatnya pas, dan kamu bisa mengambilnya dalam hitungan nanosecond — tapi isinya harus berukuran tetap. Gudang luas dan isinya bisa bertambah, tapi kamu harus <b>mencari ruang</b> dan menyimpan <b>alamat</b> (penunjuk) ke barangmu di laci meja.</p><h4>Variabel lokal duduk di stack</h4>"
    },
    {
      type: "example",
      title: "Contoh — Variabel lokal duduk di stack",
      lang: "rust",
      output: false,
      code: `fn main() {
    let umur = 25;             // i32: 4 byte, muat persis di stack
    let aktif = true;          // bool: 1 byte, stack
    let koordinat = (10, 20);  // tuple kecil, stack
    println!("{umur} {aktif} {koordinat:?}");
}`,
      explain: [
        "Saat <code>main</code> selesai, semua variabel di atas <b>otomatis</b> dibebaskan dari stack — urutannya kebalikan dari urutan deklarasi. Tidak ada satu pun yang perlu kamu \"bersihkan\" secara manual."
      ]
    },
    {
      type: "text",
      html: "<h3>Kalau stack cukup, kenapa butuh heap?</h3><p>Karena ada data yang <b>ukurannya berubah</b>. <code>String</code> tumbuh saat kamu menambah teks:</p>"
    },
    {
      type: "example",
      title: "Contoh — Kalau stack cukup, kenapa butuh heap?",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut s = String::from("halo");
    s.push_str(" dunia");
    println!("{s}"); // halo dunia
}`,
      explain: [
        "<code>String</code> disusun begini:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">String (di stack)                 Isi teks (di heap)
┌──────────────────┐              ┌───┬───┬───┬───┬───┬───┐
│ ptr ─────────────┼─────────────▶│ h │ a │ l │ o │   │...│
│ panjang: 4       │              └───┴───┴───┴───┴───┴───┘
│ kapasitas: 8     │
└──────────────────┘</pre>`,
        "Bagian <i>struct</i>-nya (penunjuk, panjang, kapasitas) berukuran tetap → <b>stack</b>. Isinya bisa bertambah → <b>heap</b>. Karena isinya bisa berubah ukuran dan berpindah tempat, Rust harus punya aturan jelas soal <b>siapa yang bertanggung jawab melepasnya</b>. Di situlah ownership bekerja."
      ]
    },
    {
      type: "text",
      html: "<h3>Tiga aturan ownership</h3><p>Hafalkan tiga kalimat ini — semuanya tentang satu hal: <b>satu pemilik</b>.</p><ol><li><b>Setiap nilai punya tepat satu pemilik.</b> Tidak ada \"milik bersama\" yang tidak jelas.</li><li><b>Kepemilikan bisa pindah</b> (<i>move</i>) ke variabel atau fungsi lain. Setelah pindah, pemilik lama sudah tidak berlaku.</li><li><b>Saat pemilik keluar scope, nilai di-<i>drop</i></b> — memori yang dipegangnya langsung dilepas.</li></ol>"
    },
    {
      type: "text",
      html: "<h3>Move: kepemilikan pindah</h3>"
    },
    {
      type: "example",
      title: "Contoh — Move: kepemilikan pindah",
      lang: "rust",
      output: false,
      code: `fn main() {
    let s1 = String::from("hello");
    let s2 = s1; // s1 "move" ke s2: sekarang s2 pemiliknya
    println!("{s2}"); // hello
}`,
      explain: [
        "Kenapa <code>String</code> tidak disalin diam-diam seperti <code>i32</code>? Karena salinannya berarti <b>menggandakan seluruh isi heap</b> — mahal, dan dua pemilik berarti dua kali pelepasan. Rust tidak mau menyalin data besar tanpa kamu minta. Jadi yang terjadi: <b>alamatnya dipindahkan</b>, <code>s1</code> resmi pensiun."
      ]
    },
    {
      type: "text",
      html: "<h4>Kalau <code>s1</code> dipakai lagi → error E0382</h4>"
    },
    {
      type: "example",
      title: "Contoh — Kalau s1 dipakai lagi → error E0382",
      lang: "rust",
      output: false,
      code: `fn main() {
    let s1 = String::from("hello");
    let s2 = s1;
    println!("{s2}");
    println!("{s1}");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0382]: borrow of moved value: `s1`\n --&gt; src/main.rs:5:15\n  |\n2 |     let s1 = String::from(\"hello\");\n  |         -- move occurs because `s1` has type `String`, which does not implement the `Copy` trait\n3 |     let s2 = s1;\n  |              -- value moved here\n5 |     println!(\"{s1}\");\n  |                ^^^ value borrowed here after move\n  |\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n3 |     let s2 = s1.clone();\n  |                ++++++++</pre>",
        "Baca pesannya pelan-pelan: compiler bilang <i>\"nilai sudah dipindah di baris 3, kamu memakainya lagi di baris 5.\"</i> Perbaikannya sesuai situasi — pakai <code>.clone()</code> kalau memang butuh dua salinan, atau jangan pakai <code>s1</code> lagi, atau... pinjam saja (Pelajaran 6!)."
      ]
    },
    {
      type: "text",
      html: "<h4>Move ke fungsi juga terjadi</h4><p>Saat kamu meneruskan <code>String</code> ke fungsi, kepemilikan ikut pindah:</p>"
    },
    {
      type: "example",
      title: "Contoh — Move ke fungsi juga terjadi",
      lang: "rust",
      output: false,
      code: `fn panjang_kalimat(s: String) -> usize {
    s.len()
} // s keluar scope di sini -> di-drop

fn main() {
    let s = String::from("belajar rust");
    let n = panjang_kalimat(s); // s pindah ke parameter
    println!("panjang: {n}");
}`,
      explain: [
        "Setelah <code>panjang_kalimat(s)</code> selesai, <code>s</code> sudah \"milik fungsi\" dan ikut lenyap bersamanya — <code>println!(\"{s}\")</code> akan memicu E0382."
      ]
    },
    {
      type: "text",
      html: "<h3>Mengembalikan kepemilikan</h3><p>Kalau kepemilikan harus pindah ke fungsi, <b>kembalikan lagi</b> supaya pemanggil kadi pemilik.</p><h4>1. Mengembalikan nilai langsung</h4>"
    },
    {
      type: "example",
      title: "Contoh — 1. Mengembalikan nilai langsung",
      lang: "rust",
      output: false,
      code: `fn buat_kalimat() -> String {
    let s = String::from("halo dari fungsi");
    s // nilai terakhir dievaluasi -> kepemilikan pindah ke pemanggil
}

fn main() {
    let s = buat_kalimat();
    println!("{s}");
}`
    },
    {
      type: "text",
      html: "<h4>2. Mengembalikan tuple (data + hasil sekaligus)</h4><p>Sering dipakai kalau fungsi butuh memakai data sekaligus menghasilkan angka:</p>"
    },
    {
      type: "example",
      title: "Contoh — 2. Mengembalikan tuple (data + hasil sekaligus)",
      lang: "rust",
      output: false,
      code: `fn hitung(s: String) -> (String, usize) {
    let n = s.len();
    (s, n) // s dikembalikan ke pemanggil, jadi tidak hilang
}

fn main() {
    let (teks, n) = hitung(String::from("rust seru"));
    println!("{teks} -> {n} karakter");
    println!("{teks} masih boleh dipakai lagi");
}`
    },
    {
      type: "text",
      html: "<h3>Clone: salinan penuh</h3><p>Kalau kamu memang butuh dua pemilik yang <b>terpisah</b>, minta salinan secara eksplisit dengan <code>.clone()</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Clone: salinan penuh",
      lang: "rust",
      output: false,
      code: `fn main() {
    let s1 = String::from("hello");
    let s2 = s1.clone(); // salinan penuh: stack DAN heap ikut digandakan
    println!("s1 = {s1}, s2 = {s2}");
}`,
      explain: [
        "<code>clone()</code> selalu berhasil, tapi harganya nyata: seluruh isi heap digandakan, dan nanti ada <b>dua tempat yang harus di-drop</b>. Aturan mainnya: <b>pakai hanya kalau kamu benar-benar butuh dua salinan.</b>"
      ]
    },
    {
      type: "text",
      html: "<h3>Copy: untuk data yang cuma di stack</h3><p>Beberapa tipe <b>tidak pernah butuh heap</b>, jadi Rust menyalinnya diam-diam tanpa bikin <code>s1</code> pensiun. Tipe ini mengimplementasikan trait <code>Copy</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Copy: untuk data yang cuma di stack",
      lang: "rust",
      output: false,
      code: `fn main() {
    let x = 42;
    let y = x; // i32: Copy -> x tetap berlaku
    println!("x = {x}, y = {y}");

    let aktif = true; // bool: juga Copy
    let cadangan = aktif;
    println!("{aktif} {cadangan}");

    let koordinat = (3, 7); // tuple berisi tipe Copy -> ikut Copy
    let titik = koordinat;
    println!("{:?} dan {:?}", koordinat, titik);
}`,
      explain: [
        "Kapan <code>Copy</code> dan kapan <code>Clone</code>?"
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th></th><th><b><code>Copy</code></b></th><th><b><code>Clone</code></b></th></tr></thead><tbody><tr><td>Cara pakai</td><td>Otomatis saat di-assign, difungsi, dll.</td><td>Harus eksplisit <code>.clone()</code></td></tr><tr><td>Apa yang disalin</td><td>Hanya yang di stack (bit demi bit)</td><td>Semua, termasuk isi heap</td></tr><tr><td>Tipe umum</td><td><code>i32</code>, <code>f64</code>, <code>bool</code>, <code>char</code>, <code>&amp;T</code>, tuple/array berisi <code>Copy</code></td><td>Hampir semua tipe, termasuk <code>String</code>, <code>Vec&lt;T&gt;</code></td></tr><tr><td>Bisa dua pemilik?</td><td>Ya, tanpa memindahkan</td><td>Ya, dengan menyalin data</td></tr></tbody></table><p>Catatan penting: tipe yang butuh pelepasan khusus (implementasi <code>Drop</code>, misalnya <code>String</code>) <b>otomatis tidak bisa</b> <code>Copy</code> — itu memang larangan bahasa, supaya tidak ada dua \"pemilik\" yang sama-sama merasa berhak melepas memori yang sama.</p>"
    },
    {
      type: "text",
      html: "<h3>Drop: pelepasan di akhir scope</h3><p><b>Scope</b> adalah blok <code>{ ... }</code> tempat suatu variabel hidup. Saat eksekusi melewati kurung tutup, pemilik keluar dan nilai langsung di-<i>drop</i>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Drop: pelepasan di akhir scope",
      lang: "rust",
      output: false,
      code: `fn main() {
    {
        let kunci = String::from("kunci-gudang");
        println!("memakai {kunci}");
    } // <- kunci di-drop DI SINI: heap langsung dibebaskan

    let kunci = String::from("kunci-laci");
    println!("{kunci}");
}`,
      explain: [
        "Tidak ada yang perlu kamu ingat, tidak ada yang bocor. Kalau kamu penasaran detail teknisnya, trait <code>Drop</code> didokumentasikan di <a href=\"https://doc.rust-lang.org/std/\" target=\"_blank\" rel=\"noopener\">std</a> dan dibahas lagi di pelajaran Smart Pointers."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menganggap <code>let s2 = s1;</code> menyalin <code>String</code> — yang terjadi adalah <b>move</b>, <code>s1</code> langsung tidak berlaku.</li><li>Memakai variabel setelah di-move (E0382) lalu bingung kenapa <code>println!</code> juga disalahkan — sebenarnya <code>println!</code> hanya meminjam, masalahnya sudah terjadi di baris pemindahan sebelumnya.</li><li>Memanggil <code>.clone()</code> di mana-mana \"untuk jaga-jaga\" — clone berat bikin program lambat; tunggu sampai kamu butuh dua salinan sungguhan.</li><li>Lupa bahwa fungsi yang menerima <code>String</code> (bukan <code>&amp;String</code>) akan <b>meng-drop</b> datanya di akhir fungsi — pemanggil kehilangan akses.</li><li>Mengira tipe seperti <code>i32</code> perlu <code>.clone()</code> — tipe <code>Copy</code> menyalin dirinya sendiri, cukup pakai biasa.</li><li>Menyimpan \"sisa-sisa\" nilai setelah scope ditutup dan berharap memorinya masih ada — scope selesai berarti data selesai.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>Prediksi dulu, lalu buktikan.</b> Untuk kode <code>let a = String::from(\"x\"); let b = a; println!(\"{a}\");</code> — tulis pesan error apa yang muncul (sebutkan kode errornya), lalu perbaiki dengan dua cara berbeda: (i) memakai <code>clone()</code>, (ii) tanpa <code>clone()</code>. Estimasi: 8 menit.</li><li><b>Hitung drop.</b> Buat program dengan dua variabel <code>String</code> di dalam satu blok <code>{ ... }</code> lalu satu lagi di luar. Tulis di mana saja <code>println!</code> masih boleh dipakai dan di mana muncul E0382. Estimasi: 7 menit.</li><li><b>Kembalikan data.</b> Tulis fungsi <code>pisah(teks: String) -&gt; (String, usize)</code> yang mengembalikan teks asli dan panjangnya, lalu cetak keduanya di <code>main</code> — pastikan teks masih bisa dipakai setelah fungsi dipanggil. Estimasi: 8 menit.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Ownership</b>",
          "Aturan bahwa setiap nilai punya tepat satu pemilik."
        ],
        [
          "<b>Stack</b>",
          "Wilayah memori LIFO, cepat, untuk data berukuran tetap."
        ],
        [
          "<b>Heap</b>",
          "Wilayah memori alokasi manual untuk data berukuran berubah."
        ],
        [
          "<b>Move</b>",
          "Perpindahan kepemilikan; pemilik lama berhenti berlaku."
        ],
        [
          "<b>Clone</b>",
          "Salinan penuh yang diminta eksplisit, termasuk isi heap."
        ],
        [
          "<b>Copy</b>",
          "Tipe yang menyalin dirinya sendiri otomatis (khusus data stack)."
        ],
        [
          "<b>Drop</b>",
          "Pelepasan nilai saat pemiliknya keluar scope."
        ],
        [
          "<b>Scope</b>",
          "Blok <code>{ ... }</code> tempat suatu variabel hidup dan mati."
        ],
        [
          "<b>Garbage collector</b>",
          "Pembersih memori otomatis saat runtime — tidak dipakai Rust."
        ],
        [
          "<b>E0382</b>",
          "Error \"borrow of moved value\": memakai nilai setelah dipindah."
        ]
      ]
    }
  ],
  recap: [
    "Rust <b>tanpa garbage collector</b>; kepemilikan memori dijamin <b>borrow checker saat kompilasi</b>.",
    "<b>Stack</b>: cepat, LIFO, ukuran tetap, otomatis bebas saat keluar scope. <b>Heap</b>: untuk data berukuran berubah, dialokasikan manual.",
    "<code>String</code> = metadata di stack + isi di heap → butuh aturan kepemilikan.",
    "<b>Tiga aturan ownership</b>: satu pemilik; kepemilikan bisa pindah (<i>move</i>); di-<i>drop</i> saat keluar scope.",
    "Setelah move, pemilik lama dipakai lagi → <b>error E0382</b>. Perbaikinya: jangan pakai lagi, <code>clone()</code>, atau kembalikan nilainya.",
    "Fungsi bisa <b>mengembalikan kepemilikan</b> lewat nilai kembali atau tuple.",
    "<b><code>clone()</code></b> = salinan penuh (termasuk heap), <b><code>Copy</code></b> = penyalinan otomatis khusus tipe yang seluruhnya di stack."
  ]
});
