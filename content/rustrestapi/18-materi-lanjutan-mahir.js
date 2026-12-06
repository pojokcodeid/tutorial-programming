/* ============================================================
   Pelajaran Level Mahir & Proyek Akhir — Materi Lanjutan untuk Level Mahir
   Sumber: materi/rustrestapi/18-materi-lanjutan-mahir.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "materi-lanjutan-mahir",
  title: "Materi Lanjutan untuk Level Mahir",
  chapter: "Level Mahir & Proyek Akhir",
  duration: "15 menit",
  intro: [
    "Semua yang sudah kamu bangun — CRUD, JWT, transaksi, container — sudah cukup untuk satu tim dan skala menengah. Tapi begitu tuntutan bertambah, pola yang sama perlu diperkuat: pekerjaan yang tidak boleh gagal di tengah jalan, event yang harus sampai ke sistem lain, atau banyak layanan yang saling memanggil.",
    "Clean architecture hanya menuntut satu hal disiplin: <b>arah dependensi</b>. Lapisan dalam (aturan bisnis) tidak boleh tahu apa pun tentang lapisan luar (SQL, HTTP, broker). Begitu <code>domain</code> menyimpan <code>use sqlx</code>, batas itu hilang dan aplikasi kembali sulit diuji."
  ],
  objectives: [
    "Menjelaskan batas <b>domain, application, dan infrastructure</b> pada clean architecture praktis.",
    "Memilih antara <b>trait object</b> dan <b>generic</b> untuk abstraksi dependency.",
    "Memakai <b>background job</b>, message broker, dan pola <b>transactional outbox</b>.",
    "Menerapkan <b>idempotency</b>, API versioning, soft delete, dan audit trail.",
    "Membedakan <b>optimistic vs pessimistic locking</b>, read replica, serta caching invalidation.",
    "Menilai kapan <b>monolith modular</b> lebih tepat daripada microservices."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 1–17, khususnya trait/generics, async, dan transaksi SQLx</p>"
    },
    {
      type: "text",
      html: "<h3>Kapan pola lanjutan dibutuhkan</h3><table><thead><tr><th>Tuntutan</th><th>Pola yang relevan</th></tr></thead><tbody><tr><td>Pekerjaan lama (email, laporan) tidak boleh memblokir request</td><td>background job</td></tr><tr><td>Perubahan data dan event harus selalu berpasangan</td><td>transactional outbox</td></tr><tr><td>Client bisa mengulang request karena koneksi putus</td><td>idempotency</td></tr><tr><td>Banyak layanan saling memanggil &amp; butuh satu jejak</td><td>distributed tracing, service auth</td></tr><tr><td>Dua pihak mengubah baris yang sama</td><td>optimistic / pessimistic locking</td></tr></tbody></table><p>Pelajaran ini adalah peta, bukan ajangan memakai semua pola sekaligus. Aturan mainnya tetap: masalahnya dulu, polanya kemudian.</p>"
    },
    {
      type: "text",
      html: "<h3>Clean architecture &amp; DDD praktis</h3>"
    },
    {
      type: "example",
      title: "Contoh — Clean architecture & DDD praktis",
      lang: "text",
      output: false,
      code: `src/
├── domain/         # aturan bisnis murni: Order, Stock, aturan total & stok
├── application/    # use case: CreateOrder, AdjustStock — orkestrasi transaksi
├── infrastructure/ # SQLx repository, JWT, RabbitMQ — detail teknis
└── http/           # Axum handler + DTO — menerjemahkan HTTP ke use case`,
      explain: [
        "Domain berisi struct dan aturan seperti \"stok tidak boleh negatif\" tanpa satu pun <code>await</code>. Application mengorkestrasi transaksi memanggil repository. Infrastructure mengimplementasikan trait yang didefinisikan ke arah dalam, dan HTTP menerjemahkan request JSON menjadi use case. Satu arah panahnya: <code>http → application → domain</code>, sementara <code>infrastructure</code> menempel dari luar."
      ]
    },
    {
      type: "text",
      html: "<h3>Trait object dan generic untuk abstraksi dependency</h3><p>Supaya use case bisa diuji tanpa MariaDB, dia bergantung pada trait repository, bukan implementasi SQLx-nya. Ada dua cara memakai trait ini, dan keduanya punya tempat.</p>"
    },
    {
      type: "example",
      title: "Contoh — Trait object dan generic untuk abstraksi dependency",
      lang: "rust",
      output: false,
      code: `#[async_trait::async_trait]
pub trait ProductRepository: Send + Sync {
    async fn find_by_id(&self, id: i64) -> Result<Option<Product>, AppError>;
    async fn save(&self, product: &Product) -> Result<(), AppError>;
}

// generic: tipe diketahui saat compile, tanpa overhead vtable
pub struct CreateProduct<R: ProductRepository> {
    repo: R,
}

// trait object: satu tipe untuk banyak implementasi — praktis di AppState
pub struct AppState {
    pub products: std::sync::Arc<dyn ProductRepository>,
}`,
      explain: [
        "Generic memberi kecepatan penuh karena semua dipanggil langsung saat compile, tetapi tiap tipe menghasilkan kode baru. Trait object mengorbankan sedikit dispatch untuk fleksibilitas: satu <code>Arc&lt;dyn ProductRepository&gt;</code> bisa berganti <code>PostgresRepo</code> saat test dan <code>MariaDbRepo</code> saat produksi tanpa mengubah use case. Pilih generic untuk jalur panas, trait object untuk titik ganti yang sering berubah."
      ]
    },
    {
      type: "text",
      html: "<h3>Lifetime dan ownership pada API internal</h3><p>Saat API internal tumbuh, keputusan \"mengambil kepemilikan atau meminjam\" menentukan apakah borrow-checker melindungimu atau menghambatmu. Prinsipnya: <b>pinjam bila data cukup dipakai di dalam satu scope, miliki bila harus bertahan lebih lama.</b></p>"
    },
    {
      type: "example",
      title: "Contoh — Lifetime dan ownership pada API internal",
      lang: "rust",
      output: false,
      code: `// meminjam — data tetap milik caller, fungsi hanya menyaring
pub fn filter_active<'a>(products: &'a [Product]) -> Vec<&'a Product> {
    products.iter().filter(|p| p.is_active()).collect()
}

// mengembalikan milik — aman dibawa keluar scope, cocok untuk DTO response
pub fn nama_kategori(product: &Product) -> String {
    product.category_name.clone()
}`,
      explain: [
        "Anotasi <code>'a</code> menyatakan bahwa referensi yang dikembalikan hidup selama masukan hidup — compiler menegakkannya, bukan kamu. Untuk data yang dibagi antar task async pakai <code>Arc&lt;T&gt;</code>; untuk teks yang akan masuk response cukup <code>String</code> sekali, bukan menyalinnya berulang. Yang harus dihindari: menyimpan referensi ke data milik request lama di struktur global."
      ]
    },
    {
      type: "text",
      html: "<h3>Background job dan worker</h3><p>Request tidak boleh menahan pekerjaan lama seperti mengirim email atau membuat laporan. Pola termudah adalah kanal in-process: handler menyerahkan job, worker yang berjalan terpisah memprosesnya.</p>"
    },
    {
      type: "example",
      title: "Contoh — Background job dan worker",
      lang: "rust",
      output: false,
      code: `let (tx, mut rx) = tokio::sync::mpsc::channel(1024);

tokio::spawn(async move {
    while let Some(job) = rx.recv().await {
        match job {
            Job::SendOrderEmail { order_id } => kirim_email_order(order_id).await,
            Job::GenerateSalesReport { period } => buat_laporan(period).await,
        }
    }
});

// di handler: tx.send(job).await? — request tidak menunggu pekerjaan selesai`,
      explain: [
        "Kanal ini ringan dan cukup untuk satu proses, tetapi job di dalam memori akan hilang bila aplikasi crash. Bila pekerjaan harus selamat dari restart atau diproses banyak instance, job perlu disimpan dulu — di situlah message broker masuk."
      ]
    },
    {
      type: "text",
      html: "<h3>Message broker: RabbitMQ atau Kafka</h3><p>Broker memisahkan pengirim dari penerima: API menerbitkan event lalu melanjutkan hidup, worker memproses sesuai kemampuannya. Pilihannya bergantung pada bentuk datanya, bukan tren.</p>"
    },
    {
      type: "example",
      title: "Contoh — Message broker: RabbitMQ atau Kafka",
      lang: "toml",
      output: false,
      code: `[dependencies]
lapin = "2.3"      # RabbitMQ — antrian tugas, request/reply sederhana
rdkafka = "0.36"   # Kafka — log event, streaming, banyak consumer sekaligus`,
      explain: [
        "RabbitMQ bekerja seperti antrian: satu pesan diproses satu consumer, cocok untuk job dan tugas satu kali. Kafka menyimpan log peristiwa yang bisa dibaca ulang oleh banyak pihak, cocok untuk audit event dan aliran data yang terus mengalir."
      ]
    },
    {
      type: "text",
      html: "<table><thead><tr><th>Pilih RabbitMQ bila</th><th>Pilih Kafka bila</th></tr></thead><tbody><tr><td>Tugas satu kali: email, generate laporan</td><td>Event harus bisa dibaca ulang banyak layanan</td></tr><tr><td>Satu consumer per pesan, perlu ack manual</td><td>Retensi data &amp; replay jadi kebutuhan</td></tr><tr><td>Setup ringkas untuk satu tim</td><td>Throughput sangat tinggi &amp; banyak topic</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Transactional outbox</h3><p>Dua hal tidak boleh dipisah begitu saja: menulis data bisnis dan mengirim event. Bila <code>INSERT orders</code> sukses lalu koneksi ke broker putus sebelum pesan terkirim, sistem jadi tidak konsisten. Outbox menyelesaikannya dengan menulis event <b>dalam transaksi yang sama</b>.</p>"
    },
    {
      type: "example",
      title: "Contoh — Transactional outbox",
      lang: "sql",
      output: false,
      code: `CREATE TABLE outbox_events (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    aggregate_type VARCHAR(32) NOT NULL,
    aggregate_id   BIGINT      NOT NULL,
    event_type     VARCHAR(64) NOT NULL,
    payload        JSON        NOT NULL,
    created_at     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at   TIMESTAMP   NULL
);

-- event dan order ditulis dalam SATU transaksi
BEGIN;
INSERT INTO orders (id, status, total) VALUES (501, 'pending', 250000);
INSERT INTO outbox_events (aggregate_type, aggregate_id, event_type, payload)
VALUES ('order', 501, 'order.created', '{"order_id":501}');
COMMIT;`,
      explain: [
        "Worker membaca baris yang <code>published_at</code> masih <code>NULL</code>, menerbitkannya ke broker, lalu menandainya. Bila proses crash di tengah jalan, event belum ditandai dan akan dicoba lagi — tidak ada perubahan data yang kehilangan event pendampingnya."
      ]
    },
    {
      type: "text",
      html: "<h3>Idempotency pada endpoint penting</h3><p>Client yang mengalami koneksi putus akan mengirim ulang request, dan pesanan tidak boleh menjadi dua kali hanya karena retry. Idempotency-key membuat request berulang dengan kunci yang sama menghasilkan respons yang sama tanpa efek samping ganda.</p>"
    },
    {
      type: "example",
      title: "Contoh — Idempotency pada endpoint penting",
      lang: "bash",
      output: false,
      code: `curl -s -X POST http://localhost:8080/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 6f1c9d2e-9a44-4f0e-8f77-2b5a1d0c3e77" \
  -d '{"items":[{"product_id":1,"qty":2}]}'`,
      explain: [
        "Server menyimpan kunci beserta respons pertamanya; bila kunci yang sama datang lagi, ia mengembalikan respons tersimpan, bukan membuat order baru. Terapkan minimal pada <code>POST /api/orders</code> dan <code>POST /api/inventory/adjustments</code> — dua endpoint yang dampaknya berupa uang dan stok."
      ]
    },
    {
      type: "text",
      html: "<h3>API versioning</h3><p>Selama hanya kamu yang memakai API, perubahan bebas dilakukan. Begitu ada client eksternal (aplikasi mobile, integrasi pihak lain), kontrak harus dibuat versinya agar perubahan tidak memutus siapa pun.</p><table><thead><tr><th>Strategi</th><th>Contoh</th><th>Catatan</th></tr></thead><tbody><tr><td>URL path</td><td><code>/api/v1/products</code></td><td>paling jelas, mudah di-proxy</td></tr><tr><td>Header</td><td><code>Accept: application/vnd.api.v1+json</code></td><td>rapi, tapi sulit dicoba manual</td></tr><tr><td>Query</td><td><code>/api/products?version=1</code></td><td>praktis, rawan bocor ke cache</td></tr></tbody></table><p>URL path adalah pilihan paling umum dan paling terlihat di log. Kuncinya bukan tekniknya, melainkan kebijakannya: pertahankan versi lama selama masih dipakai, umumkan deprecation sejak jauh hari, lalu cabut dengan jadwal yang jelas.</p>"
    },
    {
      type: "text",
      html: "<h3>Soft delete dan audit trail</h3><p>Data transaksi jarang benar-benar dihapus — order yang dibatalkan tetap harus terlihat untuk audit. Soft delete menandai baris sebagai terhapus, sementara audit trail mencatat siapa mengubah apa dan kapan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Soft delete dan audit trail",
      lang: "sql",
      output: false,
      code: `ALTER TABLE products ADD COLUMN deleted_at TIMESTAMP NULL;

-- daftar biasa mengabaikan yang terhapus
SELECT id, name FROM products
WHERE deleted_at IS NULL ORDER BY id LIMIT 20;

CREATE TABLE audit_logs (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT      NULL,
    action     VARCHAR(32) NOT NULL,
    entity     VARCHAR(32) NOT NULL,
    entity_id  BIGINT      NOT NULL,
    created_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);`,
      explain: [
        "Setiap mutasi di service menulis satu baris <code>audit_logs</code> dalam transaksi yang sama, sehingga jejak perubahan tidak bisa terlewat. Hati-hati dengan unique constraint: karena MariaDB menganggap <code>NULL</code> berbeda satu sama lain, gabungkan soft delete dengan penanda <code>is_deleted</code> 0/1 bila ingin nama kategori tetap unik."
      ]
    },
    {
      type: "text",
      html: "<h3>Optimistic dan pessimistic locking</h3><p>Ketika dua pihak mengubah baris yang sama, ada dua strategi: mengunci lebih dulu (pessimistic) atau menolak bila ada yang mengubah lebih dulu (optimistic).</p>"
    },
    {
      type: "example",
      title: "Contoh — Optimistic dan pessimistic locking",
      lang: "sql",
      output: false,
      code: `-- pessimistic: kunci baris saat membaca, writer lain menunggu giliran
BEGIN;
SELECT stock FROM products WHERE id = 1 FOR UPDATE;
UPDATE products SET stock = stock - 2 WHERE id = 1;
COMMIT;

-- optimistic: cocokkan versi; bila ada yang mengubah duluan, 0 baris kena
UPDATE products SET stock = stock - 2, version = version + 1
WHERE id = 1 AND version = 7;`,
      explain: [
        "Pessimistic (<code>FOR UPDATE</code>) cocok untuk baris panas seperti stok dan saldo: antrian memang diinginkan supaya angka tidak pernah salah. Optimistic cocok untuk konflik yang jarang — biaya gagalnya hanya retry dengan <code>409 Conflict</code> yang kamu pelajari di Pelajaran 9."
      ]
    },
    {
      type: "text",
      html: "<h3>Read replica, caching, dan invalidation</h3><p>Beban baca (laporan penjualan, daftar produk) sering kali jauh lebih besar dari bacaan tulis. Read replica memisahkannya, asal kamu sadar satu hal: ada jeda replikasi.</p>"
    },
    {
      type: "example",
      title: "Contoh — Read replica, caching, dan invalidation",
      lang: "text",
      output: false,
      code: `                    +--> MariaDB primary (INSERT / UPDATE / DELETE)
API (Axum)  -------|
                    +--> MariaDB replica  (SELECT laporan, daftar)`,
      explain: [
        "Tulis selalu ke primary; baca kecil yang toleran keterlambatan boleh ke replica. Yang tidak boleh: membaca hasil tulisan langsung dari replica — user baru menambah produk lalu tidak menemukannya. Untuk cache, aturan terpenting sama: invalidation. Cache tanpa rencana penghapusan menyajikan data basi, dan harga lama yang tampil ke user lebih mahal daripada query yang lambat."
      ]
    },
    {
      type: "text",
      html: "<h3>Distributed tracing dan service-to-service auth</h3><p>Saat satu request melewati Nginx, API, worker, dan broker, log di tiap komponen baru berguna bila bisa disatukan oleh satu trace ID. Begitu juga pemanggilan antar layanan: ia butuh identitas sendiri, bukan milik user.</p>"
    },
    {
      type: "example",
      title: "Contoh — Distributed tracing dan service-to-service auth",
      lang: "bash",
      output: false,
      code: `# konfigurasi standar OpenTelemetry di tiap layanan
OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4317
OTEL_SERVICE_NAME=rust-restapi-podman

# token khusus untuk pemanggilan antar layanan
INTERNAL_API_TOKEN=isi-token-antar-layanan`,
      explain: [
        "Trace ID dibawa lewat header <code>traceparent</code> sehingga satu request bisa dilihat utuh dari client sampai database. Untuk pemanggilan antar layanan pakai token internal atau mTLS — jangan pernah memakai JWT milik user untuk memanggil service lain, karena masa hidup dan wewenangnya berbeda."
      ]
    },
    {
      type: "text",
      html: "<h3>Migrasi database tanpa downtime</h3><p>Skema tidak boleh diubah mendadak: pada saat migration berjalan, kode lama masih melayani request. Prinsipnya adalah expand-contract — tambahkan dulu, pindahkan, baru rapikan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Migrasi database tanpa downtime",
      lang: "sql",
      output: false,
      code: `-- tahap 1 (expand): kolom baru ditambahkan, masih boleh NULL
ALTER TABLE products ADD COLUMN category_id BIGINT NULL;

-- tahap 2: backfill data lama, lalu kode baru menulis dua kolom sekaligus

-- tahap 3 (contract): setelah semua instance memakai kode baru, rapikan
ALTER TABLE products MODIFY COLUMN category_id BIGINT NOT NULL;`,
      explain: [
        "Penghapusan dan perubahan tipe kolom dilakukan setelah tidak ada satu pun kode lama yang memakainya. Untuk tabel besar, manfaatkan index yang dibuat dengan <code>ALGORITHM=INPLACE</code> agar pembacaan tidak terblokir — dan selalu uji migration lengkap di staging sebelum produksi."
      ]
    },
    {
      type: "text",
      html: "<h3>Monolith modular atau microservices?</h3><p>Pertanyaan ini sering terjawab terlalu cepat, biasanya karena ikut-ikutan. Jawaban jujurnya: mulailah dari monolith modular, lalu pisahkan hanya bila ada alasan yang bisa kamu sebutkan.</p><table><thead><tr><th>Pertimbangan</th><th>Monolith modular</th><th>Microservices</th></tr></thead><tbody><tr><td>Deploy</td><td>satu proses, satu rollback</td><td>banyak proses, urutan sendiri</td></tr><tr><td>Transaksi</td><td>ACID langsung</td><td>saga / konsistensi akhir</td></tr><tr><td>Tim</td><td>kecil–menengah, saling kenal</td><td>besar, terpisah per domain</td></tr><tr><td>Observability</td><td>satu log &amp; satu metrik</td><td>tracing wajib ada sejak awal</td></tr></tbody></table><p>Microservices membeli skala tim dan kebebasan teknologi dengan membayar kompleksitas jaringan, versioning, dan kegagalan parsah. Bila timmu masih bisa memahami seluruh kode dalam satu hari kerja, monolith modular yang rapi hampir selalu keputusan yang lebih baik.</p>"
    },
    {
      type: "text",
      html: "<h3>Lab: alur order dengan worker</h3><p>Praktik dari roadmap Tahap 18: client membuat order, API memvalidasi stok dan menulis order dalam transaksi, event masuk outbox untuk worker, worker memproses pembayaran simulasi, lalu status order diperbarui.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab: alur order dengan worker",
      lang: "bash",
      output: false,
      code: `TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}')

curl -s -o /dev/null -w "order=%{http_code}\n" -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: lab-18-001" \
  -d '{"items":[{"product_id":1,"qty":2}]}'

curl -s -o /dev/null -w "status=%{http_code}\n" \
  -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/orders/1`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">order=201
status=200</pre>`,
        "<code>order=201</code> membuktikan order terbentuk dalam transaksi yang juga menyesuaikan stok, sedangkan <code>status=200</code> pada <code>GET /api/orders/{id}</code> menunjukkan statusnya bisa dipantau hingga worker selesai memprosesnya."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Memakai semua pola sekaligus tanpa masalah yang jelas — abstraksi bertambah, kecepatan berkurang.</li><li><code>domain</code> menyimpan <code>use sqlx</code> — batas arsitektur hilang dan unit test jadi berat.</li><li>Menaruh pekerjaan berat langsung di handler — request tertahan menunggu laporan selesai.</li><li>Retry tanpa idempotency-key — order dan stok tercatat dua kali.</li><li>Membaca hasil tulisan dari read replica — user tidak menemukan data yang baru saja dibuat.</li><li>Menghapus kolom saat kode lama masih berjalan — deploy gagal di tengah migrasi.</li><li>Microservices untuk tim kecil — separuh waktu habis untuk jaringan, bukan fitur.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Sebutkan satu aturan yang membuat <code>domain</code> bebas dari dependency SQLx dan HTTP.</li><li>Kapan kamu memilih <code>Arc&lt;dyn ProductRepository&gt;</code> dibanding generic <code>R: ProductRepository</code>?</li><li>Apa yang hilang bila event ditulis ke broker setelah <code>COMMIT</code> tanpa outbox?</li><li>Bedakan <code>FOR UPDATE</code> (pessimistic) dan <code>version = ?</code> (optimistic) — masing-masing cocok untuk situasi apa?</li><li>Jelaskan tahap expand-contract dalam satu kalimat.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Clean architecture</b>",
          "Pemisahan lapisan dengan dependensi satu arah ke domain."
        ],
        [
          "<b>Use case</b>",
          "Skenario bisnis satu tujuan, misalnya membuat order."
        ],
        [
          "<b>Background job</b>",
          "Pekerjaan yang diproses terpisah dari request HTTP."
        ],
        [
          "<b>Message broker</b>",
          "Pihak ketiga pengantar pesan antar proses (RabbitMQ/Kafka)."
        ],
        [
          "<b>Transactional outbox</b>",
          "Menulis event dalam transaksi yang sama dengan data bisnis."
        ],
        [
          "<b>Idempotency</b>",
          "Sifat request berulang yang tidak menghasilkan efek ganda."
        ],
        [
          "<b>Soft delete</b>",
          "Menandai data terhapus tanpa membuang barisnya."
        ],
        [
          "<b>Optimistic locking</b>",
          "Menolak perubahan bila baris sudah berubah, lewat kolom versi."
        ],
        [
          "<b>Read replica</b>",
          "Salinan database khusus beban baca."
        ]
      ]
    }
  ],
  recap: [
    "<b>Clean architecture</b> menjaga dependensi satu arah: <code>http → application → domain</code>, dengan infrastructure menempel dari luar.",
    "<b>Generic vs trait object</b>: kecepatan untuk jalur panas, fleksibilitas untuk titik ganti yang sering berganti.",
    "<b>Background job + broker</b> memisahkan request dari pekerjaan lama; <b>outbox</b> menjamin data dan event selalu berpasangan.",
    "<b>Idempotency</b> membuat retry aman; <b>versioning</b> menjaga client lama tetap terlayani.",
    "<b>Soft delete + audit trail</b> menyimpan jejak data; <b>locking</b> memilih antara antrian atau tolak-dan-coba-lagi.",
    "<b>Read replica &amp; cache</b> hanya berguna bila replication lag dan invalidation dipahami sejak awal.",
    "<b>Expand-contract</b> membuat migration jalan tanpa downtime; <b>monolith modular</b> tetap pilihan paling waras untuk tim yang belum butuh microservices."
  ]
});
