/* ============================================================
   Pelajaran Gin — 01: Pengenalan Gin & HTTP Server
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-pengenalan',
  title: 'Pengenalan Gin & HTTP Server',
  chapter: 'Fondasi',
  duration: '12 menit',
  intro: [
    '<code>net/http</code> Go itu seperti <b>dapur lengkap tapi tanpa resep</b>. Semua peralatan ada — kamu bisa memasak apa saja. Tapi setiap kali mau bikin menu, kamu mengukur bumbu dari nol: parsing URL, membaca parameter, menyusun JSON, menangani error.',
    '<b>Gin adalah resep + peralatan siap pakai di dapur yang sama.</b> Kamu tetap memakai Go dan <code>net/http</code> di baliknya, tapi urusan routing, binding, middleware, dan response sudah disiapkan — kamu tinggal fokus ke logika bisnis. Pelajaran ini membedah apa itu Gin, perbedaannya dengan <code>net/http</code> standar, cara menjalankan server pertama, peran <code>gin.Context</code>, dan cara mengirim response dengan status code yang tepat.'
  ],
  objectives: [
    'Menjelaskan apa itu Gin dan kapan memakainya dibanding <code>net/http</code>',
    'Membuat instance Gin dengan <code>gin.Default()</code> dan <code>gin.New()</code>',
    'Menjalankan HTTP server lewat <code>Run()</code>',
    'Menjelaskan peran <code>gin.Context</code> dan handler function',
    'Mengirim response dengan <code>c.String()</code>, <code>c.JSON()</code>, <code>c.Data()</code>, dan <code>c.Status()</code>',
    'Memilih HTTP status code yang tepat'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Apa itu Gin?</h3><p><b>Gin</b> adalah <b>framework web di atas <code>net/http</code></b> Go yang mempermudah routing, binding request, middleware, dan pengiriman response. Ia tidak menggantikan Go — ia hanya menutupi pekerjaan berulang yang biasanya kamu tulis manual.</p><blockquote style="border-left:3px solid var(--accent);padding-left:12px;margin:12px 0"><b>Gin = framework web di atas <code>net/http</code> Go</b> yang mempermudah routing, binding request, middleware, dan pengiriman response.</blockquote>'
    },
    {
      type: 'text',
      html: '<h3>Kenapa Gin?</h3><p>Bandingkan langsung dengan paket bawaan Go:</p><table><thead><tr><th>Aspek</th><th><code>net/http</code> standar</th><th>Gin</th></tr></thead><tbody><tr><td>Routing</td><td>Pola <code>{id}</code> (Go 1.22+)</td><td>Lebih ekspresif, route group, wildcard</td></tr><tr><td>Binding</td><td>Parsing manual</td><td><code>ShouldBindJSON</code> dll. otomatis</td></tr><tr><td>Validasi</td><td>Manual per field</td><td>Tag <code>binding:&quot;required&quot;</code></td></tr><tr><td>Middleware</td><td>Wrapper <code>http.Handler</code></td><td>Rantai <code>gin.HandlerFunc</code> ringkas</td></tr><tr><td>Kecepatan</td><td>Sangat cepat</td><td>Sangat cepat (benchmark tinggi)</td></tr><tr><td>Komunitas</td><td>Bawaan Go</td><td>Ekosistem luas, banyak contoh</td></tr></tbody></table><p>Gin tetap <b>sangat cepat</b> — ia tidak menambah lapisan berat. Itulah alasan ia jadi salah satu framework Go paling populer.</p>'
    },
    {
      type: 'text',
      html: '<h3>Instalasi</h3><p>Gin dipasang lewat Go modules. Untuk proyek baru:</p>'
    },
    {
      type: 'example',
      title: 'Pasang Gin di proyek baru',
      lang: 'bash',
      output: false,
      code: `mkdir my-api && cd my-api
go mod init example.com/my-api
go get github.com/gin-gonic/gin`,
      explain: [
        '<code>go mod init</code> membuat <code>go.mod</code> — identitas modul dan versi Go yang dipakai.',
        '<code>go get</code> mengunduh Gin lalu mencatatnya di <code>go.mod</code> + <code>go.sum</code>.',
        'Di sample project bab ini, dependensi ini <b>sudah terpasang</b> — kamu cukup <code>go run</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Server Gin pertama kamu</h3><p>Tiga baris inti: buat engine, daftarkan route, jalankan server:</p>'
    },
    {
      type: 'example',
      title: 'Hello world dengan Gin',
      lang: 'go',
      output: false,
      code: `package main

import "github.com/gin-gonic/gin"

func main() {
	// gin.Default() = engine + middleware bawaan (Logger & Recovery)
	r := gin.Default()

	r.GET("/", func(c *gin.Context) {
		c.String(200, "Halo dari Gin!")
	})

	// Run() memblokir (blocking) sampai server berhenti
	r.Run(":8080")
}`,
      explain: [
        '<code>gin.Default()</code> membuat <code>gin.Engine</code> sekaligus memasang dua middleware bawaan: <b>Logger</b> (cetak log tiap request) dan <b>Recovery</b> (tangkap panic).',
        '<code>r.GET("/", ...)</code> mendaftarkan handler untuk <code>GET /</code> — pola ini disebut <b>routing</b>.',
        '<code>c.String(200, ...)</code> mengirim response teks dengan status 200.',
        '<code>r.Run(":8080")</code> <b>memblokir</b> goroutine <code>main</code> sampai server berhenti.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: jalankan dan uji server pertama',
      lang: 'bash',
      output: false,
      code: `go run main.go

# terminal lain:
curl -i http://localhost:8080`,
      explain: [
        'Ekspektasi: <code>HTTP/1.1 200 OK</code> dengan body <code>Halo dari Gin!</code>.',
        'Di terminal server muncul log akses dari middleware Logger bawaan — bukti middleware berjalan sebelum handler.',
        'Flag <code>-i</code> menampilkan status line + header supaya kamu langsung melihat status code.'
      ]
    },
    {
      type: 'text',
      html: '<h3><code>gin.Default()</code> vs <code>gin.New()</code></h3><p>Pilihan ini menentukan apakah kamu memakai middleware bawaan atau menyusunnya sendiri:</p><table><thead><tr><th></th><th><code>gin.Default()</code></th><th><code>gin.New()</code></th></tr></thead><tbody><tr><td>Middleware bawaan</td><td><code>Logger</code> + <code>Recovery</code></td><td>Tidak ada</td></tr><tr><td>Cocok untuk</td><td>Development &amp; produksi sederhana</td><td>Kamu ingin urutan middleware penuh terkendali</td></tr><tr><td>Panic handling</td><td>Otomatis ditangani Recovery</td><td>Harus kamu tambahkan sendiri</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'gin.New() dengan kontrol manual',
      lang: 'go',
      output: false,
      code: `// Tanpa middleware bawaan — pasang manual sesuai kebutuhan
r := gin.New()
r.Use(gin.Recovery()) // tetap aman dari panic`,
      explain: [
        '<code>gin.New()</code> mengembalikan engine <b>polos</b> tanpa Logger maupun Recovery.',
        '<code>r.Use(...)</code> memasang middleware secara <b>global</b> — semua route melewatinya.',
        'Sample project memakai pola ini: <code>gin.New()</code> lalu memasang <code>RequestID</code> + <code>Logging</code> sendiri, supaya urutannya jelas dan log bisa membawa request ID (Pelajaran 6).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Gin Engine dan <code>gin.Context</code></h3><ul><li><b><code>gin.Engine</code></b> = server/router tempat kamu mendaftarkan route (<code>r.GET</code>, <code>r.POST</code>).</li><li><b><code>gin.Context</code></b> = <b>objek per-request</b>. Satu context lahir untuk tiap request dan mati setelah request selesai. Ia membawa request (param, query, body, header), response writer, dan penyimpanan nilai (<code>c.Set</code> / <code>c.Get</code>).</li></ul><p><b>Handler function</b> adalah fungsi yang menerima <code>*gin.Context</code>:</p>'
    },
    {
      type: 'example',
      title: 'Bentuk handler function',
      lang: 'go',
      output: false,
      code: `func hello(c *gin.Context) {
	c.String(200, "Halo")
}

r.GET("/halo", hello)`,
      explain: [
        'Signature handler selalu <b><code>func(c *gin.Context)</code></b> — inilah kontrak yang diharapkan Gin.',
        'Handler bisa berupa fungsi bernama (seperti di atas) maupun closure inline.',
        'Satu handler menangani <b>satu kombinasi method + path</b>.'
      ]
    },
    {
      type: 'warn',
      title: 'Jangan simpan context setelah request selesai',
      text: '<ul><li><b>Jangan simpan <code>gin.Context</code> di variabel global</b> atau pakai setelah request selesai — ia hanya valid selama request berjalan.</li><li>Simpan <b>nilainya</b> saja (mis. ID user) ke variabel biasa bila perlu dipakai lebih lama.</li><li>Memanggil <code>r.Run()</code> dari dalam goroutine tanpa kebutuhan juga keliru — <code>Run()</code> memang dirancang memblokir <code>main</code>.</li>'
    },
    {
      type: 'text',
      html: '<h3>Mengirim response</h3><p>Gin menyediakan helper per jenis response. Untuk API, <code>c.JSON</code> adalah yang paling sering dipakai:</p>'
    },
    {
      type: 'example',
      title: 'Empat cara mengirim response',
      lang: 'go',
      output: false,
      code: `r.GET("/responses", func(c *gin.Context) {
	// 1. String polos
	c.String(200, "Halo, %s!", "dunia")

	// 2. JSON (paling umum untuk API)
	c.JSON(200, gin.H{
		"nama": "Budi",
		"umur": 30,
	})

	// 3. Data biner (mis. file)
	c.Data(200, "image/png", []byte{0x89, 0x50, 0x4E, 0x47})

	// 4. Hanya status tanpa body
	c.Status(204)
})`,
      explain: [
        '<code>c.String(code, format, args...)</code> untuk teks biasa — mendukung format <code>fmt</code>.',
        '<code>c.JSON(code, obj)</code> meng-serialize objek Go (termasuk <code>gin.H</code>, alias <code>map[string]any</code>) menjadi JSON.',
        '<code>c.Data(code, contentType, data)</code> untuk biner — misal mengirim gambar atau file unduhan.',
        '<code>c.Status(code)</code> hanya mengirim status tanpa body — cocok untuk <code>204 No Content</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>HTTP status code yang umum</h3><p>Memilih kode yang tepat adalah bagian dari kontrak API. Hafalkan yang ini dulu:</p><table><thead><tr><th>Code</th><th>Arti</th><th>Contoh pemakaian</th></tr></thead><tbody><tr><td><code>200</code></td><td>OK</td><td>GET/PUT/PATCH sukses</td></tr><tr><td><code>201</code></td><td>Created</td><td>POST berhasil membuat data</td></tr><tr><td><code>204</code></td><td>No Content</td><td>DELETE sukses tanpa body</td></tr><tr><td><code>400</code></td><td>Bad Request</td><td>Request tidak valid / gagal binding</td></tr><tr><td><code>401</code></td><td>Unauthorized</td><td>Belum login / token salah</td></tr><tr><td><code>403</code></td><td>Forbidden</td><td>Login tapi tidak berizin</td></tr><tr><td><code>404</code></td><td>Not Found</td><td>Data/route tidak ada</td></tr><tr><td><code>409</code></td><td>Conflict</td><td>Username sudah dipakai</td></tr><tr><td><code>413</code></td><td>Payload Too Large</td><td>Upload melebihi batas</td></tr><tr><td><code>429</code></td><td>Too Many Requests</td><td>Kena rate limit</td></tr><tr><td><code>500</code></td><td>Internal Server Error</td><td>Error tak terduga di server</td></tr></tbody></table>'
    },
    {
      type: 'warn',
      title: 'Jangan balas error dengan 200',
      text: '<p><b>Aturan emas:</b> jangan balas error dengan <code>200</code>. Client membutuhkan status code untuk tahu apa yang terjadi — memaksa mereka membaca body hanya untuk membedakan sukses/gagal membuat API sulit dipakai. Daftar lengkap pemetaan error → status ada di Pelajaran 8.</p>'
    },
    {
      type: 'example',
      title: 'Lab: amati response sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

# Health check
curl -i http://localhost:8080/health

# Response JSON
curl -s http://localhost:8080/ | python3 -m json.tool

# Route tak dikenal (NoRoute)
curl -i http://localhost:8080/tidak-ada`,
      explain: [
        '<code>/health</code> → <code>200</code> + <code>{"status":"ok"}</code>.',
        '<code>/</code> → <code>200</code> + JSON berisi <code>message</code> dan <code>docs</code>.',
        '<code>/tidak-ada</code> → <code>404</code> dengan JSON <code>{"success":false,...}</code> — format terstruktur ini dibahas tuntas di Pelajaran 8.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Memanggil <code>r.Run()</code> dari dalam goroutine tanpa kebutuhan — <code>Run()</code> memang dirancang memblokir <code>main</code>.</li><li>Memakai <code>200</code> untuk semua response termasuk error — client jadi tidak bisa membedakan sukses/gagal.</li><li>Menyimpan <code>gin.Context</code> untuk dipakai nanti setelah request selesai — context hanya valid selama request.</li><li>Bingung <code>gin.Default()</code> kenapa mencetak log warna-warni — itu middleware Logger bawaan; matikan dengan <code>gin.SetMode(gin.ReleaseMode)</code> di produksi.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Gin', 'Framework web Go di atas <code>net/http</code>.'],
        ['Engine', 'Objek router/server tempat mendaftarkan route.'],
        ['gin.Context', 'Objek per-request berisi request, response writer, dan penyimpanan nilai.'],
        ['Handler function', 'Fungsi <code>func(c *gin.Context)</code> yang menangani satu route.'],
        ['Middleware', 'Fungsi penyangga yang berjalan sebelum/sesudah handler.'],
        ['Status code', 'Kode 3 digit yang menjelaskan hasil request.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis <b>2 kalimat</b> menjelaskan apa itu Gin ke teman yang baru belajar Go.</li><li>Sebutkan <b>3 perbedaan</b> <code>gin.Default()</code> dan <code>gin.New()</code>.</li><li>Buat endpoint <code>GET /health</code> yang mengembalikan JSON <code>{"status":"ok"}</code> dengan status <code>200</code>.</li><li>Kapan kamu memakai <code>c.Status(204)</code> dibanding <code>c.JSON(204, nil)</code>?</li><li>Jalankan <code>curl -i http://localhost:8080/tidak-ada</code> — berapa status codenya dan kenapa?</li></ol>'
    }
  ],
  recap: [
    '<b>Gin = framework di atas <code>net/http</code></b> untuk routing, binding, middleware, dan response.',
    '<code>gin.Default()</code> menyertakan Logger + Recovery; <code>gin.New()</code> tanpa keduanya.',
    '<code>gin.Engine</code> mendaftarkan route; <code>gin.Context</code> adalah objek per-request.',
    'Handler selalu berupa <b><code>func(c *gin.Context)</code></b>.',
    'Response utama: <code>c.String</code>, <code>c.JSON</code>, <code>c.Data</code>, <code>c.Status</code>.',
    'Status code harus mencerminkan kondisi nyata — <code>201</code> untuk create, <code>404</code> untuk tak ada, <code>500</code> untuk error server.'
  ]
});
