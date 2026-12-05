# Pelajaran 17 — Deployment & Production Readiness

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 6 (migration), Pelajaran 15 (health check), sudah bisa menjalankan lab dengan Podman

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menulis **Dockerfile multi-stage** untuk aplikasi Rust (builder → runtime slim).
- Menjalankan API + MariaDB bersama lewat **Podman Compose** dengan volume persisten.
- Mengelola **environment variable & secret** serta menjalankan migration saat deploy.
- Mengatur port, network antar container, **reverse proxy** Nginx, dan HTTPS di lapisan yang tepat.
- Menerapkan **graceful shutdown**, restart policy, dan healthcheck container.
- Menyiapkan **backup/restore** MariaDB, strategi rollback, dan `cargo audit`.

---

## Dari laptop ke server

Sampai pelajaran ini aplikasi berjalan dengan `podman compose` di mesin kamu — bagus untuk belajar, tetapi belum menjawab pertanyaan produksi: bagaimana membangun image ringan, menyimpan data agar tidak hilang, mengelola secret, dan berhenti tanpa memutus request. Deployment yang rapi dimulai dari image yang benar, lalu konfigurasi yang terpisah antar lingkungan.

```text
Client
  |
  v
Nginx (opsional: TLS + reverse proxy)
  |
  v
Rust API (Axum, port 8080)
  |
  v
MariaDB (port internal 3306, volume persisten)
```

Setiap panah pada diagram itu harus jelas jawabannya: siapa menerima koneksi publik, siapa yang hanya boleh diakses dari jaringan internal, dan siapa yang menyimpan data. Di lab ini API memakai port 8080 langsung; Nginx baru ditambahkan bila kamu butuh TLS atau beberapa API di balik satu domain.

---

## Dockerfile multi-stage untuk Rust

Mengompilasi Rust itu lambat dan toolchain-nya besar, sedangkan aplikasi yang sudah jadi hanya butuh satu binary. Multi-stage memisahkan keduanya: tahap builder mengompilasi, tahap runtime hanya menyalin binary — hasil akhirnya image jauh kecil dan permukaan serangannya sempit.

```text
# tahap 1: builder — image besar berisi toolchain Rust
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
CMD ["./rust-restapi-podman"]
```

Dua trik di tahap builder layak dicermati: dependensi dibangun lebih dulu dengan `src` kosong, sehingga perubahan kode tidak mengunduh ulang seluruh crate; dan `curl` ikut dipasang di runtime untuk healthcheck container. Debian slim dipilih daripada Alpine karena binary Rust yang di-link ke glibc langsung kompatibel tanpa penyesuaian khusus.

---

## Menjalankan API dan MariaDB dengan Podman Compose

Compose mengikat seluruh tumpukan menjadi satu perintah: MariaDB siap, API menyambung, healthcheck dipantau, semuanya tercantum dalam satu berkas. Perhatikan bahwa konfigurasi di bawah ditulis literal tanpa interpolasi variabel — untuk lab, nilai seperti ini sudah cukup dan justru mudah dibaca.

```yaml
services:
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
  dbdata:
```

Dua detail penting: `api` memakai **nama service `db`** sebagai hostname (bukan `localhost`, karena itu merujuk ke container api sendiri), dan `depends_on` dengan `service_healthy` membuat API baru menyambung setelah MariaDB benar-benar siap. Nilai secret di compose lab ini sengaja polos — di produksi semuanya datang dari environment, dibahas pada bagian berikut.

```bash
cd examples/rust-restapi-podman
podman compose up --build -d
curl -s http://localhost:8080/api/health
```

```text
{"status":"ok"}
```

Perintah itu adalah gerbang pertama setiap deploy: bila `up --build` sukses dan health mengembalikan `200`, stack-mu hidup. `GET /api/ready` juga perlu diuji karena ia memeriksa koneksi database — dua endpoint ini dibuat sejak Pelajaran 15.

---

## Volume persisten dan backup MariaDB

Container bisa dihapus dan dibangun ulang kapan saja; yang tidak boleh hilang adalah data. Volume `dbdata` pada compose di atas menyimpan data MariaDB di luar umur container, sehingga `down` lalu `up` kembali tidak menghapus apa pun.

```bash
# backup seluruh database ke berkas lokal
podman compose exec db mariadb-dump -uroot -proot-local \
  --single-transaction inventory > backup-2026-12-05.sql

# restore dari berkas backup
podman compose exec -T db mariadb -uroot -proot-local inventory < backup-2026-12-05.sql
```

`--single-transaction` mengambil konsistensi snapshot tanpa mengunci tabel, sehingga backup aman dijalankan saat API masih melayani request. Jadwalkan perintah pertama lewat cron secara rutin, dan **uji restore** secara berkala — backup yang belum pernah direstore bukan jaminan apa pun.

```bash
podman compose down    # container dihapus — data tetap aman di volume
podman compose up -d   # container baru, data kembali seperti semula
```

Setelah menjalankan urutan di atas, `GET /api/ready` tetap `200` dan data lama masih ada — bukti volume bekerja. Bila data ikut hilang, berarti `volumes:` pada layanan `db` belum terpasang.

---

## Environment variable dan secret

Konfigurasi yang membedakan tiap lingkungan (URL database, port, level log) hidup di environment variable; secret (password, JWT secret) tidak pernah masuk source code maupun image. Prinsip 12-factor ini yang membuat build image identik bisa dipindah antar lingkungan.

```bash
# .env di mesin lokal — daftarkan di .gitignore, jangan pernah di-commit
DATABASE_URL=mysql://app:rahasia-lokal@db:3306/inventory
JWT_SECRET=isi-dengan-string-acak-minimal-32-karakter
RUST_LOG=info
```

Aplikasi membaca variabel ini lewat `std::env` atau `dotenvy` sejak Pelajaran 1. Aturan mainnya: nilai bawaan hanya untuk development, produksi wajib menyuplai sendiri; jangan pernah mencetak `DATABASE_URL` atau `JWT_SECRET` ke log; rotasi secret secara berkala.

---

## Menjalankan migration saat deploy

Skema database berubah lewat migration yang berversi, bukan perintah SQL manual yang dijalankan seseorang di tengah malam. Yang terpenting adalah **urutannya**: migration selesai sebelum kode baru menerima trafik.

```bash
# opsi A: jalankan berkas migration langsung ke container database
podman compose exec db mariadb -uroot -proot-local inventory < migrations/001_init.sql

# opsi B: pakai sqlx-cli bila terpasang di mesin development
sqlx migrate run --source migrations
```

Kedua opsi menghasilkan skema yang sama; opsi A berguna di lingkungan tanpa toolchain Rust. Kunci keberhasilannya: migration dibuat mundur-kompatibel — kode lama masih bisa berjalan saat migration baru sudah diterapkan — sehingga rollback aplikasi tidak membutuhkan rollback skema.

---

## Port, network, reverse proxy, dan HTTPS

API dan MariaDB sebaiknya tidak dua-duanya terpublikasi. Pola yang lazim: Nginx menjadi satu-satunya wajah publik, API hanya melayani di jaringan internal compose, dan MariaDB tidak pernah mendapat port ke host.

| Layanan | Port | Terpublik ke internet? |
|---|---|---|
| Nginx | 443 / 80 | ya — satu-satunya |
| Rust API | 8080 | tidak — hanya jaringan internal |
| MariaDB | 3306 | tidak pernah |

```text
server {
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
}
```

TLS berhenti di Nginx — lapisan yang tepat untuk sertifikat — sementara komunikasi Nginx ke API cukup HTTP di jaringan internal yang terisolasi. Header `X-Request-ID` diteruskan agar korrelasi log dari Pelajaran 15 tetap utuh melewati proxy.

---

## Graceful shutdown: SIGTERM dan drain

Saat deploy, container menerima `SIGTERM` lebih dulu. Bila proses langsung mati, request yang sedang berjalan terputus di tengah transaksi. Graceful shutdown memberi kesempatan: tutup listener baru, selesaikan request berjalan, baru keluar.

```rust
use tokio::signal;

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

// pada main: axum::serve(listener, app).with_graceful_shutdown(shutdown_signal()).await
```

Axum berhenti menerima koneksi baru begitu sinyal diterima, lalu menunggu request yang masih berjalan selesai sebelum proses benar-benar keluar. Beri waktu cukup (grace period container beberapa detik lebih besar dari durasi shutdown) sebelum `SIGKILL` dikirim sistem.

---

## Restart policy dan healthcheck

Container yang sehat pernah mati juga — restart policy menentukan apakah ia bangun lagi, sementara healthcheck membedakan "proses hidup" dari "siap melayani". Tanpa keduanya, kegagalan kecil berubah menjadi downtime panjang.

```yaml
services:
  api:
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-fsS", "http://localhost:8080/api/health"]
      interval: 15s
      timeout: 5s
      retries: 3
      start_period: 20s
```

`unless-stopped` menghidupkan kembali container saat crash tetapi menghormati perintah stop manual; `start_period` memberi waktu compile-on-boot atau pemanasan sebelum kegagalan dihitung. `curl -fsS` membuat healthcheck gagal otomatis bila endpoint bukan `2xx` — itulah gunanya `curl` yang kita pasang di image runtime.

---

## Strategi deploy, rollback, dan pemisahan environment

Rollback yang andal bukan soal keberuntungan, melainkan persiapan: simpan versi image lama (tag dengan commit SHA), lalu rollback cukup mengganti tag dan menjalankan compose ulang. Karena migration dibuat mundur-kompatibel, versi lama tetap bisa berjalan pada skema baru.

| Lingkungan | Tujuan | Karakteristik |
|---|---|---|
| development | iterasi cepat | log debug, seed data, reset DB mudah |
| staging | uji mirip produksi | data mirip, secret & domain sendiri |
| production | melayani user nyata | log info, backup terjadwal, akses ketat |

Jangan pernah mengarahkan staging ke database produksi, dan jangan menguji migration pertama kali di produksi. Setiap lingkungan memakai `.env` sendiri dengan nilai berbeda, sementara binary/image-nya tetap sama persis.

---

## Audit dependensi dengan cargo audit

Dependency adalah permukaan serangan: satu crate yang rentan ikut masuk ke image produksimu. `cargo audit` memindai `Cargo.lock` terhadap basis data advisori RUSTSEC — jalankan rutin, bukan hanya saat ingat.

```bash
cargo install cargo-audit
cargo audit
```

```text
Scanning Cargo.lock for known vulnerabilities...
warning: 1 advisory ditemukan
  crate `time` 0.3.30 — perbarui ke versi yang disarankan cargo audit
```

Perbaikannya terkontrol: perbarui crate yang kena (`cargo update -p time`), jalankan ulang test, lalu commit `Cargo.lock` yang berubah. Audit yang gagal sebaiknya menghentikan pipeline CI, bukan sekadar catatan kaki.

---

## Lab

```bash
cd examples/rust-restapi-podman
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
curl -s http://localhost:8080/api/ready
```

```text
{"status":"ok"}
NAME                          STATUS
rust-restapi-podman-db-1      Up (healthy)
rust-restapi-podman-api-1     Up (healthy)
```

**Ekspektasi:** `health` tetap `200` setelah seluruh siklus down/up, dan log `podman compose stop api` menunjukkan proses menunggu request berjalan — bukan langsung terpotong. Bila data lenyap, kembali ke bagian volume persisten.

---

## Kesalahan umum

- Image dibangun dari `rust:` saja tanpa tahap runtime — ukuran ratusan MB dan toolchain ikut terbocorkan.
- `DATABASE_URL` ditulis keras di source atau image — secret bocor siapa pun yang membaca repository.
- Migration dijalankan mendadak bersamaan dengan trafik — kode lama bisa gagal pada skema yang berubah.
- Tanpa `SIGTERM` handler — setiap deploy memutus request yang sedang berjalan.
- Container tanpa healthcheck — proses "hidup" tapi sudah tidak melayani request selama berjam-jam.
- Backup tidak pernah diuji restore-nya — kehilangan data baru ketahuan saat sudah terlambat.

---

## Rangkuman

- **Dockerfile multi-stage**: `rust:` untuk builder, `debian-slim` untuk runtime — binary saja yang bertahan.
- **Compose** mengikat API + MariaDB: hostname nama service, `depends_on` + healthcheck, `restart: unless-stopped`.
- **Volume persisten** menjaga data saat container dibangun ulang; **backup rutin + uji restore** menjaganya dari bencana.
- **Secret dari environment**, migration berurutan, dan `cargo audit` menjaga keamanan deploy.
- **Nginx** menjadi wajah publik dengan TLS; API dan MariaDB hanya di jaringan internal.
- **Graceful shutdown** (SIGTERM + drain) menyelesaikan request berjalan sebelum proses keluar.
- **Rollback** siap sejak awal: tag image lama + migration mundur-kompatibel + pemisahan dev/staging/prod.

---

## Latihan

1. Sebutkan 2 keuntungan Dockerfile multi-stage dibanding satu tahap saja.
2. Kenapa `api` di compose memakai hostname `db` dan bukan `localhost`?
3. Apa perbedaan `GET /api/health` dan `GET /api/ready` dalam konteks healthcheck container?
4. Urutkan langkah deploy yang benar: `sqlx migrate run`, `podman compose up`, health check.
5. Kapan Nginx perlu dipasang dan kapan API boleh diekspos langsung?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Multi-stage build** | Membangun image dalam beberapa tahap agar hasil akhir kecil dan bersih. |
| **Volume** | Penyimpanan di luar umur container untuk data yang harus bertahan. |
| **Secret** | Kredensial rahasia yang hanya hidup di environment, bukan di source. |
| **Migration** | Berkas berversi yang mengubah skema database secara terkontrol. |
| **Reverse proxy** | Server di depan aplikasi yang meneruskan trafik (Nginx). |
| **Graceful shutdown** | Berhenti sambil menyelesaikan request yang sedang berjalan. |
| **Healthcheck** | Pemeriksaan berkala apakah container benar-benar sehat. |
| **Rollback** | Mengembalikan aplikasi ke versi sebelumnya yang terbukti stabil. |

**Lanjut ke [Pelajaran 18 — Materi Lanjutan untuk Level Mahir →](18-materi-lanjutan-mahir.md)**
