/* ============================================================
   Pelajaran Axum — 01: Pengenalan Axum, Ekosistem & Setup Podman
   (Fase 1: Pengenalan Axum dan Proyek Pertama)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'pengenalan-axum-dan-podman',
  title: 'Pengenalan Axum, Ekosistem & Setup Podman',
  chapter: 'Fondasi & Routing',
  duration: '15 menit',
  intro: [
    '<b>Axum</b> adalah web framework modern untuk Rust yang dibangun langsung oleh tim Tokio. Alih-alih menciptakan abstraksi middleware sendiri dari nol, Axum berdiri di atas tiga fondasi utama ekosistem async Rust: <b>Tokio</b> (async runtime), <b>Hyper</b> (engine HTTP tingkat rendah), dan <b>Tower</b> (abstraksi Service & middleware).',
    'Keunggulan utama Axum adalah <b>ergonomi tanpa magic</b>: handler cukup berupa fungsi <code>async</code> biasa yang menerima parameter ber-type-safe (<i>extractor</i>) dan mengembalikan tipe apa pun yang mengimplementasikan <code>IntoResponse</code>. Semua pencocokan tipe diperiksa oleh compiler Rust sebelum server dijalankan.',
    'Pada pelajaran pembuka ini kita membedah posisi Axum di ekosistem Rust, alur request HTTP hingga response dikirim, cara membuat proyek Cargo baru, mengelola konfigurasi via environment variable, serta menjalankan lab proyek menggunakan <b>Podman</b>.'
  ],
  objectives: [
    'Menjelaskan peran Tokio, Hyper, Tower, dan Axum dalam arsitektur server HTTP Rust',
    'Membuat proyek Cargo baru dengan dependency axum, tokio, dan serde',
    'Menjalankan server HTTP menggunakan TcpListener dan axum::serve pada host/port dari environment variable',
    'Menjalankan lab Axum dan database MariaDB secara terisolasi menggunakan Podman Compose'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Posisi Axum: Tokio, Hyper, dan Tower</h3><p>Saat satu request HTTP datang ke server Axum, request tersebut melewati empat lapisan yang saling melengkapi. Anda tidak perlu menghafal internal Hyper atau Tower di hari pertama, namun memahami batas tanggung jawab tiap lapisan akan sangat membantu saat membaca dokumentasi dan error compiler.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 200" width="760" role="img" aria-label="Arsitektur lapisan Tokio, Hyper, Tower, dan Axum"><rect x="16" y="42" width="150" height="110" rx="10" class="u-box"/><text x="91" y="72" class="u-title">1. Tokio</text><text x="91" y="96" class="u-lbl" text-anchor="middle">Async Runtime</text><text x="91" y="116" class="u-sub" text-anchor="middle">TcpListener &amp; Task</text><line x1="170" y1="97" x2="202" y2="97" class="u-line" marker-end="url(#u-arrow)"/><rect x="206" y="42" width="150" height="110" rx="10" class="u-box"/><text x="281" y="72" class="u-title">2. Hyper</text><text x="281" y="96" class="u-lbl" text-anchor="middle">Protokol HTTP/1 &amp; 2</text><text x="281" y="116" class="u-sub" text-anchor="middle">Parse Bytes -&gt; Req</text><line x1="360" y1="97" x2="392" y2="97" class="u-line" marker-end="url(#u-arrow)"/><rect x="396" y="42" width="160" height="110" rx="10" class="u-box"/><text x="476" y="72" class="u-title">3. Tower</text><text x="476" y="96" class="u-lbl" text-anchor="middle">Trait Service &amp; Layer</text><text x="476" y="116" class="u-sub" text-anchor="middle">Timeout, CORS, Trace</text><line x1="560" y1="97" x2="592" y2="97" class="u-line" marker-end="url(#u-arrow)"/><rect x="596" y="34" width="150" height="126" rx="10" class="u-hl"/><text x="671" y="68" class="u-title">4. Axum</text><text x="671" y="94" class="u-lbl" text-anchor="middle">Router &amp; Extractor</text><text x="671" y="114" class="u-lbl" text-anchor="middle">Handler &amp; IntoResponse</text><text x="671" y="136" class="u-sub" text-anchor="middle">Type-safe Web API</text></svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — Alur request masuk dari socket TCP (Tokio), di-parse menjadi objek HTTP (Hyper), melewati middleware (Tower), lalu ditangani oleh Router dan Handler (Axum).</figcaption></figure><table><thead><tr><th>Komponen</th><th>Fungsi Utama</th></tr></thead><tbody><tr><td><b>Tokio</b></td><td>Menjalankan executor asinkron, I/O jaringan (<code>TcpListener</code>), timer, dan penjadwalan task ringan.</td></tr><tr><td><b>Hyper</b></td><td>Mengimplementasikan spesifikasi HTTP/1.1 dan HTTP/2 secara cepat serta aman dari celah parsing.</td></tr><tr><td><b>Tower</b></td><td>Menyediakan trait <code>Service&lt;Request&gt;</code> sehingga middleware (timeout, limit, CORS, logging) dapat disusun lintas framework.</td></tr><tr><td><b>Axum</b></td><td>Menyediakan <code>Router</code>, <i>extractors</i> ergonomis, manajemen <code>State</code>, dan trait <code>IntoResponse</code>.</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Membuat proyek Cargo baru & memasang dependency Axum',
      lang: 'toml',
      output: false,
      code: `# Perintah terminal: cargo new axum-hello && cd axum-hello
# Isi file Cargo.toml:
[package]
name = "axum-hello"
version = "0.1.0"
edition = "2021"

[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }`,
      explain: [
        '<code>axum = "0.8"</code> adalah rilis modern Axum yang menggunakan sintaks path parameter kurung kurawal (<code>/{id}</code>) sesuai standar routing terkini.',
        '<code>tokio</code> dengan fitur <code>["full"]</code> mengaktifkan macro <code>#[tokio::main]</code>, <code>TcpListener</code>, sinyal shutdown, serta timer.',
        '<code>serde</code> dengan fitur <code>derive</code> dipakai untuk serialisasi struct Rust menjadi JSON response.'
      ]
    },
    {
      type: 'example',
      title: 'Server Axum pertama: GET / dan GET /health dengan env config',
      lang: 'rust',
      output: false,
      code: `use axum::{routing::get, Json, Router};
use serde::Serialize;
use tokio::net::TcpListener;

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
    service: &'static str,
}

async fn welcome() -> &'static str {
    "Selamat datang di server Rust Axum!"
}

async fn health() -> Json<HealthResponse> {
    Json(HealthResponse {
        status: "ok",
        service: "axum-company-api",
    })
}

#[tokio::main]
async fn main() {
    let host = std::env::var("APP_HOST").unwrap_or_else(|_| "0.0.0.0".to_string());
    let port = std::env::var("APP_PORT").unwrap_or_else(|_| "8080".to_string());
    let addr = format!("{host}:{port}");

    let app = Router::new()
        .route("/", get(welcome))
        .route("/health", get(health));

    let listener = TcpListener::bind(&addr)
        .await
        .expect("gagal bind ke alamat TCP");

    println!("Server berjalan di http://{addr}");
    axum::serve(listener, app)
        .await
        .expect("server berhenti dengan error");
}`,
      explain: [
        'Fungsi <code>welcome()</code> dan <code>health()</code> adalah handler asinkron. Axum otomatis mengonversi <code>&amp;\'static str</code> menjadi response <code>text/plain</code> dan <code>Json&lt;T&gt;</code> menjadi <code>application/json</code>.',
        'Konfigurasi <code>APP_HOST</code> dan <code>APP_PORT</code> dibaca dari environment variable agar binary yang sama bisa berjalan di laptop lokal maupun di dalam container Podman.'
      ]
    },
    {
      type: 'example',
      title: 'Menjalankan contoh proyek Fase 1 dan stack Podman Compose',
      lang: 'bash',
      output: false,
      code: `# 1. Masuk ke folder contoh proyek Podman
cd examples/axum-podman

# 2. Jalankan contoh Fase 1 langsung dengan Cargo (tanpa DB)
cargo run --example fase01_hello

# 3. Uji endpoint di terminal lain
curl -i http://localhost:3000/
curl -s http://localhost:3000/health

# 4. Atau jalankan seluruh stack (MariaDB + Axum API + Nginx) dengan Podman
podman compose up --build -d
podman compose ps
curl -s http://localhost:8080/health`,
      explain: [
        'Contoh mini <code>fase01_hello</code> cocok untuk eksperimen cepat Fase 1 tanpa harus menunggu database menyala.',
        'Saat Anda menjalankan <code>podman compose up --build -d</code>, Podman membangun container Rust multi-stage dan menautkannya dengan MariaDB serta Nginx secara terisolasi.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Alur Request & Konfigurasi Server Axum',
      lang: 'html',
      hint: 'Ubah environment variable dan pilih endpoint untuk melihat alur request melewati Tokio, Hyper, Tower, hingga Handler Axum.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; margin: 8px 0 4px; font-size: 12px; }
  input, select { width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; }
  button { margin-top: 10px; padding: 7px 12px; background: #ea580c; color: #fff; border: 0; border-radius: 6px; cursor: pointer; font-weight: 600; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; overflow-x: auto; margin-top: 8px; }
</style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <b>Environment &amp; Request</b>
      <label>APP_HOST</label>
      <input id="host" value="0.0.0.0">
      <label>APP_PORT</label>
      <input id="port" value="8080">
      <label>Endpoint</label>
      <select id="path">
        <option value="/">GET /</option>
        <option value="/health">GET /health</option>
        <option value="/unknown">GET /unknown</option>
      </select>
      <button id="send">Kirim Request</button>
    </div>
    <div class="card">
      <b>Trace Eksekusi &amp; Response</b>
      <pre id="out"></pre>
    </div>
  </div>
  <script>
    function run() {
      var h = document.getElementById('host').value || '0.0.0.0';
      var p = document.getElementById('port').value || '8080';
      var path = document.getElementById('path').value;
      var lines = [
        '1. Tokio TcpListener::bind("' + h + ':' + p + '")',
        '2. Hyper parse HTTP/1.1 GET ' + path,
        '3. Tower Service::call() meneruskan ke Axum Router'
      ];
      if (path === '/') {
        lines.push('4. Handler welcome() -> 200 OK (text/plain)');
        lines.push('Body: "Selamat datang di server Rust Axum!"');
      } else if (path === '/health') {
        lines.push('4. Handler health() -> 200 OK (application/json)');
        lines.push('Body: {"status":"ok","service":"axum-company-api"}');
      } else {
        lines.push('4. Tidak ada route cocok -> 404 Not Found');
      }
      document.getElementById('out').textContent = lines.join('\\n');
    }
    document.getElementById('send').onclick = run;
    run();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan cargo check Saat Mengembangkan Kode',
      text: '<p>Kompilasi penuh Rust membutuhkan waktu saat mengoptimalkan dependency. Gunakan <code>cargo check</code> saat menulis kode untuk memeriksa kesalahan tipe secara instan, lalu jalankan <code>cargo run</code> hanya ketika siap menguji server.</p>'
    },
    {
      type: 'warn',
      title: 'Perbedaan Bind 127.0.0.1 vs 0.0.0.0 di Dalam Container Podman',
      text: '<p>Jika aplikasi di dalam container Podman melakukan bind ke <code>127.0.0.1:8080</code>, server hanya mendengarkan loopback internal container dan port forwarding Podman (<code>-p 8080:8080</code>) akan gagal terhubung. Selalu gunakan <code>APP_HOST=0.0.0.0</code> saat menjalankan server di dalam container.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Tokio', 'Async runtime Rust yang mengelola event loop, I/O jaringan, dan task konkuren.'],
        ['Hyper', 'Library HTTP berkecepatan tinggi yang menjadi mesin protokol di bawah Axum.'],
        ['Tower', 'Abstraksi trait Service dan Layer untuk membangun middleware yang modular dan composable.'],
        ['TcpListener', 'Socket TCP asinkron milik Tokio yang menerima koneksi masuk sebelum diserahkan ke axum::serve.'],
        ['Handler', 'Fungsi async Rust yang memproses request pada route tertentu dan mengembalikan response.'],
        ['Podman Compose', 'Orkestrator container rootless untuk menjalankan layanan Rust Axum, MariaDB, dan Nginx bersamaan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Masuk ke direktori <code>examples/axum-podman</code> dan jalankan <code>cargo run --example fase01_hello</code>.</li><li>Ubah port menggunakan environment variable: <code>PORT=4000 cargo run --example fase01_hello</code> lalu akses <code>curl http://localhost:4000/health</code>.</li><li>Jalankan <code>podman compose up --build -d</code> di <code>examples/axum-podman</code> dan periksa apakah <code>curl http://localhost:8080/health</code> mengembalikan JSON sehat.</li><li><b>Checkpoint:</b> Anda memahami hubungan Tokio-Hyper-Tower-Axum serta dapat menjalankan server Axum secara lokal maupun via Podman.</li></ol>'
    }
  ],
  recap: [
    'Axum menggabungkan Tokio (runtime), Hyper (HTTP), dan Tower (middleware) menjadi web framework yang type-safe tanpa macro berat.',
    'Server Axum minimal cukup merangkai Router::new().route(...), melakukan bind TcpListener, lalu memanggil axum::serve(listener, app).',
    'Membaca host dan port dari environment variable membuat aplikasi portabel antara host lokal dan container Podman.',
    'Di dalam container Podman, aplikasi wajib melakukan bind ke 0.0.0.0 agar port mapping ke host dapat menerima koneksi.'
  ]
});
