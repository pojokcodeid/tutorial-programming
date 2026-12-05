/* ============================================================
   Pelajaran Axum — 10: Authentication: Argon2, JWT & Auth Extractor
   (Fase 8.1: Authentication)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'authentication-argon2-jwt',
  title: 'Authentication: Argon2, JWT Access/Refresh Token & Extractor Auth',
  chapter: 'Auth & Authorization',
  duration: '18 menit',
  intro: [
    '<b>Authentication</b> menjawab pertanyaan <i>"Siapa kamu?"</i> sebelum server mengizinkan pengguna mengakses endpoint privat. Dalam REST API modern dengan Axum, alur ini umumnya menggunakan kombinasi password hashing <b>Argon2</b> di database dan <b>JWT (JSON Web Token)</b> pada header <code>Authorization: Bearer &lt;token&gt;</code>.',
    'Karena Argon2 sengaja dirancang berat secara CPU agar tahan serangan brute-force, menjalankannya langsung di dalam async handler akan memblokir thread worker Tokio. Oleh sebab itu, hashing dan verifikasi password wajib dipindahkan ke thread pool khusus melalui <code>tokio::task::spawn_blocking</code>.',
    'Pada pelajaran ini Anda mempelajari alur lengkap modul autentikasi (<code>register</code>, <code>login</code>, <code>refresh</code>, <code>logout</code>, <code>me</code>), penyimpanan hash refresh token di MariaDB agar dapat dicabut, serta pembuatan extractor <code>AuthUser</code>.'
  ],
  objectives: [
    'Melakukan hashing dan verifikasi password menggunakan Argon2 di dalam tokio::task::spawn_blocking',
    'Membuat dan memverifikasi JWT access token (signature dan expiry) menggunakan jsonwebtoken',
    'Membangun extractor AuthUser (FromRequestParts) untuk membaca header Authorization: Bearer',
    'Menerapkan rotasi dan pencabutan refresh token pada endpoint /refresh dan /logout'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Alur Access Token + Refresh Token</h3><p>Access token (JWT) berumur pendek (mis. 15 menit) dan diverifikasi secara <i>stateless</i> oleh server tanpa query database di setiap request. Sementara itu, refresh token berumur panjang (mis. 7 hari) disimpan versi hash SHA-256-nya di tabel <code>refresh_tokens</code> sehingga dapat dirotasi dan dicabut saat pengguna <b>logout</b>.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 195" width="760" role="img" aria-label="Alur Login, Akses API, Refresh Token, dan Logout"><rect x="16" y="40" width="160" height="110" rx="10" class="u-box"/><text x="96" y="70" class="u-title">1. Login / Register</text><text x="96" y="94" class="u-lbl" text-anchor="middle">Verify Argon2</text><text x="96" y="114" class="u-sub" text-anchor="middle">Issue JWT + Refresh</text><line x1="180" y1="95" x2="216" y2="95" class="u-line" marker-end="url(#u-arrow)"/><rect x="220" y="40" width="168" height="110" rx="10" class="u-hl"/><text x="304" y="70" class="u-title">2. Request API</text><text x="304" y="94" class="u-lbl" text-anchor="middle">Bearer &lt;JWT&gt;</text><text x="304" y="114" class="u-sub" text-anchor="middle">AuthUser Extractor</text><line x1="392" y1="95" x2="428" y2="95" class="u-line" marker-end="url(#u-arrow)"/><rect x="432" y="40" width="154" height="110" rx="10" class="u-box"/><text x="509" y="70" class="u-title">3. Refresh</text><text x="509" y="94" class="u-lbl" text-anchor="middle">Cek DB Hash &amp; Exp</text><text x="509" y="114" class="u-sub" text-anchor="middle">Rotasi Token Baru</text><line x1="590" y1="95" x2="622" y2="95" class="u-line" marker-end="url(#u-arrow)"/><rect x="626" y="40" width="120" height="110" rx="10" class="u-box"/><text x="686" y="70" class="u-title">4. Logout</text><text x="686" y="94" class="u-lbl" text-anchor="middle">Set revoked_at</text><text x="686" y="114" class="u-sub" text-anchor="middle">Token Mati</text></svg></div><figcaption class="fig-cap"><b>Gambar 10.1</b> — Kombinasi JWT berumur pendek dan refresh token tersimpan di database menyeimbangkan kecepatan verifikasi dengan kontrol pencabutan sesi.</figcaption></figure>'
    },
    {
      type: 'example',
      title: 'Hashing Password Argon2 Non-Blocking dengan spawn_blocking',
      lang: 'rust',
      output: false,
      code: `use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};

pub async fn hash_password(password: String) -> Result<String, AppError> {
    tokio::task::spawn_blocking(move || {
        let salt = SaltString::generate(&mut OsRng);
        Argon2::default()
            .hash_password(password.as_bytes(), &salt)
            .map(|h| h.to_string())
            .map_err(|e| AppError::Internal(anyhow::anyhow!("Gagal hash password: {e}")))
    })
    .await
    .map_err(|e| AppError::Internal(anyhow::anyhow!("Blocking task gagal: {e}")))?
}

pub async fn verify_password(password: String, hash: String) -> Result<bool, AppError> {
    tokio::task::spawn_blocking(move || {
        let parsed = PasswordHash::new(&hash)
            .map_err(|e| AppError::Internal(anyhow::anyhow!("Format hash invalid: {e}")))?;
        Ok(Argon2::default().verify_password(password.as_bytes(), &parsed).is_ok())
    })
    .await
    .map_err(|e| AppError::Internal(anyhow::anyhow!("Blocking task gagal: {e}")))?
}`,
      explain: [
        '<code>Argon2::default()</code> menggunakan parameter Argon2id yang direkomendasikan OWASP untuk keamanan password modern.',
        'Memindahkan hashing ke <code>spawn_blocking</code> mencegah satu proses login memperlambat puluhan request lain yang sedang berjalan di executor Tokio.'
      ]
    },
    {
      type: 'example',
      title: 'Extractor AuthUser untuk Mengambil Identitas User dari Header Bearer',
      lang: 'rust',
      output: false,
      code: `use axum::{
    extract::FromRequestParts,
    http::{header, request::Parts},
};

#[derive(Debug, Clone)]
pub struct AuthUser {
    pub id: u64,
    pub email: String,
    pub role: String,
}

impl FromRequestParts<AppState> for AuthUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let auth_header = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .ok_or_else(|| AppError::Unauthorized("Header Authorization wajib diisi".into()))?;

        let token = auth_header
            .strip_prefix("Bearer ")
            .map(str::trim)
            .filter(|t| !t.is_empty())
            .ok_or_else(|| AppError::Unauthorized("Format header harus Bearer <token>".into()))?;

        let claims = state.auth_service.verify_access_token(token)?;
        Ok(AuthUser {
            id: claims.sub,
            email: claims.email,
            role: claims.role,
        })
    }
}`,
      explain: [
        'Handler privat seperti <code>GET /api/v1/auth/me</code> cukup mendeklarasikan parameter <code>auth: AuthUser</code>. Jika token tidak ada, tidak valid, atau kedaluwarsa, handler otomatis ditolak dengan status <code>401 Unauthorized</code>.',
        'Secret JWT tidak pernah ditulis hardcode untuk produksi—ia dibaca dari environment variable <code>JWT_SECRET</code> melalui <code>AppConfig</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Inspektor Header Authorization & JWT Claims',
      lang: 'html',
      hint: 'Ubah isi header Authorization, role, atau waktu kedaluwarsa untuk melihat bagaimana AuthUser extractor memvalidasi token.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; margin: 6px 0 3px; font-size: 12px; }
  input, select { width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 8px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="card">
    <label>Header Authorization</label>
    <input id="hdr" value="Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig">
    <label>Status Signature &amp; Expiry di Server</label>
    <select id="st">
      <option value="ok">Signature Valid &amp; Belum Kedaluwarsa</option>
      <option value="exp">Token Kedaluwarsa (exp &lt; now)</option>
      <option value="bad">Signature Tidak Cocok</option>
    </select>
    <pre id="out"></pre>
  </div>
  <script>
    function run() {
      var h = document.getElementById('hdr').value.trim();
      var s = document.getElementById('st').value;
      var out = '';
      if (!h) {
        out = '401 Unauthorized -> Header Authorization wajib diisi';
      } else if (h.indexOf('Bearer ') !== 0 || h.slice(7).trim() === '') {
        out = '401 Unauthorized -> Format header harus Bearer <token>';
      } else if (s === 'exp') {
        out = '401 Unauthorized -> Token kedaluwarsa, silakan panggil POST /api/v1/auth/refresh';
      } else if (s === 'bad') {
        out = '401 Unauthorized -> Signature token tidak valid';
      } else {
        out = '200 OK -> AuthUser { id: 1, email: "admin@axum.local", role: "admin" }';
      }
      document.getElementById('out').textContent = out;
    }
    document.getElementById('hdr').oninput = run;
    document.getElementById('st').onchange = run;
    run();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Simpan Hash Refresh Token, Bukan Token Mentahnya',
      text: '<p>Di database tabel <code>refresh_tokens</code>, simpan hasil hash <code>SHA-256</code> dari refresh token. Jika suatu saat tabel database bocor, penyerang tetap tidak bisa langsung memakai nilai hash tersebut untuk meminta access token baru.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Menyimpan JWT_SECRET di Source Code atau Mengirim Error Login Terlalu Spesifik',
      text: '<p>Saat login gagal karena email tidak ada atau password salah, selalu kembalikan pesan yang sama (mis. <code>"Email atau password salah"</code>) agar penyerang tidak bisa melakukan enumerasi akun yang terdaftar. Selain itu, wajib baca <code>JWT_SECRET</code> dari environment variable atau secret manager.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Authentication', 'Proses memverifikasi identitas pengguna yang mengirim request (misal via login email + password).'],
        ['Argon2', 'Algoritma hashing password modern yang tahan serangan GPU/ASIC dan direkomendasikan OWASP.'],
        ['JWT', 'JSON Web Token: token bertanda tangan digital berisi claims (sub, role, exp) untuk autentikasi stateless.'],
        ['Refresh Token', 'Token berumur lebih panjang yang disimpan hash-nya di database untuk menerbitkan access token baru.'],
        ['spawn_blocking', 'Fungsi Tokio untuk menjalankan pekerjaan berat CPU agar tidak memblokir thread executor async.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pastikan container di <code>examples/axum-podman</code> berjalan dan uji registrasi: <code>curl -i -X POST http://localhost:8080/api/v1/auth/register -H "Content-Type: application/json" -d \'{"name":"Budi","email":"budi@axum.local","password":"password123"}\'</code>.</li><li>Login dengan akun tersebut atau admin default (<code>admin@axum.local</code> / <code>admin12345</code>), simpan <code>access_token</code>, lalu panggil <code>GET /api/v1/auth/me</code>.</li><li>Panggil <code>POST /api/v1/auth/refresh</code> memakai <code>refresh_token</code>, lalu coba pakai ulang refresh token lama—pastikan token lama ditolak karena sudah dirotasi.</li><li><b>Checkpoint:</b> Anda memahami implementasi autentikasi aman dengan Argon2, JWT, refresh token, dan extractor <code>AuthUser</code>.</li></ol>'
    }
  ],
  recap: [
    'Password wajib di-hash dengan Argon2 di dalam tokio::task::spawn_blocking agar tidak memblokir runtime async.',
    'Extractor AuthUser membaca header Authorization: Bearer dan memverifikasi signature serta expiry JWT.',
    'Menyimpan hash SHA-256 refresh token di database memungkinkan rotasi token dan pencabutan sesi saat logout.',
    'Jangan pernah menanamkan JWT_SECRET di source code; selalu muat dari environment variable.'
  ]
});
