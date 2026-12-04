/* ============================================================
   Pelajaran Gin — 15: Fitur Lanjutan Gin
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-fitur-lanjutan',
  title: 'Fitur Lanjutan Gin',
  chapter: 'Produksi',
  duration: '13 menit',
  intro: [
    'Sampai di sini API-mu sudah jalan dengan rapi. Kini saatnya memanfaatkan fitur Gin yang jarang disebut tutorial: rendering template untuk halaman server-rendered, streaming response untuk data besar, binding dari berbagai format, sampai graceful shutdown agar deployment tidak memutus request yang sedang berjalan.',
    'Pelajaran ini membedah fitur lanjutan yang membedakan API main-main dari API siap produksi — masing-masing dengan contoh siap pakai.'
  ],
  objectives: [
    'Menyajikan HTML template dengan Gin',
    'Mengirim response streaming dan SSE',
    'Menerima request dalam berbagai format (JSON, XML, YAML)',
    'Menjalankan server dengan graceful shutdown',
    'Memakai <code>engine.Routes()</code> untuk inspeksi route'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>1. HTML template</h3><p>Gin mendukung rendering template — berguna untuk halaman server-rendered atau halaman error:</p>'
    },
    {
      type: 'example',
      title: 'Load template lalu render',
      lang: 'go',
      output: false,
      code: `import "html/template"

// Saat startup
r := gin.Default()
r.LoadHTMLGlob("templates/*")
r.Static("/assets", "./assets")

r.GET("/halo", func(c *gin.Context) {
\tc.HTML(200, "index.html", gin.H{
\t\t"judul": "Halo dari Gin",
\t\t"nama":  "Budi",
\t})
})`,
      explain: [
        '<code>LoadHTMLGlob</code> memuat semua file template sejak awal — jangan memuat ulang tiap request.',
        '<code>c.HTML(code, namaTemplate, data)</code> me-render dengan data berupa <code>gin.H</code>.',
        'Data template memakai <code>{{.nama}}</code> — titik diikuti nama key.'
      ]
    },
    {
      type: 'text',
      html: '<h3>2. Streaming response</h3><p>Untuk data besar (CSV, laporan), jangan kumpulkan semuanya di memori — tulis bertahap:</p>'
    },
    {
      type: 'example',
      title: 'Menulis CSV streaming',
      lang: 'go',
      output: false,
      code: `r.GET("/export", func(c *gin.Context) {
\tc.Header("Content-Type", "text/csv")
\tc.Header("Content-Disposition", `+"`attachment; filename=\"laporan.csv\"`"+`)

\tw := c.Writer
\t_, _ = w.Write([]byte("id,name,price\\n"))

\trows, _ := repo.All(c.Request.Context())
\tfor _, p := range rows {
\t\tfmt.Fprintf(w, "%d,%q,%d\\n", p.ID, p.Name, p.Price)
\t\tif f, ok := w.(http.Flusher); ok {
\t\t\tf.Flush() // dorong ke klien tanpa menunggu selesai
\t\t}
\t}
})`,
      explain: [
        'Response mulai terkirim <b>sebelum</b> seluruh data selesai — klien langsung menerima potongan pertama.',
        '<code>http.Flusher</code> memaksa buffer dikirim — penting untuk progress indicator.',
        'Memori tetap stabil berapa pun jumlah baris, karena tidak pernah menampung seluruh hasil.'
      ]
    },
    {
      type: 'text',
      html: '<h3>3. Server-Sent Events (SSE)</h3><p>Satu arah server → client, cocok untuk notifikasi/progress:</p>'
    },
    {
      type: 'example',
      title: 'Endpoint SSE sederhana',
      lang: 'go',
      output: false,
      code: `r.GET("/stream", func(c *gin.Context) {
\tc.Writer.Header().Set("Content-Type", "text/event-stream")
\tc.Writer.Header().Set("Cache-Control", "no-cache")
\tc.Writer.Header().Set("Connection", "keep-alive")

\tticker := time.NewTicker(2 * time.Second)
\tdefer ticker.Stop()

\tfor {
\t\tselect {
\t\tcase <-c.Request.Context().Done(): // client putus
\t\t\treturn
\t\tcase t := <-ticker.C:
\t\t\tfmt.Fprintf(c.Writer, "data: {\\"waktu\\":\\"%s\\"}\\n\\n", t.Format(time.RFC3339))
\t\t\tc.Writer.Flush()
\t\t}
\t}
})`,
      explain: [
        'Format SSE: baris <code>data: ...</code> diikuti baris kosong sebagai pemisah event.',
        '<code>c.Request.Context().Done()</code> tertutup saat klien menutup koneksi — wajib dipantau agar goroutine tidak menggantung.',
        'Dibanding polling, SSE jauh lebih hemat: satu koneksi terus dipakai.'
      ]
    },
    {
      type: 'text',
      html: '<h3>4. Binding multi-format</h3><p><code>ShouldBind</code> otomatis memilih parser berdasarkan <code>Content-Type</code>:</p>'
    },
    {
      type: 'example',
      title: 'Satu handler, banyak format',
      lang: 'go',
      output: false,
      code: `r.POST("/data", func(c *gin.Context) {
\tvar in MyStruct
\t// application/json      -> JSON
\t// application/xml       -> XML
\t// application/x-yaml    -> YAML
\t// application/x-www-form-urlencoded -> form
\tif err := c.ShouldBind(&in); err != nil {
\t\tresponse.ValidationError(c, err)
\t\treturn
\t}
\tresponse.OK(c, "diterima", in)
})`,
      explain: [
        'Untuk API yang hanya menerima JSON, pakai <code>ShouldBindJSON</code> secara eksplisit agar format lain ditolak.',
        'Binding XML/YAML memakai tag yang sama (<code>xml:</code> / <code>yaml:</code>) di struct terpisah.',
        'Menerima banyak format berarti permukaan serangan bertambah — hanya aktifkan yang benar-benar dibutuhkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>5. Graceful shutdown</h3><p>Saat deploy, server tidak boleh mematikan koneksi yang sedang berjalan. Beri waktu request selesai:</p>'
    },
    {
      type: 'example',
      title: 'Shutdown yang menunggu request selesai',
      lang: 'go',
      output: false,
      code: `func Run(engine *gin.Engine, addr string) error {
\tsrv := &http.Server{
\t\tAddr:    addr,
\t\tHandler: engine,
\t\tReadTimeout:  10 * time.Second,
\t\tWriteTimeout: 30 * time.Second,
\t}

\tgo func() {
\t\tif err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
\t\t\tlog.Fatalf("server error: %v", err)
\t\t}
\t}()

\t// Tunggu sinyal stop (SIGINT / SIGTERM dari container)
\tquit := make(chan os.Signal, 1)
\tsignal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
\t<-quit

\tctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
\tdefer cancel()

\t// Berhenti menerima koneksi baru, tunggu yang berjalan sampai selesai
\treturn srv.Shutdown(ctx)
}`,
      explain: [
        '<code>srv.Shutdown(ctx)</code> menolak koneksi baru tapi <b>tidak memutus</b> yang sedang berjalan.',
        'Timeout 10 detik memastikan proses tetap berakhir walau ada request yang menggantung.',
        'Tanpa ini, container yang di-restart akan memutus request di tengah jalan — klien melihat error.'
      ]
    },
    {
      type: 'text',
      html: '<h3>6. Inspeksi route</h3>'
    },
    {
      type: 'example',
      title: 'Mencetak seluruh route',
      lang: 'go',
      output: false,
      code: `for _, r := range engine.Routes() {
\tfmt.Printf("%-7s %s -> %s\\n", r.Method, r.Path, r.Handler)
}

// Output:
// GET     /health                 -> main.handleHealth
// GET     /api/v1/products        -> ...List
// POST    /api/v1/admin/products  -> ...Create`,
      explain: [
        '<code>engine.Routes()</code> mengembalikan daftar method, path, dan nama handler.',
        'Berguna saat audit keamanan: memastikan tidak ada endpoint admin yang terlewat dari RBAC.',
        'Bisa dicetak saat startup sebagai dokumentasi hidup.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: cek fitur lanjutan di sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

# 1) Inspeksi route (jalankan sekali di dalam container)
podman compose exec api sh -c \\
  "wget -qO- http://localhost:8080/ >/dev/null 2>&1; true"

# 2) Response headers dari server
curl -si http://localhost:8080/health | head -12

# 3) Graceful shutdown: kirim SIGTERM lalu periksa log
podman compose stop api
podman logs api 2>&1 | tail -5

# 4) Nyalakan lagi
podman compose start api`,
      explain: [
        'Log shutdown akan menampilkan pesan berhenti yang rapi, bukan proses yang dibunuh paksa.',
        'Header response menunjukkan identitas server dan request ID yang terpasang.',
        'Saat shutdown, koneksi yang masih berjalan tetap diberi waktu selesai sebelum container mati.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Memuat template ulang tiap request — lambat; muat sekali saat startup.</li><li>Streaming tanpa memantau <code>Request.Context().Done()</code> → goroutine bocor.</li><li>Tanpa graceful shutdown, deploy memutus request pengguna.</li><li>Menerima semua format <code>Content-Type</code> tanpa kebutuhan nyata.</li><li>Lupa <code>WriteTimeout</code> → koneksi lambat menahan worker selamanya.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Template', 'Dokumen HTML dengan lubang data (<code>{{.nama}}</code>).'],
        ['Streaming', 'Mengirim response bertahap tanpa menunggu selesai.'],
        ['SSE', 'Server-Sent Events — satu arah server ke client.'],
        ['Graceful shutdown', 'Berhenti tanpa memutus request yang berjalan.'],
        ['<code>engine.Routes()</code>', 'Daftar seluruh route terdaftar.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat endpoint yang menulis 1000 baris CSV secara streaming.</li><li>Bedakan kapan memakai SSE dan kapan memakai WebSocket.</li><li>Kenapa <code>Shutdown</code> diberi timeout, bukan tanpa batas?</li><li>Cetak seluruh route sample project dan tandai mana yang publik vs admin.</li><li>Kapan <code>ShouldBindJSON</code> lebih aman daripada <code>ShouldBind</code>?</li></ol>'
    }
  ],
  recap: [
    'Template dimuat sekali dengan <code>LoadHTMLGlob</code>, dirender dengan <code>c.HTML</code>.',
    'Streaming &amp; SSE mengirim data bertahap — pantau <code>Request.Context().Done()</code>.',
    '<code>ShouldBind</code> memilih parser dari <code>Content-Type</code>; untuk API murni JSON, pakai eksplisit.',
    '<b>Graceful shutdown</b> dengan <code>srv.Shutdown(ctx)</code> + timeout mencegah request terputus.',
    '<code>engine.Routes()</code> membantu audit seluruh endpoint.'
  ]
});
