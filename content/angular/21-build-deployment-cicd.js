/* ============================================================
   Pelajaran Angular — 21: Build, Deployment & CI/CD
   (Roadmap Level 17 — bab Build, Deploy & Capstone)
   ============================================================ */
'use strict';

window.ANGULAR_LESSONS = window.ANGULAR_LESSONS || [];

window.ANGULAR_LESSONS.push({
  id: 'build-deployment-cicd',
  title: 'Build, Deployment & CI/CD',
  chapter: 'Build, Deploy & Capstone',
  duration: '24 menit',
  intro: [
    'Aplikasi yang berjalan mulus di <code>ng serve</code> belum siap menyapa pengguna sebelum melewati proses <b>production build</b> dan konfigurasi server yang tepat. Perintah <code>ng build</code> mengaktifkan optimasi penuh — minifikasi, dead-code elimination, hashing nama file untuk cache-busting, dan pengecekan <i>bundle budget</i> — lalu menaruh berkas statis siap saji di folder <code>dist/</code>.',
    'Karena Angular SPA menggunakan routing sisi klien (misalnya pengguna langsung membuka atau me-refresh URL <code>/employees/42</code>), web server seperti <b>Nginx</b> atau <b>Apache</b> wajib dikonfigurasi dengan <b>SPA fallback routing</b> ke <code>index.html</code> agar tidak mengembalikan 404. Di lingkungan container, pola terbaik adalah <b>multi-stage Docker / Podman</b>: tahap pertama membangun bundel dengan Node.js, tahap kedua menyajikan hasilnya lewat Nginx ringan lengkap dengan reverse proxy ke backend API.',
    'Di bagian akhir kita menyusun pipeline <b>CI/CD</b> otomatis (GitHub Actions / GitLab CI) yang menjalankan instalasi dependensi deterministik, lint, unit/E2E test, build, penyimpanan artifact, hingga strategi deploy dan rollback dasar.'
  ],
  objectives: [
    'Membedakan build development vs production, konfigurasi environment, bundle size budget, source maps, dan runtime config',
    'Mengonfigurasi web server (Nginx / Apache) dengan SPA fallback routing, reverse proxy API, kompresi, HTTPS, dan cache headers',
    'Membuat Containerfile / Dockerfile multi-stage yang ringan dan aman dijalankan di Docker maupun Podman',
    'Merancang pipeline CI/CD (install, lint, test, build, artifact, deploy, dan rollback dasar)'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Development vs Production Build &amp; Runtime Config</h3><p>Menjalankan <code>ng build</code> pada Angular modern defaultnya memakai konfigurasi <code>production</code>: file diberi content hash (<code>main-8F2K9A.js</code>) agar browser aman meng-cache aset secara agresif (<i>long-lived cache</i>), sedangkan <code>index.html</code> diset tanpa cache permanen supaya pengguna selalu mendapat referensi chunk terbaru setelah deploy.</p><table><thead><tr><th>Aspek</th><th>Development (ng serve)</th><th>Production (ng build)</th></tr></thead><tbody><tr><td><b>Output &amp; Ukuran</b></td><td>Di memori, source map lengkap untuk debug cepat</td><td>Berkas statis di <code>dist/&lt;app&gt;/browser</code>, terminifikasi &amp; tree-shaken</td></tr><tr><td><b>Environment</b></td><td><code>environment.development.ts</code></td><td><code>environment.ts</code> via <code>fileReplacements</code> di <code>angular.json</code></td></tr><tr><td><b>Source Maps</b></td><td>Aktif penuh</td><td>Dimatikan (atau <code>hidden</code> jika dikirim ke error tracker seperti Sentry)</td></tr><tr><td><b>Runtime Config</b></td><td>Hardcode URL dev lokal</td><td>Opsional: muat <code>/assets/config.json</code> sebelum bootstrap agar 1 image Docker bisa dipakai di staging &amp; prod</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Konfigurasi Nginx (SPA Fallback, Reverse Proxy API, Gzip & Cache Headers)',
      lang: 'nginx',
      output: false,
      code: `# nginx.conf — Menyajikan hasil ng build Angular + Reverse Proxy API
server {
  listen 80;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;

  # Kompresi Gzip untuk memperkecil transfer JS/CSS/JSON
  gzip on;
  gzip_types text/plain text/css application/javascript application/json image/svg+xml;

  # 1. File index.html TIDAK boleh di-cache lama agar rilis baru langsung terbaca
  location = /index.html {
    add_header Cache-Control "no-cache, no-store, must-revalidate";
  }

  # 2. Bundle JS/CSS ber-hash dari Angular aman di-cache 1 tahun
  location ~* \\.(?:js|css|woff2|svg|png|webp)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }

  # 3. Reverse proxy ke backend API (hindari CORS & sembunyikan port internal)
  location /api/ {
    proxy_pass http://backend-api:8080/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  # 4. SPA Fallback Routing: semua rute Angular diarahkan ke index.html
  location / {
    try_files $uri $uri/ /index.html;
  }
}`,
      explain: [
        'Baris <code>try_files $uri $uri/ /index.html;</code> adalah kunci SPA fallback: jika pengguna me-refresh <code>/employees/42</code>, Nginx yang tidak menemukan file fisik tersebut mengembalikan <code>index.html</code> agar Angular Router mengambil alih.',
        'Memisahkan aturan cache antara <code>index.html</code> (<code>no-cache</code>) dan file ber-hash <code>*.js/*.css</code> (<code>immutable</code> 1 tahun) mencegah pengguna terjebak memakai versi aplikasi lama setelah deploy.',
        'Di belakang HTTPS (TLS via reverse proxy / Cloudflare / Certbot), blok <code>/api/</code> meneruskan request dari origin yang sama sehingga integrasi cookie <code>HttpOnly</code> bebas masalah CORS.'
      ]
    },
    {
      type: 'example',
      title: 'Containerfile / Dockerfile Multi-Stage (Docker / Podman) & Pipeline CI/CD GitHub Actions',
      lang: 'yaml',
      output: false,
      code: `# === Containerfile (jalan identik di Docker maupun Podman) ===
# Stage 1: Build Angular dengan Node LTS
# FROM node:22-alpine AS builder
# WORKDIR /app
# COPY package*.json ./
# RUN npm ci
# COPY . .
# RUN npm run build
#
# Stage 2: Sajikan hasil statis dengan Nginx non-root / ringan
# FROM nginx:1.27-alpine
# COPY nginx.conf /etc/nginx/conf.d/default.conf
# COPY --from=builder /app/dist/angular-learning/browser /usr/share/nginx/html
# EXPOSE 80

# === .github/workflows/ci-cd.yml ===
name: Angular CI/CD
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  verify-and-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx ng lint
      - run: npx ng test --watch=false --browsers=ChromeHeadless
      - run: npx ng build --configuration=production
      - uses: actions/upload-artifact@v4
        with:
          name: angular-dist
          path: dist/angular-learning/browser`,
      explain: [
        'Build multi-stage membuat image container produksi sangat kecil (~45 MB) karena Node.js dan <code>node_modules</code> tidak ikut terbawa ke stage Nginx.',
        'Di pipeline CI/CD, selalu pakai <code>npm ci</code> (bukan <code>npm install</code>) agar versi seluruh paket persis sama dengan <code>package-lock.json</code>.',
        'Menyimpan hasil build sebagai <b>Artifact</b> (atau container image bertag commit SHA) memudahkan proses <b>rollback</b> cepat dengan cukup mengembalikan artifact atau tag image versi sebelumnya.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Pipeline Build, Nginx SPA Fallback & Cache Header Inspector',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  button { padding: 6px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  button.primary { background: #dd0031; color: #fff; border-color: #dd0031; }
  .box { background: #0f172a; color: #e2e8f0; border-radius: 8px; padding: 10px; font-family: monospace; font-size: 11.5px; min-height: 125px; white-space: pre-wrap; line-height: 1.5; }
</style>
</head>
<body>
<div class="bar">
  <button class="primary" id="bSpa">Uji Refresh /employees/42 (Nginx)</button>
  <button id="bCache">Cek Cache Header index.html vs main.js</button>
  <button id="bCi">Jalankan CI/CD Pipeline</button>
</div>
<div class="box" id="out">Pilih salah satu simulasi deployment &amp; CI/CD di atas.</div>
<script>
  document.getElementById('bSpa').onclick = function () {
    document.getElementById('out').textContent =
      'GET /employees/42 HTTP/1.1\\n' +
      '-> Nginx cek file fisik /usr/share/nginx/html/employees/42 (tidak ada)\\n' +
      '-> try_files $uri $uri/ /index.html aktif!\\n' +
      '<- 200 OK (mengembalikan index.html, lalu Angular Router merender EmployeeDetailComponent)';
  };
  document.getElementById('bCache').onclick = function () {
    document.getElementById('out').textContent =
      '[1] GET /index.html\\n    Cache-Control: no-cache, no-store, must-revalidate (selalu cek versi terbaru)\\n\\n' +
      '[2] GET /main-K9A2F8.js\\n    Cache-Control: public, max-age=31536000, immutable (aman di-cache 1 tahun)';
  };
  document.getElementById('bCi').onclick = function () {
    var out = document.getElementById('out');
    var steps = [
      '1/5 npm ci ... OK (lockfile match)',
      '2/5 ng lint ... OK (0 errors)',
      '3/5 ng test --watch=false --browsers=ChromeHeadless ... OK (32/32 passed)',
      '4/5 ng build --configuration=production ... OK (dist/angular-learning/browser, 162 kB)',
      '5/5 Upload Artifact & Deploy tag v1.4.2 (Rollback siap ke v1.4.1)'
    ];
    out.textContent = 'Memulai GitHub Actions CI/CD...\\n';
    var i = 0;
    var t = setInterval(function () {
      if (i >= steps.length) { clearInterval(t); return; }
      out.textContent += steps[i++] + '\\n';
    }, 280);
  };
</script>
</body>
</html>`,
      hint: 'Uji perilaku Nginx try_files saat me-refresh rute dalam aplikasi, bandingkan header cache, dan jalankan simulasi tahapan CI/CD.'
    },
    {
      type: 'tip',
      title: 'Manfaatkan runtime config (/assets/config.json) jika memakai satu Docker image untuk banyak environment',
      text: '<p>Dalam pipeline container modern, kita membangun satu Docker image yang sama lalu menjalankannya di Staging dan Production. Muat berkas <code>/assets/config.json</code> (di-mount dari ConfigMap/volume container) lewat <code>fetch</code> di <code>provideAppInitializer</code> agar URL API dapat diganti tanpa mem-build ulang Angular.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan lupa mengonfigurasi SPA fallback di static hosting, Nginx, atau Apache',
      text: '<p>Jika halaman utama terbuka normal tetapi menekan Refresh (F5) di URL <code>/users/5</code> memunculkan <b>404 Not Found</b> dari server, penyebabnya hampir pasti server belum memiliki aturan fallback ke <code>index.html</code> (<code>try_files</code> di Nginx atau <code>FallbackResource /index.html</code> di Apache).</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Bundle Budget', 'Batas ukuran maksimal berkas build di <code>angular.json</code> yang memberi peringatan/gagal build bila bundle membengkak.'],
        ['SPA Fallback Routing', 'Aturan web server agar seluruh path URL yang tidak cocok dengan file fisik diarahkan kembali ke <code>index.html</code>.'],
        ['Multi-stage Build', 'Teknik Dockerfile/Containerfile memakai dua tahap (build dengan Node lalu sajikan statis dengan Nginx) agar image akhir super kecil.'],
        ['Reverse Proxy', 'Konfigurasi web server untuk meneruskan permintaan <code>/api/*</code> secara internal ke layanan backend tanpa mengekspos port backend.'],
        ['Cache-Busting Hash', 'Penambahan hash unik pada nama file JS/CSS (<code>main-XYZ.js</code>) agar browser otomatis mengunduh versi baru saat deploy.'],
        ['Runtime Config', 'Konfigurasi JSON eksternal yang dimuat saat startup aplikasi sehingga URL API bisa diubah tanpa build ulang.'],
        ['CI/CD Pipeline', 'Alur otomatis (lint, test, build, artifact, deploy) setiap ada perubahan kode di repositori Git.'],
        ['Rollback', 'Proses mengembalikan aplikasi ke rilis stabil sebelumnya (via artifact atau tag container image) bila deploy baru bermasalah.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan <code>ng build --configuration=production</code> dan periksa daftar file serta ukuran chunk di folder <code>dist/</code> serta aturan <code>budgets</code> di <code>angular.json</code>.</li><li>Tulis file <code>nginx.conf</code> (atau <code>.htaccess</code> Apache) lengkap dengan <code>try_files</code> SPA fallback, blok reverse proxy <code>/api/</code>, gzip compression, dan cache header terpisah untuk <code>index.html</code> vs aset ber-hash.</li><li>Susun <code>Containerfile</code> multi-stage (dapat dijalankan dengan <code>podman build</code> / <code>docker build</code>) serta berkas workflow <code>.github/workflows/ci-cd.yml</code> berisi tahap lint, unit test, build, dan upload artifact.</li><li><b>Checkpoint:</b> kamu mampu mengemas aplikasi Angular untuk produksi, menyajikannya di balik web server/container dengan SPA routing yang benar, dan mengotomatisasi rilis lewat CI/CD.</li></ol>'
    }
  ],
  recap: [
    'Production build (<code>ng build</code>) melakukan optimasi penuh, hashing aset, dan pemeriksaan bundle budget ke folder <code>dist/</code>.',
    'Web server (Nginx/Apache) wajib mengarahkan path rute klien ke <code>index.html</code> (SPA fallback) dan memisahkan kebijakan cache antara <code>index.html</code> dengan file ber-hash.',
    'Container multi-stage (Docker/Podman) menjaga ukuran image tetap minimal dan siap dipadukan dengan reverse proxy <code>/api/</code> serta HTTPS.',
    'Pipeline CI/CD memastikan setiap commit melewati <code>npm ci</code>, lint, test, dan build terukur sebelum dirilis atau di-rollback.'
  ]
});
