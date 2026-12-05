/* ============================================================
   Pelajaran Axum — 15: Performa, Keamanan, Observability & Podman
   (Fase 11: Performa, Keamanan, dan Production)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'performa-keamanan-observability-podman',
  title: 'Performa, Keamanan, Observability & Deployment Podman',
  chapter: 'Arsitektur, Produksi & Proyek Akhir',
  duration: '18 menit',
  intro: [
    'Kode yang berjalan lancar di laptop belum tentu siap menghadapi trafik nyata. Di Fase 11 roadmap, kita memperkuat tiga pilar operasional aplikasi Axum: <b>Performa</b> (concurrency Tokio, non-blocking I/O, pool tuning), <b>Keamanan</b> (rate limiting, security headers, batas ukuran body, CORS ketat, secret management), dan <b>Observability</b> (structured logging <code>tracing</code> dengan request ID).',
    'Selain itu, binary Rust perlu dikemas secara efisien menggunakan <b>Dockerfile multi-stage</b>: tahap <i>builder</i> memakai image <code>rust:1-slim</code> untuk mengompilasi <code>cargo build --release</code> dengan optimasi LTO, lalu binary tunggalnya disalin ke image <code>debian:bookworm-slim</code> berukuran kecil yang berjalan sebagai user <b>non-root</b>.',
    'Pada pelajaran ini kita juga memasang <b>Nginx reverse proxy</b> di depan Axum di dalam <b>Podman Compose</b> sebagai lapis pertahanan tambahan untuk buffering koneksi, rate limiting tepi, terminasi TLS/HTTPS, serta header keamanan.'
  ],
  objectives: [
    'Membedakan concurrency vs parallelism di Tokio dan menghindari operasi blocking di async handler',
    'Menerapkan rate limiting, security headers, CORS origin whitelist, dan batas body request',
    'Mengaktifkan structured JSON logging dengan tracing dan tracing-subscriber saat production',
    'Membangun image release multi-stage dan mengorkestrasi API + MariaDB + Nginx via Podman Compose'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Arsitektur Deployment Podman Production-Ready</h3><p>Saat dijalankan lewat <code>podman compose up --build -d</code> di <code>examples/axum-podman</code>, tiga container bekerja sama dalam satu network terisolasi:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 190" width="760" role="img" aria-label="Arsitektur Container Podman Compose: Client -> Nginx Proxy -> Axum API -> MariaDB"><rect x="14" y="50" width="126" height="86" rx="8" class="u-box"/><text x="77" y="84" class="u-title">Client / HTTPS</text><text x="77" y="106" class="u-sub" text-anchor="middle">Port 8081</text><line x1="144" y1="93" x2="184" y2="93" class="u-line" marker-end="url(#u-arrow)"/><rect x="188" y="42" width="166" height="102" rx="8" class="u-box"/><text x="271" y="74" class="u-title">Nginx Proxy</text><text x="271" y="96" class="u-lbl" text-anchor="middle">Rate Limit &amp; Headers</text><text x="271" y="116" class="u-sub" text-anchor="middle">X-Forwarded-For</text><line x1="358" y1="93" x2="398" y2="93" class="u-line" marker-end="url(#u-arrow)"/><rect x="402" y="34" width="174" height="118" rx="8" class="u-hl"/><text x="489" y="68" class="u-title">Axum API (:8080)</text><text x="489" y="92" class="u-lbl" text-anchor="middle">User Non-Root + Release</text><text x="489" y="112" class="u-lbl" text-anchor="middle">JSON Tracing + /health</text><text x="489" y="132" class="u-sub" text-anchor="middle">STOPSIGNAL SIGTERM</text><line x1="580" y1="93" x2="618" y2="93" class="u-line" marker-end="url(#u-arrow)"/><rect x="622" y="45" width="124" height="96" rx="8" class="u-box"/><text x="684" y="80" class="u-title">MariaDB 11.4</text><text x="684" y="104" class="u-sub" text-anchor="middle">Volume Persisten</text></svg></div><figcaption class="fig-cap"><b>Gambar 15.1</b> — Topologi 3-container di <code>examples/axum-podman/compose.yaml</code> dengan healthcheck berurutan dan reverse proxy Nginx.</figcaption></figure>'
    },
    {
      type: 'example',
      title: 'Structured JSON Tracing, Rate Limit & Security Headers',
      lang: 'rust',
      output: false,
      code: `use axum::{extract::Request, http::{header, HeaderValue}, middleware::Next, response::Response};
use tracing_subscriber::EnvFilter;

pub fn init_tracing(is_production: bool) {
    let filter = EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| EnvFilter::new("info,tower_http=info,sqlx=warn"));

    if is_production {
        // Output JSON agar mudah diindeks oleh ELK / Loki / CloudWatch
        tracing_subscriber::fmt().with_env_filter(filter).json().init();
    } else {
        tracing_subscriber::fmt().with_env_filter(filter).init();
    }
}

pub async fn security_headers_middleware(req: Request, next: Next) -> Response {
    let mut res = next.run(req).await;
    let headers = res.headers_mut();
    headers.insert(header::X_CONTENT_TYPE_OPTIONS, HeaderValue::from_static("nosniff"));
    headers.insert(header::X_FRAME_OPTIONS, HeaderValue::from_static("DENY"));
    headers.insert(
        header::HeaderName::from_static("referrer-policy"),
        HeaderValue::from_static("strict-origin-when-cross-origin"),
    );
    res
}`,
      explain: [
        'Saat <code>APP_ENV=production</code>, <code>tracing_subscriber</code> mencetak log terstruktur berformat JSON sehingga timestamp, level log, <code>x-request-id</code>, dan durasi request mudah di-parse alat monitoring.',
        'Jangan pernah mencatat password, header <code>Authorization</code>, atau token ke dalam log (<code>tracing::info!</code>) agar kredensial tidak bocor ke sistem log.'
      ]
    },
    {
      type: 'example',
      title: 'Dockerfile Multi-Stage & Profil Release Cargo (examples/axum-podman/Dockerfile)',
      lang: 'bash',
      output: false,
      code: `# 1. Bangun image container langsung dengan Podman
cd examples/axum-podman
podman build -t axum-company-api .

# 2. Atau jalankan seluruh stack (MariaDB + Axum API + Nginx) dengan healthcheck
podman compose up --build -d

# 3. Cek ukuran image dan status healthcheck
podman images axum-company-api
podman compose ps

# 4. Uji lewat Nginx Reverse Proxy di port 8081 (termasuk rate limit & security headers)
curl -i http://localhost:8081/health`,
      explain: [
        'Profil <code>[profile.release]</code> di <code>Cargo.toml</code> memakai <code>opt-level = 3</code>, <code>lto = "thin"</code>, dan <code>strip = true</code> sehingga ukuran binary akhir jauh lebih ramping dan cepat.',
        'Tahap runtime <code>debian:bookworm-slim</code> berjalan sebagai user non-root <code>app</code> (UID 10001) dan mendefinisikan <code>STOPSIGNAL SIGTERM</code> agar graceful shutdown bekerja otomatis saat container dihentikan.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Checklist Production Readiness & Performa Tokio',
      lang: 'html',
      hint: 'Centang praktik terbaik performa, keamanan, dan observability untuk menghitung skor kesiapan production API Axum.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: block; margin: 6px 0; font-size: 12.5px; cursor: pointer; }
  .bar { height: 10px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin: 10px 0; }
  .fill { height: 100%; background: #16a34a; transition: width 0.2s; }
</style>
</head>
<body>
  <div class="card">
    <b>Checklist Production Readiness: <span id="pct">100%</span></b>
    <div class="bar"><div class="fill" id="fill" style="width:100%"></div></div>
    <label><input type="checkbox" class="chk" checked> Gunakan spawn_blocking untuk Argon2 / CPU-heavy task</label>
    <label><input type="checkbox" class="chk" checked> Batasi ukuran body (RequestBodyLimitLayer) &amp; timeout</label>
    <label><input type="checkbox" class="chk" checked> Pasang Rate Limiting di Axum &amp; Nginx Reverse Proxy</label>
    <label><input type="checkbox" class="chk" checked> Aktifkan JSON structured logging + X-Request-Id</label>
    <label><input type="checkbox" class="chk" checked> Multi-stage release build + user non-root + SIGTERM</label>
    <label><input type="checkbox" class="chk" checked> CORS whitelist origin &amp; JWT_SECRET dari env produksi</label>
  </div>
  <script>
    var chks = Array.from(document.querySelectorAll('.chk'));
    function calc() {
      var ok = chks.filter(function(c) { return c.checked; }).length;
      var p = Math.round((ok / chks.length) * 100);
      document.getElementById('pct').textContent = p + '% (' + ok + '/' + chks.length + ')';
      document.getElementById('fill').style.width = p + '%';
    }
    chks.forEach(function(c) { c.onchange = calc; });
    calc();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Nginx atau Caddy di Depan Axum untuk Terminasi TLS/HTTPS',
      text: '<p>Meskipun Axum bisa melayani TLS langsung, di lingkungan container Podman jauh lebih praktis menyerahkan terminasi HTTPS, kompresi tepi, dan sertifikat Let\'s Encrypt ke reverse proxy seperti Nginx atau HAProxy, sementara komunikasi internal proxy &rarr; Axum berjalan cepat di jaringan container privat.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Memblokir Executor Tokio dengan std::thread::sleep atau I/O Sinkron',
      text: '<p>Memanggil <code>std::thread::sleep</code>, membaca file besar sinkron dengan <code>std::fs</code>, atau menjalankan hashing berat tanpa <code>spawn_blocking</code> akan membekukan seluruh task lain yang berbagi thread worker yang sama. Selalu gunakan <code>tokio::time::sleep</code>, <code>tokio::fs</code>, atau <code>tokio::task::spawn_blocking</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Concurrency vs Parallelism', 'Concurrency adalah mengelola banyak task secara bersamaan (switching async); parallelism adalah mengeksekusinya di banyak core CPU sekaligus.'],
        ['Structured Logging', 'Mencatat log dalam format terstruktur (seperti JSON) dengan pasangan key-value agar mudah diquery di tool observability.'],
        ['Multi-Stage Build', 'Teknik Dockerfile memisahkan tahap kompilasi (SDK Rust besar) dan tahap runtime (Debian slim kecil berisi binary saja).'],
        ['Rate Limiting', 'Pembatasan jumlah request per IP/klien dalam jendela waktu tertentu untuk melindungi server dari abuse atau DoS.'],
        ['Reverse Proxy', 'Server perantara (Nginx) yang menerima trafik publik, menegakkan TLS/rate limit, lalu meneruskannya ke backend Axum.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan stack lengkap di <code>examples/axum-podman</code> menggunakan <code>podman compose up --build -d</code>.</li><li>Akses endpoint melalui Nginx Reverse Proxy di port <code>8081</code>: <code>curl -i http://localhost:8081/api/v1/products</code> dan perhatikan header keamanan <code>x-content-type-options</code> serta <code>x-frame-options</code>.</li><li>Pantau log container API lewat <code>podman compose logs -f api</code> saat Anda mengirim beberapa request dan uji healthcheck via <code>podman compose ps</code>.</li><li><b>Checkpoint:</b> Aplikasi Axum Anda siap production: ringan dalam container non-root, terpantau oleh tracing, terlindungi rate limit, dan berjalan di belakang reverse proxy.</li></ol>'
    }
  ],
  recap: [
    'Hindari blocking I/O atau CPU-heavy work langsung di async handler; gunakan tokio::fs dan spawn_blocking.',
    'Lengkapi keamanan produksi dengan RequestBodyLimitLayer, TimeoutLayer, RateLimiter, security headers, dan CORS whitelist.',
    'Aktifkan tracing JSON dan Request ID agar setiap request dapat dilacak end-to-end di production.',
    'Kemas binary release dalam multi-stage Dockerfile non-root dan jalankan di belakang Nginx reverse proxy via Podman Compose.'
  ]
});
