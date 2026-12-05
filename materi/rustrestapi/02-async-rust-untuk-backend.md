# Pelajaran 2 — Async Rust untuk Backend

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 1 (environment & struktur proyek), dasar Rust (fungsi, `Result`, trait), dan pemahaman dasar HTTP

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan perbedaan synchronous dan asynchronous beserta kapan masing-masing tepat dipakai.
- Mendeskripsikan `Future`, `async fn`, dan `.await` serta urutan eksekusinya.
- Menjalankan kode async dengan Tokio runtime lewat `#[tokio::main]`.
- Menjalankan beberapa pekerjaan bersamaan dengan `tokio::spawn`, `tokio::join!`, dan `tokio::select!`.
- Menjelaskan batasan trait `Send` pada future yang berpindah antar task.
- Menangani error, timeout, dan cancellation pada operasi async.
- Menjelaskan kenapa operasi I/O dan database tidak boleh memblokir executor.

---

## Antrean, bukan loket

Bayangkan restoran dengan dua model: satu loket melayani pelanggan berikutnya hanya setelah pelanggan selesai, atau satu petugas yang menerima pesanan lalu menyerahkannya ke dapur sambil mengambil pesanan berikutnya tanpa menunggu makanan matang. Model kedua inilah asynchronous — server tidak diam saat menunggu database atau jaringan.

Backend Rust membutuhkan model itu karena satu proses harus melayani ribuan request secara bersamaan. Kalau tiap request memblokir thread saat menunggu query MariaDB, jumlah thread membengkak dan server jatuh. Dengan async, request yang menunggu melepas kendali executor sehingga thread yang sama bisa melayani request lain.

| Aspek | Synchronous | Asynchronous |
|---|---|---|
| Alur kerja | satu pekerjaan selesai, baru berikutnya | pekerjaan ditunda saat menunggu |
| Cocok untuk | CLI, komputasi berat | server, database, jaringan |
| Bentuk kode di Rust | fungsi biasa | `async fn` yang menghasilkan `Future` |
| Pelaksanaan | langsung di thread | butuh runtime seperti Tokio |

Rust tidak menjalankan async secara otomatis: `async fn` hanya membuat rencana kerja, dan rencana itu baru dijalankan oleh runtime. Di Axum dan SQLx seluruh permukaan API-nya async, jadi memahami konsep ini adalah prasyarat untuk membaca kode tutorial berikutnya.

---

## Future, async fn, dan .await

`Future` adalah objek yang menyimpan "pekerjaan yang belum selesai" beserta state-nya. Menulis `async fn` berarti mendeklarasikan fungsi yang menghasilkan future, dan menambahkan `.await` pada titik itu kamu berkata: jalankan sampai selesai, atau tunda bila masih menunggu.

```rust
use tokio::time::{sleep, Duration};

async fn ambil_nama() -> String {
    // simulasi menunggu jaringan — melepas kendali, tidak memblokir thread
    sleep(Duration::from_millis(50)).await;
    "Budi".to_string()
}

#[tokio::main]
async fn main() {
    let nama = ambil_nama().await;
    println!("Halo, {nama}!");
}
```

Tanpa `.await` fungsi async tidak pernah dijalankan, hanya object future-nya dibuat. Makanya compiler memberi peringatan `unused_must_use` bila kamu lupa; peringatan itu harus selalu dianggap serius karena bug-nya sunyi — kode tetap terkompilasi tetapi tidak melakukan apa pun.

```text
Halo, Budi!
```

Atribut `#[tokio::main]` mengubah `main` biasa menjadi fungsi yang membuat runtime Tokio lalu menjalankan body-nya sebagai task pertama. Karena itu fungsi `main` pun bisa memakai `.await` walau deklarasinya tidak tertulis `async fn main()`.

---

## Tokio sebagai runtime

Tokio adalah async runtime yang dipakai Axum, SQLx, dan hampir seluruh ekosistem backend Rust. Tugasnya mengelola thread, timer, dan I/O bersambung, lalu menjalankan ribuan future di atas jumlah thread yang sedikit.

```toml
[dependencies]
tokio = { version = "1", features = ["full"] }
```

Fitur `full` mengaktifkan seluruh modul Tokio: `rt` (runtime), `macros` (atribut `#[tokio::main]`), `time` (sleep dan timeout), `net` (TCP listener), serta `sync` (semaphore dan channel). Untuk proyek produksi kamu bisa mengecualikan modul yang tidak dipakai agar waktu kompilasi lebih singkat, tetapi untuk belajar biarkan `full` dulu.

Setelah dependency ini masuk `Cargo.toml`, seluruh contoh pada pelajaran ini bisa dijalankan dengan `cargo run`. Axum di pelajaran berikutnya juga berdiri di atas runtime yang sama, jadi tidak ada runtime kedua yang perlu dipasang.

---

## Task dengan tokio::spawn

`tokio::spawn` membuat task baru yang berjalan sendiri di luar alur pemanggil, lalu mengembalikan `JoinHandle` untuk menunggu hasilnya. Pola ini dipakai ketika beberapa pekerjaan tidak saling bergantung dan boleh berjalan bersamaan.

```rust
#[tokio::main]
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
}
```

Bila task dibatalkan atau panic, `.await` pada `JoinHandle` mengembalikan `Err` — beda dengan error dari dalam async block yang muncul sebagai `Ok(Err(...))`. Selalu tangani keduanya agar crash satu task tidak hilang diam-diam.

```text
task selesai: Budi
```

Perbedaan kuncinya: `spawn` menyerahkan task ke runtime dan hasilnya diambil belakangan, sedangkan menjalankan future secara langsung dengan `.await` menyelesaikannya di task yang sama sebelum kode berikutnya jalan.

---

## join! dan select!

Saat dua pekerjaan harus selesai bersama pakailah `tokio::join!`; saat hanya butuh hasil tercepat pakailah `tokio::select!`. Keduanya berjalan di task yang sama, jadi tidak menambah thread.

```rust
#[tokio::main]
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
}
```

`join!` menunggu seluruh cabang dan mengembalikan tuple hasilnya, jadi semua cabang pasti selesai. `select!` menghentikan cabang yang kalah begitu satu cabang menang — inilah mekanisme pembatalan bawaan yang membuat kamu bisa memasang batas waktu pada operasi mana pun.

```text
dua hasil: Budi, Budi
sleep menang, task lain dibatalkan
```

Keluaran pertama membuktikan kedua `ambil_nama()` berjalan bersamaan, sedangkan keluaran kedua menunjukkan cabang `sleep` menang lebih dulu sehingga task yang kalah langsung dibatalkan tanpa menyisakan pekerjaan menggantung.

---

## Trait Send: batas future yang berpindah task

Karena task hasil `spawn` bisa dieksekusi di thread mana pun, future-nya wajib memenuhi trait `Send` yang berarti seluruh data di dalamnya aman dipindahkan antar thread. Batasan ini yang membuat error `Send` muncul di kode async yang tampaknya benar.

- Task hasil `tokio::spawn` wajib `Send`, sehingga semua value yang ditahan melewati `.await` harus `Send`.
- `.await` di task yang sama tidak menuntut `Send`, cukup data itu hidup di stack task tersebut.
- Penyebab error paling sering: membawa kunci `Mutex` atau guard lain melewati titik `.await`.
- Solusinya: selesaikan pekerjaan berbagi data sebelum `.await`, atau batasi ke satu thread dengan `LocalSet`.

Error compiler-nya biasanya panjang dan menyebut `future is not Send`. Baca bagian paling bawah pesan itu: di situ biasanya tertulis baris `.await` mana yang menahan data bermasalah.

---

## Error pada operasi async

Operasi async di Rust tetap memakai `Result<T, E>` seperti kode biasa. Perbedaannya hanya satu: karena hasilnya baru tersedia setelah `.await`, penanganan error juga terjadi setelah `.await`.

```rust
async fn ambil_user(id: i64) -> Result<String, String> {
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
}
```

Operator `?` tetap berlaku di dalam `async fn`, jadi fungsi async bisa menyebarkan error ke pemanggil dengan pola yang sama seperti fungsi biasa. Di Pelajaran 5 pola ini dipakai untuk meneruskan `sqlx::Error` dari query ke handler.

```text
user 7
```

Karena `id` bernilai positif, cabang `Ok` yang dicetak; ganti pemanggilan menjadi `ambil_user(0).await` dan keluarannya berubah menjadi `gagal: id tidak valid`. Pola `match` inilah yang nanti dipakai handler untuk membedakan data ditemukan, tidak ditemukan, dan query gagal.

---

## Timeout dan cancellation

Operasi yang menunggu jaringan atau database harus selalu punya batas waktu. Tanpa timeout, satu query yang menggantung bisa menahan request sampai client menyerah lebih dulu. Tokio menyediakan timeout sekaligus pembatalan otomatis untuk future di dalamnya.

```rust
use tokio::time::{timeout, Duration};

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
}
```

Hasil `timeout` punya dua lapis `Ok`: lapis luar membedakan "selesai dalam batas waktu" dan "melebihi batas", lapis dalam membawa error dari operasinya sendiri. Begitu batas waktu tercapai, future di dalamnya dibatalkan — tidak ada query yang terus berjalan tanpa pengawasan.

```text
melebihi 100 ms, operasi dibatalkan
```

Percobaan lanjutan yang layak dicoba: ubah batas waktu menjadi 500 ms dan keluarannya berubah menjadi `sukses: 1000 baris`, bukti bahwa timeout hanya membatalkan bila operasi benar-benar terlambat. Angka inilah yang akan kamu pasang pada query database di pelajaran berikutnya.

---

## I/O dan database tidak boleh memblokir executor

Executor Tokio hanya memiliki sedikit thread yang harus tetap sibuk melayani request. Satu panggilan blocking yang berjalan di dalamnya menahan seluruh task pada thread itu, jadi aturannya sederhana: operasi async di-`await`, operasi blocking dipindahkan jauh dari executor.

| Operasi | Memblokir executor? | Alternatif yang benar |
|---|---|---|
| Query MariaDB lewat SQLx | Tidak (sudah async) | langsung `.await` |
| `std::thread::sleep` | Ya | `tokio::time::sleep` |
| `std::fs::read_to_string` | Ya | `tokio::fs` atau `spawn_blocking` |
| Parsing atau hashing data besar | Ya | pindahkan ke `spawn_blocking` |

SQLx dirancang async sehingga `.await` pada query tidak memblokir thread — driver yang menangani penungguan secara non-blocking. Sebaliknya, membaca file besar dengan `std::fs` di dalam handler akan membekukan satu thread Tokio selama proses berlangsung.

---

## Lab: simulasi service berlatensi

Tulis simulasi service yang membutuhkan waktu 200 ms per pemanggilan, lalu jalankan dua pemanggilan secara bersamaan dan ukur durasinya. Bila async bekerja, total waktunya mendekati 200 ms, bukan 400 ms.

```rust
use tokio::time::{sleep, Duration};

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
}
```

Tanpa `join!`, kedua pemanggilan berjalan berurutan dan durasinya menjumlah menjadi sekitar 400 ms. Dengan `join!` keduanya berjalan bersamaan pada timer yang sama sehingga durasinya sekitar 200 ms — inilah bentuk sederhana dari apa yang dilakukan Axum untuk melayani banyak request sekaligus.

Simpan kode ini sebagai `main.rs` di proyek yang dependency Tokio-nya sudah kita pasang tadi, pastikan tidak ada peringatan `unused` dari compiler sebelum melanjutkan.

```bash
cargo run
```

Jalankan perintah itu di direktori proyekmu; Cargo mengompilasi dulu bila ada perubahan lalu mengeksekusi fungsi `main`. Perhatikan angka durasi pada keluaran, karena nilai itu bukti langsung bahwa kedua task benar-benar berjalan bersamaan.

```text
total: 10, 20
durasi: 201 ms
```

Angka durasi sedikit melewati 200 ms karena ada overhead scheduler, dan itu normal. Kalau keluarannya mendekati 400 ms, berarti kamu menjalankan kedua fungsi secara serial tanpa `join!`.

---

## Kesalahan umum

- Memanggil API blocking seperti `std::thread::sleep` atau `std::fs` di dalam `async fn` — executor ikut membeku.
- Lupa menulis `.await` pada fungsi async — future tidak pernah dijalankan walau kode tetap terkompilasi.
- Menjalankan operasi jaringan atau query tanpa timeout sehingga request menggantung tanpa batas.
- Membawa kunci `Mutex` melewati titik `.await` sehingga muncul error `future is not Send`.
- Mengira `tokio::join!` menambah thread baru — keduanya berjalan pada task yang sama.
- Menangani hanya `Ok` dari `JoinHandle` dan mengabaikan `Err` saat task panic atau dibatalkan.

---

## Rangkuman

- Synchronous menunggu satu pekerjaan selesai; asynchronous menunda pekerjaan yang sedang menunggu I/O.
- `async fn` menghasilkan `Future`, dan `.await` adalah titik penyerahan kendali ke runtime.
- Tokio adalah runtime yang menjalankan future; `#[tokio::main]` memasangnya di `main`.
- `tokio::spawn` memisahkan pekerjaan ke task lain, `join!` menunggu semua cabang, `select!` mengambil yang tercepat lalu membatalkan sisanya.
- Task hasil `spawn` wajib memenuhi trait `Send`.
- Error async tetap `Result` dan ditangani setelah `.await`; `timeout` menambahkan pembatalan otomatis.
- Query database async (SQLx) tidak memblokir; operasi blocking harus dipindahkan ke `spawn_blocking`.

---

## Latihan

1. Jelaskan dalam 2 kalimat perbedaan `async fn` dan pemanggilan `fn` biasa.
2. Kapan kamu memilih `tokio::join!` dan kapan memilih `tokio::select!`? Berikan satu contoh masing-masing.
3. Ubah lab tadi agar memakai `tokio::spawn` untuk kedua hitungan, lalu bandingkan hasil durasinya.
4. Tulis potongan kode timeout 50 ms untuk fungsi `ambil_nama()` dan sebutkan jenis nilai yang dikembalikan `timeout`.
5. Sebutkan dua operasi yang memblokir executor beserta pengganti async-nya.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Future** | Objek yang menyimpan pekerjaan async beserta state-nya sampai di-`await`. |
| **async/await** | Sintaks menulis dan menunggu operasi asynchronous. |
| **Runtime** | Pengelola thread, timer, dan I/O tempat future dijalankan (Tokio). |
| **Task** | Unit pekerjaan async yang berjalan di runtime, kadang di thread lain. |
| **Send** | Trait yang menandai tipe aman dipindahkan antar thread. |
| **Cancellation** | Penghentian future yang belum selesai, misalnya saat timeout. |
| **Executor** | Bagian runtime yang men-delegate task ke thread yang tersedia. |

**Lanjut ke [Pelajaran 3 — HTTP Server dengan Axum →](03-http-server-dengan-axum.md)**
