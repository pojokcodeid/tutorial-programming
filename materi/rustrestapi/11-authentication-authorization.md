# Pelajaran 11 — Authentication & Authorization

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 4 (DTO & Serde), Pelajaran 7 (CRUD REST API), Pelajaran 9 (Validasi & Error Handling), paham dasar JWT

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan perbedaan authentication dan authorization, termasuk kapan memakai `401` dan `403`.
- Menjalankan alur register, login, refresh, dan logout pada endpoint `/api/auth/*`.
- Hash dan verifikasi password dengan Argon2, serta menjelaskan kenapa hashing bukan enkripsi.
- Membuat dan memvalidasi JWT: signature, expiry, issuer, dan audience.
- Membuat extractor autentikasi di Axum dan mengambil identitas user dari token.
- Menerapkan role-based access control (admin vs user) dan ownership check pada resource.
- Memilih penyimpanan token yang aman dan menjaga agar password/token tidak bocor ke log.

---

## Cerita pembuka: kartu akses di gedung API

Bayangkan API-mu adalah gedung perkantoran. Lobinya terbuka untuk semua orang lewat endpoint publik seperti `/api/health`, sedangkan ruang arsip berisi data semua user hanya boleh dimasuki pegawai berkartu. Di dunia API, kartu itu adalah **token**, dan penjaga pintunya adalah lapisan kode yang membaca token pada setiap request. Pelajaran ini kita bangun sistem kartu itu dari nol: mendaftar, masuk, memperbarui kartu, sampai mencabut kartu yang hilang.

Sample project sudah menyediakan seluruh endpointnya: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, dan `POST /api/auth/logout`, plus `GET /api/profile` yang hanya boleh dibuka user sudah login serta `GET /api/users` yang khusus role `admin`.

| Langkah | Endpoint | Siapa yang boleh |
|---------|----------|------------------|
| Daftar | `POST /api/auth/register` | Publik |
| Masuk | `POST /api/auth/login` | Publik |
| Perbarui token | `POST /api/auth/refresh` | Pemilik refresh token |
| Keluar | `POST /api/auth/logout` | Sudah login |
| Profil sendiri | `GET /api/profile` | Sudah login |
| Daftar semua user | `GET /api/users` | Role `admin` |

Urutannya selalu sama: register menyimpan hash password, login memverifikasi password lalu menerbitkan token, dan endpoint terproteksi membaca token itu sebelum handler dijalankan.

---

## Authentication vs Authorization

**Authentication** menjawab "siapa kamu?", sedangkan **authorization** menjawab "kamu boleh apa?". Keduanya sering tertukar padahal urutannya tetap: identitas diperiksa dulu, baru izinnya. Di sample project, gagal authentication dibalas `401 Unauthorized`, sedangkan gagal authorization dibalas `403 Forbidden`.

| Aspek | Authentication | Authorization |
|-------|----------------|---------------|
| Pertanyaan | Siapa kamu? | Kamu boleh apa? |
| Bukti yang dibawa | Password saat login, lalu token | Role `admin`/`user` dan kepemilikan data |
| Gagal → status | `401 Unauthorized` | `403 Forbidden` |
| Contoh | Token kedaluwarsa saat `GET /api/profile` | Role `user` membuka `GET /api/users` |

Kalau kamu membalas `403` untuk token yang tidak dikirim, client jadi bingung: ia belum tentu tidak boleh, bisa saja tokennya belum ada. Simpan `401` untuk masalah identitas dan `403` untuk masalah izin.

---

## Hashing password dengan Argon2

Password tidak pernah disimpan mentah — yang disimpan adalah **hash**-nya, karena hash bersifat satu arah dan mustahil dibalik tanpa menebak password aslinya. Sample project memakai crate `argon2`, pemenang Password Hashing Competition, yang sudah menangani salt acak dan parameter cost untuk kita.

```toml
[dependencies]
argon2 = "0.5"
password-hash = { version = "0.5", features = ["rand"] }
```

Fitur `rand` pada `password-hash` dibutuhkan supaya salt bisa dibuat acak dari OS tiap kali sebuah hash dibuat, sehingga dua user dengan password sama tetap mendapat hash berbeda.

```rust
use argon2::password_hash::{
    rand_core::OsRng, PasswordHash, PasswordHasher, SaltString, Verifier,
};
use argon2::Argon2;

/// Hash password untuk disimpan ke kolom password_hash.
pub fn hash_password(plain: &str) -> argon2::password_hash::Result<String> {
    let salt = SaltString::generate(&mut OsRng);
    let hash = Argon2::default().hash_password(plain.as_bytes(), &salt)?;
    Ok(hash.to_string())
}

/// Verifikasi input login terhadap hash tersimpan — jangan pernah membandingkan string.
pub fn verify_password(plain: &str, stored: &str) -> bool {
    match PasswordHash::new(stored) {
        Ok(parsed) => Argon2::default()
            .verify_password(plain.as_bytes(), &parsed)
            .is_ok(),
        Err(_) => false,
    }
}
```

`hash_password` menghasilkan satu string yang sudah memuat algoritma, parameter, salt, dan hash, jadi kamu tidak perlu menyimpan salt di kolom terpisah. `verify_password` membaca string itu lalu menghitung ulang hash dari password masukan: cocok menghasilkan `true`, tidak cocok menghasilkan `false`.

```text
$argon2id$v=19$m=19456,t=2,p=1$b3BxdWVsbG9y$Y2hhbmdlLWluaSBtZW1vbnkgc2FtcGxlIGhhc2g
```

String hash yang sama persis tidak akan pernah muncul dua kali walaupun password sama, karena salt-nya berbeda tiap pembuatan — inilah yang membuat peretas tidak bisa memakai tabel pra-hitung (*rainbow table*).

| | Hashing (Argon2) | Enkripsi (mis. AES) |
|---|---|---|
| Arah | Satu arah | Dua arah, tetapi butuh kunci |
| Kunci | Tidak ada | Ada dan wajib disimpan aman |
| Cocok untuk | Password | Data yang harus bisa dibaca lagi |
| Bisa dibalik? | Tidak, hanya bisa ditebak | Ya, dengan kunci yang benar |

Karena itu password di-hash, bukan dienkripsi: tidak ada kunci yang bisa dicuri untuk "membuka" password user.

---

## Endpoint register dan login

Register menerima DTO `RegisterRequest`, memvalidasinya, memanggil `hash_password`, lalu menyimpan hash-nya ke tabel `users`. Email yang sudah terdaftar ditolak dengan `409 Conflict`, bukan `400`, karena datanya bentrok dengan data yang sudah ada.

```bash
curl -s -X POST http://localhost:8080/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Budi","email":"budi@example.com","password":"rahasia123"}'
```

Server membalas dengan `201 Created` dan id user yang baru dibuat; password aslinya tidak pernah dikirim balik maupun disimpan.

```text
HTTP/1.1 201 Created
{"message":"registered","user_id":2}
```

Login memanggil `verify_password` terhadap hash tersimpan, lalu menerbitkan dua token sekaligus: access token pendek untuk header tiap request dan refresh token panjang untuk memperbarui access tanpa memasukkan password lagi.

```bash
curl -s -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"budi@example.com","password":"rahasia123"}'
```

Access token di sample project berlaku 15 menit (`expires_in: 900`), sedangkan refresh token berlaku jauh lebih lama supaya client tidak perlu login ulang tiap kali access token habis.

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsImVtYWlsIjoiYnVkaUBleGFtcGxlLmNvbSIsInJvbGUiOiJ1c2VyIiwiZXhwIjoxNzY3NTg5MjAwLCJpc3MiOiJydXN0LXJlc3RhcGkiLCJhdWQiOiJydXN0LXJlc3RhcGktY2xpZW50In0.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
  "token_type": "Bearer",
  "expires_in": 900,
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsInR5cCI6InJlZnJlc2giLCJleHAiOjE3NjgyODQwMDAsImlzcyI6InJ1c3QtcmVzdGFwaSIsImF1ZCI6InJ1c3QtcmVzdGFwaS1jbGllbnQifQ.r3fRsh9tQ2wXy7uK1mP4nL6cA8bD0eF5gH7jT2vY4z"
}
```

Password salah dibalas `401 Unauthorized` dengan pesan generik "email atau password salah" — jangan pernah memberi tahu client bahwa emailnya tidak terdaftar, karena itu membuka celah *user enumeration*.

---

## Membuat dan memvalidasi JWT

JWT terdiri dari tiga bagian yang dipisah titik: header, payload (klaim), dan signature. Sample project memakai HS256, yaitu HMAC SHA-256 dengan secret bersama — server cukup menghitung ulang signature untuk memastikan token tidak diubah, tanpa perlu menyimpan state per token.

```rust
use jsonwebtoken::{decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
pub struct Claims {
    pub sub: i64,     // user id
    pub email: String,
    pub role: String, // "admin" atau "user"
    pub exp: u64,     // unix timestamp kedaluwarsa
    pub iss: String,  // "rust-restapi"
    pub aud: String,  // "rust-restapi-client"
}

pub fn issue(user_id: i64, email: &str, role: &str) -> String {
    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_secs();
    let claims = Claims {
        sub: user_id,
        email: email.to_string(),
        role: role.to_string(),
        exp: now + 900, // access token 15 menit
        iss: "rust-restapi".into(),
        aud: "rust-restapi-client".into(),
    };
    encode(
        &Header::new(Algorithm::HS256),
        &claims,
        &EncodingKey::from_secret(std::env::var("JWT_SECRET").unwrap().as_bytes()),
    )
    .expect("gagal membuat token")
}
```

`exp` wajib diisi supaya token kedaluwarsa otomatis, sedangkan `iss` (issuer) dan `aud` (audience) membuat token milik aplikasi lain tidak bisa dipakai di aplikasi ini meski algoritmanya sama.

```rust
pub fn verify(token: &str) -> Result<Claims, jsonwebtoken::errors::Error> {
    let mut validation = Validation::new(Algorithm::HS256);
    validation.set_issuer(&["rust-restapi"]);
    validation.set_audience(&["rust-restapi-client"]);
    validation.validate_exp = true;

    decode::<Claims>(
        token,
        &DecodingKey::from_secret(std::env::var("JWT_SECRET").unwrap().as_bytes()),
        &validation,
    )
    .map(|data| data.claims)
}
```

`decode` memeriksa signature dulu, baru `exp`, `iss`, dan `aud`. Kalau salah satu gagal kamu dapat error seperti `ExpiredSignature` atau `InvalidIssuer` — semuanya berarti request harus ditolak dengan `401`.

```text
header  : {"alg":"HS256","typ":"JWT"}
payload : {"sub":2,"email":"budi@example.com","role":"user","exp":1767589200,"iss":"rust-restapi","aud":"rust-restapi-client"}
```

Payload JWT hanya **ditandatangani**, bukan dienkripsi, jadi siapa pun yang memegang token bisa membacanya. Karena itu jangan pernah menaruh password, hash password, nomor kartu, atau refresh token di dalam klaim.

---

## Mengambil identitas user: extractor di Axum

Axum menyediakan trait `FromRequestParts` untuk membuat extractor kustom. Extractor ini dijalankan otomatis sebelum handler, membaca header `Authorization: Bearer ...`, memverifikasi token, lalu menyerahkan identitas user sebagai parameter handler.

```rust
use axum::extract::{FromRequestParts, Request};
use axum::http::request::Parts;

pub struct AuthUser {
    pub id: i64,
    pub email: String,
    pub role: String,
}

impl FromRequestParts<AppState> for AuthUser {
    type Rejection = (StatusCode, Json<serde_json::Value>);

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let token = parts
            .headers
            .get("authorization")
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .ok_or((
                StatusCode::UNAUTHORIZED,
                Json(serde_json::json!({"error": "token tidak ada"})),
            ))?;

        let claims = verify(token).map_err(|_| {
            (
                StatusCode::UNAUTHORIZED,
                Json(serde_json::json!({"error": "token tidak valid"})),
            )
        })?;

        Ok(AuthUser { id: claims.sub, email: claims.email, role: claims.role })
    }
}
```

Karena extractor mengembalikan `401` sendiri, handler tidak perlu lagi mengecek token — ia cukup menerima `user: AuthUser` dan langsung tahu siapa yang sedang meminta.

```rust
async fn profile(
    State(state): State<AppState>,
    user: AuthUser,
) -> (StatusCode, Json<serde_json::Value>) {
    let row = sqlx::query_as::<_, (i64, String, String)>(
        "SELECT id, email, role FROM users WHERE id = ?",
    )
    .bind(user.id)
    .fetch_one(&state.pool)
    .await
    .expect("user dari token pasti ada");

    (StatusCode::OK, Json(serde_json::json!({
        "id": row.0, "email": row.1, "role": row.2
    })))
}
```

`user.id` datang dari klaim `sub` token, jadi client tidak bisa meminta profil orang lain dengan mengganti parameter — identitasnya berasal dari token yang sudah ditandatangani server.

---

## Role-based access control & ownership check

Role-based access control (RBAC) memeriksa peran user, sedangkan ownership check memeriksa apakah resource memang miliknya. Keduanya dibutuhkan: admin boleh membuka semua data, user biasa hanya boleh membuka miliknya sendiri.

```rust
pub struct RequireAdmin(pub AuthUser);

impl FromRequestParts<AppState> for RequireAdmin {
    type Rejection = (StatusCode, Json<serde_json::Value>);

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let user = AuthUser::from_request_parts(parts, state).await?;
        if user.role != "admin" {
            return Err((
                StatusCode::FORBIDDEN,
                Json(serde_json::json!({"error": "hanya admin yang boleh"})),
            ));
        }
        Ok(RequireAdmin(user))
    }
}
```

Extractor `RequireAdmin` membungkus `AuthUser`: token diverifikasi dulu, lalu role-nya dicek. Kalau role `user` membuka `GET /api/users`, ia mendapat `403 Forbidden` beserta pesan yang jelas.

| Endpoint | Role `user` | Role `admin` |
|----------|-------------|--------------|
| `GET /api/profile` | Boleh (miliknya) | Boleh |
| `GET /api/orders` | Boleh, hanya order miliknya | Boleh, semua order |
| `GET /api/users` | `403 Forbidden` | Boleh |
| `DELETE /api/products/{id}` | `403 Forbidden` | Boleh |

Ownership check dilakukan di dalam handler karena bergantung pada data, bukan hanya pada token:

```rust
let owner: Option<(i64,)> = sqlx::query_as("SELECT user_id FROM orders WHERE id = ?")
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({"error": "gagal"}))))?;

match owner {
    None => Err((StatusCode::NOT_FOUND, Json(serde_json::json!({"error": "order tidak ada"})))),
    Some((uid,)) if uid != user.id && user.role != "admin" => {
        Err((StatusCode::FORBIDDEN, Json(serde_json::json!({"error": "bukan order kamu"}))))
    }
    _ => Ok((StatusCode::OK, Json(serde_json::json!({"id": id, "status": "lunas"})))),
}
```

Urutan pemeriksaannya penting: cari data dulu (`404` kalau tidak ada), baru bandingkan pemiliknya (`403` kalau bukan milik user dan bukan admin). Jangan pernah mengecek kepemilikan berdasarkan parameter yang dikirim client.

---

## Refresh token & pencabutan (logout)

Refresh token dipakai untuk memperoleh access token baru tanpa login ulang. Agar tidak abadi, setiap refresh harus **memutar** token: refresh token lama dicabut, refresh token baru dikeluarkan, sehingga token yang bocor hanya berguna sekali.

```rust
pub async fn refresh(
    State(state): State<AppState>,
    Json(body): Json<RefreshRequest>,
) -> Result<Json<TokenResponse>, (StatusCode, Json<serde_json::Value>)> {
    let claims = verify_refresh(&body.refresh_token).map_err(|_| {
        (StatusCode::UNAUTHORIZED, Json(serde_json::json!({"error": "refresh token tidak valid"})))
    })?;

    state.revoked.lock().unwrap().insert(body.refresh_token.clone());

    Ok(Json(TokenResponse {
        access_token: issue(claims.sub, &claims.email, &claims.role),
        refresh_token: issue_refresh(claims.sub),
        token_type: "Bearer".into(),
        expires_in: 900,
    }))
}
```

Refresh token lama masuk daftar `revoked` sebelum token baru diterbitkan, jadi penggunaan ulang token lama akan langsung ditolak. Daftar ini disimpan sebagai `Mutex<HashSet<String>>` di sample project — sederhana dan cukup untuk satu proses.

```bash
curl -s -X POST http://localhost:8080/api/auth/logout \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"refresh_token\":\"$REFRESH_TOKEN\"}"
```

Logout menyimpan refresh token yang dibawa ke daftar dicabut dan membalas `200`. Access token lama tetap berlaku sampai `exp`-nya habis — itulah mengapa access token dibuat pendek.

```text
HTTP/1.1 200 OK
{"message":"logged out","revoked":1}
```

Kalau kamu butuh pencabutan seketika (misalnya user menekan "keluar di semua perangkat"), pindahkan daftar `revoked` ke tabel MariaDB atau Redis supaya tetap terlihat setelah aplikasi di-restart.

---

## Penyimpanan token yang aman & jaga kebersihan log

Token dan password adalah rahasia yang paling sering bocor lewat kebiasaan buruk, bukan lewat algoritma canggih. Terapkan aturan berikut sejak awal.

- Simpan access token di memori client; kalau memakai cookie, gunakan flag `HttpOnly`, `Secure`, dan `SameSite`.
- Refresh token disimpan seperti password: kalau harus di database, simpan **hash**-nya, bukan token mentah.
- Ambil `JWT_SECRET` dari environment atau secret manager, jangan dari kode sumber.
- Jangan pernah mencatat header `Authorization`, body login, atau refresh token di log.
- Batasi umur access token (15 menit di sample project) agar kebocoran punya jendela waktu kecil.
- Jangan menaruh data sensitif apa pun di klaim JWT karena payload bisa dibaca semua orang.

```text
BAD : POST /api/auth/login body={"email":"budi@example.com","password":"rahasia123"} token=eyJhbGciOiJIUzI1NiJ9...
GOOD: POST /api/auth/login status=200 duration_ms=12 request_id=8f14e45f user_id=2
```

Baris `GOOD` tetap berguna untuk menelusuri masalah (siapa, kapan, berapa lama) tanpa pernah menyimpan rahasia — itulah bentuk log yang aman untuk produksi.

---

## Lab

Jalankan sample project lalu uji seluruh alur autentikasi dari register sampai mencabut token.

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health
```

Server harus menjawab `{"status":"ok"}` sebelum kamu lanjut; kalau tidak, periksa `podman compose logs` lebih dulu.

```bash
# 1. daftar user baru, lalu masuk
curl -s -X POST http://localhost:8080/api/auth/register -H 'Content-Type: application/json' \
  -d '{"name":"Budi","email":"budi@example.com","password":"rahasia123"}'
curl -s -X POST http://localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"budi@example.com","password":"rahasia123"}'
```

Simpan `access_token` dari hasil login ke variabel `ACCESS_TOKEN`, lalu pakai untuk membaca profil dan mencoba endpoint admin.

```bash
curl -s http://localhost:8080/api/profile -H "Authorization: Bearer $ACCESS_TOKEN"
curl -s http://localhost:8080/api/users -H "Authorization: Bearer $ACCESS_TOKEN"
```

Profil membuka data milik sendiri, sedangkan `GET /api/users` membalas `403` untuk role `user` dan baru membuka daftar user ketika kamu mengulang langkah dengan akun seed `admin` / `admin12345`.

```text
HTTP/1.1 200 OK
{"id":2,"email":"budi@example.com","role":"user"}

HTTP/1.1 403 Forbidden
{"error":"hanya admin yang boleh"}
```

Terakhir, uji logout lalu pakai refresh token yang sama sekali lagi — seharusnya ditolak karena sudah masuk daftar dicabut.

---

## Kesalahan umum

- Menyimpan password mentah di database — selalu hash dengan Argon2 dan verifikasi lewat `verify_password`.
- Menaruh data sensitif (password, nomor kartu, refresh token) di klaim JWT — payload hanya ditandatangani, bukan dienkripsi.
- Memakai `200` untuk gagal login atau token tidak valid — gunakan `401` untuk identitas dan `403` untuk izin.
- Lupa memvalidasi `exp`, `iss`, dan `aud` — token lama atau milik aplikasi lain bisa dipakai begitu saja.
- Mencatat header `Authorization` atau body login di log tracing.
- Menganggap JWT sebagai enkripsi — JWT tetap bisa dibaca siapa pun yang memegang token.

---

## Rangkuman

- **Authentication** = siapa kamu (`401` bila gagal); **authorization** = kamu boleh apa (`403` bila gagal).
- Password disimpan sebagai hash Argon2 yang sudah termasuk salt dan parameter cost.
- `verify_password` menghitung ulang hash dari input login, bukan membandingkan string.
- JWT HS256 divalidasi: signature → `exp` → `iss` → `aud`, lalu klaim dipakai sebagai identitas user.
- Extractor Axum (`FromRequestParts`) menjalankan verifikasi token otomatis sebelum handler.
- RBAC memeriksa role; ownership check memeriksa pemilik data — keduanya dibutuhkan bersamaan.
- Refresh token dirotasi dan didaftarkan ke daftar dicabut saat logout; secret hanya dari environment.

---

## Latihan

1. Jelaskan dengan 3 kalimat kenapa password di-hash sedangkan foto profil justru dienkripsi.
2. Tulis urutan status code yang benar untuk: token tidak dikirim, token kedaluwarsa, dan role `user` membuka `GET /api/users`.
3. Modifikasi `Claims` agar mengandung `jti` (token id) unik, lalu simpan `jti` refresh token ke daftar dicabut saat logout.
4. Buat extractor `RequireRole` yang menerima peran yang diminta dan menguji dua skenario: admin lolos, user ditolak.
5. Jalankan lab dan perhatikan isi payload JWT di [jwt.io](https://jwt.io) — sebutkan klaim apa saja yang terlihat dan kenapa itu aman.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Authentication** | Proses memverifikasi identitas pengguna. |
| **Authorization** | Proses memutuskan izin user terhadap resource. |
| **Argon2** | Algoritma hash password pemenang Password Hashing Competition. |
| **JWT** | Token berisi klaim yang ditandatangani, format header.payload.signature. |
| **Klaim (claim)** | Pasangan nama–nilai di payload JWT seperti `sub`, `exp`, `role`. |
| **RBAC** | Role-Based Access Control, pembatasan akses berdasarkan peran. |
| **Ownership check** | Pemeriksaan apakah resource memang milik user yang meminta. |
| **Refresh token** | Token panjang untuk memperoleh access token baru tanpa login ulang. |

**Lanjut ke [Pelajaran 12 — Middleware, CORS & Keamanan API →](12-middleware-cors-keamanan.md)**
