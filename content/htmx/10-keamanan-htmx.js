/* ============================================================
   Pelajaran HTMX — 10: Keamanan: CSRF, XSS, Authentication, Authorization
   (Fase 5: Ekosistem, Keamanan & Arsitektur)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'keamanan-htmx',
  title: 'Keamanan HTMX: CSRF, XSS, Authentication, dan Authorization',
  chapter: 'Ekosistem, Keamanan & Arsitektur',
  duration: '22 menit',
  intro: [
    'Karena HTMX menyisipkan potongan HTML dari server langsung ke dalam DOM (menggunakan mekanisme mirip <code>innerHTML</code>) dan mengirim request mutasi (<code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) atas nama pengguna yang sedang login, aspek keamanan wajib menjadi prioritas utama sejak hari pertama.',
    'Terdapat dua kekhasan penting pada keamanan aplikasi HTMX. Pertama, perlindungan <b>XSS</b> tidak cukup hanya mencegah skrip JS liar, tetapi juga mencegah penyerang menyuntikkan atribut <code>hx-get</code> atau <code>hx-post</code> ke dalam komentar pengguna — di sinilah atribut <code>hx-disable</code> berperan. Kedua, ketika sesi login habis saat request HTMX terjadi, respons HTTP <code>302 Redirect</code> biasa justru membuat halaman login masuk ke dalam target kecil seperti baris tabel; solusinya adalah memakai header <code>HX-Redirect: /login</code>.',
    'Di pelajaran ini kita membahas keempat pilar keamanan HTMX: menyematkan token <b>CSRF</b> secara global, mencegah <b>XSS</b> (auto-escaping + <code>hx-disable</code>), menangani <b>Authentication &amp; Session Expiry</b>, serta menegakkan <b>Authorization</b> pada setiap endpoint partial.'
  ],
  objectives: [
    'Menyisipkan token CSRF secara global ke seluruh request HTMX via htmx:configRequest atau hx-headers',
    'Mencegah XSS dan injeksi atribut hx-* pada konten buatan pengguna dengan auto-escaping dan hx-disable',
    'Menangani session expiry di endpoint HTMX memakai header HX-Redirect alih-alih HTTP 302 biasa',
    'Menerapkan validasi otorisasi berbasis hak akses di setiap endpoint fragment atau partial HTML'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Empat Lapisan Keamanan pada Aplikasi HTMX</h3><p>Keamanan aplikasi HDA tetap berpegang pada prinsip keamanan web klasik, ditambah perlindungan khusus terhadap atribut hypermedia HTMX dan cara browser menangani respons AJAX:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Empat lapisan keamanan HTMX: CSRF, XSS, Session Expiry, Authorization">
        <rect x="16" y="18" width="172" height="170" rx="8" class="u-hl"/>
        <text x="102" y="44" class="u-title">1. Proteksi CSRF</text>
        <text x="102" y="68" class="u-lbl" text-anchor="middle">htmx:configRequest</text>
        <text x="102" y="84" class="u-lbl" text-anchor="middle">atau hx-headers</text>
        <text x="102" y="100" class="u-lbl" text-anchor="middle">di tag &lt;body&gt;</text>
        <text x="102" y="138" class="u-sub" text-anchor="middle">Kirim X-CSRF-Token</text>
        <text x="102" y="154" class="u-sub" text-anchor="middle">pada POST/PUT/DEL</text>

        <rect x="200" y="18" width="172" height="170" rx="8" class="u-box"/>
        <text x="286" y="44" class="u-title">2. Anti-XSS</text>
        <text x="286" y="68" class="u-lbl" text-anchor="middle">Auto-escaping di</text>
        <text x="286" y="84" class="u-lbl" text-anchor="middle">template server +</text>
        <text x="286" y="100" class="u-lbl" text-anchor="middle">hx-disable pada UGC</text>
        <text x="286" y="138" class="u-sub" text-anchor="middle">Blokir &lt;script&gt; &amp;</text>
        <text x="286" y="154" class="u-sub" text-anchor="middle">atribut hx-* liar</text>

        <rect x="384" y="18" width="172" height="170" rx="8" class="u-box"/>
        <text x="470" y="44" class="u-title">3. Session Expiry</text>
        <text x="470" y="68" class="u-lbl" text-anchor="middle">Jangan balas 302</text>
        <text x="470" y="84" class="u-lbl" text-anchor="middle">ke request AJAX;</text>
        <text x="470" y="100" class="u-lbl" text-anchor="middle">kirim HX-Redirect</text>
        <text x="470" y="138" class="u-sub" text-anchor="middle">Browser pindah penuh</text>
        <text x="470" y="154" class="u-sub" text-anchor="middle">ke halaman /login</text>

        <rect x="568" y="18" width="176" height="170" rx="8" class="u-box"/>
        <text x="656" y="44" class="u-title">4. Authorization</text>
        <text x="656" y="68" class="u-lbl" text-anchor="middle">Cek role &amp; pemilik</text>
        <text x="656" y="84" class="u-lbl" text-anchor="middle">data di SETIAP</text>
        <text x="656" y="100" class="u-lbl" text-anchor="middle">endpoint partial</text>
        <text x="656" y="138" class="u-sub" text-anchor="middle">Tolak dengan 403</text>
        <text x="656" y="154" class="u-sub" text-anchor="middle">bukan sembunyi UI</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 10.1</b> — Empat lapis keamanan inti yang harus aktif pada setiap aplikasi HTMX produksi.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Menyisipkan token CSRF global lewat htmx:configRequest atau hx-headers',
      lang: 'html',
      output: false,
      code: `<!-- Di bagian <head>, simpan token CSRF dari server dalam tag meta -->
<meta name="csrf-token" content="abc123secureTokenFromServer">

<!-- Cara 1: Sisipkan header CSRF otomatis ke setiap request non-GET via JS -->
<script>
  document.body.addEventListener('htmx:configRequest', function (evt) {
    if (evt.detail.verb !== 'get') {
      var meta = document.querySelector('meta[name="csrf-token"]');
      if (meta) {
        evt.detail.headers['X-CSRF-Token'] = meta.getAttribute('content');
      }
    }
  });
</script>

<!-- Cara 2: Deklaratif langsung pada tag <body> (diwariskan ke semua elemen anak) -->
<body hx-headers='{"X-CSRF-Token": "abc123secureTokenFromServer"}'>
  <button hx-delete="/posts/10">Hapus Artikel</button>
</body>`,
      explain: [
        'Event <code>htmx:configRequest</code> memungkinkan Anda menyematkan <code>X-CSRF-Token</code> secara terpusat satu kali saja tanpa harus menulis hidden input CSRF di setiap form dan tombol <code>hx-delete</code>.',
        'Memeriksa <code>evt.detail.verb !== \'get\'</code> memastikan token hanya dikirim untuk metode mutasi data (POST, PUT, PATCH, DELETE) dan tidak bocor pada request GET.',
        'Jika memakai Cara 2 (<code>hx-headers</code> di <code>&lt;body&gt;</code>), pastikan hanya merender token tersebut untuk halaman same-origin aplikasi Anda sendiri.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pencegahan XSS &amp; Injeksi Atribut HTMX (<code>hx-disable</code>)</h3><p>Template engine modern (seperti Go <code>html/template</code>, Jinja2, Blade, atau EJS <code>&lt;%= ... %&gt;</code>) melakukan <i>auto-escaping</i> secara default sehingga karakter <code>&lt;</code> berubah menjadi <code>&amp;lt;</code>. Namun, apabila aplikasi Anda memang harus merender HTML kaya hasil input pengguna (seperti deskripsi Markdown atau editor WYSIWYG yang disanitasi), seorang penyerang yang lolos sanitasi bisa menyisipkan <code>&lt;div hx-get="https://evil.test" hx-trigger="load"&gt;</code>.</p><p>Untuk menutup celah itu, bungkus seluruh konten buatan pengguna (<i>user-generated content</i>) dengan atribut <code>hx-disable</code>. HTMX tidak akan memproses atribut <code>hx-*</code> apa pun di dalam elemen yang bertanda <code>hx-disable</code> beserta seluruh keturunannya, dan Anda juga bisa mengaktifkan <code>htmx.config.allowEval = false</code> serta <code>htmx.config.selfRequestsOnly = true</code>.</p>'
    },
    {
      type: 'example',
      title: 'Mengamankan konten user dengan hx-disable dan menangani session expiry di server',
      lang: 'html',
      output: false,
      code: `<!-- 1. Lindungi area komentar / konten kaya buatan pengguna dari injeksi hx-* -->
<article class="comment-body" hx-disable>
  <!-- Sekalipun ada markup hx-* terselip di sini, HTMX mengabaikannya total -->
  <p>Komentar pengguna...</p>
</article>

<!-- 2. Konfigurasi ekstra HTMX di <head> untuk membatasi eval & domain eksternal -->
<meta name="htmx-config" content='{"selfRequestsOnly": true, "allowEval": false}'>`,
      explain: [
        '<code>hx-disable</code> memerintahkan HTMX untuk berhenti memindai dan mengeksekusi atribut HTMX apa pun di dalam sub-pohon DOM tersebut.',
        'Mengatur <code>selfRequestsOnly: true</code> melarang request HTMX keluar ke domain pihak ketiga, dan <code>allowEval: false</code> mematikan fitur berbasis <code>eval()</code> seperti <code>hx-vals="js:..."</code> apabila tidak dibutuhkan.'
      ]
    },
    {
      type: 'example',
      title: 'Menangani Session Expiry dan Authorization di middleware backend (Node/Express)',
      lang: 'javascript',
      output: false,
      code: `// Middleware autentikasi: tangani sesi habis dengan benar untuk HTMX vs browser biasa
function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    // Jika request berasal dari HTMX, JANGAN kirim 302 Redirect!
    if (req.headers['hx-request'] === 'true') {
      res.setHeader('HX-Redirect', '/login');
      return res.status(401).send('');
    }
    return res.redirect('/login');
  }
  next();
}

// Endpoint partial: wajib cek otorisasi kepemilikan di server!
app.delete('/tasks/:id', requireAuth, async (req, res) => {
  const task = await db.findTask(req.params.id);
  if (!task || task.ownerId !== req.session.userId) {
    return res.status(403).send('<div class="error">Akses ditolak.</div>');
  }
  await db.deleteTask(task.id);
  res.status(200).send('');
});`,
      explain: [
        'Browser menangani HTTP <code>302</code> di balik AJAX dengan mengikuti redirect secara diam-diam lalu menyisipkan HTML halaman <code>/login</code> penuh ke dalam target kecil (misalnya <code>&lt;tbody&gt;</code>)!',
        'Dengan mengirim header <code>HX-Redirect: /login</code>, HTMX menginstruksikan browser melakukan navigasi halaman penuh yang bersih ke <code>/login</code>.',
        'Jangan pernah mengandalkan penyembunyian tombol Hapus di HTML sebagai keamanan: penyerang dapat menembak <code>DELETE /tasks/99</code> lewat <code>curl</code> kapan saja, sehingga pemeriksaan kepemilikan di endpoint server mutlak wajib.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: lihat bahaya HTTP 302 vs HX-Redirect dan efek hx-disable',
      lang: 'html',
      hint: 'Uji perbedaan apa yang terjadi di UI saat sesi habis menggunakan HTTP 302 biasa dibanding HX-Redirect: /login.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
  button { padding: 7px 11px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.bad { background: #dc2626; border-color: #dc2626; color: #fff; }
  button.ok { background: #15803d; border-color: #15803d; color: #fff; }
  .frame { border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; padding: 10px; }
  .url { font-family: ui-monospace, monospace; font-size: 11.5px; background: #e2e8f0; padding: 4px 8px; border-radius: 4px; margin-bottom: 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  td, th { border: 1px solid #e2e8f0; padding: 6px; text-align: left; }
  .mini-login { background: #fef2f2; border: 1px dashed #dc2626; padding: 8px; color: #991b1b; }
  .full-login { background: #f0fdf4; border: 2px solid #16a34a; padding: 14px; border-radius: 6px; text-align: center; }
</style>
</head>
<body>
<div class="bar">
  <button id="b-302" class="bad">Simulasi Sesi Habis + HTTP 302 Biasa</button>
  <button id="b-hx" class="ok">Simulasi Sesi Habis + HX-Redirect: /login</button>
  <button id="b-rst">Reset Dashboard</button>
</div>
<div class="frame">
  <div class="url" id="url">URL: https://app.test/dashboard</div>
  <div id="app">
    <table>
      <thead><tr><th>Tugas</th><th>Status</th></tr></thead>
      <tbody id="tbody">
        <tr><td>Audit Keamanan CSRF</td><td>Aktif</td></tr>
      </tbody>
    </table>
  </div>
</div>
<script>
  var initialApp = document.getElementById('app').innerHTML;
  document.getElementById('b-302').onclick = function () {
    document.getElementById('url').textContent = 'URL: https://app.test/dashboard (TIDAK BERPINDAH)';
    document.getElementById('tbody').innerHTML =
      '<tr><td colspan="2"><div class="mini-login"><b>Bug!</b> Seluruh halaman /login (navbar + form login) terswap masuk ke dalam &lt;tbody&gt; tabel!</div></td></tr>';
  };
  document.getElementById('b-hx').onclick = function () {
    document.getElementById('url').textContent = 'URL: https://app.test/login (Full Redirect via HX-Redirect)';
    document.getElementById('app').innerHTML =
      '<div class="full-login"><b>Halaman Login Penuh</b><p>Sesi Anda telah berakhir. Silakan masuk kembali.</p></div>';
  };
  document.getElementById('b-rst').onclick = function () {
    document.getElementById('url').textContent = 'URL: https://app.test/dashboard';
    document.getElementById('app').innerHTML = initialApp;
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Aktifkan Content Security Policy (CSP) yang Ketat Bersama HTMX',
      text: '<p>Untuk ketahanan ekstra terhadap XSS, terapkan header HTTP <code>Content-Security-Policy</code> (CSP) yang melarang skrip inline liar. Jika Anda menggunakan <code>allowEval: false</code> di konfigurasi HTMX, aplikasi Anda tetap berfungsi tanpa memerlukan kata kunci berbahaya <code>unsafe-eval</code> di dalam aturan CSP.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Mengandalkan Cek Header HX-Request untuk Otorisasi',
      text: '<p>Header <code>HX-Request: true</code> dapat dipalsukan dengan mudah lewat alat seperti <code>curl</code> atau skrip pihak ketiga. Gunakan header ini semata-mata untuk menentukan format tampilan (halaman penuh vs partial), bukan untuk melewati pemeriksaan autentikasi, CSRF, atau otorisasi.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['CSRF (Cross-Site Request Forgery)', 'Serangan yang memaksa browser pengguna mengirim request mutasi tanpa izin ke aplikasi tempat ia sedang login.'],
        ['X-CSRF-Token', 'Header HTTP berisi token rahasia per sesi yang diverifikasi server pada setiap request mutasi HTMX.'],
        ['XSS (Cross-Site Scripting)', 'Kerentanan ketika markup atau skrip berbahaya dari input pengguna ikut tereksekusi di DOM browser korban.'],
        ['Auto-Escaping', 'Fitur template engine yang otomatis mengubah karakter khusus HTML (<, >, ") menjadi entitas teks aman.'],
        ['hx-disable', 'Atribut HTMX untuk menonaktifkan pemrosesan seluruh atribut hx-* di dalam area konten buatan pengguna.'],
        ['Session Expiry', 'Kondisi ketika sesi login pengguna di server kedaluwarsa saat pengguna menekan aksi HTMX di halaman.'],
        ['HX-Redirect', 'Response header HTMX yang memaksa browser berpindah halaman penuh (misal ke /login) alih-alih melakukan swap partial.'],
        ['Authorization', 'Pemeriksaan hak akses dan kepemilikan resource di sisi server pada setiap endpoint API maupun partial.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tambahkan proteksi CSRF global pada aplikasi HTMX Anda dengan menyematkan tag <code>&lt;meta name="csrf-token"&gt;</code> dan listener <code>htmx:configRequest</code> yang menyisipkan header <code>X-CSRF-Token</code>.</li><li>Buat satu bagian komentar yang merender input HTML dengan <code>hx-disable</code>, lalu uji mencoba menyisipkan <code>&lt;button hx-get="/test" hx-trigger="load"&gt;</code> dan pastikan HTMX tidak mengeksekusinya.</li><li>Simulasikan sesi habis pada endpoint yang dipanggil HTMX dan pastikan server membalas <code>HX-Redirect: /login</code> bukan HTTP <code>302</code> biasa.</li><li><b>Checkpoint:</b> pembaca mampu melindungi aplikasi HTMX dari CSRF dan XSS (termasuk injeksi <code>hx-*</code>), menangani session expiry dengan rapi lewat <code>HX-Redirect</code>, serta memvalidasi otorisasi di tiap endpoint partial.</li></ol>'
    }
  ],
  recap: [
    'Lindungi seluruh request mutasi dengan token <b>CSRF</b> yang disuntikkan secara global lewat <code>htmx:configRequest</code> atau <code>hx-headers</code> di <code>&lt;body&gt;</code>.',
    'Cegah <b>XSS</b> lewat <i>auto-escaping</i> template server, gunakan <code>hx-disable</code> pada area konten buatan pengguna, dan pertimbangkan <code>allowEval: false</code>.',
    'Saat sesi habis pada request HTMX, kembalikan header <code>HX-Redirect: /login</code> agar halaman login tidak terjebak di dalam elemen target kecil.',
    'Setiap endpoint HTML partial wajib memverifikasi autentikasi dan otorisasi kepemilikan data di sisi server.'
  ]
});
