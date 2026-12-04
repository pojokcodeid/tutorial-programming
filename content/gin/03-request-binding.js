/* ============================================================
   Pelajaran Gin — 03: Request Binding
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-binding',
  title: 'Request Binding',
  chapter: 'Input & Validasi',
  duration: '12 menit',
  intro: [
    'Setiap request membawa data: JSON di body, filter di query string, ID di URL, API key di header. Membaca semuanya manual berarti menulis parsing yang berulang dan mudah salah — satu lupa konversi tipe saja, bug sudah masuk produksi.',
    '<b>Binding</b> adalah proses mengisi struct dari data request secara otomatis. Pelajaran ini membedah pilihan metode <code>ShouldBind*</code>, tag struct (<code>json</code>, <code>form</code>, <code>uri</code>, <code>header</code>), konsep DTO, serta bedanya <code>Bind</code> dan <code>ShouldBind</code>.'
  ],
  objectives: [
    'Memetakan request ke struct lewat <code>ShouldBind*</code> yang tepat',
    'Memakai tag <code>json</code>, <code>form</code>, <code>uri</code>, dan <code>header</code>',
    'Membedakan <code>Bind</code> dan <code>ShouldBind</code>',
    'Membuat DTO (Data Transfer Object) untuk request',
    'Menangani binding error dengan response yang konsisten'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Apa itu binding?</h3><p>Tanpa binding, kamu parsing manual — verbose dan mudah salah:</p>'
    },
    {
      type: 'example',
      title: 'Dua cara membaca body yang sama',
      lang: 'go',
      output: false,
      code: `// TANPA binding — verbose & mudah salah
var input struct {
	Name  string \`json:"name"\`
	Price int    \`json:"price"\`
}
if err := json.NewDecoder(c.Request.Body).Decode(&input); err != nil {
	// tangani sendiri...
}

// DENGAN binding — satu baris
var input CreateProductInput
if err := c.ShouldBindJSON(&input); err != nil {
	// ...
}`,
      explain: [
        'Cara manual mengharuskan kamu membuat struct, membuka decoder, dan menangani error sendiri.',
        '<code>c.ShouldBindJSON(&amp;input)</code> mengisi struct sekaligus memvalidasi tipe — jauh lebih singkat.',
        'Perhatikan tag <code>json:"name"</code> tetap diperlukan: itulah yang memberi tahu field mana yang diisi dari key mana.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pilihan <code>ShouldBind*</code></h3><p>Gin menyediakan metode per sumber data. Pilih sesuai datanya:</p><table><thead><tr><th>Method</th><th>Sumber data</th><th>Biasa untuk</th></tr></thead><tbody><tr><td><code>ShouldBindJSON(&amp;x)</code></td><td>Body JSON</td><td>POST/PUT payload</td></tr><tr><td><code>ShouldBindQuery(&amp;x)</code></td><td>Query string (<code>?a=1</code>)</td><td>Filter, pagination</td></tr><tr><td><code>ShouldBindUri(&amp;x)</code></td><td>Path parameter (<code>/:id</code>)</td><td>ID di URL</td></tr><tr><td><code>ShouldBindHeader(&amp;x)</code></td><td>Header HTTP</td><td>API key, versi klien</td></tr><tr><td><code>ShouldBind(&amp;x)</code></td><td>Otomatis: JSON bila <code>Content-Type: application/json</code>, selain itu form</td><td>Serbaguna</td></tr><tr><td><code>ShouldBindForm(&amp;x)</code></td><td>Form-urlencoded / multipart</td><td>Form HTML, upload</td></tr></tbody></table><blockquote style="border-left:3px solid var(--accent);padding-left:12px;margin:12px 0"><code>ShouldBind*</code> <b>mengembalikan error</b> (aman), sedangkan <code>Bind*</code> akan <b>mematikan request</b> dengan 400 bila gagal. Untuk API yang ingin mengontrol response, pakai <b><code>ShouldBind*</code></b>.</blockquote>'
    },
    {
      type: 'text',
      html: '<h3>Tag pada struct</h3><p>Tag memberi tahu Gin <b>field mana</b> yang diisi dari <b>bagian request mana</b>:</p>'
    },
    {
      type: 'example',
      title: 'Tag per sumber data',
      lang: 'go',
      output: false,
      code: `type CreateProductInput struct {
	Name  string \`json:"name" form:"name"\`
	Price int    \`json:"price" form:"price"\`
	Stock int    \`json:"stock" form:"stock"\`
}

type IDParam struct {
	ID int64 \`uri:"id"\`
}

type ListQuery struct {
	Page  int    \`form:"page"\`
	Limit int    \`form:"limit"\`
	Q     string \`form:"q"\`
}

type AuthHeader struct {
	APIKey string \`header:"X-API-Key"\`
}`,
      explain: [
        '<code>json:"name"</code> dibaca dari field JSON body.',
        '<code>form:"name"</code> dibaca dari form field <b>atau</b> query parameter — inilah tag untuk <code>ShouldBindQuery</code>.',
        '<code>uri:"id"</code> dibaca dari path parameter <code>:id</code>.',
        '<code>header:"X-API-Key"</code> dibaca dari header HTTP dengan nama persis itu.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Contoh nyata per sumber data</h3>'
    },
    {
      type: 'example',
      title: 'Binding JSON, query, URI, dan header',
      lang: 'go',
      output: false,
      code: `// 1) JSON body — buat produk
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
	if err := c.ShouldBindQuery(&q); err != nil {
		// ...
	}
	// q.Page, q.Limit, q.Q sudah terisi (atau nol bila tidak dikirim)
})

// 3) URI — ambil ID
r.GET("/products/:id", func(c *gin.Context) {
	var p IDParam
	if err := c.ShouldBindUri(&p); err != nil {
		// ...
	}
	// p.ID sudah berupa int64
})

// 4) Header — API key
r.Use(func(c *gin.Context) {
	var h AuthHeader
	_ = c.ShouldBindHeader(&h)
	// h.APIKey
})`,
      explain: [
        'Setiap metode mengisi struct yang <b>berbeda</b> sesuai sumber datanya — inilah alasan tag-nya juga berbeda.',
        '<code>ShouldBindUri</code> otomatis mengkonversi <code>:id</code> menjadi <code>int64</code>, jadi kamu tidak perlu parsing manual.',
        'Field yang tidak dikirim client akan bernilai <b>nol</b> (0, "" , false) — jangan bingung, itu memang default Go.'
      ]
    },
    {
      type: 'text',
      html: '<h3>DTO: memisahkan payload dari model</h3><p><b>Model</b> mewakili data di database; <b>DTO</b> mewakili bentuk payload HTTP. Keduanya sengaja dipisah agar perubahan API tidak memaksa mengubah skema database (dan sebaliknya):</p>'
    },
    {
      type: 'example',
      title: 'DTO request terpisah dari model',
      lang: 'go',
      output: false,
      code: `// internal/dto/dto.go
type CreateProductRequest struct {
	Name  string \`json:"name"  binding:"required,min=3"\`
	Price int64  \`json:"price" binding:"required,gt=0"\`
	Stock int    \`json:"stock" binding:"gte=0"\`
}

// Handler memakai DTO, lalu memetakannya ke model
var in dto.CreateProductRequest
if err := c.ShouldBindJSON(&in); err != nil {
	// ...
}
product := model.Product{Name: in.Name, Price: in.Price, Stock: in.Stock}`,
      explain: [
        'DTO memuat tag <code>binding</code> untuk validasi — dibahas tuntas di Pelajaran 4.',
        'Handler memetakan DTO ke model, sehingga <b>kedua bentuk bisa berubah independen</b>.',
        'Dengan begini field rahasia (mis. <code>password_hash</code>, <code>created_by</code>) tidak pernah ikut ter-serialize ke JSON.'
      ]
    },
    {
      type: 'warn',
      title: 'Kenapa tidak pakai model langsung sebagai request?',
      text: '<ul><li>Model memuat field yang <b>tidak boleh</b> dikontrol client (mis. <code>ID</code>, <code>created_at</code>, <code>password_hash</code>).</li><li>Validasi jadi kotor — aturan payload berbeda dengan aturan penyimpanan.</li><li>Perubahan internal (menambah kolom) bisa tidak sengaja mengubah kontrak API.</li></ul>'
    },
    {
      type: 'text',
      html: '<h3>Binding error dan response yang konsisten</h3><p>Saat binding gagal, error berisi detail teknis (nama field + tag). Untuk client, kamu biasanya ingin <b>pesan yang rapi</b>. Pola lengkapnya dibahas di Pelajaran 4 &amp; 8; intinya:</p>'
    },
    {
      type: 'example',
      title: 'Jangan kirim error mentah ke client',
      lang: 'go',
      output: false,
      code: `if err := c.ShouldBindJSON(&in); err != nil {
	// Jangan kirim mentah err.Error() yang penuh detail internal
	c.JSON(400, gin.H{"success": false, "message": "permintaan tidak valid"})
	return
}`,
      explain: [
        '<code>err.Error()</code> dari validator berisi nama field dan tag — berguna untuk log, bukan untuk client.',
        'Response rapi membuat kontrak API stabil walau pesan teknis berubah.',
        'Implementasi lengkap pemetaan error ada di <code>internal/response</code> — kamu memakainya sepanjang bab ini.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: coba keempat sumber data',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

# Bind JSON — buat produk (login admin dulu)
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

curl -s -X POST http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \\
  -d '{"name":"Laptop","price":10000000,"stock":2,"status":"active"}'

# Bind query — daftar + filter
curl -s "http://localhost:8080/api/v1/products?page=1&limit=2&sort=price&order=desc"

# Bind URI — detail produk
curl -s http://localhost:8080/api/v1/products/1

# Bind gagal (price negatif) -> 400 + field errors
curl -s -X POST http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \\
  -d '{"name":"Laptop","price":-1,"stock":1,"status":"active"}'`,
      explain: [
        'Login menghasilkan <code>TOKEN</code> yang dipakai pada dua request berikutnya.',
        'Permintaan valid mengembalikan <code>201</code>/<code>200</code> dengan objek <code>data</code>.',
        'Permintaan invalid mengembalikan <code>400</code> dengan objek <code>errors</code> — bentuk inilah yang akan kamu standarkan di Pelajaran 8.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Memakai tag <code>json</code> untuk query — query membaca tag <code>form</code>.</li><li>Lupa <code>Content-Type: application/json</code> saat pakai <code>ShouldBindJSON</code> (Gin bisa menolak).</li><li>Memakai <code>Bind</code> (yang mematikan request) padahal ingin mengontrol pesan error sendiri.</li><li>Memakai model database langsung sebagai request — field rahasia bisa bocor.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Binding', 'Mengisi struct dari data request otomatis.'],
        ['DTO', 'Objek yang mewakili payload request/response, terpisah dari model.'],
        ['Tag struct', 'Metadata pada field yang memberi tahu sumber data.'],
        ['ShouldBind', 'Varian binding yang mengembalikan error, bukan mematikan request.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bedakan <code>ShouldBindJSON</code> dan <code>ShouldBindQuery</code> — masing-masing membaca dari mana?</li><li>Tulis struct <code>LoginInput</code> dengan tag untuk JSON <code>username</code> dan <code>password</code>.</li><li>Kenapa field <code>PasswordHash</code> tidak boleh ada di DTO response?</li><li>Kapan <code>c.ShouldBindUri</code> dipanggil dan apa yang terjadi bila <code>:id</code> bukan angka?</li><li>Apa risiko memakai <code>c.BindJSON</code> langsung di handler?</li></ol>'
    }
  ],
  recap: [
    '<b>Binding</b> memetakan request ke struct otomatis.',
    'Pilih <code>ShouldBindJSON</code> / <code>Query</code> / <code>Uri</code> / <code>Header</code> / <code>Form</code> sesuai sumber data.',
    'Tag: <code>json</code>, <code>form</code>, <code>uri</code>, <code>header</code>.',
    '<code>ShouldBind*</code> mengembalikan error; <code>Bind*</code> mematikan request dengan 400.',
    'Pakai <b>DTO</b> terpisah dari model agar kontrak API &amp; skema DB lepas satu sama lain.'
  ]
});
