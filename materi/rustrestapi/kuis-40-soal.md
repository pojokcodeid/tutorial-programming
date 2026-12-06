# 📝 Kuis Rust RESTful API — 40 Soal

> **Cara pakai:** kerjakan seluruh soal **tanpa membuka materi dulu**, dan **tandai soal yang kamu ragu** — jujur pada diri sendiri lebih berguna daripada skor tinggi yang dibantu. Kuis ini berisi **40 soal pilihan ganda** (A–D) yang tersebar merata di 19 pelajaran (18 tahap + proyek akhir).
>
> **Skor kamu:**
> - **30–40 = Mahir** — paham konsep sampai praktik, boleh langsung ke proyek akhir.
> - **20–29 = Perlu ulang pelajaran X** — lihat soal mana yang salah, lalu baca ulang pelajaran yang tertulis di judul soal itu.
> - **< 20 = Ulang dari pelajaran 1** — baca berurutan perlahan, jangan buru-buru ke materi lanjutan.
>
> Buka [Kunci Jawaban](#kunci-jawaban) **setelah** selesai; kolom pembahasan menjelaskan *kenapa* jawabannya benar.

---

### No. 1 — cargo check (Pelajaran 1)
Saat sedang menulis kode, kamu ingin memastikan kode ter-compile tanpa menghasilkan file binary. Perintah mana yang tepat?

- A. `cargo build`
- B. `cargo check`
- C. `cargo run`
- D. `cargo new`

### No. 2 — Rahasia di .env (Pelajaran 1)
Bagaimana cara yang benar menyimpan `DATABASE_URL` beserta password MariaDB pada proyek Rust?

- A. Menaruhnya di dalam `.env` yang tidak ikut di-commit ke Git
- B. Menulis password langsung di source code agar mudah dibaca
- C. Menge-commit file `.env` ke repo bersama source code
- D. Menyimpan password di `Cargo.toml` sebagai dependency

### No. 3 — tokio::spawn (Pelajaran 2)
Apa fungsi utama `tokio::spawn`?

- A. Menghentikan seluruh Tokio runtime
- B. Menjalankan kode secara blocking sampai selesai
- C. Menjalankan future baru sebagai task terpisah sehingga tidak menunggu selesai
- D. Membuat connection pool database baru

### No. 4 — join! vs select! (Pelajaran 2)
Kapan `tokio::join!` paling tepat dipakai?

- A. Untuk menjalankan perhitungan CPU berat agar tidak memblokir
- B. Untuk menggantikan semua `.await` di dalam kode async
- C. Untuk membatalkan semua future yang sedang berjalan
- D. Untuk menjalankan beberapa future bersamaan dalam satu task tanpa membuat task baru

### No. 5 — State extractor (Pelajaran 3)
Connection pool `MyPool` perlu dipakai oleh semua handler. Bagaimana cara membacanya di handler Axum?

- A. Lewat extractor `Query<MyPool>` pada setiap request
- B. Lewat extractor `State<MyPool>` setelah pool diberikan ke router lewat `with_state`
- C. Lewat extractor `Path<MyPool>`
- D. Dengan membuat pool baru di dalam setiap handler

### No. 6 — Sintaks path parameter (Pelajaran 3)
Pada `Router::new()`, bagaimana penulisan path parameter untuk route detail produk di Axum?

- A. `/api/products/:id`
- B. `/api/products/<id>`
- C. `/api/products/{id}`
- D. `/api/products/*id`

### No. 7 — Method pada route (Pelajaran 3)
Apa arti kode `Router::new().route("/api/products", get(list))`?

- A. Mendaftarkan fungsi `list` khusus untuk metode GET pada route tersebut
- B. Memanggil `list` tepat satu kali saat server mulai berjalan
- C. Mengirim request GET dari server ke client
- D. Mengubah seluruh route menjadi GET

### No. 8 — Field opsional (Pelajaran 4)
Bagaimana cara membuat field `phone` pada DTO request yang boleh tidak dikirim oleh client?

- A. Dengan `#[serde(skip_serializing)]` agar selalu ikut
- B. Dengan menghapus field tersebut dan membacanya dari header
- C. Dengan menandainya `required` di `Cargo.toml`
- D. Dengan mendeklarasikannya sebagai `Option<T>` sehingga boleh kosong atau tidak dikirim

### No. 9 — rename_all (Pelajaran 4)
Apa efek `#[serde(rename_all = "camelCase")]` pada struct response?

- A. Mengubah nama kolom di tabel MariaDB
- B. Menulis seluruh field struct dengan gaya camelCase di JSON, mis. `createdAt`
- C. Menghapus field yang bernilai `null` dari JSON
- D. Mengurutkan key JSON berdasarkan abjad

### No. 10 — fetch_one vs fetch_optional (Pelajaran 5)
Apa perbedaan `fetch_one` dengan `fetch_optional` pada SQLx?

- A. `fetch_optional` selalu panic bila tidak ada baris
- B. Keduanya identik, hanya beda penamaan
- C. `fetch_one` mengembalikan error bila 0 atau lebih dari 1 baris, `fetch_optional` mengembalikan `None` bila 0 baris
- D. `fetch_optional` hanya boleh dipakai untuk query UPDATE

### No. 11 — Aman dari SQL injection (Pelajaran 5)
Manakah cara query yang aman dari SQL injection?

- A. `sqlx::query_as::<_, User>("SELECT * FROM users WHERE email = ?").bind(&email)`
- B. `format!("SELECT * FROM users WHERE email = {}", email)`
- C. Menggabungkan string SQL dengan input lalu `query(&sql)`
- D. Menyisipkan input user ke `ORDER BY` secara langsung

### No. 12 — Menjalankan migration (Pelajaran 6)
Perintah apa yang dijalankan untuk menerapkan seluruh migration SQLx ke database?

- A. `cargo build --release`
- B. `cargo run -- migrate`
- C. `cargo sqlx migrate new`
- D. `cargo sqlx migrate run`

### No. 13 — Berkas down.sql (Pelajaran 6)
Apa fungsi pasangan `down.sql` pada sebuah migration?

- A. Menjalankan migration otomatis saat aplikasi dinyalakan
- B. Menyimpan backup isi database
- C. Berisi perintah untuk mengembalikan skema ketika migration di-rollback
- D. Menandai bahwa migration sudah pernah dijalankan

### No. 14 — Status create (Pelajaran 7)
Endpoint `POST /api/products` berhasil membuat data baru. Status code apa yang paling tepat?

- A. `200 OK`
- B. `201 Created`
- C. `204 No Content`
- D. `400 Bad Request`

### No. 15 — Status delete (Pelajaran 7)
Endpoint `DELETE /api/products/{id}` berhasil menghapus data dan tidak perlu mengirim body. Status code apa yang tepat?

- A. `200 OK`
- B. `201 Created`
- C. `404 Not Found`
- D. `204 No Content`

### No. 16 — Posisi logika bisnis (Pelajaran 8)
Pada struktur `routes → handlers → services → repositories`, di lapisan mana aturan bisnis seperti "stok tidak boleh negatif" seharusnya ditulis?

- A. Service
- B. Repository
- C. Handler
- D. Routes

### No. 17 — Visibility modul (Pelajaran 8)
Apa arti modifier `pub(crate)` pada sebuah fungsi Rust?

- A. Dapat diimpor oleh crate lain di crates.io
- B. Sama persis dengan `pub`
- C. Hanya dapat diakses dari dalam crate yang sama
- D. Tidak dapat diakses oleh modul mana pun

### No. 18 — thiserror (Pelajaran 9)
Apa gunanya `#[derive(Error, Debug)]` dari crate `thiserror` pada enum error aplikasi?

- A. Mengubah enum error langsung menjadi response JSON
- B. Memberi implementasi `std::error::Error` dari anotasi `#[error(...)]` sehingga error mudah dibungkus dan dipetakan ke status HTTP
- C. Mengirim isi error langsung ke client tanpa filter
- D. Menghapus error dari log internal

### No. 19 — Status validasi gagal (Pelajaran 9)
Request `POST /api/users` ditolak karena email tidak berformat valid. Status code apa yang seharusnya dikembalikan?

- A. `500 Internal Server Error`
- B. `404 Not Found`
- C. `401 Unauthorized`
- D. `400 Bad Request`

### No. 20 — Offset pagination (Pelajaran 10)
Bagaimana karakteristik pagination `LIMIT` dan `OFFSET`?

- A. Mudah dipakai dan murah untuk halaman awal, tetapi melambat saat offset sangat besar — cursor pagination lebih stabil untuk data besar
- B. Selalu lebih cepat daripada cursor pagination untuk semua ukuran data
- C. Tidak didukung oleh MariaDB
- D. Hanya bekerja bila jumlah baris kurang dari 100

### No. 21 — Transaksi atomik (Pelajaran 10)
Salah satu query di dalam transaksi mengembalikan error. Apa yang seharusnya dilakukan aplikasi?

- A. Tetap commit agar data tidak hilang
- B. Rollback seluruh transaksi agar tidak ada perubahan parsial tersimpan
- C. Membiarkan database menyimpan query yang berhasil saja
- D. Menjalankan ulang transaksi secara otomatis tanpa campur tangan kode

### No. 22 — Argon2 dan salt (Pelajaran 11)
Apa yang benar mengenai hashing password dengan `argon2::password_hash`?

- A. Hash dapat dibalik kembali ke password asli dengan kunci rahasia
- B. Password disimpan terenkripsi sehingga bisa dibuka saat login
- C. Dua password yang sama selalu menghasilkan hash yang sama agar mudah dicocokkan
- D. Setiap hashing memakai salt acak sehingga hash password sama menjadi berbeda, dan hash tidak dapat dibalik

### No. 23 — Verifikasi JWT (Pelajaran 11)
Hal apa saja yang wajib diperiksa saat memverifikasi token JWT?

- A. Signature, masa berlaku `exp`, dan algoritma yang benar-benar diharapkan
- B. Hanya panjang token agar cepat
- C. Hanya header `alg` tanpa signature
- D. Tidak perlu verifikasi apa pun karena token sudah di-encode

### No. 24 — Token valid, role salah (Pelajaran 11)
User sudah login dengan token valid, tetapi mencoba membuka `GET /api/users` (khusus role `admin`) dengan role `user`. Status code yang tepat adalah...

- A. `401 Unauthorized`
- B. `404 Not Found`
- C. `403 Forbidden`
- D. `500 Internal Server Error`

### No. 25 — Status rate limit (Pelajaran 12)
Saat kuota rate limiting pada endpoint login habis, status code apa yang harus dikirim?

- A. `200 OK`
- B. `403 Forbidden`
- C. `503 Service Unavailable`
- D. `429 Too Many Requests`

### No. 26 — Preflight CORS (Pelajaran 12)
Browser mengirim request `OPTIONS` (preflight) sebelum request CORS yang sesungguhnya. Apa yang harus dilakukan lapisan CORS?

- A. Meneruskannya ke handler utama bersama request biasa
- B. Menjawab preflight (mis. `204`) lengkap dengan header `Access-Control-Allow-*` sebelum handler
- C. Menolaknya dengan `403 Forbidden`
- D. Mengubah method-nya menjadi `GET`

### No. 27 — #[tokio::test] (Pelajaran 13)
Mengapa test async yang berisi `.await` harus didekorasi `#[tokio::test]`, bukan `#[test]`?

- A. Karena `#[test]` otomatis menjalankan semua kode async
- B. Karena hanya `#[tokio::test]` yang boleh ada di folder `tests/`
- C. Karena `#[tokio::test]` menjalankan test di dalam runtime Tokio sehingga `.await` berfungsi
- D. Karena `#[test]` hanya cocok untuk fungsi yang tidak mengembalikan nilai

### No. 28 — Lokasi integration test (Pelajaran 13)
Di mana berkas integration test diletakkan agar bisa menguji banyak modul sekaligus layaknya pengguna luar?

- A. Di folder `tests/` pada root proyek
- B. Di dalam folder `src/` bersama modul aplikasi
- C. Di dalam berkas `Cargo.toml`
- D. Di folder `migrations/`

### No. 29 — utoipa (Pelajaran 14)
Bagaimana cara membuat dokumentasi OpenAPI dengan crate `utoipa`?

- A. Menulis seluruhnya manual di berkas Markdown terpisah
- B. Menggantikan SQLx sebagai akses database
- C. Menjalankan server produksi secara otomatis
- D. Dengan `#[derive(OpenApi)]` pada struct ApiDoc dan makro `#[utoipa::path]` pada route

### No. 30 — Swagger UI (Pelajaran 14)
Apa manfaat utama mengintegrasikan Swagger UI ke dalam API?

- A. Menambah lapisan autentikasi tambahan pada API
- B. Menyediakan UI interaktif untuk mengeksplorasi dan mencoba endpoint langsung dari browser
- C. Menggantikan seluruh unit test dan integration test
- D. Mempercepat eksekusi query database

### No. 31 — Health vs readiness (Pelajaran 15)
Apa perbedaan endpoint `/health` dengan `/ready`?

- A. Keduanya identik dan selalu menjawab `200`
- B. `/ready` hanya menampilkan metrik CPU dan memori
- C. `/health` menandakan proses hidup, sedangkan `/ready` memeriksa koneksi database dan bisa menjawab `503` bila belum siap
- D. `/health` harus selalu menjawab `404`

### No. 32 — tracing (Pelajaran 15)
Mengapa `tracing` + `tracing-subscriber` lebih baik daripada `println!` untuk logging produksi?

- A. Karena memberi log terstruktur dengan level, span, dan filter yang bisa diatur per environment
- B. Karena `println!` tidak pernah tampil di container
- C. Karena `tracing` hanya dipakai untuk menampilkan error compile
- D. Karena logging membuat eksekusi query jadi lebih cepat

### No. 33 — EXPLAIN (Pelajaran 16)
Apa gunanya perintah `EXPLAIN` pada MariaDB saat mengoptimalkan API?

- A. Mengubah query menjadi lebih cepat secara otomatis
- B. Menghapus index yang tidak terpakai
- C. Membuat backup dari tabel yang dianalisis
- D. Menampilkan rencana eksekusi sehingga terlihat apakah index dipakai atau terjadi full table scan

### No. 34 — Pool dibuat sekali (Pelajaran 16)
Bagaimana cara memakai connection pool dengan benar agar tidak membebani MariaDB?

- A. Membuat `MySqlPool` baru di dalam setiap handler
- B. Menutup pool setiap selesai menjalankan satu query
- C. Membuat pool sekali saat startup lalu membagikannya lewat `State` sehingga koneksi dipakai ulang
- D. Menambah `max_connections` sebesar mungkin tanpa batas

### No. 35 — Dockerfile multi-stage (Pelajaran 17)
Apa keuntungan utama Dockerfile multi-stage untuk proyek Rust?

- A. Seluruh proses build cukup ditulis dalam satu baris perintah
- B. Tahap build berisi toolchain lengkap, lalu hanya binary yang disalin ke image runtime kecil sehingga image akhir tidak menyertakan source dan compiler
- C. Tidak perlu lagi menulis `podman compose up --build`
- D. Binary yang dihasilkan menjadi tidak bisa dieksekusi di luar container

### No. 36 — Graceful shutdown (Pelajaran 17)
Apa yang seharusnya dilakukan API saat menerima sinyal `SIGTERM` dari container?

- A. Berhenti menerima koneksi baru, lalu menyelesaikan request yang sedang berjalan sebelum proses keluar
- B. Langsung memanggil `std::process::exit(0)` tanpa menunggu
- C. Mengabaikan sinyal agar container tidak pernah berhenti
- D. Mematikan seluruh koneksi database lebih dulu lalu kill proses

### No. 37 — Idempotency (Pelajaran 18)
Apa yang dimaksud dengan idempotency pada endpoint pembayaran?

- A. Endpoint boleh dipanggil berkali-kali dan selalu menghasilkan efek ganda
- B. Endpoint hanya boleh dipanggil sekali selamanya
- C. Permintaan yang diulang dengan data sama tidak menimbulkan efek ganda berulang
- D. Endpoint tidak memerlukan autentikasi sama sekali

### No. 38 — Background worker (Pelajaran 18)
Kapan background job dengan worker paling tepat dipakai?

- A. Untuk memproses setiap request HTTP agar lebih cepat
- B. Menggantikan kebutuhan database relasional
- C. Hanya untuk aplikasi CLI yang tidak punya API
- D. Untuk pekerjaan berat dan tidak mendesak seperti kirim email atau proses pembayaran agar response ke client tidak tertahan

### No. 39 — Transaksi order (Pelajaran 19)
Pada modul Order proyek akhir, mengapa pembuatan order dan pengurangan stok harus berada dalam satu transaksi?

- A. Agar data konsisten — bila satu langkah gagal, keduanya dibatalkan dan tidak ada stok berkurang tanpa order
- B. Agar query SELECT menjadi lebih ringan
- C. Agar validasi stok tidak perlu dilakukan lagi
- D. Agar total transaksi bisa ditulis dengan `SELECT *`

### No. 40 — Total dihitung server (Pelajaran 19)
Bagaimana cara menghitung total belanja order yang benar pada proyek akhir?

- A. Menerima total dari client agar server tidak perlu menghitung
- B. Server menghitung total dari harga terbaru di database sehingga client tidak bisa memanipulasi harga
- C. Total disimpan saja di dalam JWT tanpa disimpan di database
- D. Total dihitung di frontend lalu dikirim ulang pada request berikutnya

---

## Kunci Jawaban

| No | Jawaban | Pembahasan |
|----|---------|------------|
| 1 | B | `cargo check` memeriksa kode hingga selesai kompilasi tanpa menghasilkan binary, jadi paling cepat untuk iterasi harian. |
| 2 | A | `DATABASE_URL` disimpan di `.env` yang tidak di-commit, sehingga rahasia tidak bocor sementara konfigurasi tetap mudah diubah. |
| 3 | C | `tokio::spawn` menjalankan future sebagai task baru di runtime sehingga pekerjaan lain tidak perlu menunggu task itu selesai. |
| 4 | D | `tokio::join!` menjalankan beberapa future bersamaan dalam satu task dan mengembalikan semua hasilnya setelah selesai. |
| 5 | B | Pool dibagikan lewat `with_state` lalu dibaca oleh extractor `State<MyPool>` sehingga satu pool dipakai bersama oleh semua handler. |
| 6 | C | Axum menulis path parameter dengan kurung kurawal `{id}`, bukan `:id` seperti framework lain. |
| 7 | A | `get(list)` mendaftarkan handler `list` khusus metode GET pada path tersebut; metode lain butuh handler sendiri. |
| 8 | D | Tipe `Option<T>` membuat field menjadi tidak wajib, sehingga boleh tidak dikirim atau bernilai `null` saat deserialisasi. |
| 9 | B | `rename_all = "camelCase"` hanya mengubah penulisan key JSON, tidak menyentuh nama kolom maupun nama field di Rust. |
| 10 | C | `fetch_one` menganggap tepat satu baris sebagai kontraknya, sedangkan `fetch_optional` mengembalikan `None` bila tidak ada baris. |
| 11 | A | Dengan `.bind()` nilai diperlakukan sebagai data oleh driver, bukan bagian sintaks SQL sehingga input berbahaya tidak dieksekusi. |
| 12 | D | `cargo sqlx migrate run` menjalankan semua migration yang belum diterapkan; `migrate new` hanya membuat berkas migration baru. |
| 13 | C | Berkas `down.sql` berisi perintah pengembalian skema sehingga migration bisa di-rollback secara terkontrol. |
| 14 | B | `201 Created` menandai pembuatan resource baru, sedangkan `200` dipakai untuk operasi yang tidak membuat resource. |
| 15 | D | `204 No Content` cocok untuk sukses tanpa body, sehingga client tidak menunggu payload yang memang tidak ada. |
| 16 | A | Service memegang aturan bisnis agar logika tidak tercecer di handler dan bisa diuji tanpa HTTP. |
| 17 | C | `pub(crate)` membatasi akses ke dalam crate yang sama, sedangkan `pub` berarti bisa diimpor crate lain. |
| 18 | B | Derive dari `thiserror` menghasilkan implementasi `Error` dari anotasi `#[error(...)]` sehingga error tetap tipis namun kaya konteks. |
| 19 | D | Input yang tidak lolos validasi adalah kesalahan client sehingga jawabannya `400 Bad Request`, bukan `500`. |
| 20 | A | `OFFSET` besar memaksa database memindai banyak baris yang dibuang, sehingga dataset besar lebih baik memakai cursor pagination. |
| 21 | B | Rollback mengembalikan database ke keadaan semula sehingga tidak ada perubahan setengah jadi yang merusak konsistensi. |
| 22 | D | Argon2 menambahkan salt acak pada tiap hashing dan bersifat satu arah, sehingga password tetap aman walau database bocor. |
| 23 | A | Ketiganya wajib diperiksa agar token palsu, token kadaluarsa, dan serangan `alg: none` bisa ditolak. |
| 24 | C | Identitas sudah dikenali tetapi izin tidak cukup, persis definisi `403 Forbidden`; `401` untuk token tidak ada atau rusak. |
| 25 | D | `429 Too Many Requests` adalah kode standar ketika client melebihi batas rate limiting. |
| 26 | B | Preflight harus dijawab lebih dulu dengan header CORS yang benar sebelum request diproses oleh handler. |
| 27 | C | Test async membutuhkan runtime untuk menjalankan executor, dan `#[tokio::test]` menyediakannya secara otomatis. |
| 28 | A | Folder `tests/` berada di root crate sehingga hanya API publik yang bisa dipakai, persis seperti pengguna luar. |
| 29 | D | Kombinasi `#[derive(OpenApi)]` dan `#[utoipa::path]` menghasilkan dokumen OpenAPI langsung dari kode agar tidak mudah basi. |
| 30 | B | Swagger UI membuat dokumentasi bisa dijelajahi dan dicoba langsung, sehingga frontend tidak perlu menebak bentuk request. |
| 31 | C | Liveness dan readiness berbeda: aplikasi bisa hidup tetapi belum siap melayani bila database belum terjangkau. |
| 32 | A | `tracing` mendukung level, span, dan subscriber yang bisa difilter per environment, termasuk menyembunyikan detail sensitif di produksi. |
| 33 | D | `EXPLAIN` menunjukkan rencana eksekusi sehingga keputusan menambah index didasari data, bukan asumsi. |
| 34 | C | Pool dibuat sekali lalu dibagikan lewat `State`, sehingga koneksi dipakai ulang dan tidak dibuat tiap request. |
| 35 | B | Pemisahan tahap build dan runtime membuat image akhir jauh lebih kecil dan aman karena tanpa source code maupun toolchain. |
| 36 | A | Graceful shutdown memberi waktu request aktif selesai lebih dulu sehingga client tidak menerima potongan koneksi mendadak. |
| 37 | C | Idempotency menjamin pengulangan permintaan yang sama tidak menggandakan efek, penting untuk operasi keuangan. |
| 38 | D | Pekerjaan berat dipindah ke worker agar response API tetap cepat dan bisa di-scale secara terpisah. |
| 39 | A | Satu transaksi membuat order dan pengurangan stok menjadi atomik, jadi stok tidak pernah berkurang tanpa order tersimpan. |
| 40 | B | Total dihitung di server dari harga database sehingga client tidak bisa memanipulasi nilai yang dikirimnya. |
