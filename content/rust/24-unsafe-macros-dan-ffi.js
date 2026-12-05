/* ============================================================
   Pelajaran Fase 6 — Unsafe, Macros & FFI
   Sumber: materi/rust/24-unsafe-macros-dan-ffi.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "unsafe-macros-dan-ffi",
  title: "Unsafe, Macros & FFI",
  chapter: "Fase 6 — Tingkat Mahir",
  duration: "25 menit",
  intro: [
    "Pesawat tidak dirancang agar penumpang membuka panel mesin — tapi mekanik <b>harus</b> bisa, asal tahu setiap mur mana yang boleh diputar. <code>unsafe</code> di Rust persis begitu: <b>pintu ke ruang mesin</b>. Compiler menyerahkan sebagian pemeriksaan kepadamu; yang berubah bukan cara kerja kode, melainkan <b>siapa yang bertanggung jawab atas keamanannya</b>.",
    "Blok <code>unsafe { }</code> memberi <b>lima hak istimewa</b> — tidak lebih, tidak kurang:"
  ],
  objectives: [
    "Menjelaskan <b>5 kekuatan <code>unsafe</code></b> dan kenapa Rust tetap membutuhnya.",
    "Menjaga <b>kontrak keamanan</b> setiap blok <code>unsafe</code> dan mengamankannya dengan <i>wrapper</i> aman.",
    "Memanggil fungsi C (<code>extern \"C\"</code>) dari Rust dan mengekspor fungsi Rust ke C (<code>#[no_mangle]</code>, <code>#[repr(C)]</code>).",
    "Menulis makro <b>deklaratif</b> <code>macro_rules!</code> beserta pola repetisi <code>$( ...)</code>.",
    "Menjelaskan perbedaan makro <i>prosedural</i> (<code>TokenStream</code>, <code>syn</code>/<code>quote</code>) dengan makro deklaratif.",
    "Mengenal jalur integrasi ke Python (<b>PyO3</b>) dan Node.js (<b>napi-rs</b>) secara singkat."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 14 (Generics &amp; Traits), 11 (Modul &amp; Manajemen Proyek), paham pointer/referensi dasar dari Pelajaran 5–6</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: ruang mesin pesawat</h3><table><thead><tr><th>Pesawat</th><th>Rust</th></tr></thead><tbody><tr><td>Penumpang — tidak boleh buka panel</td><td>Kode aman — tidak bisa menyentuh pointer mentah</td></tr><tr><td>Mekanik berlisensi — boleh buka panel</td><td>Blok <code>unsafe { }</code></td></tr><tr><td>Prosedur &amp; kontrak tiap baut</td><td><b>Kontrak keamanan</b> tiap operasi unsafe</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Lima kekuatan <code>unsafe</code></h3><h4>1. Men-<i>dereference</i> raw pointer (<code>*const T</code> / <code>*mut T</code>)</h4>"
    },
    {
      type: "example",
      title: "Contoh — 1. Men-dereference raw pointer (const T / mut T)",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mut angka = 42;
    let p_mut = &mut angka as *mut i32;
    let p_const = &angka as *const i32;

    unsafe {
        println!("dibaca via raw pointer: {p_const}");
        *p_mut = 100; // menulis lewat raw pointer
    }
    println!("setelah diubah: {angka}");
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">dibaca via raw pointer: 42
setelah diubah: 100</pre>`,
        "Tanpa <code>unsafe</code>, compiler menolak:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0133]: dereference of raw pointer is unsafe\n  = help: consider wrapping this expression in `unsafe`</pre>"
      ]
    },
    {
      type: "text",
      html: "<h4>2. Memanggil fungsi <code>unsafe</code> (termasuk fungsi pointer)</h4>"
    },
    {
      type: "example",
      title: "Contoh — 2. Memanggil fungsi unsafe (termasuk fungsi pointer)",
      lang: "rust",
      output: false,
      code: `unsafe fn rahasia() -> i32 {
    7
}

fn main() {
    let f: fn() -> i32 = rahasia; // fungsi pointer — tidak ada unsafe di sini
    let hasil = unsafe { f() }; // pemanggilan tetap butuh unsafe
    println!("hasil: {hasil}");
}`,
      explain: [
        "Tanpa blok <code>unsafe</code>: <code>error[E0133]: call to unsafe function is unsafe and requires unsafe block</code>."
      ]
    },
    {
      type: "text",
      html: "<h4>3. Mengakses/memodifikasi static mutable</h4>"
    },
    {
      type: "example",
      title: "Contoh — 3. Mengakses/memodifikasi static mutable",
      lang: "rust",
      output: false,
      code: `static mut HITUNGAN: u32 = 0;

fn main() {
    unsafe {
        HITUNGAN += 1; // memodifikasi static mutable
        println!("hitungan: {HITUNGAN}");
    }
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">hitungan: 1</pre>"
      ]
    },
    {
      type: "text",
      html: "<blockquote>Static mutable adalah ladang <i>data race</i>. Alternatif yang lebih aman: <code>AtomicU32</code> atau <code>Mutex&lt;T&gt;</code>.</blockquote><h4>4. Mengimplementasikan trait <code>unsafe</code></h4><p>Trait unsafe dipakai saat <b>compiler tidak bisa memverifikasi</b> janji itu sendiri — contoh paling terkenal: <code>unsafe impl Send for Penanda {}</code> dan <code>unsafe impl Sync for Penanda {}</code>, tempat kamu menjamin sebuah tipe aman dipindah/berbagi lintas thread.</p><h4>5. Mengakses field <code>union</code> (dan field yang dijaga invarian internal)</h4>"
    },
    {
      type: "example",
      title: "Contoh — 5. Mengakses field union (dan field yang dijaga invarian int…",
      lang: "rust",
      output: false,
      code: `#[repr(C)]
union Data {
    bilangan: i32,
    byte: [u8; 4],
}

fn main() {
    let d = Data { bilangan: 42 };
    unsafe {
        println!("byte: {:?}", d.byte); // field kedua tanpa jaminan tipe
    }
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">byte: [42, 0, 0, 0]   // urutan little-endian (LSB dulu) — tergantung CPU kamu</pre>",
        "<code>union</code> menyimpan semua field di tempat yang sama — membaca field yang bukan yang terakhir ditulis bisa memberi makna aneh. Itulah kenapa aksesnya <code>unsafe</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Kontrak keamanan: setiap <code>unsafe</code> punya invarian</h3><p><code>unsafe</code> <b>tidak mematikan keamanan</b> — ia memindahkan buktinya kepadamu. Pola pikirnya selalu: kenapa operasi ini berbahaya, apa syarat agar aman (invarian/<i>contract</i>), dan siapa yang menjamin syarat itu terpenuhi?</p><p>Contoh: <code>slice::get_unchecked(i)</code> menjanjikan <code>i</code> ada di dalam slice. Kalau salah, ia membaca memori orang lain. Karena itu ia <code>unsafe fn</code> — dan <b>pemanggilnya</b> yang wajib memastikan indeks valid.</p><p><b>Kapan dibenarkan?</b> Tiga alasan umum: <b>FFI</b> (berbicara dengan C), <b>optimasi</b> (hindari <i>bounds check</i> di hot path), dan <b>bindings</b> ke library sistem yang sisi Rust-nya tidak bisa memverifikasi. Selebihnya — jangan. Pola emasnya: <b>bungkus dengan API aman</b> — <code>unsafe</code> bersembunyi di dalam, pengguna tidak pernah tahu:</p>"
    },
    {
      type: "example",
      title: "Contoh — Kontrak keamanan: setiap unsafe punya invarian",
      lang: "rust",
      output: false,
      code: `pub fn ambil_dengan_index(data: &[u8], i: usize) -> Option<&u8> {
    if i < data.len() {
        // SAFETY: syarat i < data.len() sudah diverifikasi di atas.
        Some(unsafe { data.get_unchecked(i) })
    } else {
        None
    }
}`,
      explain: [
        "Prinsipnya: inilah cara <code>Vec</code>, <code>HashMap</code>, dan seluruh standar library Rust ditulis — aman di luar, berisi <code>unsafe</code> terukur di dalam."
      ]
    },
    {
      type: "text",
      html: "<h3>FFI: bicara dengan C</h3><p><b>FFI (Foreign Function Interface)</b> adalah jembatan antar bahasa. Rust dan C sepakat soal <i>ABI</i> (cara memanggil fungsi, tata letak argumen, pengembalian nilai): <code>extern \"C\"</code>.</p><h4>Memanggil fungsi C dari Rust</h4>"
    },
    {
      type: "example",
      title: "Contoh — Memanggil fungsi C dari Rust",
      lang: "rust",
      output: false,
      code: `unsafe extern "C" {
    fn abs(x: i32) -> i32;
}

fn main() {
    let hasil = unsafe { abs(-42) };
    println!("abs(-42) = {hasil}");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">abs(-42) = 42</pre>",
        "(Pada edition 2021 cukup <code>extern \"C\" { ... }</code>; sejak edition 2024 blok eksternal juga ditandai <code>unsafe</code>.)"
      ]
    },
    {
      type: "text",
      html: "<h4>Mengekspor fungsi Rust ke C</h4>"
    },
    {
      type: "example",
      title: "Contoh — Mengekspor fungsi Rust ke C",
      lang: "rust",
      output: false,
      code: `// src/lib.rs — dipakai program C
#[no_mangle] // jangan ubah nama simbolnya (supaya C bisa memanggil)
pub extern "C" fn hitung_dua_kali(x: i32) -> i32 {
    x * 2
}

#[repr(C)] // tata letak field persis seperti di C (urutan & padding terjamin)
pub struct Poin {
    pub x: f32,
    pub y: f32,
}`
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Atribut</th><th>Fungsi</th></tr></thead><tbody><tr><td><code>#[no_mangle]</code></td><td>Nama simbol tidak di-<i>mangle</i> compiler — bisa dicari linker/program C</td></tr><tr><td><code>extern \"C\"</code></td><td>Mengikuti <i>calling convention</i> C</td></tr><tr><td><code>#[repr(C)]</code></td><td>Tata letak struct mengikuti aturan C</td></tr></tbody></table><p>Untuk ratusan fungsi, jangan mengetik <code>extern</code> manual: <b><code>bindgen</code></b> membaca header <code>.h</code> C lalu menghasilkan deklarasi Rust otomatis; <b><code>cbindgen</code></b> kebalikannya — menulis header <code>.h</code> dari struct/fungsi <code>extern \"C\"</code> milikmu.</p><h4><code>Cargo.toml</code> &amp; <code>build.rs</code> (ringkas)</h4><p>Kalau perlu mengompilasi library C saat build, tulis <code>links = \"contohlib\"</code> di <code>Cargo.toml</code> (menyatakan crate ini menautkan native library), lalu di <code>build.rs</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Cargo.toml & build.rs (ringkas)",
      lang: "rust",
      output: false,
      code: `// build.rs — dijalankan Cargo sebelum kompilasi crate
fn main() {
    println!("cargo:rustc-link-search=native=/usr/local/lib");
    println!("cargo:rustc-link-lib=dylib=contohlib");
}`
    },
    {
      type: "text",
      html: "<h3>Makro: kode yang menulis kode</h3><p><b>Makro</b> diperluas (<i>expands</i>) <b>sebelum</b> kompilasi, menghasilkan lebih banyak kode Rust. Beda dengan fungsi: makro bisa menerima tipe, jumlah argumen, bahkan blok kode yang berbeda-beda.</p><h4>Makro deklaratif: <code>macro_rules!</code> — pola → transkripsi</h4><p>Mirip <code>match</code> untuk <i>sintaks</i>: cocokkan pola <code>($(...))</code>, tulis ulang (<i>transcribe</i>) ke kode Rust.</p>"
    },
    {
      type: "example",
      title: "Contoh — Makro deklaratif: macro_rules! — pola → transkripsi",
      lang: "rust",
      output: false,
      code: `macro_rules! vec_of {
    // Pola: ekspresi dipisah koma, koma akhir opsional — lalu ulangi transkripsinya
    ( $( $x:expr ),* $(,)? ) => {
        {
            let mut v = Vec::new();
            $( v.push($x); )*
            v
        }
    };
}

fn main() {
    let angka = vec_of![1, 2, 3, 4];
    println!("{angka:?}");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">[1, 2, 3, 4]</pre>"
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Bagian</th><th>Arti</th></tr></thead><tbody><tr><td><code>$x:expr</code></td><td>Tangkap satu <i>expression</i> sebagai variabel <code>$x</code></td></tr><tr><td><code>$( ... ),*</code></td><td>Ulangi sebanyak mungkin, dipisah koma</td></tr><tr><td><code>$(,)?</code></td><td>Koma terakhir boleh ada atau tidak (<code>?</code> = nol atau satu)</td></tr><tr><td><code>$( v.push($x); )*</code></td><td>Transkripsi: ulangi untuk tiap <code>$x</code></td></tr></tbody></table><p>Keunggulan: ringkas, bebas <i>compile time</i>, mudah dibaca. Kekurangan: untuk transformasi kompleks, pola <code>macro_rules!</code> jadi sulit dipelihara.</p><h4>Makro prosedural: fungsi makro yang menerima <code>TokenStream</code></h4><p><i>Procedural macro</i> adalah <b>fungsi Rust sungguhan</b> yang menerima deretan token (<code>TokenStream</code>), memprosesnya, lalu mengembalikan token baru. Ia hidup di <b>crate terpisah</b> dengan tipe <code>proc-macro</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Makro prosedural: fungsi makro yang menerima TokenStream",
      lang: "rust",
      output: false,
      code: "// Di crate bertipe proc-macro: parse → ubah → print (pakai `syn` dan `quote`)\nuse proc_macro::TokenStream;\n#[proc_macro]\npub fn makro_kustom(input: TokenStream) -> TokenStream {\n    input // contoh paling sederhana: biarkan apa adanya\n}"
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Jenis makro prosedural</th><th>Bentuk</th><th>Contoh paling dekat</th></tr></thead><tbody><tr><td><b>Derive</b></td><td><code>#[derive(Nama)]</code></td><td><code>#[derive(Debug, Serialize)]</code> — menghasilkan <code>impl Trait</code></td></tr><tr><td><b>Attribute</b></td><td><code>#[nama_makro]</code> di atas item</td><td><code>#[route(\"/\")]</code>, <code>#[instrument]</code></td></tr><tr><td><b>Function-like</b></td><td><code>nama_makro!(...)</code></td><td><code>sqlx::query!(...)</code>, <code>format_args!(...)</code></td></tr></tbody></table><p>Yang kamu pakai sehari-hari — <code>#[derive(Debug)]</code> — sebenarnya makro prosedural: compiler mengirim struct-mu sebagai <code>TokenStream</code>, lalu menulis ulang menjadi <code>impl Debug for Struct { ... }</code> secara otomatis.</p>"
    },
    {
      type: "text",
      html: "<h3>Integrasi eksternal: Python &amp; Node.js</h3><p>Dua cara paling umum membawa Rust ke runtime lain — keduanya hanya <b>menjembatani</b>, tidak menulis ulang aplikasi.</p><h4>PyO3 — panggil Rust dari Python</h4>"
    },
    {
      type: "example",
      title: "Contoh — PyO3 — panggil Rust dari Python",
      lang: "rust",
      output: false,
      code: `use pyo3::prelude::*;
#[pyfunction] // mengekspor fungsi ini sebagai fungsi Python
fn dua_kali(x: i64) -> i64 {
    x * 2
}
#[pymodule] // "modul" Python yang berisi fungsi-fungsi kita
fn rust_cepat(m: &Bound<'_, PyModule>) -> PyResult<()> {
    m.add_function(wrap_pyfunction!(dua_kali, m)?)?;
    Ok(())
}`,
      explain: [
        "Dibangun dengan <b><code>maturin</code></b> (<code>maturin develop</code>), lalu dipakai dari Python: <code>import rust_cepat</code> lalu <code>rust_cepat.dua_kali(21)</code> → <code>42</code>. Skenario klasik: validasi data atau kalkulasi berat ditulis sekali di Rust, dipakai tim data yang tetap di Python."
      ]
    },
    {
      type: "text",
      html: "<h4>napi-rs — panggil Rust dari Node.js</h4>"
    },
    {
      type: "example",
      title: "Contoh — napi-rs — panggil Rust dari Node.js",
      lang: "rust",
      output: false,
      code: `use napi_derive::napi;
#[napi] // langsung jadi ekspor di modul Node.js
fn dua_kali(x: u32) -> u32 {
    x * 2
}`
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menulis <code>unsafe</code> di mana-mana \"biar cepat\" — setiap blok adalah tempat potensial bug mematikan (<i>undefined behavior</i>); bungkus dan minimalisir.</li><li>Lupa menyebut <b>invarian</b> yang dijaga — komentar <code>// SAFETY:</code> di atas setiap <code>unsafe</code> bukan formalitas, itu \"bukti\" untuk reviewer masa depan.</li><li>Mengekspor fungsi Rust ke C <b>tanpa <code>#[no_mangle]</code></b> — nama simbol di-<i>mangle</i>, program C gagal <i>link</i> dengan <code>undefined reference to ...</code>.</li><li>Menempatkan makro <code>macro_rules!</code> setelah pemakaian — makro harus terdefinisi dulu (atau pakai <code>#[macro_export]</code>).</li><li>Mengira PyO3/napi-rs menulis ulang aplikasi — keduanya hanya <b>menjembatani</b> Rust ke runtime bahasa lain.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tulis makro <code>sapa!</code> yang menerima satu string literal dan mencetak <code>Halo, &lt;isi&gt;!</code>, lalu pakai <code>sapa![\"dunia\"]</code> dan <code>sapa![\"Rust\"]</code>.</li><li>Buat fungsi aman <code>jumlah_besar(data: &amp;[i64]) -&gt; i64</code> yang memakai <code>unsafe</code> <b>hanya setelah</b> memastikan slice tidak kosong — jelaskan invarianmu dalam komentar <code>// SAFETY:</code>.</li><li>Tulis fungsi <code>#[no_mangle] pub extern \"C\" fn kelipatan(x: i32) -&gt; i32</code> (mengembalikan <code>x * 10</code>), lalu sebutkan <b>3 hal</b> yang harus diperhatikan supaya program C bisa memakainya.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>unsafe</b>",
          "Blok yang menyerahkan sebagian pemeriksaan compiler ke programmer."
        ],
        [
          "<b>Raw pointer</b>",
          "<code>*const T</code>/<code>*mut T</code> — pointer tanpa jaminan borrow checker."
        ],
        [
          "<b>Kontrak keamanan</b>",
          "Invarian yang wajib dijaga agar operasi unsafe tidak berbahaya."
        ],
        [
          "<b>FFI</b>",
          "Foreign Function Interface — jembatan pemanggilan antar bahasa."
        ],
        [
          "<b><code>macro_rules!</code></b>",
          "Makro deklaratif: pola sintaks ditranskripsi jadi kode Rust."
        ],
        [
          "<b>TokenStream</b>",
          "Deretan token yang masuk/keluar dari makro prosedural."
        ],
        [
          "<b>Proc macro</b>",
          "Makro berupa fungsi Rust yang memproses <code>TokenStream</code>."
        ],
        [
          "<b>PyO3 / napi-rs</b>",
          "Binding Rust ke Python / Node.js."
        ]
      ]
    }
  ],
  recap: [
    "<code>unsafe</code> memberi <b>5 kekuatan</b>: deref raw pointer, memanggil fungsi unsafe, mengubah static mutable, mengimplementasikan trait unsafe, dan mengakses field <code>union</code>.",
    "Setiap <code>unsafe</code> punya <b>kontrak keamanan</b> yang wajib kamu jaga — compiler menyerahkan buktinya kepadamu.",
    "Pola emas: <b><code>unsafe</code> di dalam, API aman di luar</b> — begitu standar library Rust dibuat.",
    "FFI: <code>extern \"C\"</code> (memanggil C), <code>#[no_mangle]</code> + <code>#[repr(C)]</code> (diekspor ke C), <code>bindgen</code>/<code>cbindgen</code> untuk otomatisasi, <code>links</code>/<code>build.rs</code> untuk mengompilasi native library.",
    "Makro deklaratif <code>macro_rules!</code> = pola → transkripsi dengan repetisi <code>$( )</code>; makro prosedural = fungsi <code>TokenStream</code> (<code>syn</code>/<code>quote</code>) berjenis <i>derive</i>, <i>attribute</i>, dan <i>function-like</i>.",
    "<b>PyO3</b> (Python) dan <b>napi-rs</b> (Node.js) membawa Rust ke ekosistem bahasa lain tanpa menulis ulang aplikasi."
  ]
});
