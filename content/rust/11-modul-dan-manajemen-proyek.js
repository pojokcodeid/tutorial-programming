/* ============================================================
   Pelajaran Fase 3 — Modul & Manajemen Proyek
   Sumber: materi/rust/11-modul-dan-manajemen-proyek.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "modul-dan-manajemen-proyek",
  title: "Modul & Manajemen Proyek",
  chapter: "Fase 3 — Data & Error Handling",
  duration: "25 menit",
  intro: [
    "Contoh yang akan kita pakai sepanjang pelajaran ini:",
    "Pemakaiannya: <b><code>self</code></b> = modul sekarang, <b><code>super</code></b> = satu tingkat ke atas, <b><code>crate</code></b> = akar crate tempat file itu berada (hati-hati: di <code>main.rs</code> bin, <code>crate</code> berarti akar binary, bukan lib-nya)."
  ],
  objectives: [
    "Menjelaskan hierarki <b>package → crate (lib/bin) → module → item</b>.",
    "Memecah program ke beberapa file dengan <code>mod</code>, <code>src/main.rs</code>, <code>src/lib.rs</code>, dan folder <code>src/modules/</code>.",
    "Membedakan modul inline vs file terpisah, serta aturan visibility <code>pub</code> dan <code>pub(crate)</code>.",
    "Memakai <code>use</code> (impor, alias <code>as</code>, grup <code>{a, b}</code>), <code>pub use</code> untuk re-export, dan path <code>self</code>/<code>super</code>/<code>crate</code>.",
    "Menambahkan dependency lewat <code>[dependencies]</code>, memahami versi semver, <code>cargo add</code>, dan docs.rs.",
    "Membangun proyek yang punya binary <b>dan</b> library crate bersamaan (plus gambaran workspace)."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 8–10 (struct, match, <code>Result</code> + <code>?</code>), sudah bisa <code>cargo new</code> dan <code>cargo run</code></p>"
    },
    {
      type: "text",
      html: "<h3>Hierarki: dari folder sampai fungsi</h3>"
    },
    {
      type: "example",
      title: "Contoh — Hierarki: dari folder sampai fungsi",
      lang: "text",
      output: false,
      code: `Package  (folder + Cargo.toml)
└── Crate       1 library crate + 0..n binary crate
      └── Module      file/folder yang menyatukan item sekelas
            └── Item       fn, struct, enum, konstanta, trait, ...`
    },
    {
      type: "text",
      html: "<ul><li><b>Package</b>: folder yang punya <code>Cargo.toml</code>. Satu package membangun satu crate lib (opsional) dan bisa banyak crate bin.</li><li><b>Crate</b>: unit kompilasi. <b>Library crate</b> (<code>src/lib.rs</code>) bisa dipakai program lain; <b>binary crate</b> (<code>src/main.rs</code>) punya <code>fn main</code> dan jadi program yang dieksekusi.</li><li><b>Module</b>: cara memecah kode agar rapi dan menjaga privasi. Definisi pakai <code>mod</code>, akses pakai path.</li><li><b>Item</b>: apa pun yang bisa kamu deklarasikan di dalam module.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Anatomi proyek: <code>kalkulator</code></h3>"
    },
    {
      type: "example",
      title: "Contoh — Anatomi proyek: kalkulator",
      lang: "text",
      output: false,
      code: `kalkulator/
├── Cargo.toml
└── src/
    ├── main.rs        ← binary crate (punya fn main)
    ├── lib.rs         ← library crate (bisa dipakai lain)
    └── matematika.rs  ← module (dideklarasikan di lib.rs)`
    },
    {
      type: "example",
      title: "Contoh — Anatomi proyek: kalkulator",
      lang: "toml",
      output: false,
      code: `# Cargo.toml
[package]
name = "kalkulator"
version = "0.1.0"
edition = "2021"

[dependencies]
rand = "0.8"`
    },
    {
      type: "example",
      title: "Contoh — Anatomi proyek: kalkulator",
      lang: "rust",
      output: false,
      code: "// src/matematika.rs — defaultnya privat, buka dengan `pub`\npub fn tambah(a: i32, b: i32) -> i32 { a + b }\npub fn kurang(a: i32, b: i32) -> i32 { a - b }\n\nfn kunci_rahasia() -> i32 { 42 } // privat: hanya modul ini yang boleh memanggil"
    },
    {
      type: "example",
      title: "Contoh — Anatomi proyek: kalkulator",
      lang: "rust",
      output: false,
      code: `// src/lib.rs — deklarasikan modulnya, lalu tinggal pakai
pub mod matematika;

pub fn ringkas(a: i32, b: i32) -> i32 {
    matematika::tambah(a, b) // di dalam crate: langsung nama modul
}`
    },
    {
      type: "example",
      title: "Contoh — Anatomi proyek: kalkulator",
      lang: "rust",
      output: false,
      code: `// src/main.rs — binary crate memakai library crate-nya dengan nama package
use kalkulator::matematika::{kurang, tambah};

fn main() {
    println!("3 + 5 = {}", tambah(3, 5));
    println!("9 - 4 = {}", kurang(9, 4));
    println!("ringkas(10, 2) = {}", kalkulator::ringkas(10, 2));
}`,
      explain: [
        "Keluaran:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">3 + 5 = 8
9 - 4 = 5
ringkas(10, 2) = 12</pre>`
      ]
    },
    {
      type: "text",
      html: "<h4><code>mod</code> inline vs file terpisah</h4><p><code>mod</code> juga bisa ditulis langsung di dalam file — berguna untuk modul kecil:</p>"
    },
    {
      type: "example",
      title: "Contoh — mod inline vs file terpisah",
      lang: "rust",
      output: false,
      code: `mod matematika {
    pub fn tambah(a: i32, b: i32) -> i32 { a + b }
}
// matematika::tambah(1, 2) bisa dipanggil dari file yang sama`,
      explain: [
        "Untuk proyek nyata, pilih file terpisah: tulis <code>mod matematika;</code> lalu buat <code>src/matematika.rs</code> (atau folder <code>src/matematika/mod.rs</code> untuk banyak file). Aturan praktisnya: <b>satu <code>mod</code> = satu deklarasi</b>, dan nama file harus persis sama dengan nama modul.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0603]: module `matematika` is private\n --&gt; src/main.rs:1:5\n  |\n1 | use kalkulator::matematika::{kurang, tambah};\n  |     ^^^^^^^^^^^^^^^^^^^^^^\n  |\nnote: the module is defined here\n --&gt; src/lib.rs:1:1\n  |\n1 | mod matematika;\n  | ^^^^^^^^^^^^^^^</pre>",
        "Tiga level visibility:"
      ]
    },
    {
      type: "text",
      html: "<h4><code>pub</code> vs privat vs <code>pub(crate)</code></h4><p>Jika <code>matematika</code> dideklarasikan sebagai <code>mod matematika;</code> (tanpa <code>pub</code>) di <code>lib.rs</code>, <code>main.rs</code> akan menolak aksesnya:</p><table><thead><tr><th>Ditulis</th><th>Arti</th></tr></thead><tbody><tr><td>(kosong)</td><td>privat: hanya modul ini (dan anak modulnya)</td></tr><tr><td><code>pub(crate)</code></td><td>terbuka di seluruh crate ini saja</td></tr><tr><td><code>pub</code></td><td>terbuka sampai ke pemakai crate lain</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3><code>use</code>, alias, dan re-export</h3>"
    },
    {
      type: "example",
      title: "Contoh — use, alias, dan re-export",
      lang: "rust",
      output: false,
      code: `use std::collections::HashMap as Peta;   // alias: ganti nama panjang
use std::io::{self, Write};             // grup: dua item sekaligus (self = std::io)
use std::fs::{self as berkas, read_to_string};`
    },
    {
      type: "text",
      html: "<ul><li><code>use</code> hanya <b>impor nama</b> — tidak menyalin kode, tidak ada biaya runtime.</li><li><code>pub use</code> = <b>re-export</b>: kamu membuka ulang item milik modul lain agar pemakai tidak perlu tahu struktur dalam.</li></ul>"
    },
    {
      type: "example",
      title: "Contoh — use, alias, dan re-export",
      lang: "rust",
      output: false,
      code: `// lib.rs — pemakai cukup menulis kalkulator::tambah, tanpa tahu ia dari matematika
pub use matematika::tambah;`
    },
    {
      type: "text",
      html: "<h4>Path relatif: <code>self</code>, <code>super</code>, <code>crate</code></h4>"
    },
    {
      type: "example",
      title: "Contoh — Path relatif: self, super, crate",
      lang: "rust",
      output: false,
      code: "// src/matematika.rs\npub fn tambah(a: i32, b: i32) -> i32 { a + b }\npub fn kurang(a: i32, b: i32) -> i32 { a - b }\n\npub mod turunan {\n    use super::tambah;                    // `super` = modul induk (matematika)\n    use crate::matematika::kurang as k;   // `crate` = akar crate, `as` = alias\n\n    pub fn dua_kali(a: i32) -> i32 { tambah(a, a) }\n    pub fn selisih(a: i32, b: i32) -> i32 { k(a, b) }\n}\n\nuse self::turunan::dua_kali; // `self` = modul ini (contoh ilustrasi path)"
    },
    {
      type: "text",
      html: "<h3>Dependency: memakai crate orang lain</h3>"
    },
    {
      type: "example",
      title: "Contoh — Dependency: memakai crate orang lain",
      lang: "toml",
      output: false,
      code: `[dependencies]
rand = "0.8"
serde = { version = "1", features = ["derive"] }`,
      explain: [
        "Cara termudah menambahnya adalah perintah Cargo:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Dependency: memakai crate orang lain",
      lang: "bash",
      output: false,
      code: "cargo add rand"
    },
    {
      type: "text",
      html: "<h4>Versi dan semver</h4><table><thead><tr><th>Ditulis</th><th>Arti (operator <code>^</code>, gaya Cargo)</th></tr></thead><tbody><tr><td><code>\"1.0\"</code></td><td><code>&gt;=1.0.0</code> dan <code>&lt;2.0.0</code> (patch/minor bebas)</td></tr><tr><td><code>\"1.2.3\"</code></td><td><code>&gt;=1.2.3</code> dan <code>&lt;2.0.0</code></td></tr><tr><td><code>\"0.3\"</code></td><td><code>&gt;=0.3.0</code> dan <code>&lt;0.4.0</code> — di <code>0.x</code>, minor = perubahan besar</td></tr></tbody></table><p>Di mana mencari crate? Buka <b>https://docs.rs/</b>, ketik nama crate-nya: di sana ada dokumentasi API, versi yang tersedia, dan contoh pemakaian. Situs resmi serde: <b>https://serde.rs/</b>.</p><h4>Binary dan library dalam satu package</h4><p><code>kalkulator</code> tadi sudah begitu: <code>src/lib.rs</code> (lib) + <code>src/main.rs</code> (bin). Aturan mainnya: binary crate <b>otomatis</b> bisa memakai library crate milik package yang sama dengan nama package (<code>use kalkulator::...</code>). Untuk binary tambahan, buat <code>src/bin/nama_lain.rs</code> — Cargo menganggapnya program terpisah.</p><h4>Workspace (ringkas)</h4><p>Saat project makin banyak, satukan beberapa package dalam satu folder kerja:</p>"
    },
    {
      type: "example",
      title: "Contoh — Workspace (ringkas)",
      lang: "toml",
      output: false,
      code: `# Cargo.toml di folder induk
[workspace]
members = ["kalkulator", "server"]`,
      explain: [
        "Satu <code>cargo build</code> membangun semua anggota, dan <code>Cargo.lock</code> dipakai bersama. Untuk satu proyek kecil, kamu belum butuh ini — cukup tahu istilahnya."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Lupa menulis <code>mod nama;</code> padahal filenya sudah ada — error <b>E0583: file not found for module <code>nama</code></b>.</li><li>Lupa <code>pub</code> pada modul/fungsi yang dipakai modul lain — error <b>E0603: ... is private</b>.</li><li>Menyebut nama package (<code>use kalkulator::...</code>) dari <b>di dalam</b> library crate-nya sendiri — dari dalam pakai <code>crate::</code>; nama package hanya untuk pemakai dari luar (error E0433: <i>use of undeclared crate or module</i>).</li><li>Nama file tidak sama dengan nama modul (<code>Matematika.rs</code> untuk <code>mod matematika</code>) — Rust mencari nama persis.</li><li>Memakai <code>pub use</code> berlebihan hingga seluruh isi modul bocor — buka hanya apa yang memang publik API-mu.</li><li>Menambahkan dependency ke <code>Cargo.toml</code> manual dengan versi yang tidak ada — biarkan <code>cargo add</code> yang menulisnya.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>(± 10 menit)</b> Buat project <code>cargo new kalkulator</code> dengan tiga file persis seperti contoh (<code>main.rs</code>, <code>lib.rs</code>, <code>matematika.rs</code>), jalankan, lalu <b>hapus</b> <code>pub</code> di <code>mod matematika</code> dan baca error E0603-nya. Kembalikan <code>pub</code>-nya.</li><li><b>(± 8 menit)</b> Tambahkan fungsi <code>kali(a, b)</code> di <code>matematika.rs</code>, lalu re-export lewat <code>pub use matematika::kali;</code> di <code>lib.rs</code> dan panggil sebagai <code>kalkulator::kali(3, 4)</code> dari <code>main.rs</code>.</li><li><b>(± 7 menit)</b> Jalankan <code>cargo add rand</code> di project itu, lalu buka halaman <code>rand</code> di docs.rs dan sebutkan 1 fungsi yang ditawarkannya (tanpa perlu memakainya di kode).</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Package</b>",
          "Folder berisi <code>Cargo.toml</code>; satuan distribusi satu crate lib + bin."
        ],
        [
          "<b>Crate</b>",
          "Unit kompilasi; lib crate (<code>lib.rs</code>) atau bin crate (<code>main.rs</code>)."
        ],
        [
          "<b>Module</b>",
          "Kelompok item dalam satu file/folder, dibuat dengan <code>mod</code>."
        ],
        [
          "<b>Item</b>",
          "<code>fn</code>, <code>struct</code>, <code>enum</code>, konstanta, trait — apa pun yang dideklarasikan."
        ],
        [
          "<b>Visibility</b>",
          "Tingkat keterbukaan: privat, <code>pub(crate)</code>, <code>pub</code>."
        ],
        [
          "<b><code>use</code></b>",
          "Impor path agar tidak menulisnya panjang-panjang."
        ],
        [
          "<b>Re-export</b>",
          "<code>pub use</code>: membuka ulang item modul lain sebagai API sendiri."
        ],
        [
          "<b>Path</b>",
          "Jalur menuju item: <code>self</code>, <code>super</code>, <code>crate</code>, atau nama modul."
        ],
        [
          "<b>Dependency</b>",
          "Crate pihak ketiga yang tercatat di <code>[dependencies]</code>."
        ],
        [
          "<b>Semver</b>",
          "Aturan penomoran versi <code>major.minor.patch</code> untuk kompatibilitas."
        ]
      ]
    }
  ],
  recap: [
    "Hierarki: <b>package → crate (lib/bin) → module → item</b>; <code>Cargo.toml</code> mendefinisikan package.",
    "<code>src/lib.rs</code> = library crate, <code>src/main.rs</code> = binary crate; keduanya boleh hidup berdampingan dalam satu package.",
    "<code>mod</code> dideklarasikan di parent, diimplementasikan di file/folder dengan nama sama; default <b>privat</b>, <code>pub</code> / <code>pub(crate)</code> membuka akses.",
    "<code>use</code> mengimpor nama (boleh grup <code>{a, b}</code> dan alias <code>as</code>), <code>pub use</code> melakukan <b>re-export</b>.",
    "Path: <code>self</code> (modul ini), <code>super</code> (modul induk), <code>crate</code> (akar crate).",
    "Dependency ditulis di <code>[dependencies]</code> dengan gaya semver (<code>\"1.2.3\"</code>), ditambah mudah lewat <code>cargo add</code>, dicari di docs.rs."
  ]
});
