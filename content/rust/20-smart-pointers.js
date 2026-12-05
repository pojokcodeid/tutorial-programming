/* ============================================================
   Pelajaran Fase 5 — Smart Pointers
   Sumber: materi/rust/20-smart-pointers.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "smart-pointers",
  title: "Smart Pointers",
  chapter: "Fase 5 — Fungsional & Konkurensi",
  duration: "25 menit",
  intro: [
    "Pointer biasa hanya \"alamat rumah\". <b>Smart pointer</b> adalah alamat rumah <b>plus buku catatan</b>: siapa yang berhak masuk, berapa banyak orang memegang kunci, dan kapan bangunan harus dibongkar.",
    "<code>Box&lt;T&gt;</code> adalah kepemilikan biasa yang isinya disimpan di <b>heap</b>, bukan stack. Sederhana, tanpa biaya tambahan selain alokasi."
  ],
  objectives: [
    "Menjelaskan apa itu smart pointer dan bedanya dengan pointer biasa.",
    "Memakai <code>Box&lt;T&gt;</code> untuk data rekursif, data besar, dan trait object <code>Box&lt;dyn Trait&gt;</code>.",
    "Menjelaskan trait <code>Deref</code> (koersi dereference) dan <code>Drop</code> (pelepasan sumber daya, termasuk <code>mem::drop</code>).",
    "Memakai <code>Rc&lt;T&gt;</code> untuk kepemilikan ganda <i>single-threaded</i> dan membedakannya dari <code>clone</code> biasa.",
    "Memakai <code>RefCell&lt;T&gt;</code> (interior mutability) serta membaca error \"already borrowed\".",
    "Memilih antara <code>Rc</code>, <code>RefCell</code>, <code>Rc&lt;RefCell&lt;T&gt;&gt;</code>, dan <code>Arc</code> lewat tabel keputusan."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 5 (Stack, Heap &amp; Ownership), Pelajaran 6 (References &amp; Borrowing), Pelajaran 14 (Traits)</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: pinjaman dengan buku catatan</h3><p>Tiga \"buku catatan\" yang akan kita pelajari:</p><table><thead><tr><th>Smart pointer</th><th>Buku catatan-nya</th></tr></thead><tbody><tr><td><code>Box&lt;T&gt;</code></td><td>Satu pemilik, data di heap, otomatis dibuang saat selesai (<code>Drop</code>).</td></tr><tr><td><code>Rc&lt;T&gt;</code></td><td>Buku hitung: berapa banyak pemilik yang berbagi data.</td></tr><tr><td><code>RefCell&lt;T&gt;</code></td><td>Izin istimewa: meminjam mutabel dicek saat runtime, bukan kompilasi.</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3><code>Box&lt;T&gt;</code> — data pindah ke heap</h3><h4>Kasus wajib 1: tipe rekursif</h4><p>Rust tidak tahu ukuran <code>Daftar</code> kalau isinya bisa berisi <code>Daftar</code> lagi — ukurannya jadi tak terhingga. Solusinya, \"bentangkan\" ukurannya dengan <code>Box</code> (yang selalu berukuran tetap, yaitu ukuran pointer):</p>"
    },
    {
      type: "example",
      title: "Contoh — Kasus wajib 1: tipe rekursif",
      lang: "rust",
      output: false,
      code: `enum Daftar {
    Elemen(i32, Box<Daftar>),
    Kosong,
}

fn main() {
    let daftar = Daftar::Elemen(
        1,
        Box::new(Daftar::Elemen(2, Box::new(Daftar::Kosong))),
    );

    match &daftar {
        Daftar::Elemen(nilai, _) => println!("elemen pertama: {}", nilai),
        Daftar::Kosong => println!("daftar kosong"),
    }
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">elemen pertama: 1</pre>"
      ]
    },
    {
      type: "text",
      html: "<h4>Kasus wajib 2: data besar agar muat di stack</h4><p>Fungsi yang menerima <code>Box&lt;[u8]&gt;</code> hanya memindahkan <b>pointer</b> (16 byte di 64-bit) di stack, bukan seluruh megabita data — memanggil fungsi tetap murah.</p><h4>Kasus wajib 3: trait object</h4><p>Saat isinya harus <b>campuran tipe</b> yang satu keluarga trait, ukurannya tidak bisa disatukan tanpa indirection:</p>"
    },
    {
      type: "example",
      title: "Contoh — Kasus wajib 3: trait object",
      lang: "rust",
      output: false,
      code: `trait Bentuk {
    fn luas(&self) -> f64;
}

struct Lingkaran { r: f64 }
struct Persegi { sisi: f64 }

impl Bentuk for Lingkaran {
    fn luas(&self) -> f64 { 3.14159 * self.r * self.r }
}

impl Bentuk for Persegi {
    fn luas(&self) -> f64 { self.sisi * self.sisi }
}

fn total_luas(bentuk: &[Box<dyn Bentuk>]) -> f64 {
    bentuk.iter().map(|b| b.luas()).sum()
}

fn main() {
    let semua: Vec<Box<dyn Bentuk>> = vec![
        Box::new(Lingkaran { r: 1.0 }),
        Box::new(Persegi { sisi: 2.0 }),
    ];
    println!("total luas = {:.2}", total_luas(&semua));
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">total luas = 7.14</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3><code>Deref</code> dan <code>Drop</code>: perilaku bawaan smart pointer</h3><h4><code>Deref</code> — operator <code>*</code> dan koersi</h4><p><code>Box&lt;T&gt;</code> mengimplementasikan <code>Deref&lt;Target = T&gt;</code>, sehingga <code>*box</code> berperilaku seperti nilai aslinya, dan Rust <b>otomatis</b> menurunkan tipe saat dibutuhkan (<i>deref coercion</i>):</p>"
    },
    {
      type: "example",
      title: "Contoh — Deref — operator  dan koersi",
      lang: "rust",
      output: false,
      code: `fn panjang_teks(s: &str) -> usize {
    s.len()
}

fn main() {
    let kotak = Box::new(String::from("Halo"));
    // &Box<String> → &String → &str, semua otomatis
    println!("{}", panjang_teks(&kotak));
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">4</pre>"
      ]
    },
    {
      type: "text",
      html: "<h4><code>Drop</code> — dijalankan saat keluar scope</h4><p>Trait <code>Drop</code> punya satu method <code>drop(&amp;mut self)</code>. Ini tempat melepas file, koneksi, atau lock. <code>std::mem::drop(x)</code> memaksa nilai keluar <b>lebih awal</b> (memanggil <code>Drop</code> sekarang, bukan di akhir scope):</p>"
    },
    {
      type: "example",
      title: "Contoh — Drop — dijalankan saat keluar scope",
      lang: "rust",
      output: false,
      code: `use std::mem;

struct SumberDaya {
    nama: &'static str,
}

impl Drop for SumberDaya {
    fn drop(&mut self) {
        println!("  {} dilepas", self.nama);
    }
}

fn main() {
    {
        let a = SumberDaya { nama: "file" };
        println!("memakai a");
    } // a jatuh di sini

    let b = SumberDaya { nama: "koneksi" };
    println!("lepas b lebih awal");
    mem::drop(b);
    println!("b sudah tidak ada");
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">memakai a
  file dilepas
lepas b lebih awal
  koneksi dilepas
b sudah tidak ada</pre>`
      ]
    },
    {
      type: "text",
      html: "<h3><code>Rc&lt;T&gt;</code> — banyak pemilik, satu thread</h3><p>Selama ini aturannya: <b>satu pemilik</b>. Tapi ada data yang wajib dibaca banyak pihak (mis. graph, cache bersama) tanpa ingin menggandakan isinya. <code>Rc&lt;T&gt;</code> (<i>Reference Counting</i>) menghitung berapa <code>Rc</code> yang menunjuk data yang sama; data baru dibuang saat hitungan mencapai nol.</p>"
    },
    {
      type: "example",
      title: "Contoh — Rc<T> — banyak pemilik, satu thread",
      lang: "rust",
      output: false,
      code: `use std::rc::Rc;

fn main() {
    let a = Rc::new(String::from("data bersama"));
    let b = Rc::clone(&a); // menambah hitungan, BUKAN menyalin String
    let c = Rc::clone(&a);

    println!("strong_count = {}", Rc::strong_count(&a)); // 3
    drop(c);
    println!("strong_count = {}", Rc::strong_count(&a)); // 2
    println!("{} / {}", a, b); // data bersama / data bersama
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">strong_count = 3
strong_count = 2
data bersama / data bersama</pre>`,
        "<b>Kenapa <code>String</code> biasa tidak bisa begini?</b> Karena aturan ownership memaksa satu pindah:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Rc<T> — banyak pemilik, satu thread",
      lang: "rust",
      output: false,
      code: `fn main() {
    let a = String::from("halo");
    let b = a;
    println!("{} {}", a, b);
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0382]: borrow of moved value: `a`\n --&gt; src/main.rs:5:23\n  |\n3 |     let b = a;\n  |             - value moved here\n4 |     println!(\"{} {}\", a, b);\n  |                       ^ value borrowed here after move</pre>",
        "<code>Rc</code> menyelesaikan masalah itu <b>khusus untuk satu thread</b>. Anjurkan menulis <code>Rc::clone(&amp;a)</code> (eksplisit, jelas ini menambah hitungan) daripada <code>a.clone()</code> yang bisa disalahartikan sebagai salinan dalam."
      ]
    },
    {
      type: "text",
      html: "<h3><code>RefCell&lt;T&gt;</code> — aturan borrowing saat runtime</h3><p><code>RefCell&lt;T&gt;</code> memindahkan pengecekan aturan pinjaman dari <b>kompilasi ke runtime</b>. Berguna saat kamu <i>tahu</i> datanya aman, tapi struktur kode membuat compiler tidak bisa membuktikannya (<i>interior mutability</i>).</p>"
    },
    {
      type: "example",
      title: "Contoh — RefCell<T> — aturan borrowing saat runtime",
      lang: "rust",
      output: false,
      code: `use std::cell::RefCell;

fn main() {
    let data = RefCell::new(vec![1, 2, 3]);

    {
        let mut peminjam = data.borrow_mut();
        peminjam.push(4);
    } // borrow_mut dilepas di sini

    let peminjam = data.borrow();
    println!("{:?}", peminjam); // [1, 2, 3, 4]
}`,
      explain: [
        "Aturannya sama seperti borrowing biasa — <b>hanya beda waktunya</b>:"
      ]
    },
    {
      type: "text",
      html: "<ul><li><code>borrow()</code> — pinjaman immutabel, boleh banyak bersamaan.</li><li><code>borrow_mut()</code> — pinjaman mutabel, <b>harus satu-satunya</b>.</li></ul><p>Kalau aturan dilanggar, program <b>panik</b> di runtime (bukan error kompilasi):</p>"
    },
    {
      type: "example",
      title: "Contoh — RefCell<T> — aturan borrowing saat runtime",
      lang: "rust",
      output: false,
      code: `use std::cell::RefCell;

fn main() {
    let data = RefCell::new(vec![1, 2, 3]);
    let mut a = data.borrow_mut();
    let b = data.borrow(); // panik: masih ada pinjaman mutabel
    println!("{:?}", b);
    drop(a);
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">thread 'main' panicked at src/main.rs:6:13:\nalready borrowed: BorrowMutError\nnote: run with `RUST_BACKTRACE=1` environment variable to display a backtrace</pre>",
        "Pesan <code>already borrowed</code> berarti: \"kamu minta izin saat izin lain masih dipegang\" — debugging-nya jauh lebih mudah daripada error use-after-free di bahasa lain."
      ]
    },
    {
      type: "text",
      html: "<h3>Pola <code>Rc&lt;RefCell&lt;T&gt;&gt;</code> — data dibagi <b>dan</b> dimodifikasi</h3><p>Kombinasi ini sangat umum: <code>Rc</code> agar banyak pihak boleh memegang, <code>RefCell</code> agar isi boleh diubah:</p>"
    },
    {
      type: "example",
      title: "Contoh — Pola Rc<RefCell<T>> — data dibagi dan dimodifikasi",
      lang: "rust",
      output: false,
      code: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let data = Rc::new(RefCell::new(vec![1, 2, 3]));

    let salinan1 = Rc::clone(&data);
    let salinan2 = Rc::clone(&data);

    salinan1.borrow_mut().push(4);
    salinan2.borrow_mut().push(5);

    println!("{:?}", data.borrow()); // [1, 2, 3, 4, 5]
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">[1, 2, 3, 4, 5]</pre>",
        "<code>Rc</code> menjamin data hidup selama masih ada yang memegang; <code>RefCell</code> menjamin perubahan dilakukan satu per satu. Kalau dua <code>borrow_mut()</code> tumpang tindih, kamu tetap dapat panic <code>already borrowed</code> — hanya kali ini kamu bisa menemukannya lewat logika bisnismu, bukan kebetulan saat program jalan."
      ]
    },
    {
      type: "text",
      html: "<h3><code>Rc</code> vs <code>Arc</code> — tunggal vs multi-thread</h3><p><code>Arc&lt;T&gt;</code> (<i>Atomic</i> Reference Counting) adalah saudara <code>Rc</code> yang menghitung dengan <b>operasi atomik</b>, sehingga aman diakses dari banyak thread. Harganya: sedikit lebih lambat dari <code>Rc</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Rc vs Arc — tunggal vs multi-thread",
      lang: "rust",
      output: false,
      code: `use std::sync::Arc;
use std::thread;

fn main() {
    let data = Arc::new(String::from("dibagi banyak thread"));
    let mut handles = Vec::new();

    for _ in 0..3 {
        let data = Arc::clone(&data);
        handles.push(thread::spawn(move || {
            println!("{}", data);
        }));
    }

    for h in handles {
        h.join().unwrap();
    }
}`
    },
    {
      type: "text",
      html: "<blockquote><code>Rc</code> <b>tidak</b> mengimplementasikan <code>Send</code>, jadi mencoba memindahkannya ke <code>thread::spawn</code> akan ditolak kompiler dengan error E0277 — pembahasannya di Pelajaran 21.</blockquote><h4>Tabel keputusan: kapan pakai mana?</h4><table><thead><tr><th>Situasi</th><th>Pilihan</th></tr></thead><tbody><tr><td>Satu pemilik, data besar / rekursif / trait object</td><td><code>Box&lt;T&gt;</code></td></tr><tr><td>Banyak pembaca, <b>satu thread</b>, tanpa ubah isi</td><td><code>Rc&lt;T&gt;</code></td></tr><tr><td>Perlu ubah isi saat runtime, satu thread</td><td><code>RefCell&lt;T&gt;</code></td></tr><tr><td>Dibagi banyak pihak <b>dan</b> perlu diubah, satu thread</td><td><code>Rc&lt;RefCell&lt;T&gt;&gt;</code></td></tr><tr><td>Dibagi antar <b>thread</b></td><td><code>Arc&lt;T&gt;</code> (dan <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> bila ada penulisan)</td></tr><tr><td>Satu pemilik per thread, aturan cukup dengan kompilasi</td><td>Tipe biasa, tanpa smart pointer</td></tr></tbody></table>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Memakai <code>Rc</code> untuk data yang akan pindah ke thread — kompilasi menolak (<code>Rc</code> bukan <code>Send</code>); gunakan <code>Arc</code>.</li><li>Mengira <code>Rc::clone</code> menyalin isi data — ia hanya menambah hitungan; isi yang sama dibagi semua pemegang.</li><li>Lupa bahwa <code>borrow_mut()</code> <code>RefCell</code> bisa <b>panic</b> — cek dulu atau pastikan tidak ada pinjaman lain yang hidup (pola <code>try_borrow()</code> untuk penanganan halus).</li><li>Menyimpan <code>RefCell</code> tanpa <code>Rc</code> padahal datanya butuh dibagi — <code>RefCell</code> sendiri tidak menambah hitungan kepemilikan.</li><li>Memanggil <code>drop(var)</code> untuk \"menghapus\" memori lebih cepat tanpa alasan — <code>Drop</code> dijalankan otomatis di akhir scope; <code>mem::drop</code> hanya untuk melepas <i>lebih awal</i> (mis. melepas lock).</li><li>Menumpuk <code>Box&lt;Rc&lt;RefCell&lt;T&gt;&gt;&gt;</code> tanpa perlu — pilih smart pointer sesuai masalahnya, jangan karena ikut-ikutan.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>Linked list bertingkat</b> (± 8 menit): buat enum <code>Daftar</code> berisi <code>Elemen(String, Box&lt;Daftar&gt;)</code> dan <code>Kosong</code>, lalu cetak semua isi list dengan <code>match</code> rekursif (atau loop <code>while let</code>).</li><li><b>Hitung kepemilikan</b> (± 7 menit): buat <code>Rc&lt;RefCell&lt;Vec&lt;&amp;str&gt;&gt;&gt;</code>, tambahkan entri dari 3 \"pihak\" berbeda (<code>Rc::clone</code> + <code>borrow_mut</code>), lalu cetak <code>Rc::strong_count</code> sebelum dan sesudah <code>drop</code> satu salinan.</li><li><b>Prediksi panic</b> (± 10 menit): tanpa menjalankan, tuliskan output (atau error) dari kode berikut, lalu perbaiki agar tanpa panic:</li></ol><p>```rust use std::cell::RefCell;</p><p>fn main() { let data = RefCell::new(5); let a = data.borrow(); let mut b = data.borrow_mut(); *b += 1; println!(\"{} {}\", a, b); } ```</p>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Smart pointer</b>",
          "Pointer dengan perilaku tambahan (Drop, hitungan referensi, dst.)."
        ],
        [
          "<b><code>Box&lt;T&gt;</code></b>",
          "Kepemilikan tunggal di heap; dasar trait object &amp; tipe rekursif."
        ],
        [
          "<b><code>Deref</code></b>",
          "Trait yang memberi operator <code>*</code> dan koersi tipe otomatis."
        ],
        [
          "<b><code>Drop</code></b>",
          "Trait untuk kode pelepasan saat nilai keluar scope."
        ],
        [
          "<b><code>Rc&lt;T&gt;</code></b>",
          "Reference counting untuk berbagi kepemilikan satu thread."
        ],
        [
          "<b><code>RefCell&lt;T&gt;</code></b>",
          "Interior mutability — cek aturan pinjaman saat runtime."
        ],
        [
          "<b>Interior mutability</b>",
          "Pola mengubah isi data lewat pinjaman immutabel (di luar kompilasi)."
        ],
        [
          "<b><code>Arc&lt;T&gt;</code></b>",
          "Versi atomik <code>Rc</code>, aman dipakai antar thread."
        ]
      ]
    }
  ],
  recap: [
    "Smart pointer = pointer + metadata/perilaku (<code>Deref</code>, <code>Drop</code>, hitungan referensi).",
    "<code>Box&lt;T&gt;</code>: heap, satu pemilik — untuk tipe rekursif, data besar, dan <code>Box&lt;dyn Trait&gt;</code>.",
    "<code>Deref</code> memberi operator <code>*</code> + koersi otomatis; <code>Drop</code> dijalankan saat keluar scope, <code>mem::drop</code> untuk release awal.",
    "<code>Rc&lt;T&gt;</code>: hitungan referensi untuk kepemilikan ganda <b>single-threaded</b> (<code>Rc::clone</code>, <code>strong_count</code>).",
    "<code>RefCell&lt;T&gt;</code>: interior mutability — aturan pinjaman dijalankan saat runtime (<code>borrow</code>/<code>borrow_mut</code>), pelanggaran = panic \"already borrowed\".",
    "<code>Rc&lt;RefCell&lt;T&gt;&gt;</code> = data dibagi + bisa dimodifikasi; <code>Arc</code> = versi atomik yang aman multi-thread."
  ]
});
