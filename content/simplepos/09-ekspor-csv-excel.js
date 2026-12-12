/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 9: Ekspor CSV & Excel
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-ekspor',
  title: 'Ekspor CSV & Excel',
  chapter: 'Laporan',
  duration: '13 menit',
  intro: [
    'Grafik di dashboard berguna untuk melihat tren, tetapi pemilik toko tetap meminta <b>berkas</b>: satu CSV untuk diimpor ke aplikasi akuntansi, satu XLSX untuk dibuka dan disunting di Excel. Bab ini menutup trilogi laporan SimplePOS dengan <code>GET /api/v1/reports/export</code> — endpoint yang aneh di antara sisanya karena balasannya <b>bukan JSON</b>, melainkan berkas unduhan.',
    'Tiga hal teknis akan kita bedah: mengapa CSV Go memerlukan <b>BOM UTF-8</b> agar Excel tidak mengacak nama produk, mengapa format .xlsx tidak bisa ditulis "sederhana" sehingga membutuhkan pustaka excelize, dan bagaimana sepasang header HTTP membuat browser mengunduh alih-alih menampilkan.',
    'Di akhir bab kamu akan mengunduh kedua format lewat <code>curl -OJ</code>, memeriksa header-nya dengan <code>curl -I</code>, dan melihat isi kolomnya langsung dari terminal.'
  ],
  objectives: [
    'Menjelaskan kontrak endpoint ekspor: parameter format, rentang tanggal, dan tujuh kolom hasil',
    'Menulis pembacaan CSV dengan encoding/csv di atas buffered writer beserta alasannya',
    'Menjelaskan peran BOM UTF-8 EF BB BF dan akibatnya bila tidak ditulis',
    'Menjelaskan mengapa .xlsx membutuhkan excelize dan bagaimana header unduhan dipasang',
    'Menguji unduhan CSV dan XLSX dengan curl -OJ serta memverifikasi header lewat curl -I'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Endpoint yang Balasannya Bukan JSON</h3><p>Seluruh endpoint SimplePOS sejauh ini membalas envelope <code>{success, data, message}</code>. Endpoint ekspor berbeda: ia tetap memvalidasi query seperti biasa, tetapi begitu baris laporan siap, ia mengirim <b>isi berkasnya langsung</b> — <code>c.Data()</code> dengan tipe konten yang tepat. Itulah sebabnya handler-nya menangani hal khas HTTP: memilih format, menamai berkas, dan menyetel header unduhan.</p>'
    },
    {
      type: 'example',
      title: 'Kontrak GET /reports/export',
      lang: 'text',
      output: false,
      code: `GET /api/v1/reports/export?format=csv&start_date=2026-12-01&end_date=2026-12-07&payment_method=cash
Akses : admin (RequireRole) — sama seperti summary & charts
format : "csv" | "xlsx"   kosong → default "csv"   selain itu → 422
payment_method : "cash" | "qris" | kosong (tanpa filter)

Kolom (urutan tetap, sama di kedua format):
  invoice_number, created_at, cashier, payment_method,
  total_items, total_amount, items_detail

Contoh satu baris:
  INV-20261207-A7K2, 2026-12-07 10:31:05, Kasir Pagi, cash,
  3, 87000, "Kopi Susu x2; Roti Bakar x1"`,
      explain: [
        '<code>items_detail</code> adalah kolom gabungan berisi <code>"Kopi Susu x2; Roti Bakar x1"</code> — satu transaksi cukup satu baris di Excel, bukan beberapa baris rincian yang harus dijumlahkan manual.',
        '<code>total_items</code> dihitung di service dengan menjumlahkan <code>quantity</code> tiap item, bukan diambil dari kolom mana pun — karena tabel transaksi tidak menyimpan angka itu.',
        'Nama berkas ikut disusun dari rentang tanggal (<code>laporan-2026-12-01-2026-12-07.csv</code>), sehingga tiga unduhan di folder Unduhan langsung teridentifikasi tanpa dibuka.',
        'Parameter <code>payment_method</code> bersifat opsional; bila diisi, service memvalidasinya dulu agar nilai asing tidak diteruskan sebagai parameter query.'
      ]
    },
    {
      type: 'text',
      html: '<h3>encoding/csv di Atas Buffered Writer</h3><p>CSV adalah format paling sederhana yang dimiliki Go: baris dipisah koma, nilai mengandung koma/kutip/garis baris harus dibungkus kutip ganda — aturan itu sudah diimplementasikan pustaka bawaan <code>encoding/csv</code>. Yang perlu kita pikirkan adalah <b>ke mana</b> baris ditulis: langsung ke <code>bytes.Buffer</code>, atau melalui lapisan <code>bufio</code>?</p><p>Jawabannya melalui <code>bufio</code>: setiap pemanggilan <code>Write</code> ke <code>bufio.Writer</code> disimpan dulu di memori dan di-flush sekali di akhir — bukan ratusan kali. Untuk laporan berisi ribuan baris, selisihnya nyata.</p>'
    },
    {
      type: 'example',
      title: 'GenerateCSV: BOM dulu, lalu header, lalu baris',
      lang: 'go',
      output: false,
      code: `// pkg/export.go — ExportHeader adalah judul kolom kedua format ekspor.
var ExportHeader = []string{
	"invoice_number", "created_at", "cashier", "payment_method",
	"total_items", "total_amount", "items_detail",
}

func GenerateCSV(rows []ExportRow) ([]byte, error) {
	var buf bytes.Buffer
	buf.Write([]byte("\\xEF\\xBB\\xBF"))

	// csv.Writer sudah punya buffer internal; bufio dipakai agar
	// flush ke bytes.Buffer terjadi sekali di akhir (lebih efisien).
	w := bufio.NewWriter(&buf)
	cw := csv.NewWriter(w)

	if err := cw.Write(ExportHeader); err != nil {
		return nil, err
	}
	for _, r := range rows {
		if err := cw.Write(r.values()); err != nil {
			return nil, err
		}
	}
	cw.Flush()
	if err := cw.Error(); err != nil {
		return nil, err
	}
	if err := w.Flush(); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}`,
      explain: [
        'BOM ditulis <b>sebelum</b> header — tiga byte pertama berkas menentukan cara pembaca memperlakukan sisanya; diletakkan sesudahnya justru membuat baris pertama (header) ikut terbaca sebagai bagian dari penanda.',
        'Dua kali flush karena ada dua lapisan: <code>cw.Flush()</code> mengosongkan buffer encoder CSV ke <code>bufio</code>, <code>w.Flush()</code> mengosongkan <code>bufio</code> ke <code>bytes.Buffer</code>. Urutan ini wajib — tanpa flush kedua, akhir berkas bisa terpotong diam-diam.',
        '<code>cw.Error()</code> diperiksa setelah flush: galat tulis (misal memori habis) baru muncul pada flush, bukan pada <code>Write</code> — melewatinya berarti mengirim berkas parsal yang tampak berhasil.',
        'Seluruh fungsi tidak menulis berkas ke disk: hasilnya <code>[]byte</code> di memori, dan handler yang mengirimnya lewat HTTP. Tidak ada file sementara yang harus dibersihkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>BOM: Tiga Byte yang Menentukan Nasib Nama Produk</h3><p>Tanpa penanda, Excel (terutama versi Windows) membaca berkas CSV sebagai ANSI/Latin-1. Karakter seperti <code>é</code>, <code>ñ</code>, atau tanda kutip Indonesia pada nama produk dan nama kasir lalu berubah menjadi rangkaian karakter acak. Penanda itu bernama <b>BOM</b> (Byte Order Mark): urutan <code>EF BB BF</code>, yaitu karakter U+FEFF dalam UTF-8.</p><p>Menulisnya cukup tiga byte di posisi pertama berkas. Anehnya, <code>encoding/csv</code> tidak melakukannya sendiri — itulah tugas <code>buf.Write([]byte("\\xEF\\xBB\\xBF"))</code> di baris pertama fungsi.</p>'
    },
    {
      type: 'text',
      html: '<h3>XLSX: Arsip ZIP Berisi XML</h3><p>Format .xlsx bukan "CSV yang dirapikan" — ia adalah <b>arsip ZIP</b> berisi berkas-berkas XML (workbook, worksheet, shared strings, styles) dengan struktur yang ditetapkan standar OOXML. Menghasilkannya berarti membuat entri ZIP yang benar, menulis XML yang valid, dan mengelola referensi sel antar berkas — pekerjaan yang salah sedikit saja membuat Excel menolak membuka berkas dengan pesan "file corrupt". Karena itulah SimplePOS memakai pustaka <b>excelize</b>: menulis XLSX manual dari nol adalah pekerjaan berminggu-minggu tanpa nilai tambah.</p>'
    },
    {
      type: 'example',
      title: 'GenerateXLSX: sheet, style tebal, dan lebar kolom',
      lang: 'go',
      output: false,
      code: `func GenerateXLSX(rows []ExportRow) ([]byte, error) {
	f := excelize.NewFile()
	defer f.Close()

	// Sheet1 adalah nama bawaan file baru; diganti "Laporan" agar
	// isinya langsung jelas saat dibuka pengguna.
	const sheet = "Laporan"
	f.SetSheetName(f.GetSheetName(0), sheet)

	// Header diberi tebal agar terlihat jelas saat dibuka.
	style, err := f.NewStyle(&excelize.Style{Font: &excelize.Font{Bold: true}})
	if err != nil {
		return nil, err
	}
	for col, h := range ExportHeader {
		cell, _ := excelize.CoordinatesToCellName(col+1, 1)
		if err := f.SetCellValue(sheet, cell, h); err != nil {
			return nil, err
		}
	}
	if err := f.SetCellStyle(sheet, "A1", "G1", style); err != nil {
		return nil, err
	}

	for i, r := range rows {
		values := []any{
			r.InvoiceNumber,
			r.CreatedAt.Format(timeLayout), // string, bukan serial tanggal Excel
			r.Cashier,
			r.PaymentMethod,
			r.TotalItems,
			r.TotalAmount,
			r.ItemsDetail,
		}
		for col, v := range values {
			cell, _ := excelize.CoordinatesToCellName(col+1, i+2)
			if err := f.SetCellValue(sheet, cell, v); err != nil {
				return nil, err
			}
		}
	}
	// Lebar kolom wajar agar tidak perlu digeser manual pengguna.
	if err := f.SetColWidth(sheet, "A", "G", 22); err != nil {
		return nil, err
	}
	buf, err := f.WriteToBuffer()
	if err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}`,
      explain: [
        'Kedua fungsi menerima <b>baris yang sama</b> (<code>ExportRow</code>) dan hanya berbeda wadah — format kolom CSV dan XLSX dijamin identik tanpa harus menjaga dua tempat secara terpisah.',
        'Waktu ditulis sebagai string <code>"2006-01-02 15:04:05"</code>, bukan serial tanggal Excel: serial Excel rentan terhadap perbedaan zona waktu dan sistem kalender, sedangkan string tampil persis seperti yang ditulis.',
        'Sheet diganti nama menjadi "Laporan" dan header diberi bold — dua sentuhan kecil yang menentukan apakah berkas terasa "hasil ekspor" atau "data mentah".',
        '<code>WriteToBuffer</code> menuangkan seluruh arsip ZIP ke memori lalu dikembalikan sebagai <code>[]byte</code> — sama seperti CSV, tanpa berkas sementara di disk.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Header yang Memicu Dialog Unduh</h3><p>Browser memutuskan "tampilkan" atau "unduh" berdasarkan dua header. <code>Content-Disposition: attachment; filename="..."</code> menyatakan berkas ini untuk diunduh beserta nama filenya; <code>Content-Type</code> memberi tahu isi berkasnya — <code>text/csv; charset=utf-8</code> untuk CSV dan <code>application/vnd.openxmlformats-officedocument.spreadsheetml.sheet</code> untuk XLSX. Tanpa keduanya, klik tombol unduh bisa berakhir dengan tab browser penuh teks koma.</p>'
    },
    {
      type: 'example',
      title: 'Handler Export: pilih format, setel header, kirim data',
      lang: 'go',
      output: false,
      code: `format := strings.ToLower(strings.TrimSpace(q.Format))
if format == "" {
	format = "csv" // default supaya link unduh tanpa parameter tetap berfungsi
}
if format != "csv" && format != "xlsx" {
	response.Error(c, http.StatusUnprocessableEntity,
		"permintaan tidak valid: format harus csv atau xlsx")
	return
}

rows, err := h.reports.ExportRows(c.Request.Context(), dateRange, q.PaymentMethod)
if err != nil {
	response.RespondError(c, err)
	return
}

var (
	data        []byte
	contentType string
)
if format == "xlsx" {
	data, err = pkg.GenerateXLSX(rows)
	contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
} else {
	data, err = pkg.GenerateCSV(rows)
	contentType = "text/csv; charset=utf-8"
}

// Nama file memuat rentang tanggal agar pengguna tahu isi unduhan
// tanpa perlu membukanya — memakai tanggal inklusif (hari terakhir).
filename := fmt.Sprintf("laporan-%s-%s.%s",
	dateRange.Start.Format("2006-01-02"),
	dateRange.EndInclusive().Format("2006-01-02"),
	format,
)
c.Header("Content-Disposition", fmt.Sprintf(\`attachment; filename="%s"\`, filename))
// Content-Type juga di-set manual agar charset CSV ikut terkirim
c.Data(http.StatusOK, contentType, data)`,
      explain: [
        'Validasi <code>format</code> berjalan <b>sebelum</b> query dieksekusi: format rusak berhenti sebagai 422 tanpa membuang waktu mengambil baris laporan yang tidak akan dipakai siapa pun.',
        'Nama berkas memakai <code>EndInclusive()</code> (end dikurangi satu hari) karena <code>End</code> disimpan eksklusif — tanpa koreksi itu, nama berkas akan menyebut tanggal satu hari setelah hari terakhir data.',
        '<code>charset=utf-8</code> ikut ditulis pada Content-Type CSV: tanpanya sebagian klien menganggap CSV sebagai ANSI, dan nama kasir beraksen kembali berantakan meski BOM sudah benar.',
        'Respons ini <b>tidak</b> memakai envelope JSON — isinya memang berkas. Kesalahan yang terjadi sebelum pengiriman tetap memakai envelope biasa, sehingga klien dapat membaca pesan galatnya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Buffer vs Streaming dan Batas Jumlah Baris</h3><p>Kedua generator menghasilkan <code>[]byte</code> <b>seluruhnya di memori</b> sebelum satu byte pun terkirim — pendekatan <i>buffer</i>. Lawannya adalah <i>streaming</i>: menulis baris langsung ke koneksi HTTP selama query berjalan, sehingga memori tetap kecil berapa pun jumlah barisnya.</p><p>Untuk skala toko (ratusan hingga beberapa ribu transaksi per rentang) pendekatan buffer jauh lebih sederhana dan aman. Namun ia punya batas: seluruh isi berkas harus muat di RAM, dan klien baru menerima byte pertama setelah semuanya selesai. Bila suatu saat ekspor mencakup jutaan baris, saat itulah streaming — atau setidaknya <b>membatasi rentang tanggal</b> — menjadi pilihan yang benar.</p>'
    },
    {
      type: 'example',
      title: 'Menguji unduhan: -OJ, -I, dan isi berkasnya',
      lang: 'bash',
      output: false,
      code: `ADMIN=$(curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' -d '{"username":"admin","password":"admin123"}' \\
  | sed -E 's/.*"token":"([^"]+)".*/\\1/')

# 1) Inspeksi HEADER saja (-I) — bukti ini berkas unduhan, bukan JSON
curl -sI "localhost:8081/api/v1/reports/export?format=csv&start_date=2026-12-01&end_date=2026-12-07" \\
  -H "Authorization: Bearer $ADMIN"
# → HTTP/1.1 200 OK
#   Content-Disposition: attachment; filename="laporan-2026-12-01-2026-12-07.csv"
#   Content-Type: text/csv; charset=utf-8

# 2) Unduh CSV dengan nama dari header (-OJ = -O -J)
curl -OJ "localhost:8081/api/v1/reports/export?format=csv" -H "Authorization: Bearer $ADMIN"
ls -l laporan-*.csv
# Tiga byte pertama = BOM (ef bb bf)
head -c 3 laporan-*.csv | xxd
# Isi: header lalu baris data, kolom dipisah koma
head -2 laporan-*.csv

# 3) Unduh XLSX — pastikan benar-benar arsip ZIP (PK di depan)
curl -OJ "localhost:8081/api/v1/reports/export?format=xlsx" -H "Authorization: Bearer $ADMIN"
file laporan-*.xlsx          # → Microsoft Excel 2007+ (atau Zip archive)
unzip -l laporan-*.xlsx | head -5   # workbook.xml, worksheet, sharedStrings...

# 4) Format rusak → 422 sebelum query
curl -si "localhost:8081/api/v1/reports/export?format=pdf" -H "Authorization: Bearer $ADMIN"

# 5) Token kasir → 403 (ekspor juga khusus admin)
KASIR=$(curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' -d '{"username":"kasir","password":"kasir123"}' \\
  | sed -E 's/.*"token":"([^"]+)".*/\\1/')
curl -si "localhost:8081/api/v1/reports/export" -H "Authorization: Bearer $KASIR"`,
      explain: [
        '<code>curl -OJ</code> menggabungkan dua perilaku: <code>-O</code> menulis ke berkas (bukan layar) dan <code>-J</code> memakai nama dari header Content-Disposition — unduhan terminal mendapat nama file persis seperti di browser.',
        '<code>head -c 3 | xxd</code> menampilkan <code>ef bb bf</code>: bukti langsung bahwa BOM tertulis. Bila tiga byte itu hilang, Excel versi Windows akan mengacak nama produk beraksen.',
        '<code>unzip -l</code> membuktikan klaim "XLSX = ZIP": daftar isinya berisi <code>workbook.xml</code> dan sheet — struktur yang persis dibangun excelize, dan yang membuatnya mustahil ditulis sebagai teks biasa.',
        'Uji 4 dan 5 menegaskan dua lapis pertahanan yang sama seperti endpoint laporan lain: validasi parameter (422) dan penjaga peran (403) — berkas tidak pernah terkirim untuk permintaan yang salah.'
      ]
    },
    {
      type: 'tip',
      title: 'BOM Bukanlah "Sampah" yang Harus Dibuang',
      text: 'Saat mengolah CSV hasil unduhan di tool lain (bash, Python, database), BOM kadang terbaca sebagai <code>ï»¿</code> di depan kolom pertama dan dianggap kotor. Jangan menyembunyikan masalahnya dengan membuang BOM secara membabi buta — pahami dua sisi: <b>untuk Excel</b>, BOM wajib; <b>untuk mesin</b>, parser modern (Python <code>utf-8-sig</code>, Go <code>csv</code> dengan <code>unicode.UTF8BOM</code>) sudah mengenalinya. Pilih alat yang tahu cara membacanya, bukan menghapus penanda yang menyelamatkan tampilan manusia.'
    },
    {
      type: 'warn',
      title: 'Jangan Kirim Envelope JSON di Tengah Berkas',
      text: 'Kesalahan klasik ekspor: galat terjadi di tengah proses, lalu handler menulis <code>{"success":false,...}</code> — dan klien menerima berkas CSV yang isinya JSON. Karena seluruh isi berkas dibangun di memori <b>sebelum</b> <code>c.Data()</code> dipanggil, pola ini aman: bila generator gagal, envelope galat dikirim sebagai respons penuh, tidak pernah bercampur dengan baris CSV. Pertahankan urutan itu — validasi → siapkan seluruh data → kirim header → tulis isi — bila kamu menambah format ekspor baru.'
    },
    {
      type: 'vocab',
      items: [
        ['CSV', 'Comma-Separated Values: teks berbaris dengan nilai dipisang koma; di Go ditulis encoding/csv yang mengutip nilai berpengandar koma otomatis'],
        ['BOM UTF-8', 'Penanda tiga byte EF BB BF di awal berkas; tanpanya Excel membaca CSV sebagai ANSI sehingga karakter non-ASCII berantakan'],
        ['XLSX', 'Format Excel modern: arsip ZIP berisi XML (workbook, worksheet, shared strings) — karena itu mustahil ditulis sebagai teks polos'],
        ['excelize', 'Pustaka Go untuk membuat/membaca .xlsx; menangani struktur ZIP dan XML OOXML beserta style sel'],
        ['Buffered writer', 'Lapisan bufio yang menampung tulisan di memori lalu meng-flush sekali di akhir — mengurangi jumlah operasi tulis ke bawahnya'],
        ['Content-Disposition', 'Header HTTP penanda unduhan; nilai attachment; filename="..." memaksa browser menyimpan berkas beserta namanya'],
        ['Content-Type', 'Header yang menyatakan jenis isi — text/csv; charset=utf-8 atau tipe khas XLSX; tanpanya klien menebak-nebak isi'],
        ['Streaming vs buffer', 'Dua strategi pengiriman: seluruh isi disiapkan dulu (buffer, sederhana tapi makan RAM) atau dikirim baris demi baris (streaming, hemat RAM tapi lebih rumit)']
      ]
    }
  ],
  recap: [
    'GET /reports/export menerima format=csv|xlsx, rentang tanggal, dan payment_method opsional; format kosong default csv, selain csv/xlsx ditolak 422 sebelum query berjalan.',
    'CSV ditulis dengan encoding/csv di atas bufio: flush dua lapis di akhir, dan tiga byte pertama berkas adalah BOM EF BB BF agar Excel membaca UTF-8 dengan benar.',
    'XLSX adalah arsip ZIP berisi XML sehingga membutuhkan excelize; kedua generator memakai baris ExportRow yang sama sehingga kolom kedua format selalu identik.',
    'Header Content-Disposition attachment + Content-Type yang tepat membuat browser mengunduh dengan nama laporan-YYYY-MM-DD-YYYY-MM-DD.format, bukan menampilkan isinya.',
    'Seluruh isi dibangun di memori sebelum dikirim: galat gagal mengirim envelope JSON penuh, tidak pernah bercampur dengan baris CSV — dan batasnya adalah seluruh baris harus muat di RAM.'
  ]
});
