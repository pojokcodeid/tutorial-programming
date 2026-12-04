/* ============================================================
   Pelajaran Gin — 07: Struktur Aplikasi Gin
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-struktur',
  title: 'Struktur Aplikasi Gin',
  chapter: 'Arsitektur',
  duration: '13 menit',
  intro: [
    'Proyek kecil bisa ditaruh semua di <code>main.go</code>. Tapi begitu ada puluhan endpoint, database, dan aturan bisnis, satu file berisi ratusan baris jadi sulit diuji, sulit dibaca, dan mudah sekali menyisipkan query SQL di tempat yang salah.',
    'Pelajaran ini membedah <b>pemisahan lapisan handler → service → repository</b>, susunan folder yang rapi, dependency injection lewat constructor, pemisahan router dari <code>main.go</code>, serta peran DTO vs model — fondasi yang membuat pelajaran 8 sampai 12 terasa mudah.'
  ],
  objectives: [
    'Memisahkan handler dari business logic',
    'Menyusun struktur package &amp; folder yang rapi',
    'Memisahkan setup router dari <code>main.go</code>',
    'Menerapkan pola <b>handler → service → repository</b>',
    'Melakukan <b>dependency injection</b> sederhana lewat constructor',
    'Menggunakan DTO request/response dan model terpisah',
    'Menghindari handler yang terlalu besar'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Kenapa struktur penting?</h3><p>Handler yang menangani HTTP <b>sekaligus</b> query database dan logika bisnis akan cepat jadi rumit: sulit diuji, sulit diganti database, dan mudah bocor detail internal.</p><p>Pemisahan lapisan:</p>'
    },
    {
      type: 'example',
      title: 'Alur request melewati tiga lapisan',
      lang: 'text',
      output: false,
      code: `Handler     — HTTP: baca request, panggil service, kirim response
Service     — logika bisnis: validasi aturan, transaksi, keputusan
Repository  — database: query, mapping baris → model

Request ──▶ Handler ──▶ Service ──▶ Repository ──▶ Database
   ▲           │           │            │
 Response ◀────┘           └────────────┘`,
      explain: [
        'Tiap lapisan hanya bicara dengan lapisan di sebelahnya — <b>handler tidak pernah menyentuh SQL</b>.',
        'Service bisa diuji dengan repository tiruan; repository bisa diuji dengan database sungguhan.',
        'Mengganti database (MariaDB → PostgreSQL) cukup mengganti package repository.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Struktur folder yang disarankan</h3>'
    },
    {
      type: 'example',
      title: 'Peta folder proyek',
      lang: 'text',
      output: false,
      code: `gin-app/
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
└── README.md`,
      explain: [
        '<code>cmd/api/main.go</code> hanya berisi wiring: baca config → buka database → rangkai dependensi → jalankan server.',
        'Folder per lapisan membuat setiap package punya <b>satu tanggung jawab</b>.',
        '<code>migrations/</code> menyimpan skema SQL sebagai file berurutan (Pelajaran 11).'
      ]
    },
    {
      type: 'text',
      html: '<p>Tanggung jawab per folder:</p><table><thead><tr><th>Folder</th><th>Tanggung jawab</th><th>Boleh tahu</th></tr></thead><tbody><tr><td><code>handler</code></td><td>Binding &amp; response HTTP</td><td><code>service</code>, <code>dto</code>, <code>gin</code></td></tr><tr><td><code>service</code></td><td>Logika bisnis</td><td><code>repository</code>, <code>model</code>, <code>apperr</code></td></tr><tr><td><code>repository</code></td><td>Query database</td><td><code>model</code>, <code>database/sql</code></td></tr><tr><td><code>model</code></td><td>Bentuk data</td><td>—</td></tr><tr><td><code>dto</code></td><td>Bentuk payload HTTP</td><td><code>model</code></td></tr></tbody></table><blockquote style="border-left:3px solid var(--accent);padding-left:12px;margin:12px 0">Folder <code>internal/</code> membuat package <b>tidak bisa diimpor</b> dari luar modul — melindungi detail implementasi.</blockquote>'
    },
    {
      type: 'text',
      html: '<h3>Dependency injection lewat constructor</h3><p>Alih-alih membuat dependensi <b>di dalam</b> handler, terima lewat constructor:</p>'
    },
    {
      type: 'example',
      title: 'Handler menerima interface, bukan *sql.DB',
      lang: 'go',
      output: false,
      code: `// handler/product.go
type ProductHandler struct {
	products service.ProductService // interface, bukan *sql.DB
}

func NewProductHandler(products service.ProductService) *ProductHandler {
	return &ProductHandler{products: products}
}

// cmd/api/main.go — SATU tempat merangkai semuanya
productRepo := repository.NewProductRepository(db)
productSvc  := service.NewProductService(productRepo)
productH    := handler.NewProductHandler(productSvc)`,
      explain: [
        'Handler hanya tahu <b>interface</b> service — ia tidak peduli datanya dari MariaDB, SQLite, atau mock.',
        'Pembuatan dependensi terpusat di <code>main</code> (wiring), tidak tercecer di dalam handler.',
        'Saat testing, cukup ganti <code>productSvc</code> dengan tiruan tanpa menyentuh kode handler.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memisahkan router dari <code>main.go</code></h3>'
    },
    {
      type: 'example',
      title: 'Router terpusat, main hanya wiring',
      lang: 'go',
      output: false,
      code: `// internal/router/router.go
func New(d Deps) *gin.Engine {
	r := gin.New()
	r.Use(middleware.RequestID(), middleware.Logging())
	// ... daftarkan seluruh route
	return r
}

// cmd/api/main.go
cfg, _ := config.Load()
db, _ := database.Open(cfg)
engine := router.New(router.Deps{ /* wiring */ })
server.Run(engine, ":"+cfg.Port)`,
      explain: [
        'Seluruh route terdaftar di <b>satu tempat</b> sehingga mudah ditinjau dan dicari.',
        '<code>main.go</code> jadi pendek: <b>config → database → wiring → jalankan</b>.',
        'Struktur <code>router.Deps</code> memaksa dependensi dideklarasikan secara eksplisit.'
      ]
    },
    {
      type: 'text',
      html: '<h3>DTO vs model</h3>'
    },
    {
      type: 'example',
      title: 'Dua bentuk untuk dua tujuan',
      lang: 'go',
      output: false,
      code: `// dto — bentuk payload HTTP (ada tag binding)
type CreateProductRequest struct {
	Name  string \`json:"name"  binding:"required,min=3"\`
	Price int64  \`json:"price" binding:"required,gt=0"\`
}

// model — bentuk data/domain (ada tag json untuk response)
type Product struct {
	ID     int64  \`json:"id"\`
	Name   string \`json:"name"\`
	Price  int64  \`json:"price"\`
}`,
      explain: [
        '<b>Request</b> memakai DTO → validasi rapi, field tersembunyi tidak bocor.',
        '<b>Response</b> boleh memakai model asal field sensitif diberi <code>json:"-"</code> (mis. <code>PasswordHash</code>).',
        'Dengan dua bentuk terpisah, menambah kolom database tidak mengubah kontrak API.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Contoh handler yang sehat (tidak gemuk)</h3><p>Handler yang baik hanya melakukan empat langkah:</p>'
    },
    {
      type: 'example',
      title: 'Empat langkah dalam satu handler',
      lang: 'go',
      output: false,
      code: `func (h *ProductHandler) Create(c *gin.Context) {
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
}`,
      explain: [
        'Urutannya selalu sama: <b>binding → identitas → panggil service → response</b>.',
        'Handler tidak memuat SQL, tidak memuat aturan bisnis, tidak membangun error manual.',
        'Bila kamu menulis <code>switch</code> error panjang di handler, itu tanda service harus mengambil alih.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: buktikan pemisahan lapisan',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api

# Lihat peta folder
find internal -type f -name "*.go" | sort

# Buktikan handler tidak memuat SQL
grep -ri "SELECT\\|INSERT" internal/handler/ && echo "BOCOR!" || echo "handler bersih dari SQL"

# Lihat wiring di main
sed -n '30,55p' cmd/api/main.go`,
      explain: [
        'Perintah kedua menghasilkan <b>handler bersih dari SQL</b> — membuktikan pemisahan lapisan benar-benar terjadi.',
        '<code>sed -n</code> menampilkan bagian wiring: tempat semua dependensi dirangkai.',
        'Kalau grep menemukan SQL di handler, pindahkan ke repository sebelum melangkah lebih jauh.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Handler mengimpor <code>database/sql</code> dan menulis query langsung.</li><li>Membuat dependensi (<code>repository.New...</code>) di dalam handler → mustahil di-mock.</li><li>Satu file <code>main.go</code> berisi ratusan route + logika.</li><li>Memakai model database langsung sebagai request body.</li><li>Lupa <code>internal/</code> sehingga detail implementasi bisa diimpor pihak luar.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Layered architecture', 'Pemisahan aplikasi menjadi lapisan bertanggung jawab.'],
        ['Handler', 'Lapisan yang menangani HTTP.'],
        ['Service', 'Lapisan logika bisnis.'],
        ['Repository', 'Lapisan akses data.'],
        ['Dependency injection', 'Menerima dependensi lewat parameter/constructor.'],
        ['DTO', 'Objek payload HTTP terpisah dari model.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Gambar lapisan dan sebutkan apa yang boleh diketahui tiap lapisan.</li><li>Kenapa <code>ProductHandler</code> menerima <code>service.ProductService</code> (interface) bukan <code>*sql.DB</code>?</li><li>Apa gunanya folder <code>internal/</code>?</li><li>Sebutkan 3 tanda handler sudah terlalu besar.</li><li>Bagaimana kamu menguji service tanpa menjalankan server atau database?</li></ol>'
    }
  ],
  recap: [
    'Pisahkan <b>handler (HTTP) → service (bisnis) → repository (DB)</b>.',
    'Dependency diterima lewat <b>constructor</b> (dependency injection), dibuat di <code>main</code>.',
    'Router dipisah dari <code>main.go</code> agar <code>main</code> hanya wiring.',
    'Pakai <b>DTO</b> untuk request, model untuk data dengan <code>json:"-"</code> pada field sensitif.',
    'Handler yang sehat hanya: binding → identitas → panggil service → response.'
  ]
});
