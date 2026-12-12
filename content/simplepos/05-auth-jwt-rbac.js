/* ============================================================
   Pelajaran Contoh Project Fullstack SimplePOS — Bab 5: Autentikasi JWT & RBAC
   ============================================================ */
'use strict';

window.SIMPLEPOS_LESSONS = window.SIMPLEPOS_LESSONS || [];

window.SIMPLEPOS_LESSONS.push({
  id: 'sp-auth',
  title: 'Autentikasi JWT & RBAC',
  chapter: 'Backend Go',
  duration: '16 menit',
  intro: [
    'Database sudah terisi dua akun hasil seeder: <code>admin/admin123</code> dan <code>kasir/kasir123</code>. Bab ini mengubah kedua baris itu menjadi sistem akses yang sungguh-satu-satunya endpoint publik adalah <code>POST /auth/login</code>, sisanya membutuhkan token yang ditandatangani server. Dua peran — <b>admin</b> dan <b>cashier</b> — dieksekusi oleh penjaga peran di middleware, bukan oleh keputusan frontend.',
    'Kita telusuri dari yang paling dasar: mengapa password disimpan sebagai hash bcrypt cost 10 dan bukan MD5/SHA biasa, bagaimana alur login menghasilkan token, apa isi klaim JWT (<code>sub</code>, <code>username</code>, <code>role</code>, <code>exp</code>) dan mengapa <code>JWT_SECRET</code> harus hidup di environment, lalu dua middleware yang menentukan segalanya: <code>Auth()</code> yang menjawab 401 dan <code>RequireRole()</code> yang menjawab 403.',
    'Di akhir bab kamu akan bisa membedakan 401 dan 403 dengan tegas (dan tahu apa yang harus diperbaiki pengguna saat menerimanya), menjelaskan perbedaan JWT tanpa sesi database dari sesi cookie, serta menguji seluruhnya dengan curl — termasuk membuktikan bahwa token kasir ditolak masuk ke endpoint admin.'
  ],
  objectives: [
    'Menjelaskan alasan bcrypt (cost 10) dipilih dan mengapa hash cepat seperti MD5/SHA tidak layak untuk password',
    'Menelusuri alur POST /auth/login dari binding request sampai token diterbitkan',
    'Mengidentifikasi klaim JWT (sub, username, role, exp) beserta alasan HS256 dan JWT_SECRET berada di environment',
    'Menulis dan membaca middleware Auth() yang menolak 401 untuk token kosong, salah, atau kedaluwarsa',
    'Membedakan 401 (belum/bisa membuktikan diri) dari 403 (peran tidak mencukupi) pada RequireRole("admin")'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Mengapa bcrypt, Bukan MD5 atau SHA Biasa</h3><p>Pertanyaan pertama selalu sama: kenapa tidak cukup menyimpan <code>md5("admin123")</code>? Jawabannya bukan soal panjang hash, melainkan <b>kecepatan</b>. MD5 dan SHA dirancang cepat — justru itulah kelemahannya ketika dipakai untuk password: satu GPU bisa menghitung miliaran kandidat per detik sehingga password pendek habis dalam hitungan menit. bcrypt membalik keadaan: setiap percobaan dipaksa memutar <code>2^10</code> iterasi, dan tiap hash membawa <b>salt acaknya sendiri</b>.</p>'
    },
    {
      type: 'example',
      title: 'pkg/password.go: hash dan verifikasi bcrypt',
      lang: 'go',
      output: false,
      code: `package pkg

import "golang.org/x/crypto/bcrypt"

// HashPassword mengubah password mentah menjadi hash bcrypt.
// bcrypt.DefaultCost (10) adalah trade-off umum: cukup lambat untuk
// memperlambat brute force, cukup cepat untuk login interaktif.
func HashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hash), nil
}

// CheckPassword membandingkan password mentah dengan hash tersimpan.
// Mengembalikan false bila keduanya tidak cocok (tanpa pesan
// spesifik agar tidak membocorkan penyebab kegagalan).
func CheckPassword(hash, password string) bool {
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) == nil
}`,
      explain: [
        '<code>DefaultCost (10)</code> berarti 2^10 = 1024 iterasi per percobaan — cukup lambat untuk memperlambat brute force berulang, tetapi tetap puluhan milidetik sehingga login terasa instan bagi manusia.',
        'Salt acak tertanam di dalam string hash (bagian <code>$2a$10$</code>), sehingga dua user dengan password sama pun hash-nya berbeda — tabel pembanding siap pakai (rainbow table) tidak lagi berguna.',
        '<code>CheckPassword</code> hanya mengembalikan bool tanpa pesan spesifik: server tidak pernah memberi tahu apakah kegagalannya karena username tak dikenal atau password salah.',
        'Hash dihasilkan sekali untuk seeder (bab 3) memakai fungsi yang sama — login tidak pernah membandingkan dengan plaintext, termasuk untuk akun bawaan <code>admin</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Alur POST /auth/login Sampai Token Terbit</h3><p>Endpoint ini satu-satunya yang menerima permintaan tanpa token. Tiga langkah saja: <b>handler</b> mem-binding body JSON (gagal → 422 lewat <code>response.ValidationError</code>), lalu memanggil service; <b>service</b> memvalidasi kredensial terhadap database dan menandatangani token; <b>handler</b> membungkusnya kembali ke envelope <code>{token, user:{id,name,username,role}}</code> — persis kontrak pada dokumen perencanaan. Perhatikan bahwa <b>tidak ada sesi yang disimpan</b>: begitu token terbit, server tidak mencatat apa pun tentangnya.</p>'
    },
    {
      type: 'example',
      title: 'service.Login: baca user → bandingkan bcrypt → terbitkan token',
      lang: 'go',
      output: false,
      code: `func (s *authService) Login(ctx context.Context, username, password string) (string, *model.User, error) {
	user, err := s.users.FindByUsername(ctx, strings.TrimSpace(username))
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			// Pesan sengaja sama dengan "password salah" supaya tidak
			// bocor apakah sebuah username terdaftar atau tidak
			// (anti user-enumeration).
			return "", nil, fmt.Errorf("%w: username atau password salah", apperr.ErrUnauthorized)
		}
		return "", nil, err
	}

	// Bandingkan password mentah dengan hash tersimpan (bcrypt).
	if !pkg.CheckPassword(user.PasswordHash, password) {
		return "", nil, fmt.Errorf("%w: username atau password salah", apperr.ErrUnauthorized)
	}

	token, err := pkg.SignToken(s.secret, s.expiry, user.ID, user.Username, user.Role)
	if err != nil {
		return "", nil, err
	}
	return token, user, nil
}`,
      explain: [
        'Tiga langkah dan tidak ada query tambahan: baris user dibaca sekali, dibandingkan, lalu token ditandatangani — biaya login hanya satu pembacaan database.',
        'Username tak dikenal dan password salah diberi <b>pesan identik</b>: bila pesannya berbeda, penyerang bisa menyusun daftar username valid (user enumeration) sebelum mencoba password.',
        'Galat dibungkus <code>%w</code> bersama <code>apperr.ErrUnauthorized</code>, sehingga <code>response.RespondError</code> cukup memanggil <code>apperr.Status</code> dan otomatis menjawab 401 — service tidak menyentuh HTTP sama sekali.',
        '<code>s.secret</code> dan <code>s.expiry</code> datang dari <code>config.Load</code> (<code>JWT_SECRET</code> dan <code>JWT_EXPIRES_HOURS</code>), jadi masa berlaku token tidak pernah ditulis mati di kode.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Isi Token: Klaim sub, username, role, exp</h3><p>JWT (JSON Web Token) terdiri atas tiga bagian yang dipisahkan titik: header, payload (klaim), dan signature. Yang penting bagi kita adalah <b>klaimnya</b> — <code>sub</code> berisi id user, <code>username</code> dan <code>role</code> disertakan agar penjaga peran tidak perlu query database di tiap request, dan <code>exp</code> menentukan kapan token mati. Tanda tangannya memakai <b>HS256</b>: HMAC-SHA256 dengan satu rahasia bersama yang hanya diketahui server.</p>'
    },
    {
      type: 'example',
      title: 'pkg/token.go: Claims dan SignToken (HS256)',
      lang: 'go',
      output: false,
      code: `// Claims adalah isi JWT: sub = user id (registered claim bawaan
// library), plus username & role untuk RBAC tanpa query database.
type Claims struct {
	Username string \`json:"username"\`
	Role     string \`json:"role"\`
	jwt.RegisteredClaims
}

// SignToken menandatangani JWT untuk satu user.
// exp dihitung dari waktu SEKARANG + masa berlaku konfigurasi.
func SignToken(secret []byte, expiry time.Duration, userID uint, username, role string) (string, error) {
	now := time.Now()
	claims := &Claims{
		Username: username,
		Role:     role,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   fmt.Sprintf("%d", userID),
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(expiry)),
		}
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(secret)
}`,
      explain: [
        '<code>Username</code> dan <code>Role</code> ikut dibawa di dalam token sehingga middleware <code>RequireRole</code> bisa memeriksa peran <b>tanpa satu pun query database</b> — setiap request yang masuk bebas dari biaya membaca tabel users.',
        '<code>sub</code> adalah registered claim yang selalu berupa string, itulah sebabnya <code>Claims.UserID()</code> mengonversinya dengan <code>strconv.ParseUint</code> saat <code>GET /auth/me</code> membacanya kembali.',
        '<code>exp = sekarang + JWT_EXPIRES_HOURS</code> (24 jam bawaan): token mati otomatis tanpa server perlu menyimpan apa pun — masa berlaku adalah keputusan saat menandatangani, bukan saat memverifikasi.',
        'HS256 memakai satu rahasia bersama: server menandatangani dan memverifikasi dengan <code>JWT_SECRET</code> yang sama, sehingga tanpa secret tidak ada yang bisa membuat token yang valid.'
      ]
    },
    {
      type: 'example',
      title: 'Bentuk token setelah di-decode',
      lang: 'json',
      output: false,
      code: `{
  "header":  { "alg": "HS256", "typ": "JWT" },
  "payload": {
    "sub": "1",
    "username": "admin",
    "role": "admin",
    "iat": 1765545600,
    "exp": 1765632000
  },
  "signature": "Fb8Xy...hJ9Q   ← HMAC-SHA256 dari "header.payload"
                             dengan JWT_SECRET sebagai kunci
}

// Tiga bagian digabung: base64url(header) . base64url(payload) . signature
// Isi payload TERLIHAT oleh siapa pun yang memegang token — yang dijaga
// adalah KEBENARANNYA lewat signature, bukan kerahasiaannya.`,
      explain: [
        '<code>sub</code> datang sebagai string "1" meski user-nya bertipe angka — registered claim bawaan library JWT selalu berupa string.',
        'Mengubah isi payload — misalnya <code>"role": "cashier"</code> menjadi <code>"role": "admin"</code> — tanpa memiliki <code>JWT_SECRET</code> membuat signature invalid, dan <code>ParseToken</code> langsung menjawab 401 — inilah seluruh mekanisme keamanan JWT dalam satu kalimat.',
        '<code>iat</code> dan <code>exp</code> berupa detik sejak epoch; library yang menolak token melewati <code>exp</code> ("telat") sudah tertanam di <code>ParseToken</code>.',
        'Karena payload tidak dirahasiakan, <b>jangan pernah menaruh data sensitif</b> di dalamnya — password, alamat, atau nomor kartu tidak boleh masuk klaim meski terlihat rapi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Middleware Auth: Membaca Bearer dan Menolak 401</h3><p>Middleware <code>Auth()</code> adalah pintu gerbang semua endpoint di grup logged. Ia membaca header <code>Authorization: Bearer &lt;token&gt;</code>, memverifikasi tanda tangan sekaligus masa berlaku, lalu menyimpan klaim ke context Gin. Tiga keadaan berbeda — header kosong, token rusak, token kedaluwarsa — semuanya berhenti dengan <b>401</b> dan <code>c.Abort()</code>, sehingga handler di bawahnya tidak pernah sempat berjalan.</p>'
    },
    {
      type: 'example',
      title: 'middleware.Auth: Bearer yang menolak 401',
      lang: 'go',
      output: false,
      code: `// Auth memverifikasi Bearer token. Bila valid, klaim disimpan ke
// context sehingga handler cukup memanggil Claims(c) — tidak perlu
// membaca header atau mem-parse token lagi.
func Auth(secret []byte) gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		if !strings.HasPrefix(header, "Bearer ") {
			response.Error(c, http.StatusUnauthorized, "token tidak diberikan")
			c.Abort()
			return
		}
		raw := strings.TrimSpace(strings.TrimPrefix(header, "Bearer "))

		claims, err := pkg.ParseToken(secret, raw)
		if err != nil {
			response.Error(c, http.StatusUnauthorized, "token tidak valid atau kedaluwarsa")
			c.Abort()
			return
		}

		c.Set(keyClaims, claims)
		c.Next()
	}
}`,
      explain: [
        'Dua penolakan berbeda tetap sama-sama 401 karena maknanya sama — <b>kamu belum membuktikan diri</b>: yang pertama "token tidak diberikan" (header kosong atau bukan Bearer), yang kedua "token tidak valid atau kedaluwarsa" (signature salah, algoritma tak dikenal, atau <code>exp</code> lewat).',
        '<code>c.Abort()</code> menghentikan rantai middleware — tanpanya permintaan gagal tetap menembus ke handler dan bisa menimbulkan efek samping yang tidak diinginkan.',
        'Klaim disimpan ke context dengan <code>c.Set</code>, sehingga handler cukup memanggil <code>middleware.Claims(c)</code> — token tidak pernah diparse ulang, dan angka id yang dipakai sudah pasti diverifikasi.',
        'Middleware memakai <code>pkg.ParseToken</code> langsung, bukan service — rantai dependensi tetap handler → service → repository, tanpa middleware yang berputar-putar mengimpor service.'
      ]
    },
    {
      type: 'text',
      html: '<h3>RequireRole: Menolak dengan 403, Bukan 401</h3><p>Ini titik paling sering tertukar. <b>401 berarti "siapa kamu?"</b> — token kosong, salah, atau sudah kedaluwarsa; perbaikannya adalah login ulang. <b>403 berarti "kamu sudah dikenal, tapi peranmu tidak cukup"</b> — token valid, tetapi kasir mencoba masuk ke endpoint admin; perbaikannya bukan login ulang, melainkan meminta hak akses. Karena itu <code>RequireRole</code> menjawab 403, dan hanya menjawab 401 bila klaimnya kosong (jaring pengaman bila dipasang tanpa Auth).</p>'
    },
    {
      type: 'example',
      title: 'RequireRole dan susunan route di registerRoutes',
      lang: 'go',
      output: false,
      code: `// RequireRole hanya meneruskan request dengan peran tertentu (RBAC).
// Harus dipasang SETELAH Auth agar klaim sudah tersedia.
func RequireRole(roles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		claims := Claims(c)
		if claims == nil {
			response.Error(c, http.StatusUnauthorized, "belum login")
			c.Abort()
			return
		}
		for _, r := range roles {
			if claims.Role == r {
				c.Next()
				return
			}
		}
		response.Error(c, http.StatusForbidden, "akses ditolak: peran tidak mencukupi")
		c.Abort()
	}
}

// cmd/server/main.go — susunan route menentukan urutan middleware:
// Logging (global) → Auth (grup logged) → RequireRole (per route).
api.POST("/auth/login", d.auth.Login) // publik — tanpa token

logged := api.Group("", middleware.Auth([]byte(d.cfg.JWTSecret)))
{
	logged.GET("/auth/me", d.auth.Me)
	logged.GET("/products", d.product.List)
	logged.POST("/products", middleware.RequireRole(model.RoleAdmin), d.product.Create)
	logged.POST("/transactions", d.transaction.Create) // kasir DAN admin
	logged.GET("/reports/summary", middleware.RequireRole(model.RoleAdmin), d.report.Summary)
}`,
      explain: [
        'Grup <code>logged</code> turunan dari <code>api</code> membuat <b>token valid jadi keadaan bawaan</b> dan tanpa token jadi pengecualian yang harus ditulis eksplisit — susunan ini menutup celah "lupa pasang Auth" pada endpoint baru.',
        '<code>RequireRole</code> menerima daftar peran (variadic), jadi bila nanti ada peran ketiga cukup menambah argumennya tanpa mengubah middleware.',
        'Perhatikan route <code>/transactions</code> tanpa RequireRole: layar POS dipakai kasir DAN admin, jadi penjaga peran hanya dipasang di route yang memang tertutup untuk peran tertentu — bukan di semua route.',
        'Karena <code>RequireRole</code> menemukan klaim dari context yang diisi <code>Auth</code>, urutan pemasangan ini bukan selera: memasangnya sebelum Auth akan selalu menjawab 401 "belum login" meski token valid.'
      ]
    },
    {
      type: 'text',
      html: '<h3>JWT Tanpa Sesi di Database vs Cookie Sesi</h3><p>Perbedaan mendasarnya: dengan <b>sesi cookie</b>, server menyimpan id sesi di database (atau Redis) lalu mengirimnya lewat cookie — setiap request dibandingkan dengan tabel sesi, sehingga logout bisa menghapusnya seketika. Dengan <b>JWT</b>, server <b>tidak menyimpan apa pun</b>: token diverifikasi murni dari tanda tangannya, jadi tidak ada tabel sesi dan tidak ada biaya pembacaan per request.</p><p>Konsekuensinya perlu dipahami jujur. JWT bersifat <i>stateless</i> dan mudah diskalakan — tidak ada state bersama antar instance. Namun token yang sudah terbit <b>tidak bisa dicabut sebelum <code>exp</code></b>: "logout" di SimplePOS berarti membuang token dari penyimpanan browser, dan admin yang ingin memutus akses seorang kasir harus menunggu masa berlaku habis atau mengganti <code>JWT_SECRET</code> (yang ikut mematikan semua token). Untuk aplikasi kasir dengan dua peran dan masa berlaku 24 jam, trade-off ini wajar — aplikasi yang butuh pencabutan seketika perlu menambah daftar blokir atau kembali ke sesi tersimpan.</p>'
    },
    {
      type: 'example',
      title: 'Menguji login, token, dan penjaga peran dengan curl',
      lang: 'bash',
      output: false,
      code: `# Prasyarat: stack jalan (podman compose up --build), port API di 8081.
# Akun hasil seeder bab 3: admin/admin123 dan kasir/kasir123.

# 1) Login sebagai admin — ambil token
curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' \\
  -d '{"username":"admin","password":"admin123"}'
# → {"success":true,"data":{"token":"eyJhbGciOi...","user":{...}}}

TOKEN=$(curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' \\
  -d '{"username":"admin","password":"admin123"}' | sed -E 's/.*"token":"([^"]+)".*/\\1/')

# 2) Pakai token — profil dibaca dari klaim yang sudah diverifikasi
curl -s localhost:8081/api/v1/auth/me -H "Authorization: Bearer $TOKEN"

# 3) Tanpa token → 401 "token tidak diberikan"; token rusak → 401
curl -si localhost:8081/api/v1/products | head -1
curl -si localhost:8081/api/v1/products -H 'Authorization: Bearer bukan-jwt' | head -1

# 4) Login sebagai kasir, lalu coba endpoint admin → 403
TOKEN_KASIR=$(curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' \\
  -d '{"username":"kasir","password":"kasir123"}' | sed -E 's/.*"token":"([^"]+)".*/\\1/')
curl -si -X POST localhost:8081/api/v1/categories \\
  -H "Authorization: Bearer $TOKEN_KASIR" \\
  -H 'Content-Type: application/json' -d '{"name":"Kategori Uji"}'
# → 403 {"success":false,"message":"akses ditolak: peran tidak mencukupi"}

# 5) Password salah tetap 401 dengan pesan yang SAMA seperti username asing
curl -s -X POST localhost:8081/api/v1/auth/login \\
  -H 'Content-Type: application/json' \\
  -d '{"username":"admin","password":"salah"}'`,
      explain: [
        'Langkah 3 dan 4 memperlihatkan perbedaan yang menjadi inti bab ini: 401 tanpa/buang token, 403 dengan token kasir yang valid — keduanya punya perbaikan berbeda (login ulang vs minta hak akses).',
        '<code>sed -E</code> hanya alat cepat untuk mengekstrak token saat uji manual; pada produksi pakai pengurai JSON seperti <code>jq -r .data.token</code> agar tidak rapuh terhadap perubahan format.',
        'Uji langkah 5 memastikan desain anti user-enumeration benar-benar berjalan: pesan galat untuk password salah tidak berbeda dengan username tak dikenal.',
        'Simpan kumpulan perintah ini sebagai rutin verifikasi setiap kali mengubah middleware — perubahan pada urutan route paling sering merusak keamanan tanpa menimbulkan galat saat kompilasi.'
      ]
    },
    {
      type: 'tip',
      title: 'Satu Endpoint Publik, Sisanya Wajib Token',
      text: 'Sebagai aturan praktis: <code>POST /auth/login</code> dan <code>GET /healthz</code> adalah satu-satunya pintu tanpa token. Setiap endpoint baru yang kamu tambahkan <b>harus</b> diletakkan di dalam grup <code>logged</code> kecuali ada alasan kuat — dan bila memang publik, tulis komentar di route-nya kenapa. Celah keamanan paling umum pada REST API bukan algoritma yang lemah, melainkan satu route yang tanpa sengaja terletak di luar grup yang dijaga.'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Menyimpan Password Plaintext atau Secret di Git',
      text: 'Tabel <code>users</code> hanya boleh berisi <code>password_hash</code> — bukan password, dan bukan hash algoritma cepat seperti MD5 yang bisa dibongkar dengan GPU. Selain itu, <code>JWT_SECRET</code> yang bocor ke repository publik berarti <b>siapa pun bisa menandatangani token <code>role: admin</code> sendiri</b> tanpa pernah tahu password satu pun akun. Simpan secret di environment (lihat <code>.env.example</code>), jangan pernah mengcommit berkas <code>.env</code>, dan ganti nilai default sebelum stack dipakai selain latihan.'
    },
    {
      type: 'vocab',
      items: [
        ['JWT (JSON Web Token)', 'Token berbentuk tiga bagian (header, klaim, signature) yang ditandatangani server; siapa pun boleh membaca isinya, tetapi hanya pemegang secret yang bisa mengubahnya.'],
        ['Klaim (claim)', 'Sepasang kunci-nilai di dalam payload JWT; SimplePOS memakai sub (id user), username, role, iat, dan exp.'],
        ['HS256', 'HMAC-SHA256 — algoritma tanda tangan symmetris: satu rahasia (JWT_SECRET) dipakai untuk menandatangani sekaligus memverifikasi.'],
        ['bcrypt cost factor', 'Angka 2^k iterasi pada hash bcrypt; SimplePOS memakai DefaultCost 10 sebagai titik seimbang antara lambat bagi peretas dan cepat bagi login manusia.'],
        ['RBAC', 'Role-Based Access Control — akses ditentukan peran pengguna; di SimplePOS admin boleh mengelola data & laporan, cashier hanya berjualan dan melihat riwayatnya.'],
        ['401 vs 403', '401 = identitas belum dibuktikan (token kosong/salah/kedaluwarsa → login ulang); 403 = identitas valid tetapi peran tidak mencukupi → butuh hak akses, bukan login.'],
        ['Middleware autentikasi', 'Fungsi pembungkus yang memverifikasi token sebelum handler berjalan dan menyimpan klaim ke context — satu tempat untuk seluruh endpoint.'],
        ['Stateless auth', 'Autentikasi tanpa penyimpanan sesi di server: keadaan hidup di dalam token; konsekuensinya token tak bisa dicabut sebelum masa berlaku habis.'],
        ['User enumeration', 'Kelemahan yang membiarkan penyerang membedakan username valid dari yang tidak lewat pesan galat login yang berbeda — dicegah dengan pesan identik.']
      ]
    }
  ],
  recap: [
    'Password disimpan sebagai hash bcrypt cost 10 dengan salt acak — MD5/SHA terlalu cepat untuk password, dan tabel users tidak pernah berisi plaintext.',
    'Alur login: handler mem-binding body (gagal → 422) → service membaca user, membandingkan bcrypt, lalu menandatangani JWT berisi sub, username, role, iat, exp dengan HS256.',
    'JWT_SECRET dibaca dari environment karena siapa pun yang mengetahuinya bisa menandatangani token role admin; token tanpa sesi di database berbeda dari cookie sesi — logout hanya membuang token dari browser.',
    'Middleware Auth membaca Authorization: Bearer lalu menolak 401 untuk token kosong, salah, atau kedaluwarsa, dan menyimpan klaim ke context agar handler tidak mem-parse token lagi.',
    'RequireRole menjawab 403 (bukan 401) untuk peran yang salah: 401 = belum membuktikan diri, 403 = sudah dikenal tetapi peran tidak mencukupi — keduanya punya perbaikan berbeda.'
  ]
});
