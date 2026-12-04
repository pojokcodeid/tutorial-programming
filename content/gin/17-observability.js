/* ============================================================
   Pelajaran Gin — 17: Observability (Log, Metrics, Tracing)
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-observability',
  title: 'Observability (Log, Metrics, Tracing)',
  chapter: 'Produksi',
  duration: '14 menit',
  intro: [
    'Aplikasi yang jalan tanpa observability seperti pabrik tanpa sensor: berjalan sampai rusak, dan kamu baru tahu setelah pelanggan mengeluh. Tidak ada cara tahu endpoint mana yang lambat, error mana yang melonjak, atau request mana yang menggantung.',
    'Pelajaran ini membangun tiga pilar observability pada Gin: <b>log terstruktur</b> dengan request ID, <b>metrik</b> berupa request count/latency/error, dan <b>health check</b> untuk orkestrasi — semuanya siap dipakai container dan monitoring.'
  ],
  objectives: [
    'Menulis log terstruktur yang bisa dicari',
    'Meneruskan request ID sebagai correlation ID',
    'Mengumpulkan metrik request, latensi, dan error',
    'Menyediakan endpoint health & readiness check',
    'Membaca metrik untuk mendeteksi masalah'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Tiga pilar observability</h3><table><thead><tr><th>Pilar</th><th>Pertanyaan yang dijawab</th><th>Contoh</th></tr></thead><tbody><tr><td><b>Logs</b></td><td>"Apa yang terjadi?"</td><td>request ID, status, error</td></tr><tr><td><b>Metrics</b></td><td>"Seberapa sering/seberapa cepat?"</td><td>95th latency, error rate</td></tr><tr><td><b>Traces</b></td><td>"Di mana waktunya terpakai?"</td><td>DB 120ms, handler 5ms</td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: '<h3>1. Log terstruktur</h3><p>Log teks bebas sulit dicari. Log <b>JSON</b> bisa di-parse mesin dan difilter per field:</p>'
    },
    {
      type: 'example',
      title: 'Bentuk log JSON',
      lang: 'json',
      output: true,
      code: `{
  "time": "2026-12-03T10:15:04.123Z",
  "level": "info",
  "msg": "request",
  "request_id": "a1b2c3d4",
  "method": "POST",
  "path": "/api/v1/auth/login",
  "status": 401,
  "duration_ms": 3,
  "ip": "172.16.0.5"
}`,
      explain: [
        'Setiap baris berdiri sendiri dengan konteks lengkap — tidak perlu membaca baris sebelumnya.',
        '<code>request_id</code> adalah kunci penghubung ke trace/log lain (correlation).',
        '<code>status</code> dan <code>duration_ms</code> memungkinkan query seperti "semua request 500 &gt; 1 detik".'
      ]
    },
    {
      type: 'example',
      title: 'Middleware logging terstruktur',
      lang: 'go',
      output: false,
      code: `func StructuredLogging(logger *slog.Logger) gin.HandlerFunc {
\treturn func(c *gin.Context) {
\t\tstart := time.Now()
\t\tc.Next()
\t\tlogger.Info("request",
\t\t\t"request_id", c.GetString("request_id"),
\t\t\t"method", c.Request.Method,
\t\t\t"path", c.Request.URL.Path,
\t\t\t"status", c.Writer.Status(),
\t\t\t"duration_ms", time.Since(start).Milliseconds(),
\t\t\t"ip", c.ClientIP(),
\t\t)
\t}
}

// Pemakaian
// logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
// r.Use(middleware.RequestID(), middleware.StructuredLogging(logger))`,
      explain: [
        '<code>log/slog</code> adalah library logging standar Go — JSON handler menghasilkan output terstruktur.',
        'Kunci <code>"key", value</code> berpasangan — sama seperti <code>gin.H</code>.',
        '<code>RequestID</code> dipasang <b>sebelum</b> logging agar <code>request_id</code> sudah tersedia.'
      ]
    },
    {
      type: 'text',
      html: '<h3>2. Correlation ID lintas request</h3><p>Satu request bisa melewati banyak layanan. Request ID yang sama harus terus hidup agar log bisa disatukan:</p>'
    },
    {
      type: 'example',
      title: 'Alur satu request ID',
      lang: 'text',
      output: false,
      code: `Client ──X-Request-ID: a1b2──▶ Proxy ──▶ Gin app ──▶ MariaDB
                                   │          │
                                   ▼          ▼
                             log "a1b2"   log "a1b2"

Cara pakai: grep "a1b2" di seluruh log -> seluruh jejak request itu`,
      explain: [
        'ID dari client dipertahankan bila ada (Pelajaran 6) — proxy dan app melihat ID yang sama.',
        'Saat user melaporkan error, cukup minta request ID-nya: seluruh jejak langsung ketemu.',
        'Untuk tracing penuh (span lintas layanan), tambahkan OpenTelemetry — konsepnya sama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>3. Metrik</h3><p>Log menjawab "apa yang terjadi pada request ini"; metrik menjawab "bagaimana keseluruhan aplikasi":</p>'
    },
    {
      type: 'example',
      title: 'Metrik inti yang wajib ada',
      lang: 'text',
      output: false,
      code: `http_requests_total{method,path,status}    -> jumlah request
http_request_duration_seconds{path}         -> latensi (histogram)
http_errors_total{status}                  -> jumlah error
go_goroutines                              -> goroutine hidup
db_open_connections                        -> koneksi database terpakai

Kueri penting:
- error rate  : sum(rate(http_errors_total{status=~"5.."})) / rate(http_requests_total)
- p95 latency : histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))`,
      explain: [
        '<b>Label</b> (method, path, status) membuat metrik bisa dipecah per dimensi — jangan memakai ID unik sebagai label (meledak cardinality).',
        'Histogram menyimpan distribusi latensi sehingga <b>p95</b> bisa dihitung.',
        'Dua kueri di bawah adalah dasar dashboard SLO: error rate dan latensi.'
      ]
    },
    {
      type: 'example',
      title: 'Middleware pengumpul metrik',
      lang: 'go',
      output: false,
      code: `func Metrics(reqCount *prometheus.CounterVec, lat *prometheus.HistogramVec) gin.HandlerFunc {
\treturn func(c *gin.Context) {
\t\tstart := time.Now()
\t\tc.Next()
\t\t// path dipetakan ke pola supaya cardinalitas tetap kecil
\t\tpath := c.FullPath() // "/api/v1/products/:id" bukan "/api/v1/products/42"
\t\treqCount.WithLabelValues(c.Request.Method, path,
\t\t\tstrconv.Itoa(c.Writer.Status())).Inc()
\t\tlat.WithLabelValues(path).Observe(time.Since(start).Seconds())
\t}
}`,
      explain: [
        '<code>c.FullPath()</code> mengembalikan <b>pola route</b>, bukan URL nyata — kunci agar label tidak meledak.',
        'Metrik dihitung <b>sesudah</b> <code>c.Next()</code> agar status akhir sudah tersedia.',
        'Registrasi dilakukan sekali saat startup, bukan per request.'
      ]
    },
    {
      type: 'text',
      html: '<h3>4. Health &amp; readiness</h3><p>Container dan orkestrator butuh tahu kapan aplikasinya siap menerima trafik:</p>'
    },
    {
      type: 'example',
      title: 'Dua endpoint yang berbeda',
      lang: 'go',
      output: false,
      code: `// Liveness — "apakah prosesnya hidup?"
r.GET("/health", func(c *gin.Context) {
\tc.JSON(200, gin.H{"status": "ok"})
})

// Readiness — "apakah siap menerima trafik?" (cek DB)
r.GET("/ready", func(c *gin.Context) {
\tctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
\tdefer cancel()
\tif err := db.PingContext(ctx); err != nil {
\t\tc.JSON(503, gin.H{"status": "unavailable", "detail": "database"})
\t\treturn
\t}
\tc.JSON(200, gin.H{"status": "ready"})
})`,
      explain: [
        '<b>Liveness gagal</b> → container direstart (proses mati/rusak).',
        '<b>Readiness gagal</b> → container <b>tidak dihapus</b>, hanya dijauhkan dari trafik sampai pulih.',
        '<code>503 Service Unavailable</code> adalah status yang benar untuk belum siap.',
        'Timeout pendek pada ping mencegah readiness check menggantung.'
      ]
    },
    {
      type: 'example',
      title: 'Konfigurasi probe di compose/container',
      lang: 'yaml',
      output: false,
      code: `services:
  api:
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:8080/health"]
      interval: 10s
      timeout: 3s
      retries: 5
      start_period: 15s`,
      explain: [
        '<code>start_period</code> memberi waktu aplikasi bermigrasi sebelum probe dihitung gagal.',
        '<code>interval</code>/<code>retries</code> menentukan kapan container dianggap sehat atau sakit.',
        'Probe yang memakai endpoint internal (tanpa auth) mencegah false negative.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Membaca sinyal: apa yang harus dicurigai</h3>'
    },
    {
      type: 'example',
      title: 'Pola gangguan yang umum',
      lang: 'text',
      output: false,
      code: `SINYAL                          KEMUNGKINAN
-------                         -----------
5xx melonjak tiba-tiba          deploy rusak / DB down
429 melonjak                    rate limit terlalu ketat / serangan
p95 naik, error tetap           DB lambat / pool habis / N+1 query
401 naik                        token bermasalah / clock drift
goroutines terus naik           goroutine bocor (context tak dipantau)
uptime OK tapi ready=503        DB tidak terjangkau dari dalam pod`,
      explain: [
        'Setiap pola menunjuk penyebab berbeda — inilah gunanya memisahkan metrik per dimensi.',
        'Bandingkan sebelum/sesudah deploy: lonjakan yang tepat di waktu deploy hampir selalu penyebabnya.',
        'Simpan baseline (nilai normal) agar penyimpangan cepat terlihat.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: observability sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

# 1) Lihat log terstruktur dari container
podman logs api 2>&1 | tail -5

# 2) Lacak satu request via X-Request-ID
curl -si -H "X-Request-ID: lab-trace-1" http://localhost:8080/health | grep -i x-request-id
podman logs api 2>&1 | grep "lab-trace-1"

# 3) Health check
curl -s http://localhost:8080/health

# 4) Lihat log saat error (404 terstruktur)
curl -s http://localhost:8080/tidak-ada >/dev/null
podman logs api 2>&1 | tail -3`,
      explain: [
        'Langkah 2 adalah inti correlation: satu ID menemukan jejak request di seluruh log.',
        'Log memuat method, path, status, dan durasi — bahan baku investigasi masalah.',
        'Bandingkan log request sukses (200) dan gagal (404): bentuknya sama, hanya beda field status.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Log teks bebas tanpa request ID — mustahil dilacak saat kejadian.</li><li>Memakai URL nyata (dengan ID) sebagai label metrik → memory meledak.</li><li>Liveness dan readiness dijadikan satu endpoint → restart tidak perlu terjadi.</li><li>Log memuat body request (berisi password/token).</li><li>Tidak ada baseline sehingga tidak tahu kapan metrik menyimpang.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Log terstruktur', 'Log berformat JSON dengan field tetap.'],
        ['Correlation ID', 'ID yang sama menyatukan log lintas tahap.'],
        ['Metric', 'Angka agregat (count, latency) untuk tren.'],
        ['Histogram', 'Distribusi nilai untuk menghitung percentile.'],
        ['p95', '95% request lebih cepat dari nilai ini.'],
        ['Liveness vs Readiness', 'Proses hidup vs siap menerima trafik.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis middleware yang mencetak log JSON dengan <code>slog</code>.</li><li>Kenapa label metrik memakai <code>FullPath()</code> dan bukan URL nyata?</li><li>Bandingkan kapan container di-restart vs dijauhkan dari trafik.</li><li>Kueri apa yang menunjukkan p95 latency endpoint login?</li><li>Bila 5xx melonjak 5 menit setelah deploy, apa penyebab paling mungkin?</li></ol>'
    }
  ],
  recap: [
    'Tiga pilar: <b>log</b> (apa), <b>metrik</b> (seberapa sering/cepat), <b>trace</b> (di mana waktunya).',
    'Log JSON + <b>request ID</b> memungkinkan pelacakan satu request ke seluruh sistem.',
    'Metrik inti: request count, latency histogram, error rate — pakai <code>FullPath()</code> sebagai label.',
    '<code>/health</code> (liveness) dan <code>/ready</code> (readiness) berbeda peran dan berbeda konsekuensi.',
    'Kenali pola gangguan: 5xx → deploy/DB, p95 naik → pool/query lambat, goroutine naik → bocor.'
  ]
});
