# Pelajaran 6 — Middleware Lanjutan

> **Durasi:** ± 13 menit
> **Prasyarat:** Pelajaran 5 (middleware dasar, `c.Set`/`c.Next`/`Abort`)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Membuat middleware **Request ID** yang konsisten.
- Membuat middleware **logging durasi** request.
- Membuat middleware **API key** sederhana.
- Memasang middleware auth hanya pada group yang membutuhkan.
- Membuat middleware **CORS** dan **rate limiting**.
- Menentukan urutan pemasangan yang benar.

---

## 1. Middleware Request ID

Tiap request diberi identitas unik agar mudah dilacak di log (dan bisa diteruskan dari reverse proxy):

```go
const HeaderRequestID = "X-Request-ID"

func RequestID() gin.HandlerFunc {
	return func(c *gin.Context) {
		rid := c.GetHeader(HeaderRequestID)
		if rid == "" {
			rid = newRandomID()          // buat baru bila client tidak mengirim
		}
		c.Set("request_id", rid)         // simpan untuk middleware/handler lain
		c.Header(HeaderRequestID, rid)   // kembalikan ke client
		c.Next()
	}
}
```

> 💡 Bila reverse proxy sudah mengirim `X-Request-ID`, kita **meneruskannya** (bukan menimpa) — inilah dasar **correlation ID** di Pelajaran 17.

---

## 2. Middleware logging durasi

```go
func Logging() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.Request.URL.Path
		c.Next() // jalankan sisa rantai + handler
		log.Printf("%s %s %d %s rid=%s",
			c.Request.Method, path, c.Writer.Status(),
			time.Since(start).Round(time.Millisecond),
			c.GetString("request_id"),
		)
	}
}
```

`c.Writer.Status()` dibaca **sesudah** `c.Next()` — saat itu handler sudah menulis status. Pasang `RequestID` **sebelum** `Logging` supaya `rid` sudah tersedia.

---

## 3. Middleware API key

```go
func APIKey(key string) gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.GetHeader("X-API-Key") != key {
			c.AbortWithStatusJSON(401, gin.H{"success": false, "message": "API key tidak valid"})
			return
		}
		c.Next()
	}
}
```

Untuk data sensitif di context:

```go
c.Set("api_client", "partner-42")
```

---

## 4. Auth hanya pada group

```go
api := r.Group("/api/v1")

// Publik
api.GET("/products", prodH.List)

// Perlu login
authorized := api.Group("", Auth(authSvc))
authorized.GET("/profile", authH.Profile)

// Perlu peran admin
admin := authorized.Group("/admin", RequireRole("admin"))
admin.POST("/products", prodH.Create)
```

Route publik **tidak** melewati `Auth` — hemat pemeriksaan token dan tidak ada risiko route publik ikut terkunci.

---

## 5. CORS

Browser memblokir cross-origin kecuali server mengizinkan lewat header:

```go
func CORS(allowed []string) gin.HandlerFunc {
	set := map[string]bool{}
	for _, o := range allowed {
		set[o] = true
	}
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if origin != "" && set[origin] {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Vary", "Origin")
			c.Header("Access-Control-Allow-Headers", "Authorization, Content-Type")
			c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		}
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(204) // preflight selesai di sini
			return
		}
		c.Next()
	}
}
```

> ⚠️ Jangan asal memakai `*` bersamaan dengan kredensial — browser akan menolaknya. Sebutkan origin yang diizinkan secara eksplisit.

---

## 6. Rate limiting

Membatasi jumlah request per IP — sangat penting untuk endpoint login (anti brute force):

```go
func RateLimit(r rate.Limit, burst int) gin.HandlerFunc {
	limiters := map[string]*rate.Limiter{} // per IP
	var mu sync.Mutex

	return func(c *gin.Context) {
		ip := c.ClientIP()
		mu.Lock()
		l, ok := limiters[ip]
		if !ok {
			l = rate.NewLimiter(r, burst)
			limiters[ip] = l
		}
		mu.Unlock()

		if !l.Allow() {
			c.AbortWithStatusJSON(429, gin.H{
				"success": false, "message": "terlalu banyak permintaan",
			})
			return
		}
		c.Next()
	}
}
```

Pemasangan **hanya di login**:

```go
auth.POST("/login", RateLimit(5, 10), authH.Login) // 5 req/detik, burst 10
```

---

## Urutan yang disarankan

```go
r.Use(gin.Recovery())     // 1. paling luar: selamatkan dari panic
r.Use(RequestID())        // 2. supaya log berikutnya punya rid
r.Use(Logging())          // 3. mencatat semua, termasuk request yang diblokir
r.Use(CORS(origins))      // 4. jawab preflight sebelum auth
// lalu middleware per group: Auth -> RequireRole
```

> 📌 **Aturan:** Recovery paling luar, RequestID sebelum Logging, CORS sebelum auth (agar preflight tidak ditolak auth).

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d api db seed

# Request ID diteruskan & dikembalikan
curl -si http://localhost:8080/health | grep -i x-request-id

# Client mengirim sendiri -> dipakai ulang
curl -si -H "X-Request-ID: my-trace-1" http://localhost:8080/health | grep -i x-request-id

# Rate limit login: kirim 12 request cepat -> sebagian kena 429
for i in $(seq 1 12); do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://localhost:8080/api/v1/auth/login \
    -H "Content-Type: application/json" -d '{"username":"x","password":"y"}'
done; echo
```

**Ekspektasi:**

- Header `X-Request-ID` selalu muncul; nilai milik client dipertahankan.
- Loop login mencetak sebagian `429` setelah kuota habis.

---

## Kesalahan umum

- Memasang `Logging` sebelum `RequestID` → log tanpa `rid`.
- Rate limit global di semua endpoint → pengguna biasa ikut terhambat.
- CORS memakai `*` + credentials → browser menolak.
- Menyimpan limiter di map tanpa `sync.Mutex` → data race saat concurrent.

---

## Rangkuman

- **Request ID** memberi jejak tiap request; teruskan bila client sudah mengirim.
- **Logging durasi** membaca `c.Writer.Status()` sesudah `c.Next()`.
- **Auth & RBAC** dipasang per group agar route publik tetap terbuka.
- **CORS** mengizinkan origin secara eksplisit dan menjawab preflight `OPTIONS`.
- **Rate limit** per IP melindungi endpoint sensitif seperti login (balas `429`).
- Urutan: Recovery → RequestID → Logging → CORS → Auth → RBAC.

---

## Latihan

1. Tulis middleware yang menyimpan waktu mulai dan menampilkan durasi di handler.
2. Kenapa `RequestID` harus dipasang sebelum `Logging`?
3. Batasi endpoint `/report` maksimal 3 request per detik per IP.
4. Apa yang terjadi bila CORS memakai `Access-Control-Allow-Origin: *` dengan credentials?
5. Kapan `c.AbortWithStatusJSON(429, ...)` lebih baik dibanding mengembalikan 200 lambat?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Request ID** | Identitas unik satu request untuk dilacak. |
| **Correlation ID** | ID yang sama diteruskan lintas layanan/proxy. |
| **CORS** | Aturan browser soal request lintas origin. |
| **Preflight** | Permintaan `OPTIONS` sebelum request CORS nyata. |
| **Rate limiting** | Membatasi jumlah request per periode. |

**Lanjut ke [Pelajaran 7 — Struktur Aplikasi Gin →](07-struktur-aplikasi.md)**
