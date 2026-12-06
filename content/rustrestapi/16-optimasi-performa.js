/* ============================================================
   Pelajaran Observabilitas & Deployment — Optimasi Performa API & MariaDB
   Sumber: materi/rustrestapi/16-optimasi-performa.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "optimasi-performa",
  title: "Optimasi Performa API & MariaDB",
  chapter: "Observabilitas & Deployment",
  duration: "15 menit",
  intro: [
    "API yang terasa lambat jarang sekali karena Rust-nya — biasanya karena query tanpa index, pool yang salah ukuran, atau pekerjaan berat yang diletakkan di tempat keliru. Sebelum mengubah satu baris kode pun, kamu perlu tahu titik terberatnya. Prinsip yang dipakai di pelajaran ini sederhana: <b>ukur, temukan bottleneck, ubah satu hal, lalu ukur lagi.</b>",
    "Setiap koneksi MariaDB mahal karena harus menjalankan handshake, sedangkan SQLx menyimpannya dalam <b>pool</b> agar dipakai bergantian oleh banyak request. Membuat pool baru di dalam handler berarti tiap request menanggung biaya pembukaan koneksi yang seharusnya tidak perlu. Ukuran pool yang tepat justru membuat API tetap stabil saat beban naik."
  ],
  objectives: [
    "Mengatur <b>connection pool</b> SQLx dan memilih batas koneksi yang masuk akal.",
    "Mengukur <b>latency</b> tiap endpoint sebelum dan sesudah mengubah kode.",
    "Membaca hasil <code>EXPLAIN</code> dan <code>EXPLAIN ANALYZE</code> MariaDB, lalu mengevaluasi index.",
    "Menjauhi <code>SELECT *</code>, pola <b>N+1</b>, serta pagination offset yang berat pada dataset besar.",
    "Memutuskan kapan <b>cache Redis</b> layak ditambahkan dan kapan justru tidak perlu.",
    "Menjalankan <b>load test k6</b> dan membandingkan hasil sebelum serta sesudah optimasi."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 10 (pagination &amp; transaksi), Pelajaran 15 (logging &amp; health check), lab berjalan dengan Podman</p>"
    },
    {
      type: "text",
      html: "<h3>Optimasi dimulai dari pengukuran</h3><table><thead><tr><th>Metrik</th><th>Pertanyaan yang dijawab</th><th>Sumber datanya</th></tr></thead><tbody><tr><td>Latency p95</td><td>Berapa lama user paling lama menunggu?</td><td>log request &amp; k6</td></tr><tr><td>Throughput (RPS)</td><td>Berapa request per detik yang sanggup dilayani?</td><td>k6</td></tr><tr><td>Error rate</td><td>Berapa persen request yang gagal saat beban naik?</td><td>log &amp; k6</td></tr></tbody></table><p>Data datang dari tiga tempat: log durasi request yang sudah ada sejak Pelajaran 15, pengukuran langsung dengan <code>curl</code> atau k6, dan query plan MariaDB. Pelajaran ini membahas ketiganya berurutan, dimulai dari lapisan yang paling sering jadi bottleneck pada aplikasi data: koneksi database.</p>"
    },
    {
      type: "text",
      html: "<h3>Connection pool: koneksi dipakai bergantian</h3>"
    },
    {
      type: "example",
      title: "Contoh — Connection pool: koneksi dipakai bergantian",
      lang: "rust",
      output: false,
      code: `use std::time::Duration;
use sqlx::mysql::MySqlPoolOptions;

pub async fn connect(url: &str) -> Result<sqlx::MySqlPool, sqlx::Error> {
    MySqlPoolOptions::new()
        .max_connections(20)                     // batas koneksi terbuka
        .min_connections(5)                      // koneksi siap saat traffic datang
        .acquire_timeout(Duration::from_secs(3)) // antre maksimal 3 detik
        .connect(url)
        .await
}`,
      explain: [
        "<code>max_connections</code> adalah batas atas: bila habis, request berikutnya menunggu sampai ada yang melepas koneksi, dan <code>acquire_timeout</code> memastikan mereka menunggu paling lama 3 detik lalu gagal cepat alih-alih menggantung. Di sample project, pool dibuat <b>sekali</b> di <code>main</code> lalu dibagikan ke semua handler lewat <code>State</code>."
      ]
    },
    {
      type: "example",
      title: "Contoh — Connection pool: koneksi dipakai bergantian",
      lang: "rust",
      output: false,
      code: `// salah: pool baru untuk tiap request — handshake MariaDB diulang tiap kali
let pool = MySqlPoolOptions::new().connect(&database_url).await?;
let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM products").fetch_one(&pool).await?;`,
      explain: [
        "Kode di atas membuat latensi melonjak dan MariaDB kebanjiran koneksi baru. Simpan satu <code>MySqlPool</code> di <code>AppState</code>, lalu cukup panggil fungsi <code>query_*</code> yang otomatis mengambil koneksi dari pool tersebut."
      ]
    },
    {
      type: "text",
      html: "<h3>Mengukur latency endpoint</h3><p>Log memberi gambaran rata-rata, tapi kamu tetap perlu pengukuran per endpoint agar tahu posisi masalahnya. <code>curl</code> sudah cukup untuk pengukuran cepat karena bisa mencetak waktu total request tanpa alat tambahan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Mengukur latency endpoint",
      lang: "bash",
      output: false,
      code: `curl -s -o /dev/null -w "status=%{http_code} time=%{time_total}s\n" \
  "http://localhost:8080/api/products?page=1&limit=20"`,
      explain: [
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">status=200 time=0.041s</pre>",
        "<code>time_total</code> adalah durasi dari koneksi dibuka sampai respons selesai, termasuk waktu server mengerjakan query. Jalankan perintah yang sama belasan kali — satu sampel menipu; yang kamu butuhkan adalah pola seperti p95, bukan angka tunggal."
      ]
    },
    {
      type: "text",
      html: "<h3>Membaca query plan dengan EXPLAIN</h3><p>MariaDB bisa menceritakan cara ia membaca sebuah tabel. <code>EXPLAIN</code> menampilkan rencana pembacaan, sedangkan <code>EXPLAIN ANALYZE</code> pada versi MariaDB yang mendukung menjalankan query sekaligus menampilkan waktu nyata — selalu cek dokumentasi versi yang kamu pakai sebelum memakainya.</p>"
    },
    {
      type: "example",
      title: "Contoh — Membaca query plan dengan EXPLAIN",
      lang: "sql",
      output: false,
      code: `EXPLAIN SELECT id, name, price, stock
FROM products
WHERE category_id = 3
ORDER BY created_at DESC
LIMIT 20;`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">+------+-------+--------+
| type | key   | rows   |
+------+-------+--------+
| ALL  | NULL  | 125430 |
+------+-------+--------+</pre>`,
        "Perhatikan dua baris: <code>type=ALL</code> berarti <b>full table scan</b> dan <code>key=NULL</code> berarti tidak ada index yang dipakai — MariaDB membaca 125.430 baris hanya untuk mengembalikan 20. Ini bottleneck paling umum pada endpoint daftar produk."
      ]
    },
    {
      type: "text",
      html: "<h3>Evaluasi index dari pola query</h3><p>Sebelum menambah index, lihat dulu index yang sudah ada supaya tidak menumpuk tanpa guna. Index paling berguna untuk kombinasi <code>WHERE</code> + <code>ORDER BY</code> yang konsisten tiap request.</p>"
    },
    {
      type: "example",
      title: "Contoh — Evaluasi index dari pola query",
      lang: "sql",
      output: false,
      code: "SHOW INDEX FROM products;",
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">+------------+------------+---------------------+--------------+-------------+
| Table      | Non_unique | Key_name            | Seq_in_index| Column_name |
+------------+------------+---------------------+-------------+-------------+
| products   |          0 | PRIMARY             |           1 | id          |
+------------+------------+---------------------+-------------+-------------+</pre>`,
        "Daftar itu menunjukkan hanya primary key yang dipakai — kolom <code>category_id</code> dan <code>created_at</code> tidak punya index sama sekali. Tambahkan index gabungan dengan urutan kolom sesuai pola query: kolom yang di-<code>WHERE</code> dulu, lalu kolom <code>ORDER BY</code>."
      ]
    },
    {
      type: "example",
      title: "Contoh — Evaluasi index dari pola query",
      lang: "sql",
      output: false,
      code: "CREATE INDEX idx_products_cat_created ON products (category_id, created_at);",
      explain: [
        "Index dua kolom ini melayani sekaligus filter kategori dan pengurutan tanggal, sehingga satu index cukup untuk dua kebutuhan. Setelah index dibuat, jalankan ulang <code>EXPLAIN</code> pada query yang sama untuk memastikan MariaDB benar-benar memakainya."
      ]
    },
    {
      type: "example",
      title: "Contoh — Evaluasi index dari pola query",
      lang: "sql",
      output: false,
      code: `EXPLAIN SELECT id, name, price, stock
FROM products
WHERE category_id = 3
ORDER BY created_at DESC
LIMIT 20;`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">+------+--------------------------+------+
| type | key                      | rows |
+------+--------------------------+------+
| ref  | idx_products_cat_created | 40   |
+------+--------------------------+------+</pre>`,
        "Hasilnya berubah drastis: <code>type=ref</code> dengan <code>key=idx_products_cat_created</code> dan hanya sekitar 40 baris yang dibaca. Pola \"ukur → tambah index → ukur ulang\" inilah yang harus menjadi kebiasaan, bukan menambah index menebak-tebak."
      ]
    },
    {
      type: "text",
      html: "<h3>Menjauhi SELECT * dan pola N+1</h3><p>Dua kebiasaan membuat endpoint daftar jauh lebih berat dari seharusnya: mengambil semua kolom padahal hanya dipakai sebagian, dan menjalankan satu query per baris hasil (N+1). Keduanya terlihat jelas begitu kamu membaca query plan atau menghitung jumlah query per request.</p>"
    },
    {
      type: "example",
      title: "Contoh — Menjauhi SELECT  dan pola N+1",
      lang: "sql",
      output: false,
      code: `-- boros: semua kolom, termasuk description teks panjang
SELECT * FROM products WHERE category_id = 3;

-- hemat: hanya kolom yang benar-benar dipakai response
SELECT id, name, price, stock FROM products WHERE category_id = 3;`,
      explain: [
        "<code>description</code> yang panjang ikut terbawa lalu dilempar begitu saja oleh response JSON — bandwidth dan memori terbuang percuma. Sebutkan kolomnya eksplisit, dan pastikan DTO response memang hanya memetakan kolom tersebut."
      ]
    },
    {
      type: "example",
      title: "Contoh — Menjauhi SELECT  dan pola N+1",
      lang: "rust",
      output: false,
      code: `// N+1: satu query daftar + satu query ekstra untuk tiap produk
for p in &products {
    let kategori = sqlx::query_scalar::<_, String>("SELECT name FROM categories WHERE id = ?")
        .bind(p.category_id)
        .fetch_one(&pool)
        .await?;
}

// lebih baik: satu query JOIN menggantikan puluhan query
let rows = sqlx::query_as::<_, (String, String)>(
    "SELECT p.name, c.name FROM products p JOIN categories c ON c.id = p.category_id",
)
.fetch_all(&pool)
.await?;`,
      explain: [
        "Tiga produk berarti tiga query tambahan, tiga ribu produk berarti tiga ribu query — inilah pola N+1. Satu <code>JOIN</code> (atau <code>WHERE id IN (...)</code> bila datanya dari hasil query lain) mengubah puluhan round-trip menjadi satu."
      ]
    },
    {
      type: "text",
      html: "<h3>Pagination untuk dataset besar</h3><p><code>LIMIT</code> + <code>OFFSET</code> nyaman, tetapi MariaDB tetap membaca dan membuang semua baris sebelum offset. Untuk halaman awal efeknya kecil, untuk halaman dalam dataset besar ia jadi penyebab latency yang menonjol.</p>"
    },
    {
      type: "example",
      title: "Contoh — Pagination untuk dataset besar",
      lang: "sql",
      output: false,
      code: `-- offset: server tetap membaca lalu membuang baris sebelum offset
SELECT id, name, price FROM products ORDER BY id LIMIT 20 OFFSET 100000;

-- keyset: lanjut tepat dari baris terakhir halaman sebelumnya
SELECT id, name, price FROM products WHERE id > 51234 ORDER BY id LIMIT 20;`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">OFFSET 100000 : 412 ms (membaca 100.020 baris)
id &gt; 51234    :   3 ms (membaca 20 baris)</pre>`,
        "Keyset pagination memakai kunci stabil (misalnya <code>id</code> atau <code>(created_at, id)</code>) sebagai posisi terakhir, sehingga biaya baca selalu konstan berapa pun kedalaman halaman. Untuk halaman awal dataset kecil offset masih wajar; begitu data ratusan ribu baris, sediakan mode keyset pada endpoint daftar seperti <code>GET /api/products</code> dan <code>GET /api/orders</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Query lambat dan lock contention</h3><p>Selain rencana baca, ada dua penyebab latency melonjak: query yang berat dan antrean lock. Bila satu transaksi memegang lock terlalu lama, transaksi lain pada baris yang sama ikut menunggu — gejalanya adalah lonjakan durasi pada endpoint tertentu saja.</p>"
    },
    {
      type: "example",
      title: "Contoh — Query lambat dan lock contention",
      lang: "sql",
      output: false,
      code: `SELECT trx_id, trx_started, trx_state, trx_rows_locked, trx_query
FROM information_schema.INNODB_TRX;`,
      explain: [
        "Daftar transaksi yang sedang berjalan membantumu menemukan pelakunya: transaksi lama dengan <code>trx_rows_locked</code> besar berarti ada yang menahan lock. Transaksi yang membuka koneksi, menghitung di memori, lalu menunggu respons client sebelum <code>COMMIT</code> adalah contoh klasiknya.",
        "Karena itu prinsip dari Pelajaran 10 tetap berlaku: baca stok, hitung, lalu tulis dalam <b>satu transaksi pendek</b>. Pada endpoint seperti <code>POST /api/orders</code> dan <code>POST /api/inventory/adjustments</code>, jangan ada jeda antara <code>SELECT ... FOR UPDATE</code> dan <code>UPDATE</code> — dua baris SQL itu sebaiknya berdekatan."
      ]
    },
    {
      type: "text",
      html: "<h3>Menjaga executor async tetap ringan</h3><p>Tokio menjalankan semua task pada beberapa thread. Pekerjaan CPU-bound yang berat — hashing Argon2, kompresi, parsing file besar — memblokir thread tersebut dan menahan request lain yang kebetulan berbagi thread. Async tidak membuat komputasi menjadi cepat; ia hanya efisien saat menunggu I/O.</p>"
    },
    {
      type: "example",
      title: "Contoh — Menjaga executor async tetap ringan",
      lang: "rust",
      output: false,
      code: `// pindahkan pekerjaan CPU-bound ke thread pool terpisah
let hashed = tokio::task::spawn_blocking(move || {
    hash_password(&password) // bisa memblokir puluhan milidetik
})
.await
.expect("worker hashing gagal");`,
      explain: [
        "<code>spawn_blocking</code> menjalankan kode pada thread pool khusus yang tidak dipakai executor async, sehingga request lain tetap dilayani selama hashing berlangsung. Pola yang sama berlaku untuk kompresi backup, kripto, dan pembuatan laporan besar; untuk I/O file pakai <code>tokio::fs</code>, bukan <code>std::fs</code>."
      ]
    },
    {
      type: "text",
      html: "<h3>Cache opsional: kapan Redis perlu</h3><p>Cache menambah kecepatan membaca, tetapi menambah satu masalah baru: data basi. Redis adalah komponen <b>opsional</b> — sample project tetap berjalan tanpanya — dan hanya layak masuk bila pola akses serta konsistensi datanya mendukung.</p>"
    },
    {
      type: "example",
      title: "Contoh — Cache opsional: kapan Redis perlu",
      lang: "toml",
      output: false,
      code: `[dependencies]
redis = { version = "0.27", features = ["tokio-comp"] }`,
      explain: [
        "Begitu ketergantungan ini masuk, kamu juga menerima pekerjaan invalidation: menghapus cache tepat saat data berubah. Satu lupa meng-invalidate membuat user melihat harga lama, dan bug semacam ini lebih mahal daripada query yang lambat."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Tambah cache bila</th><th>Tunda dulu bila</th></tr></thead><tbody><tr><td>Data jarang berubah (kategori, konfigurasi)</td><td>Data berubah tiap menit (stok, order)</td></tr><tr><td>Endpoint dibaca ribuan kali per detik</td><td>Traffic masih ratusan request per menit</td></tr><tr><td>Bisa mentolerir data tertunda beberapa detik</td><td>Setiap pembacaan wajib terbaru saat itu juga</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Load test dengan k6</h3><p>Beban nyata baru terlihat saat request datang bersamaan. k6 menirunya dengan virtual user, sekaligus memberi angka p95 dan error rate yang bisa kamu bandingkan antar versi.</p>"
    },
    {
      type: "example",
      title: "Contoh — Load test dengan k6",
      lang: "bash",
      output: false,
      code: `cat > loadtest/products.js <<'EOF'
import http from "k6/http";
import { check } from "k6";

export const options = {
  stages: [
    { duration: "30s", target: 20 },
    { duration: "1m", target: 20 },
    { duration: "30s", target: 0 },
  ],
  thresholds: { http_req_duration: ["p(95)<500"] },
};

export default function () {
  const res = http.get("http://localhost:8080/api/products?page=1&limit=20");
  check(res, { "status 200": (r) => r.status === 200 });
}
EOF
k6 run loadtest/products.js`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">http_req_duration......: avg=18.4ms min=2.1ms med=11ms max=412ms p(95)=63ms
http_req_failed........: 0.08% ✓ 96 out of 120000</pre>`,
        "Threshold <code>p(95)&lt;500</code> membuat k6 gagal bila latency melebihi batas, sehingga regresi performa tertangkap otomatis. Jalankan skrip yang sama sebelum dan sesudah perubahan supaya perbandingannya adil."
      ]
    },
    {
      type: "text",
      html: "<h3>Membandingkan performa sebelum dan sesudah</h3><p>Hasil optimasi hanya berarti bila dibandingkan dengan baseline yang sama: endpoint sama, dataset sama, beban sama. Catat angkanya, jangan mengandalkan ingatan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Membandingkan performa sebelum dan sesudah",
      lang: "text",
      output: false,
      code: `GET /api/products (100rb baris, 20 VU, 1 menit)
sebelum : p95=412ms  rps=118  err=0.2%
sesudah : p95= 63ms  rps=402  err=0.1%`,
      explain: [
        "Selisihnya berasal dari perubahan kecil yang berurutan: index menurunkan pembacaan baris, kolom eksplisit memangkas transfer, dan pool yang benar menghapus biaya handshake berulang. Tanpa catatan \"sebelum\" dan \"sesudah\", kamu tidak akan pernah tahu perubahan mana yang benar-benar berpengaruh."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Perubahan</th><th>Dampak terukur</th></tr></thead><tbody><tr><td>Index <code>(category_id, created_at)</code></td><td>p95 turun dari 412ms ke 120ms</td></tr><tr><td>Kolom eksplisit menggantikan <code>SELECT *</code></td><td>p95 turun ke 80ms</td></tr><tr><td>Pool dibuat sekali + batas koneksi wajar</td><td>rps naik, error antrean hilang</td></tr><tr><td>N+1 diganti satu <code>JOIN</code></td><td>p95 turun ke 63ms</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Lab</h3>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman
podman compose up --build -d

# ukur latency endpoint daftar produk
curl -s -o /dev/null -w "products=%{time_total}s\n" \
  "http://localhost:8080/api/products?page=1&limit=20"

# periksa rencana query langsung di container MariaDB
podman compose exec db mariadb -uroot -proot-local inventory \
  -e "EXPLAIN SELECT id, name, price FROM products WHERE category_id = 3 LIMIT 20;"`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">products=0.041s
+------+-------+------+
| type | key   | rows |
+------+-------+------+
| ALL  | NULL  | 125430 |
+------+-------+------+</pre>`,
        "<b>Ekspektasi:</b> hasil <code>EXPLAIN</code> awal menunjukkan <code>type=ALL</code> tanpa index — titik awalmu untuk menambah index, mengukur ulang, lalu membandingkan angka <code>products=</code> sebelum dan sesudah perubahan."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Mengubah kode tanpa mengukur dulu — waktu habis untuk hal yang bukan bottleneck.</li><li><code>max_connections</code> diset sangat besar — MariaDB justru kehabisan memori dan semua request melambat.</li><li><code>SELECT *</code> dibiarkan pada endpoint daftar — kolom besar ikut terbawa tiap request.</li><li>Pagination <code>OFFSET</code> dalam untuk dataset ratusan ribu baris — tiap halaman membaca ulang baris sebelumnya.</li><li>Hashing atau kompresi berat dijalankan langsung di handler — thread executor tersendat dan request lain tertahan.</li><li>Redis ditambahkan sebelum pola akses dipahami — cache jadi sumber data basi tanpa manfaat nyata.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Jelaskan dalam 2 kalimat kenapa membuat <code>MySqlPool</code> di dalam handler berbahaya.</li><li>Apa arti <code>type=ALL</code> dan <code>key=NULL</code> pada hasil <code>EXPLAIN</code>?</li><li>Tulis query keyset untuk halaman berikutnya setelah produk terakhir <code>id = 51234</code>.</li><li>Sebutkan 2 contoh pekerjaan CPU-bound yang harus dipindah dengan <code>spawn_blocking</code>.</li><li>Kapan kamu menolak menambahkan Redis meski API mulai terasa lambat?</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Connection pool</b>",
          "Kumpulan koneksi database yang dipakai bergantian oleh banyak request."
        ],
        [
          "<b>p95</b>",
          "Nilai di mana 95% request selesai lebih cepat daripadanya."
        ],
        [
          "<b>EXPLAIN</b>",
          "Perintah MariaDB yang menampilkan rencana pembacaan sebuah query."
        ],
        [
          "<b>Index</b>",
          "Struktur data yang mempercepat pencarian pada kolom tertentu."
        ],
        [
          "<b>N+1 query</b>",
          "Satu query daftar ditambah satu query ekstra untuk tiap barisnya."
        ],
        [
          "<b>Keyset pagination</b>",
          "Pagination yang melanjutkan dari kunci baris terakhir, bukan offset."
        ],
        [
          "<b>spawn_blocking</b>",
          "Menjalankan pekerjaan CPU-bound di thread pool terpisah dari executor async."
        ]
      ]
    }
  ],
  recap: [
    "<b>Ukur dulu, ubah satu hal, ukur lagi</b> — optimasi tanpa data hanya tebakan.",
    "<b>Connection pool</b> dibuat sekali dan dibagikan; batas koneksi disesuaikan dengan beban nyata.",
    "<b><code>EXPLAIN</code></b> mengungkap full scan (<code>type=ALL</code>) sebagai penyebab umum endpoint lambat.",
    "<b>Index</b> dibentuk dari pola query: kolom <code>WHERE</code> lebih dulu, lalu <code>ORDER BY</code>.",
    "<b><code>SELECT *</code> dan N+1</b> membebani bandwidth serta round-trip tanpa nilai tambah.",
    "<b>Pagination keyset</b>, transaksi pendek, dan <code>spawn_blocking</code> menjaga API tetap ringan.",
    "<b>Cache dan k6</b> dipakai sesuai kebutuhan: cache bila invalidation jelas, k6 untuk perbandingan sebelum–sesudah."
  ]
});
