/* ============================================================
   Pelajaran Gin — 09: Autentikasi JWT
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-auth-jwt',
  title: 'Autentikasi JWT',
  chapter: 'Keamanan',
  duration: '14 menit',
  intro: [
    'HTTP itu stateless: setiap request datang tanpa ingatan. Setelah user login, bagaimana server tahu request berikutnya milik mereka? Jawaban modernnya: <b>JWT (JSON Web Token)</b> — semacam tiket bertanda tangan yang dibawa kembali oleh klien.',
    'Pelajaran ini membedah struktur JWT, hash password dengan bcrypt, proses login & refresh token, verifikasi token di middleware, sampai penyimpanan token yang aman di sisi klien. Semua dipraktikkan langsung pada endpoint auth sample project.'
  ],
  objectives: [
    'Menjelaskan struktur dan alur JWT',
    'Menyimpan password dengan bcrypt (hash + compare)',
    'Membuat endpoint login yang menghasilkan access & refresh token',
    'Memverifikasi token di middleware dan menaruh claims ke context',
    'Menangani token kedaluwarsa dan tidak valid',
    'Mengetahui tempat menyimpan token di klien dengan aman'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Alur autentikasi JWT</h3>'
    },
    {
      type: 'example',
      title: 'Dua fase: login lalu memakai token',
      lang: 'text',
      output: false,
      code: `FASE 1 — LOGIN
Client                    Server
  │ POST /auth/login         │
  │ {username, password} ──▶ │ hash+compare ── OK
  │ ◀── {access, refresh} ── │ tanda tangani JWT

FASE 2 — REQUEST TERPROTEKSI
Client                    Server
  │ GET /profile              │
  │ Authorization: Bearer ...▶│ verifikasi tanda tangan ── OK
  │ ◀── data profile ──────── │`,
      explain: [
        'Password <b>tidak pernah</b> dikirim ulang — cukup token yang sudah ditandatangani server.',
        'Server menyimpan state minimal; validasi hanya berupa pemeriksaan tanda tangan + kedaluwarsa.',
        'Token dibawa di header <code>Authorization: Bearer &lt;token&gt;</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Struktur JWT</h3><p>Tiga bagian yang disambung titik <code>.</code>: <code>header.payload.signature</code></p>'
    },
    {
      type: 'example',
      title: 'Bagian dalam JWT',
      lang: 'text',
      output: false,
      code: `eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiIsInJvbGUiOiJhZG1pbiJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJVadQssw5c
└────── header ──────┘└──────── payload ────────┘└───── signature ─────┘

header   : {"alg":"HS256","typ":"JWT"}          <- algoritma
payload  : {"sub":"42","role":"admin",          <- claims (data user)
            "exp":1735689600}                    <- waktu kedaluwarsa
signature: HMAC-SHA256(header+payload, RAHASIA)  <- tanda tangan server`,
      explain: [
        '<b>Claims</b> adalah data di payload — di sample project berisi <code>sub</code> (user ID) dan <code>role</code>.',
        '<code>exp</code> adalah timestamp kedaluwarsa; server menolak token yang sudah lewat.',
        'Tanda tangan dibuat dengan <b>secret</b> yang hanya diketahui server — mengubah payload sedikit saja membuat signature tidak cocok.',
        'Payload <b>bukan</b> tempat menyimpan rahasia: siapa pun bisa membacanya tanpa secret.'
      ]
    },
    {
      type: 'text',
      html: '<h3>1. Hash password dengan bcrypt</h3><p>Jangan pernah menyimpan password polos. bcrypt menghasilkan hash yang berbeda tiap kali (ada salt) dan sengaja lambat untuk melawan brute force:</p>'
    },
    {
      type: 'example',
      title: 'Hash dan compare',
      lang: 'go',
      output: false,
      code: `import "golang.org/x/crypto/bcrypt"

// Saat register
hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
if err != nil {
\treturn err
}
// simpan hash ke kolom password_hash

// Saat login
err := bcrypt.CompareHashAndPassword(storedHash, []byte(inputPassword))
if err != nil {
\treturn apperr.ErrUnauthorized // password salah
}`,
      explain: [
        '<code>DefaultCost (10)</code> menentukan seberapa lambat hash dibuat — naikkan untuk keamanan lebih, turunkan untuk test.',
        '<code>CompareHashAndPassword</code> meng-hash input lalu membandingkan — <b>tidak</b> membalik hash.',
        'Karena salt-nya otomatis, dua password sama menghasilkan hash berbeda.'
      ]
    },
    {
      type: 'text',
      html: '<h3>2. Membuat token</h3>'
    },
    {
      type: 'example',
      title: 'Menandatangani access & refresh token',
      lang: 'go',
      output: false,
      code: `func (s *Service) issue(userID int64, role string, ttl time.Duration) (string, error) {
\tclaims := jwt.MapClaims{
\t\t"sub":  userID,              // subject: siapa
\t\t"role": role,
\t\t"exp":  time.Now().Add(ttl).Unix(),
\t\t"iat":  time.Now().Unix(),
\t}
\ttoken := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
\treturn token.SignedString([]byte(s.secret))
}

// Pemakaian:
// access  : 15 menit  — dibawa di tiap request
// refresh : 7 hari    — hanya untuk minta access baru`,
      explain: [
        'Access token <b>pendek</b> membatasi kerugian bila bocor; refresh token <b>panjang</b> untuk kenyamanan.',
        'Secret disimpan di environment variable — bukan di kode.',
        'Metode <code>HS256</code> memakai satu secret bersama; alternatif RS256 memakai pasangan kunci publik/privaat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>3. Endpoint login</h3>'
    },
    {
      type: 'example',
      title: 'Handler login',
      lang: 'go',
      output: false,
      code: `func (h *AuthHandler) Login(c *gin.Context) {
\tvar in dto.LoginRequest
\tif err := c.ShouldBindJSON(&in); err != nil {
\t\tresponse.ValidationError(c, err)
\t\treturn
\t}
\ttokens, err := h.auth.Login(c.Request.Context(), in.Username, in.Password)
\tif err != nil {
\t\tresponse.RespondError(c, err) // 401 untuk kredensial salah
\t\treturn
\t}
\tresponse.OK(c, "login berhasil", tokens)
}`,
      explain: [
        'Binding + validasi format berjalan dulu sebelum menyentuh database.',
        'Kredensial salah menghasilkan <b>401</b>, bukan 400 — 400 berarti request tidak valid, 401 berarti identitas ditolak.',
        'Response memuat kedua token sekaligus sehingga klien langsung siap memakai API.'
      ]
    },
    {
      type: 'text',
      html: '<h3>4. Middleware verifikasi</h3><p>Token diverifikasi sekali di middleware, lalu claims-nya disimpan ke context agar handler tidak perlu parsing ulang:</p>'
    },
    {
      type: 'example',
      title: 'Auth middleware',
      lang: 'go',
      output: false,
      code: `func Auth(secret string) gin.HandlerFunc {
\treturn func(c *gin.Context) {
\t\th := c.GetHeader("Authorization")
\t\tif h == "" || !strings.HasPrefix(h, "Bearer ") {
\t\t\tc.AbortWithStatusJSON(401, gin.H{"success": false, "message": "token tidak ada"})
\t\t\treturn
\t\t}
\t\tclaims, err := parse(h[7:], secret) // <- verifikasi signature + exp
\t\tif err != nil {
\t\t\tc.AbortWithStatusJSON(401, gin.H{"success": false, "message": "token tidak valid"})
\t\t\treturn
\t\t}
\t\tc.Set("claims", claims) // siap dibaca handler
\t\tc.Next()
\t}
}

// Di handler:
// cl := middleware.ClaimsFrom(c)
// userID := cl.UserID`,
      explain: [
        'Prefix <code>Bearer </code> dipisahkan dengan <code>strings.HasPrefix</code> lalu token diambil setelahnya.',
        'Satu kali <code>parse</code> memverifikasi <b>signature sekaligus exp</b> — dua pemeriksaan dalam satu langkah.',
        'Claims di context membuat handler cukup memanggil <code>ClaimsFrom(c)</code> tanpa tahu soal JWT.'
      ]
    },
    {
      type: 'text',
      html: '<h3>5. Token kedaluwarsa & refresh</h3>'
    },
    {
      type: 'example',
      title: 'Alur refresh token',
      lang: 'text',
      output: false,
      code: `GET /profile  +  access token kedaluwarsa
      │
      ▼
401 {"message":"token tidak valid"}
      │
      ▼
POST /auth/refresh  +  refresh token
      │
      ▼
200 {"access":"...","refresh":"..."}   (refresh lama boleh tetap / diganti)`,
      explain: [
        'Klien menyimpan <b>kedua</b> token; bila access kedaluwarsa, ia meminta yang baru tanpa login ulang.',
        'Refresh token yang dicuri berbahaya — pertimbangkan rotasi (token lama dibatalkan setelah dipakai).',
        'Untuk API sederhana, refresh boleh dilewati: access panjang saja sudah cukup.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Di mana klien menyimpan token?</h3><table><thead><tr><th>Tempat</th><th>Kelebihan</th><th>Risiko</th></tr></thead><tbody><tr><td>Cookie <code>HttpOnly</code></td><td>Tidak bisa dibaca JS (anti XSS)</td><td>Rawan CSRF — perlu proteksi tambahan</td></tr><tr><td>localStorage</td><td>Mudah diakses JS</td><td>Bocor bila ada XSS</td></tr><tr><td>Memory (state)</td><td>Paling aman dari XSS</td><td>Hilang saat refresh halaman</td></tr></tbody></table><blockquote style="border-left:3px solid var(--accent);padding-left:12px;margin:12px 0"><b>Rekomendasi umum:</b> cookie <code>HttpOnly + Secure + SameSite</code> untuk web; <code>SharedPreferences</code>/Keychain aman untuk mobile.</blockquote>'
    },
    {
      type: 'example',
      title: 'Lab: praktik JWT di sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

# 1) Login -> dapat access token
curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}'

# 2) Pakai token
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"admin12345"}' \\
  | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

curl -s http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer $TOKEN"

# 3) Password salah -> 401
curl -i -X POST http://localhost:8080/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"salah"}'

# 4) Token rusak -> 401
curl -i http://localhost:8080/api/v1/admin/products \\
  -H "Authorization: Bearer bukan-token"` ,
      explain: [
        'Langkah 1 menghasilkan token; langkah 3 membuktikan password salah ditolak dengan 401.',
        'Langkah 4 menunjukkan token yang dimanipulasi langsung ditolak — signature tidak cocok.',
        'Bandingkan isi token (buka di jwt.io): <code>sub</code> berisi ID user dan <code>role</code> berisi perannya.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Menyimpan password polos di database — wajib bcrypt.</li><li>Menaruh secret JWT di kode — selalu environment variable.</li><li>Access token terlalu panjang (berhari-hari) — risiko bocor jadi lama.</li><li>Mempercayai payload tanpa memverifikasi signature.</li><li>Menampilkan pesan berbeda untuk "user tidak ada" dan "password salah" — membantu penyerang menebak akun.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['JWT', 'JSON Web Token — token bertanda tangan berisi claims.'],
        ['Claims', 'Data (key-value) di dalam payload token.'],
        ['Access token', 'Token pendek untuk mengakses resource.'],
        ['Refresh token', 'Token panjang untuk mendapatkan access baru.'],
        ['bcrypt', 'Algoritma hash password yang lambat dan bersalt.'],
        ['Bearer token', 'Token yang dibawa di header Authorization.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Gambar alur login JWT dari login sampai request terproteksi.</li><li>Kenapa password harus di-hash dengan bcrypt, bukan SHA-256 biasa?</li><li>Bedakan peran access token dan refresh token.</li><li>Tulis middleware yang menolak token kedaluwarsa dengan pesan jelas.</li><li>Kenapa payload JWT tidak boleh berisi data rahasia?</li></ol>'
    }
  ],
  recap: [
    'JWT = <code>header.payload.signature</code> dengan tanda tangan dari secret server.',
    'Password disimpan sebagai <b>hash bcrypt</b>, dibandingkan dengan <code>CompareHashAndPassword</code>.',
    'Login menghasilkan <b>access</b> (pendek) + <b>refresh</b> (panjang).',
    'Middleware memverifikasi token sekali lalu menaruh <b>claims</b> di context.',
    'Kredensial/token salah → <code>401</code>; jangan bocorkan perbedaan "user tidak ada" vs "password salah".'
  ]
});
