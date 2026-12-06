/* ============================================================
   Pelajaran Observabilitas & Deployment — Deployment & Production Readiness
   Sumber: materi/rustrestapi/17-deployment-podman.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "deployment-podman",
  title: "Deployment & Production Readiness",
  chapter: "Observabilitas & Deployment",
  duration: "15 menit",
  intro: [
    "Sampai pelajaran ini aplikasi berjalan dengan <code>podman compose</code> di mesin kamu — bagus untuk belajar, tetapi belum menjawab pertanyaan produksi: bagaimana membangun image ringan, menyimpan data agar tidak hilang, mengelola secret, dan berhenti tanpa memutus request. Deployment yang rapi dimulai dari image yang benar, lalu konfigurasi yang terpisah antar lingkungan.",
    "Mengompilasi Rust itu lambat dan toolchain-nya besar, sedangkan aplikasi yang sudah jadi hanya butuh satu binary. Multi-stage memisahkan keduanya: tahap builder mengompilasi, tahap runtime hanya menyalin binary — hasil akhirnya image jauh kecil dan permukaan serangannya sempit."
  ],
  objectives: [
    "Menulis <b>Dockerfile multi-stage</b> untuk aplikasi Rust (builder → runtime slim).",
    "Menjalankan API + MariaDB bersama lewat <b>Podman Compose</b> dengan volume persisten.",
    "Mengelola <b>environment variable &amp; secret</b> serta menjalankan migration saat deploy.",
    "Mengatur port, network antar container, <b>reverse proxy</b> Nginx, dan HTTPS di lapisan yang tepat.",
    "Menerapkan <b>graceful shutdown</b>, restart policy, dan healthcheck container.",
    "Menyiapkan <b>backup/restore</b> MariaDB, strategi rollback, dan <code>cargo audit</code>."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 6 (migration), Pelajaran 15 (health check), sudah bisa menjalankan lab dengan Podman</p>"
    },
    {
      type: "text",
      html: "<h3>Dari laptop ke server</h3>"
    },
    {
      type: "example",
      title: "Contoh — Dari laptop ke server",
      lang: "text",
      output: false,
      code: `Client
  |
  v
Nginx (opsional: TLS + reverse proxy)
  |
  v
Rust API (Axum, port 8080)
  |
  v
MariaDB (port internal 3306, volume persisten)`,
      explain: [
        "Setiap panah pada diagram itu harus jelas jawabannya: siapa menerima koneksi publik, siapa yang hanya boleh diakses dari jaringan internal, dan siapa yang menyimpan data. Di lab ini API memakai port 8080 langsung; Nginx baru ditambahkan bila kamu butuh TLS atau beberapa API di balik satu domain."
      ]
    },
    {
      type: "text",
      html: "<h3>Dockerfile multi-stage untuk Rust</h3>"
    },
    {
      type: "example",
      title: "Contoh — Dockerfile multi-stage untuk Rust",
      lang: "text",
      output: false,
      code: `# tahap 1: builder — image besar berisi toolchain Rust
FROM rust:1.83 AS builder
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo "fn main() {}" > src/main.rs
RUN cargo build --release && rm -rf src
COPY src ./src
RUN touch src/main.rs && cargo build --release

# tahap 2: runtime — hanya binary + library yang dibutuhkan
FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=builder /app/target/release/rust-restapi-podman .
EXPOSE 8080
USER 10001
CMD ["./rust-restapi-podman"]`,
      explain: [
        "Dua trik di tahap builder layak dicermati: dependensi dibangun lebih dulu dengan <code>src</code> kosong, sehingga perubahan kode tidak mengunduh ulang seluruh crate; dan <code>curl</code> ikut dipasang di runtime untuk healthcheck container. Debian slim dipilih daripada Alpine karena binary Rust yang di-link ke glibc langsung kompatibel tanpa penyesuaian khusus."
      ]
    },
    {
      type: "text",
      html: "<h3>Menjalankan API dan MariaDB dengan Podman Compose</h3><p>Compose mengikat seluruh tumpukan menjadi satu perintah: MariaDB siap, API menyambung, healthcheck dipantau, semuanya tercantum dalam satu berkas. Perhatikan bahwa konfigurasi di bawah ditulis literal tanpa interpolasi variabel — untuk lab, nilai seperti ini sudah cukup dan justru mudah dibaca.</p>"
    },
    {
      type: "example",
      title: "Contoh — Menjalankan API dan MariaDB dengan Podman Compose",
      lang: "yaml",
      output: false,
      code: `services:
  db:
    image: docker.io/library/mariadb:11.4
    environment:
      MARIADB_ROOT_PASSWORD: root-local
      MARIADB_DATABASE: inventory
      MARIADB_USER: app
      MARIADB_PASSWORD: app-local
    volumes:
      - dbdata:/var/lib/mysql
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 10s
      timeout: 5s
      retries: 5

  api:
    build: .
    ports:
      - "8080:8080"
    environment:
      DATABASE_URL: mysql://app:app-local@db:3306/inventory
      RUST_LOG: info
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

volumes:
  dbdata:`,
      explain: [
        "Dua detail penting: <code>api</code> memakai <b>nama service <code>db</code></b> sebagai hostname (bukan <code>localhost</code>, karena itu merujuk ke container api sendiri), dan <code>depends_on</code> dengan <code>service_healthy</code> membuat API baru menyambung setelah MariaDB benar-benar siap. Nilai secret di compose lab ini sengaja polos — di produksi semuanya datang dari environment, dibahas pada bagian berikut."
      ]
    },
    {
      type: "example",
      title: "Contoh — Menjalankan API dan MariaDB dengan Podman Compose",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman
podman compose up --build -d
curl -s http://localhost:8080/api/health`,
      explain: [
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">{\"status\":\"ok\"}</pre>",
        "Perintah itu adalah gerbang pertama setiap deploy: bila <code>up --build</code> sukses dan health mengembalikan <code>200</code>, stack-mu hidup. <code>GET /api/ready</code> juga perlu diuji karena ia memeriksa koneksi database — dua endpoint ini dibuat sejak Pelajaran 15."
      ]
    },
    {
      type: "text",
      html: "<h3>Volume persisten dan backup MariaDB</h3><p>Container bisa dihapus dan dibangun ulang kapan saja; yang tidak boleh hilang adalah data. Volume <code>dbdata</code> pada compose di atas menyimpan data MariaDB di luar umur container, sehingga <code>down</code> lalu <code>up</code> kembali tidak menghapus apa pun.</p>"
    },
    {
      type: "example",
      title: "Contoh — Volume persisten dan backup MariaDB",
      lang: "bash",
      output: false,
      code: `# backup seluruh database ke berkas lokal
podman compose exec db mariadb-dump -uroot -proot-local \
  --single-transaction inventory > backup-2026-12-05.sql

# restore dari berkas backup
podman compose exec -T db mariadb -uroot -proot-local inventory < backup-2026-12-05.sql`,
      explain: [
        "<code>--single-transaction</code> mengambil konsistensi snapshot tanpa mengunci tabel, sehingga backup aman dijalankan saat API masih melayani request. Jadwalkan perintah pertama lewat cron secara rutin, dan <b>uji restore</b> secara berkala — backup yang belum pernah direstore bukan jaminan apa pun."
      ]
    },
    {
      type: "example",
      title: "Contoh — Volume persisten dan backup MariaDB",
      lang: "bash",
      output: false,
      code: `podman compose down    # container dihapus — data tetap aman di volume
podman compose up -d   # container baru, data kembali seperti semula`,
      explain: [
        "Setelah menjalankan urutan di atas, <code>GET /api/ready</code> tetap <code>200</code> dan data lama masih ada — bukti volume bekerja. Bila data ikut hilang, berarti <code>volumes:</code> pada layanan <code>db</code> belum terpasang."
      ]
    },
    {
      type: "text",
      html: "<h3>Environment variable dan secret</h3><p>Konfigurasi yang membedakan tiap lingkungan (URL database, port, level log) hidup di environment variable; secret (password, JWT secret) tidak pernah masuk source code maupun image. Prinsip 12-factor ini yang membuat build image identik bisa dipindah antar lingkungan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Environment variable dan secret",
      lang: "bash",
      output: false,
      code: `# .env di mesin lokal — daftarkan di .gitignore, jangan pernah di-commit
DATABASE_URL=mysql://app:rahasia-lokal@db:3306/inventory
JWT_SECRET=isi-dengan-string-acak-minimal-32-karakter
RUST_LOG=info`,
      explain: [
        "Aplikasi membaca variabel ini lewat <code>std::env</code> atau <code>dotenvy</code> sejak Pelajaran 1. Aturan mainnya: nilai bawaan hanya untuk development, produksi wajib menyuplai sendiri; jangan pernah mencetak <code>DATABASE_URL</code> atau <code>JWT_SECRET</code> ke log; rotasi secret secara berkala."
      ]
    },
    {
      type: "text",
      html: "<h3>Menjalankan migration saat deploy</h3><p>Skema database berubah lewat migration yang berversi, bukan perintah SQL manual yang dijalankan seseorang di tengah malam. Yang terpenting adalah <b>urutannya</b>: migration selesai sebelum kode baru menerima trafik.</p>"
    },
    {
      type: "example",
      title: "Contoh — Menjalankan migration saat deploy",
      lang: "bash",
      output: false,
      code: `# opsi A: jalankan berkas migration langsung ke container database
podman compose exec db mariadb -uroot -proot-local inventory < migrations/001_init.sql

# opsi B: pakai sqlx-cli bila terpasang di mesin development
sqlx migrate run --source migrations`,
      explain: [
        "Kedua opsi menghasilkan skema yang sama; opsi A berguna di lingkungan tanpa toolchain Rust. Kunci keberhasilannya: migration dibuat mundur-kompatibel — kode lama masih bisa berjalan saat migration baru sudah diterapkan — sehingga rollback aplikasi tidak membutuhkan rollback skema."
      ]
    },
    {
      type: "text",
      html: "<h3>Port, network, reverse proxy, dan HTTPS</h3><p>API dan MariaDB sebaiknya tidak dua-duanya terpublikasi. Pola yang lazim: Nginx menjadi satu-satunya wajah publik, API hanya melayani di jaringan internal compose, dan MariaDB tidak pernah mendapat port ke host.</p><table><thead><tr><th>Layanan</th><th>Port</th><th>Terpublik ke internet?</th></tr></thead><tbody><tr><td>Nginx</td><td>443 / 80</td><td>ya — satu-satunya</td></tr><tr><td>Rust API</td><td>8080</td><td>tidak — hanya jaringan internal</td></tr><tr><td>MariaDB</td><td>3306</td><td>tidak pernah</td></tr></tbody></table>"
    },
    {
      type: "example",
      title: "Contoh — Port, network, reverse proxy, dan HTTPS",
      lang: "text",
      output: false,
      code: `server {
    listen 443 ssl;
    server_name api.example.com;

    ssl_certificate     /etc/nginx/certs/fullchain.pem;
    ssl_certificate_key /etc/nginx/certs/privkey.pem;

    location / {
        proxy_pass http://api:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Request-ID $request_id;
    }
}`,
      explain: [
        "TLS berhenti di Nginx — lapisan yang tepat untuk sertifikat — sementara komunikasi Nginx ke API cukup HTTP di jaringan internal yang terisolasi. Header <code>X-Request-ID</code> diteruskan agar korrelasi log dari Pelajaran 15 tetap utuh melewati proxy."
      ]
    },
    {
      type: "text",
      html: "<h3>Graceful shutdown: SIGTERM dan drain</h3><p>Saat deploy, container menerima <code>SIGTERM</code> lebih dulu. Bila proses langsung mati, request yang sedang berjalan terputus di tengah transaksi. Graceful shutdown memberi kesempatan: tutup listener baru, selesaikan request berjalan, baru keluar.</p>"
    },
    {
      type: "example",
      title: "Contoh — Graceful shutdown: SIGTERM dan drain",
      lang: "rust",
      output: false,
      code: `use tokio::signal;

async fn shutdown_signal() {
    let ctrl_c = async {
        signal::ctrl_c().await.expect("gagal memasang handler SIGINT");
    };
    #[cfg(unix)]
    let terminate = async {
        signal::unix::signal(signal::unix::SignalKind::terminate())
            .expect("gagal memasang handler SIGTERM")
            .recv()
            .await;
    };
    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    }
}

// pada main: axum::serve(listener, app).with_graceful_shutdown(shutdown_signal()).await`,
      explain: [
        "Axum berhenti menerima koneksi baru begitu sinyal diterima, lalu menunggu request yang masih berjalan selesai sebelum proses benar-benar keluar. Beri waktu cukup (grace period container beberapa detik lebih besar dari durasi shutdown) sebelum <code>SIGKILL</code> dikirim sistem."
      ]
    },
    {
      type: "text",
      html: "<h3>Restart policy dan healthcheck</h3><p>Container yang sehat pernah mati juga — restart policy menentukan apakah ia bangun lagi, sementara healthcheck membedakan \"proses hidup\" dari \"siap melayani\". Tanpa keduanya, kegagalan kecil berubah menjadi downtime panjang.</p>"
    },
    {
      type: "example",
      title: "Contoh — Restart policy dan healthcheck",
      lang: "yaml",
      output: false,
      code: `services:
  api:
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-fsS", "http://localhost:8080/api/health"]
      interval: 15s
      timeout: 5s
      retries: 3
      start_period: 20s`,
      explain: [
        "<code>unless-stopped</code> menghidupkan kembali container saat crash tetapi menghormati perintah stop manual; <code>start_period</code> memberi waktu compile-on-boot atau pemanasan sebelum kegagalan dihitung. <code>curl -fsS</code> membuat healthcheck gagal otomatis bila endpoint bukan <code>2xx</code> — itulah gunanya <code>curl</code> yang kita pasang di image runtime."
      ]
    },
    {
      type: "text",
      html: "<h3>Strategi deploy, rollback, dan pemisahan environment</h3><p>Rollback yang andal bukan soal keberuntungan, melainkan persiapan: simpan versi image lama (tag dengan commit SHA), lalu rollback cukup mengganti tag dan menjalankan compose ulang. Karena migration dibuat mundur-kompatibel, versi lama tetap bisa berjalan pada skema baru.</p><table><thead><tr><th>Lingkungan</th><th>Tujuan</th><th>Karakteristik</th></tr></thead><tbody><tr><td>development</td><td>iterasi cepat</td><td>log debug, seed data, reset DB mudah</td></tr><tr><td>staging</td><td>uji mirip produksi</td><td>data mirip, secret &amp; domain sendiri</td></tr><tr><td>production</td><td>melayani user nyata</td><td>log info, backup terjadwal, akses ketat</td></tr></tbody></table><p>Jangan pernah mengarahkan staging ke database produksi, dan jangan menguji migration pertama kali di produksi. Setiap lingkungan memakai <code>.env</code> sendiri dengan nilai berbeda, sementara binary/image-nya tetap sama persis.</p>"
    },
    {
      type: "text",
      html: "<h3>Audit dependensi dengan cargo audit</h3><p>Dependency adalah permukaan serangan: satu crate yang rentan ikut masuk ke image produksimu. <code>cargo audit</code> memindai <code>Cargo.lock</code> terhadap basis data advisori RUSTSEC — jalankan rutin, bukan hanya saat ingat.</p>"
    },
    {
      type: "example",
      title: "Contoh — Audit dependensi dengan cargo audit",
      lang: "bash",
      output: false,
      code: `cargo install cargo-audit
cargo audit`,
      explain: [
        "<b>Keluaran:</b><pre style=\"margin:6px 0 0;white-space:pre-wrap\">Scanning Cargo.lock for known vulnerabilities...\nwarning: 1 advisory ditemukan\n  crate `time` 0.3.30 — perbarui ke versi yang disarankan cargo audit</pre>",
        "Perbaikannya terkontrol: perbarui crate yang kena (<code>cargo update -p time</code>), jalankan ulang test, lalu commit <code>Cargo.lock</code> yang berubah. Audit yang gagal sebaiknya menghentikan pipeline CI, bukan sekadar catatan kaki."
      ]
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

# 1) health + status container
curl -s http://localhost:8080/api/health
podman compose ps

# 2) uji graceful shutdown
podman compose stop api
podman start rust-restapi-podman-api-1

# 3) uji data bertahan
podman compose down
podman compose up -d
curl -s http://localhost:8080/api/ready`,
      explain: [
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">{"status":"ok"}
NAME                          STATUS
rust-restapi-podman-db-1      Up (healthy)
rust-restapi-podman-api-1     Up (healthy)</pre>`,
        "<b>Ekspektasi:</b> <code>health</code> tetap <code>200</code> setelah seluruh siklus down/up, dan log <code>podman compose stop api</code> menunjukkan proses menunggu request berjalan — bukan langsung terpotong. Bila data lenyap, kembali ke bagian volume persisten."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Image dibangun dari <code>rust:</code> saja tanpa tahap runtime — ukuran ratusan MB dan toolchain ikut terbocorkan.</li><li><code>DATABASE_URL</code> ditulis keras di source atau image — secret bocor siapa pun yang membaca repository.</li><li>Migration dijalankan mendadak bersamaan dengan trafik — kode lama bisa gagal pada skema yang berubah.</li><li>Tanpa <code>SIGTERM</code> handler — setiap deploy memutus request yang sedang berjalan.</li><li>Container tanpa healthcheck — proses \"hidup\" tapi sudah tidak melayani request selama berjam-jam.</li><li>Backup tidak pernah diuji restore-nya — kehilangan data baru ketahuan saat sudah terlambat.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Sebutkan 2 keuntungan Dockerfile multi-stage dibanding satu tahap saja.</li><li>Kenapa <code>api</code> di compose memakai hostname <code>db</code> dan bukan <code>localhost</code>?</li><li>Apa perbedaan <code>GET /api/health</code> dan <code>GET /api/ready</code> dalam konteks healthcheck container?</li><li>Urutkan langkah deploy yang benar: <code>sqlx migrate run</code>, <code>podman compose up</code>, health check.</li><li>Kapan Nginx perlu dipasang dan kapan API boleh diekspos langsung?</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Multi-stage build</b>",
          "Membangun image dalam beberapa tahap agar hasil akhir kecil dan bersih."
        ],
        [
          "<b>Volume</b>",
          "Penyimpanan di luar umur container untuk data yang harus bertahan."
        ],
        [
          "<b>Secret</b>",
          "Kredensial rahasia yang hanya hidup di environment, bukan di source."
        ],
        [
          "<b>Migration</b>",
          "Berkas berversi yang mengubah skema database secara terkontrol."
        ],
        [
          "<b>Reverse proxy</b>",
          "Server di depan aplikasi yang meneruskan trafik (Nginx)."
        ],
        [
          "<b>Graceful shutdown</b>",
          "Berhenti sambil menyelesaikan request yang sedang berjalan."
        ],
        [
          "<b>Healthcheck</b>",
          "Pemeriksaan berkala apakah container benar-benar sehat."
        ],
        [
          "<b>Rollback</b>",
          "Mengembalikan aplikasi ke versi sebelumnya yang terbukti stabil."
        ]
      ]
    }
  ],
  recap: [
    "<b>Dockerfile multi-stage</b>: <code>rust:</code> untuk builder, <code>debian-slim</code> untuk runtime — binary saja yang bertahan.",
    "<b>Compose</b> mengikat API + MariaDB: hostname nama service, <code>depends_on</code> + healthcheck, <code>restart: unless-stopped</code>.",
    "<b>Volume persisten</b> menjaga data saat container dibangun ulang; <b>backup rutin + uji restore</b> menjaganya dari bencana.",
    "<b>Secret dari environment</b>, migration berurutan, dan <code>cargo audit</code> menjaga keamanan deploy.",
    "<b>Nginx</b> menjadi wajah publik dengan TLS; API dan MariaDB hanya di jaringan internal.",
    "<b>Graceful shutdown</b> (SIGTERM + drain) menyelesaikan request berjalan sebelum proses keluar.",
    "<b>Rollback</b> siap sejak awal: tag image lama + migration mundur-kompatibel + pemisahan dev/staging/prod."
  ]
});
