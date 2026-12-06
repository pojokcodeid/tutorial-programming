/* ============================================================
   Pelajaran Auth & Keamanan API — Middleware, CORS & Keamanan API
   Sumber: materi/rustrestapi/12-middleware-cors-keamanan.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "middleware-cors-keamanan",
  title: "Middleware, CORS & Keamanan API",
  chapter: "Auth & Keamanan API",
  duration: "15 menit",
  intro: [
    "Kalau kamu membongkar sample project, request dari client tidak langsung mengenai handler: ia melewati serangkaian lapisan seperti gedung yang punya satpam, lobi, dan lift sebelum sampai ke ruangan kerja. Setiap lapisan punya tugas kecil — mencatat, membatasi, memverifikasi — dan semuanya dirangkai oleh Tower, mesin yang berada di balik Axum. Pelajaran ini kita pasang lapisan-lapisan yang wajib ada di API produksi.",
    "Saat ada laporan \"error tapi tidak tahu request yang mana\", satu-satunya jalan adalah menelusuri dari satu titik awal. Request ID adalah titik awal itu: id unik yang menempel dari lapisan terluar sampai ke log aplikasi. Sample project menempelkan header <code>x-request-id</code> dan menyertakannya di setiap baris log request."
  ],
  objectives: [
    "Menjelaskan konsep middleware/layer pada Axum dan Tower serta urutan pemasangannya.",
    "Menempelkan request ID unik dan mencatat method, path, status, serta durasi tiap request.",
    "Mengatur CORS: origin yang diizinkan, method, header, dan preflight.",
    "Membatasi waktu tunggu (timeout) dan ukuran body request.",
    "Menerapkan rate limiting sederhana pada endpoint login.",
    "Mencegah SQL injection dengan parameter binding dan mass assignment dengan DTO eksplisit.",
    "Menerapkan least privilege pada akun MariaDB, secret dari environment, dan log yang bersih dari data sensitif."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 8 (Arsitektur Modular), Pelajaran 11 (Authentication &amp; Authorization), paham dasar HTTP dan CORS</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: lapisan-lapisan di bawah setiap request</h3><p>Di Axum, lapisan dipasang dengan <code>.layer(...)</code> pada <code>Router</code>. Urutannya penting: lapisan yang dipasang paling akhir berada paling luar, sehingga ia yang pertama melihat request dan terakhir melihat response.</p><table><thead><tr><th>Lapisan</th><th>Tugas</th><th>Contoh di sample project</th></tr></thead><tbody><tr><td>Request ID</td><td>Menempelkan id unik tiap request</td><td>header <code>x-request-id</code></td></tr><tr><td>Trace</td><td>Mencatat method, path, status, durasi</td><td><code>tower_http::trace</code></td></tr><tr><td>CORS</td><td>Mengizinkan origin tertentu</td><td><code>tower_http::cors</code></td></tr><tr><td>Timeout</td><td>Menolak request yang kelamaan</td><td><code>tower_http::timeout</code></td></tr><tr><td>Limit</td><td>Membatasi ukuran body</td><td><code>DefaultBodyLimit</code></td></tr><tr><td>Auth</td><td>Membaca token (Pelajaran 11)</td><td>extractor <code>AuthUser</code></td></tr></tbody></table><p>Dengan urutan ini, request yang berasal dari origin ilegal atau body yang terlalu besar sudah ditolak sebelum menyentuh database — biaya paling murah adalah menolak di lapisan paling luar.</p>"
    },
    {
      type: "text",
      html: "<h3>Request ID &amp; tracing request–response</h3>"
    },
    {
      type: "example",
      title: "Contoh — Request ID & tracing request–response",
      lang: "rust",
      output: false,
      code: `use axum::extract::Request;
use axum::middleware::{self, Next};
use axum::response::Response;

async fn request_id(req: Request, next: Next) -> Response {
    let id = req
        .headers()
        .get("x-request-id")
        .and_then(|v| v.to_str().ok())
        .map(str::to_owned)
        .unwrap_or_else(|| uuid::Uuid::new_v4().to_string());

    tracing::info!(request_id = %id, method = %req.method(), path = %req.uri().path(), "request masuk");
    let started = std::time::Instant::now();

    let value: axum::http::HeaderValue = id.parse().unwrap();
    let mut req = req;
    req.headers_mut().insert("x-request-id", value.clone());
    let mut res = next.run(req).await;

    res.headers_mut().insert("x-request-id", value);
    tracing::info!(
        request_id = %id,
        status = res.status().as_u16(),
        duration_ms = started.elapsed().as_millis(),
        "request selesai"
    );
    res
}`,
      explain: [
        "Middleware ini dijalankan untuk semua route, mencatat dua baris log saling terhubung lewat <code>request_id</code> yang sama, lalu meneruskan request ke lapisan berikutnya dengan <code>next.run(req)</code>.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">INFO request masuk    request_id=8f14e45f method=GET path=/api/products
INFO request selesai  request_id=8f14e45f status=200 duration_ms=7</pre>`,
        "Dua baris itu membuat kamu bisa mengukur durasi request dan menyaring semua log milik satu request hanya dengan satu nilai ID."
      ]
    },
    {
      type: "example",
      title: "Contoh — Request ID & tracing request–response",
      lang: "rust",
      output: false,
      code: `let app = Router::new()
    .merge(api_routes())
    .layer(middleware::from_fn(request_id))
    .layer(TraceLayer::new_for_http())
    .with_state(state);`,
      explain: [
        "Pemasangan <code>.layer()</code> dilakukan setelah semua route didaftarkan, supaya lapisan membungkus seluruh route termasuk route yang menolak request di awal."
      ]
    },
    {
      type: "text",
      html: "<h3>CORS: izinkan origin yang tepat</h3><p>CORS (<i>Cross-Origin Resource Sharing</i>) adalah aturan browser yang melarang situs <code>A</code> membaca respons situs <code>B</code> tanpa izin. Tanpa konfigurasi CORS, frontend di <code>http://localhost:5173</code> tidak akan pernah bisa membaca respons API di <code>http://localhost:8080</code> meski request-nya sampai ke server.</p>"
    },
    {
      type: "example",
      title: "Contoh — CORS: izinkan origin yang tepat",
      lang: "rust",
      output: false,
      code: `use tower_http::cors::CorsLayer;

let cors = CorsLayer::new()
    .allow_origin([
        "http://localhost:5173".parse::<axum::http::HeaderValue>().unwrap(),
    ])
    .allow_methods([
        Method::GET, Method::POST, Method::PUT, Method::PATCH, Method::DELETE,
    ])
    .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE])
    .max_age(std::time::Duration::from_secs(600));`,
      explain: [
        "Daftar origin ditulis eksplisit per environment; jangan memakai <code>Any</code> di produksi karena siapa pun boleh membaca API-mu. <code>max_age</code> memberi tahu browser berapa lama hasil preflight boleh disimpan, sehingga browser tidak mengirim OPTIONS di setiap request.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">$ curl -i -X OPTIONS http://localhost:8080/api/products \
    -H 'Origin: http://localhost:5173' \
    -H 'Access-Control-Request-Method: POST'

HTTP/1.1 204 No Content
access-control-allow-origin: http://localhost:5173
access-control-allow-methods: GET,POST,PUT,PATCH,DELETE
access-control-allow-headers: authorization,content-type</pre>`,
        "OPTIONS adalah <i>preflight</i>: browser menanyakan dulu apakah POST dengan header <code>Authorization</code> diizinkan. Kalau server membalas <code>204</code> dengan header yang benar, baru request sesungguhnya dikirim."
      ]
    },
    {
      type: "text",
      html: "<h3>Timeout &amp; batas ukuran body</h3><p>Request yang menggantung dan body raksasa adalah dua cara termudah membuat API sehat jadi mati. Timeout memastikan handler tidak berjalan selamanya, sedangkan pembatas ukuran body menolak payload berlebihan sebelum ia dialokasikan penuh di memori.</p>"
    },
    {
      type: "example",
      title: "Contoh — Timeout & batas ukuran body",
      lang: "rust",
      output: false,
      code: `use axum::extract::DefaultBodyLimit;
use tower_http::timeout::TimeoutLayer;

let app = Router::new()
    .merge(api_routes())
    .layer(TimeoutLayer::new(std::time::Duration::from_secs(10)))
    .layer(DefaultBodyLimit::max(1024 * 1024)) // 1 MiB
    .with_state(state);`,
      explain: [
        "<code>DefaultBodyLimit</code> berasal dari Axum dan berlaku untuk extractor seperti <code>Json</code>; alternatifnya <code>tower_http::limit::RequestBodyLimitLayer</code> yang membatasi langsung di lapisan transport untuk semua route.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">POST /api/products dengan body 2 MB
HTTP/1.1 413 Payload Too Large

GET /api/products yang menggantung lebih dari 10 detik
HTTP/1.1 504 Gateway Timeout</pre>`,
        "Client mendapat <code>413</code> atau <code>504</code> yang jelas, sementara server tetap punya memori dan koneksi bebas untuk melayani request lain."
      ]
    },
    {
      type: "text",
      html: "<h3>Rate limiting untuk login</h3><p>Endpoint login adalah pintu masuk paling menarik bagi penyerang karena bisa dicoba ribuan kali. Rate limiting membatasi berapa percobaan diperbolehkan dalam satu jendela waktu untuk satu kombinasi email dan IP.</p>"
    },
    {
      type: "example",
      title: "Contoh — Rate limiting untuk login",
      lang: "rust",
      output: false,
      code: `use std::collections::HashMap;
use std::sync::Mutex;
use std::time::{Duration, Instant};

pub struct LoginLimiter {
    hits: Mutex<HashMap<String, Vec<Instant>>>,
}

impl LoginLimiter {
    pub fn allow(&self, key: &str, max: u32, window: Duration) -> bool {
        let mut map = self.hits.lock().unwrap();
        let now = Instant::now();
        let list = map.entry(key.to_string()).or_default();
        list.retain(|t| now.duration_since(*t) < window);
        if list.len() as u32 >= max {
            return false;
        }
        list.push(now);
        true
    }
}`,
      explain: [
        "Kunci <code>key</code> dibuat dari email plus IP client, dan <code>retain</code> membuang catatan yang sudah lewat jendela waktu sehingga hitungan terus menyusut sendiri. Ketika <code>allow</code> mengembalikan <code>false</code>, handler login membalas <code>429 Too Many Requests</code> tanpa memeriksa password sama sekali.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">percobaan ke-1 sampai ke-5 : HTTP/1.1 401 Unauthorized
percobaan ke-6            : HTTP/1.1 429 Too Many Requests</pre>`,
        "Dengan menolak sebelum verifikasi password, biaya percobaan penyerang naik drastis sementara user yang lupa password tetap bisa mencoba lagi setelah jendela waktu habis. Untuk deployment multi-instance, pindahkan limiter ke Redis supaya hitungannya bersama antar pod."
      ]
    },
    {
      type: "text",
      html: "<h3>Security headers &amp; error produksi</h3><p>Response API juga butuh header pertahanan, dan pesan error harus tetap ramah tanpa membocorkan isi dapur. Pasang header keamanan di lapisan yang sama dengan request ID.</p>"
    },
    {
      type: "example",
      title: "Contoh — Security headers & error produksi",
      lang: "rust",
      output: false,
      code: `async fn security_headers(req: Request, next: Next) -> Response {
    let mut res = next.run(req).await;
    let h = res.headers_mut();
    h.insert("x-content-type-options", "nosniff".parse().unwrap());
    h.insert("x-frame-options", "DENY".parse().unwrap());
    h.insert("referrer-policy", "no-referrer".parse().unwrap());
    res
}`,
      explain: [
        "Header <code>nosniff</code> melarang browser menebak tipe konten, <code>DENY</code> melarang situs lain membingkai halamanmu, dan <code>no-referrer</code> menjaga URL tidak bocor ke pihak ketiga.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">HTTP/1.1 500 Internal Server Error
x-content-type-options: nosniff
x-frame-options: DENY
content-type: application/json
{"error":"internal server error","request_id":"8f14e45f"}</pre>`,
        "Kalau di development kamu memang butuh detail, tampilkan pesan panjang hanya ketika <code>APP_ENV=development</code>. Di produksi, cukup pesan generik plus <code>request_id</code> supaya user bisa melaporkan id yang sama dengan yang muncul di log server."
      ]
    },
    {
      type: "text",
      html: "<h3>SQL injection &amp; mass assignment</h3><p>SQL injection terjadi ketika string dari client digabung langsung ke query. Axum + SQLx memberi kita parameter binding yang membuat nilai client selalu diperlakukan sebagai data, bukan sebagai SQL.</p>"
    },
    {
      type: "example",
      title: "Contoh — SQL injection & mass assignment",
      lang: "rust",
      output: false,
      code: `// BERBAHAYA: string digabung langsung
let q = format!("SELECT id, email FROM users WHERE email = '{}'", email);

// AMAN: parameter binding
let user = sqlx::query_as::<_, (i64, String)>(
    "SELECT id, email FROM users WHERE email = ?",
)
.bind(&email)
.fetch_optional(&pool)
.await?;`,
      explain: [
        "<code>format!</code> menyisipkan apapun yang dikirim client ke dalam query, termasuk tanda kutip yang menutup string. Dengan <code>.bind()</code>, SQLx mengirim nilai terpisah dari perintah SQL sehingga tidak ada bagian input yang bisa berubah jadi sintaks.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">input : ' OR '1'='1
bind  : SELECT id, email FROM users WHERE email = ?   ← diperlakukan sebagai data
hasil : tidak ada baris yang cocok, login tetap gagal</pre>`,
        "Mass assignment adalah celah sejenis di level aplikasi: kalau DTO menerima semua field yang dikirim client, attacker bisa mengirim <code>role: \"admin\"</code> saat register. Solusinya adalah DTO yang eksplisit hanya memuat field yang memang boleh diisi client."
      ]
    },
    {
      type: "example",
      title: "Contoh — SQL injection & mass assignment",
      lang: "rust",
      output: false,
      code: `#[derive(Deserialize)]
pub struct CreateUser {
    pub name: String,
    pub email: String,
    pub password: String,
    // role sengaja TIDAK ikut di sini — client tidak bisa menentukan perannya
}`,
      explain: [
        "Field <code>role</code> yang tidak ada di DTO akan diabaikan serde saat deserialisasi, sehingga peran user selalu ditentukan server (default <code>user</code>) dan hanya admin yang bisa mengubahnya lewat endpoint khusus."
      ]
    },
    {
      type: "text",
      html: "<h3>Least privilege &amp; secret environment</h3><p>Akun database aplikasi tidak butuh kuasa penuh. Buat akun khusus runtime dengan izin seperlunya dan simpan semua secret di environment yang tidak ikut masuk version control.</p>"
    },
    {
      type: "example",
      title: "Contoh — Least privilege & secret environment",
      lang: "text",
      output: false,
      code: `CREATE USER 'app_user'@'%' IDENTIFIED BY 'rahasia-kuat';
GRANT SELECT, INSERT, UPDATE, DELETE ON appdb.* TO 'app_user'@'%';
-- tidak ada CREATE, DROP, ALTER, GRANT: aplikasi tidak membutuhkannya saat runtime`,
      explain: [
        "Migrasi skema dijalankan dengan akun terpisah yang hanya dipakai saat deploy, bukan oleh aplikasi yang berjalan 24 jam. Secret diatur lewat file environment yang tidak ikut masuk version control."
      ]
    },
    {
      type: "example",
      title: "Contoh — Least privilege & secret environment",
      lang: "bash",
      output: false,
      code: `# file .env — chmod 600 dan masukkan ke .gitignore
DATABASE_URL=mariadb://app_user:rahasia-kuat@db:3306/appdb
JWT_SECRET=acak-panjang-dari-secret-manager
APP_ENV=production`,
      explain: [
        "<code>DATABASE_URL</code> menunjuk ke akun <code>app_user</code> yang izinnya terbatas, sedangkan <code>JWT_SECRET</code> datang dari secret manager sehingga rahasia tidak pernah tertinggal di commit."
      ]
    },
    {
      type: "text",
      html: "<h3>Kebersihan log: jangan catat rahasia</h3><p>Log harus menjawab \"siapa, kapan, dan dari mana\" tanpa pernah menuliskan rahasia yang bisa dipakai ulang. Terapkan tiga aturan ini secara konsisten di seluruh middleware dan handler.</p><ul><li>Jangan pernah mencatat body request mentah — bisa berisi password atau data pribadi.</li><li>Catat id user dan request ID, bukan token, cookie, atau nomor kartu.</li><li>Redaksi field sensitif secara eksplisit sebelum masuk ke format log JSON.</li></ul>"
    },
    {
      type: "example",
      title: "Contoh — Kebersihan log: jangan catat rahasia",
      lang: "text",
      output: false,
      code: `BAD : login attempt email=budi@example.com password=rahasia123 ip=10.0.0.5
GOOD: login attempt user_id=2 status=401 request_id=8f14e45f ip=10.0.0.5`,
      explain: [
        "Baris <code>GOOD</code> tetap menjawab pertanyaan \"siapa yang gagal, kapan, dari mana\" tanpa pernah menyimpan rahasia yang bisa dipakai ulang oleh siapapun yang membaca log."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab: uji CORS, body limit, dan rate limit</h3><p>Jalankan sample project lalu uji satu per satu kontrol keamanan yang baru dipasang.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab: uji CORS, body limit, dan rate limit",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health`,
      explain: [
        "Server harus menjawab <code>{\"status\":\"ok\"}</code>; kalau kosong, periksa <code>podman compose logs</code> sebelum lanjut ke pengujian."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab: uji CORS, body limit, dan rate limit",
      lang: "bash",
      output: false,
      code: `# preflight CORS dari origin frontend
curl -i -X OPTIONS http://localhost:8080/api/products \
  -H 'Origin: http://localhost:5173' \
  -H 'Access-Control-Request-Method: POST'

# origin lain harus ditolak
curl -i -X OPTIONS http://localhost:8080/api/products \
  -H 'Origin: http://evil.example.com' \
  -H 'Access-Control-Request-Method: POST'`,
      explain: [
        "Origin frontend dijawab <code>204</code> lengkap dengan header izin, sedangkan origin yang tidak terdaftar tidak menerima <code>access-control-allow-origin</code> sehingga browser memblokir responsnya.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">HTTP/1.1 204 No Content
access-control-allow-origin: http://localhost:5173

HTTP/1.1 204 No Content
(access-control-allow-origin tidak muncul → browser menolak)</pre>`,
        "Terakhir, uji rate limit login dengan mengirim password salah beruntun dan amati status code berubah di percobaan ke-enam."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab: uji CORS, body limit, dan rate limit",
      lang: "bash",
      output: false,
      code: `for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:8080/api/auth/login \
    -H 'Content-Type: application/json' \
    -d '{"email":"budi@example.com","password":"salah"}'
done`,
      explain: [
        "Lima percobaan pertama membalas <code>401</code>, percobaan keenam membalas <code>429</code> — bukti bahwa limiter bekerja sebelum verifikasi password dijalankan.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">401
401
401
401
401
429</pre>`,
        "Enam angka itu membuktikan rate limit bekerja di depan verifikasi password — setelah jendela waktu habis, percobaan berikutnya kembali membalas <code>401</code> dan user yang lupa password tetap bisa mencoba lagi."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Memakai <code>CorsLayer</code> dengan origin <code>Any</code> di produksi — siapa pun boleh membaca API dan mencuri data user.</li><li>Lupa preflight OPTIONS sehingga request dari browser dengan header <code>Authorization</code> selalu gagal.</li><li>Tidak membatasi ukuran body — server bisa kehabisan memori karena payload raksasa.</li><li>Menggabungkan input client ke query SQL dengan <code>format!</code> — pintu masuk utama SQL injection.</li><li>Membuat akun MariaDB dengan hak penuh (<code>ALL PRIVILEGES</code>) untuk aplikasi runtime.</li><li>Mencatat body request mentah atau header <code>Authorization</code> di log.</li><li>Menampilkan pesan error internal (nama file, baris, isi database) ke client di produksi.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Jelaskan dengan 2 kalimat kenapa lapisan <code>Trace</code> dipasang paling luar dibanding lapisan auth.</li><li>Tulis contoh payload JSON yang mencoba mengirim <code>role: \"admin\"</code> saat register, lalu jelaskan kenapa DTO <code>CreateUser</code> mengabaikannya.</li><li>Ubah <code>LoginLimiter</code> agar jendela waktunya 15 menit dan maksimal 10 percobaan, lalu uji dengan <code>curl</code>.</li><li>Bandingkan <code>DefaultBodyLimit</code> dan <code>tower_http::limit::RequestBodyLimitLayer</code> — mana yang kamu pilih untuk route upload dan kenapa?</li><li>Matikan CORS di sample project, buka frontend, dan jelaskan pesan error apa yang muncul di console browser.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Middleware / layer</b>",
          "Lapisan kode yang berjalan sebelum/sesudah handler untuk semua request."
        ],
        [
          "<b>Tower</b>",
          "Library service dan layer yang menjadi fondasi Axum."
        ],
        [
          "<b>Request ID</b>",
          "Id unik per request untuk menghubungkan semua log satu request."
        ],
        [
          "<b>CORS</b>",
          "Aturan browser soal izin lintas origin membaca respons API."
        ],
        [
          "<b>Preflight</b>",
          "Request OPTIONS sebelum request asli untuk menanyakan izin CORS."
        ],
        [
          "<b>Rate limiting</b>",
          "Pembatas jumlah percobaan dalam jendela waktu tertentu."
        ],
        [
          "<b>SQL injection</b>",
          "Serupa menyisipkan SQL lewat input yang digabung ke query."
        ],
        [
          "<b>Mass assignment</b>",
          "Celah field tersembunyi di payload ikut tersimpan saat create."
        ],
        [
          "<b>Least privilege</b>",
          "Akun diberi izin sesedikit mungkin untuk tugasnya."
        ]
      ]
    }
  ],
  recap: [
    "Middleware/layer di Axum dipasang dengan <code>.layer()</code>; lapisan terakhir dipasang adalah yang paling luar.",
    "Request ID menempel dari lapisan terluar ke log, membuat satu request bisa ditelusuri utuh.",
    "Log request minimal memuat method, path, status, durasi, dan request ID.",
    "CORS menentukan origin, method, dan header yang diizinkan; preflight dijawab <code>204</code>.",
    "Timeout dan <code>DefaultBodyLimit</code> menolak request bermasalah sebelum membebani server.",
    "Rate limit pada login menghasilkan <code>429</code> sebelum password diperiksa.",
    "Parameter binding SQLx mencegah SQL injection; DTO eksplisit mencegah mass assignment.",
    "Least privilege, secret dari environment, dan log tanpa data sensitif adalah tiga pilar kebersihan operasional."
  ]
});
