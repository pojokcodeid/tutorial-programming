/* ============================================================
   Pelajaran Gin — 14: Testing Aplikasi Gin
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-testing',
  title: 'Testing Aplikasi Gin',
  chapter: 'File & Testing',
  duration: '14 menit',
  intro: [
    'Kode yang tidak pernah diuji seperti jalan tanpa rambu-ramu: jalan sampai satu tikungan, lalu kecelakaan — dan kamu baru tahu setelah user yang melaporkan. Satu perubahan kecil pun bisa diam-diam merusak endpoint lain.',
    'Pelajaran ini membedah tiga lapis pengujian: <b>unit test</b> untuk logika bisnis, <b>handler test</b> dengan <code>httptest</code> tanpa server sungguhan, dan <b>integration test</b> dengan database nyata — plus teknik mock repository dan pengukuran coverage.'
  ],
  objectives: [
    'Menulis unit test dan memahami konvensi penamaan',
    'Menguji handler dengan <code>httptest</code> dan <code>gin.CreateTestContext</code>',
    'Membuat mock repository untuk menguji service',
    'Menjalankan integration test terhadap database',
    'Membaca hasil coverage dan menulis assertion yang jelas'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Tiga lapis pengujian</h3>'
    },
    {
      type: 'example',
      title: 'Piramida pengujian API',
      lang: 'text',
      output: false,
      code: `        ╱  Integration test  ╲         <- sedikit, paling lambat
       ╱  (handler + DB nyata) ╲
      ╱──────────────────────────╲
     ╱     Handler test (httptest) ╲    <- banyak, tanpa server
    ╱────────────────────────────────╲
   ╱        Unit test (service)        ╲  <- paling banyak, super cepat
  ╱──────────────────────────────────────╲

Kecepatan : unit >> handler > integration
Nilai     : integration membuktikan semuanya nyata terhubung`,
      explain: [
        'Unit test menguji logika bisnis dengan dependensi tiruan — hitungan milidetik.',
        'Handler test menguji binding + routing + response tanpa membuka port.',
        'Integration test membuktikan query SQL dan wiring benar-benar bekerja dengan database sungguhan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Unit test Go: konvensi</h3>'
    },
    {
      type: 'example',
      title: 'Bentuk dasar test',
      lang: 'go',
      output: false,
      code: `// internal/service/product_test.go
package service

import "testing"

func TestCreate_ValidName_ReturnsProduct(t *testing.T) {
\t// Arrange — siapkan data
\tsvc := NewProductService(&fakeRepo{})
\tin := model.Product{Name: "Laptop", Price: 10000}

\t// Act — jalankan yang diuji
\tgot, err := svc.Create(context.Background(), 1, in)

\t// Assert — periksa hasil
\tif err != nil {
\t\tt.Fatalf("Create() error = %v, want nil", err)
\t}
\tif got.Name != "Laptop" {
\t\tt.Errorf("Name = %q, want %q", got.Name, "Laptop")
\t}
}`,
      explain: [
        'Penamaan <code>TestX_Condition_Expectation</code> membuat test terbaca sebagai kalimat.',
        'Pola <b>Arrange → Act → Assert</b> menjaga test tetap terstruktur.',
        '<code>t.Fatalf</code> menghentikan test saat prasyarat gagal; <code>t.Errorf</code> melaporkan dan melanjutkan.',
        'File test berada di package yang sama (<code>package service</code>) agar bisa mengakses simbol internal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mock repository</h3><p>Unit test service tidak boleh menyentuh database — ganti repository dengan tiruan yang mengembalikan hasil terprogram:</p>'
    },
    {
      type: 'example',
      title: 'Fake repository sederhana',
      lang: 'go',
      output: false,
      code: `type fakeProductRepo struct {
\tcreated  []model.Product
\tgetByID  *model.Product
\tgetErr   error
}

func (f *fakeProductRepo) Create(ctx context.Context, uid int64, p model.Product) (*model.Product, error) {
\tp.ID = int64(len(f.created) + 1)
\tf.created = append(f.created, p) // catat pemanggilan untuk diverifikasi
\treturn &p, nil
}

func (f *fakeProductRepo) GetByID(ctx context.Context, id int64) (*model.Product, error) {
\tif f.getErr != nil {
\t\treturn nil, f.getErr
\t}
\treturn f.getByID, nil
}

// Uji kasus data tidak ada -> service harus meneruskan ErrNotFound
func TestGet_NotFound_ReturnsErrNotFound(t *testing.T) {
\trepo := &fakeProductRepo{getErr: apperr.ErrNotFound}
\tsvc := NewProductService(repo)

\t_, err := svc.Get(context.Background(), 999)
\tif !errors.Is(err, apperr.ErrNotFound) {
\t\tt.Fatalf("err = %v, want ErrNotFound", err)
\t}
}`,
      explain: [
        'Fake menyimpan pemanggilan (<code>f.created</code>) sehingga test bisa memverikan <b>apa</b> yang dipanggil service.',
        'Mengembalikan error terprogram memungkinkan menguji jalur error tanpa memaksa kondisi nyata.',
        'Karena service menerima <b>interface</b> (Pelajaran 7), fake ini bisa dipasang tanpa mengubah kode produksi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Handler test dengan <code>httptest</code></h3><p>Gin menyediakan test context sehingga kamu bisa memanggil handler langsung tanpa membuka port:</p>'
    },
    {
      type: 'example',
      title: 'Menguji endpoint tanpa server',
      lang: 'go',
      output: false,
      code: `func TestHealth_ReturnsOK(t *testing.T) {
\t// Siapkan engine dan route seperti produksi
\tr := gin.New()
\tr.GET("/health", func(c *gin.Context) {
\t\tc.JSON(200, gin.H{"status": "ok"})
\t})

\t// Buat request tiruan
\tw := httptest.NewRecorder()
\treq := httptest.NewRequest(http.MethodGet, "/health", nil)

\t// Layani request (tidak ada koneksi jaringan sama sekali)
\tr.ServeHTTP(w, req)

\t// Periksa status + body
\tif w.Code != http.StatusOK {
\t\tt.Fatalf("status = %d, want 200", w.Code)
\t}
\tvar body map[string]any
\tif err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
\t\tt.Fatalf("invalid JSON: %v", err)
\t}
\tif body["status"] != "ok" {
\t\tt.Errorf("status = %v, want ok", body["status"])
\t}
}`,
      explain: [
        '<code>httptest.NewRecorder()</code> merekam response di memori — tidak ada port yang dibuka.',
        '<code>r.ServeHTTP(w, req)</code> memanggil jalur routing yang sama persis dengan server sungguhan.',
        '<code>w.Code</code> adalah status code; <code>w.Body</code> adalah isi response.',
        'Test seperti ini berjalan dalam hitungan mikrodetik sehingga aman dijalankan ribuan kali.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menguji request berbody</h3>'
    },
    {
      type: 'example',
      title: 'POST JSON + assertion respons',
      lang: 'go',
      output: false,
      code: `func TestCreateProduct_InvalidPrice_Returns400(t *testing.T) {
\tr := setupRouter(fakeService{}) // helper yang memasang semua route

\tbody := strings.NewReader(\`{"name":"Laptop","price":-1,"stock":1,"status":"active"}\`)
\tw := httptest.NewRecorder()
\treq := httptest.NewRequest(http.MethodPost, "/api/v1/admin/products", body)
\treq.Header.Set("Content-Type", "application/json")

\tr.ServeHTTP(w, req)

\tif w.Code != http.StatusBadRequest {
\t\tt.Fatalf("status = %d, want 400", w.Code)
\t}

\tvar resp struct {
\t\tSuccess bool              \`json:"success"\`
\t\tErrors  map[string]string \`json:"errors"\`
\t}
\t_ = json.Unmarshal(w.Body.Bytes(), &resp)
\tif resp.Success {
\t\tt.Error("success = true, want false")
\t}
\tif _, ok := resp.Errors["Price"]; !ok {
\t\tt.Errorf("errors tidak memuat field Price: %v", resp.Errors)
\t}
}`,
      explain: [
        'Body dibuat dari <code>strings.NewReader</code> — cukup untuk <code>httptest.NewRequest</code>.',
        'Header <code>Content-Type</code> wajib di-set agar <code>ShouldBindJSON</code> mau membaca body.',
        'Assertion memeriksa <b>dua hal</b>: status 400 dan field <code>Price</code> ada di <code>errors</code> — bentuk response juga diuji.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Integration test dengan database</h3><p>Uji terakhir memakai database sungguhan (biasanya dari environment variable CI):</p>'
    },
    {
      type: 'example',
      title: 'Kerangka integration test',
      lang: 'go',
      output: false,
      code: `//go:build integration

func TestProductFlow_EndToEnd(t *testing.T) {
\tdsn := os.Getenv("TEST_DSN")
\tif dsn == "" {
\t\tt.Skip("TEST_DSN tidak diset — lewati integration test")
\t}
\tdb := openTestDB(t)
\tmigrate(t, db) // pastikan skema siap

\tr := setupRouter(repository.NewProductRepository(db))

\t// 1) buat
\tw := postJSON(t, r, "/api/v1/admin/products", `+"`"+`{"name":"X","price":1000,"stock":1,"status":"active"}`+"`"+`, adminToken())
\tif w.Code != 201 {
\t\tt.Fatalf("create status = %d, want 201", w.Code)
\t}

\t// 2) baca kembali
\tw = get(t, r, "/api/v1/products/1", "")
\tif w.Code != 200 {
\t\tt.Fatalf("get status = %d, want 200", w.Code)
\t}
}`,
      explain: [
        'Tag <code>//go:build integration</code> membuat test hanya jalan bila diminta eksplisit: <code>go test -tags integration ./...</code>.',
        '<code>t.Skip</code> saat <code>TEST_DSN</code> kosong — developer lokal tanpa database tidak melihat gagal.',
        'Alur create-then-read membuktikan query, mapping, dan handler saling terhubung.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menjalankan &amp; coverage</h3>'
    },
    {
      type: 'example',
      title: 'Perintah test yang berguna',
      lang: 'bash',
      output: false,
      code: `go test ./...                      # semua unit test
go test -v ./internal/service/      # verbose, lihat tiap test
go test -run TestCreate ./...       # jalankan test cocok pola nama
go test -cover ./...                # persentase coverage
go test -coverprofile=cover.out ./...
go tool cover -html=cover.out       # laporan HTML per baris

# Sample project
cd examples/gin-api
go test ./... -count=1              # -count=1 mencegah cache`,
      explain: [
        '<code>-v</code> menampilkan nama test yang berjalan — berguna saat satu test gagal.',
        '<code>-run</code> mempercepat iterasi: hanya jalankan test terkait perubahanmu.',
        '<code>-coverprofile</code> + <code>-html</code> menunjukkan baris mana yang belum teruji.',
        'Coverage tinggi bukan tujuan akhir — test yang <b>bermakna</b> (menangkap bug) yang penting.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: test sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api

# Unit + handler test
go test ./... -count=1 -v 2>&1 | tail -40

# Coverage
go test ./... -coverprofile=cover.out
go tool cover -func=cover.out | tail -10

# Vet tambahan (memeriksa pola mencurigakan)
go vet ./...`,
      explain: [
        '<code>go test</code> menjalankan seluruh test tanpa server maupun database (unit + handler).',
        '<code>go tool cover -func</code> merangkum coverage per fungsi — lihat fungsi yang 0%.',
        '<code>go vet</code> mendeteksi bug statis seperti argumen <code>Printf</code> yang salah.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Test bergantung urutan — test harus berdiri sendiri.</li><li>Memakai database produksi untuk test.</li><li>Hanya menguji jalur sukses — jalur error justru paling sering rusak.</li><li>Assertion lemah (<code>err == nil</code> saja) sehingga bug lolos.</li><li>Lupa <code>defer rows.Close()</code> di kode yang diuji → test bisa menggantung.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Unit test', 'Menguji satu unit logika tanpa dependensi luar.'],
        ['Integration test', 'Menguji beberapa komponen bersama (termasuk DB).'],
        ['<code>httptest</code>', 'Paket standar Go untuk request/response tiruan.'],
        ['Mock/Fake', 'Tiruan dependensi yang mengembalikan hasil terprogram.'],
        ['Coverage', 'Persentase baris kode yang dijalankan test.'],
        ['TDD', 'Menulis test sebelum kode produksi.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis unit test untuk <code>decreaseStock</code> dengan 3 kasus: cukup, kurang, dan product tidak ada.</li><li>Buat handler test yang memastikan <code>GET /products/:id</code> tidak ada mengembalikan 404.</li><li>Kenapa integration test memakai <code>t.Skip</code> saat DSN tidak tersedia?</li><li>Assertion apa yang perlu diperiksa saat menguji response validasi?</li><li>Perintah apa yang menampilkan baris kode yang belum teruji?</li></ol>'
    }
  ],
  recap: [
    'Tiga lapis: <b>unit</b> (cepat, banyak) → <b>handler/httptest</b> → <b>integration</b> (sedikit).',
    'Konvensi penamaan <code>TestX_Condition_Expectation</code> + pola Arrange/Act/Assert.',
    'Mock repository membuat service teruji tanpa database (thanks to interface).',
    '<code>httptest.NewRecorder</code> + <code>r.ServeHTTP</code> menguji endpoint tanpa port.',
    'Jalankan dengan <code>go test ./...</code>; inspeksi dengan <code>-v</code>, <code>-run</code>, dan <code>-cover</code>.'
  ]
});
