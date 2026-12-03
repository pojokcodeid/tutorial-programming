/* ============================================================
   Pelajaran Nuxt — 18: SEO & Meta Tags
   (Roadmap Level 5 — bab Rendering & SEO)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'seo-meta',
  title: 'SEO & Meta Tags',
  chapter: 'Rendering & SEO',
  duration: '22 menit',
  intro: [
    'Mesin pencari dan pembaca layar membaca halaman dari hal yang sering kita abaikan: judul di tab browser, deskripsi di hasil pencarian, gambar yang dibagikan ke media sosial, dan bahasa yang dinyatakan pada elemen paling luar. Konten yang hebat dengan meta tag yang kosong akan kalah dari konten yang lebih sederhana namun terbaca dengan benar oleh mesin.',
    '<b>Nuxt menyediakan antarmuka terpadu untuk seluruh tag ini melalui Unhead.</b> Satu pemanggilan <code>useSeoMeta</code> mengisi judul, deskripsi, dan kartu sosial sekaligus; <code>useHead</code> memberi kendali penuh atas elemen mana pun di <code>&lt;head&gt;</code>; sedangkan <code>app.head</code> di konfigurasi menangani nilai yang berlaku untuk seluruh halaman.',
    'Pelajaran ini membahas penyusunan meta per halaman, template judul, kartu Open Graph dan Twitter, canonical serta hreflang, data terstruktur JSON-LD, hingga cara memastikan seluruh tag itu benar-benar terkirim pada halaman hasil prerender.'
  ],
  objectives: [
    'Memakai <code>useSeoMeta</code> dan <code>useHead</code> untuk mengisi <code>&lt;head&gt;</code> per halaman',
    'Menyusun template judul dan nilai bawaan pada <code>app.head</code> di <code>nuxt.config.ts</code>',
    'Menambahkan kartu Open Graph, canonical, hreflang, serta data terstruktur JSON-LD',
    'Memverifikasi bahwa meta tag benar-benar muncul pada HTML yang dikirim'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat lapisan yang membentuk kepala sebuah halaman</h3><p>Meta tag jarang ditentukan di satu tempat. Sebagian berlaku untuk seluruh situs, sebagian berlaku untuk satu bagian, dan sebagian bergantung pada data yang baru diketahui setelah halaman dimuat. Nuxt menyusunnya berlapis, dan urutan ini menentukan siapa yang menang saat dua sumber mengisi kunci yang sama.</p><table><thead><tr><th>Lapisan</th><th>Tempat</th><th>Cocok untuk</th></tr></thead><tbody><tr><td>1. Bawaan situs</td><td><code>app.head</code> di <code>nuxt.config.ts</code></td><td>Bahasa, ikon, meta default, template judul</td></tr><tr><td>2. Per layout</td><td><code>useHead</code> di <code>app/layouts/*.vue</code></td><td>Kerangka dasbor, halaman masuk</td></tr><tr><td>3. Per halaman</td><td><code>useSeoMeta</code> di halaman</td><td>Judul, deskripsi, kanonik halaman itu</td></tr><tr><td>4. Berdasarkan data</td><td><code>computed</code> pada fetch</td><td>Nama produk, harga, gambar hasil generate</td></tr></tbody></table><p>Karena sifatnya berlapis, <b>lapisan yang lebih jelas menang</b>: nilai halaman menggantikan nilai bawaan untuk kunci yang sama, sementara kunci yang tidak disentuh halaman tetap memakai nilai bawaan. Inilah alasan mengapa mengatur template judul di konfigurasi menghemat puluhan baris tanpa mengorbankan kebebasan tiap halaman.</p>'
    },
    {
      type: 'example',
      title: 'Nilai bawaan situs di satu tempat',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts
export default defineNuxtConfig({
  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      titleTemplate: '%s · TokoNuxt',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        // pramuat aset yang muncul di hampir seluruh halaman
        { rel: 'preconnect', href: 'https://api.contoh.com' },
      ],
      meta: [
        { name: 'format-detection', content: 'telephone=no' },
        {
          name: 'description',
          content: 'TokoNuxt — katalog produk open source dengan pengiriman ke seluruh Indonesia.',
        },
      ],
    },
  },
})`,
      explain: [
        '<code>titleTemplate</code> dengan penanda <code>%s</code> membuat tiap halaman hanya perlu menulis judulnya sendiri, tanpa mengulang nama situs.',
        'Menyetel <code>lang</code> pada <code>htmlAttrs</code> memberi tahu pembaca layar dan mesin pencari bahasa halaman sejak elemen paling luar.',
        'Meta yang ditaruh di konfigurasi tidak pernah dilupakan ketika halaman baru dibuat — perbedaan besar antara kebijakan dan kebiasaan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengisi meta per halaman dengan tipe yang benar</h3><p><code>useSeoMeta</code> adalah pintu masuk yang paling aman: seluruh propertinya bertipe, salah penulisan langsung terdeteksi, dan hasilnya selalu menjadi tag yang valid. <code>useHead</code> tersedia untuk kasus yang tidak tercakup — atribut khusus, tautan tambahan, atau skrip JSON-LD — tetapi untuk kebutuhan SEO sehari-hari, <code>useSeoMeta</code> sudah lebih dari cukup.</p><table><thead><tr><th>Kebutuhan</th><th>Properti</th><th>Tag yang dihasilkan</th></tr></thead><tbody><tr><td>Judul tab dan hasil pencarian</td><td><code>title</code></td><td><code>&lt;title&gt;</code></td></tr><tr><td>Ringkasan di hasil pencarian</td><td><code>description</code></td><td><code>&lt;meta name="description"&gt;</code></td></tr><tr><td>Pratinjau saat dibagikan</td><td><code>ogTitle</code>, <code>ogDescription</code>, <code>ogImage</code></td><td>Tag Open Graph</td></tr><tr><td>Mencegah indeks ganda</td><td><code>canonical</code></td><td><code>&lt;link rel="canonical"&gt;</code></td></tr><tr><td>Bahasa versi lain</td><td><code>ogLocale</code>, <code>alternates</code></td><td>hreflang</td></tr></tbody></table><p>Dua aturan penulisan yang sering dilupakan: <b>deskripsi sebaiknya 140–160 karakter</b> agar tidak terpotong di hasil pencarian, dan <b>gambar Open Graph minimal 1200×630 piksel</b> agar tidak dipotong oleh platform yang membagikannya.</p>'
    },
    {
      type: 'example',
      title: 'Meta dinamis untuk halaman detail produk',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/produk/[slug].vue -->
<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug)

const { data: produk } = await useFetch('/api/produk/' + slug)

// meta dibentuk dari data: hanya mungkin setelah fetch selesai
useSeoMeta({
  title: () => produk.value?.nama || 'Produk',
  description: () =>
    produk.value
      ? produk.value.nama + ' — Rp' + produk.value.harga.toLocaleString('id-ID') +
        '. ' + produk.value.ringkasan
      : 'Detail produk',
  ogTitle: () => produk.value?.nama,
  ogDescription: () => produk.value?.ringkasan,
  ogImage: () => produk.value?.gambar,
  ogType: 'product',
  canonical: () => 'https://contoh.com/produk/' + slug,
})

// judul tab menjadi "Nama Produk · TokoNuxt" lewat titleTemplate di konfigurasi
</script>`,
      explain: [
        'Seluruh nilai diberi fungsi sehingga Nuxt menunggu data tersedia sebelum menulis tag — tidak ada deskripsi kosong pada render pertama.',
        'Fungsi pembungkus pada setiap kunci juga menangani halaman yang gagal memuat, dengan nilai cadangan yang tetap bermakna.',
        'Canonical dibentuk dari <code>slug</code> agar dua URL yang menampilkan produk sama tidak bersaing di hasil pencarian.'
      ]
    },
    {
      type: 'example',
      title: 'Data terstruktur JSON-LD agar hasil pencarian kaya',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/artikel/[slug].vue -->
<script setup lang="ts">
const { data: artikel } = await useFetch('/api/artikel/' + useRoute().params.slug)

// data terstruktur: mesin pencari membaca isi, bukan hanya tampilan
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: () =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: artikel.value?.judul,
          datePublished: artikel.value?.terbit,
          dateModified: artikel.value?.diperbarui,
          author: { '@type': 'Person', name: artikel.value?.penulis },
          image: artikel.value?.gambar,
          publisher: {
            '@type': 'Organization',
            name: 'TokoNuxt',
            logo: { '@type': 'ImageObject', url: 'https://contoh.com/logo.svg' },
          },
        }),
    },
  ],
})
</script>`,
      explain: [
        '<code>inner HTML</code> diberi fungsi agar data terstruktur ikut menunggu hasil fetch, persis seperti meta lainnya.',
        'Format JSON-LD dipilih karena paling aman dari sisi keamanan — tidak perlu atribut tambahan dan langsung divalidasi mesin pencari.',
        'Menyertakan tanggal perubahan membantu mesin pencari menilai ulang artikel, terutama untuk konten yang sering diperbarui.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Canonical, hreflang, dan mencegah indeks ganda</h3><p>Sebuah isi yang sama sering tersedia pada beberapa URL: dengan dan tanpa <code>www</code>, dengan <code>index.html</code>, atau dengan parameter urutan. Tanpa pernyataan kanonik, mesin pencari memperlakukan ketiganya sebagai halaman terpisah dan menyebar peringkat di antara mereka. <code>&lt;link rel="canonical"&gt;</code> menyatukan seluruh varian itu menjadi satu alamat yang diakui.</p><table><thead><tr><th>Masalah</th><th>Penyelesaian</th><th>Contoh</th></tr></thead><tbody><tr><td>Banyak varian URL</td><td>Canonical pada setiap varian</td><td>Semua varian menunjuk ke <code>/produk</code></td></tr><tr><td>Bahasa dan wilayah</td><td>hreflang antar versi</td><td><code>id-id</code>, <code>en-us</code></td></tr><tr><td>Parameter berulang</td><td>Canonical mengabaikan query</td><td><code>?urut=termurah</code> → <code>/produk</code></td></tr><tr><td>Konten duplikat dari feed</td><td>Canonical menunjuk sumber asli</td><td>Artikel agregator → artikel asli</td></tr></tbody></table><p>Aturan pelengkap yang sering terlupa: <b>halaman 404 dan halaman pencarian internal sebaiknya ditandai <code>noindex</code></b>. Keduanya sah dibuka pengguna, tetapi tidak menambah nilai apa pun di hasil pencarian dan justru menghabiskan anggaran penelusuran mesin.</p>'
    },
    {
      type: 'text',
      html: '<h3>SEO pada halaman hasil generate dan halaman dinamis</h3><p>Kualitas SEO sebuah halaman bergantung pada bagaimana HTML-nya dikirim. Halaman yang diprarender mengirim seluruh tag sejak awal sehingga tidak ada yang perlu ditunggu. Halaman universal mengirim tag yang sama dari server. Hanya halaman client-side yang mengisi <code>&lt;head&gt;</code> setelah skrip berjalan — dan untuk itulah keputusan mode rendering pada pelajaran sebelumnya mempengaruhi hasil di sini.</p><table><thead><tr><th>Mode</th><th>Meta terlihat crawler tanpa skrip</th><th>Tindakan</th></tr></thead><tbody><tr><td>Prerender</td><td>Ya, penuh</td><td>Periksa setelah build</td></tr><tr><td>Universal</td><td>Ya, dari server</td><td>Periksa lewat sumber halaman</td></tr><tr><td>Client-side</td><td>Tidak</td><td>Prerender halaman penting atau pindah mode</td></tr></tbody></table><p>Ada satu komponen Nuxt yang sering tidak disadari keberadaannya: <b><code>NuxtRouteAnnouncer</code></b>. Ia menampilkan judul halaman baru pada elemen <code>aria-live</code> sehingga pembaca layar segera tahu bahwa perpindahan terjadi. Elemen ini otomatis ada bila dipasang pada <code>app.vue</code>, dan merupakan perbaikan aksesibilitas termurah yang bisa ditambahkan pada sebuah aplikasi.</p>'
    },
    {
      type: 'example',
      title: 'Strategi meta untuk situs multi-bahasa',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — pengaturan awal untuk dua bahasa
export default defineNuxtConfig({
  i18n: {
    baseUrl: 'https://contoh.com',
    locales: [
      { code: 'id', file: 'id.json', name: 'Indonesia' },
      { code: 'en', file: 'en.json', name: 'English' },
    ],
    defaultLocale: 'id',
  },
})

// app/pages/tentang.vue — meta menyertakan versi bahasa lain
<script setup lang="ts">
const { locales, locale } = useI18n()

useSeoMeta({
  title: 'Tentang TokoNuxt',
  description: 'Siapa kami dan bagaimana kami bekerja.',
  // tautkan setiap bahasa agar mesin pencari menunjuk versi yang tepat
  alternates: {
    canonical: 'https://contoh.com/tentang',
    languages: {
      'id-ID': 'https://contoh.com/id/tentang',
      'en-US': 'https://contoh.com/en/about',
    },
  },
  ogLocale: locale.value === 'id' ? 'id_ID' : 'en_US',
})
</script>`,
      explain: [
        'Mendaftarkan seluruh versi bahasa pada <code>alternates.languages</code> mencegah mesin pencari menganggap dua bahasa sebagai duplikat.',
        'Canonical menunjuk versi bawaan sehingga varian yang tidak sengaja dibuka tidak bersaing dengan yang asli.',
        'Mengubah <code>ogLocale</code> mengikuti bahasa aktif sehingga pratinjau yang dibagikan memakai label yang sesuai.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: membandingkan kepala halaman yang benar dan salah',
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
  .cols { display: flex; gap: 10px; }
  .col { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .col.bad { border-color: #fecaca; }
  .col h4 { margin: 0 0 6px; font-size: 12.5px; text-transform: uppercase; letter-spacing: .04em; color: #64748b; }
  .serp { border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px; }
  .serp .j { color: #1a0dab; font-size: 15px; font-weight: 700; }
  .serp .u { color: #006621; font-size: 11.5px; }
  .serp .d { color: #4d5156; font-size: 12.5px; margin-top: 2px; }
  .serp .d.cut { color: #b91c1c; }
  .card { border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; }
  .card .thumb { height: 74px; background: linear-gradient(135deg,#dbeafe,#93c5fd); display: flex; align-items: center; justify-content: center; color: #1e40af; font-weight: 700; font-size: 12px; }
  .card .body { padding: 7px 9px; font-size: 12px; }
  .card .body b { display: block; font-size: 13px; }
  .chk { font-size: 12px; margin-top: 8px; line-height: 1.7; color: #475569; }
  .chk .ok { color: #16a34a; font-weight: 700; }
  .chk .no { color: #dc2626; font-weight: 700; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih halaman lalu bandingkan hasil pencarian dan pratinjau yang dihasilkan</h3>
<div class="bar" id="bar"></div>
<div class="cols">
  <div class="col" id="serpCol">
    <h4>Hasil pencarian</h4>
    <div class="serp" id="serp"></div>
    <div class="chk" id="chk"></div>
  </div>
  <div class="col" id="socCol">
    <h4>Pratinjau saat dibagikan</h4>
    <div class="card" id="soc"></div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 3 halaman</b> — perhatikan perbedaan deskripsi terpotong dan gambar kosong.</div>
<script>
  var hal = [
    { nama: 'Beranda (benar)',
      j: 'TokoNuxt — Katalog Produk Open Source',
      u: 'https://contoh.com › beranda',
      d: 'Jelajahi katalog produk open source dengan pengiriman ke seluruh Indonesia. Harga transparan, kode terbuka.',
      potong: false,
      kartu: { judul: 'TokoNuxt', isi: 'Katalog produk open source — pengiriman ke seluruh Indonesia.', gambar: 'OG 1200×630' },
      cek: [['titleTemplate aktif', true], ['description 158 karakter', true], ['ogImage tersedia', true], ['canonical menunjuk /', true]] },
    { nama: 'Detail produk (setengah benar)',
      j: 'Sepatu Lari Pro — TokoNuxt',
      u: 'https://contoh.com › produk › sepatu-lari',
      d: 'Sepatu Lari Pro dengan bantalan reaktif dan bahan mesh yang napas. Cocok untuk latihan harian maupun lari jarak jauh…',
      potong: true,
      kartu: { judul: 'Sepatu Lari Pro', isi: 'Bantalan reaktif, bahan mesh yang napas.', gambar: '' },
      cek: [['titleTemplate aktif', true], ['description 210 karakter — terpotong', false], ['ogImage belum diisi', false], ['canonical belum ada', false]] },
    { nama: 'Halaman pencarian (salah)',
      j: 'Cari — nuxt',
      u: 'https://contoh.com › cari',
      d: 'undefined',
      potong: true,
      kartu: { judul: '—', isi: 'Tidak ada deskripsi.', gambar: '' },
      cek: [['title tanpa nama situs', false], ['description "undefined"', false], ['harusnya noindex', false], ['canonical menunjuk diri sendiri', false]] }
  ];
  var seen = {};

  function render(i) {
    var h = hal[i];
    document.getElementById('serp').innerHTML =
      '<div class="j">' + h.j + '</div><div class="u">' + h.u + '</div>' +
      '<div class="d' + (h.potong ? ' cut' : '') + '">' + h.d + '</div>';
    var html = '';
    for (var k = 0; k < h.cek.length; k++) {
      html += '<div>' + (h.cek[k][1] ? '<span class="ok">✓</span>' : '<span class="no">✗</span>') +
              ' ' + h.cek[k][0] + '</div>';
    }
    document.getElementById('chk').innerHTML = html;
    document.getElementById('soc').innerHTML =
      '<div class="thumb">' + (h.kartu.gambar || 'GAMBAR TIDAK ADA') + '</div>' +
      '<div class="body"><b>' + h.kartu.judul + '</b>' + h.kartu.isi +
      '<br><span style="color:#94a3b8;font-size:11px">contoh.com</span></div>';
    document.getElementById('socCol').className = 'col' + (h.kartu.gambar ? '' : ' bad');
    var btns = document.querySelectorAll('#bar button');
    for (var m = 0; m < btns.length; m++) btns[m].className = (m === i ? 'on' : '');
    seen[h.nama] = true;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + Object.keys(seen).length + ' dari ' + hal.length +
      ' halaman</b> — perhatikan perbedaan deskripsi terpotong dan gambar kosong.';
  }

  var bar = document.getElementById('bar');
  for (var i = 0; i < hal.length; i++) {
    (function (idx) {
      var b = document.createElement('button');
      b.textContent = hal[idx].nama;
      b.onclick = function () { render(idx); };
      bar.appendChild(b);
    })(i);
  }
  render(0);
</script>
</body>
</html>`,
      hint: 'Bandingkan halaman pertama dengan ketiga: deskripsi yang kepanjangan terpotong, dan pratinjau tanpa gambar tampak jauh kurang meyakinkan.'
    },
    {
      type: 'tip',
      title: 'Memastikan meta benar-benar sampai ke pengguna',
      text: '<p>Menulis <code>useSeoMeta</code> tidak menjamin tag-nya tampil. Pada mode client-side rendering, <code>&lt;head&gt;</code> baru terisi setelah skrip berjalan sehingga mesin pencari yang tidak mengeksekusi skrip tidak melihatnya. Karena itu <b>verifikasi selalu dilakukan pada HTML mentah</b>: buka URL, lihat sumber halamannya, dan periksa apakah judul serta deskripsi sudah ada di sana.</p><p>Alat bantu yang berguna: uji URL melalui pemeriksa kartu sosial resmi dan pastikan <code>ogImage</code> bisa diambil langsung. Kesalahan paling mahal pada topik ini bukan tag yang hilang, melainkan gambar yang ditolak karena ukurannya salah atau berkasnya tidak dapat diakses publik.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan meta yang paling merugikan peringkat',
      text: '<ul><li><b>Judul duplikat pada banyak halaman.</b> Bila <code>title</code> tidak diisi, seluruh halaman memakai judul bawaan yang sama dan dianggap satu halaman yang sama oleh mesin pencari.</li><li><b>Menggandakan <code>description</code> ke mana pun.</b> Deskripsi identik pada puluhan halaman membuat mesin pencari mengabaikannya dan memilih cuplikan acak dari isi.</li><li><b>Lupa canonical pada halaman berparameter.</b> <code>?page=2</code> dan <code>?page=3</code> bersaing dengan halaman utama dan saling melemahkan peringkat.</li><li><b>Menampilkan <code>undefined</code> pada meta.</b> Terjadi ketika data gagal memuat tetapi fungsi pembungkus tidak menyediakan nilai cadangan; hasilnya terlihat sebagai keteledoran di hasil pencarian.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Unhead', 'Library yang menangani pengisian <code>&lt;head&gt;</code> pada Nuxt, menjadi dasar <code>useHead</code> dan <code>useSeoMeta</code>.'],
        ['useSeoMeta', 'Composable bertipe untuk mengisi meta SEO — judul, deskripsi, Open Graph, canonical — dengan autocompletion penuh.'],
        ['useHead', 'Composable umum untuk menambah elemen apa pun pada <code>&lt;head&gt;</code>, termasuk skrip dan tautan khusus.'],
        ['titleTemplate', 'Pola judul bawaan dengan penanda <code>%s</code> yang diisi judul halaman sehingga nama situs tidak perlu diulang.'],
        ['Open Graph', 'Kumpulan meta yang menentukan bagaimana tautan tampil saat dibagikan ke media sosial.'],
        ['Canonical', '<code>&lt;link rel="canonical"&gt;</code> yang menyatakan satu URL resmi di antara beberapa varian duplikat.'],
        ['hreflang', 'Atribut yang menyatakan bahasa dan wilayah sebuah halaman agar mesin pencari menunjuk versi yang tepat.'],
        ['noindex', 'Instruksi agar sebuah halaman tetap bisa dibuka pengguna tetapi tidak dimasukkan ke hasil pencarian.'],
        ['JSON-LD', 'Format data terstruktur pada tag skrip yang memungkinkan mesin pencari memahami jenis dan isi konten.'],
        ['Meta description', 'Ringkasan 140–160 karakter yang tampil di bawah judul pada hasil pencarian.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Isi <code>app.head</code> dengan bahasa, ikon, dan template judul; lalu buktikan seluruh halaman ikut memakainya tanpa mengulang konfigurasi.</li><li>Buat halaman detail dengan <code>useSeoMeta</code> yang seluruh nilainya berasal dari data fetch, lalu periksa sumber halaman untuk memastikan judul dan deskripsi sudah ada.</li><li>Tambahkan kartu Open Graph pada halaman artikel dan uji tautannya melalui pemeriksa kartu resmi.</li><li>Berikan canonical pada halaman yang punya dua varian URL, lalu buktikan kedua varian menunjuk alamat yang sama.</li><li><b>Checkpoint:</b> kamu bisa menyusun meta berlapis, memakai <code>useSeoMeta</code> dengan data dinamis, menambahkan JSON-LD, serta memverifikasi hasilnya pada HTML mentah tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Meta disusun berlapis: <b><code>app.head</code></b> untuk nilai bawaan, lalu <code>useSeoMeta</code> atau <code>useHead</code> per halaman untuk menimpanya.',
    'Gunakan <b><code>titleTemplate</code></b> agar tiap halaman hanya menulis judulnya sendiri, dan bungkus nilai dinamis dengan fungsi agar menunggu data.',
    '<b>Canonical</b> menyatukan varian URL, <b>hreflang</b> menunjuk versi bahasa, dan <b>noindex</b> menyembunyikan halaman yang tidak layak terindeks.',
    'Verifikasi selalu pada <code>view-source</code> — meta yang baru terisi setelah skrip berjalan tidak terlihat oleh mesin pencari.'
  ]
});
