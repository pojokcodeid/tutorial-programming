/* ============================================================
   Pelajaran Fase 1 — Proyek Fase 1: CLI Konverter Suhu & Guessing Game
   Sumber: materi/rust/04-proyek-cli-fase-1.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "proyek-cli-fase-1",
  title: "Proyek Fase 1: CLI Konverter Suhu & Guessing Game",
  chapter: "Fase 1 — Dasar & Tooling",
  duration: "30 menit",
  intro: [
    "Kita membuat dua proyek terpisah supaya rapi:",
    "Rumusnya: <code>°F = °C × 9/5 + 32</code> dan <code>°C = (°F − 32) × 5/9</code>."
  ],
  objectives: [
    "Memulai proyek baru dengan <code>cargo new</code> dan menjalankannya dengan argumen lewat <code>cargo run -- ...</code>.",
    "Membaca <b>argumen CLI</b> (<code>std::env::args</code>) dan <b>input stdin</b> (<code>io::stdin().read_line</code>) dalam satu program.",
    "Mengubah teks jadi angka dengan <code>parse::&lt;T&gt;()</code> dan menangani gagal parse memakai <code>match</code> pada <code>Err</code>.",
    "Menambahkan <b>dependency</b> <code>rand</code> ke <code>Cargo.toml</code> / <code>cargo add rand</code> lalu memakainya.",
    "Menulis loop permainan tebak angka dengan <code>match</code> pada <code>std::cmp::Ordering</code> (Too low / Too high / Correct).",
    "Menjalankan dua program CLI lengkap dan membaca outputnya — tanda Fase 1 selesai."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 3 — Fungsi &amp; Kontrol Alur (fungsi, <code>if</code>/<code>loop</code>/<code>for</code>, <code>match</code> dasar dari tipe)</p>"
    },
    {
      type: "text",
      html: "<h3>Struktur proyek</h3>"
    },
    {
      type: "example",
      title: "Contoh — Struktur proyek",
      lang: "bash",
      output: false,
      code: `cargo new konverter-suhu
cargo new tebak-angka`,
      explain: [
        "Struktur masing-masing sama seperti Pelajaran 1 (<code>Cargo.toml</code>, <code>src/main.rs</code>, <code>target/</code>). Kode di bawah <b>menimpa seluruh isi</b> <code>src/main.rs</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Proyek 1 — Konverter Suhu (Celcius ↔ Fahrenheit)</h3><h4>Rencana</h4><ol><li>Ambil input: dari <b>argumen command line</b> (mis. <code>cargo run -- c2f 100</code>), atau kalau tidak lengkap — <b>tanya lewat stdin</b>.</li><li>Ubah teks → <code>f64</code> dengan <code>parse()</code>. Kalau gagal, cetak pesan error dan keluar.</li><li>Hitung sesuai mode <code>c2f</code> (Celcius→Fahrenheit) atau <code>f2c</code> (Fahrenheit→Celcius), cetak hasilnya rapi.</li></ol><blockquote>Catatan: pelajaran ini memakai <code>match</code> — percabangan berdasarkan nilai/pola (mirip <code>switch</code>, tapi tiap kasus ditulis eksplisit). Kamu akan memakainya dulu di sini; penjelasan tuntasnya ada di Pelajaran 9.</blockquote><h4>Kode lengkap (<code>src/main.rs</code>)</h4>"
    },
    {
      type: "example",
      title: "Contoh — Kode lengkap (src/main.rs)",
      lang: "rust",
      output: false,
      code: `use std::env;
use std::io;

fn main() {
    let args: Vec<String> = env::args().collect();

    // Mode dan nilai: dari argumen CLI, atau tanya manual lewat stdin.
    let (mode, raw) = if args.len() == 3 {
        (args[1].clone(), args[2].clone())
    } else {
        println!("Pilih mode: c2f (Celcius->Fahrenheit) atau f2c (Fahrenheit->Celcius)");
        println!("Mode: ");
        let mut mode = String::new();
        io::stdin().read_line(&mut mode).expect("Gagal membaca mode");
        println!("Suhu: ");
        let mut raw = String::new();
        io::stdin().read_line(&mut raw).expect("Gagal membaca suhu");
        (mode.trim().to_string(), raw.trim().to_string())
    };

    // parse() menghasilkan Result: Ok(nilai) atau Err(pesan).
    let value: f64 = match raw.parse::<f64>() {
        Ok(v) => v,
        Err(_) => {
            eprintln!("Error: '{}' bukan angka yang valid.", raw);
            std::process::exit(1);
        }
    };

    match mode.as_str() {
        "c2f" => {
            let hasil = value * 9.0 / 5.0 + 32.0;
            println!("{:.2} °C = {:.2} °F", value, hasil);
        }
        "f2c" => {
            let hasil = (value - 32.0) * 5.0 / 9.0;
            println!("{:.2} °F = {:.2} °C", value, hasil);
        }
        _ => {
            eprintln!("Error: mode '{}' tidak dikenal. Pakai c2f atau f2c.", mode);
            std::process::exit(1);
        }
    }
}`
    },
    {
      type: "text",
      html: "<h4>Penjelasan singkat</h4><table><thead><tr><th>Potongan</th><th>Arti</th></tr></thead><tbody><tr><td><code>env::args().collect::&lt;Vec&lt;String&gt;&gt;()</code></td><td>Kumpulkan argumen program: <code>[nama_bin, mode, nilai]</code></td></tr><tr><td><code>if args.len() == 3 { ... } else { ... }</code></td><td><b><code>if</code> sebagai ekspresi</b> — kedua cabang menghasilkan tuple <code>(String, String)</code></td></tr><tr><td><code>read_line(&amp;mut mode)</code></td><td>Baca satu baris dari keyboard ke <code>String</code> yang bertipe <code>mut</code> (termasuk newline)</td></tr><tr><td><code>match raw.parse::&lt;f64&gt;()</code></td><td><code>parse</code> mengembalikan <code>Result</code>; kita tangani <code>Ok</code> <b>dan</b> <code>Err</code></td></tr><tr><td><code>eprintln!</code></td><td>Cetak ke <b>stderr</b> (jalur error), bukan stdout</td></tr><tr><td><code>{:.2}</code></td><td>Format angka desimal dengan 2 angka di belakang koma</td></tr><tr><td><code>match mode.as_str()</code></td><td><code>match</code> atas string; <code>_</code> = cabang default (mode tidak dikenal)</td></tr></tbody></table><h4>Cara menjalankan</h4>"
    },
    {
      type: "example",
      title: "Contoh — Cara menjalankan",
      lang: "bash",
      output: false,
      code: `cd konverter-suhu
cargo run -- c2f 100
cargo run -- f2c 212
cargo run            # mode interaktif (stdin)
cargo run -- c2f abc # menguji input salah`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">$ cargo run --quiet -- c2f 100
100.00 °C = 212.00 °F

$ cargo run --quiet -- f2c 212
212.00 °F = 100.00 °C

$ cargo run --quiet -- c2f abc
Error: 'abc' bukan angka yang valid.</pre>`
      ]
    },
    {
      type: "text",
      html: "<blockquote>Perhatikan <code>--</code> pada <code>cargo run -- c2f 100</code> — tanda itu memberi tahu Cargo bahwa argumen sesudahnya untuk <b>program kamu</b>, bukan untuk Cargo.</blockquote><h4>Output contoh</h4>"
    },
    {
      type: "text",
      html: "<h3>Proyek 2 — Guessing Game (Tebak Angka)</h3><h4>Menambah dependency <code>rand</code></h4><p>Program ini butuh angka acak, yang <b>tidak</b> disediakan standar Rust. Solusinya: crate <b>rand</b> dari ekosistem.</p>"
    },
    {
      type: "example",
      title: "Contoh — Menambah dependency rand",
      lang: "bash",
      output: false,
      code: `cd tebak-angka
cargo add rand`,
      explain: [
        "Atau tulis manual di <code>Cargo.toml</code>:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Menambah dependency rand",
      lang: "toml",
      output: false,
      code: `[dependencies]
rand = "0.9"`,
      explain: [
        "Lupa langkah ini? Compiler menuntutnya dengan jelas:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0433]: failed to resolve: use of undeclared crate or module `rand`\n --&gt; src/main.rs:2:19\n  |\n2 |     let rahasia = rand::random::&lt;u32&gt;() % 100 + 1;\n  |                   ^^^^ use of undeclared crate or module `rand`</pre>"
      ]
    },
    {
      type: "text",
      html: "<h4>Kode lengkap (<code>src/main.rs</code>)</h4>"
    },
    {
      type: "example",
      title: "Contoh — Kode lengkap (src/main.rs)",
      lang: "rust",
      output: false,
      code: `use std::cmp::Ordering;
use std::io::{self, Write};

fn main() {
    println!("=== Tebak Angka (1 - 100) ===");

    // Angka acak 1..=100: random() menghasilkan u32 tak terbatas, dibagi 100 lalu +1.
    let rahasia: u32 = rand::random::<u32>() % 100 + 1;
    let mut percobaan: u32 = 0;

    loop {
        print!("Tebakan: ");
        io::stdout().flush().expect("Gagal flush stdout");

        let mut input = String::new();
        io::stdin().read_line(&mut input).expect("Gagal membaca baris");

        // Baca -> ubah jadi angka. Gagal parse? Minta ulang tanpa menghitung percobaan.
        let tebakan: u32 = match input.trim().parse() {
            Ok(n) => n,
            Err(_) => {
                println!("Itu bukan angka. Coba lagi.");
                continue;
            }
        };

        if tebakan < 1 || tebakan > 100 {
            println!("Angkanya di antara 1 dan 100.");
            continue;
        }

        percobaan += 1;

        // Ordering: Less (terlalu kecil) / Greater (terlalu besar) / Equal (benar)
        match tebakan.cmp(&rahasia) {
            Ordering::Less => println!("Terlalu kecil!"),
            Ordering::Greater => println!("Terlalu besar!"),
            Ordering::Equal => {
                println!(
                    "Benar! Angkanya {} dan kamu menebaknya dalam {} kali.",
                    rahasia, percobaan
                );
                break; // keluar dari loop → program selesai
            }
        }
    }
}`
    },
    {
      type: "text",
      html: "<h4>Penjelasan singkat</h4><ul><li><b><code>rand::random::&lt;u32&gt;() % 100 + 1</code></b> — <code>random()</code> dulu tak terbatas; <code>% 100</code> membuatnya <code>0..99</code>; <code>+ 1</code> menjadi <code>1..=100</code>.</li><li><b><code>read_line</code></b> selalu mengisi <code>String</code> yang <b>mut</b> — ia menambah isi, bukan mengganti.</li><li><b><code>trim()</code></b> membuang newline/ruang dari keyboard sebelum <code>parse()</code>.</li><li><b><code>match</code> pada <code>parse()</code></b> — <code>Ok(n)</code> berarti berhasil jadi angka, <code>Err(_)</code> berarti bukan angka; <code>continue</code> memutar <code>loop</code> lagi.</li><li><b><code>match tebakan.cmp(&amp;rahasia)</code></b> — <code>cmp</code> membandingkan dua angka dan menghasilkan salah satu dari tiga varian <code>Ordering</code>.</li><li><b><code>expect(...)</code></b> — kalau <code>read_line</code> gagal (jarang), program berhenti dengan pesan yang jelas, bukan diam misterius.</li></ul><h4>Cara menjalankan</h4>"
    },
    {
      type: "example",
      title: "Contoh — Cara menjalankan",
      lang: "bash",
      output: false,
      code: `cd tebak-angka
cargo run`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">$ cargo run --quiet
=== Tebak Angka (1 - 100) ===
Tebakan: 50
Terlalu besar!
Tebakan: 25
Terlalu kecil!
Tebakan: 30
Terlalu kecil!
Tebakan: abc
Itu bukan angka. Coba lagi.
Tebakan: 37
Benar! Angkanya 37 dan kamu menebaknya dalam 4 kali.</pre>`
      ]
    },
    {
      type: "text",
      html: "<h4>Output contoh</h4>"
    },
    {
      type: "text",
      html: "<h3>Checklist: kamu sudah menyelesaikan Fase 1! 🎉</h3><ul><li>[ ] Rust terpasang lewat <code>rustup</code>, <code>rustc</code>/<code>cargo</code> terverifikasi.</li><li>[ ] Paham peran <code>rustc</code> vs <code>cargo</code> dan siklus <code>check</code> → <code>run</code> → <code>fmt</code>/<code>clippy</code>.</li><li>[ ] Paham <code>let</code> vs <code>let mut</code>, shadowing, tipe skalar, tuple, array, ekspresi vs pernyataan.</li><li>[ ] Bisa menulis fungsi, <code>if</code> sebagai nilai, <code>loop</code>/<code>while</code>/<code>for</code>, <code>break</code>/<code>continue</code> berlabel.</li><li>[ ] Proyek <b>konverter suhu</b> jalan (argumen + stdin + penanganan error parse).</li><li>[ ] Proyek <b>guessing game</b> jalan (dependency <code>rand</code>, loop, <code>match</code> Ordering).</li></ul><p>Fase 1 selesai — kamu sudah bisa menulis program CLI Rust yang utuh. Selanjutnya: <b>Fase 2, jantung bahasa Rust — ownership.</b></p>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li><b>Lupa <code>--</code></b> saat <code>cargo run c2f 100</code> — Cargo menelan argumennya sendiri. Selalu tulis <code>cargo run -- c2f 100</code>.</li><li><b>Lupa menambah <code>rand</code></b> ke <code>Cargo.toml</code> → error <b>E0433</b> <code>use of undeclared crate or module</code>.</li><li><b><code>unwrap()</code>/langsung pakai</b> hasil <code>parse()</code> — input \"abc\" membuat program panic. Tangani <code>Err</code> dengan <code>match</code> (atau <code>unwrap_or</code>).</li><li><b>Lupa <code>trim()</code></b> sebelum <code>parse()</code> — newline dari keyboard ikut terbaca dan parse gagal.</li><li><b>Lupa <code>io::stdout().flush()</code></b> setelah <code>print!</code> tanpa newline — prompt \"Tebakan: \" tertahan di buffer dan tidak muncul sebelum input dibaca.</li><li><b><code>args[1]</code> tanpa cek panjang</b> — program langsung panic (<code>index out of bounds</code>) bila argumen kurang. Selalu cek <code>args.len()</code> dulu.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>Konverter Reamur:</b> tambahkan mode <code>c2r</code> (<code>°R = °C × 4/5</code>) ke program konverter suhu, termasuk cabang error untuk mode asing.</li><li><b>Batas percobaan:</b> ubah guessing game agar maksimal <b>7 kali</b> tebakan; kalau habis, cetak \"Kalah! Jawabannya: &lt;angka&gt;\" lalu keluar dari loop.</li><li><b>Anti-panic:</b> ganti seluruh <code>expect</code> pada input dengan penanganan <code>Err</code> yang ramah (cetak pesan + keluar), lalu uji dengan menutup stdin (<code>cargo run &lt; /dev/null</code>) dan pastikan program tidak panik.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>argumen CLI</b>",
          "Nilai yang kamu tulis setelah nama program, mis. <code>c2f 100</code>."
        ],
        [
          "<b>stdin</b>",
          "Jalur input standar (keyboard), dibaca dengan <code>read_line</code>."
        ],
        [
          "<b><code>Result&lt;T, E&gt;</code></b>",
          "Tipe \"berhasil <code>Ok(T)</code> atau gagal <code>Err(E)</code>\" — dasar penanganan error Rust."
        ],
        [
          "<b><code>parse()</code></b>",
          "Mengubah <code>String</code>/<code>&amp;str</code> menjadi tipe lain, menghasilkan <code>Result</code>."
        ],
        [
          "<b>crate</b>",
          "Paket pustaka siap pakai dari ekosistem Rust (mis. <code>rand</code>)."
        ],
        [
          "<b>dependency</b>",
          "Pustaka yang dinyatakan di <code>[dependencies]</code> <code>Cargo.toml</code>."
        ],
        [
          "<b><code>Ordering</code></b>",
          "Enum hasil perbandingan: <code>Less</code>, <code>Greater</code>, <code>Equal</code>."
        ],
        [
          "<b><code>expect</code></b>",
          "<code>unwrap</code> + pesan kustom: berhenti dengan pesan bila <code>Result</code> adalah <code>Err</code>."
        ]
      ]
    }
  ],
  recap: [
    "<code>cargo new</code> membuat proyek; <code>cargo run -- &lt;arg&gt;</code> menjalankan dengan argumen program.",
    "Input program CLI punya dua jalur: <b>argumen</b> (<code>std::env::args</code>) dan <b>stdin</b> (<code>io::stdin().read_line</code>).",
    "<code>parse::&lt;T&gt;()</code> menghasilkan <code>Result&lt;T, E&gt;</code> → tangani <code>Ok</code> dan <code>Err</code> dengan <code>match</code>.",
    "Dependency eksternal ditambahkan lewat <code>cargo add rand</code> / <code>[dependencies]</code> di <code>Cargo.toml</code>.",
    "Perbandingan memakai <code>cmp()</code> → <code>Ordering::Less | Greater | Equal</code>, dinikmati lewat <code>match</code>.",
    "Dua program Fase 1 kini jalan: <b>konverter suhu</b> dan <b>guessing game</b> — fondasi untuk proyek-proyek berikutnya."
  ]
});
