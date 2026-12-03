# Pelajaran 3 — Request Binding

> **Durasi:** ± 12 menit
> **Prasyarat:** Pelajaran 2, memahami struct & tag Go

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Memetakan request ke struct lewat `ShouldBind*` yang tepat.
- Memakai tag `json`, `form`, `uri`, dan `header`.
- Membedakan `Bind` dan `ShouldBind`.
- Membuat DTO (Data Transfer Object) untuk request.
- Menangani binding error dengan response yang konsisten.

---

## Apa itu binding?

**Binding** = proses mengisi struct dari data request secara otomatis. Tanpa binding, kamu parsing manual:

```go
// TANPA binding — verbose & mudah salah
var input struct {
	Name  string `json:"name"`
	Price int    `json:"price"`
}
if err := json.NewDecoder(c.Request.Body).Decode(&input); err != nil { ... }
```

```go
// DENGAN binding — satu baris
var input CreateProductInput
if err := c.ShouldBindJSON(&input); err != nil { ... }
```

---

## Pilihan `ShouldBind*`

| Method | Sumber data | Biasa untuk |
|--------|------------|-------------|
| `ShouldBindJSON(&x)` | Body JSON | POST/PUT payload |
| `ShouldBindQuery(&x)` | Query string (`?a=1`) | Filter, pagination |
| `ShouldBindUri(&x)` | Path parameter (`/:id`) | ID di URL |
| `ShouldBindHeader(&x)` | Header HTTP | API key, versi klien |
| `ShouldBind(&x)` | Otomatis: JSON bila `Content-Type: application/json`, selain itu form | Serbaguna |
| `ShouldBindForm(&x)` | Form-urlencoded / multipart | Form HTML, upload |

> 💡 `ShouldBind*` **mengembalikan error** (aman), sedangkan `Bind*` akan **mematikan request** dengan 400 bila gagal. Untuk API yang ingin mengontrol response, pakai **`ShouldBind*`**.

---

## Tag pada struct

Tag memberi tahu Gin **field mana** yang diisi dari **bagian request mana**:

```go
type CreateProductInput struct {
	Name   string `json:"name" form:"name"`
	Price  int    `json:"price" form:"price"`
	Stock  int    `json:"stock" form:"stock"`
}

type IDParam struct {
	ID int64 `uri:"id"`
}

type ListQuery struct {
	Page  int    `form:"page"`
	Limit int    `form:"limit"`
	Q     string `form:"q"`
}

type AuthHeader struct {
	APIKey string `header:"X-API-Key"`
}
```

| Tag | Dibaca dari |
|-----|------------|
| `json:"name"` | Field JSON body |
| `form:"name"` | Form field / query parameter |
| `uri:"id"` | Path parameter `:id` |
| `header:"X-API-Key"` | Header HTTP |

---

## Contoh nyata per sumber data

```go
// 1) JSON body — buat produk
r.POST("/products", func(c *gin.Context) {
	var in CreateProductInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}
	c.JSON(201, in)
})

// 2) Query — filter & pagination
r.GET("/products", func(c *gin.Context) {
	var q ListQuery
	if err := c.ShouldBindQuery(&q); err != nil { ... }
	// q.Page, q.Limit, q.Q sudah terisi (atau nol bila tidak dikirim)
})

// 3) URI — ambil ID
r.GET("/products/:id", func(c *gin.Context) {
	var p IDParam
	if err := c.ShouldBindUri(&p); err != nil { ... }
	// p.ID sudah berupa int64
})

// 4) Header — API key
r.Use(func(c *gin.Context) {
	var h AuthHeader
	_ = c.ShouldBindHeader(&h)
	// h.APIKey
})
```

---

## DTO: memisahkan payload dari model

**Model** mewakili data di database; **DTO** mewakili bentuk payload HTTP. Keduanya sengaja dipisah agar perubahan API tidak memaksa mengubah skema database (dan sebaliknya).

```go
// internal/dto/dto.go
type CreateProductRequest struct {
	Name  string `json:"name"  binding:"required,min=3"`
	Price int64  `json:"price" binding:"required,gt=0"`
	Stock int    `json:"stock" binding:"gte=0"`
}
```

```go
// Handler memakai DTO, lalu memetakannya ke model
var in dto.CreateProductRequest
if err := c.ShouldBindJSON(&in); err != nil { ... }
product := model.Product{Name: in.Name, Price: in.Price, Stock: in.Stock}
```

> 📌 Dengan begini field rahasia (mis. `password_hash`, `created_by`) tidak pernah ikut ter-serialize ke JSON.

---

## Binding error dan response yang konsisten

Saat binding gagal, error berisi detail teknis (nama field + tag). Untuk client, kamu biasanya ingin **pesan yang rapi**. Pola lengkapnya dibahas di Pelajaran 4 & 8; intinya:

```go
if err := c.ShouldBindJSON(&in); err != nil {
	// Jangan kirim mentah err.Error() yang penuh detail internal
	c.JSON(400, gin.H{"success": false, "message": "permintaan tidak valid"})
	return
}
```

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d api db seed

# Bind JSON — buat produk (login admin dulu, token dari /auth/login)
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

curl -s -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Laptop","price":10000000,"stock":2,"status":"active"}'

# Bind query — daftar + filter
curl -s "http://localhost:8080/api/v1/products?page=1&limit=2&sort=price&order=desc"

# Bind URI — detail produk
curl -s http://localhost:8080/api/v1/products/1

# Bind gagal (price negatif) -> 400 + field errors
curl -s -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Laptop","price":-1,"stock":1,"status":"active"}'
```

**Ekspektasi:** permintaan valid mengembalikan `201`/`200` dengan `data`; permintaan invalid mengembalikan `400` dengan objek `errors`.

---

## Kesalahan umum

- Memakai tag `json` untuk query — query membaca tag `form`.
- Lupa `Content-Type: application/json` saat pakai `ShouldBindJSON` (Gin bisa menolak).
- Memakai `Bind` (yang mematikan request) padahal ingin mengontrol pesan error sendiri.
- Memakai model database langsung sebagai request — field rahasia bisa bocor.

---

## Rangkuman

- **Binding** memetakan request ke struct otomatis.
- Pilih `ShouldBindJSON` / `Query` / `Uri` / `Header` / `Form` sesuai sumber data.
- Tag: `json`, `form`, `uri`, `header`.
- `ShouldBind*` mengembalikan error; `Bind*` mematikan request dengan 400.
- Pakai **DTO** terpisah dari model agar kontrak API & skema DB lepas satu sama lain.

---

## Latihan

1. Bedakan `ShouldBindJSON` dan `ShouldBindQuery` — masing-masing membaca dari mana?
2. Tulis struct `LoginInput` dengan tag untuk JSON `username` dan `password`.
3. Kenapa field `PasswordHash` tidak boleh ada di DTO response?
4. Kapan `c.ShouldBindUri` dipanggil dan apa yang terjadi bila `:id` bukan angka?
5. Apa risiko memakai `c.BindJSON` langsung di handler?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Binding** | Mengisi struct dari data request otomatis. |
| **DTO** | Objek yang mewakili payload request/response, terpisah dari model. |
| **Tag struct** | Metadata pada field yang memberi tahu sumber data. |
| **ShouldBind** | Varian binding yang mengembalikan error, bukan mematikan request. |

**Lanjut ke [Pelajaran 4 — Validasi Request →](04-validasi-request.md)**
