/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 8: Laporan & Agregasi SQL untuk Grafik
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-laporan',
  title: 'Laporan & Agregasi SQL untuk Grafik',
  chapter: 'Laporan',
  duration: '15 menit',
  intro: [
    'Dashboard admin menampilkan dua jenis angka yang sering tertukar: <b>KPI hari ini</b> (omzet, jumlah struk, item terjual, rata-rata keranjang) dan <b>deret waktu</b> untuk grafik — plus daftar produk terlaris. Keduanya berasal dari tabel yang sama, tetapi pertanyaannya berbeda: satu bertanya "sejauh ini hari ini bagaimana?", satu lagi "bagaimana bentuk trennya selama rentang tanggal?"',
    'Bab ini membongkar dua endpoint laporan — <code>GET /reports/summary</code> dan <code>GET /reports/charts</code> — beserta query agregasinya: <code>GROUP BY DATE(created_at)</code>, JOIN tiga tabel untuk produk terlaris, dan pertanyaan paling sering salah ditebak: <b>mengapa query top produk bukan N+1</b>.',
    'Satu hal yang tidak boleh terlewat: seluruh parameter tanggal divalidasi <b>sebelum</b> menyentuh query. Nilai rusak berhenti sebagai 422 di handler — string mentah tidak pernah menyusup menjadi potongan SQL.'
  ],
  objectives: [
    'Membedakan tanggung jawab endpoint summary dari endpoint charts beserta bentuk responsnya',
    'Menulis dan membaca query GROUP BY DATE(created_at) beserta alasan index pada created_at',
    'Menjelaskan top produk lewat JOIN transaction_items → transactions → products dan alasan bukan N+1',
    'Menerapkan sanitasi tanggal time.Parse("2006-01-02", ...) yang menolak 422 sebelum query',
    'Menguji ketiga endpoint laporan dan membuktikan penolakan token admin oleh RequireRole'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Ringkasan Hari Ini vs Deret Waktu</h3><p>Bedakan dulu pertanyaannya. <code>GET /api/v1/reports/summary</code> menjawab <b>empat angka untuk hari berjalan saja</b> — tanpa parameter waktu sama sekali: omzet, jumlah transaksi, total item terjual, dan rata-rata isi keranjang. Ia dipakai kartu KPI di puncak dashboard.</p><p><code>GET /api/v1/reports/charts?start_date=&amp;end_date=</code> menjawab <b>bentuk data untuk digambar</b>: deret titik per hari (pendapatan + jumlah transaksi) dan sepuluh produk terlaris. Satu untuk angka tunggal, satu untuk grafik — jangan menyatukannya hanya karena keduanya membaca tabel <code>transactions</code>.</p>'
    },
    {
      type: 'example',
      title: 'Bentuk respons kedua endpoint',
      lang: 'text',
      output: false,
      code: `GET /api/v1/reports/summary            (admin, tanpa query)
{ "success": true, "data": {
    "today_revenue": 1250000, "today_transactions": 18,
    "today_items": 41, "avg_cart": 69444.44 } }

GET /api/v1/reports/charts?start_date=2026-12-01&end_date=2026-12-07
{ "success": true, "data": {
    "revenue": [ {"date":"2026-12-01","revenue":950000,"transactions":12}, ... ],
    "top_products": [ {"name":"Kopi Susu","qty":54,"revenue":1620000}, ... ] } }

Summary : 0 query parameter waktu → rentang hari ini dihitung di SERVICE
Charts  : 2 query parameter      → divalidasi dulu, baru query`,
      explain: [
        'Field summary persis kontrak bagian 5.5: <code>today_revenue, today_transactions, today_items, avg_cart</code> — empat angka, tanpa array, sehingga frontend cukup mengisi empat kartu.',
        'Field charts terbagi dua bentuk: <code>revenue[]</code> untuk LineChart (butuh sumbu waktu berurutan) dan <code>top_products[]</code> untuk BarChart (butuh peringkat) — dua kebutuhan grafik, dua query terpisah.',
        'Rentang summary dihitung di service dengan <code>time.Now()</code> lalu ditambah satu hari, bukan memakai <code>CURDATE()</code> di SQL: satu sumber waktu untuk seluruh endpoint, konsisten dengan riwayat transaksi.',
        'Perhatikan tidak ada field <code>items</code> per transaksi pada charts — jumlah item per hari sengaja tidak disertakan karena tidak pernah ditampilkan grafik mana pun.'
      ]
    },
    {
      type: 'text',
      html: '<h3>GROUP BY DATE(created_at)</h3><p>Grafik tren membutuhkan satu titik per hari kalender, padahal tabel transaksi menyimpan satu baris per struk dengan stempel waktu lengkap. Pengelompokannya dilakukan database: <code>DATE(created_at)</code> memotong jam-menit-detik, lalu <code>SUM</code> dan <code>COUNT</code> menghitung per kelompok.</p><p>Kolom <code>created_at</code> pada tabel <code>transactions</code> sudah diindex sejak bab 3 (<code>idx_trx_created</code>). Tanpa index itu, setiap kunjungan dashboard memindai <b>seluruh</b> tabel transaksi — lambat dan makin lambat seiring waktu jalan. Dengan index, database membaca hanya baris pada rentang yang diminta.</p>'
    },
    {
      type: 'example',
      title: 'Repository: tren pendapatan per hari',
      lang: 'go',
      output: false,
      code: `// repository/report.go
func (r *mysqlReportRepository) RevenueByDay(ctx context.Context, start, end time.Time) ([]model.RevenuePoint, error) {
	// DATE(created_at) mengelompokkan baris per hari kalender;
	// hasilnya dipesan agar grafik membaca sumbu waktu berurutan.
	rows, err := r.db.QueryContext(ctx,
		\`SELECT DATE(created_at) AS hari, SUM(total_amount), COUNT(*)
		 FROM transactions WHERE \`+rangeCond("")+\`
		 GROUP BY DATE(created_at) ORDER BY hari\`,
		start, end,
	)
	// ... iterasi rows, day.Format("2006-01-02") → model.RevenuePoint
}

// rangeCond adalah potongan WHERE baku untuk rentang [start, end).
// Satu tempat mendefinisikan batas waktu mencegah ada query yang
// tidak sengaja memakai inklusif/eksklusif berbeda.
func rangeCond(alias string) string {
	prefix := ""
	if alias != "" {
		prefix = alias + "."
	}
	return prefix + \`created_at >= ? AND \` + prefix + \`created_at < ?\`
}`,
      explain: [
        'Kondisi rentang memakai <code>&gt;= start AND &lt; end</code> (eksklusif di kanan): satu potongan kode <code>rangeCond</code> dipakai semua query laporan, sehingga tidak ada query yang tidak sengaja memakai batas berbeda — sumber bug klasik laporan yang selisih sehari.',
        '<code>ORDER BY hari</code> bukan hiasan: tanpa pengurutan, baris GROUP BY bisa datang acak dan garis grafik melompat-lompat di sumbu waktu.',
        'Parameter diserahkan sebagai <code>time.Time</code>, bukan string — repository tidak pernah menerima tanggal mentah, lapisan di atasnya yang sudah menyaring.',
        '<code>DATE(created_at)</code> diulang dua kali (SELECT dan GROUP BY) karena MariaDB tidak memperbolehkan alias hasil fungsi dipakai di GROUP BY pada mode ini — pola aman yang bekerja di versi mana pun.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Produk Terlaris: Tiga JOIN, Satu Query</h3><p>Untuk BarChart produk terlaris, database harus menyusuri <code>transaction_items</code> (jumlah &amp; subtotal) → <code>transactions</code> (rentang tanggal) → <code>products</code> (nama), lalu mengelompokkan per produk dan mengurutkan berdasarkan jumlah terjual. Pola yang sering muncul di aplikasi sehari-hari justru sebaliknya: query pertama mengambil daftar transaksi, lalu <b>query tambahan per transaksi</b> untuk memuat itemnya. Itulah <b>N+1</b> — dan di SimplePOS pola itu sengaja dihindari.</p>'
    },
    {
      type: 'example',
      title: 'Top produk: satu query, bukan N+1',
      lang: 'go',
      output: false,
      code: `func (r *mysqlReportRepository) TopProducts(ctx context.Context, start, end time.Time, limit int) ([]model.TopProduct, error) {
	// JOIN transaction_items → transactions → products lalu diurutkan
	// berdasarkan JUMLAH terjual. GROUP BY p.id (bukan p.name) aman
	// karena id adalah primary key — nama boleh sama, id tidak.
	rows, err := r.db.QueryContext(ctx,
		\`SELECT p.name, SUM(ti.quantity) AS qty, SUM(ti.subtotal) AS revenue
		 FROM transaction_items ti
		 JOIN transactions t ON t.id = ti.transaction_id
		 JOIN products p ON p.id = ti.product_id
		 WHERE \`+rangeCond("t")+\`
		 GROUP BY p.id
		 ORDER BY SUM(ti.quantity) DESC
		 LIMIT ?\`,
		start, end, limit,
	)
	// ... scan ke model.TopProduct{Name, Qty, Revenue}
}

// Service hanya menyetel batasnya — kebijakan "10 besar" ada di sini.
top, err := s.reports.TopProducts(ctx, r.Start, r.End, 10)`,
      explain: [
        'Seluruh pengerjaan — JOIN, pengelompokan, pengurutan, pembatasan — terjadi di database. Go hanya menerima maksimal 10 baris hasil; mengirim seluruh transaksi ke memori lalu menjumlahkan di Go akan memakan waktu dan RAM secara percuma saat data tumbuh.',
        'Bandingkan dengan N+1: mengambil 1.000 transaksi lalu satu query item per transaksi berarti <b>1.001 query</b> — di sini hanya satu. Satu perjalanan ke database, satu pengurutan, satu potongan hasil.',
        '<code>GROUP BY p.id</code> (primary key) aman untuk fungsi agregat: <code>p.name</code> ikut terbaca tanpa masalah, sementara dua produk dengan nama identik tidak pernah tergabung keliru.',
        '<code>SUM(ti.subtotal)</code> ikut dihitung sebagai <code>revenue</code> — angka ini memakai snapshot harga per baris, sehingga produk yang harganya berubah sepanjang periode tetap menghasilkan pendapatan yang benar.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Sanitasi Tanggal: 422 Sebelum Query</h3><p>Query agregasi menerima <code>start</code> dan <code>end</code> sebagai <code>time.Time</code>. Bagaimana string dari query string HTTP berubah menjadi waktu yang sah? Lewat <code>dto.ParseDateRange</code>, yang memakai layout baku Go <code>"2006-01-02"</code> — urutan angka yang aneh itu adalah <b>reference time</b> Go (02 Jan 2006 15:04:05), bukan typo.</p><p>Aturannya tegas: <code>time.Parse</code> gagal → error validasi → handler membalas <b>422</b> dan berhenti. Tidak ada percobaan "paling tidak amankan dulu" yang meneruskan string mentah ke query.</p>'
    },
    {
      type: 'example',
      title: 'ParseDateRange: menolak, menormalisasi, membatasi',
      lang: 'go',
      output: false,
      code: `// dto.ParseDateRange — dipanggil handler SEBELUM repository
func ParseDateRange(startRaw, endRaw string) (DateRange, error) {
	const layout = "2006-01-02"

	end := time.Now()
	if endRaw != "" {
		v, err := time.Parse(layout, endRaw)
		if err != nil {
			return DateRange{}, fmt.Errorf("%w: end_date harus berformat YYYY-MM-DD", apperr.ErrValidation)
		}
		end = v
	}

	start := end.AddDate(0, 0, -6) // default: 7 hari terakhir (end ikut dihitung)
	if startRaw != "" {
		v, err := time.Parse(layout, startRaw)
		if err != nil {
			return DateRange{}, fmt.Errorf("%w: start_date harus berformat YYYY-MM-DD", apperr.ErrValidation)
		}
		start = v
	}
	if start.After(end) {
		return DateRange{}, fmt.Errorf("%w: start_date tidak boleh setelah end_date", apperr.ErrValidation)
	}
	// End diconvert jadi eksklusif (tengah malam SETELAH hari terakhir)
	return DateRange{Start: start, End: end.AddDate(0, 0, 1)}, nil
}`,
      explain: [
        'Layout <code>"2006-01-02"</code> adalah cara Go menyatakan format tanggal; <code>time.Parse</code> bersifat ketat — <code>2026-13-45</code>, <code>01/12/2026</code>, dan <code>20261207</code> semuanya ditolak dengan galat yang sama.',
        'Tidak ada parameter yang diwajibkan: bila kosong, default 7 hari terakhir dipakai — query agregasi tidak pernah berjalan tanpa batas waktu, yang bisa memindai seluruh tabel.',
        'Pengecekan <code>start.After(end)</code> menangani input yang sah formatnya tetapi mustahil rentangnya — dua validasi terpisah dengan pesan yang berbeda membantu pengguna memperbaiki tepat.',
        'Nilai <code>End</code> ditambah satu hari agar bersifat eksklusif: perbandingan <code>created_at &lt; End</code> tetap menangkap transaksi pada detik-detik terakhir hari terakhir.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tiga Endpoint, Satu Penjaga</h3><p>Laporan memuat seluruh data keuangan toko — bukan informasi untuk kasir biasa. Karena itu ketiganya didaftarkan dengan <code>middleware.RequireRole(model.RoleAdmin)</code>: token kasir yang valid pun dijawab <b>403</b> sebelum handler sempat menyentuh query. Penjagaan diletakkan di <b>pendaftaran rute</b> (bukan di dalam tiap handler), sehingga endpoint lupa-jaga mustahil lahir dari kelalaian menambahkan satu baris.</p>'
    },
    {
      type: 'example',
      title: 'Rute admin & uji curl: 200, 403, dan 422',
      lang: 'bash',
      output: false,
      code: `# Pendaftaran rute di cmd/server/main.go (grup logged → RequireRole)
#   logged.GET("/reports/summary", middleware.RequireRole(model.RoleAdmin), d.report.Summary)
#   logged.GET("/reports/charts",  middleware.RequireRole(model.RoleAdmin), d.report.Charts)
#   logged.GET("/reports/export",  middleware.RequireRole(model.RoleAdmin), d.report.Export)

ADMIN=$(curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' -d '{"username":"admin","password":"admin123"}' \\
  | sed -E 's/.*"token":"([^"]+)".*/\\1/')
KASIR=$(curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' -d '{"username":"kasir","password":"kasir123"}' \\
  | sed -E 's/.*"token":"([^"]+)".*/\\1/')

# 1) Admin: 201→200 dengan empat angka hari ini
curl -si localhost:8081/api/v1/reports/summary -H "Authorization: Bearer $ADMIN"
# → 200 {"success":true,"data":{"today_revenue":...,"avg_cart":...}}

# 2) Kasir: 403 — token sah, peran kurang (ditolak SEBELUM query)
curl -si localhost:8081/api/v1/reports/summary -H "Authorization: Bearer $KASIR"
# → 403 {"success":false,"message":"akses ditolak"}

# 3) Grafik 7 hari terakhir (default) — dua query GROUP BY berjalan
curl -s "localhost:8081/api/v1/reports/charts" -H "Authorization: Bearer $ADMIN" | head -c 300

# 4) Tanggal rusak → 422, tidak ada query yang dijalankan
curl -si "localhost:8081/api/v1/reports/charts?start_date=07-12-2026" -H "Authorization: Bearer $ADMIN"
# → 422 {"success":false,"message":"data tidak memenuhi aturan validasi: start_date harus berformat YYYY-MM-DD"}

# 5) Rentang terbalik → 422 juga
curl -si "localhost:8081/api/v1/reports/charts?start_date=2026-12-07&end_date=2026-12-01" \\
  -H "Authorization: Bearer $ADMIN"`,
      explain: [
        'Uji 2 membedakan dua lapis pertahanan: token kasir <b>lolos</b> autentikasi (JWT benar) tetapi ditolak otorisasi (bukan admin) — itulah gunanya memisahkan login dari peran, persis materi bab 5.',
        'Uji 4 adalah bukti sanitasi bekerja dari sisi pengguna: format <code>07-12-2026</code> salah menurut layout Go, sehingga 422 datang dari handler — repository tidak pernah menerima string itu.',
        'Uji 5 menunjukkan validasi bukan hanya soal format: rentang yang sah formatnya tetapi terbalik juga ditolak, mencegah query kosong yang menampilkan grafik kosong tanpa penjelasan.',
        'Urutan uji sengaja dari yang paling umum ke yang paling jarang: 200 → 403 → 422. Simpan sebagai skenario regresi setiap kali kamu menyentuh middleware atau parser tanggal.'
      ]
    },
    {
      type: 'tip',
      title: 'Menyusun Query Laporan: Kumpulkan Dulu, Kirim Belakangan',
      text: 'Sebelum menulis fungsi laporan baru, tulis dulu bentuk <b>respons JSON-nya</b> di atas kertas — field apa yang dibaca grafik, dalam bentuk apa. Dari situ query-nya mengalir sendiri: tiap field = satu kolom hasil agregasi. Kebalikannya (query dulu, respons menyusul) hampir selalu menghasilkan endpoint yang kebanyakan data atau kekurangan tepat satu field yang dibutuhkan Recharts.'
    },
    {
      type: 'warn',
      title: 'Laporan yang Menghitung di Memori Bukan Laporan',
      text: 'Jangan pernah menarik seluruh baris transaksi ke Go hanya untuk menjumlahkannya. Ketika tabel berisi ratusan ribu baris, <code>SUM</code> yang seharusnya milidetik di database berubah menjadi megabyte memori dan detik pemrosesan di aplikasi — plus GC Go ikut bekerja. Agregasi (<code>SUM</code>, <code>COUNT</code>, <code>GROUP BY</code>) adalah pekerjaan database; Go cukup membaca hasil akhirnya yang memang kecil.'
    },
    {
      type: 'vocab',
      items: [
        ['Agregasi', 'Penggabungan banyak baris menjadi satu angka lewat SUM, COUNT, AVG, MIN/MAX — inti seluruh endpoint laporan'],
        ['GROUP BY', 'Mengelompokkan baris menurut kunci lalu menghitung per kelompok; GROUP BY DATE(created_at) menghasilkan satu baris per hari'],
        ['JOIN', 'Menggabungkan tabel lewat kunci relasi; top produk menyambung transaction_items → transactions → products dalam satu query'],
        ['N+1 query', 'Anti-polanya: satu query untuk daftar lalu satu query per baris — 1000 transaksi menjadi 1001 query; dihindari lewat JOIN'],
        ['Index created_at', 'idx_trx_created pada tabel transactions yang membuat filter rentang tanggal membaca baris terkait, bukan memindai seluruh tabel'],
        ['Rentang eksklusif', 'Kaidah batas waktu created_at >= start AND created_at < end; mencegah transaksi detik terakhir hari terakhir hilang'],
        ['Sanitasi input', 'Pemeriksaan dan normalisasi input klien SEBELUM dipakai; di sini time.Parse menolak format salah sebagai 422'],
        ['RequireRole', 'Middleware Gin yang menolak peran tidak sesuai sebelum handler berjalan — 403 untuk token sah dengan peran keliru']
      ]
    }
  ],
  recap: [
    'Summary menjawab empat angka hari ini tanpa parameter waktu (rentang dihitung service); charts menjawab deret harian + 10 produk terlaris untuk rentang tanggal yang divalidasi.',
    'GROUP BY DATE(created_at) mengubah baris per struk menjadi satu titik per hari; ORDER BY hari menjaga sumbu grafik berurutan, dan idx_trx_created membuat pembacaannya tetap murah.',
    'Top produk dibangun dari satu query JOIN tiga tabel lalu SUM(quantity) ORDER BY ... LIMIT 10 — bukan N+1, karena pengelompokan dan pengurutan diserahkan ke database.',
    'ParseDateRange memakai layout "2006-01-02"; gagal parse atau rentang terbalik → 422 di handler, tidak pernah meneruskan string mentah ke query.',
    'Ketiga endpoint laporan didaftarkan dengan RequireRole(model.RoleAdmin): kasir dengan token valid tetap menerima 403 sebelum query dijalankan.'
  ]
});
