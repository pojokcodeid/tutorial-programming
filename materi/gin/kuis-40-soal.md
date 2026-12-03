# 📝 Kuis Gin — 40 Soal

> **Cara pakai:** kerjakan seluruh soal **tanpa membuka materi dulu**, dan **tandai soal yang kamu ragu** — jujur pada diri sendiri lebih berguna daripada skor tinggi yang dibantu. Kuis ini berisi **40 soal pilihan ganda** (A–D) yang tersebar merata di 18 pelajaran.
>
> **Skor kamu:**
> - **30–40 = Mahir** — paham konsep sampai praktik, boleh langsung ke capstone.
> - **20–29 = Perlu ulang pelajaran X** — lihat soal mana yang salah, lalu baca ulang pelajaran yang tertulis di judul soal itu.
> - **< 20 = Ulang dari pelajaran 1** — baca berurutan perlahan, jangan buru-buru ke materi lanjutan.
>
> Buka [Kunci Jawaban](#kunci-jawaban) **setelah** selesai; kolom pembahasan menjelaskan *kenapa* jawabannya benar.

---

### No. 1 — Memilih Gin (Pelajaran 1)
Gin disebut framework yang berdiri di atas paket bawaan Go. Paket manakah yang menjadi fondasi Gin?

- A. `net/rpc`
- B. `net/http`
- C. `database/sql`
- D. `encoding/json`

### No. 2 — Default vs New (Pelajaran 1)
Apa perbedaan utama `gin.Default()` dengan `gin.New()`?

- A. `Default()` hanya bisa dipakai di produksi, `New()` hanya untuk development
- B. `Default()` sudah menyertakan middleware Logger dan Recovery, `New()` tidak menyertakannya
- C. `Default()` tidak mendukung route group, `New()` mendukung
- D. `Default()` berjalan async, `New()` memblokir `main`

### No. 3 — Status code (Pelajaran 1)
Sebuah endpoint `POST /products` berhasil membuat data baru. Status code manakah yang paling tepat?

- A. `200 OK`
- B. `201 Created`
- C. `204 No Content`
- D. `302 Found`

### No. 4 — Path parameter (Pelajaran 2)
Untuk route `GET /products/:id`, bagaimana cara membaca nilai `id` dari URL?

- A. `c.Query("id")`
- B. `c.PostForm("id")`
- C. `c.Param("id")`
- D. `c.GetHeader("id")`

### No. 5 — Route group (Pelajaran 2)
Apa keuntungan utama memakai `r.Group("/api/v1")`?

- A. Mengenkripsi seluruh response di group tersebut
- B. Menambahkan prefix path dan middleware bersama untuk sekumpulan route
- C. Membatasi jumlah request yang masuk ke group
- D. Membuat route berjalan di port terpisah

### No. 6 — Route conflict (Pelajaran 2)
Mengapa mendaftarkan `GET /products/:id` **dan** `GET /products/:name` pada waktu bersamaan membuat Gin panic?

- A. Karena nama parameternya tidak boleh sama
- B. Karena path keduanya berbentuk identik (`/products/<satu bagian>`) sehingga dianggap bentrok
- C. Karena Gin tidak mendukung lebih dari satu parameter
- D. Karena `:id` bertabrakan dengan `:name` di memori

### No. 7 — Pilihan metode binding (Pelajaran 3)
Data filter `?page=2&limit=10` pada URL harus dibaca dengan metode binding apa?

- A. `ShouldBindJSON`
- B. `ShouldBindUri`
- C. `ShouldBindQuery`
- D. `ShouldBindHeader`

### No. 8 — Bind vs ShouldBind (Pelajaran 3)
Kapan `c.BindJSON` lebih berbahaya dibanding `c.ShouldBindJSON`?

- A. Karena `BindJSON` menulis log ke database
- B. Karena `BindJSON` langsung mematikan request dengan 400 tanpa memberi kamu kesempatan menentukan response
- C. Karena `BindJSON` hanya bekerja pada GET
- D. Karena `BindJSON` tidak mendukung struct pointer

### No. 9 — DTO (Pelajaran 3)
Apa alasan utama memisahkan DTO request dari model database?

- A. Agar kode lebih pendek secara sintaks
- B. Agar kontrak API dan skema database dapat berubah tanpa saling memaksa, dan field rahasia tidak bocor
- C. Agar tidak perlu menulis validasi
- D. Agar query database jadi lebih cepat

### No. 10 — Tag validasi (Pelajaran 4)
Tag `binding:"required,oneof=active inactive"` pada field `Status` artinya...

- A. Field wajib diisi dan nilainya hanya boleh `active` atau `inactive`
- B. Field boleh kosong, dan nilai selain daftar itu otomatis diubah
- C. Field hanya divalidasi bila nilainya `active`
- D. Field berupa array dengan maksimal dua elemen

### No. 11 — Validasi kustom (Pelajaran 4)
Di mana validasi kustom seperti `safe_text` didaftarkan agar selalu tersedia, termasuk saat unit test yang tidak melewati router?

- A. Di dalam handler setiap request
- B. Di fungsi `init()` pada package `dto`
- C. Di file `main()` sebelum `r.Run()`
- D. Di middleware Recovery

### No. 12 — Validasi vs aturan bisnis (Pelajaran 4)
Manakah yang termasuk **aturan bisnis** (bukan validasi format)?

- A. Harga harus lebih besar dari 0
- B. Email harus berformat valid
- C. Stok tersedia sebelum pembelian
- D. Status hanya boleh `active` atau `inactive`

### No. 13 — c.Abort (Pelajaran 5)
Apa yang terjadi bila middleware memanggil `c.Abort()` tanpa melanjutkan ke `c.Next()`?

- A. Seluruh server berhenti
- B. Middleware berikutnya tetap jalan, hanya handler terakhir yang dilewati
- C. Rantai dihentikan — handler berikutnya tidak dipanggil
- D. Request diulang otomatis oleh client

### No. 14 — Urutan middleware (Pelajaran 5)
Dengan `r.Use(A(), B())` lalu `r.GET("/x", C(), handler)`, bagaimana urutan eksekusi **sebelum** handler?

- A. `handler → C → B → A`
- B. `C → B → A → handler`
- C. `A → B → C → handler`
- D. `A → C → B → handler`

### No. 15 — Context per-request (Pelajaran 5)
Mengapa nilai yang disimpan dengan `c.Set()` tidak akan bocor ke request lain yang berjalan bersamaan?

- A. Karena context dikunci oleh mutex global
- B. Karena setiap request memiliki objek `gin.Context` sendiri
- C. Karena `c.Set()` hanya bekerja di mode development
- D. Karena Gin mengeksekusi semua request secara serial

### No. 16 — Pemasangan auth (Pelajaran 6)
Mengapa middleware auth sebaiknya dipasang pada **route group** yang membutuhkan, bukan global `r.Use()`?

- A. Agar log auth lebih sedikit
- B. Agar route publik tetap terbuka tanpa memeriksa token
- C. Agar token tidak pernah disimpan di context
- D. Agar CORS tidak perlu dikonfigurasi

### No. 17 — Request ID (Pelajaran 6)
Bila client sudah mengirim header `X-Request-ID`, apa yang sebaiknya dilakukan middleware RequestID?

- A. Selalu menimpanya dengan ID baru agar unik
- B. Meneruskannya (mempertahankan nilai client) agar jejak lintas komponen tetap nyambung
- C. Menolak request tersebut dengan 400
- D. Menghapusnya lalu menyimpan di cookie

### No. 18 — CORS preflight (Pelajaran 6)
Browser mengirim request `OPTIONS` sebelum request CORS yang sebenarnya. Apa yang harus dilakukan middleware CORS?

- A. Meneruskannya ke handler utama
- B. Menjawab `403`
- C. Menjawab preflight (mis. `204`) lalu `Abort` agar tidak diproses auth
- D. Mengubah method-nya menjadi `GET`

### No. 19 — Rate limit (Pelajaran 6)
Saat kuota rate limit habis, status code apa yang seharusnya dikirim?

- A. `200 OK`
- B. `403 Forbidden`
- C. `429 Too Many Requests`
- D. `503 Service Unavailable`

### No. 20 — Layered architecture (Pelajaran 7)
Pada pola handler → service → repository, lapisan manakah yang **boleh** menulis SQL?

- A. Handler
- B. Service
- C. Repository
- D. Router

### No. 21 — Dependency injection (Pelajaran 7)
Mengapa `ProductHandler` sebaiknya menerima interface `service.ProductService` lewat constructor, bukan membuatnya sendiri?

- A. Agar handler bisa berjalan tanpa `main`
- B. Agar dependensi bisa diganti (mis. mock saat testing) dan urutan pembuatannya terpusat di `main`
- C. Agar tidak perlu menulis validasi
- D. Agar route otomatis terdaftar

### No. 22 — Folder internal (Pelajaran 7)
Apa fungsi folder `internal/` pada struktur proyek Go?

- A. Menyembunyikan file dari Git
- B. Membuat package tidak dapat diimpor dari luar modul, melindungi detail implementasi
- C. Mempercepat kompilasi
- D. Menyimpan file yang belum selesai

### No. 23 — Pemetaan error (Pelajaran 8)
Pada centralized error handling, apa yang dilakukan `errors.Is(err, apperr.ErrNotFound)`?

- A. Mencocokkan string pesan error secara persis
- B. Memeriksa apakah error (termasuk yang dibungkus `%w`) berasal dari sentinel `ErrNotFound`
- C. Mengecek apakah error terjadi di repository
- D. Membuat error baru dengan kode 404

### No. 24 — Error wrapping (Pelajaran 8)
Apa dampak memakai `%v` alih-alih `%w` saat membungkus error?

- A. Pesan error jadi lebih pendek
- B. Error asli hilang dari rantai sehingga `errors.Is` gagal dan error jatuh ke 500
- C. Error otomatis dicetak ke log
- D. Tidak ada dampak, keduanya identik

### No. 25 — Error teknis vs bisnis (Pelajaran 8)
"Koneksi database: access denied for user root" seharusnya...

- A. Dikirim apa adanya ke client agar mudah debug
- B. Dikirim dengan status 400
- C. Dicatat lengkap di log, sementara client hanya menerima pesan generik `500`
- D. Ditampilkan di halaman error HTML

### No. 26 — Autentikasi vs otorisasi (Pelajaran 9)
Seorang user sudah login (token valid) tetapi mencoba menghapus produk dan ditolak. Status code yang tepat adalah...

- A. `401 Unauthorized`
- B. `403 Forbidden`
- C. `404 Not Found`
- D. `409 Conflict`

### No. 27 — Sifat JWT (Pelajaran 9)
Apa yang benar mengenai isi payload JWT?

- A. Payload terenkripsi sehingga aman menyimpan password di dalamnya
- B. Payload hanya di-encode base64 dan bisa dibaca siapa pun, sehingga jangan menyimpan data sensitif
- C. Payload ditandatangani client
- D. Payload otomatis dihapus setelah 5 menit

### No. 28 — Verifikasi token (Pelajaran 9)
Hal **wajib** mana yang harus diperiksa saat memverifikasi JWT?

- A. Hanya signature
- B. Signature, masa berlaku (`exp`), dan algoritma yang benar-benar diharapkan
- C. Hanya panjang token
- D. Nama header `User-Agent`

### No. 29 — Hash password (Pelajaran 9)
Mengapa password harus di-hash dengan bcrypt, bukan disimpan plaintext atau dienkripsi?

- A. Karena hash lebih cepat dibaca kembali
- B. Karena hash tidak bisa dibalik, dan bcrypt menambahkan salt acak sehingga database bocor pun password tetap aman
- C. Karena enkripsi didukung MySQL
- D. Karena hash membuat login tanpa password

### No. 30 — Urutan RBAC (Pelajaran 10)
Mengapa middleware `RequireRole("admin")` harus dipasang **setelah** middleware `Auth`?

- A. Agar admin mendapat log khusus
- B. Karena `RequireRole` membutuhkan claims yang sudah diisi `Auth` — tanpa itu semua request ditolak 401
- C. Agar CORS diproses lebih dulu
- D. Tidak harus, urutannya bebas

### No. 31 — 401 vs 403 (Pelajaran 10)
Kapan server wajib mengembalikan `401` alih-alih `403`?

- A. Ketika server tidak bisa mengidentifikasi siapa pengirimnya (tidak ada/token rusak)
- B. Ketika user meminta terlalu cepat
- C. Ketika data tidak ditemukan
- D. Ketika role sama tetapi beda divisi

### No. 32 — Connection pool (Pelajaran 11)
Apa yang dilakukan `db.PingContext(ctx)` setelah `sql.Open`?

- A. Menghapus seluruh connection pool
- B. Membuka koneksi sungguhan dan menguji apakah database benar-benar terjangkau
- C. Mengubah driver database
- D. Menjalankan migrasi schema

### No. 33 — SQL injection (Pelajaran 11)
Praktik mana yang aman dari SQL injection?

- A. `db.Query("SELECT * FROM users WHERE id=" + id)`
- B. `db.QueryContext(ctx, "SELECT * FROM users WHERE id = ?", id)`
- C. `db.Query(fmt.Sprintf("SELECT * FROM users WHERE id=%s", id))`
- D. `db.Exec("SELECT * FROM users WHERE id=" + url.QueryEscape(id))`

### No. 34 — Transaction (Pelajaran 11)
Apa fungsi `defer tx.Rollback()` yang diletakkan sebelum `tx.Commit()`?

- A. Memaksa rollback selalu terjadi
- B. Menjadi no-op setelah commit, dan otomatis membatalkan bila fungsi keluar karena error sebelum commit
- C. Menggandakan transaksi
- D. Mengunci seluruh tabel

### No. 35 — Whitelist sorting (Pelajaran 12)
Mengapa nilai `sort` dari query string tidak boleh disisipkan mentah ke `ORDER BY`?

- A. Karena formatnya harus selalu huruf besar
- B. Karena bisa berisi payload injection; harus dipetakan lewat whitelist ke kolom yang diizinkan
- C. Karena `ORDER BY` hanya menerima angka
- D. Karena membuat query jadi lambat

### No. 36 — N+1 query (Pelajaran 12)
Apa yang dimaksud masalah N+1 query?

- A. Query gagal 11 kali berturut-turut
- B. 1 query untuk mengambil daftar lalu N query tambahan untuk tiap baris
- C. Menggunakan 11 kolom sekaligus
- D. Membuka 11 koneksi database bersamaan

### No. 37 — Validasi upload (Pelajaran 13)
Mengapa validasi tipe file sebaiknya memakai `http.DetectContentType` pada isi file, bukan hanya header `Content-Type`?

- A. Karena lebih cepat
- B. Karena header `Content-Type` bisa dipalsukan klien, sedangkan isi file lebih bisa dipercaya
- C. Karena isi file selalu berukuran kecil
- D. Karena Gin tidak membaca header

### No. 38 — Path traversal (Pelajaran 13)
Teknik mana yang mencegah path traversal saat menyimpan upload?

- A. Memakai `file.Filename` apa adanya
- B. Memberi nama acak lalu memakai `filepath.Base` dan `filepath.Join(uploadDir, ...)`
- C. Menyimpan file di direktori kerja sistem
- D. Mengizinkan ekstensi apa pun asal ukurannya kecil

### No. 39 — Testing tanpa port (Pelajaran 14)
Bagaimana cara menguji handler Gin tanpa membuka port jaringan?

- A. Dengan `net.Listen` pada port kosong
- B. Dengan `httptest.NewRecorder()` + `httptest.NewRequest()` lalu memanggil `r.ServeHTTP`
- C. Dengan membuka browser
- D. Dengan menjalankan `docker run`

### No. 40 — Graceful shutdown & production (Pelajaran 15–16)
Kombinasi manakah yang paling tepat untuk shutdown produksi?

- A. `srv.Close()` segera saat menerima sinyal, tanpa timeout
- B. Menangkap `SIGINT`/`SIGTERM` lalu memanggil `srv.Shutdown(ctx)` dengan timeout agar request yang sedang berjalan tetap selesai
- C. Membunuh proses langsung dengan `kill -9`
- D. Mengabaikan sinyal agar server tidak pernah berhenti

---

## Kunci Jawaban

| No | Jawaban | Pembahasan |
|----|---------|------------|
| 1 | B | Gin adalah framework di atas `net/http` — routing, binding, middleware, dan response-nya tetap berjalan pada standar HTTP Go. |
| 2 | B | `gin.Default()` = `gin.New()` + `gin.Logger()` + `gin.Recovery()`; `gin.New()` memberi kontrol penuh atas urutan middleware. |
| 3 | B | `201 Created` menandai pembuatan resource baru; `200` untuk operasi tanpa pembuatan, `204` untuk respons tanpa body. |
| 4 | C | `c.Param("id")` membaca path parameter `:id` (selalu berupa string); `Query` untuk `?...`, `PostForm` untuk body form. |
| 5 | B | `Group()` menambahkan prefix bersama dan memungkinkan middleware dipasang sekali untuk banyak route (dasar versioning `/api/v1`). |
| 6 | B | Keduanya berbentuk `/products/<satu segmen>` sehingga dianggap identik; Gin sengaja panic saat startup agar konflik ketahuan cepat. |
| 7 | C | Query string dibaca oleh `ShouldBindQuery` (tag `form`); `ShouldBindJSON` untuk body, `Uri` untuk path param, `Header` untuk header. |
| 8 | B | `Bind*` langsung mematikan request dengan 400 bila gagal, sehingga kamu tidak bisa menentukan pesan/status sendiri; `ShouldBind*` mengembalikan error. |
| 9 | B | Pemisahan DTO membuat kontrak API dan skema DB dapat berevolusi independen, serta mencegah field seperti `password_hash` ikut ter-serialize. |
| 10 | A | `required` mewajibkan isi, `oneof=active inactive` membatasi nilai ke dua pilihan tersebut — digabung dengan koma. |
| 11 | B | `init()` berjalan saat package diimpor, sehingga validasi kustom terdaftar bahkan pada unit test yang tidak melewati router. |
| 12 | C | "Stok tersedia" membutuhkan data (cek database) sehingga termasuk aturan bisnis di service; sisanya adalah validasi format pada tag `binding`. |
| 13 | C | `Abort()` menandai rantai berhenti sehingga handler berikutnya tidak dipanggil — dipakai untuk menolak request (mis. 401/403). |
| 14 | C | Middleware pertama yang dipasang jadi paling luar: `A → B → C → handler`; setelah handler, urutannya berbalik. |
| 15 | B | Setiap request mendapat `gin.Context` sendiri sehingga penyimpanan nilai benar-benar per-request dan aman dari race antar request. |
| 16 | B | Route publik tidak perlu memeriksa token; memasang auth global justru mengunci route yang seharusnya terbuka. |
| 17 | B | Meneruskan ID client membuat satu jejak (correlation ID) nyambung dari client → proxy → aplikasi → log lain. |
| 18 | C | Preflight harus dijawab lebih dulu (mis. `204`) lalu `Abort`, agar tidak jatuh ke auth yang akan menolaknya dengan 401. |
| 19 | C | `429 Too Many Requests` adalah kode standar saat rate limit terlampaui. |
| 20 | C | Hanya repository yang boleh menyentuh SQL; handler hanya HTTP, service hanya logika bisnis. |
| 21 | B | DI membuat dependensi dibuat sekali di `main` (wiring) dan mudah diganti dengan mock saat testing. |
| 22 | B | Package di folder `internal/` tidak dapat diimpor modul lain — detail implementasi tetap tertutup. |
| 23 | B | `errors.Is` menelusuri rantai error, termasuk yang dibungkus `%w`, sehingga error tetap dikenali meski pesannya ditambah konteks. |
| 24 | B | `%v` hanya menyalin pesan tanpa menautkan error asli, sehingga `errors.Is` gagal dan jatuh ke penanganan default `500`. |
| 25 | C | Detail teknis (koneksi, SQL, path) hanya untuk log; client cukup menerima pesan generik agar informasi internal tidak bocor. |
| 26 | B | Token valid tetapi izin kurang = `403`; `401` dipakai bila server tidak tahu siapa pengirimnya. |
| 27 | B | JWT hanya di-encode base64 (bukan enkripsi) — siapa pun bisa membacanya, jadi jangan simpan data sensitif di dalamnya. |
| 28 | B | Wajib memeriksa signature, `exp`, dan algoritma (mencegah serangan `alg: none`/palsu). |
| 29 | B | Hash tidak dapat dibalik (berbeda dengan enkripsi), dan bcrypt menambahkan salt acak sehingga hash berbeda untuk password identik. |
| 30 | B | `RequireRole` membaca claims yang diisi `Auth`; tanpa `Auth` claims kosong sehingga semua request ditolak 401. |
| 31 | A | `401` berarti server tidak bisa mengidentifikasi pengirim (tidak ada token/token rusak); `403` untuk sudah dikenal tapi tidak berizin. |
| 32 | B | `sql.Open` hanya menyiapkan pool tanpa membuka koneksi; `PingContext` menguji koneksi sungguhan (dengan timeout). |
| 33 | B | Parameter `?` membuat driver memperlakukan nilai sebagai data, bukan bagian dari sintaks SQL. |
| 34 | B | `Rollback` setelah `Commit` menjadi no-op, sedangkan bila fungsi keluar lebih dulu karena error, transaksi otomatis dibatalkan. |
| 35 | B | Nilai mentah dari user bisa menyisipkan SQL ke `ORDER BY`; petakan ke whitelist kolom yang diizinkan. |
| 36 | B | 1 query daftar + N query per baris → makin banyak data makin lambat; solusinya JOIN atau batch fetch. |
| 37 | B | Header `Content-Type` mudah dipalsukan; `http.DetectContentType` membaca tipe dari isi file (magic bytes) yang jauh lebih tepercaya. |
| 38 | B | Nama acak mencegah penimpaan & penebakan, `filepath.Base` membuang `../`, dan `Join` menjaga tujuan tetap di dalam folder upload. |
| 39 | B | Gin engine adalah `http.Handler` — dengan `httptest` kamu bisa memanggil `ServeHTTP` langsung tanpa listen port. |
| 40 | B | `signal.NotifyContext` menangkap sinyal lalu `Shutdown(ctx)` memberi waktu menyelesaikan request aktif sebelum benar-benar berhenti. |
