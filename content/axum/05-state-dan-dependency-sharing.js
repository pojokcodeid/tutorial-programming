/* ============================================================
   Pelajaran Axum — 05: Application State, Arc & Dependency Sharing
   (Fase 4: State dan Dependency Sharing)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'state-dan-dependency-sharing',
  title: 'Application State, Arc & Dependency Sharing',
  chapter: 'State, Error & Validasi',
  duration: '15 menit',
  intro: [
    'Aplikasi backend nyata tidak bekerja sendirian—setiap handler perlu mengakses konfigurasi aplikasi, connection pool database, atau instance service (seperti <code>UserService</code> dan <code>ProductService</code>). Di Axum, pembagian dependensi lintas handler dan router dilakukan secara eksplisit melalui <b>Application State</b>.',
    'Cara kerjanya sangat aman: Anda membuat struct <code>AppState</code>, menginisialisasinya sekali saat startup, lalu mendaftarkannya ke router memakai <code>.with_state(state)</code>. Handler mana pun cukup menambahkan parameter <code>State(state): State&lt;AppState&gt;</code> untuk mengambilnya.',
    'Pada pelajaran ini kita membahas syarat <code>Clone + Send + Sync</code> pada state, kapan perlu memakai <code>Arc&lt;T&gt;</code>, pemisahan state menggunakan <code>FromRef</code>, serta mengapa global mutable state harus dihindari.'
  ],
  objectives: [
    'Membangun struct AppState yang berisi konfigurasi, database pool, dan service domain',
    'Mendaftarkan state ke router via with_state() dan membacanya lewat extractor State<AppState>',
    'Memahami mengapa state wajib mengimplementasikan Clone, Send, dan Sync serta peran Arc',
    'Memecah sub-state menggunakan derive FromRef agar handler tidak bergantung pada seluruh AppState'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Mengapa AppState Wajib Clone + Send + Sync?</h3><p>Setiap koneksi HTTP di Tokio dapat diproses oleh thread worker yang berbeda secara bersamaan. Axum mengkloning (<code>clone()</code>) instance state setiap kali memanggil handler atau layer yang membutuhkannya. Agar kloning tersebut sangat murah (sekadar menyalin pointer atomic reference count), field yang berat di dalam <code>AppState</code> dibungkus dengan <code>Arc</code> atau sudah menggunakan pool internal seperti <code>sqlx::MySqlPool</code> (yang di dalamnya memang sudah <code>Arc</code>).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 190" width="760" role="img" aria-label="Inisialisasi AppState dan pembagian ke Router serta Handler"><rect x="16" y="34" width="210" height="120" rx="10" class="u-hl"/><text x="121" y="64" class="u-title">AppState (Startup)</text><text x="121" y="88" class="u-lbl" text-anchor="middle">config: Arc&lt;AppConfig&gt;</text><text x="121" y="108" class="u-lbl" text-anchor="middle">db: MySqlPool (Arc)</text><text x="121" y="128" class="u-lbl" text-anchor="middle">services: Arc&lt;...Service&gt;</text><line x1="230" y1="68" x2="310" y2="52" class="u-line" marker-end="url(#u-arrow)"/><line x1="230" y1="95" x2="310" y2="95" class="u-line" marker-end="url(#u-arrow)"/><line x1="230" y1="122" x2="310" y2="138" class="u-line" marker-end="url(#u-arrow)"/><rect x="314" y="24" width="200" height="44" rx="8" class="u-box"/><text x="414" y="51" class="u-lbl" text-anchor="middle">Auth Router (State&lt;AppState&gt;)</text><rect x="314" y="74" width="200" height="44" rx="8" class="u-box"/><text x="414" y="101" class="u-lbl" text-anchor="middle">User Router (State&lt;AppState&gt;)</text><rect x="314" y="124" width="200" height="44" rx="8" class="u-box"/><text x="414" y="151" class="u-lbl" text-anchor="middle">Product Router (State&lt;AppState&gt;)</text><line x1="518" y1="95" x2="578" y2="95" class="u-line" marker-end="url(#u-arrow)"/><rect x="582" y="52" width="160" height="86" rx="10" class="u-box"/><text x="662" y="84" class="u-title">Tanpa Copy Besar</text><text x="662" y="106" class="u-lbl" text-anchor="middle">Clone hanya salin</text><text x="662" y="124" class="u-sub" text-anchor="middle">pointer Arc (8 byte)</text></svg></div><figcaption class="fig-cap"><b>Gambar 5.1</b> — <code>AppState</code> dibuat sekali saat boot dan dibagikan ke seluruh router via <code>with_state(state)</code> tanpa menduplikasi koneksi maupun konfigurasi.</figcaption></figure>'
    },
    {
      type: 'example',
      title: 'Struktur AppState produksi di examples/axum-podman/src/app/state.rs',
      lang: 'rust',
      output: false,
      code: `use sqlx::MySqlPool;
use std::sync::Arc;

use crate::config::AppConfig;
use crate::repositories::product::ProductRepository;
use crate::repositories::user::UserRepository;
use crate::services::auth::AuthService;
use crate::services::product::ProductService;
use crate::services::user::UserService;

#[derive(Clone)]
pub struct AppState {
    pub config: Arc<AppConfig>,
    pub db: MySqlPool,
    pub auth_service: Arc<AuthService>,
    pub user_service: Arc<UserService>,
    pub product_service: Arc<ProductService>,
}

impl AppState {
    pub fn new(config: AppConfig, db: MySqlPool) -> Self {
        let user_repo = UserRepository::new(db.clone());
        let product_repo = ProductRepository::new(db.clone());

        Self {
            auth_service: Arc::new(AuthService::new(user_repo.clone(), config.clone())),
            user_service: Arc::new(UserService::new(user_repo)),
            product_service: Arc::new(ProductService::new(product_repo)),
            config: Arc::new(config),
            db,
        }
    }
}`,
      explain: [
        '<code>#[derive(Clone)]</code> pada <code>AppState</code> menjadi sangat ringan karena setiap field di dalamnya berupa <code>Arc&lt;T&gt;</code> atau <code>MySqlPool</code> (yang internalnya juga memakai <code>Arc</code>).',
        'Konstruktor <code>AppState::new</code> menjadi satu titik <i>dependency injection</i>: repository menerima pool, service menerima repository, lalu router menerima <code>AppState</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Mengakses State dari Beberapa Router & Memakai FromRef',
      lang: 'rust',
      output: false,
      code: `use axum::{
    extract::{FromRef, State},
    routing::get,
    Json, Router,
};
use std::sync::Arc;

#[derive(Clone, FromRef)]
pub struct AppState {
    pub app_name: Arc<String>,
    pub db_label: Arc<String>,
}

// Handler ini hanya meminta sub-state Arc<String> jika dibungkus newtype,
// atau langsung State<AppState> untuk mengambil field apa pun.
async fn info(State(state): State<AppState>) -> Json<serde_json::Value> {
    Json(serde_json::json!({
        "app": state.app_name,
        "db": state.db_label
    }))
}

pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/info", get(info))
        .with_state(state)
}`,
      explain: [
        'Pemanggilan <code>.with_state(state)</code> mengubah tipe <code>Router&lt;AppState&gt;</code> menjadi <code>Router&lt;()&gt;</code> yang siap disajikan oleh <code>axum::serve</code>.',
        'Macro <code>#[derive(FromRef)]</code> memudahkan pemecahan state jika sebuah handler atau extractor hanya membutuhkan satu bagian kecil dari <code>AppState</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Clone Arc State vs Duplikasi Berat',
      lang: 'html',
      hint: 'Simulasikan berapa banyak request konkuren dan amati perbedaan alokasi memori saat memakai Arc<T> di AppState dibanding clone struct penuh.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; margin: 8px 0 4px; font-size: 12px; }
  input[type=range] { width: 100%; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 8px; }
</style>
</head>
<body>
  <div class="card">
    <b>Simulasi Concurrent Requests: <span id="cnt">100</span> req/detik</b>
    <label>Jumlah Request Konkuren</label>
    <input id="rng" type="range" min="10" max="2000" step="10" value="100">
    <pre id="out"></pre>
  </div>
  <script>
    var rng = document.getElementById('rng');
    function update() {
      var n = parseInt(rng.value, 10);
      document.getElementById('cnt').textContent = n;
      var arcBytes = n * 8;
      var rawBytes = n * 4096;
      document.getElementById('out').textContent =
        'Dengan Arc<AppConfig> + MySqlPool:\\n' +
        '  Alokasi per kloning: ~8 byte (atomic refcount increment)\\n' +
        '  Total beban clone ' + n + ' req: ' + arcBytes + ' bytes\\n\\n' +
        'Tanpa Arc (deep clone config/cache ~4 KB per request):\\n' +
        '  Total alokasi heap baru: ' + (rawBytes / 1024).toFixed(1) + ' KB\\n' +
        'Kesimpulan: Bungkus data read-only besar & service dengan Arc<T>.';
    }
    rng.oninput = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Sub-router Tetap Mewakili Router<AppState> Sampai Akhir',
      text: '<p>Jangan memanggil <code>.with_state(state)</code> pada setiap sub-router kecil jika semuanya memakai <code>AppState</code> yang sama. Biarkan sub-router bertipe <code>Router&lt;AppState&gt;</code>, gabungkan semuanya dengan <code>.nest()</code>, lalu panggil <code>.with_state(state)</code> sekali saja di router paling atas.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari Global Mutable State seperti static mut atau OnceLock<Mutex<...>> yang Berlebihan',
      text: '<p>Menyimpan state di variabel global membuat kode sulit diuji secara paralel (antar test saling memengaruhi data global). Dengan <code>AppState</code> eksplisit, setiap test dapat membuat instance state dan pool database masing-masing secara terisolasi.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['AppState', 'Struct pusat yang menampung konfigurasi, database pool, dan service untuk dibagikan ke seluruh handler.'],
        ['with_state()', 'Metode Router untuk menyuntikkan instance state dan menutup tipe parameter state router menjadi ().'],
        ['Arc<T>', 'Atomic Reference Counting smart pointer untuk berbagi kepemilikan data antar thread async secara aman.'],
        ['Send + Sync', 'Marker trait Rust yang menjamin sebuah nilai aman dipindahkan dan diakses lintas thread oleh Tokio.'],
        ['FromRef', 'Trait agar extractor State<SubState> dapat mengambil sebagian field dari AppState induk secara otomatis.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan contoh Fase 4 dengan perintah <code>cargo run --example fase04_state</code> di <code>examples/axum-podman</code>.</li><li>Panggil <code>GET /info</code> dan <code>GET /items</code>, lalu tambahkan item baru via <code>POST /items</code> dan lihat perubahannya di <code>GET /items</code>.</li><li>Buka file <code>examples/axum-podman/src/app/state.rs</code> dan amati bagaimana <code>AppConfig</code>, <code>MySqlPool</code>, <code>AuthService</code>, <code>UserService</code>, dan <code>ProductService</code> dirakit di satu tempat.</li><li><b>Checkpoint:</b> Anda paham cara membagikan konfigurasi, pool, dan service secara aman dengan <code>AppState</code> dan <code>Arc</code>.</li></ol>'
    }
  ],
  recap: [
    'Application State di Axum dibagikan secara eksplisit lewat .with_state(state) dan dibaca via extractor State<AppState>.',
    'State wajib Clone + Send + Sync; gunakan Arc<T> untuk membungkus konfigurasi atau service agar clone sangat murah.',
    'Simpan inisialisasi dependency di satu konstruktor (AppState::new) saat aplikasi startup.',
    'Hindari global mutable state agar unit dan integration test tetap terisolasi.'
  ]
});
