# Pelajaran 21 — Fearless Concurrency

> **Durasi:** ± 25 menit
> **Prasyarat:** Pelajaran 20 (Smart Pointers), Pelajaran 10 (Error Handling), dasar ownership (Pelajaran 5)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan kenapa Rust disebut *fearless concurrency* (ownership + `Send`/`Sync`).
- Membuat thread dengan `std::thread::spawn`, menunggunya dengan `JoinHandle::join`, dan mengirim data lewat closure `move`.
- Memakai message passing dengan channel `std::sync::mpsc` (termasuk banyak producer).
- Memakai `Mutex<T>` dan menggabungkannya dengan `Arc<Mutex<T>>` untuk counter bersama yang aman.
- Membaca error E0277 "`cannot be sent between threads safely`" dan tahu penyebabnya.
- Mengenali deadlock, kenapa Rust tidak mencegahnya, dan cara menghindarinya.

---

## Cerita pembuka: kenapa "fearless"?

Bahasa lain punya jargon "thread safety" yang isinya daftar larangan: *jangan* sentuh variabel dari dua thread, *jangan* lupa kunci mutex, *jangan* lupa join. Kalau lupa satu, program rusak di tengah jalan dan sulit direproduksi.

Rust memindahkan larangan itu ke **compiler**. Aturan ownership yang kamu kuasai di Pelajaran 5–7 berlaku persis sama di multi-thread: tidak ada data yang bisa "dipakai berdua" tanpa aturan jelas. Ditambah dua trait kecil — `Send` dan `Sync` — kompiler akan **menolak** kode berbahaya sebelum program jalan.

> **Fearless concurrency = aturan ownership yang sama, ditegakkan di seluruh thread.**

---

## Thread pertama

```rust
use std::thread;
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
}
```

```text
utama: 1
  pekerja: 1
utama: 2
  pekerja: 2
  pekerja: 3
utama: 3
selesai
```

- `thread::spawn(closure)` langsung menjalankan thread baru dan mengembalikan **`JoinHandle`** — "tanda terima" untuk menunggunya.
- `.join().unwrap()` memblokir thread pemanggil sampai thread itu selesai, sekaligus mengembalikan nilainya (atau error kalau thread-nya panik).
- `thread::sleep` dipakai di sini untuk **mensimulasikan kerja** — tanpa sleep, urutan kedua thread sulit terlihat karena terlalu cepat.

### Menangkap data: closure `move`

Thread baru tidak otomatis tahu soal variabel di `main`. Pindahkan data ke dalam closure:

```rust
use std::thread;

fn main() {
    let data = vec![1, 2, 3, 4];

    let pekerja = thread::spawn(move || {
        let total: i32 = data.iter().sum();
        println!("total = {}", total);
    });

    pekerja.join().unwrap();
    // println!("{:?}", data); // ERROR E0382: data sudah dipindahkan ke thread
}
```

```text
total = 10
```

`move` wajib di sini: thread baru hidup sendiri, jadi data harus **pindah kepemilikan** — persis alasan yang sama seperti closure di Pelajaran 18.

---

## Message passing: "jangan sentuh, kirim saja"

Pola kedua: alih-alih berbagi data, **kirim pesan** lewat channel (*pipa*). `mpsc` = *multiple producer, single consumer* — banyak pengirim, satu penerima.

```rust
use std::sync::mpsc;
use std::thread;
use std::time::Duration;

fn main() {
    let (tx, rx) = mpsc::channel();

    thread::spawn(move || {
        let pesan = vec!["halo", "dari", "thread"];
        for p in pesan {
            tx.send(p).unwrap();
            thread::sleep(Duration::from_millis(100));
        }
    }); // `tx` pindah ke thread ini; saat selesai, sender ikut ditutup

    for p in rx {
        println!("diterima: {}", p);
    }
}
```

```text
diterima: halo
diterima: dari
diterima: thread
```

- `send()` mengirim `Result` — `unwrap` menangani kasus receiver sudah dibuang.
- `rx` sendiri mengimplementasikan `Iterator`, jadi `for p in rx` berhenti otomatis saat **semua** sender ditutup.
- Banyak producer? Cukup `clone` sender-nya:

```rust
use std::sync::mpsc;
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
}
```

```text
dari producer 1
dari producer 2
```

(Urutan dua baris itu bisa terbalik — dua thread berjalan bebas.)

---

## Shared state: `Mutex<T>` + `Arc<Mutex<T>>`

Kadang pesan tidak praktis dan data memang harus dibagi. **`Mutex<T>`** (mutual exclusion) mengunci data: hanya **satu** yang boleh menulis pada satu waktu, yang lain antre di `lock()`.

```rust
use std::sync::{Arc, Mutex};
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
}
```

```text
hasil = 5
```

Kenapa dibungkus `Arc<Mutex<T>>`? Tiga lapis tugas berbeda:

| Lapis | Tugas |
|-------|-------|
| `Mutex<T>` | **Eksklusif** — satu penulis dalam satu waktu |
| `Arc<T>` | **Dibagi** — banyak thread punya izin memegang, umur dihitung atomik |
| `T` (mis. `i32`) | Data yang sebenarnya |

`lock()` mengembalikan `Result<MutexGuard, PoisonError>`:

- **`Ok(guard)`** — kunci milikmu, akses lewat `*guard`. `MutexGuard` melepas kunci otomatis saat keluar scope (RAII).
- **`Err` (poisoned)** — terjadi kalau thread yang memegang kunci **panik** di tengah. Rust "meracuni" kunci itu supaya data tidak dianggap valid; kamu bisa `.unwrap()` (panik) atau `poisoned.into_inner()` untuk tetap melanjutkan dengan data apa adanya.

---

## `Send` dan `Sync` — dua trait yang menegakkan semuanya

- **`Send`**: tipe ini boleh **dipindahkan** ke thread lain (ownership aman berpindah).
- **`Sync`**: tipe ini boleh **dipinjam bersama** (`&T`) oleh banyak thread sekaligus.

Sebagian besar tipe standar memenuhi keduanya — itu sebabnya multi-thread terasa "fearless". Yang tidak: `Rc<T>` (hitungannya tidak atomik), `RefCell<T>` (cek runtime bukan thread-safe), `Cell`, dan turunannya.

Coba paksakan `Rc` masuk thread:

```rust
use std::rc::Rc;
use std::sync::Mutex;
use std::thread;

fn main() {
    let data = Rc::new(Mutex::new(0));
    let handle = thread::spawn(move || {
        let mut d = data.lock().unwrap();
        *d += 1;
    });
    handle.join().unwrap();
}
```

```text
error[E0277]: `Rc<Mutex<i32>>` cannot be sent between threads safely
 --> src/main.rs:6:21
  |
6 |     let handle = thread::spawn(move || {
  |                   ^^^^^^^^^^^^^^^^^^^^^ within this `{closure}`
  |
  = help: the trait `Send` is not implemented for `Rc<Mutex<i32>>`
  = note: required because it appears within the type `{closure}`
note: required by a bound in `thread::spawn`
```

Pesan error-nya sudah menyebut akar masalah dan obatnya: ganti `Rc` → **`Arc`**. Inilah "fearless" yang dimaksud: bug race condition berubah jadi pesan kompilasi yang bisa kamu baca sambil minum kopi.

---

## Deadlock: satu-satunya yang tidak dicegah Rust

Rust mencegah *data race* (akses tak terkontrol ke memori yang sama). **Deadlock** — dua thread saling menunggu kunci milik satu sama lain — **bukan masalah memori**, jadi tetap bisa kamu tulis:

```rust
use std::sync::{Arc, Mutex};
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
}
```

```text
t1 mengunci A
t2 mengunci B
^C
```

Program **menggantung selamanya**: t1 memegang A menunggu B, t2 memegang B menunggu A. Rust tidak memberi peringatan — tidak ada panic, tidak ada error.

**Cara menghindari: urutan lock yang konsisten.** Kalau semua thread selalu mengunci A *lalu* B (tidak pernah kebalikannya), tidak akan pernah ada saling tunggu. Pola lain yang umum: satu mutex untuk seluruh state terkait (murah, tapi kunci lebih lama), atau timeout lewat `try_lock()`.

---

## Peta ke Fase 6: async sebagai alternatif thread

Thread itu berat: tiap koneksi butuh stack ± 1 MB dan konteks switch. Untuk I/O (membaca jaringan, menunggu klien), **banyak thread menganggur menunggu**. Async Rust mengganti model itu: satu thread bisa menangani ribuan koneksi dengan *runtime* yang menjadwalkan pekerjaan saat data siap (`Future`, `async`/`.await`).

| Model | Cocok untuk |
|-------|-------------|
| Thread (pelajaran ini) | CPU-bound, paralelisasi sederhana, jumlah pekerja terbatas |
| Async + Tokio (Pelajaran 23) | I/O-bound dalam jumlah besar: server, client, scraping |

---

## Kesalahan umum

- Lupa `move` saat closure thread memakai variabel dari luar → ditolak kompilasi (data harus dimiliki thread itu) atau justru tidak sengaja memakai versi yang sudah dipindahkan (E0382).
- Lupa `.join()` — thread dibiarkan begitu saja; program utama bisa selesai lebih dulu dan hasil thread hilang tanpa diperiksa.
- Mengira `Mutex` mencegah deadlock — `Mutex` hanya mencegah *data race*; deadlock soal urutan kunci, urusanmu.
- Menyimpan `Rc`/`RefCell` untuk data lintas thread → E0277; gunakan `Arc`/`Mutex`.
- Memanggil `lock().unwrap()` tanpa sadar bisa panic ganda — sekali poison, semua `.unwrap()` berikutnya ikut panik.
- Mengunci dalam waktu lama (mis. menulis log atau sleep sambil memegang `guard`) — kunci dipegang sesingkat mungkin, keluarkan dari `guard` selesai dipakai.

---

## Rangkuman

- Fearless concurrency = ownership + `Send`/`Sync`, jadi data race jadi error kompilasi.
- Thread: `thread::spawn(closure)` → `JoinHandle` → `.join()`; data lewat closure `move`; `thread::sleep` untuk simulasi kerja.
- Channel `mpsc`: `channel()` → `tx`/`rx`, `send`/`recv`, banyak producer dengan `tx.clone()`.
- `Mutex<T>`: satu penulis, `lock()` → `Ok(guard)` / `Err(poisoned)`; `Arc<Mutex<T>>` = dibagi + aman thread + eksklusif.
- `Send` = aman dipindah ke thread lain, `Sync = aman dipinjam bersama; pelanggaran = E0277.
- Deadlock tidak dicegah Rust — hindari dengan urutan lock yang konsisten.
- Alternatif untuk I/O masal: async + Tokio (Fase 6).

---

## Latihan

1. **Dua thread saling sapa** (± 8 menit): buat channel, thread pertama mengirim 3 pesan "dari A", thread kedua mengirim 3 pesan "dari B", main mencetak semua pesan yang masuk.
2. **Counter dengan `Arc<Mutex>`** (± 10 menit): ubah counter 5 thread di atas menjadi 10 thread yang masing-masing menambah `*num += 3`. Cetak hasil akhirnya (harus 30) dan pastikan tidak ada `sleep` sambil kunci dipegang.
3. **Perbaiki deadlock** (± 7 menit): tuliskan versi aman dari kode deadlock di atas dengan menyeragamkan urutan lock (t1 dan t2 sama-sama mengunci A lalu B), lalu jalankan — program harus selesai normal.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Thread** | Jalur eksekusi terpisah dalam satu proses. |
| **`JoinHandle`** | Karcis untuk menunggu thread selesai (`join()`). |
| **Channel** | Pipa pesan antar thread (`mpsc`). |
| **`Mutex<T>`** | Kunci eksklusif — hanya satu yang boleh mengakses datanya. |
| **`Arc<T>`** | Reference counting atomik, aman lintas thread. |
| **Poisoned** | Status kunci saat pemegangnya panik; akses selanjutnya ditolak. |
| **`Send` / `Sync`** | Trait penanda aman pindah / aman dipinjam antar thread. |
| **Deadlock** | Dua pihak saling menunggu selamanya, tanpa progres. |

**Lanjut ke [Pelajaran 22 — Proyek Fase 5: Web Server Multithread →](22-proyek-web-server-multithread.md)**
