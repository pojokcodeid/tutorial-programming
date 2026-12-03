/* ============================================================
   Pelajaran Laravel — 17: Keamanan Aplikasi Laravel (Security Hardening)
   (Tahap 15: Security Laravel)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'security-laravel',
  title: 'Keamanan Aplikasi Laravel (Security Hardening)',
  chapter: 'Kualitas, Fitur Lanjut & Keamanan',
  duration: '19 menit',
  intro: [
    'Laravel sudah memiliki perlindungan bawaan terhadap serangan web paling umum (CSRF, XSS via <code>{{ }}</code>, SQL Injection via PDO parameter binding, Mass Assignment via <code>$fillable</code>). Namun fitur keamanan tersebut tetap bisa jebol bila pengembang sengaja mem-bypass konvensi—misalnya menyambung string user ke <code>DB::raw()</code> atau mengekspos <code>APP_DEBUG=true</code> di production.',
    'Keamanan adalah pertahanan berlapis (<i>Defense in Depth</i>): selain validasi input dan otorisasi Policy pada setiap resource yang mengubah data, Anda harus menjaga kerahasiaan file <code>.env</code>, memperketat flag cookie session (<code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>), mengonfigurasi CORS secara ketat, serta menambahkan header keamanan HTTP di Nginx.',
    'Di pelajaran ini kita mengaudit seluruh risiko keamanan utama aplikasi Laravel—termasuk validasi file upload &amp; path traversal, rate limiting, audit dependensi via <code>composer audit</code>, hingga pencegahan kebocoran stack trace.'
  ],
  objectives: [
    'Mencegah serangan CSRF, XSS, SQL Injection (raw query binding), dan Mass Assignment pada kode Laravel',
    'Mengaudit seluruh endpoint mutasi data agar selalu melewati autentikasi, Policy, dan rate limiter',
    'Mengamankan konfigurasi session cookie, CORS, rahasia .env, upload file, dan HTTPS security headers',
    'Menjalankan audit kerentanan dependensi PHP secara rutin dengan composer audit'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Pertahanan Berlapis (Defense in Depth) di Aplikasi Laravel</h3><p>Setiap lapisan aplikasi memiliki tanggung jawab pengamanan tersendiri agar kegagalan satu lapisan tidak langsung membobol sistem:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 195" width="760" role="img" aria-label="Pertahanan berlapis Laravel: Nginx TLS + Security Headers -> Middleware Throttle/CSRF/CORS -> Validasi + Policy -> Eloquent Binding + Storage Privat">
        <rect x="14" y="38" width="165" height="114" rx="8" class="u-box"/>
        <text x="96" y="66" class="u-title">1. Nginx &amp; TLS</text>
        <text x="96" y="88" class="u-lbl" text-anchor="middle">HTTPS + HSTS</text>
        <text x="96" y="106" class="u-lbl" text-anchor="middle">X-Frame-Options</text>
        <text x="96" y="124" class="u-lbl" text-anchor="middle">Blokir akses .env</text>
        <text x="96" y="142" class="u-sub" text-anchor="middle">Root: public/</text>
        <line x1="183" y1="95" x2="213" y2="95" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="217" y="38" width="168" height="114" rx="8" class="u-box"/>
        <text x="301" y="66" class="u-title">2. Middleware</text>
        <text x="301" y="88" class="u-lbl" text-anchor="middle">VerifyCsrfToken</text>
        <text x="301" y="106" class="u-lbl" text-anchor="middle">Throttle RateLimiter</text>
        <text x="301" y="124" class="u-lbl" text-anchor="middle">CORS Allowed Origins</text>
        <text x="301" y="142" class="u-sub" text-anchor="middle">Cookie HttpOnly/Secure</text>
        <line x1="389" y1="95" x2="419" y2="95" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="423" y="30" width="160" height="130" rx="8" class="u-hl"/>
        <text x="503" y="58" class="u-title">3. App Layer</text>
        <text x="503" y="82" class="u-lbl" text-anchor="middle">FormRequest Rules</text>
        <text x="503" y="100" class="u-lbl" text-anchor="middle">Gate / Policy (IDOR)</text>
        <text x="503" y="118" class="u-lbl" text-anchor="middle">Blade {{ }} Escaping</text>
        <text x="503" y="140" class="u-sub" text-anchor="middle">APP_DEBUG=false</text>
        <line x1="587" y1="95" x2="617" y2="95" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="621" y="38" width="125" height="114" rx="8" class="u-box"/>
        <text x="683" y="66" class="u-title">4. Data &amp; File</text>
        <text x="683" y="88" class="u-lbl" text-anchor="middle">PDO Binding</text>
        <text x="683" y="106" class="u-lbl" text-anchor="middle">$fillable Whitelist</text>
        <text x="683" y="124" class="u-lbl" text-anchor="middle">Bcrypt / Argon2</text>
        <text x="683" y="142" class="u-sub" text-anchor="middle">Disk local privat</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 17.1</b> — Keamanan Laravel paling kuat ketika proteksi di Nginx, middleware, controller, hingga lapisan database bekerja selaras.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Parameter Binding pada Raw SQL & Whitelist Kolom Sorting (Anti SQLi)',
      lang: 'php',
      output: false,
      code: `<?php
// ❌ BERBAHAYA: Interpolasi langsung input user ke whereRaw / orderBy
$search = $request->input('q');
// DB::select("SELECT * FROM tasks WHERE title = '$search'"); // Rentan SQL Injection!

// ✅ AMAN: Selalu gunakan parameter binding (?) pada query mentah
$tasks = DB::select('SELECT id, title FROM tasks WHERE status = ? AND title LIKE ?', [
    'open',
    "%{$search}%",
]);

// ✅ AMAN untuk dynamic ORDER BY (nama kolom tidak bisa di-bind PDO, wajib whitelist!)
$sortCol = in_array($request->query('sort'), ['created_at', 'priority', 'title'], true)
    ? $request->query('sort')
    : 'created_at';
$sortDir = $request->query('dir') === 'asc' ? 'asc' : 'desc';

$sorted = Task::query()->orderBy($sortCol, $sortDir)->paginate(15);`,
      explain: [
        'PDO prepared statement hanya melindungi <b>nilai</b> (<code>WHERE title = ?</code>), tidak bisa melindungi nama kolom atau tabel! Karena itu untuk sorting dinamis (<code>?sort=...</code>), Anda wajib memvalidasi kolom terhadap daftar putih (<code>in_array(..., true)</code>).',
        'Jangan pernah melewatkan string mentah dari request ke <code>DB::raw()</code>, <code>whereRaw()</code>, atau <code>orderByRaw()</code> tanpa binding atau validasi ketat.'
      ]
    },
    {
      type: 'example',
      title: 'Konfigurasi Session Cookie Aman, Security Headers Nginx & Composer Audit',
      lang: 'bash',
      output: false,
      code: `# .env Production untuk Session Cookie & Debug
APP_ENV=production
APP_DEBUG=false
SESSION_SECURE_COOKIE=true
SESSION_HTTP_ONLY=true
SESSION_SAME_SITE=lax

# Audit kerentanan CVE pada seluruh paket vendor Composer & npm:
podman compose exec app composer audit
# Jika ada celah kritis pada paket vendor:
podman compose exec app composer update --with-all-dependencies`,
      explain: [
        '<code>SESSION_HTTP_ONLY=true</code> mencegah JavaScript (termasuk jika ada celah XSS) membaca cookie session via <code>document.cookie</code>. <code>SESSION_SECURE_COOKIE=true</code> memastikan cookie hanya dikirim melalui koneksi HTTPS terenkripsi.',
        '<code>composer audit</code> memeriksa daftar paket di <code>composer.lock</code> terhadap database advisory keamanan PHP resmi tanpa perlu layanan berbayar.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Scanner Audit Keamanan Kode & Konfigurasi Laravel',
      lang: 'html',
      hint: 'Pilih beberapa pola kode/konfigurasi berbahaya atau aman untuk melihat temuan audit dan cara mitigasinya.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 10px; }
  label { display: block; margin: 6px 0; cursor: pointer; }
  pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px; font-size: 12px; margin: 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="card">
    <div style="font-weight:700;margin-bottom:6px;">Checklist Audit Keamanan Proyek Laravel</div>
    <label><input type="checkbox" id="c1"> <code>APP_DEBUG=false</code> di environment production</label>
    <label><input type="checkbox" id="c2"> Semua endpoint mutasi punya <code>Gate::authorize()</code> / Policy (anti-IDOR)</label>
    <label><input type="checkbox" id="c3"> Sorting dinamis &amp; <code>whereRaw</code> memakai whitelist / parameter binding</label>
    <label><input type="checkbox" id="c4"> Upload file pakai disk privat / validasi <code>mimes</code> &amp; nama hash <code>store()</code></label>
    <label><input type="checkbox" id="c5"> Cookie session memakai <code>HttpOnly</code>, <code>Secure</code>, dan <code>composer audit</code> bersih</label>
  </div>
  <pre id="report"></pre>
  <script>
    var checks = [
      ['c1', 'Tinggi', 'Stack trace & variabel .env dapat bocor jika terjadi exception di production!'],
      ['c2', 'Kritis', 'IDOR: User dapat mengubah/menghapus record milik user lain cukup dengan menebak ID!'],
      ['c3', 'Kritis', 'SQL Injection: Input user pada orderBy/whereRaw memungkinkan pencurian/hapus data DB!'],
      ['c4', 'Tinggi', 'Path traversal / eksekusi file berbahaya bila nama & MIME upload tidak divalidasi!'],
      ['c5', 'Sedang', 'Risiko pembajakan session & CVE library pihak ketiga yang sudah diketahui!']
    ];
    function scan() {
      var issues = [];
      checks.forEach(function (item) {
        if (!document.getElementById(item[0]).checked) {
          issues.push('[' + item[1] + '] ' + item[2]);
        }
      });
      document.getElementById('report').textContent = issues.length === 0
        ? 'AUDIT LULUS: Semua 5 kontrol keamanan utama aktif dan terverifikasi!'
        : 'DITEMUKAN ' + issues.length + ' TEMUAN KEAMANAN:\\n- ' + issues.join('\\n- ');
    }
    checks.forEach(function (c) { document.getElementById(c[0]).onchange = scan; });
    scan();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Cegah IDOR dengan Selalu Memeriksa Kepemilikan Data lewat Policy atau Relasi User',
      text: '<p>Celah <i>Insecure Direct Object Reference (IDOR)</i> adalah bug keamanan tersering: endpoint <code>GET /tickets/15</code> mengembalikan tiket user lain hanya karena ID diganti. Selalu gunakan <code>Gate::authorize(\'view\', $ticket)</code> atau scope query lewat <code>$request->user()->tickets()->findOrFail($id)</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Mengabaikan File .env Saat Backup Publik atau Salah Konfigurasi Nginx',
      text: '<p>Di <code>examples/laravel-podman/nginx/default.conf</code>, perhatikan aturan <code>location ~ /\\.(?!well-known).* { deny all; }</code> dan <code>root /var/www/html/public;</code>. Tanpa dua aturan itu, file <code>.env</code> atau folder <code>.git</code> bisa diunduh oleh siapa saja.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['IDOR', 'Insecure Direct Object Reference: celah otorisasi ketika pengguna bisa mengakses data milik orang lain lewat manipulasi ID.'],
        ['SQL Injection', 'Serangan menyisipkan sintaks SQL melalui input pengguna akibat penggabungan string query tanpa parameter binding.'],
        ['XSS (Cross-Site Scripting)', 'Serangan menyisipkan skrip JavaScript berbahaya ke halaman web; dicegah Blade lewat escaping {{ }}.'],
        ['CSRF', 'Serangan memaksa browser pengguna mengirim request tak diinginkan ke situs tempat ia sedang login; dicegah token @csrf.'],
        ['HttpOnly & Secure Cookie', 'Flag keamanan cookie agar tak bisa dibaca JavaScript (HttpOnly) dan hanya dikirim lewat HTTPS (Secure).'],
        ['composer audit', 'Perintah Composer untuk memeriksa kerentanan keamanan (CVE) yang diketahui pada paket dependensi proyek.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Audit seluruh endpoint di <code>routes/web.php</code> dan <code>routes/api.php</code> pada proyek Anda: pastikan setiap aksi ubah/hapus dilindungi middleware auth dan Policy.</li><li>Jalankan <code>podman compose exec app composer audit</code> di proyek Podman Anda.</li><li>Periksa <code>nginx/default.conf</code> dan pastikan akses ke <code>http://localhost:8085/.env</code> ditolak dengan status <code>403</code>/<code>404</code>.</li><li><b>Checkpoint:</b> Anda mampu mengenali celah keamanan umum (XSS, CSRF, SQLi, IDOR, upload, misconfig .env) serta menerapkan mitigasinya di Laravel dan Nginx.</li></ol>'
    }
  ],
  recap: [
    'Jangan pernah menyambung input user ke raw SQL atau <code>orderBy()</code> tanpa parameter binding dan whitelist.',
    'Cegah IDOR dengan memanggil <code>Gate::authorize()</code> atau membatasi query lewat relasi <code>$request->user()</code>.',
    'Amankan session cookie (<code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>), matikan <code>APP_DEBUG=false</code> di production, dan blokir file tersembunyi di Nginx.',
    'Jalankan <code>composer audit</code> secara berkala untuk memantau kerentanan paket vendor.'
  ]
});
