/* ============================================================
   Pelajaran Testing & Dokumentasi — Dokumentasi API dengan OpenAPI
   Sumber: materi/rustrestapi/14-dokumentasi-openapi.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "dokumentasi-openapi",
  title: "Dokumentasi API dengan OpenAPI",
  chapter: "Testing & Dokumentasi",
  duration: "15 menit",
  intro: [
    "Dokumentasi API berupa README cepat basi: endpoint berubah, teksnya tidak, lalu frontend menebak-nebak bentuk request. OpenAPI membalik kebiasaan itu — kontraknya ditulis dalam JSON yang bisa dibaca mesin, sehingga halaman dokumentasi selalu mengikuti kode sumber. Di sample project, dokumentasinya dibangun langsung dari atribut di sekitar handler lewat crate <code>utoipa</code>.",
    "OpenAPI adalah spesifikasi berformat JSON yang mendeskripsikan seluruh API: path, method, parameter, request body, response, dan skema autentikasinya. Karena strukturnya seragam, siapa pun bisa membaca satu URL untuk tahu persis bentuk request yang harus dikirim. Bagian inti dokumen terlihat seperti ini:"
  ],
  objectives: [
    "Menjelaskan apa itu OpenAPI dan kenapa dokumentasi harus dibangun dari kode.",
    "Mendefinisikan skema request dan response dengan derive <code>ToSchema</code> pada crate <code>utoipa</code>.",
    "Mendokumentasikan endpoint, parameter, dan status code dengan atribut <code>utoipa::path</code>.",
    "Mendokumentasikan autentikasi JWT lewat security scheme dan modifier <code>SecurityAddon</code>.",
    "Menyajikan dokumentasi lewat halaman <code>/api-docs</code> dan file <code>/api-docs/openapi.json</code>.",
    "Menjaga dokumentasi tetap sinkron dengan implementasi lewat test otomatis.",
    "Menyertakan contoh request dan response untuk endpoint auth, users, products, dan orders."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 11 (Authentication &amp; Authorization), Pelajaran 12 (Middleware), memahami seluruh endpoint sample project</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: kontrak yang bisa dibaca mesin</h3><p>Satu dokumen OpenAPI yang valid bisa diubah menjadi halaman Swagger UI interaktif, collection Postman, maupun client SDK otomatis — semuanya dari sumber yang sama tanpa menyalin teks manual.</p><table><thead><tr><th>Manfaat</th><th>Penjelasan</th></tr></thead><tbody><tr><td>Satu sumber kebenaran</td><td>Dokumen dibangun dari atribut di kode handler</td></tr><tr><td>Bisa diuji</td><td>Test gagal kalau endpoint baru tidak didokumentasikan</td></tr><tr><td>Ramah frontend</td><td>Bentuk request, response, dan status code jelas sejak awal</td></tr><tr><td>Bisa dibagikan</td><td><code>/api-docs/openapi.json</code> cukup dikirim ke tim lain</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Anatomi dokumen OpenAPI</h3>"
    },
    {
      type: "example",
      title: "Contoh — Anatomi dokumen OpenAPI",
      lang: "json",
      output: false,
      code: `{
  "openapi": "3.1.0",
  "info": { "title": "Rust REST API (Axum + MariaDB)", "version": "1.0.0" },
  "paths": {
    "/api/auth/login": {
      "post": {
        "tags": ["auth"],
        "summary": "Login dan terbitkan token",
        "responses": { "200": { "description": "Login berhasil" } }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "bearerAuth": { "type": "http", "scheme": "bearer", "bearerFormat": "JWT" }
    }
  }
}`,
      explain: [
        "<code>info</code> menjelaskan identitas API, <code>paths</code> mendaftarkan semua endpoint beserta method dan response-nya, dan <code>components</code> menyimpan skema yang dipakai berulang seperti <code>securitySchemes</code> untuk JWT."
      ]
    },
    {
      type: "text",
      html: "<h3>Skema request/response dengan ToSchema</h3><p>Bagian terpenting dari dokumentasi adalah bentuk data: field apa saja yang dikirim dan diterima. Derive <code>ToSchema</code> pada struct DTO membuat utoipa menghasilkan skema JSON Schema-nya secara otomatis, termasuk deskripsi yang kamu tulis sebagai doc comment.</p>"
    },
    {
      type: "example",
      title: "Contoh — Skema request/response dengan ToSchema",
      lang: "rust",
      output: false,
      code: `use utoipa::ToSchema;

#[derive(ToSchema)]
pub struct RegisterRequest {
    /// Nama tampilan user
    pub name: String,
    /// Email unik, dipakai untuk login
    pub email: String,
    /// Minimal 8 karakter, disimpan sebagai hash Argon2
    pub password: String,
}

#[derive(ToSchema)]
pub struct RegisterResponse {
    pub message: String,
    pub user_id: i64,
}

#[derive(ToSchema)]
pub struct ApiError {
    pub error: String,
    pub request_id: Option<String>,
}`,
      explain: [
        "Doc comment pada tiap field (<code>/// ...</code>) ikut menjadi deskripsi di halaman dokumentasi, sehingga frontend tidak perlu menebak apakah <code>user_id</code> berupa angka atau string."
      ]
    },
    {
      type: "example",
      title: "Contoh — Skema request/response dengan ToSchema",
      lang: "json",
      output: false,
      code: `{
  "message": "registered",
  "user_id": 2
}`,
      explain: [
        "Struktur response di atas persis mengikuti <code>RegisterResponse</code>, dan itulah yang dites: kalau handler berubah bentuk tanpa mengubah struct, test dokumentasi akan menangkapnya."
      ]
    },
    {
      type: "text",
      html: "<h3>Mendokumentasikan endpoint dengan utoipa::path</h3><p>Atribut <code>utoipa::path</code> menempel di atas handler dan menyimpan method, path, tag, request body, serta daftar status code beserta deskripsinya. Semua informasi ini menjadi satu operasi di dokumen OpenAPI.</p>"
    },
    {
      type: "example",
      title: "Contoh — Mendokumentasikan endpoint dengan utoipa::path",
      lang: "rust",
      output: false,
      code: `#[utoipa::path(
    post,
    path = "/api/auth/login",
    tag = "auth",
    summary = "Login dan terbitkan access token",
    request_body = LoginRequest,
    responses(
        (status = 200, description = "Login berhasil", body = TokenResponse),
        (status = 401, description = "Email atau password salah", body = ApiError),
        (status = 429, description = "Terlalu banyak percobaan", body = ApiError)
    )
)]
pub async fn login(Json(body): Json<LoginRequest>) -> (StatusCode, Json<TokenResponse>) {
    // verifikasi password lalu terbitkan token — lihat Pelajaran 11
    todo!()
}`,
      explain: [
        "Daftar <code>responses</code> adalah tempat kamu menjelaskan semua kemungkinan hasil, bukan hanya yang bahagia — inilah yang paling sering hilang dari dokumentasi buatan manual."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Status</th><th>Arti untuk client</th></tr></thead><tbody><tr><td><code>200</code></td><td>Baca <code>access_token</code> dan <code>refresh_token</code> dari body</td></tr><tr><td><code>401</code></td><td>Email atau password salah; jangan coba ulang tanpa ubah input</td></tr><tr><td><code>429</code></td><td>Tunggu jendela rate limit berlalu sebelum mencoba lagi</td></tr></tbody></table><p>Setiap endpoint yang berbeda mendapat anotasi sendiri: <code>GET /api/users</code> dengan parameter <code>page</code> dan <code>limit</code>, <code>POST /api/orders</code> dengan body berisi daftar item, dan <code>PATCH /api/orders/{id}/status</code> dengan parameter path berupa id.</p>"
    },
    {
      type: "text",
      html: "<h3>Dokumentasi JWT &amp; security scheme</h3><p>Endpoint yang dilindungi token harus ditandai jelas, kalau tidak tester akan berkali-kali menerima <code>401</code> dan mengira API-nya rusak. utoipa menyediakan modifier untuk mendaftarkan security scheme HTTP bearer lalu mereferensikannya di seluruh API.</p>"
    },
    {
      type: "example",
      title: "Contoh — Dokumentasi JWT & security scheme",
      lang: "rust",
      output: false,
      code: `use utoipa::openapi::security::{HttpAuthScheme, HttpBuilder, SecurityScheme};
use utoipa::{Modify, OpenApi};

struct SecurityAddon;

impl Modify for SecurityAddon {
    fn modify(&self, openapi: &mut utoipa::openapi::OpenApi) {
        if let Some(components) = openapi.components.as_mut() {
            components.add_security_scheme(
                "bearerAuth",
                SecurityScheme::Http(HttpBuilder::new().scheme(HttpAuthScheme::Bearer).build()),
            );
        }
    }
}

#[derive(OpenApi)]
#[openapi(
    paths(login, register, list_users, list_products, create_order, order_detail),
    components(schemas(RegisterRequest, RegisterResponse, LoginRequest, TokenResponse, ApiError)),
    tags(
        (name = "auth", description = "Register, login, refresh, logout"),
        (name = "users", description = "Manajemen user (khusus admin)"),
        (name = "products", description = "Katalog produk"),
        (name = "orders", description = "Pembuatan dan pelacakan order")
    ),
    modifiers(&SecurityAddon),
    security(("bearerAuth" = []))
)]
pub struct ApiDoc;`,
      explain: [
        "<code>modifiers(&amp;SecurityAddon)</code> memasukkan skema <code>bearerAuth</code> ke <code>components</code>, sedangkan <code>security((\"bearerAuth\" = []))</code> menandai bahwa seluruh endpoint butuh token kecuali ditulis khusus. Dari sini halaman Swagger UI menampilkan tombol <b>Authorize</b> untuk memasukkan token."
      ]
    },
    {
      type: "example",
      title: "Contoh — Dokumentasi JWT & security scheme",
      lang: "json",
      output: false,
      code: `{
  "openapi": "3.1.0",
  "info": { "title": "Rust REST API (Axum + MariaDB)", "version": "1.0.0" },
  "paths": { "/api/auth/login": { "post": { "security": [{ "bearerAuth": [] }] } } },
  "components": {
    "securitySchemes": {
      "bearerAuth": { "type": "http", "scheme": "bearer", "bearerFormat": "JWT" }
    }
  }
}`,
      explain: [
        "Endpoint publik seperti <code>GET /api/health</code> dan <code>POST /api/auth/login</code> ditulis tanpa daftar <code>security</code>, sehingga tester langsung tahu mana yang tidak butuh token."
      ]
    },
    {
      type: "text",
      html: "<h3>Endpoint yang wajib terdokumentasi</h3><p>Sample project mewajibkan seluruh endpoint tercakup. Tabel berikut adalah daftar periksa yang dipakai saat review: setiap baris harus punya anotasi <code>utoipa::path</code> sendiri.</p><table><thead><tr><th>Endpoint</th><th>Tag</th><th>Status khas</th><th>Autentikasi</th></tr></thead><tbody><tr><td><code>POST /api/auth/register</code></td><td>auth</td><td><code>201</code>, <code>409</code></td><td>Publik</td></tr><tr><td><code>POST /api/auth/login</code></td><td>auth</td><td><code>200</code>, <code>401</code>, <code>429</code></td><td>Publik</td></tr><tr><td><code>POST /api/auth/refresh</code></td><td>auth</td><td><code>200</code>, <code>401</code></td><td>Refresh token</td></tr><tr><td><code>POST /api/auth/logout</code></td><td>auth</td><td><code>200</code>, <code>401</code></td><td>Bearer</td></tr><tr><td><code>GET /api/users</code></td><td>users</td><td><code>200</code>, <code>401</code>, <code>403</code></td><td>Bearer + role <code>admin</code></td></tr><tr><td><code>GET /api/products</code></td><td>products</td><td><code>200</code></td><td>Publik</td></tr><tr><td><code>POST /api/orders</code></td><td>orders</td><td><code>201</code>, <code>401</code>, <code>409</code></td><td>Bearer</td></tr><tr><td><code>GET /api/orders/{id}</code></td><td>orders</td><td><code>200</code>, <code>403</code>, <code>404</code></td><td>Bearer + ownership</td></tr></tbody></table><p>Untuk endpoint berparameter path, tulis parameternya eksplisit bersama tipe dan apakah ia wajib:</p>"
    },
    {
      type: "example",
      title: "Contoh — Endpoint yang wajib terdokumentasi",
      lang: "rust",
      output: false,
      code: `#[utoipa::path(
    get,
    path = "/api/orders/{id}",
    tag = "orders",
    params(
        ("id" = i64, Path, description = "Id order")
    ),
    responses(
        (status = 200, description = "Detail order", body = OrderOut),
        (status = 403, description = "Bukan order kamu", body = ApiError),
        (status = 404, description = "Order tidak ada", body = ApiError)
    )
)]
pub async fn order_detail(Path(id): Path<i64>) -> (StatusCode, Json<OrderOut>) {
    todo!()
}`,
      explain: [
        "Anotasi <code>params</code> membedakan parameter path, query, dan header — tanpanya tester tidak tahu <code>id</code> harus ditaruh di URL atau di body."
      ]
    },
    {
      type: "text",
      html: "<h3>Integrasi Swagger UI di sample project</h3><p>Sample project menyajikan dua halaman dari satu sumber: halaman interaktif di <code>/api-docs</code> dan dokumen mentah di <code>/api-docs/openapi.json</code>. Keduanya dilayani oleh router yang sama dengan endpoint bisnismu.</p>"
    },
    {
      type: "example",
      title: "Contoh — Integrasi Swagger UI di sample project",
      lang: "rust",
      output: false,
      code: `use utoipa_swagger_ui::SwaggerUi;

let doc = ApiDoc::openapi();

let app = Router::new()
    .merge(api_routes())
    .merge(
        SwaggerUi::new("/api-docs/*rest")
            .url("/api-docs/openapi.json", doc),
    )
    .with_state(state);`,
      explain: [
        "<code>SwaggerUi::new</code> melayani halaman HTML-nya, sedangkan <code>.url(...)</code> menempelkan dokumen OpenAPI hasil derive <code>ApiDoc</code> sehingga isinya selalu sama dengan kode yang sedang berjalan."
      ]
    },
    {
      type: "example",
      title: "Contoh — Integrasi Swagger UI di sample project",
      lang: "bash",
      output: false,
      code: "curl -s http://localhost:8080/api-docs/openapi.json | python3 -m json.tool | head -20",
      explain: [
        "Keluaran di atas membuktikan dokumen benar-benar disajikan server, bukan file statis yang lupa diperbarui."
      ]
    },
    {
      type: "example",
      title: "Contoh — Integrasi Swagger UI di sample project",
      lang: "json",
      output: false,
      code: `{
  "openapi": "3.1.0",
  "info": { "title": "Rust REST API (Axum + MariaDB)", "version": "1.0.0" },
  "paths": {
    "/api/auth/login": { "post": { "tags": ["auth"], "summary": "Login dan terbitkan token" } },
    "/api/users": { "get": { "tags": ["users"], "summary": "Daftar user" } },
    "/api/orders": { "post": { "tags": ["orders"], "summary": "Buat order baru" } }
  }
}`,
      explain: [
        "Karena keluarannya JSON valid, halaman Swagger UI tinggal membaca file itu untuk merender daftar endpoint, skema, dan tombol Authorize secara otomatis."
      ]
    },
    {
      type: "text",
      html: "<h3>Menjaga dokumentasi tetap sinkron</h3><p>Dokumentasi yang berbohong lebih buruk daripada tidak ada dokumentasi. Tiga kebiasaan berikut menjaga supaya halaman <code>/api-docs</code> tidak pernah tertinggal dari kode.</p><ul><li>Anotasikan handler <b>saat menulisnya</b>, jangan ditunda ke \"nanti\" — bagian yang ditunda hampir selalu tidak pernah selesai.</li><li>Sertakan seluruh status code yang mungkin, termasuk <code>401</code>, <code>403</code>, <code>404</code>, dan <code>409</code>.</li><li>Tulis test yang membandingkan daftar route pada router dengan daftar <code>paths</code> pada dokumen.</li></ul>"
    },
    {
      type: "example",
      title: "Contoh — Menjaga dokumentasi tetap sinkron",
      lang: "rust",
      output: false,
      code: `#[test]
fn semua_endpoint_utama_terdokumentasi() {
    let doc = ApiDoc::openapi();
    for path in [
        "/api/auth/login",
        "/api/auth/register",
        "/api/users",
        "/api/products",
        "/api/orders",
    ] {
        assert!(
            doc.paths.paths.contains_key(path),
            "path {} belum didokumentasikan",
            path
        );
    }
}`,
      explain: [
        "Test ini berjalan tanpa server dan tanpa database, tetapi cukup untuk memastikan endpoint baru yang lupa dianotasi langsung membuat <code>cargo test</code> merah."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab: buka dokumentasi interaktif</h3><p>Jalankan sample project lalu periksa dokumennya lewat terminal sebelum membukanya di browser.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab: buka dokumentasi interaktif",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health`,
      explain: [
        "Setelah health check menjawab <code>{\"status\":\"ok\"}</code>, dokumen OpenAPI dipastikan ikut terlayani oleh server yang sama."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab: buka dokumentasi interaktif",
      lang: "bash",
      output: false,
      code: "curl -s http://localhost:8080/api-docs/openapi.json | python3 -m json.tool > /dev/null && echo \"dokumen valid\"",
      explain: [
        "Keluaran <code>dokumen valid</code> berarti JSON-nya bisa diparse; kalau kosong, periksa <code>podman compose logs</code> apakah route <code>/api-docs</code> ikut terdaftar.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">dokumen valid</pre>",
        "Terakhir, buka <code>http://localhost:8080/api-docs</code> di browser, klik <b>Authorize</b>, tempel access token dari login (Pelajaran 11), lalu cocokkan tiga perilaku berikut dengan yang tertulis di dokumen."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Percobaan dari halaman docs</th><th>Hasil</th></tr></thead><tbody><tr><td><code>GET /api/profile</code> dengan token</td><td><code>200 OK</code></td></tr><tr><td><code>GET /api/users</code> tanpa token</td><td><code>401 Unauthorized</code></td></tr><tr><td><code>GET /api/users</code> dengan token role <code>user</code></td><td><code>403 Forbidden</code></td></tr></tbody></table><p>Tiga baris di atas adalah cara tercepat memverifikasi bahwa dokumentasi, extractor auth, dan aturan role semuanya berbicara hal yang sama.</p>"
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menulis dokumentasi terpisah di file teks lalu melupakannya saat kode berubah — dokumen jadi bohong.</li><li>Hanya mendokumentasikan status <code>200</code> sehingga client tidak tahu harus menangani <code>401</code> dan <code>409</code>.</li><li>Lupa menandai endpoint terproteksi dengan security scheme — tester mengira API-nya rusak.</li><li>Menaruh contoh response yang sudah tidak sesuai bentuk struct terkini.</li><li>Membuat skema DTO terpisah dari DTO yang dipakai handler, sehingga dua sumber bisa berbeda.</li><li>Tidak menulis test sinkronisasi sehingga endpoint baru lolos tanpa dokumentasi.</li><li>Menampilkan contoh token asli di dokumentasi — pakai token contoh yang jelas palsu.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Sebutkan 4 bagian wajib dokumen OpenAPI dan apa isi masing-masing.</li><li>Tulis anotasi <code>utoipa::path</code> untuk <code>POST /api/products</code> dengan status <code>201</code> dan <code>401</code>.</li><li>Jelaskan bedanya <code>modifiers(&amp;SecurityAddon)</code> dan <code>security((\"bearerAuth\" = []))</code>.</li><li>Tambahkan test yang memastikan <code>/api-docs/openapi.json</code> mengembalikan <code>200</code> dari integration test.</li><li>Buka halaman <code>/api-docs</code>, lalu catat satu endpoint yang responsenya berbeda dari yang kamu duga.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>OpenAPI</b>",
          "Spesifikasi standar deskripsi REST API dalam format JSON/YAML."
        ],
        [
          "<b>Schema</b>",
          "Deskripsi bentuk data: field, tipe, dan keterangannya."
        ],
        [
          "<b><code>ToSchema</code></b>",
          "Derive utoipa yang mengubah struct DTO jadi skema dokumentasi."
        ],
        [
          "<b><code>utoipa::path</code></b>",
          "Atribut yang mendokumentasikan satu endpoint lengkap dengan status code."
        ],
        [
          "<b>Tag</b>",
          "Pengelompokan endpoint di halaman docs, misalnya <code>auth</code> atau <code>orders</code>."
        ],
        [
          "<b>Security scheme</b>",
          "Deklarasi cara autentikasi, di sample project berupa HTTP bearer JWT."
        ],
        [
          "<b>Swagger UI</b>",
          "Halaman web interaktif untuk menelusuri dan mencoba API."
        ],
        [
          "<b>Sinkronisasi</b>",
          "Menjaga dokumen selalu sama dengan implementasi kode."
        ]
      ]
    }
  ],
  recap: [
    "OpenAPI adalah kontrak JSON berisi path, method, request, response, dan skema autentikasi.",
    "Crate <code>utoipa</code> membangun dokumen langsung dari atribut di sekitar handler.",
    "<code>ToSchema</code> pada struct DTO menghasilkan skema field lengkap dengan doc comment.",
    "<code>utoipa::path</code> mendokumentasikan method, tag, parameter, request body, dan status code.",
    "Security scheme JWT didaftarkan lewat modifier <code>SecurityAddon</code> lalu dipakai seluruh endpoint terproteksi.",
    "Sample project menyajikan halaman <code>/api-docs</code> dan dokumen <code>/api-docs/openapi.json</code> dari router yang sama.",
    "Test kecil yang memeriksa <code>doc.paths</code> menjaga dokumentasi tetap sinkron dengan implementasi."
  ]
});
