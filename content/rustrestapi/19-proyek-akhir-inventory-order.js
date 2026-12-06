/* ============================================================
   Pelajaran Level Mahir & Proyek Akhir — Proyek Akhir: Inventory & Order Management API
   Sumber: materi/rustrestapi/19-proyek-akhir-inventory-order.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "proyek-akhir-inventory-order",
  title: "Proyek Akhir: Inventory & Order Management API",
  chapter: "Level Mahir & Proyek Akhir",
  duration: "15 menit",
  intro: [
    "Pelajaran ini menutup bab dengan satu aplikasi utuh: <b>inventory &amp; order management API</b> yang memakai seluruh konsep dari Pelajaran 1–18. Ini bukan proyek baru dari nol — kamu merangkum, menyempurnakan, lalu memverifikasi hasilnya dengan checklist. Semua materi beririsan di satu tempat yang sama.",
    "Aplikasi dibagi tujuh modul yang saling terhubung. Tiap modul punya DTO, service, dan repository sendiri, sehingga bisa diuji dan dikembangkan terpisah tanpa menyentuh modul lain."
  ],
  objectives: [
    "Merangkum seluruh bab menjadi satu aplikasi utuh di <code>examples/rust-restapi-podman/</code>.",
    "Menjelaskan tujuh modul aplikasi beserta tanggung jawabnya.",
    "Menjelaskan rancangan endpoint lengkap dari health check sampai laporan penjualan.",
    "Menjalankan urutan implementasi bertahap dan memverifikasinya lewat lab.",
    "Memeriksa diri dengan checklist kriteria kelulusan proyek akhir.",
    "Menjelaskan arsitektur deployment: Client → Nginx opsional → Rust API → MariaDB."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 1–18</p>"
    },
    {
      type: "text",
      html: "<h3>Gambaran proyek</h3><table><thead><tr><th>Aspek</th><th>Implementasi</th><th>Pelajaran</th></tr></thead><tbody><tr><td>Server &amp; routing</td><td>Axum <code>Router</code> + extractor</td><td>3</td></tr><tr><td>Kontrak data</td><td>DTO + Serde + validasi</td><td>4, 9</td></tr><tr><td>Database</td><td>SQLx pool + MariaDB + migration</td><td>5, 6</td></tr><tr><td>CRUD &amp; relasi</td><td>pagination, filter, sort, transaksi</td><td>7, 10</td></tr><tr><td>Arsitektur</td><td>route → handler → service → repository</td><td>8</td></tr><tr><td>Keamanan</td><td>JWT + RBAC + CORS + rate limit</td><td>11, 12</td></tr><tr><td>Kualitas</td><td>unit &amp; integration test, OpenAPI</td><td>13, 14</td></tr><tr><td>Operasi</td><td>logging, health check, container, backup</td><td>15, 17</td></tr><tr><td>Performa</td><td>pool, index, EXPLAIN, load test k6</td><td>16, 18</td></tr></tbody></table><p>Sample project tetap satu dan sama: <code>examples/rust-restapi-podman/</code> — Axum + SQLx + MariaDB yang dijalankan dengan Podman Compose pada port API 8080.</p>"
    },
    {
      type: "text",
      html: "<h3>Tujuh modul aplikasi</h3><ul><li><b>Authentication</b> — register, login, refresh token, logout, <code>/api/profile</code>, role-based authorization.</li><li><b>User Management</b> — CRUD user, detail, pencarian, pagination, pengaturan role dan status akun.</li><li><b>Category</b> — CRUD kategori, validasi nama, relasi kategori dengan produk.</li><li><b>Product</b> — CRUD produk, relasi kategori, harga dan stok, filter/sorting/pagination.</li><li><b>Inventory</b> — penambahan &amp; pengurangan stok, riwayat perubahan, validasi stok tidak negatif, transaksi.</li><li><b>Order</b> — membuat order beserta item, total dihitung di sisi server, stok dicek dalam transaksi, ubah status, lihat riwayat.</li><li><b>Reporting</b> — total produk, kategori, dan order; ringkasan penjualan berdasarkan periode dengan filter tanggal.</li></ul><p>Modul Inventory dan Order adalah inti proyek: keduanya memaksa kamu memakai transaksi, validasi bisnis, dan error handling secara bersamaan.</p>"
    },
    {
      type: "text",
      html: "<h3>Rancangan endpoint lengkap</h3><p>Berikut daftar endpoint resmi proyek. Saat mengerjakan checklist, jangan menambah atau mengganti path di luar daftar ini — kontrak API adalah bagian dari kriteria kelulusan.</p><table><thead><tr><th>Method</th><th>Endpoint</th><th>Fungsi</th></tr></thead><tbody><tr><td>GET</td><td><code>/api/health</code></td><td>Cek proses aplikasi hidup</td></tr><tr><td>GET</td><td><code>/api/ready</code></td><td>Cek kesiapan termasuk koneksi database</td></tr><tr><td>POST</td><td><code>/api/auth/register</code></td><td>Registrasi akun baru</td></tr><tr><td>POST</td><td><code>/api/auth/login</code></td><td>Login, menghasilkan token</td></tr><tr><td>POST</td><td><code>/api/auth/refresh</code></td><td>Memperbarui token</td></tr><tr><td>POST</td><td><code>/api/auth/logout</code></td><td>Mengeluarkan sesi</td></tr><tr><td>GET</td><td><code>/api/profile</code></td><td>Profil pengguna yang login</td></tr><tr><td>GET</td><td><code>/api/users</code></td><td>Daftar pengguna + pagination</td></tr><tr><td>POST</td><td><code>/api/users</code></td><td>Tambah pengguna</td></tr><tr><td>GET</td><td><code>/api/users/{id}</code></td><td>Detail pengguna</td></tr><tr><td>PUT</td><td><code>/api/users/{id}</code></td><td>Ubah pengguna</td></tr><tr><td>DELETE</td><td><code>/api/users/{id}</code></td><td>Hapus pengguna</td></tr><tr><td>GET</td><td><code>/api/categories</code></td><td>Daftar kategori</td></tr><tr><td>POST</td><td><code>/api/categories</code></td><td>Tambah kategori</td></tr><tr><td>GET</td><td><code>/api/categories/{id}</code></td><td>Detail kategori</td></tr><tr><td>PUT</td><td><code>/api/categories/{id}</code></td><td>Ubah kategori</td></tr><tr><td>DELETE</td><td><code>/api/categories/{id}</code></td><td>Hapus kategori</td></tr><tr><td>GET</td><td><code>/api/products</code></td><td>Daftar produk: filter, sort, pagination</td></tr><tr><td>POST</td><td><code>/api/products</code></td><td>Tambah produk</td></tr><tr><td>GET</td><td><code>/api/products/{id}</code></td><td>Detail produk</td></tr><tr><td>PUT</td><td><code>/api/products/{id}</code></td><td>Ubah produk</td></tr><tr><td>DELETE</td><td><code>/api/products/{id}</code></td><td>Hapus produk</td></tr><tr><td>POST</td><td><code>/api/inventory/adjustments</code></td><td>Penyesuaian stok (+/-)</td></tr><tr><td>GET</td><td><code>/api/inventory/movements</code></td><td>Riwayat perubahan stok</td></tr><tr><td>POST</td><td><code>/api/orders</code></td><td>Membuat order (transaksi + total server)</td></tr><tr><td>GET</td><td><code>/api/orders</code></td><td>Daftar order + pagination</td></tr><tr><td>GET</td><td><code>/api/orders/{id}</code></td><td>Detail order</td></tr><tr><td>PATCH</td><td><code>/api/orders/{id}/status</code></td><td>Ubah status order</td></tr><tr><td>GET</td><td><code>/api/reports/sales</code></td><td>Ringkasan penjualan per periode</td></tr><tr><td>GET</td><td><code>/api-docs/openapi.json</code></td><td>Dokumentasi OpenAPI</td></tr></tbody></table>"
    },
    {
      type: "text",
      html: "<h3>Arsitektur dan struktur proyek</h3><p>Endpoint hanyalah permukaan; di baliknya alur satu request harus konsisten di semua modul. Struktur berikut adalah hasil akhir dari delapan pelajaran arsitektur, validasi, dan error handling yang sudah kamu lewati.</p>"
    },
    {
      type: "example",
      title: "Contoh — Arsitektur dan struktur proyek",
      lang: "text",
      output: false,
      code: `examples/rust-restapi-podman/
├── src/
│   ├── main.rs          # wiring: config, pool, router, graceful shutdown
│   ├── routes.rs        # daftar seluruh route
│   ├── handler/         # lapisan HTTP + DTO request/response
│   ├── service/         # logika bisnis + transaksi
│   ├── repository/      # query SQLx
│   ├── model/           # struct domain & row
│   ├── middleware/      # auth, CORS, logging, rate limit
│   └── error.rs         # error terpusat + mapping status code
├── migrations/          # versi skema database
├── tests/               # unit test + integration test
├── loadtest/            # skrip k6 (Pelajaran 16)
├── Dockerfile           # multi-stage build (Pelajaran 17)
├── compose.yaml         # api + db + volume persisten
└── README.md            # daftar endpoint + contoh curl`,
      explain: [
        "Alur satu request selalu sama: route mencocokkan, middleware mencatat log dan memverifikasi token, handler mem-parse DTO lalu memanggil service, service menjalankan logika bisnis — dengan transaksi bila menyentuh stok — lewat repository, dan terakhir response JSON dikirim dalam format yang konsisten."
      ]
    },
    {
      type: "text",
      html: "<h3>Urutan implementasi bertahap</h3><p>Kerjakan berurutan dan pastikan setiap langkah hijau sebelum lanjut ke langkah berikutnya. Langkah 1 adalah fondasinya: tanpa stack yang hidup, semua pekerjaan lain mustahil diverifikasi.</p><ol><li>Nyalakan stack dan pastikan <code>GET /api/health</code> serta <code>GET /api/ready</code> mengembalikan <code>200</code>.</li><li>Modul Authentication: register, login, refresh, logout, lalu <code>/api/profile</code>.</li><li>CRUD kategori dan produk dengan validasi, pagination, filter, dan sorting.</li><li>User Management lengkap dengan RBAC (admin vs user).</li><li>Inventory: adjustments dan movements dalam transaksi, stok tidak boleh negatif.</li><li>Orders: total dihitung server, stok dicek dalam transaksi, <code>PATCH /api/orders/{id}/status</code>.</li><li>Reporting, dokumentasi OpenAPI, serta logging dan health check final.</li><li>Unit + integration test, Dockerfile &amp; Compose, prosedur backup/restore.</li></ol>"
    },
    {
      type: "example",
      title: "Contoh — Urutan implementasi bertahap",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman
podman compose up --build -d
curl -s http://localhost:8080/api/health`,
      explain: [
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">{\"status\":\"ok\"}</pre>",
        "Stack yang sehat adalah langkah pertama yang harus tercapai — semua langkah berikutnya dijalankan pada stack yang sama, dan setiap kemunduran langsung terlihat lewat health check."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab: uji alur inti</h3><p>Sebelum membuka checklist, jalankan alur dari ujung ke ujung: kesehatan, autentikasi, data, sampai dokumentasi. Perintah di bawah tidak memerlukan token untuk tahap awal, sehingga bisa langsung dieksekusi.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab: uji alur inti",
      lang: "bash",
      output: false,
      code: `# 1) kesehatan aplikasi dan database
curl -s -o /dev/null -w "health=%{http_code}\n" http://localhost:8080/api/health
curl -s -o /dev/null -w "ready=%{http_code}\n"  http://localhost:8080/api/ready

# 2) login akun admin hasil seed
curl -s -o /dev/null -w "login=%{http_code}\n" -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}'

# 3) daftar produk dan laporan penjualan
curl -s -o /dev/null -w "products=%{http_code}\n" "http://localhost:8080/api/products?page=1&limit=5"
curl -s -o /dev/null -w "sales=%{http_code}\n"    http://localhost:8080/api/reports/sales

# 4) dokumentasi OpenAPI
curl -s -o /dev/null -w "openapi=%{http_code}\n"  http://localhost:8080/api-docs/openapi.json`,
      explain: [
        "Keluaran <code>200</code> pada keenam perintah itu membuktikan endpoint inti terhubung dari HTTP sampai database. Sekarang uji jalur gagal — tanpa token dan dengan kredensial yang salah, keduanya wajib ditolak sebelum kamu menyebut lab ini lulus."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab: uji alur inti",
      lang: "bash",
      output: false,
      code: `# 5) jalur gagal wajib diuji juga
curl -s -o /dev/null -w "no-token=%{http_code}\n" http://localhost:8080/api/profile
curl -s -o /dev/null -w "bad-login=%{http_code}\n" -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"salah"}'`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">no-token=401
bad-login=401</pre>`,
        "<code>401</code> pada kedua percobaan membuktikan penjagaan token dan verifikasi password berjalan. Lanjutkan dengan <code>403</code> (user biasa ke endpoint admin) dan <code>400</code> (input tidak valid) — proyek dinilai bukan hanya saat skenario berhasil."
      ]
    },
    {
      type: "text",
      html: "<h3>Checklist kriteria kelulusan</h3><p>Gerbang terakhir sebelum menyebut proyek selesai. Centang satu per satu; bila ada yang gagal, kembali ke pelajaran terkait alih-alih menambah kode baru.</p><ul><li>[ ] Menggunakan Axum dan Tokio.</li><li>[ ] Terhubung ke MariaDB melalui SQLx connection pool.</li><li>[ ] Semua perubahan skema dikelola dengan migration.</li><li>[ ] Memiliki pemisahan route, handler, service, repository, model, dan DTO.</li><li>[ ] Memiliki validasi dan error response yang konsisten.</li><li>[ ] Menggunakan transaksi untuk proses order dan perubahan stok.</li><li>[ ] Memiliki pagination, filtering, dan sorting.</li><li>[ ] Memiliki authentication dan authorization (JWT + RBAC).</li><li>[ ] Memiliki unit test dan integration test yang berjalan hijau.</li><li>[ ] Memiliki dokumentasi OpenAPI di <code>/api-docs/openapi.json</code>.</li><li>[ ] Memiliki logging terstruktur dan health check <code>/api/health</code> serta <code>/api/ready</code>.</li><li>[ ] Memiliki Dockerfile dan Compose untuk API serta MariaDB.</li><li>[ ] Memiliki prosedur backup dan restore database yang teruji.</li><li>[ ] Tidak menyimpan secret di source code.</li><li>[ ] Tidak membocorkan detail internal (stack trace, SQL) melalui response API.</li></ul><p>Gerbang otomatis terakhir dijalankan lewat satu perintah sebelum kamu menyatakan proyek selesai:</p>"
    },
    {
      type: "example",
      title: "Contoh — Checklist kriteria kelulusan",
      lang: "bash",
      output: false,
      code: "cargo fmt --check && cargo clippy -- -D warnings && cargo test",
      explain: [
        "Keluaran yang diterima hanya satu bentuk: tidak ada perbedaan format, tanpa peringatan clippy, dan seluruh unit serta integration test berstatus <code>ok</code>. Bila salah satu gagal, perbaiki dulu — checklist di atas tidak boleh dicentang berdasarkan asumsi."
      ]
    },
    {
      type: "text",
      html: "<h3>Arsitektur deployment</h3><p>Proyek ini dijalankan di lab dengan Podman, tetapi gambarnya sama dengan produksi: satu wajah publik di depan, aplikasi di jaringan internal, database paling belakang.</p>"
    },
    {
      type: "example",
      title: "Contoh — Arsitektur deployment",
      lang: "text",
      output: false,
      code: `Client
  |
  v
Nginx opsional (TLS + reverse proxy)
  |
  v
Rust API — Axum (port 8080, jaringan internal)
  |
  v
MariaDB (port 3306, volume persisten, backup terjadwal)`,
      explain: [
        "TLS berhenti di Nginx, secret datang dari environment, migration berjalan sebelum kode baru menerima trafik, dan backup <code>mariadb-dump</code> dijadwalkan rutin — semuanya materi Pelajaran 17 yang kini kamu terapkan pada proyek sendiri. Untuk skala lanjutan, pola Pelajaran 18 (outbox, worker, tracing) siap dipasang tanpa membongkar arsitektur."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Melompat ke modul Order tanpa stack dan health check hijau — debugging jadi kabur karena fondasi belum jelas.</li><li>Total order dihitung dari data yang dikirim client — server harus mengambil harga dari database, bukan mempercayai request.</li><li>Perubahan stok tanpa transaksi — order tercatat sementara stok tidak berkurang.</li><li>Test hanya skenario berhasil — jalur 401/403/400 tidak pernah teruji dan bocor ke produksi.</li><li>Secret ditulis di source code atau compose yang di-commit — keamanan gugur pada satu berkas.</li><li>Response error membocorkan pesan SQL atau stack trace — memberi petunjuk gratis bagi penyerang.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Sebutkan 4 modul aplikasi proyek akhir beserta tanggung jawab singkatnya.</li><li>Mengapa harga order harus diambil dari database, bukan dari request body?</li><li>Urutkan langkah implementasi: CRUD produk, health check, transaksi order, JWT login.</li><li>Uji apa saja yang wajib lulus selain skenario berhasil (minimal 3)?</li><li>Di lapisan mana TLS dihentikan pada arsitektur deployment proyek ini?</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Inventory</b>",
          "Modul pengelolaan stok beserta riwayat perubahannya."
        ],
        [
          "<b>Order</b>",
          "Pesanan berisi item, total, dan status yang diubah bertahap."
        ],
        [
          "<b>RBAC</b>",
          "Otorisasi berbasis peran: admin vs user."
        ],
        [
          "<b>Idempotency</b>",
          "Sifat request ulang yang tidak menghasilkan efek ganda."
        ],
        [
          "<b>Checklist kelulusan</b>",
          "Daftar kriteria wajib yang menandai proyek selesai."
        ],
        [
          "<b>Reverse proxy</b>",
          "Server depan (Nginx) yang meneruskan trafik ke API."
        ],
        [
          "<b>Health check</b>",
          "Endpoint pemeriksaan hidup (<code>/api/health</code>) dan kesiapan (<code>/api/ready</code>)."
        ]
      ]
    }
  ],
  recap: [
    "<b>Proyek akhir</b> memadukan 18 pelajaran: Axum, SQLx, MariaDB, arsitektur layered, auth, testing, OpenAPI, performa, dan deployment.",
    "<b>Tujuh modul</b> (auth, user, kategori, produk, inventory, order, reporting) berdiri di atas DTO, service, dan repository yang sama.",
    "<b>Daftar endpoint</b> adalah kontrak resmi: health, auth, users, categories, products, inventory, orders, reports, openapi.",
    "<b>Order dan inventory</b> adalah inti bisnis: total dihitung server, stok dicek, semuanya dalam satu transaksi.",
    "<b>Checklist kelulusan</b> menuntut kualitas menyeluruh — dari test hijau sampai tanpa secret di source.",
    "<b>Deployment</b> mengikuti pola Client → Nginx opsional → Rust API → MariaDB dengan volume, backup, dan graceful shutdown."
  ]
});
