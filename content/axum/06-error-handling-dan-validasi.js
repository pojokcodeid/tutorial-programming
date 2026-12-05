/* ============================================================
   Pelajaran Axum — 06: Error Handling Terpusat & Validasi Request
   (Fase 5: Error Handling dan Validasi)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'error-handling-dan-validasi',
  title: 'Error Handling Terpusat & Validasi Request',
  chapter: 'State, Error & Validasi',
  duration: '16 menit',
  intro: [
    'API yang baik tidak melempar pesan error acak yang berbeda-beda di setiap endpoint. Baik saat validasi input gagal, data tidak ditemukan, token ditolak, maupun query database bermasalah, client harus menerima struktur JSON yang seragam dan kode status HTTP yang akurat.',
    'Di Axum, pola terbaiknya adalah mendefinisikan satu enum error pusat—misalnya <code>AppError</code>—lalu mengimplementasikan trait <code>IntoResponse</code> untuk enum tersebut. Dengan begitu, seluruh handler cukup mengembalikan <code>Result&lt;T, AppError&gt;</code> dan dapat menggunakan operator <code>?</code> secara leluasa.',
    'Pada pelajaran ini Anda mempelajari pembuatan enum <code>AppError</code>, pemetaan error domain dan SQLx menjadi status HTTP, pembungkusan validasi request lewat custom extractor <code>ValidatedJson&lt;T&gt;</code>, serta cara menjaga agar detail internal server tidak bocor di production.'
  ],
  objectives: [
    'Membuat enum AppError terpusat dengan thiserror dan mengimplementasikan IntoResponse',
    'Menghasilkan format error JSON yang konsisten: { success: false, message, errors }',
    'Membangun validasi request terstruktur menggunakan trait validasi atau crate validator',
    'Mencatat error internal via tracing::error! tanpa membocorkan detail SQL/stack ke client'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta Pemetaan AppError ke Status HTTP</h3><p>Dengan satu titik konversi di <code>IntoResponse</code>, tidak ada lagi duplikasi pembuatan JSON error di puluhan handler. Berikut standar pemetaan yang dipakai di proyek contoh <code>examples/axum-podman</code>:</p><table><thead><tr><th>Varian AppError</th><th>HTTP Status</th><th>Detail Response ke Client</th></tr></thead><tbody><tr><td><code>Validation(map)</code></td><td><code>422 Unprocessable Entity</code></td><td><code>{"success":false,"message":"Validation failed","errors":{...}}</code></td></tr><tr><td><code>BadRequest(msg)</code></td><td><code>400 Bad Request</code></td><td>Payload JSON rusak atau parameter tidak valid</td></tr><tr><td><code>Unauthorized(msg)</code></td><td><code>401 Unauthorized</code></td><td>Token tidak ada, salah, atau kedaluwarsa</td></tr><tr><td><code>Forbidden(msg)</code></td><td><code>403 Forbidden</code></td><td>Role atau izin tidak mencukupi</td></tr><tr><td><code>NotFound(msg)</code></td><td><code>404 Not Found</code></td><td>Resource atau endpoint tidak ditemukan</td></tr><tr><td><code>Conflict(msg)</code></td><td><code>409 Conflict</code></td><td>Data duplikat (misalnya email atau SKU sudah terdaftar)</td></tr><tr><td><code>Database / Internal</code></td><td><code>500 Internal Server Error</code></td><td>Pesan generik aman; detail asli hanya dicatat di log server</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Implementasi AppError dan IntoResponse terpusat',
      lang: 'rust',
      output: false,
      code: `use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use serde::Serialize;
use std::collections::BTreeMap;
use thiserror::Error;

pub type ValidationMap = BTreeMap<String, Vec<String>>;

#[derive(Serialize)]
pub struct ErrorResponse {
    pub success: bool,
    pub message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub errors: Option<ValidationMap>,
}

#[derive(Debug, Error)]
pub enum AppError {
    #[error("Validation failed")]
    Validation(ValidationMap),
    #[error("{0}")]
    BadRequest(String),
    #[error("{0}")]
    Unauthorized(String),
    #[error("{0}")]
    Forbidden(String),
    #[error("{0}")]
    NotFound(String),
    #[error("{0}")]
    Conflict(String),
    #[error("Internal error")]
    Internal(#[source] anyhow::Error),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, message, errors) = match self {
            AppError::Validation(map) => (
                StatusCode::UNPROCESSABLE_ENTITY,
                "Validation failed".to_string(),
                Some(map),
            ),
            AppError::BadRequest(m) => (StatusCode::BAD_REQUEST, m, None),
            AppError::Unauthorized(m) => (StatusCode::UNAUTHORIZED, m, None),
            AppError::Forbidden(m) => (StatusCode::FORBIDDEN, m, None),
            AppError::NotFound(m) => (StatusCode::NOT_FOUND, m, None),
            AppError::Conflict(m) => (StatusCode::CONFLICT, m, None),
            AppError::Internal(err) => {
                tracing::error!(error = %err, "kesalahan internal server");
                (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    "Terjadi kesalahan pada server".to_string(),
                    None,
                )
            }
        };

        (status, Json(ErrorResponse { success: false, message, errors })).into_response()
    }
}`,
      explain: [
        'Macro <code>#[serde(skip_serializing_if = "Option::is_none")]</code> menyembunyikan field <code>errors</code> saat bukan error validasi, sehingga payload error 404 atau 401 tetap ringkas.',
        'Perhatikan varian <code>AppError::Internal</code> mencatat error asli ke log server via <code>tracing::error!</code> dan hanya mengirim pesan generik ke client agar detail skema/SQL tidak bocor.'
      ]
    },
    {
      type: 'example',
      title: 'Custom Extractor ValidatedJson<T> agar Handler Tetap Bersih',
      lang: 'rust',
      output: false,
      code: `use axum::{
    extract::{rejection::JsonRejection, FromRequest, Request},
    Json,
};
use serde::de::DeserializeOwned;

pub trait ValidateInput {
    fn validate_input(&self) -> Result<(), ValidationMap>;
}

pub struct ValidatedJson<T>(pub T);

impl<S, T> FromRequest<S> for ValidatedJson<T>
where
    T: DeserializeOwned + ValidateInput,
    S: Send + Sync,
{
    type Rejection = AppError;

    async fn from_request(req: Request, state: &S) -> Result<Self, Self::Rejection> {
        let Json(value) = Json::<T>::from_request(req, state)
            .await
            .map_err(|e: JsonRejection| AppError::BadRequest(format!("JSON tidak valid: {e}")))?;

        if let Err(errors) = value.validate_input() {
            return Err(AppError::Validation(errors));
        }
        Ok(ValidatedJson(value))
    }
}`,
      explain: [
        'Dengan <code>ValidatedJson&lt;T&gt;</code> (atau mengombinasikannya dengan crate <code>validator</code> via <code>#[derive(Validate)]</code>), handler cukup menulis <code>ValidatedJson(req): ValidatedJson&lt;RegisterRequest&gt;</code>.',
        'Jika ada field yang melanggar aturan, extractor otomatis membatalkan request dengan <code>422 Unprocessable Entity</code> dan format JSON <code>errors</code> per field.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Validasi & Format Error JSON Konsisten',
      lang: 'html',
      hint: 'Isi field registrasi di bawah (coba email tanpa @ atau password pendek) untuk melihat output AppError JSON dari Axum.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; margin: 6px 0 3px; font-size: 12px; }
  input { width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; }
  button { margin-top: 10px; padding: 7px 12px; background: #ea580c; color: #fff; border: 0; border-radius: 6px; cursor: pointer; font-weight: 600; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; white-space: pre-wrap; margin-top: 8px; }
</style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <b>Payload POST /api/v1/auth/register</b>
      <label>name</label><input id="nm" value="A">
      <label>email</label><input id="em" value="bukan-email">
      <label>password</label><input id="pw" value="123">
      <button id="btn">Kirim &amp; Validasi</button>
    </div>
    <div class="card">
      <b>HTTP Response (<span id="st">422</span>)</b>
      <pre id="out"></pre>
    </div>
  </div>
  <script>
    function run() {
      var nm = document.getElementById('nm').value.trim();
      var em = document.getElementById('em').value.trim();
      var pw = document.getElementById('pw').value;
      var errs = {};
      if (nm.length < 2) errs.name = ['Nama minimal 2 karakter'];
      if (em.indexOf('@') < 1 || em.indexOf('.') === -1) errs.email = ['Email format is invalid'];
      if (pw.length < 8) errs.password = ['Password minimal 8 karakter'];

      if (Object.keys(errs).length > 0) {
        document.getElementById('st').textContent = '422 Unprocessable Entity';
        document.getElementById('out').textContent = JSON.stringify({
          success: false,
          message: 'Validation failed',
          errors: errs
        }, null, 2);
      } else if (em === 'taken@axum.local') {
        document.getElementById('st').textContent = '409 Conflict';
        document.getElementById('out').textContent = JSON.stringify({
          success: false,
          message: 'Email sudah terdaftar'
        }, null, 2);
      } else {
        document.getElementById('st').textContent = '201 Created';
        document.getElementById('out').textContent = JSON.stringify({
          success: true,
          message: 'Registrasi berhasil',
          data: { name: nm, email: em }
        }, null, 2);
      }
    }
    document.getElementById('btn').onclick = run;
    run();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Implementasikan From<sqlx::Error> for AppError',
      text: '<p>Dengan mengimplementasikan <code>From&lt;sqlx::Error&gt;</code> untuk <code>AppError</code>, Anda bisa memetakan error <code>RowNotFound</code> menjadi <code>404 Not Found</code> dan duplicate entry SQL (kode <code>23000</code>) menjadi <code>409 Conflict</code> secara otomatis di seluruh repository.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Mengirim Pesan Error Database Mentah ke Client Production',
      text: '<p>Mengirim string mentah seperti <code>sqlx::Error::Database(e).to_string()</code> ke body response HTTP akan membocorkan nama tabel, kolom, dan detail internal database kepada penyerang. Selalu log error mentah ke server lewat <code>tracing::error!</code> dan kembalikan pesan umum kepada pengguna.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['AppError', 'Enum error terpusat aplikasi yang memetakan seluruh kesalahan domain dan teknis menjadi HTTP response.'],
        ['thiserror', 'Crate standar Rust untuk mendefinisikan enum error dengan macro #[derive(Error)] secara ringkas.'],
        ['ValidatedJson<T>', 'Custom extractor yang menggabungkan parsing JSON dengan validasi field sebelum masuk ke handler.'],
        ['422 Unprocessable Entity', 'Status HTTP standar ketika format JSON valid secara sintaks tetapi melanggar aturan validasi domain.'],
        ['409 Conflict', 'Status HTTP ketika operasi melanggar keunikan data yang sudah ada, seperti email atau SKU duplikat.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan <code>cargo run --example fase05_error_validation</code> di <code>examples/axum-podman</code>.</li><li>Kirim payload tidak valid ke <code>POST http://localhost:3000/demo/register</code> dengan email salah dan password pendek, lalu verifikasi bahwa response JSON memiliki kunci <code>success</code>, <code>message</code>, dan <code>errors</code>.</li><li>Coba kirim email <code>taken@axum.local</code> dengan password valid dan amati perubahan status menjadi <code>409 Conflict</code>.</li><li><b>Checkpoint:</b> Seluruh endpoint Anda kini mampu memakai <code>Result&lt;T, AppError&gt;</code> dengan format error JSON yang seragam.</li></ol>'
    }
  ],
  recap: [
    'Gunakan satu enum AppError yang mengimplementasikan IntoResponse agar seluruh handler cukup mengembalikan Result<T, AppError>.',
    'Format error JSON konsisten ({ success: false, message, errors }) mempermudah integrasi frontend dan mobile client.',
    'Custom extractor ValidatedJson<T> memastikan input divalidasi sebelum kode bisnis handler berjalan.',
    'Catat detail error database/internal di log server dengan tracing::error!, dan kirim hanya pesan aman ke client.'
  ]
});
