# Pelajaran 7 — Struktur Aplikasi Gin

> **Durasi:** ± 13 menit
> **Prasyarat:** Pelajaran 1–6, memahami package & interface Go

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Memisahkan handler dari business logic.
- Menyusun struktur package & folder yang rapi.
- Memisahkan setup router dari `main.go`.
- Menerapkan pola **handler → service → repository**.
- Melakukan **dependency injection** sederhana lewat constructor.
- Menggunakan DTO request/response dan model terpisah.
- Menghindari handler yang terlalu besar.

---

## Kenapa struktur penting?

Handler yang menangani HTTP **sekaligus** query database dan logika bisnis akan cepat jadi rumit: sulit diuji, sulit diganti database, dan mudah bocor detail internal.

Pemisahan lapisan:

```text
Handler     — HTTP: baca request, panggil service, kirim response
Service     — logika bisnis: validasi aturan, transaksi, keputusan
Repository  — database: query, mapping baris → model
```

```text
Request ──▶ Handler ──▶ Service ──▶ Repository ──▶ Database
   ▲           │           │            │
 Response ◀────┘           └────────────┘
```

> 💡 Tiap lapisan hanya bicara dengan lapisan di sebelahnya. Handler **tidak pernah** menyentuh SQL.

---

## Struktur folder yang disarankan

```text
gin-app/
├── cmd/
│   └── api/
│       └── main.go          # titik masuk: wiring + jalankan server
├── internal/
│   ├── config/              # baca environment / .env
│   ├── database/            # koneksi & connection pool
│   ├── model/               # entitas domain (User, Product)
│   ├── dto/                 # request/response DTO + validasi
│   ├── repository/          # akses data (interface + implementasi)
│   ├── service/             # logika bisnis
│   ├── handler/             # lapisan HTTP
│   ├── middleware/          # penyangga request
│   ├── router/              # registrasi route
│   └── server/              # HTTP server + graceful shutdown
├── migrations/              # skema SQL
├── tests/                   # integration test
├── .env.example
├── go.mod
└── README.md
```

| Folder | Tanggung jawab | Boleh tahu |
|--------|----------------|-----------|
| `handler` | Binding & response HTTP | `service`, `dto`, `gin` |
| `service` | Logika bisnis | `repository`, `model`, `apperr` |
| `repository` | Query database | `model`, `database/sql` |
| `model` | Bentuk data | — |
| `dto` | Bentuk payload HTTP | `model` |

> 📌 Folder `internal/` membuat package **tidak bisa diimpor** dari luar modul — melindungi detail implementasi.

---

## Dependency injection lewat constructor

Alih-alih membuat dependensi **di dalam** handler, terima lewat constructor:

```go
// handler/product.go
type ProductHandler struct {
	products service.ProductService // interface, bukan *sql.DB
}

func NewProductHandler(products service.ProductService) *ProductHandler {
	return &ProductHandler{products: products}
}
```

```go
// cmd/api/main.go — SATU tempat merangkai semuanya
productRepo := repository.NewProductRepository(db)
productSvc  := service.NewProductService(productRepo)
productH    := handler.NewProductHandler(productSvc)
```

Dengan begini:

- Handler **tidak tahu** datanya dari MariaDB, SQLite, atau mock.
- Saat testing, cukup ganti `productSvc` dengan tiruan.
- Mengganti database tidak menyentuh handler.

---

## Memisahkan router dari `main.go`

```go
// internal/router/router.go
func New(d Deps) *gin.Engine {
	r := gin.New()
	r.Use(middleware.RequestID(), middleware.Logging())
	// ... daftarkan seluruh route
	return r
}
```

```go
// cmd/api/main.go
cfg, _ := config.Load()
db, _ := database.Open(cfg)
engine := router.New(router.Deps{ /* wiring */ })
server.Run(engine, ":"+cfg.Port)
```

`main.go` jadi pendek: **config → database → wiring → jalankan**. Route terpusat dan mudah ditinjau.

---

## DTO vs model

```go
// dto — bentuk payload HTTP (ada tag binding)
type CreateProductRequest struct {
	Name  string `json:"name"  binding:"required,min=3"`
	Price int64  `json:"price" binding:"required,gt=0"`
}

// model — bentuk data/domain (ada tag json untuk response)
type Product struct {
	ID     int64  `json:"id"`
	Name   string `json:"name"`
	Price  int64  `json:"price"`
}
```

- **Request** memakai DTO → validasi rapi, field tersembunyi tidak bocor.
- **Response** boleh memakai model asal field sensitif diberi `json:"-"` (mis. `PasswordHash`).

---

## Contoh handler yang sehat (tidak gemuk)

```go
func (h *ProductHandler) Create(c *gin.Context) {
	var in dto.CreateProductRequest
	if err := c.ShouldBindJSON(&in); err != nil { // 1. binding + validasi format
		response.ValidationError(c, err)
		return
	}
	claims := middleware.ClaimsFromContext(c)      // 2. identitas dari context
	product, err := h.products.Create(c.Request.Context(), claims.UserID, model.Product{
		Name: in.Name, Price: in.Price, Stock: in.Stock, Status: in.Status,
	})
	if err != nil {                                // 3. teruskan error ke pemetaan terpusat
		response.RespondError(c, err)
		return
	}
	response.Created(c, "produk dibuat", product)  // 4. response konsisten
}
```

Handler hanya 4 langkah: **binding → identitas → panggil service → response**. Itu batas sehat sebuah handler.

---

## Lab — tinjau struktur nyata

```bash
cd examples/gin-api

# Lihat peta folder
find internal -type f -name "*.go" | sort

# Buktikan handler tidak memuat SQL
grep -ri "SELECT\|INSERT" internal/handler/ && echo "BOCOR!" || echo "handler bersih dari SQL"

# Lihat wiring di main
sed -n '30,55p' cmd/api/main.go
```

**Ekspektasi:** `handler bersih dari SQL` — membuktikan pemisahan lapisan benar-benar terjadi.

---

## Kesalahan umum

- Handler mengimpor `database/sql` dan menulis query langsung.
- Membuat dependensi (`repository.New...`) di dalam handler → mustahil di-mock.
- Satu file `main.go` berisi ratusan route + logika.
- Memakai model database langsung sebagai request body.
- Lupa `internal/` sehingga detail implementasi bisa diimpor pihak luar.

---

## Rangkuman

- Pisahkan **handler (HTTP) → service (bisnis) → repository (DB)**.
- Dependency diterima lewat **constructor** (dependency injection), dibuat di `main`.
- Router dipisah dari `main.go` agar `main` hanya wiring.
- Pakai **DTO** untuk request, model untuk data dengan `json:"-"` pada field sensitif.
- Handler yang sehat hanya: binding → identitas → panggil service → response.

---

## Latihan

1. Gambar lapisan dan sebutkan apa yang boleh diketahui tiap lapisan.
2. Kenapa `ProductHandler` menerima `service.ProductService` (interface) bukan `*sql.DB`?
3. Apa gunanya folder `internal/`?
4. Sebutkan 3 tanda handler sudah terlalu besar.
5. Bagaimana kamu menguji service tanpa menjalankan server atau database?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Layered architecture** | Pemisahan aplikasi menjadi lapisan bertanggung jawab. |
| **Handler** | Lapisan yang menangani HTTP. |
| **Service** | Lapisan logika bisnis. |
| **Repository** | Lapisan akses data. |
| **Dependency injection** | Menerima dependensi lewat parameter/constructor. |
| **DTO** | Objek payload HTTP terpisah dari model. |

**Lanjut ke [Pelajaran 8 — Error Handling & Response API →](08-error-handling.md)**
