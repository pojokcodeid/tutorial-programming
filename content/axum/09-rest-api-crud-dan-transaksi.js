/* ============================================================
   Pelajaran Axum — 09: REST API CRUD, Pagination, Filter & Transaksi
   (Fase 7.2: API Manajemen Produk Lengkap)
   ============================================================ */
'use strict';

window.AXUM_LESSONS = window.AXUM_LESSONS || [];

window.AXUM_LESSONS.push({
  id: 'rest-api-crud-dan-transaksi',
  title: 'REST API CRUD Lengkap: Pagination, Filter, Sort & Transaksi',
  chapter: 'REST API & Database',
  duration: '18 menit',
  intro: [
    'Setelah koneksi pool dan migrasi siap, kini kita merangkai <b>REST API CRUD Manajemen Produk</b> lengkap pada prefix <code>/api/v1/products</code>. Di dunia nyata, endpoint daftar produk tidak pernah mengembalikan seluruh isi tabel sekaligus—ia membutuhkan pagination, pencarian nama/SKU, filter kategori, dan pengurutan harga.',
    'Di SQLx, query dinamis yang kondisional (seperti filter opsional <code>?search=</code> dan <code>?category_id=</code>) tetap aman dari SQL injection selama dibangun menggunakan <code>sqlx::QueryBuilder</code> dengan metode <code>.push_bind(...)</code>.',
    'Selain itu, operasi yang menyentuh lebih dari satu langkah—seperti memvalidasi eksistensi kategori sebelum menyisipkan produk atau memperbarui stok—harus dibungkus dalam <b>transaksi database</b> (<code>pool.begin()</code> dan <code>tx.commit()</code>) agar atomik.'
  ],
  objectives: [
    'Membangun seluruh endpoint CRUD produk (GET list, GET detail, POST, PUT, PATCH, DELETE)',
    'Mengimplementasikan pagination, pencarian teks, filter kategori, dan whitelist sorting harga',
    'Mengelola relasi kategori-produk dengan INNER JOIN secara efisien',
    'Menggunakan transaksi database SQLx (begin & commit) untuk menjamin atomicity'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Kontrak Endpoint Manajemen Produk</h3><p>Tabel berikut merangkum 6 endpoint utama beserta fitur query parameter yang ada di <code>examples/axum-podman/src/routes/product.rs</code>:</p><table><thead><tr><th>Method &amp; Path</th><th>Fungsi</th><th>Status Sukses</th></tr></thead><tbody><tr><td><code>GET /api/v1/products</code></td><td>Daftar produk (<code>?page=1&amp;per_page=10&amp;search=...&amp;category_id=1&amp;sort=price_asc</code>)</td><td><code>200 OK</code></td></tr><tr><td><code>GET /api/v1/products/{id}</code></td><td>Detail satu produk beserta nama kategorinya</td><td><code>200 OK</code></td></tr><tr><td><code>POST /api/v1/products</code></td><td>Membuat produk baru dengan validasi DTO &amp; transaksi</td><td><code>201 Created</code></td></tr><tr><td><code>PUT /api/v1/products/{id}</code></td><td>Mengganti seluruh field produk</td><td><code>200 OK</code></td></tr><tr><td><code>PATCH /api/v1/products/{id}</code></td><td>Memperbarui sebagian field produk (mis. harga/stok saja)</td><td><code>200 OK</code></td></tr><tr><td><code>DELETE /api/v1/products/{id}</code></td><td>Menghapus produk (khusus admin)</td><td><code>204 No Content</code></td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Pagination, Filter & Sorting Aman dengan QueryBuilder SQLx',
      lang: 'rust',
      output: false,
      code: `use sqlx::{MySqlPool, QueryBuilder};

pub async fn list_products(
    pool: &MySqlPool,
    page: u64,
    per_page: u64,
    search: Option<&str>,
    category_id: Option<u64>,
    sort: Option<&str>,
) -> Result<(Vec<ProductWithCategoryRow>, u64), AppError> {
    let page = page.max(1);
    let per_page = per_page.clamp(1, 100);
    let offset = (page - 1) * per_page;

    let mut count_qb = QueryBuilder::new("SELECT COUNT(*) FROM products p WHERE 1=1");
    let mut data_qb = QueryBuilder::new(
        "SELECT p.id, p.sku, p.name, p.description, p.category_id,
                c.name AS category_name, p.price, p.stock, p.is_active,
                p.created_at, p.updated_at
         FROM products p
         INNER JOIN categories c ON c.id = p.category_id
         WHERE 1=1",
    );

    if let Some(s) = search.map(str::trim).filter(|s| !s.is_empty()) {
        let like = format!("%{s}%");
        count_qb.push(" AND p.name LIKE ").push_bind(like.clone());
        data_qb.push(" AND p.name LIKE ").push_bind(like);
    }
    if let Some(cat_id) = category_id {
        count_qb.push(" AND p.category_id = ").push_bind(cat_id);
        data_qb.push(" AND p.category_id = ").push_bind(cat_id);
    }

    let total: (i64,) = count_qb.build_query_as().fetch_one(pool).await?;

    let order_by = match sort {
        Some("price_asc") => " ORDER BY p.price ASC, p.id DESC",
        Some("price_desc") => " ORDER BY p.price DESC, p.id DESC",
        Some("name_asc") => " ORDER BY p.name ASC",
        _ => " ORDER BY p.id DESC",
    };

    data_qb
        .push(order_by)
        .push(" LIMIT ")
        .push_bind(per_page as i64)
        .push(" OFFSET ")
        .push_bind(offset as i64);

    let rows = data_qb.build_query_as::<ProductWithCategoryRow>().fetch_all(pool).await?;
    Ok((rows, total.0.max(0) as u64))
}`,
      explain: [
        '<code>per_page.clamp(1, 100)</code> mencegah client meminta 1 juta baris sekaligus dalam satu request.',
        'Semua nilai dinamis (<code>like</code>, <code>cat_id</code>, <code>LIMIT</code>, <code>OFFSET</code>) disisipkan dengan <code>.push_bind()</code>, sedangkan arah sorting diseleksi secara ketat melalui blok <code>match</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Transaksi Atomik SQLx: Validasi Relasi & Insert Produk',
      lang: 'rust',
      output: false,
      code: `pub async fn create_product_tx(
    pool: &MySqlPool,
    req: &CreateProductRequest,
) -> Result<u64, AppError> {
    let mut tx = pool.begin().await?;

    let cat_exists: Option<(u64,)> =
        sqlx::query_as("SELECT id FROM categories WHERE id = ?")
            .bind(req.category_id)
            .fetch_optional(&mut *tx)
            .await?;

    if cat_exists.is_none() {
        // Saat tx di-drop tanpa commit(), MariaDB otomatis melakukan ROLLBACK
        return Err(AppError::single_validation(
            "category_id",
            "Kategori tidak ditemukan",
        ));
    }

    let res = sqlx::query(
        "INSERT INTO products (sku, name, description, category_id, price, stock, is_active)
         VALUES (?, ?, ?, ?, ?, ?, TRUE)",
    )
    .bind(req.sku.trim())
    .bind(req.name.trim())
    .bind(req.description.as_deref().unwrap_or(""))
    .bind(req.category_id)
    .bind(req.price)
    .bind(req.stock)
    .execute(&mut *tx)
    .await?;

    let new_id = res.last_insert_id();
    tx.commit().await?;
    Ok(new_id)
}`,
      explain: [
        'Jika fungsi keluar lebih awal lewat operator <code>?</code> atau <code>return Err(...)</code> sebelum <code>tx.commit()</code> dipanggil, Rust otomatis menjalankan <code>Drop</code> pada <code>tx</code> yang memicu <i>rollback</i>.',
        'Perhatikan penggunaan <code>&amp;mut *tx</code> sebagai executor query agar seluruh query berada pada koneksi transaksi yang sama.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Generator Query Pagination, Filter & Sort',
      lang: 'html',
      hint: 'Ubah halaman, per_page, kata kunci, dan sorting untuk melihat SQL aman beserta metadata pagination.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; margin: 6px 0 2px; font-size: 12px; }
  input, select { width: 100%; padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 6px; box-sizing: border-box; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin-top: 8px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="grid">
    <div class="card">
      <label>page</label><input id="pg" type="number" value="2" min="1">
      <label>per_page (max 100)</label><input id="pp" type="number" value="10" min="1" max="200">
      <label>search</label><input id="sr" value="Keyboard">
      <label>sort</label>
      <select id="so">
        <option value="newest">newest (default)</option>
        <option value="price_asc">price_asc</option>
        <option value="price_desc">price_desc</option>
        <option value="name_asc">name_asc</option>
      </select>
    </div>
    <div class="card">
      <b>Query &amp; Metadata Pagination</b>
      <pre id="out"></pre>
    </div>
  </div>
  <script>
    function render() {
      var pg = Math.max(1, parseInt(document.getElementById('pg').value || '1', 10));
      var pp = Math.min(100, Math.max(1, parseInt(document.getElementById('pp').value || '10', 10)));
      var sr = document.getElementById('sr').value.trim();
      var so = document.getElementById('so').value;
      var off = (pg - 1) * pp;
      var order = so === 'price_asc' ? 'p.price ASC' : (so === 'price_desc' ? 'p.price DESC' : (so === 'name_asc' ? 'p.name ASC' : 'p.id DESC'));
      var sql = 'SELECT p.*, c.name AS category_name\\nFROM products p INNER JOIN categories c ON c.id = p.category_id\\nWHERE 1=1';
      if (sr) sql += '\\n  AND p.name LIKE ?  -- bind: "%' + sr + '%"';
      sql += '\\nORDER BY ' + order + '\\nLIMIT ? OFFSET ?  -- bind: ' + pp + ', ' + off;
      var total = 47;
      var meta = { page: pg, per_page: pp, total: total, total_pages: Math.ceil(total / pp) };
      document.getElementById('out').textContent = sql + '\\n\\nMeta JSON:\\n' + JSON.stringify(meta, null, 2);
    }
    ['pg','pp','sr','so'].forEach(function(id) { document.getElementById(id).oninput = render; document.getElementById(id).onchange = render; });
    render();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan INNER JOIN untuk Mengatasi Masalah N+1 Query',
      text: '<p>Jangan mengambil daftar 20 produk lalu melakukan 20 query tambahan di dalam loop hanya untuk mencari nama kategori masing-masing produk. Gunakan satu query <code>INNER JOIN categories</code> dengan indeks pada <code>category_id</code> agar database selesai dalam satu kali round-trip.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari Menggunakan f64 untuk Nilai Harga/Uang',
      text: '<p>Tipe floating point (<code>f64</code>) memiliki galat pembulatan biner untuk angka desimal (mis. <code>0.1 + 0.2 != 0.3</code>). Untuk harga dan transaksi finansial di database <code>DECIMAL(14, 2)</code>, selalu gunakan crate <code>rust_decimal::Decimal</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['QueryBuilder', 'Utilitas SQLx untuk menyusun query SQL bersyarat dengan push_bind() secara aman.'],
        ['Pagination', 'Membagi daftar hasil query menjadi halaman berukuran tetap (page, per_page, total, total_pages).'],
        ['Atomicity', 'Sifat transaksi database di mana seluruh operasi berhasil bersama (commit) atau dibatalkan semua (rollback).'],
        ['rust_decimal', 'Crate Rust untuk merepresentasikan angka desimal presisi tinggi seperti harga uang tanpa error floating point.'],
        ['PUT vs PATCH', 'PUT mengganti seluruh representasi resource, sedangkan PATCH hanya memperbarui field yang dikirim.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pastikan stack Podman di <code>examples/axum-podman</code> berjalan (<code>podman compose up --build -d</code>).</li><li>Uji pagination dan sorting produk: <code>curl -s "http://localhost:8080/api/v1/products?page=1&amp;per_page=5&amp;sort=price_asc"</code>.</li><li>Coba cari berdasarkan kata kunci: <code>curl -s "http://localhost:8080/api/v1/products?search=Keyboard"</code>.</li><li><b>Checkpoint:</b> Anda mampu membangun REST API CRUD produk lengkap dengan pagination, filtering, sorting aman, relasi, dan transaksi SQLx.</li></ol>'
    }
  ],
  recap: [
    'Gunakan QueryBuilder SQLx dengan push_bind() untuk membangun filter dan pencarian dinamis yang bebas SQL injection.',
    'Batasi nilai per_page dengan .clamp(1, 100) dan kembalikan metadata pagination yang jelas.',
    'Selalu gunakan whitelist match untuk menentukan kolom ORDER BY dan gunakan Decimal untuk kolom harga.',
    'Bungkus operasi multi-langkah di dalam pool.begin() ... tx.commit() untuk menjamin integritas data.'
  ]
});
