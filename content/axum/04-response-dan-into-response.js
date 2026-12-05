/* ============================================================
   Pelajaran Axum — 04: Response, Status Code & IntoResponse
   (Fase 3.2: Response)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'response-dan-into-response',
  title: 'Response, Status Code & Implementasi IntoResponse',
  chapter: 'Extractor & Response',
  duration: '15 menit',
  intro: [
    'Di sisi keluaran, handler Axum tidak mewajibkan Anda memanggil metode seperti <code>res.send()</code>. Handler cukup <b>mengembalikan nilai</b> apa pun yang mengimplementasikan trait <code>IntoResponse</code>—mulai dari <code>&amp;\'static str</code>, <code>String</code>, <code>Json&lt;T&gt;</code>, <code>StatusCode</code>, hingga tuple kombinasi status dan header.',
    'Kemampuan <i>tuple response</i> sangat berguna untuk mengembalikan status seperti <code>(StatusCode::CREATED, Json(user))</code> saat registrasi pengguna baru, atau menyisipkan header khusus seperti <code>x-request-id</code> dan <code>Location</code>.',
    'Pada pelajaran ini kita mempelajari seluruh cara membentuk response HTTP yang idiomatis di Axum, mengimplementasikan <code>IntoResponse</code> pada tipe kustom, serta memilih HTTP status code yang tepat untuk setiap skenario API.'
  ],
  objectives: [
    'Mengembalikan response teks, JSON, status code kosong, serta kombinasi tuple (StatusCode, Header, Body)',
    'Mengimplementasikan trait IntoResponse untuk tipe response kustom aplikasi',
    'Mengatur header response HTTP secara aman menggunakan HeaderMap atau array pasangan header',
    'Memilih status code yang tepat: 200, 201, 202, 204, 400, 401, 403, 404, dan 500'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta Return Type Handler &amp; Status Code REST API</h3><p>Axum sudah mengimplementasikan <code>IntoResponse</code> untuk berbagai tipe standar dan kombinasi tuple hingga panjang tertentu. Jika handler mengembalikan beberapa tipe berbeda pada cabang <code>if/else</code> (misalnya <code>201 Created</code> vs <code>400 Bad Request</code>), gunakan <code>Result&lt;T, E&gt;</code> atau <code>impl IntoResponse</code> dengan tipe yang sama atau <code>.into_response()</code>.</p><table><thead><tr><th>Status Code</th><th>Konstanta Axum</th><th>Kapan Dipakai</th></tr></thead><tbody><tr><td><code>200 OK</code></td><td><code>StatusCode::OK</code></td><td>Membaca data (<code>GET</code>), login sukses, atau update (<code>PUT/PATCH</code>) yang mengembalikan body</td></tr><tr><td><code>201 Created</code></td><td><code>StatusCode::CREATED</code></td><td>Resource baru berhasil dibuat (<code>POST /register</code>, <code>POST /products</code>)</td></tr><tr><td><code>202 Accepted</code></td><td><code>StatusCode::ACCEPTED</code></td><td>Tugas diterima untuk diproses asinkron di background</td></tr><tr><td><code>204 No Content</code></td><td><code>StatusCode::NO_CONTENT</code></td><td>Operasi sukses tanpa body response (umum untuk <code>DELETE</code> atau logout)</td></tr><tr><td><code>400 / 422</code></td><td><code>BAD_REQUEST</code> / <code>UNPROCESSABLE_ENTITY</code></td><td>Sintaks payload rusak (<code>400</code>) atau validasi field gagal (<code>422</code>)</td></tr><tr><td><code>401 / 403</code></td><td><code>UNAUTHORIZED</code> / <code>FORBIDDEN</code></td><td>Belum login/token salah (<code>401</code>) vs sudah login tapi tidak punya izin (<code>403</code>)</td></tr><tr><td><code>404 / 500</code></td><td><code>NOT_FOUND</code> / <code>INTERNAL_SERVER_ERROR</code></td><td>Resource tidak ada (<code>404</code>) vs kegagalan tak terduga server (<code>500</code>)</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Mengembalikan Tuple Response (StatusCode, Header, Json) & Response Kosong',
      lang: 'rust',
      output: false,
      code: `use axum::{
    http::{header, HeaderMap, HeaderValue, StatusCode},
    response::IntoResponse,
    Json,
};
use serde::Serialize;

#[derive(Serialize)]
pub struct CreatedUser {
    pub id: u64,
    pub email: String,
}

// 1. Tuple (StatusCode, Header, Json)
pub async fn register_simple() -> impl IntoResponse {
    let mut headers = HeaderMap::new();
    headers.insert(header::LOCATION, HeaderValue::from_static("/api/v1/users/101"));

    let payload = CreatedUser {
        id: 101,
        email: "andi@company.id".to_string(),
    };

    (StatusCode::CREATED, headers, Json(payload))
}

// 2. Response kosong 204 No Content
pub async fn delete_item() -> StatusCode {
    StatusCode::NO_CONTENT
}`,
      explain: [
        'Pada tuple <code>(StatusCode, HeaderMap, Json(payload))</code>, elemen pertama menentukan status HTTP, elemen kedua menyuntikkan header, dan elemen terakhir menjadi body response.',
        'Untuk response kosong seperti penghapusan data, cukup kembalikan <code>StatusCode::NO_CONTENT</code> atau unit type <code>()</code> (yang otomatis menghasilkan <code>200 OK</code> tanpa body).'
      ]
    },
    {
      type: 'example',
      title: 'Membuat Tipe Response Kustom dengan IntoResponse',
      lang: 'rust',
      output: false,
      code: `use axum::{
    http::{HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use serde::Serialize;

pub struct ApiCreated<T> {
    pub location: String,
    pub data: T,
}

impl<T: Serialize> IntoResponse for ApiCreated<T> {
    fn into_response(self) -> Response {
        let mut res = (
            StatusCode::CREATED,
            Json(serde_json::json!({
                "success": true,
                "data": self.data
            })),
        )
            .into_response();

        if let Ok(val) = HeaderValue::from_str(&self.location) {
            res.headers_mut().insert("location", val);
        }
        res
    }
}

pub async fn create_account() -> ApiCreated<&'static str> {
    ApiCreated {
        location: "/api/v1/users/1".to_string(),
        data: "Akun berhasil didaftarkan",
    }
}`,
      explain: [
        'Membungkus pola response yang berulang menjadi struct seperti <code>ApiCreated&lt;T&gt;</code> menjaga keseragaman kontrak JSON dan header <code>Location</code> di seluruh endpoint.',
        'Jika suatu handler memiliki beberapa cabang keluaran berbeda (misalnya sukses mengembalikan <code>ApiCreated</code> atau gagal mengembalikan <code>400</code>), gunakan <code>Result&lt;ApiCreated&lt;T&gt;, AppError&gt;</code>—karena <code>Result&lt;T, E&gt;</code> otomatis mengimplementasikan <code>IntoResponse</code> selama <code>T</code> dan <code>E</code> sama-sama <code>IntoResponse</code>!'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Pemilih Status Code & Builder IntoResponse',
      lang: 'html',
      hint: 'Pilih skenario endpoint untuk melihat kombinasi StatusCode, Header, dan return type Rust yang tepat.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  select { width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; margin-top: 6px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 10px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="card">
    <b>Skenario Endpoint API</b>
    <select id="sc">
      <option value="create">Registrasi user / buat produk baru</option>
      <option value="read">Ambil detail produk</option>
      <option value="delete">Hapus produk sukses</option>
      <option value="async">Proses impor CSV di background</option>
      <option value="unauth">Token JWT tidak dikirim</option>
      <option value="forbid">User biasa mengakses endpoint admin</option>
    </select>
    <pre id="out"></pre>
  </div>
  <script>
    var data = {
      create: { code: '201 Created', rust: '(StatusCode::CREATED, [("location", "/api/v1/users/1")], Json(user))', note: 'Sertakan data hasil pembuatan dan header Location bila perlu.' },
      read:   { code: '200 OK', rust: 'Json(product)', note: 'Json<T> otomatis memakai status 200 OK dan Content-Type: application/json.' },
      delete: { code: '204 No Content', rust: 'StatusCode::NO_CONTENT', note: 'Hapus resource tidak perlu mengirim body JSON.' },
      async:  { code: '202 Accepted', rust: '(StatusCode::ACCEPTED, Json(job_ticket))', note: 'Memberi tahu client bahwa job sudah masuk antrean.' },
      unauth: { code: '401 Unauthorized', rust: '(StatusCode::UNAUTHORIZED, Json(err))', note: 'Kredensial tidak ada, salah, atau kedaluwarsa.' },
      forbid: { code: '403 Forbidden', rust: '(StatusCode::FORBIDDEN, Json(err))', note: 'Identitas dikenali, tetapi role/permission tidak mencukupi.' }
    };
    function render() {
      var d = data[document.getElementById('sc').value];
      document.getElementById('out').textContent =
        'HTTP Status: ' + d.code + '\\n' +
        'Return Axum: ' + d.rust + '\\n\\nCatatan: ' + d.note;
    }
    document.getElementById('sc').onchange = render;
    render();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Array Tuple untuk Header Statis yang Ringkas',
      text: '<p>Jika hanya ingin menyisipkan 1–2 header statis, Anda tidak wajib membuat <code>HeaderMap::new()</code>. Cukup kembalikan tuple seperti <code>(StatusCode::CREATED, [("x-api-version", "v1")], Json(data))</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Semua Cabang impl IntoResponse Harus Bertipe Sama',
      text: '<p>Di Rust, fungsi yang mengembalikan <code>impl IntoResponse</code> tidak boleh mengembalikan <code>Json</code> di satu cabang <code>if</code> dan <code>StatusCode</code> di cabang <code>else</code> tanpa <code>.into_response()</code> atau <code>Result&lt;T, E&gt;</code>. Untuk kondisi sukses vs gagal, selalu kembalikan <code>Result&lt;T, AppError&gt;</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['IntoResponse', 'Trait inti Axum untuk mengonversi nilai kembalian handler menjadi HTTP Response lengkap.'],
        ['Tuple Response', 'Kombinasi (StatusCode, Headers, Body) yang langsung diterima Axum sebagai Response HTTP.'],
        ['StatusCode', 'Enum representasi kode status HTTP dari crate http (mis. 200, 201, 204, 400, 404).'],
        ['201 Created', 'Status sukses khusus saat server berhasil menciptakan resource baru.'],
        ['204 No Content', 'Status sukses tanpa body response, umum dipakai pada operasi DELETE.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan <code>cargo run --example fase03_extractor_response</code> di <code>examples/axum-podman</code>.</li><li>Kirim request registrasi valid: <code>curl -i -X POST http://localhost:3000/register -H "Content-Type: application/json" -d \'{"name":"Rina","email":"rina@company.id"}\'</code> dan amati status <code>201 Created</code> serta header <code>x-api-version: v1</code>.</li><li>Kirim email tanpa karakter <code>@</code> dan amati bagaimana handler mengembalikan error <code>400 Bad Request</code> melalui <code>Result</code>.</li><li><b>Checkpoint:</b> Anda menguasai pembentukan response, header kustom, implementasi <code>IntoResponse</code>, dan pemilihan status code HTTP.</li></ol>'
    }
  ],
  recap: [
    'Semua nilai kembalian handler di Axum diproses melalui trait IntoResponse.',
    'Tuple (StatusCode, HeaderMap, Json(data)) mempermudah pengiriman status dan header sekaligus.',
    'Result<T, E> adalah cara paling idiomatis memisahkan jalur sukses dan error di handler.',
    'Bedakan penggunaan 200, 201, 202, 204 untuk sukses dan 400, 401, 403, 404, 422, 500 untuk kondisi error.'
  ]
});
