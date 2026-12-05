# Pelajaran 18 — Materi Lanjutan untuk Level Mahir

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 1–17, khususnya trait/generics, async, dan transaksi SQLx

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan batas **domain, application, dan infrastructure** pada clean architecture praktis.
- Memilih antara **trait object** dan **generic** untuk abstraksi dependency.
- Memakai **background job**, message broker, dan pola **transactional outbox**.
- Menerapkan **idempotency**, API versioning, soft delete, dan audit trail.
- Membedakan **optimistic vs pessimistic locking**, read replica, serta caching invalidation.
- Menilai kapan **monolith modular** lebih tepat daripada microservices.

---

## Kapan pola lanjutan dibutuhkan

Semua yang sudah kamu bangun — CRUD, JWT, transaksi, container — sudah cukup untuk satu tim dan skala menengah. Tapi begitu tuntutan bertambah, pola yang sama perlu diperkuat: pekerjaan yang tidak boleh gagal di tengah jalan, event yang harus sampai ke sistem lain, atau banyak layanan yang saling memanggil.

| Tuntutan | Pola yang relevan |
|---|---|
| Pekerjaan lama (email, laporan) tidak boleh memblokir request | background job |
| Perubahan data dan event harus selalu berpasangan | transactional outbox |
| Client bisa mengulang request karena koneksi putus | idempotency |
| Banyak layanan saling memanggil & butuh satu jejak | distributed tracing, service auth |
| Dua pihak mengubah baris yang sama | optimistic / pessimistic locking |

Pelajaran ini adalah peta, bukan ajangan memakai semua pola sekaligus. Aturan mainnya tetap: masalahnya dulu, polanya kemudian.

---

## Clean architecture & DDD praktis

Clean architecture hanya menuntut satu hal disiplin: **arah dependensi**. Lapisan dalam (aturan bisnis) tidak boleh tahu apa pun tentang lapisan luar (SQL, HTTP, broker). Begitu `domain` menyimpan `use sqlx`, batas itu hilang dan aplikasi kembali sulit diuji.

```text
src/
├── domain/         # aturan bisnis murni: Order, Stock, aturan total & stok
├── application/    # use case: CreateOrder, AdjustStock — orkestrasi transaksi
├── infrastructure/ # SQLx repository, JWT, RabbitMQ — detail teknis
└── http/           # Axum handler + DTO — menerjemahkan HTTP ke use case
```

Domain berisi struct dan aturan seperti "stok tidak boleh negatif" tanpa satu pun `await`. Application mengorkestrasi transaksi memanggil repository. Infrastructure mengimplementasikan trait yang didefinisikan ke arah dalam, dan HTTP menerjemahkan request JSON menjadi use case. Satu arah panahnya: `http → application → domain`, sementara `infrastructure` menempel dari luar.

---

## Trait object dan generic untuk abstraksi dependency

Supaya use case bisa diuji tanpa MariaDB, dia bergantung pada trait repository, bukan implementasi SQLx-nya. Ada dua cara memakai trait ini, dan keduanya punya tempat.

```rust
#[async_trait::async_trait]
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
}
```

Generic memberi kecepatan penuh karena semua dipanggil langsung saat compile, tetapi tiap tipe menghasilkan kode baru. Trait object mengorbankan sedikit dispatch untuk fleksibilitas: satu `Arc<dyn ProductRepository>` bisa berganti `PostgresRepo` saat test dan `MariaDbRepo` saat produksi tanpa mengubah use case. Pilih generic untuk jalur panas, trait object untuk titik ganti yang sering berubah.

---

## Lifetime dan ownership pada API internal

Saat API internal tumbuh, keputusan "mengambil kepemilikan atau meminjam" menentukan apakah borrow-checker melindungimu atau menghambatmu. Prinsipnya: **pinjam bila data cukup dipakai di dalam satu scope, miliki bila harus bertahan lebih lama.**

```rust
// meminjam — data tetap milik caller, fungsi hanya menyaring
pub fn filter_active<'a>(products: &'a [Product]) -> Vec<&'a Product> {
    products.iter().filter(|p| p.is_active()).collect()
}

// mengembalikan milik — aman dibawa keluar scope, cocok untuk DTO response
pub fn nama_kategori(product: &Product) -> String {
    product.category_name.clone()
}
```

Anotasi `'a` menyatakan bahwa referensi yang dikembalikan hidup selama masukan hidup — compiler menegakkannya, bukan kamu. Untuk data yang dibagi antar task async pakai `Arc<T>`; untuk teks yang akan masuk response cukup `String` sekali, bukan menyalinnya berulang. Yang harus dihindari: menyimpan referensi ke data milik request lama di struktur global.

---

## Background job dan worker

Request tidak boleh menahan pekerjaan lama seperti mengirim email atau membuat laporan. Pola termudah adalah kanal in-process: handler menyerahkan job, worker yang berjalan terpisah memprosesnya.

```rust
let (tx, mut rx) = tokio::sync::mpsc::channel(1024);

tokio::spawn(async move {
    while let Some(job) = rx.recv().await {
        match job {
            Job::SendOrderEmail { order_id } => kirim_email_order(order_id).await,
            Job::GenerateSalesReport { period } => buat_laporan(period).await,
        }
    }
});

// di handler: tx.send(job).await? — request tidak menunggu pekerjaan selesai
```

Kanal ini ringan dan cukup untuk satu proses, tetapi job di dalam memori akan hilang bila aplikasi crash. Bila pekerjaan harus selamat dari restart atau diproses banyak instance, job perlu disimpan dulu — di situlah message broker masuk.

---

## Message broker: RabbitMQ atau Kafka

Broker memisahkan pengirim dari penerima: API menerbitkan event lalu melanjutkan hidup, worker memproses sesuai kemampuannya. Pilihannya bergantung pada bentuk datanya, bukan tren.

```toml
[dependencies]
lapin = "2.3"      # RabbitMQ — antrian tugas, request/reply sederhana
rdkafka = "0.36"   # Kafka — log event, streaming, banyak consumer sekaligus
```

RabbitMQ bekerja seperti antrian: satu pesan diproses satu consumer, cocok untuk job dan tugas satu kali. Kafka menyimpan log peristiwa yang bisa dibaca ulang oleh banyak pihak, cocok untuk audit event dan aliran data yang terus mengalir.

| Pilih RabbitMQ bila | Pilih Kafka bila |
|---|---|
| Tugas satu kali: email, generate laporan | Event harus bisa dibaca ulang banyak layanan |
| Satu consumer per pesan, perlu ack manual | Retensi data & replay jadi kebutuhan |
| Setup ringkas untuk satu tim | Throughput sangat tinggi & banyak topic |

---

## Transactional outbox

Dua hal tidak boleh dipisah begitu saja: menulis data bisnis dan mengirim event. Bila `INSERT orders` sukses lalu koneksi ke broker putus sebelum pesan terkirim, sistem jadi tidak konsisten. Outbox menyelesaikannya dengan menulis event **dalam transaksi yang sama**.

```sql
CREATE TABLE outbox_events (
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
COMMIT;
```

Worker membaca baris yang `published_at` masih `NULL`, menerbitkannya ke broker, lalu menandainya. Bila proses crash di tengah jalan, event belum ditandai dan akan dicoba lagi — tidak ada perubahan data yang kehilangan event pendampingnya.

---

## Idempotency pada endpoint penting

Client yang mengalami koneksi putus akan mengirim ulang request, dan pesanan tidak boleh menjadi dua kali hanya karena retry. Idempotency-key membuat request berulang dengan kunci yang sama menghasilkan respons yang sama tanpa efek samping ganda.

```bash
curl -s -X POST http://localhost:8080/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 6f1c9d2e-9a44-4f0e-8f77-2b5a1d0c3e77" \
  -d '{"items":[{"product_id":1,"qty":2}]}'
```

Server menyimpan kunci beserta respons pertamanya; bila kunci yang sama datang lagi, ia mengembalikan respons tersimpan, bukan membuat order baru. Terapkan minimal pada `POST /api/orders` dan `POST /api/inventory/adjustments` — dua endpoint yang dampaknya berupa uang dan stok.

---

## API versioning

Selama hanya kamu yang memakai API, perubahan bebas dilakukan. Begitu ada client eksternal (aplikasi mobile, integrasi pihak lain), kontrak harus dibuat versinya agar perubahan tidak memutus siapa pun.

| Strategi | Contoh | Catatan |
|---|---|---|
| URL path | `/api/v1/products` | paling jelas, mudah di-proxy |
| Header | `Accept: application/vnd.api.v1+json` | rapi, tapi sulit dicoba manual |
| Query | `/api/products?version=1` | praktis, rawan bocor ke cache |

URL path adalah pilihan paling umum dan paling terlihat di log. Kuncinya bukan tekniknya, melainkan kebijakannya: pertahankan versi lama selama masih dipakai, umumkan deprecation sejak jauh hari, lalu cabut dengan jadwal yang jelas.

---

## Soft delete dan audit trail

Data transaksi jarang benar-benar dihapus — order yang dibatalkan tetap harus terlihat untuk audit. Soft delete menandai baris sebagai terhapus, sementara audit trail mencatat siapa mengubah apa dan kapan.

```sql
ALTER TABLE products ADD COLUMN deleted_at TIMESTAMP NULL;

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
);
```

Setiap mutasi di service menulis satu baris `audit_logs` dalam transaksi yang sama, sehingga jejak perubahan tidak bisa terlewat. Hati-hati dengan unique constraint: karena MariaDB menganggap `NULL` berbeda satu sama lain, gabungkan soft delete dengan penanda `is_deleted` 0/1 bila ingin nama kategori tetap unik.

---

## Optimistic dan pessimistic locking

Ketika dua pihak mengubah baris yang sama, ada dua strategi: mengunci lebih dulu (pessimistic) atau menolak bila ada yang mengubah lebih dulu (optimistic).

```sql
-- pessimistic: kunci baris saat membaca, writer lain menunggu giliran
BEGIN;
SELECT stock FROM products WHERE id = 1 FOR UPDATE;
UPDATE products SET stock = stock - 2 WHERE id = 1;
COMMIT;

-- optimistic: cocokkan versi; bila ada yang mengubah duluan, 0 baris kena
UPDATE products SET stock = stock - 2, version = version + 1
WHERE id = 1 AND version = 7;
```

Pessimistic (`FOR UPDATE`) cocok untuk baris panas seperti stok dan saldo: antrian memang diinginkan supaya angka tidak pernah salah. Optimistic cocok untuk konflik yang jarang — biaya gagalnya hanya retry dengan `409 Conflict` yang kamu pelajari di Pelajaran 9.

---

## Read replica, caching, dan invalidation

Beban baca (laporan penjualan, daftar produk) sering kali jauh lebih besar dari bacaan tulis. Read replica memisahkannya, asal kamu sadar satu hal: ada jeda replikasi.

```text
                    +--> MariaDB primary (INSERT / UPDATE / DELETE)
API (Axum)  -------|
                    +--> MariaDB replica  (SELECT laporan, daftar)
```

Tulis selalu ke primary; baca kecil yang toleran keterlambatan boleh ke replica. Yang tidak boleh: membaca hasil tulisan langsung dari replica — user baru menambah produk lalu tidak menemukannya. Untuk cache, aturan terpenting sama: invalidation. Cache tanpa rencana penghapusan menyajikan data basi, dan harga lama yang tampil ke user lebih mahal daripada query yang lambat.

---

## Distributed tracing dan service-to-service auth

Saat satu request melewati Nginx, API, worker, dan broker, log di tiap komponen baru berguna bila bisa disatukan oleh satu trace ID. Begitu juga pemanggilan antar layanan: ia butuh identitas sendiri, bukan milik user.

```bash
# konfigurasi standar OpenTelemetry di tiap layanan
OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4317
OTEL_SERVICE_NAME=rust-restapi-podman

# token khusus untuk pemanggilan antar layanan
INTERNAL_API_TOKEN=isi-token-antar-layanan
```

Trace ID dibawa lewat header `traceparent` sehingga satu request bisa dilihat utuh dari client sampai database. Untuk pemanggilan antar layanan pakai token internal atau mTLS — jangan pernah memakai JWT milik user untuk memanggil service lain, karena masa hidup dan wewenangnya berbeda.

---

## Migrasi database tanpa downtime

Skema tidak boleh diubah mendadak: pada saat migration berjalan, kode lama masih melayani request. Prinsipnya adalah expand-contract — tambahkan dulu, pindahkan, baru rapikan.

```sql
-- tahap 1 (expand): kolom baru ditambahkan, masih boleh NULL
ALTER TABLE products ADD COLUMN category_id BIGINT NULL;

-- tahap 2: backfill data lama, lalu kode baru menulis dua kolom sekaligus

-- tahap 3 (contract): setelah semua instance memakai kode baru, rapikan
ALTER TABLE products MODIFY COLUMN category_id BIGINT NOT NULL;
```

Penghapusan dan perubahan tipe kolom dilakukan setelah tidak ada satu pun kode lama yang memakainya. Untuk tabel besar, manfaatkan index yang dibuat dengan `ALGORITHM=INPLACE` agar pembacaan tidak terblokir — dan selalu uji migration lengkap di staging sebelum produksi.

---

## Monolith modular atau microservices?

Pertanyaan ini sering terjawab terlalu cepat, biasanya karena ikut-ikutan. Jawaban jujurnya: mulailah dari monolith modular, lalu pisahkan hanya bila ada alasan yang bisa kamu sebutkan.

| Pertimbangan | Monolith modular | Microservices |
|---|---|---|
| Deploy | satu proses, satu rollback | banyak proses, urutan sendiri |
| Transaksi | ACID langsung | saga / konsistensi akhir |
| Tim | kecil–menengah, saling kenal | besar, terpisah per domain |
| Observability | satu log & satu metrik | tracing wajib ada sejak awal |

Microservices membeli skala tim dan kebebasan teknologi dengan membayar kompleksitas jaringan, versioning, dan kegagalan parsah. Bila timmu masih bisa memahami seluruh kode dalam satu hari kerja, monolith modular yang rapi hampir selalu keputusan yang lebih baik.

---

## Lab: alur order dengan worker

Praktik dari roadmap Tahap 18: client membuat order, API memvalidasi stok dan menulis order dalam transaksi, event masuk outbox untuk worker, worker memproses pembayaran simulasi, lalu status order diperbarui.

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}')

curl -s -o /dev/null -w "order=%{http_code}\n" -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: lab-18-001" \
  -d '{"items":[{"product_id":1,"qty":2}]}'

curl -s -o /dev/null -w "status=%{http_code}\n" \
  -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/orders/1
```

```text
order=201
status=200
```

`order=201` membuktikan order terbentuk dalam transaksi yang juga menyesuaikan stok, sedangkan `status=200` pada `GET /api/orders/{id}` menunjukkan statusnya bisa dipantau hingga worker selesai memprosesnya.

---

## Kesalahan umum

- Memakai semua pola sekaligus tanpa masalah yang jelas — abstraksi bertambah, kecepatan berkurang.
- `domain` menyimpan `use sqlx` — batas arsitektur hilang dan unit test jadi berat.
- Menaruh pekerjaan berat langsung di handler — request tertahan menunggu laporan selesai.
- Retry tanpa idempotency-key — order dan stok tercatat dua kali.
- Membaca hasil tulisan dari read replica — user tidak menemukan data yang baru saja dibuat.
- Menghapus kolom saat kode lama masih berjalan — deploy gagal di tengah migrasi.
- Microservices untuk tim kecil — separuh waktu habis untuk jaringan, bukan fitur.

---

## Rangkuman

- **Clean architecture** menjaga dependensi satu arah: `http → application → domain`, dengan infrastructure menempel dari luar.
- **Generic vs trait object**: kecepatan untuk jalur panas, fleksibilitas untuk titik ganti yang sering berganti.
- **Background job + broker** memisahkan request dari pekerjaan lama; **outbox** menjamin data dan event selalu berpasangan.
- **Idempotency** membuat retry aman; **versioning** menjaga client lama tetap terlayani.
- **Soft delete + audit trail** menyimpan jejak data; **locking** memilih antara antrian atau tolak-dan-coba-lagi.
- **Read replica & cache** hanya berguna bila replication lag dan invalidation dipahami sejak awal.
- **Expand-contract** membuat migration jalan tanpa downtime; **monolith modular** tetap pilihan paling waras untuk tim yang belum butuh microservices.

---

## Latihan

1. Sebutkan satu aturan yang membuat `domain` bebas dari dependency SQLx dan HTTP.
2. Kapan kamu memilih `Arc<dyn ProductRepository>` dibanding generic `R: ProductRepository`?
3. Apa yang hilang bila event ditulis ke broker setelah `COMMIT` tanpa outbox?
4. Bedakan `FOR UPDATE` (pessimistic) dan `version = ?` (optimistic) — masing-masing cocok untuk situasi apa?
5. Jelaskan tahap expand-contract dalam satu kalimat.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Clean architecture** | Pemisahan lapisan dengan dependensi satu arah ke domain. |
| **Use case** | Skenario bisnis satu tujuan, misalnya membuat order. |
| **Background job** | Pekerjaan yang diproses terpisah dari request HTTP. |
| **Message broker** | Pihak ketiga pengantar pesan antar proses (RabbitMQ/Kafka). |
| **Transactional outbox** | Menulis event dalam transaksi yang sama dengan data bisnis. |
| **Idempotency** | Sifat request berulang yang tidak menghasilkan efek ganda. |
| **Soft delete** | Menandai data terhapus tanpa membuang barisnya. |
| **Optimistic locking** | Menolak perubahan bila baris sudah berubah, lewat kolom versi. |
| **Read replica** | Salinan database khusus beban baca. |

**Lanjut ke [Pelajaran 19 — Proyek Akhir: Inventory & Order Management API →](19-proyek-akhir-inventory-order.md)**
