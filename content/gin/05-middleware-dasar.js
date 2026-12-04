/* ============================================================
   Pelajaran Gin — 05: Middleware Dasar
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-middleware-dasar',
  title: 'Middleware Dasar',
  chapter: 'Middleware',
  duration: '13 menit',
  intro: [
    'Setiap request yang masuk pasti melewati jalur yang sama: log, autentikasi, CORS, batas request. Kalau semua itu ditulis ulang di tiap handler, kode jadi berulang dan satu lupa saja, satu celah keamanan sudah terbuka.',
    '<b>Middleware</b> adalah fungsi penyangga yang menjalankan pekerjaan itu sekali untuk semua request. Pelajaran ini membedah bentuk middleware di Go, tiga cakupan pemasangan (global/group/route), kendali rantai dengan <code>c.Next()</code> dan <code>c.Abort()</code>, penyimpanan nilai lewat <code>c.Set</code>/<code>c.Get</code>, serta urutan eksekusi yang sering bikin bingung.'
  ],
  objectives: [
    'Menjelaskan apa itu middleware dan rantai middleware',
    'Memasang middleware global, pada route group, dan pada satu route',
    'Membedakan <code>gin.Default()</code> dan <code>gin.New()</code> dari sisi middleware',
    'Membuat middleware sendiri',
    'Memakai <code>c.Next()</code> dan <code>c.Abort()</code>',
    'Menyimpan &amp; mengambil data request dengan <code>c.Set()</code> / <code>c.Get()</code>',
    'Memahami urutan eksekusi middleware'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Apa itu middleware?</h3><p><b>Middleware</b> adalah fungsi penyangga yang berjalan <b>sebelum dan/atau sesudah</b> handler. Semua request melewatinya dulu:</p>'
    },
    {
      type: 'example',
      title: 'Alur satu request melewati rantai middleware',
      lang: 'text',
      output: false,
      code: `Request ──▶ [Middleware 1] ──▶ [Middleware 2] ──▶ [Handler] ──▶ Response
                 │                  │                 │
                 └──────── log, auth, CORS, dst ───────┘`,
      explain: [
        'Middleware pertama yang terpasang adalah yang <b>paling luar</b> — request melewatinya lebih dulu.',
        'Cocok untuk logging, autentikasi, CORS, rate limit, request ID, dan penanganan error.',
        'Response melewati rantai yang sama dengan <b>urutan terbalik</b> setelah handler selesai.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Bentuk middleware di Go/Gin</h3><p>Middleware berupa fungsi yang <b>menerima <code>gin.HandlerFunc</code> dan mengembalikannya</b> (pola decorator/closure):</p>'
    },
    {
      type: 'example',
      title: 'Kerangka middleware',
      lang: 'go',
      output: false,
      code: `func MyMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// ---- SEBELUM handler ----
		c.Next() // lanjut ke middleware/handler berikutnya
		// ---- SESUDAH handler ----
	}
}`,
      explain: [
        'Fungsi luar mengembalikan <code>gin.HandlerFunc</code> — bentuk yang sama dengan handler biasa.',
        'Kode sebelum <code>c.Next()</code> berjalan saat request <b>masuk</b>; kode sesudahnya berjalan saat response <b>kembali</b>.',
        'Klosure memungkinkan middleware membawa konfigurasi (mis. API key) lewat parameter fungsi luar.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tiga cakupan pemasangan</h3><table><thead><tr><th>Cakupan</th><th>Fungsi</th><th>Cocok untuk</th></tr></thead><tbody><tr><td>Global</td><td><code>r.Use(...)</code></td><td>Logging, CORS, Request ID</td></tr><tr><td>Group</td><td><code>group.Use(...)</code></td><td>Auth, RBAC per area</td></tr><tr><td>Route</td><td><code>r.GET(path, mw, h)</code></td><td>Fitur khusus (mis. rate limit login)</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Tiga cara memasang middleware',
      lang: 'go',
      output: false,
      code: `// 1) GLOBAL — untuk semua route
r := gin.Default()
r.Use(Logger(), RequestID())

// 2) GROUP — hanya untuk route dalam group
api := r.Group("/api", Auth()) // Auth hanya untuk /api/*
admin := r.Group("/admin")
admin.Use(RequireAdmin())

// 3) SATU ROUTE — hanya untuk handler itu
r.GET("/report", SlowReport(), reportHandler)`,
      explain: [
        '<code>r.Use(...)</code> memasang global — cocok untuk hal yang wajib ada di semua request.',
        '<code>group.Use(...)</code> membatasi cakupan ke route dalam group saja.',
        '<code>r.GET(path, mw, h)</code> memasang middleware per-route — paling hemat karena hanya handler itu yang melewatinya.'
      ]
    },
    {
      type: 'text',
      html: '<h3><code>gin.Default()</code> vs <code>gin.New()</code></h3>'
    },
    {
      type: 'example',
      title: 'Apa yang dibawa masing-masing',
      lang: 'go',
      output: false,
      code: `gin.Default() // = gin.New() + gin.Logger() + gin.Recovery()
gin.New()     // bersih — kamu tentukan sendiri middleware-nya`,
      explain: [
        '<code>gin.Logger()</code> mencatat setiap request (method, path, status, durasi).',
        '<code>gin.Recovery()</code> menangkap <b>panic</b> agar server tidak mati.',
        'Memakai <code>gin.New()</code> memberi kamu <b>kontrol urutan</b> — penting saat log harus membawa request ID yang dibuat middleware pertama.'
      ]
    },
    {
      type: 'text',
      html: '<h3><code>c.Next()</code> dan <code>c.Abort()</code></h3><p>Dua fungsi ini mengendalikan apakah rantai dilanjutkan atau dihentikan:</p>'
    },
    {
      type: 'example',
      title: 'Middleware yang menolak request',
      lang: 'go',
      output: false,
      code: `func Guard() gin.HandlerFunc {
	return func(c *gin.Context) {
		if !authorized(c) {
			c.AbortWithStatusJSON(401, gin.H{"error": "belum login"})
			return // TIDAK memanggil c.Next() -> handler tidak jalan
		}
		c.Next() // lanjutkan rantai
		// kode di sini berjalan SESUDAH handler selesai
	}
}`,
      explain: [
        '<code>c.AbortWithStatusJSON</code> mengirim response <b>sekaligus</b> menghentikan rantai.',
        'Setelah <code>Abort</code>, <b>jangan lanjut memanggil <code>c.Next()</code></b>.',
        'Kode sesudah <code>c.Next()</code> tetap berjalan di middleware itu sendiri — di situ kamu bisa mencatat status akhir.'
      ]
    },
    {
      type: 'text',
      html: '<table><thead><tr><th>Fungsi</th><th>Efek</th></tr></thead><tbody><tr><td><code>c.Next()</code></td><td>Lanjut ke middleware/handler berikutnya</td></tr><tr><td><code>c.Abort()</code></td><td><b>Hentikan</b> rantai — handler berikutnya tidak dipanggil</td></tr><tr><td><code>c.AbortWithStatusJSON(code, obj)</code></td><td>Hentikan rantai + langsung kirim response</td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: '<h3><code>c.Set()</code> dan <code>c.Get()</code></h3><p>Context menyimpan <b>nilai per-request</b> — cara paling umum meneruskan data antar middleware → handler (mis. hasil autentikasi):</p>'
    },
    {
      type: 'example',
      title: 'Menyimpan dan mengambil nilai',
      lang: 'go',
      output: false,
      code: `// Middleware: simpan
c.Set("request_id", "abc-123")
c.Set("claims", myClaims)

// Handler: ambil
rid := c.GetString("request_id")          // string
claims, _ := c.Get("claims")              // any -> perlu type assertion
cl, ok := claims.(*service.Claims)
if !ok {
	// tipe tidak sesuai
}`,
      explain: [
        '<code>c.GetString</code> adalah shortcut untuk nilai string; <code>c.Get</code> mengembalikan <code>any</code> sehingga perlu type assertion.',
        'Karena context <b>per-request</b>, tidak ada risiko data bocor antar request yang berjalan bersamaan.',
        'Ini adalah pola yang dipakai Pelajaran 9/10: middleware auth menyimpan <code>claims</code>, handler membacanya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Urutan eksekusi</h3><p>Pahami urutan ini saat menumpuk logging + auth + CORS:</p>'
    },
    {
      type: 'example',
      title: 'Urutan sebelum dan sesudah handler',
      lang: 'text',
      output: false,
      code: `r.Use(A(), B())
r.GET("/x", C(), handler)

SEBELUM:  A → B → C → handler
SESUDAH:  handler → C → B → A   (setelah c.Next() masing-masing)`,
      explain: [
        'Middleware pertama yang terpasang adalah <b>paling luar</b> — A berjalan paling awal.',
        'Setelah handler selesai, eksekusi <b>berbalik arah</b>: C → B → A.',
        'Inilah alasan urutan penting: RequestID harus sebelum Logging agar log sudah memuat request ID saat ditulis.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: buat dua middleware kecil',
      lang: 'go',
      output: false,
      code: `package main

import (
	"log"
	"time"

	"github.com/gin-gonic/gin"
)

// RequestID menanam ID sederhana ke context.
func RequestID() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Set("rid", "req-1")
		c.Next()
	}
}

// Timing mencatat durasi request SESUDAH handler selesai.
func Timing() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		c.Next()
		log.Printf("%s %s -> %d (%s)", c.Request.Method, c.Request.URL.Path,
			c.Writer.Status(), time.Since(start))
	}
}

func main() {
	r := gin.New()
	r.Use(gin.Recovery(), RequestID(), Timing())

	r.GET("/ping", func(c *gin.Context) {
		c.String(200, "pong rid=%v", c.GetString("rid"))
	})
	r.Run(":8080")
}`,
      explain: [
        '<code>Timing</code> menulis log <b>sesudah</b> <code>c.Next()</code> — saat itu status sudah terisi, jadi <code>c.Writer.Status()</code> sudah benar.',
        'Jalankan lalu <code>curl http://localhost:8080/ping</code>: response membawa <code>rid=req-1</code> dan terminal mencetak durasi.',
        'Ini membuktikan <code>RequestID</code> menyimpan nilai sebelum handler, dan <code>Timing</code> membacanya sesudahnya.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Lupa <code>c.Next()</code> → rantai berhenti, handler tidak pernah dipanggil.</li><li>Memanggil <code>c.Abort()</code> tapi tetap <code>c.Next()</code> → perilaku membingungkan.</li><li>Menaruh auth di global padahal hanya perlu di group <code>/admin</code> → route publik ikut terkunci.</li><li>Mengambil nilai context tanpa type assertion yang benar → <code>nil</code> tak terduga.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Middleware', 'Fungsi penyangga sebelum/sesudah handler.'],
        ['Middleware chain', 'Urutan middleware yang dilalui satu request.'],
        ['<code>c.Next()</code>', 'Melanjutkan rantai ke berikutnya.'],
        ['<code>c.Abort()</code>', 'Menghentikan rantai (handler berikutnya batal).'],
        ['Context value', 'Nilai per-request yang disimpan via <code>c.Set</code>/<code>c.Get</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Gambar urutan eksekusi untuk <code>r.Use(A(), B())</code> + <code>r.GET("/x", C(), h)</code>.</li><li>Tulis middleware yang memblokir request tanpa header <code>X-API-Key</code> dengan <code>401</code>.</li><li>Kapan <code>c.Next()</code> wajib dipanggil dan kapan tidak?</li><li>Simpan waktu mulai request di context, lalu tampilkan durasi di handler.</li><li>Kenapa auth lebih cocok di group dibanding global?</li></ol>'
    }
  ],
  recap: [
    '<b>Middleware</b> = fungsi <code>func(c *gin.Context)</code> yang membungkus handler.',
    'Pemasangan: global (<code>r.Use</code>), group (<code>group.Use</code>), atau per-route.',
    '<code>gin.Default()</code> = <code>gin.New()</code> + Logger + Recovery.',
    '<code>c.Next()</code> melanjutkan; <code>c.Abort()</code> menghentikan rantai.',
    '<code>c.Set()</code>/<code>c.Get()</code> menyimpan data per-request (mis. hasil auth).',
    'Urutan: middleware pertama = paling luar; sesudah handler berjalan berbalik arah.'
  ]
});
