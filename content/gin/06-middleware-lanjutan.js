/* ============================================================
   Pelajaran Gin — 06: Middleware Lanjutan
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-middleware-lanjutan',
  title: 'Middleware Lanjutan',
  chapter: 'Middleware',
  duration: '13 menit',
  intro: [
    'Middleware dasar sudah jalan, tapi aplikasi nyata butuh lebih: tiap request harus punya <b>identitas agar bisa dilacak</b>, login harus dibatasi agar tidak ditebak, dan browser dari domain lain harus diizinkan dengan cara yang benar.',
    'Pelajaran ini membangun enam middleware praktis: <b>Request ID</b>, <b>logging durasi</b>, <b>API key</b>, auth per group, <b>CORS</b>, dan <b>rate limiting</b> — plus aturan urutan pemasangan yang benar agar semuanya bekerja saling mendukung, bukan saling menutupi.'
  ],
  objectives: [
    'Membuat middleware Request ID yang konsisten',
    'Membuat middleware logging durasi request',
    'Membuat middleware API key sederhana',
    'Memasang middleware auth hanya pada group yang membutuhkan',
    'Membuat middleware CORS dan rate limiting',
    'Menentukan urutan pemasangan yang benar'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>1. Middleware Request ID</h3><p>Tiap request diberi identitas unik agar mudah dilacak di log (dan bisa diteruskan dari reverse proxy):</p>'
    },
    {
      type: 'example',
      title: 'Request ID yang meneruskan ID client',
      lang: 'go',
      output: false,
      code: `const HeaderRequestID = "X-Request-ID"

func RequestID() gin.HandlerFunc {
	return func(c *gin.Context) {
		rid := c.GetHeader(HeaderRequestID)
		if rid == "" {
			rid = newRandomID()          // buat baru bila client tidak mengirim
		}
		c.Set("request_id", rid)         // simpan untuk middleware/handler lain
		c.Header(HeaderRequestID, rid)   // kembalikan ke client
		c.Next()
	}
}`,
      explain: [
        'Header dari client <b>dipertahankan</b> bila ada — inilah dasar <b>correlation ID</b> di Pelajaran 17.',
        '<code>c.Set("request_id", rid)</code> membuat ID tersedia untuk middleware logging berikutnya.',
        '<code>c.Header(...)</code> menambahkan header pada response sehingga client juga tahu ID-nya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>2. Middleware logging durasi</h3><p>Catat method, path, status, dan durasi setelah handler selesai:</p>'
    },
    {
      type: 'example',
      title: 'Mengukur durasi setelah c.Next()',
      lang: 'go',
      output: false,
      code: `func Logging() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.Request.URL.Path
		c.Next() // jalankan sisa rantai + handler
		log.Printf("%s %s %d %s rid=%s",
			c.Request.Method, path, c.Writer.Status(),
			time.Since(start).Round(time.Millisecond),
			c.GetString("request_id"),
		)
	}
}`,
      explain: [
        '<code>c.Writer.Status()</code> dibaca <b>sesudah</b> <code>c.Next()</code> — saat itu handler sudah menulis status.',
        '<code>time.Since(start)</code> menghitung durasi total melewati seluruh rantai, bukan hanya handler.',
        'Pasang <code>RequestID</code> <b>sebelum</b> <code>Logging</code> supaya <code>rid</code> sudah tersedia saat log ditulis.'
      ]
    },
    {
      type: 'text',
      html: '<h3>3. Middleware API key</h3><p>Untuk endpoint yang diakses mesin (bukan browser), API key sederhana sudah cukup:</p>'
    },
    {
      type: 'example',
      title: 'Menolak request tanpa API key',
      lang: 'go',
      output: false,
      code: `func APIKey(key string) gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.GetHeader("X-API-Key") != key {
			c.AbortWithStatusJSON(401, gin.H{
				"success": false, "message": "API key tidak valid",
			})
			return
		}
		c.Next()
	}
}

// Untuk data sensitif di context:
// c.Set("api_client", "partner-42")`,
      explain: [
        'Kunci dibawa lewat closure — cukup dipanggil sekali saat wiring: <code>r.Use(APIKey("rahasia"))</code>.',
        '<code>c.AbortWithStatusJSON</code> mengirim 401 sekaligus menghentikan rantai.',
        'Nilai tambahan seperti identitas klien disimpan dengan <code>c.Set</code> agar handler tidak perlu membaca header lagi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>4. Auth hanya pada group</h3><p>Route publik tidak perlu melewati pemeriksaan token — hemat pemeriksaan dan tidak ada risiko route publik ikut terkunci:</p>'
    },
    {
      type: 'example',
      title: 'Struktur route publik, login, dan admin',
      lang: 'go',
      output: false,
      code: `api := r.Group("/api/v1")

// Publik
api.GET("/products", prodH.List)

// Perlu login
authorized := api.Group("", Auth(authSvc))
authorized.GET("/profile", authH.Profile)

// Perlu peran admin
admin := authorized.Group("/admin", RequireRole("admin"))
admin.POST("/products", prodH.Create)`,
      explain: [
        '<code>api.Group("")</code> membuat group tanpa prefix tambahan — hanya untuk mewariskan middleware <code>Auth</code>.',
        '<code>GET /products</code> tidak melewati <code>Auth</code> sehingga tetap terbuka untuk siapa pun.',
        '<code>RequireRole</code> menempel pada group admin — detailnya di Pelajaran 10.'
      ]
    },
    {
      type: 'text',
      html: '<h3>5. CORS</h3><p>Browser memblokir cross-origin kecuali server mengizinkan lewat header:</p>'
    },
    {
      type: 'example',
      title: 'CORS dengan daftar origin eksplisit',
      lang: 'go',
      output: false,
      code: `func CORS(allowed []string) gin.HandlerFunc {
	set := map[string]bool{}
	for _, o := range allowed {
		set[o] = true
	}
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if origin != "" && set[origin] {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Vary", "Origin")
			c.Header("Access-Control-Allow-Headers", "Authorization, Content-Type")
			c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		}
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(204) // preflight selesai di sini
			return
		}
		c.Next()
	}
}`,
      explain: [
        'Origin di-<b>echo</b> (dikembalikan apa adanya) hanya bila ada di daftar putih — bukan <code>*</code>.',
        '<code>Vary: Origin</code> memberi tahu cache bahwa response berbeda per origin.',
        'Request <code>OPTIONS</code> (preflight) dijawab <code>204</code> lalu <code>Abort</code> — tidak perlu diproses auth.'
      ]
    },
    {
      type: 'warn',
      title: 'CORS: jangan asal pakai bintang',
      text: '<p>Jangan memakai <code>*</code> bersamaan dengan kredensial (cookie/Authorization) — browser akan menolaknya. Sebutkan origin yang diizinkan secara eksplisit, persis seperti contoh di atas.</p>'
    },
    {
      type: 'text',
      html: '<h3>6. Rate limiting</h3><p>Membatasi jumlah request per IP — sangat penting untuk endpoint login (anti brute force):</p>'
    },
    {
      type: 'example',
      title: 'Rate limit per IP dengan token bucket',
      lang: 'go',
      output: false,
      code: `func RateLimit(r rate.Limit, burst int) gin.HandlerFunc {
	limiters := map[string]*rate.Limiter{} // per IP
	var mu sync.Mutex

	return func(c *gin.Context) {
		ip := c.ClientIP()
		mu.Lock()
		l, ok := limiters[ip]
		if !ok {
			l = rate.NewLimiter(r, burst)
			limiters[ip] = l
		}
		mu.Unlock()

		if !l.Allow() {
			c.AbortWithStatusJSON(429, gin.H{
				"success": false, "message": "terlalu banyak permintaan",
			})
			return
		}
		c.Next()
	}
}

// Pemasangan HANYA di login:
// auth.POST("/login", RateLimit(5, 10), authH.Login) // 5 req/detik, burst 10`,
      explain: [
        'Pustaka <code>golang.org/x/time/rate</code> menyediakan algoritma <b>token bucket</b> — <code>rate.NewLimiter(5, 10)</code> berarti 5 token/detik dengan cadangan 10.',
        '<code>sync.Mutex</code> wajib karena map limiter diakses dari banyak goroutine sekaligus (banyak request bersamaan).',
        '<code>l.Allow()</code> mengembalikan <code>false</code> saat kuota habis → balas <code>429</code>.',
        'Dipasang <b>hanya di login</b>, bukan global — agar pengguna biasa tidak terhambat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Urutan yang disarankan</h3>'
    },
    {
      type: 'example',
      title: 'Susunan middleware yang bekerja saling mendukung',
      lang: 'go',
      output: false,
      code: `r.Use(gin.Recovery())     // 1. paling luar: selamatkan dari panic
r.Use(RequestID())        // 2. supaya log berikutnya punya rid
r.Use(Logging())          // 3. mencatat semua, termasuk request yang diblokir
r.Use(CORS(origins))      // 4. jawab preflight sebelum auth
// lalu middleware per group: Auth -> RequireRole`,
      explain: [
        '<b>Recovery paling luar</b> — kalau ada panic di mana pun, server tetap selamat.',
        '<b>RequestID sebelum Logging</b> — kalau terbalik, log tidak akan memuat rid.',
        '<b>CORS sebelum auth</b> — preflight <code>OPTIONS</code> tidak boleh ditolak auth dengan 401.',
        'Auth dan RequireRole terakhir, menempel pada group yang membutuhkan.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: uji keenam middleware',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

# Request ID diteruskan & dikembalikan
curl -si http://localhost:8080/health | grep -i x-request-id

# Client mengirim sendiri -> dipakai ulang
curl -si -H "X-Request-ID: my-trace-1" http://localhost:8080/health | grep -i x-request-id

# Rate limit login: kirim 12 request cepat -> sebagian kena 429
for i in $(seq 1 12); do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://localhost:8080/api/v1/auth/login \\
    -H "Content-Type: application/json" -d '{"username":"x","password":"y"}'
done; echo`,
      explain: [
        'Header <code>X-Request-ID</code> selalu muncul; nilai milik client dipertahankan.',
        'Loop login mencetak sebagian <code>429</code> setelah kuota habis — bukti rate limit bekerja.',
        'Log di server (<code>podman logs</code>) akan menampilkan <code>rid</code> yang sama dengan header responsenya.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Memasang <code>Logging</code> sebelum <code>RequestID</code> → log tanpa <code>rid</code>.</li><li>Rate limit global di semua endpoint → pengguna biasa ikut terhambat.</li><li>CORS memakai <code>*</code> + credentials → browser menolak.</li><li>Menyimpan limiter di map tanpa <code>sync.Mutex</code> → data race saat concurrent.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Request ID', 'Identitas unik satu request untuk dilacak.'],
        ['Correlation ID', 'ID yang sama diteruskan lintas layanan/proxy.'],
        ['CORS', 'Aturan browser soal request lintas origin.'],
        ['Preflight', 'Permintaan <code>OPTIONS</code> sebelum request CORS nyata.'],
        ['Rate limiting', 'Membatasi jumlah request per periode.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis middleware yang menyimpan waktu mulai dan menampilkan durasi di handler.</li><li>Kenapa <code>RequestID</code> harus dipasang sebelum <code>Logging</code>?</li><li>Batasi endpoint <code>/report</code> maksimal 3 request per detik per IP.</li><li>Apa yang terjadi bila CORS memakai <code>Access-Control-Allow-Origin: *</code> dengan credentials?</li><li>Kapan <code>c.AbortWithStatusJSON(429, ...)</code> lebih baik dibanding mengembalikan 200 lambat?</li></ol>'
    }
  ],
  recap: [
    '<b>Request ID</b> memberi jejak tiap request; teruskan bila client sudah mengirim.',
    '<b>Logging durasi</b> membaca <code>c.Writer.Status()</code> sesudah <code>c.Next()</code>.',
    '<b>Auth &amp; RBAC</b> dipasang per group agar route publik tetap terbuka.',
    '<b>CORS</b> mengizinkan origin secara eksplisit dan menjawab preflight <code>OPTIONS</code>.',
    '<b>Rate limit</b> per IP melindungi endpoint sensitif seperti login (balas <code>429</code>).',
    'Urutan: Recovery → RequestID → Logging → CORS → Auth → RBAC.'
  ]
});
