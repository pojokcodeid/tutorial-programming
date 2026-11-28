/* ============================================================
   Pelajaran Vue.js — 16: Vue Router: Dasar Navigasi SPA
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'vue-router-dasar',
  title: 'Vue Router: Dasar Navigasi SPA',
  chapter: 'Routing & Navigasi',
  duration: '15 menit',
  intro: [
    'Di aplikasi multi-page biasa, setiap klik tautan meminta halaman baru ke server: browser membuang halaman lama, memuat ulang seluruh CSS dan JavaScript, lalu merender dari nol. <b>Single Page Application membalik cara kerjanya</b> — server mengirim satu kerangka HTML, dan sejak saat itu semua "perpindahan halaman" dikerjakan oleh JavaScript di dalam browser.',
    'Vue Router adalah resmi router untuk Vue yang mengambil alih pekerjaan itu. Ia memetakan URL ke komponen, merender komponen yang cocok di dalam <code><RouterView></code>, menandai tautan aktif pada <code><RouterLink></code>, dan menjaga riwayat browser tetap jujur lewat History API. Dengan <code>createRouter</code> dan <code>createWebHistory</code>, seluruh konfigurasi routing kamu berupa satu daftar objek route yang rapi.',
    'Pelajaran ini menempuh dasarnya berurutan: perbandingan routing SPA vs multi-page, setup router, membaca <code>$route.params</code> dan query, named routes, redirect/alias, navigasi programmatic dengan <code>useRouter().push()</code>, halaman 404 catch-all, <code>scroll behavior</code>, sampai route yang dimuat malas (lazy-loaded) agar bundle tetap ringan.'
  ],
  objectives: [
    'Membandingkan cara kerja routing multi-page dengan SPA dan menimbang konsekuensinya',
    'Menyiapkan Vue Router 4 dengan createRouter, createWebHistory, RouterLink, dan RouterView',
    'Membaca route params, query params, serta melakukan navigasi programmatik dan named route',
    'Menangani redirect, alias, 404 catch-all, scroll behavior, dan lazy-loaded route'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Multi-page vs SPA: dua cara memindahkan halaman</h3><p>Pada arsitektur <b>multi-page</b>, URL dikelola server: setiap permintaan menghasilkan HTML baru dan mereset seluruh state di browser. Pada <b>SPA</b>, URL dikelola di sisi klien: Vue Router menangkap perubahan URL, lalu menukar komponen yang tampil tanpa memuat ulang dokumen. Halaman terasa instan, state aplikasi (login, isi keranjang) tidak hilang, tapi kamu kini bertanggung jawab penuh atas hal-hal yang dulu gratis dari server.</p><table><thead><tr><th>Aspek</th><th>Multi-page</th><th>SPA dengan Vue Router</th></tr></thead><tbody><tr><td><b>Ganti halaman</b></td><td>Request penuh ke server, HTML baru</td><td>JS menukar komponen di <code><RouterView></code></td></tr><tr><td><b>Kecepatan antarhalaman</b></td><td>Tergantung jaringan tiap kali</td><td>Instan setelah bundle pertama termuat</td></tr><tr><td><b>State</b></td><td>Hilang setiap pindah halaman</td><td>Tetap hidup (store, component tree)</td></tr><tr><td><b>SEO</b></td><td>HTML unik per URL, ramah crawler</td><td>Butuh prerender/SSG untuk halaman publik</td></tr><tr><td><b>Deep link & refresh</b></td><td>Didukung otomatis oleh server</td><td>Butuh fallback server ke <code>index.html</code></td></tr><tr><td><b>Kerja developer</b></td><td>Routing jadi urusan server</td><td>Routing jadi urusan aplikasi: route, guard, 404</td></tr></tbody></table><p>Konsekuensi paling sering dilupakan: karena server tidak tahu <code>/produk/3</code>, refresh di URL itu akan 404 kecuali server dikonfigurasi melempar semua path tak dikenal kembali ke <code>index.html</code> (dibahas lengkap di pelajaran Build & Deployment).</p>'
    },
    {
      type: 'example',
      title: 'Setup: createRouter + createWebHistory',
      lang: 'javascript',
      output: false,
      code: `// npm install vue-router@4
// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/tentang', name: 'tentang', component: () => import('@/views/TentangView.vue') }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition   // tombol back → posisi gulir lama
    if (to.hash) return { el: to.hash, top: 80 }
    return { top: 0 }
  }
})

export default router

// src/main.js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

createApp(App).use(createPinia()).use(router).mount('#app')`,
      explain: [
        '<code>createWebHistory()</code> menghasilkan URL bersih (<code>/tentang</code>); alternatifnya <code>createHashHistory()</code> menghasilkan <code>/#/tentang</code> yang tidak butuh konfigurasi server apa pun.',
        'Argumen <code>import.meta.env.BASE_URL</code> membuat router sadar base path saat aplikasi di-deploy ke sub-folder, misalnya <code>/app/</code> di GitHub Pages.',
        '<code>scrollBehavior</code> menggantikan perilaku bawaan browser: tanpanya, pindah halaman meninggalkan posisi gulir halaman sebelumnya yang acak.'
      ]
    },
    {
      type: 'text',
      html: '<h3>RouterLink dan RouterView: tautan plus wadahnya</h3><p>Dua komponen ini adalah seluruh wajah Vue Router di template. <code><RouterLink></code> merender elemen <code><a></code> dengan atribut <code>href</code> asli (sehingga Ctrl+klik, status bar, dan screen reader tetap bekerja normal), namun klik biasa dicegat agar tidak memuat ulang halaman. <code><RouterView></code> adalah slot tempat komponen yang cocok dengan URL dirender.</p><p>Kelas bawaannya memudahkan styling: <code>router-link-active</code> menandai kecocokan parsial, sedangkan <code>router-link-exact-active</code> menandai kecocokan persis — keduanya dipakai langsung oleh Tailwind dengan <code>router-link-active</code> pada <code><a></code>. Untuk rute dinamis, tulis param sebagai <code>:id</code> di konfigurasi lalu baca nilainya lewat <code>$route.params.id</code>.</p>'
    },
    {
      type: 'example',
      title: 'Navigasi di template: tautan aktif dan RouterView',
      lang: 'html',
      output: false,
      code: `<!-- src/App.vue -->
<template>
  <nav>
    <RouterLink to="/">Beranda</RouterLink>
    <RouterLink to="/tentang">Tentang</RouterLink>
    <RouterLink :to="{ name: 'produk-detail', params: { id: 7 } }">
      Produk #7
    </RouterLink>
    <!-- tautan dengan query, otomatis jadi /cari?q=sepatu -->
    <RouterLink :to="{ path: '/cari', query: { q: 'sepatu' } }">Cari</RouterLink>
  </nav>

  <main>
    <RouterView />
  </main>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>`,
      explain: [
        'Objek <code>{ name, params }</code> adalah cara paling aman menulis tujuan: mengganti nama route tidak merusak tautan, sementara path literal sering lupa diperbarui.',
        'Elemen aktif otomatis menerima <code>router-link-exact-active</code>; tanpa class ini, tautan "/" akan selalu tampak aktif di semua halaman karena semua path diawali garis miring.',
        '<code><RouterView></code> tanpa nama adalah tampilan tingkat atas; nested routes nanti menambahkan RouterView lain di dalam komponen anaknya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Params, query, dan named route</h3><p>Vue Router membedakan tiga cara menempatkan data di URL. <b>Param</b> (<code>/produk/7</code>) mewakili identitas sebuah resource dan dideklarasikan sebagai <code>:id</code>. <b>Query</b> (<code>/cari?q=sepatu&urut=termurah</code>) mewakili opsi penyaringan dan tidak perlu dideklarasikan — semua kunci langsung terbaca. <b>Named route</b> bukan bagian URL, melainkan nama yang kamu berikan pada route agar tujuan navigasi tidak tergantung pada string path.</p><p>Semua itu terbaca lewat objek <code>$route</code>, atau secara Composition API melalui <code>useRoute()</code> yang mengembalikan objek reactive. Baca <code>useRoute().params.id</code> — <i>bukan</i> <code>route.params.value.id</code> — sebab objek route diganti utuh setiap navigasi, sehingga props datanya tidak perlu <code>.value</code>.</p>'
    },
    {
      type: 'example',
      title: 'Membaca URL: useRoute, useRouter, dan navigasi programmatik',
      lang: 'javascript',
      output: false,
      code: `// src/views/ProdukDetailView.vue
<template>
  <article>
    <h1>Produk #{{ id }}</h1>
    <p>Kata kunci: {{ kunci || '(kosong)' }}</p>
    <button @click="kembali">← Kembali ke daftar</button>
    <button @click="gantiUrut">Urutkan: {{ urut }}</button>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()     // reactive: baca route aktif saat ini
const router = useRouter()   // alat navigasi programmatik

const id = computed(() => route.params.id)      // selalu string
const kunci = computed(() => route.query.q ?? '')
const urut = computed(() => route.query.urut ?? 'populer')

function kembali() {
  router.push({ name: 'produk' })               // named route
}

function gantiUrut() {
  const next = urut.value === 'populer' ? 'termurah' : 'populer'
  router.replace({                              // replace: TIDAK menambah riwayat
    name: 'produk-detail',
    params: { id: id.value },
    query: { q: kunci.value, urut: next }
  })
}

// Navigasi programmatik lain yang sering dipakai:
// router.push('/tentang')      → tambah entri riwayat
// router.replace('/login')     → ganti entri riwayat (berguna setelah submit)
// router.go(-1) / router.back() → maju/mundur seperti tombol browser
// await router.push(...)       → selesai (atau ditolak) setelah navigasi rampung
</script>`,
      explain: [
        '<code>route.params.id</code> selalu berupa string; kalau dibutuhkan angka untuk perbandingan, konversi sendiri dengan <code>Number(...)</code> atau <code>Number.parseInt(..., 10)</code>.',
        '<code>router.replace()</code> dipakai untuk tujuan yang tidak layak kembali, seperti hasil submit form atau redirect setelah login — riwayat browser tidak dipenuhi entri identik.',
        'Kembalian <code>router.push</code> adalah Promise, sehingga kamu bisa menunggunya dengan <code>await</code> sebelum memuat data berdasarkan param yang baru.'
      ]
    },
    {
      type: 'example',
      title: 'Redirect, alias, 404 catch-all, dan lazy route',
      lang: 'javascript',
      output: false,
      code: `// src/router/index.js — melengkapi daftar routes
import HomeView from '@/views/HomeView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },

  // redirect: URL lama dialihkan, riwayat menampilkan tujuan barunya
  { path: '/home', redirect: { name: 'home' } },

  // alias: konten sama, URL yang berbeda tetap bisa dibuka
  { path: '/profil', alias: '/pengguna', name: 'profil', component: () => import('@/views/ProfilView.vue') },

  // dynamic segment
  { path: '/produk/:id', name: 'produk-detail', component: () => import('@/views/ProdukDetailView.vue') },

  // lazy-loaded: file terpisah, hanya diunduh saat route dikunjungi
  { path: '/laporan', name: 'laporan', component: () => import('@/views/LaporanView.vue') },

  // catch-all: HARUS paling bawah agar tidak menelan route lain
  { path: '/:pathMatch(.*)*', name: 'tidak-dikenal', component: () => import('@/views/NotFoundView.vue') }
]`,
      explain: [
        '<code>redirect</code> memindahkan pengguna ke route lain (mis. <code>/home</code> → <code>/</code>), sedangkan <code>alias</code> menyajikan komponen yang sama pada dua URL berbeda tanpa mengubah alamat.',
        'Operator <code>(): import(...)</code> membuat Vite memecah komponen menjadi chunk terpisah — inilah bentuk paling lazim dari route-level code splitting.',
        'Segmen catch-all <code>:pathMatch(.*)*</code> harus berada di akhir daftar; jika diletakkan di atas, <i>semua</i> URL akan jatuh ke halaman 404.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: router SPA — params, query, redirect, dan 404',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 6px; align-items: center; margin-bottom: 8px; }
  .addr { flex: 1; background: #0f172a; color: #38bdf8; border-radius: 6px; padding: 7px 10px;
          font-family: ui-monospace, Menlo, monospace; font-size: 12px; overflow-x: auto; white-space: nowrap; }
  .nav { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 6px 12px;
          font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip:hover { border-color: #2563eb; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .chip.mini { padding: 5px 9px; font-weight: 600; }
  .cols { display: flex; gap: 10px; }
  .card { flex: 1.2; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 130px; }
  .card h4 { margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .card .body { font-size: 13px; line-height: 1.6; }
  .tag { display: inline-block; background: #eef2ff; color: #4338ca; border-radius: 4px; padding: 2px 7px;
         font-family: ui-monospace, Menlo, monospace; font-size: 11.5px; margin-right: 4px; }
  .err { background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; border-radius: 6px; padding: 8px 10px; font-size: 12.5px; }
  #log { margin: 0; padding-left: 16px; font-family: ui-monospace, Menlo, monospace; font-size: 11.5px; line-height: 1.6;
          max-height: 130px; overflow-y: auto; color: #475569; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi Vue Router: alamat bar, tautan, dan RouterView</h3>
<div class="bar">
  <button class="chip mini" id="back">← Back</button>
  <button class="chip mini" id="fwd">Forward →</button>
  <div class="addr" id="addr">/</div>
</div>
<div class="nav" id="nav">
  <button class="chip" data-path="/">Beranda</button>
  <button class="chip" data-path="/home">/home (redirect)</button>
  <button class="chip" data-path="/produk">Produk</button>
  <button class="chip" data-path="/produk/7">Produk #7</button>
  <button class="chip" data-path="/tentang">Tentang (lazy)</button>
  <button class="chip" data-path="/cari?q=sepatu&urut=termurah">Cari (query)</button>
  <button class="chip" data-path="/halaman-tidak-ada">Salah jalan</button>
</div>
<div class="cols">
  <div class="card">
    <h4><RouterView /></h4>
    <div class="body" id="view"><b>HomeView</b><br>Komponen untuk path <span class="tag">/</span></div>
  </div>
  <div class="card">
    <h4>Log resolusi route</h4>
    <ol id="log"></ol>
  </div>
</div>
<div class="foot" id="foot">Kunjungi <b>/home</b> untuk melihat redirect, lalu <b>Salah jalan</b> untuk catch-all 404.</div>
<script>
  var ROUTES = [
    { path: '/', name: 'home', view: 'HomeView', body: 'Beranda aplikasi. Ini route exact untuk tautan "/".' },
    { path: '/produk', name: 'produk', view: 'ProdukListView', body: 'Daftar produk. Params kosong, query bisa ditambahkan.' },
    { path: '/produk/:id', name: 'produk-detail', view: 'ProdukDetailView', body: 'Detail produk berdasarkan params.id', dynamic: true },
    { path: '/tentang', name: 'tentang', view: 'TentangView', body: 'Halaman ini lazy-loaded: chunk diunduh saat pertama dikunjungi.', lazy: true },
    { path: '/cari', name: 'cari', view: 'CariView', body: 'Hasil pencarian dari query string.', query: true }
  ];
  var visited = {}, stack = ['/'], pos = 0, lazyLoaded = {};
  var addrEl = document.getElementById('addr'), viewEl = document.getElementById('view');
  var logEl = document.getElementById('log'), footEl = document.getElementById('foot');

  function log(t) {
    var li = document.createElement('li');
    li.textContent = t;
    logEl.appendChild(li);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function paintNav(path) {
    var chips = document.querySelectorAll('#nav .chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].className = 'chip' + (chips[i].getAttribute('data-path') === path ? ' on' : '');
    }
  }

  function parse(path) {
    var q = path.indexOf('?');
    var pathname = q === -1 ? path : path.slice(0, q);
    var query = {};
    if (q !== -1) {
      path.slice(q + 1).split('&').forEach(function (pair) {
        if (!pair) return;
        var kv = pair.split('=');
        query[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
      });
    }
    return { pathname: pathname, query: query };
  }

  function match(pathname) {
    for (var i = 0; i < ROUTES.length; i++) {
      var r = ROUTES[i];
      if (r.dynamic) {
        var m = pathname.match(new RegExp('^' + r.path.replace(':id', '([0-9]+)') + '$'));
        if (m) return { route: r, params: { id: m[1] } };
      } else if (r.path === pathname) {
        return { route: r, params: {} };
      }
    }
    return null;
  }

  function navigate(path, push) {
    var parts = parse(path);

    if (parts.pathname === '/home') {
      log("router.push('/home') → cocok redirect → '/'");
      path = '/';
      parts = parse('/');
    }

    var m = match(parts.pathname);
    addrEl.textContent = path;

    if (!m) {
      viewEl.innerHTML = '<div class="err"><b>404 — NotFoundView</b><br>Tidak ada route yang cocok dengan ' +
        '<span class="tag">' + parts.pathname + '</span> (catch-all :pathMatch(.*)*)</div>';
      log('tidak ada cocok → catch-all → NotFoundView');
      visited['tidak-dikenal'] = true;
      paintNav(path);
      updateFoot();
      return;
    }

    var qKeys = Object.keys(parts.query);
    var info = 'cocok ' + m.route.path + ' → name ' + m.route.name;
    if (Object.keys(m.params).length) info += ' · params.id=' + m.params.id;
    if (qKeys.length) info += ' · query ' + qKeys.map(function (k) { return k + '=' + parts.query[k]; }).join('&');
    log(info);

    var detail = '';
    if (m.params.id) detail += '<span class="tag">params.id = ' + m.params.id + '</span>';
    qKeys.forEach(function (k) {
      detail += '<span class="tag">query.' + k + ' = ' + parts.query[k] + '</span>';
    });

    if (m.route.lazy && !lazyLoaded[m.route.name]) {
      lazyLoaded[m.route.name] = true;
      log('dynamic import(() => import(...)) → chunk dimuat (' + m.route.name + ')');
    }

    viewEl.innerHTML = '<b>' + m.route.view + '</b><br>' + m.route.body + '<br><br>' + detail;
    visited[m.route.name] = true;
    paintNav(path);
    updateFoot();

    if (push) {
      stack = stack.slice(0, pos + 1);
      stack.push(path);
      pos = stack.length - 1;
    }
  }

  function updateFoot() {
    var n = Object.keys(visited).length;
    var total = ROUTES.length + 1;
    footEl.innerHTML = 'Route unik sudah dikunjungi: <b>' + n + ' dari ' + total + '</b> ' +
      '(termasuk 404). Coba tombol Back untuk melihat posisi gulir/riwayat dipulihkan.';
  }

  document.getElementById('nav').onclick = function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) return;
    navigate(btn.getAttribute('data-path'), true);
  };

  document.getElementById('back').onclick = function () {
    if (pos === 0) return;
    pos--;
    navigate(stack[pos], false);
    log('router.go(-1) → ' + stack[pos]);
  };

  document.getElementById('fwd').onclick = function () {
    if (pos >= stack.length - 1) return;
    pos++;
    navigate(stack[pos], false);
    log('router.forward() → ' + stack[pos]);
  };

  log('router siap: 5 route terdaftar + 1 catch-all');
</script>
</body>
</html>`,
      hint: 'Klik "/home (redirect)" dan "Salah jalan" untuk melihat redirect serta catch-all, buka "Produk #7" untuk membaca params, lalu tekan Back — riwayat simulasi bekerja persis seperti tombol browser.'
    },
    {
      type: 'tip',
      title: 'Empat kebiasaan yang membuat konfigurasi router awet',
      text: '<ol><li><b>Beri <code>name</code> pada setiap route</b> — navigasi tujuan selalu lewat nama, sehingga restrukturisasi path tidak merusak tautan yang sudah tersebar.</li><li><b>Satukan seluruh route di <code>src/router/index.js</code></b> — satu daftar membuat pola code splitting, guard, dan meta terlihat utuh.</li><li><b>Lazy-load semua route yang bukan halaman pertama</b> — cukup <code>component: () => import(...)</code>; bundle awal jauh lebih ringan tanpa perubahan perilaku.</li><li><b>Uji deep link</b> — setiap kali menambah route, salin URL-nya ke tab baru dan refresh. Bila gagal, masalahnya ada di konfigurasi server, bukan di router.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan router yang membuat pemula bingung',
      text: '<ul><li><b><code>useRoute()</code> bukan <code>route.value</code></b> — objek yang dikembalikan memang reactive, tapi membaca <code>route.params.id</code> langsung sudah benar; menambahkan <code>.value</code> justru membuat <code>undefined</code>.</li><li><b>Membaca <code>route.params</code> di luar computed saat komponen tidak diganti</b> — karena komponen yang sama bisa dipakai ulang untuk ID berbeda, bungkus dalam <code>computed</code> agar nilainya ikut berubah.</li><li><b>Menempatkan catch-all di urutan atas</b> — seluruh URL akan jatuh ke 404 dan route lain terlihat "hilang" tanpa sebab yang jelas.</li><li><b>Lupa fallback server</b> — <code>createWebHistory</code> menghasilkan path polos; tanpa konfigurasi <code>try_files</code> (nginx) atau <code>404.html</code> (static hosting), refresh di halaman dalam akan 404. Sementara butuh kecepatan, <code>createHashHistory</code> adalah jalan keluar tanpa konfigurasi server.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['SPA', 'Single Page Application: satu dokumen HTML yang tinggal menukar komponen, sehingga pindah halaman tidak memuat ulang halaman.'],
        ['Vue Router', 'Router resmi untuk Vue 3 (v4) yang menghubungkan URL dengan komponen lewat daftar route.'],
        ['Route', 'Satu objek pemetaan <code>path</code> → <code>component</code>, biasanya diberi <code>name</code> dan <code>meta</code>.'],
        ['createRouter / createWebHistory', 'API bawaan Vue Router 4 untuk membuat instance router; <i>WebHistory</i> memakai History API dengan URL bersih.'],
        ['RouterLink', 'Komponen tautan yang merender <code><a></code> dengan href asli tetapi mencegah reload penuh.'],
        ['RouterView', 'Komponen wadah tempat route yang cocok dengan URL saat ini dirender; bisa bertingkat pada nested routes.'],
        ['Route params', 'Bagian variabel dari path, misal <code>:id</code> pada <code>/produk/7</code>; nilainya dibaca lewat <code>$route.params</code>.'],
        ['Query string', 'Pasangan kunci-nilai setelah tanda tanya (<code>?q=sepatu</code>); bebas dipakai tanpa didaftarkan di router.'],
        ['Redirect & alias', 'Redirect mengalihkan URL ke route lain; alias menyajikan komponen yang sama pada URL kedua.'],
        ['Lazy-loaded route', 'Route yang komponennya diimpor secara dinamis sehingga diunduh saat pertama dikunjungi (code splitting per route).']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Susun router berisi minimal enam route (home, produk, detail produk, tentang, cari, 404) lengkap dengan <code>name</code>, dynamic segment <code>:id</code>, satu <code>redirect</code>, dan satu <code>alias</code>; catat bagian mana yang lazy-loaded.</li><li>Buat komponen pencarian yang menulis kata kunci ke query string dengan <code>router.replace()</code>, lalu membacanya kembali lewat <code>useRoute().query</code> — buktikan refresh di URL tersebut tetap mempertahankan kata kunci.</li><li>Implementasikan <code>scrollBehavior</code> yang mengembalikan posisi gulir saat tombol Back ditekan dan menggulir ke <code>#footer</code> ketika URL membawa hash; uji dengan halaman yang panjang.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan perbedaan SPA dan multi-page, menulis konfigurasi <code>createRouter</code> lengkap, membaca params/query, serta menempatkan catch-all 404 dan lazy route di tempat yang benar.</li></ol>'
    }
  ],
  recap: [
    'Routing SPA mengganti komponen di <code><RouterView></code> alih-alih memuat halaman baru, sehingga state tetap hidup tapi kebutuhan SEO dan fallback server menjadi tanggung jawab aplikasi.',
    'Konfigurasi inti Vue Router 4 adalah <code>createRouter({ history: createWebHistory(), routes })</code> lalu dipasang ke aplikasi dengan <code>app.use(router)</code>.',
    'Tujuan navigasi paling aman ditulis sebagai named route dengan <code>params</code> dan <code>query</code>, dibaca lewat <code>useRoute()</code>, dan dipindahkan lewat <code>push</code> atau <code>replace</code>.',
    'Route produksi memakai lazy load <code>() => import(...)</code>, satu <code>scrollBehavior</code>, serta catch-all <code>/:pathMatch(.*)*</code> di posisi paling bawah untuk 404.'
  ]
});
