# Pelajaran 22 — Proyek Fase 5: Web Server Multithread

> **Durasi:** ± 40 menit
> **Prasyarat:** Pelajaran 19–21 (iterators, smart pointers, concurrency), dasar HTTP dari materi web lain

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Membangun web server HTTP dari nol dengan `TcpListener`, tanpa framework.
- Membaca request (`BufReader::lines`) dan menentukan route statis (`/` → `index.html`, selain itu → 404).
- Menulis response HTTP manual: status line + header `Content-Length` + `Connection: close` + body.
- Membangun **thread pool** sendiri: struct `ThreadPool`, `Worker`, channel `mpsc`, dan `Arc<Mutex<Receiver>>`.
- Menjelaskan kenapa `Receiver` tidak bisa di-`clone` dan kenapa job berupa `Box<dyn FnOnce() + Send + 'static>`.
- Mewujudkan *graceful shutdown* dengan `impl Drop for ThreadPool` dan mengujinya memakai `curl -i`.

---

## Gambaran arsitektur

Kita akan membangun dua bagian yang saling melengkapi: **penerima request** dan **pabrik thread** yang mengerjakan request.

```text
                 ┌────────────────────────────────────────────┐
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
                                         baca request → kirim respons
```

Kenapa pool? Membuat `thread::spawn` per koneksi itu murah saat uji coba, tapi membentur batas saat seribu koneksi datang bersamaan. Thread pool membatasi jumlah thread (mis. 4) sementara antrian request ditampung channel.

---

## Langkah 1 — Dengarkan dan baca request

```rust
use std::io::{BufRead, BufReader};
use std::net::{TcpListener, TcpStream};

fn main() {
    let listener = TcpListener::bind("127.0.0.1:7878").unwrap();
    println!("Server berjalan di http://127.0.0.1:7878");

    for stream in listener.incoming() {
        match stream {
            Ok(stream) => handle_connection(stream),
            Err(e) => eprintln!("koneksi gagal: {}", e),
        }
    }
}

fn handle_connection(mut stream: TcpStream) {
    // Baca hanya baris pertama request. `lines` hidup di dalam blok ini,
    // sehingga pinjaman `&mut stream` otomatis selesai sebelum kita menulis.
    let request_line = {
        let reader = BufReader::new(&mut stream);
        let mut lines = reader.lines();
        match lines.next() {
            Some(Ok(line)) => line,
            _ => return, // koneksi kosong / rusak → tutup saja
        }
    };

    println!("request: {}", request_line);
}
```

Baris pertama request dari curl terlihat kira-kira begini:

```text
request: GET / HTTP/1.1
```

Tiga bagiannya: **metode** (`GET`), **path** (`/`), dan **versi HTTP** (`HTTP/1.1`). Cukup itu yang kita pakai untuk routing sederhana — sisanya (header `Host`, `User-Agent`, dll.) kita lewatkan.

> **Kenapa di dalam blok `{ ... }`?** `BufReader::new(&mut stream)` meminjam stream. Kalau pinjaman itu hidup sampai kita menulis respons, kompiler menolak (stream tidak bisa dipinjam mutabel dua kali). Blok memaksa pinjaman berakhir lebih awal.

---

## Langkah 2 — Tentukan response

Routing = `if`/`else` atas `request_line`. Konten halaman dibaca dari file agar kamu bisa mengeditnya tanpa mengubah kode:

```rust
use std::io::Write; // untuk stream.write_all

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
}
```

Dua file pendamping di root proyek:

```text
index.html → <h1>Halo dari web server Rust!</h1>      (35 byte)
404.html   → <h1>404 Not Found</h1>                  (22 byte)
```

---

## Langkah 3 — Tulis response HTTP

Response HTTP = **status line**, **header**, **baris kosong**, lalu **body**. Pemisah wajib `CRLF CRLF` (`\r\n\r\n`):

```rust
    let respons = format!(
        "HTTP/1.1 {}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
        status,
        isi.len(), // BYTE, bukan jumlah karakter
        isi
    );

    stream.write_all(respons.as_bytes()).unwrap();
    stream.flush().unwrap();
    // `stream` ditutup otomatis saat fungsi selesai → koneksi berakhir
```

| Bagian | Fungsi |
|--------|--------|
| `HTTP/1.1 200 OK` | status line: versi + kode + alasan |
| `Content-Length` | panjang body **dalam byte** — browser tahu kapan berhenti membaca |
| `Connection: close` | bilang client: setelah ini koneksi ditutup (kita tidak melayani keep-alive) |
| `\r\n\r\n` | batas header ↔ body, wajib |

Uji pertama (jalankan `cargo run` di terminal lain):

```text
$ curl -i http://127.0.0.1:7878/
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 35
Connection: close

<h1>Halo dari web server Rust!</h1>

$ curl -i http://127.0.0.1:7878/404
HTTP/1.1 404 Not Found
Content-Type: text/html; charset=utf-8
Content-Length: 22
Connection: close

<h1>404 Not Found</h1>
```

Server sudah berjalan — tapi masih **satu thread**: satu koneksi lambat menahan semua koneksi lain. Saatnya thread pool.

---

## Langkah 4 — Thread pool manual

### Kenapa channel + `Arc<Mutex<Receiver>>`?

Setiap worker butuh **antrian job yang sama**. `mpsc::channel` jadi antriannya: main mengirim `Job`, worker mengambil. Masalahnya: `Receiver` **tidak mengimplementasikan `Clone`** — memang disengaja, karena kalau bisa di-clone dua worker akan mempunyai "salinan antrian" masing-masing dan pesan bisa hilang atau diambil dua kali. Hanya ada **satu penerima yang sah**.

Solusinya: satu `Receiver` dibungkus `Arc<Mutex<...>>` supaya bisa dibagi ke banyak thread, dan `Mutex` menjamin hanya satu worker yang "mengangkat" (`recv`) pada satu waktu.

### Bentuk job: `Box<dyn FnOnce() + Send + 'static>`

| Bagian | Kenapa |
|--------|--------|
| `Box<dyn ...>` | tiap closure job tipe unik → butuh trait object |
| `FnOnce()` | job dijalankan **sekali** lalu hilang; boleh memakai datanya |
| `+ Send` | job harus boleh **pindah** ke thread worker |
| `+ 'static` | thread pool hidup **lebih lama** dari fungsi pengirim job |

### `src/server.rs`

```rust
use std::sync::mpsc;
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
}
```

Catatan kecil yang bagus untuk diingat: `receiver.lock()` bisa menghasilkan `Err` bila worker sebelumnya panik saat memegang kunci (*poisoned*). `poisoned.into_inner()` mengambil kunci kembali apa adanya supaya pool tetap hidup.

### `src/main.rs` — sambungkan pool ke listener

```rust
use std::io::{BufRead, BufReader, Write};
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
}
```

`handle_connection` dan `baca_halaman` dari Langkah 1–3 ikut di `main.rs` (atau pindahkan ke modul `handler` bila ingin lebih rapi).

---

## Langkah 5 — Graceful shutdown dengan `Drop`

Saat `pool` keluar scope, kita ingin semua worker **selesai dengan rapi**, bukan ditinggal begitu saja:

```rust
impl Drop for ThreadPool {
    fn drop(&mut self) {
        drop(self.sender.take()); // tutup channel → recv() di worker berubah jadi Err

        for worker in &mut self.workers {
            if let Some(handle) = worker.thread.take() {
                println!("  worker {} diakhiri", worker.id);
                handle.join().unwrap();
            }
        }
    }
}
```

Alurnya: `sender` dilepas → semua worker menerima `Err` dari `recv()` → `break` dari loop → `join` menunggu mereka benar-benar mati → baru `ThreadPool` habis. `Option` dipakai agar `sender` dan `handle` bisa di-`take()` (memindahkan keluar dari struct yang sedang di-`drop`).

> **Catatan jujur:** loop `incoming()` tidak pernah berhenti, jadi `Drop` baru terlihat kalau loop berakhir (mis. ada kondisi berhenti yang kamu tambahkan) atau saat unit test selesai. Tekan `Ctrl+C` mematikan proses seketika dan **tidak** menjalankan `Drop` — itu normal di dunia server.

---

## Struktur file & checklist pengujian

```text
proyek-web-server/
├── Cargo.toml
├── index.html          # <h1>Halo dari web server Rust!</h1>
├── 404.html            # <h1>404 Not Found</h1>
└── src/
    ├── main.rs         # listener, loop incoming, handle_connection, baca_halaman
    └── server.rs       # ThreadPool, Worker, Job, Drop
```

Checklist:

1. `cargo new proyek-web-server` lalu buat `index.html` dan `404.html` seperti di atas.
2. Tempel kode Langkah 1–5 ke `src/main.rs` dan `src/server.rs`.
3. `cargo run` — pastikan muncul `Server berjalan di http://127.0.0.1:7878 (4 thread)` tanpa warning.
4. `curl -i http://127.0.0.1:7878/` → harus `200 OK` + isi `index.html`.
5. `curl -i http://127.0.0.1:7878/404` → harus `404 Not Found`.
6. `curl -i http://127.0.0.1:7878/tidak-ada` → jatuh ke cabang else, `404 Not Found`.
7. Buka 4 terminal sekaligus, jalankan `curl` bersamaan — semua terjawab (bukti pool bekerja).
8. Amati terminal server: setiap request tercetak `request: GET ...` dari worker yang berbeda.

---

## Alternatif: crate `crossbeam`

Kalau butuh lebih dari yang kita tulis, ekosistem punya **`crossbeam`**: channel yang lebih cepat dengan dukungan `select!` (menunggu beberapa channel sekaligus) dan `crossbeam::thread::scope` untuk thread yang boleh meminjam data non-`'static`. Pola dasarnya tetap sama dengan yang kamu tulis di pelajaran ini — bedanya kamu tidak mengurus `Arc<Mutex<Receiver>>` sendiri.

---

## Kesalahan umum

- Menghitung `Content-Length` dengan jumlah **karakter** — body UTF-8 bisa lebih panjang dalam byte; selalu pakai `isi.len()` (byte).
- Lupa `\r\n\r\n` pemisah header dan body — client menggantung menunggu body yang tidak pernah dianggap selesai.
- Tidak menutup koneksi tanpa menulis `Connection: close` — browser menunggu request berikutnya pada koneksi yang tidak akan dilayani.
- Mencoba `rx.clone()` untuk worker — `Receiver` memang tidak `Clone`; wajib `Arc<Mutex<Receiver>>`.
- Lupa `move` pada closure job — job memakai data dari `main` yang harus hidup `'static`, kompiler akan menolak.
- Memegang `Mutex` terlalu lama (logging, sleep, atau I/O lambat sambil `guard` hidup) — kunci sesingkat mungkin, biarkan `guard` mati secepat mungkin.

---

## Rangkuman

- Server HTTP dari nol: `TcpListener::bind` → loop `incoming()` → `BufReader(stream).lines()` → baca baris pertama `GET / HTTP/1.1`.
- Routing sederhana: `/` → `index.html`, `/404` → `404.html`, sisanya 404.
- Response = status line + header (`Content-Length`, `Connection: close`) + `\r\n\r\n` + body; tutup koneksi setelah menulis.
- Thread pool = `ThreadPool { workers, sender }` + `Worker` yang loop `rx.recv()` + channel `mpsc`.
- `Receiver` tidak `Clone` → dibagikan lewat `Arc<Mutex<Receiver>>`; job = `Box<dyn FnOnce() + Send + 'static>`.
- Graceful shutdown = `impl Drop for ThreadPool`: tutup sender, `join` semua worker.
- Uji dengan `curl -i http://127.0.0.1:7878`; alternatif crate: `crossbeam`.

---

## Latihan

1. **Route baru** (± 8 menit): tambahkan `/about` yang menampilkan `<h1>Tentang server ini</h1>`, lalu buktikan dengan `curl -i http://127.0.0.1:7878/about`.
2. **Ukuran pool** (± 7 menit): ubah `ThreadPool::new(4)` menjadi `ThreadPool::new(1)`, jalankan 4 `curl` bersamaan dari terminal berbeda, dan amati bedanya dengan ukuran 4 (kapan antre, kapan paralel).
3. **Logging worker** (± 10 menit): cetak `id` worker yang mengerjakan tiap request (mis. dari `execute` dengan `id` tersedia, atau lewat `thread::current().id()` di `handle_connection`) untuk membuktikan job didistribusikan ke banyak thread.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **`TcpListener`** | Socket server yang mendengarkan koneksi masuk. |
| **Request line** | Baris pertama HTTP: `GET /path HTTP/1.1`. |
| **`Content-Length`** | Header panjang body dalam byte. |
| **Thread pool** | Sekumpulan thread siap pakai yang menerima job dari antrian. |
| **Job** | Satu pekerjaan (closure) yang dikirim ke pool untuk dijalankan. |
| **`Arc<Mutex<Receiver>>`** | Cara membagi satu penerima channel ke banyak thread. |
| **Graceful shutdown** | Menghentikan komponen dengan rapi (join semua thread) sebelum keluar. |
| **`crossbeam`** | Crate alternatif untuk channel & thread yang lebih kaya fitur. |

**Lanjut ke [Pelajaran 23 — Asynchronous Rust dengan Tokio →](23-async-rust-tokio.md)**
