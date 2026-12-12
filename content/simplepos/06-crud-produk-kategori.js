/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 6: CRUD Produk, Kategori & Lookup Barcode
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-crud',
  title: 'CRUD Produk, Kategori & Lookup Barcode',
  chapter: 'Backend Go',
  duration: '18 menit',
  intro: [
    'Bab 4 sudah memasang rakit dan bab 5 sudah mengunci pintunya. Sekarang kita menulis isi katalognya: <b>CRUD kategori dan produk</b> lengkap dengan pencarian, filter kategori, dan paginasi — plus satu endpoint yang menjadi jantung seluruh aplikasi kasir: <code>GET /products/barcode/:code</code>, tempat scanner barcode menembak di setiap baris penjualan.',
    'Kita akan membaca tiap lapisan pada dua sumber daya ini: handler yang menerjemahkan HTTP ke DTO, service yang menormalkan paginasi dan memetakan galat, sampai repository yang menyusun klausa <code>WHERE</code> dari filter — semuanya memakai placeholder <code>?</code>, tidak ada string query yang pernah menyisipkan input pengguna.',
    'Di akhir bab kamu akan bisa membedakan 404 (baris tidak ada), 422 (terbaca tetapi melanggar aturan), 400 (permintaan tak terbaca), dan 409 (bentrok data unik), menjelaskan mengapa <code>{items,total,page,limit}</code> dipilih sebagai bentuk daftar produk, serta menguji semuanya dengan curl — termasuk membuktikan bahwa barcode ganda ditolak dengan 409.'
  ],
  objectives: [
    'Menjelaskan pembagian akses endpoint kategori dan produk: baca semua login, tulis untuk admin',
    'Membaca query produk dengan search, category_id, page, limit beserta bentuk balasan {items,total,page,limit}',
    'Membedakan 404, 422, 400, dan 409 untuk situasi yang berbeda pada endpoint yang sama',
    'Menjelaskan peran GET /products/barcode/:code sebagai jantung fitur scan beserta penanganan 404 di frontend',
    'Memahami placeholder ?, batas paginasi, dan penolakan duplikat barcode lewat UNIQUE constraint (1062 → 409)'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta Endpoint Kategori & Produk</h3><p>Semua endpoint berada di bawah <code>/api/v1</code> dan membutuhkan token, kecuali <code>POST /auth/login</code> (bab 5). Polanya konsisten: <b>membaca untuk semua yang login, menulis untuk admin</b> — penjaga peran dipasang di route lewat <code>middleware.RequireRole(model.RoleAdmin)</code>, bukan di dalam handler. Tabel ini adalah kontraknya; frontend dan scanner hanya boleh mengetahui baris-baris ini.</p>'
    },
    {
      type: 'example',
      title: 'Kontrak kategori & produk (ringkasan bagian 5 dokumen perencanaan)',
      lang: 'text',
      output: false,
      code: `Kategori
  GET    /api/v1/categories       semua login → 200 daftar
  POST   /api/v1/categories       admin       → 201 · 422 nama kosong · 409 ganda
  PUT    /api/v1/categories/:id   admin       → 200 | 404 | 422 | 409
  DELETE /api/v1/categories/:id   admin       → 204 tanpa body | 404

Produk
  GET    /api/v1/products         semua login → 200 {items,total,page,limit}
             ?search=&category_id=&page=&limit=
  GET    /api/v1/products/barcode/:code
                                  semua login → 200 satu produk | 404 tak terdaftar
  POST   /api/v1/products         admin       → 201 · 422 validasi · 409 barcode ganda
  PUT    /api/v1/products/:id     admin       → 200 | 404 | 422 (field boleh sebagian)
  DELETE /api/v1/products/:id     admin       → 204 | 404

Semua balasan memakai envelope {success,data,message} (bab 4);
GET /healthz tetap satu-satunya pengecualian tanpa envelope.`,
      explain: [
        'Pembagian baca/tulis ini berlaku untuk kategori maupun produk: kasir boleh <b>membaca</b> katalog (layar POS membutuhkannya), tetapi hanya admin yang boleh menambah, mengubah, atau menghapus.',
        'Endpoint barcode berada di urutan khusus <code>/products/barcode/:code</code> sebelum <code>/products/:id</code> supaya <code>barcode</code> tidak pernah dianggap sebagai id — penyebab klasik routing yang tertukar.',
        'Kontrak dipisahkan dari implementasi sejak awal: bab ini mewujudkannya, dan bab berikutnya (transaksi) menambah endpoint baru tanpa mengubah bentuk yang sudah ada.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kategori: Baca Semua, Tulis Admin, Hapus dengan Aman</h3><p>Handler kategori sangat tipis karena pembagian peran sudah selesai di route: <code>GET /categories</code> terletak di grup <code>logged</code>, tiga endpoint tulis dipasangi <code>RequireRole</code>. Yang menarik justru sisi <b>penghapusan</b>: skema memakai <code>ON DELETE SET NULL</code> pada <code>products.category_id</code>, jadi menghapus kategori <b>tidak menghapus produknya</b> — produk cukup kehilangan kategori. Karena itu tidak ada kode "cek dulu masih dipakai?" di mana pun.</p>'
    },
    {
      type: 'example',
      title: 'service kategori: validasi, ambil ulang, dan penerjemah galat',
      lang: 'go',
      output: false,
      code: `func (s *categoryService) Create(ctx context.Context, name string) (*model.Category, error) {
	name = strings.TrimSpace(name)
	if name == "" {
		return nil, fmt.Errorf("%w: nama kategori wajib diisi", apperr.ErrValidation)
	}

	c := &model.Category{Name: name}
	if err := s.categories.Create(ctx, c); err != nil {
		return nil, s.mapError(err, name)
	}
	// Ambil ulang: created_at diisi DEFAULT oleh database, bukan oleh kita.
	return s.categories.FindByID(ctx, c.ID)
}

// mapError menerjemahkan error repository ke galat berdomain.
// Duplikat nama menjadi 409 karena UNIQUE constraint di database
// sudah menjadi penjaga akhir — tidak perlu SELECT pengecekan dulu
// (yang justru bisa balapan antar request).
func (s *categoryService) mapError(err error, name string) error {
	switch {
	case errors.Is(err, repository.ErrNotFound):
		return fmt.Errorf("%w: kategori tidak ditemukan", apperr.ErrNotFound)
	case errors.Is(err, repository.ErrDuplicate):
		return fmt.Errorf("%w: nama kategori %q sudah dipakai", apperr.ErrConflict, name)
	default:
		return err
	}
}`,
      explain: [
        'Nama kosong ditolak di service dengan <code>apperr.ErrValidation</code> → 422 <b>sebelum</b> menyentuh database: permintaan sudah terbaca, hanya nilainya yang melanggar aturan.',
        'Tidak ada langkah <code>SELECT ... WHERE name = ?</code> dulu untuk mengecek duplikat — dua admin menyimpan nama sama pada detik yang sama akan lolos dari pengecekan semacam itu (race condition). UNIQUE constraint menangkap keduanya, dan <code>mapError</code> mengubahnya menjadi 409.',
        'Setelah insert, service mengambil ulang barisnya dengan <code>FindByID</code> karena <code>created_at</code> diisi oleh database (<code>DEFAULT CURRENT_TIMESTAMP</code>) — respons 201 akhirnya membawa timestamp yang benar.',
        '<code>mapError</code> adalah jembatan repository → apperr: service sepenuhnya tidak tahu soal HTTP, tetapi keputusan 404/409 tetap dihasilkan dari satu tempat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Daftar Produk: Filter, Pencarian, dan Paginasi</h3><p>Endpoint <code>GET /products</code> menerima empat parameter query: <code>search</code> (cocok di nama atau barcode), <code>category_id</code>, <code>page</code>, dan <code>limit</code>. Balasannya berbentuk <code>{items,total,page,limit}</code> — bukan sekadar array. Alasannya praktis: frontend tidak perlu menghitung ulang total, tombol halaman bisa dibangun langsung dari <code>total</code>, dan <code>page</code> yang dikembalikan adalah nilai yang <b>sudah dinormalkan</b> (request dengan <code>page=-5</code> tetap dijawab halaman 1).</p>'
    },
    {
      type: 'example',
      title: 'repository produk: menyusun WHERE dari filter (placeholder ?)',
      lang: 'go',
      output: false,
      code: `// buildWhere menyusun klausa WHERE + parameter dari filter yang
// diberikan. Kondisi hanya ditambahkan bila nilainya terisi.
func buildWhere(f ProductFilter) (string, []any) {
	var conds []string
	var args []any

	if f.Search != "" {
		conds = append(conds, \`(p.name LIKE ? OR p.barcode LIKE ?)\`)
		like := "%" + f.Search + "%"
		args = append(args, like, like)
	}
	if f.CategoryID != 0 {
		conds = append(conds, \`p.category_id = ?\`)
		args = append(args, f.CategoryID)
	}
	if len(conds) == 0 {
		return "", nil
	}
	return " WHERE " + strings.Join(conds, " AND "), args
}

func (r *mysqlProductRepository) List(ctx context.Context, f ProductFilter) ([]model.Product, error) {
	where, args := buildWhere(f)
	query := productSelect + where + \` ORDER BY p.name LIMIT ? OFFSET ?\`
	args = append(args, f.Limit, f.Offset)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query produk: %w", err)
	}
	defer rows.Close() // WAJIB: tutup rows agar koneksi kembali ke pool
	// ... memindai baris ke []model.Product, lalu rows.Err() diperiksa
	return products, nil
}`,
      explain: [
        'Klausa <code>WHERE</code> disusun dari <b>potongan tetap</b> dan <b>daftar parameter terpisah</b>: kata <code>kopi\' OR 1=1--</code> yang dikirim pengguna tetap menjadi nilai LIKE yang dicari, tidak pernah menjadi bagian perintah SQL — inilah pertahanan utama melawan SQL injection.',
        'Wildcard <code>%</code> ditambahkan di sekitar nilai (<code>"%" + f.Search + "%"</code>) sehingga pengguna hanya mengetik kata kuncinya; driver yang mengirim nilai dan perintah secara terpisah.',
        '<code>LIMIT ? OFFSET ?</code> pun diparamekan, jadi <code>page</code> dan <code>limit</code> dari query string tidak pernah menyatu ke string query.',
      ]
    },
    {
      type: 'example',
      title: 'service produk: menormalkan paginasi dan menghitung total',
      lang: 'go',
      output: false,
      code: `func (s *productService) List(ctx context.Context, f ProductFilter) (*ProductPage, error) {
	// Pagination dinormalisasi di sini (bukan di handler) agar aturan
	// "page minimal 1, limit 1..100" berlaku untuk semua pemanggil.
	if f.Page < 1 {
		f.Page = 1
	}
	if f.Limit < 1 {
		f.Limit = 20
	}
	if f.Limit > 100 {
		f.Limit = 100
	}

	items, err := s.products.List(ctx, repository.ProductFilter{
		Search: f.Search, CategoryID: f.CategoryID,
		Limit: f.Limit, Offset: (f.Page - 1) * f.Limit,
	})
	if err != nil {
		return nil, err
	}
	total, err := s.products.Count(ctx, repository.ProductFilter{Search: f.Search, CategoryID: f.CategoryID})
	if err != nil {
		return nil, err
	}
	return &ProductPage{Items: items, Total: total, Page: f.Page, Limit: f.Limit}, nil
}`,
      explain: [
        'Normalisasi ada di <b>service</b>, bukan handler: aturan bisnis ("page minimal 1, limit 1..100") berlaku untuk semua pemanggil, dan handler tetap hanya menerjemahkan query string ke struct.',
        'Batas <code>limit</code> 100 mencegah satu permintaan menarik seluruh katalog — tanpa batas, <code>?limit=999999</code> membuat tabel produk melambat seiring jumlah baris.',
        '<code>List</code> dan <code>Count</code> memakai filter yang sama sehingga angka <code>total</code> selalu cocok dengan isi halaman; <code>Count</code> tidak perlu JOIN kategori karena hanya menghitung baris <code>products</code>.',
        '<code>Offset = (Page - 1) * Limit</code> dihitung sekali di sini — konvensi halaman 1-based yang dipahami frontend maupun database. Nama kategori ikut terbawa lewat <code>LEFT JOIN ... COALESCE(c.name, \'\')</code> sehingga tidak ada pola N+1.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memilih Kode Status: 404, 422, 400, 409</h3><p>Empat kode status paling sering muncul pada endpoint ini, dan tiap satunya menceritakan hal berbeda kepada frontend. Kuncinya menanyakan tiga hal berurutan: <b>bisakah permintaannya dibaca, apakah isinya melanggar aturan, dan apakah barisnya memang ada?</b> Pemetaan galatnya berantai: repository menerjemahkan detail driver MySQL → sentinel sendiri → service mengubahnya ke <code>apperr</code> → <code>response.RespondError</code> memilih kode status (bab 4).</p><ol><li><b>404</b> — query tidak menemukan baris (<code>sql.ErrNoRows</code> atau <code>RowsAffected 0</code> → <code>ErrNotFound</code>): database sendiri menyatakan barisnya tidak ada, jadi klien cukup menampilkan "tidak ditemukan" tanpa meminta pengguna memperbaiki apa pun.</li><li><b>422</b> — permintaan terbaca tetapi isi melanggar aturan (<code>ErrValidation</code>): nama kosong, harga negatif, id bukan angka (<code>ParseID</code>), barcode kosong, atau kategori rujukan tak ada (MySQL 1452). Pesan galatnya adalah perbaikan yang bisa dilakukan pengguna.</li><li><b>400</b> — pada prinsip umum berarti permintaan tidak bisa diparsing sama sekali (body JSON rusak). Di SimplePOS <code>response.ValidationError</code> sengaja mengarahkan semua kegagalan binding ke 422 dengan alasan yang tertulis di kodenya: <i>"permintaannya sudah benar secara sintaks — hanya nilainya yang melanggar aturan validasi"</i>.</li><li><b>409</b> — bentrok data unik (MySQL 1062 pada barcode, nama kategori, atau username): "coba lagi dengan nilai lain", bukan "server bermasalah" — karena itu duplikat tidak pernah dijawab 500.</li></ol>'
    },
    {
      type: 'text',
      html: '<h3>Lookup Barcode: Jantung Fitur Scan</h3><p>Seluruh layar POS bergantung pada satu endpoint ini. Scanner fisik HID mengetik angka barcode lalu menekan <code>Enter</code>; hook <code>useBarcodeScanner</code> menangkap ketikan global itu dan mengirim <code>GET /products/barcode/:code</code>. Bila produknya ada, ia langsung masuk keranjang; bila tidak, server menjawab <b>404</b> — dan frontend menanganinya sebagai <b>pesan</b> ("Barcode 899... tidak terdaftar"), bukan sebagai kesalahan jaringan. Pembedaan itulah yang membuat kasir tahu ia harus mendaftarkan barcode itu, bukan menyalalahkan koneksi.</p>'
    },
    {
      type: 'example',
      title: 'GetByBarcode di service dan repository',
      lang: 'go',
      output: false,
      code: `// GetByBarcode mencari satu produk hasil scan. Barcode tidak
// terdaftar → 404 (bukan 422): permintaannya valid, memang
// produknya yang tidak ada di katalog.
func (s *productService) GetByBarcode(ctx context.Context, code string) (*model.Product, error) {
	code = strings.TrimSpace(code)
	if code == "" {
		return nil, fmt.Errorf("%w: barcode kosong", apperr.ErrValidation)
	}
	product, err := s.products.FindByBarcode(ctx, code)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, fmt.Errorf("%w: barcode %q tidak terdaftar", apperr.ErrNotFound, code)
		}
		return nil, err
	}
	return product, nil
}

// repository — barcode UNIQUE menjamin maksimal satu baris.
func (r *mysqlProductRepository) FindByBarcode(ctx context.Context, code string) (*model.Product, error) {
	row := r.db.QueryRowContext(ctx, productSelect+\` WHERE p.barcode = ?\`, code)
	return scanProductRow(row)
}`,
      explain: [
        'Komentar di atas fungsi menyebut keputusannya: barcode tak terdaftar adalah <b>404, bukan 422</b> — permintaannya sah, yang tidak ada adalah produknya. Frontend memakai bedanya lewat <code>isNotFound(err)</code> untuk menampilkan pesan khusus, bukan pesan galat umum.',
        '<code>QueryRowContext</code> aman dipakai karena <code>barcode</code> bertanda UNIQUE: hasil maksimal satu baris, tidak mungkin ada kebingungan "mana yang dipilih".',
        'Index <code>idx_products_barcode</code> dari bab 3 membuat <code>WHERE barcode = ?</code> melompat langsung ke satu baris — tanpa index, setiap scan memindai seluruh tabel products.',
        'Barcode kosong ditolak lebih dulu dengan 422 agar tidak membuang satu query database hanya untuk mencari string kosong.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Barcode Unik dan Scanner di Form Produk</h3><p>Dua sisi barcode yang sama: di sisi <b>pembelian</b>, kolom <code>barcode</code> bertanda <code>UNIQUE</code> sehingga duplikat ditolak database dengan kunci <b>1062</b> — repository mengubahnya menjadi <code>ErrDuplicate</code>, lalu service menerjemahkan ke <code>apperr.ErrConflict</code> → respons <b>409</b>. Di sisi <b>pendaftaran produk</b>, form admin memberi <code>autoFocus</code> pada input barcode sehingga scanner fisik HID yang mengetik lalu <code>Enter</code> langsung mengisi kolomnya — mendaftar produk baru bisa tanpa menyentuh keyboard. <code>Enter</code> di kolom barcode sengaja dicegah agar form tidak ter-submit sebelum admin mengisi nama.</p>'
    },
    {
      type: 'example',
      title: 'repository produk: menolak duplikat (1062) dan rujukan asing (1452)',
      lang: 'go',
      output: false,
      code: `func (r *mysqlProductRepository) Create(ctx context.Context, p *model.Product) error {
	res, err := r.db.ExecContext(ctx,
		\`INSERT INTO products (category_id, barcode, name, price, stock, image_url)
		 VALUES (?, ?, ?, ?, ?, ?)\`,
		nullUint(p.CategoryID), p.Barcode, p.Name, p.Price, p.Stock, nullString(p.ImageURL),
	)
	if err != nil {
		if isDuplicate(err) {
			return ErrDuplicate // barcode UNIQUE
		}
		if isForeignKey(err) {
			return ErrReference // category_id tidak ada di tabel categories
		}
		return fmt.Errorf("insert produk: %w", err)
	}
	id, err := res.LastInsertId()
	if err != nil {
		return fmt.Errorf("membaca id hasil insert: %w", err)
	}
	p.ID = uint(id)
	return nil
}

// errors.go — satu-satunya tempat yang tahu angka galat driver.
func isDuplicate(err error) bool {
	var me *mysql.MySQLError
	return errors.As(err, &me) && me.Number == 1062
}`,
      explain: [
        'Duplikat barcode ditangkap <b>di database, bukan di kode</b>: pengecekan <code>SELECT</code> dulu bisa balapan antar dua request, sedangkan UNIQUE constraint berlaku atomik — 1062 diterjemahkan ke 409 "barcode sudah dipakai produk lain".',
        '<code>isDuplicate</code> dan <code>isForeignKey</code> memeriksa nomor galat driver (1062, 1452) dengan <code>errors.As</code>; hanya repository yang boleh tahu angka-angka itu, dan hasilnya sudah berupa sentinel bersih untuk service.',
        'Pelanggaran foreign key (kategori id 9999) menjadi <code>ErrReference</code> → 422 "kategori tidak ditemukan" — input pengguna yang salah, bukan kegagalan server (500).',
        '<code>nullUint</code>/<code>nullString</code> mengubah pointer kosong menjadi NULL sungguhan, sehingga produk tanpa kategori atau tanpa gambar tidak pernah menyimpan string "0" atau "" yang menyesatkan.'
      ]
    },
    {
      type: 'example',
      title: 'Menguji CRUD, filter, scan, dan duplikat dengan curl',
      lang: 'bash',
      output: false,
      code: `# Prasyarat: stack jalan (podman compose up --build); akun seed bab 3.
TOKEN=$(curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' \\
  -d '{"username":"admin","password":"admin123"}' | sed -E 's/.*"token":"([^"]+)".*/\\1/')
AUTH="Authorization: Bearer $TOKEN"

# 1) Daftar produk: pencarian + batas halaman
curl -s "localhost:8081/api/v1/products?search=kopi&page=1&limit=5" -H "$AUTH"
# → {"success":true,"data":{"items":[...],"total":1,"page":1,"limit":5}}

# 2) Filter kategori + halaman kedua (total ikut menyusut)
curl -s "localhost:8081/api/v1/products?category_id=3&page=1&limit=10" -H "$AUTH"

# 3) Scan: barcode EAN-13 seeder → 200; barcode tak terdaftar → 404
curl -si localhost:8081/api/v1/products/barcode/8991002143012 -H "$AUTH" | head -1
curl -si localhost:8081/api/v1/products/barcode/0000000000000 -H "$AUTH" | head -1

# 4) Produk baru → 201, lalu barcode yang sama lagi → 409
curl -si -X POST localhost:8081/api/v1/products -H "$AUTH" \\
  -H 'Content-Type: application/json' \\
  -d '{"category_id":1,"barcode":"SKU-UJI-001","name":"Produk Uji","price":15000,"stock":5}'
curl -si -X POST localhost:8081/api/v1/products -H "$AUTH" \\
  -H 'Content-Type: application/json' \\
  -d '{"category_id":1,"barcode":"SKU-UJI-001","name":"Duplikat","price":15000,"stock":5}'
# → 409 {"success":false,"message":"barcode sudah dipakai produk lain"}

# 5) Validasi gagal → 422; kategori tak ada → 404; hapus → 204
curl -si -X POST localhost:8081/api/v1/products -H "$AUTH" \\
  -H 'Content-Type: application/json' -d '{"barcode":"SKU-UJI-002","name":"","price":-1}'
curl -si -X DELETE localhost:8081/api/v1/categories/9999 -H "$AUTH" | head -1`,
      explain: [
        'Urutan uji mengikuti pola <b>jalur dulu, galat kemudian</b>: setelah daftar dan scan terbukti, baru duplikat dan validasi diuji — kesalahan parsing paling sering ditemukan di jalur galat.',
        'Langkah 3 adalah uji inti fitur POS: 200 berarti produk siap masuk keranjang, 404 berarti frontend akan menampilkan "barcode tidak terdaftar" (bukan error jaringan).',
        'Langkah 4 membuktikan penjaga duplikat berada di database: dua permintaan identik, yang kedua tetap ditolak 409 tanpa pernah ada kode pengecekan duplikat di aplikasi.',
        'Simpan perintah ini sebagai rutin verifikasi — kombinasi <code>-i</code> (header) dan kode status adalah cara tercepat memastikan kontrak bab ini tidak berubah diam-diam.'
      ]
    },
    {
      type: 'tip',
      title: 'Satu Peta untuk Semua Kode Status',
      text: 'Saat ragu memilih kode status, tanyakan tiga berurutan: <b>(1)</b> permintaan ini bisa diparsing? tidak → masalah di bentuk permintaan; <b>(2)</b> isinya melanggar aturan? ya → 422; <b>(3)</b> baris yang diminta ada di database? tidak → 404. Bila ketiganya lolos tetapi nilai yang dikirim bentrok dengan data unik → 409, dan hanya galat tak terduga yang berhak atas 500. Konsistensi menjawab pertanyaan yang sama dengan kode yang sama inilah yang membuat frontend bisa menulis satu fungsi penanganan galat untuk seluruh aplikasi.'
    },
    {
      type: 'warn',
      title: 'Jangan Menyusun String Query dari Input Pengguna',
      text: 'Godaan terbesar pada endpoint search: <code>"SELECT * FROM products WHERE name LIKE \'%" + search + "%\'"</code>. Sekalipun niatnya baik, satu permintaan berisi <code>\'</code> atau <code>OR 1=1</code> mengubah perintah SQL menjadi milik pengirim — dan pada aplikasi kasir, tabel products adalah pintu ke seluruh data penjualan. Selalu kirim nilai sebagai <b>parameter terpisah</b> (<code>?</code>), termasuk pada <code>LIMIT</code>/<code>OFFSET</code>, dan biarkan driver yang memisahkan nilai dari perintah.'
    },
    {
      type: 'vocab',
      items: [
        ['CRUD', 'Empat operasi dasar data — Create, Read, Update, Delete — dipetakan ke POST, GET, PUT, DELETE pada REST.'],
        ['Paginasi', 'Pembagian daftar menjadi halaman (page, limit, offset) agar tidak pernah menarik seluruh tabel dalam satu permintaan.'],
        ['Placeholder ?', 'Penanda nilai pada SQL parameterized; nilai dikirim terpisah dari perintah sehingga tidak pernah bisa menjadi potongan SQL.'],
        ['409 Conflict', 'Kode status untuk bentrok data unik — di SimplePOS dipicu pelanggaran UNIQUE (barcode, nama kategori) dengan nomor galat MySQL 1062.'],
        ['sql.ErrNoRows', 'Galat bawaan database/sql ketika QueryRow tidak menemukan baris; dipetakan repository ke ErrNotFound lalu ke 404.'],
        ['LEFT JOIN + COALESCE', 'Penggabungan yang tetap mempertahankan baris tanpa pasangan (produk tanpa kategori) dan mengganti NULL dengan nilai aman agar bisa di-scan.'],
        ['Lookup barcode', 'Pencarian satu produk berdasarkan barcode hasil scan; menjadi endpoint paling sering dipanggil layar POS dan menolak dengan 404 bila tak terdaftar.'],
        ['ON DELETE SET NULL', 'Kebijakan foreign key yang mengosongkan kolom rujukan saat induk dihapus — kategori boleh dihapus tanpa menghapus produknya.'],
        ['N+1 query', 'Pola buruk di mana satu daftar memicu satu query tambahan per baris; dihindari dengan LEFT JOIN nama kategori dalam satu query.']
      ]
    }
  ],
  recap: [
    'Endpoint kategori dan produk memakai pembagian baca/tulis yang sama: GET untuk semua yang login, POST/PUT/DELETE untuk admin lewat RequireRole di route.',
    'Daftar produk berbentuk {items,total,page,limit} dengan search, category_id, page, limit; normalisasi page/limit (1..100) dilakukan di service sehingga berlaku untuk semua pemanggil.',
    'Kode status dipilih per situasi: 404 untuk baris tidak ada (sql.ErrNoRows), 422 untuk isi melanggar aturan, 400 untuk permintaan tak terbaca, 409 untuk bentrok data unik (MySQL 1062).',
    'GET /products/barcode/:code adalah jantung fitur scan: 404 saat barcode tak terdaftar ditangani frontend sebagai pesan "barcode tidak terdaftar", bukan sebagai galat jaringan.',
    'Seluruh query memakai placeholder ? termasuk LIMIT/OFFSET, dan duplikat barcode ditolak UNIQUE constraint di database — bukan oleh pengecekan SELECT yang bisa balapan.'
  ]
});
