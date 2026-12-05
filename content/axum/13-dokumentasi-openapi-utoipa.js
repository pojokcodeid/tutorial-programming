/* ============================================================
   Pelajaran Axum — 13: Dokumentasi API OpenAPI dengan Utoipa
   (Fase 9.2: Dokumentasi OpenAPI & UI Browser)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'dokumentasi-openapi-utoipa',
  title: 'Dokumentasi API OpenAPI dengan Utoipa & Web UI',
  chapter: 'Testing & Dokumentasi API',
  duration: '15 menit',
  intro: [
    'API yang teruji tetap sulit dipakai tim frontend atau mitra jika dokumentasinya ditulis terpisah di dokumen teks dan cepat usang. Standar industri untuk kontrak REST API adalah spesifikasi <b>OpenAPI</b> (dulu dikenal sebagai Swagger) yang menghasilkan deskripsi endpoint, parameter, schema JSON, serta skema autentikasi secara otomatis.',
    'Di ekosistem Axum, crate <b>utoipa</b> menjadi pilihan utama karena menghasilkan spesifikasi OpenAPI 3.1 <b>langsung dari tipe Rust dan anotasi handler Anda</b> pada waktu kompilasi—artinya dokumentasi selalu sinkron dengan struct DTO yang sebenarnya.',
    'Pada pelajaran ini Anda mempelajari penggunaan macro <code>#[derive(ToSchema)]</code>, <code>#[derive(IntoParams)]</code>, <code>#[utoipa::path(...)]</code>, penambahan skema keamanan Bearer JWT, serta menyajikan endpoint <code>/api-docs/openapi.json</code> dan antarmuka <code>/docs</code> dari server Axum.'
  ],
  objectives: [
    'Menjelaskan struktur spesifikasi OpenAPI 3.1 (paths, components/schemas, securitySchemes)',
    'Menghasilkan schema request/response dan query params menggunakan ToSchema dan IntoParams',
    'Mendokumentasikan endpoint, status code, dan Bearer auth menggunakan #[utoipa::path] serta #[derive(OpenApi)]',
    'Menyajikan JSON spesifikasi di /api-docs/openapi.json dan halaman dokumentasi di /docs'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Bagaimana Utoipa Menjaga Dokumentasi Tetap Sinkron?</h3><p>Berbeda dari komentar YAML manual yang mudah tertinggal saat kode berubah, <code>utoipa</code> membaca langsung definisi struct Rust Anda:</p><ul><li><code>#[derive(ToSchema)]</code> pada DTO request/response mendaftarkan tipe dan contoh field ke <code>components.schemas</code>.</li><li><code>#[derive(IntoParams)]</code> pada struct query parameter mendokumentasikan parameter seperti <code>?page=1&amp;sort=price_asc</code>.</li><li><code>#[utoipa::path(...)]</code> di atas setiap handler mendeklarasikan HTTP method, path, tag, <code>request_body</code>, kemungkinan status code response (200, 201, 404, 422), serta kebutuhan token <code>security(("bearer_auth" = []))</code>.</li></ul>'
    },
    {
      type: 'example',
      title: 'Mendokumentasikan DTO dan Handler dengan utoipa',
      lang: 'rust',
      output: false,
      code: `use axum::{extract::State, http::StatusCode, Json};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

#[derive(Deserialize, IntoParams)]
pub struct ProductListQuery {
    pub page: Option<u64>,
    pub per_page: Option<u64>,
    pub search: Option<String>,
}

#[derive(Deserialize, ToSchema)]
pub struct CreateCategoryRequest {
    pub name: String,
    pub slug: String,
}

#[derive(Serialize, ToSchema)]
pub struct CategoryResponse {
    pub id: u64,
    pub name: String,
    pub slug: String,
}

#[utoipa::path(
    post,
    path = "/api/v1/categories",
    tag = "Products",
    security(("bearer_auth" = [])),
    request_body = CreateCategoryRequest,
    responses(
        (status = 201, description = "Kategori dibuat", body = CategoryResponse),
        (status = 403, description = "Khusus admin", body = ErrorResponse),
        (status = 422, description = "Validasi gagal", body = ErrorResponse)
    )
)]
pub async fn create_category(
    State(state): State<AppState>,
    Json(req): Json<CreateCategoryRequest>,
) -> Result<(StatusCode, Json<CategoryResponse>), AppError> {
    // ...
    # unimplemented!()
}`,
      explain: [
        'Menyebutkan <code>security(("bearer_auth" = []))</code> menandai endpoint di spesifikasi OpenAPI sebagai endpoint terproteksi JWT Bearer.',
        'Dengan <code>utoipa</code> fitur <code>["axum_extras", "chrono", "decimal"]</code>, tipe seperti <code>DateTime&lt;Utc&gt;</code> dan <code>Decimal</code> otomatis dikenali oleh schema generator.'
      ]
    },
    {
      type: 'example',
      title: 'Merakit #[derive(OpenApi)], Bearer Security Addon & Route /docs',
      lang: 'rust',
      output: false,
      code: `use utoipa::{
    openapi::security::{HttpAuthScheme, HttpBuilder, SecurityScheme},
    Modify, OpenApi,
};

struct BearerSecurityAddon;

impl Modify for BearerSecurityAddon {
    fn modify(&self, openapi: &mut utoipa::openapi::OpenApi) {
        let components = openapi.components.get_or_insert_with(Default::default);
        components.add_security_scheme(
            "bearer_auth",
            SecurityScheme::Http(
                HttpBuilder::new()
                    .scheme(HttpAuthScheme::Bearer)
                    .bearer_format("JWT")
                    .build(),
            ),
        );
    }
}

#[derive(OpenApi)]
#[openapi(
    info(title = "Axum Company API", version = "1.0.0"),
    paths(
        crate::handlers::health::health,
        crate::handlers::auth::login,
        crate::handlers::product::list_products,
    ),
    components(schemas(CategoryResponse, CreateCategoryRequest, ErrorResponse)),
    modifiers(&BearerSecurityAddon)
)]
pub struct ApiDoc;

// Daftarkan di Router:
// .route("/api-docs/openapi.json", get(|| async { Json(ApiDoc::openapi()) }))
// .route("/docs", get(docs_ui))`,
      explain: [
        '<code>ApiDoc::openapi()</code> membangun seluruh struktur JSON OpenAPI saat runtime dengan biaya sangat kecil dan tanpa file eksternal.',
        'Anda juga bisa memasang crate pendamping seperti <code>utoipa-swagger-ui</code> atau <code>utoipa-scalar</code>, atau menyajikan halaman HTML ringan di <code>/docs</code> yang membaca <code>/api-docs/openapi.json</code> secara lokal (bekerja bahkan tanpa akses internet!).'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Pratinjau Kontrak OpenAPI (/api-docs/openapi.json)',
      lang: 'html',
      hint: 'Pilih endpoint untuk melihat cuplikan spesifikasi OpenAPI 3.1 yang dihasilkan oleh utoipa.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  select { width: 100%; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 10px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="card">
    <b>Pilih Path OpenAPI</b>
    <select id="ep">
      <option value="login">POST /api/v1/auth/login</option>
      <option value="products">GET /api/v1/products</option>
      <option value="users">GET /api/v1/users (Bearer Auth)</option>
    </select>
    <pre id="out"></pre>
  </div>
  <script>
    var specs = {
      login: {
        summary: 'Login user dan terbitkan access + refresh token',
        requestBody: { required: true, schema: '#/components/schemas/LoginRequest' },
        responses: { '200': 'Login berhasil', '401': 'Kredensial salah' }
      },
      products: {
        summary: 'Daftar produk dengan pagination, filter & sort',
        parameters: ['page (query)', 'per_page (query)', 'search (query)', 'category_id (query)', 'sort (query)'],
        responses: { '200': 'PaginatedResponse<ProductResponse>' }
      },
      users: {
        summary: 'Daftar user (khusus admin)',
        security: [{ bearer_auth: [] }],
        responses: { '200': 'PaginatedResponse<UserResponse>', '403': 'Khusus admin' }
      }
    };
    function show() {
      document.getElementById('out').textContent = JSON.stringify(specs[ep.value], null, 2);
    }
    ep.onchange = show;
    show();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Integration Test untuk Menjamin Kelengkapan OpenAPI',
      text: '<p>Di <code>examples/axum-podman/tests/api_tests.rs</code>, terdapat test yang memanggil <code>GET /api-docs/openapi.json</code> dan memastikan path penting serta skema <code>bearer_auth</code> benar-benar tercantum. Jika ada developer lupa mendaftarkan path ke <code>ApiDoc</code>, test langsung memberi tahu.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Lupa Mendaftarkan Schema Generic di components(schemas(...))',
      text: '<p>Saat memakai tipe wrapper generic seperti <code>ApiResponse&lt;ProductResponse&gt;</code> di <code>#[utoipa::path]</code>, pastikan bentuk konkretnya juga dicantumkan pada daftar <code>components(schemas(...))</code> di <code>#[derive(OpenApi)]</code> agar referensi <code>$ref</code> OpenAPI tidak putus.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['OpenAPI', 'Standar spesifikasi mesin-terbaca (JSON/YAML) untuk mendeskripsikan kontrak endpoint REST API.'],
        ['utoipa', 'Crate Rust untuk menghasilkan dokumentasi OpenAPI langsung dari macro dan tipe struct/handler Axum.'],
        ['ToSchema', 'Derive macro utoipa untuk mendaftarkan struct DTO ke bagian components.schemas OpenAPI.'],
        ['IntoParams', 'Derive macro utoipa untuk mendokumentasikan parameter query string atau path.'],
        ['SecurityScheme', 'Definisi skema autentikasi (misalnya Bearer JWT) di dalam spesifikasi OpenAPI.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pastikan server <code>examples/axum-podman</code> berjalan lewat Podman (<code>podman compose up -d</code>) lalu buka <code>http://localhost:8080/docs</code> di browser.</li><li>Akses juga spesifikasi mentahnya: <code>curl -s http://localhost:8080/api-docs/openapi.json | head -n 40</code>.</li><li>Buka file <code>examples/axum-podman/src/docs.rs</code> dan amati bagaimana <code>BearerSecurityAddon</code> menambahkan skema JWT ke OpenAPI.</li><li><b>Checkpoint:</b> Anda mampu menghasilkan dan menyajikan dokumentasi OpenAPI interaktif yang selalu sinkron dengan kode Axum.</li></ol>'
    }
  ],
  recap: [
    'utoipa menghasilkan spesifikasi OpenAPI 3.1 langsung dari struct Rust dan anotasi #[utoipa::path] tanpa YAML manual.',
    'Gunakan ToSchema untuk DTO body/response, IntoParams untuk query, dan SecurityScheme untuk skema Bearer JWT.',
    'Sajikan JSON spesifikasi di /api-docs/openapi.json dan antarmuka browser di /docs.',
    'Tambahkan integration test pada /api-docs/openapi.json untuk memastikan dokumentasi selalu valid.'
  ]
});
