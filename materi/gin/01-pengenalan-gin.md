# Pelajaran 1 — Pengenalan Gin & HTTP Server

> **Durasi:** ± 12 menit
> **Prasyarat:** dasar Go (struct, interface, error), dasar HTTP (request, response, status code)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan apa itu Gin dan kapan memakainya dibanding `net/http` standar.
- Membuat instance Gin dengan `gin.Default()` dan `gin.New()`.
- Menjalankan HTTP server lewat `Run()`.
- Menjelaskan peran `gin.Context` dan handler function.
- Mengirim response dengan `c.String()`, `c.JSON()`, `c.Data()`, dan `c.Status()`.
- Memilih HTTP status code yang tepat.

---

## Cerita pembuka: memasak tanpa peralatan lengkap

`net/http` Go itu seperti **dapur lengkap tapi tanpa resep**. Semua peralatan ada — kamu bisa memasak apa saja. Tapi setiap kali mau bikin menu, kamu mengukur bumbu dari nol: parsing URL, membaca parameter, menyusun JSON, menangani error.

**Gin adalah resep + peralatan siap pakai di dapur yang sama.** Kamu tetap memakai Go dan `net/http` di baliknya, tapi urusan routing, binding, middleware, dan response sudah disiapkan — kamu tinggal fokus ke logika bisnis.

> **Gin = framework web di atas `net/http` Go** yang mempermudah routing, binding request, middleware, dan pengiriman response.

---

## Kenapa Gin?

| Aspek | `net/http` standar | Gin |
|-------|-------------------|-----|
| Routing | Pola `"{id}"` (Go 1.22+) | Lebih ekspresif, route group, wildcard |
| Binding | Parsing manual | `ShouldBindJSON` dll. otomatis |
| Validasi | Manual per field | Tag `binding:"required"` |
| Middleware | Wrapper `http.Handler` | Rantai `gin.HandlerFunc` ringkas |
| Kecepatan | Sangat cepat | Sangat cepat (benchmark tinggi) |
| Komunitas | Bawaan Go | Ekosistem luas, banyak contoh |

Gin tetap **sangat cepat** — ia tidak menambah lapisan berat. Itulah alasan ia jadi salah framework Go paling populer.

---

## Instalasi

Gin dipasang lewat Go modules. Di sample project sudah termasuk, tapi untuk proyek baru:

```bash
mkdir my-api && cd my-api
go mod init example.com/my-api
go get github.com/gin-gonic/gin
```

---

## Server Gin pertama kamu

```go
package main

import "github.com/gin-gonic/gin"

func main() {
	// gin.Default() = engine + middleware bawaan (Logger & Recovery)
	r := gin.Default()

	r.GET("/", func(c *gin.Context) {
		c.String(200, "Halo dari Gin!")
	})

	// Run() memblokir (blocking) sampai server berhenti
	r.Run(":8080")
}
```

Jalankan lalu buka:

```bash
go run main.go
# terminal lain:
curl -i http://localhost:8080
```

**Ekspektasi:** `HTTP/1.1 200 OK` dengan body `Halo dari Gin!`, dan di terminal server muncul log akses dari middleware Logger bawaan.

---

## `gin.Default()` vs `gin.New()`

| | `gin.Default()` | `gin.New()` |
|---|---|---|
| Middleware bawaan | `Logger` + `Recovery` | Tidak ada |
| Cocok untuk | Development & produksi sederhana | Kamu ingin urutan middleware penuh terkendali |
| Panic handling | Otomatis ditangani Recovery | Harus kamu tambahkan sendiri |

```go
// Tanpa middleware bawaan — pasang manual sesuai kebutuhan
r := gin.New()
r.Use(gin.Recovery()) // tetap aman dari panic
```

> 💡 Sample project memakai `gin.New()` lalu memasang `RequestID` + `Logging` sendiri, supaya urutannya jelas dan log bisa membawa request ID (Pelajaran 6).

---

## Gin Engine dan `gin.Context`

- **`gin.Engine`** = server/router tempat kamu mendaftarkan route (`r.GET`, `r.POST`).
- **`gin.Context`** = **objek per-request**. Satu context lahir untuk tiap request dan mati setelah request selesai. Ia membawa:
  - request (param, query, body, header)
  - response writer
  - penyimpanan nilai (`c.Set` / `c.Get`)

**Handler function** adalah fungsi yang menerima `*gin.Context`:

```go
func hello(c *gin.Context) {
	c.String(200, "Halo")
}
r.GET("/halo", hello)
```

> ⚠️ **Jangan simpan `gin.Context` di variabel global atau pakai setelah request selesai** — ia hanya valid selama request berjalan.

---

## Mengirim Response

```go
r.GET("/responses", func(c *gin.Context) {
	// 1. String polos
	c.String(200, "Halo, %s!", "dunia")

	// 2. JSON (paling umum untuk API)
	c.JSON(200, gin.H{
		"nama":  "Budi",
		"umur":  30,
	})

	// 3. Data biner (mis. file)
	c.Data(200, "image/png", []byte{0x89, 0x50, 0x4E, 0x47})

	// 4. Hanya status tanpa body
	c.Status(204)
})
```

| Method | Kegunaan |
|--------|----------|
| `c.String(code, format, args...)` | Response teks biasa |
| `c.JSON(code, obj)` | Response JSON (objek Go di-serialize) |
| `c.Data(code, contentType, data)` | Response biner/berkhasiat khusus |
| `c.Status(code)` | Hanya mengirim status code |

---

## HTTP status code yang umum

| Code | Arti | Contoh pemakaian |
|------|------|------------------|
| `200` | OK | GET/PUT/PATCH sukses |
| `201` | Created | POST berhasil membuat data |
| `204` | No Content | DELETE sukses tanpa body |
| `400` | Bad Request | Request tidak valid / gagal binding |
| `401` | Unauthorized | Belum login / token salah |
| `403` | Forbidden | Login tapi tidak berizin |
| `404` | Not Found | Data/route tidak ada |
| `409` | Conflict | Username sudah dipakai |
| `413` | Payload Too Large | Upload melebihi batas |
| `429` | Too Many Requests | Kena rate limit |
| `500` | Internal Server Error | Error tak terduga di server |

> 📌 **Aturan emas:** jangan balas error dengan `200`. Client membutuhkan status code untuk tahu apa yang terjadi.

---

## Lab

Jalankan sample project (atau buat file kecil sendiri), lalu amati:

```bash
cd examples/gin-api
podman compose up --build -d api db seed

# Health check
curl -i http://localhost:8080/health

# Response JSON
curl -s http://localhost:8080/ | python3 -m json.tool

# Route tak dikenal (NoRoute)
curl -i http://localhost:8080/tidak-ada
```

**Ekspektasi:**

- `/health` → `200` + `{"status":"ok"}`
- `/` → `200` + JSON berisi `message` dan `docs`
- `/tidak-ada` → `404` dengan JSON `{"success":false,...}` (dibahas di Pelajaran 8)

---

## Kesalahan umum

- Memanggil `r.Run()` dari dalam goroutine tanpa kebutuhan — `Run()` memang dirancang memblokir `main`.
- Memakai `200` untuk semua response termasuk error — client jadi tidak bisa membedakan sukses/gagal.
- Menyimpan `gin.Context` untuk dipakai nanti setelah request selesai — context hanya valid selama request.
- Bingung `gin.Default()` kenapa mencetak log warna-warni — itu middleware Logger bawaan; matikan dengan `gin.SetMode(gin.ReleaseMode)` di produksi.

---

## Rangkuman

- **Gin = framework di atas `net/http`** untuk routing, binding, middleware, dan response.
- `gin.Default()` menyertakan Logger + Recovery; `gin.New()` tanpa keduanya.
- `gin.Engine` mendaftarkan route; `gin.Context` adalah objek per-request.
- Handler selalu berupa `func(c *gin.Context)`.
- Response utama: `c.String`, `c.JSON`, `c.Data`, `c.Status`.
- Status code harus mencerminkan kondisi nyata — `201` untuk create, `404` untuk tak ada, `500` untuk error server.

---

## Latihan

1. Tulis 2 kalimat menjelaskan apa itu Gin ke teman yang baru belajar Go.
2. Sebutkan 3 perbedaan `gin.Default()` dan `gin.New()`.
3. Buat endpoint `GET /health` yang mengembalikan JSON `{"status":"ok"}` dengan status `200`.
4. Kapan kamu memakai `c.Status(204)` dibanding `c.JSON(204, nil)`?
5. Jalankan `curl -i http://localhost:8080/tidak-ada` — berapa status codenya dan kenapa?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Gin** | Framework web Go di atas `net/http`. |
| **Engine** | Objek router/server tempat mendaftarkan route. |
| **gin.Context** | Objek per-request berisi request, response writer, dan penyimpanan nilai. |
| **Handler function** | Fungsi `func(c *gin.Context)` yang menangani satu route. |
| **Middleware** | Fungsi penyangga yang berjalan sebelum/sesudah handler. |
| **Status code** | Kode 3 digit yang menjelaskan hasil request. |

**Lanjut ke [Pelajaran 2 — Routing & Parameter →](02-routing-dan-parameter.md)**
