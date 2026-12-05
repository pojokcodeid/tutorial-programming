/* ============================================================
   Pelajaran Fase 6 — Asynchronous Rust dengan Tokio
   Sumber: materi/rust/23-async-rust-tokio.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "async-rust-tokio",
  title: "Asynchronous Rust dengan Tokio",
  chapter: "Fase 6 — Tingkat Mahir",
  duration: "25 menit",
  intro: [
    "Bayangkan restoran dengan <b>satu pelayan</b>. Ada pesanan mie, dan pelayan itu berdiri di depan dapur <b>menunggu mie matang selama 10 menit</b> — selama itu meja lain tidak dilayani sama sekali. Itulah <b>blocking</b>: satu pekerjaan menahan pekerjaan berikutnya.",
    "<code>Future&lt;T&gt;</code> adalah nilai yang <b>berjanji</b> akan menghasilkan <code>T</code> di kemudian hari. Dua sifat kunci:"
  ],
  objectives: [
    "Membedakan <b>blocking</b> vs <b>non-blocking</b> lewat analogi pelayan restoran.",
    "Menjelaskan sifat <code>Future</code> yang <b>lazy</b> dan kenapa kode async baru jalan saat di-<code>.await</code>.",
    "Menulis <code>async fn</code>, memanggilnya dengan <code>.await</code>, dan menjalankannya lewat <b>runtime Tokio</b>.",
    "Memakai <code>tokio::time::sleep</code>, <code>tokio::spawn</code>, <code>tokio::join!</code>, dan <code>tokio::select!</code> (termasuk pola timeout).",
    "Berbagi data antar task dengan channel async <code>tokio::sync::mpsc</code>.",
    "Menilai kapan aplikasimu <b>butuh async</b> dan kapan sebaiknya tetap synchronous."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 21 (Fearless Concurrency) dan 22 (web server multithread), paham <code>Result</code> dan operator <code>?</code></p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: pelayan restoran</h3><p>Restoran yang baik melatih pelayannya bekerja <b>non-blocking</b>: pesan mie ke dapur, tinggalkan nomor meja, lalu layani meja lain. Saat mie matang, pelayan kembali mengambilnya. Satu pelayan bisa menangani puluhan meja sekaligus tanpa berdiri diam di satu tempat.</p><table><thead><tr><th>Di restoran</th><th>Di async Rust</th></tr></thead><tbody><tr><td>Pelayan</td><td>Task (pekerjaan async)</td></tr><tr><td>Mie yang sedang dimasak</td><td>I/O yang berjalan (baca file, jaringan, sleep)</td></tr><tr><td>Berdiri menunggu mie matang</td><td><b>Blocking</b> — thread berhenti total</td></tr><tr><td>Pindah layani meja lain</td><td><b>Non-blocking</b> — thread dipakai hal lain</td></tr><tr><td>Kepala pelayan yang mengatur giliran</td><td><b>Executor/runtime</b> (Tokio)</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Blocking vs non-blocking: kenapa bedanya?</h3><ul><li><b>Blocking</b>: thread berhenti sampai pekerjaan selesai. Pola \"satu thread per koneksi\" (Pelajaran 22) berarti 10.000 koneksi = 10.000 thread — boros memori dan boros <i>context switching</i>.</li><li><b>Non-blocking</b>: thread tidak menunggu; pekerjaan I/O dititipkan ke sistem operasi dan \"dipanggil kembali\" saat selesai. Satu kejujuran: <b>async tidak membuat komputasi cepat</b> — ia hanya efisien saat <i>menunggu banyak I/O sekaligus</i>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Apa itu <code>Future</code>?</h3><ol><li><b>Lazy</b> — membuat future <b>tidak menjalankan apa pun</b>. Ia seperti resep masakan: baru berguna saat dimasak (di-<code>.await</code>).</li><li><b>Maju saat di-<code>.await</code></b> — <code>.await</code> menyerahkan kontrol ke runtime; kalau hasilnya siap, lanjut; kalau belum, runtime menjalankan task lain dulu.</li></ol>"
    },
    {
      type: "example",
      title: "Contoh — Apa itu Future?",
      lang: "rust",
      output: false,
      code: `use std::time::Duration;
#[tokio::main]
async fn main() {
    let resep = tokio::time::sleep(Duration::from_millis(100)); // future dibuat — belum jalan!
    println!("masih di sini, belum tidur");
    resep.await; // di sinilah eksekusinya terjadi
    println!("100 ms kemudian");
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">masih di sini, belum tidur
100 ms kemudian</pre>`,
        "Kalau lupa <code>.await</code>, future tidak akan pernah jalan — dan Rust memperingatimu:",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">warning: unused implementor of `Future` that must be used\n  = note: futures do nothing unless you `.await` or poll them</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3>Kenapa butuh runtime (Tokio)?</h3><p>Compiler Rust <b>tidak punya</b> scheduler async bawaan — bahasa hanya menyediakan trait <code>Future</code>, <code>async</code>/<code>.await</code>, dan tipe bantu. Untuk mengeksekusinya kamu butuh <b>executor</b> yang mem-<i>poll</i> future terus-menerus; <b>runtime</b> = executor + timer + driver I/O + thread pool. Di Rust, <b>Tokio</b> adalah runtime async paling umum: ibarat <b>manajer shift</b> yang membagi kerja dan mengatur giliran, sedangkan <code>Future</code>-nya karyawan yang menunggu instruksi.</p>"
    },
    {
      type: "text",
      html: "<h3>Setup Tokio</h3><p>Dari folder proyek yang sudah <code>cargo init</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Setup Tokio",
      lang: "bash",
      output: false,
      code: "cargo add tokio --features full",
      explain: [
        "Atau pilih hanya fitur yang dipakai supaya build lebih ringan: <code>cargo add tokio --features macros,rt-multi-thread,time,net,sync,fs</code>."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Fitur</th><th>Untuk apa</th></tr></thead><tbody><tr><td><code>macros</code></td><td><code>#[tokio::main]</code>, <code>#[tokio::test]</code></td></tr><tr><td><code>rt-multi-thread</code></td><td>scheduler multi-thread (pilihan produksi)</td></tr><tr><td><code>time</code></td><td><code>tokio::time::sleep</code>, timeout</td></tr><tr><td><code>net</code></td><td><code>TcpListener</code>, <code>TcpStream</code></td></tr><tr><td><code>sync</code></td><td>channel <code>mpsc</code>, <code>Mutex</code> async</td></tr><tr><td><code>fs</code></td><td><code>tokio::fs</code></td></tr></tbody></table><p>Attribute <code>#[tokio::main]</code> mengubah <code>async fn main()</code> menjadi <code>main()</code> biasa yang menyalakan runtime lalu menjalankan future-mu. Tanpa attribute itu kamu dapat error <code>E0752: main function is not allowed to be async</code>.</p>"
    },
    {
      type: "text",
      html: "<h3>Task dengan <code>tokio::spawn</code></h3><p><code>tokio::spawn</code> menjalankan future sebagai <b>task</b> terpisah di dalam runtime, dan mengembalikan <code>JoinHandle</code> — \"karcis\" untuk menunggu hasilnya.</p>"
    },
    {
      type: "example",
      title: "Contoh — Task dengan tokio::spawn",
      lang: "rust",
      output: false,
      code: `use std::time::Duration;

#[tokio::main]
async fn main() {
    let pekerja_a = tokio::spawn(async {
        tokio::time::sleep(Duration::from_millis(50)).await;
        "pekerja A selesai (50 ms)"
    });
    let pekerja_b = tokio::spawn(async {
        tokio::time::sleep(Duration::from_millis(90)).await;
        "pekerja B selesai (90 ms)"
    });
    let hasil_a = pekerja_a.await.expect("task A gagal");
    let hasil_b = pekerja_b.await.expect("task B gagal");
    println!("{hasil_a}");
    println!("{hasil_b}");
}`,
      explain: [
        "Total waktunya ±90 ms, <b>bukan</b> 140 ms — kedua pekerjaan berjalan berdampingan:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">pekerja A selesai (50 ms)
pekerja B selesai (90 ms)</pre>`
      ]
    },
    {
      type: "text",
      html: "<blockquote>Catatan: future yang di-<code>spawn</code> harus <code>Send</code> (boleh dipindah antar thread). Kalau tidak, kamu dapat error <code>future cannot be sent between threads safely</code> — biasanya karena ada <code>Rc</code>/<code>RefCell</code> yang menyeberang <code>.await</code>.</blockquote>"
    },
    {
      type: "text",
      html: "<h3><code>tokio::join!</code> vs <code>tokio::select!</code></h3><h4><code>join!</code> — jalankan dua-duanya, tunggu dua-duanya</h4>"
    },
    {
      type: "example",
      title: "Contoh — join! — jalankan dua-duanya, tunggu dua-duanya",
      lang: "rust",
      output: false,
      code: `use std::time::Duration;

#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(
        async { tokio::time::sleep(Duration::from_millis(30)).await; 21 * 2 },
        async { tokio::time::sleep(Duration::from_millis(60)).await; "selesai" },
    );
    println!("a = {a}, b = {b}");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">a = 42, b = selesai</pre>"
      ]
    },
    {
      type: "text",
      html: "<h4><code>select!</code> — ambil yang pertama selesai, buang sisanya</h4>"
    },
    {
      type: "example",
      title: "Contoh — select! — ambil yang pertama selesai, buang sisanya",
      lang: "rust",
      output: false,
      code: `use std::time::Duration;

#[tokio::main]
async fn main() {
    let hasil = tokio::select! {
        hasil = async {
            tokio::time::sleep(Duration::from_millis(150)).await;
            "hasil unduhan"
        } => hasil,
        _ = tokio::time::sleep(Duration::from_millis(100)) => "timeout — terlalu lama!",
    };
    println!("{hasil}");
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">timeout — terlalu lama!</pre>",
        "Ini pola <b>timeout</b> paling umum di async. Penting: future yang \"kalah\" di <code>select!</code> <b>dibuang (<i>dropped</i>)</b> di situ juga, jadi jangan pakai <code>select!</code> untuk task yang harus benar-benar selesai."
      ]
    },
    {
      type: "text",
      html: "<h3>Channel async: <code>tokio::sync::mpsc</code></h3><p>Di Pelajaran 21 kamu memakai <code>std::sync::mpsc</code> yang memblokir. Versi Tokio-nya tidak memblokir thread runtime — cocok meneruskan data antar task.</p>"
    },
    {
      type: "example",
      title: "Contoh — Channel async: tokio::sync::mpsc",
      lang: "rust",
      output: false,
      code: `use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel(16); // buffer 16 pesan
    tokio::spawn(async move {
        for i in 1..=3 {
            tx.send(format!("pesan #{i}")).await.unwrap();
        }
    });

    while let Some(pesan) = rx.recv().await {
        println!("diterima: {pesan}");
    }
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">diterima: pesan #1
diterima: pesan #2
diterima: pesan #3</pre>`,
        "<code>rx</code> wajib <code>mut</code> — receiver menyimpan state internal saat menunggu pesan masuk."
      ]
    },
    {
      type: "text",
      html: "<h3>I/O singkat: <code>tokio::fs</code> dan <code>tokio::net</code></h3>"
    },
    {
      type: "example",
      title: "Contoh — I/O singkat: tokio::fs dan tokio::net",
      lang: "rust",
      output: false,
      code: `use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpListener;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let isi = tokio::fs::read_to_string("Cargo.toml").await?;
    println!("baris pertama: {}", isi.lines().next().unwrap_or("-"));

    // Server TCP mini: satu task per klien
    let listener = TcpListener::bind("127.0.0.1:9000").await?;
    loop {
        let (mut sock, klien) = listener.accept().await?;
        tokio::spawn(async move {
            let mut buf = [0u8; 512];
            if let Ok(n) = sock.read(&mut buf).await {
                let balasan = b"HTTP/1.1 200 OK\r\nContent-Length: 12\r\n\r\nHalo, dunia!";
                let _ = sock.write_all(balasan).await;
                println!("melayani {klien}, {n} byte terbaca");
            }
        });
    }
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">baris pertama: [package]</pre>"
      ]
    },
    {
      type: "text",
      html: "<h3>Kapan pakai async, kapan tidak?</h3><table><thead><tr><th>Pakai async kalau...</th><th>Hindari async kalau...</th></tr></thead><tbody><tr><td>Ribuan koneksi I/O bersamaan (server, chat, proxy)</td><td><b>CPU-bound</b>: encoding video, kriptografi, kalkulasi berat</td></tr><tr><td>Menunggu jaringan/database/disk jadi pekerjaan dominan</td><td>Library blocking yang tidak punya versi async-nya</td></tr><tr><td>Butuh banyak task ringan tanpa ribuan thread</td><td>CLI kecil yang jalan sekali lalu selesai</td></tr><tr><td>Memakai framework web modern (Axum, actix-web)</td><td>Ingin kode paling mudah dibaca dan didebug</td></tr></tbody></table><p>Aturan praktis: <b>async menular.</b> Begitu satu fungsi <code>async</code>, pemanggilnya ikut <code>async</code> — karena itu pakai async di lapisan yang benar-benar butuh (biasanya server). Itulah kenapa semua handler di <b>Axum</b> berbentuk <code>async fn</code>: framework-nya yang meng-<code>await</code> handler di atas runtime Tokio, bukan kamu. Contoh server Axum lengkap ada di Pelajaran 25.</p>"
    },
    {
      type: "text",
      html: "<h3>Pola error di async</h3><ul><li><b>Tantangan async trait</b>: <code>async fn</code> di dalam trait belum bisa langsung dipakai bersama <code>Box&lt;dyn Trait&gt;</code> (bukan <i>object-safe</i>). Solusinya: crate <code>async-trait</code>, mengembalikan <code>Pin&lt;Box&lt;dyn Future ...&gt;&gt;</code>, atau trait generik (<code>impl Trait</code>).</li><li><code>JoinHandle</code> mengembalikan <code>Result&lt;T, JoinError&gt;</code> — kalau task panic atau dibatalkan, <code>await</code>-nya menghasilkan <code>Err</code> (mis. <code>task 1 panicked</code>). Untuk <code>?</code> sendiri tetap berfungsi normal: <code>async fn buka_file() -&gt; std::io::Result&lt;String&gt;</code>.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Contoh program mini: pelayan restoran versi async</h3><p>Tiga meja dilayani berbarengan, hasilnya dikirim lewat channel:</p>"
    },
    {
      type: "example",
      title: "Contoh — Contoh program mini: pelayan restoran versi async",
      lang: "rust",
      output: false,
      code: `use std::time::Duration;
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel(8);

    for meja in 1..=3u64 {
        let tx = tx.clone();
        tokio::spawn(async move {
            let lama = 30 * meja;
            tokio::time::sleep(Duration::from_millis(lama)).await;
            let _ = tx.send(format!("meja {meja} selesai setelah {lama} ms")).await;
        });
    }
    drop(tx); // penutup channel asli: loop berhenti saat semua pesan habis
    while let Some(pesan) = rx.recv().await {
        println!("{pesan}");
    }
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">meja 1 selesai setelah 30 ms
meja 2 selesai setelah 60 ms
meja 3 selesai setelah 90 ms</pre>`
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Lupa <code>.await</code> — future tidak pernah jalan, program \"sukses\" tapi tidak melakukan apa-apa (hanya muncul warning).</li><li>Mengira async bikin kode lebih cepat — async menghemat <i>menunggu</i>, bukan mempercepat komputasi.</li><li>Memanggil API blocking di dalam async (<code>std::thread::sleep</code>, <code>std::fs::read_to_string</code>, kunci <code>Mutex</code> lama) — satu panggilan itu memblokir seluruh thread runtime; pakai versi Tokio-nya.</li><li>Menulis <code>async fn main()</code> tanpa <code>#[tokio::main]</code> → error E0752.</li><li>Membuang nilai non-<code>Send</code> (<code>Rc</code>, <code>RefCell</code> yang dipinjam lintas <code>.await</code>) ke <code>tokio::spawn</code> → error <code>future cannot be sent between threads safely</code>.</li><li>Mengira <code>select!</code> menunggu semua cabang — yang kalah justru dibuang seketika.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Ubah contoh <code>tokio::spawn</code> agar mencatat waktu dengan <code>std::time::Instant</code> — buktikan total waktu 3 task <code>sleep</code> 40/80/120 ms sekitar 120 ms, bukan 240 ms.</li><li>Bungkus program mini di atas dengan <code>tokio::select!</code>: kalau tidak ada pesan dalam 100 ms, cetak <code>timeout — meja terlalu lama!</code>.</li><li>Jelaskan dengan kata-katamu sendiri kenapa <code>std::thread::sleep</code> di dalam <code>async fn</code> berbahaya, lalu tulis penggantinya yang aman.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Future</b>",
          "Nilai lazy yang menghasilkan hasil di kemudian hari saat di-<code>.await</code>."
        ],
        [
          "<b>async fn / .await</b>",
          "Fungsi yang bisa ditunda; <code>.await</code> menunggu hasil sebuah future."
        ],
        [
          "<b>Runtime</b>",
          "Executor + timer + driver I/O yang mengeksekusi future (mis. Tokio)."
        ],
        [
          "<b>Task</b>",
          "Future yang dijalankan di dalam runtime oleh <code>tokio::spawn</code>."
        ],
        [
          "<b>JoinHandle</b>",
          "Karcis untuk menunggu hasil sebuah task (dapat <code>Result</code>)."
        ],
        [
          "<b><code>join!</code> / <code>select!</code></b>",
          "Menunggu semua future / mengambil yang pertama selesai."
        ],
        [
          "<b>mpsc async</b>",
          "Channel satu-kirim-banyak-terima yang tidak memblokir thread."
        ]
      ]
    }
  ],
  recap: [
    "<b>Blocking</b> menahan thread; <b>non-blocking</b> melepas tungguan dan lanjut ke pekerjaan lain.",
    "<code>Future</code> itu <b>lazy</b> — baru berjalan saat di-<code>.await</code>; tanpa <code>.await</code> ia tidak melakukan apa pun.",
    "Bahasa hanya menyediakan <code>async</code>/<code>.await</code>/<code>Future</code>; <b>runtime Tokio</b> yang mengeksekusi (executor + timer + driver I/O).",
    "<code>tokio::spawn</code> untuk task paralel, <code>join!</code> untuk menunggu semua, <code>select!</code> untuk \"siapa cepat dia dapat\" (pola timeout).",
    "<code>tokio::sync::mpsc</code> adalah channel async yang tidak memblokir thread.",
    "Pakai async untuk <b>banyak I/O</b> (server, jaringan, database); tetap synchronous untuk CPU-bound dan CLI sederhana."
  ]
});
