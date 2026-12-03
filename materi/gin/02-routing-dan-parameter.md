# Pelajaran 2 — Routing & Parameter

> **Durasi:** ± 12 menit
> **Prasyarat:** Pelajaran 1

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Mendaftarkan route untuk tiap HTTP method (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- Membaca **path parameter** (`/:id`) dan **query parameter**.
- Mengelompokkan route dengan `Group()` termasuk group bersarang.
- Menyajikan file statis dan melakukan redirect.
- Menangani path tak dikenal dengan `NoRoute()` / `NoMethod()`.
- Menghindari route conflict.

---

## HTTP method routing

Satu URL bisa punya arti berbeda per method:

```go
r.GET("/products",    listProducts)    // baca
r.POST("/products",   createProduct)   // buat
r.GET("/products/:id", showProduct)    // detail
r.PUT("/products/:id", updateProduct)  // ganti penuh
r.PATCH("/products/:id", patchProduct) // ganti sebagian
r.DELETE("/products/:id", deleteProduct)
```

| Method | makna REST |
|--------|-----------|
| `GET` | Baca data (tidak mengubah) |
| `POST` | Buat data baru |
| `PUT` | Ganti seluruh field |
| `PATCH` | Ganti sebagian field |
| `DELETE` | Hapus data |

---

## Path parameter

Tanda `:` menandai bagian URL yang berubah-ubah:

```go
r.GET("/products/:id", func(c *gin.Context) {
	id := c.Param("id") // selalu string
	c.String(200, "produk id = "+id)
})
```

```bash
curl http://localhost:8080/products/42   # produk id = 42
```

`c.Param` selalu mengembalikan **string**. Untuk angka, konversi dan tangani error (lihat Pelajaran 3 untuk binding URI yang lebih rapi).

---

## Query string

Bagian setelah `?` dibaca dengan `c.Query`:

```go
r.GET("/search", func(c *gin.Context) {
	q := c.Query("q")           // ?q=laptop
	page := c.DefaultQuery("page", "1") // default bila kosong
	c.String(200, "q=%s page=%s", q, page)
})
```

```bash
curl "http://localhost:8080/search?q=laptop&page=2"
```

---

## Route group dengan `Group()`

Group memungkinkan **prefix bersama** dan **middleware bersama** untuk sekumpulan route:

```go
api := r.Group("/api/v1")
{
	api.GET("/products", listProducts)
	api.POST("/products", createProduct)
}

admin := r.Group("/admin")
{
	admin.Use(authMiddleware()) // middleware khusus group ini
	admin.GET("/stats", stats)
}
```

Group bisa **bersarang** — group anak mewarisi prefix & middleware induk:

```go
v1 := r.Group("/api")
{
	v1.GET("/products", list)          // /api/products
	v1.GET("/users", listUsers)        // /api/users

	admin := v1.Group("/admin")        // anak dari /api
	{
		admin.DELETE("/products/:id", remove) // /api/admin/products/:id
	}
}
```

> 💡 **Versioning API** memakai group: `/api/v1`, `/api/v2` — begitu ada perubahan besar, kamu cukup menambah group baru tanpa merusak klien lama.

---

## Static file dan redirect

```go
// Sajikan isi folder ./web pada /static/...
r.Static("/static", "./web")

// Sajikan satu file
r.StaticFile("/favicon.ico", "./web/favicon.ico")

// Redirect
r.GET("/old", func(c *gin.Context) {
	c.Redirect(301, "/new")
})
```

```bash
curl -i http://localhost:8080/static/index.html
curl -i http://localhost:8080/old   # -> Location: /new
```

---

## `NoRoute()` dan `NoMethod()`

```go
r.NoRoute(func(c *gin.Context) {
	c.JSON(404, gin.H{"success": false, "message": "route tidak ditemukan"})
})

r.NoMethod(func(c *gin.Context) {
	c.JSON(405, gin.H{"success": false, "message": "method tidak diizinkan"})
})
```

Tanpa ini, path asing dijawab 404 polos dari Gin. Dengan ini kamu bisa menjaga **bentuk response konsisten** (dibahas tuntas di Pelajaran 8).

---

## Route conflict dan urutan

- Dua route dengan **method + path identik** → **panic saat startup** (Gin sengaja gagal cepat).
- Route statis vs parametrik bisa bentrok bila tertulis salah:

```go
r.GET("/products/new", showNew)   // statis — didahulukan
r.GET("/products/:id", showByID)  // parametrik
```

- **Jangan** membuat `/products/:id` dan `/products/:name` — keduanya dianggap bentrok karena bentuk path sama.
- Wildcard `*filepath` hanya boleh di **ujung** path (`/static/*filepath`).

> 📌 Prinsip: **tulis route spesifik sebelum umum**, dan pastikan tidak ada dua route dengan bentuk path sama pada method yang sama.

---

## Lab

Amati route yang terdaftar pada sample project:

```bash
cd examples/gin-api
podman compose up --build -d api db seed

# Route dasar
curl -s http://localhost:8080/
curl -s http://localhost:8080/health

# Path parameter + query
curl -s "http://localhost:8080/api/v1/products/1"
curl -s "http://localhost:8080/api/v1/products?page=1&limit=5&status=active"

# Route group admin (tanpa token -> ditolak, dibahas Pelajaran 9/10)
curl -i -X POST http://localhost:8080/api/v1/admin/products
```

**Ekspektasi:**

- `/` dan `/health` → `200`
- `/api/v1/products/1` → `200` (ada data) atau `404` (belum ada)
- `/api/v1/admin/products` tanpa token → `401`

---

## Kesalahan umum

- Menulis `/products/:id` dan `/products/:userId` → panic karena bentrok.
- Menganggap `c.Param("id")` berupa angka — selalu string.
- Lupa bahwa group tidak otomatis membatasi method; route tetap didaftarkan per method.
- Membuat route `/getProducts` (kata kerja) — REST memakai kata benda + method.

---

## Rangkuman

- Route didaftarkan per method: `GET/POST/PUT/PATCH/DELETE`.
- Path parameter memakai `/:id` dan dibaca `c.Param` (string).
- Query parameter dibaca `c.Query` / `c.DefaultQuery`.
- `Group()` membuat prefix + middleware bersama; mendukung bersarang untuk versioning.
- `Static`/`StaticFile` menyajikan file; `Redirect` memindahkan client.
- `NoRoute`/`NoMethod` menjaga respons konsisten.
- Dua route berbentuk sama pada method sama → **panic**; tulis yang spesifik lebih dulu.

---

## Latihan

1. Buat route `GET /api/v1/products/:id` yang menampilkan id dari URL.
2. Buat group `/api/v1` berisi `GET /products` dan `POST /products`.
3. Bagaimana cara membedakan request `/products/42` (param) dan `/products/new` (statis)?
4. Tulis `NoRoute` yang mengirim JSON `{"success":false,"message":"tidak ada"}`.
5. Kenapa `c.Param("id")` tidak bisa langsung dijadikan `int64`?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Route** | Pasangan method + path yang dilayani server. |
| **Path parameter** | Bagian URL berubah-ubah (`/:id`). |
| **Query parameter** | Pasangan key=value setelah `?`. |
| **Route group** | Sekumpulan route dengan prefix & middleware bersama. |
| **Versioning** | Memisahkan versi API (`/api/v1`, `/api/v2`). |
| **NoRoute** | Handler untuk path yang tidak terdaftar. |

**Lanjut ke [Pelajaran 3 — Request Binding →](03-request-binding.md)**
