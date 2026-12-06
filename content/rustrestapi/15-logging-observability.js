/* ============================================================
   Pelajaran Observabilitas & Deployment — Logging, Monitoring & Observability
   Sumber: materi/rustrestapi/15-logging-observability.md (dihasilkan tools/md2content.js)
   ============================================================ */
'use strict';

window.RUSTAPI_LESSONS = window.RUSTAPI_LESSONS || [];

window.RUSTAPI_LESSONS.push({
  id: "logging-observability",
  title: "Logging, Monitoring & Observability",
  chapter: "Observabilitas & Deployment",
  duration: "15 menit",
  intro: [
    "Saat API sudah berjalan di produksi, kamu tidak lagi bisa menatap layar terminal setiap kali ada masalah. Yang kamu butuh adalah indikator: lampu, meteran, dan catatan perjalanan yang bisa dibaca kapan saja tanpa harus membongkar mesinnya. Pelajaran ini kita pasang tiga alat itu — log terstruktur, health check, dan metrik — supaya masalah ketahuan sebelum user melaporkannya.",
    "Rust punya ekosistem logging modern berbasis <code>tracing</code>: setiap kejadian punya level, target, dan bisa dikelompokkan dalam span. Crate <code>tracing</code> menyediakan makro <code>info!</code>, <code>warn!</code>, dan <code>error!</code>, sedangkan <code>tracing-subscriber</code>-lah yang mencetaknya ke terminal atau file."
  ],
  objectives: [
    "Memasang crate <code>tracing</code> dan <code>tracing-subscriber</code> pada sample project.",
    "Mengatur level log per environment lewat <code>RUST_LOG</code> dan <code>EnvFilter</code>.",
    "Menghasilkan structured logging (JSON) yang mudah dicari dan diparse mesin.",
    "Membuat span untuk request dan operasi penting, lengkap dengan request ID serta durasi query.",
    "Menjaga log bebas dari password, token, dan data pribadi.",
    "Membuat <code>GET /api/health</code> dan <code>GET /api/ready</code> (dengan pengecekan database).",
    "Menjelaskan metrik latency, throughput, error rate, serta perkenalan OpenTelemetry."
  ],
  sections: [
    {
      type: "tip",
      title: "Prasyarat pelajaran",
      text: "<p>Pelajaran 12 (Middleware &amp; Request ID), Pelajaran 13 (Testing), paham dasar container Podman</p>"
    },
    {
      type: "text",
      html: "<h3>Cerita pembuka: lampu indikator di ruang mesin</h3><p>Sample project sudah memakai <code>tracing</code> + <code>tracing-subscriber</code>, menempelkan request ID di tiap log, dan menyediakan dua endpoint pengawasan: <code>GET /api/health</code> untuk cek proses dan <code>GET /api/ready</code> untuk cek kesiapan termasuk database.</p><table><thead><tr><th>Alat</th><th>Menjawab pertanyaan</th><th>Contoh</th></tr></thead><tbody><tr><td>Log</td><td>Apa yang terjadi tepat pada request ini?</td><td><code>request selesai status=200 duration_ms=7</code></td></tr><tr><td>Metrik</td><td>Bagaimana keadaan API secara keseluruhan?</td><td>error rate 0,3% dalam 5 menit</td></tr><tr><td>Trace</td><td>Di mana request melambat atau gagal?</td><td>span login → query user → hash verify</td></tr></tbody></table><p>Log, metrik, dan trace saling melengkapi: log memberi detail per kejadian, metrik memberi tren, dan trace mengikuti satu request lintas operasi.</p>"
    },
    {
      type: "text",
      html: "<h3>tracing &amp; tracing-subscriber</h3>"
    },
    {
      type: "example",
      title: "Contoh — tracing & tracing-subscriber",
      lang: "toml",
      output: false,
      code: `[dependencies]
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter", "json"] }
tower-http = { version = "0.6", features = ["trace"] }`,
      explain: [
        "Fitur <code>env-filter</code> diperlukan untuk membaca <code>RUST_LOG</code>, dan fitur <code>json</code> untuk mengubah output menjadi satu objek JSON per baris."
      ]
    },
    {
      type: "example",
      title: "Contoh — tracing & tracing-subscriber",
      lang: "rust",
      output: false,
      code: `use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

pub fn init_logging() {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "info,tower_http=debug".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();
}`,
      explain: [
        "<code>EnvFilter</code> membaca environment <code>RUST_LOG</code>; kalau variabel itu tidak diatur, filter bawaan <code>info,tower_http=debug</code> dipakai supaya aplikasi tetap punya log walau belum dikonfigurasi.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">INFO rust_restapi: server berjalan address=0.0.0.0:8080
INFO rust_restapi::db: database pool siap size=10</pre>`,
        "Dua baris awal itu menjadi bukti proses hidup sehat — kalau tidak muncul, berarti proses gagal di tahap awal sebelum sempat melayani request."
      ]
    },
    {
      type: "text",
      html: "<h3>Level log per environment (RUST_LOG)</h3><p>Setiap environment butuh volume log berbeda: development butuh detail, produksi butuh sinyal yang jernih. <code>RUST_LOG</code> menerima pola <code>komponen=level</code> sehingga kamu bisa menaikkan satu komponen tanpa membanjiri semua.</p>"
    },
    {
      type: "example",
      title: "Contoh — Level log per environment (RUST_LOG)",
      lang: "bash",
      output: false,
      code: `# development — detail penuh termasuk query
RUST_LOG=debug cargo run

# produksi — ringkas, komponen bising diredam
RUST_LOG=info,tower_http=warn,sqlx=warn cargo run`,
      explain: [
        "Pola <code>target=level</code> diterapkan dari kiri ke kanan, jadi <code>sqlx=warn</code> menekan semua log query yang biasanya paling ramai saat traffic tinggi.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">INFO  rust_restapi::auth: login sukses user_id=2
DEBUG rust_restapi::db: query selesai table=products rows=12 elapsed_ms=3
WARN  rust_restapi::limiter: rate limit tercapai ip=10.0.0.5</pre>`,
        "Aturan praktisnya: <code>debug</code> di development, <code>info</code> di produksi, dan naikkan sementara ke <code>debug</code> ketika sedang menyelidiki insiden lalu turunkan kembali setelah selesai."
      ]
    },
    {
      type: "text",
      html: "<h3>Structured logging (JSON)</h3><p>Log satu baris teks enak dibaca manusia, tetapi sulit dicari secara massal. Structured logging menulis satu objek JSON per baris sehingga setiap field (<code>request_id</code>, <code>status</code>, <code>duration_ms</code>) menjadi kolom yang bisa difilter dan diurutkan oleh sistem log.</p>"
    },
    {
      type: "example",
      title: "Contoh — Structured logging (JSON)",
      lang: "rust",
      output: false,
      code: `tracing_subscriber::fmt()
    .with_env_filter(tracing_subscriber::EnvFilter::from_default_env())
    .json()                       // satu objek JSON per baris
    .with_current_span(true)
    .with_span_list(false)
    .init();`,
      explain: [
        "Dengan <code>.json()</code>, kamu tidak perlu lagi mem-parsing teks bebas — cukup tampilkan field <code>fields.duration_ms</code> sebagai grafik di tool pengumpul log."
      ]
    },
    {
      type: "example",
      title: "Contoh — Structured logging (JSON)",
      lang: "json",
      output: false,
      code: "{\"timestamp\":\"2026-02-10T08:15:04.123Z\",\"level\":\"INFO\",\"fields\":{\"message\":\"request selesai\",\"request_id\":\"8f14e45f\",\"method\":\"GET\",\"path\":\"/api/products\",\"status\":200,\"duration_ms\":7}}",
      explain: [
        "Field <code>request_id</code> adalah penghubungnya: satu nilai yang sama juga muncul di header response (Pelajaran 12), sehingga laporan user bisa langsung dicocokkan dengan baris log yang tepat."
      ]
    },
    {
      type: "text",
      html: "<h3>Span, request ID, dan durasi query</h3><p>Span adalah periode waktu yang dikelilingi konteks — semua log yang terjadi di dalamnya otomatis membawa metadata span tersebut. Dengan <code>.instrument(span)</code>, satu baris debug pun bisa dihubungkan ke user dan operasi yang sedang berjalan.</p>"
    },
    {
      type: "example",
      title: "Contoh — Span, request ID, dan durasi query",
      lang: "rust",
      output: false,
      code: `async fn get_products(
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
}`,
      explain: [
        "<code>Instant::now()</code> di sekitar query menghasilkan durasi yang jauh lebih berguna daripada menebak-nebak dari timestamp dua log yang berbeda.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">INFO  request_id=8f14e45f method=GET path=/api/products status=200 duration_ms=7
DEBUG get_products: query products selesai elapsed_ms=3 row_count=12 user_id=2</pre>`,
        "Dari dua baris itu kamu bisa membaca bahwa total 7 ms request terbagi 3 ms untuk query — cukup untuk memutuskan apakah perlu menambah index atau tidak."
      ]
    },
    {
      type: "text",
      html: "<h3>Apa yang tidak boleh dicatat</h3><p>Log adalah tempat paling sering kebocoran data terjadi: seseorang menyalin format log dari tutorial, lalu password user tertulis permanen di file selama bertahun-tahun. Terapkan tiga aturan ini sebelum menambah satu baris <code>tracing</code> pun.</p><ul><li>Jangan pernah mencatat password, hash password, atau isi body login.</li><li>Jangan mencatat token JWT, refresh token, atau header <code>Authorization</code>.</li><li>Catat identitas dan hasil saja: <code>user_id</code>, <code>status</code>, <code>duration_ms</code>, <code>request_id</code>.</li><li>Redaksi field pribadi seperti nomor telepon kalau memang harus masuk log.</li></ul>"
    },
    {
      type: "example",
      title: "Contoh — Apa yang tidak boleh dicatat",
      lang: "text",
      output: false,
      code: `BAD : login email=budi@example.com password=rahasia123 token=eyJhbGciOiJIUzI1NiJ9
GOOD: login user_id=2 status=200 duration_ms=12 request_id=8f14e45f`,
      explain: [
        "Baris <code>GOOD</code> tetap menjawab semua pertanyaan investigasi tanpa pernah menyimpan rahasia yang bisa dipakai ulang orang lain yang membaca log."
      ]
    },
    {
      type: "text",
      html: "<h3>Health check &amp; readiness</h3><p>Health check menjawab \"apakah prosesnya hidup?\", sedangkan readiness menjawab \"apakah siap melayani request?\". Keduanya sengaja dipisah: aplikasi bisa hidup tetapi tetap tidak boleh menerima trafik karena database sedang tidak tersedia.</p>"
    },
    {
      type: "example",
      title: "Contoh — Health check & readiness",
      lang: "rust",
      output: false,
      code: `async fn health() -> Json<serde_json::Value> {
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
}`,
      explain: [
        "Query <code>SELECT 1</code> adalah cara termurah membuktikan koneksi database masih hidup. Kalau gagal, readiness membalas <code>503</code> dan menuliskan error-nya ke log supaya penyebabnya bisa dilihat langsung."
      ]
    },
    {
      type: "example",
      title: "Contoh — Health check & readiness",
      lang: "bash",
      output: false,
      code: `curl -s http://localhost:8080/api/health
curl -s -i http://localhost:8080/api/ready | head -3`,
      explain: [
        "Load balancer dan orkestrator memakai <code>/api/ready</code> untuk memutuskan apakah pod menerima trafik, sementara <code>/api/health</code> cukup untuk mengukur apakah proses masih berjalan.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">{"status":"ok","uptime_sec":42}

HTTP/1.1 200 OK
content-type: application/json</pre>`,
        "Selama database hidup, kedua endpoint membalas <code>200</code>; perbedaannya baru terlihat ketika database dimatikan pada lab di bawah."
      ]
    },
    {
      type: "text",
      html: "<h3>Metrik: latency, throughput, error rate</h3><p>Metrik adalah angka agregat yang dihitung terus-menerus, bukan cerita per kejadian. Tiga metrik berikut sudah cukup untuk mengetahui apakah API sehat atau sedang sakit.</p><table><thead><tr><th>Metrik</th><th>Rumus singkat</th><th>Kondisi sehat</th></tr></thead><tbody><tr><td>Latency p95</td><td>95% request lebih cepat dari nilai ini</td><td>di bawah 300 ms</td></tr><tr><td>Throughput</td><td>Jumlah request per detik</td><td>stabil, tidak tiba-tiba nol</td></tr><tr><td>Error rate</td><td>Jumlah response <code>5xx</code> dibagi total request</td><td>di bawah 1%</td></tr><tr><td>Saturation</td><td>Koneksi pool terpakai dibanding tersedia</td><td>di bawah 80%</td></tr></tbody></table><p>Angka mentah dari satu interval pengamatan bisa terlihat seperti ini:</p>"
    },
    {
      type: "example",
      title: "Contoh — Metrik: latency, throughput, error rate",
      lang: "text",
      output: false,
      code: `http_requests_total        = 15420
http_requests_5xx          = 42
error_rate                 = 0.27%
http_duration_seconds_p95  = 0.184
db_pool_in_use             = 4 of 10`,
      explain: [
        "Latency menjawab \"apakah user menunggu lama?\", throughput menjawab \"apakah server kebanjiran?\", dan error rate menjawab \"apakah request gagal diam-diam?\". Ketiganya harus dipantau bersamaan, karena latency yang naik bersama error rate hampir selalu berarti ada komponen yang sedang sekarat."
      ]
    },
    {
      type: "text",
      html: "<h3>OpenTelemetry (pengenalan)</h3><p>Ketika satu request melewati banyak komponen — API, database, layanan lain — log per komponen saja tidak cukup untuk melihat gambarnya. OpenTelemetry (OTel) adalah standar industri untuk mengirim span ke sistem tracing terdistribusi seperti Jaeger atau Grafana Tempo.</p>"
    },
    {
      type: "example",
      title: "Contoh — OpenTelemetry (pengenalan)",
      lang: "toml",
      output: false,
      code: `[dependencies]
opentelemetry = "0.27"
opentelemetry_sdk = { version = "0.27", features = ["trace", "rt-tokio"] }
tracing-opentelemetry = "0.28"`,
      explain: [
        "<code>tracing-opentelemetry</code> menjembatani span <code>tracing</code> yang sudah kamu tulis ke OTel, sehingga tidak perlu menulis ulang instrumentasi dari awal."
      ]
    },
    {
      type: "example",
      title: "Contoh — OpenTelemetry (pengenalan)",
      lang: "rust",
      output: false,
      code: `tracing_subscriber::registry()
    .with(tracing_subscriber::fmt::layer())
    .with(tracing_opentelemetry::layer().with_tracer(tracer))
    .init();`,
      explain: [
        "Dengan lapisan tambahan itu, span <code>get_products</code> akan muncul di UI Jaeger lengkap dengan durasinya — pengenalan singkat saja di pelajaran ini, karena pemasangan collector dan backend tracing biasanya dilakukan tim platform."
      ]
    },
    {
      type: "text",
      html: "<h3>Lab: matikan database, amati readiness</h3><p>Jalankan sample project dalam keadaan normal, lalu matikan container database untuk melihat bagaimana readiness bersikap.</p>"
    },
    {
      type: "example",
      title: "Contoh — Lab: matikan database, amati readiness",
      lang: "bash",
      output: false,
      code: `cd examples/rust-restapi-podman && podman compose up --build -d
curl -s http://localhost:8080/api/health
curl -s http://localhost:8080/api/ready`,
      explain: [
        "Kedua endpoint membalas <code>200</code> dengan <code>database: \"up\"</code> — inilah keadaan sehat yang seharusnya terlihat di dashboard monitoring."
      ]
    },
    {
      type: "example",
      title: "Contoh — Lab: matikan database, amati readiness",
      lang: "bash",
      output: false,
      code: `# hentikan container database, lalu uji ulang kedua endpoint
podman stop rustrestapi-db-1
curl -s http://localhost:8080/api/health; echo
curl -s -i http://localhost:8080/api/ready | head -4`,
      explain: [
        "Skenario ini meniru insiden nyata: proses API tetap hidup sehingga <code>/api/health</code> masih <code>200</code>, tetapi readiness menolak trafik karena database tidak bisa dihubungi.",
        `<b>Keluaran:</b><pre style="margin:6px 0 0;white-space:pre-wrap">{"status":"ok","uptime_sec":187}

HTTP/1.1 503 Service Unavailable
{"status":"not_ready","database":"down"}</pre>`,
        "Amati juga log server: baris <code>readiness check gagal</code> muncul dengan pesan error database yang jelas, membuktikan bahwa investigasi bisa dimulai dari log tanpa menebak-nebak. Setelah <code>podman start rustrestapi-db-1</code>, readiness kembali <code>200</code> dan trafik boleh dialirkan lagi."
      ]
    },
    {
      type: "warn",
      title: "Kesalahan umum",
      text: "<ul><li>Memakai <code>println!</code> untuk logging produksi — tidak ada level, timestamp, maupun format JSON.</li><li>Mencatat password, token, atau header <code>Authorization</code> ke log.</li><li>Menyalakan <code>RUST_LOG=debug</code> permanen di produksi sehingga disk penuh oleh log query.</li><li>Log tanpa request ID sehingga satu request tidak bisa ditelusuri utuh.</li><li>Mengandalkan <code>/api/health</code> saja untuk load balancer — health tidak pernah mengecek database.</li><li>Tidak mencatat durasi query sehingga kelambatan tidak pernah ketahuan.</li><li>Menampilkan pesan error database mentah ke response user di lingkungan produksi.</li></ul>"
    },
    {
      type: "text",
      html: "<h3>Latihan</h3><ol><li>Tulis 3 baris <code>tracing::info!</code> untuk login sukses yang memuat <code>user_id</code>, <code>duration_ms</code>, dan <code>request_id</code>.</li><li>Jelaskan dengan 2 kalimat kenapa health check dan readiness check harus terpisah.</li><li>Atur <code>RUST_LOG</code> agar log <code>sqlx</code> hilang total tetapi <code>rust_restapi</code> tetap <code>info</code>, lalu jalankan ulang.</li><li>Ubah <code>ready()</code> agar mengukur durasi pengecekan database dan mencatatnya saat gagal.</li><li>Matikan container database, catat status <code>/api/health</code> dan <code>/api/ready</code>, lalu nyalakan kembali dan ulangi pengamatan.</li></ol>"
    },
    {
      type: "vocab",
      items: [
        [
          "<b>Observability</b>",
          "Kemampuan memahami keadaan sistem dari data yang dikeluarkannya."
        ],
        [
          "<b><code>tracing</code></b>",
          "Crate Rust untuk log berlevel dan span berkonteks."
        ],
        [
          "<b><code>tracing-subscriber</code></b>",
          "Komponen yang menyaring dan mencetak output <code>tracing</code>."
        ],
        [
          "<b>Structured log</b>",
          "Log berformat teratur (JSON) sehingga tiap field bisa dicari."
        ],
        [
          "<b>Span</b>",
          "Periode waktu berkonteks tempat kumpulan kejadian dicatat."
        ],
        [
          "<b>Health check</b>",
          "Endpoint cek apakah proses masih hidup."
        ],
        [
          "<b>Readiness check</b>",
          "Endpoint cek apakah aplikasi siap menerima trafik."
        ],
        [
          "<b>Latency / throughput / error rate</b>",
          "Metrik kecepatan, volume, dan kegagalan request."
        ],
        [
          "<b>OpenTelemetry</b>",
          "Standar industri untuk tracing terdistribusi."
        ]
      ]
    }
  ],
  recap: [
    "<code>tracing</code> menyediakan makro log; <code>tracing-subscriber</code> yang mencetak dan menyaringnya.",
    "Level log diatur per environment lewat <code>RUST_LOG</code> dan <code>EnvFilter</code>.",
    "Structured logging (JSON) membuat tiap field bisa difilter dan dipasang di grafik.",
    "Span mengelompokkan log satu operasi; <code>.instrument(span)</code> melampirkannya ke kode asinkron.",
    "Durasi query diukur dengan <code>Instant</code> di sekitar query, bukan dari selisih timestamp.",
    "Jangan pernah mencatat password, token, atau data pribadi — cukup id dan hasil.",
    "<code>/api/health</code> mengecek proses; <code>/api/ready</code> mengecek kesiapan termasuk database dan membalas <code>503</code> bila gagal.",
    "Latency, throughput, dan error rate adalah tiga metrik minimum untuk memantau API."
  ]
});
