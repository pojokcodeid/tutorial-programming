/* ============================================================
   Pelajaran Gin — 04: Validasi Request
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-validasi',
  title: 'Validasi Request',
  chapter: 'Input & Validasi',
  duration: '12 menit',
  intro: [
    'Client bisa mengirim apa saja: harga negatif, email tanpa <code>@>, status yang tidak ada. Kalau server menerima begitu saja, data kotor masuk database dan bug baru lahir diam-diam.',
    '<b>Validasi</b> adalah garda pertama sebelum data diproses. Gin memakai library <code>go-playground/validator</code> secara bawaan — cukup menambahkan tag pada DTO. Pelajaran ini membedah tag validasi bawaan, cara menulis <b>validasi kustom</b>, terjemahan error menjadi response yang ramah, serta pemisahan <b>validasi format</b> dari <b>aturan bisnis</b>.'
  ],
  objectives: [
    'Memvalidasi input memakai tag <code>binding</code> pada struct',
    'Memakai validasi format, panjang, rentang, email, enum, dan angka',
    'Menulis validasi kustom dan mendaftarkannya ke validator Gin',
    'Mengubah validation error menjadi response API yang mudah dipahami',
    'Memisahkan validasi format dari aturan bisnis'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Validasi lewat tag <code>binding</code></h3><p>Cukup tambahkan tag pada DTO, lalu <code>ShouldBindJSON</code> akan memeriksanya:</p>'
    },
    {
      type: 'example',
      title: 'DTO dengan aturan validasi',
      lang: 'go',
      output: false,
      code: `type CreateProductRequest struct {
	Name   string \`json:"name"   binding:"required,min=3,max=100"\`
	Price  int64  \`json:"price"  binding:"required,gt=0"\`
	Stock  int    \`json:"stock"  binding:"required,gte=0"\`
	Status string \`json:"status" binding:"required,oneof=active inactive"\`
}`,
      explain: [
        'Aturan dipisah koma — <code>required,min=3,max=100</code> berarti wajib diisi, panjang minimal 3, maksimal 100.',
        '<code>gt=0</code> berarti <i>greater than</i> 0 — harga tidak boleh nol atau negatif.',
        '<code>oneof=active inactive</code> membatasi nilai hanya ke dua pilihan itu.',
        'Saat <code>ShouldBindJSON</code> dipanggil, field yang melanggar menghasilkan error validasi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tag validasi yang sering dipakai</h3><table><thead><tr><th>Tag</th><th>Arti</th><th>Contoh</th></tr></thead><tbody><tr><td><code>required</code></td><td>Wajib diisi (bukan nol/kosong)</td><td><code>binding:"required"</code></td></tr><tr><td><code>min</code> / <code>max</code></td><td>Panjang string/byte, atau nilai minimal/maksimal</td><td><code>min=3</code></td></tr><tr><td><code>gt</code> / <code>gte</code></td><td>Lebih besar / lebih besar-atau-sama</td><td><code>gt=0</code></td></tr><tr><td><code>lte</code></td><td>Lebih kecil-atau-sama</td><td><code>lte=100</code></td></tr><tr><td><code>email</code></td><td>Format email valid</td><td><code>binding:"required,email"</code></td></tr><tr><td><code>oneof</code></td><td>Hanya salah satu dari daftar nilai</td><td><code>oneof=active inactive</code></td></tr><tr><td><code>omitempty</code></td><td>Lewati validasi berikutnya bila kosong</td><td><code>omitempty,min=1</code></td></tr><tr><td><code>numeric</code></td><td>Hanya angka (string)</td><td><code>binding:"numeric"</code></td></tr><tr><td><code>uuid</code></td><td>Format UUID</td><td><code>binding:"uuid"</code></td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Contoh gabungan aturan',
      lang: 'go',
      output: false,
      code: `type RegisterRequest struct {
	Username string \`json:"username" binding:"required,min=3,max=50"\`
	Email    string \`json:"email"    binding:"required,email,max=100"\`
	Password string \`json:"password" binding:"required,min=8,max=72"\`
}`,
      explain: [
        'Gabungkan aturan dengan koma — semuanya harus lolos agar field valid.',
        'Untuk field yang <b>boleh kosong</b>, awali dengan <code>omitempty</code> supaya aturan berikutnya tidak menolak nilai nol.',
        'Batas <code>max=72</code> pada password mengikuti batas praktis bcrypt (72 byte pertama yang di-hash).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Validasi kustom</h3><p>Kadang aturanmu tidak ada di daftar bawaan. Contoh: <b>tolak karakter <code>&lt;</code> dan <code>&gt;</code></b> pada teks bebas (pengaman dasar terhadap HTML).</p><p><b>1. Daftarkan validator</b> di package <code>dto</code>:</p>'
    },
    {
      type: 'example',
      title: 'Mendaftarkan aturan safe_text',
      lang: 'go',
      output: false,
      code: `// internal/dto/validate.go
package dto

import (
	"strings"

	"github.com/gin-gonic/gin/binding"
	"github.com/go-playground/validator/v10"
)

func RegisterValidators() {
	v, ok := binding.Validator.Engine().(*validator.Validate)
	if !ok {
		return
	}
	_ = v.RegisterValidation("safe_text", func(fl validator.FieldLevel) bool {
		return !strings.ContainsAny(fl.Field().String(), "<>")
	})
}

func init() { RegisterValidators() } // selalu terdaftar sebelum DTO dipakai`,
      explain: [
        '<code>binding.Validator.Engine()</code> mengembalikan mesin validator asli di balik Gin — di situlah kamu menambah aturan baru.',
        '<code>RegisterValidation("safe_text", ...)</code> mendaftarkan nama tag yang bisa dipakai di struct.',
        '<code>init()</code> berjalan saat package diimport — memastikan aturan terdaftar <b>bahkan saat testing</b> yang tidak melewati router.'
      ]
    },
    {
      type: 'text',
      html: '<p><b>2. Pakai pada tag:</b></p>'
    },
    {
      type: 'example',
      title: 'Memakai safe_text di DTO',
      lang: 'go',
      output: false,
      code: `type CreateProductRequest struct {
	Name        string \`json:"name" binding:"required,min=3,safe_text"\`
	Description string \`json:"description" binding:"max=1000,safe_text"\`
}`,
      explain: [
        '<code>safe_text</code> kini diperlakukan sama seperti tag bawaan lain.',
        'Request dengan nama mengandung <code>&lt;script&gt;</code> akan ditolak sebelum menyentuh logika bisnis.',
        'Daftarkan <b>sebelum</b> request pertama di-bind — kalau tidak, Gin panic dengan <code>Undefined validation function</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Validation error → response API</h3><p>Error validator berbentuk <code>validator.ValidationErrors</code> yang memuat nama field + tag. Terjemahkan menjadi pesan ramah:</p>'
    },
    {
      type: 'example',
      title: 'Menerjemahkan error validator',
      lang: 'go',
      output: false,
      code: `func ValidationError(c *gin.Context, err error) {
	fields := map[string]string{}

	// Terjemahkan error validator bawaan Gin menjadi pesan per field.
	if ve, ok := err.(validator.ValidationErrors); ok {
		for _, fe := range ve {
			fields[fe.Field()] = translateTag(fe) // mis. "harus lebih besar dari 0"
		}
	}

	c.JSON(http.StatusBadRequest, gin.H{
		"success": false,
		"message": "permintaan tidak valid",
		"errors":  fields,
	})
}`,
      explain: [
        '<code>validator.ValidationErrors</code> adalah slice berisi tiap field yang gagal — nama field dan tag-nya bisa dibaca dari situ.',
        '<code>fe.Field()</code> mengembalikan nama field struct (mis. <code>Price</code>) — inilah kunci pada objek <code>errors</code>.',
        'Hasil yang dikirim ke client bentuknya seperti ini: <code>{"success":false,"message":"permintaan tidak valid","errors":{"Price":"harus lebih besar dari 0"}}</code>.'
      ]
    },
    {
      type: 'text',
      html: '<p>Implementasi lengkapnya ada di <code>internal/response/response.go</code> — kamu akan memakainya sepanjang bab ini.</p>'
    },
    {
      type: 'text',
      html: '<h3>Validasi format vs aturan bisnis</h3><p>Pisahkan dua jenis validasi agar handler tetap ramping dan mudah diuji:</p><table><thead><tr><th>Jenis</th><th>Di mana</th><th>Contoh</th></tr></thead><tbody><tr><td><b>Format/input</b></td><td>Tag <code>binding</code> pada DTO</td><td>Harga &gt; 0, email valid, status <code>oneof</code></td></tr><tr><td><b>Aturan bisnis</b></td><td>Service</td><td>&quot;Stok tidak cukup&quot;, &quot;username sudah dipakai&quot;</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Dua lapis validasi terpisah',
      lang: 'go',
      output: false,
      code: `// Handler: validasi format (binding)
var in dto.CreateProductRequest
if err := c.ShouldBindJSON(&in); err != nil {
	response.ValidationError(c, err)
	return
}

// Service: aturan bisnis
if stokTersedia < in.Stock {
	return apperr.ErrValidation // "stok tidak mencukupi"
}`,
      explain: [
        'Validasi format <b>tidak butuh data</b> — cukup struct, jadi bisa diuji tanpa database.',
        'Aturan bisnis <b>butuh data</b> (cek stok, cek keunikan) sehingga hidup di service.',
        'Mencampurnya membuat handler gemuk dan sulit diuji — sejak awal pisahkan.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: paksa validasi menolak request',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# 1) Harga negatif -> ditolak (gt=0)
curl -s -X POST http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \\
  -d '{"name":"Laptop","price":-1,"stock":1,"status":"active"}'

# 2) Status tak dikenal -> ditolak (oneof)
curl -s -X POST http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \\
  -d '{"name":"Laptop","price":1000,"stock":1,"status":"deleted"}'

# 3) Password pendek saat register -> ditolak (min=8)
curl -s -X POST http://localhost:8080/api/v1/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"username":"budi","email":"budi@mail.com","password":"pendek"}'`,
      explain: [
        'Ketiganya mengembalikan <code>400</code> dengan objek <code>errors</code> berisi pesan per field.',
        'Kasus 1 dan 2 membuktikan aturan pada <b>DTO produk</b> bekerja; kasus 3 membuktikan aturan pada <b>DTO register</b>.',
        'Perhatikan field mana yang disebut pada <code>errors</code> — nama itu datang langsung dari struct Go-mu.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Lupa <code>required</code> pada field wajib — field bisa lolos kosong.</li><li>Memakai validasi bisnis di tag (mis. &quot;stok harus tersedia&quot;) — tag hanya untuk format.</li><li>Mendaftarkan validasi kustom terlambat (setelah request diproses) → panic <code>Undefined validation function</code>.</li><li>Mengirim seluruh <code>err.Error()</code> mentah ke client — bisa membocorkan struktur internal.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Validator', 'Library yang memeriksa nilai terhadap aturan.'],
        ['Tag <code>binding</code>', 'Aturan validasi pada field struct.'],
        ['<code>oneof</code>', 'Membatasi nilai ke daftar pilihan.'],
        ['Custom validation', 'Aturan validasi buatan sendiri.'],
        ['Aturan bisnis', 'Kondisi yang butuh data (mis. stok tersedia).']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis DTO <code>LoginRequest</code> dengan <code>username</code> wajib dan <code>password</code> minimal 8 karakter.</li><li>Buat validasi kustom <code>no_space</code> yang menolak spasi di awal/akhir, lalu pakai pada <code>username</code>.</li><li>Kapan kamu memakai <code>omitempty</code> dan mengapa?</li><li>Apa bedanya error validasi format dan error stok tidak cukup?</li><li>Kenapa detail error teknis tidak boleh dikirim mentah ke client?</li></ol>'
    }
  ],
  recap: [
    'Validasi utama lewat tag <code>binding</code> pada DTO.',
    'Tag penting: <code>required</code>, <code>min/max</code>, <code>gt/gte/lte</code>, <code>email</code>, <code>oneof</code>, <code>omitempty</code>.',
    'Validasi kustom dibuat dengan <code>RegisterValidation</code> pada <code>binding.Validator.Engine()</code> — daftarkan di <code>init()</code>.',
    'Terjemahkan <code>validator.ValidationErrors</code> menjadi pesan per field untuk client.',
    'Pisahkan <b>validasi format</b> (binding) dari <b>aturan bisnis</b> (service).'
  ]
});
