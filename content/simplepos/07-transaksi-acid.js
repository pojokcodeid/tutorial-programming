/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 7: Transaksi Kasir ACID & Konsistensi Stok
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-transaksi',
  title: 'Transaksi Kasir ACID & Konsistensi Stok',
  chapter: 'Backend Go',
  duration: '18 menit',
  intro: [
    'Layar POS kelihatan sederhana: pindai barang, tekan bayar, struk keluar. Di balik satu tekanan tombol itu server menyentuh <b>empat baris sekaligus</b> — stok tiap produk harus berkurang, satu baris struk ditulis, beberapa baris rincian menyusul — dan keempatnya harus berhasil <b>bersama-sama atau tidak sama sekali</b>.',
    'Bab ini membongkar <code>POST /api/v1/transactions</code> dari handler sampai SQL: alur <code>BEGIN</code> → <code>SELECT ... FOR UPDATE</code> → cek stok → kurangi stok → <code>INSERT</code> → <code>COMMIT</code>, lengkap dengan cerita dua kasir yang memperebutkan stok terakhir — persis kasus yang membuat kata <b>race condition</b> lahir.',
    'Di akhir bab kamu akan bisa membuktikan sendiri lewat terminal: checkout sukses memang mengurangi stok, checkout dengan jumlah melebihi sisa stok ditolak 422 tanpa meninggalkan bekas, dan seluruh rangkaian itu berjalan di dalam SATU transaksi database.'
  ],
  objectives: [
    'Menjelaskan empat jaminan ACID dengan bahasa sehari-hari dan mengaitkannya ke kode checkout SimplePOS',
    'Membedakan perilaku tanpa FOR UPDATE (race condition, stok minus) dari perilaku dengannya',
    'Membaca alur Checkout: Begin, defer Rollback, lock per item, cek stok, insert, Commit',
    'Menjelaskan mengapa total dihitung dari harga hasil lock dan unit_price disimpan sebagai snapshot',
    'Menguji checkout sukses, checkout stok kurang (422), dan bukti stok berkurang lewat curl'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Satu Tekan Tombol, Empat Baris</h3><p>Bayangkan dua kasir berdiri di depan layar yang sama, masing-masing menggenggam <b>satu</b> botol terakhir di rak. Keduanya menekan bayar pada detik yang sama. Bila server menerima keduanya, stok di database berkurang dua kali — hasil akhirnya <b>minus satu</b>, padahal rak hanya punya satu botol.</p><p>Kasus ini disebut <b>race condition</b>: dua proses saling melintasi dan keputusan masing-masing dibangun di atas data yang sudah basi. Penawarnya bukan kunci gembok di aplikasi, melainkan antrian yang dipasang di database — dan antrian itu bernama <code>SELECT ... FOR UPDATE</code>.</p>'
    },
    {
      type: 'example',
      title: 'Alur POST /transactions: tujuh langkah berurutan',
      lang: 'text',
      output: false,
      code: `POST /api/v1/transactions   (Bearer token — kasir ATAU admin)
  body: {payment_method, cash_received, items:[{product_id, quantity}]}
  ├─ 1. Validasi body       → keranjang kosong / metode aneh / qty < 1 → 422
  ├─ 2. BEGIN               → satu transaksi DB untuk SELURUH checkout
  ├─ 3. PER ITEM (urut seperti di keranjang):
  │      SELECT id, price, stock ... FOR UPDATE   ← baris dikunci
  │      produk tidak ada        → ROLLBACK + 422
  │      stock < quantity        → ROLLBACK + 422 "stok ... kurang"
  │      UPDATE stock = stock - ?               ← pengurangan terkunci
  │      total += price × quantity              ← harga dari HASIL LOCK
  ├─ 4. cash: cash_received >= total ? → kembalian dihitung
  │      qris: cash_received & change_amount dipaksa 0
  ├─ 5. INSERT transactions   → nomor INV-YYYYMMDD-XXXX (bentrok? ulang ≤3×)
  ├─ 6. INSERT transaction_items (per baris, unit_price = snapshot)
  └─ 7. COMMIT                → semua baris terlihat bersamaan
         galat apa pun         → ROLLBACK: seolah-olah checkout tak pernah ada`,
      explain: [
        'Langkah 3 diulang per item dengan urutan yang sama seperti isi keranjang — urutan ini penting untuk <b>deadlock avoidance</b>: dua transaksi yang mengunci produk dalam urutan berbeda bisa saling menunggu selamanya.',
        'Cek stok (langkah 3) dilakukan SETELAH baris terkunci, bukan sebelumnya: antara "baca stok" dan "kurangi stok" tidak ada celah bagi kasir lain untuk menyelip.',
        'Semua kegagalan berujung ke satu tempat yang sama — <code>ROLLBACK</code> lewat <code>defer tx.Rollback()</code> — sehingga tidak ada cabang yang lupa membatalkan.',
        'Total tidak pernah datang dari body request; ia dihitung dari harga hasil lock (langkah 3) sehingga manipulasi total lewat curl mustahil.'
      ]
    },
    {
      type: 'text',
      html: '<h3>ACID dengan Bahasa Kasar</h3><p>Empat huruf itu sering dihafal tanpa dipahami. Mari terjemahkan langsung ke kode SimplePOS:</p><ol><li><b>Atomicity (Keutuhan)</b> — "semua atau tidak sama sekali". Struk berisi lima item berarti lima baris stok, satu baris struk, dan lima baris rincian masuk bersamaan. Satu gagal, semuanya kembali seperti semula — itulah tugas <code>COMMIT</code> vs <code>ROLLBACK</code>.</li><li><b>Consistency (Konsistensi)</b> — database berhenti di keadaan yang tetap sah: stok tidak pernah minus, total struk selalu sama dengan jumlah subtotalnya, foreign key tidak pernah menggantung.</li><li><b>Isolation (Isolasi)</b> — transaksi kasir A tidak melihat setengah jadi milik kasir B. Di InnoDB default-nya REPEATABLE READ; yang kita andalkan di sini justru penguncian baris: <code>FOR UPDATE</code> membuat kasir B <b>menunggu</b> sampai A selesai.</li><li><b>Durability (Ketahanan)</b> — begitu COMMIT dijawab, baris itu sudah tertulis ke disk. Mati listrik di tengah jalan tidak menghapus penjualan yang sudah terjadi.</li></ol>'
    },
    {
      type: 'example',
      title: 'Kode asli: Begin, defer Rollback, lock per item',
      lang: 'go',
      output: false,
      code: `// service/transaction.go — inti Checkout
tx, err := s.transactions.Begin(ctx)     // BEGIN (REPEATABLE READ)
if err != nil {
	return nil, err
}
// Rollback otomatis bila fungsi keluar sebelum COMMIT (galat,
// stok kurang, dst). Setelah COMMIT, pemanggilan kedua hanya
// mengembalikan sql.ErrTxDone dan aman diabaikan.
defer tx.Rollback()

var total float64
items := make([]model.TransactionItem, 0, len(in.Items))
for _, req := range in.Items {
	if req.Quantity < 1 {
		return nil, fmt.Errorf("%w: jumlah beli produk id %d minimal 1",
			apperr.ErrValidation, req.ProductID)
	}
	// SELECT ... FOR UPDATE mengunci baris produk sampai COMMIT/ROLLBACK:
	// kasir lain harus menunggu, sehingga stok terakhir tidak bisa
	// terjual dua kali (race condition).
	p, err := s.transactions.LockProduct(ctx, tx, req.ProductID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, fmt.Errorf("%w: produk id %d tidak ditemukan",
				apperr.ErrValidation, req.ProductID)
		}
		return nil, err
	}
	if p.Stock < req.Quantity {
		// Kekurangan stok → ROLLBACK lewat defer: pengurusan stok
		// baris-baris sebelumnya ikut dibatalkan, lalu balas 422.
		return nil, fmt.Errorf("%w: stok %s kurang (tersisa %d, diminta %d)",
			apperr.ErrValidation, p.Name, p.Stock, req.Quantity)
	}
	if err := s.transactions.DecrementStock(ctx, tx, p.ID, req.Quantity); err != nil {
		return nil, err
	}
	// Harga diambil dari HASIL LOCK (harga database saat ini),
	// bukan dari request — total tidak bisa dimanipulasi klien.
	subtotal := round2(p.Price * float64(req.Quantity))
	total = round2(total + subtotal)
	items = append(items, model.TransactionItem{
		ProductID: p.ID,
		Quantity:  req.Quantity,
		UnitPrice: p.Price, // snapshot harga jual saat ini
		Subtotal:  subtotal,
	})
}`,
      explain: [
        '<code>defer tx.Rollback()</code> adalah pengaman otomatis: setiap jalur keluar lebih dulu (stok kurang, produk hilang, metode bayar aneh) pasti melewatinya, sehingga tidak ada kode checkout yang "lupa membatalkan".',
        'Perhatikan urutannya — <b>lock dulu, cek kemudian</b>. Bila dibalik (cek stok tanpa lock), dua kasir bisa membaca stok 1 bersamaan, keduanya lolos cek, dan baris berkurang dua kali menjadi -1.',
        '<code>p.Price</code> pada langkah hitung berasal dari baris hasil <code>FOR UPDATE</code>, bukan dari body request — inilah bukti "total dihitung server" yang tidak hanya sekadar klaim di dokumentasi, sekaligus sumber snapshot <code>UnitPrice</code> tiap baris item.'
      ]
    },
    {
      type: 'example',
      title: 'Bata SQL-nya: FOR UPDATE, kurangi stok, insert',
      lang: 'go',
      output: false,
      code: `// repository/transaction.go — semua menerima *sql.Tx,
// sehingga benar-benar berada di dalam transaksi yang sama.

// LockProduct mengunci baris produk dengan SELECT ... FOR UPDATE.
// Penguncian dilepas otomatis saat COMMIT atau ROLLBACK.
func (r *mysqlTransactionRepository) LockProduct(ctx context.Context, tx *sql.Tx, id uint) (*model.Product, error) {
	row := tx.QueryRowContext(ctx,
		\`SELECT id, category_id, barcode, name, price, stock, image_url, created_at
		 FROM products WHERE id = ? FOR UPDATE\`, id)
	// ... Scan ke model.Product; sql.ErrNoRows → repository.ErrNotFound
}
// DecrementStock — pengecekan stok sudah dilakukan service SETELAH
// baris terkunci, jadi cukup kurangi langsung.
func (r *mysqlTransactionRepository) DecrementStock(ctx context.Context, tx *sql.Tx, id uint, qty int) error {
	if _, err := tx.ExecContext(ctx,
		\`UPDATE products SET stock = stock - ? WHERE id = ?\`, qty, id); err != nil {
		return fmt.Errorf("mengurangi stok: %w", err)
	}
	return nil
}`,
      explain: [
        'Kedua fungsi memakai objek <code>tx</code> yang sama — bukan <code>r.db</code>. Bila ada satu yang memakai koneksi biasa di luar transaksi, jaminan ACID langsung bubar tanpa terasa.',
        '<code>UPDATE stock = stock - ?</code> memakai aritmetika di sisi database, bukan "baca lalu tulis ulang": begitu baris terkunci, tidak ada pihak lain yang bisa menyelipkan angka di antaranya.',
        'Kegagalan pada item kedua berarti pengurangan item pertama ikut hilang — atomic membuat keranjang gantung mustahil tersimpan, dan <code>FOR UPDATE</code> melepas kunci sendiri tanpa perintah <code>UNLOCK</code> manual.'
      ]
    },
    {
      type: 'example',
      title: 'Dua kasir, satu stok terakhir: tanpa vs dengan FOR UPDATE',
      lang: 'text',
      output: false,
      code: `KONDISI: produk "Kopi Susu" stock = 1. Kasir A & B sama-sama menjual qty 1.
── TANPA FOR UPDATE (SELECT biasa) ─────────────────────────────
  detik 1   A: SELECT stock → 1   (lolos, 1 >= 1)
  detik 1   B: SELECT stock → 1   (lolos, 1 >= 1)   ← belum tahu A sudah baca
  detik 2   A: UPDATE stock = 1-1 = 0
  detik 2   B: UPDATE stock = 0-1 = -1               ← STOK MINUS
  detik 3   COMMIT keduanya                            ← kerusakan tersimpan
── DENGAN SELECT ... FOR UPDATE ────────────────────────────────
  detik 1   A: SELECT ... FOR UPDATE → kunci baris, baca 1
  detik 1   B: SELECT ... FOR UPDATE → MENUNGGU (baris terkunci A)
  detik 2   A: 1 >= 1 → UPDATE stock = 0 → COMMIT → kunci lepas
  detik 2   B: terbangun, baca 0 (nilai TERBARU)
  detik 3   B: 0 < 1 → ROLLBACK + 422 "stok kurang" ← ditolak dengan benar
Hasil: tanpa lock toko menjual barang yang tidak ada; dengan lock
hanya satu pembayaran yang tercatat, yang satunya ditolak jujur.`,
      explain: [
        'Perbedaan intinya bukan kecepatan, melainkan siapa yang menang: tanpa lock, keduanya menang dan database kalah; dengan lock, hanya A yang menang dan B menerima penjelasan yang benar.',
        'B pada detik 2 membaca nilai yang sudah diperbarui A — inilah yang disebut "baca setelah terkunci": bukan data basi dari sebelum A menyentuh.',
        'Penolakan B berupa 422 dengan pesan <code>stok ... kurang (tersisa 0, diminta 1)</code> — kasir langsung tahu apa yang harus dikatakan ke pelanggan, bukan sekadar "terjadi kesalahan".',
        'Tanpa penguncian, kasus minus ini baru ketahuan saat stok fisik dan stok sistem tidak cocok — biasanya sudah berbulan-bulan dan membutuhkan stock opname.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Bayar Tunai, Bayar QRIS, dan Nomor Struk</h3><p>Setelah seluruh item aman, server menyelesaikan urusan pembayaran. Untuk <code>cash</code>, uang yang diterima wajib menutup total; untuk <code>qris</code> tidak ada uang fisik yang berpindah, sehingga <code>cash_received</code> dan <code>change_amount</code> dipaksa 0. Baru setelah itu struk diberi nomor <code>INV-YYYYMMDD-XXXX</code> — empat karakter acak dari <code>crypto/rand</code> yang dijaga <code>UNIQUE</code> di database.</p>'
    },
    {
      type: 'example',
      title: 'Pembayaran & nomor invoice dengan percobaan ulang',
      lang: 'go',
      output: false,
      code: `// Pembayaran tunai wajib menutup total; QRIS dianggap lunas
// sehingga cash_received & change_amount dipaksa 0.
txResult := &model.Transaction{
	UserID:        userID,
	TotalAmount:   total,
	PaymentMethod: in.PaymentMethod,
}
if in.PaymentMethod == model.PaymentCash {
	if in.CashReceived < total {
		return nil, fmt.Errorf("%w: uang diterima (%.0f) kurang dari total (%.0f)",
			apperr.ErrValidation, in.CashReceived, total)
	}
	txResult.CashReceived = round2(in.CashReceived)
	txResult.ChangeAmount = round2(in.CashReceived - total)
}
// Nomor invoice diulang sampai berhasil (maks 3 percobaan) bila
// bentrok dengan nomor hari ini — UNIQUE constraint tetap penjaga
// terakhir, dan kegagalan duplikat hanya membatalkan statement,
// bukan seluruh transaksi, jadi aman dicoba ulang di tx yang sama.
for attempt := 0; attempt < 3; attempt++ {
	txResult.InvoiceNumber = generateInvoice(time.Now())
	err = s.transactions.Insert(ctx, tx, txResult)
	if err == nil {
		break
	}
	if !errors.Is(err, repository.ErrDuplicate) || attempt == 2 {
		return nil, err
	}
}
for i := range items {
	items[i].TransactionID = txResult.ID
}
if err := s.transactions.InsertItems(ctx, tx, items); err != nil {
	return nil, err
}
if err := tx.Commit(); err != nil {
	return nil, fmt.Errorf("menutup transaksi: %w", err)
}
// Ambil ulang: created_at & id yang asli ikut terbawa ke struk.
return s.transactions.FindByID(ctx, txResult.ID)`,
      explain: [
        'Pengecekan <code>in.CashReceived &lt; total</code> baru bisa dilakukan SETELAH seluruh item dihitung — total baru diketahui di akhir loop, jadi validasi uang pun menunggu.',
        'Bentrok nomor invoice (galat duplikat 1062) ditangani sebagai <b>jalur normal</b> dengan maksimal 3 percobaan; kegagalan duplikat hanya membatalkan satu INSERT, bukan seluruh transaksi — karena itu retry aman dilakukan di tx yang sama.',
        'Nomor dihasilkan dari <code>crypto/rand</code> (36⁴ ≈ 1,7 juta kombinasi) dengan tanggal di tengah: urut terbaca manusia sekaligus unik per hari, dan <code>UNIQUE</code> tetap menjadi penjaga terakhir.',
        'Setelah COMMIT kode <b>membaca ulang</b> transaksi: <code>created_at</code> dan <code>id</code> yang asli ikut terbawa, sehingga data struk identik dengan yang tersimpan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Riwayat: Kasir Melihat Miliknya, Admin Melihat Semua</h3><p>Endpoint daftar <code>GET /api/v1/transactions</code> melayani dua peran dengan satu kode. Penyaringannya terjadi di <b>handler</b> — lapisan yang tahu peran pengguna dari klaim JWT. Kasir menerima filter <code>UserID</code> miliknya; admin membiarkan <code>UserID = 0</code> yang berarti tanpa penyaringan. Pada detail (<code>GET /transactions/:id</code>) transaksi orang lain dijawab <b>404, bukan 403</b>: kode 403 membocorkan bahwa id itu memang ada, sehingga bisa dipakai untuk menebak-nebak.</p>'
    },
    {
      type: 'example',
      title: 'Handler: peran menentukan filter, bukan query-nya',
      lang: 'go',
      output: false,
      code: `// handler/transaction.go — List
claims := middleware.Claims(c)
filter := service.TransactionListFilter{
	Start: dateRange.Start,
	End:   dateRange.End,
	Page:  q.Page,
	Limit: q.Limit,
}
if claims != nil && claims.Role == model.RoleCashier {
	filter.UserID = claims.UserID() // 0 (admin) = tanpa penyaringan
}
page, err := h.transactions.List(c.Request.Context(), filter)

// Get — milik orang lain dijawab 404, bukan 403
if claims != nil && claims.Role == model.RoleCashier && tx.UserID != claims.UserID() {
	response.Error(c, 404, "transaksi tidak ditemukan")
	return
}`,
      explain: [
        'Satu jalur kode untuk dua peran: cabang <code>RoleCashier</code> hanya mengisi <code>filter.UserID</code> — repository menerjemahkannya menjadi kondisi <code>t.user_id = ?</code>, dan admin melewatinya tanpa filter.',
        'Kebijakan 404-vs-403 pada detail adalah praktik keamanan standar: respons 403 ("ada tapi dilarang") mengonfirmasi keberadaan data kepada pihak yang tidak berhak.',
        'Filter diterapkan di handler, bukan di service atau repository: hanya handler yang membaca klaim JWT — lapisan yang menangani HTTP tahu soal peran, lapisan bawah tetap netral.',
        'Catat juga kolom komposit <code>idx_trx_user_created (user_id, created_at)</code> dari bab 3: filter kasir + urutan tanggal dilayani index yang sama tanpa menyusun ulang.'
      ]
    },
    {
      type: 'example',
      title: 'Menguji checkout dengan curl: sukses, stok kurang, bukti stok',
      lang: 'bash',
      output: false,
      code: `# 0) Login sebagai kasir — token dipakai di seluruh permintaan
TOKEN=$(curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' \\
  -d '{"username":"kasir","password":"kasir123"}' \\
  | sed -E 's/.*"token":"([^"]+)".*/\\1/')
# Stok SEBELUM — catat dulu angkanya
podman exec mariadb mariadb -uroot -proot-local simplepos \\
  -e "SELECT id,name,stock FROM products WHERE id=1;"
# 1) Checkout sukses: 2 unit produk id 1, bayar tunai 200.000
curl -si -X POST localhost:8081/api/v1/transactions \\
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \\
  -d '{"payment_method":"cash","cash_received":200000,"items":[{"product_id":1,"quantity":2}]}'
# → 201 Created + {"transaction":{...,"items":[...]}} untuk struk
# 2) Stok SELEPAS — berkurang tepat 2 (bukan dihitung di frontend)
podman exec mariadb mariadb -uroot -proot-local simplepos \\
  -e "SELECT id,name,stock FROM products WHERE id=1;"
# 3) Stok kurang: minta 99.999 unit → 422, stok TIDAK berubah
curl -si -X POST localhost:8081/api/v1/transactions \\
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \\
  -d '{"payment_method":"cash","cash_received":100000,"items":[{"product_id":1,"quantity":99999}]}'
# → 422 {"success":false,"message":"... stok ... kurang (tersisa N, diminta 99999)"}`,
      explain: [
        'Langkah 1 dan 2 membuktikan atomicity dari sisi pengguna: stok berkurang tepat sebanyak yang terjual — yang dibaca adalah kolom di database, bukan angka yang ditampilkan frontend.',
        'Uji 3 adalah inti bab ini: permintaan melebihi sisa stok ditolak 422 dan stoknya tidak ikut tersentuh — bila ROLLBACK gagal, pengurangan item pertama akan meninggalkan bekas.',
        'Simpan rangkaian ini sebagai skenario regresi: setelah mengubah logika checkout, jalankan ulang ketiga langkah ini beserta pembanding sebelum-sesudah pada langkah 2.'
      ]
    },
    {
      type: 'tip',
      title: 'Membaca Posisi Galat dari Pesan Saja',
      text: 'Pesan <code>stok Kopi Susu kurang (tersisa 0, diminta 1)</code> sudah membawa semua yang dibutuhkan kasir: nama barang, sisa, dan permintaan. Saat menulis pesan galat validasi, selalu ikuti pola <b>"apa yang salah + nilai nyatanya"</b> — galat seperti "permintaan tidak valid" memaksa pengguna menebak, sementara galat yang menyebut angka langsung menuntun ke perbaikan.'
    },
    {
      type: 'warn',
      title: 'Cek Stok Tanpa FOR UPDATE Adalah Kode yang Lolos Uji',
      text: 'Versi checkout tanpa <code>FOR UPDATE</code> akan <b>lulus semua uji manual</b>: satu kasir, satu transaksi, stok berkurang sempurna. Kerusakannya baru muncul saat dua transaksi tumpang tindih — persis beban yang tidak pernah terjadi di laptop pengembang. Bila kamu memindahkan pola ini ke proyek lain, pastikan setiap baca-lalu-tulis pada baris yang diperebutkan (stok, saldo, kuota) berada di dalam <code>FOR UPDATE</code> — dan jangan pernah mempercayai "paling tidak stoknya nol" sebagai pengganti constraint.'
    },
    {
      type: 'vocab',
      items: [
        ['ACID', 'Empat jaminan database transaksional: Atomicity (semua atau tidak sama), Consistency (keadaan tetap sah), Isolation (transaksi tidak saling mengintip), Durability (hasil COMMIT bertahan)'],
        ['Race condition', 'Kerusakan akibat dua proses membaca data bersamaan lalu menulis tanpa koordinasi — di SimplePOS berujung stok minus'],
        ['SELECT ... FOR UPDATE', 'SELECT yang mengunci baris hasilnya sampai COMMIT/ROLLBACK; kasir lain yang menyentuh baris sama harus menunggu'],
        ['BEGIN / COMMIT / ROLLBACK', 'Perintah batas transaksi: memulai, menetapkan, atau membatalkan seluruh perubahan sebagai satu kesatuan'],
        ['REPEATABLE READ', 'Default isolasi InnoDB: satu transaksi melihat salinan data yang konsisten sepanjang berjalan'],
        ['Snapshot harga', 'Penyalinan harga yang berlaku saat jual ke transaction_items.unit_price — struk lama tidak ikut berubah saat harga naik'],
        ['Nomor invoice harian', 'Format INV-YYYYMMDD-XXXX dihasilkan crypto/rand dan dijaga UNIQUE — bentrok ditangani retry maksimal 3 kali'],
        ['422 Unprocessable Entity', 'Kode status untuk permintaan yang terbaca tetapi ditolak aturan bisnis: stok kurang, uang kurang, metode tak dikenal']
      ]
    }
  ],
  recap: [
    'Checkout SimplePOS berjalan dalam satu transaksi database: BEGIN → per item SELECT ... FOR UPDATE → cek stok → UPDATE stock → INSERT transactions & transaction_items → COMMIT; kegagalan apa pun berujung ROLLBACK lewat defer.',
    'Tanpa FOR UPDATE, dua kasir membaca stok yang sama dan sama-sama menjualnya sehingga stok bisa minus; dengan FOR UPDATE kasir kedua menunggu lalu menerima 422 "stok kurang" yang jujur.',
    'Total dihitung server dari harga hasil lock, dan unit_price disimpan sebagai snapshot — permintaan dengan total palsu atau harga manipulatif tidak pernah bisa diterima.',
    'Pembayaran qris memaksa cash_received dan change_amount ke 0; nomor INV-YYYYMMDD-XXXX diulang maksimal 3 kali saat bentrok UNIQUE, lalu COMMIT disusul pembacaan ulang untuk struk.',
    'Riwayat menyaring di handler: kasir hanya melihat miliknya (UserID diisi), admin tanpa filter; detail milik orang lain dijawab 404 agar id tidak bisa ditebak.'
  ]
});
