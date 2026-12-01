/* ============================================================
   Pelajaran Nuxt — 01: Pengenalan Nuxt: Vue Framework Full-Stack
   (Roadmap Level 1 — bab Fondasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'pengenalan-nuxt',
  title: 'Pengenalan Nuxt: Vue Framework Full-Stack',
  chapter: 'Fondasi',
  duration: '18 menit',
  intro: [
    'Proyek Vue biasa dikirim ke browser sebagai satu berkas HTML, lalu seluruh halaman disusun oleh JavaScript di sana. Cepat, sederhana, dan cukup untuk banyak aplikasi — sampai muncul pertanyaan yang tidak bisa dijawab tanpa server: bagaimana mesin pencari membaca halaman yang isinya baru muncul setelah JavaScript selesai berjalan? Bagaimana mengambil data dari basis data perusahaan tanpa membongkar keamanannya? <b>Nuxt dibangun untuk menjawab kedua pertanyaan itu.</b>',
    '<b>Nuxt adalah full-stack framework berbasis Vue</b>: satu proyek yang berisi halaman Vue, router, pengambilan data, server API, dan mesin render di sisi server. Nuxt memakai Vue 3 sebagai lapisan antarmuka, Nitro sebagai mesin server, dan Unhead sebagai pengelola kepala dokumen — semuanya terpasang sejak awal tanpa perlu menyusun sendiri konfigurasinya.',
    'Pelajaran ini memetakan empat hal sekaligus: apa yang dibawa Nuxt di atas Vue murni, empat mode rendering yang menjadi jantung kerjanya, peta ekosistem di sekitarnya (Nitro, UnJS, Unhead, Vue 3), serta jarak Nuxt 3 ke Nuxt 4 yang menjadi versi acuan sepanjang materi ini.'
  ],
  objectives: [
    'Menjelaskan posisi Nuxt di atas Vue: apa saja yang otomatis tersedia dan masalah apa yang sekaligus dipecahkannya',
    'Membedakan empat mode rendering — CSR, SSR, SSG, dan ISR — beserta konsekuensinya untuk SEO, performa, dan biaya server',
    'Membaca peta ekosistem Nuxt — Nitro, Unhead, UnJS, Vue 3, Vite — dan peran masing-masing dalam satu permintaan halaman',
    'Menentukan kapan sebuah proyek layak memakai Nuxt, termasuk mempertimbangkan perubahan besar Nuxt 3 ke Nuxt 4'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Apa itu Nuxt, dan apa bedanya dengan Vue?</h3><p><b>Nuxt adalah full-stack framework berbasis Vue 3</b>, pertama dirilis pada 2016 dan kini berada di bawah payung UnJS di GitHub. Kunci pemahamannya satu kalimat: <b>Vue merawat antarmuka, Nuxt merawat segala sesuatu di sekitarnya</b> — routing berbasis file, pengambilan data, render di server, SEO, API, sampai perintah build untuk produksi.</p><p>Bandingkan tiga jalur membangun aplikasi Vue:</p><table><thead><tr><th>Aspek</th><th>Vue SPA saja</th><th>Nuxt</th><th>Next.js</th></tr></thead><tbody><tr><td><b>Framework</b></td><td>Vue 3 + Vue Router + Pinia disusun manual</td><td>Semua sudah terpasang dan terkonfigurasi</td><td>React + routing & server bawaan</td></tr><tr><td><b>Render awal</b></td><td>Hanya di browser (CSR)</td><td>Server, lalu browser (SSR) atau statis</td><td>Server, lalu browser (SSR/ISR)</td></tr><tr><td><b>Routing</b></td><td>Ditulis manual di <code>router/index.js</code></td><td>Otomatis dari isi folder <code>app/pages/</code></td><td>Otomatis dari folder <code>app/</code></td></tr><tr><td><b>API</b></td><td>Proyek terpisah</td><td>Server routes bawaan (Nitro)</td><td>Route handlers bawaan</td></tr><tr><td><b>SEO</b></td><td>Perlu prerender manual</td><td><code>useSeoMeta</code> + SSR bawaan</td><td>Metadata API bawaan</td></tr><tr><td><b>Alasan memilih</b></td><td>Aplikasi internal, demo, prototipe</td><td>Produk publik yang butuh SEO + API</td><td>Tim React yang butuh pola serupa</td></tr></tbody></table><p>Pola yang terbaca: Nuxt adalah Vue yang sudah dilengkapi kerangka kerja. Kita tetap menulis komponen Vue persis seperti biasa — yang berubah adalah <i>di mana</i> komponen itu dijalankan dan <i>siapa</i> yang mengambil datanya.</p>'
    },
    {
      type: 'example',
      title: 'Bentuk proyek Nuxt 4: folder yang sudah bicara sendiri',
      lang: 'bash',
      output: false,
      code: `$ npm create nuxt@latest katalog-produk
$ cd katalog-produk && npm run dev

# struktur Nuxt 4 yang dihasilkan
katalog-produk/
├── app/                 # sisi klien & halaman (srcDir baru di Nuxt 4)
│   ├── app.vue          # akar aplikasi, wajib memuat <NuxtPage/>
│   ├── pages/           # file-based routing
│   ├── components/      # auto-import
│   ├── composables/     # auto-import (useXxx)
│   └── layouts/         # kerangka halaman
├── server/              # server Nitro: API, middleware, plugin
│   └── api/             # menjadi /api/*
├── public/              # aset statis disalin apa adanya
├── shared/              # kode dipakai dua sisi (server & klien)
├── nuxt.config.ts       # satu titik konfigurasi
└── package.json`,
      explain: [
        'Folder <code>app/</code> menjadi rumah seluruh kode sisi klien di Nuxt 4, sedangkan <code>server/</code> berdiri sendiri sebagai bagian yang hanya dijalankan di server — pembagian ini yang membuat kebocoran rahasia sulit terjadi tanpa disengaja.',
        'Tidak ada file router manual: <code>app/pages/</code> yang menentukan URL, sehingga struktur folder = struktur navigasi situs.',
        'Perintah <code>npm run dev</code> langsung menghadirkan dev server di port 3000 lengkap dengan hot module replacement dan Nuxt DevTools.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Empat mode rendering: inti dari Nuxt</h3><p><b>Rendering</b> adalah proses mengubah komponen Vue menjadi HTML. Vue bisa melakukannya di browser, dan Nuxt juga bisa melakukannya di server — pilihan itulah yang melahirkan empat mode berikut, masing-masing dengan harga dan untungnya sendiri.</p><table><thead><tr><th>Mode</th><th>HTML dibuat di</th><th>SEO</th><th>Butuh server?</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><b>CSR</b> (client-side)</td><td>Browser pengunjung</td><td>Lemah — crawler melihat kerangka kosong</td><td>Tidak (hosting statis)</td><td>Dasbor internal, aplikasi login</td></tr><tr><td><b>SSR</b> (server-side)</td><td>Server tiap permintaan</td><td>Sempurna</td><td>Ya</td><td>Konten berubah sering, personalisasi</td></tr><tr><td><b>SSG</b> (static)</td><td>Saat build, lalu disimpan</td><td>Sempurna</td><td>Tidak (CDN)</td><td>Blog, dokumentasi, landing page</td></tr><tr><td><b>ISR</b> (incremental)</td><td>Saat build, diperbarui berkala</td><td>Sempurna</td><td>Ya, ringan</td><td>Katalog yang jarang berubah</td></tr></tbody></table><p>Nuxt memakai <b>SSR sebagai bawaan</b>. Kita tidak memilih mode di awal proyek — kita memilihnya per halaman lewat konfigurasi <code>routeRules</code>, misalnya beranda diprarender statis sementara halaman profil dirender ulang tiap permintaan.</p>'
    },
    {
      type: 'example',
      title: 'Satu konfigurasi, empat mode berbeda per halaman',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts
export default defineNuxtConfig({
  // true = SSR (bawaan); false = seluruh aplikasi CSR
  ssr: true,

  routeRules: {
    '/':            { prerender: true },   // SSG: dibuat saat build
    '/katalog':     { prerender: true },   // SSG + boleh ditautkan crawler
    '/artikel/**':  { isr: 3600 },         // ISR: segarkan tiap 1 jam
    '/dasbor':      { ssr: false },        // CSR: murni di browser
    '/api/**':      { cors: true },        // aturan khusus Nitro
  },

  app: {
    head: {
      titleTemplate: '%s · Katalog Produk',
      htmlAttrs: { lang: 'id' },
    },
  },
})`,
      explain: [
        'Empat baris <code>routeRules</code> sudah cukup untuk melayani situs statis, hibrida, dan aplikasi privat dari satu codebase yang sama — tidak perlu membangun dua proyek terpisah.',
        'Kunci <code>prerender</code> membuat halaman dibuat sekali saat <code>nuxt build</code>, lalu disajikan sebagai berkas statis; kunci <code>isr</code> menambahkan masa berlaku agar konten tetap segar tanpa render ulang tiap kunjungan.',
        '<code>ssr: false</code> di satu rute adalah cara paling aman menangani halaman yang membutuhkan API browser (kamera, geolokasi) tanpa mematikan SEO untuk seluruh situs.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Alur satu permintaan halaman di Nuxt</h3><p>Ketika pengguna mengetik URL, Nuxt menjalankan rantai yang hampir sama di server maupun di browser. Di server, komponen Vue dieksekusi menjadi string HTML lengkap beserta data di dalamnya; di browser, komponen yang sama <i>dihidrasi</i> — dipasang ulang di atas HTML hasil server supaya tombol dan input kembali berfungsi.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 300" width="760" role="img" aria-label="Diagram alur universal rendering Nuxt: permintaan pengunjung ke server Nitro, Vue merender halaman, HTML dikirim ke browser, lalu hidrasi mengaktifkan interaktivitas">
        <text x="30" y="30" class="u-title" text-anchor="start">Universal rendering: server merender, browser menghidupkan</text>
        <rect x="30" y="70" width="150" height="86" rx="8" class="u-hl"/>
        <text x="105" y="100" class="u-title" text-anchor="middle">Pengunjung</text>
        <text x="105" y="126" class="u-lbl" text-anchor="middle">GET /katalog</text>
        <text x="105" y="146" class="u-lbl" text-anchor="middle">curl / crawler</text>
        <line x1="186" y1="113" x2="234" y2="113" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="240" y="70" width="160" height="86" rx="8" class="u-box"/>
        <text x="320" y="100" class="u-title" text-anchor="middle">Nitro (server)</text>
        <text x="320" y="126" class="u-lbl" text-anchor="middle">jalankan Vue di Node</text>
        <text x="320" y="146" class="u-lbl" text-anchor="middle">useFetch menarik data</text>
        <line x1="406" y1="113" x2="454" y2="113" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="460" y="70" width="150" height="86" rx="8" class="u-box"/>
        <text x="535" y="100" class="u-title" text-anchor="middle">HTML lengkap</text>
        <text x="535" y="126" class="u-lbl" text-anchor="middle">teks sudah terlihat</text>
        <text x="535" y="146" class="u-lbl" text-anchor="middle">+ payload JSON</text>
        <line x1="616" y1="113" x2="664" y2="113" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="460" y="196" width="150" height="70" rx="8" class="u-hl"/>
        <text x="535" y="224" class="u-title" text-anchor="middle">Hidrasi</text>
        <text x="535" y="248" class="u-lbl" text-anchor="middle">Vue memasang ulang</text>
        <path d="M 535 166 L 535 190" class="u-dash" marker-end="url(#u-arrow)"/>
        <text x="320" y="252" class="u-lbl" text-anchor="middle">setelah hidrasi selesai, tombol & form aktif — inilah bagian yang tidak dikerjakan crawler</text>
        <text x="320" y="276" class="u-lbl" text-anchor="middle">payload disalin ke useState/useFetch sehingga data tidak diambil dua kali</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — Server mengirim HTML siap baca, lalu browser menghidupkannya; data mengalir lewat payload agar tidak ada request ganda.</figcaption></figure><p>Konsekuensinya penting: <b>sebagian kode hanya boleh berjalan di server</b> (membaca berkas, kunci API) dan sebagian hanya boleh di browser (akses <code>window</code>). Nuxt menyediakan <code>import.meta.server</code> dan <code>import.meta.client</code> sebagai penanda itu, serta <code>runtimeConfig</code> untuk memisahkan rahasia dari konfigurasi publik.</p>`
    },
    {
      type: 'example',
      title: 'Komponen Vue yang sama, dijalankan di dua tempat',
      lang: 'html',
      output: false,
      code: `<!-- app/pages/index.vue — halaman ini dirender di server DAN di browser -->
<script setup lang="ts">
// auto-import: tidak perlu import ref, computed, atau useFetch
const kata = ref('Halo Nuxt')

const { data: produk } = await useFetch('/api/produk')

// rahasia hanya boleh dibaca di server
const { public: publik, apiSecret } = useRuntimeConfig()
</script>

<template>
  <main>
    <h1>{{ kata }}</h1>
    <p>Token API: {{ import.meta.server ? 'hanya dibaca di server' : 'tidak dikirim ke browser' }}</p>
    <ul>
      <li v-for="p in produk" :key="p.id">{{ p.nama }} — Rp{{ p.harga }}</li>
    </ul>
  </main>
</template>`,
      explain: [
        'Sisi <code>&lt;script setup&gt;</code> dijalankan dua kali: sekali di server untuk membangun HTML, sekali di browser untuk menghidupkan interaktivitas. Inilah sebabnya <code>useFetch</code> menempel pada data yang sama, bukan mengambil ulang.',
        'Tidak ada <code>import { ref }</code> maupun <code>import { useFetch }</code> — komposabel dan API Vue di-auto-import oleh Nuxt, dan hasilnya tetap terlacak tipenya oleh TypeScript.',
        'Nilai <code>apiSecret</code> dari <code>runtimeConfig</code> tidak pernah dikirim ke klien; hanya <code>public</code> yang masuk ke payload halaman.'
      ]
    },
    {
      type: 'example',
      title: 'Isi package.json sebuah proyek Nuxt 4',
      lang: 'json',
      output: false,
      code: `{
  "name": "katalog-produk",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "nuxt dev",
    "build": "nuxt build",
    "generate": "nuxt generate",
    "preview": "nuxt preview",
    "prepare": "nuxt prepare"
  },
  "dependencies": {
    "nuxt": "^4.7.0",
    "vue": "^3.5.0",
    "vue-router": "^4.5.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0",
    "vue-tsc": "^2.2.0"
  }
}`,
      explain: [
        'Dependensi utama hanya <code>nuxt</code> — Vue, Vue Router, Vite, dan Nitro ikut terpasang sebagai dependensi turunannya sehingga versi selalu kompatibel satu sama lain.',
        '<code>nuxt prepare</code> menghasilkan folder <code>.nuxt/</code> berisi deklarasi tipe dan artefak build; folder itu bersifat sementara dan tidak masuk ke kontrol versi.',
        '<code>nuxt generate</code> dipakai bila tujuan akhirnya situs statis; selain itu cukup <code>nuxt build</code> yang menghasilkan server Nitro siap deploy.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Peta ekosistem: siapa yang bekerja di balik layar</h3><p>Nuxt bukan proyek tunggal, melainkan susunan pustaka kecil dari keluarga <b>UnJS</b> — organisasi open source tempat komponen server JavaScript modern dikembangkan. Memahami pembagiannya membuat kita tahu ke mana harus mencari saat ada masalah.</p><table><thead><tr><th>Komponen</th><th>Peran</th><th>Dipakai saat</th></tr></thead><tbody><tr><td><b>Vue 3</b></td><td>Reaktivitas, komponen, template</td><td>Menulis seluruh halaman dan komponen</td></tr><tr><td><b>Vite</b></td><td>Dev server & bundler produksi</td><td><code>npm run dev</code> dan <code>npm run build</code></td></tr><tr><td><b>Nitro</b></td><td>Mesin server: API, middleware, render</td><td>SSR dan server routes bawaan</td></tr></tbody></table><table><thead><tr><th>Komponen</th><th>Peran</th><th>Dipakai saat</th></tr></thead><tbody><tr><td><b>Unhead</b></td><td>Menyusun <code>&lt;head&gt;</code>: title, meta, og</td><td><code>useSeoMeta</code> (pelajaran 18)</td></tr><tr><td><b>h3</b></td><td>HTTP toolkit ringan di atas Nitro</td><td>Menulis handler server routes</td></tr><tr><td><b>Vue Router</b></td><td>Routing di sisi klien</td><td>Setelah hidrasi, navigasi tanpa reload</td></tr></tbody></table><p>Tiga prinsip UnJS yang membentuk karakter Nuxt: <b>modul kecil yang saling mengunci</b>, <b>tiap bagian bisa dipakai sendiri</b> (Nitro tetap berdiri tanpa Nuxt), dan <b>konfigurasi sedikit, konvensi banyak</b>.</p>'
    },
    {
      type: 'text',
      html: '<h3>Dari Nuxt 3 ke Nuxt 4: apa yang berubah</h3><p>Nuxt 4 adalah rilis besar yang menata ulang folder, bukan sekadar penambahan fitur. Perubahan paling terasa adalah pemindahan sumber kode sisi klien ke dalam folder <code>app/</code> — kompatibilitas dengan struktur Nuxt 3 tetap disediakan lewat sakelar <code>compatibilityVersion: 4</code>.</p><table><thead><tr><th>Aspek</th><th>Nuxt 3</th><th>Nuxt 4 (4.7.0)</th></tr></thead><tbody><tr><td><b>Sumber klien</b></td><td><code>pages/</code>, <code>components/</code> di root</td><td><code>app/pages/</code>, <code>app/components/</code></td></tr><tr><td><b>Berkas bersama</b></td><td><code>utils/</code> digunakan dua sisi</td><td><code>shared/</code> sebagai rumah resminya</td></tr><tr><td><b>Node</b></td><td>18 ke atas</td><td>22 ke atas (disarankan LTS aktif)</td></tr><tr><td><b>Konfigurasi</b></td><td>Validasi longgar</td><td>Runtime config divalidasi memakai Standard Schema</td></tr><tr><td><b>Tipe build</b></td><td>Peringatan tersembunyi</td><td>Diagnostik template lebih tegas</td></tr></tbody></table><p>Satu aturan praktis: <b>mulai proyek baru langsung dengan Nuxt 4</b>. Seluruh materi ini memakai struktur <code>app/</code> sepanjang jalan, sehingga tidak ada kode yang perlu diterjemahkan nanti.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: membandingkan CSR, SSR, dan SSG dari sisi pengunjung',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .modes { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
  .modes button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 7px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  .modes button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .stage { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 150px; }
  .url { font-size: 11.5px; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 6px; padding: 5px 8px; margin-bottom: 8px; color: #475569; }
  .skeleton { height: 12px; background: linear-gradient(90deg,#e2e8f0,#f1f5f9,#e2e8f0); border-radius: 4px; margin-bottom: 7px; }
  .skeleton.w60 { width: 60%; }
  .page { opacity: 1; transition: opacity .2s; }
  .page h4 { margin: 0 0 6px; font-size: 15px; }
  .page p { margin: 0 0 6px; font-size: 12.5px; color: #475569; }
  .tag { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; }
  .t-ok { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
  .t-bad { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
  .t-warn { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 8px 0 4px; }
  .checks { margin-top: 8px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .checks b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih mode rendering lalu tekan Muat Halaman</h3>
<div class="modes">
  <button data-m="csr" class="on">CSR</button>
  <button data-m="ssr">SSR</button>
  <button data-m="ssg">SSG</button>
  <button id="load" style="background:#0f172a;border-color:#0f172a;color:#fff">Muat Halaman</button>
</div>
<div class="stage">
  <div class="url" id="url">https://toko.test/katalog</div>
  <div id="view"><div class="page"><h4>Belum dimuat</h4><p>Tekan Muat Halaman untuk mensimulasikan perjalanan request.</p></div></div>
  <div class="lbl">Status untuk mesin pencari</div>
  <span class="tag t-warn" id="seo">belum dievaluasi</span>
  <div class="lbl">Catatan mode</div>
  <div class="page" id="note" style="font-size:12.5px;color:#475569">CSR: HTML dikirim kerangka kosong, isi disusun JavaScript di browser.</div>
</div>
<div class="checks" id="foot">Sudah dicoba: <b>0 dari 3 mode</b> — uji CSR, SSR, lalu SSG.</div>
<script>
  var mode = 'csr';
  var seen = {};
  var desc = {
    csr: 'CSR: HTML dikirim kerangka kosong, isi disusun JavaScript di browser.',
    ssr: 'SSR: server sudah menulis HTML lengkap; setelah tiba di browser, Vue menghidupkannya lewat hidrasi.',
    ssg: 'SSG: HTML dibuat sekali saat build lalu disimpan sebagai berkas; pengunjung menerima berkas itu langsung dari CDN.'
  };

  function setMode(m) {
    mode = m;
    var btns = document.querySelectorAll('.modes button[data-m]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].className = btns[i].getAttribute('data-m') === m ? 'on' : '';
    }
    document.getElementById('note').textContent = desc[m];
  }

  document.getElementById('load').onclick = function () {
    var view = document.getElementById('view');
    var seo = document.getElementById('seo');
    var kerangka = '<div class="skeleton w60"></div><div class="skeleton"></div><div class="skeleton"></div>';
    var isi = '<div class="page"><h4>Katalog Produk</h4><p>128 produk ditemukan, 24 di antaranya sedang diskon.</p><p>Terakhir diperbarui: server siap</p></div>';

    if (mode === 'csr') {
      view.innerHTML = kerangka;
      seo.className = 'tag t-bad';
      seo.textContent = 'crawler hanya melihat kerangka';
      seen.csr = true;
      setTimeout(function () { view.innerHTML = isi; }, 700);
    } else if (mode === 'ssr') {
      view.innerHTML = isi;
      seo.className = 'tag t-ok';
      seo.textContent = 'HTML lengkap dari server';
      seen.ssr = true;
    } else {
      view.innerHTML = isi;
      seo.className = 'tag t-ok';
      seo.textContent = 'HTML dari CDN, tanpa render ulang';
      seen.ssg = true;
    }
    var n = (seen.csr ? 1 : 0) + (seen.ssr ? 1 : 0) + (seen.ssg ? 1 : 0);
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari 3 mode</b> — perhatikan beda isi awal dan status untuk mesin pencari.';
  };

  var btns = document.querySelectorAll('.modes button[data-m]');
  for (var i = 0; i < btns.length; i++) {
    btns[i].onclick = function () { setMode(this.getAttribute('data-m')); };
  }
</script>
</body>
</html>`,
      hint: 'Muat halaman pada mode CSR lebih dulu dan lihat skeleton-nya — bandingkan dengan SSR dan SSG yang langsung menampilkan teks lengkap, itulah beda yang dirasakan mesin pencari.'
    },
    {
      type: 'tip',
      title: 'Belajar Nuxt dimulai dari menelusuri satu permintaan, bukan menghafal konfigurasi',
      text: '<p>Setiap kali ragu mengapa sebuah komponen berperilaku aneh, tanyakan satu hal: <b>kode ini dijalankan di server atau di browser?</b> Buka Network tab, muat ulang halaman, lalu lihat HTML pertama yang tiba — kalau isinya sudah berisi data, berarti SSR bekerja; kalau kosong, berarti halaman itu CSR. Kebiasaan ini membuat seluruh materi berikutnya terasa runtut, bukan sekadar tumpukan fitur.</p><p>Mulailah juga dari satu halaman saja: <code>app/app.vue</code> dengan <code>&lt;NuxtPage/&gt;</code> dan satu berkas di <code>app/pages/</code>. Baru tambahkan server route, lalu autentikasi, ketika memang dibutuhkan.</p>'
    },
    {
      type: 'warn',
      title: 'Empat salah kaprah paling sering di pelajaran pertama',
      text: '<ul><li><b>"Nuxt adalah Vue yang dibungkus template"</b> — keliru. Nuxt menambahkan mesin server, router berbasis file, dan pengelola SEO; tanpa hal itu kita harus menyusunnya sendiri dengan Vue Router, server terpisah, dan prerender manual.</li><li><b>Menganggap SSR selalu lebih cepat</b> — SSR menambah waktu render di server, sehingga TTFB bisa lebih lambat daripada halaman statis. Keuntungannya ada pada SEO dan konten awal, bukan selalu pada angka kecepatan mentah.</li><li><b>Menaruh rahasia di <code>public/</code> atau di variabel <code>VITE_</code></b> — keduanya ikut terkirim ke browser. Rahasia harus berada di <code>runtimeConfig</code> di luar blok <code>public</code> dan dibaca lewat variabel lingkungan <code>NUXT_</code>.</li><li><b>Menjalankan kode browser seperti <code>window</code> dan <code>localStorage</code> tanpa penjaga</b> — kode itu juga dieksekusi di server tempat <code>window</code> tidak ada, dan hasilnya adalah error render. Bungkus dengan <code>import.meta.client</code> atau pindahkan ke plugin sisi klien.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Nuxt', 'Full-stack framework berbasis Vue 3 yang menyediakan routing berbasis file, rendering server, SEO, dan server API dalam satu proyek.'],
        ['CSR (Client-Side Rendering)', 'Mode di mana HTML dibuat di browser pengunjung; ringan di server tetapi buruk untuk mesin pencari karena isi awalnya kosong.'],
        ['SSR (Server-Side Rendering)', 'Mode di mana setiap permintaan dirender ulang di server sehingga pengunjung menerima HTML lengkap.'],
        ['SSG (Static Site Generation)', 'Mode di mana HTML dibuat sekali saat proses build lalu disajikan sebagai berkas statis dari CDN.'],
        ['ISR (Incremental Static Regeneration)', 'Prerender dengan masa berlaku; halaman tetap statis tetapi diperbarui berkala tanpa build ulang penuh.'],
        ['Hidrasi (hydration)', 'Proses di browser memasang ulang komponen Vue di atas HTML hasil server agar tombol dan input kembali berfungsi.'],
        ['Nitro', 'Mesin server Nuxt yang menangani render, server routes, middleware, dan deploy ke berbagai penyedia.'],
        ['Unhead', 'Pustaka penyusun tag <code>&lt;head&gt;</code> yang dipakai Nuxt untuk title, meta description, dan kartu sosial.'],
        ['UnJS', 'Kolektif open source tempat Nitro, h3, Unhead, dan banyak pustaka pendukung Nuxt dikembangkan.'],
        ['routeRules', 'Konfigurasi per rute di <code>nuxt.config.ts</code> untuk menentukan prarender, ISR, cache, dan status SSR tiap halaman.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat proyek Nuxt 4 dengan <code>npm create nuxt@latest</code>, jalankan dev server, lalu buka tab Network dan amati apakah HTML yang pertama tiba sudah berisi isi halaman.</li><li>Buat tabel pribadi berisi lima proyek yang pernah atau ingin kamu kerjakan, lalu tentukan mode rendering yang paling masuk akal bagi masing-masing beserta alasannya.</li><li>Ubah satu halaman menjadi <code>ssr: false</code> lewat <code>routeRules</code> dan bandingkan isi HTML pertama sebelum serta sesudah perubahan, lalu jelaskan mengapa mesin pencari memperlakukannya berbeda.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan apa itu Nuxt, membedakan CSR/SSR/SSG/ISR, menyebut peran Nitro dan Unhead, serta menunjukkan folder mana yang hanya dijalankan di server tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    '<b>Nuxt adalah full-stack framework berbasis Vue 3</b> — routing berbasis file, pengambilan data, render server, SEO, dan server API sudah terpasang dalam satu proyek.',
    'Empat mode rendering — <b>CSR, SSR, SSG, ISR</b> — dipilih per halaman lewat <code>routeRules</code>, dengan SSR sebagai bawaan Nuxt.',
    'Alur universal: server merender Vue menjadi HTML lengkap, browser menghidupkannya, dan data mengalir lewat payload sehingga tidak ada request ganda.',
    'Ekosistem Nuxt bertumpu pada <b>Vue 3</b> untuk antarmuka, <b>Vite</b> untuk build, <b>Nitro</b> untuk server, dan <b>Unhead</b> untuk SEO — semuanya dari keluarga UnJS.'
  ]
});
