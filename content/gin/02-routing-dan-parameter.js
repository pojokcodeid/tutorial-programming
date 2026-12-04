/* ============================================================
   Pelajaran Gin — 02: Routing & Parameter
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-routing',
  title: 'Routing & Parameter',
  chapter: 'Fondasi',
  duration: '12 menit',
  intro: [
    'Satu URL bisa punya arti berbeda tergantung method HTTP-nya: <code>GET /products</code> membaca, <code>POST /products</code> membuat. Tanpa routing yang rapi, API kamu jadi tumpukan path acak yang sulit ditebak klien maupun tim sendiri.',
    'Pelajaran ini membedah method routing, membaca <b>path parameter</b> dan <b>query parameter</b>, mengelompokkan route dengan <code>Group()</code>, menyajikan file statis, menangani path tak dikenal, serta menghindari route conflict yang bikin panic saat startup.'
  ],
  objectives: [
    'Mendaftarkan route untuk tiap HTTP method',
    'Membaca path parameter (<code>/:id</code>) dan query parameter',
    'Mengelompokkan route dengan <code>Group()</code> termasuk group bersarang',
    'Menyajikan file statis dan melakukan redirect',
    'Menangani path tak dikenal dengan <code>NoRoute()</code> / <code>NoMethod()</code>',
    'Menghindari route conflict'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>HTTP method routing</h3><p>Setiap method punya makna REST. Satu URL yang sama melayani beberapa aksi berbeda:</p>'
    },
    {
      type: 'example',
      title: 'Satu resource, banyak method',
      lang: 'go',
      output: false,
      code: `r.GET("/products",       listProducts)     // baca
r.POST("/products",      createProduct)    // buat
r.GET("/products/:id",   showProduct)      // detail
r.PUT("/products/:id",   updateProduct)    // ganti penuh
r.PATCH("/products/:id", patchProduct)     // ganti sebagian
r.DELETE("/products/:id", deleteProduct)`,
      explain: [
        '<code>GET</code> membaca data tanpa mengubah; <code>POST</code> membuat data baru.',
        '<code>PUT</code> mengganti <b>seluruh</b> field, <code>PATCH</code> mengganti <b>sebagian</b>.',
        '<code>DELETE</code> menghapus data — biasanya membalas <code>204 No Content</code>.',
        'Method adalah bagian dari identitas route, jadi <code>GET /products</code> dan <code>POST /products</code> adalah dua route terpisah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Path parameter</h3><p>Tanda <code>:</code> menandai bagian URL yang berubah-ubah. Nilainya dibaca dengan <code>c.Param</code> yang <b>selalu mengembalikan string</b>:</p>'
    },
    {
      type: 'example',
      title: 'Membaca :id dari URL',
      lang: 'go',
      output: false,
      code: `r.GET("/products/:id", func(c *gin.Context) {
	id := c.Param("id") // selalu string
	c.String(200, "produk id = "+id)
})`,
      explain: [
        '<code>c.Param("id")</code> mengembalikan isi bagian <code>:id</code> sebagai string.',
        '<code>curl http://localhost:8080/products/42</code> menghasilkan <code>produk id = 42</code>.',
        'Untuk angka, kamu harus konversi sendiri dan menangani errornya — binding URI di Pelajaran 3 jauh lebih rapi untuk ini.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Query string</h3><p>Bagian setelah <code>?</code> dibaca dengan <code>c.Query</code>. Untuk nilai bawaan, pakai <code>c.DefaultQuery</code>:</p>'
    },
    {
      type: 'example',
      title: 'Query parameter dengan nilai bawaan',
      lang: 'go',
      output: false,
      code: `r.GET("/search", func(c *gin.Context) {
	q := c.Query("q")                        // ?q=laptop
	page := c.DefaultQuery("page", "1")       // default bila kosong
	c.String(200, "q=%s page=%s", q, page)
})`,
      explain: [
        '<code>c.Query("q")</code> mengembalikan string kosong bila parameter tidak ada.',
        '<code>c.DefaultQuery("page", "1")</code> mengembalikan <code>"1"</code> bila tidak dikirim client.',
        'Contoh pemakaian: <code>curl "http://localhost:8080/search?q=laptop&amp;page=2"</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Route group dengan <code>Group()</code></h3><p>Group memungkinkan <b>prefix bersama</b> dan <b>middleware bersama</b> untuk sekumpulan route — inilah dasar versioning API:</p>'
    },
    {
      type: 'example',
      title: 'Group dengan middleware khusus',
      lang: 'go',
      output: false,
      code: `api := r.Group("/api/v1")
{
	api.GET("/products", listProducts)
	api.POST("/products", createProduct)
}

admin := r.Group("/admin")
{
	admin.Use(authMiddleware()) // middleware khusus group ini
	admin.GET("/stats", stats)
}`,
      explain: [
        '<code>r.Group("/api/v1")</code> membuat objek group yang menambahkan prefix ke semua route di dalamnya.',
        '<code>admin.Use(...)</code> memasang middleware <b>hanya untuk route dalam group</b> — route publik tidak terpengaruh.',
        'Group membuat endpoint <code>/api/v1/products</code> dan <code>/admin/stats</code> dengan kode yang tersusun.'
      ]
    },
    {
      type: 'text',
      html: '<p>Group bisa <b>bersarang</b> — anak mewarisi prefix &amp; middleware induk:</p>'
    },
    {
      type: 'example',
      title: 'Group bersarang untuk versioning',
      lang: 'go',
      output: false,
      code: `v1 := r.Group("/api")
{
	v1.GET("/products", list)          // /api/products
	v1.GET("/users", listUsers)        // /api/users

	admin := v1.Group("/admin")         // anak dari /api
	{
		admin.DELETE("/products/:id", remove) // /api/admin/products/:id
	}
}`,
      explain: [
        'Group anak <code>v1.Group("/admin")</code> mewarisi prefix <code>/api</code> sehingga hasil akhirnya <code>/api/admin/...</code>.',
        'Versioning API memakai pola ini: <code>/api/v1</code>, <code>/api/v2</code> — begitu ada perubahan besar, cukup menambah group baru tanpa merusak klien lama.',
        'Middleware induk juga diwariskan ke anak, jadi auth cukup dipasang sekali di level atas.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Static file dan redirect</h3><p>Gin menyediakan helper untuk menyajikan folder dan memindahkan client:</p>'
    },
    {
      type: 'example',
      title: 'Static, StaticFile, dan Redirect',
      lang: 'go',
      output: false,
      code: `// Sajikan isi folder ./web pada /static/...
r.Static("/static", "./web")

// Sajikan satu file
r.StaticFile("/favicon.ico", "./web/favicon.ico")

// Redirect
r.GET("/old", func(c *gin.Context) {
	c.Redirect(301, "/new")
})`,
      explain: [
        '<code>r.Static(prefix, dir)</code> menyajikan seluruh isi folder — <code>GET /static/index.html</code> membaca <code>./web/index.html</code>.',
        '<code>r.StaticFile</code> untuk satu file tunggal (mis. favicon).',
        '<code>c.Redirect(code, url)</code> mengirim redirect — <code>301</code> permanen, <code>302</code> sementara.'
      ]
    },
    {
      type: 'text',
      html: '<h3><code>NoRoute()</code> dan <code>NoMethod()</code></h3><p>Tanpa ini, path asing dijawab 404 polos dari Gin. Dengan ini kamu bisa menjaga <b>bentuk response konsisten</b> (dibahas tuntas di Pelajaran 8):</p>'
    },
    {
      type: 'example',
      title: 'Response 404 & 405 yang konsisten',
      lang: 'go',
      output: false,
      code: `r.NoRoute(func(c *gin.Context) {
	c.JSON(404, gin.H{"success": false, "message": "route tidak ditemukan"})
})

r.NoMethod(func(c *gin.Context) {
	c.JSON(405, gin.H{"success": false, "message": "method tidak diizinkan"})
})`,
      explain: [
        '<code>NoRoute</code> dipanggil untuk path yang tidak terdaftar — status default-nya 404.',
        '<code>NoMethod</code> menangani path ada tapi method-nya salah — status 405 Method Not Allowed.',
        'Keduanya memastikan <b>semua</b> response memakai format JSON yang sama, termasuk yang gagal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Route conflict dan urutan</h3><ul><li>Dua route dengan <b>method + path identik</b> → <b>panic saat startup</b> (Gin sengaja gagal cepat).</li><li>Route statis vs parametrik bisa dipakai bersama selama bentuknya berbeda:</li></ul>'
    },
    {
      type: 'example',
      title: 'Statis dan parametrik hidup berdampingan',
      lang: 'go',
      output: false,
      code: `r.GET("/products/new", showNew)   // statis — didahulukan
r.GET("/products/:id", showByID)  // parametrik`,
      explain: [
        '<code>/products/new</code> (statis) dan <code>/products/42</code> (parametrik) dianggap <b>bentuk berbeda</b> sehingga aman.',
        'Gin memprioritaskan path statis saat keduanya bisa cocok — <code>/products/new</code> akan memanggil <code>showNew</code>.',
        '<b>Jangan</b> membuat <code>/products/:id</code> dan <code>/products/:name</code> — keduanya berbentuk identik sehingga panic.',
        'Wildcard <code>*filepath</code> hanya boleh di <b>ujung</b> path (<code>/static/*filepath</code>).'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Menulis <code>/products/:id</code> dan <code>/products/:userId</code> → panic karena bentrok.</li><li>Menganggap <code>c.Param("id")</code> berupa angka — selalu string.</li><li>Lupa bahwa group tidak otomatis membatasi method; route tetap didaftarkan per method.</li><li>Membuat route <code>/getProducts</code> (kata kerja) — REST memakai kata benda + method.</li></ul>'
    },
    {
      type: 'tip',
      title: 'Prinsip penulisan route',
      text: '<p>Tulis route <b>spesifik sebelum umum</b>, dan pastikan tidak ada dua route dengan bentuk path sama pada method yang sama. Untuk mengecek seluruh route yang terdaftar, kamu bisa mencetaknya lewat <code>engine.Routes()</code> di awal program.'
    },
    {
      type: 'example',
      title: 'Lab: telusuri route sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

# Route dasar
curl -s http://localhost:8080/
curl -s http://localhost:8080/health

# Path parameter + query
curl -s "http://localhost:8080/api/v1/products/1"
curl -s "http://localhost:8080/api/v1/products?page=1&limit=5&status=active"

# Route group admin (tanpa token -> ditolak, dibahas Pelajaran 9/10)
curl -i -X POST http://localhost:8080/api/v1/admin/products`,
      explain: [
        '<code>/</code> dan <code>/health</code> → <code>200</code>.',
        '<code>/api/v1/products/1</code> → <code>200</code> (ada data) atau <code>404</code> (belum ada).',
        '<code>/api/v1/admin/products</code> tanpa token → <code>401</code> — membuktikan route group admin terpisah dari route publik.'
      ]
    },
    {
      type: 'vocab',
      items: [
        ['Route', 'Pasangan method + path yang dilayani server.'],
        ['Path parameter', 'Bagian URL berubah-ubah (<code>/:id</code>).'],
        ['Query parameter', 'Pasangan key=value setelah <code>?</code>.'],
        ['Route group', 'Sekumpulan route dengan prefix &amp; middleware bersama.'],
        ['Versioning', 'Memisahkan versi API (<code>/api/v1</code>, <code>/api/v2</code>).'],
        ['NoRoute', 'Handler untuk path yang tidak terdaftar.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat route <code>GET /api/v1/products/:id</code> yang menampilkan id dari URL.</li><li>Buat group <code>/api/v1</code> berisi <code>GET /products</code> dan <code>POST /products</code>.</li><li>Bagaimana cara membedakan request <code>/products/42</code> (param) dan <code>/products/new</code> (statis)?</li><li>Tulis <code>NoRoute</code> yang mengirim JSON <code>{"success":false,"message":"tidak ada"}</code>.</li><li>Kenapa <code>c.Param("id")</code> tidak bisa langsung dijadikan <code>int64</code>?</li></ol>'
    }
  ],
  recap: [
    'Route didaftarkan per method: <code>GET/POST/PUT/PATCH/DELETE</code>.',
    'Path parameter memakai <code>/:id</code> dan dibaca <code>c.Param</code> (string).',
    'Query parameter dibaca <code>c.Query</code> / <code>c.DefaultQuery</code>.',
    '<code>Group()</code> membuat prefix + middleware bersama; mendukung bersarang untuk versioning.',
    '<code>Static</code>/<code>StaticFile</code> menyajikan file; <code>Redirect</code> memindahkan client.',
    '<code>NoRoute</code>/<code>NoMethod</code> menjaga respons konsisten.',
    'Dua route berbentuk sama pada method sama → <b>panic</b>; tulis yang spesifik lebih dulu.'
  ]
});
