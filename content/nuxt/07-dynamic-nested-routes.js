/* ============================================================
   Pelajaran Nuxt — 07: Dynamic & Nested Routes
   (Roadmap Level 2 — bab Routing & Navigasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'dynamic-nested-routes',
  title: 'Dynamic & Nested Routes',
  chapter: 'Routing & Navigasi',
  duration: '22 menit',
  intro: [
    'Halaman katalog, detail produk, profil pengguna, dan arsip artikel semuanya memakai satu template yang sama — yang berbeda hanya <b>segmen di tengah URL</b>. Menyalin berkas yang identik untuk tiap ID adalah awal dari proyek yang mustahil dirawat, sehingga Nuxt menyediakan pola nama berkas khusus yang mengatakan: <i>bagian ini dinamis, isi parameter diambil dari sini</i>.',
    '<b>Rute dinamis dan rute bersarang adalah dua sisi satu koin.</b> Dinamis menjawab pertanyaan "segmen mana yang boleh berubah", bersarang menjawab pertanyaan "bagaimana URL panjang tersusun dari folder yang dalam". Keduanya ditentukan sepenuhnya oleh struktur <code>app/pages/</code>, sehingga peta situs bisa dibaca langsung dari daftar berkas tanpa membuka satu konfigurasi pun.',
    'Pelajaran ini membedah empat hal: pola nama berkas untuk parameter tunggal, segmen ganda, catch-all, dan pilihan opsional; subfolder sebagai rute anak; membaca serta memvalidasi <code>route.params</code> saat halaman dimuat; serta menyelesaikan konflik ketika dua pola menargetkan URL yang sama.'
  ],
  objectives: [
    'Menerjemahkan struktur folder <code>app/pages/</code> menjadi daftar rute termasuk pola dinamis dan catch-all',
    'Menjelaskan perbedaan <code>[id]</code>, <code>[...slug]</code>, dan <code>[[...slug]]</code> beserta kapan tiap pola dipakai',
    'Membaca <code>route.params</code> dengan aman, menangani parameter hilang, dan membentuk URL kembali saat navigasi',
    'Menyelesaikan konflik antar pola rute serta menambahkan <code>alias</code> untuk URL cadangan'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat pola nama berkas yang menentukan bentuk URL</h3><p>Nama berkas pada <code>app/pages/</code> bukan sekadar label — ia adalah sintaks rute. Tanda kurung siku menyatakan segmen dinamis, tiga titik menyatakan sisa jalur yang tidak dibatasi, dan kurung siku ganda membuat seluruh bagian itu boleh kosong. Tabel berikut adalah rujukan yang layak ditempel di dinding meja kerja.</p><table><thead><tr><th>Berkas</th><th>Contoh URL</th><th><code>route.params</code></th><th>Cocok untuk</th></tr></thead><tbody><tr><td><code>produk/[id].vue</code></td><td><code>/produk/42</code></td><td><code>{ id: \'42\' }</code></td><td>Detail satu entitas</td></tr><tr><td><code>produk/[slug]-[kode].vue</code></td><td><code>/produk/sepatu-xyz</code></td><td><code>{ slug: \'sepatu\', kode: \'xyz\' }</code></td><td>URL campuran dua bagian</td></tr><tr><td><code>artikel/[...slug].vue</code></td><td><code>/artikel/2026/teknologi/nuxt</code></td><td><code>{ slug: [\'2026\',\'teknologi\',\'nuxt\'] }</code></td><td>Arsip, dokumentasi, nesting dalam</td></tr><tr><td><code>halaman/[[...slug]].vue</code></td><td><code>/halaman</code> dan <code>/halaman/tentang/kami</code></td><td><code>undefined</code> lalu <code>[\'tentang\',\'kami\']</code></td><td>Catch-all yang juga menangani root folder</td></tr></tbody></table><p>Dua aturan penting: <b>selalu akhiri pola dengan <code>.vue</code> yang benar</b> — huruf besar pada <code>[id].Vue</code> membuatnya tidak terbaca sebagai rute dinamis di beberapa sistem berkas — dan ingat bahwa <b>semua nilai param berupa string</b>, bahkan saat URL-nya berupa angka.</p>'
    },
    {
      type: 'example',
      title: 'Struktur folder yang menghasilkan enam rute sekaligus',
      lang: 'bash',
      output: false,
      code: `app/pages/
├── index.vue                     # /
├── produk/
│   ├── index.vue                 # /produk
│   ├── [id].vue                  # /produk/42        → params.id = "42"
│   ├── baru.vue                  # /produk/baru      (harus ditulis SEBELUM [id]?
│   │                             #   tidak perlu — Nuxt memprioritaskan statis)
│   └── [slug]-[kode].vue         # /produk/sepatu-xyz
├── artikel/
│   ├── [...slug].vue             # /artikel/2026/teknologi/nuxt
│   └── index.vue                 # /artikel
└── halaman/
    └── [[...slug]].vue           # /halaman  DAN  /halaman/tentang/kami

# rute yang teregis, dicek lewat nuxt dev
$ nuxt dev 2>&1 | grep -i "pages"
|  /            |  app/pages/index.vue          |
|  /produk/:id  |  app/pages/produk/[id].vue    |`,
      explain: [
        'Setiap berkas menghasilkan satu baris rute; folder hanya menambah segmen URL, sehingga kedalaman folder sama persis dengan panjang jalur.',
        '<code>[slug]-[kode].vue</code> menghasilkan satu segmen yang dibagi dua tanda hubung, sehingga nilai yang mengandung hubung lain harus di-encode — pilihan lebih sederhana biasanya memakai satu <code>[slug]</code> saja.',
        'Memisahkan <code>index.vue</code> dari <code>[...slug].vue</code> membuat <code>/artikel</code> mendarat di halaman daftar, bukan tertangkap catch-all sebagai parameter kosong.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Rute bersarang: subfolder sebagai induk dan anak</h3><p>Nuxt 4 menyusun rute anak otomatis dari subfolder. Berkas induk harus memuat <code>&lt;NuxtPage/&gt;</code> sebagai tempat anak dirender; tanpa itu, halaman anak tetap punya URL tetapi tidak pernah tampil. Pola ini tepat untuk tata letak bertingkat seperti dasbor dengan sidebar atau artikel dengan panel navigasi.</p><table><thead><tr><th>Berkas</th><th>URL</th><th>Peran</th></tr></thead><tbody><tr><td><code>dasbor/index.vue</code></td><td><code>/dasbor</code></td><td>Landing dasbor</td></tr><tr><td><code>dasbor/layout.vue</code></td><td>— (tidak punya URL sendiri)</td><td>Induk: sidebar + <code>&lt;NuxtPage/&gt;</code></td></tr><tr><td><code>dasbor/layout/akun.vue</code></td><td><code>/dasbor/akun</code></td><td>Anak yang dirender di dalam induk</td></tr></tbody></table><p>Aturan penamaan yang sering mengejutkan: berkas yang <b>namanya sama dengan folder induknya</b> menjadi layout rute, bukan halaman. Dengan begitu <code>dasbor/layout.vue</code> bersifat eksplisit — pembaca langsung tahu bahwa berkas itu kerangka, bukan tujuan navigasi.</p>'
    },
    {
      type: 'example',
      title: 'Induk rute dengan NuxtPage dan halaman anaknya',
      lang: 'html',
      output: false,
      code: `<!-- app/pages/dasbor/layout.vue — hanya kerangka, tidak punya URL sendiri -->
<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
</script>

<template>
  <div class="dasbor">
    <aside class="menu">
      <NuxtLink to="/dasbor">Ringkasan</NuxtLink>
      <NuxtLink to="/dasbor/akun">Akun</NuxtLink>
      <NuxtLink to="/dasbor/tagihan">Tagihan</NuxtLink>
    </aside>
    <section class="isi">
      <!-- anak yang cocok dengan /dasbor/* tampil di sini -->
      <NuxtPage />
    </section>
  </div>
</template>`,
      explain: [
        '<code>&lt;NuxtPage/&gt;</code> adalah cerminan dari <code>&lt;router-view&gt;</code>: tanpa elemen ini anak teregis tetapi area isinya kosong.',
        'Middleware yang ditaruh di induk berjalan sekali untuk seluruh anak, sehingga pemeriksaan sesi tidak diulang di setiap halaman dasbor.',
        'Struktur ini membuat URL anak tetap bersih (<code>/dasbor/akun</code>) tanpa mengulang nama folder di dalam path.'
      ]
    },
    {
      type: 'example',
      title: 'Membaca parameter dengan aman, lengkap dengan penjaga',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/produk/[id].vue -->
<script setup lang="ts">
const route = useRoute()

// param selalu string; konversi eksplisit menghindari "42" === 42 yang salah
const id = computed(() => String(route.params.id))

// data diambil ulang ketika param berganti, tanpa memuat ulang halaman
const { data: produk, pending, error } = await useFetch('/api/produk/' + id.value, {
  watch: [id],
})

if (error.value) {
  throw createError({ statusCode: 404, statusMessage: 'Produk tidak ditemukan' })
}
</script>

<template>
  <h1 v-if="pending">Memuat produk…</h1>
  <article v-else-if="produk">
    <h1>{{ produk.nama }}</h1>
    <p>Rp{{ produk.harga }}</p>
  </article>
</template>`,
      explain: [
        '<code>route.params</code> reaktif, tetapi nilai yang diambil saat setup hanya sekali — menambahkan <code>watch: [id]</code> membuat fetch berjalan lagi ketika pengguna berpindah produk dari dalam halaman.',
        'Pengecekan <code>error</code> dengan <code>throw createError</code> menghasilkan halaman <code>app/error.vue</code> berstatus 404, bukan layar kosong yang membingungkan.',
        'Membungkus param dengan <code>String(...)</code> menahan kasus catch-all yang mengembalikan array, sehingga tipe yang beredar tetap satu.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Urutan prioritas ketika dua pola menargetkan URL sama</h3><p>Nuxt menyusun tabel rute dengan aturan yang sama dengan Vue Router: <b>segaran (static) mengalahkan dinamis</b>, dan dinamis mengalahkan catch-all. Tanpa aturan ini, <code>/produk/baru</code> bisa tertangkap <code>[id].vue</code> dan menghasilkan produk bernama "baru" yang tidak pernah dibuat. Pemahaman ini mencegah bug yang paling sulit ditemukan karena gejalanya hanya muncul pada satu URL tertentu.</p><table><thead><tr><th>Prioritas</th><th>Jenis</th><th>Contoh</th></tr></thead><tbody><tr><td>1 (tertinggi)</td><td>Statis penuh</td><td><code>produk/baru.vue</code></td></tr><tr><td>2</td><td>Parameter tunggal</td><td><code>produk/[id].vue</code></td></tr><tr><td>3</td><td>Parameter segmen ganda</td><td><code>produk/[slug]-[kode].vue</code></td></tr><tr><td>4 (terendah)</td><td>Catch-all</td><td><code>artikel/[...slug].vue</code></td></tr></tbody></table><p>Konsekuensi praktisnya dua. <b>Pertama</b>, berkas statis seperti <code>baru.vue</code> tetap menang tanpa perlu diurutkan manual. <b>Kedua</b>, bila sebuah URL justru tertangkap pola yang salah, solusinya adalah memperjelas nama berkas — bukan menambah <code>redirect</code> yang menyembunyikan masalah.</p>'
    },
    {
      type: 'example',
      title: 'Alias, prioritas, dan URL cadangan untuk satu halaman',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/artikel/[...slug].vue -->
<script setup lang="ts">
const route = useRoute()

definePageMeta({
  // /blog/... dan /artikel/... menuju halaman yang sama
  alias: ['/blog/:slug(.*)'],
  // halaman dianggap baru setiap kali URL penuh berganti
  key: to => to.fullPath,
})
// catch-all mengembalikan array; bergabung jadi string untuk tampilan
const judul = computed(() => {
  const p = route.params.slug
  return Array.isArray(p) ? p.join(' / ') : String(p || 'Beranda')
})
</script>

<template>
  <h1>Artikel: {{ judul }}</h1>
</template>`,
      explain: [
        '<code>alias</code> mendaftarkan URL kedua tanpa berkas tambahan dan tanpa redirect — mesin pencari tetap melihat dua URL yang sama-sama sah, jadi pilih salah satu sebagai canonical.',
        'Catch-all mengembalikan <code>string</code> bila hanya satu segmen dan <code>string[]</code> bila lebih; normalisasi seperti ini menghapus sebagian besar bug tipe.',
        '<code>key</code> menentukan kapan halaman dianggap baru; memakai <code>fullPath</code> membuat perubahan query ikut memicu render ulang komponen.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Rute dinamis, prerender, dan batas jumlah kombinasi</h3><p>Rute dinamis adalah tempat situs statis bertemu dengan data yang tidak diketahui di muka. Nuxt hanya bisa memprarender URL yang <b>daftarnya diberikan secara eksplisit</b> — tidak ada cara menebak seluruh kombinasi <code>/produk/</code> + ribuan ID. Karena itu pola yang lazim adalah: halaman daftar diprarender, halaman detail dirender di server saat diminta, dan daftar ID dikumpulkan dari server route saat build.</p><table><thead><tr><th>Kebutuhan</th><th>konfigurasi</th><th>Hasil</th></tr></thead><tbody><tr><td>Detail produk tetap cepat tanpa render ulang</td><td><code>isr: 3600</code></td><td>Dirender sekali, disegarkan tiap jam</td></tr><tr><td>Daftar kategori selalu tampil</td><td><code>prerender: true</code></td><td>HTML siap CDN sejak build</td></tr><tr><td>Seluruh artikel lama ikut terbangun</td><td><code>nitro.prerender.routes</code></td><td>URL lengkap dikumpulkan saat generate</td></tr></tbody></table><p>Aturan praktisnya: <b>bila URL-nya bisa dihitung dari satu daftar, ia layak diprarender; bila isinya berubah tiap menit, biarkan dirender di server</b>. Melanggar aturan ini menghasilkan build yang lama tanpa manfaat kecepatan yang signifikan.</p>'
    },
    {
      type: 'example',
      title: 'Mengumpulkan URL dinamis saat build berjalan',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts
export default defineNuxtConfig({
  routeRules: {
    '/artikel/**': { isr: 3600 },        // segar tiap jam, tetap cepat
    '/produk/**':  { swr: true },         // stale-while-revalidate
  },

  nitro: {
    prerender: {
      crawlLinks: true,                   // telusuri tautan dari halaman awal
      routes: ['/artikel', '/produk'],    // titik masuk yang wajib dikunjungi
    },
  },
})

// server/api/prerender-artikel.ts — dipakai saat build untuk memetakan URL
export default defineEventHandler(async () => {
  const daftar = await muatDaftarArtikel()
  // mengembalikan URL agar crawlLinks menemukan halaman anaknya
  return daftar.map(a => '/artikel/' + a.slug)
})`,
      explain: [
        '<code>crawlLinks</code> berjalan dari halaman awal dan mengikuti setiap tautan internal; tanpa itu hanya URL yang tertulis eksplisit yang dibangun.',
        'Server route yang dipanggil saat prerender bekerja penuh di Node, sehingga basis data boleh dibaca langsung — tetapi ingat hasilnya akan membeku sebagai HTML.',
        '<code>isr</code> dan <code>swr</code> menjaga halaman detail tetap murah: pengunjung pertama menunggu render, pengunjung berikutnya menerima salinan yang masih berlaku.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: mencocokkan URL dengan berkas halaman',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .wrap { display: flex; gap: 10px; }
  .col { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 6px 0 4px; }
  .urlrow { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 5px 11px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; font-family: var(--x, ui-monospace, monospace); }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .res { background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 10px; font-family: ui-monospace, monospace; font-size: 12px; min-height: 62px; color: #0f172a; word-break: break-all; }
  .res b { color: #2563eb; }
  .files { font-family: ui-monospace, monospace; font-size: 12px; line-height: 1.7; color: #334155; }
  .files .hit { background: #dcfce7; color: #15803d; font-weight: 700; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Klik sebuah URL, lalu lihat berkas mana yang menangkapnya</h3>
<div class="urlrow" id="urls"></div>
<div class="wrap">
  <div class="col">
    <div class="lbl">Berkas di app/pages</div>
    <div class="files" id="files"></div>
  </div>
  <div class="col">
    <div class="lbl">Hasil pencocokan</div>
    <div class="res" id="res">Pilih salah satu URL di atas.</div>
    <div class="lbl">route.params</div>
    <div class="res" id="params">—</div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 5 URL</b> — coba minimal satu URL dinamis, satu catch-all, dan satu URL yang sengaja tidak cocok.</div>
<script>
  var rules = [
    { file: 'index.vue', match: function (p) { return p === '/'; }, params: {} },
    { file: 'produk/baru.vue', match: function (p) { return p === '/produk/baru'; }, params: {} },
    { file: 'produk/[id].vue', match: function (p) { return /^\\/produk\\/[^/]+$/.test(p) && p !== '/produk/baru'; }, params: null },
    { file: 'artikel/[...slug].vue', match: function (p) { return p.indexOf('/artikel/') === 0; }, params: null },
    { file: 'halaman/[[...slug]].vue', match: function (p) { return p === '/halaman' || p.indexOf('/halaman/') === 0; }, params: null }
  ];
  var urls = ['/', '/produk/baru', '/produk/42', '/artikel/2026/teknologi/nuxt', '/tidak-ada'];
  var seen = {};

  function renderFiles(hitFile) {
    var html = '';
    for (var i = 0; i < rules.length; i++) {
      var f = rules[i].file;
      html += '<div class="' + (f === hitFile ? 'hit' : '') + '">' + f + '</div>';
    }
    document.getElementById('files').innerHTML = html;
  }

  function pick(u, i) {
    var hit = null;
    for (var j = 0; j < rules.length; j++) {
      if (rules[j].match(u)) { hit = rules[j]; break; }
    }
    var res = document.getElementById('res');
    var par = document.getElementById('params');
    if (!hit) {
      res.innerHTML = '<b>404</b> — tidak ada berkas yang cocok';
      par.textContent = '—';
      renderFiles(null);
    } else {
      res.innerHTML = '<b>' + hit.file + '</b> menangkap ' + u;
      if (hit.params === null) {
        var rest = u.split('/').slice(2).filter(Boolean);
        par.textContent = hit.file.indexOf('[...') >= 0 || hit.file.indexOf('[[...') >= 0
          ? JSON.stringify(rest.length ? rest : undefined)
          : JSON.stringify({ id: u.split('/')[2] });
      } else {
        par.textContent = JSON.stringify(hit.params);
      }
      renderFiles(hit.file);
    }
    seen[u] = true;
    var n = 0;
    for (var k in seen) if (seen.hasOwnProperty(k)) n++;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari ' + urls.length + ' URL</b> — perhatikan bagaimana urutan prioritas menentukan pemenangnya.';
  }

  var box = document.getElementById('urls');
  for (var i = 0; i < urls.length; i++) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.textContent = urls[i];
    b.onclick = (function (u) { return function () { pick(u); }; })(urls[i]);
    box.appendChild(b);
  }
  renderFiles(null);
</script>
</body>
</html>`,
      hint: 'Coba /produk/baru dan perhatikan mana yang menang antara berkas statis dan [id].vue, lalu coba /tidak-ada untuk melihat hasil 404.'
    },
    {
      type: 'tip',
      title: 'Membaca peta situs langsung dari daftar berkas',
      text: '<p>Sebelum menambah halaman baru, tanyakan dulu: <b>apakah URL-nya sudah terwakili?</b> Buka <code>app/pages/</code> dan telusuri tiap nama berkas sebagai jalur URL. Kebiasaan ini sekaligus menangkap kekeliruan yang paling sering terjadi — membuat <code>produk/detail/[id].vue</code> padahal <code>produk/[id].vue</code> sudah ada, sehingga dua URL bersaing untuk satu isi.</p><p>Untuk memverifikasi, jalankan <code>nuxt dev</code> dan lihat daftar rute yang tercetak di terminal atau buka panel Routes pada Nuxt DevTools. Daftar itu adalah kebenaran tunggal; bila tidak muncul di sana, halaman Anda tidak akan pernah terbuka.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan pada rute dinamis',
      text: '<ul><li><b>Menyimpan angka sebagai string.</b> <code>route.params.id</code> selalu <code>"42"</code>, bukan <code>42</code>. Perbandingan ketat dan query basis data sering gagal diam-diam karena ini — konversi secara eksplisit di titik masuk.</li><li><b>Lupa <code>&lt;NuxtPage/&gt;</code> pada induk.</b> Rute anak tetap terdaftar dan bisa dibuka, tetapi areanya kosong tanpa pesan error apa pun. Ini penyebab halaman "hilang" yang paling sering dilaporkan.</li><li><b>Catch-all menelan rute sah.</b> <code>[...slug].vue</code> di root folder menangkap semua URL termasuk <code>/login</code>. Taruh catch-all di folder sendiri, bukan di root.</li><li><b>Fetch tidak diulang saat param berubah.</b> Tanpa <code>watch: [id]</code>, pengguna yang berpindah dari produk 42 ke 43 melihat data 42. Ini bug klasik single-page navigation.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Rute dinamis', 'Rute yang segmennya ditentukan saat runtime, dinyatakan dengan kurung siku pada nama berkas seperti <code>[id].vue</code>.'],
        ['route.params', 'Objek reaktif berisi nilai segmen dinamis; selalu bertipe string, atau array untuk catch-all.'],
        ['Catch-all', 'Pola <code>[...slug].vue</code> yang menangkap sisa jalur URL berapa pun panjangnya.'],
        ['Optional catch-all', 'Pola <code>[[...slug]].vue</code> yang juga cocok ketika seluruh sisa jalur kosong.'],
        ['Segmen ganda', 'Satu segmen URL yang dibagi beberapa parameter, misalnya <code>[slug]-[kode].vue</code>.'],
        ['Rute bersarang', 'Hubungan induk-anak antar berkas pada subfolder, dirender lewat <code>&lt;NuxtPage/&gt;</code> di berkas induk.'],
        ['Alias', 'URL tambahan yang menunjuk ke halaman sama tanpa berkas dan tanpa redirect; didefinisikan lewat <code>definePageMeta({ alias })</code>.'],
        ['Prioritas rute', 'Aturan Nuxt menentukan pemenang ketika beberapa pola cocok: statis, lalu param tunggal, lalu segmen ganda, terakhir catch-all.'],
        ['route.fullPath', 'URL lengkap termasuk query dan fragment, berguna sebagai kunci render ulang halaman.'],
        ['createError', 'Fungsi untuk memunculkan halaman error berstatus tertentu; dipakai di sini untuk menghasilkan 404 saat data tidak ditemukan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat folder <code>app/pages/produk/</code> berisi <code>index.vue</code>, <code>baru.vue</code>, dan <code>[id].vue</code>, lalu catat semua URL yang muncul di daftar rute beserta berkas mana yang menanganinya.</li><li>Tambahkan <code>artikel/[...slug].vue</code> dan buktikan bahwa <code>/artikel/2026/teknologi</code> mengembalikan array dua elemen — lalu ubah menjadi <code>[[...slug]].vue</code> dan jelaskan apa yang berubah pada <code>/artikel</code>.</li><li>Bangun rute dasbor bersarang dengan berkas induk yang memuat <code>&lt;NuxtPage/&gt;</code>, buka satu anaknya, lalu hapus sementara <code>&lt;NuxtPage/&gt;</code> dan amati apa yang terjadi pada tampilannya.</li><li><b>Checkpoint:</b> kamu bisa menerjemahkan struktur folder menjadi daftar rute, membedakan keempat pola dinamis, membaca <code>route.params</code> dengan konversi tipe yang benar, serta menyelesaikan konflik prioritas tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Nama berkas pada <code>app/pages/</code> adalah sintaks rute: <b><code>[id]</code></b> untuk satu segmen, <b><code>[...slug]</code></b> untuk sisa jalur, dan <b><code>[[...slug]]</code></b> bila sisa jalur itu boleh kosong.',
    'Subfolder membentuk <b>rute bersarang</b>; berkas induk wajib memuat <code>&lt;NuxtPage/&gt;</code> agar halaman anak tampil, dan <code>route.params</code> selalu berupa string atau array.',
    'Ketika beberapa pola cocok, Nuxt memilih <b>statis &gt; param tunggal &gt; segmen ganda &gt; catch-all — urutan ini menyelesaikan sebagian besar URL yang tertangkap pola salah.',
    'Gunakan <code>alias</code> untuk URL cadangan, <code>watch</code> pada fetch agar data ikut berganti, dan <code>createError(404)</code> untuk menampilkan halaman error ketika data tidak ditemukan.'
  ]
});
