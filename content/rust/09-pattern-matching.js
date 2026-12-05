/* ============================================================
   Pelajaran Fase 3 — Pattern Matching
   Sumber: materi/rust/09-pattern-matching.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "pattern-matching",
  title: "Pattern Matching",
  chapter: "Fase 3 — Data & Error Handling",
  duration: "25 menit",
  intro: [
    "Di bahasa lain, <code>switch</code> bisa jalan terus dengan case yang lupa ditutup — bug sunyi yang baru ketahuan di produksi. Rust memaksa <b>semua kemungkinan tertutup</b>. Kalau ada satu yang bolong, compiler bilang:",
    "Inilah alasan enum di Pelajaran 8 begitu berguna: varian ber-payload bisa dibongkar di dalam pola."
  ],
  objectives: [
    "Menulis <code>match</code> yang ekshaustif dan membaca error <b>E0004</b> sebagai panduan, bukan rem merepotkan.",
    "Memakai binding variabel, klausa alternatif <code>|</code>, range <code>1..=5</code>, wildcard <code>_</code>, dan <code>..</code> dalam pola.",
    "Mendekonstruksi tuple, struct, dan enum ber-payload di dalam <code>match</code>.",
    "Menambahkan guard <code>if</code> dan memanfaatkan <code>match</code> sebagai <b>ekspresi</b> yang menghasilkan nilai.",
    "Memakai <code>if let</code>, <code>if let ... else</code>, <code>while let</code>, dan <code>let else</code> untuk kasus yang cuma satu.",
    "Memodelkan state machine sederhana (misal status misi permainan) dengan enum + <code>match</code>."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 8 (struct, enum, <code>Option&lt;T&gt;</code>), Pelajaran 3 (fungsi &amp; kontrol alur)</p>"
    },
    {
      type: "text",
      html: "<h3><code>match</code>: switch yang tidak boleh lupa case</h3>"
    },
    {
      type: "example",
      title: "Contoh — match: switch yang tidak boleh lupa case",
      lang: "rust",
      output: false,
      code: `fn main() {
    let nilai: Option<i32> = Some(3);
    match nilai {
        Some(n) => println!("dapet {n}"),
    }
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0004]: non-exhaustive patterns: `None` not covered\n --&gt; src/main.rs:3:11\n  |\n3 |     match nilai {\n  |           ^^^^^ pattern `None` not covered\n  |\nnote: the matched value is of type `Option&lt;i32&gt;`</pre>",
        "Pesannya jelas: tipe <code>Option</code> punya dua varian, kamu baru menutup <code>Some</code>. Tambahkan <code>None</code> — selesai. <b>E0004 bukan bug, itu proteksi.</b>"
      ]
    },
    {
      type: "text",
      html: "<h4>Bentuk dasar</h4>"
    },
    {
      type: "example",
      title: "Contoh — Bentuk dasar",
      lang: "rust",
      output: false,
      code: `fn main() {
    let angka = 7;
    let kategori = match angka {
        1..=5 => "kecil",     // range inklusif
        6..=10 => "sedang",
        _ => "besar",         // wildcard: sisa semua kemungkinan
    };
    println!("{angka} termasuk {kategori}");
}
// Keluaran: 7 termasuk sedang`,
      explain: [
        "Bagian kiri <code>=&gt;</code> disebut <b>pola</b> (<i>pattern</i>), bagian kanan hasilnya. Yang di-<i>match</i> (disini <code>angka</code>) disebut <i>scrutinee</i>."
      ]
    },
    {
      type: "text",
      html: "<h4>Binding, klausa alternatif <code>|</code>, dan <code>_</code></h4>"
    },
    {
      type: "example",
      title: "Contoh — Binding, klausa alternatif |, dan _",
      lang: "rust",
      output: false,
      code: `fn main() {
    let huruf = 'b';
    match huruf {
        'a' | 'e' | 'i' | 'o' | 'u' => println!("{huruf} adalah vokal"),
        'b' | 'c' | 'd' | 'f' | 'g' => println!("{huruf} adalah konsonan awal"),
        lain => println!("{huruf} termasuk kategori lain: {lain}"),
    }
}
// Keluaran: b adalah konsonan awal`
    },
    {
      type: "text",
      html: "<ul><li><code>|</code> = klausa alternatif (\"ini <b>atau</b> itu\").</li><li><code>lain</code> = <b>binding</b>: menangkap nilai yang cocok supaya bisa dipakai di kanan; <code>_</code> kebalikannya — <b>tidak</b> menangkap nilai apa pun dan tidak memindah.</li></ul><h4>Pola pada tuple dan struct</h4><p>Untuk tuple, polanya mengikuti bentuknya: <code>match titik { (0, 0) =&gt; ..., (x, 0) =&gt; ..., (x, y) =&gt; ... }</code>. Untuk struct:</p>"
    },
    {
      type: "example",
      title: "Contoh — Pola pada tuple dan struct",
      lang: "rust",
      output: false,
      code: "#[derive(Debug)]\nstruct Titik { x: i32, y: i32 }\n\nfn main() {\n    let t = Titik { x: 0, y: 7 };\n    match t {\n        Titik { x: 0, y: 0 } => println!(\"asal\"),\n        Titik { x: 0, y } => println!(\"di sumbu Y: {y}\"),\n        Titik { x, .. } => println!(\"x = {x}\"), // `..` menutupi sisa field\n    }\n}\n// Keluaran: di sumbu Y: 7"
    },
    {
      type: "text",
      html: "<h4>Guard: pola + syarat <code>if</code></h4>"
    },
    {
      type: "example",
      title: "Contoh — Guard: pola + syarat if",
      lang: "rust",
      output: false,
      code: `fn main() {
    let nilai = 85;
    let grade = match nilai {
        n if n >= 90 => "A",
        n if n >= 80 => "B",
        n if n >= 70 => "C",
        _ => "D",
    };
    println!("Nilai {nilai} dapat grade {grade}");
}
// Keluaran: Nilai 85 dapat grade B`,
      explain: [
        "Pola <code>n</code> menangkap dulu nilainya, baru <code>if n &gt;= 80</code> menyaring. Guard dievaluasi <b>setelah</b> pola cocok."
      ]
    },
    {
      type: "text",
      html: "<h3>Menangkap payload enum</h3>"
    },
    {
      type: "example",
      title: "Contoh — Menangkap payload enum",
      lang: "rust",
      output: false,
      code: `#[derive(Debug)]
enum Perintah { Pindah { x: i32, y: i32 }, Tulis(String), Berhenti }

fn main() {
    let perintah = Perintah::Tulis(String::from("halo"));
    match perintah {
        Perintah::Pindah { x, y } => println!("pindah ke ({x}, {y})"),
        Perintah::Tulis(teks) => println!("tulis: {teks}"),
        Perintah::Berhenti => println!("berhenti"),
    }
}
// Keluaran: tulis: halo`,
      explain: [
        "Karena <code>Perintah</code> punya tiga varian, pola harus menutup ketiganya — persis seperti error E0004 tadi."
      ]
    },
    {
      type: "text",
      html: "<h3><code>match</code> adalah ekspresi</h3><p><code>match</code> menghasilkan <b>nilai</b>, bukan cuma perintah. Karena itu ia sering menggantikan rantai <code>if/else</code> panjang:</p>"
    },
    {
      type: "example",
      title: "Contoh — match adalah ekspresi",
      lang: "rust",
      output: false,
      code: `fn main() {
    let nilai = 85;
    let huruf = match nilai {
        90..=100 => 'A',
        80..=89 => 'B',
        70..=79 => 'C',
        _ => 'D',
    };
    println!("Nilai {nilai} → huruf {huruf}");
}
// Keluaran: Nilai 85 → huruf B`,
      explain: [
        "Semua lengan <code>match</code> dalam satu ekspresi <b>wajib menghasilkan tipe yang sama</b>. Kalau beda:"
      ]
    },
    {
      type: "example",
      title: "Contoh — match adalah ekspresi",
      lang: "rust",
      output: false,
      code: `fn main() {
    let ada = true;
    let angka = match ada {
        true => 1,
        false => "satu",
    };
    println!("{angka}");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0308]: mismatched types\n --&gt; src/main.rs:5:18\n  |\n5 |         false =&gt; \"satu\",\n  |                  ^^^^^^ expected `i32`, found `&amp;str`</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3>Ringkas: <code>if let</code>, <code>while let</code>, <code>let else</code></h3><p>Kadang kamu cuma peduli <b>satu</b> pola. Menulis <code>match</code> penuh untuk itu terasa berisik — makanya ada sintaks pendek.</p>"
    },
    {
      type: "example",
      title: "Contoh — Ringkas: if let, while let, let else",
      lang: "rust",
      output: false,
      code: `fn main() {
    let hasil: Option<i32> = Some(42);

    // if let: satu pola saja, plus blok else opsional
    if let Some(n) = hasil {
        println!("nilai: {n}");
    } else {
        println!("tidak ada nilai");
    }
}
// Keluaran: nilai: 42`
    },
    {
      type: "example",
      title: "Contoh — Ringkas: if let, while let, let else",
      lang: "rust",
      output: false,
      code: "fn main() {\n    let mut tumpukan = vec![1, 2, 3];\n    // while let: selama pola masih cocok, terus loop\n    while let Some(angka) = tumpukan.pop() {\n        println!(\"{angka}\"); // 3, 2, 1 per baris — `vec!` dibahas di Pelajaran 13\n    }\n}"
    },
    {
      type: "example",
      title: "Contoh — Ringkas: if let, while let, let else",
      lang: "rust",
      output: false,
      code: `fn gandakan(hasil: Option<i32>) -> i32 {
    // let else: kalau pola TIDAK cocok, langsung keluar dari fungsi
    let Some(n) = hasil else {
        return 0; // blok else wajib "berhenti": return / panic / exit
    };
    n * 2
}

fn main() {
    println!("{}", gandakan(Some(21))); // 42
    println!("{}", gandakan(None));     // 0
}`,
      explain: [
        "Pilihannya: <b>banyak kasus → <code>match</code></b>, <b>satu kasus → <code>if let</code></b>, <b>progresif → <code>while let</code></b>, <b>tak ada nilai → <code>let else</code></b>."
      ]
    },
    {
      type: "text",
      html: "<h3>Contoh: state machine status misi</h3><p>Permainan punya status yang berpindah secara sah: enum memodelkan statusnya, <code>match</code> memodelkan aturan perpindahannya — dan compiler menjamin tidak ada status yang terlupa.</p>"
    },
    {
      type: "example",
      title: "Contoh — Contoh: state machine status misi",
      lang: "rust",
      output: false,
      code: `#[derive(Debug)]
enum StatusMisi {
    Antre,
    Berjalan(u8),   // persen progres
    Selesai,
    Gagal(String),  // alasan
}

fn maju(status: StatusMisi) -> StatusMisi {
    match status {
        StatusMisi::Antre => StatusMisi::Berjalan(10),
        StatusMisi::Berjalan(p) if p >= 100 => StatusMisi::Selesai,
        StatusMisi::Berjalan(p) => StatusMisi::Berjalan(p + 30),
        StatusMisi::Selesai => StatusMisi::Selesai,
        StatusMisi::Gagal(alasan) => StatusMisi::Gagal(alasan),
    }
}

fn main() {
    let mut status = StatusMisi::Antre;
    for _ in 0..5 {
        println!("{status:?}");
        status = maju(status);
    }
    println!("{status:?}");
}`,
      explain: [
        "Keluaran:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">Antre
Berjalan(10)
Berjalan(40)
Berjalan(70)
Berjalan(100)
Selesai</pre>`,
        "Perhatikan urutan lengan: guard <code>p &gt;= 100</code> diletakkan <b>sebelum</b> <code>Berjalan(p)</code> biasa, supaya progres 100% tidak tertangkap lebih dulu."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Panik secara mental saat melihat <b>E0004</b> — padahal itu compiler sedang mengingatkan kasus yang belum kamu tutup; tambahkan polanya.</li><li>Menaruh <code>_</code> (atau pola paling longgar) di <b>urutan pertama</b> — lengan setelahnya jadi tak terjangkau dan tidak pernah dieksekusi (muncul <i>warning: unreachable pattern</i>).</li><li>Mengira <code>match</code> hanya untuk perintah — ia ekspresi; kalau tipenya beda antar lengan, muncul <b>E0308: mismatched types</b>.</li><li>Memakai <code>if let</code> untuk banyak kasus — ringkas memang, tapi kamu kehilangan proteksi ekshaustif yang jadi alasan <code>match</code> ada.</li><li>Menangkap payload lalu memakai variabelnya setelah ikut dipindah (E0382), atau mengandalkan <code>_</code> padahal butuh nilainya (<code>_</code> tidak mengikat apa pun).</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>(± 8 menit)</b> Buat fungsi <code>fn kategori(nilai: u32) -&gt; &amp;'static str</code> yang memakai <code>match</code> + range: <code>90..=100</code> → <code>\"luar biasa\"</code>, <code>70..=89</code> → <code>\"baik\"</code>, selain itu <code>\"perlu latihan\"</code> (pakai <code>_</code>). Panggil untuk 3 nilai berbeda.</li><li><b>(± 10 menit)</b> Buat enum <code>StatusKirim { Menunggu, DalamPerjalanan(u8), Sampai, Gagal(String) }</code> dan fungsi <code>fn laporkan(s: &amp;StatusKirim)</code> yang mencetak deskripsi tiap status, <b>termasuk</b> guard untuk menandai <code>DalamPerjalanan(100)</code> sebagai <code>\"hampir sampai\"</code>.</li><li><b>(± 7 menit)</b> Ambil fungsi <code>kategori</code> di soal 1, lalu tulis versi kedua memakai <code>if let</code> yang hanya menangani kasus <code>Some</code> dari <code>Option&lt;u32&gt;</code> — misal <code>fn kategori_opt(v: Option&lt;u32&gt;)</code> yang mencetak hanya saat ada nilai. Bandingkan mana yang lebih jelas dan jelaskan dalam 2 kalimat.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Pattern (pola)</b>",
          "Ekspresi yang mendeskripsikan bentuk nilai yang dicocokkan."
        ],
        [
          "<b><code>match</code></b>",
          "Ekspresi Rust yang mencocokkan nilai ke banyak pola, wajib ekshaustif."
        ],
        [
          "<b>Ekshaustif</b>",
          "Semua kemungkinan pada tipe sudah tertutup oleh pola."
        ],
        [
          "<b>Arm / klausa</b>",
          "Satu baris <code>pola =&gt; hasil</code> di dalam <code>match</code>."
        ],
        [
          "<b>Binding</b>",
          "Variabel yang menangkap nilai dari pola yang cocok."
        ],
        [
          "<b>Guard <code>if</code></b>",
          "Syarat tambahan setelah pola, mis. <code>n if n &gt; 80</code>."
        ],
        [
          "<b>Dekonstruksi</b>",
          "Membongkar isi tuple/struct/enum menjadi variabel."
        ],
        [
          "<b>Wildcard <code>_</code></b>",
          "Pola \"sisanya\"; tidak menangkap nilai."
        ],
        [
          "<b><code>if let</code> / <code>while let</code></b>",
          "Sintaks ringkas untuk satu pola saja."
        ]
      ]
    }
  ],
  recap: [
    "<code>match</code> wajib <b>ekshaustif</b>; yang bolong dilaporkan <b>E0004</b> — itu fitur, bukan hambatan.",
    "Pola bisa berupa literal, range <code>1..=5</code>, alternatif <code>|</code>, wildcard <code>_</code>, penutup <code>..</code>, binding variabel, guard <code>if</code>, serta dekonstruksi tuple/struct/enum.",
    "<code>match</code> adalah <b>ekspresi</b> yang menghasilkan nilai; semua lengan harus satu tipe (E0308 bila tidak).",
    "<code>if let</code> / <code>if let else</code> untuk satu pola, <code>while let</code> untuk loop selama pola cocok, <code>let else</code> untuk langsung keluar saat pola gagal.",
    "State machine (status permainan, status pesanan, status koneksi) adalah peran alami enum + <code>match</code>."
  ]
});
