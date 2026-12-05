/* ============================================================
   Pelajaran Axum — 08: Integrasi Database Asinkron dengan SQLx
   (Fase 7.1: Integrasi Database, Pool, Query Aman & Migrasi)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'integrasi-database-sqlx',
  title: 'Integrasi Database Asinkron dengan SQLx & Migrasi',
  chapter: 'REST API & Database',
  duration: '18 menit',
  intro: [
    'Untuk membangun API yang persisten, handler Axum harus berkomunikasi dengan database secara asinkron agar tidak memblokir thread worker Tokio. Ekosistem Rust memiliki beberapa pilihan populer seperti <b>SQLx</b> (async SQL toolkit dengan query terparameter) dan <b>SeaORM</b>.',
    'Di tutorial ini kita memakai <b>SQLx</b> yang terhubung ke database <b>MariaDB</b> di dalam container <b>Podman</b>. Connection pool (<code>MySqlPool</code>) dibuat sekali saat aplikasi startup, dikonfigurasi lewat environment variable <code>DATABASE_URL</code>, dan disimpan di dalam <code>AppState</code>.',
    'Pada pelajaran ini Anda mempelajari setup MariaDB via Podman Compose, pengaturan connection pool dan timeout, penulisan migrasi SQL berversi, mapping row database (<code>FromRow</code>) yang terpisah dari DTO API, serta pencegahan SQL injection menggunakan parameterized query.'
  ],
  objectives: [
    'Menjalankan database MariaDB menggunakan Podman Compose dan menghubungkannya lewat DATABASE_URL',
    'Mengonfigurasi MySqlPoolOptions (max_connections dan acquire_timeout) lalu menyimpannya di AppState',
    'Menjalankan migrasi database berversi menggunakan sqlx::migrate! saat startup',
    'Memisahkan model database (FromRow) dari DTO API serta menulis parameterized query yang kebal SQL injection'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Memisahkan Model Database dan DTO API</h3><p>Kesalahan umum pemula adalah mengembalikan struct tabel database langsung sebagai JSON response API. Mengapa harus dipisah?</p><ul><li><b>Keamanan:</b> Tabel <code>users</code> menyimpan kolom sensitif <code>password_hash</code>—DTO <code>UserResponse</code> tidak boleh memilikinya.</li><li><b>Fleksibilitas:</b> Satu endpoint sering menggabungkan kolom dari dua tabel (misalnya <code>products JOIN categories</code> membawa field <code>category_name</code>).</li><li><b>Stabilitas Kontrak:</b> Mengubah nama kolom di SQL tidak otomatis merusak kontrak JSON yang sudah dipakai frontend.</li></ul>'
    },
    {
      type: 'example',
      title: 'Menyalakan database MariaDB dengan Podman Compose',
      lang: 'bash',
      output: false,
      code: `cd examples/axum-podman
cp .env.example .env

# Jalankan hanya service MariaDB di background
podman compose up -d db

# Pastikan container db sehat
podman compose ps

# Jalankan aplikasi utama (otomatis migrasi + seed data awal)
cargo run --bin axum-api`,
      explain: [
        'Dengan <code>podman compose up -d db</code>, MariaDB 11.4 berjalan terisolasi di port <code>3306</code> dengan data persisten di volume <code>axum-db-data</code>.',
        'Saat <code>axum-api</code> dijalankan, aplikasi otomatis menjalankan seluruh file SQL di folder <code>migrations/</code> melalui <code>sqlx::migrate!("./migrations").run(&amp;pool)</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Konfigurasi Connection Pool & Migrasi di src/lib.rs',
      lang: 'rust',
      output: false,
      code: `use anyhow::{Context, Result};
use sqlx::mysql::MySqlPoolOptions;
use sqlx::MySqlPool;
use std::time::Duration;

pub async fn connect_db(database_url: &str, max_conn: u32, timeout_secs: u64) -> Result<MySqlPool> {
    MySqlPoolOptions::new()
        .max_connections(max_conn)
        .acquire_timeout(Duration::from_secs(timeout_secs))
        .connect(database_url)
        .await
        .context("Gagal terhubung ke database MariaDB")
}

pub async fn run_migrations(pool: &MySqlPool) -> Result<()> {
    sqlx::migrate!("./migrations")
        .run(pool)
        .await
        .context("Gagal menjalankan migrasi database")
}`,
      explain: [
        '<code>max_connections</code> membatasi jumlah koneksi bersamaan agar tidak melebihi kapasitas MariaDB, sementara <code>acquire_timeout</code> mencegah request menggantung selamanya saat pool penuh.',
        '<code>sqlx::migrate!("./migrations")</code> menyematkan (<i>embed</i>) file migrasi ke dalam binary Rust saat kompilasi, sehingga container produksi tidak butuh folder migrasi terpisah.'
      ]
    },
    {
      type: 'example',
      title: 'Parameterized Query dengan FromRow & Penanganan Unique Constraint',
      lang: 'rust',
      output: false,
      code: `use chrono::{DateTime, Utc};
use sqlx::{FromRow, MySqlPool};

#[derive(Debug, FromRow)]
pub struct CategoryRow {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub created_at: DateTime<Utc>,
}

pub async fn find_category_by_slug(
    pool: &MySqlPool,
    slug: &str,
) -> Result<Option<CategoryRow>, sqlx::Error> {
    // SELALU gunakan placeholder ? dan .bind() — JANGAN format!() input user ke SQL
    sqlx::query_as::<_, CategoryRow>(
        "SELECT id, name, slug, created_at FROM categories WHERE slug = ?",
    )
    .bind(slug)
    .fetch_optional(pool)
    .await
}`,
      explain: [
        'Placeholder <code>?</code> (MySQL/MariaDB) dengan <code>.bind(slug)</code> mengirim nilai parameter secara terpisah dari perintah SQL, sehingga SQL injection mustahil terjadi.',
        'Pada <code>examples/axum-podman/src/errors/mod.rs</code>, error database seperti duplicate entry (<code>23000</code>) otomatis dipetakan ke <code>409 Conflict</code> melalui <code>impl From&lt;sqlx::Error&gt; for AppError</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Parameterized Query vs SQL Injection',
      lang: 'html',
      hint: 'Ketik input pencarian (coba masukkan payload serangan seperti \' OR \'1\'=\'1) untuk membandingkan query format string vs parameterized binding.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  input { width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; margin-top: 6px; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 8px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="card">
    <b>Input Parameter Slug / Search dari User</b>
    <input id="inp" value="elektronik' OR '1'='1">
    <pre id="out"></pre>
  </div>
  <script>
    var inp = document.getElementById('inp');
    function update() {
      var v = inp.value;
      document.getElementById('out').textContent =
        '1. BAHAYA (format! string langsung — rentan SQL Injection):\\n' +
        '   SELECT * FROM categories WHERE slug = \x27' + v + '\x27\\n' +
        '   -> Kondisi OR \x271\x27=\x271 mengubah logika query!\\n\\n' +
        '2. AMAN (SQLx .bind(v) — Parameterized Query):\\n' +
        '   Prepared SQL : SELECT * FROM categories WHERE slug = ?\\n' +
        '   Bound Param 1: ' + JSON.stringify(v) + '\\n' +
        '   -> Database memperlakukan seluruh string sebagai nilai literal.';
    }
    inp.oninput = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Cek Kesiapan Database dengan Endpoint /ready',
      text: '<p>Bedakan endpoint liveness (<code>GET /health</code> yang hanya mengecek proses HTTP hidup) dengan readiness (<code>GET /ready</code> yang menjalankan <code>SELECT 1</code> ke <code>MySqlPool</code>). Di Podman/Kubernetes, readiness memastikan trafik tidak dikirim ke API sebelum koneksi database siap.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Menggabungkan Input Sorting ke Query Tanpa Whitelist',
      text: '<p>Placeholder SQL (<code>?</code>) hanya bisa dipakai untuk <b>nilai data</b>, bukan untuk nama kolom pada <code>ORDER BY</code>. Jika endpoint mendukung parameter <code>?sort=price_asc</code>, selalu petakan string tersebut dengan blok <code>match</code> ke konstanta SQL yang sudah pasti aman.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['SQLx', 'Library SQL async murni Rust yang mendukung MySQL/MariaDB, PostgreSQL, dan SQLite.'],
        ['MySqlPool', 'Kumpulan koneksi database siap pakai yang dikelola secara asinkron dan aman dibagikan lewat AppState.'],
        ['Parameterized Query', 'Teknik memisahkan template SQL dan data nilai memakai placeholder ? untuk mencegah SQL injection.'],
        ['FromRow', 'Derive macro SQLx untuk memetakan kolom baris hasil query langsung ke struct model Rust.'],
        ['Migration', 'Skrip SQL bernomor urut (0001_..., 0002_...) untuk melacak perubahan skema tabel secara konsisten.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan MariaDB lewat Podman: <code>cd examples/axum-podman &amp;&amp; podman compose up -d db</code>.</li><li>Salin <code>.env.example</code> menjadi <code>.env</code> lalu jalankan <code>cargo run --bin axum-api</code>.</li><li>Uji endpoint readiness: <code>curl -s http://localhost:8080/ready</code> dan pastikan responsnya menunjukkan <code>mariadb-connected</code>.</li><li><b>Checkpoint:</b> Anda berhasil menghubungkan Axum ke MariaDB dalam Podman menggunakan SQLx pool, migrasi otomatis, dan query aman.</li></ol>'
    }
  ],
  recap: [
    'Buat connection pool SQLx sekali saat startup dengan batas max_connections dan acquire_timeout, lalu simpan di AppState.',
    'Selalu pisahkan struct model database (FromRow) dari DTO request/response API.',
    'Gunakan parameterized query (.bind()) untuk semua nilai input dan match whitelist untuk kolom ORDER BY.',
    'Jalankan migrasi skema otomatis lewat sqlx::migrate! agar database di Podman maupun produksi selalu sinkron.'
  ]
});
