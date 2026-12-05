# Pelajaran 7 — Membangun CRUD REST API

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 4 (DTO & Serde) dan Pelajaran 5 (koneksi MariaDB dengan SQLx)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Mengimplementasikan operasi Create, Read, Update, dan Delete pada endpoint REST.
- Memilih HTTP status code yang tepat: `200`, `201`, `204`, `400`, dan `404`.
- Menangani record yang tidak ditemukan dan mengembalikan `404` yang konsisten.
- Menulis response JSON dengan bentuk yang konsisten untuk sukses maupun gagal.
- Memisahkan handler dari query database melalui alur handler → service → repository.
- Menghindari duplikasi query saat modul `users` dan `products` dibangun berdampingan.

---

## Anatomi satu request CRUD

Ketika client mengirim `GET /api/users/7`, request itu tidak boleh langsung "loncat" ke SQL. Ada rantai tanggung jawab yang jelas, dan setiap tautan di rantai itu hanya mengerjakan satu pekerjaan.

```text
HTTP request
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
MariaDB
```

Diagram di atas adalah peta yang akan kamu ikuti di seluruh pelajaran: handler tidak menulis SQL, repository tidak memilih status code, dan service tidak tahu-menahu soal `Json<T>` milik Axum.

Konsekuensinya, file modul `users` di sample project terbagi menjadi `routes.rs`, `handlers.rs`, `service.rs`, `repository.rs`, `model.rs`, dan `dto.rs` — masing-masing hanya menjawab satu pertanyaan.

---

## Kontrak endpoint users dan products

Sebelum menulis kode, tetapkan dulu kontrak endpoint-nya. Kedua modul ini memakai pola yang persis sama sehingga kamu bisa membandingkannya berdampingan.

| Method | Endpoint | Aksi | Status sukses |
|--------|----------|------|---------------|
| `GET` | `/api/users` | Daftar user | `200` |
| `GET` | `/api/users/{id}` | Detail satu user | `200` / `404` |
| `POST` | `/api/users` | Buat user baru | `201` |
| `PUT` | `/api/users/{id}` | Ganti seluruh field | `200` |
| `PATCH` | `/api/users/{id}` | Ubah sebagian field | `200` |
| `DELETE` | `/api/users/{id}` | Hapus user | `204` |
| `GET` | `/api/products` | Daftar produk | `200` |
| `POST` | `/api/products` | Buat produk baru | `201` |
| `PUT` / `PATCH` / `DELETE` | `/api/products/{id}` | Ubah / hapus produk | `200` / `204` |

Endpoint resource collection (`/api/users`) menerima `GET` untuk membaca dan `POST` untuk membuat, sedangkan endpoint item (`/api/users/{id}`) menerima `GET`, `PUT`, `PATCH`, dan `DELETE`. Konvensi ini membuat API bisa ditebak tanpa membuka dokumentasi.

---

## Memilih status code yang konsisten

Status code adalah kontrak utama API. Client yang menulis `if (res.status === 201)` akan rusak perilakunya kalau kamu balas `200` untuk create, dan monitoring pun tidak bisa membedakan request gagal dari yang sukses.

| Kondisi | Status | Body response |
|---------|--------|---------------|
| `GET`/`PUT`/`PATCH` berhasil | `200` | `{"success":true,"data":{...}}` |
| `POST` berhasil membuat data | `201` | `{"success":true,"data":{...}}` + header `Location` |
| `DELETE` berhasil | `204` | Kosong |
| Body tidak valid / field wajib kosong | `400` | `{"success":false,"message":...}` |
| ID tidak ada di database | `404` | `{"success":false,"message":"User not found"}` |
| Email sudah dipakai | `409` | `{"success":false,"message":...}` |

Aturan yang dipakai: `201` hanya untuk create yang benar-benar menghasilkan record baru, `204` untuk aksi sukses yang tidak butuh balasan, dan error tidak pernah memakai `200`.

---

## Routes: mendaftarkan endpoint di Axum

Semua route modul users dikumpulkan dalam satu fungsi `routes()` sehingga `main.rs` cukup melakukan `nest` tanpa perlu tahu detail tiap handler.

```rust
use axum::routing::{delete, get, patch, post, put};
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
}
```

Satu `Router<AppState>` per modul lalu disatukan dengan `.nest("/api/users", users::routes())` di `app.rs`, sehingga penambahan endpoint baru tidak menyentuh file lain.

---

## Create — POST /api/users

Handler untuk create menerima `Json<CreateUserRequest>`, memanggil service, lalu membalas `201` berisi data yang baru tercipta — termasuk `id` hasil insert dari database.

```rust
use axum::{Json, StatusCode};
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
}
```

Response `201` untuk create mengembalikan seluruh field user termasuk `id` dan `created_at`, sehingga client tidak perlu langsung melakukan request `GET` ulang untuk mengetahui ID baru.

```text
HTTP/1.1 201 Created
Content-Type: application/json

{"success":true,"data":{"id":7,"name":"Budi","email":"budi@mail.id","role":"customer"}}
```

Keluaran di atas adalah bentuk respons yang diharapkan client setelah create: `success` bernilai `true` dan `data` memuat record baru lengkap dengan `id` hasil insert, sehingga client bisa langsung berpindah ke halaman detail tanpa request tambahan.

---

## Read — daftar dan detail

Read punya dua bentuk: koleksi (`GET /api/users`) dan item (`GET /api/users/{id}`). Perbedaan pentingnya adalah penanganan record yang tidak ada — itu bukan error server, melainkan kondisi wajar yang statusnya `404`.

```rust
pub async fn list_users(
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
}
```

Pola `.ok_or_else(|| AppError::NotFound(...))` adalah kunci `404`: repository hanya mengembalikan `Option<User>`, dan keputusan "ini 404" diambil di handler.

```text
HTTP/1.1 404 Not Found
Content-Type: application/json

{"success":false,"message":"User dengan id 999 tidak ditemukan"}
```

Dengan `404` yang konsisten, client cukup mengecek satu status code untuk menentukan apakah perlu menampilkan "data tidak ditemukan" atau mengulang request karena gangguan jaringan.

---

## Update dan Delete

`PUT` mengganti seluruh field dan mengharuskan seluruh field wajib ada, sedangkan `PATCH` hanya menerapkan field yang dikirim client. Delete sukses tidak membutuhkan body, jadi `204 No Content` adalah jawaban yang paling tepat.

```rust
pub async fn update_user(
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
}
```

Handler delete sengaja tidak mengembalikan `Json` apa pun — mengirim `204` bersama body justru melanggar spesifikasi HTTP dan membingungkan client yang mengharapkan body kosong.

---

## Memisahkan handler dari query database

Query hidup di repository, bukan di handler. Dengan begitu satu fungsi query bisa dipakai ulang oleh list, detail, dan transaksi di Pelajaran 10 tanpa menyalin-nyalin string SQL.

```rust
pub struct UserRepository {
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
}
```

Perhatikan bahwa `find_by_id` mengembalikan `Option<User>` dan `delete` mengembalikan jumlah baris terdampak — repository hanya menceritakan *apa yang terjadi di database*, sementara keputusan status code tetap di tangan handler.

---

## Modul products: mengulang pola, bukan menyalin kode

Modul `products` dibangun dengan kontrak dan struktur yang sama: `routes()` mendaftarkan endpoint, handler memanggil service, service memanggil repository. Yang berbeda hanya nama field dan query-nya.

```rust
pub async fn create_product(
    State(state): State<AppState>,
    Json(payload): Json<CreateProductRequest>,
) -> Result<(StatusCode, Json<ApiResponse<ProductResponse>>), AppError> {
    if payload.price < 0 {
        return Err(AppError::BadRequest("price tidak boleh negatif".into()));
    }
    let product = state.products.create(payload).await?;
    Ok((StatusCode::CREATED, Json(ApiResponse::success(product))))
}
```

Dua hal yang dihindari di sini: pertama, duplikasi query — daftar produk selalu memanggil `ProductRepository::find_all`, tidak ada SQL versi kedua yang ditulis tangan di handler; kedua, duplikasi logika — keputusan `400` untuk harga negatif dan `404` untuk ID hilang ditulis di tempatnya masing-masing lalu dikembalikan lewat `AppError`.

---

## Lab

Jalankan sample project lalu sentuh seluruh siklus CRUD lewat `curl`:

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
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
curl -s -o /dev/null -w "status=%{http_code}\n" -X DELETE http://localhost:8080/api/users/1
```

**Ekspektasi:** create membalas `201` dengan `id` baru, list membalas `200` berisi array user, ID `999999` membalas `404`, dan DELETE membalas `204` tanpa body sama sekali.

---

## Kesalahan umum

- Mengembalikan `200` untuk semua response — client jadi tidak bisa membedakan data baru (`201`), sukses tanpa body (`204`), dan kegagalan.
- Menulis string SQL langsung di dalam handler — begitu query berubah, kamu harus membuka dan mengedit banyak file.
- Menganggap `DELETE` sukses selalu berarti data terhapus; jumlah baris terdampak `0` tetap harus dipetakan ke `404`.
- Membalas `500` ketika record tidak ditemukan — itu `404`, karena kondisinya wajar dan bukan kegagalan server.
- Menyusun response yang bentuknya berbeda-beda tiap endpoint (`{"user":...}` di sini, `{"result":...}` di sana) sehingga client harus menulis parser khusus per endpoint.
- Menggabungkan `PUT` dan `PATCH` dalam satu handler tanpa kejelasan: `PUT` wajib lengkap, `PATCH` boleh sebagian.

---

## Rangkuman

- Alur request yang benar: **router → handler → service → repository → database**, dengan tanggung jawab yang dipisah tegas.
- Endpoint collection memakai `GET`/`POST`; endpoint item memakai `GET`, `PUT`, `PATCH`, `DELETE`.
- Status code: `200` untuk baca/ubah, `201` untuk create, `204` untuk delete, `400` untuk input tidak valid, `404` untuk record tidak ada.
- Response sukses selalu berbentuk `{"success":true,"data":...}` dan response gagal `{"success":false,"message":...}`.
- `Option<T>` dari repository diubah menjadi `404` di handler lewat `.ok_or_else(|| AppError::NotFound(...))`.
- Query diletakkan di repository agar tidak diduplikasi dan bisa dipakai ulang oleh transaksi di pelajaran berikutnya.

---

## Latihan

1. Tuliskan daftar endpoint lengkap modul `products` beserta status code suksesnya dalam bentuk tabel.
2. Jelaskan perbedaan `PUT /api/users/{id}` dan `PATCH /api/users/{id}` dari sisi isi body dan hasil di database.
3. Modifikasi handler `delete_user` agar mengembalikan `404` ketika `rows_affected()` bernilai `0`.
4. Gambarkan alur request `POST /api/products` dari `curl` sampai baris masuk ke tabel `products`.
5. Sebutkan 3 contoh duplikasi kode yang sering muncul di proyek CRUD dan bagaimana struktur repository meminimalkannya.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **CRUD** | Create, Read, Update, Delete — empat operasi dasar pada data. |
| **Handler** | Fungsi Axum yang menangani satu request dan memilih status code. |
| **Repository** | Layer yang berisi seluruh query database untuk satu entitas. |
| **Service** | Layer yang menampung alur dan aturan bisnis di luar HTTP dan SQL. |
| **Status code** | Kode 3 digit yang menjelaskan hasil sebuah request HTTP. |
| **Record** | Satu baris data di dalam tabel database. |

**Lanjut ke [Pelajaran 8 — Arsitektur & Modularisasi Proyek →](08-arsitektur-modular.md)**
