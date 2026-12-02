/* ============================================================
   Pelajaran Nuxt — 06: File-Based Routing di app/pages
   (Roadmap Level 2 — bab Routing & Navigasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'file-based-routing',
  title: 'File-Based Routing di app/pages',
  chapter: 'Routing & Navigasi',
  duration: '24 menit',
  intro: [
    'Router adalah bagian pertama yang biasanya ditulis tangan dalam proyek Vue: daftar rute, konfigurasi history, lalu pemasangan pluginnya. Nuxt menghapus pekerjaan itu sepenuhnya — <b>setiap berkas di <code>app/pages/</code> otomatis menjadi satu URL</b>, dan daftar rutenya dibangun ulang setiap kali dev server menyala.',
    'Konvensinya sangat sederhana: nama berkas menjadi nama halaman, susunan folder menjadi susunan alamat, serta <code>index.vue</code> menempati alamat direktorinya. Karena struktur folder = struktur situs, membaca daftar berkas di <code>app/pages/</code> sudah cukup untuk membayangkan peta navigasi tanpa membuka satu pun berkas konfigurasi.',
    'Pelajaran ini membedah pemetaan berkas ke URL beserta nama rute otomatisnya, kewajiban <code>&lt;NuxtPage/&gt;</code> pada <code>app/app.vue</code>, metadata halaman lewat <code>definePageMeta</code>, perbandingan <code>&lt;NuxtLink&gt;</code> dengan tag <code>&lt;a&gt;</code>, code-splitting per rute, perilaku saat folder halaman tidak ada, sampai cara melihat daftar rute selama pengembangan.'
  ],
  objectives: [
    'Menerjemahkan susunan <code>app/pages/</code> menjadi daftar URL serta nama rute yang dihasilkan otomatis',
    'Menempatkan <code>&lt;NuxtPage/&gt;</code> pada <code>app/app.vue</code> dan menjelaskan akibatnya bila ditinggalkan',
    'Memakai <code>definePageMeta</code> untuk judul, alias, layout, middleware, dan key halaman',
    'Menjelaskan keunggulan <code>&lt;NuxtLink&gt;</code> di atas tag <code>&lt;a&gt;</code>, code-splitting per rute, serta perilaku router saat folder <code>pages/</code> tidak ada'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dari berkas menjadi rute, dan kewajiban NuxtPage</h3><p>Setiap berkas <code>.vue</code> di dalam <code>app/pages/</code> diubah Nuxt menjadi satu catatan rute berisi jalur URL, nama, dan komponennya. Proses ini berjalan saat <code>nuxt dev</code> menyala dan saat build, memakai Vue Router di bawahnya, sehingga pengembang tidak pernah menulis string rute secara manual — <b>menambah berkas sama dengan menambah halaman, mengganti nama berkas sama dengan mengganti alamat</b>.</p><p>Di sisi lain, <code>app/app.vue</code> adalah cangkang aplikasi yang selalu dirender terlepas dari URL mana pun. Di dalamnya wajib ada <code>&lt;NuxtPage/&gt;</code>: satu placeholder tempat Nuxt menaruh komponen halaman yang sedang cocok. Tanpa placeholder itu, router tetap bekerja dan alamat di bilah URL tetap berubah, tetapi layar tidak pernah menampilkan halaman mana pun. Pada proyek nyata placeholder itu dibungkus <code>&lt;NuxtLayout/&gt;</code> agar kerangka halaman dapat dipilih per rute.</p>'
    },
    {
      type: 'example',
      title: 'Cangkang aplikasi dan dua halaman pertama',
      lang: 'html',
      output: false,
      code: `<!-- app/app.vue — cangkang aplikasi; tanpa NuxtPage halaman tidak pernah tampil -->
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<!-- app/pages/index.vue — muncul di rute / -->
<template>
  <h1>Beranda</h1>
</template>

<!-- app/pages/tentang.vue — muncul di rute /tentang -->
<template>
  <h1>Tentang</h1>
</template>`,
      explain: [
        '<code>&lt;NuxtPage/&gt;</code> adalah titik penempatan komponen halaman; tanpanya, perpindahan rute tetap terjadi di latar belakang tetapi isi layar tetap berupa isi <code>app.vue</code> sehingga pengguna mengira aplikasi rusak.',
        'Tidak ada berkas router yang ditulis tangan: daftar rute dibangun ulang dari isi <code>app/pages/</code> setiap kali dev server menyala, sehingga menambah satu berkas langsung menambah satu halaman tanpa pendaftaran.',
        '<code>&lt;NuxtLayout&gt;</code> hanya membungkus agar layout dapat dipilih per halaman pada pelajaran berikutnya; bila belum memakai layout sama sekali, <code>&lt;NuxtPage/&gt;</code> saja sudah cukup.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tabel pemetaan berkas ke URL</h3><p>Aturannya hanya tiga: berkas <code>index.vue</code> menempati alamat direktorinya, berkas biasa menambah satu segmen alamat, dan susunan folder diikuti persis oleh susunan URL. Nama rute dihasilkan dari jalur berkas itu juga, dengan tanda hubung sebagai pemisah.</p><table><thead><tr><th>Berkas di <code>app/pages/</code></th><th>URL</th><th>Nama rute</th></tr></thead><tbody><tr><td><code>index.vue</code></td><td><code>/</code></td><td><code>index</code></td></tr><tr><td><code>tentang.vue</code></td><td><code>/tentang</code></td><td><code>tentang</code></td></tr><tr><td><code>produk/index.vue</code></td><td><code>/produk</code></td><td><code>produk</code></td></tr><tr><td><code>produk/daftar.vue</code></td><td><code>/produk/daftar</code></td><td><code>produk-daftar</code></td></tr><tr><td><code>blog/2026/arsip.vue</code></td><td><code>/blog/2026/arsip</code></td><td><code>blog-2026-arsip</code></td></tr></tbody></table><p>Dua konsekuensi praktis langsung terlihat. Pertama, <b>alamat root <code>/</code> selalu datang dari <code>index.vue</code></b> — tanpa berkas itu, halaman pertama akan menampilkan 404. Kedua, <b>mengganti nama berkas mengganti URL</b>, sehingga setiap tautan lama ikut putus; untuk mempertahankannya, daftarkan alamat lama lewat <code>alias</code> pada <code>definePageMeta</code> atau lewat aturan pengalihan. Pola ini berlaku sampai kedalaman berapa pun: folder hanya menambah segmen alamat, tidak pernah mengubah cara sebuah berkas diterjemahkan.</p>'
    },
    {
      type: 'example',
      title: 'definePageMeta: metadata halaman dalam satu deklarasi',
      lang: 'vue',
      output: false,
      code: `<!-- app/pages/tentang.vue -->
<script setup lang="ts">
definePageMeta({
  title: 'Tentang Kami',
  alias: ['/profil', '/tentang-kami'],
  layout: 'lebar',
  middleware: ['catat-kunjungan'],
  key: (r) => r.fullPath,
})

const route = useRoute()
const judul = computed(() => route.meta.title)
</script>

<template>
  <section>
    <h1>{{ judul }}</h1>
    <NuxtLink to="/">Kembali ke beranda</NuxtLink>
  </section>
</template>`,
      explain: [
        '<code>definePageMeta</code> adalah compiler macro yang dibaca sebelum komponen dieksekusi, sehingga layout, middleware, dan alias terpasang tanpa satu baris kode runtime; karena itu macro ini hanya berlaku pada berkas di <code>app/pages/</code>.',
        '<code>alias</code> mendaftarkan alamat tambahan yang menunjuk komponen yang sama — berguna saat alamat lama dipindah tanpa memutus tautan yang sudah beredar maupun indeks mesin pencari.',
        '<code>key</code> menentukan identitas instance halaman: memakai <code>route.fullPath</code> membuat komponen dibangun ulang pada setiap perubahan alamat, sehingga state lokal dan efek samping seperti fetch ikut dijalankan ulang.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Nama rute otomatis dan isi definePageMeta</h3><p>Nama rute dibentuk dari jalur berkas, bukan dari teks di dalamnya — itulah sebabnya nama pada tabel di atas dapat dipakai untuk <code>navigateTo({ name: "produk-daftar" })</code> tanpa pernah mendeklarasikannya. Selain nama, <code>definePageMeta</code> menerima metadata berikut:</p><table><thead><tr><th>Kunci</th><th>Fungsi</th></tr></thead><tbody><tr><td><code>title</code></td><td>Judul halaman sebagai metadata kustom; dibaca dari <code>route.meta.title</code> lalu diteruskan ke <code>useHead</code> agar menjadi judul dokumen</td></tr><tr><td><code>alias</code></td><td>Daftar alamat tambahan yang menunjuk komponen yang sama</td></tr><tr><td><code>layout</code></td><td>Nama berkas di <code>app/layouts/</code> yang dipakai, atau <code>false</code> untuk menonaktifkan layout</td></tr><tr><td><code>middleware</code></td><td>Nama middleware di <code>app/middleware/</code> atau fungsi inline yang dijalankan sebelum halaman tampil</td></tr><tr><td><code>key</code></td><td>Kunci ulang komponen halaman agar dibangun ulang pada kondisi tertentu</td></tr><tr><td><code>validate</code></td><td>Fungsi penerima <code>route</code> yang mengembalikan <code>false</code> untuk menolak parameter dan memunculkan 404</td></tr><tr><td><code>redirect</code></td><td>Pengalihan langsung saat alamat ini dicocokkan</td></tr></tbody></table><p>Satu catatan penting: <code>title</code> bukan kunci bawaan yang otomatis mengisi tag judul dokumen — ia tersimpan di <code>route.meta</code>, lalu pelajaran SEO mengambilnya untuk <code>useHead</code>. Dengan begitu penulisan judul tetap terpusat dan dapat dipakai ulang untuk keperluan lain, misalnya menampilkan judul pada daftar riwayat navigasi.</p><p>Satu batasan yang perlu diingat: isi <code>definePageMeta</code> diekstrak oleh compiler menjadi modul tersendiri, sehingga nilainya harus berupa literal yang dapat dibaca tanpa mengeksekusi komponen. Merujuk variabel luar, hasil impor, atau objek dinamis di dalamnya akan gagal diam-diam dan kembali ke nilai bawaan. Hanya fungsi tertentu — <code>middleware</code>, <code>validate</code>, <code>key</code>, dan <code>scrollToTop</code> — yang memang diizinkan berupa fungsi.</p>'
    },
    {
      type: 'example',
      title: 'NuxtLink versus tag anchor biasa',
      lang: 'html',
      output: false,
      code: `<!-- app/pages/index.vue -->
<template>
  <nav>
    <!-- NuxtLink: router menangani perpindahan, state halaman tetap utuh -->
    <NuxtLink to="/tentang">Tentang</NuxtLink>
    <NuxtLink to="/produk" prefetch>Tentang produk</NuxtLink>

    <!-- tag anchor: memicu pemuatan dokumen penuh untuk alamat internal -->
    <a href="/tentang">Tentang (versi lama)</a>

    <!-- tautan keluar tetap memakai tag anchor biasa -->
    <a href="https://nuxt.com/docs" target="_blank" rel="noopener">Dokumentasi</a>
  </nav>
</template>`,
      explain: [
        '<code>&lt;NuxtLink&gt;</code> tetap merender tag <code>&lt;a&gt;</code> dengan <code>href</code> yang sama sehingga tetap bisa disalin atau dibuka tab baru, namun setelah hidrasi perpindahannya ditangani router: alamat berganti lewat History API tanpa memuat ulang dokumen.',
        'Tag <code>&lt;a&gt;</code> untuk alamat internal selalu memicu pemuatan penuh — JavaScript diunduh ulang, state hilang, dan pengunjung melihat kedipan putih sebelum halaman siap; karena itu hanya dipakai untuk tautan keluar maupun berkas unduhan.',
        'Nuxt menambah kecepatan lewat prefetch: begitu tautan masuk viewport, chunk halaman tujuan beserta payload-nya sudah diunduh lebih dulu sehingga klik terasa instan tanpa menunggu unduhan berkas baru.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Code-splitting per rute dan perilaku saat folder pages tidak ada</h3><p>Nuxt mengimpor setiap halaman secara dinamis, sehingga tiap rute menjadi berkas JavaScript tersendiri. Pengunjung yang membuka <code>/</code> hanya mengunduh berkas halaman beranda, bukan seluruh halaman situs — inilah yang membuat aplikasi besar tetap ringan pada kunjungan pertama. Pemisahan ini menyala secara bawaan dan hampir tidak pernah layak dimatikan; mematikannya justru menambah unduhan awal di koneksi lambat.</p><p>Di sisi lain, folder <code>app/pages/</code> menentukan apakah integrasi router dijalankan sama sekali. Tanpa folder itu, Nuxt tidak mengaktifkan Vue Router: <code>&lt;NuxtPage/&gt;</code> tidak menampilkan apa pun dan seluruh aplikasi hanya memuat isi <code>app/app.vue</code>. Untuk memaksa router hidup walau folder belum dibuat — misalnya rute didaftarkan modul atau lapisan luar — set <code>pages: true</code> pada konfigurasi; kebalikannya, <code>pages: false</code> mematikan router walau folder sudah ada. Bila yang diinginkan adalah aplikasi tanpa render server sama sekali, itu keputusan lain: <code>ssr: false</code>, bukan ketiadaan folder halaman.</p><p>Saat pengembangan, daftar rute dapat dilihat tanpa menebak-nebak: buka <b>Nuxt DevTools</b> lalu pilih tab <b>Routes</b> untuk melihat nama, jalur, dan komponen tiap rute, atau cetak sendiri lewat <code>getRoutes()</code> dari router pada sebuah plugin yang hanya berjalan saat <code>import.meta.dev</code>.</p>'
    },
    {
      type: 'example',
      title: 'Memaksa integrasi router dan mencetak daftar rute saat dev',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — aktif otomatis bila app/pages/ terdeteksi, di sini dipaksakan
export default defineNuxtConfig({
  pages: true,
})

// app/plugins/rute-dev.ts — mencetak daftar rute hanya pada pengembangan
export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.dev) return

  const daftar = nuxtApp.$router.getRoutes()
  console.table(
    daftar.map((r) => ({ name: r.name, path: r.path })),
  )
})`,
      explain: [
        'Kunci <code>pages</code> menentukan nasib integrasi router: <code>true</code> memaksanya walau folder belum ada, <code>false</code> mematikannya walau folder sudah ada, dan tanpa nilai Nuxt memutuskan sendiri berdasarkan keberadaan <code>app/pages/</code>.',
        'Plugin berjalan sekali setiap aplikasi dimuat; penjaga <code>import.meta.dev</code> memastikan tabel rute hanya muncul pada pengembangan sehingga berkas produksi bersih dari log dan tidak menyentuh router di luar kebutuhan.',
        'Tab Routes pada Nuxt DevTools adalah cara tercepat saat sedang menata rute karena menampilkan nama, jalur, dan komponen sekaligus — berguna untuk menemukan dua berkas yang ternyata menghasilkan alamat yang sama.'
      ]
    },
    {
      type: 'example',
      title: 'Melihat daftar rute yang sedang dipakai aplikasi',
      lang: 'bash',
      output: false,
      code: `# sesi pengembangan yang sudah berjalan
$ npm run dev
Nuxt 4.7.0 with Node v22.14.0
➜ Local:    http://localhost:3000/
➜ DevTools: http://localhost:3000/__nuxt_devtools__/

# tab Routes pada Nuxt DevTools memperlihatkan isi router
name                 path                  component
----                 ----                  ---------
index                /                     pages/index.vue
tentang              /tentang              pages/tentang.vue
produk               /produk               pages/produk/index.vue
produk-daftar        /produk/daftar        pages/produk/daftar.vue
blog-2026-arsip      /blog/2026/arsip      pages/blog/2026/arsip.vue
about-alias          /profil               pages/tentang.vue

# pemakaian nama rute di dalam halaman mana pun
#   navigateTo({ name: 'produk-daftar' })`,
      explain: [
        'Baris pada tabel berasal dari isi <code>app/pages/</code>, sehingga satu nama yang tidak cocok dengan berkas mana pun menandakan ada sisa berkas lama atau alias yang menambah alamat tambahan ke rute yang sama.',
        'Memakai nama rute untuk navigasi lebih tahan banting daripada menggabungkan string alamat: alamat boleh berubah di kemudian hari selama nama tidak ikut diubah, dan tautan tetap menunjuk halaman yang benar.',
        'DevTools membaca router yang sama persis dengan yang dipakai aplikasi, sehingga apa yang tampil di panel bukan perkiraan melainkan catatan rute yang sedang aktif di memori.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: menebak URL dari struktur berkas lalu menguji dua gaya tautan',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .wrap { display: flex; gap: 12px; flex-wrap: wrap; }
  .col { flex: 1 1 250px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 8px 0 4px; }
  .files button { display: block; width: 100%; text-align: left; margin-bottom: 6px; padding: 8px 10px;
                  border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; font-size: 12px;
                  cursor: pointer; color: #334155; font-family: ui-monospace, monospace; }
  .files button:hover { border-color: #94a3b8; }
  .files button.done { background: #f0fdf4; border-color: #86efac; color: #15803d; font-weight: 700; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px; }
  .box h4 { margin: 0 0 4px; font-size: 12px; color: #475569; }
  .box p { margin: 0; font-family: ui-monospace, monospace; font-size: 12.5px; color: #0f172a; }
  .nav button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px;
                font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; margin-right: 6px; }
  .nav button.klien { background: #eef2ff; border-color: #a5b4fc; color: #4338ca; }
  .nav button.penuh { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
  .reload { font-size: 12px; color: #475569; background: #fff; border: 1px solid #e2e8f0;
            border-radius: 6px; padding: 8px 10px; margin-top: 8px; }
  .reload b { color: #b91c1c; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi: pilih berkas di kiri, lihat URL yang dihasilkan</h3>
<div class="wrap">
  <div class="col files" id="files">
    <button data-i="0">app/pages/index.vue</button>
    <button data-i="1">app/pages/tentang.vue</button>
    <button data-i="2">app/pages/produk/index.vue</button>
    <button data-i="3">app/pages/produk/daftar.vue</button>
    <button data-i="4">app/pages/blog/2026/arsip.vue</button>
    <button data-i="5">app/app.vue (tanpa NuxtPage)</button>
  </div>
  <div class="col">
    <div class="box"><h4>URL</h4><p id="url">-</p></div>
    <div class="box"><h4>Nama rute</h4><p id="nama">-</p></div>
    <div class="box"><h4>Catatan berkas</h4><p id="ket" style="font-family:system-ui,sans-serif;font-size:12px;color:#475569">Pilih satu berkas di kolom kiri.</p></div>
    <div class="lbl">Pindah halaman</div>
    <div class="nav">
      <button class="klien" id="lnk">NuxtLink</button>
      <button class="penuh" id="anc">tag &lt;a&gt;</button>
    </div>
    <div class="reload" id="rl">Pemuatan ulang dokumen: <b>0 kali</b></div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 7 langkah</b> — mulai dari berkas index.vue.</div>
<script>
  var done = {};
  var reloads = 0;
  var peta = [
    { url: '/', nama: 'index' },
    { url: '/tentang', nama: 'tentang' },
    { url: '/produk', nama: 'produk' },
    { url: '/produk/daftar', nama: 'produk-daftar' },
    { url: '/blog/2026/arsip', nama: 'blog-2026-arsip' },
    { url: '/', nama: 'tidak ada rute' }
  ];
  var keterangan = [
    'Berkas index.vue selalu menempati alamat direktori, yaitu alamat root.',
    'Nama berkas menjadi satu segmen alamat dan sekaligus nama rutenya.',
    'Berkas index di dalam folder menempati alamat folder, bukan alamat kosong.',
    'Susunan folder diikuti persis oleh URL, lalu nama rute menyambungnya dengan tanda hubung.',
    'Kedalaman folder berapa pun tetap mengikuti pola yang sama dari root sampai berkas terakhir.',
    'Tanpa NuxtPage di app.vue, router tetap mengganti URL tetapi layar tidak menampilkan halaman mana pun.'
  ];

  var urlEl = document.getElementById('url');
  var namaEl = document.getElementById('nama');
  var ket = document.getElementById('ket');
  var rl = document.getElementById('rl');
  var foot = document.getElementById('foot');

  function render() {
    var n = 0;
    for (var k in done) if (done[k]) n++;
    foot.innerHTML = 'Sudah dicoba: <b>' + n + ' dari 7 langkah</b> — ' +
      (n === 7 ? 'seluruh pemetaan sudah dicek, dari berkas sampai cangkang aplikasi.' :
        'lanjutkan berurutan untuk melihat pola nama berkas menjadi URL.');
  }

  var btns = document.querySelectorAll('#files button');
  for (var i = 0; i < btns.length; i++) {
    btns[i].onclick = function () {
      var idx = +this.getAttribute('data-i');
      if (done[idx]) return;
      done[idx] = true;
      this.className = 'done';
      urlEl.textContent = peta[idx].url;
      namaEl.textContent = peta[idx].nama;
      ket.textContent = keterangan[idx];
      render();
    };
  }

  document.getElementById('lnk').onclick = function () {
    done[6] = true;
    rl.innerHTML = 'Pemuatan ulang dokumen: <b>' + reloads + ' kali</b> — NuxtLink menangani perpindahan lewat History API, state tetap utuh.';
    render();
  };

  document.getElementById('anc').onclick = function () {
    done[6] = true;
    reloads++;
    rl.innerHTML = 'Pemuatan ulang dokumen: <b>' + reloads + ' kali</b> — tag anchor memuat ulang seluruh halaman dan mengosongkan state.';
    render();
  };
</script>
</body>
</html>`,
      hint: 'Klik seluruh berkas untuk membaca pola pemetaannya, lalu bandingkan tombol NuxtLink dengan tag anchor pada penghitung pemuatan ulang dokumen.'
    },
    {
      type: 'tip',
      title: 'Menjaga alamat tetap stabil selama situs berkembang',
      text: '<p>URL adalah kontrak dengan pengunjung, mesin pencari, dan tautan yang sudah tersebar. Karena itu saat mengganti nama berkas, daftarkan alamat lama lewat <code>alias</code> pada <code>definePageMeta</code> sebelum menghapusnya, dan uji alamat baru lewat tab Routes pada Nuxt DevTools. Untuk tautan internal, biasakan <code>&lt;NuxtLink&gt;</code> bahkan untuk alamat yang terlihat sederhana; gunakan bentuk objek pada properti <code>to</code> saat perlu query, misalnya <code>{ path: "/produk", query: { urut: "harga" } }</code>, dan biarkan tag <code>&lt;a&gt;</code> hanya untuk alamat di luar situs.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan file-based routing yang paling sering membingungkan',
      text: '<ul><li><b><code>&lt;NuxtPage/&gt;</code> tidak ditemukan di <code>app/app.vue</code>.</b> Gejalanya halus: alamat berganti, judul berganti, tetapi isi layar tidak berubah. Periksa cangkang aplikasi lebih dulu sebelum menyalahkan router.</li><li><b>Memakai tag <code>&lt;a&gt;</code> untuk alamat internal.</b> Setiap klik berarti unduhan ulang dan kehilangan state; hanya pakai untuk tautan keluar atau berkas unduhan.</li><li><b>Mengganti nama berkas tanpa alias.</b> URL lama langsung 404 dan tautan lama rusak — pindahkan berkas dulu, pasang <code>alias</code>, baru bersihkan yang lama.</li><li><b>Menaruh <code>definePageMeta</code> di komponen biasa.</b> Macro ini hanya dibaca pada berkas di <code>app/pages/</code>; di komponen lain nilainya tidak pernah dipakai sehingga layout dan middleware seolah tidak bereaksi.</li><li><b>Mengira tanpa folder <code>pages/</code> berarti aplikasi murni CSR.</b> Yang terjadi hanya router yang tidak diaktifkan; agar benar-benar tanpa render server, set <code>ssr: false</code> pada konfigurasi.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['File-based routing', 'Sistem Nuxt yang mengubah setiap berkas di <code>app/pages/</code> menjadi satu rute tanpa perlu menulis daftar rute secara manual.'],
        ['<code>&lt;NuxtPage/&gt;</code>', 'Komponen placeholder pada <code>app/app.vue</code> yang menampilkan halaman sesuai URL; tanpa ini halaman tidak pernah muncul.'],
        ['Nama rute', 'Identitas rute hasil olahan jalur berkas, dipisahkan tanda hubung, misalnya <code>produk/daftar.vue</code> menjadi <code>produk-daftar</code>.'],
        ['<code>definePageMeta</code>', 'Compiler macro pada berkas halaman untuk menetapkan alias, layout, middleware, key, validate, dan metadata lain sebelum komponen dieksekusi.'],
        ['alias', 'Alamat tambahan yang menunjuk komponen halaman yang sama sehingga alamat lama tetap hidup setelah berkas dipindah.'],
        ['Code-splitting', 'Pemisahan bundel per rute melalui impor dinamis, sehingga pengunjung hanya mengunduh JavaScript halaman yang sedang dibuka.'],
        ['<code>&lt;NuxtLink&gt;</code>', 'Komponen tautan Nuxt yang merender tag anchor biasa tetapi menangani perpindahan lewat router sehingga dokumen tidak dimuat ulang.'],
        ['Prefetch', 'Pengunduhan awal chunk halaman tujuan begitu tautan masuk viewport agar klik berikutnya terasa langsung.'],
        ['Kunci <code>pages</code>', 'Sakelar pada <code>nuxt.config</code> yang memaksa atau mematikan integrasi Vue Router; tanpa nilai, keputusannya berdasar keberadaan folder halaman.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat lima berkas di <code>app/pages/</code> — termasuk dua berkas dalam satu folder — lalu tulis tangan tabel berkas, URL, dan nama rutenya sebelum memeriksanya lewat tab Routes pada DevTools.</li><li>Hapus <code>&lt;NuxtPage/&gt;</code> dari <code>app/app.vue</code>, buka dua alamat yang berbeda, lalu jelaskan dengan kata sendiri apa yang terlihat di layar dan mengapa alamat tetap berganti.</li><li>Daftarkan <code>alias</code> untuk satu halaman, buka alamat lama dan alamat baru, lalu pastikan keduanya menampilkan komponen yang sama dengan judul yang konsisten.</li><li><b>Checkpoint:</b> penulis mampu memetakan berkas ke URL dan nama rute, menyebut kewajiban <code>&lt;NuxtPage/&gt;</code>, menjelaskan peran lima kunci <code>definePageMeta</code>, serta membedakan <code>&lt;NuxtLink&gt;</code>, tag <code>&lt;a&gt;</code>, dan code-splitting per rute tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Setiap berkas di <code>app/pages/</code> menjadi satu rute: <code>index.vue</code> menempati <code>/</code>, berkas biasa menambah satu segmen URL, dan folder mengikuti susunan alamat sampai ke nama rutenya.',
    '<code>app/app.vue</code> wajib memuat <code>&lt;NuxtPage/&gt;</code> — tanpanya router tetap berganti halaman tetapi layar tidak pernah menampilkan isi halaman.',
    '<code>definePageMeta</code> menata metadata per halaman: <code>title</code>, <code>alias</code>, <code>layout</code>, <code>middleware</code>, <code>key</code>, sampai <code>validate</code> untuk menolak parameter yang tidak valid.',
    'Navigasi internal memakai <code>&lt;NuxtLink&gt;</code> agar dokumen tidak dimuat ulang dan chunk ikut diprefetch; tiap rute terpisah sebagai bundel sendiri, sementara folder <code>pages/</code> yang absen membuat integrasi router tidak diaktifkan.'
  ]
});
