# Pelajaran 14 — Dokumentasi API dengan OpenAPI

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 11 (Authentication & Authorization), Pelajaran 12 (Middleware), memahami seluruh endpoint sample project

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan apa itu OpenAPI dan kenapa dokumentasi harus dibangun dari kode.
- Mendefinisikan skema request dan response dengan derive `ToSchema` pada crate `utoipa`.
- Mendokumentasikan endpoint, parameter, dan status code dengan atribut `utoipa::path`.
- Mendokumentasikan autentikasi JWT lewat security scheme dan modifier `SecurityAddon`.
- Menyajikan dokumentasi lewat halaman `/api-docs` dan file `/api-docs/openapi.json`.
- Menjaga dokumentasi tetap sinkron dengan implementasi lewat test otomatis.
- Menyertakan contoh request dan response untuk endpoint auth, users, products, dan orders.

---

## Cerita pembuka: kontrak yang bisa dibaca mesin

Dokumentasi API berupa README cepat basi: endpoint berubah, teksnya tidak, lalu frontend menebak-nebak bentuk request. OpenAPI membalik kebiasaan itu — kontraknya ditulis dalam JSON yang bisa dibaca mesin, sehingga halaman dokumentasi selalu mengikuti kode sumber. Di sample project, dokumentasinya dibangun langsung dari atribut di sekitar handler lewat crate `utoipa`.

Satu dokumen OpenAPI yang valid bisa diubah menjadi halaman Swagger UI interaktif, collection Postman, maupun client SDK otomatis — semuanya dari sumber yang sama tanpa menyalin teks manual.

| Manfaat | Penjelasan |
|---------|------------|
| Satu sumber kebenaran | Dokumen dibangun dari atribut di kode handler |
| Bisa diuji | Test gagal kalau endpoint baru tidak didokumentasikan |
| Ramah frontend | Bentuk request, response, dan status code jelas sejak awal |
| Bisa dibagikan | `/api-docs/openapi.json` cukup dikirim ke tim lain |

---

## Anatomi dokumen OpenAPI

OpenAPI adalah spesifikasi berformat JSON yang mendeskripsikan seluruh API: path, method, parameter, request body, response, dan skema autentikasinya. Karena strukturnya seragam, siapa pun bisa membaca satu URL untuk tahu persis bentuk request yang harus dikirim. Bagian inti dokumen terlihat seperti ini:

```json
{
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
}
```

`info` menjelaskan identitas API, `paths` mendaftarkan semua endpoint beserta method dan response-nya, dan `components` menyimpan skema yang dipakai berulang seperti `securitySchemes` untuk JWT.

---

## Skema request/response dengan ToSchema

Bagian terpenting dari dokumentasi adalah bentuk data: field apa saja yang dikirim dan diterima. Derive `ToSchema` pada struct DTO membuat utoipa menghasilkan skema JSON Schema-nya secara otomatis, termasuk deskripsi yang kamu tulis sebagai doc comment.

```rust
use utoipa::ToSchema;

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
}
```

Doc comment pada tiap field (`/// ...`) ikut menjadi deskripsi di halaman dokumentasi, sehingga frontend tidak perlu menebak apakah `user_id` berupa angka atau string.

```json
{
  "message": "registered",
  "user_id": 2
}
```

Struktur response di atas persis mengikuti `RegisterResponse`, dan itulah yang dites: kalau handler berubah bentuk tanpa mengubah struct, test dokumentasi akan menangkapnya.

---

## Mendokumentasikan endpoint dengan utoipa::path

Atribut `utoipa::path` menempel di atas handler dan menyimpan method, path, tag, request body, serta daftar status code beserta deskripsinya. Semua informasi ini menjadi satu operasi di dokumen OpenAPI.

```rust
#[utoipa::path(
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
}
```

Daftar `responses` adalah tempat kamu menjelaskan semua kemungkinan hasil, bukan hanya yang bahagia — inilah yang paling sering hilang dari dokumentasi buatan manual.

| Status | Arti untuk client |
|--------|-------------------|
| `200` | Baca `access_token` dan `refresh_token` dari body |
| `401` | Email atau password salah; jangan coba ulang tanpa ubah input |
| `429` | Tunggu jendela rate limit berlalu sebelum mencoba lagi |

Setiap endpoint yang berbeda mendapat anotasi sendiri: `GET /api/users` dengan parameter `page` dan `limit`, `POST /api/orders` dengan body berisi daftar item, dan `PATCH /api/orders/{id}/status` dengan parameter path berupa id.

---

## Dokumentasi JWT & security scheme

Endpoint yang dilindungi token harus ditandai jelas, kalau tidak tester akan berkali-kali menerima `401` dan mengira API-nya rusak. utoipa menyediakan modifier untuk mendaftarkan security scheme HTTP bearer lalu mereferensikannya di seluruh API.

```rust
use utoipa::openapi::security::{HttpAuthScheme, HttpBuilder, SecurityScheme};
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
pub struct ApiDoc;
```

`modifiers(&SecurityAddon)` memasukkan skema `bearerAuth` ke `components`, sedangkan `security(("bearerAuth" = []))` menandai bahwa seluruh endpoint butuh token kecuali ditulis khusus. Dari sini halaman Swagger UI menampilkan tombol **Authorize** untuk memasukkan token.

```json
{
  "openapi": "3.1.0",
  "info": { "title": "Rust REST API (Axum + MariaDB)", "version": "1.0.0" },
  "paths": { "/api/auth/login": { "post": { "security": [{ "bearerAuth": [] }] } } },
  "components": {
    "securitySchemes": {
      "bearerAuth": { "type": "http", "scheme": "bearer", "bearerFormat": "JWT" }
    }
  }
}
```

Endpoint publik seperti `GET /api/health` dan `POST /api/auth/login` ditulis tanpa daftar `security`, sehingga tester langsung tahu mana yang tidak butuh token.

---

## Endpoint yang wajib terdokumentasi

Sample project mewajibkan seluruh endpoint tercakup. Tabel berikut adalah daftar periksa yang dipakai saat review: setiap baris harus punya anotasi `utoipa::path` sendiri.

| Endpoint | Tag | Status khas | Autentikasi |
|----------|-----|-------------|-------------|
| `POST /api/auth/register` | auth | `201`, `409` | Publik |
| `POST /api/auth/login` | auth | `200`, `401`, `429` | Publik |
| `POST /api/auth/refresh` | auth | `200`, `401` | Refresh token |
| `POST /api/auth/logout` | auth | `200`, `401` | Bearer |
| `GET /api/users` | users | `200`, `401`, `403` | Bearer + role `admin` |
| `GET /api/products` | products | `200` | Publik |
| `POST /api/orders` | orders | `201`, `401`, `409` | Bearer |
| `GET /api/orders/{id}` | orders | `200`, `403`, `404` | Bearer + ownership |

Untuk endpoint berparameter path, tulis parameternya eksplisit bersama tipe dan apakah ia wajib:

```rust
#[utoipa::path(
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
}
```

Anotasi `params` membedakan parameter path, query, dan header — tanpanya tester tidak tahu `id` harus ditaruh di URL atau di body.

---

## Integrasi Swagger UI di sample project

Sample project menyajikan dua halaman dari satu sumber: halaman interaktif di `/api-docs` dan dokumen mentah di `/api-docs/openapi.json`. Keduanya dilayani oleh router yang sama dengan endpoint bisnismu.

```rust
use utoipa_swagger_ui::SwaggerUi;

let doc = ApiDoc::openapi();

let app = Router::new()
    .merge(api_routes())
    .merge(
        SwaggerUi::new("/api-docs/*rest")
            .url("/api-docs/openapi.json", doc),
    )
    .with_state(state);
```

`SwaggerUi::new` melayani halaman HTML-nya, sedangkan `.url(...)` menempelkan dokumen OpenAPI hasil derive `ApiDoc` sehingga isinya selalu sama dengan kode yang sedang berjalan.

```bash
curl -s http://localhost:8080/api-docs/openapi.json | python3 -m json.tool | head -20
```

Keluaran di atas membuktikan dokumen benar-benar disajikan server, bukan file statis yang lupa diperbarui.

```json
{
  "openapi": "3.1.0",
  "info": { "title": "Rust REST API (Axum + MariaDB)", "version": "1.0.0" },
  "paths": {
    "/api/auth/login": { "post": { "tags": ["auth"], "summary": "Login dan terbitkan token" } },
    "/api/users": { "get": { "tags": ["users"], "summary": "Daftar user" } },
    "/api/orders": { "post": { "tags": ["orders"], "summary": "Buat order baru" } }
  }
}
```

Karena keluarannya JSON valid, halaman Swagger UI tinggal membaca file itu untuk merender daftar endpoint, skema, dan tombol Authorize secara otomatis.

---

## Menjaga dokumentasi tetap sinkron

Dokumentasi yang berbohong lebih buruk daripada tidak ada dokumentasi. Tiga kebiasaan berikut menjaga supaya halaman `/api-docs` tidak pernah tertinggal dari kode.

- Anotasikan handler **saat menulisnya**, jangan ditunda ke "nanti" — bagian yang ditunda hampir selalu tidak pernah selesai.
- Sertakan seluruh status code yang mungkin, termasuk `401`, `403`, `404`, dan `409`.
- Tulis test yang membandingkan daftar route pada router dengan daftar `paths` pada dokumen.

```rust
#[test]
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
}
```

Test ini berjalan tanpa server dan tanpa database, tetapi cukup untuk memastikan endpoint baru yang lupa dianotasi langsung membuat `cargo test` merah.

---

## Lab: buka dokumentasi interaktif

Jalankan sample project lalu periksa dokumennya lewat terminal sebelum membukanya di browser.

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health
```

Setelah health check menjawab `{"status":"ok"}`, dokumen OpenAPI dipastikan ikut terlayani oleh server yang sama.

```bash
curl -s http://localhost:8080/api-docs/openapi.json | python3 -m json.tool > /dev/null && echo "dokumen valid"
```

Keluaran `dokumen valid` berarti JSON-nya bisa diparse; kalau kosong, periksa `podman compose logs` apakah route `/api-docs` ikut terdaftar.

```text
dokumen valid
```

Terakhir, buka `http://localhost:8080/api-docs` di browser, klik **Authorize**, tempel access token dari login (Pelajaran 11), lalu cocokkan tiga perilaku berikut dengan yang tertulis di dokumen.

| Percobaan dari halaman docs | Hasil |
|-----------------------------|-------|
| `GET /api/profile` dengan token | `200 OK` |
| `GET /api/users` tanpa token | `401 Unauthorized` |
| `GET /api/users` dengan token role `user` | `403 Forbidden` |

Tiga baris di atas adalah cara tercepat memverifikasi bahwa dokumentasi, extractor auth, dan aturan role semuanya berbicara hal yang sama.

---

## Kesalahan umum

- Menulis dokumentasi terpisah di file teks lalu melupakannya saat kode berubah — dokumen jadi bohong.
- Hanya mendokumentasikan status `200` sehingga client tidak tahu harus menangani `401` dan `409`.
- Lupa menandai endpoint terproteksi dengan security scheme — tester mengira API-nya rusak.
- Menaruh contoh response yang sudah tidak sesuai bentuk struct terkini.
- Membuat skema DTO terpisah dari DTO yang dipakai handler, sehingga dua sumber bisa berbeda.
- Tidak menulis test sinkronisasi sehingga endpoint baru lolos tanpa dokumentasi.
- Menampilkan contoh token asli di dokumentasi — pakai token contoh yang jelas palsu.

---

## Rangkuman

- OpenAPI adalah kontrak JSON berisi path, method, request, response, dan skema autentikasi.
- Crate `utoipa` membangun dokumen langsung dari atribut di sekitar handler.
- `ToSchema` pada struct DTO menghasilkan skema field lengkap dengan doc comment.
- `utoipa::path` mendokumentasikan method, tag, parameter, request body, dan status code.
- Security scheme JWT didaftarkan lewat modifier `SecurityAddon` lalu dipakai seluruh endpoint terproteksi.
- Sample project menyajikan halaman `/api-docs` dan dokumen `/api-docs/openapi.json` dari router yang sama.
- Test kecil yang memeriksa `doc.paths` menjaga dokumentasi tetap sinkron dengan implementasi.

---

## Latihan

1. Sebutkan 4 bagian wajib dokumen OpenAPI dan apa isi masing-masing.
2. Tulis anotasi `utoipa::path` untuk `POST /api/products` dengan status `201` dan `401`.
3. Jelaskan bedanya `modifiers(&SecurityAddon)` dan `security(("bearerAuth" = []))`.
4. Tambahkan test yang memastikan `/api-docs/openapi.json` mengembalikan `200` dari integration test.
5. Buka halaman `/api-docs`, lalu catat satu endpoint yang responsenya berbeda dari yang kamu duga.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **OpenAPI** | Spesifikasi standar deskripsi REST API dalam format JSON/YAML. |
| **Schema** | Deskripsi bentuk data: field, tipe, dan keterangannya. |
| **`ToSchema`** | Derive utoipa yang mengubah struct DTO jadi skema dokumentasi. |
| **`utoipa::path`** | Atribut yang mendokumentasikan satu endpoint lengkap dengan status code. |
| **Tag** | Pengelompokan endpoint di halaman docs, misalnya `auth` atau `orders`. |
| **Security scheme** | Deklarasi cara autentikasi, di sample project berupa HTTP bearer JWT. |
| **Swagger UI** | Halaman web interaktif untuk menelusuri dan mencoba API. |
| **Sinkronisasi** | Menjaga dokumen selalu sama dengan implementasi kode. |

**Lanjut ke [Pelajaran 15 — Logging, Monitoring & Observability →](15-logging-observability.md)**
