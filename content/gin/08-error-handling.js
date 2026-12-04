/* ============================================================
   Pelajaran Gin — 08: Error Handling & Response
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-error-handling',
  title: 'Error Handling & Response',
  chapter: 'Arsitektur',
  duration: '13 menit',
  intro: [
    'API yang enak dipakai punya satu bentuk response yang konsisten — sukses maupun gagal. Kalau tiap handler menulis JSON sendiri-sendiri, klien harus menebak: kadang pakai <code>data</code>, kadang <code>result</code>, kadang error hanya teks polos.',
    'Pelajaran ini membangun <b>response envelope</b> seragam (<code>success</code>, <code>message</code>, <code>data</code>, <code>meta</code>, <code>errors</code>), pemetaan error domain → HTTP status di satu tempat, penanganan panic, serta pola <code>errors.Is</code>/<code>As</code> yang rapi.'
  ],
  objectives: [
    'Membentuk response envelope yang konsisten',
    'Memetakan jenis error ke HTTP status code',
    'Menangani panic dengan middleware Recovery kustom',
    'Memakai <code>errors.Is</code> dan <code>errors.As</code>',
    'Mengirim error validasi per field',
    'Menjaga pesan error aman untuk klien'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Kenapa satu bentuk response?</h3><p>Klien (web/mobile/SDK) menulis kode untuk membaca response-mu. Bentuk yang berubah-ubah memaksa mereka menulis banyak cabang penanganan. Dengan envelope seragam, klien cukup memeriksa <code>success</code> sekali:</p>'
    },
    {
      type: 'example',
      title: 'Bentuk response standar sample project',
      lang: 'json',
      output: true,
      code: `{
  "success": true,
  "message": "produk berhasil dibuat",
  "data": { "id": 42, "name": "Laptop", "price": 10000000 },
  "meta": { "page": 1, "limit": 10, "total": 37 }
}`,
      explain: [
        '<code>success</code> — penanda utama sukses/gagal; klien cukup membaca ini.',
        '<code>message</code> — teks manusiawi untuk ditampilkan langsung (toast, log).',
        '<code>data</code> — payload utama; <code>null</code> bila tidak ada.',
        '<code>meta</code> — info tambahan seperti pagination (hanya untuk daftar).',
        '<code>errors</code> — detail per field saat validasi gagal (lihat bawah).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Response gagal</h3>'
    },
    {
      type: 'example',
      title: 'Response error validasi',
      lang: 'json',
      output: true,
      code: `{
  "success": false,
  "message": "permintaan tidak valid",
  "data": null,
  "errors": {
    "Price": "harus lebih besar dari 0",
    "Name": "panjang minimal 3 karakter"
  }
}`,
      explain: [
        'Objek <code>errors</code> memetakan <b>nama field → pesan</b> sehingga UI bisa menandai input yang salah.',
        'Pesan teknis (nama tag validator) tetap <b>tidak</b> dikirim — hanya pesan hasil terjemahan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Helper response di satu tempat</h3><p>Semua handler memakai helper yang sama — inilah kunci konsistensinya:</p>'
    },
    {
      type: 'example',
      title: 'Paket response',
      lang: 'go',
      output: false,
      code: `// internal/response/response.go
func OK(c *gin.Context, message string, data any) {
\tc.JSON(http.StatusOK, gin.H{"success": true, "message": message, "data": data})
}

func Created(c *gin.Context, message string, data any) {
\tc.JSON(http.StatusCreated, gin.H{"success": true, "message": message, "data": data})
}

func List(c *gin.Context, message string, data any, meta gin.H) {
\tc.JSON(http.StatusOK, gin.H{
\t\t"success": true, "message": message, "data": data, "meta": meta,
\t})
}

func Fail(c *gin.Context, code int, message string, errors map[string]string) {
\tc.JSON(code, gin.H{
\t\t"success": false, "message": message, "data": nil, "errors": errors,
\t})
}`,
      explain: [
        'Handler tidak lagi menulis <code>gin.H{...}</code> sendiri — cukup memanggil helper.',
        'Mengubah bentuk response cukup mengedit <b>satu file</b>, seluruh API ikut berubah.',
        '<code>Fail</code> menerima <code>code</code> sehingga pemetaan status tetap di tangan pemanggil (lihat tabel di bawah).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pemetaan error → status code</h3><p>Di sinilah <code>errors.Is</code> berperan. Service mengembalikan <b>sentinel error</b>, lalu satu fungsi menerjemahkannya:</p>'
    },
    {
      type: 'example',
      title: 'Sentinel error domain',
      lang: 'go',
      output: false,
      code: `// internal/apperr/apperr.go
var (
\tErrNotFound     = errors.New("data tidak ditemukan")
\tErrUnauthorized = errors.New("tidak autentikasi")
\tErrForbidden    = errors.New("tidak berizin")
\tErrConflict     = errors.New("konflik data")
\tErrValidation   = errors.New("validasi gagal")
\tErrInternal     = errors.New("kesalahan server")
)`,
      explain: [
        'Sentinel error adalah <b>konstanta error</b> yang bisa diperiksa dengan <code>errors.Is</code>.',
        'Service cukup mengembalikan <code>apperr.ErrNotFound</code> — tanpa tahu apa-apa soal HTTP.',
        'Pemisahan ini membuat service tetap bisa dipakai dari CLI/worker tanpa konsep status code.'
      ]
    },
    {
      type: 'example',
      title: 'Pemetaan terpusat',
      lang: 'go',
      output: false,
      code: `func RespondError(c *gin.Context, err error) {
\tswitch {
\tcase errors.Is(err, apperr.ErrNotFound):
\t\tFail(c, http.StatusNotFound, "data tidak ditemukan", nil)
\tcase errors.Is(err, apperr.ErrUnauthorized):
\t\tFail(c, http.StatusUnauthorized, "tidak autentikasi", nil)
\tcase errors.Is(err, apperr.ErrForbidden):
\t\tFail(c, http.StatusForbidden, "tidak berizin", nil)
\tcase errors.Is(err, apperr.ErrConflict):
\t\tFail(c, http.StatusConflict, "konflik data", nil)
\tcase errors.Is(err, apperr.ErrValidation):
\t\tFail(c, http.StatusBadRequest, "permintaan tidak valid", Detail(err))
\tdefault:
\t\t// error tak dikenal: jangan bocorkan detailnya
\t\tlog.Printf("internal error: %v", err)
\t\tFail(c, http.StatusInternalServerError, "kesalahan server", nil)
\t}
}`,
      explain: [
        'Setiap handler cukup memanggil <code>RespondError(c, err)</code> — tanpa <code>switch</code> panjang.',
        'Cabang <code>default</code> menyembunyikan detail error internal dan mencatatnya ke log.',
        'Tabel pemetaannya: 404 → not found, 401 → unauthorized, 403 → forbidden, 409 → conflict, 400 → validation, 500 → sisanya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tabel pemetaan yang wajib dihafal</h3><table><thead><tr><th>Error</th><th>Status</th><th>Kapan</th></tr></thead><tbody><tr><td><code>ErrValidation</code></td><td><code>400</code></td><td>Input tidak lolos validasi</td></tr><tr><td><code>ErrUnauthorized</code></td><td><code>401</code></td><td>Token tidak ada/salah/kedaluwarsa</td></tr><tr><td><code>ErrForbidden</code></td><td><code>403</code></td><td>Autentikasi lolos, izin tidak</td></tr><tr><td><code>ErrNotFound</code></td><td><code>404</code></td><td>Data/route tidak ada</td></tr><tr><td><code>ErrConflict</code></td><td><code>409</code></td><td>Username/email sudah dipakai</td></tr><tr><td><code>ErrInternal</code></td><td><code>500</code></td><td>Kegagalan tak terduga</td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: '<h3><code>errors.Is</code> vs <code>errors.As</code></h3>'
    },
    {
      type: 'example',
      title: 'Membandingkan dan mengekstrak error',
      lang: 'go',
      output: false,
      code: `// errors.Is — apakah error (atau pembungkusnya) sama dengan sentinel?
if errors.Is(err, apperr.ErrNotFound) {
\t// ...
}

// errors.As — ekstrak error bertipe tertentu
var ve *ValidationError
if errors.As(err, &ve) {
\tfmt.Println(ve.Fields) // map field -> pesan
}`,
      explain: [
        '<code>errors.Is</code> mengikuti rantai pembungkusan <code>fmt.Errorf("...: %w", err)</code> — tetap cocok walau dibungkus.',
        '<code>errors.As</code> mengekstrak error bertipe struct untuk membaca isinya (mis. daftar field yang gagal).',
        'Untuk sentinel sederhana, <code>errors.Is</code> sudah cukup; pakai <code>errors.As</code> saat butuh detail tambahan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menangkap panic</h3><p>Panic yang tidak tertangkap akan mematikan server. Gin menanganinya dengan <code>gin.Recovery()</code>, tapi kamu bisa membuat versi kustom agar response-nya tetap terformat:</p>'
    },
    {
      type: 'example',
      title: 'Recovery kustom dengan envelope',
      lang: 'go',
      output: false,
      code: `func Recovery() gin.HandlerFunc {
\treturn func(c *gin.Context) {
\t\tdefer func() {
\t\t\tif r := recover(); r != nil {
\t\t\t\tlog.Printf("panic: %v | %s %s", r, c.Request.Method, c.Request.URL.Path)
\t\t\t\tif !c.Writer.Written() {
\t\t\t\t\tFail(c, http.StatusInternalServerError, "kesalahan server", nil)
\t\t\t\t}
\t\t\t\tc.Abort()
\t\t\t}
\t\t}()
\t\tc.Next()
\t}
}`,
      explain: [
        '<code>defer + recover()</code> adalah pola Go standar menangkap panic.',
        '<code>c.Writer.Written()</code> memastikan response belum terkirim sebelum menulis 500 — menghindari response ganda.',
        '<code>c.Abort()</code> menghentikan rantai supaya handler berikutnya tidak dijalankan dalam kondisi rusak.'
      ]
    },
    {
      type: 'warn',
      title: 'Jangan bocorkan error internal ke klien',
      text: '<ul><li>Pesan error database (nama kolom, tabel, constraint) <b>jangan pernah</b> dikirim ke client — cukup catat di log.</li><li>Balas selalu dengan pesan generik: <code>"kesalahan server"</code>.</li><li>Detail lengkap tetap bisa dilacak lewat <b>request ID</b> yang sudah ditanam middleware (Pelajaran 6/17).</li></ul>'
    },
    {
      type: 'example',
      title: 'Lab: amati semua bentuk response',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

# Sukses (envelope standar)
curl -s http://localhost:8080/health

# 404 terstruktur (NoRoute)
curl -s http://localhost:8080/tidak-ada

# 400 validasi -> objek errors per field
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

curl -s -X POST http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \\
  -d '{"name":"AB","price":-5,"stock":1,"status":"ngawur"}'

# 401 tanpa token
curl -s http://localhost:8080/api/v1/admin/products`,
      explain: [
        'Empat kasus menghasilkan <b>empat status berbeda</b> dengan <b>bentuk JSON yang sama</b>.',
        'Response 400 memuat <code>errors</code> per field; response lain memakai <code>errors: null</code>.',
        'Perhatikan tidak ada satu pun response berupa teks polos — inilah konsistensi yang diburu.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Menulis <code>gin.H</code> langsung di tiap handler — bentuk response pasti menyimpang.</li><li>Mengembalikan <code>200</code> untuk semua kondisi termasuk error.</li><li>Mengirim <code>err.Error()</code> mentah ke client (bisa membocorkan struktur DB).</li><li>Lupa cabang <code>default</code> sehingga error tak dikenal jadi 404 palsu.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Response envelope', 'Bentuk JSON baku berisi <code>success</code>, <code>message</code>, <code>data</code>, <code>meta</code>, <code>errors</code>.'],
        ['Sentinel error', 'Error konstanta yang diperiksa dengan <code>errors.Is</code>.'],
        ['<code>errors.Is</code>', 'Membandingkan error termasuk rantai pembungkusnya.'],
        ['<code>errors.As</code>', 'Mengekstrak error bertipe tertentu dari rantai.'],
        ['Recovery', 'Middleware penangkap panic agar server tidak mati.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis helper <code>Fail(c, code, message, errors)</code> versi kamu sendiri.</li><li>Petakan <code>ErrConflict</code> ke status yang tepat dan jelaskan kenapa bukan 400.</li><li>Buat <code>Recovery</code> kustom yang menyertakan request ID pada log panic.</li><li>Kapan <code>errors.As</code> lebih cocok dari <code>errors.Is</code>?</li><li>Kenapa detail error database tidak boleh sampai ke client?</li></ol>'
    }
  ],
  recap: [
    'Gunakan <b>response envelope</b> seragam: <code>success</code>, <code>message</code>, <code>data</code>, <code>meta</code>, <code>errors</code>.',
    'Pemetaan error → status dilakukan di <b>satu fungsi</b> memakai <code>errors.Is</code>.',
    'Sentinel error di <code>apperr</code> menjaga service bebas dari konsep HTTP.',
    'Panic ditangkap Recovery; response tetap terformat 500.',
    'Error internal dicatat di log, tidak pernah dikirim ke client.'
  ]
});
