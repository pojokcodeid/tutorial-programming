/* ============================================================
   Pelajaran Fase 3 — Error Handling
   Sumber: materi/rust/10-error-handling.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "error-handling",
  title: "Error Handling",
  chapter: "Fase 3 — Data & Error Handling",
  duration: "25 menit",
  intro: [
    "Rust <b>tidak punya <code>try/catch</code></b>. Kalau ada yang salah, kamu harus memilih jalurnya sendiri sejak menulis kode:",
    "Keluaran:"
  ],
  objectives: [
    "Menjelaskan filosofi Rust: <b>tanpa exception</b>, ada error <i>unrecoverable</i> (<code>panic!</code>) dan <i>recoverable</i> (<code>Result</code>).",
    "Memakai <code>unwrap()</code> / <code>expect()</code> dengan sadar kapan itu wajar dan kapan itu jebakan.",
    "Membaca <code>Err</code> dengan <code>match</code>, dan memakai operator <code>?</code> untuk meneruskan error lebih awal.",
    "Menulis <code>main</code> yang mengembalikan <code>Result&lt;(), Box&lt;dyn Error&gt;&gt;</code>.",
    "Memakai <code>unwrap_or</code>, <code>unwrap_or_else</code>, <code>map</code>, dan <code>map_err</code>.",
    "Mendefinisikan enum error sendiri plus <code>impl From&lt;io::Error&gt;</code> agar <code>?</code> bekerja otomatis."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 8 (<code>Result&lt;T, E&gt;</code>), Pelajaran 9 (<code>match</code>, <code>if let</code>)</p>"
    },
    {
      type: "text",
      html: "<h3>Dua jenis kesalahan, bukan exception</h3><table><thead><tr><th></th><th><b>Unrecoverable</b></th><th><b>Recoverable</b></th></tr></thead><tbody><tr><td>Arti</td><td>Program tidak layak lanjut</td><td>Program masih bisa mencoba jalan terus</td></tr><tr><td>Alat</td><td><code>panic!</code></td><td><code>Result&lt;T, E&gt;</code></td></tr><tr><td>Contoh</td><td>Bug programmer, indeks di luar jangkauan</td><td>File hilang, input salah, jaringan putus</td></tr><tr><td>Setelahnya</td><td>Proses berhenti</td><td>Kamu yang memutuskan: coba lagi, ganti nilai, atau teruskan</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Unrecoverable: <code>panic!</code></h3>"
    },
    {
      type: "example",
      title: "Contoh — Unrecoverable: panic!",
      lang: "rust",
      output: false,
      code: `fn main() {
    let nilai: Option<i32> = None;
    println!("sebelum panic");
    let _ = nilai.unwrap(); // "berikan isinya, kalau tidak ada — berhenti"
    println!("baris ini tidak pernah tercetak");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">sebelum panic\nthread 'main' panicked at src/main.rs:5:13:\ncalled `Option::unwrap()` on a `None` value\nnote: run with `RUST_BACKTRACE=1` environment variable to display a backtrace</pre>",
        "<b>Kapan <code>panic!</code> wajar:</b> kondisi yang mustahil terjadi kalau kode benar — misalnya indeks hasil iterasi sendiri yang dijamin ada, atau pelanggaran asumsi internal program. Untuk masalah yang bisa datang dari dunia luar (file, input user, jaringan), jangan panic — pakai <code>Result</code>.",
        "Tips praktis:"
      ]
    },
    {
      type: "text",
      html: "<ul><li><code>unwrap()</code> = \"percaya buta\". <code>expect(\"pesan\")</code> = sama, tapi pesan panic jelas: <code>read_to_string(\"config.txt\").expect(\"config.txt harus ada\")</code> menghasilkan <code>config.txt harus ada: Os { code: 2, kind: NotFound, message: \"No such file or directory\" }</code>.</li><li>Set <code>RUST_BACKTRACE=1</code> saat menjalankan supaya panic menampilkan jejak pemanggilan (di mana ia bermula): ``<code>bash RUST_BACKTRACE=1 cargo run </code>``</li><li>Di <code>Cargo.toml</code> kamu bisa mematikan mekanisme <i>unwind</i> (penggulungan tumpukan) saat panic: ``<code>toml [profile.release] panic = \"abort\" </code>`<code> Konsekuensinya: proses langsung mati, binary lebih kecil, tapi tidak ada </code>Drop` yang sempat membersihkan memori — umum untuk firmware atau binary yang memang selalu dipakai sampai selesai.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Recoverable: <code>Result&lt;T, E&gt;</code></h3><p><code>Result</code> punya dua varian: <code>Ok(isi)</code> dan <code>Err(keterangan)</code>. Kamu <b>wajib</b> memutuskan apa yang dilakukan pada <code>Err</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Recoverable: Result<T, E>",
      lang: "rust",
      output: false,
      code: `use std::fs;

fn baca() -> Result<String, std::io::Error> {
    fs::read_to_string("data.txt")
}

fn main() {
    match baca() {
        Ok(isi) => println!("berhasil: {} byte", isi.len()),
        Err(e) => println!("gagal: {e}"),
    }
}`,
      explain: [
        "Keluaran (file <code>data.txt</code> tidak ada):",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">gagal: No such file or directory (os error 2)</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3>Operator <code>?</code>: teruskan error, jangan ulangi</h3><p>Rantai <code>match { Ok ... Err ... }</code> cepat berisik. Operator <code>?</code> meringkasnya: <b>kalau <code>Ok</code>, nilai diteruskan; kalau <code>Err</code>, fungsi langsung mengembalikan <code>Err</code> itu sekarang juga.</b></p>"
    },
    {
      type: "example",
      title: "Contoh — Operator ?: teruskan error, jangan ulangi",
      lang: "rust",
      output: false,
      code: `use std::fs;

fn baca_angka(path: &str) -> Result<i32, Box<dyn std::error::Error>> {
    let isi = fs::read_to_string(path)?;   // gagal? return Err dari sini
    let angka: i32 = isi.trim().parse()?;  // gagal? return Err juga
    Ok(angka)
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let angka = baca_angka("angka.txt")?;
    println!("angka: {angka}");
    Ok(())
}`,
      explain: [
        "Bila file <code>angka.txt</code> berisi <code>42</code>, keluarannya <code>angka: 42</code>. Bila filenya hilang:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">Error: Os { code: 2, kind: NotFound, message: \"No such file or directory\" }</pre>",
        "Dua detail penting:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0277]: `?` couldn't convert the error to `Kegagalan`\n  --&gt; src/main.rs:11:30\n   |\n11 |     let isi = fs::read_to_string(path)?;\n   |                              ^^^^^^^^^^ the trait `From&lt;io::Error&gt;` is not implemented for `Kegagalan`</pre>"
      ]
    },
    {
      type: "text",
      html: "<ul><li><code>main</code> mengembalikan <code>Result&lt;(), Box&lt;dyn Error&gt;&gt;</code>. <code>Box&lt;dyn Error&gt;</code> = \"kotak yang menampung error apa pun\". <code>main</code> selesai dengan <code>Ok(())</code>.</li><li><code>?</code> tidak sembarangan: ia <b>mengkonversi tipe error</b> lewat trait <code>From</code> (bagian dari mekanisme <code>Try</code> di Rust). <code>io::Error</code> dan <code>ParseIntError</code> otomatis bisa masuk ke <code>Box&lt;dyn Error&gt;</code> karena std sudah menyediakan konversinya. Untuk error buatanmu sendiri, konversinya harus kamu tulis — lihat bagian berikut.</li></ul><p>Kalau <code>From</code> tidak ada, kamu dapat pesan ini:</p>"
    },
    {
      type: "text",
      html: "<h3>Helper: <code>unwrap_or</code>, <code>map</code>, <code>map_err</code></h3><p>Kadang kamu tidak ingin <code>match</code> penuh, hanya ingin \"pakai nilai cadangan\" atau \"rapikan errornya\".</p>"
    },
    {
      type: "example",
      title: "Contoh — Helper: unwrap_or, map, map_err",
      lang: "rust",
      output: false,
      code: `fn main() {
    let mungkin: Option<i32> = None;
    println!("{}", mungkin.unwrap_or(0)); // 0 — nilai cadangan langsung

    let biaya = mungkin.unwrap_or_else(|| { // cadangan yang dihitung saat dibutuhkan
        println!("menghitung ulang...");
        1000
    });
    println!("{biaya}");

    let teks = Some("42");
    let angka: Option<i32> = teks.map(|s| s.parse::<i32>().unwrap_or(0));
    println!("{angka:?}"); // Some(42) — isi diproses, None tetap None

    let hasil: Result<i32, String> = "abc".parse::<i32>().map_err(|e| e.to_string());
    println!("{hasil:?}"); // Err("invalid digit found in string") — error dirapikan
}`,
      explain: [
        "Keluaran:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">0
menghitung ulang...
1000
Some(42)
Err("invalid digit found in string")</pre>`
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Fungsi</th><th>Untuk</th><th>Sikap terhadap kegagalan</th></tr></thead><tbody><tr><td><code>unwrap_or(x)</code></td><td><code>Option</code>/<code>Result</code></td><td>pakai <code>x</code> saat kosong/gagal</td></tr><tr><td><code>unwrap_or_else(f)</code></td><td><code>Option</code>/<code>Result</code></td><td>hitung cadangan lewat closure saat kosong/gagal</td></tr><tr><td><code>map(f)</code></td><td><code>Option</code>/<code>Result</code></td><td>proses isi saat ada; <code>None</code>/<code>Err</code> diteruskan</td></tr><tr><td><code>map_err(f)</code></td><td><code>Result</code></td><td>ubah <b>errornya</b>; <code>Ok</code> diteruskan</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Error enum sendiri + <code>impl From</code></h3><p>Untuk aplikasi nyata, definisikan tipe error milikmu sendiri agar <code>?</code> tetap bekerja dan user mendapat pesan yang rapi.</p>"
    },
    {
      type: "example",
      title: "Contoh — Error enum sendiri + impl From",
      lang: "rust",
      output: false,
      code: `use std::fmt;
use std::fs;
use std::io;

#[derive(Debug)]
enum Kegagalan {
    File(io::Error),
    Angka(std::num::ParseIntError),
}

impl fmt::Display for Kegagalan {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Kegagalan::File(e) => write!(f, "gagal baca file: {e}"),
            Kegagalan::Angka(e) => write!(f, "gagal parse angka: {e}"),
        }
    }
}

impl std::error::Error for Kegagalan {} // syarat agar masuk Box<dyn Error>

impl From<io::Error> for Kegagalan {
    fn from(e: io::Error) -> Self { Kegagalan::File(e) }
}

impl From<std::num::ParseIntError> for Kegagalan {
    fn from(e: std::num::ParseIntError) -> Self { Kegagalan::Angka(e) }
}

fn baca_angka(path: &str) -> Result<i32, Kegagalan> {
    let isi = fs::read_to_string(path)?;    // io::Error → Kegagalan, otomatis
    let angka: i32 = isi.trim().parse()?;   // ParseIntError → Kegagalan, otomatis
    Ok(angka)
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let angka = baca_angka("angka.txt")?;
    println!("{angka}");
    Ok(())
}`,
      explain: [
        "Alur singkatnya: <code>?</code> melihat tipe error tujuan (<code>Kegagalan</code>), mencari <code>impl From&lt;tipe_asli&gt; for Kegagalan</code>, lalu memanggilnya. Dua <code>impl From</code> di atas membuat kedua langkah <code>?</code> di <code>baca_angka</code> bekerja tanpa konversi manual."
      ]
    },
    {
      type: "text",
      html: "<h3>Panduan: kapan <code>panic</code>, kapan ditangani</h3><table><thead><tr><th>Situasi</th><th>Pilihan</th><th>Contoh</th></tr></thead><tbody><tr><td>Bug programmer / asumsi internal program salah</td><td><code>panic!</code> / <code>unwrap</code></td><td>indeks hasil iterasi yang dijamin ada</td></tr><tr><td>Masalah dari dunia luar (file, input, jaringan)</td><td><code>Result</code> + <code>?</code></td><td>baca config, koneksi database</td></tr><tr><td>Menulis <b>library</b></td><td>hampir selalu <code>Result</code></td><td>jangan mematikan program orang lain</td></tr><tr><td>Menulis <b>CLI</b></td><td>tangani lalu keluar jelas</td><td><code>eprintln!</code> + <code>process::exit(1)</code></td></tr><tr><td>Sudah di ujung program, tidak ada yang bisa dilakukan</td><td><code>expect</code> dengan pesan jelas</td><td>file wajib ada agar program berguna</td></tr></tbody></table>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li><code>unwrap()</code> di mana-mana — begitu <code>None</code>/<code>Err</code> muncul program mati mendadak tanpa pesan yang membantu.</li><li>Pakai <code>?</code> di <code>fn main()</code> yang tidak mengembalikan <code>Result</code> — error <b>E0277</b>: <i>the <code>?</code> operator can only be used in a function that returns <code>Result</code> or <code>Option</code></i>.</li><li>Menulis <code>?</code> untuk error tipe sendiri tanpa <code>impl From</code> — E0277: <i>the trait <code>From&lt;...&gt;</code> is not implemented for ...</i>.</li><li>Memakai <code>panic!</code> untuk masalah rutin produksi (file tidak ada, input kosong) — gunakan <code>Result</code>.</li><li>Menelan error diam-diam (<code>let _ = hasil;</code> atau <code>Err(_) =&gt; {}</code>) — bug jadi hilang tanpa jejak.</li><li>Mencetak <code>{:?}</code> (Debug) ke user; untuk pesan manusia gunakan <code>{e}</code> yang memakai <code>Display</code>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>(± 10 menit)</b> Tulis <code>fn bagi(a: i32, b: i32) -&gt; Result&lt;i32, String&gt;</code> yang mengembalikan <code>Err(\"pembagian dengan nol\")</code> saat <code>b == 0</code>. Panggil dari <code>fn main() -&gt; Result&lt;(), Box&lt;dyn std::error::Error&gt;&gt;</code> memakai <code>?</code> untuk <code>b = 2</code> dan tangani <code>b = 0</code> dengan <code>match</code>.</li><li><b>(± 8 menit)</b> Ambil program latihan 1, lalu tulis versi kedua yang memakai <code>.expect(\"pembagian harus valid\")</code>. Jalankan kedua versi untuk <code>b = 0</code>, bandingkan pesannya, dan tulis 2 kalimat: kapan <code>expect</code> wajar dan kapan <code>?</code> wajar.</li><li><b>(± 7 menit)</b> Buat enum <code>Kegagalan { File(std::io::Error), Angka(std::num::ParseIntError) }</code> plus <code>impl From</code> untuk keduanya, lalu tulis fungsi <code>baca_angka(path) -&gt; Result&lt;i32, Kegagalan&gt;</code> yang memakai <code>?</code> dua kali.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b><code>panic!</code></b>",
          "Menghentikan program saat kesalahan tak bisa diteruskan."
        ],
        [
          "<b>Unrecoverable</b>",
          "Kesalahan yang membuat program tidak layak lanjut."
        ],
        [
          "<b>Recoverable</b>",
          "Kesalahan yang masih bisa ditangani program."
        ],
        [
          "<b><code>Result&lt;T, E&gt;</code></b>",
          "Enum <code>Ok(T)</code>/<code>Err(E)</code>; dasar penanganan error Rust."
        ],
        [
          "<b>Operator <code>?</code></b>",
          "Meneruskan <code>Err</code> lebih awal dari fungsi sekarang."
        ],
        [
          "<b><code>From</code></b>",
          "Trait konversi yang membuat <code>?</code> bisa mengubah tipe error."
        ],
        [
          "<b><code>Box&lt;dyn Error&gt;</code></b>",
          "Penampung error bertipe apa pun, sering dipakai di <code>main</code>."
        ],
        [
          "<b><code>unwrap</code> / <code>expect</code></b>",
          "Mengambil isi <code>Ok</code>/<code>Some</code>, panik bila kosong."
        ],
        [
          "<b>Backtrace</b>",
          "Jejak pemanggilan yang menunjukkan asal panic."
        ]
      ]
    }
  ],
  recap: [
    "Rust tanpa exception: pilih <b><code>panic!</code></b> (tak bisa diteruskan) atau <b><code>Result</code></b> (bisa ditangani).",
    "<code>unwrap()</code> percaya buta; <code>expect(\"pesan\")</code> memberi konteks; <code>RUST_BACKTRACE=1</code> menampilkan jejak.",
    "<code>panic = \"abort\"</code> di profil release mematikan proses langsung tanpa <i>unwind</i>.",
    "<code>?</code> meneruskan <code>Err</code> lebih awal dan mengkonversi tipe error via <b><code>From</code></b> (mekanisme <code>Try</code>).",
    "<code>main</code> boleh <code>fn main() -&gt; Result&lt;(), Box&lt;dyn Error&gt;&gt;</code> — praktis untuk program kecil.",
    "<code>unwrap_or</code>/<code>unwrap_or_else</code> memberi cadangan, <code>map</code> mengolah isi, <code>map_err</code> mengolah error.",
    "Error enum sendiri + <code>impl From</code> = <code>?</code> tetap jalan dan pesan tetap rapi."
  ]
});
