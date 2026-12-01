/* ============================================================
   Pelajaran Nuxt — 03: Struktur Direktori Nuxt 4 & Folder app/
   (Roadmap Level 1 — bab Fondasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'struktur-direktori',
  title: 'Struktur Direktori Nuxt 4 & Folder app/',
  chapter: 'Fondasi',
  duration: '22 menit',
  intro: [
    'Struktur direktori bukan sekadar tata rapi: di Nuxt, <b>lokasi sebuah berkas menentukan cara kerjanya</b>. Berkas di <code>app/pages/</code> menjadi route, berkas di <code>server/api/</code> menjadi endpoint, berkas di <code>public/</code> disajikan apa adanya, dan berkas di <code>shared/</code> boleh dibaca kedua sisi. Satu perpindahan folder bisa mengubah status sebuah fungsi dari aman menjadi bocor ke browser.',
    '<b>Nuxt 4 memendekkan daftar root menjadi enam entri</b> — <code>app/</code>, <code>server/</code>, <code>public/</code>, <code>shared/</code>, <code>modules/</code>, dan <code>nuxt.config.ts</code> — karena seluruh kode sisi klien kini berkumpul di dalam <code>app/</code>. Perubahan ini menyederhanakan peta mental sekaligus menjadi titik utama perbedaan dengan proyek Nuxt 3.',
    'Pelajaran ini memetakan isi tiap folder, aturan alias <code>~</code>, <code>@</code>, <code>#</code>, dan <code>#imports</code>, jalur kompatibilitas dari Nuxt 3 ke Nuxt 4 lewat <code>compatibilityVersion</code> dan <code>srcDir</code>, serta aturan penamaan komponen yang membuat folder otomatis menjadi prefix.'
  ],
  objectives: [
    'Mengenali enam entri root Nuxt 4 beserta tugas dan sisi pelaksanaan masing-masing',
    'Menjelaskan isi folder <code>app/</code> dan <code>server/</code> beserta kapan sebuah berkas layak diletakkan di sana',
    'Menggunakan alias <code>~</code>, <code>@</code>, <code>#shared</code>, dan <code>#imports</code> dengan tepat serta memindahkan proyek Nuxt 3 memakai <code>compatibilityVersion</code> dan <code>srcDir</code>',
    'Menerapkan aturan penamaan komponen — folder menjadi prefix — sehingga pemakaian di template tidak lagi menebak-nebak'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta root Nuxt 4: enam entri utama</h3><p>Nuxt 4 sengaja menjaga daftar root tetap pendek. Setelah keenamnya dipahami, keputusan menaruh berkas baru menjadi hampir selalu jelas — dan yang paling penting, kita tahu berkas mana yang <b>tidak pernah</b> boleh dikirim ke browser.</p><table><thead><tr><th>Entri</th><th>Tugas</th><th>Dijalankan di</th></tr></thead><tbody><tr><td><code>app/</code></td><td>Seluruh kode sisi klien: halaman, komponen, layouts, middleware, plugins, aset</td><td>Server saat render, lalu browser</td></tr><tr><td><code>server/</code></td><td>Handler API, rute non-API, middleware, dan plugin Nitro</td><td>Server saja</td></tr><tr><td><code>public/</code></td><td>Aset statis yang disajikan apa adanya: favicon, robots.txt, gambar unggahan</td><td>Tidak diproses bundler</td></tr><tr><td><code>shared/</code></td><td>Utilitas dan tipe yang dipakai halaman sekaligus server</td><td>Dua sisi</td></tr><tr><td><code>modules/</code></td><td>Modul lokal proyek, dijalankan otomatis saat build</td><td>Waktu build</td></tr><tr><td><code>nuxt.config.ts</code></td><td>Satu titik konfigurasi seluruh proyek</td><td>Dibaca Node</td></tr></tbody></table><p>Dua aturan pelengkap yang sering menimbulkan pertanyaan. <b>Pertama, <code>public/</code> vs <code>app/assets/</code>:</b> berkas di <code>public/</code> disalin mentah dan bisa diakses langsung dari URL root — <code>public/logo.svg</code> menjadi <code>/logo.svg</code> — tanpa hash nama dan tanpa optimasi; sedangkan berkas di <code>app/assets/</code> melewati Vite sehingga mendapat hash nama, kompresi, dan bisa diimpor dari CSS maupun JavaScript. <b>Kedua, perluasan proyek:</b> kunci <code>extends</code> pada <code>nuxt.config.ts</code> memakai ulang seluruh struktur root dari proyek lain — disebut <i>layer</i> — misalnya tema bersama di monorepo, sementara folder <code>modules/</code> dijalankan otomatis dalam urutan alfabetis setelah module yang terdaftar di <code>nuxt.config.ts</code>.</p>'
    },
    {
      type: 'example',
      title: 'Struktur hasil create-nuxt, lengkap dengan tugas tiap folder',
      lang: 'bash',
      output: false,
      code: `$ tree -L 2 -a --dirsfirst
.
├── app/                     # sisi klien — srcDir bawaan Nuxt 4
│   ├── app.vue              # akar aplikasi, wajib memuat <NuxtPage/>
│   ├── pages/               # berkas = route
│   ├── components/          # auto-import, nama folder jadi prefix
│   ├── composables/         # auto-import, berkas useXxx
│   ├── utils/               # auto-import, fungsi murni
│   ├── layouts/             # kerangka halaman
│   ├── middleware/           # guard route sisi klien
│   ├── plugins/             # dijalankan saat aplikasi dimulai
│   └── assets/              # CSS & gambar yang diproses bundler
├── server/                  # Nitro — tidak pernah ikut ke browser
│   ├── api/                 # berkas ini menjadi /api/*
│   ├── routes/              # rute non-API: /unduh, /rss
│   ├── middleware/           # berjalan pada tiap request
│   ├── plugins/             # dijalankan saat server dinyalakan
│   └── utils/               # helper auto-import khusus server
├── public/                  # disajikan apa adanya: /favicon.svg
├── shared/                  # dipakai dua sisi, diimpor via #shared
├── modules/                 # modul lokal, dijalankan otomatis
├── nuxt.config.ts           # satu titik konfigurasi
├── package.json
├── tsconfig.json            # mewarisi .nuxt/tsconfig.*.json
└── .gitignore               # .nuxt, .output, dist, .env

# tidak boleh diedit manual: .nuxt/ dan .output/ (hasil build)`,
      explain: [
        'Komentar di sebelah kanan setiap baris adalah aturan yang perlu dihafal singkat: lokasi menentukan apakah berkas di-scan jadi route, di-auto-import, disajikan mentah, atau disimpan rapat di server.',
        'Dua folder bersisian — <code>app/</code> dan <code>server/</code> — dipisahkan oleh batas keamanan: apa pun di <code>server/</code> tidak pernah masuk bundel klien, sehingga kunci API dan logika basis data tidak bisa terbaca dari DevTools pengunjung.',
        'Berkas <code>tsconfig.json</code> di root sengaja tipis; ia hanya mewarisi pengaturan dari <code>.nuxt/</code> agar alias dan include tetap sinkron dengan struktur yang sedang dipakai.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Isi app/: rumah seluruh kode sisi klien</h3><p>Satu folder besar dengan sembilan penghuni yang punya peran berbeda. Membedakannya sejak awal membuat halaman tetap ramping dan komponen tetap bisa dipakai ulang.</p><table><thead><tr><th>Berkas/folder</th><th>Peran</th><th>Catatan</th></tr></thead><tbody><tr><td><code>app.vue</code></td><td>Akar aplikasi</td><td>Wajib memuat <code>&lt;NuxtPage/&gt;</code> agar halaman tampil</td></tr><tr><td><code>pages/</code></td><td>File-based routing</td><td>Tidak ada = router tidak aktif</td></tr><tr><td><code>components/</code></td><td>Unit UI</td><td>Auto-import, nama folder menjadi prefix</td></tr><tr><td><code>composables/</code></td><td>Logika pakai ulang berbasis fungsi</td><td>Berkas <code>useXxx.ts</code> dipanggil <code>useXxx()</code></td></tr><tr><td><code>utils/</code></td><td>Fungsi murni</td><td>Tanpa state, mudah diuji</td></tr><tr><td><code>layouts/</code></td><td>Kerangka halaman</td><td>Dipilih lewat <code>definePageMeta</code></td></tr><tr><td><code>plugins/</code></td><td>Kode awal aplikasi</td><td>Di-sekali jalan, di server atau browser</td></tr><tr><td><code>middleware/</code></td><td>Guard navigasi</td><td>Berjalan sebelum halaman diganti</td></tr><tr><td><code>assets/</code></td><td>CSS, gambar, font</td><td>Diproses bundler, dapat hash nama</td></tr></tbody></table><p><b>Aturan penamaan komponen adalah bagian paling praktis dari struktur ini: nama folder menjadi prefix.</b> Berkas <code>app/components/base/Button.vue</code> dipakai sebagai <code>&lt;BaseButton&gt;</code>; folder bertingkat <code>app/components/base/foo/Card.vue</code> menjadi <code>&lt;BaseFooCard&gt;</code>; bila folder hanya sarana pengelompokan, bungkus dengan kurung — <code>app/components/(foo)/Card.vue</code> — agar segmen itu dilewati dan namanya tetap <code>&lt;Card&gt;</code>. Pilihan serupa tersedia lewat <code>pathPrefix: false</code> pada konfigurasi <code>components</code>.</p>`
    },
    {
      type: 'example',
      title: 'app.vue: akar aplikasi yang memakai komponen prefix',
      lang: 'vue',
      output: false,
      code: `<!-- app/app.vue -->
<script setup lang="ts">
// komponen di app/components/ tidak perlu diimpor — auto-import menanganinya
const tahun = new Date().getFullYear()
</script>

<template>
  <div class="aplikasi">
    <!-- app/components/base/Header.vue -> <BaseHeader> -->
    <BaseHeader />

    <!-- tempat halaman dari app/pages/ diganti -->
    <NuxtPage />

    <!-- app/components/base/foo/Card.vue -> <BaseFooCard> -->
    <BaseFooCard :tahun="tahun" />

    <footer>&copy; {{ tahun }} Toko Online</footer>
  </div>
</template>

<style scoped>
.aplikasi { display: flex; flex-direction: column; min-height: 100vh; }
footer { margin-top: auto; padding: 16px; text-align: center; }
</style>`,
      explain: [
        '<code>&lt;NuxtPage/&gt;</code> adalah satu-satunya syarat agar isi <code>app/pages/</code> tampil; tanpanya route berganti tetapi layar tetap kosong — gejala paling umum saat baru memindahkan proyek Vue lama.',
        'Tidak ada baris <code>import</code> untuk <code>BaseHeader</code> maupun <code>BaseFooCard</code>: keduanya berasal dari folder yang di-scan, dan nama folder otomatis menjadi prefix sehingga lokasi berkas langsung terbaca dari tag.',
        'Komponen yang hanya membutuhkan <code>tahun</code> menerima props, bukan state global — pola ini menjaga <code>app.vue</code> tetap sebagai kerangka tipis yang tidak mengetahui detail halaman.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Isi server/ dan peran shared/</h3><p>Folder <code>server/</code> adalah wilayah Nitro: berkas di dalamnya dieksekusi di Node atau edge runtime, tidak pernah ikut terkirim ke browser, dan tidak membutuhkan bundler Vue sama sekali. Lima subfolder berikut bekerja pada momen yang berbeda.</p><table><thead><tr><th>Folder</th><th>Momen jalan</th><th>Contoh hasil</th></tr></thead><tbody><tr><td><code>server/api/</code></td><td>Saat ada request ke <code>/api/*</code></td><td><code>api/produk.ts</code> menjadi <code>/api/produk</code></td></tr><tr><td><code>server/routes/</code></td><td>Saat request ke rute non-API</td><td><code>routes/unduh.ts</code> menjadi <code>/unduh</code></td></tr><tr><td><code>server/middleware/</code></td><td>Setiap request, sebelum handler</td><td>Log, cek cookie, tandai waktu</td></tr><tr><td><code>server/plugins/</code></td><td>Satu kali saat server dinyalakan</td><td>Koneksi basis data, jadwal berkala</td></tr><tr><td><code>server/utils/</code></td><td>Saat dipanggil dari kode server</td><td>Helper yang otomatis di-auto-import</td></tr></tbody></table><p><code>shared/</code> berdiri di antara kedua dunia: berkas di dalamnya boleh diimpor oleh halaman <i>dan</i> oleh handler server memakai alias <code>#shared</code>. Tempat yang tepat untuk <code>formatRupiah()</code>, tipe <code>Produk</code>, atau konstanta status yang dipakai dua sisi — tanpa menyalin berkas yang sama ke dua folder. Sebaliknya, yang <b>tidak boleh</b> masuk <code>shared/</code> adalah apa pun yang menyentuh rahasia: berkas itu akan ikut dibundel ke klien.</p>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 300" width="760" role="img" aria-label="Peta root Nuxt 4 berisi enam kotak: app, server, public pada baris atas; shared, modules, nuxt.config.ts pada baris bawah, dengan panah request dari app ke server, panah shared dipakai oleh app, dan panah nuxt.config mendaftarkan modules">
        <text x="380" y="26" class="u-title" text-anchor="middle">Peta root Nuxt 4: enam entri utama</text>
        <rect x="30" y="52" width="180" height="96" rx="8" class="u-hl"/>
        <text x="120" y="80" class="u-title" text-anchor="middle">app/</text>
        <text x="120" y="106" class="u-lbl" text-anchor="middle">sisi klien &amp; halaman</text>
        <text x="120" y="128" class="u-lbl" text-anchor="middle">app.vue · pages · components</text>
        <rect x="290" y="52" width="180" height="96" rx="8" class="u-box"/>
        <text x="380" y="80" class="u-title" text-anchor="middle">server/</text>
        <text x="380" y="106" class="u-lbl" text-anchor="middle">mesin Nitro</text>
        <text x="380" y="128" class="u-lbl" text-anchor="middle">api · routes · middleware</text>
        <rect x="550" y="52" width="180" height="96" rx="8" class="u-box"/>
        <text x="640" y="80" class="u-title" text-anchor="middle">public/</text>
        <text x="640" y="106" class="u-lbl" text-anchor="middle">aset statis</text>
        <text x="640" y="128" class="u-lbl" text-anchor="middle">disalin apa adanya</text>
        <line x1="214" y1="100" x2="284" y2="100" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="249" y="90" class="u-sub" text-anchor="middle">GET /api</text>
        <rect x="30" y="184" width="180" height="96" rx="8" class="u-box"/>
        <text x="120" y="212" class="u-title" text-anchor="middle">shared/</text>
        <text x="120" y="238" class="u-lbl" text-anchor="middle">dipakai dua sisi</text>
        <text x="120" y="260" class="u-lbl" text-anchor="middle">utils &amp; tipe bersama</text>
        <rect x="290" y="184" width="180" height="96" rx="8" class="u-box"/>
        <text x="380" y="212" class="u-title" text-anchor="middle">modules/</text>
        <text x="380" y="238" class="u-lbl" text-anchor="middle">modul lokal</text>
        <text x="380" y="260" class="u-lbl" text-anchor="middle">dijalankan otomatis</text>
        <rect x="550" y="184" width="180" height="96" rx="8" class="u-hd"/>
        <text x="640" y="212" class="u-title" text-anchor="middle">nuxt.config.ts</text>
        <text x="640" y="238" class="u-lbl" text-anchor="middle">satu titik konfigurasi</text>
        <text x="640" y="260" class="u-lbl" text-anchor="middle">alias · routeRules · modules</text>
        <path d="M 120 180 L 120 158" class="u-dash" marker-end="url(#u-arrow)"/>
        <text x="134" y="172" class="u-sub">dipakai oleh app/</text>
        <path d="M 546 232 L 480 232" class="u-dash" marker-end="url(#u-arrow)"/>
        <text x="513" y="222" class="u-sub" text-anchor="middle">mendaftarkan</text>
        <text x="380" y="294" class="u-sub" text-anchor="middle">batas keamanan: isi server/ tidak pernah ikut terkirim ke browser</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 03.1</b> — Enam entri root Nuxt 4: halaman memanggil API ke server, shared dipakai kedua sisi, dan nuxt.config.ts mendaftarkan modul; rahasia selalu tinggal di kolom kanan bawah.</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>Alias resmi dan jalan pintas dari Nuxt 3 ke 4</h3><p>Alias membuat penulisan jalur tidak bergantung pada kedalaman berkas. Nuxt 4 menetapkan peta berikut secara bawaan, dan seluruhnya ikut terdaftar pada tsconfig sehingga editor memberi pelengkap otomatis.</p><table><thead><tr><th>Alias</th><th>Menunjuk ke</th><th>Pemakaian</th></tr></thead><tbody><tr><td><code>~</code> dan <code>@</code></td><td><code>app/</code> (srcDir)</td><td><code>~/assets/css/main.css</code></td></tr><tr><td><code>~~</code> dan <code>@@</code></td><td>Root proyek</td><td><code>~~/server/api/hello.ts</code></td></tr><tr><td><code>#shared</code></td><td><code>shared/</code></td><td><code>#shared/utils/format</code></td></tr><tr><td><code>#server</code></td><td><code>server/</code></td><td>Referensi handler dari konfigurasi</td></tr><tr><td><code>#build</code></td><td><code>.nuxt/</code></td><td>Kebutuhan internal modul</td></tr><tr><td><code>#imports</code></td><td>Daftar auto-import</td><td><code>import { ref } from \'#imports\'</code></td></tr></tbody></table><p>Untuk proyek yang lahir di Nuxt 3, dua kunci membuka pintu ke Nuxt 4 tanpa menaikkan versi paket: <code>future: { compatibilityVersion: 4 }</code> mengaktifkan perilaku Nuxt 4 — termasuk pemindahan sumber kode ke <code>app/</code> — sedangkan <code>compatibilityDate</code> mengunci perilaku preset Nitro agar update di kemudian hari tidak mengubah hasil build secara diam-diam. Di Nuxt 4, perilaku itu sudah bawaan; yang tersisa hanyalah <code>srcDir</code>, yaitu folder tempat kode sisi klien berada (bawaan <code>app/</code> di Nuxt 4 dan <code>.</code> di Nuxt 3). Mengubah <code>srcDir</code> memindahkan seluruh halaman dan komponen sekaligus, jadi lakukan hanya bila struktur memang berbeda, bukan untuk memindahkan satu berkas.</p>'
    },
    {
      type: 'example',
      title: 'nuxt.config.ts: mengaktifkan perilaku Nuxt 4 dari proyek lama',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts
export default defineNuxtConfig({
  // Nuxt 3.x: aktifkan perilaku Nuxt 4 — app/ jadi srcDir, struktur root disusun ulang
  future: { compatibilityVersion: 4 },

  // kunci perilaku preset agar update Nuxt tak mengubah hasil build diam-diam
  compatibilityDate: '2026-11-01',

  // Nuxt 4: srcDir sudah 'app'; ubah hanya bila sumber kode memang di folder lain
  srcDir: 'app/',

  // menambah folder pemindai komponen tanpa mengubah struktur root
  components: [
    { path: '~/components', pathPrefix: true },
  ],
})`,
      explain: [
        'Kunci <code>future.compatibilityVersion</code> membuat proyek Nuxt 3 berperilaku seperti Nuxt 4 — folder <code>pages/</code> pindah ke <code>app/pages/</code> — sehingga materi ini bisa diikuti tanpa menunggu migrasi paket besar.',
        '<code>compatibilityDate</code> bukan sekadar keterangan tanggal: ia menentukan preset perilaku Nitro yang dipakai, sehingga dua build dengan kode sama menghasilkan keluaran yang sama meski versi Nuxt sudah naik.',
        'Kunci <code>components</code> memperlihatkan bahwa pemetaan prefix bisa diatur per folder — <code>pathPrefix: false</code> mengembalikan nama sederhana ala Nuxt 2 bila tim sudah terbiasa dengan cara lama.'
      ]
    },
    {
      type: 'example',
      title: 'Memakai alias saat auto-import tidak mencakupnya',
      lang: 'vue',
      output: false,
      code: `<!-- app/pages/tentang.vue -->
<script setup lang="ts">
// shared/ tidak ikut di-scan auto-import — wajib diimpor eksplisit
import { formatRupiah } from '#shared/utils/format'

// #imports adalah pintu tunggal ke seluruh auto-import bila ingin ditulis jelas
import { ref, useFetch } from '#imports'

const judul = ref('Tentang Kami')
const { data: statistik } = await useFetch('/api/statistik')
</script>

<template>
  <main>
    <h1>{{ judul }}</h1>
    <p>Total nilai stok: {{ formatRupiah(statistik.total) }}</p>
    <p>Diperbarui: {{ statistik.diperbarui }}</p>
    <!-- import manual komponen juga sah, meski auto-import biasanya cukup -->
    <BaseFooter />
  </main>
</template>`,
      explain: [
        '<code>#shared</code> adalah satu-satunya pintu ke folder <code>shared/</code>; utilitas di sana tidak ikut di-scan, sehingga tanpa baris import pertama kode akan gagal di kedua sisi.',
        '<code>#imports</code> memuat daftar yang sama dengan yang dipakai auto-import — memakainya secara eksplisit berguna ketika sebuah nama perlu dibedakan dengan jelas atau saat menulis berkas di luar folder ter-scan.',
        'Alias <code>~</code> menunjuk <code>app/</code>, sehingga <code>~/components/base/Footer.vue</code> adalah jalur manual dari komponen yang sama; namun begitu berkas berada di folder ter-scan, menulis <code>&lt;BaseFooter/&gt;</code> tanpa import tetap lebih pendek dan bebas risiko salah jalur.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: menempatkan berkas ke folder yang benar',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 6px; font-size: 14px; }
  .intro { font-size: 12px; color: #475569; margin: 0 0 10px; }
  .row { display: flex; align-items: center; gap: 8px; padding: 6px 8px; background: #fff;
         border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 6px; flex-wrap: wrap; }
  .row.ok { background: #f0fdf4; border-color: #86efac; }
  .row.bad { background: #fef2f2; border-color: #fca5a5; }
  .file { font-family: ui-monospace, monospace; font-size: 12px; color: #0f172a; flex: 1 1 160px; }
  .opts { display: flex; gap: 5px; flex-wrap: wrap; }
  .opts button { padding: 4px 9px; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 5px;
                 font-family: ui-monospace, monospace; font-size: 11.5px; cursor: pointer; color: #334155; }
  .opts button:hover { border-color: #64748b; }
  .row.ok .opts button { background: #dcfce7; border-color: #86efac; color: #15803d; font-weight: 700; }
  .note { font-size: 12px; color: #475569; background: #fff; border: 1px solid #e2e8f0;
          border-radius: 6px; padding: 8px 10px; margin-top: 8px; min-height: 46px; }
  .note b { color: #0f172a; }
  .legend { display: flex; gap: 6px; flex-wrap: wrap; margin: 8px 0 10px; }
  .tag { font-size: 11px; padding: 3px 8px; border-radius: 9999px; background: #eef2ff; color: #4338ca;
         border: 1px solid #c7d2fe; font-family: ui-monospace, monospace; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi: folder mana yang benar untuk tiap berkas?</h3>
<p class="intro">Pilih satu folder per baris. Kunci jawabannya satu: pikirkan sisi mana yang menjalankan berkas itu.</p>
<div class="legend">
  <span class="tag">app/ = sisi klien</span>
  <span class="tag">server/ = Nitro</span>
  <span class="tag">public/ = mentah</span>
  <span class="tag">shared/ = dua sisi</span>
</div>
<div id="rows"></div>
<div class="note" id="note">Mulai dari baris pertama: app.vue menentukan tampilan seluruh aplikasi.</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 8 berkas</b> — pilih folder yang tepat.</div>
<script>
  var data = [
    { f: 'app.vue', ok: 'app', why: 'Akar aplikasi: wajib memuat <NuxtPage/> agar halaman dari app/pages/ tampil.' },
    { f: 'pages/tentang.vue', ok: 'app', why: 'Berkas di app/pages/ menjadi route /tentang — hanya bisa terjadi di sisi klien.' },
    { f: 'server/api/produk.ts', ok: 'server', why: 'Menjadi endpoint /api/produk dan hanya dijalankan Nitro; tidak pernah ikut terkirim ke browser.' },
    { f: 'public/robots.txt', ok: 'public', why: 'Disajikan apa adanya di /robots.txt tanpa diproses bundler — crawler membacanya langsung.' },
    { f: 'shared/utils/format.ts', ok: 'shared', why: 'Dipakai halaman dan handler server, diimpor memakai alias #shared.' },
    { f: 'composables/useCart.ts', ok: 'app', why: 'Di-scan menjadi auto-import useCart() untuk seluruh kode sisi klien.' },
    { f: 'middleware/auth.ts', ok: 'app', why: 'Guard navigasi sisi klien, diaktifkan lewat definePageMeta pada halaman.' },
    { f: 'server/utils/hash.ts', ok: 'server', why: 'Helper auto-import khusus server — aman karena tidak pernah masuk bundel klien.' }
  ];
  var folders = ['app', 'server', 'public', 'shared'];
  var done = {};
  var html = '';
  for (var i = 0; i < data.length; i++) {
    html += '<div class="row" id="r' + i + '"><span class="file">' + data[i].f + '</span><span class="opts">';
    for (var j = 0; j < folders.length; j++) {
      html += '<button data-i="' + i + '" data-f="' + folders[j] + '">' + folders[j] + '/</button>';
    }
    html += '</span></div>';
  }
  document.getElementById('rows').innerHTML = html;

  var note = document.getElementById('note');
  var foot = document.getElementById('foot');
  var btns = document.querySelectorAll('.opts button');
  for (var k = 0; k < btns.length; k++) {
    btns[k].onclick = function () {
      var i = +this.getAttribute('data-i');
      var f = this.getAttribute('data-f');
      if (done[i]) return;
      var row = document.getElementById('r' + i);
      if (f !== data[i].ok) {
        row.className = 'row bad';
        note.innerHTML = '<b>' + data[i].f + '</b> belum tepat di ' + f + '/ — perhatikan apakah berkasnya dijalankan di browser, di server, atau di keduanya.';
        setTimeout(function () { if (!done[i]) row.className = 'row'; }, 600);
        return;
      }
      done[i] = true;
      row.className = 'row ok';
      note.innerHTML = '<b>Benar: ' + data[i].f + ' ada di ' + f + '/.</b> ' + data[i].why;
      var n = 0;
      for (var key in done) if (done[key]) n++;
      foot.innerHTML = 'Sudah dicoba: <b>' + n + ' dari 8 berkas</b> — ' +
        (n === 8 ? 'seluruh peta struktur sudah dikuasai.' : 'lanjutkan, tiap berkas punya satu rumah yang benar.');
    };
  }
</script>
</body>
</html>`,
      hint: 'Perhatikan pola yang muncul setelah beberapa jawaban benar: berkas yang dijalankan browser selalu berada di app/, yang menyentuh rahasia di server/, dan yang dibaca manusia atau crawler mentah di public/.'
    },
    {
      type: 'tip',
      title: 'Aturan cepat menempatkan berkas baru',
      text: '<p>Ketika ragu menaruh sebuah berkas, ajukan tiga pertanyaan berurutan. <b>Pertama</b>: apakah berkas ini butuh <code>window</code> atau DOM? Bila ya, ia milik <code>app/</code>. <b>Kedua</b>: apakah isinya menyentuh rahasia, basis data, atau sistem berkas? Bila ya, ia milik <code>server/</code> — atau <code>shared/</code> bila sisi klien juga memakainya dan isinya bersifat publik. <b>Ketiga</b>: apakah berkasnya tidak pernah diproses, seperti favicon atau berkas unggahan? Bila ya, <code>public/</code>. Kebiasaan ini membuat review kode berikutnya jauh lebih cepat karena lokasi berkas sudah bercerita sendiri.</p>'
    },
    {
      type: 'warn',
      title: 'Enam kesalahan struktur yang paling sering terjadi',
      text: '<ul><li><b>Menaruh komponen di folder root ala Nuxt 3.</b> Di Nuxt 4 seluruh kode klien hidup di <code>app/</code>; berkas yang tertinggal di root tidak di-scan dan tidak menjadi apa-apa.</li><li><b>Memanggil komponen tanpa prefix yang benar.</b> <code>base/Button.vue</code> tidak bisa dipanggil sebagai <code>&lt;Button&gt;</code> — namanya <code>&lt;BaseButton&gt;</code>, kecuali folder dibungkus kurung atau <code>pathPrefix</code> dimatikan.</li><li><b>Mengimpor isi <code>server/</code> dari halaman.</b> Ini gagal saat build atau, lebih buruk, menarik kode server ke bundel klien. Komunikasi antar sisi lewat endpoint, bukan import.</li><li><b>Menaruh rahasia di <code>shared/</code> atau <code>public/</code>.</b> Keduanya bisa terbundel ke browser; rahasia hanya boleh hidup di <code>server/</code> bersama <code>runtimeConfig</code>.</li><li><b>Menyalin utilitas ke dua folder.</b> Duplikasi <code>formatRupiah</code> di <code>app/utils/</code> dan <code>server/utils/</code> membuat perbaikan hanya menyebar ke separuh kode — gunakan <code>shared/</code>.</li><li><b>Menganggap <code>.nuxt/</code> bisa diperbaiki tangan.</b> Folder itu dibangun ulang berkali-kali; solusi yang benar selalu ada di <code>nuxt.config.ts</code> atau di berkas sumber.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['rootDir', 'Folder tempat proyek Nuxt berada — berisi <code>nuxt.config.ts</code>, <code>server/</code>, <code>public/</code>, dan seluruh folder lain sebagai anaknya.'],
        ['srcDir', 'Folder sumber kode sisi klien; bawaan <code>app/</code> pada Nuxt 4 dan <code>.</code> pada Nuxt 3, dapat diubah lewat <code>nuxt.config.ts</code>.'],
        ['alias', 'Jalan pintas impor yang ditetapkan Nuxt — <code>~</code>, <code>@</code>, <code>~~</code>, <code>#shared</code>, <code>#imports</code> — dan otomatis terdaftar di tsconfig.'],
        ['layer', 'Proyek lain yang dipakai ulang lewat kunci <code>extends</code>; seluruh struktur rootnya diwariskan ke proyek pemakai.'],
        ['module', 'Paket yang memperluas Nuxt — modul npm dari <code>modules</code> maupun modul lokal di folder <code>modules/</code> yang dijalankan otomatis.'],
        ['pathPrefix', 'Opsi konfigurasi komponen; bila <code>false</code>, nama folder tidak dijadikan prefix sehingga <code>base/Button.vue</code> menjadi <code>&lt;Button&gt;</code>.'],
        ['shared/', 'Folder untuk kode yang sah dibaca halaman dan server — diimpor memakai <code>#shared</code> — selama isinya tidak bersifat rahasia.'],
        ['Nitro', 'Mesin server Nuxt yang menjalankan isi <code>server/</code>, merender halaman, dan menyusun hasil build untuk berbagai platform deploy.'],
        ['app.vue', 'Akar aplikasi pada <code>app/app.vue</code>; berfungsi menggantikan seluruh halaman dan wajib memuat <code>&lt;NuxtPage/&gt;</code>.'],
        ['NuxtPage', 'Komponen bawaan yang menjadi tempat halaman dari <code>app/pages/</code> dirender di dalam kerangka <code>app.vue</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat proyek Nuxt 4 baru, jalankan <code>tree</code> pada root-nya, lalu cocokkan keluarannya dengan tabel enam entri di pelajaran ini dan tandai setiap baris dengan sisi pelaksanaannya.</li><li>Pindahkan satu komponen Vue yang sudah ada dari folder sembarang ke <code>app/components/base/</code>, panggil memakai prefix yang benar, lalu tulis di komentar nama yang seharusnya muncul sebelum melihat hasilnya.</li><li>Tulis satu fungsi format yang dipakai halaman maupun server route, letakkan di <code>shared/utils/</code>, lalu buktikan keduanya bisa mengimpornya memakai <code>#shared</code> tanpa duplikasi berkas.</li><li><b>Checkpoint:</b> pemain mampu menjelaskan isi keenam entri root, menempatkan berkas baru tanpa ragu memakai tiga pertanyaan penentu, menuliskan alias dengan tepat, serta menyelesaikan simulasi penempatan berkas dengan seluruh jawaban benar.</li></ol>'
    }
  ],
  recap: [
    'Root Nuxt 4 hanya berisi enam entri: <b><code>app/</code>, <code>server/</code>, <code>public/</code>, <code>shared/</code>, <code>modules/</code>, dan <code>nuxt.config.ts</code></b> — masing-masing dengan satu tugas yang jelas.',
    '<code>app/</code> menghimpun sembilan penghuni — dari <code>app.vue</code> sampai <code>assets/</code> — dan <b>nama folder komponen menjadi prefix</b>: <code>base/Button.vue</code> dipakai sebagai <code>&lt;BaseButton&gt;</code>.',
    '<code>server/</code> adalah wilayah Nitro dengan lima subfolder yang bekerja pada momen berbeda, sementara <code>shared/</code> menjadi satu-satunya rumah kode yang sah dibaca dua sisi lewat alias <code>#shared</code>.',
    'Alias <code>~</code>/<code>@</code> menunjuk <code>app/</code>, <code>~~</code> menunjuk root, dan <code>#imports</code> membuka daftar auto-import; proyek Nuxt 3 naik ke perilaku Nuxt 4 lewat <code>future.compatibilityVersion</code> dan <code>compatibilityDate</code>.'
  ]
});
