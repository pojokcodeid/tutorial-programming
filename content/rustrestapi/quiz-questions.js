/* ============================================================
   Soal kuis rustrestapi — 40 soal (rustrestapi01–rustrestapi40)
   Sumber: materi/rustrestapi/kuis-40-soal.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_QUIZ_POOL = window.RUSTAPI_QUIZ_POOL || [];

window.RUSTAPI_QUIZ_POOL.push(
{
    id: "rustrestapi01",
    q: "Saat sedang menulis kode, kamu ingin memastikan kode ter-compile tanpa menghasilkan file binary. Perintah mana yang tepat?",
    options: [
      "`cargo build`",
      "`cargo check`",
      "`cargo run`",
      "`cargo new`"
    ],
    answer: 1,
    explain: "<code>cargo check</code> memeriksa kode hingga selesai kompilasi tanpa menghasilkan binary, jadi paling cepat untuk iterasi harian."
  },
{
    id: "rustrestapi02",
    q: "Bagaimana cara yang benar menyimpan `DATABASE_URL` beserta password MariaDB pada proyek Rust?",
    options: [
      "Menaruhnya di dalam `.env` yang tidak ikut di-commit ke Git",
      "Menulis password langsung di source code agar mudah dibaca",
      "Menge-commit file `.env` ke repo bersama source code",
      "Menyimpan password di `Cargo.toml` sebagai dependency"
    ],
    answer: 0,
    explain: "<code>DATABASE_URL</code> disimpan di <code>.env</code> yang tidak di-commit, sehingga rahasia tidak bocor sementara konfigurasi tetap mudah diubah."
  },
{
    id: "rustrestapi03",
    q: "Apa fungsi utama `tokio::spawn`?",
    options: [
      "Menghentikan seluruh Tokio runtime",
      "Menjalankan kode secara blocking sampai selesai",
      "Menjalankan future baru sebagai task terpisah sehingga tidak menunggu selesai",
      "Membuat connection pool database baru"
    ],
    answer: 2,
    explain: "<code>tokio::spawn</code> menjalankan future sebagai task baru di runtime sehingga pekerjaan lain tidak perlu menunggu task itu selesai."
  },
{
    id: "rustrestapi04",
    q: "Kapan `tokio::join!` paling tepat dipakai?",
    options: [
      "Untuk menjalankan perhitungan CPU berat agar tidak memblokir",
      "Untuk menggantikan semua `.await` di dalam kode async",
      "Untuk membatalkan semua future yang sedang berjalan",
      "Untuk menjalankan beberapa future bersamaan dalam satu task tanpa membuat task baru"
    ],
    answer: 3,
    explain: "<code>tokio::join!</code> menjalankan beberapa future bersamaan dalam satu task dan mengembalikan semua hasilnya setelah selesai."
  },
{
    id: "rustrestapi05",
    q: "Connection pool `MyPool` perlu dipakai oleh semua handler. Bagaimana cara membacanya di handler Axum?",
    options: [
      "Lewat extractor `Query<MyPool>` pada setiap request",
      "Lewat extractor `State<MyPool>` setelah pool diberikan ke router lewat `with_state`",
      "Lewat extractor `Path<MyPool>`",
      "Dengan membuat pool baru di dalam setiap handler"
    ],
    answer: 1,
    explain: "Pool dibagikan lewat <code>with_state</code> lalu dibaca oleh extractor <code>State&lt;MyPool&gt;</code> sehingga satu pool dipakai bersama oleh semua handler."
  },
{
    id: "rustrestapi06",
    q: "Pada `Router::new()`, bagaimana penulisan path parameter untuk route detail produk di Axum?",
    options: [
      "`/api/products/:id`",
      "`/api/products/<id>`",
      "`/api/products/{id}`",
      "`/api/products/*id`"
    ],
    answer: 2,
    explain: "Axum menulis path parameter dengan kurung kurawal <code>{id}</code>, bukan <code>:id</code> seperti framework lain."
  },
{
    id: "rustrestapi07",
    q: "Apa arti kode `Router::new().route(\"/api/products\", get(list))`?",
    options: [
      "Mendaftarkan fungsi `list` khusus untuk metode GET pada route tersebut",
      "Memanggil `list` tepat satu kali saat server mulai berjalan",
      "Mengirim request GET dari server ke client",
      "Mengubah seluruh route menjadi GET"
    ],
    answer: 0,
    explain: "<code>get(list)</code> mendaftarkan handler <code>list</code> khusus metode GET pada path tersebut; metode lain butuh handler sendiri."
  },
{
    id: "rustrestapi08",
    q: "Bagaimana cara membuat field `phone` pada DTO request yang boleh tidak dikirim oleh client?",
    options: [
      "Dengan `#[serde(skip_serializing)]` agar selalu ikut",
      "Dengan menghapus field tersebut dan membacanya dari header",
      "Dengan menandainya `required` di `Cargo.toml`",
      "Dengan mendeklarasikannya sebagai `Option<T>` sehingga boleh kosong atau tidak dikirim"
    ],
    answer: 3,
    explain: "Tipe <code>Option&lt;T&gt;</code> membuat field menjadi tidak wajib, sehingga boleh tidak dikirim atau bernilai <code>null</code> saat deserialisasi."
  },
{
    id: "rustrestapi09",
    q: "Apa efek `#[serde(rename_all = \"camelCase\")]` pada struct response?",
    options: [
      "Mengubah nama kolom di tabel MariaDB",
      "Menulis seluruh field struct dengan gaya camelCase di JSON, mis. `createdAt`",
      "Menghapus field yang bernilai `null` dari JSON",
      "Mengurutkan key JSON berdasarkan abjad"
    ],
    answer: 1,
    explain: "<code>rename_all = \"camelCase\"</code> hanya mengubah penulisan key JSON, tidak menyentuh nama kolom maupun nama field di Rust."
  },
{
    id: "rustrestapi10",
    q: "Apa perbedaan `fetch_one` dengan `fetch_optional` pada SQLx?",
    options: [
      "`fetch_optional` selalu panic bila tidak ada baris",
      "Keduanya identik, hanya beda penamaan",
      "`fetch_one` mengembalikan error bila 0 atau lebih dari 1 baris, `fetch_optional` mengembalikan `None` bila 0 baris",
      "`fetch_optional` hanya boleh dipakai untuk query UPDATE"
    ],
    answer: 2,
    explain: "<code>fetch_one</code> menganggap tepat satu baris sebagai kontraknya, sedangkan <code>fetch_optional</code> mengembalikan <code>None</code> bila tidak ada baris."
  },
{
    id: "rustrestapi11",
    q: "Manakah cara query yang aman dari SQL injection?",
    options: [
      "`sqlx::query_as::<_, User>(\"SELECT * FROM users WHERE email = ?\").bind(&email)`",
      "`format!(\"SELECT * FROM users WHERE email = {}\", email)`",
      "Menggabungkan string SQL dengan input lalu `query(&sql)`",
      "Menyisipkan input user ke `ORDER BY` secara langsung"
    ],
    answer: 0,
    explain: "Dengan <code>.bind()</code> nilai diperlakukan sebagai data oleh driver, bukan bagian sintaks SQL sehingga input berbahaya tidak dieksekusi."
  },
{
    id: "rustrestapi12",
    q: "Perintah apa yang dijalankan untuk menerapkan seluruh migration SQLx ke database?",
    options: [
      "`cargo build --release`",
      "`cargo run -- migrate`",
      "`cargo sqlx migrate new`",
      "`cargo sqlx migrate run`"
    ],
    answer: 3,
    explain: "<code>cargo sqlx migrate run</code> menjalankan semua migration yang belum diterapkan; <code>migrate new</code> hanya membuat berkas migration baru."
  },
{
    id: "rustrestapi13",
    q: "Apa fungsi pasangan `down.sql` pada sebuah migration?",
    options: [
      "Menjalankan migration otomatis saat aplikasi dinyalakan",
      "Menyimpan backup isi database",
      "Berisi perintah untuk mengembalikan skema ketika migration di-rollback",
      "Menandai bahwa migration sudah pernah dijalankan"
    ],
    answer: 2,
    explain: "Berkas <code>down.sql</code> berisi perintah pengembalian skema sehingga migration bisa di-rollback secara terkontrol."
  },
{
    id: "rustrestapi14",
    q: "Endpoint `POST /api/products` berhasil membuat data baru. Status code apa yang paling tepat?",
    options: [
      "`200 OK`",
      "`201 Created`",
      "`204 No Content`",
      "`400 Bad Request`"
    ],
    answer: 1,
    explain: "<code>201 Created</code> menandai pembuatan resource baru, sedangkan <code>200</code> dipakai untuk operasi yang tidak membuat resource."
  },
{
    id: "rustrestapi15",
    q: "Endpoint `DELETE /api/products/{id}` berhasil menghapus data dan tidak perlu mengirim body. Status code apa yang tepat?",
    options: [
      "`200 OK`",
      "`201 Created`",
      "`404 Not Found`",
      "`204 No Content`"
    ],
    answer: 3,
    explain: "<code>204 No Content</code> cocok untuk sukses tanpa body, sehingga client tidak menunggu payload yang memang tidak ada."
  },
{
    id: "rustrestapi16",
    q: "Pada struktur `routes → handlers → services → repositories`, di lapisan mana aturan bisnis seperti \"stok tidak boleh negatif\" seharusnya ditulis?",
    options: [
      "Service",
      "Repository",
      "Handler",
      "Routes"
    ],
    answer: 0,
    explain: "Service memegang aturan bisnis agar logika tidak tercecer di handler dan bisa diuji tanpa HTTP."
  },
{
    id: "rustrestapi17",
    q: "Apa arti modifier `pub(crate)` pada sebuah fungsi Rust?",
    options: [
      "Dapat diimpor oleh crate lain di crates.io",
      "Sama persis dengan `pub`",
      "Hanya dapat diakses dari dalam crate yang sama",
      "Tidak dapat diakses oleh modul mana pun"
    ],
    answer: 2,
    explain: "<code>pub(crate)</code> membatasi akses ke dalam crate yang sama, sedangkan <code>pub</code> berarti bisa diimpor crate lain."
  },
{
    id: "rustrestapi18",
    q: "Apa gunanya `#[derive(Error, Debug)]` dari crate `thiserror` pada enum error aplikasi?",
    options: [
      "Mengubah enum error langsung menjadi response JSON",
      "Memberi implementasi `std::error::Error` dari anotasi `#[error(...)]` sehingga error mudah dibungkus dan dipetakan ke status HTTP",
      "Mengirim isi error langsung ke client tanpa filter",
      "Menghapus error dari log internal"
    ],
    answer: 1,
    explain: "Derive dari <code>thiserror</code> menghasilkan implementasi <code>Error</code> dari anotasi <code>#[error(...)]</code> sehingga error tetap tipis namun kaya konteks."
  },
{
    id: "rustrestapi19",
    q: "Request `POST /api/users` ditolak karena email tidak berformat valid. Status code apa yang seharusnya dikembalikan?",
    options: [
      "`500 Internal Server Error`",
      "`404 Not Found`",
      "`401 Unauthorized`",
      "`400 Bad Request`"
    ],
    answer: 3,
    explain: "Input yang tidak lolos validasi adalah kesalahan client sehingga jawabannya <code>400 Bad Request</code>, bukan <code>500</code>."
  },
{
    id: "rustrestapi20",
    q: "Bagaimana karakteristik pagination `LIMIT` dan `OFFSET`?",
    options: [
      "Mudah dipakai dan murah untuk halaman awal, tetapi melambat saat offset sangat besar — cursor pagination lebih stabil untuk data besar",
      "Selalu lebih cepat daripada cursor pagination untuk semua ukuran data",
      "Tidak didukung oleh MariaDB",
      "Hanya bekerja bila jumlah baris kurang dari 100"
    ],
    answer: 0,
    explain: "<code>OFFSET</code> besar memaksa database memindai banyak baris yang dibuang, sehingga dataset besar lebih baik memakai cursor pagination."
  },
{
    id: "rustrestapi21",
    q: "Salah satu query di dalam transaksi mengembalikan error. Apa yang seharusnya dilakukan aplikasi?",
    options: [
      "Tetap commit agar data tidak hilang",
      "Rollback seluruh transaksi agar tidak ada perubahan parsial tersimpan",
      "Membiarkan database menyimpan query yang berhasil saja",
      "Menjalankan ulang transaksi secara otomatis tanpa campur tangan kode"
    ],
    answer: 1,
    explain: "Rollback mengembalikan database ke keadaan semula sehingga tidak ada perubahan setengah jadi yang merusak konsistensi."
  },
{
    id: "rustrestapi22",
    q: "Apa yang benar mengenai hashing password dengan `argon2::password_hash`?",
    options: [
      "Hash dapat dibalik kembali ke password asli dengan kunci rahasia",
      "Password disimpan terenkripsi sehingga bisa dibuka saat login",
      "Dua password yang sama selalu menghasilkan hash yang sama agar mudah dicocokkan",
      "Setiap hashing memakai salt acak sehingga hash password sama menjadi berbeda, dan hash tidak dapat dibalik"
    ],
    answer: 3,
    explain: "Argon2 menambahkan salt acak pada tiap hashing dan bersifat satu arah, sehingga password tetap aman walau database bocor."
  },
{
    id: "rustrestapi23",
    q: "Hal apa saja yang wajib diperiksa saat memverifikasi token JWT?",
    options: [
      "Signature, masa berlaku `exp`, dan algoritma yang benar-benar diharapkan",
      "Hanya panjang token agar cepat",
      "Hanya header `alg` tanpa signature",
      "Tidak perlu verifikasi apa pun karena token sudah di-encode"
    ],
    answer: 0,
    explain: "Ketiganya wajib diperiksa agar token palsu, token kadaluarsa, dan serangan <code>alg: none</code> bisa ditolak."
  },
{
    id: "rustrestapi24",
    q: "User sudah login dengan token valid, tetapi mencoba membuka `GET /api/users` (khusus role `admin`) dengan role `user`. Status code yang tepat adalah...",
    options: [
      "`401 Unauthorized`",
      "`404 Not Found`",
      "`403 Forbidden`",
      "`500 Internal Server Error`"
    ],
    answer: 2,
    explain: "Identitas sudah dikenali tetapi izin tidak cukup, persis definisi <code>403 Forbidden</code>; <code>401</code> untuk token tidak ada atau rusak."
  },
{
    id: "rustrestapi25",
    q: "Saat kuota rate limiting pada endpoint login habis, status code apa yang harus dikirim?",
    options: [
      "`200 OK`",
      "`403 Forbidden`",
      "`503 Service Unavailable`",
      "`429 Too Many Requests`"
    ],
    answer: 3,
    explain: "<code>429 Too Many Requests</code> adalah kode standar ketika client melebihi batas rate limiting."
  },
{
    id: "rustrestapi26",
    q: "Browser mengirim request `OPTIONS` (preflight) sebelum request CORS yang sesungguhnya. Apa yang harus dilakukan lapisan CORS?",
    options: [
      "Meneruskannya ke handler utama bersama request biasa",
      "Menjawab preflight (mis. `204`) lengkap dengan header `Access-Control-Allow-*` sebelum handler",
      "Menolaknya dengan `403 Forbidden`",
      "Mengubah method-nya menjadi `GET`"
    ],
    answer: 1,
    explain: "Preflight harus dijawab lebih dulu dengan header CORS yang benar sebelum request diproses oleh handler."
  },
{
    id: "rustrestapi27",
    q: "Mengapa test async yang berisi `.await` harus didekorasi `#[tokio::test]`, bukan `#[test]`?",
    options: [
      "Karena `#[test]` otomatis menjalankan semua kode async",
      "Karena hanya `#[tokio::test]` yang boleh ada di folder `tests/`",
      "Karena `#[tokio::test]` menjalankan test di dalam runtime Tokio sehingga `.await` berfungsi",
      "Karena `#[test]` hanya cocok untuk fungsi yang tidak mengembalikan nilai"
    ],
    answer: 2,
    explain: "Test async membutuhkan runtime untuk menjalankan executor, dan <code>#[tokio::test]</code> menyediakannya secara otomatis."
  },
{
    id: "rustrestapi28",
    q: "Di mana berkas integration test diletakkan agar bisa menguji banyak modul sekaligus layaknya pengguna luar?",
    options: [
      "Di folder `tests/` pada root proyek",
      "Di dalam folder `src/` bersama modul aplikasi",
      "Di dalam berkas `Cargo.toml`",
      "Di folder `migrations/`"
    ],
    answer: 0,
    explain: "Folder <code>tests/</code> berada di root crate sehingga hanya API publik yang bisa dipakai, persis seperti pengguna luar."
  },
{
    id: "rustrestapi29",
    q: "Bagaimana cara membuat dokumentasi OpenAPI dengan crate `utoipa`?",
    options: [
      "Menulis seluruhnya manual di berkas Markdown terpisah",
      "Menggantikan SQLx sebagai akses database",
      "Menjalankan server produksi secara otomatis",
      "Dengan `#[derive(OpenApi)]` pada struct ApiDoc dan makro `#[utoipa::path]` pada route"
    ],
    answer: 3,
    explain: "Kombinasi <code>#[derive(OpenApi)]</code> dan <code>#[utoipa::path]</code> menghasilkan dokumen OpenAPI langsung dari kode agar tidak mudah basi."
  },
{
    id: "rustrestapi30",
    q: "Apa manfaat utama mengintegrasikan Swagger UI ke dalam API?",
    options: [
      "Menambah lapisan autentikasi tambahan pada API",
      "Menyediakan UI interaktif untuk mengeksplorasi dan mencoba endpoint langsung dari browser",
      "Menggantikan seluruh unit test dan integration test",
      "Mempercepat eksekusi query database"
    ],
    answer: 1,
    explain: "Swagger UI membuat dokumentasi bisa dijelajahi dan dicoba langsung, sehingga frontend tidak perlu menebak bentuk request."
  },
{
    id: "rustrestapi31",
    q: "Apa perbedaan endpoint `/health` dengan `/ready`?",
    options: [
      "Keduanya identik dan selalu menjawab `200`",
      "`/ready` hanya menampilkan metrik CPU dan memori",
      "`/health` menandakan proses hidup, sedangkan `/ready` memeriksa koneksi database dan bisa menjawab `503` bila belum siap",
      "`/health` harus selalu menjawab `404`"
    ],
    answer: 2,
    explain: "Liveness dan readiness berbeda: aplikasi bisa hidup tetapi belum siap melayani bila database belum terjangkau."
  },
{
    id: "rustrestapi32",
    q: "Mengapa `tracing` + `tracing-subscriber` lebih baik daripada `println!` untuk logging produksi?",
    options: [
      "Karena memberi log terstruktur dengan level, span, dan filter yang bisa diatur per environment",
      "Karena `println!` tidak pernah tampil di container",
      "Karena `tracing` hanya dipakai untuk menampilkan error compile",
      "Karena logging membuat eksekusi query jadi lebih cepat"
    ],
    answer: 0,
    explain: "<code>tracing</code> mendukung level, span, dan subscriber yang bisa difilter per environment, termasuk menyembunyikan detail sensitif di produksi."
  },
{
    id: "rustrestapi33",
    q: "Apa gunanya perintah `EXPLAIN` pada MariaDB saat mengoptimalkan API?",
    options: [
      "Mengubah query menjadi lebih cepat secara otomatis",
      "Menghapus index yang tidak terpakai",
      "Membuat backup dari tabel yang dianalisis",
      "Menampilkan rencana eksekusi sehingga terlihat apakah index dipakai atau terjadi full table scan"
    ],
    answer: 3,
    explain: "<code>EXPLAIN</code> menunjukkan rencana eksekusi sehingga keputusan menambah index didasari data, bukan asumsi."
  },
{
    id: "rustrestapi34",
    q: "Bagaimana cara memakai connection pool dengan benar agar tidak membebani MariaDB?",
    options: [
      "Membuat `MySqlPool` baru di dalam setiap handler",
      "Menutup pool setiap selesai menjalankan satu query",
      "Membuat pool sekali saat startup lalu membagikannya lewat `State` sehingga koneksi dipakai ulang",
      "Menambah `max_connections` sebesar mungkin tanpa batas"
    ],
    answer: 2,
    explain: "Pool dibuat sekali lalu dibagikan lewat <code>State</code>, sehingga koneksi dipakai ulang dan tidak dibuat tiap request."
  },
{
    id: "rustrestapi35",
    q: "Apa keuntungan utama Dockerfile multi-stage untuk proyek Rust?",
    options: [
      "Seluruh proses build cukup ditulis dalam satu baris perintah",
      "Tahap build berisi toolchain lengkap, lalu hanya binary yang disalin ke image runtime kecil sehingga image akhir tidak menyertakan source dan compiler",
      "Tidak perlu lagi menulis `podman compose up --build`",
      "Binary yang dihasilkan menjadi tidak bisa dieksekusi di luar container"
    ],
    answer: 1,
    explain: "Pemisahan tahap build dan runtime membuat image akhir jauh lebih kecil dan aman karena tanpa source code maupun toolchain."
  },
{
    id: "rustrestapi36",
    q: "Apa yang seharusnya dilakukan API saat menerima sinyal `SIGTERM` dari container?",
    options: [
      "Berhenti menerima koneksi baru, lalu menyelesaikan request yang sedang berjalan sebelum proses keluar",
      "Langsung memanggil `std::process::exit(0)` tanpa menunggu",
      "Mengabaikan sinyal agar container tidak pernah berhenti",
      "Mematikan seluruh koneksi database lebih dulu lalu kill proses"
    ],
    answer: 0,
    explain: "Graceful shutdown memberi waktu request aktif selesai lebih dulu sehingga client tidak menerima potongan koneksi mendadak."
  },
{
    id: "rustrestapi37",
    q: "Apa yang dimaksud dengan idempotency pada endpoint pembayaran?",
    options: [
      "Endpoint boleh dipanggil berkali-kali dan selalu menghasilkan efek ganda",
      "Endpoint hanya boleh dipanggil sekali selamanya",
      "Permintaan yang diulang dengan data sama tidak menimbulkan efek ganda berulang",
      "Endpoint tidak memerlukan autentikasi sama sekali"
    ],
    answer: 2,
    explain: "Idempotency menjamin pengulangan permintaan yang sama tidak menggandakan efek, penting untuk operasi keuangan."
  },
{
    id: "rustrestapi38",
    q: "Kapan background job dengan worker paling tepat dipakai?",
    options: [
      "Untuk memproses setiap request HTTP agar lebih cepat",
      "Menggantikan kebutuhan database relasional",
      "Hanya untuk aplikasi CLI yang tidak punya API",
      "Untuk pekerjaan berat dan tidak mendesak seperti kirim email atau proses pembayaran agar response ke client tidak tertahan"
    ],
    answer: 3,
    explain: "Pekerjaan berat dipindah ke worker agar response API tetap cepat dan bisa di-scale secara terpisah."
  },
{
    id: "rustrestapi39",
    q: "Pada modul Order proyek akhir, mengapa pembuatan order dan pengurangan stok harus berada dalam satu transaksi?",
    options: [
      "Agar data konsisten — bila satu langkah gagal, keduanya dibatalkan dan tidak ada stok berkurang tanpa order",
      "Agar query SELECT menjadi lebih ringan",
      "Agar validasi stok tidak perlu dilakukan lagi",
      "Agar total transaksi bisa ditulis dengan `SELECT *`"
    ],
    answer: 0,
    explain: "Satu transaksi membuat order dan pengurangan stok menjadi atomik, jadi stok tidak pernah berkurang tanpa order tersimpan."
  },
{
    id: "rustrestapi40",
    q: "Bagaimana cara menghitung total belanja order yang benar pada proyek akhir?",
    options: [
      "Menerima total dari client agar server tidak perlu menghitung",
      "Server menghitung total dari harga terbaru di database sehingga client tidak bisa memanipulasi harga",
      "Total disimpan saja di dalam JWT tanpa disimpan di database",
      "Total dihitung di frontend lalu dikirim ulang pada request berikutnya"
    ],
    answer: 1,
    explain: "Total dihitung di server dari harga database sehingga client tidak bisa memanipulasi nilai yang dikirimnya."
  }
);
