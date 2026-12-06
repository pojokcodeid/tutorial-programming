/* ============================================================
   Pelajaran HTTP Server & DTO — HTTP Server dengan Axum
   Sumber: materi/rustrestapi/03-http-server-dengan-axum.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "http-server-dengan-axum",
  title: "HTTP Server dengan Axum",
  chapter: "HTTP Server & DTO",
  duration: "15 menit",
  intro: [
    "Setiap permintaan pada REST API harus berpindah dari jaringan ke fungsi Rust yang tepat, lalu kembali sebagai response. Axum menyediakan papan penunjuk itu dalam bentuk <code>Router</code>: kamu mendaftarkan pasangan method + path, dan Axum menyerahkan request ke handler yang cocok. Di pelajaran ini kita membangun server HTTP pertama tanpa database — semua data masih hidup di memori.",
    "Axum tidak punya <code>main</code> bawaan: kamu merakit <code>Router</code>, membuka listener TCP milik Tokio, lalu menyerahkan keduanya ke <code>axum::serve</code>. Karena itu Axum selalu berpasangan dengan Tokio, tidak berdiri sendiri."
  ],
  objectives: [
    "Membuat HTTP server Axum di atas Tokio dan menjalankannya di port 8080.",
    "Mendaftarkan route untuk method <code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, dan <code>DELETE</code>.",
    "Menulis handler dan memilih return type yang tepat.",
    "Menerima path parameter <code>/{id}</code> dan query parameter lewat extractor.",
    "Memakai extractor <code>Json&lt;T&gt;</code>, <code>Path&lt;T&gt;</code>, <code>Query&lt;T&gt;</code>, dan <code>State&lt;T&gt;</code>.",
    "Menggabungkan router dengan <code>nest</code> serta <code>merge</code> dan menyetel fallback route.",
    "Membuat endpoint health check untuk memverifikasi API hidup."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 2 (async Rust &amp; Tokio), dasar HTTP (method, status code, header), dan pemahaman dasar JSON</p>"
    },
    {
      type: "text",
      html: "<h3>Request masuk, response keluar</h3><p>Endpoint yang kita bangun mengikuti sample project <code>examples/rust-restapi-podman/</code>: health check serta CRUD produk in-memory di <code>/api/products</code>. Karena belum ada MariaDB, kita bisa fokus murni pada routing, extractor, dan bentuk response; koneksi database baru masuk di Pelajaran 5.</p><table><thead><tr><th>Framework</th><th>Karakteristik</th></tr></thead><tbody><tr><td><b>Axum</b></td><td>Bagian dari proyek Tokio, memakai extractor, handler tanpa macro khusus</td></tr><tr><td>Actix Web</td><td>Paling populer soal performa, ekosistem dan sintaks sendiri</td></tr><tr><td>Rocket</td><td>Sintaks paling ramah, pengecekan ketat saat kompilasi</td></tr><tr><td>Poem</td><td>Ringkas, dokumentasi OpenAPI bawaan</td></tr></tbody></table><p>Axum kita pilih karena integrasinya dengan Tokio dan SQLx paling mulus, dan karena pola extractornya akan kamu temui lagi di seluruh contoh tutorial ini.</p>"
    },
    {
      type: "text",
      html: "<h3>Server pertama dengan Axum</h3>"
    },
    {
      type: "example",
      title: "Contoh — Server pertama dengan Axum",
      lang: "toml",
      output: false,
      code: `[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"`,
      explain: [
        "Empat dependency ini adalah tulang punggung API: <code>axum</code> untuk routing dan extractor, <code>tokio</code> untuk runtime async, <code>serde</code> untuk mengubah struct menjadi JSON, dan <code>serde_json</code> untuk menyusun JSON secara manual pada pesan error.",
        "Versi di atas kompatibel satu sama lain; pastikan juga <code>Cargo.lock</code> ikut ter-commit supaya tim dan container memakai versi yang persis sama."
      ]
    },
    {
      type: "example",
      title: "Contoh — Server pertama dengan Axum",
      lang: "rust",
      output: false,
      code: `use axum::{routing::get, Router};

async fn health() -> &'static str {
    "ok"
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/api/health", get(health));

    let alamat = "0.0.0.0:8080";
    let listener = tokio::net::TcpListener::bind(alamat)
        .await
        .expect("port 8080 tidak bisa dibuka");
    println!("API berjalan di http://{}", alamat);

    axum::serve(listener, app).await.expect("server gagal berjalan");
}`,
      explain: [
        "<code>Router::new().route(path, handler)</code> mendaftarkan satu pasangan method dan path; <code>axum::serve</code> kemudian melayani request dari listener tersebut selamanya. Alamat <code>0.0.0.0:8080</code> dipilih supaya service di dalam container tetap bisa diakses dari luar, bukan hanya dari <code>localhost</code> di dalam container itu sendiri.",
        "Bila port sudah terpakai, <code>.expect(\"port 8080 tidak bisa dibuka\")</code> langsung menghentikan aplikasi dengan pesan yang jelas — lebih baik gagal cepat daripada berjalan tanpa bisa diakses siapa pun."
      ]
    },
    {
      type: "example",
      title: "Contoh — Server pertama dengan Axum",
      lang: "bash",
      output: false,
      code: `cargo run
# terminal lain:
curl -i http://localhost:8080/api/health`,
      explain: [
        "Perintah <code>cargo run</code> membangun lalu menjalankan server; setelah itu biarkan terminal pertama tetap terbuka karena server berjalan di sana. <code>curl -i</code> dipakai agar header response ikut terlihat, bukan hanya body-nya.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">HTTP/1.1 200 OK
content-type: text/plain; charset=utf-8

ok</pre>`,
        "Status <code>200 OK</code> menunjukkan route cocok dan handler selesai, sedangkan header <code>content-type</code> dihasilkan otomatis dari tipe return handler. Untuk API produksi kita akan mengganti body pola ini dengan JSON pada bagian berikutnya."
      ]
    },
    {
      type: "text",
      html: "<h3>Router dan routing per method</h3><p>Satu path bisa melayani banyak method, dan tiap method menunjuk handler yang berbeda. Pola ini yang membuat representasi REST bekerja: koleksi ditangani <code>GET</code> dan <code>POST</code>, satu item ditangani <code>GET</code>, <code>PUT</code>, serta <code>DELETE</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Router dan routing per method",
      lang: "rust",
      output: false,
      code: `use axum::routing::{delete, get, post, put};
use axum::Router;

pub fn product_routes() -> Router {
    Router::new()
        .route("/api/products", get(list_products).post(create_product))
        .route(
            "/api/products/{id}",
            get(get_product).put(update_product).delete(delete_product),
        )
}`,
      explain: [
        "Pengechaining seperti <code>get(...).post(...)</code> mendaftarkan dua method pada path yang sama sehingga URL tidak berulang. Sintaks path parameter memakai <code>{id}</code> pada Axum 0.8 — versi lebih lama memakai <code>:id</code> — dan contoh endpoint produk ini persis dengan rancangan sample project.",
        "Untuk perubahan sebagian, sample project memakai <code>PATCH /api/orders/{id}/status</code> karena hanya field status yang boleh berubah, bukan seluruh objek. Prinsipnya: <code>PUT</code> mengganti, <code>PATCH</code> memperbarui sebagian."
      ]
    },
    {
      type: "text",
      html: "<h3>Handler dan return type</h3><p>Handler adalah fungsi async yang menerima extractor sebagai parameter dan mengembalikan apa pun yang bisa diubah jadi response. Axum menerima berbagai tipe return, sehingga kamu memilih yang paling jelas untuk keperluan itu.</p><table><thead><tr><th>Return type</th><th>Contoh</th><th>Kegunaan</th></tr></thead><tbody><tr><td><code>impl IntoResponse</code></td><td><code>&amp;'static str</code>, <code>String</code></td><td>response sederhana</td></tr><tr><td><code>Json&lt;T&gt;</code></td><td><code>Json(produk)</code></td><td>body JSON dengan content-type otomatis</td></tr><tr><td><code>StatusCode</code></td><td><code>StatusCode::NO_CONTENT</code></td><td>respons tanpa body</td></tr><tr><td><code>(StatusCode, Json&lt;T&gt;)</code></td><td><code>(StatusCode::CREATED, Json(p))</code></td><td>status dan body sekaligus</td></tr><tr><td><code>(StatusCode, Json&lt;ErrorBody&gt;)</code></td><td>tuple untuk error</td><td>status error dan pesan JSON</td></tr></tbody></table><p>Aturan praktisnya: <code>201 Created</code> untuk pembuatan data, <code>204 No Content</code> untuk penghapusan sukses, dan tuple dipakai kalaupun kamu butuh mengirim status yang berbeda dari default. Tuple dua elemen inilah yang akan dipakai hampir di semua handler pada pelajaran berikutnya.</p>"
    },
    {
      type: "text",
      html: "<h3>Path parameter dan query parameter</h3><p>Path parameter mengambil bagian dari URL sebagai tipe Rust, sedangkan query parameter mengambil pasangan kunci-nilai setelah tanda <code>tanya</code>. Keduanya masuk lewat extractor, jadi parsing dan konversi tipe tidak kamu tulis sendiri.</p>"
    },
    {
      type: "example",
      title: "Contoh — Path parameter dan query parameter",
      lang: "rust",
      output: false,
      code: `use axum::{
    extract::{Path, Query},
    Json,
};
use serde::Deserialize;

#[derive(Deserialize)]
pub struct ListQuery {
    pub page: Option<u32>,
    pub limit: Option<u32>,
}

pub async fn get_product(Path(id): Path<u64>) -> Json<Product> {
    Json(store::find(id))
}

pub async fn list_products(Query(q): Query<ListQuery>) -> Json<Vec<Product>> {
    let halaman = q.page.unwrap_or(1);
    let batas = q.limit.unwrap_or(10).min(100);
    Json(store::page(halaman, batas))
}`,
      explain: [
        "Pemakaian <code>Path&lt;u64&gt;</code> berarti <code>GET /api/products/7</code> menghasilkan <code>id</code> bernilai <code>7</code>, sementara <code>GET /api/products?page=2&amp;limit=5</code> mengisi struct <code>ListQuery</code>. Semua field bertipe <code>Option</code> bersifat opsional: query tanpa <code>page</code> tetap sah karena nilainya <code>None</code> lalu diganti default.",
        "Extractor juga menjaga validasi secara gratis: bila client mengirim <code>?limit=abc</code>, konversi ke <code>u32</code> gagal dan Axum otomatis membalas <code>400 Bad Request</code> tanpa kode tambahan. Inilah alasan validasi query tidak pernah ditulis manual di dalam handler."
      ]
    },
    {
      type: "text",
      html: "<h3>State: membagi data ke semua handler</h3><p>Handler berdiri sendiri, tetapi mereka butuh akses ke sumber daya yang sama seperti kumpulan data, konfigurasi, dan connection pool. Axum menyediakannya lewat extractor <code>State&lt;T&gt;</code> dan pendaftaran <code>with_state</code> pada router.</p>"
    },
    {
      type: "example",
      title: "Contoh — State: membagi data ke semua handler",
      lang: "rust",
      output: false,
      code: `use std::sync::{Arc, Mutex};

use axum::{routing::get, Router};

#[derive(Clone)]
pub struct AppState {
    pub products: Arc<Mutex<Vec<Product>>>,
}

#[tokio::main]
async fn main() {
    let state = AppState {
        products: Arc::new(Mutex::new(vec![
            Product { id: 1, name: "Kopi".into(), price: 15_000 },
        ])),
    };

    let app = Router::new()
        .route("/api/products", get(list_products))
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`,
      explain: [
        "Tipe state wajib <code>Clone + Send + Sync</code>, sebab Axum menyalinnya ke setiap request; <code>Arc</code> dipakai agar salinan itu tetap menunjuk data yang sama. Pembungkusan <code>Mutex</code> membuat banyak handler bisa menulis koleksi yang sama dengan aman.",
        "Satu peringatan yang sudah dibahas di Pelajaran 2: jangan menahan kunci <code>Mutex</code> melewati titik <code>.await</code>. Ambil kunci, ubah data, lepaskan kunci, baru lanjut — kalau tidak, kompilasi akan menolak karena task tidak lagi memenuhi <code>Send</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>nest, merge, dan fallback</h3><p>Saat endpoint bertambah, satu <code>Router</code> raksasa menjadi sulit dirawat. Axum menyediakan tiga cara menata: <code>nest</code> untuk menggabungkan dengan prefix, <code>merge</code> untuk menggabungkan tanpa prefix, dan <code>fallback</code> untuk menangani path yang tidak dikenal.</p>"
    },
    {
      type: "example",
      title: "Contoh — nest, merge, dan fallback",
      lang: "rust",
      output: false,
      code: `use axum::{http::StatusCode, Json, Router};

pub fn build_router() -> Router {
    Router::new()
        .nest("/api/products", product_routes()) // prefix otomatis untuk semua path di dalamnya
        .merge(health_routes())                 // digabung tanpa penambahan prefix
        .fallback(route_tidak_dikenal)          // semua path yang tidak cocok
}

async fn route_tidak_dikenal() -> (StatusCode, Json<serde_json::Value>) {
    (
        StatusCode::NOT_FOUND,
        Json(serde_json::json!({
            "success": false,
            "message": "Route tidak ditemukan"
        })),
    )
}`,
      explain: [
        "<code>nest(\"/api/products\", ...)</code> membuat seluruh route di dalam <code>product_routes()</code> otomatis berprefix, jadi route internal cukup ditulis <code>/{id}</code>. <code>merge</code> menggabungkan router lain apa adanya — cocok untuk health check yang selalu berada di akar API.",
        "Fallback dipanggil untuk semua request yang tidak cocok route mana pun, termasuk path yang salah ketik. Tanpa fallback, Axum membalas teks polos <code>404 Not Found</code>; dengan fallback, klien selalu menerima JSON berbentuk sama seperti error lain — konsistensi yang akan dirapikan di Pelajaran 4."
      ]
    },
    {
      type: "text",
      html: "<h3>Health check</h3><p>Health check adalah endpoint paling sederhana yang wajib dimiliki setiap API: bila endpoint ini tidak menjawab, masalahnya di server, bukan di data. Sample project memisahkannya menjadi dua: <code>/api/health</code> memastikan aplikasi hidup, <code>/api/ready</code> memastikan database terhubung dan baru kita bangun di Pelajaran 5.</p>"
    },
    {
      type: "example",
      title: "Contoh — Health check",
      lang: "rust",
      output: false,
      code: `use axum::{routing::get, Json, Router};

#[derive(serde::Serialize)]
pub struct Health {
    pub status: &'static str,
}

async fn health() -> Json<Health> {
    Json(Health { status: "ok" })
}

pub fn health_routes() -> Router {
    Router::new().route("/api/health", get(health))
}`,
      explain: [
        "Mengembalikan struct yang di-<code>Serialize</code> lebih baik daripada string pola karena bentuknya bisa dikembangkan nanti tanpa mengubah kontrak client. Endpoint ini juga tidak menyentuh database, sehingga tetap menjawab walau MariaDB sedang down — itulah gunanya dipisah dari <code>/api/ready</code>.",
        "Router health sendiri dibuat terpisah lewat <code>health_routes()</code> agar bisa digabung dengan <code>merge</code> tanpa prefix, pola yang sama akan dipakai untuk route auth dan users pada pelajaran berikutnya."
      ]
    },
    {
      type: "example",
      title: "Contoh — Health check",
      lang: "bash",
      output: false,
      code: "curl -s http://localhost:8080/api/health",
      explain: [
        "Jalankan perintah itu setelah server hidup; <code>-s</code> menyembunyikan progress meter agar hanya body response yang tampil. Untuk memeriksa handler fallback, coba juga <code>curl -i http://localhost:8080/tidak-ada</code> dan perhatikan status <code>404</code> beserta JSON-nya.",
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">{\"status\":\"ok\"}</pre>",
        "Balasan <code>{\"status\":\"ok\"}</code> membuktikan seluruh rantai bekerja: request diterima listener, cocok dengan route, dieksekusi handler, lalu struct di-<code>serialize</code> menjadi JSON. Rantai inilah yang akan kita perluas dengan DTO di Pelajaran 4."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab</h3><p>Jalankan sample project dan sentuh tiga titik sekaligus: health check, daftar produk, dan fallback. Tujuannya memastikan server, route, handler, dan serialisasi JSON sudah terhubung sebelum masuk ke materi DTO.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health
curl -s http://localhost:8080/api/products`,
      explain: [
        "Perintah pertama membangun dan mengangkat API beserta MariaDB di background, lalu dua perintah terakhir mengambil health check dan koleksi produk. Bila daftar produk kosong sebagai array, itu normal — data di Pelajaran 7 akan datang dari database.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">{"status":"ok"}
[{"id":1,"name":"Kopi susu","price":15000,"stock":7},{"id":2,"name":"Air mineral","price":4000,"stock":20}]</pre>`,
        "Sempurnakan pemeriksaan dengan memanggil path yang tidak dikenal, misalnya <code>curl -i http://localhost:8080/tidak-ada</code>, lalu pastikan statusnya <code>404</code> dan body-nya berupa JSON — bukan halaman teks bawaan Axum."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Menulis <code>localhost:8080</code> di dalam container untuk mengakses service lain — pakai nama service dari Podman Compose.</li><li>Menaruh logika bisnis berat di dalam handler sehingga sulit diuji dan dipakai ulang.</li><li>Mengembalikan <code>200 OK</code> untuk data yang tidak ditemukan — kirim <code>404 Not Found</code>.</li><li>Lupa <code>.await</code> pada <code>TcpListener::bind</code> atau <code>axum::serve</code> sehingga server tidak pernah benar-benar berjalan.</li><li>Menumpuk seluruh endpoint dalam satu <code>Router</code> besar tanpa <code>nest</code>, sehingga file routes sulit dirawat.</li><li>Mengabaikan hasil kegagalan extractor: error tipe query yang salah seharusnya menjadi <code>400</code>, bukan panic.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tulis ulang fungsi <code>build_router()</code> agar health check juga dipasang lewat <code>merge</code> tanpa prefix.</li><li>Sebutkan perbedaan <code>nest</code> dan <code>merge</code> dengan satu contoh path hasil akhirnya masing-masing.</li><li>Buat handler <code>DELETE /api/products/{id}</code> yang mengembalikan <code>(StatusCode::NO_CONTENT, ())</code> untuk sukses dan <code>404</code> bila id tidak ada.</li><li>Apa yang terjadi bila client mengirim <code>GET /api/products?limit=abc</code>? Jelaskan siapa yang menanganinya.</li><li>Jalankan <code>curl -i http://localhost:8080/tidak-ada</code> dan catat status code serta content-type yang dikembalikan.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Router</b>",
          "Objek yang memetakan pasangan method + path ke handler."
        ],
        [
          "<b>Handler</b>",
          "Fungsi async yang menangani satu route dan mengembalikan response."
        ],
        [
          "<b>Extractor</b>",
          "Objek (<code>Json</code>, <code>Path</code>, <code>Query</code>, <code>State</code>) yang menarik data dari request."
        ],
        [
          "<b>Fallback</b>",
          "Route cadangan untuk semua path yang tidak cocok dengan route mana pun."
        ],
        [
          "<b>nest</b>",
          "Menggabungkan router lain dengan menambahkan prefix pada seluruh path-nya."
        ],
        [
          "<b>merge</b>",
          "Menggabungkan router lain tanpa menambah prefix apa pun."
        ],
        [
          "<b>IntoResponse</b>",
          "Trait yang menandai tipe bisa diubah menjadi response HTTP."
        ]
      ]
    }
  ],
  recap: [
    "Axum berdiri di atas Tokio: rakit <code>Router</code>, buka <code>TcpListener</code>, serahkan ke <code>axum::serve</code>.",
    "Satu path dapat melayani banyak method lewat pengechaining <code>get(...).post(...)</code>.",
    "Path parameter memakai sintaks <code>{id}</code> dan diekstrak dengan <code>Path&lt;T&gt;</code>.",
    "Query parameter diekstrak dengan <code>Query&lt;T&gt;</code> ke struct yang di-<code>Deserialize</code>, lengkap dengan nilai default.",
    "<code>State&lt;T&gt;</code> plus <code>with_state</code> membagikan sumber daya yang sama ke semua handler; tipenya wajib <code>Clone + Send + Sync</code>.",
    "<code>nest</code> menambah prefix, <code>merge</code> menggabungkan apa adanya, dan <code>fallback</code> menangani path tak dikenal.",
    "Health check <code>/api/health</code> harus tetap menjawab tanpa database agar masalah bisa dipisah."
  ]
});
