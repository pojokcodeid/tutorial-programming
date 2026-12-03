# Pelajaran 16 — Security & Production Readiness

> **Durasi:** ± 14 menit
> **Prasyarat:** Pelajaran 6 (middleware CORS/rate limit), Pelajaran 9–10 (auth)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menerapkan **CORS** dengan konfigurasi aman.
- Mengatur **trusted proxy** agar IP client benar di belakang proxy.
- Memasang **rate limiting** dan **timeout**.
- Membuat **health check** & **readiness check**.
- Menulis **Dockerfile** dan **compose** yang benar untuk Gin.
- Menjalankan Gin di belakang **Nginx reverse proxy**.
- Menyusun checklist **production readiness**.

---

## CORS dengan konfigurasi aman

```go
func CORS(allowed []string) gin.HandlerFunc {
	set := map[string]bool{}
	for _, o := range allowed {
		set[o] = true
	}
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if origin != "" && set[origin] {
			c.Header("Access-Control-Allow-Origin", origin) // echo origin, BUKAN *
			c.Header("Vary", "Origin")
			c.Header("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Request-ID")
			c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
			c.Header("Access-Control-Max-Age", "600")
		}
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(204) // preflight selesai
			return
		}
		c.Next()
	}
}
```

| Praktik | Aman | Berbahaya |
|---------|------|-----------|
| Origin | Daftar eksplisit | `*` (semua origin) |
| Credentials | Origin spesifik + `Allow-Credentials: true` | `*` bersama credentials → browser menolak |
| Preflight | Jawab `OPTIONS` dengan `204` | Biarkan auth memproses preflight → ditolak |

---

## Trusted proxy

Di belakang Nginx, `c.ClientIP()` tanpa konfigurasi bisa membaca header **palsu** (siapa pun bisa mengirim `X-Forwarded-For`):

```go
// Hanya percaya header dari proxy tepercaya (IP Nginx)
r.SetTrustedProxies([]string{"127.0.0.1", "10.0.0.0/8"})
```

```yaml
# compose: aktifkan lewat env
environment:
  TRUST_PROXY: "true"
```

```go
if cfg.TrustProxy {
	// Di jaringan compose, proxy berada di subnet tertentu
	_ = r.SetTrustedProxies([]string{"172.16.0.0/12"})
}
```

> ⚠️ **Jangan** `SetTrustedProxies(nil)` atau mempercayai semua IP — attacker bisa memalsukan `X-Forwarded-For` untuk melewati rate limit / blacklist IP.

---

## Rate limiting & timeout

```go
// 1) Rate limit per IP — lindungi endpoint sensitif
auth.POST("/login", middleware.RateLimit(5, 10), authH.Login)

// 2) Timeout server (lihat Pelajaran 15)
srv := &http.Server{
	Addr:              ":8080",
	ReadHeaderTimeout: 5 * time.Second,  // cegah slowloris
	ReadTimeout:       15 * time.Second,
	WriteTimeout:      30 * time.Second,
	IdleTimeout:       60 * time.Second,
}

// 3) Timeout context untuk operasi panjang (DB, HTTP eksternal)
ctx, cancel := context.WithTimeout(c.Request.Context(), 3*time.Second)
defer cancel()
```

| Timeout | Fungsi |
|---------|--------|
| `ReadHeaderTimeout` | Batas baca header (anti slowloris) |
| `ReadTimeout` / `WriteTimeout` | Batas baca/tulis seluruh body |
| `IdleTimeout` | Batas koneksi keep-alive menganggur |
| `context.WithTimeout` | Batas operasi dalam handler (DB/API) |

---

## Health check & readiness check

Kontainer orkestrator (Kubernetes, Podman) butuh endpoint untuk memutuskan **apakah kontainer sehat** dan **apakah siap melayani**:

```go
// /health — proses hidup (tidak cek dependensi)
func (h *HealthHandler) Health(c *gin.Context) {
	c.JSON(200, gin.H{"status": "ok"})
}

// /ready — siap melayani (cek database)
func (h *HealthHandler) Ready(c *gin.Context) {
	ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
	defer cancel()
	if err := h.db.PingContext(ctx); err != nil {
		c.JSON(503, gin.H{"status": "not ready", "database": "down"})
		return
	}
	c.JSON(200, gin.H{"status": "ready", "database": "up"})
}
```

| Endpoint | Dipakai saat | Gagal → |
|----------|-------------|---------|
| `/health` | Restart kontainer | kontainer dianggap mati |
| `/ready` | Sebelum menerima trafik | kontainer dikeluarkan dari rotasi |

```yaml
# compose healthcheck
healthcheck:
  test: ["CMD", "wget", "-qO-", "http://localhost:8080/health"]
  interval: 10s
  timeout: 3s
  retries: 12
```

---

## Dockerfile untuk Gin

Multi-stage build — image akhir kecil dan aman:

```dockerfile
# Tahap build: image Go lengkap
FROM docker.io/library/golang:1.27-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download          # cache dependensi dulu
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

# Tahap runtime: hanya biner + sertifikat
FROM docker.io/library/alpine:3.20
RUN apk add --no-cache ca-certificates tzdata \
    && adduser -D -u 10001 app \
    && mkdir -p /app/uploads && chown -R app:app /app
WORKDIR /app
USER app                       # jalankan sebagai user non-root
COPY --from=build /out/api /usr/local/bin/api
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/api"]
```

| Praktik | Alasan |
|---------|--------|
| Multi-stage | Image akhir ± 20 MB, tanpa toolchain |
| `go mod download` terpisah | Lapisan cache — rebuild cepat |
| `CGO_ENABLED=0` | Biner statis, jalan di alpine |
| `USER app` | Tidak menjalankan sebagai root |
| `.dockerignore` | Kecualikan `.env`, `tests/`, `*.md` dari context |

> ⚠️ **`JWT_SECRET` tidak boleh di-bake ke image.** Lewat environment variable saat runtime.

---

## Reverse proxy dengan Nginx

```text
Client ──HTTPS──▶ Nginx :80 (TLS, rate limit, static) ──HTTP──▶ Gin :8080
```

```nginx
# nginx/reverse-proxy.conf
server {
    listen 80;
    server_name _;

    client_max_body_size 2m;          # batas upload — selaras dengan aplikasi

    location / {
        proxy_pass http://api:8080;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Request-ID      $request_id;   # kirim request ID

        proxy_connect_timeout 5s;
        proxy_read_timeout    30s;
        proxy_send_timeout    30s;
    }
}
```

**Mengapa di belakang proxy?**

| Tanggung jawab | Nginx | Gin |
|----------------|-------|-----|
| TLS/HTTPS | ✅ | — |
| Rate limit global, IP allowlist | ✅ | per endpoint |
| Static file / cache | ✅ | — |
| Compression (gzip) | ✅ | — |
| Logik aplikasi | — | ✅ |

---

## Checklist production readiness

- [ ] `JWT_SECRET` panjang & acak, hanya dari environment
- [ ] Password di-hash bcrypt
- [ ] HTTPS aktif (di proxy atau di Gin)
- [ ] `SetTrustedProxies` dikonfigurasi di belakang proxy
- [ ] Rate limit pada endpoint login/daftar
- [ ] `ReadHeaderTimeout` + timeout context diatur
- [ ] Health & readiness check tersedia
- [ ] Graceful shutdown aktif
- [ ] Log tidak memuat secret/password/token
- [ ] Graceful error: `500` tanpa detail internal
- [ ] Container berjalan sebagai **non-root**
- [ ] CORS dengan daftar origin eksplisit
- [ ] `.env` tidak masuk version control

---

## Lab

```bash
cd examples/gin-api
podman compose up --build

# 1) Health & readiness
curl -s http://localhost:8080/health
curl -s http://localhost:8080/ready

# 2) Lewat Nginx reverse proxy
curl -s http://localhost:8081/health
curl -si http://localhost:8081/api/v1/products | grep -i "x-request-id"

# 3) CORS preflight
curl -si -X OPTIONS http://localhost:8080/api/v1/products \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: GET" | head -5

# 4) Rate limit login
for i in $(seq 1 12); do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://localhost:8080/api/v1/auth/login \
    -H "Content-Type: application/json" -d '{"username":"x","password":"y"}'
done; echo

# 5) Non-root container
podman exec gin-api_api_1 id
```

**Ekspektasi:** `/health` & `/ready` `200`; proxy menyampaikan `X-Request-ID`; CORS mengembalikan header yang benar; rate limit menampilkan `429`; container berjalan sebagai user `app` (uid 10001), **bukan root**.

---

## Kesalahan umum

- CORS `*` bersama credentials → browser menolak.
- Lupa `SetTrustedProxies` → IP rate limit salah (atau bisa dipalsukan).
- Hanya ada `/health` tanpa `/ready` → pod diset ready walau database mati.
- `JWT_SECRET` di-bake ke image / di-commit.
- Dockerfile tanpa `USER` → container jalan sebagai root.
- Tidak ada timeout → request menggantung memakan koneksi.

---

## Rangkuman

- **CORS**: origin eksplisit, jawab preflight, hindari `*` + credentials.
- **Trusted proxy** wajib di belakang Nginx agar IP & rate limit benar.
- **Timeout**: server (`ReadHeaderTimeout` dll.) + per-request (`context.WithTimeout`).
- **`/health`** = proses hidup; **`/ready`** = siap melayani (cek DB).
- **Dockerfile** multi-stage + user non-root + secret via env.
- **Nginx** menangani TLS/rate limit global/static; **Gin** menangani logika.
- Gunakan **checklist** sebelum menganggap aplikasi layak produksi.

---

## Latihan

1. Kenapa `Access-Control-Allow-Origin: *` berbahaya bersama credentials?
2. Apa risiko tidak mengonfigurasi `SetTrustedProxies`?
3. Bedakan `/health` dan `/ready` — masing-masing untuk siapa?
4. Sebutkan 3 alasan memakai multi-stage Dockerfile.
5. Mengapa `JWT_SECRET` tidak boleh ada di dalam image?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **CORS** | Aturan browser soal request lintas origin. |
| **Trusted proxy** | Daftar proxy yang header-nya boleh dipercaya. |
| **Health check** | Uji apakah proses masih hidup. |
| **Readiness check** | Uji apakah siap menerima trafik. |
| **Reverse proxy** | Server perantara yang meneruskan request. |
| **Non-root** | Menjalankan proses tanpa hak admin. |
| **Slowloris** | Serangan mempertahankan koneksi terbuka. |

**Lanjut ke [Pelajaran 17 — Observability & Performance →](17-observability-performance.md)**
