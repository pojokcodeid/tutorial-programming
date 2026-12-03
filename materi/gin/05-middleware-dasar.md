# Pelajaran 5 — Middleware Dasar

> **Durasi:** ± 13 menit
> **Prasyarat:** Pelajaran 2–4, memahami konsep closure/binding fungsi di Go

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan apa itu middleware dan rantai middleware.
- Memasang middleware global, pada route group, dan pada satu route.
- Membedakan `gin.Default()` dan `gin.New()` dari sisi middleware.
- Membuat middleware sendiri.
- Memakai `c.Next()` dan `c.Abort()`.
- Menyimpan & mengambil data request dengan `c.Set()` / `c.Get()`.
- Memahami urutan eksekusi middleware.

---

## Apa itu middleware?

**Middleware** adalah fungsi penyangga yang berjalan **sebelum dan/atau sesudah** handler. Semua request melewatinya dulu.

```text
Request ──▶ [Middleware 1] ──▶ [Middleware 2] ──▶ [Handler] ──▶ Response
                 │                  │                 │
                 └──────── log, auth, CORS, dst ───────┘
```

Cocok untuk: logging, autentikasi, CORS, rate limit, request ID, dan penanganan error.

---

## Bentuk middleware di Go/Gin

Middleware berupa fungsi yang **menerima `gin.HandlerFunc` dan mengembalikannya** (pola decorator/closure):

```go
func MyMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// ---- SEBELUM handler ----
		c.Next() // lanjut ke middleware/handler berikutnya
		// ---- SESUDAH handler ----
	}
}
```

---

## Tiga cakupan pemasangan

```go
// 1) GLOBAL — untuk semua route
r := gin.Default()
r.Use(Logger(), RequestID())

// 2) GROUP — hanya untuk route dalam group
api := r.Group("/api", Auth()) // Auth hanya untuk /api/*
admin := r.Group("/admin")
admin.Use(RequireAdmin())

// 3) SATU ROUTE — hanya untuk handler itu
r.GET("/report", SlowReport(), reportHandler)
```

| Cakupan | Fungsi | Cocok untuk |
|---------|--------|-------------|
| Global | `r.Use(...)` | Logging, CORS, Request ID |
| Group | `group.Use(...)` | Auth, RBAC per area |
| Route | `r.GET(path, mw, h)` | Fitur khusus (mis. rate limit login) |

---

## `gin.Default()` vs `gin.New()`

```go
gin.Default() // = gin.New() + gin.Logger() + gin.Recovery()
gin.New()     // bersih — kamu tentukan sendiri middleware-nya
```

- `gin.Logger()` mencatat setiap request (method, path, status, durasi).
- `gin.Recovery()` menangkap **panic** agar server tidak mati.

Memakai `gin.New()` memberi kamu **kontrol urutan** — penting saat log harus membawa request ID yang dibuat middleware pertama.

---

## `c.Next()` dan `c.Abort()`

```go
func Guard() gin.HandlerFunc {
	return func(c *gin.Context) {
		if !authorized(c) {
			c.AbortWithStatusJSON(401, gin.H{"error": "belum login"})
			return // TIDAK memanggil c.Next() -> handler tidak jalan
		}
		c.Next() // lanjutkan rantai
		// kode di sini berjalan SESUDAH handler selesai
	}
}
```

| Fungsi | Efek |
|--------|------|
| `c.Next()` | Lanjut ke middleware/handler berikutnya |
| `c.Abort()` | **Hentikan** rantai — handler berikutnya tidak dipanggil |
| `c.AbortWithStatusJSON(code, obj)` | Hentikan rantai + langsung kirim response |

> ⚠️ Setelah `Abort`, **jangan lanjut memanggil `c.Next()`** — dan ingat bahwa kode sesudah `c.Next()` tetap berjalan di middleware itu sendiri.

---

## `c.Set()` dan `c.Get()`

Context menyimpan **nilai per-request** — cara paling umum meneruskan data antar middleware → handler (mis. hasil autentikasi).

```go
// Middleware: simpan
c.Set("request_id", "abc-123")
c.Set("claims", myClaims)

// Handler: ambil
rid := c.GetString("request_id")          // string
claims, _ := c.Get("claims")              // any -> perlu type assertion
id := c.GetString("request_id")
```

> 💡 Karena context **per-request**, tidak ada risiko data bocor antar request yang berjalan bersamaan.

---

## Urutan eksekusi

```go
r.Use(A(), B())
r.GET("/x", C(), handler)
```

```text
SEBELUM:  A → B → C → handler
SESUDAH:  handler → C → B → A   (setelah c.Next() masing-masing)
```

Middleware pertama yang terpasang adalah **paling luar**. Pahami urutan ini saat menumpuk logging + auth + CORS.

---

## Lab — buat dua middleware kecil

```go
package main

import (
	"log"
	"time"

	"github.com/gin-gonic/gin"
)

// RequestID menanam ID sederhana ke context.
func RequestID() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Set("rid", "req-1")
		c.Next()
	}
}

// Timing mencatat durasi request SESUDAH handler selesai.
func Timing() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		c.Next()
		log.Printf("%s %s -> %d (%s)", c.Request.Method, c.Request.URL.Path,
			c.Writer.Status(), time.Since(start))
	}
}

func main() {
	r := gin.New()
	r.Use(gin.Recovery(), RequestID(), Timing())

	r.GET("/ping", func(c *gin.Context) {
		c.String(200, "pong rid=%v", c.GetString("rid"))
	})
	r.Run(":8080")
}
```

```bash
curl http://localhost:8080/ping
# terminal server: GET /ping -> 200 (...)
```

**Ekspektasi:** response membawa `rid=req-1` dan terminal mencetak durasi — membuktikan `Timing` berjalan **sesudah** handler (karena status sudah terisi).

---

## Kesalahan umum

- Lupa `c.Next()` → rantai berhenti, handler tidak pernah dipanggil.
- Memanggil `c.Abort()` tapi tetap `c.Next()` → perilaku membingungkan.
- Menaruh auth di global padahal hanya perlu di group `/admin` → route publik ikut terkunci.
- Mengambil nilai context tanpa type assertion yang benar → `nil` tak terduga.

---

## Rangkuman

- **Middleware** = fungsi `func(c *gin.Context)` yang membungkus handler.
- Pemasangan: global (`r.Use`), group (`group.Use`), atau per-route.
- `gin.Default()` = `gin.New()` + Logger + Recovery.
- `c.Next()` melanjutkan; `c.Abort()` menghentikan rantai.
- `c.Set()`/`c.Get()` menyimpan data per-request (mis. hasil auth).
- Urutan: middleware pertama = paling luar; sesudah handler berjalan berbalik arah.

---

## Latihan

1. Gambar urutan eksekusi untuk `r.Use(A(), B())` + `r.GET("/x", C(), h)`.
2. Tulis middleware yang memblokir request tanpa header `X-API-Key` dengan `401`.
3. Kapan `c.Next()` wajib dipanggil dan kapan tidak?
4. Simpan waktu mulai request di context, lalu tampilkan durasi di handler.
5. Kenapa auth lebih cocok di group dibanding global?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Middleware** | Fungsi penyangga sebelum/sesudah handler. |
| **Middleware chain** | Urutan middleware yang dilalui satu request. |
| **`c.Next()`** | Melanjutkan rantai ke berikutnya. |
| **`c.Abort()`** | Menghentikan rantai (handler berikutnya batal). |
| **Context value** | Nilai per-request yang disimpan via `c.Set`/`c.Get`. |

**Lanjut ke [Pelajaran 6 — Middleware Lanjutan →](06-middleware-lanjutan.md)**
