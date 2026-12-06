/* ============================================================
   Pelajaran Auth & Keamanan API — Authentication & Authorization
   Sumber: materi/rustrestapi/11-authentication-authorization.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "authentication-authorization",
  title: "Authentication & Authorization",
  chapter: "Auth & Keamanan API",
  duration: "15 menit",
  intro: [
    "Bayangkan API-mu adalah gedung perkantoran. Lobinya terbuka untuk semua orang lewat endpoint publik seperti <code>/api/health</code>, sedangkan ruang arsip berisi data semua user hanya boleh dimasuki pegawai berkartu. Di dunia API, kartu itu adalah <b>token</b>, dan penjaga pintunya adalah lapisan kode yang membaca token pada setiap request. Pelajaran ini kita bangun sistem kartu itu dari nol: mendaftar, masuk, memperbarui kartu, sampai mencabut kartu yang hilang.",
    "<b>Authentication</b> menjawab \"siapa kamu?\", sedangkan <b>authorization</b> menjawab \"kamu boleh apa?\". Keduanya sering tertukar padahal urutannya tetap: identitas diperiksa dulu, baru izinnya. Di sample project, gagal authentication dibalas <code>401 Unauthorized</code>, sedangkan gagal authorization dibalas <code>403 Forbidden</code>."
  ],
  objectives: [
    "Menjelaskan perbedaan authentication dan authorization, termasuk kapan memakai <code>401</code> dan <code>403</code>.",
    "Menjalankan alur register, login, refresh, dan logout pada endpoint <code>/api/auth/*</code>.",
    "Hash dan verifikasi password dengan Argon2, serta menjelaskan kenapa hashing bukan enkripsi.",
    "Membuat dan memvalidasi JWT: signature, expiry, issuer, dan audience.",
    "Membuat extractor autentikasi di Axum dan mengambil identitas user dari token.",
    "Menerapkan role-based access control (admin vs user) dan ownership check pada resource.",
    "Memilih penyimpanan token yang aman dan menjaga agar password/token tidak bocor ke log."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 4 (DTO &amp; Serde), Pelajaran 7 (CRUD REST API), Pelajaran 9 (Validasi &amp; Error Handling), paham dasar JWT</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: kartu akses di gedung API</h3><p>Sample project sudah menyediakan seluruh endpointnya: <code>POST /api/auth/register</code>, <code>POST /api/auth/login</code>, <code>POST /api/auth/refresh</code>, dan <code>POST /api/auth/logout</code>, plus <code>GET /api/profile</code> yang hanya boleh dibuka user sudah login serta <code>GET /api/users</code> yang khusus role <code>admin</code>.</p><table><thead><tr><th>Langkah</th><th>Endpoint</th><th>Siapa yang boleh</th></tr></thead><tbody><tr><td>Daftar</td><td><code>POST /api/auth/register</code></td><td>Publik</td></tr><tr><td>Masuk</td><td><code>POST /api/auth/login</code></td><td>Publik</td></tr><tr><td>Perbarui token</td><td><code>POST /api/auth/refresh</code></td><td>Pemilik refresh token</td></tr><tr><td>Keluar</td><td><code>POST /api/auth/logout</code></td><td>Sudah login</td></tr><tr><td>Profil sendiri</td><td><code>GET /api/profile</code></td><td>Sudah login</td></tr><tr><td>Daftar semua user</td><td><code>GET /api/users</code></td><td>Role <code>admin</code></td></tr></tbody></table><p>Urutannya selalu sama: register menyimpan hash password, login memverifikasi password lalu menerbitkan token, dan endpoint terproteksi membaca token itu sebelum handler dijalankan.</p>"
    },
    {
      type: "text",
      html: "<h3>Authentication vs Authorization</h3><table><thead><tr><th>Aspek</th><th>Authentication</th><th>Authorization</th></tr></thead><tbody><tr><td>Pertanyaan</td><td>Siapa kamu?</td><td>Kamu boleh apa?</td></tr><tr><td>Bukti yang dibawa</td><td>Password saat login, lalu token</td><td>Role <code>admin</code>/<code>user</code> dan kepemilikan data</td></tr><tr><td>Gagal → status</td><td><code>401 Unauthorized</code></td><td><code>403 Forbidden</code></td></tr><tr><td>Contoh</td><td>Token kedaluwarsa saat <code>GET /api/profile</code></td><td>Role <code>user</code> membuka <code>GET /api/users</code></td></tr></tbody></table><p>Kalau kamu membalas <code>403</code> untuk token yang tidak dikirim, client jadi bingung: ia belum tentu tidak boleh, bisa saja tokennya belum ada. Simpan <code>401</code> untuk masalah identitas dan <code>403</code> untuk masalah izin.</p>"
    },
    {
      type: "text",
      html: "<h3>Hashing password dengan Argon2</h3><p>Password tidak pernah disimpan mentah — yang disimpan adalah <b>hash</b>-nya, karena hash bersifat satu arah dan mustahil dibalik tanpa menebak password aslinya. Sample project memakai crate <code>argon2</code>, pemenang Password Hashing Competition, yang sudah menangani salt acak dan parameter cost untuk kita.</p>"
    },
    {
      type: "example",
      title: "Contoh — Hashing password dengan Argon2",
      lang: "toml",
      output: false,
      code: `[dependencies]
argon2 = "0.5"
password-hash = { version = "0.5", features = ["rand"] }`,
      explain: [
        "Fitur <code>rand</code> pada <code>password-hash</code> dibutuhkan supaya salt bisa dibuat acak dari OS tiap kali sebuah hash dibuat, sehingga dua user dengan password sama tetap mendapat hash berbeda."
      ]
    },
    {
      type: "example",
      title: "Contoh — Hashing password dengan Argon2",
      lang: "rust",
      output: false,
      code: `use argon2::password_hash::{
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
}`,
      explain: [
        "<code>hash_password</code> menghasilkan satu string yang sudah memuat algoritma, parameter, salt, dan hash, jadi kamu tidak perlu menyimpan salt di kolom terpisah. <code>verify_password</code> membaca string itu lalu menghitung ulang hash dari password masukan: cocok menghasilkan <code>true</code>, tidak cocok menghasilkan <code>false</code>.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">$argon2id$v=19$m=19456,t=2,p=1$b3BxdWVsbG9y$Y2hhbmdlLWluaSBtZW1vbnkgc2FtcGxlIGhhc2g</pre>",
        "String hash yang sama persis tidak akan pernah muncul dua kali walaupun password sama, karena salt-nya berbeda tiap pembuatan — inilah yang membuat peretas tidak bisa memakai tabel pra-hitung (<i>rainbow table</i>)."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th></th><th>Hashing (Argon2)</th><th>Enkripsi (mis. AES)</th></tr></thead><tbody><tr><td>Arah</td><td>Satu arah</td><td>Dua arah, tetapi butuh kunci</td></tr><tr><td>Kunci</td><td>Tidak ada</td><td>Ada dan wajib disimpan aman</td></tr><tr><td>Cocok untuk</td><td>Password</td><td>Data yang harus bisa dibaca lagi</td></tr><tr><td>Bisa dibalik?</td><td>Tidak, hanya bisa ditebak</td><td>Ya, dengan kunci yang benar</td></tr></tbody></table><p>Karena itu password di-hash, bukan dienkripsi: tidak ada kunci yang bisa dicuri untuk \"membuka\" password user.</p>"
    },
    {
      type: "text",
      html: "<h3>Endpoint register dan login</h3><p>Register menerima DTO <code>RegisterRequest</code>, memvalidasinya, memanggil <code>hash_password</code>, lalu menyimpan hash-nya ke tabel <code>users</code>. Email yang sudah terdaftar ditolak dengan <code>409 Conflict</code>, bukan <code>400</code>, karena datanya bentrok dengan data yang sudah ada.</p>"
    },
    {
      type: "example",
      title: "Contoh — Endpoint register dan login",
      lang: "bash",
      output: false,
      code: `curl -s -X POST http://localhost:8080/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Budi","email":"budi@example.com","password":"rahasia123"}'`,
      explain: [
        "Server membalas dengan <code>201 Created</code> dan id user yang baru dibuat; password aslinya tidak pernah dikirim balik maupun disimpan.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">HTTP/1.1 201 Created
{"message":"registered","user_id":2}</pre>`,
        "Login memanggil <code>verify_password</code> terhadap hash tersimpan, lalu menerbitkan dua token sekaligus: access token pendek untuk header tiap request dan refresh token panjang untuk memperbarui access tanpa memasukkan password lagi."
      ]
    },
    {
      type: "example",
      title: "Contoh — Endpoint register dan login",
      lang: "bash",
      output: false,
      code: `curl -s -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"budi@example.com","password":"rahasia123"}'`,
      explain: [
        "Access token di sample project berlaku 15 menit (<code>expires_in: 900</code>), sedangkan refresh token berlaku jauh lebih lama supaya client tidak perlu login ulang tiap kali access token habis."
      ]
    },
    {
      type: "example",
      title: "Contoh — Endpoint register dan login",
      lang: "json",
      output: false,
      code: `{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsImVtYWlsIjoiYnVkaUBleGFtcGxlLmNvbSIsInJvbGUiOiJ1c2VyIiwiZXhwIjoxNzY3NTg5MjAwLCJpc3MiOiJydXN0LXJlc3RhcGkiLCJhdWQiOiJydXN0LXJlc3RhcGktY2xpZW50In0.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
  "token_type": "Bearer",
  "expires_in": 900,
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsInR5cCI6InJlZnJlc2giLCJleHAiOjE3NjgyODQwMDAsImlzcyI6InJ1c3QtcmVzdGFwaSIsImF1ZCI6InJ1c3QtcmVzdGFwaS1jbGllbnQifQ.r3fRsh9tQ2wXy7uK1mP4nL6cA8bD0eF5gH7jT2vY4z"
}`,
      explain: [
        "Password salah dibalas <code>401 Unauthorized</code> dengan pesan generik \"email atau password salah\" — jangan pernah memberi tahu client bahwa emailnya tidak terdaftar, karena itu membuka celah <i>user enumeration</i>."
      ]
    },
    {
      type: "text",
      html: "<h3>Membuat dan memvalidasi JWT</h3><p>JWT terdiri dari tiga bagian yang dipisah titik: header, payload (klaim), dan signature. Sample project memakai HS256, yaitu HMAC SHA-256 dengan secret bersama — server cukup menghitung ulang signature untuk memastikan token tidak diubah, tanpa perlu menyimpan state per token.</p>"
    },
    {
      type: "example",
      title: "Contoh — Membuat dan memvalidasi JWT",
      lang: "rust",
      output: false,
      code: `use jsonwebtoken::{decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation};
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
}`,
      explain: [
        "<code>exp</code> wajib diisi supaya token kedaluwarsa otomatis, sedangkan <code>iss</code> (issuer) dan <code>aud</code> (audience) membuat token milik aplikasi lain tidak bisa dipakai di aplikasi ini meski algoritmanya sama."
      ]
    },
    {
      type: "example",
      title: "Contoh — Membuat dan memvalidasi JWT",
      lang: "rust",
      output: false,
      code: `pub fn verify(token: &str) -> Result<Claims, jsonwebtoken::errors::Error> {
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
}`,
      explain: [
        "<code>decode</code> memeriksa signature dulu, baru <code>exp</code>, <code>iss</code>, dan <code>aud</code>. Kalau salah satu gagal kamu dapat error seperti <code>ExpiredSignature</code> atau <code>InvalidIssuer</code> — semuanya berarti request harus ditolak dengan <code>401</code>.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">header  : {"alg":"HS256","typ":"JWT"}
payload : {"sub":2,"email":"budi@example.com","role":"user","exp":1767589200,"iss":"rust-restapi","aud":"rust-restapi-client"}</pre>`,
        "Payload JWT hanya <b>ditandatangani</b>, bukan dienkripsi, jadi siapa pun yang memegang token bisa membacanya. Karena itu jangan pernah menaruh password, hash password, nomor kartu, atau refresh token di dalam klaim."
      ]
    },
    {
      type: "text",
      html: "<h3>Mengambil identitas user: extractor di Axum</h3><p>Axum menyediakan trait <code>FromRequestParts</code> untuk membuat extractor kustom. Extractor ini dijalankan otomatis sebelum handler, membaca header <code>Authorization: Bearer ...</code>, memverifikasi token, lalu menyerahkan identitas user sebagai parameter handler.</p>"
    },
    {
      type: "example",
      title: "Contoh — Mengambil identitas user: extractor di Axum",
      lang: "rust",
      output: false,
      code: `use axum::extract::{FromRequestParts, Request};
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
}`,
      explain: [
        "Karena extractor mengembalikan <code>401</code> sendiri, handler tidak perlu lagi mengecek token — ia cukup menerima <code>user: AuthUser</code> dan langsung tahu siapa yang sedang meminta."
      ]
    },
    {
      type: "example",
      title: "Contoh — Mengambil identitas user: extractor di Axum",
      lang: "rust",
      output: false,
      code: `async fn profile(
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
}`,
      explain: [
        "<code>user.id</code> datang dari klaim <code>sub</code> token, jadi client tidak bisa meminta profil orang lain dengan mengganti parameter — identitasnya berasal dari token yang sudah ditandatangani server."
      ]
    },
    {
      type: "text",
      html: "<h3>Role-based access control &amp; ownership check</h3><p>Role-based access control (RBAC) memeriksa peran user, sedangkan ownership check memeriksa apakah resource memang miliknya. Keduanya dibutuhkan: admin boleh membuka semua data, user biasa hanya boleh membuka miliknya sendiri.</p>"
    },
    {
      type: "example",
      title: "Contoh — Role-based access control & ownership check",
      lang: "rust",
      output: false,
      code: `pub struct RequireAdmin(pub AuthUser);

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
}`,
      explain: [
        "Extractor <code>RequireAdmin</code> membungkus <code>AuthUser</code>: token diverifikasi dulu, lalu role-nya dicek. Kalau role <code>user</code> membuka <code>GET /api/users</code>, ia mendapat <code>403 Forbidden</code> beserta pesan yang jelas."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Endpoint</th><th>Role <code>user</code></th><th>Role <code>admin</code></th></tr></thead><tbody><tr><td><code>GET /api/profile</code></td><td>Boleh (miliknya)</td><td>Boleh</td></tr><tr><td><code>GET /api/orders</code></td><td>Boleh, hanya order miliknya</td><td>Boleh, semua order</td></tr><tr><td><code>GET /api/users</code></td><td><code>403 Forbidden</code></td><td>Boleh</td></tr><tr><td><code>DELETE /api/products/{id}</code></td><td><code>403 Forbidden</code></td><td>Boleh</td></tr></tbody></table><p>Ownership check dilakukan di dalam handler karena bergantung pada data, bukan hanya pada token:</p>"
    },
    {
      type: "example",
      title: "Contoh — Role-based access control & ownership check",
      lang: "rust",
      output: false,
      code: `let owner: Option<(i64,)> = sqlx::query_as("SELECT user_id FROM orders WHERE id = ?")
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
}`,
      explain: [
        "Urutan pemeriksaannya penting: cari data dulu (<code>404</code> kalau tidak ada), baru bandingkan pemiliknya (<code>403</code> kalau bukan milik user dan bukan admin). Jangan pernah mengecek kepemilikan berdasarkan parameter yang dikirim client."
      ]
    },
    {
      type: "text",
      html: "<h3>Refresh token &amp; pencabutan (logout)</h3><p>Refresh token dipakai untuk memperoleh access token baru tanpa login ulang. Agar tidak abadi, setiap refresh harus <b>memutar</b> token: refresh token lama dicabut, refresh token baru dikeluarkan, sehingga token yang bocor hanya berguna sekali.</p>"
    },
    {
      type: "example",
      title: "Contoh — Refresh token & pencabutan (logout)",
      lang: "rust",
      output: false,
      code: `pub async fn refresh(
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
}`,
      explain: [
        "Refresh token lama masuk daftar <code>revoked</code> sebelum token baru diterbitkan, jadi penggunaan ulang token lama akan langsung ditolak. Daftar ini disimpan sebagai <code>Mutex&lt;HashSet&lt;String&gt;&gt;</code> di sample project — sederhana dan cukup untuk satu proses."
      ]
    },
    {
      type: "example",
      title: "Contoh — Refresh token & pencabutan (logout)",
      lang: "bash",
      output: false,
      code: `curl -s -X POST http://localhost:8080/api/auth/logout \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"refresh_token\":\"$REFRESH_TOKEN\"}"`,
      explain: [
        "Logout menyimpan refresh token yang dibawa ke daftar dicabut dan membalas <code>200</code>. Access token lama tetap berlaku sampai <code>exp</code>-nya habis — itulah mengapa access token dibuat pendek.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">HTTP/1.1 200 OK
{"message":"logged out","revoked":1}</pre>`,
        "Kalau kamu butuh pencabutan seketika (misalnya user menekan \"keluar di semua perangkat\"), pindahkan daftar <code>revoked</code> ke tabel MariaDB atau Redis supaya tetap terlihat setelah aplikasi di-restart."
      ]
    },
    {
      type: "text",
      html: "<h3>Penyimpanan token yang aman &amp; jaga kebersihan log</h3><p>Token dan password adalah rahasia yang paling sering bocor lewat kebiasaan buruk, bukan lewat algoritma canggih. Terapkan aturan berikut sejak awal.</p><ul><li>Simpan access token di memori client; kalau memakai cookie, gunakan flag <code>HttpOnly</code>, <code>Secure</code>, dan <code>SameSite</code>.</li><li>Refresh token disimpan seperti password: kalau harus di database, simpan <b>hash</b>-nya, bukan token mentah.</li><li>Ambil <code>JWT_SECRET</code> dari environment atau secret manager, jangan dari kode sumber.</li><li>Jangan pernah mencatat header <code>Authorization</code>, body login, atau refresh token di log.</li><li>Batasi umur access token (15 menit di sample project) agar kebocoran punya jendela waktu kecil.</li><li>Jangan menaruh data sensitif apa pun di klaim JWT karena payload bisa dibaca semua orang.</li></ul>"
    },
    {
      type: "example",
      title: "Contoh — Penyimpanan token yang aman & jaga kebersihan log",
      lang: "text",
      output: false,
      code: `BAD : POST /api/auth/login body={"email":"budi@example.com","password":"rahasia123"} token=eyJhbGciOiJIUzI1NiJ9...
GOOD: POST /api/auth/login status=200 duration_ms=12 request_id=8f14e45f user_id=2`,
      explain: [
        "Baris <code>GOOD</code> tetap berguna untuk menelusuri masalah (siapa, kapan, berapa lama) tanpa pernah menyimpan rahasia — itulah bentuk log yang aman untuk produksi."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab</h3><p>Jalankan sample project lalu uji seluruh alur autentikasi dari register sampai mencabut token.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health`,
      explain: [
        "Server harus menjawab <code>{\"status\":\"ok\"}</code> sebelum kamu lanjut; kalau tidak, periksa <code>podman compose logs</code> lebih dulu."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `# 1. daftar user baru, lalu masuk
curl -s -X POST http://localhost:8080/api/auth/register -H 'Content-Type: application/json' \
  -d '{"name":"Budi","email":"budi@example.com","password":"rahasia123"}'
curl -s -X POST http://localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"budi@example.com","password":"rahasia123"}'`,
      explain: [
        "Simpan <code>access_token</code> dari hasil login ke variabel <code>ACCESS_TOKEN</code>, lalu pakai untuk membaca profil dan mencoba endpoint admin."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `curl -s http://localhost:8080/api/profile -H "Authorization: Bearer $ACCESS_TOKEN"
curl -s http://localhost:8080/api/users -H "Authorization: Bearer $ACCESS_TOKEN"`,
      explain: [
        "Profil membuka data milik sendiri, sedangkan <code>GET /api/users</code> membalas <code>403</code> untuk role <code>user</code> dan baru membuka daftar user ketika kamu mengulang langkah dengan akun seed <code>admin</code> / <code>admin12345</code>.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">HTTP/1.1 200 OK
{"id":2,"email":"budi@example.com","role":"user"}

HTTP/1.1 403 Forbidden
{"error":"hanya admin yang boleh"}</pre>`,
        "Terakhir, uji logout lalu pakai refresh token yang sama sekali lagi — seharusnya ditolak karena sudah masuk daftar dicabut."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menyimpan password mentah di database — selalu hash dengan Argon2 dan verifikasi lewat <code>verify_password</code>.</li><li>Menaruh data sensitif (password, nomor kartu, refresh token) di klaim JWT — payload hanya ditandatangani, bukan dienkripsi.</li><li>Memakai <code>200</code> untuk gagal login atau token tidak valid — gunakan <code>401</code> untuk identitas dan <code>403</code> untuk izin.</li><li>Lupa memvalidasi <code>exp</code>, <code>iss</code>, dan <code>aud</code> — token lama atau milik aplikasi lain bisa dipakai begitu saja.</li><li>Mencatat header <code>Authorization</code> atau body login di log tracing.</li><li>Menganggap JWT sebagai enkripsi — JWT tetap bisa dibaca siapa pun yang memegang token.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Jelaskan dengan 3 kalimat kenapa password di-hash sedangkan foto profil justru dienkripsi.</li><li>Tulis urutan status code yang benar untuk: token tidak dikirim, token kedaluwarsa, dan role <code>user</code> membuka <code>GET /api/users</code>.</li><li>Modifikasi <code>Claims</code> agar mengandung <code>jti</code> (token id) unik, lalu simpan <code>jti</code> refresh token ke daftar dicabut saat logout.</li><li>Buat extractor <code>RequireRole</code> yang menerima peran yang diminta dan menguji dua skenario: admin lolos, user ditolak.</li><li>Jalankan lab dan perhatikan isi payload JWT di <a href=\"https://jwt.io\" target=\"_blank\" rel=\"noopener\">jwt.io</a> — sebutkan klaim apa saja yang terlihat dan kenapa itu aman.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Authentication</b>",
          "Proses memverifikasi identitas pengguna."
        ],
        [
          "<b>Authorization</b>",
          "Proses memutuskan izin user terhadap resource."
        ],
        [
          "<b>Argon2</b>",
          "Algoritma hash password pemenang Password Hashing Competition."
        ],
        [
          "<b>JWT</b>",
          "Token berisi klaim yang ditandatangani, format header.payload.signature."
        ],
        [
          "<b>Klaim (claim)</b>",
          "Pasangan nama–nilai di payload JWT seperti <code>sub</code>, <code>exp</code>, <code>role</code>."
        ],
        [
          "<b>RBAC</b>",
          "Role-Based Access Control, pembatasan akses berdasarkan peran."
        ],
        [
          "<b>Ownership check</b>",
          "Pemeriksaan apakah resource memang milik user yang meminta."
        ],
        [
          "<b>Refresh token</b>",
          "Token panjang untuk memperoleh access token baru tanpa login ulang."
        ]
      ]
    }
  ],
  recap: [
    "<b>Authentication</b> = siapa kamu (<code>401</code> bila gagal); <b>authorization</b> = kamu boleh apa (<code>403</code> bila gagal).",
    "Password disimpan sebagai hash Argon2 yang sudah termasuk salt dan parameter cost.",
    "<code>verify_password</code> menghitung ulang hash dari input login, bukan membandingkan string.",
    "JWT HS256 divalidasi: signature → <code>exp</code> → <code>iss</code> → <code>aud</code>, lalu klaim dipakai sebagai identitas user.",
    "Extractor Axum (<code>FromRequestParts</code>) menjalankan verifikasi token otomatis sebelum handler.",
    "RBAC memeriksa role; ownership check memeriksa pemilik data — keduanya dibutuhkan bersamaan.",
    "Refresh token dirotasi dan didaftarkan ke daftar dicabut saat logout; secret hanya dari environment."
  ]
});
