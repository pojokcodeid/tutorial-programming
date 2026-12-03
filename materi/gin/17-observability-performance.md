# Pelajaran 17 — Observability & Performance

> **Durasi:** ± 14 menit
> **Prasyarat:** Pelajaran 6 (logging, request ID), Pelajaran 15 (fitur lanjutan)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menulis **logging terstruktur** (JSON) yang mudah dicari.
- Menerapkan **request ID / correlation ID** lintas komponen.
- Membuat **metrics** sederhana (request count, durasi, error rate).
- Menjalankan **pprof** untuk memprofil goroutine & memori.
- Melakukan **load test** dengan k6.
- Membaca hasil dan mengambil keputusan optimasi.

---

## Logging terstruktur

Log teks bebas sulit dicari otomatis. **Structured log** (JSON) memudahkan filter di ELK/Datadog:

```go
func Logging() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.Request.URL.Path
		c.Next()

		// Satu baris JSON per request
		log.Printf(`{"level":"info","msg":"request","method":%q,"path":%q,"status":%d,"dur_ms":%d,"rid":%q,"ip":%q}`,
			c.Request.Method, path, c.Writer.Status(),
			time.Since(start).Milliseconds(),
			c.GetString("request_id"), c.ClientIP(),
		)
	}
}
```

Untuk produksi, pakai library logging structured (`slog` bawaan Go 1.21+, atau zerolog/zap):

```go
import "log/slog"

slog.Info("request",
	"method", c.Request.Method,
	"path", path,
	"status", c.Writer.Status(),
	"duration_ms", time.Since(start).Milliseconds(),
	"request_id", c.GetString("request_id"),
)
```

| Field | Fungsi |
|-------|--------|
| `request_id` | Korelasi satu request lintas log |
| `status` | Deteksi lonjakan error `5xx` |
| `duration_ms` | Deteksi endpoint lambat |
| `level` | Filter `error` vs `info` |

> ⚠️ **Jangan pernah** log password, token JWT, atau isi body lengkap — cukup metadata.

---

## Request ID / correlation ID

Satu ID menghubungkan log di **seluruh komponen** (proxy → Gin → DB):

```text
Nginx ──X-Request-ID: abc-123──▶ Gin ──rid=abc-123──▶ log aplikasi ──▶ log DB/dll.
```

```go
func RequestID() gin.HandlerFunc {
	return func(c *gin.Context) {
		rid := c.GetHeader("X-Request-ID") // teruskan bila proxy sudah mengirim
		if rid == "" {
			rid = newID() // buat baru
		}
		c.Set("request_id", rid)
		c.Header("X-Request-ID", rid) // kembalikan ke client
		c.Next()
	}
}
```

**Dampak:** saat user melaporkan error, cukup minta `X-Request-ID` dari responsenya — seluruh jejak request bisa dicari.

---

## Metrics sederhana

Hitung request per status code + durasi — dasar dashboard & alerting:

```go
type Metrics struct {
	mu       sync.Mutex
	requests map[string]int64         // "GET /products 200" -> jumlah
	durations map[string]time.Duration // total durasi per route
}

func (m *Metrics) Record(method, path string, status int, d time.Duration) {
	m.mu.Lock()
	defer m.mu.Unlock()
	key := fmt.Sprintf("%s %s %d", method, path, status)
	m.requests[key]++
	m.durations[key] += d
}

// Endpoint scrape untuk Prometheus / cek manual
func (m *Metrics) Handler(c *gin.Context) {
	m.mu.Lock()
	defer m.mu.Unlock()
	c.JSON(200, gin.H{"requests": m.requests})
}
```

**Metrik yang wajib dipantau:**

| Metrik | Pertanyaan yang dijawab |
|--------|------------------------|
| `http_requests_total` | Berapa request? Naik/turun? |
| `http_request_duration_seconds` | Endpoint mana yang lambat? |
| `http_errors_total{code="5xx"}` | Seberapa sering error server? |
| `process_goroutines` | Ada goroutine bocor? |
| `db_open_connections` | Pool habis? |

> 💡 Format standar: **Prometheus**. Endpoint `/metrics` di-scrape tiap 15 detik lalu divisualkan di Grafana.

---

## Profiling dengan pprof

```go
import _ "net/http/pprof" // registrasi endpoint /debug/pprof

func main() {
	// Jalankan server pprof TERPISAH (jangan di port publik!)
	go func() {
		log.Println("pprof on :6060")
		log.Println(http.ListenAndServe("localhost:6060", nil))
	}()
	// ... server Gin utama
}
```

```bash
# Saat server jalan:
go tool pprof http://localhost:6060/debug/pprof/goroutine?debug=1   # goroutine bocor?
go tool pprof http://localhost:6060/debug/pprof/heap                # memori
go tool pprof http://localhost:6060/debug/pprof/profile?seconds=30  # CPU 30 detik
```

| Profil | Gunanya |
|--------|---------|
| `goroutine` | Mendeteksi goroutine bocor (jumlah terus naik) |
| `heap` | Menemukan alokasi memori berlebih |
| `profile` | Menemukan fungsi paling boros CPU |

> ⚠️ **pprof adalah pintu masuk admin** — hanya aktifkan di `localhost` / jaringan internal, **tidak pernah** diekspos ke publik.

---

## Load test dengan k6

**k6** mengukur performa di bawah tekanan — bukan sekadar "jalan":

```javascript
// loadtest/login.js
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "30s", target: 20 },  // naik ke 20 virtual user
    { duration: "1m",  target: 20 },  // tahan
    { duration: "30s", target: 0 },   // turunkan
  ],
  thresholds: {
    http_req_duration: ["p(95)<500"],   // 95% request < 500ms
    http_req_failed:   ["rate<0.01"],   // < 1% gagal
  },
};

export default function () {
  const res = http.get("http://localhost:8080/api/v1/products?page=1&limit=20");
  check(res, {
    "status 200": (r) => r.status === 200,
    "ada data":   (r) => JSON.parse(r.body).success === true,
  });
  sleep(1); // jeda antar request
}
```

```bash
k6 run --out json=results.json loadtest/login.js
```

| Istilah | Arti |
|---------|------|
| **VU** | Virtual user — satu "pengguna" simultan |
| **p95** | 95% request selesai di bawah nilai itu (lebih informatif dari rata-rata) |
| **RPS** | Requests per second |
| **Threshold** | Batas lulus/tidaknya tes |

> 📌 **p95 lebih penting dari rata-rata** — rata-rata bisa tertipu oleh 1 request cepat yang menutupi 1 request lambat.

---

## Pola optimasi yang umum

| Gejala | Penyebab umum | Solusi |
|--------|---------------|--------|
| p95 tinggi, RPS rendah | Query tanpa index / N+1 | Tambah index, JOIN/batch |
| Memori terus naik | Goroutine bocor | Cek `pprof/goroutine` |
| Koneksi DB habis | Pool kecil / leak `rows` | `SetMaxOpenConns`, `defer rows.Close()` |
| 429 menumpuk | Rate limit terlalu ketat | Sesuaikan burst/limit |
| 5xx lonjakan | Timeout eksternal | `context.WithTimeout` + retry |

**Urutan optimasi yang benar:** **ukur dulu** (metrics/pprof) → temukan bottleneck → ubah satu hal → **ukur lagi**. Jangan mengoptimalkan tanpa data.

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d db api seed

# 1) Struktur log + request ID
curl -si -H "X-Request-ID: trace-17" http://localhost:8080/api/v1/products | grep -i x-request-id
podman logs gin-api_api_1 2>&1 | tail -3

# 2) Health & metrik (bila endpoint metrics tersedia)
curl -s http://localhost:8080/ready

# 3) Load test ringan (bila k6 terpasang)
# k6 run loadtest/products.js

# 4) Cek jumlah goroutine (tanpa pprof — lewat metrik bila ada)
# curl -s http://localhost:8080/metrics | grep goroutine
```

**Ekspektasi:** setiap request meninggalkan jejak log dengan `rid` yang sama dengan header responsenya — membuktikan correlation ID bekerja.

---

## Kesalahan umum

- Log berisi password/token → kebocoran data saat log dibagikan.
- pprof diekspos ke publik → celah keamanan serius.
- Mengoptimalkan tanpa mengukur → membuang waktu untuk hal yang bukan bottleneck.
- Hanya memantau rata-rata → p95/p99 yang melonjak tidak terlihat.
- Rate limit & timeout tidak diukur saat load test → baru ketahuan di produksi.
- Goroutine tanpa exit condition → bocor dan OOM.

---

## Rangkuman

- **Structured logging** (JSON/slog) + `request_id` memudahkan pencarian & korelasi.
- **Correlation ID** menghubungkan log lintas proxy → Gin → DB.
- **Metrics** (request, durasi, error, goroutine) adalah dasar observability.
- **pprof** menemukan goroutine bocor, memori, dan CPU — hanya untuk internal.
- **k6** mengukur p95, RPS, dan error rate di bawah beban nyata.
- **Ukur → temukan bottleneck → ubah satu hal → ukur lagi.**

---

## Latihan

1. Sebutkan 4 field wajib pada log request dan fungsinya.
2. Mengapa p95 lebih berguna dari rata-rata durasi?
3. Bagaimana cara melacak satu request dari Nginx sampai log aplikasi?
4. Kenapa pprof tidak boleh diekspos ke publik?
5. Tulis threshold k6: p95 < 300ms dan error rate < 0.5%.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Structured log** | Log berformat JSON yang mudah dicari. |
| **Correlation ID** | ID yang sama melintasi semua komponen. |
| **Metrics** | Pengukuran numerik berkelanjutan (count, durasi). |
| **pprof** | Profiler bawaan Go (CPU, memori, goroutine). |
| **p95 / p99** | Nilai di mana 95%/99% request lebih cepat. |
| **Load test** | Menguji performa di bawah beban buatan. |
| **VU** | Virtual user pada load test. |

**Lanjut ke [Pelajaran 18 — Proyek Akhir →](18-proyek-akhir.md)**
