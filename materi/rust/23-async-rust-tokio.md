# Pelajaran 23 — Asynchronous Rust dengan Tokio

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 21 (Fearless Concurrency) dan 22 (web server multithread), paham `Result` dan operator `?`

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Membedakan **blocking** vs **non-blocking** lewat analogi pelayan restoran.
- Menjelaskan sifat `Future` yang **lazy** dan kenapa kode async baru jalan saat di-`.await`.
- Menulis `async fn`, memanggilnya dengan `.await`, dan menjalankannya lewat **runtime Tokio**.
- Memakai `tokio::time::sleep`, `tokio::spawn`, `tokio::join!`, dan `tokio::select!` (termasuk pola timeout).
- Berbagi data antar task dengan channel async `tokio::sync::mpsc`.
- Menilai kapan aplikasimu **butuh async** dan kapan sebaiknya tetap synchronous.

---

## Cerita pembuka: pelayan restoran

Bayangkan restoran dengan **satu pelayan**. Ada pesanan mie, dan pelayan itu berdiri di depan dapur **menunggu mie matang selama 10 menit** — selama itu meja lain tidak dilayani sama sekali. Itulah **blocking**: satu pekerjaan menahan pekerjaan berikutnya.

Restoran yang baik melatih pelayannya bekerja **non-blocking**: pesan mie ke dapur, tinggalkan nomor meja, lalu layani meja lain. Saat mie matang, pelayan kembali mengambilnya. Satu pelayan bisa menangani puluhan meja sekaligus tanpa berdiri diam di satu tempat.

| Di restoran | Di async Rust |
|-------------|---------------|
| Pelayan | Task (pekerjaan async) |
| Mie yang sedang dimasak | I/O yang berjalan (baca file, jaringan, sleep) |
| Berdiri menunggu mie matang | **Blocking** — thread berhenti total |
| Pindah layani meja lain | **Non-blocking** — thread dipakai hal lain |
| Kepala pelayan yang mengatur giliran | **Executor/runtime** (Tokio) |

---

## Blocking vs non-blocking: kenapa bedanya?

- **Blocking**: thread berhenti sampai pekerjaan selesai. Pola "satu thread per koneksi" (Pelajaran 22) berarti 10.000 koneksi = 10.000 thread — boros memori dan boros *context switching*.
- **Non-blocking**: thread tidak menunggu; pekerjaan I/O dititipkan ke sistem operasi dan "dipanggil kembali" saat selesai. Satu kejujuran: **async tidak membuat komputasi cepat** — ia hanya efisien saat *menunggu banyak I/O sekaligus*.

---

## Apa itu `Future`?

`Future<T>` adalah nilai yang **berjanji** akan menghasilkan `T` di kemudian hari. Dua sifat kunci:

1. **Lazy** — membuat future **tidak menjalankan apa pun**. Ia seperti resep masakan: baru berguna saat dimasak (di-`.await`).
2. **Maju saat di-`.await`** — `.await` menyerahkan kontrol ke runtime; kalau hasilnya siap, lanjut; kalau belum, runtime menjalankan task lain dulu.

```rust
use std::time::Duration;
#[tokio::main]
async fn main() {
    let resep = tokio::time::sleep(Duration::from_millis(100)); // future dibuat — belum jalan!
    println!("masih di sini, belum tidur");
    resep.await; // di sinilah eksekusinya terjadi
    println!("100 ms kemudian");
}
```

```text
masih di sini, belum tidur
100 ms kemudian
```

Kalau lupa `.await`, future tidak akan pernah jalan — dan Rust memperingatimu:

```text
warning: unused implementor of `Future` that must be used
  = note: futures do nothing unless you `.await` or poll them
```

---

## Kenapa butuh runtime (Tokio)?

Compiler Rust **tidak punya** scheduler async bawaan — bahasa hanya menyediakan trait `Future`, `async`/`.await`, dan tipe bantu. Untuk mengeksekusinya kamu butuh **executor** yang mem-*poll* future terus-menerus; **runtime** = executor + timer + driver I/O + thread pool. Di Rust, **Tokio** adalah runtime async paling umum: ibarat **manajer shift** yang membagi kerja dan mengatur giliran, sedangkan `Future`-nya karyawan yang menunggu instruksi.

---

## Setup Tokio

Dari folder proyek yang sudah `cargo init`:

```bash
cargo add tokio --features full
```

Atau pilih hanya fitur yang dipakai supaya build lebih ringan: `cargo add tokio --features macros,rt-multi-thread,time,net,sync,fs`.

| Fitur | Untuk apa |
|-------|-----------|
| `macros` | `#[tokio::main]`, `#[tokio::test]` |
| `rt-multi-thread` | scheduler multi-thread (pilihan produksi) |
| `time` | `tokio::time::sleep`, timeout |
| `net` | `TcpListener`, `TcpStream` |
| `sync` | channel `mpsc`, `Mutex` async |
| `fs` | `tokio::fs` |

Attribute `#[tokio::main]` mengubah `async fn main()` menjadi `main()` biasa yang menyalakan runtime lalu menjalankan future-mu. Tanpa attribute itu kamu dapat error `E0752: main function is not allowed to be async`.

---

## Task dengan `tokio::spawn`

`tokio::spawn` menjalankan future sebagai **task** terpisah di dalam runtime, dan mengembalikan `JoinHandle` — "karcis" untuk menunggu hasilnya.

```rust
use std::time::Duration;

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
}
```

Total waktunya ±90 ms, **bukan** 140 ms — kedua pekerjaan berjalan berdampingan:

```text
pekerja A selesai (50 ms)
pekerja B selesai (90 ms)
```

> Catatan: future yang di-`spawn` harus `Send` (boleh dipindah antar thread). Kalau tidak, kamu dapat error `future cannot be sent between threads safely` — biasanya karena ada `Rc`/`RefCell` yang menyeberang `.await`.

---

## `tokio::join!` vs `tokio::select!`

### `join!` — jalankan dua-duanya, tunggu dua-duanya

```rust
use std::time::Duration;

#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(
        async { tokio::time::sleep(Duration::from_millis(30)).await; 21 * 2 },
        async { tokio::time::sleep(Duration::from_millis(60)).await; "selesai" },
    );
    println!("a = {a}, b = {b}");
}
```

```text
a = 42, b = selesai
```

### `select!` — ambil yang pertama selesai, buang sisanya

```rust
use std::time::Duration;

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
}
```

```text
timeout — terlalu lama!
```

Ini pola **timeout** paling umum di async. Penting: future yang "kalah" di `select!` **dibuang (*dropped*)** di situ juga, jadi jangan pakai `select!` untuk task yang harus benar-benar selesai.

---

## Channel async: `tokio::sync::mpsc`

Di Pelajaran 21 kamu memakai `std::sync::mpsc` yang memblokir. Versi Tokio-nya tidak memblokir thread runtime — cocok meneruskan data antar task.

```rust
use tokio::sync::mpsc;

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
}
```

```text
diterima: pesan #1
diterima: pesan #2
diterima: pesan #3
```

`rx` wajib `mut` — receiver menyimpan state internal saat menunggu pesan masuk.

---

## I/O singkat: `tokio::fs` dan `tokio::net`

```rust
use tokio::io::{AsyncReadExt, AsyncWriteExt};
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
}
```

```text
baris pertama: [package]
```

---

## Kapan pakai async, kapan tidak?

| Pakai async kalau... | Hindari async kalau... |
|---|---|
| Ribuan koneksi I/O bersamaan (server, chat, proxy) | **CPU-bound**: encoding video, kriptografi, kalkulasi berat |
| Menunggu jaringan/database/disk jadi pekerjaan dominan | Library blocking yang tidak punya versi async-nya |
| Butuh banyak task ringan tanpa ribuan thread | CLI kecil yang jalan sekali lalu selesai |
| Memakai framework web modern (Axum, actix-web) | Ingin kode paling mudah dibaca dan didebug |

Aturan praktis: **async menular.** Begitu satu fungsi `async`, pemanggilnya ikut `async` — karena itu pakai async di lapisan yang benar-benar butuh (biasanya server). Itulah kenapa semua handler di **Axum** berbentuk `async fn`: framework-nya yang meng-`await` handler di atas runtime Tokio, bukan kamu. Contoh server Axum lengkap ada di Pelajaran 25.

---

## Pola error di async

- **Tantangan async trait**: `async fn` di dalam trait belum bisa langsung dipakai bersama `Box<dyn Trait>` (bukan *object-safe*). Solusinya: crate `async-trait`, mengembalikan `Pin<Box<dyn Future ...>>`, atau trait generik (`impl Trait`).
- `JoinHandle` mengembalikan `Result<T, JoinError>` — kalau task panic atau dibatalkan, `await`-nya menghasilkan `Err` (mis. `task 1 panicked`). Untuk `?` sendiri tetap berfungsi normal: `async fn buka_file() -> std::io::Result<String>`.

---

## Contoh program mini: pelayan restoran versi async

Tiga meja dilayani berbarengan, hasilnya dikirim lewat channel:

```rust
use std::time::Duration;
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
}
```

```text
meja 1 selesai setelah 30 ms
meja 2 selesai setelah 60 ms
meja 3 selesai setelah 90 ms
```

---

## Kesalahan umum

- Lupa `.await` — future tidak pernah jalan, program "sukses" tapi tidak melakukan apa-apa (hanya muncul warning).
- Mengira async bikin kode lebih cepat — async menghemat *menunggu*, bukan mempercepat komputasi.
- Memanggil API blocking di dalam async (`std::thread::sleep`, `std::fs::read_to_string`, kunci `Mutex` lama) — satu panggilan itu memblokir seluruh thread runtime; pakai versi Tokio-nya.
- Menulis `async fn main()` tanpa `#[tokio::main]` → error E0752.
- Membuang nilai non-`Send` (`Rc`, `RefCell` yang dipinjam lintas `.await`) ke `tokio::spawn` → error `future cannot be sent between threads safely`.
- Mengira `select!` menunggu semua cabang — yang kalah justru dibuang seketika.

---

## Rangkuman

- **Blocking** menahan thread; **non-blocking** melepas tungguan dan lanjut ke pekerjaan lain.
- `Future` itu **lazy** — baru berjalan saat di-`.await`; tanpa `.await` ia tidak melakukan apa pun.
- Bahasa hanya menyediakan `async`/`.await`/`Future`; **runtime Tokio** yang mengeksekusi (executor + timer + driver I/O).
- `tokio::spawn` untuk task paralel, `join!` untuk menunggu semua, `select!` untuk "siapa cepat dia dapat" (pola timeout).
- `tokio::sync::mpsc` adalah channel async yang tidak memblokir thread.
- Pakai async untuk **banyak I/O** (server, jaringan, database); tetap synchronous untuk CPU-bound dan CLI sederhana.

---

## Latihan

1. Ubah contoh `tokio::spawn` agar mencatat waktu dengan `std::time::Instant` — buktikan total waktu 3 task `sleep` 40/80/120 ms sekitar 120 ms, bukan 240 ms.
2. Bungkus program mini di atas dengan `tokio::select!`: kalau tidak ada pesan dalam 100 ms, cetak `timeout — meja terlalu lama!`.
3. Jelaskan dengan kata-katamu sendiri kenapa `std::thread::sleep` di dalam `async fn` berbahaya, lalu tulis penggantinya yang aman.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Future** | Nilai lazy yang menghasilkan hasil di kemudian hari saat di-`.await`. |
| **async fn / .await** | Fungsi yang bisa ditunda; `.await` menunggu hasil sebuah future. |
| **Runtime** | Executor + timer + driver I/O yang mengeksekusi future (mis. Tokio). |
| **Task** | Future yang dijalankan di dalam runtime oleh `tokio::spawn`. |
| **JoinHandle** | Karcis untuk menunggu hasil sebuah task (dapat `Result`). |
| **`join!` / `select!`** | Menunggu semua future / mengambil yang pertama selesai. |
| **mpsc async** | Channel satu-kirim-banyak-terima yang tidak memblokir thread. |

**Lanjut ke [Pelajaran 24 — Unsafe, Macros & FFI →](24-unsafe-macros-dan-ffi.md)**
