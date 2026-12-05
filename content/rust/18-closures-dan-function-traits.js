/* ============================================================
   Pelajaran Fase 5 — Closures & Function Traits
   Sumber: materi/rust/18-closures-dan-function-traits.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "closures-dan-function-traits",
  title: "Closures & Function Traits",
  chapter: "Fase 5 — Fungsional & Konkurensi",
  duration: "20 menit",
  intro: [
    "<code>fn</code> biasa seperti mesin penjual otomatis: masukkan koin, keluar minuman — tidak bawa apa-apa dari tempat ia dipasang. <b>Closure justru \"resep yang membawa bumbunya\"</b>: ia <i>mengingat</i> variabel di sekitarnya saat dibuat. Bukan cuma fungsi anonim — ia <b>fungsi + tas berisi data lingkungannya</b>.",
    "Bentuk dasarnya memakai pipe <code>|</code> untuk daftar parameter, mirip <code>fn</code> tanpa nama:"
  ],
  objectives: [
    "Menulis closure dengan sintaks <code>|x| x + 1</code> dan tahu kapan perlu memberi anotasi tipe.",
    "Menjelaskan 3 mode penangkapan <i>environment</i>: meminjam <code>&amp;</code>, meminjam mutabel <code>&amp;mut</code>, dan memindahkan <code>move</code>.",
    "Membedakan closure dari <code>fn</code> biasa dan menjelaskan kenapa tiap closure punya tipe unik.",
    "Menerima closure sebagai parameter pakai bound generik <code>&lt;F: Fn(i32) -&gt; i32&gt;</code> atau <code>impl Fn(...)</code>.",
    "Membedakan trait <code>Fn</code>, <code>FnMut</code>, dan <code>FnOnce</code> beserta hierarkinya.",
    "Memakai closure nyata: <code>sort_by</code>, <code>unwrap_or_else</code>, dan <code>iter().filter</code>."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 3 (Fungsi &amp; Kontrol Alur), Pelajaran 6 (References &amp; Borrowing), Pelajaran 14 (Generics &amp; Traits)</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: fungsi yang \"membawa bekal\"</h3>"
    },
    {
      type: "example",
      title: "Contoh — Cerita pembuka: fungsi yang \"membawa bekal\"",
      lang: "rust",
      output: false,
      code: "fn main() {\n    let faktor = 3;\n    let kali = |x| x * faktor; // membawa `faktor` di dalam \"tas\"-nya\n    println!(\"{}\", kali(10));  // 30\n    println!(\"faktor masih dipakai di sini: {}\", faktor);\n}"
    },
    {
      type: "text",
      html: "<h3>Sintaks closure</h3>"
    },
    {
      type: "example",
      title: "Contoh — Sintaks closure",
      lang: "rust",
      output: false,
      code: `fn main() {
    let tanpa_anotasi = |x| x + 1;        // tipe disimpulkan compiler
    let pakai_anotasi = |x: f64| x / 2.0; // anotasi saat dibutuhkan

    println!("{}", tanpa_anotasi(41)); // 42
    println!("{}", pakai_anotasi(9.0)); // 4.5
}`,
      explain: [
        "Aturannya simpel: <b>beri anotasi tipe hanya kalau compiler tidak bisa menebak.</b> Kalau closure langsung dipakai di tempat yang jelas (<code>sort_by</code>, <code>map</code>, dkk.), biasanya cukup <code>|x| ...</code>. Anotasi dibutuhkan saat closure disimpan dulu sebelum dipakai, misal <code>let f: Box&lt;dyn Fn(i32) -&gt; i32&gt; = Box::new(|x| x * 2);</code>.",
        "Blok kurawal juga boleh dipakai kalau closure butuh lebih dari satu ekspresi — nilai terakhirnya yang jadi hasil."
      ]
    },
    {
      type: "text",
      html: "<h3>Closure menangkap environment: 3 mode</h3><p>Saat closure dibuat, compiler memutuskan sendiri <b>bagaimana</b> ia membawa variabel di sekitarnya. Kamu tidak perlu memilih — kecuali satu kasus.</p><h4>1. Meminjam immutabel (<code>&amp;</code>) — default kalau hanya dibaca</h4>"
    },
    {
      type: "example",
      title: "Contoh — 1. Meminjam immutabel (&) — default kalau hanya dibaca",
      lang: "rust",
      output: false,
      code: "fn main() {\n    let sapa = String::from(\"Halo\");\n    let cetak = || println!(\"{}, dunia!\", sapa); // meminjam `sapa` sebagai &String\n    cetak();\n    cetak(); // boleh, karena hanya meminjam\n    println!(\"sapa masih milik kita: {}\", sapa);\n}"
    },
    {
      type: "text",
      html: "<h4>2. Meminjam mutabel (<code>&amp;mut</code>) — kalau closure mengubah state</h4>"
    },
    {
      type: "example",
      title: "Contoh — 2. Meminjam mutabel (&mut) — kalau closure mengubah state",
      lang: "rust",
      output: false,
      code: "fn main() {\n    let mut hitung = 0;\n    let tambah = || hitung += 1; // meminjam `hitung` sebagai &mut i32\n\n    tambah();\n    tambah();\n    println!(\"hitung = {}\", hitung); // 2\n}",
      explain: [
        "Kalau kamu mencoba membuat <b>dua</b> closure mutabel dari variabel yang sama dan keduanya dipakai, borrow checker menolak:"
      ]
    },
    {
      type: "example",
      title: "Contoh — 2. Meminjam mutabel (&mut) — kalau closure mengubah state",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut angka = vec![1, 2, 3];
    let ubah1 = || angka.push(4);
    let ubah2 = || angka.push(5);
    ubah1();
    ubah2();
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0499]: cannot borrow `angka` as mutable more than once at a time\n --&gt; src/main.rs:5:17\n  |\n4 |     let ubah1 = || angka.push(4);\n  |                 ---------------- first mutable borrow occurs here\n5 |     let ubah2 = || angka.push(5);\n  |                 ^^^^^^^^^^^^^^^^ second mutable borrow occurs here\n6 |     ubah1();\n  |     ----- first borrow later used here</pre>",
        "Solusinya: gabung jadi satu closure, atau pakai satu closure secara bergantian — bukan dua-duanya hidup bersamaan."
      ]
    },
    {
      type: "text",
      html: "<h4>3. Memindahkan (<code>move</code>) — wajib untuk thread &amp; data heap</h4><p>Kalau closure akan <b>hidup lebih lama</b> dari tempat data itu berada (dikirim ke <code>thread::spawn</code>, disimpan di collection, dikembalikan dari fungsi), pinjaman biasa tidak aman. Kata kunci <code>move</code> memaksa semua yang ditangkap <b>pindah kepemilikan</b> ke dalam closure:</p>"
    },
    {
      type: "example",
      title: "Contoh — 3. Memindahkan (move) — wajib untuk thread & data heap",
      lang: "rust",
      output: false,
      code: "use std::thread;\n\nfn main() {\n    let pesan = String::from(\"Halo dari thread!\");\n\n    let pekerja = thread::spawn(move || {\n        // `pesan` sudah pindah ke sini — main() tidak memakainya lagi\n        println!(\"{}\", pesan);\n    });\n\n    pekerja.join().unwrap();\n    // println!(\"{}\", pesan); // ERROR: nilai sudah dipindahkan (E0382)\n}"
    },
    {
      type: "text",
      html: "<blockquote><b>Catatan:</b> <code>move</code> menentukan <b>di mana</b> data disimpan, bukan trait apa yang diimplementasi — closure <code>move</code> yang hanya membaca tetap boleh dipanggil berkali-kali.</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Closure vs <code>fn</code></h3><table><thead><tr><th></th><th><b>Closure</b></th><th><b><code>fn</code> biasa</b></th></tr></thead><tbody><tr><td>Nama</td><td>Tidak perlu (anonim)</td><td>Wajib ada nama</td></tr><tr><td>Bisa bawa data lingkungan?</td><td>Ya (menangkap environment)</td><td>Tidak</td></tr><tr><td>Tipe</td><td>Unik per lokasi kode</td><td>Satu tipe tetap</td></tr><tr><td>Kapan dipakai</td><td>Fleksibel, singkat, butuh konteks</td><td>API publik, fungsi level modul</td></tr></tbody></table><p>Satu fungsi bisa menerima keduanya — <code>fn</code> bisa \"naik kelas\" jadi closure karena semua <code>fn</code> mengimplementasikan trait closure:</p>"
    },
    {
      type: "example",
      title: "Contoh — Closure vs fn",
      lang: "rust",
      output: false,
      code: `fn dua_kali(x: i32) -> i32 { x * 2 }

fn terapkan(v: Vec<i32>, f: fn(i32) -> i32) -> Vec<i32> {
    v.into_iter().map(f).collect()
}

fn main() {
    println!("{:?}", terapkan(vec![1, 2, 3], dua_kali));  // fungsi biasa
    println!("{:?}", terapkan(vec![1, 2, 3], |x| x + 1)); // closure tanpa capture → fn pointer
}`
    },
    {
      type: "text",
      html: "<h3>Kenapa tiap closure tipe-nya beda?</h3><p>Compiler membuat <b>tipe anonim</b> (seperti struct kecil rahasia) untuk setiap closure di setiap lokasi. Dua closure yang kelihatan identik tetap tipe berbeda — karena bisa menangkap data berbeda. Coba simpan dua closure di satu <code>Vec</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Kenapa tiap closure tipe-nya beda?",
      lang: "text",
      output: false,
      code: "error[E0308]: mismatched types\n --> src/main.rs:3:18\n  |\n3 |     let v = vec![|x: i32| x + 1, |x: i32| x + 2];\n  |                  ------------   ^^^^^^^^^^^^ expected `i32`, found a different closure\n  = note: no two closures, even if they look alike, have the same type\n  = note: consider boxing your closures: `Box<dyn Fn(i32) -> i32>`",
      explain: [
        "Solusinya dua: <b>(a)</b> terima closure lewat fungsi generik (tidak perlu menyimpan campuran), atau <b>(b)</b> simpan sebagai trait object <code>Box&lt;dyn Fn(...)&gt;</code>."
      ]
    },
    {
      type: "text",
      html: "<h4>Menerima closure di fungsi</h4><p>Cara paling umum — dua bentuk yang secara fungsi sama:</p>"
    },
    {
      type: "example",
      title: "Contoh — Menerima closure di fungsi",
      lang: "rust",
      output: false,
      code: `// Bentuk 1: bound generik
fn dua_kali<F: Fn(i32) -> i32>(nilai: i32, f: F) -> i32 {
    f(f(nilai))
}

// Bentuk 2: impl Trait (lebih ringkas)
fn sapa(nama: &str, buat: impl Fn(&str) -> String) -> usize {
    buat(nama).len()
}

fn main() {
    println!("{}", dua_kali(3, |x| x + 10));        // 23
    println!("{}", sapa("Rust", |n| format!("Halo, {}!", n))); // 11
}`,
      explain: [
        "<code>F</code> di sini adalah tipe generik — tiap closure yang kamu kirim jadi tipe <code>F</code> berbeda, tapi kode-nya tetap <b>ditulis sekali</b> (polimorfisme statis, tanpa biaya virtual)."
      ]
    },
    {
      type: "text",
      html: "<h3><code>Fn</code>, <code>FnMut</code>, <code>FnOnce</code> — tiga tingkat kemampuan</h3><table><thead><tr><th>Trait</th><th>Bisa dipanggil...</th><th>Menangkap</th><th>Contoh penggunaan</th></tr></thead><tbody><tr><td><b><code>Fn</code></b></td><td>berkali-kali</td><td>hanya pinjam immut <code>&amp;</code></td><td><code>unwrap_or_else</code>, predicate</td></tr><tr><td><b><code>FnMut</code></b></td><td>berkali-kali</td><td>bisa ubah state <code>&amp;mut</code></td><td><code>sort_by</code>, <code>map</code>, <code>filter</code></td></tr><tr><td><b><code>FnOnce</code></b></td><td>sekali saja</td><td>boleh <b>memakai/memindahkan</b> data</td><td><code>thread::spawn</code>, <code>Box&lt;dyn FnOnce&gt;</code></td></tr></tbody></table><p><b>Hierarki (yang paling kuat di kiri):</b> <code>Fn</code> → <code>FnMut</code> → <code>FnOnce</code></p><p>Artinya: closure <code>Fn</code> otomatis bisa dipakai di tempat yang minta <code>FnMut</code> atau <code>FnOnce</code>, dan <code>FnMut</code> bisa dipakai di tempat yang minta <code>FnOnce</code>. Kebalikannya tidak berlaku. Jadi saat menulis API, <b>pilih trait paling lemah yang cukup</b> — makin lemah, makin banyak closure yang bisa masuk.</p>"
    },
    {
      type: "example",
      title: "Contoh — Fn, FnMut, FnOnce — tiga tingkat kemampuan",
      lang: "rust",
      output: false,
      code: "fn main() {\n    let pesan = String::from(\"penting\");\n    let habiskan = move || drop(pesan); // `pesan` dipindahkan keluar → FnOnce\n    habiskan();\n    // habiskan(); // ERROR E0382: dipanggil kedua kalinya\n}"
    },
    {
      type: "text",
      html: "<h4>Pemetaan ke API nyata</h4><ul><li><b><code>Vec::iter().map(f)</code> / <code>filter(f)</code></b> → minta <code>FnMut</code> (tiap elemen boleh memproses dengan keadaan berubah, misal penampung berjalan).</li><li><b><code>sort_by(compare)</code></b> → minta <code>FnMut(&amp;T, &amp;T) -&gt; Ordering</code>.</li><li><b><code>thread::spawn(closure)</code></b> → minta <code>FnOnce</code> + <code>Send + 'static</code> (job dijalankan sekali lalu closure hilang).</li><li><b><code>Option::unwrap_or_else(f)</code></b> → minta <code>FnOnce</code> (dihitung hanya saat <code>None</code>).</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Pemakaian nyata</h3>"
    },
    {
      type: "example",
      title: "Contoh — Pemakaian nyata",
      lang: "rust",
      output: false,
      code: `fn main() {
    // 1. sort_by — pembanding berupa closure
    let mut nama = vec!["Budi", "Andi", "Citra"];
    nama.sort_by(|a, b| a.len().cmp(&b.len()));
    println!("{:?}", nama); // ["Budi", "Andi", "Citra"]

    // 2. unwrap_or_else — fallback malas (baru dihitung kalau kosong)
    let kosong: Option<i32> = None;
    let nilai = kosong.unwrap_or_else(|| {
        println!("tidak ada nilai, pakai default");
        42
    });
    println!("nilai = {}", nilai); // 42

    // 3. iter().filter — menyaring elemen
    let angka = vec![1, 2, 3, 4, 5, 6];
    let genap: Vec<&i32> = angka.iter().filter(|&&x| x % 2 == 0).collect();
    println!("{:?}", genap); // [2, 4, 6]
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">["Budi", "Andi", "Citra"]
tidak ada nilai, pakai default
nilai = 42
[2, 4, 6]</pre>`
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menganggap closure hanya \"fungsi tanpa nama\" — padahal closure <b>membawa environment</b>, itu yang membuatnya istimewa.</li><li>Lupa <code>move</code> saat closure dikirim ke <code>thread::spawn</code> atau disimpan melewati akhir scope → error E0373 (\"closure may outlive the current function\") atau data tiba-tiba pindah kepemilikan.</li><li>Membuat dua closure <code>&amp;mut</code> dari satu variabel lalu memakai keduanya → E0499, karena dua pinjaman mutabel bertabrakan.</li><li>Menyimpan banyak closure berbeda tipe dalam satu <code>Vec</code> tanpa <code>Box&lt;dyn Fn(...)&gt;</code> → E0308, karena tiap closure tipe unik.</li><li>Salah memilih trait: <code>FnOnce</code> untuk closure yang dipanggil berkali-kali, atau mengira <code>move</code> otomatis membuat closure <code>FnOnce</code> — <code>move</code> soal <i>lokasi data</i>, trait soal <i>apakah data dikonsumsi</i>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>Diskon malas</b> (± 5 menit): buat <code>Option&lt;f64&gt;</code> berisi <code>None</code>, lalu ambil harga akhir dengan <code>unwrap_or_else</code> yang mencetak \"harga normal tidak ada\" dan mengembalikan <code>100.0</code>. Jalankan dan cocokkan outputnya.</li><li><b>Predikat generik</b> (± 10 menit): tulis fungsi <code>hitung_lebih(v: &amp;[i32], batas: i32, banding: impl Fn(i32) -&gt; bool) -&gt; usize</code> yang menghitung elemen yang lolos <code>banding</code>. Panggil dua kali dengan closure berbeda (mis. <code>|x| x &gt; batas</code> dan <code>|x| x % 2 == 0</code>).</li><li><b>Perbaiki error</b> (± 10 menit): salin kode di bawah, jalankan, lalu perbaiki dengan <code>move</code> dan jelaskan kenapa penambahan <code>move</code> membuat kode lolos kompilasi.</li></ol><p>```rust fn buat_cetak(teks: String) -&gt; Box&lt;dyn Fn()&gt; { Box::new(|| println!(\"{}\", teks)) }</p><p>fn main() { let cetak = buat_cetak(String::from(\"Halo\")); cetak(); } ```</p>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Closure</b>",
          "Fungsi anonim yang bisa menangkap variabel di sekitarnya."
        ],
        [
          "<b>Environment</b>",
          "Variabel dari scope tempat closure dibuat."
        ],
        [
          "<b><code>move</code></b>",
          "Kata kunci yang memaksa data pindah kepemilikan ke closure."
        ],
        [
          "<b><code>Fn</code> / <code>FnMut</code> / <code>FnOnce</code></b>",
          "Tiga tingkat trait closure: baca-saja, boleh ubah, sekali pakai."
        ],
        [
          "<b>Trait object</b>",
          "<code>Box&lt;dyn Fn(...)&gt;</code> — cara menyimpan closure beda tipe dalam satu wadah."
        ],
        [
          "<b>Tipe unik closure</b>",
          "Tiap lokasi closure punya tipe rahasia buatan compiler."
        ]
      ]
    }
  ],
  recap: [
    "Closure = fungsi anonim + <b>penangkapan environment</b>; sintaks <code>|params| body</code>, anotasi tipe hanya saat compiler tidak bisa menyimpulkan.",
    "Tiga mode penangkapan: <code>&amp;</code> (baca), <code>&amp;mut</code> (ubah), <code>move</code> (pindah) — compiler memilih otomatis, <code>move</code> untuk thread/heap.",
    "Tiap closure <b>tipe unik</b>; terima lewat <code>&lt;F: Fn(...)&gt;</code> atau <code>impl Fn(...)</code> untuk kode sekali tulis.",
    "Hierarki <code>Fn</code> → <code>FnMut</code> → <code>FnOnce</code>: makin kanan makin berkuasa (sekali pakai, konsumsi data).",
    "API nyata: <code>sort_by</code> (FnMut), <code>unwrap_or_else</code> (FnOnce), <code>filter</code> (FnMut), <code>thread::spawn</code> (FnOnce + Send + 'static)."
  ]
});
