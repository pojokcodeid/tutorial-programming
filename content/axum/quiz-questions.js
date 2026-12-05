/* ============================================================
   Soal kuis Rust Axum — 40 soal (axum01–axum40)
   Mencakup seluruh 12 Fase (16 pelajaran) roadmap-belajar-rust-axum.md
   Sebaran jawaban: indeks 0, 1, 2, 3 masing-masing tepat 10 soal.
   ============================================================ */
'use strict';

window.AXUM_QUIZ_POOL = window.AXUM_QUIZ_POOL || [];

window.AXUM_QUIZ_POOL.push(
  {
    id: 'axum01',
    q: 'Dalam arsitektur ekosistem Rust Axum, komponen manakah yang bertugas sebagai async runtime penjadwal task dan penyedia TcpListener?',
    options: [
      'Tokio',
      'Serde',
      'SQLx',
      'Utoipa'
    ],
    answer: 0,
    explain: '<b>Tokio</b> adalah async runtime tempat <code>TcpListener</code>, task scheduler, dan sinyal shutdown dijalankan di bawah Axum.'
  },
  {
    id: 'axum02',
    q: 'Apa peran utama crate Hyper dalam tumpukan teknologi web server Axum?',
    options: [
      'Mengelola migrasi skema tabel MariaDB secara otomatis',
      'Menangani protokol HTTP/1.1 dan HTTP/2 serta parsing byte request/response tingkat rendah',
      'Membuat dokumentasi spesifikasi OpenAPI 3.1',
      'Melakukan hashing password menggunakan algoritma Argon2'
    ],
    answer: 1,
    explain: '<b>Hyper</b> adalah library implementasi HTTP tingkat rendah di atas Tokio yang dipakai Axum untuk membaca dan menulis pesan HTTP.'
  },
  {
    id: 'axum03',
    q: 'Mengapa server Axum di dalam container Podman wajib melakukan bind ke alamat 0.0.0.0 dan bukan 127.0.0.1?',
    options: [
      'Karena Tokio tidak mendukung alamat IPv4 localhost',
      'Karena 127.0.0.1 hanya bisa diakses di Windows',
      'Karena 127.0.0.1 hanya mendengarkan loopback internal container sehingga port forwarding Podman dari host gagal terhubung',
      'Karena Axum otomatis menolak request JSON pada loopback'
    ],
    answer: 2,
    explain: 'Di dalam container, <code>127.0.0.1</code> terisolasi pada namespace jaringan container itu sendiri; <code>0.0.0.0</code> mendengarkan semua interface jaringan termasuk bridge Podman.'
  },
  {
    id: 'axum04',
    q: 'Pada Axum versi 0.8+, bagaimanakah sintaks path parameter yang benar saat mendaftarkan route detail produk?',
    options: [
      '.route("/products/:id", get(get_product))',
      '.route("/products/<id>", get(get_product))',
      '.route("/products/$id", get(get_product))',
      '.route("/products/{id}", get(get_product))'
    ],
    answer: 3,
    explain: 'Mulai Axum 0.8 (dengan matchit 0.8), path parameter ditulis menggunakan kurung kurawal <code>/{id}</code>, menggantikan sintaks lama <code>/:id</code>.'
  },
  {
    id: 'axum05',
    q: 'Apa fungsi metode .nest("/api/v1", sub_router) pada Router Axum?',
    options: [
      'Menempelkan sub-router di bawah prefix URL tertentu dan memangkas prefix itu sebelum mencocokkan sub-route',
      'Menggabungkan dua database pool yang berbeda menjadi satu',
      'Menonaktifkan seluruh middleware pada sub-router tersebut',
      'Mengonversi seluruh endpoint GET menjadi POST secara otomatis'
    ],
    answer: 0,
    explain: '<code>nest()</code> memasang sub-router pada prefix tertentu (mis. <code>/api/v1</code>) sehingga route internal seperti <code>/products</code> otomatis dapat diakses di <code>/api/v1/products</code>.'
  },
  {
    id: 'axum06',
    q: 'Metode apa pada Router Axum yang dipakai untuk menangkap semua request yang path-nya tidak cocok dengan route mana pun (misalnya mengembalikan JSON 404)?',
    options: [
      '.catch_all(handler)',
      '.fallback(handler)',
      '.not_found(handler)',
      '.default_route(handler)'
    ],
    answer: 1,
    explain: '<code>.fallback(handler)</code> di Router menangkap semua permintaan yang tidak cocok dengan endpoint terdaftar.'
  },
  {
    id: 'axum07',
    q: 'Mengapa extractor pengonsumsi body seperti Json<T> atau String wajib diletakkan sebagai parameter PALING AKHIR pada fungsi handler Axum?',
    options: [
      'Karena compiler Rust mengurutkan parameter fungsi secara alfabetis',
      'Karena HeaderMap selalu membutuhkan lifetime statis',
      'Karena HTTP request body berupa stream yang hanya bisa dibaca satu kali melalui trait FromRequest',
      'Karena Json<T> harus dijalankan di thread terpisah setelah response dikirim'
    ],
    answer: 2,
    explain: 'Extractor <code>FromRequestParts</code> (<code>Path</code>, <code>Query</code>, <code>HeaderMap</code>, <code>State</code>) hanya membaca bagian kepala request, sedangkan <code>FromRequest</code> (<code>Json</code>) mengonsumsi stream body sekali saja sehingga wajib paling akhir.'
  },
  {
    id: 'axum08',
    q: 'Jika client mengirim request POST dengan body JSON tetapi lupa menyertakan header Content-Type: application/json, status HTTP apa yang dikembalikan extractor Json<T>?',
    options: [
      '200 OK',
      '404 Not Found',
      '500 Internal Server Error',
      '415 Unsupported Media Type'
    ],
    answer: 3,
    explain: 'Extractor <code>Json&lt;T&gt;</code> memeriksa header <code>Content-Type: application/json</code> dan menolak dengan <code>415 Unsupported Media Type</code> jika tidak sesuai.'
  },
  {
    id: 'axum09',
    q: 'Trait manakah yang diimplementasikan untuk membuat extractor kustom (seperti AuthUser atau ClientRequestId) yang hanya membaca header request tanpa menyentuh body?',
    options: [
      'FromRequestParts<S>',
      'IntoResponse',
      'tower::Layer',
      'serde::Serialize'
    ],
    answer: 0,
    explain: '<code>FromRequestParts&lt;S&gt;</code> memungkinkan ekstraksi data dari URI, method, headers, dan state tanpa mengonsumsi request body.'
  },
  {
    id: 'axum10',
    q: 'Untuk menangani kegagalan parsing JSON di dalam handler tanpa langsung ditolak oleh rejector bawaan Axum, tipe parameter apa yang dapat digunakan?',
    options: [
      'Option<String>',
      'Result<Json<T>, JsonRejection>',
      'Vec<Json<T>>',
      'Box<dyn Json>'
    ],
    answer: 1,
    explain: 'Membungkus dengan <code>Result&lt;Json&lt;T&gt;, JsonRejection&gt;</code> (atau membuat custom extractor <code>ValidatedJson&lt;T&gt;</code>) memberi kendali penuh atas format error JSON.'
  },
  {
    id: 'axum11',
    q: 'Jika sebuah handler ingin mengembalikan status 201 Created beserta data JSON hasil registrasi user, bentuk return tuple manakah yang valid di Axum?',
    options: [
      '(Json(user), StatusCode::CREATED)',
      '(StatusCode::NO_CONTENT, Json(user))',
      '(StatusCode::CREATED, Json(user))',
      '(String::from("201"), user)'
    ],
    answer: 2,
    explain: 'Dalam tuple response <code>IntoResponse</code>, <code>StatusCode</code> ditempatkan di awal, diikuti opsional header dan body di akhir: <code>(StatusCode::CREATED, Json(user))</code>.'
  },
  {
    id: 'axum12',
    q: 'Status HTTP manakah yang paling tepat dikembalikan oleh endpoint DELETE /api/v1/products/{id} ketika penghapusan berhasil tanpa body response?',
    options: [
      '201 Created',
      '202 Accepted',
      '404 Not Found',
      '204 No Content'
    ],
    answer: 3,
    explain: '<code>204 No Content</code> menandakan operasi penghapusan berhasil dan server sengaja tidak mengirimkan body response.'
  },
  {
    id: 'axum13',
    q: 'Apa perbedaan utama antara status HTTP 401 Unauthorized dan 403 Forbidden?',
    options: [
      '401 berarti identitas/token belum valid atau tidak ada; 403 berarti identitas dikenali tetapi role/izinnya ditolak',
      '401 khusus untuk error JSON; 403 khusus untuk error XML',
      '401 terjadi di database; 403 terjadi di reverse proxy',
      '401 dan 403 memiliki arti yang identik dan boleh dipertukarkan'
    ],
    answer: 0,
    explain: '<code>401</code> merujuk pada kegagalan <i>authentication</i> (belum login/token invalid), sedangkan <code>403</code> merujuk pada kegagalan <i>authorization</i> (tidak punya hak akses).'
  },
  {
    id: 'axum14',
    q: 'Mengapa tipe Application State yang didaftarkan melalui .with_state(state) wajib mengimplementasikan Clone, Send, dan Sync?',
    options: [
      'Agar state otomatis disimpan ke database MariaDB saat shutdown',
      'Karena Axum mengkloning state tiap kali memanggil handler dan membagikannya lintas worker thread async Tokio',
      'Karena compiler Rust mewajibkan semua struct memiliki Copy',
      'Agar state bisa diserialisasi menjadi file JSON oleh Serde'
    ],
    answer: 1,
    explain: 'Tokio menjalankan handler secara konkuren di banyak thread; Axum menuntut <code>Clone + Send + Sync</code> dan menyarankan membungkus data berat dengan <code>Arc</code> agar kloning murah.'
  },
  {
    id: 'axum15',
    q: 'Bagaimana cara mengambil hanya sebagian sub-state dari AppState di dalam handler tanpa membongkar seluruh AppState secara manual?',
    options: [
      'Menyimpan sub-state di variabel global static mut',
      'Mengirimkan config melalui query string di setiap request',
      'Mengimplementasikan trait FromRef (atau #[derive(FromRef)]) pada AppState',
      'Menggunakan Box::leak untuk mengubah state menjadi statis'
    ],
    answer: 2,
    explain: '<code>#[derive(FromRef)]</code> memungkinkan extractor <code>State&lt;SubType&gt;</code> mengekstrak field tertentu dari <code>AppState</code> secara otomatis.'
  },
  {
    id: 'axum16',
    q: 'Apa manfaat utama mendefinisikan satu enum AppError yang mengimplementasikan trait IntoResponse di proyek Axum?',
    options: [
      'Menghapus kebutuhan memakai Cargo.toml',
      'Memungkinkan handler langsung menulis query SQL tanpa SQLx',
      'Mempercepat ukuran gambar container Docker menjadi 1 KB',
      'Seluruh handler cukup mengembalikan Result<T, AppError> sehingga pemetaan error dan format JSON seragam di satu tempat'
    ],
    answer: 3,
    explain: 'Dengan <code>impl IntoResponse for AppError</code>, seluruh handler bisa memakai operator <code>?</code> dan otomatis menghasilkan JSON error konsisten.'
  },
  {
    id: 'axum17',
    q: 'Bagaimana sikap yang benar ketika terjadi kesalahan internal database (sqlx::Error) pada lingkungan production?',
    options: [
      'Catat detail error internal ke log server via tracing::error! dan kirim hanya pesan generik 500 ke client',
      'Kirim seluruh pesan error SQL dan nama tabel ke body JSON agar pengguna tahu penyebabnya',
      'Panggil panic!() agar server langsung berhenti',
      'Ubah status HTTP menjadi 200 OK agar frontend tidak menampilkan error'
    ],
    answer: 0,
    explain: 'Membocorkan detail SQL/stack trace ke publik berisiko keamanan; catat detailnya di log server dan kembalikan pesan umum ke client.'
  },
  {
    id: 'axum18',
    q: 'Jika pada Router dipasang .layer(LayerA).layer(LayerB), manakah urutan eksekusi yang terjadi saat ada request masuk?',
    options: [
      'LayerA dijalankan dulu sebelum LayerB',
      'LayerB (dipasang paling akhir) membungkus LayerA, sehingga request masuk melalui LayerB terlebih dahulu lalu LayerA',
      'Keduanya berjalan acak secara paralel tanpa urutan',
      'Hanya LayerB yang dijalankan karena menimpa LayerA'
    ],
    answer: 1,
    explain: 'Di Tower/Axum, pemanggilan <code>.layer()</code> membungkus lapisan sebelumnya seperti kulit bawang—layer terakhir menjadi lapisan terluar.'
  },
  {
    id: 'axum19',
    q: 'Mengapa SetRequestIdLayer sebaiknya dipasang paling akhir (lapisan terluar) dibanding TraceLayer?',
    options: [
      'Karena SetRequestIdLayer tidak mendukung method POST',
      'Karena TraceLayer menghapus seluruh header HTTP sebelum handler',
      'Agar header x-request-id sudah dibuat lebih dulu sehingga TraceLayer dapat mencatat ID tersebut di log request',
      'Karena SetRequestIdLayer hanya bisa berjalan setelah response selesai'
    ],
    answer: 2,
    explain: 'Karena lapisan terakhir adalah yang paling luar, menempatkan <code>SetRequestIdLayer</code> di akhir memastikan ID sudah ada saat <code>TraceLayer</code> mulai mencatat span.'
  },
  {
    id: 'axum20',
    q: 'Apa fungsi metode .route_layer(...) dibandingkan .layer(...) pada Router Axum?',
    options: [
      'Mengompresi file statis CSS menjadi gzip',
      'Membuat koneksi TLS ke database MariaDB',
      'Menghapus seluruh route yang berada di bawah prefix tertentu',
      'Menerapkan middleware hanya pada route yang cocok di router tersebut (tidak ikut berjalan pada fallback 404)'
    ],
    answer: 3,
    explain: '<code>.route_layer()</code> hanya membungkus handler yang terdaftar pada router tersebut, berbeda dengan <code>.layer()</code> yang membungkus keseluruhan router termasuk fallback.'
  },
  {
    id: 'axum21',
    q: 'Mengapa query SQL pada SQLx wajib memakai placeholder (? atau $1) dan .bind(...) daripada memformat string dengan format!()?',
    options: [
      'Untuk mencegah serangan SQL injection karena database memisahkan kode perintah SQL dari data parameter',
      'Karena format!() tidak mendukung tipe String di Rust',
      'Agar ukuran binary release berkurang 50%',
      'Karena MariaDB hanya menerima query berbentuk biner'
    ],
    answer: 0,
    explain: 'Parameterized query mengirim template SQL dan nilai parameter secara terpisah sehingga input pengguna tidak pernah dieksekusi sebagai sintaks SQL.'
  },
  {
    id: 'axum22',
    q: 'Mengapa struct model tabel database (FromRow) sebaiknya dipisahkan dari struct DTO API (Serialize/Deserialize)?',
    options: [
      'Karena struct FromRow tidak boleh memiliki lebih dari 3 field',
      'Agar kolom sensitif seperti password_hash tidak bocor ke JSON dan perubahan skema DB tidak langsung memutus kontrak API',
      'Karena Rust melarang satu struct mengimplementasikan FromRow dan Serialize bersamaan',
      'Karena SQLx hanya membaca struct dari folder dto/'
    ],
    answer: 1,
    explain: 'Memisahkan Model dan DTO menjaga keamanan (menghindari bocornya kolom sensitif) serta fleksibilitas kontrak API.'
  },
  {
    id: 'axum23',
    q: 'Bagaimanakah cara aman menerapkan parameter sorting dinamis (misalnya ?sort=price_asc) pada query SQLx?',
    options: [
      'Mengikat nama kolom memakai .bind(sort) di bagian ORDER BY ?',
      'Menyisipkan langsung string query parameter dari user ke ORDER BY',
      'Memetakan nilai parameter menggunakan blok match whitelist ke konstanta SQL yang sudah pasti aman',
      'Mengurutkan seluruh isi tabel database di memori Rust tanpa LIMIT'
    ],
    answer: 2,
    explain: 'Placeholder SQL hanya untuk nilai data, bukan nama kolom; oleh sebab itu <code>ORDER BY</code> wajib diseleksi via whitelist <code>match</code>.'
  },
  {
    id: 'axum24',
    q: 'Apa yang terjadi pada transaksi SQLx (let mut tx = pool.begin().await?;) jika fungsi mengembalikan Err(...) sebelum tx.commit().await dipanggil?',
    options: [
      'Perubahan tetap disimpan permanen ke MariaDB',
      'Aplikasi mengalami deadlock selamanya',
      'Database otomatis menghapus tabel yang bersangkutan',
      'Saat variabel tx keluar dari scope (Drop), transaksi otomatis di-rollback sehingga perubahan dibatalkan'
    ],
    answer: 3,
    explain: 'Implementasi <code>Drop</code> pada transaksi SQLx otomatis melakukan rollback apabila transaksi belum di-<code>commit()</code>.'
  },
  {
    id: 'axum25',
    q: 'Mengapa tipe rust_decimal::Decimal lebih tepat daripada f64 untuk menyimpan harga produk pada REST API?',
    options: [
      'Karena f64 memiliki galat representasi desimal biner yang tidak akurat untuk perhitungan finansial',
      'Karena JSON tidak mendukung angka desimal',
      'Karena MariaDB tidak memiliki tipe kolom angka selain DECIMAL',
      'Karena f64 tidak mengimplementasikan trait Debug'
    ],
    answer: 0,
    explain: '<code>f64</code> memakai IEEE 754 floating-point biner yang rentan galat pembulatan pada mata uang; <code>Decimal</code> menyimpan angka basis-10 secara presisi.'
  },
  {
    id: 'axum26',
    q: 'Mengapa proses hashing dan verifikasi password Argon2 di dalam handler Axum wajib dibungkus ke tokio::task::spawn_blocking?',
    options: [
      'Karena crate argon2 tidak bisa dikompilasi di Rust edition 2021',
      'Karena Argon2 adalah operasi berat CPU yang jika dijalankan langsung di async task akan memblokir worker thread Tokio',
      'Karena spawn_blocking otomatis mengenkripsi koneksi TCP ke database',
      'Karena password hanya bisa dibaca dari standard input di blocking thread'
    ],
    answer: 1,
    explain: 'Operasi CPU-bound seperti Argon2 harus dipindahkan ke blocking thread pool via <code>spawn_blocking</code> agar executor async Tokio tetap responsif melayani request lain.'
  },
  {
    id: 'axum27',
    q: 'Di dalam database, bagaimana cara aman menyimpan refresh token agar tetap mendukung pencabutan sesi (logout) tanpa risiko jika tabel database bocor?',
    options: [
      'Menyimpan password asli user di dalam tabel refresh_tokens',
      'Tidak perlu menyimpan apa pun karena refresh token sama sekali tidak bisa dicabut',
      'Menyimpan hasil hash kriptografis (seperti SHA-256) dari refresh token, bukan token mentahnya',
      'Menyimpan refresh token di file .env'
    ],
    answer: 2,
    explain: 'Dengan menyimpan hash SHA-256 token di database, kebocoran isi tabel tidak memberi penyerang token mentah yang bisa langsung dipakai.'
  },
  {
    id: 'axum28',
    q: 'Ketika sebuah endpoint privat menerima parameter auth: AuthUser (custom FromRequestParts), kapan verifikasi JWT dijalankan?',
    options: [
      'Setelah handler selesai mengembalikan Json response',
      'Hanya jika server dijalankan dalam mode release',
      'Hanya pada request dengan method POST',
      'Sebelum badan fungsi handler dijalankan; jika token invalid, Axum langsung membalas 401 Unauthorized'
    ],
    answer: 3,
    explain: 'Extractor dijalankan oleh Axum sebelum memanggil handler; jika ekstraksi mengembalikan <code>Rejection</code>, handler tidak pernah dieksekusi.'
  },
  {
    id: 'axum29',
    q: 'Apa yang dimaksud dengan celah keamanan IDOR (Insecure Direct Object Reference) dan bagaimana cara mencegahnya di Axum?',
    options: [
      'Celah saat user mengubah ID di URL untuk mengakses data milik user lain; dicegah dengan memverifikasi kepemilikan resource (owner_id == auth.id atau role admin)',
      'Celah saat ukuran body JSON terlalu besar; dicegah dengan CompressionLayer',
      'Celah saat database tidak diindeks; dicegah dengan ORDER BY',
      'Celah saat Dockerfile memakai multi-stage build'
    ],
    answer: 0,
    explain: 'Otorisasi tidak cukup hanya memeriksa login atau role—untuk resource milik individu, service wajib memeriksa bahwa aktor adalah pemilik resource atau admin.'
  },
  {
    id: 'axum30',
    q: 'Jika autentikasi API berbasis cookie HTTP digunakan oleh aplikasi browser, konfigurasi keamanan apa yang wajib diterapkan?',
    options: [
      'Mengizinkan Access-Control-Allow-Origin: * bersama allow_credentials(true)',
      'Mengaktifkan flag cookie HttpOnly + Secure + SameSite, CORS origin spesifik, serta perlindungan CSRF pada endpoint mutasi',
      'Menyimpan secret JWT di localStorage browser',
      'Mematikan validasi signature token pada method GET'
    ],
    answer: 1,
    explain: 'Browser melarang wildcard origin bersama credentials; selain itu cookie butuh <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>, dan proteksi CSRF.'
  },
  {
    id: 'axum31',
    q: 'Trait Tower manakah yang memungkinkan kita menguji Router Axum di integration test langsung di memori tanpa menjalankan TcpListener?',
    options: [
      'sqlx::FromRow',
      'utoipa::OpenApi',
      'tower::ServiceExt (melalui metode oneshot)',
      'axum::extract::FromRef'
    ],
    answer: 2,
    explain: '<code>tower::ServiceExt::oneshot(request)</code> memanggil <code>Router</code> langsung di memori sehingga test berjalan sangat cepat.'
  },
  {
    id: 'axum32',
    q: 'Mengapa fungsi perakitan Router (build_router) sebaiknya ditempatkan di src/lib.rs daripada langsung di src/main.rs?',
    options: [
      'Karena Cargo melarang file main.rs memiliki lebih dari 20 baris',
      'Karena Axum hanya mengizinkan async main di lib.rs',
      'Karena Dockerfile multi-stage tidak mengompilasi main.rs',
      'Agar file integration test di folder tests/ dapat mengimpor dan menguji Router aplikasi secara langsung'
    ],
    answer: 3,
    explain: 'Crate integration test di <code>tests/</code> hanya bisa mengakses item publik dari target library (<code>src/lib.rs</code>).'
  },
  {
    id: 'axum33',
    q: 'Pada dokumentasi OpenAPI dengan crate utoipa, macro apakah yang dipasang pada struct DTO request dan response agar muncul di components.schemas?',
    options: [
      '#[derive(ToSchema)]',
      '#[derive(FromRow)]',
      '#[derive(FromRef)]',
      '#[derive(Error)]'
    ],
    answer: 0,
    explain: '<code>#[derive(ToSchema)]</code> mendaftarkan struktur JSON request/response ke schema OpenAPI yang dihasilkan oleh <code>utoipa</code>.'
  },
  {
    id: 'axum34',
    q: 'Apa fungsi trait Modify pada implementasi BearerSecurityAddon di konfigurasi utoipa?',
    options: [
      'Mengubah status code semua endpoint menjadi 200',
      'Menyuntikkan definisi security_scheme (seperti Bearer JWT) ke dokumen OpenAPI yang dihasilkan',
      'Mengubah nama tabel database saat migrasi',
      'Mengompresi response JSON menggunakan Gzip'
    ],
    answer: 1,
    explain: '<code>Modify</code> memodifikasi struktur objek <code>OpenApi</code> saat kompilasi/generasi untuk menambahkan skema autentikasi seperti <code>bearer_auth</code>.'
  },
  {
    id: 'axum35',
    q: 'Dalam arsitektur modular Fase 10 (routes, handlers, services, repositories), di layer manakah tempat yang paling tepat untuk aturan bisnis dan transaksi multi-langkah?',
    options: [
      'Di file routes/*.rs',
      'Di dalam macro #[tokio::main]',
      'Di layer Services (src/services/) agar Handler tetap tipis hanya mengurus HTTP',
      'Di file migrations/*.sql'
    ],
    answer: 2,
    explain: 'Menjaga handler tipis (HTTP concern saja) dan menaruh aturan bisnis di <b>Services</b> membuat logika mudah diuji dan dirawat.'
  },
  {
    id: 'axum36',
    q: 'Mengapa server produksi Axum perlu memasang .with_graceful_shutdown(...) untuk mendengarkan sinyal SIGTERM?',
    options: [
      'Agar server langsung mematikan container tanpa menunggu request apa pun',
      'Agar database MariaDB otomatis terhapus saat container berhenti',
      'Karena Rust tidak mendukung tombol Ctrl+C tanpa graceful shutdown',
      'Agar saat Podman menghentikan container, Axum berhenti menerima koneksi baru dan menuntaskan request yang sedang berjalan'
    ],
    answer: 3,
    explain: 'Podman/Docker mengirim <code>SIGTERM</code> sebelum mematikan proses; graceful shutdown mencegah transaksi request aktif terputus di tengah jalan.'
  },
  {
    id: 'axum37',
    q: 'Manakah keuntungan utama menggunakan multi-stage Dockerfile saat membangun container Rust Axum dengan Podman?',
    options: [
      'Image runtime akhir jauh lebih kecil dan aman karena hanya berisi binary release (tanpa toolchain Rust/Cargo) dan berjalan sebagai user non-root',
      'Memungkinkan aplikasi berjalan tanpa mengompilasi kode Rust sama sekali',
      'Membuat Podman otomatis menulis file migrasi SQL baru',
      'Menghilangkan kebutuhan port EXPOSE pada container'
    ],
    answer: 0,
    explain: 'Multi-stage build memakai image SDK Rust besar hanya di tahap build, lalu menyalin binary hasil strip ke image Debian slim yang ringan.'
  },
  {
    id: 'axum38',
    q: 'Dalam container produksi, format log apakah yang paling disarankan pada tracing-subscriber dan data apa yang HARUS dihindari agar tidak tercatat?',
    options: [
      'Format teks bebas beserta seluruh password user agar mudah di-debug',
      'Format JSON terstruktur disertai Request ID, dan hindari mencatat password, token JWT, maupun secret ke log',
      'Tidak perlu logging sama sekali agar CPU hemat',
      'Mencatat seluruh isi tabel users pada setiap request /health'
    ],
    answer: 1,
    explain: 'Structured JSON logging mempermudah pencarian di platform observability, sementara data sensitif (password/token) dilarang keras masuk ke log.'
  },
  {
    id: 'axum39',
    q: 'Apa perbedaan peran endpoint /health (liveness) dan /ready (readiness) dalam deployment container Podman?',
    options: [
      'Keduanya sama-sama mengembalikan error 500 saat aplikasi sehat',
      '/health menguji SQL JOIN berat, sedangkan /ready hanya mengembalikan teks statis',
      '/health mengecek proses server HTTP hidup, sedangkan /ready memverifikasi koneksi ke dependensi seperti database (SELECT 1) siap',
      '/ready hanya boleh diakses oleh browser Chrome'
    ],
    answer: 2,
    explain: 'Liveness (<code>/health</code>) memastikan proses belum hang, sedangkan readiness (<code>/ready</code>) memastikan database benar-benar siap menerima trafik.'
  },
  {
    id: 'axum40',
    q: 'Dalam arsitektur Podman Compose yang menyertakan Nginx reverse proxy di depan server Axum, keuntungan apa yang didapatkan?',
    options: [
      'Nginx mengompilasi ulang kode Rust secara otomatis di background',
      'Nginx menggantikan fungsi tokio::main di dalam biner Axum',
      'Nginx menghapus kebutuhan validasi DTO di handler Axum',
      'Nginx menangani rate limiting tepi, terminasi HTTPS/TLS, header keamanan, dan meneruskan header X-Forwarded-For ke Axum'
    ],
    answer: 3,
    explain: 'Menempatkan Nginx sebagai reverse proxy di depan Axum memberikan lapisan pertahanan tepi (rate limit, TLS, security headers, buffering) sebelum request mencapai API.'
  }
);
