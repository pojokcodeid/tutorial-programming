/* ============================================================
   Pelajaran Vue.js — 17: Vue Router: Nested Routes, Guards & Protected Route
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'vue-router-lanjutan',
  title: 'Vue Router: Nested Routes, Guards & Protected Route',
  chapter: 'Routing & Navigasi',
  duration: '17 menit',
  intro: [
    'Halaman nyata jarang berbentuk satu kotak kosong. Dashboard punya sidebar, isinya punya tab, dan tiap tab punya konten sendiri — semuanya di balik satu URL yang berubah-ubah. <b>Nested routes</b> memodelkan struktur itu: route induk menyediakan layout, route anak mengisi bagian dalamnya lewat <code><RouterView></code> bertingkat.',
    'Lapisan kedua adalah <b>navigation guard</b>, semacam lampu lalu lintas antar route. Sebelum URL benar-benar berganti, Vue Router memanggil serangkaian fungsi yang boleh mengizinkan, menunda, membatalkan, atau mengalihkan navigasi. Dari sekadar mencatat "halaman sudah ganti" dengan <code>afterEach</code> sampai memblokir pengguna yang belum login, seluruhnya lewat mekanisme yang sama.',
    'Pelajaran ini menyusun ketiganya menjadi satu sistem: nested routes bertingkat, route meta plus guard global/per-route/komponen, dan pola <b>protected route</b> yang mengembalikan pengguna ke tujuan awal setelah login. Semuanya dipraktikkan lewat Mini Project <b>Multi-page SPA</b> — Home, Login, Dashboard, Profile, detail item berdasarkan ID, 404, dan halaman yang hanya boleh dibuka pengguna terautentikasi.'
  ],
  objectives: [
    'Menyusun nested routes dan menempatkan <RouterView> bertingkat pada layout serta anaknya',
    'Menandai route dengan meta lalu memasang guard global, per-route, dan komponen',
    'Membangun alur autentikasi dengan beforeEach yang mengembalikan pengguna ke tujuan asalnya',
    'Merangkai Mini Project Multi-page SPA lengkap dengan lazy load detail, 404, dan protected route'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Nested routes: satu URL, banyak lapisan tampilan</h3><p>Ketika sebuah route punya properti <code>children</code>, Vue Router memperlakukannya sebagai induk. Komponen induk dibuka <i>sekali</i> sebagai layout, lalu anak-anaknya mengisi titik kosong di dalamnya. Kuncinya ada pada jumlah <code><RouterView></code>: satu di <code>App.vue</code> untuk memilih layout, satu lagi di dalam komponen layout untuk memilih konten anak.</p><table><thead><tr><th>URL</th><th>Route yang cocok</th><th>Yang dirender</th></tr></thead><tbody><tr><td><code>/dashboard</code></td><td>induk + anak <code>\'\'</code></td><td>DashboardLayout → RingkasanView</td></tr><tr><td><code>/dashboard/pengaturan</code></td><td>induk + anak <code>pengaturan</code></td><td>DashboardLayout → PengaturanView</td></tr><tr><td><code>/dashboard/item/12</code></td><td>induk + anak <code>item/:id</code></td><td>DashboardLayout → ItemDetailView</td></tr></tbody></table><p>Anak dengan <code>path: \'\'</code> adalah halaman bawaan induk — inilah yang membuat membuka <code>/dashboard</code> langsung menampilkan ringkasan tanpa redirect. Karena layout tidak pernah unmount saat berpindah anak, sidebar dan header tetap diam, hanya bagian dalam yang berganti.</p>'
    },
    {
      type: 'example',
      title: 'Nested routes + <RouterView> bertingkat',
      lang: 'javascript',
      output: false,
      code: `// src/router/index.js
const routes = [
  { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
  {
    path: '/dashboard',
    component: () => import('@/layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },           // penanda untuk navigation guard
    children: [
      { path: '', name: 'dashboard', component: () => import('@/views/dashboard/RingkasanView.vue') },
      { path: 'pengaturan', name: 'pengaturan', component: () => import('@/views/dashboard/PengaturanView.vue') },
      {
        path: 'item/:id',
        name: 'item-detail',
        component: () => import('@/views/dashboard/ItemDetailView.vue'),
        props: true                          // params.id diteruskan sebagai prop
      }
    ]
  },
  { path: '/:pathMatch(.*)*', name: 'tidak-dikenal', component: () => import('@/views/NotFoundView.vue') }
]

// src/layouts/DashboardLayout.vue
<template>
  <aside>
    <RouterLink :to="{ name: 'dashboard' }">Ringkasan</RouterLink>
    <RouterLink :to="{ name: 'pengaturan' }">Pengaturan</RouterLink>
  </aside>
  <section>
    <RouterView />          <!-- titik isi anak: yang berganti tiap navigasi -->
    <RouterView name="side" />  <!-- tampilan opsional kedua untuk anak yang sama -->
  </section>
</template>`,
      explain: [
        'Layout dipilih oleh <code><RouterView></code> di <code>App.vue</code>, sedangkan anak dipilih oleh <code><RouterView></code> di dalam layout — dua lapis ini yang membuat sidebar tetap stabil.',
        '<code>props: true</code> meneruskan <code>params</code> sebagai props komponen, sehingga ItemDetailView cukup mendeklarasikan <code>defineProps({ id: String })</code> dan tidak lagi bergantung pada <code>useRoute()</code>.',
        'Named router view (<code>name="side"</code>) memungkinkan satu level anak merender dua komponen sekaligus, misal panel konten dan panel bantuan di URL yang sama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Route meta dan empat jenis guard</h3><p>Setiap objek route boleh membawa <code>meta</code> berupa objek bebas (dibaca sebagai <code>to.meta.requiresAuth</code>). Meta adalah label; guard adalah yang membacanya. Vue Router menyediakan empat tempat pemasangan guard dengan cakupan berbeda.</p><table><thead><tr><th>Guard</th><th>Dipasang di</th><th>Cakupan & kegunaan</th></tr></thead><tbody><tr><td><code>beforeEach</code></td><td>instance router</td><td>Setiap navigasi; jaring pengaman utama (autentikasi, izin, pembersihan state)</td></tr><tr><td><code>afterEach</code></td><td>instance router</td><td>Setelah navigasi sukses; analytics, judul halaman, tutup loading bar</td></tr><tr><td><code>beforeEnter</code></td><td>objek route</td><td>Hanya saat masuk route itu; validasi form wizard, cek langkah</td></tr><tr><td><code>onBeforeRouteLeave</code> / <code>onBeforeRouteUpdate</code></td><td>dalam <code><script setup></code></td><td>Per komponen; peringatan "form belum disimpan", muat ulang data saat param berubah</td></tr></tbody></table><p>Semua guard menerima <code>(to, from)</code> dan boleh mengembalikan/memanggil <code>next()</code> dengan salah satu dari empat keputusan: <code>next()</code> lanjut, <code>next(false)</code> batalkan, <code>next('/login')</code> alihkan, atau <code>next({ name: ... })</code> alihkan ke route bernama.</p>'
    },
    {
      type: 'example',
      title: 'Global guard: beforeEach untuk autentikasi + afterEach',
      lang: 'javascript',
      output: false,
      code: `// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { isLoggedIn } from '@/services/auth'   // modul kecil, bukan component

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to, from) => {
  // 1. to.matched memuat induk SEKALIGUS anak → meta apa pun yang cocok menang
  const needAuth = to.matched.some((r) => r.meta.requiresAuth)
  const needGuest = to.matched.some((r) => r.meta.requiresGuest)

  if (needAuth && !isLoggedIn()) {
    return {                       // object = redirect; navigasi resmi dibatalkan
      name: 'login',
      query: { redirect: to.fullPath }   // tujuan awal disimpan di URL
    }
  }

  if (needGuest && isLoggedIn()) {
    return { name: 'dashboard' }   // user login tidak boleh melihat /login lagi
  }
  // tanpa return / return undefined → navigasi diteruskan
})

router.afterEach((to) => {
  document.title = to.meta.title
    ? to.meta.title + ' — TokoKu'
    : 'TokoKu'
})`,
      explain: [
        '<code>to.matched</code> berisi seluruh record dari induk sampai anak, sehingga satu pengecekan <code>requiresAuth</code> yang ditaruh di induk sudah melindungi semua halaman turunannya.',
        'Mengembalikan objek dari guard langsung membatalkan navigasi awal dan memulai navigasi baru — lebih rapi daripada memanggil <code>next('/login')</code> lalu melanjutkan fungsi.',
        '<code>afterEach</code> tidak bisa membatalkan apa pun; ia berjalan setelah navigasi selesai sehingga aman dipakai untuk hal-hal dekoratif seperti judul dokumen dan analytics.'
      ]
    },
    {
      type: 'example',
      title: 'Per-route guard dan component guard',
      lang: 'javascript',
      output: false,
      code: `// src/router/index.js — guard khusus satu route
{
  path: '/laporan/export',
  name: 'laporan-export',
  component: () => import('@/views/LaporanExportView.vue'),
  beforeEnter(to, from) {
    if (to.query.format !== 'csv' && to.query.format !== 'xlsx') {
      return { name: 'laporan', query: { error: 'format-tidak-didukung' } }
    }
  }
}

// src/views/PesananForm.vue — component guard gaya Composition API
<script setup>
import { ref } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'

const draft = ref({ qty: 1 })
const bersih = ref(false)

// Dijalankan saat komponen ini mau ditinggalkan
onBeforeRouteLeave((to, from) => {
  if (!bersih.value && !confirm('Ada perubahan tersimpan. Tinggalkan halaman?')) {
    return false           // navigasi dibatalkan
  }
})

// Dijalankan saat komponen yang SAMA dipakai ulang (mis. /item/1 → /item/2)
onBeforeRouteUpdate(async (to, from) => {
  draft.value = await ambilDraft(to.params.id)
})
</script>

<!-- beforeRouteEnter tidak didukung <script setup>; pakai blok <script> biasa -->
<script>
export default {
  async beforeRouteEnter(to, from, next) {
    const data = await ambilData(to.params.id)
    next((vm) => vm.terima(data))   // callback dijalankan setelah instance siap
  }
}
</script>`,
      explain: [
        '<code>beforeEnter</code> hanya hidup pada route tempat ia ditulis, sehingga cocok untuk validasi khusus halaman tanpa membebani seluruh navigasi.',
        '<code>onBeforeRouteLeave</code> dan <code>onBeforeRouteUpdate</code> diimpor dari vue-router dan dipanggil langsung di dalam <code><script setup></code>, dengan pola sama seperti hook lifecycle.',
        '<code>beforeRouteEnter</code> berjalan sebelum instance komponen tersedia sehingga callback <code>next(vm => ...)</code> menjadi satu-satunya cara menyentuh <code>vm</code>; karena itu ia ditulis pada blok <code><script></code> terpisah di luar <code>setup</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pola protected route: jangan pernah buang tujuan awal</h3><p>Alur autentikasi yang benar bukan sekadar "yang belum login dipaksa ke /login", melainkan "dialihkan, lalu dikembalikan ke tempat tujuannya". Tanpa <code>query.redirect</code>, pengguna yang membuka <code>/dashboard/item/9</code> akan mendarat di dashboard umum dan kehilangan konteks yang tadi ia tuju.</p><p>Alurnya: pengguna meminta halaman terlindungi → <code>beforeEach</code> mendapati <code>requiresAuth</code> tapi belum login → navigasi dibatalkan dan dialihkan ke login sambil membawa <code>redirect</code> → halaman login sukses memanggil <code>router.push(route.query.redirect || '/dashboard')</code> → guard kedua kali kini lolos dan pengguna tiba di tujuan awal. Guard yang sama juga menolak user login membuka halaman login, sehingga tidak ada layar basi.</p>'
    },
    {
      type: 'example',
      title: 'Alur login lengkap dengan kembalinya ke tujuan awal',
      lang: 'javascript',
      output: false,
      code: `// src/services/auth.js — state autentikasi sederhana (bukan store Vue)
let token = null

export function isLoggedIn() { return Boolean(token) }
export function login(user, pass) {
  if (user === 'budi' && pass === 'rahasia') { token = 'tok-123'; return true }
  return false
}
export function logout() { token = null }

// src/views/LoginView.vue
<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login } from '@/services/auth'

const route = useRoute()
const router = useRouter()
const user = ref('')
const pass = ref('')
const galat = ref('')

async function submit() {
  if (!login(user.value, pass.value)) {
    galat.value = 'Username atau kata sandi salah.'
    return
  }
  const tujuan = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
  await router.replace(tujaun)   // replace agar Back tidak kembali ke login
}
</script>

// detail dengan lazy load: hanya diunduh saat ID dikunjungi
{ path: 'item/:id', name: 'item-detail', props: true,
  component: () => import('@/views/dashboard/ItemDetailView.vue') }`,
      explain: [
        'Memeriksa <code>typeof route.query.redirect === 'string'</code> mencegah open redirect: nilai yang tidak berupa path lokal ditolak dan jatuh ke default.',
        '<code>router.replace</code> dipilih setelah login agar tombol Back pengguna tidak membawa mereka kembali ke form login yang sudah tidak relevan.',
        'Pengecekan login dilakukan di guard, bukan di dalam komponen — komponen boleh dimuat, disimpan, atau dipakai ulang tanpa perlu mengulang penjagaan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mini Project: Multi-page SPA</h3><p>Rencanakan seluruh halaman dalam satu tabel route sebelum menulis satu baris pun. Tujuh baris ini adalah seluruh isi <code>src/router/index.js</code> untuk proyek ini.</p><table><thead><tr><th>URL</th><th>name</th><th>Component</th><th>Catatan</th></tr></thead><tbody><tr><td><code>/</code></td><td><code>home</code></td><td>HomeView</td><td>Publik, dibuka duluan</td></tr><tr><td><code>/login</code></td><td><code>login</code></td><td>LoginView</td><td><code>meta.requiresGuest</code></td></tr><tr><td><code>/dashboard</code></td><td><code>dashboard</code></td><td>DashboardLayout + RingkasanView</td><td><code>meta.requiresAuth</code>, nested</td></tr><tr><td><code>/dashboard/profil</code></td><td><code>profil</code></td><td>ProfilView</td><td>anak layout, terlindungi</td></tr><tr><td><code>/item/:id</code></td><td><code>item-detail</code></td><td>ItemDetailView</td><td>lazy load, <code>props: true</code></td></tr><tr><td><code>/halaman-tidak-ada</code></td><td><code>tidak-dikenal</code></td><td>NotFoundView</td><td>catch-all, paling bawah</td></tr></tbody></table><p>Tiga catatan pengerjaan: (1) pasang guard di level router, bukan per komponen; (2) semua komponen dimuat dengan <code>import()</code> agar tiap halaman menjadi chunk sendiri; (3) uji empat skenario — tamu ke dashboard, user login ke login, refresh di <code>/item/9</code>, dan URL ngawur yang harus jatuh ke 404.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: guard, protected route, dan nested view',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  .addr { background: #0f172a; color: #38bdf8; border-radius: 6px; padding: 6px 10px; font-family: ui-monospace, Menlo, monospace; font-size: 12px; }
  .auth { background: #fff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; color: #475569; }
  .auth.on { background: #059669; border-color: #059669; color: #fff; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip:hover { border-color: #2563eb; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .cols { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 150px; }
  .card h4 { margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  #view { font-size: 13px; line-height: 1.6; }
  .subnav { display: flex; gap: 6px; margin: 8px 0; }
  .subnav button { border: 1px dashed #94a3b8; background: #f8fafc; border-radius: 6px; padding: 5px 10px; font-size: 12px; cursor: pointer; }
  .subnav button.on { border-style: solid; border-color: #4338ca; background: #eef2ff; color: #4338ca; font-weight: 700; }
  .form { background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px; margin-top: 8px; font-size: 12.5px; }
  .form input { width: 100%; box-sizing: border-box; margin: 3px 0 6px; padding: 5px 7px; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 12.5px; }
  .btn { border: 0; background: #2563eb; color: #fff; border-radius: 5px; padding: 6px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; }
  .btn.ghost { background: #e2e8f0; color: #334155; }
  .alert { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; border-radius: 6px; padding: 7px 9px; font-size: 12.5px; margin-bottom: 8px; }
  #log { margin: 0; padding-left: 16px; font-family: ui-monospace, Menlo, monospace; font-size: 11.5px; line-height: 1.55; max-height: 176px; overflow-y: auto; color: #475569; }
  #log li.ok { color: #047857; }
  #log li.no { color: #b91c1c; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi guard: setiap klik melewati beforeEach sebelum tampil</h3>
<div class="bar">
  <span class="addr" id="addr">/</span>
  <span class="auth" id="auth">belum login</span>
  <button class="chip" data-path="/">Home</button>
  <button class="chip" data-path="/login">Login</button>
  <button class="chip" data-path="/dashboard">Dashboard</button>
  <button class="chip" data-path="/dashboard/profil">Profil</button>
  <button class="chip" data-path="/item/9">Item #9</button>
  <button class="chip" data-path="/tidak-ada">URL ngawur</button>
</div>
<div class="cols">
  <div class="card">
    <h4>RouterView (lapis induk → anak)</h4>
    <div id="view"></div>
  </div>
  <div class="card">
    <h4>Log guard</h4>
    <ol id="log"></ol>
  </div>
</div>
<div class="foot" id="foot">Mulai dengan mengklik <b>Dashboard</b> saat belum login.</div>
<script>
  var auth = false, path = '/', dirty = false, pendingLeave = null, tried = {};
  var addr = document.getElementById('addr'), view = document.getElementById('view');
  var logEl = document.getElementById('log'), foot = document.getElementById('foot');
  var authEl = document.getElementById('auth');
  var goals = {
    block: 'beforeEach menolak akses: needsAuth && !isLoggedIn() → redirect ke /login?redirect=…',
    login: 'Login sukses → router.replace(redirect) → guard kedua kali lolos → tujuan awal tercapai.',
    nested: 'Layout induk tetap terpasang; hanya RouterView anak yang berganti antar tab.',
    leave: 'onBeforeRouteLeave membatalkan navigasi saat form masih kotor (next(false)).',
    nf: 'Tidak ada route yang cocok → catch-all → NotFoundView.'
  };

  function log(t, cls) {
    var li = document.createElement('li');
    if (cls) li.className = cls;
    li.textContent = t;
    logEl.appendChild(li);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function mark(k) {
    tried[k] = true;
    foot.innerHTML = goals[k] + '  ·  Skenario: <b>' + Object.keys(tried).length + ' dari 5</b>';
  }

  function paintNav() {
    var chips = document.querySelectorAll('.bar .chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].className = 'chip' + (chips[i].getAttribute('data-path') === path ? ' on' : '');
    }
    authEl.textContent = auth ? 'login: budi' : 'belum login';
    authEl.className = 'auth' + (auth ? ' on' : '');
  }

  function needsAuth(p) { return p.indexOf('/dashboard') === 0; }
  function needsGuest(p) { return p === '/login'; }

  function guard(next) {
    log('beforeEach(to=' + next + ')');
    if (needsAuth(next) && !auth) {
      log('  to.matched punya meta.requiresAuth', 'no');
      log('  isLoggedIn() === false → return { name: "login", query: { redirect } }', 'no');
      return '/login?redirect=' + encodeURIComponent(next);
    }
    if (needsGuest(next) && auth) {
      log('  meta.requiresGuest tapi sudah login → redirect /dashboard', 'no');
      return '/dashboard';
    }
    if (needsAuth(next)) log('  requiresAuth && isLoggedIn() → next() lolos', 'ok');
    else log('  tanpa meta terlarang → next()', 'ok');
    return next;
  }

  function render(p) {
    var q = p.indexOf('?');
    var pathname = q === -1 ? p : p.slice(0, q);
    path = p;
    addr.textContent = p;
    var redirected = guard(p);
    if (redirected !== p) {
      log('navigasi diganti → ' + redirected, 'no');
      path = redirected;
      addr.textContent = redirected;
      p = redirected;
      q = p.indexOf('?');
      pathname = q === -1 ? p : p.slice(0, q);
    }

    var html = '';
    if (pathname === '/') {
      html = '<b>HomeView</b><br>Tamu bebas membuka halaman ini. Coba klik Dashboard tanpa login.';
    } else if (pathname.indexOf('/login') === 0) {
      var red = q === -1 ? '' : decodeURIComponent(p.split('redirect=')[1] || '');
      html = '<b>LoginView</b>' + (red ? '<br><span style="color:#2563eb">query.redirect = ' + red + '</span>' : '') +
        '<div class="form"><label>Username</label><input id="u" value="budi">' +
        '<label>Password</label><input id="p" type="password" value="rahasia">' +
        '<button class="btn" id="doLogin">Masuk</button></div>';
    } else if (pathname.indexOf('/dashboard') === 0) {
      var tab = pathname === '/dashboard' ? 'ringkasan' : (pathname.indexOf('/profil') > -1 ? 'profil' : 'pengaturan');
      html = '<b>DashboardLayout.vue</b> (induk, tidak unmount)' +
        '<div class="subnav">' +
        '<button data-tab="/dashboard" class="' + (tab === 'ringkasan' ? 'on' : '') + '">Ringkasan</button>' +
        '<button data-tab="/dashboard/pengaturan" class="' + (tab === 'pengaturan' ? 'on' : '') + '">Pengaturan</button>' +
        '<button data-tab="/dashboard/profil" class="' + (tab === 'profil' ? 'on' : '') + '">Profil</button></div>';
      if (tab === 'pengaturan') {
        html += '<div id="child"><b>PengaturanView.vue</b> — anak dari RouterView<br>' +
          '<div class="form"><label>Nama tampilan</label><input id="nm" value="Budi" oninput="window.__dirty=true">' +
          '<button class="btn ghost" id="save">Simpan (bersihkan flag)</button></div></div>';
      } else if (tab === 'profil') {
        html += '<div id="child"><b>ProfilView.vue</b> — anak terlindungi</div>';
      } else {
        html += '<div id="child"><b>RingkasanView.vue</b> — anak bawaan (path "")</div>';
      }
    } else if (pathname.indexOf('/item/') === 0) {
      html = '<b>ItemDetailView.vue</b> (lazy chunk)<br><span style="color:#2563eb">params.id = ' +
        pathname.split('/item/')[1] + '</span><br>Props: true → defineProps({ id: String })';
      log('dynamic import() → ItemDetailView dimuat', 'ok');
    } else {
      html = '<div class="alert"><b>404 — NotFoundView</b><br>Tidak ada route untuk ' + pathname + '</div>';
      log('tidak ada cocok → catch-all', 'no');
      mark('nf');
    }
    view.innerHTML = html;
    bind();
    paintNav();
  }

  function bind() {
    var b = document.getElementById('doLogin');
    if (b) b.onclick = function () {
      auth = true;
      log('login sukses → router.replace(redirect)', 'ok');
      var red = path.indexOf('redirect=') > -1 ? decodeURIComponent(path.split('redirect=')[1]) : '/dashboard';
      render(red);
      mark('block');
      mark('login');
    };
    var tabs = view.querySelectorAll('.subnav button');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].onclick = function () {
        if (window.__dirty) {
          log('onBeforeRouteLeave → form kotor → next(false)', 'no');
          window.__leaveTarget = this.getAttribute('data-tab');
          showLeave();
          mark('leave');
          return;
        }
        log('child RouterView → ' + this.getAttribute('data-tab'), 'ok');
        render(this.getAttribute('data-tab'));
        mark('nested');
      };
    }
    var s = document.getElementById('save');
    if (s) s.onclick = function () {
      window.__dirty = false;
      log('flag dibersihkan — navigasi kini diperbolehkan', 'ok');
    };
  }

  function showLeave() {
    var box = document.createElement('div');
    box.className = 'alert';
    box.innerHTML = 'Perubahan belum disimpan. Tinggalkan halaman? ' +
      '<button class="btn" id="lvYes">Tinggalkan</button> ' +
      '<button class="btn ghost" id="lvNo">Batal</button>';
    view.insertBefore(box, view.firstChild);
    document.getElementById('lvYes').onclick = function () {
      window.__dirty = false;
      log('next() — navigasi diteruskan ke ' + window.__leaveTarget, 'ok');
      render(window.__leaveTarget);
    };
    document.getElementById('lvNo').onclick = function () {
      log('next(false) — tetap di halaman ini', 'no');
      box.remove();
    };
  }

  window.__dirty = false;
  render('/');
  log('router siap — 6 route terdaftar');
</script>
</body>
</html>`,
      hint: 'Ikuti alurnya: klik Dashboard saat belum login, masuk lewat form, pindah tab (catat layout tidak unmount), lalu ubah isian tanpa Simpan dan coba pindah tab untuk memicu onBeforeRouteLeave.'
    },
    {
      type: 'tip',
      title: 'Menempatkan guard di lapisan yang paling dangkal',
      text: '<p>Sebelum menulis guard baru, tanyakan cakupannya. <b>Satu aturan untuk seluruh aplikasi</b> (izin, judul, analytics) → <code>router.beforeEach</code>. <b>Aturan untuk satu halaman</b> → <code>meta</code> di route induknya agar anak-anak ikut terlindungi. <b>Aturan spesifik URL</b> → <code>beforeEnter</code>. <b>Aturan yang butuh data komponen</b> (form kotor, konfirmasi) → <code>onBeforeRouteLeave</code>. <b>Aturan yang butuh membaca isi komponen baru</b> → <code>beforeRouteUpdate</code> atau <code>beforeRouteEnter</code>.</p><p>Simpan seluruh guard di satu file konfigurasi router. Ketika suatu hari muncul bug "kenapa pengguna ini tidak bisa membuka halaman X", kamu ingin satu tempat untuk membacanya, bukan lima file tersebar.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan nested route & guard',
      text: '<ul><li><b>Guard tidak terbaca karena login belum siap</b> — jika status login dibaca dari Pinia atau localStorage, pastikan sudah tersedia saat <code>beforeEach</code> dieksekusi; kalau perlu, baca token secara langsung dari modul agar guard tidak bergantung pada urutan instalasi.</li><li><b><code>to.matched</code> vs <code>to.meta</code></b> — <code>to.meta</code> milik route paling akhir saja. Untuk melindungi seluruh anak, gunakan <code>to.matched.some(r => r.meta.requiresAuth)</code> atau taruh pengecekan di setiap anak.</li><li><b>Loop redirect</b> — guard yang mengarahkan pengguna ke route yang juga ditolak guard-nya membuat error <i>infinite redirect</code></i>. Selalu sediakan jalur keluar: halaman 404 dan tujuan default.</li><li><b>Menampilkan <code><RouterView></code> hanya sekali</b> — kalau layout tidak punya <code><RouterView></code> sendiri, anak-anaknya tidak akan pernah muncul dan URL berganti tanpa perubahan tampilan.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Nested route', 'Route yang punya <code>children</code>; komponen induk menjadi layout dan anak-anaknya mengisi <code><RouterView></code> di dalamnya.'],
        ['RouterView bertingkat', 'Dua <code><RouterView></code> pada lapis berbeda: satu memilih layout, satu lagi memilih konten anak.'],
        ['Route meta', 'Objek bebas di dalam record route (<code>meta: { requiresAuth }</code>) sebagai label keputusan bagi guard.'],
        ['Navigation guard', 'Fungsi penghenti laju navigasi — <code>beforeEach</code>, <code>beforeEnter</code>, <code>onBeforeRouteLeave</code> — yang boleh mengizinkan, membatalkan, atau mengalihkan.'],
        ['next()', 'Pemanggilan yang melanjutkan navigasi; <code>next(false)</code> membatalkan, <code>next(path)</code> mengalihkan. Objek return kini jadi cara yang disarankan.'],
        ['Protected route', 'Halaman yang hanya boleh dibuka dengan syarat tertentu (login, izin), dijaga lewat meta + guard.'],
        ['requiresGuest', 'Meta untuk halaman khusus tamu seperti login; mencegah pengguna yang sudah login kembali ke layar itu.'],
        ['beforeRouteEnter', 'Guard komponen yang berjalan sebelum instance ada; ditulis pada blok <code><script></code> biasa karena tidak didukung <code><script setup></code>.'],
        ['onBeforeRouteLeave / onBeforeRouteUpdate', 'Guard Composition API di dalam <code><script setup></code> untuk peringatan saat meninggalkan atau memperbarui route pada komponen yang sama.'],
        ['Catch-all route', 'Route <code>/:pathMatch(.*)*</code> yang menangkap URL tak dikenal dan merujuknya ke halaman 404.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Susun nested route <code>/laporan</code> dengan tiga anak (ringkasan, bulanan, ekspor) dan dua <code><RouterView></code> pada layout; buktikan sidebar tetap terpasang saat berpindah anak dan <code>meta</code> di induk terbaca oleh semua anak lewat <code>to.matched</code>.</li><li>Tambahkan guard <code>beforeEach</code> yang memisahkan <code>requiresAuth</code> dan <code>requiresGuest</code>, lengkap dengan penyimpanan <code>redirect</code> dan pengembaliannya setelah login; uji skenario tamu, user login, dan URL ngawur.</li><li>Buat form dengan flag <code>bersih</code> dan <code>onBeforeRouteLeave</code> yang membatalkan navigasi selama isian belum disimpan, lalu tambahkan <code>onBeforeRouteUpdate</code> untuk memuat ulang data ketika <code>:id</code> berubah pada komponen yang sama.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan bagaimana <code><RouterView></code> bertingkat bekerja, membedakan empat jenis guard beserta cakupannya, dan merangkai Mini Project Multi-page SPA (Home, Login, Dashboard, Profil, detail ID, 404, protected route) dari satu file router.</li></ol>'
    }
  ],
  recap: [
    'Nested routes membuat komponen induk berperan sebagai layout; anak-anaknya mengisi <code><RouterView></code> kedua sehingga sidebar tetap stabil sementara konten berganti.',
    'Route meta adalah label keputusan, sedangkan guard adalah pelaksananya: <code>beforeEach</code> global, <code>afterEach</code> untuk efek setelah navigasi, <code>beforeEnter</code> per route, dan guard komponen di dalam <code><script setup></code>.',
    'Protected route yang benar menyimpan tujuan awal di <code>query.redirect</code> lalu mengembalikannya setelah login, serta menolak pengguna login membuka halaman tamu.',
    'Mini Project Multi-page SPA membutuhkan tujuh route: home, login, dashboard (nested), profil, detail item lazy, 404 catch-all, semuanya dijaga guard terpusat di satu file router.'
  ]
});
