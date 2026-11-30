/* ============================================================
   Pelajaran Vue.js — 26: Build & Deployment
   (Roadmap Level 14 — bab Build & Deployment)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'build-deployment',
  title: 'Build & Deployment',
  chapter: 'Build & Deployment',
  duration: '16 menit',
  intro: [
    'Selama belajar, kamu menjalankan <code>npm run dev</code> dan aplikasi langsung tampil. Namun server development melayani file mentah satu per satu, tanpa optimasi apa pun — dan tidak layak dipakai untuk pengguna nyata. <b>Build adalah proses mengubah kode sumber menjadi berkas-berkas kecil yang siap diunduh browser dengan cepat</b>: JavaScript yang dikompresi, CSS yang dipisah, gambar yang dikompresi, dan resource yang dipotong sesuai pemakaian.',
    'Pipeline modern Vue memakai <b>Vite</b> sebagai alat build: development server yang sangat cepat (ESM native) dan bundler berbasis Rollup untuk produksi. Di pelajaran ini kamu akan memahami apa yang sebenarnya terjadi di balik <code>npm run build</code>, bagaimana cara mengonfigurasi base path, environment variables, code splitting, dan bagaimana menghasilkan versi aplikasi yang siap deploy ke berbagai platform.',
    'Setelah pelajaran ini, kamu akan mampu men-deploy aplikasi Vue ke GitHub Pages, Netlify, maupun server sendiri, serta memecah masalah umum pasca-deploy seperti routing yang 404 dan resource yang tidak termuat.'
  ],
  objectives: [
    'Menjelaskan peran Vite dalam development dan produksi beserta konsep bundling, minification, dan tree shaking',
    'Mengonfigurasi <code>vite.config.js</code>: base path, alias, dan plugin',
    'Menggunakan environment variables dengan benar untuk development, staging, dan produksi',
    'Menerapkan strategi code splitting serta melakukan deployment ke beberapa platform dan menangani masalah umumnya'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Apa yang sebenarnya terjadi saat <code>npm run build</code></h3><p>Source code Vue adalah file <code>.vue</code> yang tidak bisa dibaca browser secara langsung. Build mengubahnya menjadi JavaScript biasa, menggabungkan ratusan modul menjadi sedikit berkas, menghapus kode yang tidak terpakai (tree shaking), memperpendek nama variabel (minification), dan menghasilkan berkas statis yang bisa disajikan oleh server mana pun.</p><table><thead><tr><th>Tahap</th><th>Hasil</th><th>Dampak</th></tr></thead><tbody><tr><td><b>Bundling</b></td><td>Ratusan modul → beberapa chunk</td><td>Mengurangi jumlah request HTTP</td></tr><tr><td><b>Tree shaking</b></td><td>Kode yang tidak diimpor dibuang</td><td>Berkas lebih kecil, tanpa kode mati</td></tr><tr><td><b>Minification</b></td><td>Komentar, spasi, nama panjang dihapus</td><td>Berkas jauh lebih ringan</td></tr><tr><td><b>Asset handling</b></td><td>Gambar/CSS dipisah & diberi hash</td><td>Cache browser lebih efektif</td></tr><tr><td><b>Code splitting</b></td><td>Halaman per chunk terpisah</td><td>Halaman awal dimuat lebih cepat</td></tr></tbody></table><p>Perintah bawaan Vite:</p><pre class="mini"><code>npm run dev        # development server (cepat, tanpa optimasi)
npm run build      # hasilkan ./dist (berkas produksi)
npm run preview    # menjalankan ./dist secara lokal untuk verifikasi</code></pre>`
    },
    {
      type: 'example',
      title: 'Melihat isi dist setelah build',
      lang: 'bash',
      output: false,
      code: `# Menjalankan build
$ npm run build

# vite v5.4.0 building for production...
# ✓ 142 modules transformed
# dist/index.html                       0.46 kB │ gzip:  0.30 kB
# dist/assets/index-B8h2Q1.css         14.21 kB │ gzip:  3.44 kB
# dist/assets/index-Dp4Lm9x.js        143.87 kB │ gzip: 48.12 kB
# ✓ built in 1.14s

# Struktur folder dist:
# dist/
# ├── index.html
# └── assets/
#     ├── index-B8h2Q1.css
#     ├── index-Dp4Lm9x.js
#     └── logo-Dk4n2Q.svg

# Catatan: nama berkas memiliki hash → setiap perubahan kode menghasilkan hash baru
# sehingga browser otomatis mengunduh versi terbaru (cache busting).`,
      explain: [
        'Ukuran <code>gzip</code> yang ditampilkan lebih kecil dari ukuran asli karena server mengompresi file sebelum dikirim — inilah angka yang paling relevan untuk pengguna.',
        'Hash pada nama berkas membuat cache browser otomatis menyegarkan ketika ada perubahan kode — pengguna tidak melihat versi lama setelah deploy.',
        'Sebelum mengirim ke pengguna, jalankan <code>npm run preview</code> untuk memastikan hasil build berfungsi normal (sering beda dengan mode dev).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Konfigurasi Vite: hal yang paling sering dibutuhkan</h3><p>Sebagian besar proyek hanya perlu beberapa pengaturan di <code>vite.config.js</code>: <b>base path</b> bila di-deploy di subfolder (GitHub Pages), <b>alias</b> agar bisa menulis <code>@/components</code> alih-alih <code>../../components</b>, dan <b>plugin Vue</b> yang memang wajib ada. Selain itu tersedia opsi untuk mengoptimasi bundel.</p>'
    },
    {
      type: 'example',
      title: 'vite.config.js lengkap untuk proyek nyata',
      lang: 'javascript',
      output: false,
      code: `// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],

  // Base path — penting bila aplikasi tidak disajikan dari root domain.
  // Contoh GitHub Pages: https://user.github.io/repo/ → '/repo/'
  base: process.env.VITE_BASE || '/',

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },

  build: {
    outDir: 'dist',
    sourcemap: false,            // true hanya bila butuh debugging produksi
    chunkSizeWarningLimit: 600,  // peringatan bila satu chunk melebihi 600 KB
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router', 'pinia']  // pisahkan pustaka besar
        }
      }
    }
  },

  server: {
    port: 5173,
    proxy: {
      // Development: /api/* diteruskan ke backend lokal tanpa CORS
      '/api': { target: 'http://localhost:3000', changeOrigin: true }
    }
  }
});`,
      explain: [
        '<code>base</code> wajib diatur bila aplikasi tidak berada di root — tanpanya, URL aset akan 404 di GitHub Pages atau subfolder.',
        'Alias <code>@</code> membuat import tetap terbaca meski file berada jauh di kedalaman folder — impor tidak lagi berisi rantai <code>../../</code>.',
        'Memisahkan pustaka ke chunk vendor membuat hash vendor jarang berubah, sehingga cache browser tetap valid saat kode aplikasi berubah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Environment variables: rahasia tidak boleh masuk bundel</h3><p>Aplikasi frontend berjalan di browser pengguna — <b>segala sesuatu di dalam bundel bisa dilihat siapa pun</b>. Karena itu environment variable di Vue hanya untuk konfigurasi non-rahasia: URL API publik, flag fitur, nama aplikasi. Token rahasia, kunci database, dan kredensial harus selalu ditangani server.</p><p>Vite hanya memuat variabel dengan prefiks <code>VITE_</code> dan hanya yang disebut eksplisit yang masuk ke bundle.</p>'
    },
    {
      type: 'example',
      title: 'Menggunakan env per mode dengan aman',
      lang: 'bash',
      output: false,
      code: `# .env                    # berlaku untuk semua mode
VITE_APP_NAME=Portal Belajar
VITE_API_URL=https://api.example.com

# .env.development        # hanya npm run dev
VITE_API_URL=http://localhost:3000/api
VITE_DEBUG=true

# .env.production         # hanya npm run build
VITE_API_URL=https://api.example.com
VITE_DEBUG=false

# JANGAN lakukan ini — akan terlihat semua orang di bundle:
# VITE_SECRET_KEY=abc123        # ❌ masuk ke JS publik
# API_TOKEN=abc123               # ✅ aman (tanpa prefiks VITE_ tapi tetap tidak terpakai)

// src/config.js — akses di JavaScript
export const API_URL = import.meta.env.VITE_API_URL;
export const isDev  = import.meta.env.DEV;       // true saat dev
export const isProd = import.meta.env.PROD;      // true saat build

// Penggunaan bersyarat — kode di dalam blok false dibuang oleh tree shaking
if (import.meta.env.DEV) {
  console.warn('Mode pengembangan aktif');
}`,
      explain: [
        'Variabel yang tidak diawali <code>VITE_</code> tidak akan dibacakan ke bundel — tetapi tetap tidak boleh berisi rahasia karena file <code>.env</code> sering ikut ter-commit ke Git.',
        'Tambahkan <code>.env.local</code> ke <code>.gitignore</code> untuk nilai rahasia lokal; file ini tidak pernah dikirim ke repository.',
        'Gunakan <code>import.meta.env.DEV</code>/<code>PROD</code> untuk percabangan — blok yang tidak aktif akan dibuang oleh tree shaking sehingga tidak menambah ukuran berkas.'
      ]
    },
    {
      type: 'example',
      title: 'Code splitting per rute: halaman admin tidak ikut diunduh',
      lang: 'javascript',
      output: false,
      code: `// src/router/index.js — dynamic import membuat chunk terpisah per halaman
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/',           component: () => import('@/views/Home.vue') },
    { path: '/kursus',     component: () => import('@/views/Kursus.vue') },
    { path: '/tentang',    component: () => import('@/views/Tentang.vue') },
    // Halaman admin hanya diunduh saat dikunjungi
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: 'dashboard', component: () => import('@/views/admin/Dashboard.vue') },
        { path: 'pengguna',  component: () => import('@/views/admin/Pengguna.vue') }
      ]
    }
  ]
});

// Guard global — verifikasi sebelum chunk dimuat
router.beforeEach((to) => {
  const token = localStorage.getItem('token');
  if (to.meta.requiresAuth && !token) return '/?login=required';
});

export default router;

// Hasil build:
// dist/assets/index-xxxx.js        ← chunk utama (vue, router, pinia)
// dist/assets/Home-xxxx.js         ← hanya halaman Home
// dist/assets/admin/Dashboard.js  ← hanya dimuat bila membuka /admin/dashboard`,
      explain: [
        'Arrow function dengan <code>import()</code> adalah kunci: bila ditulis <code>import Home from ...</code> biasa, modul langsung digabung ke chunk utama.',
        'Guard tetap berjalan sebelum komponen dimuat, sehingga chunk admin tidak diunduh oleh pengguna yang tidak berwenang.',
        'Untuk proyek besar, aktifkan <code>manualChunks</code> pada config agar pustaka besar (Vue, router, Pinia) berada di chunk terpisah dengan cache stabil.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: pipeline build dan deployment',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 14px; background: #f1f5f9; color: #0f172a; }
  .wrap { max-width: 780px; margin: 0 auto; }
  .bar { display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap; }
  button { padding: 7px 12px; border: 1px solid #2563eb; background: #2563eb; color: #fff;
           border-radius: 6px; cursor: pointer; font-size: 12.5px; font-weight: 600; }
  button.off { background: #fff; color: #2563eb; }
  .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
  .terminal { background: #0f172a; color: #e2e8f0; font-family: ui-monospace, monospace;
              font-size: 12px; border-radius: 8px; padding: 12px; min-height: 150px;
              white-space: pre-wrap; line-height: 1.6; }
  .g { color: #4ade80; } .y { color: #facc15; } .b { color: #60a5fa; } .d { color: #64748b; }
  .metric { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
  .chip { flex: 1; min-width: 130px; background: #f8fafc; border: 1px solid #e2e8f0;
          border-radius: 8px; padding: 9px; }
  .chip b { display: block; font-size: 17px; color: #2563eb; }
  .chip span { font-size: 11px; color: #64748b; }
  .envrow { display: flex; gap: 6px; margin-top: 10px; align-items: center; flex-wrap: wrap; }
  select { padding: 7px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; background: #fff; }
  .warn { background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c;
          border-radius: 6px; padding: 8px; font-size: 12.5px; margin-top: 10px; display: none; }
  .ok { background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534;
        border-radius: 6px; padding: 8px; font-size: 12.5px; margin-top: 10px; display: none; }
</style>
</head>
<body>
<div class="wrap">
  <div class="bar">
    <button id="btnBuild">Jalankan npm run build</button>
    <button id="btnSplit" class="off">Code splitting: OFF</button>
    <button id="btnEnv">Ganti mode env</button>
    <button id="btnDeploy">Deploy</button>
  </div>

  <div class="panel">
    <div class="terminal" id="term"><span class="d">$ menunggu perintah...</span></div>

    <div class="metric">
      <div class="chip"><b id="mTotal">—</b><span>total ukuran (gzip)</span></div>
      <div class="chip"><b id="mChunks">—</b><span>jumlah chunk</span></div>
      <div class="chip"><b id="mRequests">—</b><span>request saat load</span></div>
    </div>

    <div class="envrow">
      <label>VITE_API_URL:</label>
      <select id="envSel">
        <option value="dev">development → http://localhost:3000/api</option>
        <option value="prod">production → https://api.example.com</option>
      </select>
      <button id="btnSecret" style="background:#dc2626">Coba pakai VITE_SECRET_KEY</button>
    </div>

    <div class="warn" id="warn">⚠ VITE_SECRET_KEY masuk ke bundel → siapa pun bisa membacanya di Devtools. Simpan rahasia di server!</div>
    <div class="ok" id="ok">✓ Build selesai dan berhasil dideploy.</div>
  </div>
</div>

<script>
  var term = document.getElementById('term');
  var split = false;
  var envMode = 'dev';
  var built = false;

  function line(t) { term.innerHTML += t + "\\n"; term.scrollTop = term.scrollHeight; }
  function reset(t) { term.innerHTML = t; }

  function renderMetric() {
    var total = split ? 48 : 143;
    var chunks = split ? 4 : 1;
    var req = split ? 5 : 2;
    document.getElementById('mTotal').textContent = total + ' KB';
    document.getElementById('mChunks').textContent = chunks;
    document.getElementById('mRequests').textContent = req;
  }

  document.getElementById('btnBuild').onclick = function () {
    reset('<span class="b">$ npm run build</span>\\n');
    var url = envMode === 'dev'
      ? 'http://localhost:3000/api' : 'https://api.example.com';
    line('<span class="d">vite v5.4 building for production...</span>');
    setTimeout(function () { line('transforming modules... <span class="g">142 modules</span>'); }, 350);
    setTimeout(function () {
      if (split) {
        line('dist/assets/index-<span class="y">B8h2Q1</span>.js   <span class="g">42 KB</span>');
        line('dist/assets/vendor-<span class="y">Dp4Lm9x</span>.js  <span class="g">76 KB</span>');
        line('dist/assets/Home-<span class="y">Kk2nQ1</span>.js    <span class="g">14 KB</span>');
        line('dist/assets/Admin-<span class="y">Zx9pL2</span>.js   <span class="g">11 KB</span>  <span class="d">(lazy)</span>');
        line('dist/assets/index-<span class="y">Gg3hJ4</span>.css <span class="g">16 KB</span>');
      } else {
        line('dist/assets/index-<span class="y">All1n1</span>.js  <span class="g">143 KB</span>  <span class="d">(semua tergabung)</span>');
        line('dist/assets/index-<span class="y">Gg3hJ4</span>.css <span class="g">16 KB</span>');
      }
      line('<span class="g">✓ built in 1.14s</span>');
      line('<span class="d">VITE_API_URL = ' + url + '</span>');
      built = true;
      renderMetric();
      document.getElementById('ok').style.display = 'none';
    }, 750);
  };

  document.getElementById('btnSplit').onclick = function () {
    split = !split;
    this.textContent = 'Code splitting: ' + (split ? 'ON' : 'OFF');
    this.className = split ? '' : 'off';
    built = false;
    renderMetric();
    reset('<span class="d">$ konfigurasi berubah — jalankan build ulang</span>');
  };

  document.getElementById('btnEnv').onclick = function () {
    envMode = envMode === 'dev' ? 'prod' : 'dev';
    document.getElementById('envSel').value = envMode;
    built = false;
    reset('<span class="d">$ mode env → ' + envMode + ' — jalankan build ulang</span>');
  };

  document.getElementById('envSel').onchange = function () {
    envMode = this.value; built = false;
    reset('<span class="d">$ mode env → ' + envMode + ' — jalankan build ulang</span>');
  };

  document.getElementById('btnSecret').onclick = function () {
    var w = document.getElementById('warn');
    w.style.display = w.style.display === 'block' ? 'none' : 'block';
  };

  document.getElementById('btnDeploy').onclick = function () {
    if (!built) {
      reset('<span class="y">$ belum ada hasil build — jalankan npm run build dulu</span>');
      return;
    }
    reset('<span class="b">$ npm run build && deploy</span>\\n');
    setTimeout(function () { line('mengunggah dist/ ...'); }, 300);
    setTimeout(function () {
      line('upload: index-*.js   <span class="g">✓</span>');
      line('upload: index-*.css  <span class="g">✓</span>');
      line('upload: index.html   <span class="g">✓</span>');
      line('<span class="g">✓ deploy selesai → https://portal.example.com</span>');
      document.getElementById('ok').style.display = 'block';
    }, 800);
  };

  renderMetric();
</script>
</body>
</html>`,
      hint: 'Jalankan build, lalu nyalakan code splitting dan build ulang — bandingkan jumlah chunk dan request. Ganti mode env dan perhatikan URL API yang ikut berubah.'
    },
    {
      type: 'text',
      html: '<h3>Deployment: pilih platform sesuai kebutuhan</h3><p>Hasil build <code>dist/</code> adalah berkas statis biasa — bisa disajikan oleh server apa pun. Perbedaannya terletak pada konfigurasi routing, proses build otomatis, dan penanganan <code>.env</code>. Berikut ringkasan tiga jalur paling umum.</p><table><thead><tr><th>Platform</th><th>Cocok untuk</th><th>Hal khusus</th></tr></thead><tbody><tr><td><b>GitHub Pages</b></td><td>Dokumen & demo gratis</td><td>Atur <code>base: /nama-repo/</code>, pakai mode hash history</td></tr><tr><td><b>Netlify / Vercel</b></td><td>Produksi nyata, CI/CD otomatis</td><td>Redirect <code>/* → /index.html</code> untuk SPA history mode</td></tr><tr><td><b>Server sendiri</b></td><td>Kebutuhan internal / on-premise</td><td>Alias nginx ke <code>dist</code>, set MIME type & cache header</td></tr></tbody></table><p>Masalah pasca-deploy paling sering: <b>halaman refresh 404</b> (server tidak mengarahkan semua rute ke <code>index.html</code>), <b>resource 404</b> (base path salah di subfolder), dan <b>cache browser menampilkan versi lama</b> (HTML tidak diberi <code>no-cache</code>).</p>'
    },
    {
      type: 'example',
      title: 'Konfigurasi deploy untuk tiga jalur',
      lang: 'bash',
      output: false,
      code: `# ---------- 1) GitHub Pages (history mode → pindah ke hash mode) ----------
# src/router/index.js
#   history: createWebHashHistory()   // URL: /repo/#/kursus → aman dari 404
# vite.config.js
#   base: '/nama-repo/'

# ---------- 2) Netlify ----------
# File: netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

# SPA: semua rute jatuh ke index.html agar Vue Router yang menanganinya
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

# ---------- 3) Nginx (server sendiri) ----------
# server {
#   listen 80;
#   root /var/www/app/dist;
#   index index.html;
#
#   location / { try_files $uri $uri/ /index.html; }   # SPA fallback
#
#   location ~* \\.(js|css|svg|png)$ {
#     expires 1y; add_header Cache-Control "public, immutable";  # hash → cache aman
#   }
#   location = /index.html { add_header Cache-Control "no-cache"; } # HTML selalu segar
# }`,
      explain: [
        'Rute hash (<code>/#/kursus</code>) tidak pernah dikirim ke server, sehingga GitHub Pages tidak bisa membalas 404 — solusi paling sederhana untuk SPA di subfolder.',
        'Aturan <code>try_files ... /index.html</code> adalah kunci SPA history mode: server menyerahkan index.html untuk semua rute, lalu Vue Router mengambil alih.',
        'Berkas ber-hash diberi cache satu tahun, sementara <code>index.html</code> selalu diminta ulang — inilah kombinasi yang membuat pembaruan langsung terlihat tanpa mematikan cache.'
      ]
    },
    {
      type: 'tip',
      title: 'Checklist sebelum menekan tombol deploy',
      text: '<ol><li>Jalankan <b>build + preview lokal</b> (<code>npm run build && npm run preview</code>) — bukan hanya <code>dev</code>.</li><li>Periksa <b>console browser</b> untuk warning Vue dan error 404 pada resource.</li><li>Uji <b>refresh di setiap rute</b> utama — apakah tetap tampil atau 404?</li><li>Tentukan <b>base path</b> sesuai lokasi deploy (root vs subfolder).</li><li>Pastikan tidak ada <b>rahasia di <code>.env</code></b> yang ikut masuk bundel.</li><li>Aktifkan <b>gzip/brotli</b> di server dan periksa ukuran transfer di tab Network.</li><li>Siapkan <b>rollback</b>: simpan versi dist sebelumnya atau gunakan fitur deploy history platform.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan deployment paling merugikan',
      text: '<ul><li><b>Lupa mengatur base path</b> di subfolder → seluruh JS/CSS 404 dan halaman tampil tanpa gaya sama sekali.</li><li><b>SPA history mode tanpa fallback</b> → refresh di <code>/kursus/vue</code> membalas 404 dari server.</li><li><b>Menyimpan rahasia di <code>VITE_*</code></b> → terbaca semua orang di berkas JS hasil build.</li><li><b>Deploy dari folder yang belum dibersihkan</b> → berkas lama ikut terunggah dan menimbulkan perilaku aneh. Selalu pakai hasil <code>npm run build</code> baru.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Bundling', 'Menggabungkan banyak modul menjadi beberapa berkas siap saji untuk mengurangi jumlah request.'],
        ['Tree shaking', 'Membuang fungsi/modul yang tidak pernah diimpor agar tidak masuk berkas produksi.'],
        ['Minification', 'Menghapus komentar, spasi, dan memperpendek nama agar berkas lebih ringan.'],
        ['Code splitting', 'Membagi bundel menjadi potongan per rute/komponen yang dimuat sesuai kebutuhan.'],
        ['Chunk', 'Potongan hasil build; hash pada namanya dipakai untuk cache busting.'],
        ['Base path', 'Awalan URL aset yang disesuaikan dengan lokasi deploy (root atau subfolder).'],
        ['Environment variable', 'Nilai konfigurasi per mode; di Vite hanya yang berprefix <code>VITE_</code> yang masuk bundel.'],
        ['SPA fallback', 'Aturan server yang mengarahkan semua rute yang tidak dikenal ke <code>index.html</code>.'],
        ['Hash history', 'Mode rute dengan <code>#</code> sehingga server tidak pernah menerima path rute — aman untuk subfolder.'],
        ['Cache busting', 'Mengubah nama berkas setiap perubahan agar browser mengunduh versi terbaru.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan <code>npm run build</code> pada proyek Vue-mu, buka folder <code>dist</code>, dan identifikasi berkas mana yang berukuran paling besar — lalu pecah dengan <code>manualChunks</code>.</li><li>Buat <code>.env.development</code> dan <code>.env.production</code> berisi <code>VITE_API_URL</code> berbeda, buktikan nilainya berubah saat dev dan build.</li><li>Deploy hasil build ke GitHub Pages (pakai hash history + base path) dan uji refresh pada salah satu rute.</li><li><b>Checkpoint:</b> kamu mampu menjelaskan isi folder hasil build, mengonfigurasi Vite untuk subfolder, memisahkan rahasia dari bundel, menerapkan code splitting per rute, serta menangani 404 setelah deploy.</li></ol>'
    }
  ],
  recap: [
    '<b>Build mengubah kode sumber</b> menjadi berkas statis yang sudah dibundel, dipangkas, dan dipisah per kebutuhan; Vite menangani keduanya — dev server cepat dan bundler produksi.',
    '<code>vite.config.js</code> mengatur <b>base path</b> (subfolder), <b>alias</b> (<code>@</code>), dan optimasi bundel seperti <code>manualChunks</code>.',
    'Environment variable di frontend hanya untuk <b>konfigurasi non-rahasia</b> dengan prefiks <code>VITE_</code>; rahasia tetap di server.',
    'Code splitting dengan dynamic import mengurangi unduhan awal, sedangkan <b>SPA fallback</b> + cache header yang tepat menyelesaikan masalah 404 dan cache basi pasca-deploy.'
  ]
});
