/* ============================================================
   Pelajaran Fase 1 — Pengenalan Rust & Tooling
   Sumber: materi/rust/01-pengenalan-rust-dan-tooling.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "pengenalan-rust-dan-tooling",
  title: "Pengenalan Rust & Tooling",
  chapter: "Fase 1 — Dasar & Tooling",
  duration: "20 menit",
  intro: [
    "<b>Rust mengambil jalan tengah yang langka:</b> mobil balap dengan sabuk pengaman yang dipasang sejak di pabrik. Artinya:",
    "Rust bukan pengganti semua bahasa — ia hidup di <b>ceruk C/C++</b>: tempat performa penting <i>dan</i> kebugaran memori tidak boleh ditawar."
  ],
  objectives: [
    "Menjelaskan apa itu Rust beserta tiga keunggulan utamanya: <b>kecepatan, memory safety tanpa garbage collector, dan konkurensi</b>.",
    "Memasang Rust lewat <code>rustup</code> lalu memverifikasi dengan <code>rustc --version</code> dan <code>cargo --version</code>.",
    "Membedakan peran <code>rustc</code> (compiler) dan <code>cargo</code> (build system + package manager).",
    "Menjalankan siklus kerja harian: <code>cargo new</code> → <code>cargo run</code> → <code>cargo build --release</code> → <code>cargo check</code> → <code>cargo fmt</code> → <code>cargo clippy</code>.",
    "Membaca struktur folder proyek Cargo: <code>Cargo.toml</code>, <code>src/</code>, dan <code>target/</code>.",
    "Menulis Hello World serta menjelaskan anatomi <code>fn main()</code>, <code>println!</code>, dan peran titik koma."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Belum ada pelajaran sebelumnya (ini pelajaran pertama). Prasyarat umum: dasar terminal (<code>cd</code>, <code>ls</code>, menjalankan perintah) dan VS Code terpasang</p>"
    },
    {
      type: "text",
      html: "<h3>Kenapa Rust? Analogi mobil balap</h3><ul><li><b>C/C++</b> memproduksi mobil balap paling cepat di dunia, tapi sabuk pengamannya dipasang sendiri oleh supirnya. Kalau telat pasang, kecelakaannya fatal — dan baru ketahuan saat mobil melaju (di <i>runtime</i>).</li><li><b>Bahasa ber-GC</b> (Python, Java, Go, JavaScript) memasang sabuk pengaman otomatis, tapi ada \"petugas kebersihan\" (garbage collector) yang tiba-tiba menyetirkan mobil ke pinggir setiap beberapa saat untuk membuang sampah — mobil aman, tapi ada jeda yang terasa.</li></ul><ol><li><b>Kecepatan</b> — hasil kompilasi sedekat mungkin mesin, tanpa lapisan runtime tambahan.</li><li><b>Memory safety tanpa garbage collector</b> — Rust memastikan tidak ada <i>use-after-free</i>, <i>double free</i>, atau <i>dangling pointer</i> lewat aturan <b>ownership</b> yang dicek <b>compiler</b> saat kompilasi. Tidak ada \"petugas kebersihan\" yang menyetir mobil ke pinggir.</li><li><b>Konkurensi aman</b> — bug seperti <i>data race</i> (dua thread menulis memori yang sama) juga ditangkap compiler, bukan muncul di tengah malam saat server ramai.</li></ol>"
    },
    {
      type: "text",
      html: "<h3>Rust vs bahasa lain (posisinya di mana?)</h3><table><thead><tr><th>Bahasa</th><th>Kecepatan</th><th>Keamanan memori</th><th>Kelola memori</th><th>Pemakaian khas</th></tr></thead><tbody><tr><td>C / C++</td><td>Sangat cepat</td><td>Ditangani programmer</td><td>Manual</td><td>Game engine, OS, embedded</td></tr><tr><td><b>Rust</b></td><td>Sangat cepat</td><td><b>Dijamin compiler</b></td><td>Ownership (tanpa GC)</td><td>CLI, backend, sistem, WASM</td></tr><tr><td>Go</td><td>Cepat</td><td>Cukup</td><td>Garbage collector</td><td>Server, microservices</td></tr><tr><td>Java / C#</td><td>Sedang</td><td>Cukup</td><td>Garbage collector</td><td>Enterprise, Android</td></tr><tr><td>Python / JS</td><td>Lambat</td><td>Cukup</td><td>Garbage collector</td><td>Scripting, web</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Instalasi dengan rustup</h3><p>Cara resmi memasang Rust adalah lewat <b>rustup</b> (bukan \"Rust\"-nya langsung — rustup adalah <i>manajer toolchain</i>-nya). Di macOS/Linux:</p>"
    },
    {
      type: "example",
      title: "Contoh — Instalasi dengan rustup",
      lang: "bash",
      output: false,
      code: "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh",
      explain: [
        "Ikuti pertanyaannya (default saja aman), lalu <b>buka terminal baru</b> dan verifikasi:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Instalasi dengan rustup",
      lang: "bash",
      output: false,
      code: `rustc --version   # versi compiler, mis. rustc 1.83.0 (...)
cargo --version   # versi cargo, mis. cargo 1.83.0 (...)
rustup update     # perbarui toolchain ke versi terbaru
rustup doc        # buka dokumentasi Rust resmi (tersimpan lokal) di browser`,
      explain: [
        "Pengguna Windows: jalankan installer resmi yang disediakan rustup — petunjuknya muncul di layar, dan perintah <code>rustc</code>/<code>cargo</code>/<code>rustup</code> sama persis."
      ]
    },
    {
      type: "text",
      html: "<h3><code>rustc</code> vs <code>cargo</code></h3>"
    },
    {
      type: "example",
      title: "Contoh — rustc vs cargo",
      lang: "text",
      output: false,
      code: "src/main.rs ──▶ cargo ──▶ rustc ──▶ binary (target/debug/nama-proyek)"
    },
    {
      type: "text",
      html: "<ul><li><b><code>rustc</code></b> = compiler murni: menerima file <code>.rs</code> → menghasilkan binary. Ia tidak tahu soal dependency, test, atau folder proyek.</li><li><b><code>cargo</code></b> = mandor proyek: membuat struktur proyek, mengunduh dependency, memanggil <code>rustc</code>, menjalankan program, mengurus test, format, dan linting.</li></ul><p>Analoginya: <code>rustc</code> adalah tukang las yang hebat, <code>cargo</code> adalah mandor yang mengatur bahan, jadwal, dan memanggil tukang tersebut. <b>Hampir selalu kamu pakai <code>cargo</code>.</b></p>"
    },
    {
      type: "text",
      html: "<h3>Siklus kerja harian dengan Cargo</h3><table><thead><tr><th>Perintah</th><th>Fungsi</th></tr></thead><tbody><tr><td><code>cargo new nama</code></td><td>Membuat proyek baru (folder + <code>Cargo.toml</code> + <code>src/main.rs</code>)</td></tr><tr><td><code>cargo run</code></td><td>Kompilasi lalu jalankan (profil debug)</td></tr><tr><td><code>cargo build</code></td><td>Kompilasi saja → <code>target/debug/</code></td></tr><tr><td><code>cargo build --release</code></td><td>Kompilasi dioptimalkan → <code>target/release/</code> (lebih cepat saat jalan, kompilasi lebih lama)</td></tr><tr><td><code>cargo check</code></td><td>Cek validitas kode <b>tanpa</b> menghasilkan binary (paling cepat — pakai saat menulis kode)</td></tr><tr><td><code>cargo fmt</code></td><td>Rapikan format kode otomatis (gaya resmi Rust)</td></tr><tr><td><code>cargo clippy</code></td><td>Linter: memberi saran perbaikan kode bergaya \"Rust-an\"</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Struktur folder proyek Cargo</h3><p>Saat kamu menjalankan <code>cargo new belajar-rust</code>, Cargo membuat:</p>"
    },
    {
      type: "example",
      title: "Contoh — Struktur folder proyek Cargo",
      lang: "text",
      output: false,
      code: `belajar-rust/
├── Cargo.toml      ← metadata proyek + daftar dependency
├── .gitignore      ← otomatis mengabaikan target/
├── src/
│   └── main.rs     ← titik masuk program (berisi fn main)
└── target/         ← hasil kompilasi — jangan diedit, jangan di-commit`,
      explain: [
        "Isi <code>Cargo.toml</code> kira-kira begini (dibuat otomatis, kamu tidak perlu menulis dari nol):"
      ]
    },
    {
      type: "example",
      title: "Contoh — Struktur folder proyek Cargo",
      lang: "toml",
      output: false,
      code: `[package]
name = "belajar-rust"
version = "0.1.0"
edition = "2024"

[dependencies]`
    },
    {
      type: "text",
      html: "<ul><li><b><code>edition</code></b> = set aturan bahasa yang dipakai. Nilainya dibuat otomatis sesuai versi toolchain kamu — abaikan dulu, dibahas di pelajaran modul.</li><li><b><code>[dependencies]</code></b> = daftar crate (pustaka pihak ketiga) yang dipakai proyek ini.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Editor: VS Code + rust-analyzer</h3><ol><li>Buka VS Code → <b>Extensions</b> (Ctrl/Cmd+Shift+X) → cari <b>rust-analyzer</b> (publisher: Rust-lang) → Install.</li><li>Buka folder proyek: <b>File → Open Folder</b> (bukan hanya membuka satu file).</li><li>Nikmati: error merah <i>inline</i> saat mengetik, autocomplete, <i>hover</i> untuk melihat tipe, dan <i>jump to definition</i>. Alternatifnya <b>RustRover</b> dari JetBrains — yang penting ekstensinya <code>rust-analyzer</code>.</li></ol>"
    },
    {
      type: "text",
      html: "<h3>Hello World dan anatomi kodenya</h3><p>Buat proyek dengan <code>cargo new hello</code>, masuk foldernya, lalu tulis kode ini di <code>src/main.rs</code> dan jalankan dengan <code>cargo run</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Hello World dan anatomi kodenya",
      lang: "rust",
      output: false,
      code: `fn main() {
    println!("Halo, dunia!");
}`
    },
    {
      type: "example",
      title: "Contoh — Hello World dan anatomi kodenya",
      lang: "bash",
      output: false,
      code: `cargo new hello
cd hello
cargo run`,
      explain: [
        "Output contoh:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">   Compiling hello v0.1.0 (/Users/kamu/hello)\n    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.02s\n     Running `target/debug/hello`\nHalo, dunia!</pre>",
        "Anatomi kode:"
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Bagian</th><th>Arti</th></tr></thead><tbody><tr><td><code>fn main()</code></td><td><b>Function</b> <code>main</code> — satu-satunya titik masuk program Rust. Wajib ada di binary.</td></tr><tr><td><code>{ ... }</code></td><td>Blok isi fungsi (tanda kurung buka-tutup, bukan kurung di <code>main()</code> — itu daftar parameter, kosong di sini).</td></tr><tr><td><code>println!(\"...\")</code></td><td>Macro (ada tanda <code>!</code>) — mencetak teks <b>plus newline</b>. Tanda <code>{}</code> di dalam string adalah <i>placeholder</i> nilai.</td></tr><tr><td><code>;</code></td><td>Menutup sebuah <b>pernyataan</b>.</td></tr></tbody></table><h4>Titik koma vs blok (cuplikan, dibahas tuntas di Pelajaran 2)</h4>"
    },
    {
      type: "example",
      title: "Contoh — Titik koma vs blok (cuplikan, dibahas tuntas di Pelajaran 2)",
      lang: "rust",
      output: false,
      code: `fn main() {
    let a = 5;   // pernyataan (statement): ditutup titik koma, TIDAK menghasilkan nilai
    println!("a = {}", a);
}`,
      explain: [
        "Inti yang perlu kamu tanam sekarang: <b>di Rust, hampir semua hal adalah ekspresi yang bisa bernilai</b>, dan titik koma berarti \"tolong jadikan ini pernyataan\" (artinya: buang nilainya). Itu sebabnya gaya Rust sedikit beda dari bahasa lain."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li><b><code>command not found: cargo</code></b> setelah instalasi — terminal lama belum memuat PATH baru. Buka terminal baru, atau jalankan <code>source $HOME/.cargo/env</code>.</li><li><b>Menjalankan <code>rustc main.rs</code> langsung</b> untuk proyek Cargo — lewati saja; pakai <code>cargo run</code>. <code>rustc</code> tidak tahu soal dependency di <code>Cargo.toml</code>.</li><li><b><code>cargo run</code> tidak jalan</b> — pastikan kamu berada di folder yang berisi <code>Cargo.toml</code> (Cargo mencari ke atas sampai ketemu). Cek dengan <code>ls</code>.</li><li><b>Mengedit isi <code>target/</code></b> — folder itu hasil kompilasi. Kalau terasa aneh, hapus saja dengan <code>cargo clean</code>, lalu build ulang.</li><li><b>Lupa <code>fn main()</code></b> — tanpa <code>main</code>, binary tidak bisa dijalankan (kompilasi perpustakaan memang tidak butuh <code>main</code>, tapi program binary wajib).</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Pasang Rust dengan perintah resmi di atas, lalu tuliskan <b>persis</b> output <code>rustc --version</code> dan <code>cargo --version</code> kamu.</li><li>Buat proyek <code>cargo new tantangan-hello</code>, ubah isi <code>main.rs</code> agar mencetak <b>namamu dan tahun berjalan</b>. Jalankan dengan <code>cargo run</code>, lalu <code>cargo build --release</code> dan bandingkan folder <code>target/debug/</code> vs <code>target/release/</code>.</li><li>Jalankan <code>cargo fmt</code> dan <code>cargo clippy</code> pada proyek tadi. Sebutkan <b>satu saran perbaikan</b> yang diberikan clippy (atau tulis \"tidak ada saran\" bila kodenya sudah bersih).</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>rustup</b>",
          "Manajer instalasi &amp; versi toolchain Rust (memasang, update, ganti versi)."
        ],
        [
          "<b>rustc</b>",
          "Compiler Rust: dari kode <code>.rs</code> menjadi binary."
        ],
        [
          "<b>cargo</b>",
          "Build system + package manager: proyek, dependency, run, test, fmt."
        ],
        [
          "<b>crate</b>",
          "Satu unit pustaka/ paket Rust yang bisa dipakai proyekmu (dependency)."
        ],
        [
          "<b>rust-analyzer</b>",
          "Ekstensi editor yang memberi autocomplete, error inline, dan navigasi kode."
        ],
        [
          "<b>macro</b>",
          "Fitur <code>nama!()</code> yang \"mengembangkan\" kode saat kompilasi, mis. <code>println!</code>."
        ]
      ]
    }
  ],
  recap: [
    "<b>Rust</b> = bahasa sistem yang cepat, <b>memory safety tanpa GC</b>, dan aman untuk konkurensi — kepatuhannya dicek compiler.",
    "<b>rustup</b> memasang dan mengelola toolchain; <b>rustc</b> mengompilasi; <b>cargo</b> mengelola proyek dan memanggil rustc.",
    "Perintah harian: <code>cargo new</code>, <code>cargo run</code>, <code>cargo build --release</code>, <code>cargo check</code>, <code>cargo fmt</code>, <code>cargo clippy</code>.",
    "Struktur proyek: <code>Cargo.toml</code> (metadata + dependency), <code>src/main.rs</code> (titik masuk), <code>target/</code> (hasil build).",
    "Editor VS Code + ekstensi <b>rust-analyzer</b> memberi error inline dan autocomplete."
  ]
});
