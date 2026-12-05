# Pelajaran 15 — Logging, Monitoring & Observability

> **Durasi:** ± 15 menit
> **Prasyarat:** Pelajaran 12 (Middleware & Request ID), Pelajaran 13 (Testing), paham dasar container Podman

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Memasang crate `tracing` dan `tracing-subscriber` pada sample project.
- Mengatur level log per environment lewat `RUST_LOG` dan `EnvFilter`.
- Menghasilkan structured logging (JSON) yang mudah dicari dan diparse mesin.
- Membuat span untuk request dan operasi penting, lengkap dengan request ID serta durasi query.
- Menjaga log bebas dari password, token, dan data pribadi.
- Membuat `GET /api/health` dan `GET /api/ready` (dengan pengecekan database).
- Menjelaskan metrik latency, throughput, error rate, serta perkenalan OpenTelemetry.

---

## Cerita pembuka: lampu indikator di ruang mesin

Saat API sudah berjalan di produksi, kamu tidak lagi bisa menatap layar terminal setiap kali ada masalah. Yang kamu butuh adalah indikator: lampu, meteran, dan catatan perjalanan yang bisa dibaca kapan saja tanpa harus membongkar mesinnya. Pelajaran ini kita pasang tiga alat itu — log terstruktur, health check, dan metrik — supaya masalah ketahuan sebelum user melaporkannya.

Sample project sudah memakai `tracing` + `tracing-subscriber`, menempelkan request ID di tiap log, dan menyediakan dua endpoint pengawasan: `GET /api/health` untuk cek proses dan `GET /api/ready` untuk cek kesiapan termasuk database.

| Alat | Menjawab pertanyaan | Contoh |
|------|---------------------|--------|
| Log | Apa yang terjadi tepat pada request ini? | `request selesai status=200 duration_ms=7` |
| Metrik | Bagaimana keadaan API secara keseluruhan? | error rate 0,3% dalam 5 menit |
| Trace | Di mana request melambat atau gagal? | span login → query user → hash verify |

Log, metrik, dan trace saling melengkapi: log memberi detail per kejadian, metrik memberi tren, dan trace mengikuti satu request lintas operasi.

---

## tracing & tracing-subscriber

Rust punya ekosistem logging modern berbasis `tracing`: setiap kejadian punya level, target, dan bisa dikelompokkan dalam span. Crate `tracing` menyediakan makro `info!`, `warn!`, dan `error!`, sedangkan `tracing-subscriber`-lah yang mencetaknya ke terminal atau file.

```toml
[dependencies]
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter", "json"] }
tower-http = { version = "0.6", features = ["trace"] }
```

Fitur `env-filter` diperlukan untuk membaca `RUST_LOG`, dan fitur `json` untuk mengubah output menjadi satu objek JSON per baris.

```rust
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

pub fn init_logging() {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "info,tower_http=debug".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();
}
```

`EnvFilter` membaca environment `RUST_LOG`; kalau variabel itu tidak diatur, filter bawaan `info,tower_http=debug` dipakai supaya aplikasi tetap punya log walau belum dikonfigurasi.

```text
INFO rust_restapi: server berjalan address=0.0.0.0:8080
INFO rust_restapi::db: database pool siap size=10
```

Dua baris awal itu menjadi bukti proses hidup sehat — kalau tidak muncul, berarti proses gagal di tahap awal sebelum sempat melayani request.

---

## Level log per environment (RUST_LOG)

Setiap environment butuh volume log berbeda: development butuh detail, produksi butuh sinyal yang jernih. `RUST_LOG` menerima pola `komponen=level` sehingga kamu bisa menaikkan satu komponen tanpa membanjiri semua.

```bash
# development — detail penuh termasuk query
RUST_LOG=debug cargo run

# produksi — ringkas, komponen bising diredam
RUST_LOG=info,tower_http=warn,sqlx=warn cargo run
```

Pola `target=level` diterapkan dari kiri ke kanan, jadi `sqlx=warn` menekan semua log query yang biasanya paling ramai saat traffic tinggi.

```text
INFO  rust_restapi::auth: login sukses user_id=2
DEBUG rust_restapi::db: query selesai table=products rows=12 elapsed_ms=3
WARN  rust_restapi::limiter: rate limit tercapai ip=10.0.0.5
```

Aturan praktisnya: `debug` di development, `info` di produksi, dan naikkan sementara ke `debug` ketika sedang menyelidiki insiden lalu turunkan kembali setelah selesai.

---

## Structured logging (JSON)

Log satu baris teks enak dibaca manusia, tetapi sulit dicari secara massal. Structured logging menulis satu objek JSON per baris sehingga setiap field (`request_id`, `status`, `duration_ms`) menjadi kolom yang bisa difilter dan diurutkan oleh sistem log.

```rust
tracing_subscriber::fmt()
    .with_env_filter(tracing_subscriber::EnvFilter::from_default_env())
    .json()                       // satu objek JSON per baris
    .with_current_span(true)
    .with_span_list(false)
    .init();
```

Dengan `.json()`, kamu tidak perlu lagi mem-parsing teks bebas — cukup tampilkan field `fields.duration_ms` sebagai grafik di tool pengumpul log.

```json
{"timestamp":"2026-02-10T08:15:04.123Z","level":"INFO","fields":{"message":"request selesai","request_id":"8f14e45f","method":"GET","path":"/api/products","status":200,"duration_ms":7}}
```

Field `request_id` adalah penghubungnya: satu nilai yang sama juga muncul di header response (Pelajaran 12), sehingga laporan user bisa langsung dicocokkan dengan baris log yang tepat.

---

## Span, request ID, dan durasi query

Span adalah periode waktu yang dikelilingi konteks — semua log yang terjadi di dalamnya otomatis membawa metadata span tersebut. Dengan `.instrument(span)`, satu baris debug pun bisa dihubungkan ke user dan operasi yang sedang berjalan.

```rust
async fn get_products(
    State(state): State<AppState>,
    user: AuthUser,
) -> Result<Json<Vec<ProductRow>>, StatusCode> {
    let span = tracing::info_span!("get_products", user_id = user.id);

    async move {
        let started = std::time::Instant::now();
        let rows = sqlx::query_as::<_, ProductRow>(
            "SELECT id, name, price FROM products ORDER BY id LIMIT 50",
        )
        .fetch_all(&state.pool)
        .await
        .map_err(|err| {
            tracing::error!(error = %err, "query products gagal");
            StatusCode::INTERNAL_SERVER_ERROR
        })?;

        tracing::debug!(
            elapsed_ms = started.elapsed().as_millis(),
            row_count = rows.len(),
            "query products selesai"
        );
        Ok(Json(rows))
    }
    .instrument(span)
    .await
}
```

`Instant::now()` di sekitar query menghasilkan durasi yang jauh lebih berguna daripada menebak-nebak dari timestamp dua log yang berbeda.

```text
INFO  request_id=8f14e45f method=GET path=/api/products status=200 duration_ms=7
DEBUG get_products: query products selesai elapsed_ms=3 row_count=12 user_id=2
```

Dari dua baris itu kamu bisa membaca bahwa total 7 ms request terbagi 3 ms untuk query — cukup untuk memutuskan apakah perlu menambah index atau tidak.

---

## Apa yang tidak boleh dicatat

Log adalah tempat paling sering kebocoran data terjadi: seseorang menyalin format log dari tutorial, lalu password user tertulis permanen di file selama bertahun-tahun. Terapkan tiga aturan ini sebelum menambah satu baris `tracing` pun.

- Jangan pernah mencatat password, hash password, atau isi body login.
- Jangan mencatat token JWT, refresh token, atau header `Authorization`.
- Catat identitas dan hasil saja: `user_id`, `status`, `duration_ms`, `request_id`.
- Redaksi field pribadi seperti nomor telepon kalau memang harus masuk log.

```text
BAD : login email=budi@example.com password=rahasia123 token=eyJhbGciOiJIUzI1NiJ9
GOOD: login user_id=2 status=200 duration_ms=12 request_id=8f14e45f
```

Baris `GOOD` tetap menjawab semua pertanyaan investigasi tanpa pernah menyimpan rahasia yang bisa dipakai ulang orang lain yang membaca log.

---

## Health check & readiness

Health check menjawab "apakah prosesnya hidup?", sedangkan readiness menjawab "apakah siap melayani request?". Keduanya sengaja dipisah: aplikasi bisa hidup tetapi tetap tidak boleh menerima trafik karena database sedang tidak tersedia.

```rust
async fn health() -> Json<serde_json::Value> {
    Json(serde_json::json!({
        "status": "ok",
        "uptime_sec": START.elapsed().as_secs()
    }))
}

async fn ready(State(state): State<AppState>) -> (StatusCode, Json<serde_json::Value>) {
    match sqlx::query_scalar::<_, i64>("SELECT 1").fetch_one(&state.pool).await {
        Ok(_) => (
            StatusCode::OK,
            Json(serde_json::json!({"status": "ready", "database": "up"})),
        ),
        Err(err) => {
            tracing::error!(error = %err, "readiness check gagal");
            (
                StatusCode::SERVICE_UNAVAILABLE,
                Json(serde_json::json!({"status": "not_ready", "database": "down"})),
            )
        }
    }
}
```

Query `SELECT 1` adalah cara termurah membuktikan koneksi database masih hidup. Kalau gagal, readiness membalas `503` dan menuliskan error-nya ke log supaya penyebabnya bisa dilihat langsung.

```bash
curl -s http://localhost:8080/api/health
curl -s -i http://localhost:8080/api/ready | head -3
```

Load balancer dan orkestrator memakai `/api/ready` untuk memutuskan apakah pod menerima trafik, sementara `/api/health` cukup untuk mengukur apakah proses masih berjalan.

```text
{"status":"ok","uptime_sec":42}

HTTP/1.1 200 OK
content-type: application/json
```

Selama database hidup, kedua endpoint membalas `200`; perbedaannya baru terlihat ketika database dimatikan pada lab di bawah.

---

## Metrik: latency, throughput, error rate

Metrik adalah angka agregat yang dihitung terus-menerus, bukan cerita per kejadian. Tiga metrik berikut sudah cukup untuk mengetahui apakah API sehat atau sedang sakit.

| Metrik | Rumus singkat | Kondisi sehat |
|--------|---------------|---------------|
| Latency p95 | 95% request lebih cepat dari nilai ini | di bawah 300 ms |
| Throughput | Jumlah request per detik | stabil, tidak tiba-tiba nol |
| Error rate | Jumlah response `5xx` dibagi total request | di bawah 1% |
| Saturation | Koneksi pool terpakai dibanding tersedia | di bawah 80% |

Angka mentah dari satu interval pengamatan bisa terlihat seperti ini:

```text
http_requests_total        = 15420
http_requests_5xx          = 42
error_rate                 = 0.27%
http_duration_seconds_p95  = 0.184
db_pool_in_use             = 4 of 10
```

Latency menjawab "apakah user menunggu lama?", throughput menjawab "apakah server kebanjiran?", dan error rate menjawab "apakah request gagal diam-diam?". Ketiganya harus dipantau bersamaan, karena latency yang naik bersama error rate hampir selalu berarti ada komponen yang sedang sekarat.

---

## OpenTelemetry (pengenalan)

Ketika satu request melewati banyak komponen — API, database, layanan lain — log per komponen saja tidak cukup untuk melihat gambarnya. OpenTelemetry (OTel) adalah standar industri untuk mengirim span ke sistem tracing terdistribusi seperti Jaeger atau Grafana Tempo.

```toml
[dependencies]
opentelemetry = "0.27"
opentelemetry_sdk = { version = "0.27", features = ["trace", "rt-tokio"] }
tracing-opentelemetry = "0.28"
```

`tracing-opentelemetry` menjembatani span `tracing` yang sudah kamu tulis ke OTel, sehingga tidak perlu menulis ulang instrumentasi dari awal.

```rust
tracing_subscriber::registry()
    .with(tracing_subscriber::fmt::layer())
    .with(tracing_opentelemetry::layer().with_tracer(tracer))
    .init();
```

Dengan lapisan tambahan itu, span `get_products` akan muncul di UI Jaeger lengkap dengan durasinya — pengenalan singkat saja di pelajaran ini, karena pemasangan collector dan backend tracing biasanya dilakukan tim platform.

---

## Lab: matikan database, amati readiness

Jalankan sample project dalam keadaan normal, lalu matikan container database untuk melihat bagaimana readiness bersikap.

```bash
cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health
curl -s http://localhost:8080/api/ready
```

Kedua endpoint membalas `200` dengan `database: "up"` — inilah keadaan sehat yang seharusnya terlihat di dashboard monitoring.

```bash
# hentikan container database, lalu uji ulang kedua endpoint
podman stop rustrestapi-db-1
curl -s http://localhost:8080/api/health; echo
curl -s -i http://localhost:8080/api/ready | head -4
```

Skenario ini meniru insiden nyata: proses API tetap hidup sehingga `/api/health` masih `200`, tetapi readiness menolak trafik karena database tidak bisa dihubungi.

```text
{"status":"ok","uptime_sec":187}

HTTP/1.1 503 Service Unavailable
{"status":"not_ready","database":"down"}
```

Amati juga log server: baris `readiness check gagal` muncul dengan pesan error database yang jelas, membuktikan bahwa investigasi bisa dimulai dari log tanpa menebak-nebak. Setelah `podman start rustrestapi-db-1`, readiness kembali `200` dan trafik boleh dialirkan lagi.

---

## Kesalahan umum

- Memakai `println!` untuk logging produksi — tidak ada level, timestamp, maupun format JSON.
- Mencatat password, token, atau header `Authorization` ke log.
- Menyalakan `RUST_LOG=debug` permanen di produksi sehingga disk penuh oleh log query.
- Log tanpa request ID sehingga satu request tidak bisa ditelusuri utuh.
- Mengandalkan `/api/health` saja untuk load balancer — health tidak pernah mengecek database.
- Tidak mencatat durasi query sehingga kelambatan tidak pernah ketahuan.
- Menampilkan pesan error database mentah ke response user di lingkungan produksi.

---

## Rangkuman

- `tracing` menyediakan makro log; `tracing-subscriber` yang mencetak dan menyaringnya.
- Level log diatur per environment lewat `RUST_LOG` dan `EnvFilter`.
- Structured logging (JSON) membuat tiap field bisa difilter dan dipasang di grafik.
- Span mengelompokkan log satu operasi; `.instrument(span)` melampirkannya ke kode asinkron.
- Durasi query diukur dengan `Instant` di sekitar query, bukan dari selisih timestamp.
- Jangan pernah mencatat password, token, atau data pribadi — cukup id dan hasil.
- `/api/health` mengecek proses; `/api/ready` mengecek kesiapan termasuk database dan membalas `503` bila gagal.
- Latency, throughput, dan error rate adalah tiga metrik minimum untuk memantau API.

---

## Latihan

1. Tulis 3 baris `tracing::info!` untuk login sukses yang memuat `user_id`, `duration_ms`, dan `request_id`.
2. Jelaskan dengan 2 kalimat kenapa health check dan readiness check harus terpisah.
3. Atur `RUST_LOG` agar log `sqlx` hilang total tetapi `rust_restapi` tetap `info`, lalu jalankan ulang.
4. Ubah `ready()` agar mengukur durasi pengecekan database dan mencatatnya saat gagal.
5. Matikan container database, catat status `/api/health` dan `/api/ready`, lalu nyalakan kembali dan ulangi pengamatan.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Observability** | Kemampuan memahami keadaan sistem dari data yang dikeluarkannya. |
| **`tracing`** | Crate Rust untuk log berlevel dan span berkonteks. |
| **`tracing-subscriber`** | Komponen yang menyaring dan mencetak output `tracing`. |
| **Structured log** | Log berformat teratur (JSON) sehingga tiap field bisa dicari. |
| **Span** | Periode waktu berkonteks tempat kumpulan kejadian dicatat. |
| **Health check** | Endpoint cek apakah proses masih hidup. |
| **Readiness check** | Endpoint cek apakah aplikasi siap menerima trafik. |
| **Latency / throughput / error rate** | Metrik kecepatan, volume, dan kegagalan request. |
| **OpenTelemetry** | Standar industri untuk tracing terdistribusi. |

**Lanjut ke [Pelajaran 16 — Optimasi Performa API & MariaDB →](16-optimasi-performa.md)**
