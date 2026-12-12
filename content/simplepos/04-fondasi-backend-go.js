/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 4: Fondasi Backend Go
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-go-fondasi',
  title: 'Fondasi Backend Go: Lapisan & Konfigurasi',
  chapter: 'Backend Go',
  duration: '16 menit',
  intro: [
    'Tiga bab pertama sudah menyiapkan arsitektur, Podman, dan lima tabel database. Sekarang kita menyalakan tulang punggungnya: <b>satu biner Go</b> yang bertugas menerjemahkan permintaan HTTP menjadi SQL, lalu mengembalikannya sebagai JSON yang rapi. Berkas-berkas yang kita bongkar di bab ini kecil-kecil tetapi menentukan: <code>cmd/server/main.go</code> sebagai pemasang rakit, <code>internal/config</code>, <code>internal/database</code>, <code>internal/response</code>, <code>internal/apperr</code>, dan <code>internal/middleware/logging.go</code>.',
    'Fokus utama bab ini adalah <b>pola berlapis Handler → Service → Repository</b> beserta aturan pengetahuannya — siapa boleh tahu apa. Sesudah itu kita telusuri keputusan-keputusan kecil yang membuat aplikasi ini tahan banting: konfigurasi 12-factor lewat <code>env(key, fallback)</code>, fungsi <code>WaitDB</code> yang sabar menunggu MariaDB saat start bareng di container, envelope respons yang satu bentuk untuk semua endpoint, dan <code>apperr</code> yang menerjemahkan galat domain menjadi kode status HTTP.',
    'Di akhir bab kamu akan bisa membaca <code>main.go</code> dari atas ke bawah, menjelaskan mengapa duplikat data dijawab 409 sementara produk yang tak ada dijawab 404, memahami mengapa healthcheck tidak ikut membanjiri log, dan mengetahui urutan pembersihan aset saat menerima sinyal berhenti.'
  ],
  objectives: [
    'Menjelaskan pola berlapis Handler → Service → Repository beserta batas pengetahuan tiap lapisan',
    'Membaca urutan main.go: config → database → wiring manual NewXxx → server dengan timeout → graceful shutdown',
    'Menerapkan konfigurasi 12-factor lewat env(key, fallback) beserta nilai bawaan yang aman',
    'Memahami waitDB: retry ping berbatas yang menutupi race start paralel container',
    'Memetaan galat berdomain apperr ke kode status HTTP (404/409/422/401/403/500) dalam satu tempat'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Pola Berlapis: Siapa Boleh Tahu Apa</h3><p>Backend SimplePOS memakai tiga lapis yang sudah kamu kenal: <b>handler</b> menerjemahkan HTTP, <b>service</b> menampung aturan bisnis, <b>repository</b> menulis SQL. Yang membuat pola ini layak dipahami bukan bentuknya, melainkan <b>aturan pengetahuannya</b> — tiap lapisan hanya boleh mengenal hal yang menjadi urusannya:</p><ol><li><b>Handler</b> boleh tahu bentuk DTO, kode status HTTP, dan <code>gin.Context</code>; tugasnya membaca permintaan, memanggil service, lalu membungkus hasil ke envelope.</li><li><b>Service</b> boleh tahu aturan bisnis dan <code>apperr</code> (galat berdomain); tugasnya memvalidasi, menormalkan, dan menerjemahkan galat repository.</li><li><b>Repository</b> boleh tahu <code>database/sql</code>, placeholder <code>?</code>, serta angka galat driver (1062 duplikat, 1452 foreign key); ia satu-satunya yang menyentuh SQL.</li></ol><p>Panggilan berjalan satu arah (handler → service → repository) dan bahasa bersamanya tiga hal: <code>model</code> untuk data, <code>apperr</code> untuk galat, <code>response</code> untuk envelope. Seluruhnya berada di bawah folder <code>internal/</code>, yang menurut aturan bawaan Go <b>tidak bisa diimpor dari luar module</b> — batas antar lapisan dipastikan kompiler, bukan kesepakatan tim yang bisa dilanggar saat tengah malam.</p>'
    },
    {
      type: 'text',
      html: '<h3>Urutan main.go: Pemasang Rakit</h3><p>Berkas <code>cmd/server/main.go</code> tidak memuat logika bisnis sama sekali — tugasnya satu: <b>memasang komponen menjadi satu kesatuan yang siap dijalankan</b> (wiring). Urutannya mengikuti urutan ketergantungan: tanpa konfigurasi tidak ada DSN, tanpa database tidak ada repository, tanpa repository tidak ada service dan handler. Perhatikan juga bagaimana tiap komponen dibuat dengan konstruktor <code>NewXxx(...)</code> yang menerima dependensinya secara eksplisit.</p>'
    },
    {
      type: 'example',
      title: 'main.go: config → database → wiring manual',
      lang: 'go',
      output: false,
      code: `// 1) Konfigurasi dari environment (PORT, DB_DSN, JWT_SECRET, ...).
cfg := config.Load()

// 2) Siapkan pool koneksi, lalu tunggu MariaDB benar-benar siap —
//    saat start bareng di container, ping pertama sering gagal.
db, err := database.Open(cfg.DBDSN)
if err != nil {
	log.Fatalf("database gagal: %v", err)
}
defer db.Close()

if err := config.WaitDB(db); err != nil {
	log.Fatalf("menunggu database: %v", err)
}
log.Println("terhubung ke MariaDB")

// 3) Wiring: repository → service → handler.
userRepo := repository.NewUserRepository(db)
categoryRepo := repository.NewCategoryRepository(db)
productRepo := repository.NewProductRepository(db)

authSvc := service.NewAuthService(userRepo, cfg.JWTSecret, cfg.JWTExpiry)
categorySvc := service.NewCategoryService(categoryRepo)
productSvc := service.NewProductService(productRepo)

authH := handler.NewAuthHandler(authSvc)
categoryH := handler.NewCategoryHandler(categorySvc)
productH := handler.NewProductHandler(productSvc)
// ... repo, service, dan handler transaksi/laporan menyusul dengan pola sama`,
      explain: [
        'Wiring dilakukan <b>manual</b>: tiap <code>NewXxx(...)</code> menerima dependensinya sebagai argumen, sehingga graph ketergantungan terbaca di satu berkas — tidak ada framework dependency injection atau variabel global yang disembunyikan.',
        'Repository dibuat dari <code>db</code>, service dari repository, handler dari service: tiga tingkat itu mencerminkan aturan "boleh tahu" pada peta sebelumnya.',
        '<code>database.Open</code> dan <code>config.WaitDB</code> sengaja terpisah — yang pertama menyiapkan pool, yang kedua memastikan koneksi benar-benar hidup.',
        '<code>defer db.Close()</code> terdaftar paling awal sehingga ditutup paling akhir (LIFO): semua yang memakai database sudah berhenti sebelum koneksi ditutup.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Konfigurasi 12-Factor: env(key, fallback)</h3><p>Aturan sederhana: <b>tidak ada nilai konfigurasi yang ditulis mati di kode</b>. Semua dibaca dari variabel lingkungan lewat pembungkus kecil yang selalu menyediakan nilai bawaan. Dengan begini konfigurasi yang sama dipakai komposer (container), shell lokal saat pengembangan, dan produksi — tanpa mengubah satu baris kode.</p>'
    },
    {
      type: 'example',
      title: 'config.Load dan pembungkus env',
      lang: 'go',
      output: false,
      code: `// Load membaca konfigurasi dari environment variable.
func Load() *Config {
	secret := env("JWT_SECRET", "simplepos-dev-secret")
	if secret == "simplepos-dev-secret" {
		log.Println("[config] PERINGATAN: memakai JWT_SECRET default — ganti sebelum produksi!")
	}
	// JWT_EXPIRES_HOURS dinilai dalam jam; nilai rusak dicatat lalu
	// jatuh ke bawaan 24 jam (lihat strconv.Atoi di berkas asli).
	return &Config{
		Port:      env("PORT", "8081"),
		DBDSN:     env("DB_DSN", "simplepos:simplepos-local@tcp(localhost:3306)/simplepos?parseTime=true&charset=utf8mb4&loc=Local"),
		JWTSecret: secret,
		JWTExpiry: time.Duration(hours) * time.Hour,
	}
}

// env membaca key dari environment; bila belum diset atau kosong,
// pakai fallback.
func env(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return fallback
}`,
      explain: [
        'Nilai bawaan membuat <code>go run ./cmd/server</code> tetap jalan dari host tanpa menyiapkan berkas <code>.env</code> — fallback adalah untuk pengembangan, bukan alasan melewati konfigurasi di produksi.',
        '<code>os.LookupEnv</code> dipasangkan dengan <code>v != ""</code>: variabel yang ter-set tetapi kosong dianggap tidak diisi, sehingga tidak pernah menghasilkan DSN atau port kosong yang gagal jauh di tengah startup.',
        'Konfigurasi yang <b>menentukan keamanan</b> (JWT_SECRET) bukan sekadar dibaca — bila masih memakai bawaan, aplikasi menuliskan peringatan. Konfigurasi rusak diartikan sebagai bawaan aman, bukan sebagai alasan crash.',
        'DSN bawaan menunjuk <code>localhost:3306</code> untuk mode lokal; di container, compose menyuntikkan <code>DB_DSN</code> dengan nama service <code>mariadb</code> — kode yang sama, environment berbeda.'
      ]
    },
    {
      type: 'text',
      html: '<h3>waitDB: Retry Ping Berbatas Saat Start Paralel</h3><p>Meski <code>compose.yaml</code> sudah menunggu healthcheck MariaDB, API <b>tetap menyiapkan dirinya sendiri</b> — jaring pengaman, bukan penolong utama. Alasannya: koneksi pertama bisa saja gagal karena alasan kecil (database baru selesai memuat index, atau pengembangan menjalankan dua perintah di dua terminal). Tanpa penunggu, ping pertama yang gagal langsung mengubah <code>main.go</code> menjadi <code>log.Fatalf</code> — padahal dua detik kemudian semuanya siap.</p>'
    },
    {
      type: 'example',
      title: 'WaitDB: mencoba sampai batas habis, bukan selamanya',
      lang: 'go',
      output: false,
      code: `func WaitDB(db *sql.DB) error {
	const (
		attempts = 30
		delay    = 2 * time.Second
	)

	var err error
	for i := 1; i <= attempts; i++ {
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		err = db.PingContext(ctx)
		cancel()
		if err == nil {
			return nil
		}
		log.Printf("[db] database belum siap (percobaan %d/%d): %v", i, attempts, err)
		if i < attempts {
			time.Sleep(delay)
		}
	}
	return fmt.Errorf("database tetap tidak siap setelah %d percobaan: %w", attempts, err)
}`,
      explain: [
        'Ping ber-context 3 detik mencegah percobaan menggantung terlalu lama terhadap host yang tidak merespons, sehingga jatah 30 percobaan tidak terbuang oleh satu percobaan macet.',
        'Setiap kegagalan dicatat lengkap dengan nomor percobaan — ketika database memang bermasalah, riwayat 30 barisnya terbaca rapi di log, bukan satu galat misterius.',
        'Batas 30 × 2 detik membuat kegagalan permanen (misal DSN salah ketik) tetap terdeteksi sebagai fatal error. <b>Retry tanpa batas hanyalah bug yang berpakaian rapi</b>: konfigurasi rusak berubah dari "mati seketika dengan pesan jelas" menjadi log yang berputar tanpa henti.',
        'Bertentangan dengan <code>waitForDB</code> di materi microservices yang sekaligus membuka koneksi, di sini <code>database.Open</code> sudah menyiapkan pool terlebih dulu — pemisahan itu membuat masing-masing fungsi hanya punya satu tanggung jawab.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Envelope dan Pemetaan Galat</h3><p>Seluruh endpoint SimplePOS membalas dengan bentuk yang sama, sehingga frontend cukup mengikuti satu konvensi: <code>success</code> menentukan lanjut atau tampilkan pesan, <code>message</code> ditulis untuk dibaca manusia, dan kode status HTTP adalah yang dipakai mesin. Ada satu pengecualian yang disengaja: <code>GET /healthz</code> menjawab <code>{"status":"ok"}</code> tanpa envelope, karena healthcheck container hanya butuh status 200 secepat mungkin.</p>'
    },
    {
      type: 'example',
      title: 'Bentuk envelope dan pemetaan galat domain ke kode status',
      lang: 'text',
      output: false,
      code: `Envelope — berlaku di seluruh endpoint:
  sukses : { "success": true,  "data": { ... }, "message": "..." }
  gagal  : { "success": false, "data": null, "message": "..." }
  DELETE : 204 tanpa body (tidak ada yang perlu dikembalikan)
  /healthz : {"status":"ok"}  ← pengecualian tanpa envelope

Pemetaan apperr → kode status (terjadi SATU KALI, di apperr.Status):
  apperr.ErrNotFound      → 404   data memang tidak ada di database
  apperr.ErrValidation    → 422   terbaca, tapi melanggar aturan validasi
  apperr.ErrConflict      → 409   bentrok data unik (barcode/nama ganda)
  apperr.ErrUnauthorized  → 401   belum login / token kedaluwarsa
  apperr.ErrForbidden     → 403   sudah login, peran tidak mencukupi
  selain keenamnya        → 500   pesan diganti generik, detail ke log`,
      explain: [
        'Pemetaan berada di <b>satu tempat</b>, bukan di setiap handler: service cukup mengembalikan <code>apperr.ErrNotFound</code> tanpa tahu-tahu soal HTTP, dan seluruh API tetap konsisten menjawab 404.',
        'Tiap kode status memberi kabar berbeda kepada klien: 409 berarti "coba lagi dengan data lain", 404 berarti "memang tidak ada", 422 berarti "perbaiki isi permintaan" — kekeliruan memilihnya menyebarkan kekeliruan ke frontend.',
        '<code>/healthz</code> sengaja di luar prefix <code>/api/v1</code> dan tanpa envelope: healthcheck dipanggil tiap beberapa detik dan hanya membutuhkan 200 yang cepat.',
        'Untuk 500, <code>message</code> tidak pernah memuat teks galat database — detail lengkapnya baru dicatat di log server (lihat fungsi berikutnya).'
      ]
    },
    {
      type: 'example',
      title: 'apperr.Status: satu-satunya tempat pemetaan galat',
      lang: 'go',
      output: false,
      code: `// Status memetakan error (termasuk yang membungkus sentinel lewat %w)
// ke kode status HTTP yang benar. Ini satu-satunya tempat pemetaan
// terjadi — jangan sebar switch serupa di banyak handler.
func Status(err error) int {
	switch {
	case errors.Is(err, ErrNotFound):
		return http.StatusNotFound
	case errors.Is(err, ErrValidation):
		return http.StatusUnprocessableEntity
	case errors.Is(err, ErrConflict):
		return http.StatusConflict
	case errors.Is(err, ErrUnauthorized):
		return http.StatusUnauthorized
	case errors.Is(err, ErrForbidden):
		return http.StatusForbidden
	default:
		return http.StatusInternalServerError
	}
}`,
      explain: [
        '<code>errors.Is</code> dipakai, bukan pembandingan <code>==</code>: service sering membungkus sentinel dengan <code>fmt.Errorf("%w: nama kategori sudah dipakai", apperr.ErrConflict)</code>, dan pemetaan tetap menemukan sentinel aslinya di balik pembungkusan itu.',
        'Keenam sentinel adalah <b>bahasa bersama antar lapisan</b> — nama fungsi dan pesannya ditulis dalam bahasa manusia, bukan berisi istilah HTTP, sehingga service tetap bebas mengetahui soal HTTP.',
        '<code>default</code> yang menuju 500 bersifat sadar: galat yang tidak dikenal dianggap kegagalan server, dan di berkas yang sama fungsi <code>Message</code> menggantinya dengan teks generik karena <code>err.Error()</code> bisa memuat nama tabel, potongan query, atau alamat.',
        'Di lapisan <code>response</code>, <code>RespondError</code> memanggil <code>Status</code> + <code>Message</code> satu kali; bila statusnya 500, detail galat dicatat ke log <b>sebelum</b> pesan generik dikirim ke klien.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Middleware Logging yang Menyaring /healthz</h3><p>Setiap permintaan dicatat satu baris: metode, path, kode status, dan durasi. Informasi ini yang menjawab pertanyaan sehari-hari — kenapa halaman produk lambat, endpoint mana yang paling sering dipanggil, berapa lama checkout berjalan. Ada satu kecualian yang disengaja: <code>/healthz</code> tidak dicatat karena dipantau compose tiap beberapa detik dan hanya akan membanjiri log dengan baris yang tidak memberi informasi baru.</p>'
    },
    {
      type: 'example',
      title: 'middleware.Logging: method, path, status, durasi',
      lang: 'go',
      output: false,
      code: `// Logging mencatat setiap request yang masuk beserta durasinya.
// /healthz dikecualikan: healthcheck container dipanggil tiap
// beberapa detik dan akan memenuhi log tanpa informasi berguna.
func Logging() gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.Request.URL.Path == "/healthz" {
			c.Next()
			return
		}

		start := time.Now()
		path := c.Request.URL.Path
		raw := c.Request.URL.RawQuery

		c.Next() // jalankan sisa rantai (middleware lain + handler)

		if raw != "" {
			path = path + "?" + raw
		}
		log.Printf("[request] %s %s %d %s",
			c.Request.Method, path, c.Writer.Status(),
			time.Since(start).Round(time.Millisecond),
		)
	}
}`,
      explain: [
        '<code>c.Next()</code> dipanggil <b>sebelum</b> mencatat, sehingga durasi yang terukur adalah durasi seluruh rantai (middleware lain + handler) — bukan durasi middlewarenya sendiri yang tidak berguna.',
        'Path menyertakan <code>RawQuery</code>, jadi <code>?search=kopi&amp;page=2</code> ikut tercatat — tanpa itu, laporan "halaman 2 kosong" mustahil direproduksi dari log.',
        '<code>c.Writer.Status()</code> membaca kode status yang benar-benar ditulis handler, sehingga 404 dan 500 tercatat apa adanya — bukan selalu 200 palsu.',
        'Middleware dibungkus sebagai fungsi yang menerima <code>gin.HandlerFunc</code> berikutnya, sehingga pola yang sama bisa dipakai ulang untuk autentikasi dan penjaga peran di bab berikutnya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Server Timeout dan Graceful Shutdown</h3><p>Tahap terakhir <code>main.go</code>: menjalankan server HTTP dengan <b>batas waktu</b>, lalu menunggu sinyal berhenti. Tanpa timeout, satu koneksi klien yang lambat bisa menahan goroutine dan koneksi pool selamanya; tanpa penanganan sinyal, container yang dihentikan compose akan mematikan proses di tengah-tengah request — termasuk checkout yang transaksinya setengah jalan.</p>'
    },
    {
      type: 'example',
      title: 'http.Server dengan timeout + menunggu SIGINT/SIGTERM',
      lang: 'go',
      output: false,
      code: `// 5) HTTP server dengan timeout agar request nakal tidak
//    menggantung dan menghabiskan koneksi.
srv := &http.Server{
	Addr:              ":" + cfg.Port,
	Handler:           engine,
	ReadHeaderTimeout: 5 * time.Second,
	ReadTimeout:       10 * time.Second,
	WriteTimeout:      30 * time.Second, // ekspor laporan boleh agak lama
	IdleTimeout:       60 * time.Second,
}

// Jalankan server di goroutine agar main bisa menunggu sinyal.
errCh := make(chan error, 1)
go func() {
	log.Printf("server berjalan di http://localhost:%s (mode %s)", cfg.Port, cfg.AppMode)
	if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		errCh <- err
	}
}()

// 6) Graceful shutdown: hentikan penerimaan request baru, tunggu
//    yang sedang berjalan (termasuk checkout) selesai, lalu tutup.
ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
defer stop()

select {
case err := <-errCh:
	log.Fatalf("server gagal: %v", err)
case <-ctx.Done():
}

log.Println("menerima sinyal berhenti — menutup server dengan aman...")
shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
if err := srv.Shutdown(shutdownCtx); err != nil {
	log.Fatalf("gagal shutdown: %v", err)
}
log.Println("server berhenti")`,
      explain: [
        'Empat timeout punya peran berbeda: <code>ReadHeaderTimeout</code> menahan serangan slowloris, <code>WriteTimeout</code> dipatok 30 detik karena ekspor laporan memang boleh lama, dan <code>IdleTimeout</code> menutup koneksi yang menganggur — tanpanya koneksi terbuka menumpuk di container.',
        '<code>select</code> membedakan dua alasan berhenti: sinyal SIGINT/SIGTERM (perintahan normal → shutdown sopan) dan kegagalan listen (fatal). <code>http.ErrServerClosed</code> disaring agar penutupan sendiri tidak dianggap kegagalan.',
        '<code>srv.Shutdown</code> berhenti menerima koneksi baru tetapi <b>menunggu request yang sedang berjalan</b>, dibatasi context 10 detik — checkout yang setengah jalan tetap sempat <code>COMMIT</code> sebelum proses mati.',
        'Berkas <code>main.go</code> berakhir dengan baris <code>"server berhenti"</code>: bila container langsung mati tanpa baris itu, registrasi sinyalnya bermasalah — log itulah tanda bahwa penanganan sinyal bekerja.'
      ]
    },
    {
      type: 'tip',
      title: 'Baca main.go sebagai Daftar Periksa',
      text: 'Setiap kali menambah sesuatu ke backend, tanyakan: ini masuk tahap yang mana? <b>Konfigurasi baru</b> → <code>config.Load</code> dan <code>.env.example</code>; <b>tabel baru</b> → repository + baris <code>NewXxxRepository(db)</code>; <b>endpoint baru</b> → handler + <code>registerRoutes</code>; <b>aturan bisnis baru</b> → service, bukan handler. Urutan tahap yang selalu sama inilah yang membuat berkas ini tetap bisa dibaca walau aplikasi bertambah besar.'
    },
    {
      type: 'warn',
      title: 'Jangan Simpan Secret di Kode, dan Jangan Biarkan Bawaan',
      text: '<code>JWT_SECRET</code> menentukan siapa yang boleh menandatangani token; siapa pun yang tahu nilainya bisa membuat token <code>role: admin</code> sendiri tanpa pernah tahu password. Karena itu nilainya dibaca dari environment — dan peringatan <code>[config] PERINGATAN: memakai JWT_SECRET default</code> muncul bukan untuk diabaikan: ganti nilainya (misal 32+ byte acak) sebelum stack dipakai selain latihan. Hal sama berlaku untuk <code>DB_DSN</code>: jangan pernah menuliskan kredensial produksi di berkas yang ikut ter-commit ke git.'
    },
    {
      type: 'vocab',
      items: [
        ['Wiring', 'Proses memasang komponen aplikasi (config, koneksi, repository, service, handler, route) menjadi satu kesatuan yang siap dijalankan; dilakukan manual di cmd/server/main.go.'],
        ['12-factor config', 'Prinsip konfigurasi dari variabel lingkungan: nilai berubah antar deployment tanpa mengubah kode; di SimplePOS dibaca lewat env(key, fallback).'],
        ['Sentinel error', 'Error bernama yang dijadikan bahasa bersama antar lapisan (apperr.ErrNotFound, repository.ErrDuplicate); diperiksa dengan errors.Is sehingga tetap ditemukan walau dibungkus %w.'],
        ['Envelope API', 'Pembungkus respons JSON yang selalu berbentuk sama ({success, data, message}) sehingga klien cukup mengikuti satu konvensi untuk semua endpoint.'],
        ['Middleware', 'Fungsi pembungkus handler yang menambahkan perilaku umum (logging, autentikasi) tanpa menyentuh logika tiap endpoint; di sini dipasang lewat r.Use().'],
        ['Graceful shutdown', 'Penutupan server yang berhenti menerima koneksi baru tetapi menunggu request berjalan selesai, sebelum mematikan proses.'],
        ['Connection pool', 'Kumpulan koneksi database yang dipakai ulang; diatur SetMaxOpenConns/SetMaxIdleConns/SetConnMaxLifetime agar beban kasir tidak membuka koneksi tak terbatas.'],
        ['Retry berbatas', 'Pola mencoba ulang operasi yang gagal dengan jeda tetap sampai batas habis (WaitDB: 30 kali × 2 detik) — gagal permanen tetap terdeteksi sebagai fatal.'],
        ['internal/ package', 'Paket Go di bawah folder internal yang tidak bisa diimpor dari luar module — batas antar bagian dipastikan oleh kompiler.']
      ]
    }
  ],
  recap: [
    'Backend SimplePOS memakai pola Handler → Service → Repository dengan arah panggilan satu lapisan, seluruhnya di bawah folder internal/ yang tidak bisa diimpor luar module.',
    'main.go adalah pemasang rakit tanpa logika bisnis: config.Load → database.Open + config.WaitDB → wiring manual NewXxx(repo) → http.Server dengan timeout → tunggu SIGINT/SIGTERM → srv.Shutdown bercontext 10 detik.',
    'Konfigurasi dibaca dari environment lewat env(key, fallback); JWT_SECRET yang masih bawaan memunculkan peringatan karena secret itu menentukan siapa yang boleh menandatangani token.',
    'WaitDB mencoba ping 30 kali dengan jeda 2 detik dan timeout 3 detik per percobaan — jaring pengaman saat start paralel, tetapi tetap berhenti sebagai fatal bila database memang tak pernah siap.',
    'Envelope {success, data, message} berlaku di semua endpoint kecuali /healthz, dan pemetaan apperr → 404/422/409/401/403/500 terjadi di satu tempat sehingga seluruh API menjawab konsisten.'
  ]
});
