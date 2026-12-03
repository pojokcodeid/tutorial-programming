# Pelajaran 8 — Error Handling & Response API

> **Durasi:** ± 13 menit
> **Prasyarat:** Pelajaran 7 (struktur aplikasi)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menentukan format response API yang konsisten.
- Memilih HTTP status code yang tepat untuk tiap kondisi.
- Membuat error response terstruktur.
- Membedakan error bisnis dan error teknis.
- Menerapkan **centralized error handling**.
- Memakai error wrapping dan `errors.Is` khas Go.
- Menyimpan detail teknis di log, bukan di response client.

---

## Menentukan format response

Satu format untuk **semua** endpoint membuat client mudah & API mudah berevolusi:

```json
{
  "success": true,
  "message": "produk dibuat",
  "data": { "id": 1 },
  "meta": { "page": 1, "limit": 20, "total": 42 },
  "errors": null
}
```

| Field | Fungsi |
|-------|--------|
| `success` | Penanda sukses/gagal — client cukup cek ini |
| `message` | Keterangan singkat untuk manusia |
| `data` | Payload utama (objek, array, atau `null`) |
| `meta` | Metadata daftar (pagination) — hanya bila relevan |
| `errors` | Rincian per field — hanya saat validasi gagal |

```go
type Body struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Data    any    `json:"data"`
	Meta    any    `json:"meta,omitempty"`
	Errors  any    `json:"errors,omitempty"`
}
```

> 💡 Dengan pembungkus tunggal, kamu bisa menambah field (mis. `request_id`) **di satu tempat** tanpa menyentuh tiap handler.

---

## HTTP status code yang tepat

| Kondisi | Code | Contoh pesan |
|---------|------|--------------|
| Sukses membaca/mengubah | `200` | ok |
| Berhasil membuat | `201` | produk dibuat |
| Sukses tanpa body | `204` | (DELETE) |
| Request tidak valid | `400` | permintaan tidak valid |
| Belum login / token salah | `401` | token tidak valid |
| Login tapi tak berizin | `403` | peran tidak mencukupi |
| Data/route tak ada | `404` | produk tidak ditemukan |
| Bentrok (duplikat) | `409` | username sudah dipakai |
| Body terlalu besar | `413` | ukuran file melebihi batas |
| Tipe file tak didukung | `415` | tipe file tidak didukung |
| Kena rate limit | `429` | terlalu banyak permintaan |
| Error server tak terduga | `500` | terjadi kesalahan pada server |

> 📌 **Jangan pernah** membalas error dengan `200`. Client memutuskan alur berdasarkan status code.

---

## Error response terstruktur

Saat gagal, `data` diisi `null` dan `success: false`:

```json
{ "success": false, "message": "produk dengan id 99 tidak ditemukan", "data": null }
```

Saat validasi gagal, tambahkan rincian field:

```json
{
  "success": false,
  "message": "permintaan tidak valid",
  "data": null,
  "errors": { "Price": "harus lebih besar dari 0" }
}
```

---

## Error bisnis vs error teknis

| Jenis | Contoh | Boleh ke client? |
|-------|--------|------------------|
| **Bisnis** | "stok tidak mencukupi", "username sudah dipakai" | ✅ Ya — bisa ditindaklanjuti |
| **Teknis** | "koneksi database: access denied for user root" | ❌ Tidak — hanya untuk log |

```go
// Teknis: log lengkap, client hanya tahu "500 server error"
log.Printf("[error] %s %s: %v", c.Request.Method, c.Request.URL.Path, err)
c.JSON(500, Body{Success: false, Message: "terjadi kesalahan pada server"})
```

---

## Centralized error handling

Alih-alih `switch` error di tiap handler, buat **satu fungsi pemetaan**:

```go
func RespondError(c *gin.Context, err error) {
	switch {
	case errors.Is(err, apperr.ErrValidation):
		Error(c, 400, err.Error())
	case errors.Is(err, apperr.ErrUnauthorized):
		Error(c, 401, err.Error())
	case errors.Is(err, apperr.ErrForbidden):
		Error(c, 403, err.Error())
	case errors.Is(err, apperr.ErrNotFound):
		Error(c, 404, err.Error())
	case errors.Is(err, apperr.ErrConflict):
		Error(c, 409, err.Error())
	default:
		log.Printf("[error] %s %s: %v", c.Request.Method, c.Request.URL.Path, err)
		Error(c, 500, "terjadi kesalahan pada server")
	}
}
```

Handler cukup:

```go
product, err := h.products.Get(c.Request.Context(), id)
if err != nil {
	response.RespondError(c, err) // satu baris untuk semua error
	return
}
```

**Keuntungan:** penambahan jenis error baru hanya menyentuh **satu fungsi**.

---

## Error wrapping & `errors.Is` khas Go

Service "membungkus" error repository dengan konteks:

```go
// repository
var ErrNotFound = errors.New("data tidak ditemukan")
return nil, ErrNotFound

// service — bungkus + tambah konteks, tapi TETAP bisa dikenali
if errors.Is(err, repository.ErrNotFound) {
	return nil, fmt.Errorf("%w: produk dengan id %d", apperr.ErrNotFound, id)
}
```

Tanda `%w` membuat error **tetap terhubung** ke sentinel aslinya, sehingga `errors.Is(err, apperr.ErrNotFound)` tetap `true` meski pesannya sudah ditambah konteks.

```text
err = "data tidak ditemukan: produk dengan id 99"
        └───────────┬──────────────┘
        errors.Is(err, apperr.ErrNotFound) == true
```

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d api db seed

# 1) Route tak dikenal -> 404 terstruktur
curl -si http://localhost:8080/tidak-ada | head -1
curl -s http://localhost:8080/tidak-ada

# 2) Detail produk tak ada -> 404
curl -s http://localhost:8080/api/v1/products/9999

# 3) Tanpa token -> 401
curl -si -X POST http://localhost:8080/api/v1/admin/products | head -1

# 4) Validasi gagal -> 400 + errors
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin12345"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")
curl -s -X POST http://localhost:8080/api/v1/admin/products -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"name":"X","price":0,"stock":0,"status":"active"}'
```

**Ekspektasi:** semua memakai format `success/message/data` yang sama; kode `404`, `401`, `400` sesuai kondisi.

---

## Kesalahan umum

- Membalas semua error dengan `200` → client tidak bisa membedakan gagal.
- Mengirim `err.Error()` mentah (berisi path/SQL) ke client → kebocoran informasi.
- Membuat pola response berbeda tiap endpoint.
- Lupa `%w` saat membungkus → `errors.Is` gagal dan error jatuh ke `500`.

---

## Rangkuman

- Tetapkan **satu format response** (`success/message/data/meta/errors`).
- Pilih status code sesuai kondisi nyata — jangan semua `200`.
- **Bisnis** boleh ke client; **teknis** hanya untuk log.
- **Centralized error handling**: satu `RespondError` memetakan sentinel → status.
- Pakai `fmt.Errorf("%w: ...")` agar error tetap bisa dikenali `errors.Is`.

---

## Latihan

1. Tulis format response sukses dan gagal menurutmu sendiri.
2. Kapan memakai `409` dan kapan `400`?
3. Kenapa detail SQL tidak boleh dikirim ke client?
4. Apa fungsi `%w` dan apa yang terjadi bila memakai `%v`?
5. Buat handler yang hanya memanggil `response.RespondError(c, err)` — apa keuntungannya?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Response format** | Bentuk baku JSON response API. |
| **Sentinel error** | Error tetap (`var ErrNotFound`) untuk dikenali `errors.Is`. |
| **Error wrapping** | Membungkus error dengan konteks memakai `%w`. |
| **Centralized handling** | Satu tempat memetakan error ke response. |

**Lanjut ke [Pelajaran 9 — Authentication JWT →](09-authentication-jwt.md)**
