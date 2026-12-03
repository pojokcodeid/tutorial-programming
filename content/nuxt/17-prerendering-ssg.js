/* ============================================================
   Pelajaran Nuxt — 17: Prerendering, SSG & ISR
   (Roadmap Level 5 — bab Rendering & SEO)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'prerendering-ssg',
  title: 'Prerendering, SSG & ISR',
  chapter: 'Rendering & SEO',
  duration: '22 menit',
  intro: [
    'Ada satu bentuk halaman yang tidak membutuhkan server sama sekali: HTML-nya sudah lengkap, tersimpan sebagai berkas, dan disajikan langsung oleh CDN. Halaman semacam ini memuat paling cepat, termurah untuk dijalankan, dan tetap terlihat oleh mesin pencari — asalkan isinya memang tidak berubah antara satu build ke build berikutnya.',
    '<b>Prerendering adalah tindakan membangun halaman saat build, bukan saat diminta.</b> Nuxt mengunjungi daftar URL yang diberikan, mengeksekusi fetch di dalamnya, lalu menyimpan hasil render sebagai berkas HTML. Kumpulan berkas inilah yang kemudian disebut situs statis, dan prosesnya hanya menghasilkan halaman yang <i>daftarnya diketahui</i> — alasan mengapa halaman dinamis memerlukan strategi berbeda.',
    'Pelajaran ini membahas <code>nuxt generate</code> dan perbedaannya dengan build biasa, pengaturan <code>nitro.prerender</code> termasuk penelusuran tautan, ISR sebagai jalan tengah antara statis dan dinamis, hingga pembuatan sitemap dan robots yang ikut terbangun bersama halaman.'
  ],
  objectives: [
    'Menjalankan <code>nuxt generate</code> dan menjelaskan struktur hasil pada folder output',
    'Mengatur <code>nitro.prerender</code> dengan daftar rute dan penelusuran tautan',
    'Membedakan prerender, ISR, dan SSR dinamis beserta kapan tiap pendekatan dipakai',
    'Membangun sitemap serta robots.txt sebagai bagian dari proses generate'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Apa yang benar-benar terjadi saat generate berjalan</h3><p><code>nuxt generate</code> bukan sekadar build yang ditambah perintah salin. Ia menjalankan server Nitro di dalam proses build, mengunjungi setiap rute yang akan diprarender, mengeksekusi komponen halaman beserta seluruh fetch-nya, lalu menyimpan HTML dan payload yang dihasilkan. Bila sebuah halaman gagal dijangkau, prosesnya gagal — dan kegagalan itu justru informasi berharga.</p><table><thead><tr><th>Perintah</th><th>Hasil</th><th>Untuk</th></tr></thead><tbody><tr><td><code>nuxt build</code></td><td><code>.output/</code> dengan server Node</td><td>Aplikasi yang butuh render saat diminta</td></tr><tr><td><code>nuxt generate</code></td><td><code>.output/public/</code> berisi HTML statis</td><td>Situs yang disajikan CDN murni</td></tr><tr><td><code>nuxt build</code> + <code>routeRules prerender</code></td><td>Keduanya: sebagian HTML sudah jadi</td><td>Situs campuran dengan ISR</td></tr></tbody></table><p>Aturan yang perlu diingat: <b>prerender hanya bekerja untuk rute yang bisa dikunjungi tanpa sesi dan tanpa parameter yang tidak diketahui</b>. Halaman yang membutuhkan login akan gagal saat generate, dan halaman <code>/produk/[id]</code> hanya terbangun bila daftar ID-nya diberikan secara eksplisit.</p>'
    },
    {
      type: 'example',
      title: 'Generate pertama dan cara membaca hasilnya',
      lang: 'bash',
      output: false,
      code: `# bangun seluruh halaman yang bisa diprarender
$ nuxt generate

# contoh keluaran (ringkas)
# → Prerendering 24 routes
#   /                      app/pages/index.vue
#   /produk                app/pages/produk/index.vue
#   /produk/sepatu-lari    app/pages/produk/[slug].vue  (dari crawlLinks)
#   /tentang               app/pages/tentang.vue
# → Prerendering 24 routes [client] (x ms)
# → Generated public/ (1.2 MB)

# periksa struktur hasilnya
$ find .output/public -name "*.html" | head
.output/public/index.html
.output/public/produk/index.html
.output/public/produk/sepatu-lari/index.html
.output/public/tentang/index.html

# jalankan situs hasil generate tanpa server tambahan
$ npx serve .output/public`,
      explain: [
        'Setiap rute menghasilkan berkas <code>index.html</code> di dalam folder yang sama dengan URL-nya, sehingga struktur berkas mencerminkan struktur situs.',
        'Folder <code>_payload.json</code> menyimpan data fetch agar halaman tidak perlu memanggil API lagi setelah dibuka.',
        'Perintah <code>serve</code> memastikan hasil generate benar-benar bisa dibuka sebagai situs statis sebelum diunggah ke hosting.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memberi tahu Nuxt mana yang harus dibangun</h3><p>Nuxt tidak bisa menebak seluruh URL sebuah situs. Yang bisa dilakukannya adalah mengikuti tautan dari halaman awal, atau membaca daftar yang diberikan. Karena itu konfigurasi prerender hampir selalu berisi dua hal: <b>titik masuk</b> yang wajib dikunjungi, dan <b>aturan penelusuran</b> yang menentukan seberapa jauh tautan diikuti.</p><table><thead><tr><th>Opsi</th><th>Peran</th><th>Contoh</th></tr></thead><tbody><tr><td><code>routes</code></td><td>URL yang harus dimasukkan apa pun kondisinya</td><td><code>[\'/sitemap.xml\', \'/robots.txt\']</code></td></tr><tr><td><code>crawlLinks</code></td><td>Mengikuti tautan internal dari halaman yang sudah dirender</td><td><code>true</code></td></tr><tr><td><code>ignore</code></td><td>URL yang tidak boleh dibangun meski tertaut</td><td><code>[\'/admin/**\']</code></td></tr><tr><td><code>failOnError</code></td><td>Apakah kegagalan satu halaman menggagalkan build</td><td><code>true</code> di CI</td></tr></tbody></table><p>Penelusuran tautan adalah cara termudah untuk membangun situs kecil: cukup pastikan beranda menautkan seluruh halaman, dan sisanya berjalan sendiri. Untuk situs besar dengan ribuan URL, penelusuran menjadi lambat dan biasanya digantikan daftar eksplisit yang dihasilkan dari basis data.</p>'
    },
    {
      type: 'example',
      title: 'Konfigurasi prerender lengkap untuk situs katalog',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts
export default defineNuxtConfig({
  nitro: {
    prerender: {
      // halaman wajib yang mungkin tidak tertaut dari beranda
      routes: [
        '/',
        '/sitemap.xml',
        '/robots.txt',
        '/404',
      ],
      // ikuti tautan internal dari halaman yang sudah dirender
      crawlLinks: true,
      // jangan bangun halaman yang butuh sesi
      ignore: ['/dasbor/**', '/studio/**'],
      // hentikan build bila ada halaman gagal — deteksi dini
      failOnError: true,
    },
  },

  routeRules: {
    // hanya halaman publik yang ikut diprarender
    '/':          { prerender: true },
    '/tentang':   { prerender: true },
    '/produk/**': { prerender: true }, // daftar slug dikirim lewat routes
    '/artikel/**': { isr: 3600 },      // terlalu banyak untuk dibangun semua
  },
})`,
      explain: [
        '<code>failOnError: true</code> mengubah tautan rusak menjadi kegagalan build — masalah yang jauh lebih murah ditemukan di CI daripada di produksi.',
        '<code>ignore</code> mencegah penelusuran masuk ke area pribadi yang akan gagal karena membutuhkan sesi.',
        'Membagi antara <code>prerender</code> untuk halaman terbatas dan <code>isr</code> untuk halaman berjumlah besar menjaga waktu build tetap wajar.'
      ]
    },
    {
      type: 'example',
      title: 'Mengirim daftar URL dinamis dari server route',
      lang: 'typescript',
      output: false,
      code: `// server/api/prerender-produk.ts — dipanggil Nitro saat generate
export default defineEventHandler(async () => {
  // dibaca langsung dari basis data: praproses berjalan di Node
  const produk = await db.produk.findMany({
    select: { slug: true },
    where: { dipublikasikan: true },
  })

  // kembalikan daftar URL agar Nitro mengunjunginya satu per satu
  return produk.map(p => '/produk/' + p.slug)
})

// server/api/sitemap.ts — konten dinamis menjadi berkas statis
export default defineEventHandler(async (event) => {
  const artikel = await db.artikel.findMany({ select: { slug: true, diperbarui: true } })

  const urls = artikel.map(a => ({
    loc: 'https://contoh.com/artikel/' + a.slug,
    lastmod: a.diperbarui.toISOString(),
  }))

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map(u =>
      '<url><loc>' + u.loc + '</loc><lastmod>' + u.lastmod + '</lastmod></url>'
    ).join('') +
    '</urlset>'

  setHeader(event, 'content-type', 'application/xml')
  return xml
})`,
      explain: [
        'Server route yang mengembalikan array URL dimanfaatkan Nitro sebagai daftar prerender — cara paling bersih untuk membangun halaman dari data.',
        'Sitemap juga dibangun saat generate, sehingga isinya sama persis dengan halaman yang benar-benar tersedia pada build tersebut.',
        'Menyetel <code>content-type</code> dengan benar membuat mesin pencari membaca sitemap sebagai XML, bukan sebagai teks biasa.'
      ]
    },
    {
      type: 'text',
      html: '<h3>ISR: statis yang tetap bisa diperbarui</h3><p>ISR mengisi celah antara dua kutub. Halaman tetap dibangun lebih dulu sebagai HTML, tetapi disimpan dengan masa berlaku; setelah masa berlaku habis, permintaan berikutnya menerima salinan lama sementara versi baru disiapkan di latar. Pengguna tidak menunggu render penuh, dan isi tidak pernah lebih tua dari rentang waktu yang ditentukan.</p><table><thead><tr><th>Pendekatan</th><th>Isi saat pertama</th><th>Isi berikutnya</th><th>Cocok untuk</th></tr></thead><tbody><tr><td>Prerender penuh</td><td>Sesuai build</td><td>Sama, sampai build baru</td><td>Halaman tentang, kebijakan</td></tr><tr><td>ISR <code>3600</code></td><td>Sesuai build</td><td>Disegarkan tiap jam</td><td>Katalog, artikel</td></tr><tr><td>SWR</td><td>Render saat diminta</td><td>Salinan lama sambil menyegarkan</td><td>Halaman populer yang boleh sedikit usang</td></tr><tr><td>SSR tanpa cache</td><td>Render saat diminta</td><td>Render ulang setiap kali</td><td>Dasbor pribadi, data rahasia</td></tr></tbody></table><p>Perhatikan kolom \"isi saat pertama\". ISR yang belum pernah dikunjungi harus melewati render penuh — inilah alasan halaman panjang sebaiknya <b>di-seed</b> saat build dengan mengunjunginya sekali, sehingga pengunjung pertama sudah menerima salinan yang siap.</p>'
    },
    {
      type: 'text',
      html: '<h3>Robots, halaman 404, dan aset yang ikut terbangun</h3><p>Prerender tidak berhenti pada halaman konten. Tiga berkas pendamping sama pentingnya: <code>robots.txt</code> yang menentukan halaman mana boleh ditelusuri, halaman 404 yang menampilkan pilihan bermanfaat saat URL salah, dan aset statis yang harus tersedia bersama HTML. Ketiganya hidup di folder yang sama sehingga satu pengunggahan memuat seluruhnya.</p><table><thead><tr><th>Berkas</th><th>Sumber</th><th>Akibat bila hilang</th></tr></thead><tbody><tr><td><code>robots.txt</code></td><td><code>public/robots.txt</code> atau server route</td><td>Mesin pencari menelusuri semuanya, termasuk area yang seharusnya tidak</td></tr><tr><td><code>404.html</code></td><td><code>error.vue</code> saat generate</td><td>Penyaji statis mengembalikan 200 untuk URL yang salah</td></tr><tr><td><code>sitemap.xml</code></td><td>Server route saat generate</td><td>Halaman baru lambat terindeks atau tidak terindeks sama sekali</td></tr><tr><td>Aset (<code>/_nuxt/*</code>)</td><td>Build Nuxt</td><td>Halaman tampil tanpa gaya dan tanpa skrip</td></tr></tbody></table><p>Satu detail yang sering terlewat: <b>halaman 404 pada situs statis harus berstatus 404</b>, bukan 200. Sebagian penyaji statis menampilkan <code>404.html</code> dengan status 200 karena mereka hanya melayani berkas. Memeriksa status ini setelah deploy — membuka URL yang sengaja salah — adalah pemeriksaan satu menit yang mencegah masalah indeks yang membingungkan berminggu-minggu.</p>'
    },
    {
      type: 'example',
      title: 'Robots dan 404 yang benar pada situs statis',
      lang: 'typescript',
      output: false,
      code: `// public/robots.txt — dibaca langsung, tanpa proses render
# User-agent: *
# Allow: /
# Disallow: /admin/
# Sitemap: https://contoh.com/sitemap.xml

// nuxt.config.ts — pastikan halaman 404 memakai status yang benar
export default defineNuxtConfig({
  nitro: {
    prerender: {
      routes: ['/404', '/robots.txt', '/sitemap.xml'],
    },
    // penyaji statis: kirim 404.html dengan status 404 asli
    compressPublicAssets: true,
  },
})

// app/error.vue — tetap dipakai, dan ikut dibangun sebagai /404
<script setup lang="ts">
const props = defineProps<{ error: { statusCode: number; statusMessage?: string } }>()

function pulih() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <main class="hal-404">
    <p class="besar">{{ props.error.statusCode }}</p>
    <h1>Halaman tidak ditemukan</h1>
    <p>Mungkin tautannya sudah berubah. Coba mulai dari beranda.</p>
    <button @click="pulih">Ke beranda</button>
  </main>
</template>`,
      explain: [
        'Menambahkan <code>/404</code> ke daftar rute memastikan halaman error ikut dibangun dan tersedia tanpa server.',
        'Memeriksa status respons setelah deploy melindungi terhadap pengembalian 200 untuk konten yang tidak ada.',
        'Berkas robots yang diletakkan pada <code>public/</code> tersalin apa adanya sehingga isinya bisa ditinjau tanpa membuka konfigurasi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kapan memilih prerender, dan kapan sebaiknya tidak</h3><p>Prerender terdengar seperti pilihan yang selalu lebih baik — sampai kita menghitung biayanya. Setiap halaman yang diprarender menambah waktu build, menambah ukuran artefak, dan membekukan isi. Untuk situs dengan sepuluh halaman, biayanya tidak terasa. Untuk situs dengan dua puluh ribu halaman, proses build bisa berjalan lebih lama daripada seluruh proses pengembangan yang dilakukannya.</p><table><thead><tr><th>Pertanyaan</th><th>Bila ya</th><th>Bila tidak</th></tr></thead><tbody><tr><td>Apakah isinya sama untuk semua pengunjung?</td><td>Prerender layak dipertimbangkan</td><td>Pakai SSR atau CSR</td></tr><tr><td>Apakah halamannya bisa dihitung dari satu daftar?</td><td>Bangun dari <code>routes</code> eksplisit</td><td>Pakai ISR agar tidak membangun semuanya</td></tr><tr><td>Apakah isinya berubah lebih sering dari sehari sekali?</td><td>ISR lebih tepat daripada prerender</td><td>Prerender paling hemat</td></tr><tr><td>Apakah build sudah mendekati batas waktu CI?</td><td>Batasi prerender ke halaman utama</td><td>Prerender seluruh halaman publik</td></tr></tbody></table><p>Pendekatan yang paling awet adalah <b>prerender selektif</b>: bangun halaman yang paling sering dikunjungi dan paling tidak berubah, biarkan sisanya dirender saat diminta dengan ISR. Hasilnya sebagian besar keuntungan kecepatan tetap ada tanpa menanggung biaya build yang tidak terkendali.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: membandingkan takdir halaman pada tiga strategi',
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
  .tl { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; overflow-x: auto; }
  table.grid { border-collapse: collapse; width: 100%; font-size: 12px; }
  table.grid th, table.grid td { border: 1px solid #e2e8f0; padding: 5px 7px; text-align: center; }
  table.grid th { background: #f1f5f9; font-size: 11px; color: #475569; }
  table.grid td { font-family: ui-monospace, monospace; font-size: 11.5px; }
  .fresh { background: #dcfce7; color: #15803d; font-weight: 700; }
  .stale { background: #fef3c7; color: #b45309; font-weight: 700; }
  .built { background: #dbeafe; color: #1d4ed8; font-weight: 700; }
  .none { background: #fee2e2; color: #b91c1c; font-weight: 700; }
  .note { margin-top: 8px; font-size: 12.5px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .note b { color: #38bdf8; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Lihat isi halaman tiap jam setelah data berubah pada pukul 09:00</h3>
<div class="bar" id="bar"></div>
<div class="tl" id="tl"></div>
<div class="note" id="note">Pilih salah satu strategi.</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 3 strategi</b> — perhatikan kapan sel berubah dari oranye ke hijau.</div>
<script>
  var jam = ['07:00','08:00','09:00','10:00','11:00','12:00'];
  var strategi = [
    { nama: 'Prerender penuh',
      isi: ['baru','baru','lama','lama','lama','lama'],
      cls: ['built','built','stale','stale','stale','stale'],
      catatan: 'Isi membeku pada hasil build; perubahan data pukul 09:00 baru terlihat setelah build berikutnya dijalankan.' },
    { nama: 'ISR (3600 detik)',
      isi: ['baru','baru','lama→baru','baru','baru','baru'],
      cls: ['built','built','stale','fresh','fresh','fresh'],
      catatan: 'Setelah masa berlaku habis, perm pertama menerima salinan lama lalu versi baru disiapkan; berikutnya sudah segar.' },
    { nama: 'SSR tanpa cache',
      isi: ['baru','baru','baru','baru','baru','baru'],
      cls: ['fresh','fresh','fresh','fresh','fresh','fresh'],
      catatan: 'Selalu mengambil data terkini dari sumber, tetapi setiap permintaan menanggung biaya render penuh.' }
  ];
  var seen = {};

  function render(i) {
    var s = strategi[i];
    var html = '<table class="grid"><tr><th>Strategi</th>';
    for (var j = 0; j < jam.length; j++) html += '<th>' + jam[j] + '</th>';
    html += '</tr><tr><td style="font-weight:700">' + s.nama + '</td>';
    for (var k = 0; k < s.isi.length; k++) {
      html += '<td class="' + s.cls[k] + '">' + s.isi[k] + '</td>';
    }
    html += '</tr></table>';
    document.getElementById('tl').innerHTML = html;
    document.getElementById('note').innerHTML = '<b>' + s.nama + ':</b> ' + s.catatan;
    var btns = document.querySelectorAll('#bar button');
    for (var m = 0; m < btns.length; m++) btns[m].className = (m === i ? 'on' : '');
    seen[s.nama] = true;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + Object.keys(seen).length + ' dari ' + strategi.length +
      ' strategi</b> — perhatikan kapan sel berubah dari oranye ke hijau.';
  }

  var bar = document.getElementById('bar');
  for (var i = 0; i < strategi.length; i++) {
    (function (idx) {
      var b = document.createElement('button');
      b.textContent = strategi[idx].nama;
      b.onclick = function () { render(idx); };
      bar.appendChild(b);
    })(i);
  }
  render(0);
</script>
</body>
</html>`,
      hint: 'Pilih "Prerender penuh" lalu "ISR" dan bandingkan sel pukul 09:00-10:00 — ISR pulih sendiri, prerender menunggu build baru.'
    },
    {
      type: 'tip',
      title: 'Menjaga waktu build tetap masuk akal',
      text: '<p>Semakin banyak halaman diprarender, semakin lama build berjalan. Ketika jumlahnya mencapai ribuan, pertimbangkan tiga hal: <b>percepat</b> fetch dengan menyederhanakan data yang diambil saat build, <b>batas</b> halaman yang benar-benar perlu statis — sebagian besar artikel lama boleh tetap ISR, dan <b>paralelkan</b> bila platform build mengizinkannya.</p><p>Kebiasaan yang membantu: catat durasi build pada setiap rilis. Kenaikan mendadak biasanya berarti ada halaman baru yang menarik data jauh lebih banyak dari yang diperkirakan, dan menemukannya di CI jauh lebih murah daripada menemukannya saat deploy ditunggu-tunggu.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan pada prerendering',
      text: '<ul><li><b>Memprarender halaman berisi data pribadi.</b> Isinya ikut tertanam di HTML dan disimpan pada CDN; siapa pun yang mengunduh berkas itu melihat data yang sama.</li><li><b>Lupa <code>ignore</code> untuk area terproteksi.</b> Penelusuran tautan akan mengikuti menu anggota, gagal karena tidak ada sesi, dan menggagalkan seluruh build tanpa pesan yang jelas.</li><li><b>Mengandalkan penelusuran untuk situs besar.</b> Penelusuran tautan berjalan berurutan dan lambat; untuk ribuan URL, daftar eksplisit dari basis data jauh lebih dapat diprediksi.</li><li><b>Mengabaikan halaman 404.</b> Tanpa <code>/404</code> yang diprarender, banyak penyaji statis mengembalikan halaman kosong berstatus 200 saat URL tidak ada — merusak pengalaman sekaligus SEO.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Prerender', 'Membangun HTML sebuah halaman saat build sehingga disajikan tanpa render ulang ketika diminta.'],
        ['SSG', 'Static Site Generation — situs yang seluruh halamannya berasal dari hasil prerender.'],
        ['nuxt generate', 'Perintah yang menjalankan prerender untuk seluruh rute yang memenuhi syarat dan menyimpannya pada folder output publik.'],
        ['crawlLinks', 'Opsi Nitro yang mengikuti tautan internal dari halaman yang sudah dirender untuk menemukan rute berikutnya.'],
        ['nitro.prerender', 'Blok konfigurasi yang menampung <code>routes</code>, <code>crawlLinks</code>, <code>ignore</code>, dan <code>failOnError</code>.'],
        ['ISR', 'Incremental Static Regeneration — halaman statis yang diperbarui berkala tanpa menunggu build penuh.'],
        ['SWR', 'Stale-While-Revalidate — menyajikan salinan lama sementara versi baru disiapkan di latar.'],
        ['Payload', 'Berkas data JSON yang menyertai HTML hasil prerender agar halaman tidak perlu memanggil API ulang.'],
        ['Sitemap', 'Daftar URL situs dalam format XML yang dibangun bersama halaman agar mesin pencari menemukan seluruh isi.'],
        ['failOnError', 'Opsi yang membuat build gagal ketika ada satu halaman tidak bisa diprarender; berguna untuk deteksi dini di CI.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan <code>nuxt generate</code> pada proyek sederhana, lalu telusuri folder output dan cocokkan struktur berkasnya dengan URL situs.</li><li>Tambahkan halaman yang tidak tertaut ke mana pun, buktikan ia tidak ikut terbangun, lalu masukkan ke <code>routes</code> dan jalankan ulang.</li><li>Buat server route yang mengembalikan daftar slug produk, lalu buktikan halaman detail ikut diprarender dengan memeriksa daftar rute pada keluaran generate.</li><li>Terapkan ISR pada halaman artikel, ubah datanya, dan amati kapan halaman mulai menampilkan isi baru.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan alur generate, mengatur rute dan penelusuran, membandingkan prerender dengan ISR, serta membangun sitemap tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    '<b><code>nuxt generate</code></b> menjalankan server Nitro saat build lalu menyimpan hasilnya sebagai HTML pada <code>.output/public/</code>.',
    'Nitro hanya membangun rute yang <b>diketahui</b>: lewat <code>routes</code> eksplisit atau dengan mengikuti tautan melalui <code>crawlLinks</code>.',
    '<b>ISR</b> mengisi celah antara statis dan dinamis: halaman dibangun lebih dulu, lalu disegarkan berkala tanpa render ulang yang terlihat pengguna.',
    'Sitemap dan robots ikut dibangun saat generate sehingga isinya selalu sama dengan halaman yang benar-benar tersedia.'
  ]
});
