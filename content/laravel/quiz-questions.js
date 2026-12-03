/* ============================================================
   Soal kuis Laravel — 40 soal (lv01–lv40)
   Mencakup seluruh 20 pelajaran (Tahap 0–17 & Capstone Podman
   roadmap-belajar-laravel.md)
   Sebaran jawaban: indeks 0, 1, 2, 3 masing-masing tepat 10 soal.
   ============================================================ */
'use strict';

window.LARAVEL_QUIZ_POOL = window.LARAVEL_QUIZ_POOL || [];

window.LARAVEL_QUIZ_POOL.push(
  {
    id: 'lv01',
    q: 'Ke direktori manakah Document Root Nginx atau Apache wajib diarahkan ketika menjalankan aplikasi Laravel agar file sensitif seperti .env tidak terekspos ke publik?',
    options: [
      'Direktori public/ yang berisi file gerbang tunggal index.php',
      'Direktori root proyek tempat file composer.json dan .env berada',
      'Direktori bootstrap/ tempat file app.php berada',
      'Direktori resources/views/ tempat template Blade disimpan'
    ],
    answer: 0,
    explain: 'Satu-satunya direktori yang boleh diakses web server publik adalah <code>public/</code>; semua file inti termasuk <code>.env</code> berada satu tingkat di atasnya.'
  },
  {
    id: 'lv02',
    q: 'Mengapa kode aplikasi (seperti Controller atau Service) disarankan selalu membaca konfigurasi memakai helper config() daripada memanggil env() langsung?',
    options: [
      'Karena env() hanya bisa membaca nilai bertipe integer dan boolean',
      'Karena setelah php artisan config:cache dijalankan di production, env() di luar folder config/ mengembalikan null',
      'Karena helper config() otomatis mengenkripsi nilai di dalam file .env',
      'Karena env() hanya tersedia saat menjalankan perintah Artisan di CLI'
    ],
    answer: 1,
    explain: 'Saat <code>config:cache</code> aktif, Laravel hanya memuat file cache hasil kompilasi <code>config/*.php</code> dan tidak lagi membaca <code>.env</code> pada setiap request.'
  },
  {
    id: 'lv03',
    q: 'Apa perbedaan utama antara grup route di routes/web.php dan routes/api.php pada Laravel modern?',
    options: [
      'routes/web.php tidak mendukung Controller dan hanya menerima closure',
      'routes/api.php otomatis menjalankan verifikasi token CSRF pada setiap request POST',
      'routes/web.php bersifat stateful (session & proteksi CSRF), sedangkan routes/api.php bersifat stateless dengan prefix otomatis /api',
      'routes/api.php hanya dapat mengembalikan response XML, bukan JSON'
    ],
    answer: 2,
    explain: 'Route web memakai grup middleware <code>web</code> (session, cookie terenkripsi, CSRF), sedangkan route API memakai grup <code>api</code> yang stateless dan ber-prefix <code>/api</code>.'
  },
  {
    id: 'lv04',
    q: 'Apa fungsi utama Route Model Binding (misalnya Route::get("/tasks/{task}", ...)) ketika parameter controller diberi type-hint Task $task?',
    options: [
      'Membuat tabel tasks baru di database secara otomatis',
      'Mengubah seluruh method HTTP GET menjadi PATCH secara otomatis',
      'Menghapus validasi input pada Form Request terkait',
      'Otomatis meng-query model Task berdasarkan parameter URL atau melempar 404 Not Found jika tidak ditemukan'
    ],
    answer: 3,
    explain: 'Implicit Route Model Binding menyuntikkan instance Model <code>Task</code> hasil query langsung ke controller dan otomatis mengembalikan 404 bila ID/slug tidak ada.'
  },
  {
    id: 'lv05',
    q: 'Saat membuat endpoint JSON API tanpa form HTML create/edit, method router manakah yang paling tepat untuk mendaftarkan Resource Controller?',
    options: [
      'Route::apiResource("tickets", TicketApiController::class)',
      'Route::resource("tickets", TicketApiController::class)',
      'Route::fallback("tickets", TicketApiController::class)',
      'Route::view("tickets", TicketApiController::class)'
    ],
    answer: 0,
    explain: '<code>Route::apiResource()</code> otomatis mendaftarkan route index, store, show, update, dan destroy tanpa menyertakan route HTML <code>create</code> dan <code>edit</code>.'
  },
  {
    id: 'lv06',
    q: 'Apa sifat khusus dari data Flash Session yang dikirim lewat redirect()->route("tasks.index")->with("status", "Disimpan")?',
    options: [
      'Data tersimpan permanen di tabel users sampai pengguna logout',
      'Data hanya bertahan selama satu HTTP request berikutnya lalu otomatis terhapus',
      'Data disisipkan ke URL sebagai query string ?status=Disimpan',
      'Data dibagikan ke seluruh pengguna yang sedang login bersamaan'
    ],
    answer: 1,
    explain: '<b>Flash Session</b> dirancang khusus untuk pesan status pasca-redirect agar hanya muncul satu kali dan hilang saat halaman di-reload.'
  },
  {
    id: 'lv07',
    q: 'Mengapa di template Blade Anda harus selalu memakai {{ $comment->body }} dan menghindari {!! $comment->body !!} untuk teks kiriman pengguna?',
    options: [
      'Karena {!! !!} hanya bisa mencetak tipe angka integer',
      'Karena {{ }} mengompresi teks agar muat dalam cookie session',
      'Karena {{ }} otomatis melakukan HTML escaping (htmlspecialchars) untuk mencegah serangan XSS',
      'Karena {!! !!} tidak bekerja di dalam Blade Component'
    ],
    answer: 2,
    explain: 'Sintaks <code>{{ }}</code> mengubah tag HTML berbahaya seperti <code>&lt;script&gt;</code> menjadi entitas aman agar tidak dieksekusi browser (anti-XSS).'
  },
  {
    id: 'lv08',
    q: 'Karena tag <form> HTML hanya mendukung method GET dan POST, bagaimana cara mengirim request PATCH atau DELETE dari form Blade ke Laravel?',
    options: [
      'Menulis <form method="DELETE"> langsung pada elemen form',
      'Mengubah URL action menjadi /tasks/1?method=delete tanpa token',
      'Memakai directive @vite("DELETE") di bagian <head>',
      'Memakai method="POST" pada <form> dan menyisipkan directive @csrf serta @method("PATCH") atau @method("DELETE")'
    ],
    answer: 3,
    explain: 'Laravel menggunakan <i>form method spoofing</i> melalui input hidden <code>_method</code> yang dihasilkan oleh directive <code>@method(...)</code>.'
  },
  {
    id: 'lv09',
    q: 'Apa fungsi properti $fillable (atau $guarded) pada sebuah kelas Model Eloquent?',
    options: [
      'Melindungi aplikasi dari kerentanan Mass Assignment saat mengisi data lewat create() atau update()',
      'Menentukan kolom mana saja yang boleh diindeks oleh MariaDB',
      'Menjalankan migrasi rollback otomatis saat controller mengalami error',
      'Mengubah format tanggal Carbon menjadi string ISO-8601'
    ],
    answer: 0,
    explain: '<code>$fillable</code> bertindak sebagai whitelist kolom yang diizinkan diisi secara massal agar penyerang tidak bisa menyuntikkan kolom sensitif seperti <code>role</code>.'
  },
  {
    id: 'lv10',
    q: 'Jika sebuah Model menggunakan trait SoftDeletes, apa yang terjadi ketika kode memanggil $task->delete()?',
    options: [
      'Baris data langsung terhapus permanen dari disk database tanpa jejak',
      'Kolom deleted_at diisi timestamp saat ini sehingga baris tersembunyi dari query normal namun masih bisa dipulihkan via restore()',
      'Seluruh relasi belongsTo induk ikut terhapus dari tabel users',
      'Laravel memindahkan baris ke tabel failed_jobs secara otomatis'
    ],
    answer: 1,
    explain: '<b>Soft Deletes</b> menandai waktu penghapusan di kolom <code>deleted_at</code>; record tetap aman di database dan dapat diaudit lewat <code>withTrashed()</code>.'
  },
  {
    id: 'lv11',
    q: 'Bagaimana cara mengatasi masalah N+1 Query ketika menampilkan daftar 50 tugas beserta nama pembuatnya ($task->user->name) di Blade?',
    options: [
      'Memanggil $task->user()->get() ulang di setiap iterasi @foreach',
      'Mengganti seluruh Model Eloquent dengan query SQL mentah tanpa relasi',
      'Memuat relasi di muka menggunakan Eager Loading seperti Task::with("user:id,name")->paginate(50)',
      'Menambahkan sleep(1) di dalam loop Blade agar database tidak penuh'
    ],
    answer: 2,
    explain: '<code>with("user:id,name")</code> mengambil seluruh data relasi dalam satu query <code>WHERE id IN (...)</code> sehingga total query tetap konstan.'
  },
  {
    id: 'lv12',
    q: 'Apa keuntungan memakai method ->recycle($categories) pada Laravel Model Factory saat menjalankan Seeder?',
    options: [
      'Menghapus seluruh isi tabel categories sebelum seeding dimulai',
      'Mengirim data factory langsung ke Redis cache tanpa menyentuh database',
      'Mengulang kembali angka primary key dari 1 setelah rollback',
      'Memakai ulang koleksi kategori yang sudah dibuat alih-alih menciptakan kategori baru untuk setiap baris anak'
    ],
    answer: 3,
    explain: '<code>->recycle($categories)</code> menjaga agar ratusan data dummy Task tetap terdistribusi ke kategori yang sudah ada secara realistis.'
  },
  {
    id: 'lv13',
    q: 'Saat membuat Form Request untuk memperbarui data Kategori (UpdateCategoryRequest), mengapa aturan unique pada slug perlu memakai Rule::unique("categories", "slug")->ignore($category->id)?',
    options: [
      'Agar validasi tidak menolak slug milik record kategori itu sendiri ketika field lain diperbarui tanpa mengganti slug',
      'Agar kolom slug diperbolehkan bernilai NULL saat operasi update',
      'Agar Laravel otomatis mengubah semua slug duplikat menjadi angka acak',
      'Agar middleware auth dilewati khusus untuk halaman edit kategori'
    ],
    answer: 0,
    explain: 'Tanpa <code>->ignore($id)</code>, validasi <code>unique</code> akan menemukan baris kategori yang sedang diedit dan melaporkan bahwa slug sudah terpakai.'
  },
  {
    id: 'lv14',
    q: 'Pada Laravel 11 dan 12, di mana Anda mengonfigurasi penanganan exception kustom secara global (misalnya mengubah 404 API menjadi respons JSON standar)?',
    options: [
      'Di dalam file public/index.php sebelum autoloader dimuat',
      'Di dalam closure ->withExceptions(...) pada file bootstrap/app.php',
      'Di dalam setiap file view Blade menggunakan directive @catch',
      'Di dalam file .env menggunakan variabel EXCEPTION_JSON=true'
    ],
    answer: 1,
    explain: 'Laravel modern memusatkan konfigurasi routing, middleware, dan exception handling di <code>bootstrap/app.php</code>.'
  },
  {
    id: 'lv15',
    q: 'Apa perbedaan mendasar antara Authentication dan Authorization dalam keamanan aplikasi Laravel?',
    options: [
      'Authentication memakai Blade, sedangkan Authorization hanya untuk REST API',
      'Authentication memvalidasi format input form, sedangkan Authorization mengompresi cookie',
      'Authentication memverifikasi identitas siapa pengguna (login/token), sedangkan Authorization menentukan hak akses aksi/data lewat Gate dan Policy',
      'Keduanya adalah istilah sinonim untuk proses hashing password'
    ],
    answer: 2,
    explain: 'Authentication menjawab "siapa Anda" (middleware <code>auth</code>), sedangkan Authorization menjawab "apakah Anda boleh mengubah resource ini" (<code>Gate</code> / <code>Policy</code>).'
  },
  {
    id: 'lv16',
    q: 'Mengapa memanggil $request->session()->regenerate() tepat setelah Auth::attempt() berhasil sangat penting untuk keamanan?',
    options: [
      'Untuk menghapus semua data tabel sessions milik pengguna lain',
      'Untuk memperpanjang masa berlaku token Sanctum hingga 1 tahun',
      'Untuk mematikan proteksi CSRF pada form berikutnya',
      'Untuk mengganti Session ID lama dengan yang baru guna mencegah serangan Session Fixation'
    ],
    answer: 3,
    explain: 'Regenerasi ID session memastikan ID session pra-login yang mungkin diketahui penyerang tidak dapat dipakai lagi setelah user berhasil login.'
  },
  {
    id: 'lv17',
    q: 'Manakah konfigurasi disk Storage Laravel yang tepat untuk menyimpan lampiran tiket rahasia yang hanya boleh diunduh oleh pemilik tiket atau admin?',
    options: [
      'Simpan di disk local (storage/app/private) dan sajikan melalui Controller yang memeriksa Gate::authorize()',
      'Simpan di disk public dan buat symlink public/storage agar bisa diakses langsung lewat URL',
      'Simpan seluruh biner PDF langsung ke kolom VARCHAR pada tabel tickets',
      'Simpan langsung di folder public/uploads dengan nama file asli pengguna'
    ],
    answer: 0,
    explain: 'File di disk <code>local</code> terisolasi dari web server Nginx sehingga tidak dapat ditebak URL-nya; unduhan wajib melewati controller terotorisasi.'
  },
  {
    id: 'lv18',
    q: 'Apa fungsi perintah php artisan storage:link pada persiapan server atau container Podman?',
    options: [
      'Mengunggah seluruh file lokal ke bucket Amazon S3 secara otomatis',
      'Membuat symbolic link dari public/storage menuju storage/app/public agar aset publik dapat dilayani web server',
      'Mengenkripsi seluruh file PDF di direktori storage/logs',
      'Membersihkan seluruh file unggahan sementara yang lebih tua dari 7 hari'
    ],
    answer: 1,
    explain: 'Karena document root web server hanya menunjuk ke <code>public/</code>, symlink <code>public/storage</code> menjembatani akses ke file publik di <code>storage/app/public</code>.'
  },
  {
    id: 'lv19',
    q: 'Mengapa REST API Laravel sebaiknya mengembalikan API Resource (JsonResource) alih-alih me-return objek Model Eloquent langsung?',
    options: [
      'Karena Model Eloquent tidak bisa di-encode ke format JSON oleh PHP',
      'Karena API Resource otomatis menyimpan hasil query ke Redis tanpa konfigurasi',
      'Karena API Resource mengontrol eksplisit kolom JSON yang keluar, mencegah kebocoran kolom sensitif, dan menjaga kontrak API stabil',
      'Karena API Resource wajib dipakai untuk menyertakan token CSRF di respons JSON'
    ],
    answer: 2,
    explain: '<b>API Resource</b> memisahkan representasi tabel database internal dari kontrak JSON publik serta mendukung <code>whenLoaded()</code> agar aman dari N+1.'
  },
  {
    id: 'lv20',
    q: 'Bagaimana cara mencabut (revoke) hanya token Sanctum yang sedang digunakan pada perangkat saat pengguna melakukan logout API?',
    options: [
      'Auth::logout() tanpa memanggil method token apa pun',
      'Menghapus seluruh baris di tabel users',
      'Memanggil Cache::flush() pada seluruh cluster Redis',
      'Memanggil $request->user()->currentAccessToken()->delete()'
    ],
    answer: 3,
    explain: '<code>currentAccessToken()->delete()</code> menghapus hanya record token aktif di <code>personal_access_tokens</code> tanpa memutus sesi perangkat lain milik user.'
  },
  {
    id: 'lv21',
    q: 'Pada Service Provider Laravel, kapan Anda menggunakan $this->app->singleton() dibandingkan $this->app->bind()?',
    options: [
      'Ketika ingin satu instance objek dibuat sekali dan dipakai ulang selama siklus hidup kontainer (misal client koneksi/konfigurasi)',
      'Ketika ingin membuat instance baru yang berbeda setiap kali kelas di-resolve',
      'Ketika ingin mendaftarkan route GET ke dalam routes/web.php',
      'Ketika ingin memaksa seluruh query Eloquent memakai database SQLite'
    ],
    answer: 0,
    explain: '<code>singleton()</code> meng-cache objek hasil resolve pertama sehingga pemanggilan berikutnya mendapat instance yang sama, sedangkan <code>bind()</code> selalu membuat objek baru.'
  },
  {
    id: 'lv22',
    q: 'Kapan penggunaan pola Repository tambahan di atas Eloquent justru dianggap over-engineering dalam proyek Laravel standar?',
    options: [
      'Ketika aplikasi memiliki dua sumber data eksternal yang berbeda',
      'Ketika Repository hanya membungkus ulang method standar Eloquent (find, create, all) tanpa logika atau abstraksi baru yang bermakna',
      'Ketika Anda memakai Action Class untuk memisahkan proses bisnis kompleks',
      'Ketika Anda menyuntikkan Interface layanan pihak ketiga di constructor Controller'
    ],
    answer: 1,
    explain: 'Eloquent sendiri sudah menjadi abstraksi data yang ekspresif; membungkusnya dengan boilerplate Repository untuk CRUD biasa hanya menambah kode tanpa manfaat nyata.'
  },
  {
    id: 'lv23',
    q: 'Apa efek dari menambahkan implements ShouldQueue pada kelas Listener Event di Laravel?',
    options: [
      'Listener hanya akan dijalankan jika pengguna menekan tombol refresh dua kali',
      'Listener otomatis mengirim pesan ke seluruh pengguna di tabel users',
      'Laravel mendorong eksekusi Listener ke antrean background Queue Worker sehingga HTTP response tidak tertahan menunggu proses lambat',
      'Listener dijalankan di dalam database sebagai Stored Procedure SQL'
    ],
    answer: 2,
    explain: 'Mengimplementasikan <code>ShouldQueue</code> mengubah Listener dari eksekusi sinkron menjadi tugas asinkron yang diproses oleh worker terpisah.'
  },
  {
    id: 'lv24',
    q: 'Saat Event atau Job di-dispatch dari dalam blok DB::transaction(), masalah halus apa yang dapat terjadi dan bagaimana mencegahnya?',
    options: [
      'Transaction otomatis dibatalkan setiap kali Job dikirim ke Redis',
      'Worker selalu menunggu 24 jam sebelum memproses Job',
      'Job berubah menjadi query SQL mentah di tabel migrations',
      'Worker bisa membaca database sebelum transaksi selesai di-commit; cegah dengan properti $afterCommit = true atau opsi after_commit'
    ],
    answer: 3,
    explain: 'Mengaktifkan <code>$afterCommit = true</code> memastikan Job/Listener baru benar-benar dikirim ke Redis setelah transaksi database berhasil di-commit.'
  },
  {
    id: 'lv25',
    q: 'Apa yang dimaksud dengan sifat Idempotency pada sebuah Queue Job Laravel?',
    options: [
      'Job tetap aman dan tidak menimbulkan efek ganda yang merusak (misal email/tagihan ganda) meskipun tidak sengaja dieksekusi ulang oleh worker',
      'Job dijamin selalu selesai dalam waktu kurang dari 1 milidetik',
      'Job hanya boleh menerima parameter bertipe string',
      'Job otomatis dihapus dari kode sumber setelah dijalankan satu kali'
    ],
    answer: 0,
    explain: 'Karena gangguan jaringan atau retry bisa memicu eksekusi ulang, Job idempoten memeriksa state/penanda terlebih dahulu (atau memakai lock) sebelum menjalankan aksi.'
  },
  {
    id: 'lv26',
    q: 'Mengapa Anda wajib menjalankan php artisan queue:restart setiap kali men-deploy perubahan kode PHP ke server atau container Podman?',
    options: [
      'Untuk menghapus seluruh antrean job yang belum selesai di Redis',
      'Karena proses queue:work berjalan terus di memori sehingga tetap memakai kode lama sampai direstart secara graceful',
      'Karena queue:restart otomatis menjalankan composer update di production',
      'Karena file routes/api.php tidak bisa diakses sebelum queue direstart'
    ],
    answer: 1,
    explain: '<code>queue:restart</code> memberi sinyal ke seluruh worker aktif untuk menyelesaikan job yang sedang ditangani lalu keluar agar supervisor/Podman menyalakan proses baru dengan kode terbaru.'
  },
  {
    id: 'lv27',
    q: 'Pada arsitektur multi-container Podman atau server dengan lebih dari satu node PHP-FPM, mengapa Redis lebih direkomendasikan daripada driver file untuk Cache dan Session?',
    options: [
      'Karena driver file tidak mendukung penyimpanan array dan integer',
      'Karena Redis berjalan langsung di browser pengguna',
      'Karena Redis menyediakan penyimpanan bersama (shared state) di memori sehingga seluruh container app dan worker membaca session serta cache yang konsisten',
      'Karena Redis otomatis membuat backup tabel MariaDB setiap detik'
    ],
    answer: 2,
    explain: 'Disk lokal masing-masing container terisolasi; <b>Redis</b> bertindak sebagai pusat memori bersama untuk Session, Cache, RateLimiter, dan Queue.'
  },
  {
    id: 'lv28',
    q: 'Saat menjalankan perintah SQL EXPLAIN pada sebuah query pencarian, pertanda apa yang menunjukkan bahwa query tersebut masih melakukan full table scan dan membutuhkan Index?',
    options: [
      'Kolom key terisi nama primary key dan rows bernilai 1',
      'Kolom type bernilai const atau ref',
      'Query mengembalikan data dalam format Collection Laravel',
      'Kolom type bernilai ALL dan kolom key bernilai NULL'
    ],
    answer: 3,
    explain: 'Pada output <code>EXPLAIN</code>, <code>type = ALL</code> dan <code>key = NULL</code> menandakan database harus memindai seluruh baris tabel tanpa bantuan indeks.'
  },
  {
    id: 'lv29',
    q: 'Apa fungsi trait RefreshDatabase di dalam kelas Feature Test Laravel (PHPUnit/Pest)?',
    options: [
      'Menjalankan migrasi database uji dan membungkus tiap test dalam transaksi yang di-rollback agar antar-test tidak saling mencemari data',
      'Menghapus seluruh isi database produksi setiap malam pukul 00:00',
      'Mengisi tabel produksi dengan 10.000 baris data Faker secara otomatis',
      'Mematikan seluruh aturan FormRequest agar pengujian lebih cepat lolos'
    ],
    answer: 0,
    explain: '<code>RefreshDatabase</code> menjamin kondisi database pengujian selalu bersih dan terisolasi untuk setiap metode test.'
  },
  {
    id: 'lv30',
    q: 'Dalam Feature Test yang menguji endpoint upload gambar dan pengiriman notifikasi email, kombinasi helper apa yang paling tepat digunakan?',
    options: [
      'Memakai akun SMTP asli dan mengunggah file langsung ke bucket produksi',
      'Storage::fake("local"), UploadedFile::fake()->image("foto.jpg"), dan Notification::fake()',
      'Menonaktifkan seluruh test upload dan hanya menguji route GET /',
      'Mengubah method store() di controller agar tidak menyimpan file saat APP_ENV=local'
    ],
    answer: 1,
    explain: 'Facade Fakes (<code>Storage::fake()</code>, <code>Notification::fake()</code>, <code>Mail::fake()</code>, <code>Queue::fake()</code>) memungkinkan verifikasi assertion penuh tanpa menyentuh disk asli atau jaringan SMTP luar.'
  },
  {
    id: 'lv31',
    q: 'Untuk mencegah race condition saat dua pengguna mengurangi stok produk yang sama secara bersamaan, kombinasi metode Laravel mana yang paling aman?',
    options: [
      'Memakai Cache::forget() sebelum $product->decrement("stock")',
      'Menjalankan dua query SELECT terpisah di luar transaksi',
      'Membungkus operasi di dalam DB::transaction() disertai pessimistic locking ->lockForUpdate() pada baris produk',
      'Menggunakan SoftDeletes pada tabel stock_movements'
    ],
    answer: 2,
    explain: '<code>DB::transaction()</code> + <code>lockForUpdate()</code> mengunci baris terpilih hingga transaksi selesai di-commit sehingga mencegah stok minus atau lost update.'
  },
  {
    id: 'lv32',
    q: 'Apa kegunaan utama Temporary Signed URL (URL::temporarySignedRoute) pada Laravel?',
    options: [
      'Menyembunyikan query string di browser menggunakan metode POST',
      'Mengubah HTTP biasa menjadi HTTPS secara otomatis tanpa sertifikat SSL',
      'Membuat password acak untuk akun admin baru',
      'Menghasilkan URL bertanda tangan HMAC berbatas waktu yang otomatis ditolak middleware signed (403) bila parameter diubah atau kedaluwarsa'
    ],
    answer: 3,
    explain: '<b>Signed URL</b> berguna untuk tautan unduh invoice atau verifikasi yang aman dari manipulasi parameter query oleh pengguna.'
  },
  {
    id: 'lv33',
    q: 'Saat pengguna dapat memilih kolom pengurutan lewat query string ?sort=..., mengapa Anda wajib memvalidasi nama kolom dengan whitelist sebelum memanggil ->orderBy($col)?',
    options: [
      'Karena parameter binding PDO hanya melindungi nilai (value), bukan pengenal nama kolom/tabel, sehingga input tak tervalidasi rawan SQL Injection',
      'Karena Eloquent tidak mendukung pengurutan kolom string secara default',
      'Karena orderBy() hanya menerima angka indeks kolom 0, 1, 2',
      'Karena tanpa whitelist, Blade akan memblokir halaman dengan error 419'
    ],
    answer: 0,
    explain: 'Prepared statement tidak bisa mengikat nama kolom SQL; menyaring <code>$sortCol</code> lewat <code>in_array(..., [...], true)</code> menutup celah SQL Injection.'
  },
  {
    id: 'lv34',
    q: 'Flag cookie apa yang mencegah skrip JavaScript (misalnya saat terjadi celah XSS) membaca isi cookie session pengguna melalui document.cookie?',
    options: [
      'SameSite=None',
      'HttpOnly (SESSION_HTTP_ONLY=true)',
      'APP_DEBUG=true',
      'CORS allowed_origins=*'
    ],
    answer: 1,
    explain: 'Flag <code>HttpOnly</code> menginstruksikan browser agar cookie hanya dikirim lewat header HTTP dan tidak dapat diakses melalui API DOM <code>document.cookie</code>.'
  },
  {
    id: 'lv35',
    q: 'Perintah Composer mana yang tepat dijalankan pada tahap build atau CI/CD produksi Laravel untuk membuang dev-dependencies serta mempercepat autoloading kelas?',
    options: [
      'composer create-project laravel/laravel',
      'composer require laravel/sanctum --dev',
      'composer install --no-dev --optimize-autoloader',
      'composer dump-autoload --no-optimize'
    ],
    answer: 2,
    explain: '<code>--no-dev</code> mengecualikan paket pengujian/debugging, sedangkan <code>--optimize-autoloader</code> membangun peta classmap statis agar autoload PHP lebih cepat.'
  },
  {
    id: 'lv36',
    q: 'Mengapa Anda tidak boleh menjalankan php artisan config:cache di dalam tahap podman build Dockerfile sebelum environment produksi disuntikkan?',
    options: [
      'Karena config:cache hanya boleh dijalankan di sistem operasi Windows',
      'Karena config:cache otomatis menghapus folder public/build',
      'Karena config:cache menghentikan layanan database MariaDB secara permanen',
      'Karena config:cache membekukan nilai env() yang ada saat build; bila env produksi belum ada, nilai kosong/lokal akan ter-cache'
    ],
    answer: 3,
    explain: 'Cache konfigurasi harus dibuat saat runtime/deploy setelah variabel lingkungan target (<code>APP_KEY</code>, <code>DB_HOST</code>, dll.) benar-benar tersedia.'
  },
  {
    id: 'lv37',
    q: 'Apa gagasan utama arsitektur Modular Monolith pada aplikasi Laravel berskala besar?',
    options: [
      'Satu unit deployment yang diorganisasi secara internal ke dalam modul-modul domain terpisah dengan batas kontrak jelas',
      'Memecah setiap model Eloquent menjadi server VPS dan database fisik terpisah sejak hari pertama',
      'Menaruh seluruh logika bisnis langsung di dalam file routes/web.php',
      'Menghapus seluruh Service Provider dan memanggil DB::select() di view Blade'
    ],
    answer: 0,
    explain: '<b>Modular Monolith</b> memberi isolasi domain dan keteraturan tim seperti microservices tanpa biaya operasional jaringan terdistribusi.'
  },
  {
    id: 'lv38',
    q: 'Bagaimana cara kerja Log::shareContext(["request_id" => $id]) untuk meningkatkan Observability aplikasi produksi?',
    options: [
      'Mengirim seluruh isi database MariaDB ke file laravel.log',
      'Menyematkan request_id secara otomatis pada setiap entri Log sepanjang siklus request agar penelusuran error lintas modul lebih mudah',
      'Menampilkan log debug langsung di halaman HTML pengunjung umum',
      'Menghapus file log lama secara otomatis setiap 5 detik'
    ],
    answer: 1,
    explain: 'Menyertakan <i>correlation ID</i> melalui <code>Log::shareContext()</code> mempermudah menyatukan jejak log dari Controller, Action, hingga Exception dalam satu request.'
  },
  {
    id: 'lv39',
    q: 'Langkah paling aman ketika merencanakan upgrade aplikasi Laravel lama melewati dua versi mayor (misal dari v10 ke v12)?',
    options: [
      'Mengubah langsung versi ^12.0 di composer.json lalu menghapus folder tests/',
      'Menghapus file composer.lock dan mengganti manual semua file di folder vendor/',
      'Melakukan upgrade bertahap satu versi mayor sekali jalan (10 -> 11 -> 12), membaca Upgrade Guide resmi, dan memastikan seluruh automated test lolos di tiap tahap',
      'Menonaktifkan seluruh middleware keamanan selama proses upgrade'
    ],
    answer: 2,
    explain: 'Upgrade bertahap mengikuti <i>Upgrade Guide</i> resmi meminimalkan risiko benturan perubahan beruntun dan menjaga regresi tetap terlacak lewat suite test.'
  },
  {
    id: 'lv40',
    q: 'Di dalam proyek lab Podman examples/laravel-podman/compose.yaml, layanan apa saja yang bekerja bersama agar fitur web, API, queue asinkron, dan tugas terjadwal berjalan lengkap?',
    options: [
      'Hanya satu container Alpine kosong tanpa database maupun PHP-FPM',
      'Container Apache tanpa PHP dan database SQLite di browser klien',
      'Container Node.js yang menggantikan seluruh controller PHP dan MariaDB',
      'Container web (Nginx), app (PHP-FPM), worker (queue:work redis), scheduler (schedule:work), db (MariaDB), dan redis'
    ],
    answer: 3,
    explain: 'Memisahkan <code>web</code>, <code>app</code>, <code>worker</code>, <code>scheduler</code>, <code>db</code>, dan <code>redis</code> mencerminkan arsitektur container Laravel yang bersih dan siap produksi.'
  }
);
