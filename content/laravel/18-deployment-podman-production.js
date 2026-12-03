/* ============================================================
   Pelajaran Laravel — 18: Deployment, Podman Compose & Production Readiness
   (Tahap 16: Deployment dan Production Readiness)
   ============================================================ */
'use strict';

window.LARAVEL_LESSONS = window.LARAVEL_LESSONS || [];

window.LARAVEL_LESSONS.push({
  id: 'deployment-podman-production',
  title: 'Deployment, Podman Compose & Production Readiness',
  chapter: 'Produksi, Arsitektur & Capstone',
  duration: '20 menit',
  intro: [
    'Aplikasi yang berjalan mulus di laptop belum tentu siap menghadapi trafik pengguna nyata. Di lingkungan produksi, <code>php artisan serve</code> tidak layak dipakai—aplikasi Laravel dijalankan di belakang <b>Nginx + PHP-FPM</b> dengan ekstensi PHP lengkap, OPcache aktif, permission direktori <code>storage/</code> dan <code>bootstrap/cache/</code> yang tepat, serta <i>document root</i> wajib mengarah ke folder <code>public/</code>.',
    'Mengemas aplikasi dengan <b>Podman</b> menyatukan seluruh dependensi runtime ke dalam image yang identik antara tahap testing, staging, dan server produksi: container <code>web</code> (Nginx), <code>app</code> (PHP-FPM), <code>worker</code> (queue), <code>scheduler</code>, <code>db</code> (MariaDB), dan <code>redis</code>.',
    'Di pelajaran ini kita membahas checklist rilis produksi: <code>composer install --no-dev --optimize-autoloader</code>, <code>php artisan optimize</code>, migrasi terkontrol, health check <code>/up</code>, graceful restart worker (<code>queue:restart</code>), backup &amp; uji restore database, CI pipeline dasar, serta strategi rollback aman.'
  ],
  objectives: [
    'Menyiapkan konfigurasi produksi Laravel (APP_DEBUG=false, optimize cache, composer --no-dev, permission storage)',
    'Menjalankan arsitektur multi-container Podman (Nginx + PHP-FPM + Worker + Scheduler + MariaDB + Redis)',
    'Mengelola health check (/up), graceful worker restart, backup & restore MariaDB, serta pipeline CI dasar',
    'Merancang prosedur deployment dan rollback aman termasuk pertimbangan migrasi database'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Arsitektur Produksi Laravel dengan Podman Compose</h3><p>Pada <code>examples/laravel-podman/compose.yaml</code>, setiap tanggung jawab dipecah ke container tersendiri sehingga mudah dipantau log-nya dan di-restart tanpa saling menjatuhkan:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 210" width="760" role="img" aria-label="Arsitektur container Podman Laravel: Client ke Nginx (8085) lalu FastCGI ke PHP-FPM app, dibantu worker dan scheduler yang terhubung ke MariaDB dan Redis">
        <rect x="14" y="54" width="132" height="90" rx="8" class="u-box"/>
        <text x="80" y="84" class="u-title">Nginx (web)</text>
        <text x="80" y="106" class="u-lbl" text-anchor="middle">Port :8085 -> :80</text>
        <text x="80" y="124" class="u-sub" text-anchor="middle">root: public/</text>
        <line x1="150" y1="99" x2="188" y2="99" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="192" y="20" width="170" height="84" rx="8" class="u-hl"/>
        <text x="277" y="48" class="u-title">PHP-FPM (app)</text>
        <text x="277" y="68" class="u-lbl" text-anchor="middle">FastCGI :9000 + OPcache</text>
        <text x="277" y="86" class="u-sub" text-anchor="middle">Health: GET /up</text>

        <rect x="192" y="114" width="170" height="76" rx="8" class="u-box"/>
        <text x="277" y="140" class="u-title">Worker &amp; Scheduler</text>
        <text x="277" y="160" class="u-lbl" text-anchor="middle">queue:work redis</text>
        <text x="277" y="176" class="u-sub" text-anchor="middle">schedule:work</text>

        <line x1="366" y1="62" x2="430" y2="62" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="366" y1="152" x2="430" y2="152" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="434" y="20" width="146" height="84" rx="8" class="u-box"/>
        <text x="507" y="50" class="u-title">MariaDB 11.4</text>
        <text x="507" y="72" class="u-lbl" text-anchor="middle">Volume db-data</text>
        <text x="507" y="90" class="u-sub" text-anchor="middle">Backup &amp; Restore</text>

        <rect x="434" y="114" width="146" height="76" rx="8" class="u-box"/>
        <text x="507" y="140" class="u-title">Redis 7.4</text>
        <text x="507" y="160" class="u-lbl" text-anchor="middle">Cache + Session</text>
        <text x="507" y="176" class="u-sub" text-anchor="middle">Queue + RateLimit</text>

        <rect x="598" y="54" width="148" height="90" rx="8" class="u-box"/>
        <text x="672" y="82" class="u-title">Observability</text>
        <text x="672" y="104" class="u-lbl" text-anchor="middle">podman compose logs</text>
        <text x="672" y="124" class="u-sub" text-anchor="middle">CI/CD Test + Rollback</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 18.1</b> — Pemisahan container <code>web</code>, <code>app</code>, <code>worker</code>, <code>scheduler</code>, <code>db</code>, dan <code>redis</code> memudahkan pembaruan dan pemantauan di Podman.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Urutan Perintah Deployment Produksi, Graceful Restart & Backup/Restore DB',
      lang: 'bash',
      output: false,
      code: `# 1. Build aset frontend & instal dependensi produksi tanpa dev-packages
npm ci && npm run build
composer install --no-dev --optimize-autoloader

# 2. Pastikan izin folder writable oleh user www-data (PHP-FPM)
chown -R www-data:www-data storage bootstrap/cache
chmod -R ug+rwx storage bootstrap/cache

# 3. Backup MariaDB di Podman sebelum menjalankan migrasi baru!
podman compose exec db mariadb-dump -uroot -proot-local laravel_app > backup_pre_deploy.sql
# Cara menguji restore ke database latihan:
# podman compose exec -T db mariadb -uroot -proot-local laravel_app < backup_pre_deploy.sql

# 4. Jalankan migrasi, segarkan cache framework, dan restart worker secara graceful
podman compose exec app php artisan migrate --force
podman compose exec app php artisan optimize
podman compose exec app php artisan queue:restart`,
      explain: [
        '<code>composer install --no-dev --optimize-autoloader</code> membuang paket dev (PHPUnit/Faker/Debugbar) dan menyusun peta kelas statis agar autoloading PHP jauh lebih cepat.',
        'Selalu lakukan backup database <i>sebelum</i> menjalankan <code>php artisan migrate --force</code> di server produksi agar Anda punya titik pemulihan jika migrasi baru bermasalah.',
        '<code>php artisan optimize</code> mengompilasi cache konfigurasi, route, view, dan event sekaligus—mempercepat boot setiap request PHP-FPM.'
      ]
    },
    {
      type: 'example',
      title: 'Pipeline CI Dasar (GitHub Actions) untuk Automated Test & Audit Sebelum Deploy',
      lang: 'yaml',
      output: false,
      code: `# .github/workflows/ci.yml
name: Laravel CI
on: [push, pull_request]

jobs:
  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.4'
          extensions: mbstring, pdo_sqlite, bcmath
      - run: cp .env.example .env && composer install --prefer-dist --no-progress
      - run: php artisan key:generate
      - run: php artisan test
      - run: composer audit`,
      explain: [
        'Pipeline CI memastikan setiap pull request otomatis lolos seluruh suite <code>php artisan test</code> dan bebas kerentanan <code>composer audit</code> sebelum boleh di-merge dan di-deploy.',
        'Memakai ekstensi <code>pdo_sqlite</code> in-memory di CI membuat ratusan Feature Test berjalan sangat cepat tanpa menunggu container database terpisah, meski untuk proyek kritis Anda tetap bisa menambahkan service MariaDB.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Simulator Pre-Flight Check & Rollback Deployment',
      lang: 'html',
      hint: 'Centang langkah kesiapan produksi untuk melihat status Health Check /up dan skor kesiapan rilis aplikasi Laravel.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 10px; }
  label { display: block; margin: 5px 0; cursor: pointer; }
  pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px; font-size: 12px; margin: 0; overflow-x: auto; }
</style>
</head>
<body>
  <div class="card">
    <div style="font-weight:700;margin-bottom:6px;">Production Readiness Pre-Flight Check</div>
    <label><input type="checkbox" id="p1" checked> Nginx root mengarah ke <code>public/</code> &amp; <code>APP_DEBUG=false</code></label>
    <label><input type="checkbox" id="p2" checked> Permission <code>storage/</code> dan <code>bootstrap/cache/</code> writable oleh <code>www-data</code></label>
    <label><input type="checkbox" id="p3"> Jalankan <code>php artisan optimize</code> &amp; <code>composer install --no-dev</code></label>
    <label><input type="checkbox" id="p4"> Backup DB diambil sebelum <code>migrate --force</code> (migrasi backward-compatible)</label>
    <label><input type="checkbox" id="p5"> Worker &amp; Scheduler aktif + jalankan <code>queue:restart</code> pasca-deploy</label>
  </div>
  <pre id="out"></pre>
  <script>
    var items = [
      ['p1', 'BLOKIR: Risiko kebocoran .env atau stack trace!'],
      ['p2', 'ERROR 500: Laravel gagal menulis file log / cache Blade!'],
      ['p3', 'PERINGATAN: Boot request lambat karena membaca puluhan file config & route tiap hit.'],
      ['p4', 'RISIKO TINGGI: Jika rilis baru gagal, rollback kode tidak punya backup data aman.'],
      ['p5', 'BUG TERSEMBUNYI: Worker masih menjalankan kode Job versi lama di memori!']
    ];
    function evalProd() {
      var warn = [];
      items.forEach(function (it) {
        if (!document.getElementById(it[0]).checked) warn.push('- ' + it[1]);
      });
      document.getElementById('out').textContent = warn.length === 0
        ? 'GET /up -> 200 OK ("Application up")\\nSTATUS: SIAP PRODUKSI! Seluruh container & worker sinkron.'
        : 'STATUS BELUM OPTIMAL (' + (5 - warn.length) + '/5 lulus):\\n' + warn.join('\\n');
    }
    items.forEach(function (it) { document.getElementById(it[0]).onchange = evalProd; });
    evalProd();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Rancang Migrasi Database Agar Backward-Compatible untuk Zero-Downtime Rollback',
      text: '<p>Jangan langsung menghapus atau mengganti nama kolom di migrasi pada rilis yang sama saat kode lama masih mungkin berjalan atau di-rollback! Terapkan pola <i>expand-and-contract</i>: Rilis 1 tambah kolom baru dan tulis ke dua kolom; Rilis 2 baca hanya kolom baru; Rilis 3 baru hapus kolom lama setelah stabil.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Jalankan php artisan optimize di Dalam Dockerfile Build Tanpa Env Produksi',
      text: '<p><code>php artisan config:cache</code> membekukan nilai <code>.env</code> saat perintah dijalankan. Jika Anda mengeksekusinya saat <code>podman build</code> (ketika <code>APP_KEY</code> dan <code>DB_HOST</code> produksi belum disuntikkan), konfigurasi kosong akan ter-cache! Jalankan <code>optimize</code> di script entrypoint atau langkah deploy setelah environment aktif.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['PHP-FPM', 'FastCGI Process Manager untuk PHP yang menangani pool worker request dari Nginx di produksi.'],
        ['php artisan optimize', 'Perintah gabungan untuk mengompilasi cache config, route, view, dan event agar request lebih cepat.'],
        ['Health Check (/up)', 'Endpoint bawaan Laravel 11+ untuk memastikan aplikasi PHP dan framework merespons sehat bagi load balancer/Podman.'],
        ['Graceful Restart', 'Penghentian ulang worker (queue:restart) secara halus setelah pekerjaan yang sedang berjalan selesai tuntas.'],
        ['Zero-Downtime Rollback', 'Kemampuan mengembalikan versi kode sebelumnya tanpa merusak skema database yang sedang aktif.'],
        ['CI/CD Pipeline', 'Otomasi pengujian (php artisan test, audit) dan deployment setiap ada perubahan kode di repositori Git.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Periksa seluruh service di <code>examples/laravel-podman/compose.yaml</code> dan jalankan <code>podman compose ps</code> untuk memastikan <code>db</code>, <code>redis</code>, <code>app</code>, <code>web</code>, <code>worker</code>, dan <code>scheduler</code> sehat.</li><li>Uji endpoint health check <code>curl -i http://localhost:8085/up</code> serta buat backup MariaDB memakai <code>mariadb-dump</code> lalu uji restore-nya.</li><li>Jalankan <code>php artisan optimize</code> lalu <code>php artisan optimize:clear</code> di container <code>app</code> dan amati perbedaannya di <code>php artisan about</code>.</li><li><b>Checkpoint:</b> Anda mampu menyiapkan, men-deploy, memantau, mem-backup, dan melakukan rollback aplikasi Laravel di lingkungan Podman/VPS dengan aman.</li></ol>'
    }
  ],
  recap: [
    'Di produksi, layani Laravel lewat <b>Nginx + PHP-FPM</b> dengan <i>document root</i> wajib menunjuk ke <code>public/</code> dan <code>APP_DEBUG=false</code>.',
    'Gunakan <code>composer install --no-dev --optimize-autoloader</code> dan <code>php artisan optimize</code> setelah environment produksi tersedia.',
    'Selalu ambil backup database sebelum <code>migrate --force</code> dan rancang migrasi agar aman di-rollback.',
    'Pastikan proses <code>worker</code> dan <code>scheduler</code> dipantau serta di-restart (<code>queue:restart</code>) pada setiap rilis baru.'
  ]
});
