/* ============================================================
   Pelajaran Fase 4 — Proyek Fase 4: minigrep
   Sumber: materi/rust/17-proyek-minigrep.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "proyek-minigrep",
  title: "Proyek Fase 4: minigrep",
  chapter: "Fase 4 — Generics & Lifetimes",
  duration: "30 menit",
  intro: [
    "<code>grep</code> adalah salah satu perintah paling legendaris di terminal: dia mencari teks di dalam file. Kalau kamu punya 10.000 baris log server dan ingin tahu di baris mana kata <code>error</code> muncul, <code>grep error log.txt</code> menyelesaikannya dalam sekejap.",
    "Struktur awalnya hanya <code>src/main.rs</code>. Kita bangun bertahap di situ, lalu di Langkah 6 logikanya dipindah ke <code>lib.rs</code>."
  ],
  objectives: [
    "Membaca argumen command line dengan <code>std::env::args()</code> dan memvalidasinya lewat <code>Config::new(...) -&gt; Result&lt;Config, &amp;'static str&gt;</code>.",
    "Membaca file dengan <code>fs::read_to_string</code> dan menangani error lewat <code>Box&lt;dyn Error&gt;</code> di <code>main</code>.",
    "Menulis fungsi pencarian <code>cari&lt;'a&gt;(kueri: &amp;str, isi: &amp;'a str) -&gt; Vec&lt;&amp;'a str&gt;</code> beserta anotasi lifetime yang benar.",
    "Menambahkan flag <code>-i</code> dan env var <code>CASE_INSENSITIVE</code> untuk pencarian case-insensitive.",
    "Memisahkan logika ke <code>src/lib.rs</code> dan menyisakan <code>src/main.rs</code> yang tipis.",
    "Menulis 2–3 unit test <code>#[cfg(test)]</code> dan membuktikan programmu bekerja dengan contoh output."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 13–16 (koleksi, generics/traits, lifetimes, testing), paham modul dari Pelajaran 11</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: kloning <code>grep</code></h3><p>Hari ini kamu akan menulis <b>minigrep</b> — versi mini dari <code>grep</code> — sebagai proyek penutup Fase 4. Semua yang sudah dipelajari dari Pelajaran 13 sampai 16 dipakai di sini: <code>Vec</code>, <code>String</code>, lifetime, error handling <code>Result</code>, modul, dan unit test.</p>"
    },
    {
      type: "example",
      title: "Contoh — Cerita pembuka: kloning grep",
      lang: "text",
      output: false,
      code: `Proyek baru
└── minigrep/
    ├── Cargo.toml
    └── src/
        ├── main.rs    <- argumen, baca file, cetak (tipis)
        └── lib.rs     <- Config, cari(), test (logika)`
    },
    {
      type: "text",
      html: "<h3>Langkah 1 — Buat proyek</h3>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 1 — Buat proyek",
      lang: "bash",
      output: false,
      code: `cargo new minigrep
cd minigrep`,
      explain: [
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">     Created binary (application) `minigrep` package</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3>Langkah 2 — Baca argumen &amp; <code>Config</code></h3><p><code>std::env::args()</code> menghasilkan iterasi <code>String</code>: elemen pertama selalu nama program, sisanya argumen user.</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 2 — Baca argumen & Config",
      lang: "rust",
      output: false,
      code: `// potongan inti: src/main.rs
fn main() {
    let args: Vec<String> = std::env::args().collect();
    println!("{:?}", args); // ["minigrep", "rust", "puisi.txt"]
}`,
      explain: [
        "Daripada memvalidasi di <code>main</code>, kita bungkus jadi struct <code>Config</code> yang mengembalikan <code>Result</code>:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Langkah 2 — Baca argumen & Config",
      lang: "rust",
      output: false,
      code: "// src/main.rs (atau lib.rs setelah Langkah 6)\npub struct Config {\n    pub kueri: String,\n    pub path: String,\n    pub case_sensitive: bool,\n}\n\nimpl Config {\n    /// `args` = hasil `std::env::args().collect()`.\n    pub fn new(mut args: Vec<String>) -> Result<Config, &'static str> {\n        args.remove(0); // buang nama program, sisanya argumen user\n\n        // default: case-sensitive. Env CASE_INSENSITIVE apa pun nilainya → nonaktifkan\n        let mut case_sensitive = std::env::var(\"CASE_INSENSITIVE\").is_err();\n\n        // flag -i juga mematikan case-sensitivity\n        if args.first().map(String::as_str) == Some(\"-i\") {\n            case_sensitive = false;\n            args.remove(0);\n        }\n\n        if args.len() < 2 {\n            return Err(\"penggunaan: minigrep [-i] <kueri> <path-file>\");\n        }\n\n        Ok(Config {\n            kueri: args[0].clone(),\n            path: args[1].clone(),\n            case_sensitive,\n        })\n    }\n}",
      explain: [
        "Kenapa <code>&amp;'static str</code>? Pesan error-nya adalah string literal yang hidup sepanjang program — cukup, tidak perlu <code>String</code> yang dialokasikan. (Kalau error-nya butuh data dinamis, baru pakai <code>String</code> atau error type khusus, seperti di Pelajaran 10.)"
      ]
    },
    {
      type: "text",
      html: "<h3>Langkah 3 — Baca file &amp; tangani error</h3>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 3 — Baca file & tangani error",
      lang: "rust",
      output: false,
      code: `use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().collect();
    let config = Config::new(args)?; // Err(&'static str) otomatis jadi Box<dyn Error>

    let isi = std::fs::read_to_string(&config.path)?; // Err(io::Error) juga otomatis
    println!("{}", isi); // sementara: tampilkan isi file dulu, pencarian menyusul
    Ok(())
}`,
      explain: [
        "Dua hal penting:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">$ cargo run -- rust
Error: "penggunaan: minigrep [-i] &lt;kueri&gt; &lt;path-file&gt;"

$ cargo run -- rust hilang.txt
Error: Os { code: 2, kind: NotFound, message: "No such file or directory" }</pre>`,
        "(Pesan <code>Os</code> di atas untuk Linux/macOS; di Windows isinya sedikit berbeda.)"
      ]
    },
    {
      type: "text",
      html: "<ul><li><b><code>Box&lt;dyn Error&gt;</code></b> = \"kotak berisi error tipe apa pun\" — cocok untuk <code>main</code> karena <code>?</code> bisa mengubah <code>&amp;str</code>, <code>io::Error</code>, dan error lain ke dalamnya.</li><li>Kalau <code>main</code> mengembalikan <code>Err</code>, Rust mencetak <code>Error: ...</code> dan keluar dengan kode status 1. Tidak perlu <code>unwrap()</code> yang memunculkan panik.</li></ul><p>Contoh dua skenario gagal:</p>"
    },
    {
      type: "text",
      html: "<h3>Langkah 4 — Fungsi pencarian dengan lifetime</h3><p>Inti minigrep adalah satu fungsi: ambil seluruh isi file (<code>&amp;str</code>), kembalikan daftar baris yang cocok (<code>Vec&lt;&amp;str&gt;</code>). Hasilnya <b>meminjam</b> dari <code>isi</code>, jadi lifetime-nya harus dinyatakan:</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 4 — Fungsi pencarian dengan lifetime",
      lang: "rust",
      output: false,
      code: `pub fn cari<'a>(kueri: &str, isi: &'a str, case_sensitive: bool) -> Vec<&'a str> {
    let kueri = if case_sensitive {
        kueri.to_string()
    } else {
        kueri.to_lowercase()
    };

    isi.lines()
        .filter(|baris| {
            if case_sensitive {
                baris.contains(&kueri)
            } else {
                baris.to_lowercase().contains(&kueri)
            }
        })
        .collect()
}`
    },
    {
      type: "text",
      html: "<ul><li><code>'a</code> terikat pada <code>isi</code>, <b>bukan</b> <code>kueri</code> — karena yang dikembalikan adalah potongan dari <code>isi</code>.</li><li><code>lines()</code> memecah per baris (tanpa <code>\\n</code>), <code>filter</code> menyaring, <code>collect</code> mengumpulkan ke <code>Vec&lt;&amp;str&gt;</code>.</li><li><code>kueri</code> sengaja tidak diberi <code>'a</code>: ia hanya dipakai selama fungsi berjalan.</li></ul><p>Sekarang ganti baris <code>println!(\"{}\", isi)</code> di <code>main</code> dengan loop pencarian:</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 4 — Fungsi pencarian dengan lifetime",
      lang: "rust",
      output: false,
      code: `for baris in cari(&config.kueri, &isi, config.case_sensitive) {
    println!("{}", baris);
}`,
      explain: [
        "Kalau anotasi kamu hapus:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Langkah 4 — Fungsi pencarian dengan lifetime",
      lang: "rust",
      output: false,
      code: `fn cari(kueri: &str, isi: &str) -> Vec<&str> {
    isi.lines().filter(|b| b.contains(kueri)).collect()
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0106]: missing lifetime specifier\n --&gt; src/main.rs:1:37\n  |\n1 | fn cari(kueri: &amp;str, isi: &amp;str) -&gt; Vec&lt;&amp;str&gt; {\n  |               ----      ----        ^ expected named lifetime parameter\n  |\nhelp: consider introducing a named lifetime parameter: `&lt;'a&gt;`</pre>",
        "<b>Baca errornya:</b> ada dua referensi input dan referensi di keluaran → elision rules (Pelajaran 15) bingung → kamu harus menulis <code>'a</code> sendiri. Solusinya persis seperti tanda tangan di Langkah 4."
      ]
    },
    {
      type: "text",
      html: "<h3>Langkah 5 — Flag <code>-i</code> dan env var <code>CASE_INSENSITIVE</code></h3><p>Sudah tertanam di <code>Config::new</code> pada Langkah 2. Dua pintu masuk untuk mengubah perilaku (file <code>puisi.txt</code> kita buat di Langkah 8):</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 5 — Flag -i dan env var CASE_INSENSITIVE",
      lang: "bash",
      output: false,
      code: `# lewat flag
cargo run -- -i RUST puisi.txt

# lewat environment variable (hanya satu baris, cocok untuk konfigurasi global)
CASE_INSENSITIVE=1 cargo run -- RUST puisi.txt`,
      explain: [
        "Keduanya menghasilkan <code>case_sensitive = false</code>, sehingga <code>cari()</code> menormalisasi huruf ke huruf kecil sebelum membandingkan."
      ]
    },
    {
      type: "text",
      html: "<h3>Langkah 6 — Pisahkan <code>lib.rs</code> dan <code>main.rs</code></h3><p>Kenapa dipisah? Karena <b>unit test tidak bisa memakai fungsi dari biner</b>. Dengan logika di <code>lib.rs</code>, <code>main.rs</code> jadi tipis dan semua fungsi bisa ditest.</p><p><b><code>src/lib.rs</code></b> — pindahkan ke sini isi Langkah 2 (<code>Config</code> + <code>impl</code>), Langkah 4 (<code>cari</code>), dan Langkah 7 (modul test). Bentuk akhirnya kira-kira:</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 6 — Pisahkan lib.rs dan main.rs",
      lang: "text",
      output: false,
      code: `src/lib.rs
├── pub struct Config { kueri, path, case_sensitive }
├── impl Config { pub fn new(args) -> Result<Config, &'static str> }
├── pub fn cari<'a>(kueri, isi) -> Vec<&'a str>
└── #[cfg(test)] mod tests { ... }`,
      explain: [
        "<b><code>src/main.rs</code></b> (hanya orkestrasi):"
      ]
    },
    {
      type: "example",
      title: "Contoh — Langkah 6 — Pisahkan lib.rs dan main.rs",
      lang: "rust",
      output: false,
      code: `use minigrep::Config; // nama crate = nama package di Cargo.toml
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().collect();
    let config = Config::new(args)?;
    let isi = std::fs::read_to_string(&config.path)?;

    for baris in minigrep::cari(&config.kueri, &isi, config.case_sensitive) {
        println!("{}", baris);
    }
    Ok(())
}`,
      explain: [
        "Cargo otomatis mendeteksi <code>src/lib.rs</code> (library) <b>dan</b> <code>src/main.rs</code> (binary) — tidak perlu konfigurasi tambahan di <code>Cargo.toml</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Langkah 7 — Unit test</h3><p>Tambahkan di bagian bawah <code>src/lib.rs</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 7 — Unit test",
      lang: "rust",
      output: false,
      code: `#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn satu_hasil() {
        let isi = "satu\ndua\nsatu lagi";
        assert_eq!(cari("satu", isi, true), vec!["satu", "satu lagi"]);
    }

    #[test]
    fn tidak_ada_hasil() {
        let isi = "hanya baris ini";
        assert!(cari("tidak-ada", isi, true).is_empty());
    }

    #[test]
    fn case_insensitive() {
        let isi = "Rust itu Seru\nrust keren\nPYTHON";
        assert_eq!(cari("rust", isi, false), vec!["Rust itu Seru", "rust keren"]);
        assert_eq!(cari("rust", isi, true), vec!["rust keren"]);
    }
}`
    },
    {
      type: "example",
      title: "Contoh — Langkah 7 — Unit test",
      lang: "bash",
      output: false,
      code: "cargo test",
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">running 3 tests
tests::case_insensitive ... ok
tests::satu_hasil ... ok
tests::tidak_ada_hasil ... ok

test result: ok. 3 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; 0 finished in 0.00s</pre>`
      ]
    },
    {
      type: "text",
      html: "<h3>Langkah 8 — Jalankan dan lihat hasilnya</h3><p>Buat file <code>puisi.txt</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 8 — Jalankan dan lihat hasilnya",
      lang: "text",
      output: false,
      code: `belajar rust itu seru
rust cepat dan aman
python juga oke`,
      explain: [
        "Lalu coba tiga skenario:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Langkah 8 — Jalankan dan lihat hasilnya",
      lang: "bash",
      output: false,
      code: `cargo run -- rust puisi.txt
cargo run -- -i RUST puisi.txt
CASE_INSENSITIVE=1 cargo run -- RUST puisi.txt`,
      explain: [
        "Ketiganya menghasilkan output sama:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">belajar rust itu seru
rust cepat dan aman</pre>`,
        "Dan kalau kueri tidak ada di file mana pun, program selesai <b>tanpa output dan tanpa panik</b> — perilaku yang benar untuk alat pencari."
      ]
    },
    {
      type: "text",
      html: "<h3>Checklist menyelesaikan proyek</h3>"
    },
    {
      type: "example",
      title: "Contoh — Checklist menyelesaikan proyek",
      lang: "text",
      output: false,
      code: `[ ] cargo new minigrep && cd minigrep
[ ] Config::new(args) -> Result<Config, &'static str> dengan validasi argumen
[ ] Baca file pakai fs::read_to_string + ? di main() -> Result<(), Box<dyn Error>>
[ ] Tulis cari<'a>(kueri: &str, isi: &'a str, ...) -> Vec<&'a str>
[ ] Tambahkan flag -i dan env CASE_INSENSITIVE
[ ] Pindahkan logika ke src/lib.rs, main.rs hanya orkestrasi
[ ] Tulis 3 unit test #[cfg(test)] dan pastikan cargo test hijau
[ ] Uji 3 skenario run + 2 skenario error (argumen kurang, file tidak ada)`
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Lupa <code>args.remove(0)</code> → argumen pertama yang dibaca justru nama program, bukan kueri.</li><li>Menghapus anotasi <code>'a</code> dari <code>cari</code> → <b>E0106 missing lifetime specifier</b> (dua input, satu output referensi).</li><li>Memakai <code>unwrap()</code> pada <code>read_to_string</code> → program panik saat file tidak ada; seharusnya lewat <code>?</code> dan <code>Box&lt;dyn Error&gt;</code>.</li><li>Menaruh logika di <code>main.rs</code> → integration test dan unit test tidak bisa memakainya; pindahkan ke <code>lib.rs</code>.</li><li>Membandingkan string case-insensitive dengan <code>to_lowercase()</code> hanya di satu sisi (kueri atau baris, bukan keduanya) → hasil salah.</li><li>Lupa <code>#[cfg(test)]</code> pada modul test → test ikut terkompilasi ke binary produksi.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Ubah <code>cari</code> menjadi <code>pub fn cari&lt;'a&gt;(...) -&gt; Vec&lt;(usize, &amp;'a str)&gt;</code> yang juga mengembalikan <b>nomor baris</b> (mulai dari 1, pakai <code>enumerate</code>). Sesuaikan test dan output jadi <code>2:rust cepat dan aman</code>.</li><li>Tambahkan flag <code>-c</code>: kalau aktif, program hanya mencetak <b>jumlah</b> kemunculan (bukan barisnya), mis. <code>ditemukan 2 baris</code>. Catatan: ubah <code>main</code> saja, <code>cari</code> tetap bisa dipakai.</li><li>Tambahkan mode balik <code>-v</code> (seperti <code>grep -v</code>): tampilkan baris yang <b>tidak</b> mengandung kueri. Tulis minimal 1 unit test baru untuk mode ini dan pastikan <code>cargo test</code> tetap hijau.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b><code>grep</code></b>",
          "Perintah klasik Unix untuk mencari teks di file."
        ],
        [
          "<b>Argumen CLI</b>",
          "Input tambahan setelah nama program di terminal."
        ],
        [
          "<b><code>Config</code></b>",
          "Struct penampung hasil validasi argumen program."
        ],
        [
          "<b><code>Box&lt;dyn Error&gt;</code></b>",
          "Error bertipe apa pun yang bisa dikembalikan <code>main</code>."
        ],
        [
          "<b><code>&amp;'static str</code></b>",
          "String literal yang hidup sepanjang program."
        ],
        [
          "<b>Lib vs bin crate</b>",
          "Crate perpustakaan (<code>lib.rs</code>) vs crate executable (<code>main.rs</code>)."
        ],
        [
          "<b><code>lines()</code> / <code>filter()</code> / <code>collect()</code></b>",
          "Rangkaian iterator: pecah baris → saring → kumpulkan."
        ],
        [
          "<b><code>#[cfg(test)]</code></b>",
          "Kode yang hanya dikompilasi saat <code>cargo test</code>."
        ]
      ]
    }
  ],
  recap: [
    "CLI Rust: <code>std::env::args().collect()</code> → <code>Vec&lt;String&gt;</code>; validasi lewat <code>Config::new</code> yang mengembalikan <code>Result&lt;_, &amp;'static str&gt;</code>.",
    "Baca file: <code>fs::read_to_string</code>; semua error dialirkan <code>?</code> ke <code>main() -&gt; Result&lt;(), Box&lt;dyn Error&gt;&gt;</code>.",
    "Fungsi pencarian memakai <b>lifetime <code>'a</code></b> karena hasilnya meminjam dari <code>isi</code>.",
    "<code>-i</code> dan <code>CASE_INSENSITIVE</code> mengubah <code>case_sensitive</code> → memicu normalisasi huruf kecil di <code>cari()</code>.",
    "Struktur idiomatik: <b>logika + test di <code>lib.rs</code></b>, <code>main.rs</code> hanya membaca input dan mencetak.",
    "Test memakai <code>#[cfg(test)]</code> + <code>assert_eq!</code>; jalankan dengan <code>cargo test</code>."
  ]
});
