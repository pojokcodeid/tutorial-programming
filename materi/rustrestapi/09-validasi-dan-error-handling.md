# Pelajaran 9 — Validasi Request & Error Handling

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 7 (CRUD REST API) dan Pelajaran 8 (arsitektur modular), paham `Result<T, E>` dasar

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Memvalidasi request di boundary: field wajib, panjang string, format email, rentang angka, dan enum.
- Memakai crate `validator` maupun validasi manual untuk aturan sederhana.
- Menerapkan `Result<T, E>` yang konsisten di seluruh handler dan service.
- Mendefinisikan tipe error aplikasi dengan `thiserror` dan memetakannya ke HTTP status.
- Membuat response error yang konsisten berbentuk `{ "success": false, "message": ..., "errors": {...} }`.
- Membedakan validation, not found, conflict, unauthorized, forbidden, dan internal error tanpa membocorkan detail internal.

---

## Validasi di boundary request

Request yang masuk adalah data asing: bentuknya bisa saja bukan JSON yang kamu harapkan, angkanya bisa negatif, dan string-nya bisa setengah megabyte. Karena itu validasi harus dilakukan **di boundary** — begitu request melewati handler, data yang diteruskan ke service sudah dipastikan bentuknya benar.

Aturan validasi yang dipakai sample project bisa dibaca sebagai kontrak kecil untuk tiap field.

| Aturan | Contoh kasus | Status |
|--------|--------------|--------|
| Field wajib ada | `name` tidak dikirim | `400` |
| Panjang string | `name` lebih dari 100 karakter | `400` |
| Format email | `"email":"bukan-email"` | `400` |
| Rentang angka | `price` negatif atau `stock` di bawah 0 | `400` |
| Nilai enum | `status` selain `pending`/`paid`/`shipped`/`cancelled` | `400` |
| Panjang password | kurang dari 8 karakter | `400` |

Tujuan utama validasi bukan sekadar menolak data jelek, melainkan **menjaga service dan database tetap bekerja dengan data yang sudah terjamin**, sehingga logika bisnis tidak perlu bersiap menghadapi nilai-nilai aneh.

---

## Validasi dengan crate `validator`

Untuk aturan deklaratif, crate `validator` menghemat banyak kode: cukup tambahkan derive dan atribut pada field DTO. Alih-alih menulis puluhan blok `if` untuk setiap field, kamu cukup mendeskripsikan batasannya sekali di tipe DTO. Setelah itu fungsi `validate()` menghasilkan daftar error yang siap dikirim ke client.

```toml
[dependencies]
axum = "0.8"
serde = { version = "1", features = ["derive"] }
thiserror = "2"
validator = { version = "0.19", features = ["derive"] }
```

Empat dependency inti di atas sudah menopang hampir seluruh kebutuhan pelajaran ini: `axum` untuk HTTP, `serde` untuk kontrak JSON, `thiserror` untuk tipe error, dan `validator` untuk aturan field.

```rust
use validator::Validate;

#[derive(serde::Deserialize, Validate)]
pub struct CreateUserRequest {
    #[validate(length(min = 1, max = 100, message = "name harus 1-100 karakter"))]
    pub name: String,

    #[validate(email(message = "format email tidak valid"))]
    pub email: String,

    #[validate(length(min = 8, message = "password minimal 8 karakter"))]
    pub password: String,
}
```

Hasil pemanggilan `payload.validate()` adalah `ValidationErrors` yang sudah berisi daftar per field — persis bentuk yang akan dikirim ke client pada response `errors` nanti, jadi kamu tidak perlu menyusun pesan error dua kali.

```rust
pub async fn create_user(
    State(state): State<AppState>,
    Json(payload): Json<CreateUserRequest>,
) -> Result<(StatusCode, Json<ApiResponse<UserResponse>>), AppError> {
    payload.validate().map_err(AppError::Validation)?;

    let user = state.users.create(payload).await?;
    Ok((StatusCode::CREATED, Json(ApiResponse::success(user))))
}
```

Satu baris `payload.validate().map_err(AppError::Validation)?` mengubah kegagalan validasi menjadi `400` otomatis, sementara sisa handler tetap bersih dari percabangan `if` yang berulang. Untuk aturan yang tidak bisa dideklarasikan seperti atribut — misalnya cek harga tidak negatif — cukup `if` biasa di service.

---

## `Result<T, E>` di handler dan service

Konsistensi error dimulai dari tanda: **setiap fungsi yang bisa gagal harus mengembalikan `Result`**. Tidak ada pengecualian, tidak ada `unwrap()` yang dibiarkan begitu saja.

```rust
// service.rs — aturan bisnis, tanpa tahu soal HTTP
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
}
```

Service selalu mengembalikan `Result<T, AppError>` dan tidak pernah memanggil `StatusCode` sekali pun — di sanalah letak keuntungan memisahkan layer: aturan bisnis bisa diuji tanpa server HTTP.

---

## Mendefinisikan `AppError` dengan thiserror

Alih-alih mengirim `String` ke mana-mana, seluruh error aplikasi dikumpulkan dalam satu enum. Crate `thiserror` menulis `Display` dan `From` untukmu sehingga enum ini bisa dipakai dengan `?` di mana saja.

```rust
use thiserror::Error;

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
}
```

Atribut `#[from]` pada varian `Database` membuat `?` otomatis mengubah `sqlx::Error` menjadi `AppError::Database`, sehingga tidak ada lagi `map_err` berulang di setiap baris query. Perhatikan bahwa pesan `Display` untuk varian internal ditulis generik — detail aslinya disimpan di dalam varian untuk dicatat ke log.

---

## Memetakan error ke HTTP status

Enum error baru berguna jika punya satu tempat tunggal yang menerjemahkannya menjadi status code. Di sample project tempat itu adalah implementasi `IntoResponse`.

```rust
use axum::http::StatusCode;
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
}
```

Pemetaannya tetap dan mudah dihafal, sesuai kebutuhan API yang dibangun di pelajaran ini.

| Varian `AppError` | Status | Contoh kasus |
|-------------------|--------|--------------|
| `Validation` | `400` | Format email salah |
| `BadRequest` | `400` | Harga produk negatif |
| `NotFound` | `404` | `GET /api/users/999999` |
| `Conflict` | `409` | Email sudah terdaftar |
| `Unauthorized` | `401` | Token hilang atau kedaluwarsa |
| `Forbidden` | `403` | Role `customer` membuka endpoint admin |
| `Database` | `500` | Koneksi putus — detail hanya muncul di log server |

---

## Response error yang konsisten

Seluruh endpoint memakai satu bentuk response error sehingga client hanya perlu menulis satu fungsi parser untuk semua skenario gagal.

```text
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["format email tidak valid"],
    "password": ["password minimal 8 karakter"]
  }
}
```

Field `success` selalu `false`, `message` berisi ringkasan yang aman dibaca user, dan `errors` bersifat opsional — hanya muncul ketika gagal karena validasi field. Untuk error non-validasi seperti `404` atau `409`, cukup `message` saja tanpa objek `errors`.

---

## Kasus khusus: 409, 404, dan 400

Tiga kasus ini adalah sumber bug status code paling sering di proyek nyata, jadi masing-masing ditangani secara eksplisit.

```rust
// service.rs — urutan pengecekan menentukan status akhir
pub async fn register(&self, dto: CreateUserRequest) -> Result<User, AppError> {
    dto.validate().map_err(AppError::Validation)?;            // 400

    if self.repository.exists_by_email(&dto.email).await? {
        return Err(AppError::Conflict("Email sudah terdaftar".into()));  // 409
    }

    if dto.password.len() < 8 {
        return Err(AppError::BadRequest("password minimal 8 karakter".into())); // 400
    }

    self.repository.insert(dto).await
}
```

Tiga aturan yang dipakai berulang: **duplikat data = `409`** (permintaan valid tetapi bertabrakan dengan data existing), **data tidak ada = `404`**, dan **permintaan tidak memenuhi aturan = `400`**. Harga negatif masuk kategori `400` karena nilainya tidak bisa diterima, bukan karena bentuk requestnya rusak.

---

## Jangan bocorkan detail internal

Inilah bagian paling penting dari pelajaran ini. Pesan error yang berasal dari database, `unwrap()` panic, atau stack trace **tidak boleh sampai ke client** — cukup catat di log server untuk keperluan debugging.

```text
SALAH — 500 dan pesan SQL bocor ke client
{"success":false,"message":"SQLSTATE[23000]: Integrity constraint violation:
 Duplicate entry 'budi@mail.id' for key 'users.uq_users_email'"}

BENAR — 409 + pesan aman, detail tersimpan di log server
{"success":false,"message":"Email sudah terdaftar"}
```

Bocoran seperti itu memberi penyerang peta struktur database kamu (nama tabel, nama key, tipe data). Dengan pola `AppError::Database` di atas, client hanya menerima `500 Internal server error`, sedangkan `tracing::error!(...)` menyimpan detail lengkap beserta request ID di log server.

---

## Lab

Uji seluruh kategori error lewat `curl` dan amati status codenya:

```bash
cd examples/rust-restapi-podman && podman compose up --build -d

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
curl -s -o /dev/null -w "status=%{http_code}\n" http://localhost:8080/api/profile
```

**Ekspektasi:** permintaan pertama membalas `400` dengan objek `errors` berisi `email`, duplikat membalas `409`, ID tak dikenal membalas `404`, dan `/api/profile` tanpa token membalas `401` — keempatnya memakai objek JSON `{"success":false,"message":...}` yang bentuknya identik.

---

## Kesalahan umum

- Mengirim error internal apa adanya ke client — pesan SQL, nama tabel, dan stack trace tidak boleh keluar dari server.
- Mengembalikan `409` sebagai `400` untuk data duplikat, atau `404` sebagai `500` ketika record tidak ditemukan.
- Melakukan validasi hanya di frontend — request bisa dikirim langsung lewat `curl` dan melewati semua validasi JavaScript.
- Memakai `unwrap()` atau `expect()` pada input user di handler, sehingga satu body yang salah membuat server panic dan terputus.
- Menulis pesan error yang berbeda-beda bentuknya tiap endpoint sehingga client harus menangani banyak format sekaligus.
- Menyalakan `RUST_BACKTRACE` dan menampilkannya di halaman error produksi — log disimpan di server, bukan dikirim ke pengunjung.

---

## Rangkuman

- **Validasi di boundary**: data yang lolos handler dijamin bentuknya benar untuk service dan database.
- `validator` menangani aturan deklaratif (wajib, panjang, email, rentang) lewat derive; aturan kompleks cukup `if` manual.
- Semua fungsi yang bisa gagal mengembalikan `Result<T, AppError>`; `thiserror` menulis `Display` dan `From` untuk enum error.
- Pemetaan status: `400` validasi/bad request, `401` unauthorized, `403` forbidden, `404` not found, `409` conflict, `500` internal.
- Response error selalu berbentuk `{"success":false,"message":...,"errors":{...}}`.
- Detail SQL, stack trace, dan credential hanya dicatat ke log server lewat `tracing`, tidak pernah dikirim ke client.

---

## Latihan

1. Tuliskan aturan validasi untuk `CreateProductRequest` (name, price, stock, category_id) dalam bentuk atribut `validator`.
2. Gambarkan perbedaan status `400`, `409`, dan `404` dengan satu contoh request masing-masing pada endpoint `/api/products`.
3. Modifikasi `IntoResponse` untuk `AppError::Forbidden` agar membalas `403` dengan pesan "Akses ditolak".
4. Jelaskan kenapa pesan `SQLSTATE[23000]` tidak boleh sampai ke client dan di mana seharusnya pesan itu dicatat.
5. Buat fungsi domain murni `fn is_valid_price(price: i64) -> bool` lalu hubungkan hasilnya dengan `AppError::BadRequest`.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Validasi** | Pemeriksaan bahwa request memenuhi aturan sebelum diproses. |
| **Boundary** | Batas terluar aplikasi tempat data asing masuk (handler/extractor). |
| **`thiserror`** | Crate untuk mendefinisikan enum error dengan `Display` dan `From` otomatis. |
| **`AppError`** | Satu tipe error tunggal yang dipakai seluruh layer aplikasi. |
| **Conflict (409)** | Status untuk request valid yang bentrok dengan data yang sudah ada. |
| **Error response konsisten** | Bentuk JSON error yang sama di seluruh endpoint. |

**Lanjut ke [Pelajaran 10 — Query Relasional, Pagination & Transaksi →](10-relasi-pagination-transaksi.md)**
