/* ============================================================
   Pelajaran Fondasi & Async — Async Rust untuk Backend
   Sumber: materi/rustrestapi/02-async-rust-untuk-backend.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "async-rust-untuk-backend",
  title: "Async Rust untuk Backend",
  chapter: "Fondasi & Async",
  duration: "15 menit",
  intro: [
    "Bayangkan restoran dengan dua model: satu loket melayani pelanggan berikutnya hanya setelah pelanggan selesai, atau satu petugas yang menerima pesanan lalu menyerahkannya ke dapur sambil mengambil pesanan berikutnya tanpa menunggu makanan matang. Model kedua inilah asynchronous — server tidak diam saat menunggu database atau jaringan.",
    "<code>Future</code> adalah objek yang menyimpan \"pekerjaan yang belum selesai\" beserta state-nya. Menulis <code>async fn</code> berarti mendeklarasikan fungsi yang menghasilkan future, dan menambahkan <code>.await</code> pada titik itu kamu berkata: jalankan sampai selesai, atau tunda bila masih menunggu."
  ],
  objectives: [
    "Menjelaskan perbedaan synchronous dan asynchronous beserta kapan masing-masing tepat dipakai.",
    "Mendeskripsikan <code>Future</code>, <code>async fn</code>, dan <code>.await</code> serta urutan eksekusinya.",
    "Menjalankan kode async dengan Tokio runtime lewat <code>#[tokio::main]</code>.",
    "Menjalankan beberapa pekerjaan bersamaan dengan <code>tokio::spawn</code>, <code>tokio::join!</code>, dan <code>tokio::select!</code>.",
    "Menjelaskan batasan trait <code>Send</code> pada future yang berpindah antar task.",
    "Menangani error, timeout, dan cancellation pada operasi async.",
    "Menjelaskan kenapa operasi I/O dan database tidak boleh memblokir executor."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 1 (environment &amp; struktur proyek), dasar Rust (fungsi, <code>Result</code>, trait), dan pemahaman dasar HTTP</p>"
    },
    {
      type: "text",
      html: "<h3>Antrean, bukan loket</h3><p>Backend Rust membutuhkan model itu karena satu proses harus melayani ribuan request secara bersamaan. Kalau tiap request memblokir thread saat menunggu query MariaDB, jumlah thread membengkak dan server jatuh. Dengan async, request yang menunggu melepas kendali executor sehingga thread yang sama bisa melayani request lain.</p><table><thead><tr><th>Aspek</th><th>Synchronous</th><th>Asynchronous</th></tr></thead><tbody><tr><td>Alur kerja</td><td>satu pekerjaan selesai, baru berikutnya</td><td>pekerjaan ditunda saat menunggu</td></tr><tr><td>Cocok untuk</td><td>CLI, komputasi berat</td><td>server, database, jaringan</td></tr><tr><td>Bentuk kode di Rust</td><td>fungsi biasa</td><td><code>async fn</code> yang menghasilkan <code>Future</code></td></tr><tr><td>Pelaksanaan</td><td>langsung di thread</td><td>butuh runtime seperti Tokio</td></tr></tbody></table><p>Rust tidak menjalankan async secara otomatis: <code>async fn</code> hanya membuat rencana kerja, dan rencana itu baru dijalankan oleh runtime. Di Axum dan SQLx seluruh permukaan API-nya async, jadi memahami konsep ini adalah prasyarat untuk membaca kode tutorial berikutnya.</p>"
    },
    {
      type: "text",
      html: "<h3>Future, async fn, dan .await</h3>"
    },
    {
      type: "example",
      title: "Contoh — Future, async fn, dan .await",
      lang: "rust",
      output: false,
      code: `use tokio::time::{sleep, Duration};

async fn ambil_nama() -> String {
    // simulasi menunggu jaringan — melepas kendali, tidak memblokir thread
    sleep(Duration::from_millis(50)).await;
    "Budi".to_string()
}

#[tokio::main]
async fn main() {
    let nama = ambil_nama().await;
    println!("Halo, {nama}!");
}`,
      explain: [
        "Tanpa <code>.await</code> fungsi async tidak pernah dijalankan, hanya object future-nya dibuat. Makanya compiler memberi peringatan <code>unused_must_use</code> bila kamu lupa; peringatan itu harus selalu dianggap serius karena bug-nya sunyi — kode tetap terkompilasi tetapi tidak melakukan apa pun.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">Halo, Budi!</pre>",
        "Atribut <code>#[tokio::main]</code> mengubah <code>main</code> biasa menjadi fungsi yang membuat runtime Tokio lalu menjalankan body-nya sebagai task pertama. Karena itu fungsi <code>main</code> pun bisa memakai <code>.await</code> walau deklarasinya tidak tertulis <code>async fn main()</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Tokio sebagai runtime</h3><p>Tokio adalah async runtime yang dipakai Axum, SQLx, dan hampir seluruh ekosistem backend Rust. Tugasnya mengelola thread, timer, dan I/O bersambung, lalu menjalankan ribuan future di atas jumlah thread yang sedikit.</p>"
    },
    {
      type: "example",
      title: "Contoh — Tokio sebagai runtime",
      lang: "toml",
      output: false,
      code: `[dependencies]
tokio = { version = "1", features = ["full"] }`,
      explain: [
        "Fitur <code>full</code> mengaktifkan seluruh modul Tokio: <code>rt</code> (runtime), <code>macros</code> (atribut <code>#[tokio::main]</code>), <code>time</code> (sleep dan timeout), <code>net</code> (TCP listener), serta <code>sync</code> (semaphore dan channel). Untuk proyek produksi kamu bisa mengecualikan modul yang tidak dipakai agar waktu kompilasi lebih singkat, tetapi untuk belajar biarkan <code>full</code> dulu.",
        "Setelah dependency ini masuk <code>Cargo.toml</code>, seluruh contoh pada pelajaran ini bisa dijalankan dengan <code>cargo run</code>. Axum di pelajaran berikutnya juga berdiri di atas runtime yang sama, jadi tidak ada runtime kedua yang perlu dipasang."
      ]
    },
    {
      type: "text",
      html: "<h3>Task dengan tokio::spawn</h3><p><code>tokio::spawn</code> membuat task baru yang berjalan sendiri di luar alur pemanggil, lalu mengembalikan <code>JoinHandle</code> untuk menunggu hasilnya. Pola ini dipakai ketika beberapa pekerjaan tidak saling bergantung dan boleh berjalan bersamaan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Task dengan tokio::spawn",
      lang: "rust",
      output: false,
      code: `#[tokio::main]
async fn main() {
    let tugas = tokio::spawn(async {
        let hasil = ambil_nama().await;
        format!("task selesai: {hasil}")
    });

    // JoinHandle sendiri adalah future: .await menunggu task itu selesai
    match tugas.await {
        Ok(pesan) => println!("{pesan}"),
        Err(gagal) => println!("task gagal: {gagal}"),
    }
}`,
      explain: [
        "Bila task dibatalkan atau panic, <code>.await</code> pada <code>JoinHandle</code> mengembalikan <code>Err</code> — beda dengan error dari dalam async block yang muncul sebagai <code>Ok(Err(...))</code>. Selalu tangani keduanya agar crash satu task tidak hilang diam-diam.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">task selesai: Budi</pre>",
        "Perbedaan kuncinya: <code>spawn</code> menyerahkan task ke runtime dan hasilnya diambil belakangan, sedangkan menjalankan future secara langsung dengan <code>.await</code> menyelesaikannya di task yang sama sebelum kode berikutnya jalan."
      ]
    },
    {
      type: "text",
      html: "<h3>join! dan select!</h3><p>Saat dua pekerjaan harus selesai bersama pakailah <code>tokio::join!</code>; saat hanya butuh hasil tercepat pakailah <code>tokio::select!</code>. Keduanya berjalan di task yang sama, jadi tidak menambah thread.</p>"
    },
    {
      type: "example",
      title: "Contoh — join! dan select!",
      lang: "rust",
      output: false,
      code: `#[tokio::main]
async fn main() {
    // (1) join! — jalankan bersamaan, tunggu keduanya selesai
    let (a, b) = tokio::join!(ambil_nama(), ambil_nama());
    println!("dua hasil: {a}, {b}");

    // (2) select! — ambil yang pertama selesai, batalkan sisanya
    tokio::select! {
        hasil = ambil_nama() => println!("pemenang: {hasil}"),
        _ = tokio::time::sleep(std::time::Duration::from_millis(10)) =>
            println!("sleep menang, task lain dibatalkan"),
    }
}`,
      explain: [
        "<code>join!</code> menunggu seluruh cabang dan mengembalikan tuple hasilnya, jadi semua cabang pasti selesai. <code>select!</code> menghentikan cabang yang kalah begitu satu cabang menang — inilah mekanisme pembatalan bawaan yang membuat kamu bisa memasang batas waktu pada operasi mana pun.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">dua hasil: Budi, Budi
sleep menang, task lain dibatalkan</pre>`,
        "Keluaran pertama membuktikan kedua <code>ambil_nama()</code> berjalan bersamaan, sedangkan keluaran kedua menunjukkan cabang <code>sleep</code> menang lebih dulu sehingga task yang kalah langsung dibatalkan tanpa menyisakan pekerjaan menggantung."
      ]
    },
    {
      type: "text",
      html: "<h3>Trait Send: batas future yang berpindah task</h3><p>Karena task hasil <code>spawn</code> bisa dieksekusi di thread mana pun, future-nya wajib memenuhi trait <code>Send</code> yang berarti seluruh data di dalamnya aman dipindahkan antar thread. Batasan ini yang membuat error <code>Send</code> muncul di kode async yang tampaknya benar.</p><ul><li>Task hasil <code>tokio::spawn</code> wajib <code>Send</code>, sehingga semua value yang ditahan melewati <code>.await</code> harus <code>Send</code>.</li><li><code>.await</code> di task yang sama tidak menuntut <code>Send</code>, cukup data itu hidup di stack task tersebut.</li><li>Penyebab error paling sering: membawa kunci <code>Mutex</code> atau guard lain melewati titik <code>.await</code>.</li><li>Solusinya: selesaikan pekerjaan berbagi data sebelum <code>.await</code>, atau batasi ke satu thread dengan <code>LocalSet</code>.</li></ul><p>Error compiler-nya biasanya panjang dan menyebut <code>future is not Send</code>. Baca bagian paling bawah pesan itu: di situ biasanya tertulis baris <code>.await</code> mana yang menahan data bermasalah.</p>"
    },
    {
      type: "text",
      html: "<h3>Error pada operasi async</h3><p>Operasi async di Rust tetap memakai <code>Result&lt;T, E&gt;</code> seperti kode biasa. Perbedaannya hanya satu: karena hasilnya baru tersedia setelah <code>.await</code>, penanganan error juga terjadi setelah <code>.await</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Error pada operasi async",
      lang: "rust",
      output: false,
      code: `async fn ambil_user(id: i64) -> Result<String, String> {
    if id > 0 {
        Ok(format!("user {id}"))
    } else {
        Err("id tidak valid".to_string())
    }
}

#[tokio::main]
async fn main() {
    match ambil_user(7).await {
        Ok(user) => println!("{user}"),
        Err(gagal) => println!("gagal: {gagal}"),
    }
}`,
      explain: [
        "Operator <code>?</code> tetap berlaku di dalam <code>async fn</code>, jadi fungsi async bisa menyebarkan error ke pemanggil dengan pola yang sama seperti fungsi biasa. Di Pelajaran 5 pola ini dipakai untuk meneruskan <code>sqlx::Error</code> dari query ke handler.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">user 7</pre>",
        "Karena <code>id</code> bernilai positif, cabang <code>Ok</code> yang dicetak; ganti pemanggilan menjadi <code>ambil_user(0).await</code> dan keluarannya berubah menjadi <code>gagal: id tidak valid</code>. Pola <code>match</code> inilah yang nanti dipakai handler untuk membedakan data ditemukan, tidak ditemukan, dan query gagal."
      ]
    },
    {
      type: "text",
      html: "<h3>Timeout dan cancellation</h3><p>Operasi yang menunggu jaringan atau database harus selalu punya batas waktu. Tanpa timeout, satu query yang menggantung bisa menahan request sampai client menyerah lebih dulu. Tokio menyediakan timeout sekaligus pembatalan otomatis untuk future di dalamnya.</p>"
    },
    {
      type: "example",
      title: "Contoh — Timeout dan cancellation",
      lang: "rust",
      output: false,
      code: `use tokio::time::{timeout, Duration};

async fn query_lambat() -> Result<&'static str, String> {
    tokio::time::sleep(Duration::from_millis(300)).await; // simulasi query berat
    Ok("1000 baris")
}

#[tokio::main]
async fn main() {
    match timeout(Duration::from_millis(100), query_lambat()).await {
        Ok(Ok(data)) => println!("sukses: {data}"),
        Ok(Err(gagal)) => println!("query gagal: {gagal}"),
        Err(_) => println!("melebihi 100 ms, operasi dibatalkan"),
    }
}`,
      explain: [
        "Hasil <code>timeout</code> punya dua lapis <code>Ok</code>: lapis luar membedakan \"selesai dalam batas waktu\" dan \"melebihi batas\", lapis dalam membawa error dari operasinya sendiri. Begitu batas waktu tercapai, future di dalamnya dibatalkan — tidak ada query yang terus berjalan tanpa pengawasan.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">melebihi 100 ms, operasi dibatalkan</pre>",
        "Percobaan lanjutan yang layak dicoba: ubah batas waktu menjadi 500 ms dan keluarannya berubah menjadi <code>sukses: 1000 baris</code>, bukti bahwa timeout hanya membatalkan bila operasi benar-benar terlambat. Angka inilah yang akan kamu pasang pada query database di pelajaran berikutnya."
      ]
    },
    {
      type: "text",
      html: "<h3>I/O dan database tidak boleh memblokir executor</h3><p>Executor Tokio hanya memiliki sedikit thread yang harus tetap sibuk melayani request. Satu panggilan blocking yang berjalan di dalamnya menahan seluruh task pada thread itu, jadi aturannya sederhana: operasi async di-<code>await</code>, operasi blocking dipindahkan jauh dari executor.</p><table><thead><tr><th>Operasi</th><th>Memblokir executor?</th><th>Alternatif yang benar</th></tr></thead><tbody><tr><td>Query MariaDB lewat SQLx</td><td>Tidak (sudah async)</td><td>langsung <code>.await</code></td></tr><tr><td><code>std::thread::sleep</code></td><td>Ya</td><td><code>tokio::time::sleep</code></td></tr><tr><td><code>std::fs::read_to_string</code></td><td>Ya</td><td><code>tokio::fs</code> atau <code>spawn_blocking</code></td></tr><tr><td>Parsing atau hashing data besar</td><td>Ya</td><td>pindahkan ke <code>spawn_blocking</code></td></tr></tbody></table><p>SQLx dirancang async sehingga <code>.await</code> pada query tidak memblokir thread — driver yang menangani penungguan secara non-blocking. Sebaliknya, membaca file besar dengan <code>std::fs</code> di dalam handler akan membekukan satu thread Tokio selama proses berlangsung.</p>"
    },
    {
      type: "text",
      html: "<h3>Lab: simulasi service berlatensi</h3><p>Tulis simulasi service yang membutuhkan waktu 200 ms per pemanggilan, lalu jalankan dua pemanggilan secara bersamaan dan ukur durasinya. Bila async bekerja, total waktunya mendekati 200 ms, bukan 400 ms.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab: simulasi service berlatensi",
      lang: "rust",
      output: false,
      code: `use tokio::time::{sleep, Duration};

async fn hitung_total(id: i64) -> i64 {
    // simulasi query database yang memakan waktu 200 ms
    sleep(Duration::from_millis(200)).await;
    id * 10
}

#[tokio::main]
async fn main() {
    let mulai = std::time::Instant::now();
    let (a, b) = tokio::join!(hitung_total(1), hitung_total(2));
    println!("total: {a}, {b}");
    println!("durasi: {} ms", mulai.elapsed().as_millis());
}`,
      explain: [
        "Tanpa <code>join!</code>, kedua pemanggilan berjalan berurutan dan durasinya menjumlah menjadi sekitar 400 ms. Dengan <code>join!</code> keduanya berjalan bersamaan pada timer yang sama sehingga durasinya sekitar 200 ms — inilah bentuk sederhana dari apa yang dilakukan Axum untuk melayani banyak request sekaligus.",
        "Simpan kode ini sebagai <code>main.rs</code> di proyek yang dependency Tokio-nya sudah kita pasang tadi, pastikan tidak ada peringatan <code>unused</code> dari compiler sebelum melanjutkan."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab: simulasi service berlatensi",
      lang: "bash",
      output: false,
      code: "cargo run",
      explain: [
        "Jalankan perintah itu di direktori proyekmu; Cargo mengompilasi dulu bila ada perubahan lalu mengeksekusi fungsi <code>main</code>. Perhatikan angka durasi pada keluaran, karena nilai itu bukti langsung bahwa kedua task benar-benar berjalan bersamaan.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">total: 10, 20
durasi: 201 ms</pre>`,
        "Angka durasi sedikit melewati 200 ms karena ada overhead scheduler, dan itu normal. Kalau keluarannya mendekati 400 ms, berarti kamu menjalankan kedua fungsi secara serial tanpa <code>join!</code>."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Memanggil API blocking seperti <code>std::thread::sleep</code> atau <code>std::fs</code> di dalam <code>async fn</code> — executor ikut membeku.</li><li>Lupa menulis <code>.await</code> pada fungsi async — future tidak pernah dijalankan walau kode tetap terkompilasi.</li><li>Menjalankan operasi jaringan atau query tanpa timeout sehingga request menggantung tanpa batas.</li><li>Membawa kunci <code>Mutex</code> melewati titik <code>.await</code> sehingga muncul error <code>future is not Send</code>.</li><li>Mengira <code>tokio::join!</code> menambah thread baru — keduanya berjalan pada task yang sama.</li><li>Menangani hanya <code>Ok</code> dari <code>JoinHandle</code> dan mengabaikan <code>Err</code> saat task panic atau dibatalkan.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Jelaskan dalam 2 kalimat perbedaan <code>async fn</code> dan pemanggilan <code>fn</code> biasa.</li><li>Kapan kamu memilih <code>tokio::join!</code> dan kapan memilih <code>tokio::select!</code>? Berikan satu contoh masing-masing.</li><li>Ubah lab tadi agar memakai <code>tokio::spawn</code> untuk kedua hitungan, lalu bandingkan hasil durasinya.</li><li>Tulis potongan kode timeout 50 ms untuk fungsi <code>ambil_nama()</code> dan sebutkan jenis nilai yang dikembalikan <code>timeout</code>.</li><li>Sebutkan dua operasi yang memblokir executor beserta pengganti async-nya.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Future</b>",
          "Objek yang menyimpan pekerjaan async beserta state-nya sampai di-<code>await</code>."
        ],
        [
          "<b>async/await</b>",
          "Sintaks menulis dan menunggu operasi asynchronous."
        ],
        [
          "<b>Runtime</b>",
          "Pengelola thread, timer, dan I/O tempat future dijalankan (Tokio)."
        ],
        [
          "<b>Task</b>",
          "Unit pekerjaan async yang berjalan di runtime, kadang di thread lain."
        ],
        [
          "<b>Send</b>",
          "Trait yang menandai tipe aman dipindahkan antar thread."
        ],
        [
          "<b>Cancellation</b>",
          "Penghentian future yang belum selesai, misalnya saat timeout."
        ],
        [
          "<b>Executor</b>",
          "Bagian runtime yang men-delegate task ke thread yang tersedia."
        ]
      ]
    }
  ],
  recap: [
    "Synchronous menunggu satu pekerjaan selesai; asynchronous menunda pekerjaan yang sedang menunggu I/O.",
    "<code>async fn</code> menghasilkan <code>Future</code>, dan <code>.await</code> adalah titik penyerahan kendali ke runtime.",
    "Tokio adalah runtime yang menjalankan future; <code>#[tokio::main]</code> memasangnya di <code>main</code>.",
    "<code>tokio::spawn</code> memisahkan pekerjaan ke task lain, <code>join!</code> menunggu semua cabang, <code>select!</code> mengambil yang tercepat lalu membatalkan sisanya.",
    "Task hasil <code>spawn</code> wajib memenuhi trait <code>Send</code>.",
    "Error async tetap <code>Result</code> dan ditangani setelah <code>.await</code>; <code>timeout</code> menambahkan pembatalan otomatis.",
    "Query database async (SQLx) tidak memblokir; operasi blocking harus dipindahkan ke <code>spawn_blocking</code>."
  ]
});
