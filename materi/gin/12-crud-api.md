# Pelajaran 12 — CRUD API & Pagination

> **Durasi:** ± 14 menit
> **Prasyarat:** Pelajaran 11 (repository, context, transaction)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Membangun **CRUD API** lengkap dengan database.
- Menerapkan **pagination**, **sorting**, dan **filtering**.
- Menulis query dengan **whitelist kolom** agar aman.
- Menghindari **N+1 query**.
- Menjalankan transaction untuk operasi multi-step.

---

## Peta endpoint CRUD

| Method | Path | Aksi | Auth |
|--------|------|------|------|
| `POST` | `/api/v1/products` | Create | admin |
| `GET` | `/api/v1/products` | List + pagination | publik |
| `GET` | `/api/v1/products/:id` | Detail | publik |
| `PUT` | `/api/v1/products/:id` | Update penuh | admin |
| `DELETE` | `/api/v1/products/:id` | Delete | admin |

---

## Create

```go
func (h *ProductHandler) Create(c *gin.Context) {
	var in dto.CreateProductRequest
	if err := c.ShouldBindJSON(&in); err != nil {   // validasi format
		response.ValidationError(c, err)
		return
	}
	claims := middleware.ClaimsFromContext(c)
	product, err := h.products.Create(c.Request.Context(), claims.UserID, model.Product{
		Name: in.Name, Price: in.Price, Stock: in.Stock, Status: in.Status,
	})
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.Created(c, "produk dibuat", product)   // 201 Created
}
```

---

## Pagination, filtering, sorting

Query string: `?page=2&limit=20&status=active&sort=price&order=desc&q=laptop`

```go
// DTO — divalidasi binding
type ListProductQuery struct {
	Page   int    `form:"page"   binding:"omitempty,min=1"`
	Limit  int    `form:"limit"  binding:"omitempty,min=1,max=100"`
	Status string `form:"status" binding:"omitempty,oneof=active inactive"`
	Sort   string `form:"sort"   binding:"omitempty,oneof=name price stock created_at"`
	Order  string `form:"order"  binding:"omitempty,oneof=asc desc"`
	Search string `form:"q"      binding:"max=100"`
}
```

### Whitelist sorting — aman dari injeksi

Jangan pernah menyisipkan `sort` mentah ke `ORDER BY`. Petakan ke kolom yang diizinkan:

```go
func sortColumn(sort string) string {
	switch sort {
	case "price":  return "price"
	case "stock":  return "stock"
	case "created_at": return "created_at"
	default:       return "name"   // fallback aman
	}
}
func orderDirection(order string) string {
	if strings.EqualFold(order, "desc") { return "DESC" }
	return "ASC"
}

query := fmt.Sprintf(`SELECT ... FROM products%s ORDER BY %s %s LIMIT ? OFFSET ?`,
	where, sortColumn(f.Sort), orderDirection(f.Order))  // kolom hasil whitelist
```

> ⚠️ `WHERE` memakai **parameter `?`**, sedangkan `ORDER BY` memakai **whitelist** — keduanya bebas injeksi.

### Pagination di service

```go
func (s *productService) List(ctx context.Context, f repository.ProductFilter, page, limit int) (*service.PageResult, error) {
	if page < 1 { page = 1 }
	if limit < 1 || limit > 100 { limit = 20 }   // batas wajar
	f.Offset = (page - 1) * limit

	items, err := s.products.List(ctx, f)
	total, err := s.products.Count(ctx, f)       // hitung total utk meta
	return &service.PageResult{Items: items, Total: total, Page: page, Limit: limit}, nil
}
```

Response memakai wrapper daftar + meta:

```json
{
  "success": true,
  "message": "daftar produk",
  "data": [ ... ],
  "meta": { "page": 1, "limit": 20, "total": 42 }
}
```

---

## Update & Delete

```go
// Update: bind URI (id) + body, lalu service memastikan data ada lebih dulu
func (s *productService) Update(ctx context.Context, id int64, in model.Product) (*model.Product, error) {
	product, err := s.products.FindByID(ctx, id)     // 404 bila tak ada
	if err != nil { return nil, mapNotFound(err, id) }
	product.Name = in.Name
	// ... set field lain
	if err := s.products.Update(ctx, product); err != nil { return nil, err }
	return s.products.FindByID(ctx, product.ID)      // ambil ulang (timestamp terbaru)
}

// Delete -> 204 No Content bila sukses
func (h *ProductHandler) Delete(c *gin.Context) {
	// ...
	response.NoContent(c)
}
```

---

## Menghindari N+1 query

**N+1** = 1 query untuk daftar + N query tambahan untuk tiap baris.

```text
❌ N+1:  SELECT products (1) → untuk tiap product: SELECT user (N)
✅ Baik: JOIN sekali, atau ambil pembuat sekaligus
```

```sql
-- Satu query dengan JOIN (bila perlu nama pembuat)
SELECT p.*, u.username
FROM products p JOIN users u ON u.id = p.created_by
WHERE p.status = ? ORDER BY p.id DESC LIMIT ? OFFSET ?;
```

Atau **batch fetch**: kumpulkan semua ID lalu ambil dengan `WHERE id IN (...)` — tetap 2 query, bukan N+1.

---

## Transaction untuk operasi multi-step

Contoh: kurangi stok **dan** catat pesanan — harus bersamaan:

```go
func (s *orderService) Place(ctx context.Context, in PlaceInput) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil { return err }
	defer tx.Rollback() // aman dipanggil berkali; no-op bila sudah commit

	res, err := tx.ExecContext(ctx,
		`UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`,
		in.Qty, in.ProductID, in.Qty)
	if err != nil { return err }
	if n, _ := res.RowsAffected(); n == 0 {
		return apperr.ErrValidation // stok tidak cukup -> rollback otomatis
	}
	if _, err := tx.ExecContext(ctx, `INSERT INTO orders ...`, args...); err != nil {
		return err                                          // rollback
	}
	return tx.Commit()
}
```

`defer tx.Rollback()` membuat rollback otomatis bila fungsi keluar sebelum `Commit`.

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d db api seed

ADMIN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin12345"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# 1) Buat beberapa produk
for n in "Laptop" "Mouse" "Keyboard"; do
  curl -s -X POST http://localhost:8080/api/v1/admin/products \
    -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" \
    -d "{\"name\":\"$n\",\"price\":100000,\"stock\":5,\"status\":\"active\"}" > /dev/null
done

# 2) Pagination
curl -s "http://localhost:8080/api/v1/products?page=1&limit=2" | python3 -m json.tool | tail -8

# 3) Sort by price desc
curl -s "http://localhost:8080/api/v1/products?sort=price&order=desc" | python3 -c "import sys,json;[print(p['name'],p['price']) for p in json.load(sys.stdin)['data']]"

# 4) Filter status + cari
curl -s "http://localhost:8080/api/v1/products?status=active&q=lap"

# 5) Detail + Update + Delete
curl -s http://localhost:8080/api/v1/products/1 | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['name'])"
curl -s -X PUT http://localhost:8080/api/v1/admin/products/1 -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" -d '{"name":"Laptop Baru","price":12000000,"stock":4,"status":"active"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['name'])"
curl -s -o /dev/null -w "delete=%{http_code}\n" -X DELETE http://localhost:8080/api/v1/admin/products/2 -H "Authorization: Bearer $ADMIN"
```

**Ekspektasi:** pagination mengembalikan `meta.total`; sort menurunkan harga; delete mengembalikan `204`.

---

## Kesalahan umum

- `sort`/`order` disisipkan mentah ke SQL → injection.
- Tanpa batas `limit` → client bisa meminta 1 juta baris.
- Menghitung total dengan query terpisah yang filternya beda → meta salah.
- Loop query per baris (N+1) → lambat saat data besar.
- Lupa `defer tx.Rollback()` → transaction menggantung bila gagal.

---

## Rangkuman

- CRUD = Create (`201`), Read (`200`), Update (`200`), Delete (`204`).
- **Pagination** membatasi `LIMIT/OFFSET` + `meta.total`.
- **Sorting** memakai **whitelist kolom**; **filter** memakai parameter `?`.
- Hindari **N+1** dengan JOIN atau batch fetch.
- **Transaction** + `defer tx.Rollback()` menjaga konsistensi operasi multi-step.

---

## Latihan

1. Tulis query pagination `page=3, limit=10` — berapa OFFSET-nya?
2. Kenapa `sort` tidak boleh disisipkan langsung ke `ORDER BY`?
3. Jelaskan N+1 dengan contoh produk + pembuat.
4. Kapan sebuah fitur membutuhkan transaction?
5. Apa yang terjadi bila `limit=100000` tanpa pembatasan?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **CRUD** | Create, Read, Update, Delete. |
| **Pagination** | Membagi data menjadi halaman. |
| **OFFSET** | Baris yang dilewati sebelum mengambil. |
| **N+1 query** | 1 query daftar + N query per baris. |
| **Whitelist** | Daftar nilai yang diizinkan. |

**Lanjut ke [Pelajaran 13 — Upload File & Multipart →](13-upload-file.md)**
