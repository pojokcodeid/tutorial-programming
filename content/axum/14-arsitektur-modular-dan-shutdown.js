/* ============================================================
   Pelajaran Axum — 14: Arsitektur Modular & Graceful Shutdown
   (Fase 10: Arsitektur Aplikasi Axum)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'arsitektur-modular-dan-shutdown',
  title: 'Arsitektur Modular Skala Produksi & Graceful Shutdown',
  chapter: 'Arsitektur, Produksi & Proyek Akhir',
  duration: '16 menit',
  intro: [
    'Menulis seluruh route, query SQL, dan validasi di dalam satu file <code>main.rs</code> masih terasa nyaman saat aplikasi baru memiliki 3 endpoint. Namun ketika jumlah endpoint tumbuh menjadi 30+ dengan banyak developer, kode monolitik tersebut cepat menjadi sulit dirawat.',
    'Pada Fase 10 roadmap, kita memisahkan tanggung jawab menjadi layer yang jelas: <b>Routes</b> (pemetaan URL), <b>Handlers</b> (urusan HTTP & extractor), <b>Services</b> (aturan bisnis), <b>Repositories</b> (query SQLx), <b>Models</b> (baris DB), <b>DTO</b> (kontrak JSON & validasi), <b>Middleware</b>, dan <b>Errors</b>.',
    'Selain modularisasi, aplikasi produksi wajib menerapkan <b>Graceful Shutdown</b>—ketika Podman mengirim sinyal <code>SIGTERM</code> saat deploy ulang atau restart, Axum berhenti menerima koneksi baru dan menunggu request yang sedang berjalan selesai dengan rapi.'
  ],
  objectives: [
    'Memisahkan tanggung jawab antara route, handler, service, repository, model, dan DTO',
    'Menyusun modul berdasarkan domain fitur dengan prefix versi /api/v1',
    'Menerapkan graceful shutdown pada axum::serve untuk menangani SIGINT (Ctrl+C) dan SIGTERM',
    'Memahami manajemen konfigurasi multi-environment (development, testing, production) dan kapan memakai Cargo workspace'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Batas Tanggung Jawab Tiap Layer (Arsitektur Modular)</h3><p>Prinsip utamanya adalah menjaga <b>handler tetap kurus</b>: handler hanya mengekstrak input HTTP, memanggil satu metode pada service, lalu mengembalikan response HTTP. Logika bisnis berada di <i>service</i>, dan perintah SQL terkurung di <i>repository</i>.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 190" width="760" role="img" aria-label="Aliran dependensi antar layer Route, Handler, Service, Repository, dan Database"><rect x="14" y="45" width="122" height="90" rx="8" class="u-box"/><text x="75" y="78" class="u-title">Routes</text><text x="75" y="102" class="u-sub" text-anchor="middle">/api/v1/...</text><line x1="140" y1="90" x2="170" y2="90" class="u-line" marker-end="url(#u-arrow)"/><rect x="174" y="45" width="130" height="90" rx="8" class="u-box"/><text x="239" y="78" class="u-title">Handlers</text><text x="239" y="102" class="u-sub" text-anchor="middle">Extractor + DTO</text><line x1="308" y1="90" x2="338" y2="90" class="u-line" marker-end="url(#u-arrow)"/><rect x="342" y="45" width="134" height="90" rx="8" class="u-hl"/><text x="409" y="78" class="u-title">Services</text><text x="409" y="102" class="u-sub" text-anchor="middle">Business Rules</text><line x1="480" y1="90" x2="510" y2="90" class="u-line" marker-end="url(#u-arrow)"/><rect x="514" y="45" width="134" height="90" rx="8" class="u-box"/><text x="581" y="78" class="u-title">Repositories</text><text x="581" y="102" class="u-sub" text-anchor="middle">SQLx Queries</text><line x1="652" y1="90" x2="678" y2="90" class="u-line" marker-end="url(#u-arrow)"/><rect x="682" y="55" width="66" height="70" rx="8" class="u-box"/><text x="715" y="95" class="u-title">DB</text></svg></div><figcaption class="fig-cap"><b>Gambar 14.1</b> — Aliran satu arah dari layer HTTP luar (Routes &amp; Handlers) menuju inti bisnis (Services) dan akses data (Repositories).</figcaption></figure>'
    },
    {
      type: 'example',
      title: 'Struktur Proyek Modular examples/axum-podman/src/',
      lang: 'text',
      output: false,
      code: `src/
├── main.rs            # Entry point biner, tracing, CORS, graceful shutdown
├── lib.rs             # connect_db, run_migrations, seed_initial_data
├── docs.rs            # Spesifikasi OpenAPI (utoipa)
├── config/mod.rs      # AppConfig dari env (dev / test / prod)
├── app/state.rs       # AppState: dependency injection seluruh service
├── errors/mod.rs      # AppError + IntoResponse terpusat
├── dto/               # Kontrak JSON request/response + ValidatedJson
├── models/            # Struct row database (sqlx::FromRow)
├── repositories/      # Query SQLx terparameter & transaksi
├── services/          # Aturan bisnis, Argon2, JWT, rotasi token
├── middleware/        # AuthUser/AdminUser extractor, rate limit, security headers
├── handlers/          # Handler HTTP tipis per domain
└── routes/            # Router modular per domain + /api/v1 + fallback`,
      explain: [
        'Struktur ini mengikuti persis contoh arsitektur Fase 10 di roadmap dan sudah berjalan nyata di <code>examples/axum-podman</code>.',
        'Setiap folder memiliki <code>mod.rs</code> yang mengekspor sub-modul domain (<code>auth</code>, <code>user</code>, <code>product</code>) sehingga perubahan pada satu fitur tidak mengacaukan fitur lain.'
      ]
    },
    {
      type: 'example',
      title: 'Implementasi Graceful Shutdown (Ctrl+C & SIGTERM Podman)',
      lang: 'rust',
      output: false,
      code: `pub async fn run_server(listener: tokio::net::TcpListener, app: axum::Router) {
    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await
        .expect("server error");
}

async fn shutdown_signal() {
    let ctrl_c = async {
        tokio::signal::ctrl_c()
            .await
            .expect("gagal memasang handler Ctrl+C");
    };

    #[cfg(unix)]
    let terminate = async {
        tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
            .expect("gagal memasang handler SIGTERM")
            .recv()
            .await;
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    }
    tracing::info!("sinyal shutdown diterima, menuntaskan request aktif...");
}`,
      explain: [
        'Di lingkungan Linux/Podman, perintah <code>podman stop</code> atau <code>podman compose down</code> mengirim sinyal <code>SIGTERM</code> terlebih dahulu sebelum membunuh container secara paksa (<code>SIGKILL</code>).',
        'Dengan <code>.with_graceful_shutdown(shutdown_signal())</code>, Axum menghentikan penerimaan koneksi baru namun membiarkan request yang sedang memproses transaksi database selesai dengan aman.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Pemetaan Layer & Siklus Graceful Shutdown',
      lang: 'html',
      hint: 'Picu sinyal SIGTERM saat ada request aktif untuk melihat bagaimana graceful shutdown mencegah pemutusan koneksi mendadak.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  button { padding: 7px 12px; background: #0284c7; color: #fff; border: 0; border-radius: 6px; cursor: pointer; font-weight: 600; margin-right: 6px; }
  button.stop { background: #dc2626; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 10px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="card">
    <button id="req">Simulasikan Request Aktif (1.2s)</button>
    <button id="sig" class="stop">Kirim SIGTERM (podman compose down)</button>
    <pre id="log">Server status: RUNNING (menerima koneksi di 0.0.0.0:8080)</pre>
  </div>
  <script>
    var active = 0;
    var draining = false;
    var log = document.getElementById('log');
    function add(msg) { log.textContent += '\\n' + msg; }
    document.getElementById('req').onclick = function() {
      if (draining) { add('[REJECT] Connection refused — server sedang draining shutdown'); return; }
      active++;
      add('[REQ #' + active + '] Masuk -> Handler -> Service -> DB Transaction...');
      var id = active;
      setTimeout(function() {
        add('[REQ #' + id + '] Selesai -> 200 OK terkirim ke client');
        active--;
        if (draining && active === 0) add('[SHUTDOWN] Semua request selesai -> server berhenti rapi (exit 0).');
      }, 1200);
    };
    document.getElementById('sig').onclick = function() {
      draining = true;
      add('[SIGNAL] SIGTERM diterima! Berhenti menerima koneksi baru...');
      if (active === 0) add('[SHUTDOWN] Tidak ada request aktif -> langsung exit 0.');
      else add('[WAIT] Menunggu ' + active + ' request aktif selesai...');
    };
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Kapan Perlu Memecah Proyek Menjadi Cargo Workspace?',
      text: '<p>Untuk satu layanan API berukuran kecil hingga menengah, satu crate dengan modul terpisah sudah ideal dan cepat dikompilasi. Pertimbangkan <b>Cargo Workspace</b> hanya ketika proyek benar-benar memiliki beberapa biner terpisah (mis. <code>api-server</code>, <code>queue-worker</code>, dan crate <code>shared-domain</code>) yang berbagi tipe data.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari Over-Engineering & Abstraksi Trait yang Tidak Perlu',
      text: '<p>Di Rust, membungkus setiap repository dengan <code>async_trait</code> dan <code>Box&lt;dyn Repo&gt;</code> padahal hanya ada satu implementasi SQLx akan memperlambat kompilasi dan memperumit lifetime. Mulai dengan struct konkret sederhana seperti <code>ProductRepository</code>; buat abstraksi trait hanya bila memang dibutuhkan oleh lebih dari satu implementasi nyata.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Handler Tipis', 'Prinsip di mana handler hanya membaca HTTP input, memanggil service, dan memformat HTTP response.'],
        ['Service Layer', 'Lapisan yang menampung aturan bisnis, orkestrasi transaksi, hashing password, dan pembuatan token.'],
        ['Repository Layer', 'Lapisan pembungkus akses database SQLx sehingga detail query SQL tidak tersebar ke handler.'],
        ['Graceful Shutdown', 'Mekanisme menghentikan server secara halus dengan menyelesaikan request yang sedang diproses sebelum keluar.'],
        ['Cargo Workspace', 'Pengelompokan beberapa package Rust yang saling terkait dalam satu repositori dan berbagi Cargo.lock.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Telusuri seluruh struktur folder <code>examples/axum-podman/src/</code> dan lacak alur sebuah request <code>POST /api/v1/products</code> dari <code>routes/product.rs</code> &rarr; <code>handlers/product.rs</code> &rarr; <code>services/product.rs</code> &rarr; <code>repositories/product.rs</code>.</li><li>Jalankan <code>cargo run --bin axum-api</code> (dengan container <code>db</code> menyala), lalu tekan <code>Ctrl+C</code> dan perhatikan log <code>"server berhasil melakukan graceful shutdown"</code>.</li><li>Buka <code>examples/axum-podman/src/config/mod.rs</code> dan amati validasi khusus saat <code>APP_ENV=production</code> (wajib <code>JWT_SECRET</code> minimal 32 karakter).</li><li><b>Checkpoint:</b> Anda memahami arsitektur modular Axum yang bersih tanpa over-abstraction serta penerapan graceful shutdown.</li></ol>'
    }
  ],
  recap: [
    'Pisahkan tanggung jawab menjadi Routes, Handlers, Services, Repositories, Models, DTO, Middleware, dan Errors.',
    'Jaga handler tetap kurus; letakkan aturan bisnis di Service dan query SQLx di Repository.',
    'Pasang with_graceful_shutdown() untuk menangani Ctrl+C dan SIGTERM dari Podman tanpa memutus request aktif.',
    'Hindari abstraksi trait berlebihan jika struktur modul konkret sudah bersih dan mudah diuji.'
  ]
});
