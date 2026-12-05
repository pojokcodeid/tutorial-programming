/* ============================================================
   Pelajaran Fase 4 — Testing
   Sumber: materi/rust/16-testing.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "testing",
  title: "Testing",
  chapter: "Fase 4 — Generics & Lifetimes",
  duration: "22 menit",
  intro: [
    "Menulis kode tanpa test itu seperti memproduksi ribuan barang tanpa QC: laris minggu ini, lalu satu hari pelanggan menemukan cacat yang <b>tidak pernah kamu bayangkan</b>. Test adalah pabrik QC kecil yang bisa kamu jalankan <b>kapan saja, satu detik sekali</b>, dan akan berteriak begitu ada yang rusak.",
    "Test unit hidup <b>di dalam file yang sama</b> dengan kode, di dalam modul yang dikunci <code>#[cfg(test)]</code> — artinya kode test hanya dikompilasi saat kamu menjalankan <code>cargo test</code>, tidak ikut ke binary produksi."
  ],
  objectives: [
    "Menulis <i>unit test</i> dengan <code>#[cfg(test)] mod tests</code> dan <code>#[test]</code>.",
    "Memakai <code>assert!</code>, <code>assert_eq!</code>/<code>assert_ne!</code> (termasuk syarat <code>PartialEq + Debug</code>), pesan error kustom, <code>#[should_panic]</code>, dan test yang mengembalikan <code>Result</code>.",
    "Menjalankan test dengan <code>cargo test</code> plus filter nama, <code>-- --nocapture</code>, <code>--show-output</code>, dan <code>--no-fail-fast</code>.",
    "Membuat <i>integration test</i> di folder <code>tests/</code> dan <i>doc test</i> pada komentar <code>///</code>.",
    "Mengatur kode supaya mudah ditest (fungsi murni kecil, logika di <i>lib crate</i>).",
    "Menjalankan <code>cargo test</code> lewat CI sederhana (opsional)."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 11 (modul &amp; manajemen proyek), sudah bisa membuat proyek dengan <code>cargo new</code></p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: quality control di pabrik</h3><p><b>TDD (Test-Driven Development)</b> membalik kebiasaannya: tulis test dulu → jalankan → <b>gagal</b> → tulis kode minim supaya lulus → rapikan (<i>refactor</i>). Kedengaran ribet, tapi justru memaksa kamu memikirkan <i>cara pakai</i> fungsi sebelum mengimplementasikannya.</p>"
    },
    {
      type: "text",
      html: "<h3>Unit test pertama kamu</h3>"
    },
    {
      type: "example",
      title: "Contoh — Unit test pertama kamu",
      lang: "rust",
      output: false,
      code: `// src/lib.rs
pub fn tambah(a: i32, b: i32) -> i32 {
    a + b
}

pub fn bagi(a: i32, b: i32) -> i32 {
    a / b
}

#[cfg(test)]
mod tests {
    use super::*; // membawa fungsi dari modul induk

    #[test]
    fn tes_tambah_normal() {
        assert_eq!(tambah(2, 3), 5);
    }

    #[test]
    fn tes_tambah_negatif() {
        let hasil = tambah(-2, -3);
        assert!(hasil < 0, "hasil {} seharusnya negatif", hasil);
    }

    #[test]
    fn tes_tidak_sama() {
        assert_ne!(tambah(2, 2), 5);
    }

    #[test]
    #[should_panic(expected = "attempt to divide by zero")]
    fn tes_bagi_nol_panik() {
        bagi(10, 0);
    }

    #[test]
    fn tes_bagi_pakai_result() -> Result<(), Box<dyn std::error::Error>> {
        let isi = std::fs::read_to_string("Cargo.toml")?;
        assert!(isi.contains("[package]"));
        Ok(())
    }
}`
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Macro / atribut</th><th>Fungsi</th></tr></thead><tbody><tr><td><code>assert!(kondisi)</code></td><td>gagal kalau kondisi <code>false</code></td></tr><tr><td><code>assert_eq!(a, b)</code></td><td>butuh <code>a == b</code>; kalau gagal menampilkan nilai keduanya</td></tr><tr><td><code>assert_ne!(a, b)</code></td><td>kebalikan <code>assert_eq!</code></td></tr><tr><td><code>assert!(x, \"pesan {}\", y)</code></td><td>pesan kustom — <b>selalu pakai ini</b> kalau artinya tidak jelas</td></tr><tr><td><code>#[should_panic(expected = \"...\")]</code></td><td>test lulus kalau kode memang panik dengan pesan itu</td></tr><tr><td><code>-&gt; Result&lt;(), E&gt;</code></td><td>test lulus kalau <code>Ok(())</code>, otomatis gagal kalau <code>Err</code></td></tr></tbody></table><blockquote><code>assert_eq!</code> butuh dua trait: <b><code>PartialEq</code></b> (untuk <code>==</code>) dan <b><code>Debug</code></b> (untuk mencetak nilai saat gagal). Struct buatanmu harus <code>#[derive(Debug, PartialEq)]</code> dulu — kalau lupa, kamu dapat <b>E0277</b> <code>the trait bound ... is not satisfied</code>.</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Menjalankan test</h3>"
    },
    {
      type: "example",
      title: "Contoh — Menjalankan test",
      lang: "bash",
      output: false,
      code: `cargo test                    # jalankan semua test
cargo test tes_tambah         # hanya test yang namanya mengandung "tes_tambah"
cargo test -- --nocapture     # tampilkan println! yang dijalankan di dalam test
cargo test -- --show-output   # tampilkan stdout test yang LULUS (default disembunyikan)
cargo test --no-fail-fast     # jangan berhenti saat test pertama gagal
cargo test -- --ignored       # jalankan test yang diberi #[ignore]`,
      explain: [
        "Contoh output <code>cargo test</code>:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">   Compiling minikalk v0.1.0 (/path/minikalk)\n    Finished `test` profile [unoptimized + debuginfo] target(s) in 0.51s\n     Running unittests src/lib.rs (target/debug/deps/minikalk-8f3c...)\n\nrunning 5 tests\ntests::tes_bagi_nol_panik ... ok\ntests::tes_bagi_pakai_result ... ok\ntests::tes_ne ... ok\ntests::tes_tambah_negatif ... ok\ntests::tes_tambah_normal ... ok\n\ntest result: ok. 5 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; 0 finished in 0.00s</pre>",
        "Dua angka yang wajib kamu perhatikan: <b><code>passed</code></b> dan <b><code>failed</code></b>. Test yang gagal menampilkan pesan assert + posisinya, dan <code>cargo test</code> mengembalikan <i>exit code</i> tidak nol — inilah yang membuatnya bisa diandalkan CI."
      ]
    },
    {
      type: "text",
      html: "<h3>Integration test: folder <code>tests/</code></h3><p>Kalau kamu punya <b>lib crate</b> (<code>src/lib.rs</code>), setiap file di folder <code>tests/</code> dikompilasi jadi <b>crate terpisah</b> dan hanya bisa memakai kode <b>publik</b> dari luarnya:</p>"
    },
    {
      type: "example",
      title: "Contoh — Integration test: folder tests/",
      lang: "text",
      output: false,
      code: `minikalk/
├── Cargo.toml
├── src/
│   ├── lib.rs      <- unit test ada di sini
│   └── main.rs
└── tests/
    └── integrasi.rs`
    },
    {
      type: "example",
      title: "Contoh — Integration test: folder tests/",
      lang: "rust",
      output: false,
      code: `// tests/integrasi.rs — satu file = satu crate terpisah
use minikalk::{bagi, tambah};

#[test]
fn tes_dari_luar_crate() {
    assert_eq!(tambah(10, 5), 15);
    assert_eq!(bagi(20, 4), 5);
}`,
      explain: [
        "Poin penting:"
      ]
    },
    {
      type: "text",
      html: "<ul><li><code>use minikalk::...</code> — memakai <b>nama crate</b> (dari <code>Cargo.toml</code>), bukan <code>use crate::...</code>.</li><li>Yang bisa diuji dari sini hanya yang <code>pub</code>. <b>Unit test</b> (<code>#[cfg(test)]</code>) tetap memakai kode privat — jadi keduanya saling melengkapi.</li><li>Hanya biner yang dibuat dari lib crate yang punya integration test bermakna; proyek biner murni (<code>main.rs</code> saja) perlu logikanya dipindah ke <code>lib.rs</code> dulu.</li></ul><h4>Doc test — test di dalam dokumentasi</h4><p>Komentar <code>///</code> berisi blok kode (tiga backtick + <code>rust</code>) yang <b>ikut dijalankan</b> saat <code>cargo test</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Doc test — test di dalam dokumentasi",
      lang: "rust",
      output: false,
      code: "/// Menjumlah dua angka.\n///\n/// ```\n/// use minikalk::tambah;\n/// assert_eq!(tambah(2, 3), 5);\n/// ```\npub fn tambah(a: i32, b: i32) -> i32 {\n    a + b\n}",
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">test src/lib.rs - tambah (line 1) ... ok</pre>",
        "Keuntungannya: contoh di dokumentasi <b>tidak pernah basi</b> — kalau salah, test merah."
      ]
    },
    {
      type: "text",
      html: "<h3>Atur kode supaya mudah ditest</h3><p>Test yang sulit menandakan desain yang bermasalah. Tiga kebiasaan yang membuat test jadi gampang:</p><ol><li><b>Pisahkan logika dari I/O.</b> <code>main.rs</code> hanya membaca input dan mencetak output; semua perhitungan ada di fungsi <code>pub</code> di <code>lib.rs</code>. Test tidak perlu membaca keyboard.</li><li><b>Buat fungsi murni</b> — masukan sama → hasil sama, tanpa efek samping (tanpa baca file, tanpa <code>println!</code>, tanpa jam). <code>fn tambah(a, b)</code> jauh lebih mudah diuji daripada <code>fn proses_semua()</code> yang melakukan 10 hal sekaligus.</li><li><b>Kembalikan <code>Result</code> daripada panik</b> di logika inti, supaya test bisa menguji jalur gagal dengan <code>assert!(hasil.is_err())</code>.</li></ol>"
    },
    {
      type: "text",
      html: "<h3>CI singkat (opsional)</h3><p><i>CI (Continuous Integration)</i> = server yang menjalankan <code>cargo test</code> setiap kamu push kode. Dengan GitHub Actions, cukup satu file <code>.github/workflows/ci.yml</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — CI singkat (opsional)",
      lang: "yaml",
      output: false,
      code: `name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
      - run: cargo test --all-features`,
      explain: [
        "Sekarang tidak ada yang bisa meng-commit kode merah tanpa ketahuan. Bagian ini opsional — lewati dulu kalau belum punya repo remote."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menulis semua test di <code>main.rs</code> dan heran integration test tidak bisa memakainya — logika harus di <code>lib.rs</code> dulu.</li><li>Lupa <code>#[cfg(test)]</code> — kode test ikut terkompilasi ke binary produksi dan menambah ukurannya.</li><li><code>assert_eq!</code> pada struct tanpa <code>#[derive(Debug, PartialEq)]</code> → <b>E0277</b>, trait tidak terpenuhi.</li><li><code>assert!(a &gt; b)</code> tanpa pesan — saat gagal kamu hanya tahu <code>assertion failed</code>, tidak tahu nilainya berapa. Selalu sertakan pesan kustom.</li><li>Menganggap <code>cargo test</code> berhenti di test pertama yang gagal — defaultnya memang berhenti; pakai <code>--no-fail-fast</code> untuk melihat semua kegagalan sekaligus.</li><li>Test yang bergantung pada hal acak (urutan <code>HashMap</code>, waktu sistem, file sisa run sebelumnya) → flaky. Buat data test sendiri di dalam test.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Buat lib baru (<code>cargo new --lib minikalk</code>), tulis <code>pub fn faktorial(n: u64) -&gt; u64</code> lalu tambahkan <b>3 unit test</b>: <code>faktorial(0) == 1</code>, <code>faktorial(5) == 120</code>, dan satu test dengan <b>pesan kustom</b> untuk kasus <code>faktorial(1)</code>. Jalankan <code>cargo test</code>.</li><li>Pindahkan logika proyek CLI lama (Pelajaran 12) ke <code>lib.rs</code> supaya <code>main.rs</code> hanya membaca input + mencetak. Tulis <b>1 integration test</b> di <code>tests/integrasi.rs</code> yang memanggil fungsi publik itu.</li><li>Jalankan <code>cargo test -- --nocapture</code> dan <code>cargo test -- --show-output</code> pada proyek yang punya <code>println!</code> di test. Jelaskan dengan bahasamu sendiri kapan <code>println!</code> test terlihat dan kapan tidak.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Unit test</b>",
          "Test kecil di dalam file kode, dibungkus <code>#[cfg(test)]</code>."
        ],
        [
          "<b>Integration test</b>",
          "Test terpisah di folder <code>tests/</code> yang memakai API publik crate."
        ],
        [
          "<b>Doc test</b>",
          "Test dari blok kode di komentar <code>///</code>."
        ],
        [
          "<b><code>#[test]</code></b>",
          "Atribut yang menandai fungsi sebagai test."
        ],
        [
          "<b><code>assert_eq!</code> / <code>assert!</code></b>",
          "Makro pengecek kondisi yang menggagalkan test saat salah."
        ],
        [
          "<b><code>should_panic</code></b>",
          "Atribut untuk menguji bahwa kode memang panik pada kasus tertentu."
        ],
        [
          "<b>TDD</b>",
          "Test-Driven Development: tulis test dulu, baru implementasi."
        ],
        [
          "<b>CI</b>",
          "Server yang menjalankan test otomatis tiap ada push kode."
        ],
        [
          "<b>Flaky test</b>",
          "Test yang hasilnya tidak stabil (kadang lulus, kadang gagal)."
        ]
      ]
    }
  ],
  recap: [
    "Test unit: <code>#[cfg(test)] mod tests</code> + <code>#[test]</code>, dijalankan <code>cargo test</code>.",
    "<code>assert!</code>, <code>assert_eq!</code> (butuh <code>PartialEq + Debug</code>), <code>assert_ne!</code>, pesan kustom, <code>#[should_panic(expected)]</code>, dan test <code>Result&lt;(), E&gt;</code>.",
    "Filter nama test, <code>-- --nocapture</code> (lihat <code>println!</code>), <code>--show-output</code> (lihat stdout test lulus), <code>--no-fail-fast</code>.",
    "Integration test di <code>tests/</code> = crate terpisah yang hanya memakai API <code>pub</code> dari lib crate.",
    "Doc test pada <code>///</code> menjaga contoh dokumentasi tetap benar.",
    "Kode yang mudah ditest = fungsi murni kecil + logika di lib + <code>main</code> yang tipis."
  ]
});
