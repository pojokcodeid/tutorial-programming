/* ============================================================
   Pelajaran Laravel — 01: Pengenalan Laravel, Struktur Proyek & Setup Podman
   (Tahap 0: Mengenal Laravel dan Menyiapkan Lingkungan)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'pengenalan-env-podman',
  title: 'Pengenalan Laravel, Struktur Proyek & Setup Podman',
  chapter: 'Fondasi & Setup',
  duration: '18 menit',
  intro: [
    '<b>Laravel</b> adalah framework web PHP modern yang mengutamakan kejelasan sintaks, konvensi yang konsisten, serta kelengkapan fitur bawaan—mulai dari routing, ORM (Eloquent), sistem antrean, hingga pengujian otomatis. Dengan asumsi Anda sudah mengenal dasar PHP dan SQL, fokus kita adalah cara kerja arsitektur Laravel dan ekosistemnya.',
    'Alih-alih menginstal PHP, Composer, MariaDB, dan Redis langsung di sistem operasi host (yang sering bentrok versi antarproyek), kita menyiapkan lingkungan belajar yang bersih dan portabel menggunakan <b>Podman</b> dan <code>podman compose</code>.',
    'Pada pelajaran pembuka ini kita membedah siklus hidup request-response Laravel, fungsi tiap direktori utama proyek, pengelolaan konfigurasi melalui <code>.env</code> dan folder <code>config/</code>, perbedaan environment <i>local</i>/<i>testing</i>/<i>production</i>, serta penggunaan Artisan CLI.'
  ],
  objectives: [
    'Menjelaskan peran Laravel sebagai full-stack framework PHP dan siklus hidup request dari public/index.php hingga response',
    'Menjalankan proyek Laravel berbasis Podman (PHP-FPM, Nginx, MariaDB, Redis) tanpa instalasi PHP lokal di host',
    'Membedakan fungsi direktori utama (app, bootstrap, config, database, public, resources, routes, storage, tests)',
    'Mengelola file .env, folder config/, serta menjalankan perintah dasar Artisan CLI'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Siklus Hidup Request Laravel &amp; Struktur Direktori</h3><p>Setiap permintaan HTTP ke aplikasi Laravel selalu masuk melalui satu titik gerbang: <code>public/index.php</code>. File ini memuat autoloader Composer, mem-boot instance aplikasi dari <code>bootstrap/app.php</code>, meneruskan request ke HTTP Kernel (menjalankan middleware global), mencocokkan route, mengeksekusi controller, lalu mengirim response kembali ke browser.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 210" width="760" role="img" aria-label="Alur Request Lifecycle Laravel dari Nginx ke public/index.php, Bootstrap, Middleware, Router, Controller dan Response">
        <rect x="14" y="48" width="120" height="94" rx="8" class="u-box"/>
        <text x="74" y="76" class="u-title">1. Client/Nginx</text>
        <text x="74" y="98" class="u-lbl" text-anchor="middle">FastCGI ke</text>
        <text x="74" y="116" class="u-sub" text-anchor="middle">public/index.php</text>
        <line x1="138" y1="95" x2="170" y2="95" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="174" y="48" width="136" height="94" rx="8" class="u-box"/>
        <text x="242" y="76" class="u-title">2. Bootstrap</text>
        <text x="242" y="98" class="u-lbl" text-anchor="middle">bootstrap/app.php</text>
        <text x="242" y="116" class="u-sub" text-anchor="middle">Load .env &amp; config</text>
        <line x1="314" y1="95" x2="346" y2="95" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="350" y="38" width="176" height="114" rx="8" class="u-hl"/>
        <text x="438" y="68" class="u-title">3. HTTP Kernel &amp; Router</text>
        <text x="438" y="90" class="u-lbl" text-anchor="middle">Global &amp; Route Middleware</text>
        <text x="438" y="108" class="u-lbl" text-anchor="middle">routes/web.php &amp; api.php</text>
        <text x="438" y="130" class="u-sub" text-anchor="middle">Service Container DI</text>
        <line x1="530" y1="95" x2="562" y2="95" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="566" y="48" width="180" height="94" rx="8" class="u-box"/>
        <text x="656" y="76" class="u-title">4. Controller &amp; View</text>
        <text x="656" y="98" class="u-lbl" text-anchor="middle">Model / Eloquent / Logic</text>
        <text x="656" y="116" class="u-sub" text-anchor="middle">Blade / JSON Response</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — Seluruh request masuk melalui <code>public/index.php</code> sehingga file sensitif seperti <code>.env</code> tidak pernah terekspos ke publik.</figcaption></figure><table><thead><tr><th>Direktori</th><th>Tanggung Jawab Utama</th></tr></thead><tbody><tr><td><code>app/</code></td><td>Kode inti aplikasi: Controller, Model, Request, Policy, Service, Event, Job</td></tr><tr><td><code>bootstrap/</code></td><td>File inisialisasi framework (<code>app.php</code>) &amp; cache kompilasi (<code>bootstrap/cache/</code>)</td></tr><tr><td><code>config/</code></td><td>File konfigurasi terstruktur (<code>app.php</code>, <code>database.php</code>, <code>filesystems.php</code>, dll.)</td></tr><tr><td><code>database/</code></td><td>Migration skema tabel, Model Factory, dan Database Seeder</td></tr><tr><td><code>public/</code></td><td><b>Document root</b> web server: <code>index.php</code>, aset hasil build Vite, symlink <code>storage</code></td></tr><tr><td><code>resources/</code></td><td>Template Blade (<code>views/</code>), file mentah CSS/JS untuk Vite, dan file bahasa</td></tr><tr><td><code>routes/</code></td><td>Definisi route: <code>web.php</code>, <code>api.php</code>, <code>console.php</code></td></tr><tr><td><code>storage/</code></td><td>File unggahan lokal, log aplikasi (<code>storage/logs/laravel.log</code>), cache, dan session file</td></tr><tr><td><code>tests/</code></td><td>Suite automated test (<code>Feature/</code> dan <code>Unit/</code>) dengan PHPUnit atau Pest</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Membuat dan menjalankan lab Laravel dengan Podman Compose',
      lang: 'bash',
      output: false,
      code: `# 1. Masuk ke contoh proyek Podman yang disediakan di repo ini
cd examples/laravel-podman
cp .env.example .env

# 2. Bangun image PHP-FPM + jalankan Nginx, MariaDB, Redis, Worker, Scheduler
podman compose up --build -d

# 3. Pantau proses bootstrap Composer & migrasi awal
podman compose logs -f app

# 4. Uji perintah Artisan CLI di dalam container app
podman compose exec app php artisan list
podman compose exec app php artisan route:list
podman compose exec app php artisan make:controller DemoTaskController`,
      explain: [
        'Dengan <code>podman compose</code>, seluruh stack (PHP 8.4 FPM, Nginx, MariaDB 11.4, Redis 7.4, Queue Worker, dan Scheduler) terisolasi rapi dalam container tanpa mengotori sistem operasi host.',
        'Perintah <code>podman compose exec app php artisan ...</code> menjalankan Artisan CLI langsung di dalam container <code>app</code> yang sudah memiliki PHP, Composer, dan ekstensi database lengkap.',
        'Jika Anda memiliki PHP + Composer di host dan ingin membuat proyek terpisah tanpa container, alternatif resminya adalah <code>composer create-project laravel/laravel nama-proyek</code> lalu menjalankan <code>php artisan serve</code>.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Konfigurasi <code>.env</code>, <code>config/</code>, dan Environment</h3><p>Laravel memisahkan nilai sensitif/spesifik mesin (seperti password database atau API key) ke dalam file <code>.env</code>, sementara file di dalam <code>config/*.php</code> membaca nilai tersebut memakai helper <code>env('KEY', 'default')</code>.</p><table><thead><tr><th>Environment</th><th><code>APP_ENV</code></th><th><code>APP_DEBUG</code></th><th>Karakteristik Utama</th></tr></thead><tbody><tr><td><b>Local</b></td><td><code>local</code></td><td><code>true</code></td><td>Menampilkan detail stack trace saat error untuk debugging cepat</td></tr><tr><td><b>Testing</b></td><td><code>testing</code></td><td><code>true</code></td><td>Memakai <code>phpunit.xml</code> (biasanya SQLite in-memory atau DB terpisah)</td></tr><tr><td><b>Production</b></td><td><code>production</code></td><td><code>false</code></td><td>Detail error disembunyikan dari publik, config &amp; route di-cache</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Cara benar membaca konfigurasi di kode aplikasi (config() vs env())',
      lang: 'php',
      output: false,
      code: `<?php
// config/app.php (bagian konfigurasi)
return [
    'name' => env('APP_NAME', 'Laravel'),
    'env' => env('APP_ENV', 'production'),
    'debug' => (bool) env('APP_DEBUG', false),
    'timezone' => 'Asia/Jakarta',
];

// Di Controller atau Service: SELALU gunakan config(), jangan env()
$appName = config('app.name');
$dbConnection = config('database.default');`,
      explain: [
        'Saat Anda menjalankan <code>php artisan config:cache</code> di production, Laravel menggabungkan semua file <code>config/*.php</code> dan berhenti membaca file <code>.env</code> pada setiap request.',
        'Karena itu, pemanggilan langsung <code>env()</code> di luar folder <code>config/</code> akan mengembalikan <code>null</code> ketika cache konfigurasi aktif. Biasakan membungkus variabel lingkungan di <code>config/</code> dan memanggil <code>config()</code> di kode bisnis.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Inspektor Environment & Lifecycle Laravel',
      lang: 'html',
      hint: 'Ubah mode environment dan aktifkan config:cache untuk melihat perilaku APP_DEBUG, pembacaan env() vs config(), dan alur request.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  label { display: block; font-weight: 600; margin: 8px 0 4px; font-size: 12px; }
  select, input[type="checkbox"] { font-size: 12.5px; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; }
  .ok { background: #dcfce7; color: #166534; }
  .warn { background: #fef3c7; color: #92400e; }
  .err { background: #fee2e2; color: #991b1b; }
  pre { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; margin: 8px 0 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="row">
    <div class="card">
      <div style="font-weight:700;">Pengaturan .env &amp; Optimasi</div>
      <label>APP_ENV</label>
      <select id="envSel">
        <option value="local">local</option>
        <option value="testing">testing</option>
        <option value="production">production</option>
      </select>
      <label><input type="checkbox" id="debugChk" checked> APP_DEBUG=true</label>
      <label><input type="checkbox" id="cacheChk"> Jalankan php artisan config:cache</label>
      <pre id="envCode"></pre>
    </div>
    <div class="card">
      <div style="font-weight:700;margin-bottom:8px;">Hasil Runtime Request</div>
      <div>Status Keamanan Error: <span id="errBadge" class="badge"></span></div>
      <div style="margin-top:8px;"><code>config('app.name')</code>: <b id="cfgOut"></b></div>
      <div style="margin-top:6px;"><code>env('APP_NAME')</code> di Controller: <b id="envOut"></b></div>
      <p id="advice" style="margin-top:10px;color:#475569;font-size:12px;"></p>
    </div>
  </div>
  <script>
    var envSel = document.getElementById('envSel');
    var debugChk = document.getElementById('debugChk');
    var cacheChk = document.getElementById('cacheChk');
    function render() {
      var env = envSel.value;
      var dbg = debugChk.checked;
      var cached = cacheChk.checked;
      document.getElementById('envCode').textContent =
        'APP_ENV=' + env + '\\nAPP_DEBUG=' + dbg + '\\nAPP_NAME="Helpdesk Lab"\\nDB_HOST=db';
      var badge = document.getElementById('errBadge');
      if (env === 'production' && dbg) {
        badge.className = 'badge err';
        badge.textContent = 'BAHAYA: Stack trace bocor ke publik!';
      } else if (env === 'production') {
        badge.className = 'badge ok';
        badge.textContent = 'AMAN: Halaman error generik 500';
      } else {
        badge.className = 'badge warn';
        badge.textContent = dbg ? 'DEV: Detail stack trace tampil' : 'DEV: Debug nonaktif';
      }
      document.getElementById('cfgOut').textContent = '"Helpdesk Lab" (selalu terbaca)';
      document.getElementById('envOut').textContent = cached ? 'null (karena config:cache aktif!)' : '"Helpdesk Lab"';
      document.getElementById('advice').textContent = cached
        ? 'Saat config:cache aktif, Laravel hanya membaca file cache hasil kompilasi config/*.php, bukan .env.'
        : 'Selama config:cache belum dijalankan, env() masih membaca .env, tetapi tetap gunakan config() agar siap produksi.';
    }
    envSel.onchange = debugChk.onchange = cacheChk.onchange = render;
    render();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan php artisan about untuk Diagnosa Cepat Lingkungan',
      text: '<p>Jalankan <code>podman compose exec app php artisan about</code> untuk melihat ringkasan lengkap versi PHP, versi Laravel, status cache (config/route/view), driver cache/session/queue, hingga zona waktu hanya dalam satu layar.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Commit File .env atau Mengarahkan Document Root ke Root Proyek',
      text: '<p>File <code>.env</code> berisi kunci enkripsi (<code>APP_KEY</code>) dan kredensial database sehingga wajib diabaikan di <code>.gitignore</code>. Selain itu, pastikan Nginx/Apache selalu mengarahkan <code>root</code> ke folder <code>public/</code>—mengarahkan web server ke folder root proyek akan membuka akses langsung ke file <code>.env</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Artisan CLI', 'Antarmuka baris perintah bawaan Laravel untuk generator kode, migrasi database, queue worker, dan optimasi.'],
        ['Composer', 'Dependency manager PHP yang mengelola pustaka vendor serta file autoloader proyek Laravel.'],
        ['Podman Compose', 'Alat orkestrasi container rootless untuk menyalakan stack PHP-FPM, Nginx, MariaDB, dan Redis bersamaan.'],
        ['Document Root (public/)', 'Satu-satunya direktori proyek yang boleh diakses langsung oleh web server dari internet.'],
        ['.env', 'File konfigurasi spesifik lingkungan lokal/server yang tidak boleh dimasukkan ke repositori Git.'],
        ['APP_KEY', 'Kunci rahasia 32-byte untuk enkripsi cookie, session, dan signed payload Laravel.'],
        ['bootstrap/app.php', 'Titik perakitan instance aplikasi Laravel, routing, middleware, dan exception handler pada versi modern.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan lab Podman di <code>examples/laravel-podman</code> menggunakan <code>podman compose up --build -d</code> dan pastikan <code>http://localhost:8085/up</code> merespons status sehat.</li><li>Jalankan <code>podman compose exec app php artisan list</code> dan amati kelompok perintah seperti <code>make:*</code>, <code>migrate:*</code>, dan <code>route:*</code>.</li><li>Ubah <code>APP_NAME</code> di file <code>.env</code> lalu periksa hasilnya lewat <code>php artisan tinker</code> dengan mengetik <code>config(\'app.name\')</code>.</li><li><b>Checkpoint:</b> Anda memahami alur request dari Nginx ke <code>public/index.php</code>, fungsi 9 direktori utama Laravel, dan cara aman mengelola konfigurasi environment.</li></ol>'
    }
  ],
  recap: [
    'Seluruh request Laravel masuk melalui <code>public/index.php</code> dan dirakit melalui <code>bootstrap/app.php</code>.',
    'Podman Compose memudahkan menjalankan stack PHP 8.4 FPM, Nginx, MariaDB, dan Redis tanpa menginstal PHP di mesin host.',
    'Gunakan <code>.env</code> untuk rahasia per-mesin dan selalu akses nilainya via <code>config()</code>, bukan <code>env()</code> di kode aplikasi.',
    'Environment <code>production</code> wajib menyetel <code>APP_DEBUG=false</code> agar stack trace tidak bocor ke pengguna.'
  ]
});
