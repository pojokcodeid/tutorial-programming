/* ============================================================
   Pelajaran Axum — 02: Routing, Method Handler & Nested Router
   (Fase 2: Routing dan Handler)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'routing-dan-handler',
  title: 'Routing, Method Handler & Nested Router',
  chapter: 'Fondasi & Routing',
  duration: '15 menit',
  intro: [
    'Setelah server HTTP berjalan, tugas utama berikutnya adalah memetakan URL dan HTTP method (<code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) ke fungsi handler yang tepat. Di Axum, tugas ini dipegang oleh tipe <code>Router</code>.',
    'Axum mendorong komposisi modular: Anda dapat memecah route per domain bisnis—misalnya <code>products::router()</code> dan <code>users::router()</code>—lalu menggabungkannya menggunakan <code>nest()</code> atau <code>merge()</code> agar kode tetap rapi saat endpoint bertambah puluhan.',
    'Pada pelajaran ini kita membahas aturan fungsi handler Axum, penggabungan method pada path yang sama, penggunaan path parameter <code>/{id}</code> di Axum 0.8, perbedaan path vs query parameter, serta pemasangan <code>fallback()</code> untuk menangani route 404.'
  ],
  objectives: [
    'Mendaftarkan endpoint dengan route() dan method routing get, post, put, patch, serta delete',
    'Menyusun router modular per resource dan menggabungkannya menggunakan nest() dan merge()',
    'Menangkap nilai dinamis URL menggunakan sintaks path parameter Axum 0.8 (/{id})',
    'Memasang fallback() handler untuk memberikan response 404 JSON yang rapi'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Anatomi Router &amp; Method Chaining</h3><p>Pada Axum, satu path URL dapat memiliki beberapa HTTP method sekaligus dengan cara merangkai method routing di dalam satu pemanggilan <code>.route()</code>. Pola ini mencegah duplikasi string path dan menghindari kesalahan pengetikan.</p><table><thead><tr><th>Method Routing</th><th>Kegunaan Umum REST API</th><th>Contoh Path</th></tr></thead><tbody><tr><td><code>get()</code></td><td>Membaca daftar atau detail resource</td><td><code>/products</code>, <code>/products/{id}</code></td></tr><tr><td><code>post()</code></td><td>Membuat resource baru</td><td><code>/products</code></td></tr><tr><td><code>put()</code></td><td>Mengganti seluruh data resource</td><td><code>/products/{id}</code></td></tr><tr><td><code>patch()</code></td><td>Memperbarui sebagian field resource</td><td><code>/products/{id}</code></td></tr><tr><td><code>delete()</code></td><td>Menghapus resource</td><td><code>/products/{id}</code></td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Resource routing produk lengkap + nested router & fallback',
      lang: 'rust',
      output: false,
      code: `use axum::{
    extract::Path,
    http::StatusCode,
    response::IntoResponse,
    routing::get,
    Json, Router,
};
use serde_json::json;

fn product_routes() -> Router {
    Router::new()
        .route("/", get(list_products).post(create_product))
        .route(
            "/{id}",
            get(get_product)
                .put(replace_product)
                .patch(update_product)
                .delete(delete_product),
        )
}

async fn list_products() -> impl IntoResponse {
    Json(json!([{ "id": 1, "name": "Keyboard TKL" }]))
}

async fn get_product(Path(id): Path<u64>) -> impl IntoResponse {
    Json(json!({ "id": id, "name": "Keyboard TKL" }))
}

async fn create_product() -> impl IntoResponse {
    (StatusCode::CREATED, Json(json!({ "message": "Produk dibuat" })))
}

async fn replace_product(Path(id): Path<u64>) -> impl IntoResponse {
    Json(json!({ "id": id, "mode": "put-full" }))
}

async fn update_product(Path(id): Path<u64>) -> impl IntoResponse {
    Json(json!({ "id": id, "mode": "patch-partial" }))
}

async fn delete_product(Path(id): Path<u64>) -> StatusCode {
    let _ = id;
    StatusCode::NO_CONTENT
}

async fn not_found() -> impl IntoResponse {
    (
        StatusCode::NOT_FOUND,
        Json(json!({ "success": false, "message": "Endpoint tidak ditemukan" })),
    )
}

pub fn build_app() -> Router {
    Router::new()
        .nest("/products", product_routes())
        .fallback(not_found)
}`,
      explain: [
        '<code>.nest("/products", product_routes())</code> otomatis memotong prefix <code>/products</code> sebelum mencocokkan route di dalam <code>product_routes()</code>, sehingga <code>"/"</code> di sub-router berarti <code>/products</code>.',
        'Perhatikan sintaks path parameter di Axum 0.8 memakai kurung kurawal <code>"/{id}"</code> (bukan <code>"/:id"</code> seperti di Axum 0.7 ke bawah).',
        '<code>.fallback(not_found)</code> menangkap semua request yang path-nya tidak cocok dengan route mana pun dan mengembalikan JSON 404 yang konsisten.'
      ]
    },
    {
      type: 'example',
      title: 'Menjalankan contoh Fase 2 dan menguji semua HTTP method',
      lang: 'bash',
      output: false,
      code: `# Jalankan server contoh Fase 2
cd examples/axum-podman
cargo run --example fase02_routing

# Uji seluruh endpoint produk di terminal lain:
curl -s http://localhost:3000/products
curl -s http://localhost:3000/products/42
curl -i -X POST http://localhost:3000/products
curl -s -X PUT http://localhost:3000/products/42
curl -s -X PATCH http://localhost:3000/products/42
curl -i -X DELETE http://localhost:3000/products/42
curl -i http://localhost:3000/halaman-ngawur`,
      explain: [
        '<code>curl -X DELETE</code> akan mengembalikan status <code>204 No Content</code> tanpa body.',
        'Mengakses path yang tidak terdaftar (<code>/halaman-ngawur</code>) akan langsung ditangani oleh <code>fallback(not_found)</code> dengan status <code>404 Not Found</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Perbedaan Path Parameter vs Query Parameter &amp; Urutan Komposisi</h3><p>Kapan menggunakan path parameter dan kapan query parameter?</p><ul><li><b>Path parameter</b> (<code>/products/{id}</code>) digunakan untuk <b>mengidentifikasi resource spesifik</b> yang wajib ada di URL.</li><li><b>Query parameter</b> (<code>/products?category=laptop&amp;page=2</code>) digunakan untuk <b>filtering, pencarian, sorting, dan pagination</b> yang sifatnya opsional.</li></ul><p>Selain <code>nest()</code>, Anda juga dapat memakai <code>merge()</code> ketika dua sub-router sudah membawa prefix path lengkap masing-masing, sementara <code>nest()</code> dipakai saat ingin memberi prefix bersama seperti <code>/api/v1</code>.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Pencocokan Route & Nested Router Axum',
      lang: 'html',
      hint: 'Pilih method dan ketik path request untuk melihat bagaimana nested Router Axum 0.8 mencocokkan route atau jatuh ke fallback.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; margin: 8px 0 4px; font-size: 12px; }
  select, input { width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; }
  button { margin-top: 10px; padding: 7px 12px; background: #ea580c; color: #fff; border: 0; border-radius: 6px; cursor: pointer; font-weight: 600; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 8px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="row">
    <div class="card">
      <b>Simulasi Request HTTP</b>
      <label>Method</label>
      <select id="m">
        <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option>
      </select>
      <label>Path URL</label>
      <input id="u" value="/api/v1/products/42">
      <button id="go">Cocokkan Route</button>
    </div>
    <div class="card">
      <b>Hasil Pencocokan Router</b>
      <pre id="res"></pre>
    </div>
  </div>
  <script>
    function matchRoute() {
      var m = document.getElementById('m').value;
      var u = document.getElementById('u').value.trim();
      var out = [];
      if (u.indexOf('/api/v1/products') === 0) {
        var sub = u.slice('/api/v1/products'.length) || '/';
        out.push('nest("/api/v1") -> nest("/products") -> sub-path: "' + sub + '"');
        if (sub === '/') {
          if (m === 'GET') out.push('200 OK -> handler list_products()');
          else if (m === 'POST') out.push('201 Created -> handler create_product()');
          else out.push('405 Method Not Allowed (path cocok, method tidak terdaftar)');
        } else if (/^\\/\\d+$/.test(sub)) {
          var id = sub.slice(1);
          if (m === 'GET') out.push('200 OK -> get_product(Path(' + id + '))');
          else if (m === 'PUT') out.push('200 OK -> replace_product(Path(' + id + '))');
          else if (m === 'PATCH') out.push('200 OK -> update_product(Path(' + id + '))');
          else if (m === 'DELETE') out.push('204 No Content -> delete_product(Path(' + id + '))');
          else out.push('405 Method Not Allowed');
        } else {
          out.push('404 Not Found -> fallback(not_found)');
        }
      } else {
        out.push('Tidak cocok prefix /api/v1/products');
        out.push('404 Not Found -> fallback(not_found)');
      }
      document.getElementById('res').textContent = out.join('\\n');
    }
    document.getElementById('go').onclick = matchRoute;
    matchRoute();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan .route() yang Konsisten dengan Trailing Slash',
      text: '<p>Di Axum, <code>/products</code> dan <code>/products/</code> dianggap route yang berbeda. Saat menggunakan <code>.nest("/products", router)</code>, daftarkan root sub-router sebagai <code>"/"</code> sehingga jalur lengkapnya menjadi <code>/products</code> (tanpa trailing slash ekstra).</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Memakai Sintaks Lama /:id di Axum 0.8',
      text: '<p>Pada tutorial Axum versi lama (0.6/0.7) sering tertulis <code>.route("/products/:id", ...)</code>. Mulai Axum 0.8 (yang memakai matchit 0.8), sintaks tersebut berubah menjadi <code>"/{id}"</code>. Memakai <code>/:id</code> di Axum 0.8 akan dianggap teks literal atau memicu panic saat registrasi router.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Router', 'Struktur utama Axum yang memetakan path dan HTTP method ke handler serta mengelola state dan middleware.'],
        ['MethodRouter', 'Hasil dari fungsi get(), post(), put(), patch(), atau delete() yang dapat dirangkai pada satu path.'],
        ['nest()', 'Menempelkan sub-router pada prefix URL tertentu sambil memangkas prefix tersebut sebelum meneruskan request.'],
        ['merge()', 'Menggabungkan dua Router yang masing-masing sudah memiliki path lengkap tanpa menambah prefix baru.'],
        ['Path Parameter', 'Segmen dinamis pada URL seperti /{id} yang mengidentifikasi resource spesifik.'],
        ['fallback()', 'Handler penangkap semua request yang path-nya tidak cocok dengan route mana pun (umumnya mengembalikan 404).']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan <code>cargo run --example fase02_routing</code> di <code>examples/axum-podman</code>.</li><li>Uji semua 6 endpoint resource produk (<code>GET /products</code>, <code>GET /products/10</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) memakai <code>curl</code>.</li><li>Tambahkan sub-router baru misalnya <code>/categories</code> di dalam <code>fase02_routing.rs</code> dan gabungkan memakai <code>.nest("/categories", ...)</code>.</li><li><b>Checkpoint:</b> Anda menguasai method routing, nested modular router, sintaks <code>/{id}</code> Axum 0.8, dan fallback route.</li></ol>'
    }
  ],
  recap: [
    'Satu path di Router Axum dapat melayani banyak HTTP method dengan merangkai get().post().put().patch().delete().',
    'Axum 0.8 mewajibkan sintaks /{id} untuk path parameter dan mendukung nest() untuk komposisi router per domain.',
    'Path parameter dipakai untuk identitas resource, sedangkan query parameter untuk filter, pencarian, dan pagination.',
    'Gunakan fallback() pada router utama agar endpoint yang tidak ditemukan tetap mengembalikan format JSON 404 yang rapi.'
  ]
});
