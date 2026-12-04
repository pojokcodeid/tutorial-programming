/* ============================================================
   Pelajaran Gin — 10: Otorisasi & RBAC
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-rbac',
  title: 'Otorisasi & RBAC',
  chapter: 'Keamanan',
  duration: '13 menit',
  intro: [
    'Autentikasi menjawab "siapa kamu"; otorisasi menjawab "bolehkah kamu melakukan ini". User sudah login tapi tetap tidak boleh menghapus produk — itulah yang diatur <b>RBAC (Role-Based Access Control)</b>.',
    'Pelajaran ini membedah peran vs izin, middleware <code>RequireRole</code>, pemeriksaan ownership (data milik siapa), penerapan di route group, serta jebakan keamanan yang sering muncul di endpoint admin.'
  ],
  objectives: [
    'Membedakan autentikasi dan otorisasi',
    'Menerapkan RBAC dengan middleware peran',
    'Memeriksa ownership resource',
    'Menempelkan otorisasi pada route group dengan benar',
    'Menghindari IDOR dan celah otorisasi lain'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Autentikasi vs otorisasi</h3><table><thead><tr><th></th><th>Autentikasi</th><th>Otorisasi</th></tr></thead><tbody><tr><td>Pertanyaan</td><td>"Siapa kamu?"</td><td>"Bolehkah kamu?"</td></tr><tr><td>Di mana</td><td>Middleware auth (verifikasi token)</td><td>Middleware role / pemeriksaan ownership</td></tr><tr><td>Gagal →</td><td><code>401 Unauthorized</code></td><td><code>403 Forbidden</code></td></tr></tbody></table><blockquote style="border-left:3px solid var(--accent);padding-left:12px;margin:12px 0"><b>Aturan:</b> belum login / token salah = <b>401</b>. Sudah login tapi tidak berizin = <b>403</b>.</blockquote>'
    },
    {
      type: 'text',
      html: '<h3>Model RBAC sederhana</h3>'
    },
    {
      type: 'example',
      title: 'Peran dan kapasitasnya',
      lang: 'text',
      output: false,
      code: `admin   -> CRUD penuh + kelola user
staff   -> create + update produk (tanpa delete)
customer-> baca produk saja + kelola profil sendiri

Route                          admin   staff   customer
GET  /products                   ✔       ✔        ✔
POST /admin/products             ✔       ✘        ✘
PUT  /admin/products/:id         ✔       ✔        ✘
DELETE /admin/products/:id       ✔       ✘        ✘`,
      explain: [
        'Matriks route × peran ini adalah <b>spesifikasi otorisasi</b> — buat dulu sebelum menulis kode.',
        'Peran bersifat <b>coarse</b> (kasar): satu label untuk sekelompok izin.',
        'Untuk izin yang sangat granular, tambahkan konsep <b>permission</b> per fitur.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Middleware RequireRole</h3>'
    },
    {
      type: 'example',
      title: 'Menolak peran yang tidak sesuai',
      lang: 'go',
      output: false,
      code: `func RequireRole(roles ...string) gin.HandlerFunc {
\tallowed := map[string]bool{}
\tfor _, r := range roles {
\t\tallowed[r] = true
\t}
\treturn func(c *gin.Context) {
\t\tclaims := ClaimsFrom(c)
\t\tif claims == nil {
\t\t\tc.AbortWithStatusJSON(401, gin.H{"success": false, "message": "belum login"})
\t\t\treturn
\t\t}
\t\tif !allowed[claims.Role] {
\t\t\tc.AbortWithStatusJSON(403, gin.H{"success": false, "message": "tidak berizin"})
\t\t\treturn
\t\t}
\t\tc.Next()
\t}
}

// Pemakaian:
// admin.Use(RequireRole("admin"))
// editor.Use(RequireRole("admin", "staff")) // dua peran diizinkan`,
      explain: [
        '<code>roles ...string</code> membuat middleware bisa menerima beberapa peran sekaligus.',
        'Peran dibaca dari <b>claims</b> yang sudah ditanam middleware auth — tidak ada query database tambahan.',
        '<code>Abort</code> memastikan handler tidak pernah tercapai saat peran ditolak.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Penerapan di route group</h3><p>Kunci RBAC yang benar: <b>tempelkan otorisasi pada group, bukan per handler</b> — tidak ada endpoint yang terlewat:</p>'
    },
    {
      type: 'example',
      title: 'Struktur route bertingkat',
      lang: 'go',
      output: false,
      code: `api := r.Group("/api/v1")

// 1) Publik — tanpa auth
api.GET("/products", prodH.List)
api.POST("/auth/login", authH.Login)

// 2) Perlu login — grup tanpa prefix, hanya mewariskan Auth
me := api.Group("", Auth(secret))
me.GET("/profile", authH.Profile)

// 3) Perlu peran admin
admin := me.Group("/admin", RequireRole("admin"))
admin.POST("/products", prodH.Create)
admin.DELETE("/products/:id", prodH.Delete)`,
      explain: [
        'Group <code>me</code> memakai prefix kosong <code>""</code> — tujuannya hanya mewariskan middleware <code>Auth</code>.',
        'Middleware induk <b>diwariskan</b> ke anak, jadi <code>admin</code> otomatis melewati Auth juga.',
        'Menambah endpoint admin cukup menambah satu baris di group yang sudah terproteksi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Ownership: data ini milik siapa?</h3><p>Peran saja tidak cukup. Customer boleh mengedit <b>profilnya sendiri</b> — bukan profil orang lain. Ini pemeriksaan kedua setelah peran:</p>'
    },
    {
      type: 'example',
      title: 'Memeriksa pemilik resource',
      lang: 'go',
      output: false,
      code: `func (h *OrderHandler) Update(c *gin.Context) {
\tid, _ := strconv.ParseInt(c.Param("id"), 10, 64)
\tclaims := middleware.ClaimsFrom(c)

\torder, err := h.orders.Get(c.Request.Context(), id)
\tif err != nil {
\t\tresponse.RespondError(c, err)
\t\treturn
\t}

\t// Pemeriksaan OWNERSHIP — admin lolos, selain itu wajib pemilik
\tif order.UserID != claims.UserID && claims.Role != "admin" {
\t\tresponse.Fail(c, http.StatusForbidden, "bukan milik anda", nil)
\t\treturn
\t}
\t// ... lanjut update
}`,
      explain: [
        'Ambil resource dulu, <b>baru</b> bandingkan pemiliknya — tidak bisa ditebak dari URL saja.',
        'Admin diberi jalur khusus agar tetap bisa menangani data siapa pun.',
        'Pemeriksaan ini yang mencegah <b>IDOR</b> (Insecure Direct Object Reference).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Jebakan otorisasi yang sering muncul</h3>'
    },
    {
      type: 'example',
      title: 'Daftar cek sebelum rilis',
      lang: 'text',
      output: false,
      code: `✔ Endpoint admin tanpa RequireRole        -> customer bisa akses data sensitif
✔ PUT /profile menerima field "role"      -> user naik jadi admin (privilege escalation)
✔ Cek role tapi lupa cek ownership         -> user ubah data orang lain (IDOR)
✔ 401 dipakai untuk "tidak berizin"        -> klien bingung beda auth vs authz
✔ Otorisasi hanya di frontend              -> siapa pun bisa panggil API langsung`,
      explain: [
        'Baris kedua sangat penting: <b>abaikan field terlarang</b> seperti <code>role</code>, <code>is_admin</code> pada request update profil.',
        'Otorisasi wajib ada di <b>server</b> — frontend hanya lapisan kenyamanan.',
        'Setiap endpoint baru, tanyakan: peran apa? ownership bagaimana? field apa yang tidak boleh diubah klien?'
      ]
    },
    {
      type: 'example',
      title: 'Lab: uji RBAC di sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# 1) Admin -> 200
curl -i http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer $TOKEN"

# 2) Tanpa token -> 401 (belum login)
curl -i http://localhost:8080/api/v1/admin/products

# 3) Register user biasa lalu pakai token-nya -> 403 (tidak berizin)
curl -s -X POST http://localhost:8080/api/v1/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"username":"budi","email":"budi@mail.com","password":"rahasia123"}'

TOKEN2=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"budi","password":"rahasia123"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

curl -i http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer $TOKEN2"`,
      explain: [
        'Tiga respons membedakan <b>200 / 401 / 403</b> — persis perbedaan yang dijelaskan di awal pelajaran.',
        'Kasus 3 adalah bukti <code>RequireRole</code> bekerja: token valid, tapi peran bukan admin.',
        'Coba juga endpoint publik <code>GET /api/v1/products</code> dengan TOKEN2 — seharusnya tetap 200 karena publik.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Memakai <code>401</code> untuk semua penolakan — 403 untuk "sudah login tapi tidak berizin".</li><li>Menerima field <code>role</code>/<code>is_admin</code> dari request update profil.</li><li>Lupa pemeriksaan ownership setelah lolos role check.</li><li>Menaruh otorisasi hanya di sisi frontend.</li><li>Menambah endpoint admin baru di luar group yang sudah terproteksi.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['RBAC', 'Role-Based Access Control — izin berdasarkan peran.'],
        ['Otorisasi', 'Menentukan bolehkah suatu aksi dilakukan.'],
        ['401 vs 403', '401 = belum autentikasi, 403 = tidak berizin.'],
        ['Ownership', 'Pemeriksaan apakah resource milik pemohon.'],
        ['IDOR', 'Celah mengakses resource orang lain lewat ID yang dimanipulasi.'],
        ['Privilege escalation', 'Menaikkan hak diri sendiri secara tidak sah.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis matriks izin untuk 3 peran × 5 endpoint versi kamu.</li><li>Bedakan kapan memakai 401 dan kapan 403 — beri contoh masing-masing.</li><li>Kenapa ownership diperiksa setelah role, bukan sebelumnya?</li><li>Bagaimana mencegah user mengubah field <code>role</code> miliknya sendiri lewat update profil?</li><li>Apa yang terjadi bila <code>RequireRole</code> hanya dipasang di satu handler dan bukan group?</li></ol>'
    }
  ],
  recap: [
    'Autentikasi = siapa (401); otorisasi = bolehkah (403).',
    'RBAC diterapkan lewat <code>RequireRole</code> pada <b>route group</b>.',
    'Setelah role lolos, periksa <b>ownership</b> untuk resource per user.',
    'Abaikan field terlarang (<code>role</code>, <code>is_admin</code>) pada request dari klien.',
    'Otorisasi wajib di server — frontend bukan penjaga.'
  ]
});
