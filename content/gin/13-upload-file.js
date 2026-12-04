/* ============================================================
   Pelajaran Gin — 13: Upload File
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-upload',
  title: 'Upload File',
  chapter: 'File & Testing',
  duration: '13 menit',
  intro: [
    'Upload file terdengar sederhana: terima multipart, simpan, selesai. Tapi tanpa batas ukuran, satu request 2 GB bisa membuat server kehabisan memori. Tanpa pemeriksaan tipe, file <code>.exe</code> bisa menyamar sebagai <code>.jpg</code>.',
    'Pelajaran ini membedah pembacaan <code>multipart/form-data</code> di Gin, validasi tipe &amp; ukuran, penamaan file yang aman, penyimpanan ke disk, hingga cara mengirimnya kembali ke klien — plus lab upload pada sample project.'
  ],
  objectives: [
    'Membaca file upload dengan <code>FormFile</code>',
    'Membatasi ukuran request sejak awal',
    'Memvalidasi tipe file lewat sniffing (bukan ekstensi)',
    'Membuat nama file unik dan aman',
    'Menyimpan file ke disk dan mengirimnya kembali'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Cara kerja multipart</h3><p>Browser mengirim file sebagai bagian dari body <code>multipart/form-data</code> — setiap file adalah satu "bagian" dengan nama field:</p>'
    },
    {
      type: 'example',
      title: 'Bentuk request upload',
      lang: 'text',
      output: false,
      code: `POST /api/v1/admin/products/1/image
Content-Type: multipart/form-data; boundary=----XYZ

------XYZ
Content-Disposition: form-data; name="image"; filename="foto.jpg"
Content-Type: image/jpeg

<binary bytes...>
------XYZ--`,
      explain: [
        'Nama field di contoh adalah <code>image</code> — harus sama dengan yang dibaca <code>FormFile("image")</code>.',
        'Header <code>Content-Type</code> pada bagian file juga ikut dikirim — bisa dipakai untuk validasi awal.',
        'Ekstensi filename tidak bisa dipercaya — penyerang bisa menulis <code>foto.jpg</code> untuk file apa pun.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Membaca file dengan <code>FormFile</code></h3>'
    },
    {
      type: 'example',
      title: 'Handler upload sederhana',
      lang: 'go',
      output: false,
      code: `func (h *ProductHandler) UploadImage(c *gin.Context) {
\tfile, err := c.FormFile("image") // nama field dari client
\tif err != nil {
\t\tresponse.Fail(c, http.StatusBadRequest, "file tidak ditemukan", nil)
\t\treturn
\t}

\t// Simpan ke folder uploads dengan nama unik
\tname := fmt.Sprintf("%d_%d_%s", productID, time.Now().UnixNano(), filepath.Base(file.Filename))
\tpath := filepath.Join("uploads", name)

\tif err := c.SaveUploadedFile(file, path); err != nil {
\t\tresponse.RespondError(c, err)
\t\treturn
\t}

\tresponse.Created(c, "file terunggah", gin.H{"file": name})
}`,
      explain: [
        '<code>c.FormFile("image")</code> mengembalikan <code>*multipart.FileHeader</code> berisi filename, size, dan akses ke isi file.',
        '<code>c.SaveUploadedFile(file, path)</code> adalah helper Gin yang menyalin isi ke disk.',
        '<code>filepath.Base</code> membuang direktori dari nama asli — mencegah path traversal (<code>../../etc/passwd</code>).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Membatasi ukuran request</h3><p>Batas terbaik ditetapkan <b>sebelum</b> body dibaca sepenuhnya, agar server tidak kehabisan memori:</p>'
    },
    {
      type: 'example',
      title: 'Batas ukuran di middleware',
      lang: 'go',
      output: false,
      code: `func MaxUploadSize(max int64) gin.HandlerFunc {
\treturn func(c *gin.Context) {
\t\tc.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, max)
\t\tc.Next()
\t}
}

// Pemasangan pada group admin (upload hanya di sini)
admin.Use(MaxUploadSize(2 << 20)) // 2 MiB`,
      explain: [
        '<code>http.MaxBytesReader</code> membatasi byte yang boleh dibaca — begitu lewat, pembacaan gagal.',
        'Kegagalan berikutnya menghasilkan <code>413 Payload Too Large</code> bila ditangani dengan benar.',
        'Memasang pada group lebih baik daripada global: endpoint lain tidak ikut terbebani.'
      ]
    },
    {
      type: 'example',
      title: 'Menangani 413 dengan rapi',
      lang: 'go',
      output: false,
      code: `func UploadImage(c *gin.Context) {
\tfile, err := c.FormFile("image")
\tif err != nil {
\t\tvar maxErr *http.MaxBytesError
\t\tif errors.As(err, &maxErr) {
\t\t\tresponse.Fail(c, http.StatusRequestEntityTooLarge,
\t\t\t\t"file terlalu besar (maks 2 MB)", nil)
\t\t\treturn
\t\t}
\t\tresponse.Fail(c, http.StatusBadRequest, "file tidak ditemukan", nil)
\t\treturn
\t}
\t// ...
}`,
      explain: [
        '<code>http.MaxBytesError</code> adalah tipe khusus yang diekstrak dengan <code>errors.As</code>.',
        'Dua kemungkinan error dibedakan: <b>kelebihan ukuran (413)</b> vs <b>field tidak ada (400)</b>.',
        'Tanpa cabang ini, kelebihan ukuran akan jadi 500 yang menyesatkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Validasi tipe file dengan sniffing</h3><p>Jangan percaya nama file atau <code>Content-Type</code> dari klien. Baca <b>beberapa byte pertama</b> (magic number) untuk tahu isi sebenarnya:</p>'
    },
    {
      type: 'example',
      title: 'Magic number format gambar',
      lang: 'text',
      output: false,
      code: `Format    Magic bytes (hex)          Ekstensi
JPEG      FF D8 FF                    .jpg
PNG       89 50 4E 47                 .png
GIF       47 49 46 38                 .gif
WEBP      52 49 46 46 ... 57 45 42 50 .webp

Tipe berbahaya yang harus ditolak:
MZ / 7F 45 4C 46 -> executable (exe/elf)
23 21          -> script (#!...)`,
      explain: [
        'Magic number adalah byte pembuka file yang sama untuk seluruh file satu format.',
        'File yang diberi nama <code>foto.jpg</code> tapi dibuka dengan <code>MZ</code> sebenarnya executable.',
        'Library <code>http.DetectContentType</code> (standar Go) membaca 512 byte pertama dan menebak tipe-nya.'
      ]
    },
    {
      type: 'example',
      title: 'Validasi tipe yang benar',
      lang: 'go',
      output: false,
      code: `allowed := map[string]bool{
\t"image/jpeg": true,
\t"image/png":  true,
\t"image/webp": true,
}

f, err := file.Open()
if err != nil {
\t// ...
}
defer f.Close()

buf := make([]byte, 512)
n, _ := f.Read(buf)
tipe := http.DetectContentType(buf[:n])

if !allowed[tipe] {
\tresponse.Fail(c, http.StatusUnsupportedMediaType,
\t\t"hanya gambar jpg/png/webp", nil)
\treturn
}`,
      explain: [
        '<code>DetectContentType</code> membaca isi, bukan klaim klien — jauh lebih andal.',
        '<code>415 Unsupported Media Type</code> adalah status paling tepat untuk tipe yang ditolak.',
        'Setelah lolos, gunakan <b>ekstensi dari tipe yang terdeteksi</b>, bukan dari nama file klien.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Nama file yang aman</h3>'
    },
    {
      type: 'example',
      title: 'Empat aturan penamaan',
      lang: 'go',
      output: false,
      code: `// 1) Buang direktori dari nama asli
base := filepath.Base(file.Filename)          // "../../evil.jpg" -> "evil.jpg"

// 2) Hanya izinkan karakter aman
re := regexp.MustCompile("[^a-zA-Z0-9._-]")
base = re.ReplaceAllString(base, "_")

// 3) Tambahkan identitas unik agar tidak tertimpa
uniq := fmt.Sprintf("%d_%d", productID, time.Now().UnixNano())

// 4) Tentukan ekstensi dari tipe yang terdeteksi
ext := ".jpg" // sesuai hasil DetectContentType
path := filepath.Join("uploads", uniq+ext)`,
      explain: [
        'Tanpa <code>filepath.Base</code>, filename <code>../../main.go</code> bisa menimpa file penting.',
        'Karakter aneh (<code>;</code>, <code>|</code>, spasi) dibuang agar aman di semua sistem operasi.',
        'Nama unik mencegah dua user menimpa file satu sama lain.',
        'Ekstensi dari hasil deteksi membuat nama file selalu konsisten dengan isinya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengirim file kembali</h3>'
    },
    {
      type: 'example',
      title: 'Menyajikan file yang tersimpan',
      lang: 'go',
      output: false,
      code: `// Satu file tunggal
r.GET("/files/:name", func(c *gin.Context) {
\tname := filepath.Base(c.Param("name")) // aman dari path traversal
\tc.FileAttachment(filepath.Join("uploads", name), name)
})

// Seluruh folder statis
r.Static("/uploads", "./uploads")`,
      explain: [
        '<code>c.FileAttachment</code> mengirim file dengan header <code>Content-Disposition: attachment</code> (unduhan).',
        '<code>c.File</code> tanpa attachment untuk menampilkan langsung di browser (mis. gambar).',
        'Sekali lagi: <code>filepath.Base</code> pada param wajib — klien bisa mengirim <code>../../</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: upload di sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# Siapkan gambar uji kecil
python3 -c "
import struct,zlib
sig=b'\\x89PNG\\r\\n\\x1a\\n'
ihdr=struct.pack('>IIBBBBB',1,1,8,2,0,0,0)
def chunk(t,d):
    c=t+d
    return struct.pack('>I',len(d))+c+struct.pack('>I',zlib.crc32(c))
open('test.png','wb').write(sig+chunk(b'IHDR',ihdr)+chunk(b'IDAT',zlib.compress(b'\\x00\\xff\\x00\\x00'))+chunk(b'IEND',b''))
"

# 1) Upload valid -> 201
curl -i -X POST http://localhost:8080/api/v1/admin/products/1/image \\
  -H "Authorization: Bearer $TOKEN" -F "image=@test.png;type=image/png"

# 2) File bukan gambar -> 415
echo "bukan gambar" > bukan.txt
curl -i -X POST http://localhost:8080/api/v1/admin/products/1/image \\
  -H "Authorization: Bearer $TOKEN" -F "image=@bukan.txt;type=text/plain"

# 3) Tanpa token -> 401
curl -i -X POST http://localhost:8080/api/v1/admin/products/1/image \\
  -F "image=@test.png"`,
      explain: [
        'Kasus 1 membuktikan alur <b>validasi → penyimpanan → 201</b> berjalan.',
        'Kasus 2 membuktikan sniffing bekerja: file teks ditolak dengan <b>415</b> walau field-nya ada.',
        'Kasus 3 membuktikan upload dilindungi RBAC — endpoint menempel pada group admin.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Tanpa batas ukuran → server kehabisan memori.</li><li>Mempercayai ekstensi/Content-Type klien → file berbahaya lolos.</li><li>Memakai <code>file.Filename</code> langsung sebagai nama di disk → path traversal.</li><li>Nama file tetap → saling menimpa antar user.</li><li>Menyimpan file di folder yang sama dengan binary aplikasi.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['multipart/form-data', 'Format body untuk mengirim file + field.'],
        ['<code>FormFile</code>', 'Helper Gin membaca satu file dari multipart.'],
        ['Magic number', 'Byte pembuka yang mengidentifikasi isi file.'],
        ['Sniffing', 'Menebak tipe file dari isinya, bukan namanya.'],
        ['Path traversal', 'Manipulasi jalur untuk mengakses file di luar folder.'],
        ['413 vs 415', 'Terlalu besar vs tipe media tidak didukung.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis handler yang menolak file &gt; 1 MB dengan 413.</li><li>Kenapa ekstensi filename tidak boleh dipercaya?</li><li>Buat fungsi nama file unik yang aman dari path traversal.</li><li>Status apa yang tepat bila field <code>image</code> tidak ikut dalam request?</li><li>Bagaimana cara menyajikan file agar browser langsung mengunduh?</li></ol>'
    }
  ],
  recap: [
    'Baca file dengan <code>c.FormFile("nama")</code>, simpan dengan <code>c.SaveUploadedFile</code>.',
    'Batasi ukuran dengan <code>http.MaxBytesReader</code> → tangani <code>413</code>.',
    'Validasi tipe lewat <b>magic number</b> (<code>DetectContentType</code>) → <code>415</code> bila ditolak.',
    'Nama file: <code>filepath.Base</code> + karakter disaring + identitas unik + ekstensi dari deteksi.',
    'Sajikan file dengan <code>c.File</code>/<code>FileAttachment</code>; selalu sanitasi nama dari URL.'
  ]
});
