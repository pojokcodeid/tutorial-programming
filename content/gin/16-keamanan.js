/* ============================================================
   Pelajaran Gin — 16: Keamanan Aplikasi
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-security',
  title: 'Keamanan Aplikasi',
  chapter: 'Produksi',
  duration: '14 menit',
  intro: [
    'Pelajaran 9 dan 10 sudah membahas autentikasi dan otorisasi. Tapi API yang aman berhenti lebih jauh dari sekadar login: header keamanan, proteksi terhadap payload berbahaya, batas yang mencegah penyerangan, hingga rahasia yang tidak boleh bocor ke repositori.',
    'Pelajaran ini menyusun <b>checklist keamanan</b> aplikasi Gin: security headers, rate limiting menyeluruh, validasi ketat, proteksi secret, dependensi aman, sampai kebersihan log — semuanya dipetakan ke implementasi nyata.'
  ],
  objectives: [
    'Memasang security header yang tepat',
    'Menerapkan rate limiting dan batas body',
    'Menjaga rahasia di environment variable',
    'Mengelola dependensi agar tetap aman',
    'Menjalankan checklist audit keamanan sebelum rilis'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Security header</h3><p>Beberapa header mematikan seluruh kelas serangan hanya dengan dikirim:</p>'
    },
    {
      type: 'example',
      title: 'Header keamanan wajib',
      lang: 'go',
      output: false,
      code: `func SecurityHeaders() gin.HandlerFunc {
\treturn func(c *gin.Context) {
\t\tc.Header("X-Content-Type-Options", "nosniff")   // jangan tebak ulang tipe
\t\tc.Header("X-Frame-Options", "DENY")             // larang iframe
\t\tc.Header("X-XSS-Protection", "0")               // matikan XSS filter lama
\t\tc.Header("Referrer-Policy", "no-referrer")      // jangan bocorkan URL
\t\tc.Header("Content-Security-Policy", "default-src 'none'")
\t\tc.Header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
\t\tc.Next()
\t}
}`,
      explain: [
        '<code>nosniff</code> mencegah browser mengubah tipe file yang salah tebak (anti sniffing).',
        '<code>X-Frame-Options: DENY</code> menutup celah clickjacking.',
        '<code>HSTS</code> memaksa browser memakai HTTPS selama setahun — hanya aktif bila memang HTTPS.',
        'Untuk API JSON, <code>Content-Security-Policy</code> ketat seperti <code>default-src \'none\'</code> aman diterapkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Batas body &amp; ukuran</h3><p>Tanpa batas, penyerang dapat mengirim body raksasa untuk menghabiskan memori:</p>'
    },
    {
      type: 'example',
      title: 'Batas menyeluruh + batas per endpoint',
      lang: 'go',
      output: false,
      code: `// Global: batas body umum
r.Use(func(c *gin.Context) {
\tc.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 1<<20) // 1 MB
\tc.Next()
})

// Khusus endpoint upload: lebih besar tapi tetap dibatasi
admin.POST("/products/:id/image", MaxUploadSize(2<<20), prodH.UploadImage)`,
      explain: [
        'Dua lapis: global untuk endpoint biasa, khusus untuk upload.',
        '<code>1&lt;&lt;20</code> = 1 MiB — pola Go untuk angka binary.',
        'Batas body juga membatasi durasi pemrosesan di sisi server.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Rate limiting menyeluruh</h3>'
    },
    {
      type: 'example',
      title: 'Perlindungan per endpoint sensitif',
      lang: 'text',
      output: false,
      code: `Endpoint              Batas yang disarankan    Alasan
POST /auth/login       5 req/detik per IP       anti brute force password
POST /auth/register    3 req/menit per IP       anti pembuatan akun massal
POST /forgot-password  2 req/menit per email    anti pengeboman email
Semua endpoint         100 req/detik per IP     anti abuse umum`,
      explain: [
        'Endpoint <b>autentikasi</b> paling rawan — di sinilah rate limiting paling berdampak.',
        'Batas per <b>IP</b> untuk umum, per <b>identifier</b> (email) untuk kasus tertentu.',
        'Balas dengan <code>429</code> + header <code>Retry-After</code> agar klien tahu kapan mencoba lagi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Secret di environment variable</h3>'
    },
    {
      type: 'example',
      title: 'Konfigurasi yang benar',
      lang: 'bash',
      output: false,
      code: `# .env.example (di-commit — TANPA nilai asli)
APP_PORT=8080
DB_HOST=localhost
DB_USER=ginapi
DB_PASSWORD=
JWT_SECRET=

# .env (di-gitignore — nilai asli, tidak pernah di-commit)
JWT_SECRET=a8f5c2e91b7d4f6a0c3e8b5d2f1a9c7e

# Di kode — baca sekali saat startup
secret := os.Getenv("JWT_SECRET")
if secret == "" {
\tlog.Fatal("JWT_SECRET wajib diset")
}`,
      explain: [
        '<code>.env.example</code> mendokumentasikan variabel yang dibutuhkan tanpa membocorkan nilainya.',
        'Aplikasi <b>gagal cepat</b> saat secret kosong — lebih baik mati saat startup daripada jalan dengan rahasia lemah.',
        'Kejar skrip: pastikan <code>.env</code> masuk <code>.gitignore</code> sejak baris pertama.'
      ]
    },
    {
      type: 'warn',
      title: 'Jika secret pernah ter-commit',
      text: '<ol><li><b>Rotasi</b> secret itu sekarang juga — commit history tetap bisa dibaca siapa pun.</li><li>Bersihkan history (mis. <code>git filter-repo</code>) hanya sebagai langkah lanjutan.</li><li>Tambahkan secret scanning (gitleaks/trufflehog) ke CI.</li></ol>'
    },
    {
      type: 'text',
      html: '<h3>Dependensi aman</h3>'
    },
    {
      type: 'example',
      title: 'Memeriksa celah di dependensi',
      lang: 'bash',
      output: false,
      code: `# Daftar dependensi + versi
go list -m all

# Periksa dikenal punya vulnerability (Go 1.21+)
govulncheck ./...

# Perbarui ke versi aman
go get github.com/gin-gonic/gin@latest
go mod tidy`,
      explain: [
        '<code>govulncheck</code> menandai dependensi yang memanggil fungsi berlemah — lebih akurat daripada sekadar mencocokkan versi.',
        'Jalankan di CI agar regresi keamanan terdeteksi otomatis.',
        '<code>go mod tidy</code> membersihkan dependensi yang tidak terpakai setelah update.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kebersihan log</h3>'
    },
    {
      type: 'example',
      title: 'Apa yang boleh dan tidak boleh masuk log',
      lang: 'text',
      output: false,
      code: `BOLEH                          DILARANG
---------                      ---------
request ID + method + path     password / PIN
status code + durasi           JWT / refresh token
user ID (dari claims)          nomor kartu / OTP
error internal (server-side)   isi body request lengkap
error code                     connection string DB`,
      explain: [
        'Log sering diakses lebih banyak orang daripada database — anggap log sebagai data sensitif.',
        'Bila perlu menyimpan token untuk investigasi, simpan <b>hash/prefix</b> saja (mis. 8 karakter pertama).',
        'Middleware logging yang menulis body request adalah penyebab kebocoran paling umum.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mode produksi</h3>'
    },
    {
      type: 'example',
      title: 'Menyiapkan Gin untuk produksi',
      lang: 'go',
      output: false,
      code: `func main() {
\tif os.Getenv("APP_ENV") == "production" {
\t\tgin.SetMode(gin.ReleaseMode) // matikan debug log warna-warni
\t}
\tr := gin.New()
\t// gunakan logging kustom (Pelajaran 6), bukan gin.Logger() bawaan
\tr.Use(middleware.Recovery(), middleware.RequestID(), middleware.Logging())
\t// ...
}`,
      explain: [
        '<code>ReleaseMode</code> mengurangi noise log dan sedikit mempercepat routing.',
        'Mode debug memudahkan pengembangan — jangan tertinggal di produksi.',
        'Recovery + RequestID + Logging tetap dipasang manual agar urutannya benar.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Checklist audit sebelum rilis</h3>'
    },
    {
      type: 'example',
      title: '12 pemeriksaan keamanan',
      lang: 'text',
      output: false,
      code: `[ ] 1.  Password di-hash bcrypt, bukan SHA/plaintext
[ ] 2.  JWT secret dari env, bukan hardcoded
[ ] 3.  Endpoint admin semua punya RequireRole
[ ] 4.  Ownership diperiksa pada resource per user
[ ] 5.  Query memakai placeholder ? (tanpa string gabungan)
[ ] 6.  Rate limit aktif di endpoint login/register
[ ] 7.  Batas body + batas upload terpasang
[ ] 8.  Security header dikirim di semua response
[ ] 9.  Error internal tidak bocor ke client
[ ] 10. .env tidak masuk git; secret pernah bocor -> sudah dirotasi
[ ] 11. govulncheck bersih; dependensi terbaru
[ ] 12. Log bebas dari password/token/body sensitif`,
      explain: [
        'Cetak checklist ini dan centang satu per satu setiap rilis — keamanan adalah kebiasaan, bukan proyek sekali jalan.',
        'Setiap poin merujuk pelajaran yang sudah dibahas: 9/10 (authz), 11 (query), 6 (rate limit), 16 (header/log).',
        'Simpan sebagai bagian dari Definition of Done tim.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: periksa keamanan sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api

# 1) Pastikan .env tidak masuk git
git check-ignore -v .env || echo "PERINGATAN: .env tidak di-ignore"

# 2) Cari hardcoded secret di kode
grep -rn "jwt-secret\|admin12345\|password.*=" --include="*.go" internal/ cmd/ \\
  | grep -v "_test.go" | head

# 3) Jalankan (saat go terpasang)
go vet ./...
# govulncheck ./...   # jika terpasang

# 4) Periksa security header di running container
podman compose up --build -d api db seed
curl -si http://localhost:8080/health | head -15

# 5) Rate limit login tetap aktif
for i in $(seq 1 12); do
  curl -s -o /dev/null -w '%{http_code} ' -X POST \\
    http://localhost:8080/api/v1/auth/login \\
    -H "Content-Type: application/json" -d '{"username":"x","password":"y"}'
done; echo`,
      explain: [
        'Pemeriksaan 1–2 menangkap kebocoran secret paling umum sebelum sampai ke produksi.',
        'Pemeriksaan 4 membuktikan security header benar-benar terkirim.',
        'Loop terakhir menunjukkan sebagian respons <code>429</code> — rate limit login aktif.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Secret hardcode di kode sumber.</li><li>Rate limit tidak dipasang di endpoint login.</li><li>Log menulis body request lengkap (berisi password).</li><li>Dependensi tidak pernah diperbarui — celah lama tetap terbuka.</li><li>Menganggap HTTPS dari proxy sudah cukup tanpa header keamanan.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Security header', 'Header yang menutup celah sisi client (nosniff, HSTS, CSP).'],
        ['Brute force', 'Menebak password dengan mencoba berkali-kali.'],
        ['Secret', 'Nilai rahasia (JWT key, password DB) yang wajib dirotasi.'],
        ['govulncheck', 'Alat pemeriksa vulnerability Go.'],
        ['Rotasi', 'Mengganti secret lama dengan yang baru.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pasang <code>SecurityHeaders</code> sebagai middleware global dan jelaskan tiap header.</li><li>Beri batas 3 percobaan per menit untuk endpoint lupa password.</li><li>Mengapa log yang memuat body request berbahaya?</li><li>Langkah apa saja bila JWT secret bocor ke repository publik?</li><li>Jalankan checklist 12 poin terhadap proyekmu sendiri — poin mana yang belum terpenuhi?</li></ol>'
    }
  ],
  recap: [
    'Security header (nosniff, X-Frame-Options, HSTS, CSP) mematikan celah client-side.',
    'Batas body global + batas khusus upload; rate limit ketat di endpoint autentikasi.',
    'Secret hanya di <b>environment variable</b>; bila bocor → rotasi segera.',
    '<code>govulncheck</code> menjaga dependensi bebas vulnerability.',
    'Log bebas password/token; <code>gin.SetMode(ReleaseMode)</code> di produksi.',
    'Gunakan <b>checklist 12 poin</b> sebelum setiap rilis.'
  ]
});
