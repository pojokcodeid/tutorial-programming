/* ============================================================
   Pelajaran Fase 5 — Proyek Fase 5: Web Server Multithread
   Sumber: materi/rust/22-proyek-web-server-multithread.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUST_LESSONS = window.RUST_LESSONS || [];

window.RUST_LESSONS.push({
  id: "proyek-web-server-multithread",
  title: "Proyek Fase 5: Web Server Multithread",
  chapter: "Fase 5 — Fungsional & Konkurensi",
  duration: "40 menit",
  intro: [
    "Kita akan membangun dua bagian yang saling melengkapi: <b>penerima request</b> dan <b>pabrik thread</b> yang mengerjakan request.",
    "Baris pertama request dari curl terlihat kira-kira begini:"
  ],
  objectives: [
    "Membangun web server HTTP dari nol dengan <code>TcpListener</code>, tanpa framework.",
    "Membaca request (<code>BufReader::lines</code>) dan menentukan route statis (<code>/</code> → <code>index.html</code>, selain itu → 404).",
    "Menulis response HTTP manual: status line + header <code>Content-Length</code> + <code>Connection: close</code> + body.",
    "Membangun <b>thread pool</b> sendiri: struct <code>ThreadPool</code>, <code>Worker</code>, channel <code>mpsc</code>, dan <code>Arc&lt;Mutex&lt;Receiver&gt;&gt;</code>.",
    "Menjelaskan kenapa <code>Receiver</code> tidak bisa di-<code>clone</code> dan kenapa job berupa <code>Box&lt;dyn FnOnce() + Send + 'static&gt;</code>.",
    "Mewujudkan <i>graceful shutdown</i> dengan <code>impl Drop for ThreadPool</code> dan mengujinya memakai <code>curl -i</code>."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 19–21 (iterators, smart pointers, concurrency), dasar HTTP dari materi web lain</p>"
    },
    {
      type: "text",
      html: "<h3>Gambaran arsitektur</h3>"
    },
    {
      type: "example",
      title: "Contoh — Gambaran arsitektur",
      lang: "text",
      output: false,
      code: `                 ┌────────────────────────────────────────────┐
 curl/browser ──▶│ TcpListener 127.0.0.1:7878                │
                 │   loop incoming()                          │
                 └───────────────┬────────────────────────────┘
                                 │ stream (koneksi baru)
                                 ▼
                 ┌────────────────────────────────────────────┐
                 │ ThreadPool::execute(closure)               │
                 │   kirim Job ──▶ channel ──┬─▶ Worker 1 recv │
                 └──────────────────────────┼─▶ Worker 2 recv │
                                            └─▶ Worker 3 recv │
                                                    │
                                                    ▼
                                         handle_connection()
                                         baca request → kirim respons`,
      explain: [
        "Kenapa pool? Membuat <code>thread::spawn</code> per koneksi itu murah saat uji coba, tapi membentur batas saat seribu koneksi datang bersamaan. Thread pool membatasi jumlah thread (mis. 4) sementara antrian request ditampung channel."
      ]
    },
    {
      type: "text",
      html: "<h3>Langkah 1 — Dengarkan dan baca request</h3>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 1 — Dengarkan dan baca request",
      lang: "rust",
      output: false,
      code: "use std::io::{BufRead, BufReader};\nuse std::net::{TcpListener, TcpStream};\n\nfn main() {\n    let listener = TcpListener::bind(\"127.0.0.1:7878\").unwrap();\n    println!(\"Server berjalan di http://127.0.0.1:7878\");\n\n    for stream in listener.incoming() {\n        match stream {\n            Ok(stream) => handle_connection(stream),\n            Err(e) => eprintln!(\"koneksi gagal: {}\", e),\n        }\n    }\n}\n\nfn handle_connection(mut stream: TcpStream) {\n    // Baca hanya baris pertama request. `lines` hidup di dalam blok ini,\n    // sehingga pinjaman `&mut stream` otomatis selesai sebelum kita menulis.\n    let request_line = {\n        let reader = BufReader::new(&mut stream);\n        let mut lines = reader.lines();\n        match lines.next() {\n            Some(Ok(line)) => line,\n            _ => return, // koneksi kosong / rusak → tutup saja\n        }\n    };\n\n    println!(\"request: {}\", request_line);\n}",
      explain: [
        "<b>Output:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">request: GET / HTTP/1.1</pre>",
        "Tiga bagiannya: <b>metode</b> (<code>GET</code>), <b>path</b> (<code>/</code>), dan <b>versi HTTP</b> (<code>HTTP/1.1</code>). Cukup itu yang kita pakai untuk routing sederhana — sisanya (header <code>Host</code>, <code>User-Agent</code>, dll.) kita lewatkan."
      ]
    },
    {
      type: "text",
      html: "<blockquote><b>Kenapa di dalam blok <code>{ ... }</code>?</b> <code>BufReader::new(&amp;mut stream)</code> meminjam stream. Kalau pinjaman itu hidup sampai kita menulis respons, kompiler menolak (stream tidak bisa dipinjam mutabel dua kali). Blok memaksa pinjaman berakhir lebih awal.</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Langkah 2 — Tentukan response</h3><p>Routing = <code>if</code>/<code>else</code> atas <code>request_line</code>. Konten halaman dibaca dari file agar kamu bisa mengeditnya tanpa mengubah kode:</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 2 — Tentukan response",
      lang: "rust",
      output: false,
      code: `use std::io::Write; // untuk stream.write_all

fn handle_connection(mut stream: TcpStream) {
    let request_line = { /* ... seperti Langkah 1 ... */ };

    let (status, isi) = if request_line.starts_with("GET / HTTP") {
        ("200 OK", baca_halaman("index.html"))
    } else if request_line.starts_with("GET /404") {
        ("404 Not Found", baca_halaman("404.html"))
    } else {
        ("404 Not Found", "<h1>404 Not Found</h1>".to_string())
    };

    // ... Langkah 3: tulis respons ...
}

fn baca_halaman(nama: &str) -> String {
    std::fs::read_to_string(nama)
        .unwrap_or_else(|_| "<h1>File tidak ditemukan di server</h1>".to_string())
}`,
      explain: [
        "Dua file pendamping di root proyek:",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">index.html → &lt;h1&gt;Halo dari web server Rust!&lt;/h1&gt;      (35 byte)
404.html   → &lt;h1&gt;404 Not Found&lt;/h1&gt;                  (22 byte)</pre>`
      ]
    },
    {
      type: "text",
      html: "<h3>Langkah 3 — Tulis response HTTP</h3><p>Response HTTP = <b>status line</b>, <b>header</b>, <b>baris kosong</b>, lalu <b>body</b>. Pemisah wajib <code>CRLF CRLF</code> (<code>\\r\\n\\r\\n</code>):</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 3 — Tulis response HTTP",
      lang: "rust",
      output: false,
      code: "    let respons = format!(\n        \"HTTP/1.1 {}\\r\\nContent-Type: text/html; charset=utf-8\\r\\nContent-Length: {}\\r\\nConnection: close\\r\\n\\r\\n{}\",\n        status,\n        isi.len(), // BYTE, bukan jumlah karakter\n        isi\n    );\n\n    stream.write_all(respons.as_bytes()).unwrap();\n    stream.flush().unwrap();\n    // `stream` ditutup otomatis saat fungsi selesai → koneksi berakhir",
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">$ curl -i http://127.0.0.1:7878/
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 35
Connection: close

&lt;h1&gt;Halo dari web server Rust!&lt;/h1&gt;

$ curl -i http://127.0.0.1:7878/404
HTTP/1.1 404 Not Found
Content-Type: text/html; charset=utf-8
Content-Length: 22
Connection: close

&lt;h1&gt;404 Not Found&lt;/h1&gt;</pre>`,
        "Server sudah berjalan — tapi masih <b>satu thread</b>: satu koneksi lambat menahan semua koneksi lain. Saatnya thread pool."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Bagian</th><th>Fungsi</th></tr></thead><tbody><tr><td><code>HTTP/1.1 200 OK</code></td><td>status line: versi + kode + alasan</td></tr><tr><td><code>Content-Length</code></td><td>panjang body <b>dalam byte</b> — browser tahu kapan berhenti membaca</td></tr><tr><td><code>Connection: close</code></td><td>bilang client: setelah ini koneksi ditutup (kita tidak melayani keep-alive)</td></tr><tr><td><code>\\r\\n\\r\\n</code></td><td>batas header ↔ body, wajib</td></tr></tbody></table><p>Uji pertama (jalankan <code>cargo run</code> di terminal lain):</p>"
    },
    {
      type: "text",
      html: "<h3>Langkah 4 — Thread pool manual</h3><h4>Kenapa channel + <code>Arc&lt;Mutex&lt;Receiver&gt;&gt;</code>?</h4><p>Setiap worker butuh <b>antrian job yang sama</b>. <code>mpsc::channel</code> jadi antriannya: main mengirim <code>Job</code>, worker mengambil. Masalahnya: <code>Receiver</code> <b>tidak mengimplementasikan <code>Clone</code></b> — memang disengaja, karena kalau bisa di-clone dua worker akan mempunyai \"salinan antrian\" masing-masing dan pesan bisa hilang atau diambil dua kali. Hanya ada <b>satu penerima yang sah</b>.</p><p>Solusinya: satu <code>Receiver</code> dibungkus <code>Arc&lt;Mutex&lt;...&gt;&gt;</code> supaya bisa dibagi ke banyak thread, dan <code>Mutex</code> menjamin hanya satu worker yang \"mengangkat\" (<code>recv</code>) pada satu waktu.</p><h4>Bentuk job: <code>Box&lt;dyn FnOnce() + Send + 'static&gt;</code></h4><table><thead><tr><th>Bagian</th><th>Kenapa</th></tr></thead><tbody><tr><td><code>Box&lt;dyn ...&gt;</code></td><td>tiap closure job tipe unik → butuh trait object</td></tr><tr><td><code>FnOnce()</code></td><td>job dijalankan <b>sekali</b> lalu hilang; boleh memakai datanya</td></tr><tr><td><code>+ Send</code></td><td>job harus boleh <b>pindah</b> ke thread worker</td></tr><tr><td><code>+ 'static</code></td><td>thread pool hidup <b>lebih lama</b> dari fungsi pengirim job</td></tr></tbody></table><h4><code>src/server.rs</code></h4>"
    },
    {
      type: "example",
      title: "Contoh — src/server.rs",
      lang: "rust",
      output: false,
      code: `use std::sync::mpsc;
use std::sync::{Arc, Mutex};
use std::thread;

type Job = Box<dyn FnOnce() + Send + 'static>;

pub struct ThreadPool {
    workers: Vec<Worker>,
    sender: Option<mpsc::Sender<Job>>,
}

impl ThreadPool {
    pub fn new(ukuran: usize) -> ThreadPool {
        assert!(ukuran > 0, "pool minimal 1 thread");

        let (sender, receiver) = mpsc::channel();
        let receiver = Arc::new(Mutex::new(receiver));
        let mut workers = Vec::with_capacity(ukuran);

        for id in 0..ukuran {
            workers.push(Worker::new(id, Arc::clone(&receiver)));
        }

        ThreadPool { workers, sender: Some(sender) }
    }

    pub fn execute<F>(&self, f: F)
    where
        F: FnOnce() + Send + 'static,
    {
        let job = Box::new(f);
        self.sender
            .as_ref()
            .expect("pool sudah dimatikan")
            .send(job)
            .expect("tidak ada worker yang menerima job");
    }
}

struct Worker {
    id: usize,
    thread: Option<thread::JoinHandle<()>>,
}

impl Worker {
    fn new(id: usize, receiver: Arc<Mutex<mpsc::Receiver<Job>>>) -> Worker {
        let thread = thread::spawn(move || {
            loop {
                let job = match receiver.lock() {
                    Ok(guard) => guard.recv(),
                    Err(poisoned) => poisoned.into_inner().recv(),
                };

                match job {
                    Ok(job) => job(), // jalankan, lalu ambil job berikutnya
                    Err(_) => break,  // semua sender ditutup → keluar dari loop
                }
            }
        });

        Worker { id, thread: Some(thread) }
    }
}`,
      explain: [
        "Catatan kecil yang bagus untuk diingat: <code>receiver.lock()</code> bisa menghasilkan <code>Err</code> bila worker sebelumnya panik saat memegang kunci (<i>poisoned</i>). <code>poisoned.into_inner()</code> mengambil kunci kembali apa adanya supaya pool tetap hidup."
      ]
    },
    {
      type: "text",
      html: "<h4><code>src/main.rs</code> — sambungkan pool ke listener</h4>"
    },
    {
      type: "example",
      title: "Contoh — src/main.rs — sambungkan pool ke listener",
      lang: "rust",
      output: false,
      code: `use std::io::{BufRead, BufReader, Write};
use std::net::{TcpListener, TcpStream};

mod server;
use server::ThreadPool;

fn main() {
    let listener = TcpListener::bind("127.0.0.1:7878").unwrap();
    let pool = ThreadPool::new(4);

    println!("Server berjalan di http://127.0.0.1:7878 (4 thread)");

    for stream in listener.incoming() {
        match stream {
            Ok(stream) => {
                pool.execute(move || handle_connection(stream));
            }
            Err(e) => eprintln!("koneksi gagal: {}", e),
        }
    }
}`,
      explain: [
        "<code>handle_connection</code> dan <code>baca_halaman</code> dari Langkah 1–3 ikut di <code>main.rs</code> (atau pindahkan ke modul <code>handler</code> bila ingin lebih rapi)."
      ]
    },
    {
      type: "text",
      html: "<h3>Langkah 5 — Graceful shutdown dengan <code>Drop</code></h3><p>Saat <code>pool</code> keluar scope, kita ingin semua worker <b>selesai dengan rapi</b>, bukan ditinggal begitu saja:</p>"
    },
    {
      type: "example",
      title: "Contoh — Langkah 5 — Graceful shutdown dengan Drop",
      lang: "rust",
      output: false,
      code: `impl Drop for ThreadPool {
    fn drop(&mut self) {
        drop(self.sender.take()); // tutup channel → recv() di worker berubah jadi Err

        for worker in &mut self.workers {
            if let Some(handle) = worker.thread.take() {
                println!("  worker {} diakhiri", worker.id);
                handle.join().unwrap();
            }
        }
    }
}`,
      explain: [
        "Alurnya: <code>sender</code> dilepas → semua worker menerima <code>Err</code> dari <code>recv()</code> → <code>break</code> dari loop → <code>join</code> menunggu mereka benar-benar mati → baru <code>ThreadPool</code> habis. <code>Option</code> dipakai agar <code>sender</code> dan <code>handle</code> bisa di-<code>take()</code> (memindahkan keluar dari struct yang sedang di-<code>drop</code>)."
      ]
    },
    {
      type: "text",
      html: "<blockquote><b>Catatan jujur:</b> loop <code>incoming()</code> tidak pernah berhenti, jadi <code>Drop</code> baru terlihat kalau loop berakhir (mis. ada kondisi berhenti yang kamu tambahkan) atau saat unit test selesai. Tekan <code>Ctrl+C</code> mematikan proses seketika dan <b>tidak</b> menjalankan <code>Drop</code> — itu normal di dunia server.</blockquote>"
    },
    {
      type: "text",
      html: "<h3>Struktur file &amp; checklist pengujian</h3>"
    },
    {
      type: "example",
      title: "Contoh — Struktur file & checklist pengujian",
      lang: "text",
      output: false,
      code: `proyek-web-server/
├── Cargo.toml
├── index.html          # <h1>Halo dari web server Rust!</h1>
├── 404.html            # <h1>404 Not Found</h1>
└── src/
    ├── main.rs         # listener, loop incoming, handle_connection, baca_halaman
    └── server.rs       # ThreadPool, Worker, Job, Drop`,
      explain: [
        "Checklist:"
      ]
    },
    {
      type: "text",
      html: "<ol><li><code>cargo new proyek-web-server</code> lalu buat <code>index.html</code> dan <code>404.html</code> seperti di atas.</li><li>Tempel kode Langkah 1–5 ke <code>src/main.rs</code> dan <code>src/server.rs</code>.</li><li><code>cargo run</code> — pastikan muncul <code>Server berjalan di http://127.0.0.1:7878 (4 thread)</code> tanpa warning.</li><li><code>curl -i http://127.0.0.1:7878/</code> → harus <code>200 OK</code> + isi <code>index.html</code>.</li><li><code>curl -i http://127.0.0.1:7878/404</code> → harus <code>404 Not Found</code>.</li><li><code>curl -i http://127.0.0.1:7878/tidak-ada</code> → jatuh ke cabang else, <code>404 Not Found</code>.</li><li>Buka 4 terminal sekaligus, jalankan <code>curl</code> bersamaan — semua terjawab (bukti pool bekerja).</li><li>Amati terminal server: setiap request tercetak <code>request: GET ...</code> dari worker yang berbeda.</li></ol>"
    },
    {
      type: "text",
      html: "<h3>Alternatif: crate <code>crossbeam</code></h3><p>Kalau butuh lebih dari yang kita tulis, ekosistem punya <b><code>crossbeam</code></b>: channel yang lebih cepat dengan dukungan <code>select!</code> (menunggu beberapa channel sekaligus) dan <code>crossbeam::thread::scope</code> untuk thread yang boleh meminjam data non-<code>'static</code>. Pola dasarnya tetap sama dengan yang kamu tulis di pelajaran ini — bedanya kamu tidak mengurus <code>Arc&lt;Mutex&lt;Receiver&gt;&gt;</code> sendiri.</p>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menghitung <code>Content-Length</code> dengan jumlah <b>karakter</b> — body UTF-8 bisa lebih panjang dalam byte; selalu pakai <code>isi.len()</code> (byte).</li><li>Lupa <code>\\r\\n\\r\\n</code> pemisah header dan body — client menggantung menunggu body yang tidak pernah dianggap selesai.</li><li>Tidak menutup koneksi tanpa menulis <code>Connection: close</code> — browser menunggu request berikutnya pada koneksi yang tidak akan dilayani.</li><li>Mencoba <code>rx.clone()</code> untuk worker — <code>Receiver</code> memang tidak <code>Clone</code>; wajib <code>Arc&lt;Mutex&lt;Receiver&gt;&gt;</code>.</li><li>Lupa <code>move</code> pada closure job — job memakai data dari <code>main</code> yang harus hidup <code>'static</code>, kompiler akan menolak.</li><li>Memegang <code>Mutex</code> terlalu lama (logging, sleep, atau I/O lambat sambil <code>guard</code> hidup) — kunci sesingkat mungkin, biarkan <code>guard</code> mati secepat mungkin.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li><b>Route baru</b> (± 8 menit): tambahkan <code>/about</code> yang menampilkan <code>&lt;h1&gt;Tentang server ini&lt;/h1&gt;</code>, lalu buktikan dengan <code>curl -i http://127.0.0.1:7878/about</code>.</li><li><b>Ukuran pool</b> (± 7 menit): ubah <code>ThreadPool::new(4)</code> menjadi <code>ThreadPool::new(1)</code>, jalankan 4 <code>curl</code> bersamaan dari terminal berbeda, dan amati bedanya dengan ukuran 4 (kapan antre, kapan paralel).</li><li><b>Logging worker</b> (± 10 menit): cetak <code>id</code> worker yang mengerjakan tiap request (mis. dari <code>execute</code> dengan <code>id</code> tersedia, atau lewat <code>thread::current().id()</code> di <code>handle_connection</code>) untuk membuktikan job didistribusikan ke banyak thread.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b><code>TcpListener</code></b>",
          "Socket server yang mendengarkan koneksi masuk."
        ],
        [
          "<b>Request line</b>",
          "Baris pertama HTTP: <code>GET /path HTTP/1.1</code>."
        ],
        [
          "<b><code>Content-Length</code></b>",
          "Header panjang body dalam byte."
        ],
        [
          "<b>Thread pool</b>",
          "Sekumpulan thread siap pakai yang menerima job dari antrian."
        ],
        [
          "<b>Job</b>",
          "Satu pekerjaan (closure) yang dikirim ke pool untuk dijalankan."
        ],
        [
          "<b><code>Arc&lt;Mutex&lt;Receiver&gt;&gt;</code></b>",
          "Cara membagi satu penerima channel ke banyak thread."
        ],
        [
          "<b>Graceful shutdown</b>",
          "Menghentikan komponen dengan rapi (join semua thread) sebelum keluar."
        ],
        [
          "<b><code>crossbeam</code></b>",
          "Crate alternatif untuk channel &amp; thread yang lebih kaya fitur."
        ]
      ]
    }
  ],
  recap: [
    "Server HTTP dari nol: <code>TcpListener::bind</code> → loop <code>incoming()</code> → <code>BufReader(stream).lines()</code> → baca baris pertama <code>GET / HTTP/1.1</code>.",
    "Routing sederhana: <code>/</code> → <code>index.html</code>, <code>/404</code> → <code>404.html</code>, sisanya 404.",
    "Response = status line + header (<code>Content-Length</code>, <code>Connection: close</code>) + <code>\\r\\n\\r\\n</code> + body; tutup koneksi setelah menulis.",
    "Thread pool = <code>ThreadPool { workers, sender }</code> + <code>Worker</code> yang loop <code>rx.recv()</code> + channel <code>mpsc</code>.",
    "<code>Receiver</code> tidak <code>Clone</code> → dibagikan lewat <code>Arc&lt;Mutex&lt;Receiver&gt;&gt;</code>; job = <code>Box&lt;dyn FnOnce() + Send + 'static&gt;</code>.",
    "Graceful shutdown = <code>impl Drop for ThreadPool</code>: tutup sender, <code>join</code> semua worker.",
    "Uji dengan <code>curl -i http://127.0.0.1:7878</code>; alternatif crate: <code>crossbeam</code>."
  ]
});
