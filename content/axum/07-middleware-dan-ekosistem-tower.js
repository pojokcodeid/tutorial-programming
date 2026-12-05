/* ============================================================
   Pelajaran Axum — 07: Middleware, Tower Service & tower-http
   (Fase 6: Middleware dan Ekosistem Tower)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'middleware-dan-ekosistem-tower',
  title: 'Middleware, Tower Service & tower-http Layers',
  chapter: 'Middleware & Tower',
  duration: '16 menit',
  intro: [
    'Kebutuhan seperti logging HTTP, CORS, batas ukuran body, request timeout, kompresi, hingga penyisipan <code>X-Request-Id</code> berlaku untuk banyak endpoint sekaligus (<i>cross-cutting concerns</i>). Menulis logika tersebut di setiap handler akan membuat kode kotor dan rawan terlupa.',
    'Alih-alih membuat sistem middleware sendiri, Axum mengadopsi penuh ekosistem <b>Tower</b> dan <b>tower-http</b>. Setiap <code>Router</code> di Axum pada dasarnya adalah sebuah <code>tower::Service</code>, sehingga Anda dapat membungkusnya dengan berbagai layer siap pakai lewat metode <code>.layer(...)</code>.',
    'Pada pelajaran ini Anda mempelajari cara kerja <code>tower::Service</code> secara konseptual, memasang layer populer dari <code>tower-http</code>, menulis middleware kustom menggunakan <code>axum::middleware::from_fn</code>, serta memahami urutan eksekusi layer yang sering menjebak pemula.'
  ],
  objectives: [
    'Memahami konsep tower::Service dan bagaimana .layer() membungkus Router Axum',
    'Mengonfigurasi CorsLayer, TraceLayer, TimeoutLayer, RequestBodyLimitLayer, CompressionLayer, dan RequestId',
    'Membuat middleware kustom menggunakan axum::middleware::from_fn dan Next',
    'Memahami urutan eksekusi layer dari luar ke dalam (model bawang) serta perbedaan global vs per-route layer'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Model Bawang: Urutan Eksekusi .layer() di Axum</h3><p>Saat Anda memanggil <code>.layer(A).layer(B)</code> secara berurutan pada sebuah <code>Router</code>, layer yang ditambahkan <b>belakangan (B) membungkus layer yang lebih dulu (A)</b>. Artinya, request masuk dari <b>B terlebih dahulu</b> baru ke <b>A</b>, lalu menuju handler, dan response kembali keluar melalui A kemudian B.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 190" width="760" role="img" aria-label="Urutan eksekusi layer Tower dari luar ke dalam"><rect x="16" y="24" width="728" height="144" rx="14" class="u-box"/><text x="380" y="48" class="u-title">1. SetRequestIdLayer + CorsLayer (paling luar — .layer() paling akhir)</text><rect x="52" y="60" width="656" height="94" rx="12" class="u-box"/><text x="380" y="82" class="u-lbl" text-anchor="middle">2. LimitBody + TimeoutLayer + TraceLayer</text><rect x="110" y="94" width="540" height="48" rx="10" class="u-hl"/><text x="380" y="123" class="u-title">3. Custom Middleware + Axum Router &amp; Handler</text></svg></div><figcaption class="fig-cap"><b>Gambar 7.1</b> — <code>SetRequestIdLayer</code> diletakkan paling akhir di kode agar menjadi lapisan terluar sehingga <code>TraceLayer</code> sudah memiliki <code>x-request-id</code> saat mencatat log.</figcaption></figure>'
    },
    {
      type: 'example',
      title: 'Memasang stack tower-http + custom middleware di main.rs',
      lang: 'rust',
      output: false,
      code: `use axum::{
    extract::Request,
    http::{HeaderName, HeaderValue, StatusCode},
    middleware::{self, Next},
    response::Response,
    routing::get,
    Router,
};
use std::time::{Duration, Instant};
use tower_http::{
    compression::CompressionLayer,
    cors::CorsLayer,
    limit::RequestBodyLimitLayer,
    request_id::{MakeRequestUuid, PropagateRequestIdLayer, SetRequestIdLayer},
    timeout::TimeoutLayer,
    trace::TraceLayer,
};

async fn response_time_middleware(req: Request, next: Next) -> Response {
    let start = Instant::now();
    let mut res = next.run(req).await;
    let elapsed_ms = start.elapsed().as_millis().to_string();
    if let Ok(val) = HeaderValue::from_str(&elapsed_ms) {
        res.headers_mut().insert("x-response-time-ms", val);
    }
    res
}

pub fn build_with_layers() -> Router {
    let req_id = HeaderName::from_static("x-request-id");

    Router::new()
        .route("/ping", get(|| async { "pong" }))
        // Layer dalam: berjalan setelah filter keamanan luar
        .layer(middleware::from_fn(response_time_middleware))
        .layer(TraceLayer::new_for_http())
        .layer(CompressionLayer::new())
        .layer(TimeoutLayer::with_status_code(
            StatusCode::REQUEST_TIMEOUT,
            Duration::from_secs(30),
        ))
        .layer(RequestBodyLimitLayer::new(2 * 1024 * 1024))
        .layer(CorsLayer::permissive())
        // Layer paling luar: buat & sebarkan x-request-id lebih dulu
        .layer(PropagateRequestIdLayer::new(req_id.clone()))
        .layer(SetRequestIdLayer::new(req_id, MakeRequestUuid))
}`,
      explain: [
        '<code>SetRequestIdLayer</code> dijalankan paling awal saat request datang sehingga <code>x-request-id</code> sudah tersedia di header sebelum <code>TraceLayer</code> membuat span log.',
        '<code>PropagateRequestIdLayer</code> menyalin header <code>x-request-id</code> dari request ke response HTTP agar client dapat melaporkan ID tersebut saat terjadi kendala.',
        '<code>middleware::from_fn</code> memungkinkan Anda menulis logika sebelum dan sesudah <code>next.run(req).await</code> dengan sintaks async biasa.'
      ]
    },
    {
      type: 'example',
      title: 'Perbedaan middleware global vs per-route (route_layer)',
      lang: 'rust',
      output: false,
      code: `use axum::{middleware, routing::get, Router};

pub fn mixed_routes() -> Router {
    let protected = Router::new()
        .route("/admin/stats", get(|| async { "stats" }))
        // Hanya berlaku untuk route di sub-router protected
        .route_layer(middleware::from_fn(response_time_middleware));

    Router::new()
        .route("/health", get(|| async { "ok" }))
        .merge(protected)
}`,
      explain: [
        '<code>.layer()</code> pada router utama membungkus seluruh route (termasuk fallback), sedangkan memasang layer pada sub-router atau memakai <code>.route_layer()</code> membatasi efek middleware hanya pada endpoint yang cocok.',
        'Gunakan <code>.route_layer()</code> jika Anda tidak ingin middleware autentikasi ikut berjalan pada endpoint 404 atau <code>/health</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Urutan Eksekusi Layer Bawang Tower',
      lang: 'html',
      hint: 'Aktifkan/nonaktifkan layer dan lihat urutan eksekusi saat request masuk serta response keluar.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: inline-block; margin-right: 14px; font-weight: 600; font-size: 12px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 10px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="card">
    <b>Pilih Layer Aktif (diurutkan dari luar ke dalam)</b>
    <div style="margin-top:8px;">
      <label><input type="checkbox" id="c_reqid" checked> RequestId</label>
      <label><input type="checkbox" id="c_cors" checked> CorsLayer</label>
      <label><input type="checkbox" id="c_limit" checked> BodyLimit (2MB)</label>
      <label><input type="checkbox" id="c_trace" checked> TraceLayer</label>
      <label><input type="checkbox" id="c_time" checked> Custom Timing</label>
    </div>
    <pre id="out"></pre>
  </div>
  <script>
    function draw() {
      var list = [];
      if (document.getElementById('c_reqid').checked) list.push('SetRequestIdLayer');
      if (document.getElementById('c_cors').checked) list.push('CorsLayer');
      if (document.getElementById('c_limit').checked) list.push('RequestBodyLimitLayer');
      if (document.getElementById('c_trace').checked) list.push('TraceLayer');
      if (document.getElementById('c_time').checked) list.push('response_time_middleware');

      var lines = ['ALUR REQUEST MASUK:'];
      list.forEach(function(l, i) { lines.push('  ' + (i + 1) + '. -> masuk ' + l); });
      lines.push('  ' + (list.length + 1) + '. [HANDLER AXUM DIEKSEKUSI]');
      lines.push('');
      lines.push('ALUR RESPONSE KELUAR:');
      list.slice().reverse().forEach(function(l, i) { lines.push('  ' + (i + 1) + '. <- keluar ' + l); });
      document.getElementById('out').textContent = lines.join('\\n');
    }
    ['c_reqid','c_cors','c_limit','c_trace','c_time'].forEach(function(id) {
      document.getElementById(id).onchange = draw;
    });
    draw();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan from_fn_with_state jika Middleware Membutuhkan AppState',
      text: '<p>Jika middleware Anda butuh mengakses database pool, konfigurasi JWT, atau rate limiter di dalam <code>AppState</code>, gunakan <code>middleware::from_fn_with_state(state.clone(), my_middleware)</code> dan terima <code>State(state): State&lt;AppState&gt;</code> sebagai parameter pertama fungsi middleware.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Gunakan CorsLayer::permissive() di Lingkungan Produksi',
      text: '<p><code>CorsLayer::permissive()</code> mengizinkan semua origin, method, dan header (termasuk wildcard) sehingga cocok hanya untuk eksperimen lokal. Pada aplikasi produksi, batasi origin secara eksplisit menggunakan <code>AllowOrigin::list(...)</code> sesuai daftar domain frontend Anda.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['tower::Service', 'Trait abstraksi inti yang menerima Request secara async dan mengembalikan Response.'],
        ['layer()', 'Metode untuk membungkus Router dengan satu lapisan middleware Tower atau fungsi Axum.'],
        ['tower-http', 'Crate resmi berisi middleware HTTP siap pakai seperti CORS, Trace, Compression, Timeout, dan BodyLimit.'],
        ['from_fn', 'Helper Axum untuk menulis middleware memakai fungsi async biasa dengan parameter (Request, Next).'],
        ['RequestId', 'Identifier unik per request (UUID) untuk melacak log sebuah transaksi HTTP dari awal sampai akhir.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan contoh Fase 6 dengan <code>cargo run --example fase06_middleware</code> di <code>examples/axum-podman</code>.</li><li>Kirim request dengan <code>curl -i http://localhost:3000/ping</code> dan periksa apakah header <code>x-request-id</code> serta <code>x-response-time-ms</code> muncul pada response.</li><li>Buka <code>examples/axum-podman/src/main.rs</code> dan amati urutan pemasangan <code>TraceLayer</code>, <code>CompressionLayer</code>, <code>TimeoutLayer</code>, <code>RequestBodyLimitLayer</code>, <code>CorsLayer</code>, dan <code>SetRequestIdLayer</code>.</li><li><b>Checkpoint:</b> Anda memahami konsep Tower Service, urutan eksekusi layer, dan implementasi middleware kustom di Axum.</li></ol>'
    }
  ],
  recap: [
    'Axum memanfaatkan penuh trait tower::Service dan crate tower-http untuk seluruh kebutuhan middleware HTTP.',
    'Urutan .layer() bekerja seperti kulit bawang: layer yang dipasang paling akhir dieksekusi paling luar.',
    'Gunakan SetRequestIdLayer dan PropagateRequestIdLayer paling luar agar setiap log tracing membawa request ID.',
    'Gunakan middleware::from_fn atau from_fn_with_state untuk membuat middleware kustom tanpa boilerplate trait Tower.'
  ]
});
