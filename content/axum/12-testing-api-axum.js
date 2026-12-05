/* ============================================================
   Pelajaran Axum — 12: Testing API Axum dengan tower::ServiceExt
   (Fase 9.1: Unit & Integration Testing)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'testing-api-axum',
  title: 'Testing API Axum dengan tower::ServiceExt & Database Test',
  chapter: 'Testing & Dokumentasi API',
  duration: '16 menit',
  intro: [
    'Salah satu keuntungan besar arsitektur Axum di atas Tower adalah kemudahan pengujian. Anda <b>tidak perlu membuka port TCP sungguhan</b> untuk menguji routing, extractor, validasi, error handling, middleware, maupun autentikasi.',
    'Karena <code>Router</code> mengimplementasikan <code>tower::Service</code>, Anda cukup memanggil metode <code>app.oneshot(request).await</code> dari trait <code>tower::ServiceExt</code> untuk menyuntikkan objek <code>http::Request</code> langsung ke router dan memeriksa status code, header, serta body JSON response-nya.',
    'Pada pelajaran ini Anda mempelajari cara memisahkan fungsi pembangun router di <code>lib.rs</code> agar dapat diuji oleh <code>tests/</code>, menggunakan <code>http_body_util::BodyExt</code> untuk membaca body response, serta strategi memakai database test terpisah di Podman.'
  ],
  objectives: [
    'Menulis integration test router Axum tanpa menjalankan TCP server memakai tower::ServiceExt::oneshot',
    'Memeriksa HTTP status code, header keamanan, dan body JSON menggunakan http-body-util',
    'Menguji validasi payload (422), fallback 404, autentikasi 401, RBAC 403, dan rate limit 429',
    'Menyiapkan database test terpisah di Podman dengan fixture & cleanup yang aman'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Mengapa Memisahkan lib.rs dan main.rs?</h3><p>File integration test di direktori <code>tests/*.rs</code> Rust hanya dapat mengimpor item publik dari crate library (<code>src/lib.rs</code>), bukan dari biner (<code>src/main.rs</code>). Oleh karena itu, simpan perakitan <code>AppState</code> dan <code>build_router(state)</code> di modul library, sementara <code>main.rs</code> cukup menginisialisasi tracing, koneksi database, dan memanggil <code>axum::serve</code>.</p>'
    },
    {
      type: 'example',
      title: 'Menguji Validasi, RBAC & OpenAPI dengan tower::ServiceExt::oneshot',
      lang: 'rust',
      output: false,
      code: `use axum::{body::Body, http::{header, Request, StatusCode}};
use http_body_util::BodyExt;
use serde_json::Value;
use tower::ServiceExt;

#[tokio::test]
async fn register_validation_returns_422_json() {
    let (app, _cfg) = test_app(100);

    let req = Request::builder()
        .method("POST")
        .uri("/api/v1/auth/register")
        .header(header::CONTENT_TYPE, "application/json")
        .body(Body::from(r#"{"name":"A","email":"salah","password":"123"}"#))
        .unwrap();

    let res = app.oneshot(req).await.unwrap();
    assert_eq!(res.status(), StatusCode::UNPROCESSABLE_ENTITY);

    let bytes = res.into_body().collect().await.unwrap().to_bytes();
    let json: Value = serde_json::from_slice(&bytes).unwrap();
    assert_eq!(json["success"], false);
    assert_eq!(json["message"], "Validation failed");
    assert!(json["errors"]["email"].is_array());
}

#[tokio::test]
async fn staff_token_cannot_access_admin_users() {
    let (app, cfg) = test_app(100);
    let token = make_jwt(&cfg, 2, "staff");

    let res = app
        .oneshot(
            Request::builder()
                .uri("/api/v1/users")
                .header(header::AUTHORIZATION, format!("Bearer {token}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(res.status(), StatusCode::FORBIDDEN);
}`,
      explain: [
        '<code>app.oneshot(req)</code> mengonsumsi kepemilikan router untuk satu kali panggilan; bila ingin memanggil beberapa request berturut-turut dalam satu fungsi test, gunakan <code>app.clone().oneshot(...)</code>.',
        'Trait <code>BodyExt</code> dari <code>http-body-util</code> mengumpulkan stream body asinkron menjadi <code>Bytes</code> untuk di-parse oleh <code>serde_json</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Strategi Database Test Terpisah dengan Podman & Cleanup',
      lang: 'bash',
      output: false,
      code: `# 1. Jalankan suite test unit/router (tanpa butuh DB menyala)
cd examples/axum-podman
cargo test

# 2. Untuk test E2E ke database sungguhan, siapkan DB test terpisah di container MariaDB Podman:
podman compose exec db mariadb -uroot -proot-local -e "CREATE DATABASE IF NOT EXISTS axum_company_test;"

# 3. Jalankan test dengan DATABASE_URL mengarah ke database test (jangan pernah ke DB dev/prod!)
DATABASE_URL="mysql://root:root-local@127.0.0.1:3306/axum_company_test" cargo test -- --test-threads=1`,
      explain: [
        'Memakai database khusus <code>axum_company_test</code> menjaga data pengembangan dan produksi tetap aman meskipun test melakukan <code>TRUNCATE</code> atau penghapusan fixture.',
        'Jika test berinteraksi dengan database yang sama, gunakan transaksi per test yang di-rollback atau flag <code>--test-threads=1</code> agar antar test tidak saling berebut baris data.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Runner Integration Test Suite (ServiceExt)',
      lang: 'html',
      hint: 'Klik tombol untuk mensimulasikan eksekusi 6 skenario test di examples/axum-podman/tests/api_tests.rs.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  button { padding: 7px 12px; background: #16a34a; color: #fff; border: 0; border-radius: 6px; cursor: pointer; font-weight: 600; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 10px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="card">
    <button id="run">▶ Jalankan Simulasi cargo test</button>
    <pre id="out">Klik tombol di atas untuk menjalankan test...</pre>
  </div>
  <script>
    var cases = [
      'test root_and_health_return_ok_with_security_headers ... ok',
      'test unknown_route_uses_json_fallback_404 ... ok',
      'test register_validation_returns_consistent_422_json ... ok',
      'test admin_users_endpoint_enforces_auth_and_rbac ... ok',
      'test openapi_spec_and_docs_ui_are_served ... ok',
      'test rate_limiter_blocks_excess_requests ... ok'
    ];
    document.getElementById('run').onclick = function() {
      var out = ['Running tests/api_tests.rs (tower::ServiceExt oneshot)', ''];
      cases.forEach(function(c) { out.push(c); });
      out.push('');
      out.push('test result: ok. 6 passed; 0 failed; 0 ignored');
      document.getElementById('out').textContent = out.join('\\n');
    };
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan connect_lazy() untuk Menguji Router Tanpa Koneksi DB Aktif',
      text: '<p>Pada test yang hanya memeriksa validasi DTO, 404 fallback, OpenAPI JSON, atau penolakan JWT 401/403, Anda bisa membuat <code>MySqlPoolOptions::new().connect_lazy(url)</code> sehingga test berjalan super cepat tanpa harus terhubung ke MariaDB terlebih dahulu.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Menjalankan Reset/Migrate Test ke Database Produksi',
      text: '<p>Selalu periksa variabel <code>DATABASE_URL</code> di skrip CI maupun <code>.env.test</code>. Pastikan database test memiliki nama berbeda (mis. <code>axum_company_test</code>) dan buat guard di kode helper test agar menolak berjalan jika nama database tidak mengandung kata <code>test</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['tower::ServiceExt', 'Trait ekstensi Tower yang menyediakan metode oneshot() untuk memanggil Router di dalam test.'],
        ['oneshot()', 'Mengirim satu Request ke Service/Router dalam memori tanpa membuka port TCP.'],
        ['BodyExt', 'Trait dari crate http-body-util untuk mengumpulkan byte body response menjadi slice/Vec.'],
        ['connect_lazy()', 'Membuat MySqlPool SQLx tanpa langsung membuka koneksi TCP saat inisialisasi.'],
        ['Fixture', 'Data awal yang disiapkan sebelum test berjalan dan dibersihkan setelah test selesai.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Masuk ke <code>examples/axum-podman</code> dan jalankan <code>cargo test</code>.</li><li>Buka file <code>tests/api_tests.rs</code> dan pelajari bagaimana setiap kasus uji (health, 404, validasi 422, RBAC 401/403, OpenAPI, rate limiter 429) ditulis dengan <code>oneshot()</code>.</li><li>Tambahkan satu test baru di <code>tests/api_tests.rs</code> untuk memverifikasi bahwa <code>POST /api/v1/products</code> tanpa token mengembalikan status <code>401 Unauthorized</code>.</li><li><b>Checkpoint:</b> Anda mampu menulis integration test bermakna untuk seluruh lapisan Axum tanpa overhead server TCP.</li></ol>'
    }
  ],
  recap: [
    'Pisahkan build_router(state) di src/lib.rs agar dapat diimpor langsung oleh integration test di tests/.',
    'tower::ServiceExt::oneshot memungkinkan pengujian endpoint, extractor, middleware, dan RBAC langsung di memori.',
    'Gunakan connect_lazy() untuk test non-DB yang cepat, serta database khusus *_test dengan cleanup untuk test query penuh.',
    'Verifikasi tidak hanya status sukses (200/201), tetapi juga jalur error (401, 403, 404, 422, 429).'
  ]
});
