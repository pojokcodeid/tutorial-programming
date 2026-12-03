/* ============================================================
   Pelajaran Nuxt — 16: Universal, Client-Side & Hybrid Rendering
   (Roadmap Level 5 — bab Rendering & SEO)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'rendering-modes',
  title: 'Universal, Client-Side & Hybrid Rendering',
  chapter: 'Rendering & SEO',
  duration: '24 menit',
  intro: [
    'Satu halaman yang sama bisa dibentuk di tiga tempat berbeda: di server sebelum HTML dikirim, di perangkat pengguna setelah skrip termuat, atau disimpan sebagai berkas statis sejak build. Ketiganya menghasilkan tampilan yang identik bagi mata, tetapi <b>sangat berbeda dalam kecepatan awal, biaya server, dan kemampuan menangani konten pribadi</b>.',
    '<b>Pilihan mode rendering adalah keputusan arsitektur, bukan setelan yang bisa ditukar sembarangan.</b> Ia menentukan jenis hosting yang layak dipakai, berapa lama waktu sampai halaman terbaca, dan apakah mesin pencari melihat konten yang sama dengan pengguna. Karena itu Nuxt membiarkan keputusan ini dibuat per halaman melalui <code>routeRules</code>, bukan hanya sekali untuk seluruh proyek.',
    'Pelajaran ini membedah alur request menuju render dan hydrate, perbedaan universal rendering dengan client-side, hydration mismatch beserta penyebabnya, hingga pilihan mode untuk tiap jenis halaman disertai pertimbangan waktu-TTFB terhadap kesiapan interaktif.'
  ],
  objectives: [
    'Menjelaskan alur request → render → hydrate pada universal rendering beserta komponennya',
    'Membedakan SSR, CSR, dan halaman yang sengaja dibuat non-SSR',
    'Mengenali serta memperbaiki hydration mismatch pada aplikasi Nuxt',
    'Memilih mode rendering per halaman lewat <code>routeRules</code> berdasarkan kebutuhan nyata'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Alur satu halaman dari server sampai siap diklik</h3><p>Universal rendering — sering disebut SSR — membagi pekerjaan dua tahap. Tahap pertama berjalan di server: Nuxt menyusun komponen, menarik data, dan menghasilkan HTML lengkap yang langsung berguna meski skrip belum sampai. Tahap kedua berjalan di perangkat pengguna: Vue mengambil alih HTML yang sudah ada, memasang listener peristiwa, dan menyelaraskan state — tahap yang disebut <b>hydrate</b>.</p><figure class="fig"><svg viewBox="0 0 640 250" width="100%" role="img" aria-label="Diagram alur universal rendering dari request hingga hydrate"><defs><marker id="u-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#2563eb"/></marker></defs><rect x="14" y="24" width="118" height="54" rx="7" class="u-box"/><text x="73" y="47" text-anchor="middle" class="u-title">Request</text><text x="73" y="64" text-anchor="middle" class="u-lbl">GET /produk</text><line x1="132" y1="51" x2="176" y2="51" class="u-line" marker-end="url(#u-arrow)"/><rect x="180" y="16" width="150" height="70" rx="7" class="u-box"/><text x="255" y="40" text-anchor="middle" class="u-title">Render server</text><text x="255" y="58" text-anchor="middle" class="u-lbl">useFetch + template</text><text x="255" y="75" text-anchor="middle" class="u-lbl">→ HTML lengkap</text><line x1="330" y1="51" x2="374" y2="51" class="u-line" marker-end="url(#u-arrow)"/><rect x="378" y="24" width="118" height="54" rx="7" class="u-box"/><text x="437" y="47" text-anchor="middle" class="u-title">TTFB</text><text x="437" y="64" text-anchor="middle" class="u-lbl">HTML terkirim</text><line x1="437" y1="78" x2="437" y2="116" class="u-line" marker-end="url(#u-arrow)"/><rect x="378" y="120" width="150" height="62" rx="7" class="u-hl"/><text x="453" y="143" text-anchor="middle" class="u-title">Hydrate</text><text x="453" y="161" text-anchor="middle" class="u-lbl">pasang listener</text><text x="453" y="177" text-anchor="middle" class="u-lbl">state diselaraskan</text><line x1="378" y1="151" x2="330" y2="151" class="u-line" marker-end="url(#u-arrow)"/><rect x="180" y="126" width="142" height="54" rx="7" class="u-box"/><text x="251" y="149" text-anchor="middle" class="u-title">Interaktif</text><text x="251" y="166" text-anchor="middle" class="u-lbl">klik &amp; ketik bekerja</text><rect x="14" y="126" width="140" height="54" rx="7" class="u-dash"/><text x="84" y="149" text-anchor="middle" class="u-title">Tertunda</text><text x="84" y="166" text-anchor="middle" class="u-lbl">skrip belum siap</text><line x1="176" y1="151" x2="156" y2="151" class="u-dash" marker-end="url(#u-arrow)"/><rect x="180" y="206" width="348" height="34" rx="7" class="u-dash"/><text x="354" y="228" text-anchor="middle" class="u-lbl">TTFB → baca cepat · Hydrate → klik siap</text></svg><figcaption>Alur universal rendering: HTML berguna dikirim lebih dulu, interaktivitas menyusul setelah hydrate.</figcaption></figure><p>Dua titik ukur yang perlu dibedakan: <b>TTFB</b> (waktu sampai byte pertama) menentukan seberapa cepat pengguna mulai membaca, sedangkan <b>Time to Interactive</b> menentukan kapan tombol benar-benar bisa diklik. Universal rendering memperbaiki yang pertama dengan mengorbankan sedikit yang kedua.</p>'
    },
    {
      type: 'example',
      title: 'Universal rendering bawaan dan cara membaca hasilnya',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — mode default Nuxt sudah universal
export default defineNuxtConfig({
  // ssr: true adalah nilai bawaan; pernyataan ini hanya untuk kejelasan
  ssr: true,
})

// app/pages/beranda.vue — dirender di server, datanya ikut terkirim
<script setup lang="ts">
// berjalan di server saat render awal, lalu di klien saat navigasi
const { data: unggulan } = await useFetch('/api/produk/unggulan')
</script>

<template>
  <section>
    <h1>Beranda</h1>
    <!-- HTML yang sampai ke browser sudah memuat daftar ini -->
    <KartuProduk v-for="p in unggulan" :key="p.id" :produk="p" />
  </section>
</template>`,
      explain: [
        'Karena fetch berjalan saat render di server, HTML yang diterima browser sudah memuat daftar produk — mesin pencari dan pembaca layar langsung mendapat isinya.',
        'Skrip unduhan kemudian melakukan hydrate: daftar yang sudah terlihat tidak dirender ulang, hanya listener peristiwa yang dipasang.',
        'Mode yang sama berlaku saat pengguna berpindah halaman di dalam aplikasi, tetapi kali ini pekerjaannya dilakukan di klien tanpa memuat server.'
      ]
    },
    {
      type: 'example',
      title: 'Client-side rendering untuk area yang tidak perlu mesin pencari',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — matikan SSR untuk seluruh aplikasi bila memang diperlukan
export default defineNuxtConfig({
  ssr: false, // seluruh halaman dirender di klien
})

// Atau per halaman — jauh lebih umum:
// server/api/… tetap berjalan di server, hanya halamannya yang CSR
export default defineNuxtConfig({
  routeRules: {
    '/studio/**': { ssr: false }, // editor gambar, canvas, alat berat
    '/laporan/**': { ssr: false }, // dashboard yang butuh data pribadi
    '/**': { ssr: true },         // sisanya tetap universal
  },
})`,
      explain: [
        'Nilai <code>ssr: false</code> membuat server hanya mengirim kerangka kosong; seluruh komponen dan data disusun setelah skrip termuat.',
        'Cocok untuk halaman yang memang tidak bisa dibaca mesin pencari — editor, alat berat berbasis canvas, atau dasbor pribadi.',
        'Menyisakan <code>/**</code> pada mode universal menjaga situs publik tetap terindeks meski satu folder memilih jalur berbeda.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Hydration mismatch: ketika dua sisi bercerita lain</h3><p>Hydrate berarti Vue mengambil alih HTML yang sudah ada. Proses ini mengasumsikan bahwa hasil render di server dan hasil render pertama di klien <b>identik</b>. Bila tidak, Vue memperingatkan dan memaksa render ulang pada bagian yang berbeda — dalam kasus terburuk, seluruh subtree ditulis ulang sehingga kecepatan awal yang baru saja didapat hilang kembali.</p><table><thead><tr><th>Penyebab mismatch</th><th>Contoh</th><th>Perbaikan</th></tr></thead><tbody><tr><td>Waktu dan zona berbeda</td><td><code>new Date().toLocaleDateString()</code></td><td>Render tanggal saat hydrate selesai</td></tr><tr><td>Acak di render</td><td><code>Math.random()</code> pada template</td><td>Hitung sekali, simpan di <code>ref</code></td></tr><tr><td>Perangkat berbeda</td><td><code>window.innerWidth</code></td><td>Gunakan komposabel media query Nuxt</td></tr><tr><td>Status lokal</td><td><code>localStorage</code> dibaca saat setup</td><td>Baca setelah <code>onMounted</code></td></tr></tbody></table><p>Aturan pencegahan yang paling andal: <b>anggap server tidak tahu apa pun tentang perangkat pengguna</b>. Server boleh tahu data dan konfigurasi; yang hanya diketahui klien — ukuran layar, preferensi tersimpan, jam lokal — harus ditunda sampai setelah hydrate.</p>'
    },
    {
      type: 'example',
      title: 'Memperbaiki mismatch pada konten yang bergantung perangkat',
      lang: 'html',
      output: false,
      code: `<!-- ❌ bermasalah: server menghasilkan angka yang berbeda dari klien -->
<script setup lang="ts">
const lebar = window.innerWidth // di server: tidak ada window → error
</script>

<!-- ✅ memakai komposabel yang sadar server -->
<script setup lang="ts">
const lebar = useWindowWidth() // di server: 0, di klien: nilai sebenarnya
const jam = ref<string>('')

// isi setelah hydrate agar teks yang tampil tidak pernah berbeda
onMounted(() => {
  jam.value = new Date().toLocaleTimeString('id-ID')
})
</script>

<template>
  <p v-if="jam">Sekarang pukul {{ jam }}</p>
  <!-- ruang cadangan agar tata letak tidak meloncat saat jam terisi -->
  <p v-else class="ruang-kosong">&nbsp;</p>
  <span class="info" v-if="lebar">Lebar layar: {{ lebar }}px</span>
</template>`,
      explain: [
        'Pada mode universal, <code>window</code> tidak ada di server sehingga membacanya di setup menghasilkan error atau nilai yang pasti berbeda.',
        'Menunda pengisian teks ke <code>onMounted</code> membuat HTML awal kosong dan klien mengisinya setelah hydrate — tidak ada perbedaan yang perlu diperbaiki.',
        'Ruang cadangan berupa <code>&nbsp;</code> menjaga tinggi baris tetap stabil sehingga halaman tidak meloncat ketika data terisi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Hybrid: memilih mode per halaman</h3><p>Situs nyata hampir tidak pernah memilih satu mode untuk semuanya. Beranda dan halaman produk harus cepat serta terindeks; dasbor pribadi tidak butuh mesin pencari; halaman artikel boleh dibangun sekali saat publish. Nuxt mengizinkan keputusan per halaman lewat <code>routeRules</code>, yang dibaca baik oleh server render maupun oleh pengaturan build.</p><table><thead><tr><th>Aturan</th><th>Efek</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><code>{ prerender: true }</code></td><td>Dibangun jadi HTML saat build</td><td>Halaman statis, dokumentasi, tentang</td></tr><tr><td><code>{ swr: true }</code></td><td>Dirender sekali, disegarkan di latar</td><td>Katalog, artikel populer</td></tr><tr><td><code>{ isr: 3600 }</code></td><td>Dirender sekali, kedaluwarsa tiap jam</td><td>Detail produk dengan harga berubah pelan</td></tr><tr><td><code>{ ssr: false }</code></td><td>Hanya render di klien</td><td>Studio, alat berat, dasbor pribadi</td></tr><tr><td><code>{ cache: true }</code></td><td>Respons disimpan berdasarkan header</td><td>Endpoint yang mahal dan boleh lama</td></tr></tbody></table><p>Pemilihan yang baik dimulai dari pertanyaan sederhana: <b>siapa yang membutuhkan halaman ini lebih dulu?</b> Bila jawabannya mesin pencari atau pengunjung baru tanpa koneksi cepat, utamakan server. Bila jawabannya pengguna yang sudah masuk dengan data pribadi, biarkan klien yang bekerja.</p>'
    },
    {
      type: 'example',
      title: 'Peta routeRules untuk situs campuran',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — satu peta yang bisa dibaca seperti kebijakan situs
export default defineNuxtConfig({
  routeRules: {
    // publik & tidak berubah: paling cepat, HTML siap CDN
    '/':            { prerender: true },
    '/tentang':     { prerender: true },
    '/artikel/**':  { swr: 3600 },

    // publik & sedang berubah: dirender di server, cache singkat
    '/produk/**':   { isr: 300 },
    '/cari':        { prerender: false, ssr: true },

    // pribadi: jangan pernah disimpan, jangan pernah diprarender
    '/dasbor/**':   { ssr: false, cache: false },

    // alat berat: hanya klien yang sanggup menjalankannya
    '/studio/**':   { ssr: false, swr: false },
  },
})`,
      explain: [
        'Membaca <code>routeRules</code> dari atas ke bawah memberi gambaran kebijakan situs: mana yang dibangun lebih dulu, mana yang disegarkan, dan mana yang tidak boleh disentuh cache.',
        'Aturan <code>/**</code> paling akhir menangkap halaman yang tidak disebut, sehingga tidak ada halaman yang diam-diam kehilangan SSR tanpa diketahui.',
        'Menyatukan keputusan di satu berkas membuatnya bisa ditinjau saat code review — berbeda dengan konfigurasi yang tersebar di metadata tiap halaman.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memahami biaya di balik tiap mode</h3><p>Setiap mode adalah pertukaran, bukan peningkatan murni. Universal rendering membeli kecepatan baca dengan biaya render di server untuk setiap permintaan. Prerender membeli kecepatan ekstrem dengan biaya build yang lebih lama dan isi yang membeku. CSR membeli kesederhanaan server dengan biaya tampilan awal yang tertunda. Memilih mode berarti memutuskan bentuk biaya mana yang paling bisa ditanggung proyek.</p><table><thead><tr><th>Mode</th><th>Keunggulan</th><th>Biaya yang ditanggung</th></tr></thead><tbody><tr><td>Universal</td><td>Baca cepat, terindeks, konsisten</td><td>Server bekerja tiap permintaan, TTFB lebih tinggi</td></tr><tr><td>CSR</td><td>Server murah, logika klien bebas</td><td>Tampilan awal tertunda, terlihat buruk bagi crawler</td></tr><tr><td>Prerender</td><td>Tampilan tercepat, hosting termurah</td><td>Build lama, isi tidak berubah tanpa build baru</td></tr><tr><td>ISR</td><td>Prerender dengan isi yang tetap segar</td><td>Butuh penyimpanan server, perilaku pertama lebih lambat</td></tr></tbody></table><p>Anggap tabel ini sebagai daftar pertanyaan saat review. Bila sebuah halaman memilih mode dengan biaya yang tidak bisa ditanggung — misalnya halaman pribadi yang diprarender — masalahnya akan muncul jauh lebih lambat, biasanya setelah data pengguna pertama bocor ke lingkungan produksi.</p>'
    },
    {
      type: 'example',
      title: 'Mengukur hasil pemilihan mode dengan pengukuran nyata',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — nyalakan pengukuran bawaan untuk membandingkan
export default defineNuxtConfig({
  experimental: {
    renderJsonPayloads: true, // payload dikirim terstruktur, mudah dibaca
  },
  nitro: {
    compressPublicAssets: true, // aset dikompresi agar unduhan lebih ringan
  },
  routeRules: {
    '/':      { prerender: true },
    '/produk': { isr: 600 },
    '/dasbor': { ssr: false },
  },
})

// scripts/ukur.mjs — bandingkan TTFB tiga halaman
// node scripts/ukur.mjs
const daftar = ['/', '/produk', '/dasbor']
for (const path of daftar) {
  const t0 = performance.now()
  const res = await fetch('http://localhost:3000' + path)
  const ttfb = performance.now() - t0
  const html = await res.text()
  console.log(path, 'TTFB', ttfb.toFixed(0) + 'ms',
    'panjang HTML', html.length, 'bait',
    res.headers.get('x-nitro-prerender') ? '(prerender)' : '')
}`,
      explain: [
        'Mengukur langsung dari proses Node menghindari pengaruh ekstensi browser sehingga perbandingan antar halaman lebih adil.',
        'Header <code>x-nitro-prerender</code> menegaskan bahwa halaman memang disajikan dari hasil build, bukan dirender ulang saat diminta.',
        'Menyimpan hasil pengukuran sebelum dan setelah perubahan mode memberi bukti bahwa keputusan itu benar-benar membawa perbedaan yang terukur.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: membandingkan tiga mode render pada halaman yang sama',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .bar button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 11px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  .bar button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .gantt { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .row { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; font-size: 12px; }
  .row .nm { width: 92px; font-weight: 700; color: #334155; }
  .track { position: relative; flex: 1; height: 22px; background: #f1f5f9; border-radius: 5px; overflow: hidden; }
  .seg { position: absolute; top: 0; bottom: 0; display: flex; align-items: center; justify-content: center;
         font-size: 10.5px; color: #fff; font-weight: 700; white-space: nowrap; }
  .seg.a { background: #2563eb; }
  .seg.b { background: #16a34a; }
  .seg.c { background: #f59e0b; }
  .seg.d { background: #94a3b8; }
  .legend { display: flex; gap: 12px; flex-wrap: wrap; font-size: 11.5px; color: #475569; margin-top: 6px; }
  .legend span::before { content: ''; display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 4px; background: #2563eb; }
  .legend .g::before { background: #16a34a; }
  .legend .o::before { background: #f59e0b; }
  .legend .k::before { background: #94a3b8; }
  .note { margin-top: 8px; font-size: 12.5px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .note b { color: #38bdf8; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih mode render lalu bandingkan kapan baca dan kapan klik siap</h3>
<div class="bar" id="bar"></div>
<div class="gantt" id="gantt"></div>
<div class="legend">
  <span>Render server</span><span class="g">HTML terkirim / baca</span>
  <span class="o">Unduh skrip</span><span class="k">Hydrate</span>
</div>
<div class="note" id="note">Pilih salah satu mode.</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 3 mode</b> — perhatikan perbedaan posisi blok hijau.</div>
<script>
  var modes = [
    { nama: 'Universal (SSR)',
      segmen: [
        { k: 'a', mulai: 0, lebar: 30, t: 'render server' },
        { k: 'g', mulai: 30, lebar: 14, t: 'baca' },
        { k: 'o', mulai: 30, lebar: 34, t: 'skrip' },
        { k: 'k', mulai: 64, lebar: 30, t: 'hydrate' }
      ],
      catatan: 'Baca paling cepat karena HTML lengkap dikirim lebih dulu; klik siap setelah skrip diunduh dan hydrate selesai.' },
    { nama: 'Client-Side',
      segmen: [
        { k: 'a', mulai: 0, lebar: 14, t: 'kerangka' },
        { k: 'o', mulai: 14, lebar: 46, t: 'unduh skrip' },
        { k: 'k', mulai: 60, lebar: 24, t: 'render klien' },
        { k: 'g', mulai: 84, lebar: 16, t: 'baca' }
      ],
      catatan: 'Baca paling lambat: konten baru muncul setelah seluruh skrip termuat dan dirender di klien. Tidak terlihat mesin pencari tanpa prerender.' },
    { nama: 'Prerender (SSG)',
      segmen: [
        { k: 'a', mulai: 0, lebar: 6, t: 'CDN' },
        { k: 'g', mulai: 6, lebar: 24, t: 'baca' },
        { k: 'o', mulai: 6, lebar: 40, t: 'skrip' },
        { k: 'k', mulai: 46, lebar: 34, t: 'hydrate' }
      ],
      catatan: 'Baca hampir instan karena HTML sudah tersedia di CDN; isi tetap sampai saat build berikutnya, sehingga kurang cocok untuk data yang sering berubah.' }
  ];
  var seen = {};

  function render(i) {
    var m = modes[i];
    var html = '<div class="row"><span class="nm">' + m.nama + '</span><div class="track">';
    for (var j = 0; j < m.segmen.length; j++) {
      var s = m.segmen[j];
      html += '<div class="seg ' + s.k + '" style="left:' + s.mulai + '%;width:' + s.lebar + '%">' + s.t + '</div>';
    }
    html += '</div></div>';
    document.getElementById('gantt').innerHTML = html;
    document.getElementById('note').innerHTML = '<b>' + m.nama + ':</b> ' + m.catatan;
    var btns = document.querySelectorAll('#bar button');
    for (var k = 0; k < btns.length; k++) btns[k].className = (k === i ? 'on' : '');
    seen[m.nama] = true;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + Object.keys(seen).length + ' dari ' + modes.length +
      ' mode</b> — perhatikan perbedaan posisi blok hijau (baca) dan abu-abu (hydrate).';
  }

  var bar = document.getElementById('bar');
  for (var i = 0; i < modes.length; i++) {
    (function (idx) {
      var b = document.createElement('button');
      b.textContent = modes[idx].nama;
      b.onclick = function () { render(idx); };
      bar.appendChild(b);
    })(i);
  }
</script>
</body>
</html>`,
      hint: 'Bandingkan posisi blok hijau: SSR dan SSG menampilkan konten lebih dulu, sedangkan CSR baru menampilkan setelah skrip selesai diunduh.'
    },
    {
      type: 'tip',
      title: 'Memilih mode dari pertanyaan, bukan dari kebiasaan',
      text: '<p>Tanyakan pada diri sendiri tiga hal berurutan. <b>Pertama</b>, apakah halaman ini harus terlihat oleh mesin pencari? Bila ya, hindari <code>ssr: false</code>. <b>Kedua</b>, apakah isinya berbeda tiap pengunjung? Bila ya, jangan prerender karena hasil build tidak akan pernah cocok. <b>Ketiga</b>, seberapa sering isinya berubah? Jawabannya menentukan antara prerender, ISR, atau render langsung.</p><p>Kebiasaan yang membantu: tulis peta <code>routeRules</code> di awal proyek meski hanya berisi dua aturan, lalu perbarui setiap kali halaman baru ditambahkan. Kebijakan yang hidup di satu berkas akan terjaga; yang tersebar di dua puluh metadata perlahan menjadi tidak konsisten.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan pada pemilihan mode render',
      text: '<ul><li><b>Memakai <code>ssr: false</code> untuk seluruh situs publik.</b> Hasilnya halaman kosong bagi mesin pencari dan tampilan kosong yang lama pada koneksi lambat — dua kerugian sekaligus tanpa keuntungan yang setara.</li><li><b>Prerender halaman berisi data pribadi.</b> HTML yang dibangun saat build berisi data siapa pun yang menjalankannya, lalu disimpan pada CDN yang tidak mengenal sesi.</li><li><b>Mengabaikan hydration mismatch.</b> Setiap mismatch memaksa render ulang yang menghapus kecepatan awal; pesan peringatan di konsol seharusnya diperlakukan sebagai kegagalan, bukan sebagai catatan minor.</li><li><b>Mengubah mode tanpa menguji ulang.</b> Memindahkan halaman dari universal ke klien mengubah urutan eksekusi seluruh kode di dalamnya — hal yang paling sering ditemukan pada <code>onMounted</code> yang sebelumnya tidak pernah jalan.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['SSR (Server-Side Rendering)', 'Menyusun HTML di server untuk setiap permintaan sehingga konten langsung terbaca sebelum skrip dimuat.'],
        ['CSR (Client-Side Rendering)', 'Menyusun seluruh konten di perangkat pengguna setelah skrip aplikasi selesai diunduh.'],
        ['Universal rendering', 'Mode bawaan Nuxt yang menggabungkan SSR untuk konten awal dan hydrate untuk interaktivitas.'],
        ['Hydration', 'Proses Vue mengambil alih HTML yang sudah dirender server, memasang listener, dan menyelaraskan state.'],
        ['Hydration mismatch', 'Perbedaan antara HTML server dan render pertama klien yang memaksa Vue merender ulang bagian tersebut.'],
        ['TTFB', 'Time to First Byte — waktu sampai byte pertama dari server diterima; menentukan seberapa cepat halaman mulai tampil.'],
        ['Time to Interactive', 'Waktu sampai halaman benar-benar bisa diklik dan diketik tanpa jeda.'],
        ['routeRules', 'Konfigurasi per jalur URL pada <code>nuxt.config.ts</code> yang menentukan prerender, ISR, SSR, dan cache.'],
        ['Prerender', 'Membangun HTML saat build sehingga halaman disajikan tanpa render ulang di server.'],
        ['ISR', 'Incremental Static Regeneration — halaman statis yang diperbarui berkala setelah build selesai.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan proyek Nuxt, buka tab Network, dan bandingkan ukuran HTML awal pada halaman universal dengan halaman <code>ssr: false</code> — catat kapan teks pertama muncul.</li><li>Sengaja buat hydration mismatch dengan <code>Math.random()</code> pada template, baca peringatan di konsol, lalu perbaiki dengan nilai yang dihitung sekali.</li><li>Tulis <code>routeRules</code> yang membuat beranda diprarender, artikel memakai ISR, dan dasbor memakai CSR — lalu buktikan perilakunya lewat header respons.</li><li>Bandingkan TTFB dan Time to Interactive dari ketiga mode pada halaman yang sama, lalu tentukan mana yang paling sesuai untuk katalog produk.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan alur render dan hydrate, membedakan SSR dari CSR, memperbaiki mismatch, serta memilih mode per halaman dengan <code>routeRules</code> tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Universal rendering bekerja dua tahap: <b>render server</b> menghasilkan HTML yang langsung terbaca, lalu <b>hydrate</b> memasang interaktivitas di klien.',
    '<code>ssr: false</code> memindahkan seluruh pekerjaan ke klien — tepat untuk alat berat dan dasbor pribadi, tetapi merugikan halaman publik.',
    '<b>Hydration mismatch</b> terjadi ketika hasil server dan klien berbeda; penyebabnya waktu, acak, dan akses perangkat yang tidak tersedia di server.',
    'Gunakan <b><code>routeRules</code></b> untuk memilih mode per halaman: prerender untuk statis, ISR/SWR untuk data yang berganti pelan, CSR untuk yang pribadi.'
  ]
});
