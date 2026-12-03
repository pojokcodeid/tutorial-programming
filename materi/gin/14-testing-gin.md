# Pelajaran 14 — Testing Gin

> **Durasi:** ± 14 menit
> **Prasyarat:** Pelajaran 7 (struktur, interface), dasar `testing` Go

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Meng-**unit test** handler tanpa membuka port nyata.
- Memakai `httptest` dan `gin.SetMode(gin.TestMode)`.
- Membangun router khusus test.
- Menulis **mock** untuk service/repository.
- Menulis **table-driven test**.
- Menguji middleware dan path gagal.
- Menjalankan **integration test** dengan database.

---

## Kenapa test handler tanpa port?

Gin engine adalah `http.Handler` — bisa langsung dipanggil dengan `httptest`:

```go
gin.SetMode(gin.TestMode) // matikan log warna & debug

r := gin.New()
r.GET("/health", func(c *gin.Context) { c.JSON(200, gin.H{"status": "ok"}) })

w := httptest.NewRecorder()                    // ResponseWriter tiruan
req := httptest.NewRequest(http.MethodGet, "/health", nil)
r.ServeHTTP(w, req)                            // TANPA listen port!

if w.Code != http.StatusOK {
	t.Fatalf("status = %d, want 200", w.Code)
}
```

| Alat | Fungsi |
|------|--------|
| `httptest.NewRecorder()` | Merekam response tanpa jaringan |
| `httptest.NewRequest(...)` | Membuat request tiruan |
| `r.ServeHTTP(w, req)` | Menjalankan engine langsung |
| `gin.SetMode(gin.TestMode)` | Mengurangi noise log |

---

## Mock: mengganti dependensi

Handler menerima **interface** — kita tinggal menggantinya dengan tiruan:

```go
type mockProductService struct {
	getFn func(ctx context.Context, id int64) (*model.Product, error)
}

func (m *mockProductService) Get(ctx context.Context, id int64) (*model.Product, error) {
	return m.getFn(ctx, id)
}
// ... metode lain diisi sesuai kebutuhan test
```

```go
func TestProductGet_Success(t *testing.T) {
	mock := &mockProductService{
		getFn: func(ctx context.Context, id int64) (*model.Product, error) {
			return &model.Product{ID: id, Name: "Laptop"}, nil
		},
	}
	h := NewProductHandler(mock, "uploads", 1<<20)
	// ... jalankan request, assert status 200
}
```

> 💡 Inilah alasan Pelajaran 7 menekankan **dependency injection** — tanpa interface, handler tidak bisa diuji tanpa database.

---

## Table-driven test

Satu fungsi test untuk banyak kasus:

```go
func TestProductGet_Cases(t *testing.T) {
	cases := []struct {
		name     string
		id       string
		wantCode int
	}{
		{"valid", "7", 200},
		{"bukan angka", "abc", 400},
		{"negatif", "-1", 400},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			// bangun router + request pakai tc.id, assert tc.wantCode
		})
	}
}
```

```bash
go test ./internal/handler/ -run TestProductGet_Cases -v
```

Cocok untuk menguji **success path sekaligus failure path** secara ringkas.

---

## Test middleware

Middleware berupa `gin.HandlerFunc` — bisa dipasang di engine kecil:

```go
func TestRequireRole_Forbidden(t *testing.T) {
	r := gin.New()
	r.Group("/admin", Auth(stubAuth{role: "user"}), RequireRole("admin")).
		GET("/x", func(c *gin.Context) { c.Status(200) })

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/x", nil)
	req.Header.Set("Authorization", "Bearer ok")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusForbidden { // role user ditolak admin
		t.Fatalf("status = %d, want 403", w.Code)
	}
}
```

---

## Test integration (butuh database)

Dipisah dengan **build tag** agar `go test ./...` biasa tidak butuh database:

```go
//go:build integration

func TestCreateProduct_RealDB(t *testing.T) {
	// bangun app dengan database sungguhan (ginapi_test)
	// ... assert 201 + baris ada di tabel
}
```

```bash
# unit test saja (tanpa DB)
go test ./... -v

# integration test (butuh MariaDB)
go test -tags=integration ./tests/ -v
```

Bila database tidak tersedia, `t.Skipf` melewati test dengan tenang.

---

## Coverage & organisasi test

```bash
go test ./... -cover
# example.com/gin-api/internal/handler   coverage: 78.5%
```

| Letak test | Isi |
|------------|-----|
| `internal/handler/*_test.go` | Binding, status code, response |
| `internal/service/*_test.go` | Logika bisnis (mock repository) |
| `internal/middleware/*_test.go` | Auth, RBAC, request ID |
| `tests/*_test.go` | Integration (build tag) |

> 📌 Kejar **failure path** (400/401/403/404/409) — di situlah bug paling sering muncul.

---

## Lab

```bash
cd examples/gin-api

# 1) Unit test seluruh package (tanpa database)
go test ./... -v

# 2) Coverage
go test ./... -cover

# 3) Test satu fungsi saja
go test ./internal/handler/ -run TestProductGet -v

# 4) Integration test (butuh database)
podman compose up -d db
podman exec gin-api_db_1 mariadb -uroot -proot-local -e "CREATE DATABASE IF NOT EXISTS ginapi_test"
podman exec gin-api_db_1 mariadb -uroot -proot-local ginapi_test < migrations/001_init.sql
TEST_DB_NAME=ginapi_test DB_HOST=localhost DB_PORT=3306 DB_USER=root DB_PASS=root-local \
  go test -tags=integration ./tests/ -v
```

**Ekspektasi:** unit test `ok` untuk semua package; integration test `ok` atau `skip` bila DB belum siap.

---

## Kesalahan umum

- Lupa `gin.SetMode(gin.TestMode)` → log warna memenuhi output test.
- Test membuka port sungguhan → lambat & bentrok antar test.
- Mock mengembalikan `nil` tanpa error untuk semua kasus → tidak menguji failure path.
- Integration test menyentuh database dev → merusak data; pakai database terpisah.
- Hanya menguji success path → bug di jalur error tak terdeteksi.

---

## Rangkuman

- Test handler dengan `httptest` + `ServeHTTP` — **tanpa port**.
- `gin.SetMode(gin.TestMode)` mengurangi noise.
- Mock menggantikan **interface** service/repository.
- **Table-driven test** menggabungkan banyak kasus.
- Integration test dipisah **build tag** `integration`.
- Uji success **dan** failure path; pantau coverage.

---

## Latihan

1. Kenapa handler bisa diuji tanpa menjalankan server?
2. Tulis table-driven test untuk `GET /products/:id` (200, 400, 404).
3. Apa fungsi `gin.SetMode(gin.TestMode)`?
4. Bedakan unit test dan integration test — mana yang butuh database?
5. Failure path apa saja yang wajib diuji pada endpoint login?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **httptest** | Paket Go untuk uji HTTP tanpa jaringan. |
| **Mock** | Tiruan dependensi yang dikendalikan test. |
| **Table-driven test** | Test berbasis daftar kasus. |
| **Build tag** | Kondisi kompilasi memisahkan jenis test. |
| **Coverage** | Persentase kode yang dijalankan test. |

**Lanjut ke [Pelajaran 15 — Fitur Gin Lanjutan →](15-fitur-lanjutan.md)**
