/* ============================================================
   Pelajaran Fase 5 — Fearless Concurrency
   Sumber: materi/rust/21-concurrency.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "concurrency",
  title: "Fearless Concurrency",
  chapter: "Fase 5 — Fungsional & Konkurensi",
  duration: "25 menit",
  intro: [
    "Bahasa lain punya jargon \"thread safety\" yang isinya daftar larangan: <i>jangan</i> sentuh variabel dari dua thread, <i>jangan</i> lupa kunci mutex, <i>jangan</i> lupa join. Kalau lupa satu, program rusak di tengah jalan dan sulit direproduksi.",
    "Thread baru tidak otomatis tahu soal variabel di <code>main</code>. Pindahkan data ke dalam closure:"
  ],
  objectives: [
    "Menjelaskan kenapa Rust disebut <i>fearless concurrency</i> (ownership + <code>Send</code>/<code>Sync</code>).",
    "Membuat thread dengan <code>std::thread::spawn</code>, menunggunya dengan <code>JoinHandle::join</code>, dan mengirim data lewat closure <code>move</code>.",
    "Memakai message passing dengan channel <code>std::sync::mpsc</code> (termasuk banyak producer).",
    "Memakai <code>Mutex&lt;T&gt;</code> dan menggabungkannya dengan <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> untuk counter bersama yang aman.",
    "Membaca error E0277 \"<code>cannot be sent between threads safely</code>\" dan tahu penyebabnya.",
    "Mengenali deadlock, kenapa Rust tidak mencegahnya, dan cara menghindarinya."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 20 (Smart Pointers), Pelajaran 10 (Error Handling), dasar ownership (Pelajaran 5)</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: kenapa \"fearless\"?</h3><p>Rust memindahkan larangan itu ke <b>compiler</b>. Aturan ownership yang kamu kuasai di Pelajaran 5–7 berlaku persis sama di multi-thread: tidak ada data yang bisa \"dipakai berdua\" tanpa aturan jelas. Ditambah dua trait kecil — <code>Send</code> dan <code>Sync</code> — kompiler akan <b>menolak</b> kode berbahaya sebelum program jalan.</p><blockquote><b>Fearless concurrency = aturan ownership yang sama, ditegakkan di seluruh thread.</b></blockquote>"
    },
    {
      type: "text",
      html: "<h3>Thread pertama</h3>"
    },
    {
      type: "example",
      title: "Contoh — Thread pertama",
      lang: "rust",
      output: false,
      code: `use std::thread;
use std::time::Duration;

fn main() {
    let pekerja = thread::spawn(|| {
        for i in 1..=3 {
            println!("  pekerja: {}", i);
            thread::sleep(Duration::from_millis(100));
        }
    });

    for i in 1..=3 {
        println!("utama: {}", i);
        thread::sleep(Duration::from_millis(150));
    }

    pekerja.join().unwrap(); // tunggu pekerja selesai
    println!("selesai");
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">utama: 1
  pekerja: 1
utama: 2
  pekerja: 2
  pekerja: 3
utama: 3
selesai</pre>`
      ]
    },
    {
      type: "text",
      html: "<ul><li><code>thread::spawn(closure)</code> langsung menjalankan thread baru dan mengembalikan <b><code>JoinHandle</code></b> — \"tanda terima\" untuk menunggunya.</li><li><code>.join().unwrap()</code> memblokir thread pemanggil sampai thread itu selesai, sekaligus mengembalikan nilainya (atau error kalau thread-nya panik).</li><li><code>thread::sleep</code> dipakai di sini untuk <b>mensimulasikan kerja</b> — tanpa sleep, urutan kedua thread sulit terlihat karena terlalu cepat.</li></ul><h4>Menangkap data: closure <code>move</code></h4>"
    },
    {
      type: "example",
      title: "Contoh — Menangkap data: closure move",
      lang: "rust",
      output: false,
      code: `use std::thread;

fn main() {
    let data = vec![1, 2, 3, 4];

    let pekerja = thread::spawn(move || {
        let total: i32 = data.iter().sum();
        println!("total = {}", total);
    });

    pekerja.join().unwrap();
    // println!("{:?}", data); // ERROR E0382: data sudah dipindahkan ke thread
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">total = 10</pre>",
        "<code>move</code> wajib di sini: thread baru hidup sendiri, jadi data harus <b>pindah kepemilikan</b> — persis alasan yang sama seperti closure di Pelajaran 18."
      ]
    },
    {
      type: "text",
      html: "<h3>Message passing: \"jangan sentuh, kirim saja\"</h3><p>Pola kedua: alih-alih berbagi data, <b>kirim pesan</b> lewat channel (<i>pipa</i>). <code>mpsc</code> = <i>multiple producer, single consumer</i> — banyak pengirim, satu penerima.</p>"
    },
    {
      type: "example",
      title: "Contoh — Message passing: \"jangan sentuh, kirim saja\"",
      lang: "rust",
      output: false,
      code: "use std::sync::mpsc;\nuse std::thread;\nuse std::time::Duration;\n\nfn main() {\n    let (tx, rx) = mpsc::channel();\n\n    thread::spawn(move || {\n        let pesan = vec![\"halo\", \"dari\", \"thread\"];\n        for p in pesan {\n            tx.send(p).unwrap();\n            thread::sleep(Duration::from_millis(100));\n        }\n    }); // `tx` pindah ke thread ini; saat selesai, sender ikut ditutup\n\n    for p in rx {\n        println!(\"diterima: {}\", p);\n    }\n}",
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">diterima: halo
diterima: dari
diterima: thread</pre>`
      ]
    },
    {
      type: "text",
      html: "<ul><li><code>send()</code> mengirim <code>Result</code> — <code>unwrap</code> menangani kasus receiver sudah dibuang.</li><li><code>rx</code> sendiri mengimplementasikan <code>Iterator</code>, jadi <code>for p in rx</code> berhenti otomatis saat <b>semua</b> sender ditutup.</li><li>Banyak producer? Cukup <code>clone</code> sender-nya:</li></ul>"
    },
    {
      type: "example",
      title: "Contoh — Message passing: \"jangan sentuh, kirim saja\"",
      lang: "rust",
      output: false,
      code: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    let tx2 = tx.clone(); // producer kedua — tx asli tetap hidup

    thread::spawn(move || {
        tx.send("dari producer 1").unwrap();
    });
    thread::spawn(move || {
        tx2.send("dari producer 2").unwrap();
    });

    for p in rx {
        println!("{}", p);
    }
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">dari producer 1
dari producer 2</pre>`,
        "(Urutan dua baris itu bisa terbalik — dua thread berjalan bebas.)"
      ]
    },
    {
      type: "text",
      html: "<h3>Shared state: <code>Mutex&lt;T&gt;</code> + <code>Arc&lt;Mutex&lt;T&gt;&gt;</code></h3><p>Kadang pesan tidak praktis dan data memang harus dibagi. <b><code>Mutex&lt;T&gt;</code></b> (mutual exclusion) mengunci data: hanya <b>satu</b> yang boleh menulis pada satu waktu, yang lain antre di <code>lock()</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Shared state: Mutex<T> + Arc<Mutex<T>>",
      lang: "rust",
      output: false,
      code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = Vec::new();

    for _ in 0..5 {
        let counter = Arc::clone(&counter);
        handles.push(thread::spawn(move || {
            let mut num = counter.lock().unwrap(); // kunci di sini
            *num += 1;
        })); // guard otomatis dilepas saat keluar scope
    }

    for h in handles {
        h.join().unwrap();
    }

    println!("hasil = {}", *counter.lock().unwrap()); // 5
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">hasil = 5</pre>",
        "Kenapa dibungkus <code>Arc&lt;Mutex&lt;T&gt;&gt;</code>? Tiga lapis tugas berbeda:"
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Lapis</th><th>Tugas</th></tr></thead><tbody><tr><td><code>Mutex&lt;T&gt;</code></td><td><b>Eksklusif</b> — satu penulis dalam satu waktu</td></tr><tr><td><code>Arc&lt;T&gt;</code></td><td><b>Dibagi</b> — banyak thread punya izin memegang, umur dihitung atomik</td></tr><tr><td><code>T</code> (mis. <code>i32</code>)</td><td>Data yang sebenarnya</td></tr></tbody></table><p><code>lock()</code> mengembalikan <code>Result&lt;MutexGuard, PoisonError&gt;</code>:</p><ul><li><b><code>Ok(guard)</code></b> — kunci milikmu, akses lewat <code>*guard</code>. <code>MutexGuard</code> melepas kunci otomatis saat keluar scope (RAII).</li><li><b><code>Err</code> (poisoned)</b> — terjadi kalau thread yang memegang kunci <b>panik</b> di tengah. Rust \"meracuni\" kunci itu supaya data tidak dianggap valid; kamu bisa <code>.unwrap()</code> (panik) atau <code>poisoned.into_inner()</code> untuk tetap melanjutkan dengan data apa adanya.</li></ul>"
    },
    {
      type: "text",
      html: "<h3><code>Send</code> dan <code>Sync</code> — dua trait yang menegakkan semuanya</h3><ul><li><b><code>Send</code></b>: tipe ini boleh <b>dipindahkan</b> ke thread lain (ownership aman berpindah).</li><li><b><code>Sync</code></b>: tipe ini boleh <b>dipinjam bersama</b> (<code>&amp;T</code>) oleh banyak thread sekaligus.</li></ul><p>Sebagian besar tipe standar memenuhi keduanya — itu sebabnya multi-thread terasa \"fearless\". Yang tidak: <code>Rc&lt;T&gt;</code> (hitungannya tidak atomik), <code>RefCell&lt;T&gt;</code> (cek runtime bukan thread-safe), <code>Cell</code>, dan turunannya.</p><p>Coba paksakan <code>Rc</code> masuk thread:</p>"
    },
    {
      type: "example",
      title: "Contoh — Send dan Sync — dua trait yang menegakkan semuanya",
      lang: "rust",
      output: false,
      code: `use std::rc::Rc;
use std::sync::Mutex;
use std::thread;

fn main() {
    let data = Rc::new(Mutex::new(0));
    let handle = thread::spawn(move || {
        let mut d = data.lock().unwrap();
        *d += 1;
    });
    handle.join().unwrap();
}`,
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">error[E0277]: `Rc&lt;Mutex&lt;i32&gt;&gt;` cannot be sent between threads safely\n --&gt; src/main.rs:6:21\n  |\n6 |     let handle = thread::spawn(move || {\n  |                   ^^^^^^^^^^^^^^^^^^^^^ within this `{closure}`\n  |\n  = help: the trait `Send` is not implemented for `Rc&lt;Mutex&lt;i32&gt;&gt;`\n  = note: required because it appears within the type `{closure}`\nnote: required by a bound in `thread::spawn`</pre>",
        "Pesan error-nya sudah menyebut akar masalah dan obatnya: ganti <code>Rc</code> → <b><code>Arc</code></b>. Inilah \"fearless\" yang dimaksud: bug race condition berubah jadi pesan kompilasi yang bisa kamu baca sambil minum kopi."
      ]
    },
    {
      type: "text",
      html: "<h3>Deadlock: satu-satunya yang tidak dicegah Rust</h3><p>Rust mencegah <i>data race</i> (akses tak terkontrol ke memori yang sama). <b>Deadlock</b> — dua thread saling menunggu kunci milik satu sama lain — <b>bukan masalah memori</b>, jadi tetap bisa kamu tulis:</p>"
    },
    {
      type: "example",
      title: "Contoh — Deadlock: satu-satunya yang tidak dicegah Rust",
      lang: "rust",
      output: false,
      code: `use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

fn main() {
    let a = Arc::new(Mutex::new(1));
    let b = Arc::new(Mutex::new(2));

    let a1 = Arc::clone(&a);
    let b1 = Arc::clone(&b);
    let t1 = thread::spawn(move || {
        let _ga = a1.lock().unwrap();
        println!("t1 mengunci A");
        thread::sleep(Duration::from_millis(50));
        let _gb = b1.lock().unwrap(); // menunggu B
    });

    let a2 = Arc::clone(&a);
    let b2 = Arc::clone(&b);
    let t2 = thread::spawn(move || {
        let _gb = b2.lock().unwrap();
        println!("t2 mengunci B");
        thread::sleep(Duration::from_millis(50));
        let _ga = a2.lock().unwrap(); // menunggu A
    });

    t1.join().unwrap();
    t2.join().unwrap();
}`,
      explain: [
        `<b>Output:</b><pre style="margin:6px 0 0;white-space:pre-wrap">t1 mengunci A
t2 mengunci B
^C</pre>`,
        "Program <b>menggantung selamanya</b>: t1 memegang A menunggu B, t2 memegang B menunggu A. Rust tidak memberi peringatan — tidak ada panic, tidak ada error.",
        "<b>Cara menghindari: urutan lock yang konsisten.</b> Kalau semua thread selalu mengunci A <i>lalu</i> B (tidak pernah kebalikannya), tidak akan pernah ada saling tunggu. Pola lain yang umum: satu mutex untuk seluruh state terkait (murah, tapi kunci lebih lama), atau timeout lewat <code>try_lock()</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Peta ke Fase 6: async sebagai alternatif thread</h3><p>Thread itu berat: tiap koneksi butuh stack ± 1 MB dan konteks switch. Untuk I/O (membaca jaringan, menunggu klien), <b>banyak thread menganggur menunggu</b>. Async Rust mengganti model itu: satu thread bisa menangani ribuan koneksi dengan <i>runtime</i> yang menjadwalkan pekerjaan saat data siap (<code>Future</code>, <code>async</code>/<code>.await</code>).</p><table><thead><tr><th>Model</th><th>Cocok untuk</th></tr></thead><tbody><tr><td>Thread (pelajaran ini)</td><td>CPU-bound, paralelisasi sederhana, jumlah pekerja terbatas</td></tr><tr><td>Async + Tokio (Pelajaran 23)</td><td>I/O-bound dalam jumlah besar: server, client, scraping</td></tr></tbody></table>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Lupa <code>move</code> saat closure thread memakai variabel dari luar → ditolak kompilasi (data harus dimiliki thread itu) atau justru tidak sengaja memakai versi yang sudah dipindahkan (E0382).</li><li>Lupa <code>.join()</code> — thread dibiarkan begitu saja; program utama bisa selesai lebih dulu dan hasil thread hilang tanpa diperiksa.</li><li>Mengira <code>Mutex</code> mencegah deadlock — <code>Mutex</code> hanya mencegah <i>data race</i>; deadlock soal urutan kunci, urusanmu.</li><li>Menyimpan <code>Rc</code>/<code>RefCell</code> untuk data lintas thread → E0277; gunakan <code>Arc</code>/<code>Mutex</code>.</li><li>Memanggil <code>lock().unwrap()</code> tanpa sadar bisa panic ganda — sekali poison, semua <code>.unwrap()</code> berikutnya ikut panik.</li><li>Mengunci dalam waktu lama (mis. menulis log atau sleep sambil memegang <code>guard</code>) — kunci dipegang sesingkat mungkin, keluarkan dari <code>guard</code> selesai dipakai.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>Dua thread saling sapa</b> (± 8 menit): buat channel, thread pertama mengirim 3 pesan \"dari A\", thread kedua mengirim 3 pesan \"dari B\", main mencetak semua pesan yang masuk.</li><li><b>Counter dengan <code>Arc&lt;Mutex&gt;</code></b> (± 10 menit): ubah counter 5 thread di atas menjadi 10 thread yang masing-masing menambah <code>*num += 3</code>. Cetak hasil akhirnya (harus 30) dan pastikan tidak ada <code>sleep</code> sambil kunci dipegang.</li><li><b>Perbaiki deadlock</b> (± 7 menit): tuliskan versi aman dari kode deadlock di atas dengan menyeragamkan urutan lock (t1 dan t2 sama-sama mengunci A lalu B), lalu jalankan — program harus selesai normal.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Thread</b>",
          "Jalur eksekusi terpisah dalam satu proses."
        ],
        [
          "<b><code>JoinHandle</code></b>",
          "Karcis untuk menunggu thread selesai (<code>join()</code>)."
        ],
        [
          "<b>Channel</b>",
          "Pipa pesan antar thread (<code>mpsc</code>)."
        ],
        [
          "<b><code>Mutex&lt;T&gt;</code></b>",
          "Kunci eksklusif — hanya satu yang boleh mengakses datanya."
        ],
        [
          "<b><code>Arc&lt;T&gt;</code></b>",
          "Reference counting atomik, aman lintas thread."
        ],
        [
          "<b>Poisoned</b>",
          "Status kunci saat pemegangnya panik; akses selanjutnya ditolak."
        ],
        [
          "<b><code>Send</code> / <code>Sync</code></b>",
          "Trait penanda aman pindah / aman dipinjam antar thread."
        ],
        [
          "<b>Deadlock</b>",
          "Dua pihak saling menunggu selamanya, tanpa progres."
        ]
      ]
    }
  ],
  recap: [
    "Fearless concurrency = ownership + <code>Send</code>/<code>Sync</code>, jadi data race jadi error kompilasi.",
    "Thread: <code>thread::spawn(closure)</code> → <code>JoinHandle</code> → <code>.join()</code>; data lewat closure <code>move</code>; <code>thread::sleep</code> untuk simulasi kerja.",
    "Channel <code>mpsc</code>: <code>channel()</code> → <code>tx</code>/<code>rx</code>, <code>send</code>/<code>recv</code>, banyak producer dengan <code>tx.clone()</code>.",
    "<code>Mutex&lt;T&gt;</code>: satu penulis, <code>lock()</code> → <code>Ok(guard)</code> / <code>Err(poisoned)</code>; <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> = dibagi + aman thread + eksklusif.",
    "<code>Send</code> = aman dipindah ke thread lain, `Sync = aman dipinjam bersama; pelanggaran = E0277.",
    "Deadlock tidak dicegah Rust — hindari dengan urutan lock yang konsisten.",
    "Alternatif untuk I/O masal: async + Tokio (Fase 6)."
  ]
});
