/* ============================================================
   Soal kuis Gin — 40 soal (gin01–gin40)
   ============================================================ */
'use strict';

window.GIN_QUIZ_POOL = window.GIN_QUIZ_POOL || [];

window.GIN_QUIZ_POOL.push(
  {
    id: 'gin01',
    q: 'Gin disebut framework yang berdiri di atas paket bawaan Go. Paket manakah yang menjadi fondasi Gin?',
    options: [
      'net/rpc',
      'net/http',
      'database/sql',
      'encoding/json'
    ],
    answer: 1,
    explain: 'Gin adalah framework di atas net/http — routing, binding, middleware, dan response-nya tetap berjalan pada standar HTTP Go.'
  },
  {
    id: 'gin02',
    q: 'Apa perbedaan utama `gin.Default()` dengan `gin.New()`?',
    options: [
      '`Default()` hanya bisa dipakai di produksi, `New()` hanya untuk development',
      '`Default()` sudah menyertakan middleware Logger dan Recovery, `New()` tidak menyertakannya',
      '`Default()` tidak mendukung route group, `New()` mendukung',
      '`Default()` berjalan async, `New()` memblokir `main`'
    ],
    answer: 1,
    explain: '`gin.Default()` = `gin.New()` + `gin.Logger()` + `gin.Recovery()`; `gin.New()` memberi kontrol penuh atas urutan middleware.'
  },
  {
    id: 'gin03',
    q: 'Sebuah endpoint `POST /products` berhasil membuat data baru. Status code manakah yang paling tepat?',
    options: [
      '200 OK',
      '201 Created',
      '204 No Content',
      '302 Found'
    ],
    answer: 1,
    explain: '201 Created menandai pembuatan resource baru; 200 untuk operasi tanpa pembuatan, 204 untuk respons tanpa body.'
  },
  {
    id: 'gin04',
    q: 'Untuk route `GET /products/:id`, bagaimana cara membaca nilai `id` dari URL?',
    options: [
      'c.Query("id")',
      'c.PostForm("id")',
      'c.Param("id")',
      'c.GetHeader("id")'
    ],
    answer: 2,
    explain: 'c.Param("id") membaca path parameter :id (selalu berupa string); Query untuk ?..., PostForm untuk body form.'
  },
  {
    id: 'gin05',
    q: 'Apa keuntungan utama memakai `r.Group("/api/v1")`?',
    options: [
      'Mengenkripsi seluruh response di group tersebut',
      'Menambahkan prefix path dan middleware bersama untuk sekumpulan route',
      'Membatasi jumlah request yang masuk ke group',
      'Membuat route berjalan di port terpisah'
    ],
    answer: 1,
    explain: 'Group() menambahkan prefix bersama dan memungkinkan middleware dipasang sekali untuk banyak route (dasar versioning /api/v1).'
  },
  {
    id: 'gin06',
    q: 'Mengapa mendaftarkan `GET /products/:id` DAN `GET /products/:name` pada waktu bersamaan membuat Gin panic?',
    options: [
      'Karena nama parameternya tidak boleh sama',
      'Karena path keduanya berbentuk identik (/products/<satu bagian>) sehingga dianggap bentrok',
      'Karena Gin tidak mendukung lebih dari satu parameter',
      'Karena :id bertabrakan dengan :name di memori'
    ],
    answer: 1,
    explain: 'Keduanya berbentuk /products/<satu segmen> sehingga dianggap identik; Gin sengaja panic saat startup agar konflik ketahuan cepat.'
  },
  {
    id: 'gin07',
    q: 'Data filter `?page=2&limit=10` pada URL harus dibaca dengan metode binding apa?',
    options: [
      'ShouldBindJSON',
      'ShouldBindUri',
      'ShouldBindQuery',
      'ShouldBindHeader'
    ],
    answer: 2,
    explain: 'Query string dibaca oleh ShouldBindQuery (tag form); ShouldBindJSON untuk body, Uri untuk path param, Header untuk header.'
  },
  {
    id: 'gin08',
    q: 'Kapan `c.BindJSON` lebih berbahaya dibanding `c.ShouldBindJSON`?',
    options: [
      'Karena BindJSON menulis log ke database',
      'Karena BindJSON langsung mematikan request dengan 400 tanpa memberi kamu kesempatan menentukan response',
      'Karena BindJSON hanya bekerja pada GET',
      'Karena BindJSON tidak mendukung struct pointer'
    ],
    answer: 1,
    explain: 'Bind* langsung mematikan request dengan 400 bila gagal, sehingga kamu tidak bisa menentukan pesan/status sendiri; ShouldBind* mengembalikan error.'
  },
  {
    id: 'gin09',
    q: 'Apa alasan utama memisahkan DTO request dari model database?',
    options: [
      'Agar kode lebih pendek secara sintaks',
      'Agar kontrak API dan skema database dapat berubah tanpa saling memaksa, dan field rahasia tidak bocor',
      'Agar tidak perlu menulis validasi',
      'Agar query database jadi lebih cepat'
    ],
    answer: 1,
    explain: 'Pemisahan DTO membuat kontrak API dan skema DB dapat berevolusi independen, serta mencegah field seperti password_hash ikut ter-serialize.'
  },
  {
    id: 'gin10',
    q: 'Tag `binding:"required,oneof=active inactive"` pada field Status artinya...',
    options: [
      'Field wajib diisi dan nilainya hanya boleh active atau inactive',
      'Field boleh kosong, dan nilai selain daftar itu otomatis diubah',
      'Field hanya divalidasi bila nilainya active',
      'Field berupa array dengan maksimal dua elemen'
    ],
    answer: 0,
    explain: 'required mewajibkan isi, oneof=active inactive membatasi nilai ke dua pilihan tersebut — digabung dengan koma.'
  },
  {
    id: 'gin11',
    q: 'Di mana validasi kustom seperti `safe_text` didaftarkan agar selalu tersedia, termasuk saat unit test yang tidak melewati router?',
    options: [
      'Di dalam handler setiap request',
      'Di fungsi init() pada package dto',
      'Di file main() sebelum r.Run()',
      'Di middleware Recovery'
    ],
    answer: 1,
    explain: 'init() berjalan saat package diimpor, sehingga validasi kustom terdaftar bahkan pada unit test yang tidak melewati router.'
  },
  {
    id: 'gin12',
    q: 'Manakah yang termasuk ATURAN BISNIS (bukan validasi format)?',
    options: [
      'Harga harus lebih besar dari 0',
      'Email harus berformat valid',
      'Stok tersedia sebelum pembelian',
      'Status hanya boleh active atau inactive'
    ],
    answer: 2,
    explain: '"Stok tersedia" membutuhkan data (cek database) sehingga termasuk aturan bisnis di service; sisanya adalah validasi format pada tag binding.'
  },
  {
    id: 'gin13',
    q: 'Apa yang terjadi bila middleware memanggil `c.Abort()` tanpa melanjutkan ke `c.Next()`?',
    options: [
      'Seluruh server berhenti',
      'Middleware berikutnya tetap jalan, hanya handler terakhir yang dilewati',
      'Rantai dihentikan — handler berikutnya tidak dipanggil',
      'Request diulang otomatis oleh client'
    ],
    answer: 2,
    explain: 'Abort() menandai rantai berhenti sehingga handler berikutnya tidak dipanggil — dipakai untuk menolak request (mis. 401/403).'
  },
  {
    id: 'gin14',
    q: 'Dengan `r.Use(A(), B())` lalu `r.GET("/x", C(), handler)`, bagaimana urutan eksekusi SEBELUM handler?',
    options: [
      'handler → C → B → A',
      'C → B → A → handler',
      'A → B → C → handler',
      'A → C → B → handler'
    ],
    answer: 2,
    explain: 'Middleware pertama yang dipasang jadi paling luar: A → B → C → handler; setelah handler, urutannya berbalik.'
  },
  {
    id: 'gin15',
    q: 'Mengapa nilai yang disimpan dengan `c.Set()` tidak akan bocor ke request lain yang berjalan bersamaan?',
    options: [
      'Karena context dikunci oleh mutex global',
      'Karena setiap request memiliki objek gin.Context sendiri',
      'Karena c.Set() hanya bekerja di mode development',
      'Karena Gin mengeksekusi semua request secara serial'
    ],
    answer: 1,
    explain: 'Setiap request mendapat gin.Context sendiri sehingga penyimpanan nilai benar-benar per-request dan aman dari race antar request.'
  },
  {
    id: 'gin16',
    q: 'Mengapa middleware auth sebaiknya dipasang pada route group yang membutuhkan, bukan global `r.Use()`?',
    options: [
      'Agar log auth lebih sedikit',
      'Agar route publik tetap terbuka tanpa memeriksa token',
      'Agar token tidak pernah disimpan di context',
      'Agar CORS tidak perlu dikonfigurasi'
    ],
    answer: 1,
    explain: 'Route publik tidak perlu memeriksa token; memasang auth global justru mengunci route yang seharusnya terbuka.'
  },
  {
    id: 'gin17',
    q: 'Bila client sudah mengirim header `X-Request-ID`, apa yang sebaiknya dilakukan middleware RequestID?',
    options: [
      'Selalu menimpanya dengan ID baru agar unik',
      'Meneruskannya (mempertahankan nilai client) agar jejak lintas komponen tetap nyambung',
      'Menolak request tersebut dengan 400',
      'Menghapusnya lalu menyimpan di cookie'
    ],
    answer: 1,
    explain: 'Meneruskan ID client membuat satu jejak (correlation ID) nyambung dari client → proxy → aplikasi → log lain.'
  },
  {
    id: 'gin18',
    q: 'Browser mengirim request `OPTIONS` sebelum request CORS yang sebenarnya. Apa yang harus dilakukan middleware CORS?',
    options: [
      'Meneruskannya ke handler utama',
      'Menjawab 403',
      'Menjawab preflight (mis. 204) lalu Abort agar tidak diproses auth',
      'Mengubah method-nya menjadi GET'
    ],
    answer: 2,
    explain: 'Preflight harus dijawab lebih dulu (mis. 204) lalu Abort, agar tidak jatuh ke auth yang akan menolaknya dengan 401.'
  },
  {
    id: 'gin19',
    q: 'Saat kuota rate limit habis, status code apa yang seharusnya dikirim?',
    options: [
      '200 OK',
      '403 Forbidden',
      '429 Too Many Requests',
      '503 Service Unavailable'
    ],
    answer: 2,
    explain: '429 Too Many Requests adalah kode standar saat rate limit terlampaui.'
  },
  {
    id: 'gin20',
    q: 'Pada pola handler → service → repository, lapisan manakah yang BOLEH menulis SQL?',
    options: [
      'Handler',
      'Service',
      'Repository',
      'Router'
    ],
    answer: 2,
    explain: 'Hanya repository yang boleh menyentuh SQL; handler hanya HTTP, service hanya logika bisnis.'
  },
  {
    id: 'gin21',
    q: 'Mengapa `ProductHandler` sebaiknya menerima interface `service.ProductService` lewat constructor, bukan membuatnya sendiri?',
    options: [
      'Agar handler bisa berjalan tanpa main',
      'Agar dependensi bisa diganti (mis. mock saat testing) dan urutan pembuatannya terpusat di main',
      'Agar tidak perlu menulis validasi',
      'Agar route otomatis terdaftar'
    ],
    answer: 1,
    explain: 'DI membuat dependensi dibuat sekali di main (wiring) dan mudah diganti dengan mock saat testing.'
  },
  {
    id: 'gin22',
    q: 'Apa fungsi folder `internal/` pada struktur proyek Go?',
    options: [
      'Menyembunyikan file dari Git',
      'Membuat package tidak dapat diimpor dari luar modul, melindungi detail implementasi',
      'Mempercepat kompilasi',
      'Menyimpan file yang belum selesai'
    ],
    answer: 1,
    explain: 'Package di folder internal/ tidak dapat diimpor modul lain — detail implementasi tetap tertutup.'
  },
  {
    id: 'gin23',
    q: 'Pada centralized error handling, apa yang dilakukan `errors.Is(err, apperr.ErrNotFound)`?',
    options: [
      'Mencocokkan string pesan error secara persis',
      'Memeriksa apakah error (termasuk yang dibungkus %w) berasal dari sentinel ErrNotFound',
      'Mengecek apakah error terjadi di repository',
      'Membuat error baru dengan kode 404'
    ],
    answer: 1,
    explain: 'errors.Is menelusuri rantai error, termasuk yang dibungkus %w, sehingga error tetap dikenali meski pesannya ditambah konteks.'
  },
  {
    id: 'gin24',
    q: 'Apa dampak memakai `%v` alih-alih `%w` saat membungkus error?',
    options: [
      'Pesan error jadi lebih pendek',
      'Error asli hilang dari rantai sehingga errors.Is gagal dan error jatuh ke 500',
      'Error otomatis dicetak ke log',
      'Tidak ada dampak, keduanya identik'
    ],
    answer: 1,
    explain: '%v hanya menyalin pesan tanpa menautkan error asli, sehingga errors.Is gagal dan jatuh ke penanganan default 500.'
  },
  {
    id: 'gin25',
    q: 'Pesan "Koneksi database: access denied for user root" seharusnya...',
    options: [
      'Dikirim apa adanya ke client agar mudah debug',
      'Dikirim dengan status 400',
      'Dicatat lengkap di log, sementara client hanya menerima pesan generik 500',
      'Ditampilkan di halaman error HTML'
    ],
    answer: 2,
    explain: 'Detail teknis (koneksi, SQL, path) hanya untuk log; client cukup menerima pesan generik agar informasi internal tidak bocor.'
  },
  {
    id: 'gin26',
    q: 'Seorang user sudah login (token valid) tetapi mencoba menghapus produk dan ditolak. Status code yang tepat adalah...',
    options: [
      '401 Unauthorized',
      '403 Forbidden',
      '404 Not Found',
      '409 Conflict'
    ],
    answer: 1,
    explain: 'Token valid tetapi izin kurang = 403; 401 dipakai bila server tidak tahu siapa pengirimnya.'
  },
  {
    id: 'gin27',
    q: 'Apa yang benar mengenai isi payload JWT?',
    options: [
      'Payload terenkripsi sehingga aman menyimpan password di dalamnya',
      'Payload hanya di-encode base64 dan bisa dibaca siapa pun, sehingga jangan menyimpan data sensitif',
      'Payload ditandatangani client',
      'Payload otomatis dihapus setelah 5 menit'
    ],
    answer: 1,
    explain: 'JWT hanya di-encode base64 (bukan enkripsi) — siapa pun bisa membacanya, jadi jangan simpan data sensitif di dalamnya.'
  },
  {
    id: 'gin28',
    q: 'Hal WAJIB mana yang harus diperiksa saat memverifikasi JWT?',
    options: [
      'Hanya signature',
      'Signature, masa berlaku (exp), dan algoritma yang benar-benar diharapkan',
      'Hanya panjang token',
      'Nama header User-Agent'
    ],
    answer: 1,
    explain: 'Wajib memeriksa signature, exp, dan algoritma (mencegah serangan alg: none/palsu).'
  },
  {
    id: 'gin29',
    q: 'Mengapa password harus di-hash dengan bcrypt, bukan disimpan plaintext atau dienkripsi?',
    options: [
      'Karena hash lebih cepat dibaca kembali',
      'Karena hash tidak bisa dibalik, dan bcrypt menambahkan salt acak sehingga database bocor pun password tetap aman',
      'Karena enkripsi didukung MySQL',
      'Karena hash membuat login tanpa password'
    ],
    answer: 1,
    explain: 'Hash tidak dapat dibalik (berbeda dengan enkripsi), dan bcrypt menambahkan salt acak sehingga hash berbeda untuk password identik.'
  },
  {
    id: 'gin30',
    q: 'Mengapa middleware `RequireRole("admin")` harus dipasang SETELAH middleware Auth?',
    options: [
      'Agar admin mendapat log khusus',
      'Karena RequireRole membutuhkan claims yang sudah diisi Auth — tanpa itu semua request ditolak 401',
      'Agar CORS diproses lebih dulu',
      'Tidak harus, urutannya bebas'
    ],
    answer: 1,
    explain: 'RequireRole membaca claims yang diisi Auth; tanpa Auth claims kosong sehingga semua request ditolak 401.'
  },
  {
    id: 'gin31',
    q: 'Kapan server wajib mengembalikan 401 alih-alih 403?',
    options: [
      'Ketika server tidak bisa mengidentifikasi siapa pengirimnya (tidak ada/token rusak)',
      'Ketika user meminta terlalu cepat',
      'Ketika data tidak ditemukan',
      'Ketika role sama tetapi beda divisi'
    ],
    answer: 0,
    explain: '401 berarti server tidak bisa mengidentifikasi pengirim (tidak ada token/token rusak); 403 untuk sudah dikenal tapi tidak berizin.'
  },
  {
    id: 'gin32',
    q: 'Apa yang dilakukan `db.PingContext(ctx)` setelah `sql.Open`?',
    options: [
      'Menghapus seluruh connection pool',
      'Membuka koneksi sungguhan dan menguji apakah database benar-benar terjangkau',
      'Mengubah driver database',
      'Menjalankan migrasi schema'
    ],
    answer: 1,
    explain: 'sql.Open hanya menyiapkan pool tanpa membuka koneksi; PingContext menguji koneksi sungguhan (dengan timeout).'
  },
  {
    id: 'gin33',
    q: 'Praktik mana yang aman dari SQL injection?',
    options: [
      'db.Query("SELECT * FROM users WHERE id=" + id)',
      'db.QueryContext(ctx, "SELECT * FROM users WHERE id = ?", id)',
      'db.Query(fmt.Sprintf("SELECT * FROM users WHERE id=%s", id))',
      'db.Exec("SELECT * FROM users WHERE id=" + url.QueryEscape(id))'
    ],
    answer: 1,
    explain: 'Parameter ? membuat driver memperlakukan nilai sebagai data, bukan bagian dari sintaks SQL.'
  },
  {
    id: 'gin34',
    q: 'Apa fungsi `defer tx.Rollback()` yang diletakkan sebelum `tx.Commit()`?',
    options: [
      'Memaksa rollback selalu terjadi',
      'Menjadi no-op setelah commit, dan otomatis membatalkan bila fungsi keluar karena error sebelum commit',
      'Menggandakan transaksi',
      'Mengunci seluruh tabel'
    ],
    answer: 1,
    explain: 'Rollback setelah Commit menjadi no-op, sedangkan bila fungsi keluar lebih dulu karena error, transaksi otomatis dibatalkan.'
  },
  {
    id: 'gin35',
    q: 'Mengapa nilai `sort` dari query string tidak boleh disisipkan mentah ke ORDER BY?',
    options: [
      'Karena formatnya harus selalu huruf besar',
      'Karena bisa berisi payload injection; harus dipetakan lewat whitelist ke kolom yang diizinkan',
      'Karena ORDER BY hanya menerima angka',
      'Karena membuat query jadi lambat'
    ],
    answer: 1,
    explain: 'Nilai mentah dari user bisa menyisipkan SQL ke ORDER BY; petakan ke whitelist kolom yang diizinkan (mis. tag oneof).'
  },
  {
    id: 'gin36',
    q: 'Apa yang dimaksud masalah N+1 query?',
    options: [
      'Query gagal 11 kali berturut-turut',
      '1 query untuk mengambil daftar lalu N query tambahan untuk tiap baris',
      'Menggunakan 11 kolom sekaligus',
      'Membuka 11 koneksi database bersamaan'
    ],
    answer: 1,
    explain: '1 query daftar + N query per baris → makin banyak data makin lambat; solusinya JOIN atau batch fetch.'
  },
  {
    id: 'gin37',
    q: 'Mengapa validasi tipe file sebaiknya memakai `http.DetectContentType` pada isi file, bukan hanya header Content-Type?',
    options: [
      'Karena lebih cepat',
      'Karena header Content-Type bisa dipalsukan klien, sedangkan isi file lebih bisa dipercaya',
      'Karena isi file selalu berukuran kecil',
      'Karena Gin tidak membaca header'
    ],
    answer: 1,
    explain: 'Header Content-Type mudah dipalsukan; http.DetectContentType membaca tipe dari isi file (magic bytes) yang jauh lebih tepercaya.'
  },
  {
    id: 'gin38',
    q: 'Teknik mana yang mencegah path traversal saat menyimpan upload?',
    options: [
      'Memakai file.Filename apa adanya',
      'Memberi nama acak lalu memakai filepath.Base dan filepath.Join(uploadDir, ...)',
      'Menyimpan file di direktori kerja sistem',
      'Mengizinkan ekstensi apa pun asal ukurannya kecil'
    ],
    answer: 1,
    explain: 'Nama acak mencegah penimpaan & penebakan, filepath.Base membuang ../, dan Join menjaga tujuan tetap di dalam folder upload.'
  },
  {
    id: 'gin39',
    q: 'Bagaimana cara menguji handler Gin tanpa membuka port jaringan?',
    options: [
      'Dengan net.Listen pada port kosong',
      'Dengan httptest.NewRecorder() + httptest.NewRequest() lalu memanggil r.ServeHTTP',
      'Dengan membuka browser',
      'Dengan menjalankan docker run'
    ],
    answer: 1,
    explain: 'Gin engine adalah http.Handler — dengan httptest kamu bisa memanggil ServeHTTP langsung tanpa listen port.'
  },
  {
    id: 'gin40',
    q: 'Kombinasi manakah yang paling tepat untuk shutdown produksi?',
    options: [
      'srv.Close() segera saat menerima sinyal, tanpa timeout',
      'Menangkap SIGINT/SIGTERM lalu memanggil srv.Shutdown(ctx) dengan timeout agar request yang sedang berjalan tetap selesai',
      'Membunuh proses langsung dengan kill -9',
      'Mengabaikan sinyal agar server tidak pernah berhenti'
    ],
    answer: 1,
    explain: 'signal menangkap SIGINT/SIGTERM lalu Shutdown(ctx) memberi waktu menyelesaikan request aktif sebelum benar-benar berhenti.'
  }
);
