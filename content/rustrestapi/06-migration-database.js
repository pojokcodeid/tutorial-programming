/* ============================================================
   Pelajaran Database & CRUD — Database Migration & Pengelolaan Skema
   Sumber: materi/rustrestapi/06-migration-database.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "migration-database",
  title: "Database Migration & Pengelolaan Skema",
  chapter: "Database & CRUD",
  duration: "15 menit",
  intro: [
    "Bayangkan database kamu sudah dipakai di tiga tempat: laptop developer, server staging, dan server produksi. Suatu hari kamu menambah kolom <code>role</code> lewat phpMyAdmin di laptop, lalu lupa melakukan hal yang sama di produksi — malamnya aplikasi production error karena kolom tidak ditemukan.",
    "SQLx menyediakan CLI resmi khusus untuk urusan database, termasuk membuat dan menjalankan migration. Pasang sekali di mesin developer, lalu pakai dari terminal selama masa hidup proyek."
  ],
  objectives: [
    "Menjelaskan fungsi migration dan kenapa skema database tidak boleh diubah manual.",
    "Memasang SQLx CLI dan memakai <code>sqlx migrate add</code>, <code>run</code>, <code>info</code>, serta <code>revert</code>.",
    "Menulis file migration untuk tabel <code>users</code>, <code>categories</code>, dan <code>products</code>.",
    "Menerapkan primary key, foreign key, unique constraint, index, dan default value dengan benar.",
    "Menjalankan migration otomatis saat aplikasi start dengan <code>sqlx::migrate!</code>.",
    "Menyusun strategi migration yang aman untuk deployment dan memahami keterbatasan rollback DDL."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 5 (koneksi MariaDB dengan SQLx) dan pemahaman dasar SQL (<code>CREATE TABLE</code>, <code>ALTER TABLE</code>)</p>"
    },
    {
      type: "text",
      html: "<h3>Kenapa skema harus berversi</h3><p>Perubahan skema yang dilakukan lewat GUI atau konsol manual tidak meninggalkan jejak: tidak ada yang tahu kapan perubahan itu dibuat, oleh siapa, dan karena alasan apa. <b>Migration adalah jawabannya: setiap perubahan skema ditulis sebagai file SQL berversi yang bisa dijalankan ulang secara deterministik di semua environment.</b></p><table><thead><tr><th>Aspek</th><th>Ubah manual via GUI</th><th>Pakai migration</th></tr></thead><tbody><tr><td>Jejak perubahan</td><td>Tidak ada</td><td>Tercatat di file + tabel riwayat</td></tr><tr><td>Konsistensi antar environment</td><td>Mudah selisih</td><td>Seluruh environment ikut urutan yang sama</td></tr><tr><td>Bisa diulang (idempoten untuk environment baru)</td><td>Tidak</td><td>Ya, tinggal <code>sqlx migrate run</code></td></tr><tr><td>Review di Git</td><td>Tidak bisa</td><td>Bisa lewat pull request</td></tr><tr><td>Rollback</td><td>Mengandalkan ingatan</td><td>Ada skrip <code>down</code> (dengan batasan)</td></tr></tbody></table><p>Sample project menyimpan seluruh perubahan skema di folder <code>migrations/</code> di root proyek, sehingga siapa pun yang menjalankan project mendapat struktur tabel yang identik.</p>"
    },
    {
      type: "text",
      html: "<h3>SQLx CLI: alat migration kamu</h3>"
    },
    {
      type: "example",
      title: "Contoh — SQLx CLI: alat migration kamu",
      lang: "bash",
      output: false,
      code: `cargo install sqlx-cli --no-default-features --features mysql
export DATABASE_URL="mysql://app:app@localhost:3306/appdb"
sqlx database create`,
      explain: [
        "Setelah terpasang, <code>sqlx</code> mengenali perintah <code>database</code>, <code>migrate</code>, dan <code>prepare</code> yang akan dipakai berulang kali di pelajaran ini. Nilai <code>DATABASE_URL</code> di sample project mengikuti file <code>.env</code> dan konfigurasi <code>podman-compose.yml</code>.",
        "Perintah migration yang paling sering dipakai:"
      ]
    },
    {
      type: "example",
      title: "Contoh — SQLx CLI: alat migration kamu",
      lang: "bash",
      output: false,
      code: `sqlx migrate add create_users_categories_products   # membuat file migration baru
sqlx migrate run                                    # menjalankan semua migration yang belum jalan
sqlx migrate info                                   # melihat versi skema di database
sqlx migrate revert                                 # mengembalikan 1 migration terakhir`,
      explain: [
        "Empat perintah itu adalah toolbox harianmu: <code>add</code> untuk membuat perubahan, <code>run</code> untuk menerapkan, <code>info</code> untuk memeriksa, <code>revert</code> untuk mundur ketika ada masalah di staging."
      ]
    },
    {
      type: "text",
      html: "<h3>Anatomi file dan strategi penamaan</h3><p>Setiap perubahan skema adalah satu file SQL. SQLx memberi nama file dari timestamp agar urutannya tidak pernah berubah, bahkan ketika dua developer membuat migration di hari yang sama.</p>"
    },
    {
      type: "example",
      title: "Contoh — Anatomi file dan strategi penamaan",
      lang: "text",
      output: false,
      code: `examples/rust-restapi-podman/
├── Cargo.toml
├── podman-compose.yml
├── migrations/
│   ├── 20261205090001_create_users_categories_products.sql
│   ├── 20261205091500_add_products_stock_index.sql
│   └── 20261206103000_create_orders.sql
└── src/
    └── main.rs`,
      explain: [
        "Struktur di atas menunjukkan bahwa isi folder <code>migrations/</code> dibaca berdasarkan awalan angka, bukan berdasarkan urutan abjad nama yang kamu tulis sendiri.",
        "Konvensi penamaan yang dipakai sample project:"
      ]
    },
    {
      type: "text",
      html: "<ul><li>Format: <code>YYYYMMDDHHMMSS_nama_pendek_dengan_underscore.sql</code>.</li><li>Satu file berisi satu keputusan skema (misalnya hanya membuat tabel, atau hanya menambah index).</li><li>Nama menjelaskan <i>apa</i> yang berubah, bukan <i>siapa</i> yang mengubah.</li><li>Jangan pernah mengedit file migration yang sudah pernah <code>run</code> — checksum-nya tersimpan di database dan SQLx akan menolaknya.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Menulis skema awal: users, categories, products</h3><p>Sekarang kita tulis migration pertama sesuai rancangan skema project. Perhatikan penggunaan constraint dan default value di setiap tabel.</p>"
    },
    {
      type: "example",
      title: "Contoh — Menulis skema awal: users, categories, products",
      lang: "sql",
      output: false,
      code: `-- migrations/20261205090001_create_users_categories_products.sql
CREATE TABLE users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL,
    email         VARCHAR(255)  NOT NULL,
    password_hash VARCHAR(255)  NOT NULL,
    role          VARCHAR(20)   NOT NULL DEFAULT 'customer',
    created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categories (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE products (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT        NOT NULL,
    name        VARCHAR(150)  NOT NULL,
    price       BIGINT        NOT NULL DEFAULT 0,
    stock       INT           NOT NULL DEFAULT 0,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_products_category (category_id),
    KEY idx_products_name (name),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id)
        REFERENCES categories (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
      explain: [
        "Ketiga tabel memakai <code>ENGINE=InnoDB</code> karena hanya InnoDB yang mendukung foreign key dan transaksi — dua hal yang akan kamu andalkan di Pelajaran 10. Perhatikan juga bahwa <code>id</code>, <code>price</code>, dan <code>stock</code> sengaja memakai tipe numerik bertanda (tanpa <code>UNSIGNED</code>) supaya pemetaan ke <code>i64</code>/<code>i32</code> di Rust mulus dan penolakan harga negatif bisa dilakukan baik oleh kode maupun constraint <code>CHECK</code>.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">$ sqlx migrate run
Applied migrations/20261205090001 create users categories products (14.218ms)</pre>`,
        "Keluaran singkat di atas berarti satu baris baru masuk ke tabel <code>_sqlx_migrations</code> di database kamu; sejak saat itu siapa pun yang menjalankan <code>sqlx migrate run</code> akan mendapat tabel yang sama."
      ]
    },
    {
      type: "text",
      html: "<h3>Constraint, index, dan default value</h3><p>Constraint bukan hiasan — ia adalah penjaga integritas data terakhir ketika aplikasi salah menulis. Tabel berikut merangkum yang dipakai di sample project.</p><table><thead><tr><th>Constraint</th><th>Fungsi</th><th>Penerapan</th></tr></thead><tbody><tr><td><code>PRIMARY KEY</code></td><td>Mengidentifikasi baris secara unik &amp; permanen</td><td><code>id</code> di semua tabel</td></tr><tr><td><code>UNIQUE</code></td><td>Mencegah nilai duplikat</td><td><code>email</code> user, <code>name</code> kategori</td></tr><tr><td><code>FOREIGN KEY</code></td><td>Menjaga relasi tetap valid</td><td><code>products.category_id → categories.id</code></td></tr><tr><td><code>INDEX</code></td><td>Mempercepat pencarian &amp; pengurutan</td><td><code>idx_products_category</code>, <code>idx_products_name</code></td></tr><tr><td><code>DEFAULT</code></td><td>Memberi nilai saat aplikasi tidak mengirim</td><td><code>role</code>, <code>price</code>, <code>stock</code>, <code>created_at</code></td></tr></tbody></table><p>Terkadang kamu baru menyadari kebutuhan constraint setelah tabel dibuat. Tambahkan lewat migration baru, bukan dengan mengedit file lama:</p>"
    },
    {
      type: "example",
      title: "Contoh — Constraint, index, dan default value",
      lang: "sql",
      output: false,
      code: `-- migrations/20261205091500_add_products_stock_index.sql
ALTER TABLE products
    ADD CONSTRAINT chk_products_stock CHECK (stock >= 0),
    ADD INDEX idx_products_price (price);`,
      explain: [
        "Skrip ini menolak stok negatif langsung di level database dan mempercepat query filter harga yang akan dibuat di Pelajaran 10, tanpa menyentuh file migration sebelumnya sama sekali."
      ]
    },
    {
      type: "text",
      html: "<h3>Menjalankan migration dari aplikasi</h3><p>Di developer mesin, CLI sudah cukup. Tetapi untuk deployment container yang bersih — Podman membuka image baru setiap kali rilis — migration sebaiknya dijalankan oleh aplikasi saat start, supaya tidak ada langkah manual yang terlupa.</p>"
    },
    {
      type: "example",
      title: "Contoh — Menjalankan migration dari aplikasi",
      lang: "rust",
      output: false,
      code: `use sqlx::migrate::Migrator;
use std::path::Path;

pub async fn run_migrations(pool: &sqlx::MySqlPool) -> Result<(), sqlx::migrate::MigrateError> {
    let migrator = Migrator::new(Path::new("./migrations")).await?;
    migrator.run(pool).await
}`,
      explain: [
        "Versi alternatif yang lebih umum dipakai adalah macro embedded, di mana seluruh isi folder <code>migrations/</code> ikut dikompilasi ke dalam binary sehingga container tidak perlu membawa folder itu:"
      ]
    },
    {
      type: "example",
      title: "Contoh — Menjalankan migration dari aplikasi",
      lang: "rust",
      output: false,
      code: `// cukup dipanggil sekali sebelum membuat listener Axum
sqlx::migrate!("./migrations").run(&pool).await?;`,
      explain: [
        "Karena migration ikut ter-embed, <code>migrator.run()</code> hanya menjalankan file yang belum tercatat — aman dipanggil di setiap boot dan bersifat idempoten."
      ]
    },
    {
      type: "text",
      html: "<h3>Migration aman untuk deployment</h3><p>Deployment produksi tidak boleh menebak-nebak. Praktik yang dipakai di sample project: jalankan migration dulu, baru buka trafik ke versi aplikasi baru.</p>"
    },
    {
      type: "example",
      title: "Contoh — Migration aman untuk deployment",
      lang: "bash",
      output: false,
      code: `# langkah urut di pipeline deployment
podman compose -f podman-compose.prod.yml pull
podman compose run --rm api sqlx migrate run
podman compose up -d api
curl -s http://localhost:8080/api/ready`,
      explain: [
        "Urutan <code>migrate</code> → <code>deploy</code> → <code>ready check</code> memastikan kode lama yang masih berjalan selalu kompatibel dengan skema yang sudah naik. Panduan aman yang dipegang:"
      ]
    },
    {
      type: "text",
      html: "<ul><li><b>Expand, lalu contract.</b> Tambah kolom dulu (skema lama tetap jalan), deploy kode yang memakainya, hapus kolom lama di migration terpisah belakangan.</li><li>Satu migration = satu perubahan kecil yang bisa direview.</li><li>Selalu sediakan skrip <code>down</code> (<code>-r</code>) untuk perubahan yang berisiko, tapi jangan mengandalkannya sebagai satu-satunya rencana.</li><li>Backup sebelum menjalankan migration di produksi; migration bukan pengganti backup.</li></ul>"
    },
    {
      type: "example",
      title: "Contoh — Migration aman untuk deployment",
      lang: "bash",
      output: false,
      code: `sqlx migrate add -r drop_legacy_product_column
# membuat dua file:
# migrations/20261206110000_drop_legacy_product_column.up.sql
# migrations/20261206110000_drop_legacy_product_column.down.sql`,
      explain: [
        "Flag <code>-r</code> membuat pasangan file <code>.up.sql</code> dan <code>.down.sql</code>, sehingga <code>sqlx migrate revert</code> tahu persis perintah apa yang harus dijalankan untuk mundur satu langkah."
      ]
    },
    {
      type: "text",
      html: "<h3>Keterbatasan rollback DDL</h3><p>Inilah bagian yang paling sering disepelekan. Pada MariaDB/MySQL, <b>sebagian besar perintah DDL menyebabkan <i>implicit commit</i></b> — begitu <code>CREATE TABLE</code> atau <code>ALTER TABLE</code> dieksekusi, perubahannya langsung permanen dan tidak bisa dibatalkan oleh <code>ROLLBACK</code>.</p><table><thead><tr><th>Perubahan</th><th>Bisa di-rollback dengan <code>revert</code>?</th><th>Catatan</th></tr></thead><tbody><tr><td>Tambah tabel / index</td><td>Ya</td><td><code>DROP</code> di file <code>.down.sql</code></td></tr><tr><td>Tambah kolom dengan <code>DEFAULT</code></td><td>Ya</td><td><code>ALTER TABLE ... DROP COLUMN</code></td></tr><tr><td>Ubah tipe kolom (<code>VARCHAR(50)</code> → <code>VARCHAR(20)</code>)</td><td>Berisiko</td><td>Data yang sudah kepanjangan bisa hilang</td></tr><tr><td>Drop tabel berisi data</td><td>Tidak</td><td><code>down</code> hanya mengembalikan struktur kosong</td></tr><tr><td>Perubahan data (<code>UPDATE</code> massal)</td><td>Tidak otomatis</td><td>Tulis skrip kompensasi manual</td></tr></tbody></table><p>Karena itu, rencana rollback terbaik selalu kombinasi: skrip <code>down</code> untuk struktur, backup untuk data, dan migrasi dua tahap untuk perubahan yang merusak. Uji dulu di environment test sebelum menyentuh produksi.</p>"
    },
    {
      type: "example",
      title: "Contoh — Keterbatasan rollback DDL",
      lang: "bash",
      output: false,
      code: `sqlx migrate info
# 20261205090001 | create users categories products | Applied
# 20261205091500 | add products stock index         | Applied
# 20261206103000 | create orders                    | Pending`,
      explain: [
        "Perintah <code>info</code> inilah yang wajib kamu cek sebelum deploy; kolom <code>Pending</code> menunjukkan migration yang belum dijalankan di database target."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab</h3><p>Jalankan sample project dan praktikkan seluruh alur migration dari terminal:</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
export DATABASE_URL="mysql://app:app@localhost:3306/appdb"

# 1) pastikan skema sudah terpasang lewat startup aplikasi
sqlx migrate info

# 2) health check API
curl -s http://localhost:8080/api/health

# 3) buat migration baru untuk menguji alur harian developer
sqlx migrate add add_products_price_index
sqlx migrate run`,
      explain: [
        "<b>Ekspektasi:</b> <code>sqlx migrate info</code> menampilkan semua migration dengan status <code>Applied</code>, endpoint health mengembalikan <code>{\"status\":\"ok\"}</code>, dan <code>sqlx migrate run</code> yang kedua hanya mencetak <code>No Pending Migrations</code> karena seluruh perubahan sudah tercatat di tabel <code>_sqlx_migrations</code>."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Mengedit file migration yang sudah pernah <code>run</code> — checksum berubah dan SQLx menolak menjalankannya; buat migration baru sebagai gantinya.</li><li>Menjalankan <code>sqlx migrate run</code> pertama kali langsung ke database produksi tanpa backup dan tanpa uji di environment test.</li><li>Menulis satu file migration raksasa yang mencampur pembuatan tabel, perubahan data, dan penghapusan kolom sekaligus.</li><li>Mengandalkan <code>revert</code> untuk mengembalikan data yang sudah <code>DELETE</code> — DDL di MariaDB menyebabkan implicit commit dan data hilang tidak bisa dipulihkan oleh migration.</li><li>Lupa menambahkan <code>migrate</code> di fitur dependency <code>sqlx</code> di <code>Cargo.toml</code>, sehingga <code>sqlx::migrate!</code> gagal dikompilasi.</li><li>Menjalankan migration bersamaan dengan dua replica aplikasi tanpa kunci — cukup satu instance yang menjalankan <code>migrator.run()</code> saat startup.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Jelaskan dengan bahasamu sendiri apa yang terjadi ketika seorang developer menambah kolom lewat phpMyAdmin tanpa membuat file migration.</li><li>Tuliskan perintah SQLx CLI untuk membuat migration baru bernama <code>create_orders</code> lalu menjalankannya dan memeriksa statusnya.</li><li>Buat migration <code>create_orders</code> yang membuat tabel <code>orders (id, user_id, total_amount, status, created_at, updated_at)</code> lengkap dengan foreign key ke <code>users</code>.</li><li>Sebutkan 3 jenis perubahan skema yang aman di-rollback dan 2 yang tidak, beserta alasannya.</li><li>Susun urutan langkah deployment yang benar antara <code>sqlx migrate run</code>, <code>curl /api/ready</code>, dan <code>podman compose up -d api</code>, lalu jelaskan kenapa urutannya tidak boleh dibalik.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Migration</b>",
          "File berversi berisi SQL untuk membuat atau mengubah skema database."
        ],
        [
          "<b>SQLx CLI</b>",
          "Alat baris perintah SQLx untuk kelola database, migration, dan mode offline."
        ],
        [
          "<b>Constraint</b>",
          "Aturan di level tabel (primary key, unique, foreign key) yang menjaga integritas data."
        ],
        [
          "<b>Index</b>",
          "Struktur bantu database untuk mempercepat pencarian dan pengurutan."
        ],
        [
          "<b>Implicit commit</b>",
          "Perilaku MariaDB di mana perintah DDL langsung menyimpan perubahan tanpa bisa rollback."
        ],
        [
          "<b>Idempoten</b>",
          "Operasi yang boleh dijalankan berulang dan tetap menghasilkan hasil yang sama."
        ]
      ]
    }
  ],
  recap: [
    "<b>Migration = skema berversi di file</b>, setiap perubahan struktur database tercatat di Git dan bisa diulang di semua environment.",
    "SQLx CLI menyediakan <code>add</code>, <code>run</code>, <code>info</code>, dan <code>revert</code>; tambah <code>-r</code> untuk membuat pasangan <code>.up.sql</code> / <code>.down.sql</code>.",
    "Penamaan file memakai timestamp <code>YYYYMMDDHHMMSS_nama_perubahan.sql</code> dan tidak boleh diubah setelah dijalankan.",
    "Constraint (<code>PRIMARY KEY</code>, <code>UNIQUE</code>, <code>FOREIGN KEY</code>, <code>INDEX</code>, <code>DEFAULT</code>) menjaga integritas data di luar kode aplikasi.",
    "<code>sqlx::migrate!(\"./migrations\")</code> men-embed migration ke binary sehingga container produksi cukup menjalankan aplikasi.",
    "Deployment aman mengikuti urutan: backup → <code>migrate</code> → deploy kode → cek <code>/api/ready</code>, dengan strategi expand-then-contract.",
    "Rollback DDL terbatas: migration mengembalikan struktur, bukan data."
  ]
});
