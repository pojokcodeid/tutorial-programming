/* ============================================================
   Pelajaran Arsitektur, Validasi & Transaksi — Validasi Request & Error Handling
   Sumber: materi/rustrestapi/09-validasi-dan-error-handling.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "validasi-dan-error-handling",
  title: "Validasi Request & Error Handling",
  chapter: "Arsitektur, Validasi & Transaksi",
  duration: "15 menit",
  intro: [
    "Request yang masuk adalah data asing: bentuknya bisa saja bukan JSON yang kamu harapkan, angkanya bisa negatif, dan string-nya bisa setengah megabyte. Karena itu validasi harus dilakukan <b>di boundary</b> — begitu request melewati handler, data yang diteruskan ke service sudah dipastikan bentuknya benar.",
    "Untuk aturan deklaratif, crate <code>validator</code> menghemat banyak kode: cukup tambahkan derive dan atribut pada field DTO. Alih-alih menulis puluhan blok <code>if</code> untuk setiap field, kamu cukup mendeskripsikan batasannya sekali di tipe DTO. Setelah itu fungsi <code>validate()</code> menghasilkan daftar error yang siap dikirim ke client."
  ],
  objectives: [
    "Memvalidasi request di boundary: field wajib, panjang string, format email, rentang angka, dan enum.",
    "Memakai crate <code>validator</code> maupun validasi manual untuk aturan sederhana.",
    "Menerapkan <code>Result&lt;T, E&gt;</code> yang konsisten di seluruh handler dan service.",
    "Mendefinisikan tipe error aplikasi dengan <code>thiserror</code> dan memetakannya ke HTTP status.",
    "Membuat response error yang konsisten berbentuk <code>{ \"success\": false, \"message\": ..., \"errors\": {...} }</code>.",
    "Membedakan validation, not found, conflict, unauthorized, forbidden, dan internal error tanpa membocorkan detail internal."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 7 (CRUD REST API) dan Pelajaran 8 (arsitektur modular), paham <code>Result&lt;T, E&gt;</code> dasar</p>"
    },
    {
      type: "text",
      html: "<h3>Validasi di boundary request</h3><p>Aturan validasi yang dipakai sample project bisa dibaca sebagai kontrak kecil untuk tiap field.</p><table><thead><tr><th>Aturan</th><th>Contoh kasus</th><th>Status</th></tr></thead><tbody><tr><td>Field wajib ada</td><td><code>name</code> tidak dikirim</td><td><code>400</code></td></tr><tr><td>Panjang string</td><td><code>name</code> lebih dari 100 karakter</td><td><code>400</code></td></tr><tr><td>Format email</td><td><code>\"email\":\"bukan-email\"</code></td><td><code>400</code></td></tr><tr><td>Rentang angka</td><td><code>price</code> negatif atau <code>stock</code> di bawah 0</td><td><code>400</code></td></tr><tr><td>Nilai enum</td><td><code>status</code> selain <code>pending</code>/<code>paid</code>/<code>shipped</code>/<code>cancelled</code></td><td><code>400</code></td></tr><tr><td>Panjang password</td><td>kurang dari 8 karakter</td><td><code>400</code></td></tr></tbody></table><p>Tujuan utama validasi bukan sekadar menolak data jelek, melainkan <b>menjaga service dan database tetap bekerja dengan data yang sudah terjamin</b>, sehingga logika bisnis tidak perlu bersiap menghadapi nilai-nilai aneh.</p>"
    },
    {
      type: "text",
      html: "<h3>Validasi dengan crate <code>validator</code></h3>"
    },
    {
      type: "example",
      title: "Contoh — Validasi dengan crate validator",
      lang: "toml",
      output: false,
      code: `[dependencies]
axum = "0.8"
serde = { version = "1", features = ["derive"] }
thiserror = "2"
validator = { version = "0.19", features = ["derive"] }`,
      explain: [
        "Empat dependency inti di atas sudah menopang hampir seluruh kebutuhan pelajaran ini: <code>axum</code> untuk HTTP, <code>serde</code> untuk kontrak JSON, <code>thiserror</code> untuk tipe error, dan <code>validator</code> untuk aturan field."
      ]
    },
    {
      type: "example",
      title: "Contoh — Validasi dengan crate validator",
      lang: "rust",
      output: false,
      code: `use validator::Validate;

#[derive(serde::Deserialize, Validate)]
pub struct CreateUserRequest {
    #[validate(length(min = 1, max = 100, message = "name harus 1-100 karakter"))]
    pub name: String,

    #[validate(email(message = "format email tidak valid"))]
    pub email: String,

    #[validate(length(min = 8, message = "password minimal 8 karakter"))]
    pub password: String,
}`,
      explain: [
        "Hasil pemanggilan <code>payload.validate()</code> adalah <code>ValidationErrors</code> yang sudah berisi daftar per field — persis bentuk yang akan dikirim ke client pada response <code>errors</code> nanti, jadi kamu tidak perlu menyusun pesan error dua kali."
      ]
    },
    {
      type: "example",
      title: "Contoh — Validasi dengan crate validator",
      lang: "rust",
      output: false,
      code: `pub async fn create_user(
    State(state): State<AppState>,
    Json(payload): Json<CreateUserRequest>,
) -> Result<(StatusCode, Json<ApiResponse<UserResponse>>), AppError> {
    payload.validate().map_err(AppError::Validation)?;

    let user = state.users.create(payload).await?;
    Ok((StatusCode::CREATED, Json(ApiResponse::success(user))))
}`,
      explain: [
        "Satu baris <code>payload.validate().map_err(AppError::Validation)?</code> mengubah kegagalan validasi menjadi <code>400</code> otomatis, sementara sisa handler tetap bersih dari percabangan <code>if</code> yang berulang. Untuk aturan yang tidak bisa dideklarasikan seperti atribut — misalnya cek harga tidak negatif — cukup <code>if</code> biasa di service."
      ]
    },
    {
      type: "text",
      html: "<h3><code>Result&lt;T, E&gt;</code> di handler dan service</h3><p>Konsistensi error dimulai dari tanda: <b>setiap fungsi yang bisa gagal harus mengembalikan <code>Result</code></b>. Tidak ada pengecualian, tidak ada <code>unwrap()</code> yang dibiarkan begitu saja.</p>"
    },
    {
      type: "example",
      title: "Contoh — Result<T, E> di handler dan service",
      lang: "rust",
      output: false,
      code: `// service.rs — aturan bisnis, tanpa tahu soal HTTP
impl UserService {
    pub async fn create(&self, dto: CreateUserRequest) -> Result<User, AppError> {
        if self.repository.exists_by_email(&dto.email).await? {
            return Err(AppError::Conflict("Email sudah terdaftar".into()));
        }
        let hash = hash_password(&dto.password);
        self.repository.insert(dto, &hash).await
    }

    pub async fn find_by_id(&self, id: i64) -> Result<User, AppError> {
        self.repository
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("User".into()))
    }
}`,
      explain: [
        "Service selalu mengembalikan <code>Result&lt;T, AppError&gt;</code> dan tidak pernah memanggil <code>StatusCode</code> sekali pun — di sanalah letak keuntungan memisahkan layer: aturan bisnis bisa diuji tanpa server HTTP."
      ]
    },
    {
      type: "text",
      html: "<h3>Mendefinisikan <code>AppError</code> dengan thiserror</h3><p>Alih-alih mengirim <code>String</code> ke mana-mana, seluruh error aplikasi dikumpulkan dalam satu enum. Crate <code>thiserror</code> menulis <code>Display</code> dan <code>From</code> untukmu sehingga enum ini bisa dipakai dengan <code>?</code> di mana saja.</p>"
    },
    {
      type: "example",
      title: "Contoh — Mendefinisikan AppError dengan thiserror",
      lang: "rust",
      output: false,
      code: `use thiserror::Error;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("{0} tidak ditemukan")]
    NotFound(String),

    #[error("Validation failed")]
    Validation(validator::ValidationErrors),

    #[error("{0}")]
    BadRequest(String),

    #[error("{0}")]
    Conflict(String),

    #[error("Unauthorized")]
    Unauthorized,

    #[error("Forbidden")]
    Forbidden,

    #[error("Internal server error")]
    Database(#[from] sqlx::Error),
}`,
      explain: [
        "Atribut <code>#[from]</code> pada varian <code>Database</code> membuat <code>?</code> otomatis mengubah <code>sqlx::Error</code> menjadi <code>AppError::Database</code>, sehingga tidak ada lagi <code>map_err</code> berulang di setiap baris query. Perhatikan bahwa pesan <code>Display</code> untuk varian internal ditulis generik — detail aslinya disimpan di dalam varian untuk dicatat ke log."
      ]
    },
    {
      type: "text",
      html: "<h3>Memetakan error ke HTTP status</h3><p>Enum error baru berguna jika punya satu tempat tunggal yang menerjemahkannya menjadi status code. Di sample project tempat itu adalah implementasi <code>IntoResponse</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Memetakan error ke HTTP status",
      lang: "rust",
      output: false,
      code: `use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::Json;

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, message) = match &self {
            AppError::NotFound(m) => (StatusCode::NOT_FOUND, m.clone()),
            AppError::Validation(_) => (StatusCode::BAD_REQUEST, "Validation failed".into()),
            AppError::BadRequest(m) => (StatusCode::BAD_REQUEST, m.clone()),
            AppError::Conflict(m) => (StatusCode::CONFLICT, m.clone()),
            AppError::Unauthorized => (StatusCode::UNAUTHORIZED, "Unauthorized".into()),
            AppError::Forbidden => (StatusCode::FORBIDDEN, "Forbidden".into()),
            AppError::Database(err) => {
                tracing::error!(error = ?err, "query gagal");
                (StatusCode::INTERNAL_SERVER_ERROR, "Internal server error".into())
            }
        };
        let body = ErrorResponse { success: false, message, errors: None };
        (status, Json(body)).into_response()
    }
}`,
      explain: [
        "Pemetaannya tetap dan mudah dihafal, sesuai kebutuhan API yang dibangun di pelajaran ini."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Varian <code>AppError</code></th><th>Status</th><th>Contoh kasus</th></tr></thead><tbody><tr><td><code>Validation</code></td><td><code>400</code></td><td>Format email salah</td></tr><tr><td><code>BadRequest</code></td><td><code>400</code></td><td>Harga produk negatif</td></tr><tr><td><code>NotFound</code></td><td><code>404</code></td><td><code>GET /api/users/999999</code></td></tr><tr><td><code>Conflict</code></td><td><code>409</code></td><td>Email sudah terdaftar</td></tr><tr><td><code>Unauthorized</code></td><td><code>401</code></td><td>Token hilang atau kedaluwarsa</td></tr><tr><td><code>Forbidden</code></td><td><code>403</code></td><td>Role <code>customer</code> membuka endpoint admin</td></tr><tr><td><code>Database</code></td><td><code>500</code></td><td>Koneksi putus — detail hanya muncul di log server</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Response error yang konsisten</h3><p>Seluruh endpoint memakai satu bentuk response error sehingga client hanya perlu menulis satu fungsi parser untuk semua skenario gagal.</p>"
    },
    {
      type: "example",
      title: "Contoh — Response error yang konsisten",
      lang: "text",
      output: false,
      code: `{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["format email tidak valid"],
    "password": ["password minimal 8 karakter"]
  }
}`,
      explain: [
        "Field <code>success</code> selalu <code>false</code>, <code>message</code> berisi ringkasan yang aman dibaca user, dan <code>errors</code> bersifat opsional — hanya muncul ketika gagal karena validasi field. Untuk error non-validasi seperti <code>404</code> atau <code>409</code>, cukup <code>message</code> saja tanpa objek <code>errors</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Kasus khusus: 409, 404, dan 400</h3><p>Tiga kasus ini adalah sumber bug status code paling sering di proyek nyata, jadi masing-masing ditangani secara eksplisit.</p>"
    },
    {
      type: "example",
      title: "Contoh — Kasus khusus: 409, 404, dan 400",
      lang: "rust",
      output: false,
      code: `// service.rs — urutan pengecekan menentukan status akhir
pub async fn register(&self, dto: CreateUserRequest) -> Result<User, AppError> {
    dto.validate().map_err(AppError::Validation)?;            // 400

    if self.repository.exists_by_email(&dto.email).await? {
        return Err(AppError::Conflict("Email sudah terdaftar".into()));  // 409
    }

    if dto.password.len() < 8 {
        return Err(AppError::BadRequest("password minimal 8 karakter".into())); // 400
    }

    self.repository.insert(dto).await
}`,
      explain: [
        "Tiga aturan yang dipakai berulang: <b>duplikat data = <code>409</code></b> (permintaan valid tetapi bertabrakan dengan data existing), <b>data tidak ada = <code>404</code></b>, dan <b>permintaan tidak memenuhi aturan = <code>400</code></b>. Harga negatif masuk kategori <code>400</code> karena nilainya tidak bisa diterima, bukan karena bentuk requestnya rusak."
      ]
    },
    {
      type: "text",
      html: "<h3>Jangan bocorkan detail internal</h3><p>Inilah bagian paling penting dari pelajaran ini. Pesan error yang berasal dari database, <code>unwrap()</code> panic, atau stack trace <b>tidak boleh sampai ke client</b> — cukup catat di log server untuk keperluan debugging.</p>"
    },
    {
      type: "example",
      title: "Contoh — Jangan bocorkan detail internal",
      lang: "text",
      output: false,
      code: `SALAH — 500 dan pesan SQL bocor ke client
{"success":false,"message":"SQLSTATE[23000]: Integrity constraint violation:
 Duplicate entry 'budi@mail.id' for key 'users.uq_users_email'"}

BENAR — 409 + pesan aman, detail tersimpan di log server
{"success":false,"message":"Email sudah terdaftar"}`,
      explain: [
        "Bocoran seperti itu memberi penyerang peta struktur database kamu (nama tabel, nama key, tipe data). Dengan pola <code>AppError::Database</code> di atas, client hanya menerima <code>500 Internal server error</code>, sedangkan <code>tracing::error!(...)</code> menyimpan detail lengkap beserta request ID di log server."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab</h3><p>Uji seluruh kategori error lewat <code>curl</code> dan amati status codenya:</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d

# 1) email tidak valid → 400 + errors per field
curl -s -i -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Budi","email":"bukan-email","password":"rahasia123"}'

# 2) email duplikat → 409
curl -s -o /dev/null -w "status=%{http_code}\n" -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Budi","email":"budi@mail.id","password":"rahasia123"}'

# 3) ID tidak ada → 404, dan tanpa token → 401
curl -s -o /dev/null -w "status=%{http_code}\n" http://localhost:8080/api/users/999999
curl -s -o /dev/null -w "status=%{http_code}\n" http://localhost:8080/api/profile`,
      explain: [
        "<b>Ekspektasi:</b> permintaan pertama membalas <code>400</code> dengan objek <code>errors</code> berisi <code>email</code>, duplikat membalas <code>409</code>, ID tak dikenal membalas <code>404</code>, dan <code>/api/profile</code> tanpa token membalas <code>401</code> — keempatnya memakai objek JSON <code>{\"success\":false,\"message\":...}</code> yang bentuknya identik."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Mengirim error internal apa adanya ke client — pesan SQL, nama tabel, dan stack trace tidak boleh keluar dari server.</li><li>Mengembalikan <code>409</code> sebagai <code>400</code> untuk data duplikat, atau <code>404</code> sebagai <code>500</code> ketika record tidak ditemukan.</li><li>Melakukan validasi hanya di frontend — request bisa dikirim langsung lewat <code>curl</code> dan melewati semua validasi JavaScript.</li><li>Memakai <code>unwrap()</code> atau <code>expect()</code> pada input user di handler, sehingga satu body yang salah membuat server panic dan terputus.</li><li>Menulis pesan error yang berbeda-beda bentuknya tiap endpoint sehingga client harus menangani banyak format sekaligus.</li><li>Menyalakan <code>RUST_BACKTRACE</code> dan menampilkannya di halaman error produksi — log disimpan di server, bukan dikirim ke pengunjung.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tuliskan aturan validasi untuk <code>CreateProductRequest</code> (name, price, stock, category_id) dalam bentuk atribut <code>validator</code>.</li><li>Gambarkan perbedaan status <code>400</code>, <code>409</code>, dan <code>404</code> dengan satu contoh request masing-masing pada endpoint <code>/api/products</code>.</li><li>Modifikasi <code>IntoResponse</code> untuk <code>AppError::Forbidden</code> agar membalas <code>403</code> dengan pesan \"Akses ditolak\".</li><li>Jelaskan kenapa pesan <code>SQLSTATE[23000]</code> tidak boleh sampai ke client dan di mana seharusnya pesan itu dicatat.</li><li>Buat fungsi domain murni <code>fn is_valid_price(price: i64) -&gt; bool</code> lalu hubungkan hasilnya dengan <code>AppError::BadRequest</code>.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Validasi</b>",
          "Pemeriksaan bahwa request memenuhi aturan sebelum diproses."
        ],
        [
          "<b>Boundary</b>",
          "Batas terluar aplikasi tempat data asing masuk (handler/extractor)."
        ],
        [
          "<b><code>thiserror</code></b>",
          "Crate untuk mendefinisikan enum error dengan <code>Display</code> dan <code>From</code> otomatis."
        ],
        [
          "<b><code>AppError</code></b>",
          "Satu tipe error tunggal yang dipakai seluruh layer aplikasi."
        ],
        [
          "<b>Conflict (409)</b>",
          "Status untuk request valid yang bentrok dengan data yang sudah ada."
        ],
        [
          "<b>Error response konsisten</b>",
          "Bentuk JSON error yang sama di seluruh endpoint."
        ]
      ]
    }
  ],
  recap: [
    "<b>Validasi di boundary</b>: data yang lolos handler dijamin bentuknya benar untuk service dan database.",
    "<code>validator</code> menangani aturan deklaratif (wajib, panjang, email, rentang) lewat derive; aturan kompleks cukup <code>if</code> manual.",
    "Semua fungsi yang bisa gagal mengembalikan <code>Result&lt;T, AppError&gt;</code>; <code>thiserror</code> menulis <code>Display</code> dan <code>From</code> untuk enum error.",
    "Pemetaan status: <code>400</code> validasi/bad request, <code>401</code> unauthorized, <code>403</code> forbidden, <code>404</code> not found, <code>409</code> conflict, <code>500</code> internal.",
    "Response error selalu berbentuk <code>{\"success\":false,\"message\":...,\"errors\":{...}}</code>.",
    "Detail SQL, stack trace, dan credential hanya dicatat ke log server lewat <code>tracing</code>, tidak pernah dikirim ke client."
  ]
});
