/* ============================================================
   Pelajaran Database & CRUD — Membangun CRUD REST API
   Sumber: materi/rustrestapi/07-crud-rest-api.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "crud-rest-api",
  title: "Membangun CRUD REST API",
  chapter: "Database & CRUD",
  duration: "15 menit",
  intro: [
    "Ketika client mengirim <code>GET /api/users/7</code>, request itu tidak boleh langsung \"loncat\" ke SQL. Ada rantai tanggung jawab yang jelas, dan setiap tautan di rantai itu hanya mengerjakan satu pekerjaan.",
    "Sebelum menulis kode, tetapkan dulu kontrak endpoint-nya. Kedua modul ini memakai pola yang persis sama sehingga kamu bisa membandingkannya berdampingan."
  ],
  objectives: [
    "Mengimplementasikan operasi Create, Read, Update, dan Delete pada endpoint REST.",
    "Memilih HTTP status code yang tepat: <code>200</code>, <code>201</code>, <code>204</code>, <code>400</code>, dan <code>404</code>.",
    "Menangani record yang tidak ditemukan dan mengembalikan <code>404</code> yang konsisten.",
    "Menulis response JSON dengan bentuk yang konsisten untuk sukses maupun gagal.",
    "Memisahkan handler dari query database melalui alur handler → service → repository.",
    "Menghindari duplikasi query saat modul <code>users</code> dan <code>products</code> dibangun berdampingan."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 4 (DTO &amp; Serde) dan Pelajaran 5 (koneksi MariaDB dengan SQLx)</p>"
    },
    {
      type: "text",
      html: "<h3>Anatomi satu request CRUD</h3>"
    },
    {
      type: "example",
      title: "Contoh — Anatomi satu request CRUD",
      lang: "text",
      output: false,
      code: `HTTP request
   │
   ▼
Router Axum ──► Handler (baca path/body, pilih status code)
   │
   ▼
Service (atur alur bisnis, validasi kasar, keputusan)
   │
   ▼
Repository (menyusun & menjalankan SQL lewat SQLx)
   │
   ▼
MariaDB`,
      explain: [
        "Diagram di atas adalah peta yang akan kamu ikuti di seluruh pelajaran: handler tidak menulis SQL, repository tidak memilih status code, dan service tidak tahu-menahu soal <code>Json&lt;T&gt;</code> milik Axum.",
        "Konsekuensinya, file modul <code>users</code> di sample project terbagi menjadi <code>routes.rs</code>, <code>handlers.rs</code>, <code>service.rs</code>, <code>repository.rs</code>, <code>model.rs</code>, dan <code>dto.rs</code> — masing-masing hanya menjawab satu pertanyaan."
      ]
    },
    {
      type: "text",
      html: "<h3>Kontrak endpoint users dan products</h3><table><thead><tr><th>Method</th><th>Endpoint</th><th>Aksi</th><th>Status sukses</th></tr></thead><tbody><tr><td><code>GET</code></td><td><code>/api/users</code></td><td>Daftar user</td><td><code>200</code></td></tr><tr><td><code>GET</code></td><td><code>/api/users/{id}</code></td><td>Detail satu user</td><td><code>200</code> / <code>404</code></td></tr><tr><td><code>POST</code></td><td><code>/api/users</code></td><td>Buat user baru</td><td><code>201</code></td></tr><tr><td><code>PUT</code></td><td><code>/api/users/{id}</code></td><td>Ganti seluruh field</td><td><code>200</code></td></tr><tr><td><code>PATCH</code></td><td><code>/api/users/{id}</code></td><td>Ubah sebagian field</td><td><code>200</code></td></tr><tr><td><code>DELETE</code></td><td><code>/api/users/{id}</code></td><td>Hapus user</td><td><code>204</code></td></tr><tr><td><code>GET</code></td><td><code>/api/products</code></td><td>Daftar produk</td><td><code>200</code></td></tr><tr><td><code>POST</code></td><td><code>/api/products</code></td><td>Buat produk baru</td><td><code>201</code></td></tr><tr><td><code>PUT</code> / <code>PATCH</code> / <code>DELETE</code></td><td><code>/api/products/{id}</code></td><td>Ubah / hapus produk</td><td><code>200</code> / <code>204</code></td></tr></tbody></table><p>Endpoint resource collection (<code>/api/users</code>) menerima <code>GET</code> untuk membaca dan <code>POST</code> untuk membuat, sedangkan endpoint item (<code>/api/users/{id}</code>) menerima <code>GET</code>, <code>PUT</code>, <code>PATCH</code>, dan <code>DELETE</code>. Konvensi ini membuat API bisa ditebak tanpa membuka dokumentasi.</p>"
    },
    {
      type: "text",
      html: "<h3>Memilih status code yang konsisten</h3><p>Status code adalah kontrak utama API. Client yang menulis <code>if (res.status === 201)</code> akan rusak perilakunya kalau kamu balas <code>200</code> untuk create, dan monitoring pun tidak bisa membedakan request gagal dari yang sukses.</p><table><thead><tr><th>Kondisi</th><th>Status</th><th>Body response</th></tr></thead><tbody><tr><td><code>GET</code>/<code>PUT</code>/<code>PATCH</code> berhasil</td><td><code>200</code></td><td><code>{\"success\":true,\"data\":{...}}</code></td></tr><tr><td><code>POST</code> berhasil membuat data</td><td><code>201</code></td><td><code>{\"success\":true,\"data\":{...}}</code> + header <code>Location</code></td></tr><tr><td><code>DELETE</code> berhasil</td><td><code>204</code></td><td>Kosong</td></tr><tr><td>Body tidak valid / field wajib kosong</td><td><code>400</code></td><td><code>{\"success\":false,\"message\":...}</code></td></tr><tr><td>ID tidak ada di database</td><td><code>404</code></td><td><code>{\"success\":false,\"message\":\"User not found\"}</code></td></tr><tr><td>Email sudah dipakai</td><td><code>409</code></td><td><code>{\"success\":false,\"message\":...}</code></td></tr></tbody></table><p>Aturan yang dipakai: <code>201</code> hanya untuk create yang benar-benar menghasilkan record baru, <code>204</code> untuk aksi sukses yang tidak butuh balasan, dan error tidak pernah memakai <code>200</code>.</p>"
    },
    {
      type: "text",
      html: "<h3>Routes: mendaftarkan endpoint di Axum</h3><p>Semua route modul users dikumpulkan dalam satu fungsi <code>routes()</code> sehingga <code>main.rs</code> cukup melakukan <code>nest</code> tanpa perlu tahu detail tiap handler.</p>"
    },
    {
      type: "example",
      title: "Contoh — Routes: mendaftarkan endpoint di Axum",
      lang: "rust",
      output: false,
      code: `use axum::routing::{delete, get, patch, post, put};
use axum::Router;

use crate::app::AppState;
use crate::modules::users::handlers;

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/", get(handlers::list_users).post(handlers::create_user))
        .route(
            "/{id}",
            get(handlers::get_user)
                .put(handlers::update_user)
                .patch(handlers::patch_user)
                .delete(handlers::delete_user),
        )
}`,
      explain: [
        "Satu <code>Router&lt;AppState&gt;</code> per modul lalu disatukan dengan <code>.nest(\"/api/users\", users::routes())</code> di <code>app.rs</code>, sehingga penambahan endpoint baru tidak menyentuh file lain."
      ]
    },
    {
      type: "text",
      html: "<h3>Create — POST /api/users</h3><p>Handler untuk create menerima <code>Json&lt;CreateUserRequest&gt;</code>, memanggil service, lalu membalas <code>201</code> berisi data yang baru tercipta — termasuk <code>id</code> hasil insert dari database.</p>"
    },
    {
      type: "example",
      title: "Contoh — Create — POST /api/users",
      lang: "rust",
      output: false,
      code: `use axum::{Json, StatusCode};
use axum::extract::State;
use crate::app::{ApiResponse, AppState};
use crate::errors::AppError;
use crate::modules::users::dto::CreateUserRequest;
use crate::modules::users::model::UserResponse;

pub async fn create_user(
    State(state): State<AppState>,
    Json(payload): Json<CreateUserRequest>,
) -> Result<(StatusCode, Json<ApiResponse<UserResponse>>), AppError> {
    if payload.name.trim().is_empty() {
        return Err(AppError::BadRequest("name wajib diisi".into()));
    }
    let user = state.users.create(payload).await?;
    Ok((StatusCode::CREATED, Json(ApiResponse::success(user))))
}`,
      explain: [
        "Response <code>201</code> untuk create mengembalikan seluruh field user termasuk <code>id</code> dan <code>created_at</code>, sehingga client tidak perlu langsung melakukan request <code>GET</code> ulang untuk mengetahui ID baru.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">HTTP/1.1 201 Created
Content-Type: application/json

{"success":true,"data":{"id":7,"name":"Budi","email":"budi@mail.id","role":"customer"}}</pre>`,
        "Keluaran di atas adalah bentuk respons yang diharapkan client setelah create: <code>success</code> bernilai <code>true</code> dan <code>data</code> memuat record baru lengkap dengan <code>id</code> hasil insert, sehingga client bisa langsung berpindah ke halaman detail tanpa request tambahan."
      ]
    },
    {
      type: "text",
      html: "<h3>Read — daftar dan detail</h3><p>Read punya dua bentuk: koleksi (<code>GET /api/users</code>) dan item (<code>GET /api/users/{id}</code>). Perbedaan pentingnya adalah penanganan record yang tidak ada — itu bukan error server, melainkan kondisi wajar yang statusnya <code>404</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Read — daftar dan detail",
      lang: "rust",
      output: false,
      code: `pub async fn list_users(
    State(state): State<AppState>,
) -> Result<Json<ApiResponse<Vec<UserResponse>>>, AppError> {
    let users = state.users.find_all().await?;
    Ok(Json(ApiResponse::success(users)))
}

pub async fn get_user(
    State(state): State<AppState>,
    axum::extract::Path(id): axum::extract::Path<i64>,
) -> Result<Json<ApiResponse<UserResponse>>, AppError> {
    let user = state
        .users
        .find_by_id(id)
        .await?
        .ok_or_else(|| AppError::NotFound("User".into()))?;
    Ok(Json(ApiResponse::success(user)))
}`,
      explain: [
        "Pola <code>.ok_or_else(|| AppError::NotFound(...))</code> adalah kunci <code>404</code>: repository hanya mengembalikan <code>Option&lt;User&gt;</code>, dan keputusan \"ini 404\" diambil di handler.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">HTTP/1.1 404 Not Found
Content-Type: application/json

{"success":false,"message":"User dengan id 999 tidak ditemukan"}</pre>`,
        "Dengan <code>404</code> yang konsisten, client cukup mengecek satu status code untuk menentukan apakah perlu menampilkan \"data tidak ditemukan\" atau mengulang request karena gangguan jaringan."
      ]
    },
    {
      type: "text",
      html: "<h3>Update dan Delete</h3><p><code>PUT</code> mengganti seluruh field dan mengharuskan seluruh field wajib ada, sedangkan <code>PATCH</code> hanya menerapkan field yang dikirim client. Delete sukses tidak membutuhkan body, jadi <code>204 No Content</code> adalah jawaban yang paling tepat.</p>"
    },
    {
      type: "example",
      title: "Contoh — Update dan Delete",
      lang: "rust",
      output: false,
      code: `pub async fn update_user(
    State(state): State<AppState>,
    axum::extract::Path(id): axum::extract::Path<i64>,
    Json(payload): Json<UpdateUserRequest>,
) -> Result<Json<ApiResponse<UserResponse>>, AppError> {
    let updated = state
        .users
        .update(id, payload)
        .await?
        .ok_or_else(|| AppError::NotFound("User".into()))?;
    Ok(Json(ApiResponse::success(updated)))
}

pub async fn delete_user(
    State(state): State<AppState>,
    axum::extract::Path(id): axum::extract::Path<i64>,
) -> Result<StatusCode, AppError> {
    state.users.delete(id).await?;
    Ok(StatusCode::NO_CONTENT)
}`,
      explain: [
        "Handler delete sengaja tidak mengembalikan <code>Json</code> apa pun — mengirim <code>204</code> bersama body justru melanggar spesifikasi HTTP dan membingungkan client yang mengharapkan body kosong."
      ]
    },
    {
      type: "text",
      html: "<h3>Memisahkan handler dari query database</h3><p>Query hidup di repository, bukan di handler. Dengan begitu satu fungsi query bisa dipakai ulang oleh list, detail, dan transaksi di Pelajaran 10 tanpa menyalin-nyalin string SQL.</p>"
    },
    {
      type: "example",
      title: "Contoh — Memisahkan handler dari query database",
      lang: "rust",
      output: false,
      code: `pub struct UserRepository {
    pool: sqlx::MySqlPool,
}

impl UserRepository {
    pub fn new(pool: sqlx::MySqlPool) -> Self {
        Self { pool }
    }

    pub async fn find_by_id(&self, id: i64) -> Result<Option<User>, sqlx::Error> {
        sqlx::query_as::<_, User>(
            "SELECT id, name, email, role, created_at, updated_at
             FROM users WHERE id = ?",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await
    }

    pub async fn delete(&self, id: i64) -> Result<u64, sqlx::Error> {
        let affected = sqlx::query("DELETE FROM users WHERE id = ?")
            .bind(id)
            .execute(&self.pool)
            .await?
            .rows_affected();
        Ok(affected)
    }
}`,
      explain: [
        "Perhatikan bahwa <code>find_by_id</code> mengembalikan <code>Option&lt;User&gt;</code> dan <code>delete</code> mengembalikan jumlah baris terdampak — repository hanya menceritakan <i>apa yang terjadi di database</i>, sementara keputusan status code tetap di tangan handler."
      ]
    },
    {
      type: "text",
      html: "<h3>Modul products: mengulang pola, bukan menyalin kode</h3><p>Modul <code>products</code> dibangun dengan kontrak dan struktur yang sama: <code>routes()</code> mendaftarkan endpoint, handler memanggil service, service memanggil repository. Yang berbeda hanya nama field dan query-nya.</p>"
    },
    {
      type: "example",
      title: "Contoh — Modul products: mengulang pola, bukan menyalin kode",
      lang: "rust",
      output: false,
      code: `pub async fn create_product(
    State(state): State<AppState>,
    Json(payload): Json<CreateProductRequest>,
) -> Result<(StatusCode, Json<ApiResponse<ProductResponse>>), AppError> {
    if payload.price < 0 {
        return Err(AppError::BadRequest("price tidak boleh negatif".into()));
    }
    let product = state.products.create(payload).await?;
    Ok((StatusCode::CREATED, Json(ApiResponse::success(product))))
}`,
      explain: [
        "Dua hal yang dihindari di sini: pertama, duplikasi query — daftar produk selalu memanggil <code>ProductRepository::find_all</code>, tidak ada SQL versi kedua yang ditulis tangan di handler; kedua, duplikasi logika — keputusan <code>400</code> untuk harga negatif dan <code>404</code> untuk ID hilang ditulis di tempatnya masing-masing lalu dikembalikan lewat <code>AppError</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab</h3><p>Jalankan sample project lalu sentuh seluruh siklus CRUD lewat <code>curl</code>:</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health

# Create → 201
curl -s -i -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Budi","email":"budi@mail.id","password":"rahasia123"}'

# Read → 200 (daftar) dan 404 (ID tak ada)
curl -s http://localhost:8080/api/users | head -c 400
curl -s -o /dev/null -w "status=%{http_code}\n" http://localhost:8080/api/users/999999

# Update → 200, Delete → 204
curl -s -X PUT http://localhost:8080/api/users/1 -H "Content-Type: application/json" \
  -d '{"name":"Budi Santoso","email":"budi@mail.id"}'
curl -s -o /dev/null -w "status=%{http_code}\n" -X DELETE http://localhost:8080/api/users/1`,
      explain: [
        "<b>Ekspektasi:</b> create membalas <code>201</code> dengan <code>id</code> baru, list membalas <code>200</code> berisi array user, ID <code>999999</code> membalas <code>404</code>, dan DELETE membalas <code>204</code> tanpa body sama sekali."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Mengembalikan <code>200</code> untuk semua response — client jadi tidak bisa membedakan data baru (<code>201</code>), sukses tanpa body (<code>204</code>), dan kegagalan.</li><li>Menulis string SQL langsung di dalam handler — begitu query berubah, kamu harus membuka dan mengedit banyak file.</li><li>Menganggap <code>DELETE</code> sukses selalu berarti data terhapus; jumlah baris terdampak <code>0</code> tetap harus dipetakan ke <code>404</code>.</li><li>Membalas <code>500</code> ketika record tidak ditemukan — itu <code>404</code>, karena kondisinya wajar dan bukan kegagalan server.</li><li>Menyusun response yang bentuknya berbeda-beda tiap endpoint (<code>{\"user\":...}</code> di sini, <code>{\"result\":...}</code> di sana) sehingga client harus menulis parser khusus per endpoint.</li><li>Menggabungkan <code>PUT</code> dan <code>PATCH</code> dalam satu handler tanpa kejelasan: <code>PUT</code> wajib lengkap, <code>PATCH</code> boleh sebagian.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tuliskan daftar endpoint lengkap modul <code>products</code> beserta status code suksesnya dalam bentuk tabel.</li><li>Jelaskan perbedaan <code>PUT /api/users/{id}</code> dan <code>PATCH /api/users/{id}</code> dari sisi isi body dan hasil di database.</li><li>Modifikasi handler <code>delete_user</code> agar mengembalikan <code>404</code> ketika <code>rows_affected()</code> bernilai <code>0</code>.</li><li>Gambarkan alur request <code>POST /api/products</code> dari <code>curl</code> sampai baris masuk ke tabel <code>products</code>.</li><li>Sebutkan 3 contoh duplikasi kode yang sering muncul di proyek CRUD dan bagaimana struktur repository meminimalkannya.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>CRUD</b>",
          "Create, Read, Update, Delete — empat operasi dasar pada data."
        ],
        [
          "<b>Handler</b>",
          "Fungsi Axum yang menangani satu request dan memilih status code."
        ],
        [
          "<b>Repository</b>",
          "Layer yang berisi seluruh query database untuk satu entitas."
        ],
        [
          "<b>Service</b>",
          "Layer yang menampung alur dan aturan bisnis di luar HTTP dan SQL."
        ],
        [
          "<b>Status code</b>",
          "Kode 3 digit yang menjelaskan hasil sebuah request HTTP."
        ],
        [
          "<b>Record</b>",
          "Satu baris data di dalam tabel database."
        ]
      ]
    }
  ],
  recap: [
    "Alur request yang benar: <b>router → handler → service → repository → database</b>, dengan tanggung jawab yang dipisah tegas.",
    "Endpoint collection memakai <code>GET</code>/<code>POST</code>; endpoint item memakai <code>GET</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>.",
    "Status code: <code>200</code> untuk baca/ubah, <code>201</code> untuk create, <code>204</code> untuk delete, <code>400</code> untuk input tidak valid, <code>404</code> untuk record tidak ada.",
    "Response sukses selalu berbentuk <code>{\"success\":true,\"data\":...}</code> dan response gagal <code>{\"success\":false,\"message\":...}</code>.",
    "<code>Option&lt;T&gt;</code> dari repository diubah menjadi <code>404</code> di handler lewat <code>.ok_or_else(|| AppError::NotFound(...))</code>.",
    "Query diletakkan di repository agar tidak diduplikasi dan bisa dipakai ulang oleh transaksi di pelajaran berikutnya."
  ]
});
