# Pelajaran 4 — Validasi Request

> **Durasi:** ± 12 menit
> **Prasyarat:** Pelajaran 3 (binding), memahami tag struct

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Memvalidasi input memakai tag `binding` pada struct.
- Memakai validasi format, panjang, rentang, email, enum, dan angka.
- Menulis **validasi kustom** dan mendaftarkannya ke validator Gin.
- Mengubah validation error menjadi response API yang mudah dipahami.
- Memisahkan validasi format dari aturan bisnis.

---

## Validasi lewat tag `binding`

Gin memakai library `go-playground/validator` secara bawaan. Cukup tambahkan tag pada DTO:

```go
type CreateProductRequest struct {
	Name   string `json:"name"   binding:"required,min=3,max=100"`
	Price  int64  `json:"price"  binding:"required,gt=0"`
	Stock  int    `json:"stock"  binding:"required,gte=0"`
	Status string `json:"status" binding:"required,oneof=active inactive"`
}
```

Saat `ShouldBindJSON` dipanggil, field yang melanggar menghasilkan error validasi.

---

## Tag validasi yang sering dipakai

| Tag | Arti | Contoh |
|-----|------|--------|
| `required` | Wajib diisi (nilai bukan nol/kosong) | `binding:"required"` |
| `min` / `max` | Panjang string/byte, atau nilai minimal/maksimal | `min=3` |
| `gt` / `gte` | Lebih besar / lebih besar-atau-sama | `gt=0` |
| `lte` | Lebih kecil-atau-sama | `lte=100` |
| `email` | Format email valid | `binding:"required,email"` |
| `oneof` | Hanya salah satu dari daftar nilai | `oneof=active inactive` |
| `omitempty` | Lewati validasi berikutnya bila kosong | `omitempty,min=1` |
| `numeric` | Hanya angka (string) | `binding:"numeric"` |
| `uuid` | Format UUID | `binding:"uuid"` |

### Contoh gabungan

```go
type RegisterRequest struct {
	Username string `json:"username" binding:"required,min=3,max=50"`
	Email    string `json:"email"    binding:"required,email,max=100"`
	Password string `json:"password" binding:"required,min=8,max=72"`
}
```

> 💡 Gabungkan dengan koma. Untuk field yang boleh kosong, awali dengan `omitempty`.

---

## Validasi kustom

Kadang aturanmu tidak ada di daftar bawaan. Contoh: **tolak karakter `<` dan `>`** pada teks bebas (pengaman dasar terhadap HTML).

### 1. Daftarkan validator

```go
// internal/dto/validate.go
package dto

import (
	"strings"

	"github.com/gin-gonic/gin/binding"
	"github.com/go-playground/validator/v10"
)

func RegisterValidators() {
	v, ok := binding.Validator.Engine().(*validator.Validate)
	if !ok {
		return
	}
	_ = v.RegisterValidation("safe_text", func(fl validator.FieldLevel) bool {
		return !strings.ContainsAny(fl.Field().String(), "<>")
	})
}

func init() { RegisterValidators() } // selalu terdaftar sebelum DTO dipakai
```

### 2. Pakai pada tag

```go
type CreateProductRequest struct {
	Name        string `json:"name" binding:"required,min=3,safe_text"`
	Description string `json:"description" binding:"max=1000,safe_text"`
}
```

> 📌 Daftarkan **sebelum** request pertama di-bind. Memanggil dari `init()` memastikan terdaftar bahkan saat testing yang tidak melewati router.

---

## Validation error → response API

Error validator berbentuk `validator.ValidationErrors` yang memuat nama field + tag. Terjemahkan menjadi pesan ramah:

```go
func ValidationError(c *gin.Context, err error) {
	fields := map[string]string{}

	// Terjemahkan error validator bawaan Gin menjadi pesan per field.
	if ve, ok := err.(validator.ValidationErrors); ok {
		for _, fe := range ve {
			fields[fe.Field()] = translateTag(fe) // mis. "harus lebih besar dari 0"
		}
	}

	c.JSON(http.StatusBadRequest, gin.H{
		"success": false,
		"message": "permintaan tidak valid",
		"errors":  fields,
	})
}
```

Hasil response yang dikirim ke client:

```json
{
  "success": false,
  "message": "permintaan tidak valid",
  "errors": {
    "Price": "harus lebih besar dari 0",
    "Status": "hanya boleh salah satu dari: active inactive"
  }
}
```

Implementasi lengkapnya ada di [`internal/response/response.go`](../../examples/gin-api/internal/response/response.go) — kamu akan memakainya sepanjang bab ini.

---

## Validasi format vs aturan bisnis

Pisahkan dua jenis validasi:

| Jenis | Di mana | Contoh |
|-------|---------|--------|
| **Format/input** | Tag `binding` pada DTO | Harga > 0, email valid, status `oneof` |
| **Aturan bisnis** | Service | "Stok tidak cukup", "username sudah dipakai" |

```go
// Handler: validasi format (binding)
var in dto.CreateProductRequest
if err := c.ShouldBindJSON(&in); err != nil {
	response.ValidationError(c, err)
	return
}

// Service: aturan bisnis
if stokTersedia < in.Stock {
	return apperr.ErrValidation // "stok tidak mencukupi"
}
```

> 📌 **Kenapa dipisah?** Validasi format bisa diuji tanpa database; aturan bisnis butuh data. Mencampurnya membuat handler gemuk dan sulit diuji.

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d api db seed

TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# 1) Harga negatif -> ditolak (gt=0)
curl -s -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Laptop","price":-1,"stock":1,"status":"active"}'

# 2) Status tak dikenal -> ditolak (oneof)
curl -s -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Laptop","price":1000,"stock":1,"status":"deleted"}'

# 3) Password pendek saat register -> ditolak (min=8)
curl -s -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"budi","email":"budi@mail.com","password":"pendek"}'
```

**Ekspektasi:** ketiganya mengembalikan `400` dengan objek `errors` berisi pesan per field.

---

## Kesalahan umum

- Lupa `required` pada field wajib — field bisa lolos kosong.
- Memakai validasi bisnis di tag (mis. "stok harus tersedia") — tag hanya untuk format.
- Mendaftarkan validasi kustom terlambat (setelah request diproses) → panic `Undefined validation function`.
- Mengirim seluruh `err.Error()` mentah ke client — bisa membocorkan struktur internal.

---

## Rangkuman

- Validasi utama lewat tag `binding` pada DTO.
- Tag penting: `required`, `min/max`, `gt/gte/lte`, `email`, `oneof`, `omitempty`.
- Validasi kustom dibuat dengan `RegisterValidation` pada `binding.Validator.Engine()`.
- Terjemahkan `validator.ValidationErrors` menjadi pesan per field untuk client.
- Pisahkan **validasi format** (binding) dari **aturan bisnis** (service).

---

## Latihan 1. Tulis DTO `LoginRequest` dengan `username` wajib dan `password` minimal 8 karakter.

2. Buat validasi kustom `no_space` yang menolak spasi di awal/akhir, lalu pakai pada `username`.
3. Kapan kamu memakai `omitempty` dan mengapa?
4. Apa bedanya error validasi format dan error stok tidak cukup?
5. Kenapa detail error teknis tidak boleh dikirim mentah ke client?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Validator** | Library yang memeriksa nilai terhadap aturan. |
| **Tag `binding`** | Aturan validasi pada field struct. |
| **`oneof`** | Membatasi nilai ke daftar pilihan. |
| **Custom validation** | Aturan validasi buatan sendiri. |
| **Aturan bisnis** | Kondisi yang butuh data (mis. stok tersedia). |

**Lanjut ke [Pelajaran 5 — Middleware Dasar →](05-middleware-dasar.md)**
