/* ============================================================
   Pelajaran Arsitektur, Validasi & Transaksi — Query Relasional, Pagination & Transaksi
   Sumber: materi/rustrestapi/10-relasi-pagination-transaksi.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "relasi-pagination-transaksi",
  title: "Query Relasional, Pagination & Transaksi",
  chapter: "Arsitektur, Validasi & Transaksi",
  duration: "15 menit",
  intro: [
    "Sampai di pelajaran sebelumnya setiap operasi bekerja pada satu tabel, tetapi order nyata tidak bisa begitu: satu order berisi banyak produk, satu produk punya satu kategori, dan setiap perubahan stok wajib tercatat. Begitu data harus dibaca dari beberapa tabel sekaligus, query tunggal tidak lagi cukup dan masalah baru muncul: urutan tulis yang salah bisa membuat stok dan order tidak sinkron.",
    "Endpoint <code>GET /api/products/{id}</code> seharusnya mengembalikan nama kategori bersama produknya. Kalaupun bisa dipecah jadi dua query, jauh lebih efisien menanyakannya ke MariaDB sekali saja dengan <code>JOIN</code>."
  ],
  objectives: [
    "Menulis query <code>JOIN</code> dan memetakan hasilnya ke DTO response.",
    "Menjelaskan relasi one-to-one, one-to-many, dan many-to-many serta memilih bentuknya.",
    "Mendeteksi dan menghindari masalah N+1 query.",
    "Membuat pagination <code>LIMIT</code>/<code>OFFSET</code>, memahami batasnya, dan mengenal cursor pagination.",
    "Membuat filter query parameter dan sorting dengan whitelist kolom.",
    "Menjalankan transaksi SQLx <code>begin</code> → <code>commit</code>/<code>rollback</code> beserta locking untuk race condition."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 7 (CRUD) dan Pelajaran 9 (validasi &amp; error handling), paham dasar <code>JOIN</code> dan <code>SELECT</code> SQL</p>"
    },
    {
      type: "text",
      html: "<h3>Dari satu tabel ke banyak tabel</h3><p>Karena itu rancangan skema sample project diperluas dengan tiga tabel baru: <code>stock_movements</code>, <code>orders</code>, dan <code>order_items</code>. <b>Hubungan antar tabel inilah yang membuat query harus memakai <code>JOIN</code>, transaksi, dan kunci baris.</b></p>"
    },
    {
      type: "example",
      title: "Contoh — Dari satu tabel ke banyak tabel",
      lang: "text",
      output: false,
      code: `users ──1:N── orders ──1:N── order_items ──N:1── products ──N:1── categories

stock_movements ──N:1── products`,
      explain: [
        "Diagram itu dibaca begini: satu user bisa membuat banyak order (one-to-many), satu order berisi banyak item, dan <code>order_items</code> menjadi jembatan many-to-many antara <code>orders</code> dan <code>products</code>. Tabel <code>categories</code> berelasi one-to-many dengan <code>products</code> — setiap produk jatuh ke satu kategori."
      ]
    },
    {
      type: "text",
      html: "<h3>JOIN: produk beserta kategorinya</h3>"
    },
    {
      type: "example",
      title: "Contoh — JOIN: produk beserta kategorinya",
      lang: "sql",
      output: false,
      code: `SELECT p.id, p.category_id, p.name, p.price, p.stock,
       p.created_at, p.updated_at,
       c.name AS category_name
FROM products p
JOIN categories c ON c.id = p.category_id
WHERE p.id = ?
LIMIT 1;`,
      explain: [
        "Klausa <code>AS category_name</code> penting: nama kolom hasil <code>JOIN</code> sengaja disamakan dengan nama field DTO sehingga <code>sqlx::query_as</code> bisa memetakannya tanpa atribut tambahan. <code>JOIN</code> biasa (inner) sudah cukup karena <code>category_id</code> dideklarasikan <code>NOT NULL</code> di Pelajaran 6."
      ]
    },
    {
      type: "text",
      html: "<h3>Memetakan JOIN ke DTO</h3><p>Hasil <code>JOIN</code> bukan model entity — ia adalah kebutuhan response yang membawa gabungan dua tabel. Karena itu dibuat DTO terpisah supaya kontrak API tidak ikut berubah ketika skema internal berubah.</p>"
    },
    {
      type: "example",
      title: "Contoh — Memetakan JOIN ke DTO",
      lang: "rust",
      output: false,
      code: `#[derive(sqlx::FromRow, serde::Serialize)]
pub struct ProductWithCategory {
    pub id: i64,
    pub category_id: i64,
    pub name: String,
    pub price: i64,
    pub stock: i32,
    pub category_name: String,
}

let rows = sqlx::query_as::<_, ProductWithCategory>(
    "SELECT p.id, p.category_id, p.name, p.price, p.stock, c.name AS category_name
     FROM products p JOIN categories c ON c.id = p.category_id
     ORDER BY p.id LIMIT 20",
)
.fetch_all(&self.pool)
.await?;`,
      explain: [
        "Karena seluruh kolom sudah diberi alias yang cocok, <code>query_as</code> langsung terisi tanpa konfigurasi apa pun — dan response <code>GET /api/products</code> cukup memuat <code>category_name</code> tanpa perlu menyusun object bersarang."
      ]
    },
    {
      type: "text",
      html: "<h3>Menghindari N+1 query</h3><p>Kesalahan paling mahal pada sistem relasional bukan query lambat, melainkan query yang dipanggil berulang tanpa sadar karena datanya diproses per baris.</p>"
    },
    {
      type: "example",
      title: "Contoh — Menghindari N+1 query",
      lang: "text",
      output: false,
      code: `GET /api/products?page=1  →  1 query (ambil 20 produk)
  ├─ ambil kategori produk 1   →  SELECT ... WHERE id = 1
  ├─ ambil kategori produk 2   →  SELECT ... WHERE id = 2
  ├─ ...
  └─ ambil kategori produk 20  →  SELECT ... WHERE id = 20
Total: 21 query untuk satu request`,
      explain: [
        "Perhitungan di atas menunjukkan pola N+1: satu query pembuka, lalu N query kecil di dalam perulangan. Solusinya sudah kamu lihat di bagian sebelumnya — satukan dengan <code>JOIN</code> dalam satu query, atau bila benar-benar perlu, kumpulkan semua ID lalu tanya sekali dengan <code>WHERE id IN (?, ?, ...)</code>."
      ]
    },
    {
      type: "example",
      title: "Contoh — Menghindari N+1 query",
      lang: "rust",
      output: false,
      code: `// satu query untuk halaman penuh, tanpa perulangan di dalam handler
let products: Vec<ProductWithCategory> = sqlx::query_as(&sql)
    .bind(per_page)
    .bind(offset)
    .fetch_all(&self.pool)
    .await?;`,
      explain: [
        "Dengan <code>LIMIT</code> dan <code>OFFSET</code> ikut serta dalam query, satu permintaan halaman benar-benar berarti satu ronde perjalanan ke database."
      ]
    },
    {
      type: "text",
      html: "<h3>Pagination dengan LIMIT dan OFFSET</h3><p>Pagination menumpuk dua manfaat sekaligus: response tetap ringan dan beban database terbatas. Kolom <code>page</code> dan <code>per_page</code> datang dari query parameter <code>GET /api/products?page=1&amp;per_page=20</code>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Pagination dengan LIMIT dan OFFSET",
      lang: "rust",
      output: false,
      code: `pub async fn find_page(
    &self,
    category_id: Option<i64>,
    page: i64,
    per_page: i64,
) -> Result<Vec<ProductWithCategory>, sqlx::Error> {
    let offset = (page - 1) * per_page;
    let sql = "SELECT p.id, p.category_id, p.name, p.price, p.stock,
                      c.name AS category_name
               FROM products p JOIN categories c ON c.id = p.category_id
               WHERE (? IS NULL OR p.category_id = ?)
               ORDER BY p.id LIMIT ? OFFSET ?";

    sqlx::query_as::<_, ProductWithCategory>(sql)
        .bind(category_id)
        .bind(category_id)
        .bind(per_page)
        .bind(offset)
        .fetch_all(&self.pool)
        .await
}`,
      explain: [
        "Pendekatan ini punya batas yang jelas, jadi penting menimbang sisi gelapnya sebelum dipakai untuk dataset besar."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Kelebihan <code>LIMIT</code>/<code>OFFSET</code></th><th>Kekurangan <code>LIMIT</code>/<code>OFFSET</code></th></tr></thead><tbody><tr><td>Sederhana, bisa loncat ke halaman mana pun</td><td><code>OFFSET</code> besar tetap harus membaca lalu membuang baris</td></tr><tr><td>Cocok untuk panel admin yang butuh nomor halaman</td><td>Baris bisa terlewat/duplikat saat data berubah di tengah request</td></tr><tr><td>Bisa dipadukan <code>COUNT(*)</code> untuk total halaman</td><td><code>COUNT(*)</code> menambah satu query berat di setiap halaman</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Cursor pagination untuk dataset besar</h3><p>Untuk feed yang terus bertambah, pengganti offset pagination adalah cursor: klien tidak mengirim nomor halaman, melainkan <b>penanda posisi terakhir</b> yang sudah dilihat.</p>"
    },
    {
      type: "example",
      title: "Contoh — Cursor pagination untuk dataset besar",
      lang: "sql",
      output: false,
      code: `-- halaman pertama: tidak ada kursor
SELECT id, name, price, stock
FROM products
ORDER BY id ASC
LIMIT 20;

-- halaman berikutnya: kirim id terakhir yang sudah diterima
SELECT id, name, price, stock
FROM products
WHERE id > ?
ORDER BY id ASC
LIMIT 20;`,
      explain: [
        "Karena pencarian langsung melompat ke posisi kursor lewat index <code>id</code>, database tidak perlu melewati baris-baris sebelumnya — biaya tiap halaman tetap konstan berapa pun panjang tabelnya."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Aspek</th><th>Offset pagination</th><th>Cursor pagination</th></tr></thead><tbody><tr><td>Parameter</td><td><code>page</code>, <code>per_page</code></td><td><code>after=&lt;id&gt;</code></td></tr><tr><td>Loncat halaman</td><td>Bisa</td><td>Tidak bisa</td></tr><tr><td>Biaya halaman jauh</td><td>Naik terus</td><td>Tetap konstan</td></tr><tr><td>Data berubah saat scroll</td><td>Rawan selisih</td><td>Konsisten</td></tr><tr><td>Cocok untuk</td><td>Panel admin, laporan</td><td>Feed, API publik, dataset besar</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Filtering dan sorting yang aman</h3><p>Filter datang dari query parameter, sedangkan kolom untuk pengurutan harus selalu melewati <b>whitelist</b> — jangan pernah menyisipkan nilai user langsung ke string SQL.</p>"
    },
    {
      type: "example",
      title: "Contoh — Filtering dan sorting yang aman",
      lang: "rust",
      output: false,
      code: `pub struct ProductQuery {
    pub category_id: Option<i64>,
    pub min_price: Option<i64>,
    pub max_price: Option<i64>,
    pub page: Option<i64>,
    pub sort: Option<String>,
}

// kolom diurutkan hanya boleh dari daftar ini
fn order_clause(sort: &str) -> &'static str {
    match sort {
        "name" => "p.name ASC",
        "price" => "p.price ASC",
        "-price" => "p.price DESC",
        _ => "p.id DESC", // nilai tak dikenal jatuh ke default
    }
}`,
      explain: [
        "Dengan <code>match</code> seperti ini, permintaan <code>?sort=price;DROP TABLE users</code> tidak pernah menjadi SQL — ia hanya string yang tidak cocok dengan whitelist sehingga jatuh ke default <code>p.id DESC</code>. Filter angka seperti <code>min_price</code> tetap aman karena dikirim lewat <i>bind parameter</i>, bukan lewat penyatuan string."
      ]
    },
    {
      type: "text",
      html: "<h3>Transaksi dengan SQLx</h3><p>Ketika satu aksi harus menulis ke beberapa tabel, konsistensinya hanya bisa dijamin oleh transaksi: semuanya berhasil, atau semuanya dibatalkan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Transaksi dengan SQLx",
      lang: "rust",
      output: false,
      code: `let mut tx = self.pool.begin().await?;

sqlx::query("INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, 'pending')")
    .bind(user_id)
    .bind(total)
    .execute(&mut *tx)
    .await?;

match self.insert_items(&mut tx, order_id, items).await {
    Ok(()) => {
        tx.commit().await?;
        tracing::info!(order_id, "order berhasil dibuat");
        Ok(order_id)
    }
    Err(err) => {
        tx.rollback().await?;
        tracing::error!(order_id, error = %err, "order gagal, transaksi dibatalkan");
        Err(err)
    }
}`,
      explain: [
        "Dua aturan praktis: <code>commit</code> hanya dipanggil ketika <b>semua</b> langkah sukses, dan <code>rollback</code> wajib ketika satu langkah gagal — jika dibiarkan, <code>Drop</code> akan rollback secara diam-diam tetapi alasan kegagalannya hilang dari log. Batasi juga waktu transaksi, misalnya 5 detik, supaya satu koneksi yang macet tidak menahan pool."
      ]
    },
    {
      type: "text",
      html: "<h3>Race condition, locking, dan isolation level</h3><p>Stok adalah medan paling rawan balapan: dua request membaca <code>stock = 1</code> bersamaan, lalu keduanya berhasil mengurangi stok menjadi 0 dan -1. Kuncinya adalah mengunci baris produk <b>sebelum</b> membacanya.</p>"
    },
    {
      type: "example",
      title: "Contoh — Race condition, locking, dan isolation level",
      lang: "sql",
      output: false,
      code: `BEGIN;
SELECT id, name, price, stock
FROM products
WHERE id = 1
FOR UPDATE;                      -- baris dikunci sampai COMMIT/ROLLBACK

UPDATE products SET stock = stock - 2 WHERE id = 1;
COMMIT;`,
      explain: [
        "Tanpa <code>FOR UPDATE</code>, pembacaan kedua tidak melihat pengurangan dari pembacaan pertama sampai ia commit — dan begitu terbaca, stok sudah terlanjur minus. Isolation level menentukan seberapa ketat aturan itu ditegakkan."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Isolation level</th><th>Fenomena yang dicegah</th><th>Dampak ke aplikasi</th></tr></thead><tbody><tr><td><code>READ UNCOMMITTED</code></td><td>Tidak ada</td><td>Bisa membaca data belum commit (dirty read)</td></tr><tr><td><code>READ COMMITTED</code></td><td>Dirty read</td><td>Default MySQL/MariaDB</td></tr><tr><td><code>REPEATABLE READ</code></td><td>Snapshot konsisten</td><td>Default PostgreSQL, cukup untuk kebanyakan kasus</td></tr><tr><td><code>SERIALIZABLE</code></td><td>Semuanya</td><td>Paling aman, paling banyak menunggu</td></tr></tbody></table><p>Untuk sample project, kombinasi <code>READ COMMITTED</code> (default MariaDB) plus <code>SELECT ... FOR UPDATE</code> pada baris stok sudah cukup untuk mencegah overselling.</p>"
    },
    {
      type: "text",
      html: "<h3>Studi kasus: membuat order dalam satu transaksi</h3><p>Semua yang tadi dibahas dipakai bersama di endpoint <code>POST /api/orders</code>: validasi DTO, <code>JOIN</code> untuk membaca detail, transaksi untuk menulis dua tabel, dan locking untuk stok.</p>"
    },
    {
      type: "example",
      title: "Contoh — Studi kasus: membuat order dalam satu transaksi",
      lang: "rust",
      output: false,
      code: `pub async fn create_order(
    &self,
    user_id: i64,
    dto: CreateOrderRequest,
) -> Result<OrderResponse, AppError> {
    let mut tx = self.pool.begin().await?;

    let order_id = sqlx::query(
        "INSERT INTO orders (user_id, total_amount, status) VALUES (?, 0, 'pending')",
    )
    .bind(user_id)
    .execute(&mut *tx)
    .await?
    .last_insert_id();

    for item in &dto.items {
        let product = sqlx::query_as::<_, Product>(
            "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        )
        .bind(item.product_id)
        .fetch_optional(&mut *tx)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Produk {}", item.product_id)))?;

        if product.stock < item.quantity {
            return Err(AppError::BadRequest(format!(
                "Stok {} tidak mencukupi",
                product.name
            )));
        }

        sqlx::query("UPDATE products SET stock = stock - ? WHERE id = ?")
            .bind(item.quantity)
            .bind(product.id)
            .execute(&mut *tx)
            .await?;

        sqlx::query(
            "INSERT INTO order_items (order_id, product_id, quantity, unit_price)
             VALUES (?, ?, ?, ?)",
        )
        .bind(order_id)
        .bind(product.id)
        .bind(item.quantity)
        .bind(product.price)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;
    self.find_order(order_id).await.map_err(Into::into)
}`,
      explain: [
        "Urutan di dalam loop adalah kunci keamanannya: baris produk dikunci dan dibaca dulu, stok dicek, baru stok dikurangi dan item dicatat. Jika satu pun langkah gagal — stok kurang, produk hilang, koneksi putus — blok <code>?</code> akan menyerahkan error, transaksi dibatalkan, dan tidak ada satu pun order, item, atau pengurangan stok yang tersimpan setengah jadi."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab</h3><p>Uji pagination, filter, dan kegagalan transaksi langsung terhadap API:</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health

# 1) produk: pagination + filter kategori + sort harga
curl -s "http://localhost:8080/api/products?page=1&per_page=2&category_id=1&min_price=10000&sort=-price"

# 2) buat order yang valid
curl -s -X POST http://localhost:8080/api/orders -H "Content-Type: application/json" \
  -d '{"items":[{"product_id":1,"quantity":2}]}'

# 3) paksa kegagalan: quantity melebihi stok → seluruh transaksi batal
curl -s -o /dev/null -w "status=%{http_code}\n" -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{"items":[{"product_id":1,"quantity":9999}]}'

# 4) periksa stok tidak berubah setelah kegagalan
curl -s http://localhost:8080/api/products/1`,
      explain: [
        "<b>Ekspektasi:</b> permintaan pertama mengembalikan maksimal <code>per_page</code> produk lengkap dengan <code>category_name</code>, order pertama <code>201</code> dengan ID order, order gagal membalas <code>400</code> \"Stok tidak mencukupi\", dan stok produk di langkah terakhir tetap sama seperti sebelum transaksi gagal dijalankan."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Memproses hasil query di dalam perulangan dengan query tambahan — itulah N+1, dan ia baru terasa ketika data sudah ribuan baris.</li><li>Menggabungkan nilai query parameter langsung ke string SQL untuk urutan sort — pakai whitelist kolom atau bind parameter.</li><li>Memakai <code>OFFSET</code> sangat besar untuk feed publik; gunakan cursor pagination supaya biaya tiap halaman tetap konstan.</li><li>Mengurangi stok tanpa <code>SELECT ... FOR UPDATE</code>, sehingga dua request bersamaan membuat stok minus.</li><li>Lupa <code>rollback</code> ketika satu langkah transaksi gagal, atau malah memanggil <code>commit</code> di kedua cabang percabangan.</li><li>Menjalankan banyak query <code>UPDATE</code> kecil di luar transaksi karena \"toh nilainya sama\" — begitu ada yang gagal di tengah, data jadi tidak konsisten.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tuliskan query <code>JOIN</code> untuk <code>GET /api/orders/{id}</code> yang menampilkan order beserta seluruh <code>order_items</code> dan nama produknya.</li><li>Jelaskan dengan angka konkret berapa query terjadi pada pola N+1 untuk 50 produk, lalu bandingkan dengan versi <code>JOIN</code>.</li><li>Hitung perbedaan biaya <code>OFFSET 0</code> vs <code>OFFSET 100000</code> pada tabel 100 ribu baris, lalu tuliskan alternatif query cursor-nya.</li><li>Susun ulang langkah pada <code>create_order</code> tanpa <code>FOR UPDATE</code> dan jelaskan skenario apa yang membuat stok bisa minus.</li><li>Uji kasus gagal di Lab langkah 3, lalu buktikan dari response <code>GET /api/products/1</code> bahwa stok tidak ikut berkurang.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>JOIN</b>",
          "Query yang menggabungkan baris dari dua tabel lewat kunci relasi."
        ],
        [
          "<b>DTO response</b>",
          "Tipe data khusus response yang memetakan hasil query (termasuk kolom hasil JOIN)."
        ],
        [
          "<b>N+1 query</b>",
          "Satu query pembuka lalu satu query per baris di dalam perulangan."
        ],
        [
          "<b>Pagination</b>",
          "Pembagian data menjadi halaman agar response dan beban query tetap kecil."
        ],
        [
          "<b>Cursor pagination</b>",
          "Pagination berbasis penanda posisi terakhir, bukan nomor halaman."
        ],
        [
          "<b>Whitelist kolom</b>",
          "Daftar kolom yang diizinkan untuk sorting agar aman dari injeksi SQL."
        ],
        [
          "<b>Transaksi</b>",
          "Kumpulan operasi yang berhasil semua atau dibatalkan bersama."
        ],
        [
          "<b><code>FOR UPDATE</code></b>",
          "Kunci baris terpilih sampai transaksi selesai untuk mencegah race condition."
        ]
      ]
    }
  ],
  recap: [
    "<code>JOIN</code> menggabungkan beberapa tabel dalam satu ronde query; hasilnya dipetakan ke DTO response, bukan ke entity mentah.",
    "N+1 query = satu query pembuka lalu N query kecil dalam perulangan; solusinya <code>JOIN</code> atau <code>IN (...)</code>.",
    "Pagination <code>LIMIT</code>/<code>OFFSET</code> sederhana tetapi mahal untuk offset besar; cursor pagination memakai penanda posisi dan biayanya konstan.",
    "Filter dikirim sebagai query parameter lewat bind parameter; sorting memakai whitelist kolom.",
    "Transaksi SQLx: <code>begin</code> → kerja → <code>commit</code> jika sukses, <code>rollback</code> jika ada satu langkah gagal.",
    "Race condition stok dicegah dengan <code>SELECT ... FOR UPDATE</code> dan dipahami lewat isolation level database.",
    "Endpoint <code>POST /api/orders</code> menerapkan seluruhnya: order dan <code>order_items</code> ditulis bersama, stok dikurangi atomik."
  ]
});
