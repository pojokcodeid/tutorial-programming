/* ============================================================
   Pelajaran Fase 3 — Proyek Fase 3: To-Do List CLI
   Sumber: materi/rust/12-proyek-todolist-cli.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "proyek-todolist-cli",
  title: "Proyek Fase 3: To-Do List CLI",
  chapter: "Fase 3 — Data & Error Handling",
  duration: "35 menit",
  intro: [
    "Kita bangun To-Do List berbasis terminal: menambah, menampilkan, menandai selesai, dan menghapus tugas — dengan data yang <b>bertahan setelah program ditutup</b> (disimpan ke file).",
    "Tambahkan serde (library serialisasi populer di ekosistem Rust):"
  ],
  objectives: [
    "Merancang program CLI kecil dari nol: model data, parsing perintah, dan penyimpanan.",
    "Memecah proyek menjadi beberapa modul (<code>main.rs</code>, <code>tugas.rs</code>, <code>penyimpanan.rs</code>).",
    "Menyimpan data ke file teks format <code>id|judul|selesai</code>, lalu naik versi ke <b>JSON</b> dengan crate <code>serde</code> + <code>serde_json</code>.",
    "Menerapkan error handling dengan <code>?</code> dan <code>fn main() -&gt; Result&lt;(), Box&lt;dyn Error&gt;&gt;</code>.",
    "Melengkapi sendiri proyek dengan fitur tambahan yang terarah."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 8–11 (struct, enum, match, error handling <code>?</code>, modul)</p>"
    },
    {
      type: "text",
      html: "<h3>Gambaran proyek</h3>"
    },
    {
      type: "example",
      title: "Contoh — Gambaran proyek",
      lang: "text",
      output: false,
      code: `todolist/
├── Cargo.toml
└── src/
    ├── main.rs         ← parse perintah + alur program
    ├── tugas.rs        ← struct Tugas (model data)
    └── penyimpanan.rs  ← baca/tulis file (teks, lalu JSON)`
    },
    {
      type: "text",
      html: "<h4>Langkah 1: proyek baru dan dependency</h4>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 1: proyek baru dan dependency",
      lang: "bash",
      output: false,
      code: `cargo new todolist
cd todolist`
    },
    {
      type: "example",
      title: "Contoh — Langkah 1: proyek baru dan dependency",
      lang: "toml",
      output: false,
      code: "# Cargo.toml\n[package]\nname = \"todolist\"\nversion = \"0.1.0\"\nedition = \"2021\"\n\n[dependencies]\nserde = { version = \"1\", features = [\"derive\"] } # `derive` = izinkan #[derive(Serialize)]\nserde_json = \"1\"                                  # encoder/decoder JSON",
      explain: [
        "Bisa juga <code>cargo add serde --features derive</code> dan <code>cargo add serde_json</code>. Poinnya: <b>serde bekerja lewat trait derive</b> — cukup tulis <code>#[derive(Serialize, Deserialize)]</code>, compiler membuat kode ser/deser untukmu. Dokumentasi resmi: https://serde.rs/ dan https://docs.rs/serde_json ."
      ]
    },
    {
      type: "text",
      html: "<h4>Langkah 2: model data (<code>src/tugas.rs</code>)</h4>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 2: model data (src/tugas.rs)",
      lang: "rust",
      output: false,
      code: `use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Tugas {
    pub id: u32,
    pub judul: String,
    pub selesai: bool,
}

impl Tugas {
    pub fn baru(id: u32, judul: &str) -> Tugas {
        Tugas { id, judul: judul.to_string(), selesai: false }
    }

    // id baru = id terbesar + 1 (kalau daftar kosong, mulai dari 1)
    pub fn id_berikutnya(daftar: &[Tugas]) -> u32 {
        daftar.iter().map(|t| t.id).max().unwrap_or(0) + 1
    }
}`,
      explain: [
        "<code>Serialize</code> mengubah data menjadi teks (mis. JSON), <code>Deserialize</code> mengubah teks kembali menjadi data. Keduanya didapat dari derive, bukan ditulis manual."
      ]
    },
    {
      type: "text",
      html: "<h4>Langkah 3: parsing perintah (<code>src/main.rs</code>, bagian awal)</h4>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 3: parsing perintah (src/main.rs, bagian awal)",
      lang: "rust",
      output: false,
      code: `use std::env;
use std::error::Error;
use std::process;

mod penyimpanan;
mod tugas;

use tugas::Tugas;

const PATH: &str = "tugas.json";

enum Perintah {
    Tambah(String),
    Daftar,
    Selesai(u32),
    Hapus(u32),
}

fn parse() -> Result<Perintah, String> {
    let mut args = env::args().skip(1); // lewati nama program
    match args.next().as_deref() {
        Some("add") => {
            let judul = args.next().ok_or("pakai: todolist add <judul>")?;
            Ok(Perintah::Tambah(judul))
        }
        Some("list") => Ok(Perintah::Daftar),
        Some("done") => {
            let id = args.next().ok_or("pakai: todolist done <id>")?
                .parse::<u32>().map_err(|_| "id harus angka")?;
            Ok(Perintah::Selesai(id))
        }
        Some("delete") => {
            let id = args.next().ok_or("pakai: todolist delete <id>")?
                .parse::<u32>().map_err(|_| "id harus angka")?;
            Ok(Perintah::Hapus(id))
        }
        _ => Err("perintah tidak dikenal: todolist <add|list|done|delete>".into()),
    }
}`,
      explain: [
        "<code>env::args()</code> menghasilkan iterator argumen; <code>.skip(1)</code> membuang nama binary. <code>?</code> di sini dipakai pada <code>Option</code> dan <code>Result</code> — begitu ada argumen yang hilang atau bukan angka, fungsi langsung mengembalikan <code>Err</code>."
      ]
    },
    {
      type: "text",
      html: "<h4>Langkah 4: penyimpanan versi teks (<code>src/penyimpanan.rs</code>)</h4><p>Format satu baris per tugas: <code>id|judul|selesai</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 4: penyimpanan versi teks (src/penyimpanan.rs)",
      lang: "rust",
      output: false,
      code: `use std::fs;
use std::io;
use std::path::Path;

use crate::tugas::Tugas;

pub fn muat_teks(path: &str) -> Result<Vec<Tugas>, io::Error> {
    if !Path::new(path).exists() {
        return Ok(Vec::new()); // file baru = daftar kosong
    }
    let isi = fs::read_to_string(path)?;
    let mut daftar = Vec::new();
    for baris in isi.lines() {
        let bagian: Vec<&str> = baris.split('|').collect();
        if bagian.len() != 3 { continue; } // baris rusak dilewati
        daftar.push(Tugas {
            id: bagian[0].parse().unwrap_or(0),
            judul: bagian[1].to_string(),
            selesai: bagian[2] == "true",
        });
    }
    Ok(daftar)
}

pub fn simpan_teks(path: &str, daftar: &[Tugas]) -> Result<(), io::Error> {
    let mut isi = String::new();
    for t in daftar {
        isi.push_str(&format!("{}|{}|{}\n", t.id, t.judul, t.selesai));
    }
    fs::write(path, isi)
}`,
      explain: [
        "<b>Kelemahan format ini:</b> judul yang mengandung <code>|</code> akan merusak parsing. Itu alasan kita naik ke JSON."
      ]
    },
    {
      type: "text",
      html: "<h4>Langkah 5: naik versi ke JSON</h4><p>Ganti isi <code>penyimpanan.rs</code> dengan versi JSON (atau simpan kedua pasang fungsi dan pilih di <code>main</code>):</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 5: naik versi ke JSON",
      lang: "rust",
      output: false,
      code: `use std::fs;
use std::io;
use std::path::Path;

use crate::tugas::Tugas;

pub fn muat(path: &str) -> Result<Vec<Tugas>, io::Error> {
    if !Path::new(path).exists() {
        return Ok(Vec::new());
    }
    let isi = fs::read_to_string(path)?;
    serde_json::from_str(&isi)
        .map_err(|e| io::Error::new(io::ErrorKind::InvalidData, e))
}

pub fn simpan(path: &str, daftar: &[Tugas]) -> Result<(), io::Error> {
    let isi = serde_json::to_string_pretty(daftar)
        .map_err(|e| io::Error::new(io::ErrorKind::InvalidData, e))?;
    fs::write(path, isi)
}`
    },
    {
      type: "text",
      html: "<ul><li><code>to_string_pretty</code> mengubah <code>&amp;[Tugas]</code> menjadi JSON rapi (indentasi) — bisa jadi karena <code>Tugas</code> meng-derive <code>Serialize</code>.</li><li><code>from_str</code> mengubah teks JSON menjadi <code>Vec&lt;Tugas&gt;</code> — bisa jadi karena <code>Deserialize</code>.</li><li>Error serde dirapikan menjadi <code>io::Error</code> supaya tipe error tetap satu (ini latihan <code>map_err</code> dari Pelajaran 10).</li></ul><h4>Langkah 6: alur program (<code>fn main</code>)</h4>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 6: alur program (fn main)",
      lang: "rust",
      output: false,
      code: `fn main() -> Result<(), Box<dyn Error>> {
    let perintah = match parse() {
        Ok(p) => p,
        Err(e) => {
            eprintln!("{e}");
            process::exit(1);
        }
    };

    let mut daftar = penyimpanan::muat(PATH)?;

    match perintah {
        Perintah::Tambah(judul) => {
            let id = Tugas::id_berikutnya(&daftar);
            daftar.push(Tugas::baru(id, &judul));
            penyimpanan::simpan(PATH, &daftar)?;
            println!("OK ditambahkan: #{id} {judul}");
        }
        Perintah::Daftar => {
            if daftar.is_empty() {
                println!("Belum ada tugas.");
            }
            for t in &daftar {
                let tanda = if t.selesai { "x" } else { " " };
                println!("#{} [{}] {}", t.id, tanda, t.judul);
            }
        }
        Perintah::Selesai(id) => {
            let mut ketemu = false;
            if let Some(t) = daftar.iter_mut().find(|t| t.id == id) {
                t.selesai = true;
                ketemu = true;
            }
            if ketemu {
                penyimpanan::simpan(PATH, &daftar)?;
                println!("OK selesai: #{id}");
            } else {
                println!("Tugas #{id} tidak ada.");
            }
        }
        Perintah::Hapus(id) => {
            let sebelum = daftar.len();
            daftar.retain(|t| t.id != id);
            if daftar.len() == sebelum {
                println!("Tugas #{id} tidak ada.");
            } else {
                penyimpanan::simpan(PATH, &daftar)?;
                println!("OK dihapus: #{id}");
            }
        }
    }
    Ok(())
}`
    },
    {
      type: "text",
      html: "<h4>Jalankan dan lihat hasilnya</h4>"
    },
    {
      type: "example",
      title: "Contoh — Jalankan dan lihat hasilnya",
      lang: "bash",
      output: false,
      code: `cargo run -- add "Belajar Rust"
cargo run -- list
cargo run -- done 1
cargo run -- list
cargo run -- delete 1`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">OK ditambahkan: #1 Belajar Rust
#1 [ ] Belajar Rust
OK selesai: #1
#1 [x] Belajar Rust
OK dihapus: #1</pre>`,
        "Isi <code>tugas.json</code> setelah menambah satu tugas (JSON yang dihasilkan <code>to_string_pretty</code>):"
      ]
    },
    {
      type: "example",
      title: "Contoh — Jalankan dan lihat hasilnya",
      lang: "json",
      output: false,
      code: `[
  {
    "id": 1,
    "judul": "Belajar Rust",
    "selesai": false
  }
]`
    },
    {
      type: "text",
      html: "<h4>Arahan melengkapi</h4><ul><li>Tambahkan subcommand <code>clear</code> (hapus semua tugas) dan <code>count</code> — ikuti pola di <code>parse()</code> dan <code>main</code>.</li><li>Di akhir <code>list</code>, cetak ringkasan: <code>3 tugas, 1 selesai</code>.</li><li>Pindahkan path file ke argumen kedua (<code>todolist list data.json</code>), dengan default <code>tugas.json</code>.</li><li>Buat fungsi murni <code>fn ringkasan(daftar: &amp;[Tugas]) -&gt; String</code> di <code>tugas.rs</code> lalu pakai di <code>main</code> — ini memudahkan unit test (Pelajaran 16).</li></ul>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Lupa <code>mod tugas;</code> / <code>mod penyimpanan;</code> di <code>main.rs</code> — error <b>E0583: file not found for module</b>.</li><li>Field <code>Tugas</code> tidak diberi <code>pub</code> — modul lain tidak bisa membacanya (<b>E0616</b>).</li><li>Menulis <code>?</code> di <code>fn main()</code> yang masih <code>fn main()</code> biasa — <b>E0277</b>: <i>the <code>?</code> operator can only be used in a function that returns <code>Result</code></i>.</li><li>File data lama berformat teks dibaca fungsi JSON (atau sebaliknya) — muncul error serde seperti <code>expected value at line 1 column 1</code>; pastikan <code>muat</code> dan <code>simpan</code> memakai format yang sama.</li><li>Lupa <code>features = [\"derive\"]</code> pada <code>serde</code> — <code>use serde::{Deserialize, Serialize}</code> gagal (<b>E0432: unresolved import <code>serde::Serialize</code></b>), karena macro derive-nya tidak ikut dimuat.</li><li>Memanggil <code>.parse().unwrap()</code> untuk id — program panik saat user menulis <code>todolist done abc</code>; pakai <code>map_err</code> seperti di <code>parse()</code>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>(± 10 menit)</b> Tambahkan subcommand <code>clear</code> yang menghapus semua tugas (simpan file kosong) dan mencetak <code>OK semua tugas dihapus</code>. Uji dengan menambah 2 tugas lalu <code>clear</code>.</li><li><b>(± 8 menit)</b> Buat fungsi <code>fn ringkasan(daftar: &amp;[Tugas]) -&gt; String</code> yang mengembalikan <code>\"3 tugas, 1 selesai\"</code>, lalu cetak hasilnya setelah daftar tugas di <code>list</code>.</li><li><b>(± 7 menit)</b> Ubah <code>PATH</code> menjadi argumen kedua: <code>todolist list data.json</code>. Kalau argumen kosong, pakai <code>tugas.json</code>. Pastikan <code>add</code> dan <code>done</code> ikut memakai path yang sama.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>CLI</b>",
          "Program yang dijalankan dari terminal lewat perintah dan argumen."
        ],
        [
          "<b>Subcommand</b>",
          "Perintah turunan, mis. <code>todolist add</code>."
        ],
        [
          "<b>Serde</b>",
          "Ekosistem Rust untuk serialisasi data (serde.rs)."
        ],
        [
          "<b>Derive macro</b>",
          "Macro yang ditulis <code>#[derive(...)]</code> untuk menghasilkan kode otomatis."
        ],
        [
          "<b>JSON</b>",
          "Format teks data sering dipakai: objek, array, string, angka."
        ],
        [
          "<b><code>Serialize</code> / <code>Deserialize</code></b>",
          "Trait serde: mengubah data ↔ teks."
        ],
        [
          "<b>Serialisasi</b>",
          "Mengubah data dalam memori menjadi teks/bentuk lain."
        ],
        [
          "<b>Propagasi error</b>",
          "Meneruskan <code>Err</code> ke pemanggil memakai <code>?</code>."
        ]
      ]
    }
  ],
  recap: [
    "Struktur proyek: <code>main</code> (alur), <code>tugas</code> (model), <code>penyimpanan</code> (I/O) — satu tanggung jawab per modul.",
    "Perintah CLI dipetakan ke <b>enum <code>Perintah</code></b> lewat <code>match</code> atas <code>env::args()</code>.",
    "Format teks <code>id|judul|selesai</code> sederhana tapi rapuh; <b>JSON</b> via <code>serde</code> + <code>serde_json</code> menanganinya dengan <code>#[derive(Serialize, Deserialize)]</code>.",
    "<code>?</code> + <code>fn main() -&gt; Result&lt;(), Box&lt;dyn Error&gt;&gt;</code> membuat penanganan error singkat dan rapi.",
    "Serde memakai <b>trait derive</b>: kamu mendeklarasikan <i>apa</i> yang diserialisasi, library yang menulis <i>caranya</i>.",
    "Fungsi murni (tanpa I/O) seperti <code>id_berikutnya</code> membuat kode lebih mudah diuji."
  ]
});
