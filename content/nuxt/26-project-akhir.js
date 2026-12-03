/* ============================================================
   Pelajaran Nuxt — 26: Proyek Akhir: Katalog + Dashboard Nuxt
   (Roadmap Level 12 — bab Deployment & Proyek / Capstone)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'project-akhir',
  title: 'Proyek Akhir: Katalog + Dashboard Nuxt',
  chapter: 'Deployment & Proyek',
  duration: '30 menit',
  intro: [
    'Seluruh pelajaran sebelumnya berdiri sendiri sampai digabungkan dalam satu proyek yang menuntut semuanya sekaligus: rute dinamis untuk detail produk, layout untuk area anggota, middleware untuk proteksi, fetch untuk data, server route untuk penyimpanan, meta untuk SEO, prerender untuk halaman statis, hingga pengujian dan deploy. <b>Inilah bab di mana potongan-potongan itu menjadi satu aplikasi utuh.</b>',
    '<b>Proyek akhir ini adalah katalog produk dengan dashboard pengelolaan.</b> Bagian publik memamerkan produk, artikel, dan halaman statis yang cepat; bagian anggota mengelola produk dan pesanan dengan sesi cookie; seluruhnya dibangun pada satu codebase Nuxt yang sama sehingga satu perintah build menghasilkan satu artefak siap tampil.',
    'Pelajaran ini menyusun proyek dari perancangan fitur sampai checklist rilis: struktur folder yang rapi, layout dan routing lengkap, server routes dengan penyimpanan, fetch dan state UI, autentikasi cookie dengan middleware, meta per halaman, prerender halaman publik, pengujian singkat, hingga pilihan platform dan langkah deploy.'
  ],
  objectives: [
    'Menyusun perancangan fitur, struktur folder, dan peta rute untuk proyek katalog lengkap',
    'Menghubungkan server routes, data fetching, state UI, dan autentikasi cookie dalam satu alur',
    'Menerapkan SEO, prerender halaman publik, serta pengujian singkat pada proyek nyata',
    'Menjalankan checklist rilis dan melakukan deploy ke platform yang dipilih'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Perancangan: membagi proyek menjadi dua dunia</h3><p>Sebelum menulis kode, tentukan dulu dua area yang tuntutannya bertolak belakang. Area publik harus cepat, terindeks, dan tanpa sesi. Area anggota harus aman, selalu segar, dan tidak pernah disimpan sebagai HTML statis. Pemisahan ini menentukan struktur folder, pilihan mode render, dan bahkan cara menulis <code>routeRules</code>.</p><table><thead><tr><th>Area</th><th>Halaman</th><th>Mode render</th><th>Proteksi</th></tr></thead><tbody><tr><td>Publik</td><td>Beranda, katalog, detail, artikel, tentang</td><td>Prerender / ISR</td><td>Tanpa sesi</td></tr><tr><td>Transaksional</td><td>Masuk, daftar, cari</td><td>Universal</td><td>Rate limit</td></tr><tr><td>Anggota</td><td>Dasbor, kelola produk, pesanan</td><td>CSR / universal tanpa cache</td><td>Cookie sesi + middleware</td></tr></tbody></table><p>Peta rute yang dihasilkan dari pemisahan ini langsung terbaca dari folder: <code>app/pages/index.vue</code> untuk beranda, <code>app/pages/produk/[slug].vue</code> untuk detail, dan <code>app/pages/dasbor/layout.vue</code> sebagai kerangka anggota yang membungkus seluruh halaman di bawahnya. Satu <code>definePageMeta</code> per halaman sudah cukup untuk menandai keanggotaannya.</p>'
    },
    {
      type: 'example',
      title: 'Struktur folder proyek katalog lengkap',
      lang: 'bash',
      output: false,
      code: `katalog-nuxt/
├── app/
│   ├── layouts/
│   │   ├── default.vue            # header + footer publik
│   │   ├── kosong.vue             # halaman masuk tanpa menu
│   │   └── dasbor.vue             # sidebar anggota
│   ├── middleware/
│   │   └── auth.ts                # proteksi /dasbor/**
│   ├── pages/
│   │   ├── index.vue              # beranda (prerender)
│   │   ├── produk/
│   │   │   ├── index.vue          # katalog + filter di query
│   │   │   └── [slug].vue         # detail (ISR)
│   │   ├── artikel/[slug].vue     # artikel (ISR)
│   │   ├── masuk.vue              # layout kosong
│   │   └── dasbor/
│   │       ├── layout.vue         # kerangka anggota
│   │       ├── index.vue          # ringkasan
│   │       └── produk/index.vue   # kelola produk
│   ├── components/                # KartuProduk, TabelProduk, dst.
│   └── composables/               # useKatalog, useSesi
├── server/
│   ├── api/
│   │   ├── produk/index.ts        # GET daftar
│   │   ├── produk/[slug].ts       # GET detail
│   │   ├── masuk.ts / keluar.ts   # sesi
│   │   └── dasbor/produk.ts       # CRUD terproteksi
│   ├── middleware/                # log + batas laju
│   ├── plugins/database.ts        # koneksi sekali
│   └── utils/                     # sesi, hash, validasi
├── shared/utils/                  # format rupiah, validasi
├── public/robots.txt
└── nuxt.config.ts                 # routeRules + runtimeConfig`,
      explain: [
        'Folder <code>dasbor/</code> berisi <code>layout.vue</code> yang menjadi kerangka induk, sehingga proteksi cukup ditulis satu kali untuk seluruh halaman di bawahnya.',
        'Server route dipisah antara yang publik dan yang berada di bawah <code>dasbor/</code>; perbedaan lokasi ini memudahkan pemeriksaan mana yang butuh sesi.',
        'Nilai <code>shared/utils/</code> berisi logika yang dipakai bersama sehingga format rupiah di katalog dan di dashboard selalu sama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menyambungkan data: dari server route sampai tampilan</h3><p>Alur data pada proyek ini mengikuti pola yang sudah dipelajari: halaman memanggil endpoint, endpoint membaca basis data, dan hasilnya kembali sebagai JSON. Yang membuatnya menjadi proyek adalah <b>bagaimana ketiga bagian itu dijaga tetap konsisten</b> — bentuk balasan yang seragam, status yang jujur, dan satu sumber kebenaran untuk setiap entitas.</p><table><thead><tr><th>Entitas</th><th>Endpoint publik</th><th>Endpoint anggota</th></tr></thead><tbody><tr><td>Produk</td><td><code>GET /api/produk</code>, <code>GET /api/produk/[slug]</code></td><td><code>POST</code>, <code>PATCH</code>, <code>DELETE /api/dasbor/produk</code></td></tr><tr><td>Artikel</td><td><code>GET /api/artikel</code></td><td><code>POST /api/dasbor/artikel</code></td></tr><tr><td>Pesanan</td><td>—</td><td><code>GET /api/dasbor/pesanan</code></td></tr><tr><td>Sesi</td><td><code>POST /api/masuk</code></td><td><code>GET /api/saya</code>, <code>POST /api/keluar</code></td></tr></tbody></table><p>Aturan bentuk balasan yang diterapkan sejak awal: <b>berhasil mengembalikan data, gagal melempar <code>createError</code></b>. Tidak ada respons 200 yang membawa <code>{ success: false }</code>, karena pola campuran semacam itu membuat setiap pemanggil menulis dua cabang penanganan yang berbeda-beda.</p>'
    },
    {
      type: 'example',
      title: 'Endpoint terproteksi dengan validasi yang sama',
      lang: 'typescript',
      output: false,
      code: `// server/api/dasbor/produk.ts — seluruh metode dalam satu URL
export default defineEventHandler(async (event) => {
  // 1. sesi wajib ada di setiap metode
  const pengguna = await dariSesi(event)
  if (!pengguna) {
    throw createError({ statusCode: 401, statusMessage: 'Belum masuk' })
  }

  if (event.method === 'GET') {
    return await db.produk.findMany({ orderBy: { dibuat: 'desc' } })
  }

  if (event.method === 'POST') {
    const body = await readBody(event)

    // 2. validasi server, bukan hanya di form
    const galat = validasiProduk(body)
    if (galat) {
      throw createError({ statusCode: 400, statusMessage: galat })
    }

    // 3. harga dan pemilik ditentukan server, bukan dikirim klien
    const produk = await db.produk.create({
      data: {
        nama: body.nama.trim(),
        slug: buatSlug(body.nama),
        harga: Number(body.harga),
        kategori: body.kategori,
        pengelolaId: pengguna.id,
      },
    })

    setResponseStatus(event, 201)
    return produk
  }

  if (event.method === 'DELETE') {
    const id = getQuery(event).id
    if (!id) throw createError({ statusCode: 400, statusMessage: 'id wajib ada' })

    // 4. hanya boleh menghapus milik sendiri
    const target = await db.produk.findUnique({ where: { id: String(id) } })
    if (!target) throw createError({ statusCode: 404, statusMessage: 'Tidak ada' })
    if (target.pengelolaId !== pengguna.id) {
      throw createError({ statusCode: 403, statusMessage: 'Bukan milik Anda' })
    }

    await db.produk.delete({ where: { id: String(id) } })
    return { ok: true }
  }

  throw createError({ statusCode: 405, statusMessage: 'Metode tidak didukung' })
})`,
      explain: [
        'Pemeriksaan sesi berada di paling atas sehingga seluruh metode terlindungi tanpa risiko lupa pada satu cabang.',
        'Status 201 untuk pembuatan dan 405 untuk metode yang salah membuat klien bisa bereaksi berdasarkan makna yang tepat.',
        'Kepemilikan diperiksa sebelum penghapusan — pemeriksaan yang paling sering terlewat dan paling mahal akibatnya bila tidak ada.'
      ]
    },
    {
      type: 'text',
      html: '<h3>State UI: apa yang hidup di mana</h3><p>Proyek yang tumbuh cepat sering kehilangan kejelasan karena state tersebar tanpa keputusan. Empat kategori berikut mencakup hampir seluruh kebutuhan, dan menempatkannya pada tempat yang benar sejak awal menghemat banyak penataan ulang kemudian.</p><table><thead><tr><th>Jenis state</th><th>Tempat</th><th>Contoh</th></tr></thead><tbody><tr><td>Status yang bisa dibagikan lewat URL</td><td><code>route.query</code></td><td>Kata kunci, urutan, halaman</td></tr><tr><td>Data yang sama dipakai banyak komponen</td><td><code>useFetch</code> + deduplikasi</td><td>Daftar produk, isi sesi</td></tr><tr><td>Status sementara satu halaman</td><td><code>ref</code> lokal</td><td>Form sedang dikirim, dialog terbuka</td></tr><tr><td>Data lintas halaman yang kecil</td><td><code>useState</code> / Pinia</td><td>Tema, keranjang belanja</td></tr></tbody></table><p>Panduan sederhananya: <b>bila perubahan state mengubah URL, tulis di URL; bila state itu rahasia, jangan pernah simpan di klien</b>. Sebagian besar kebingungan pada tahap ini berasal dari state yang disimpan di <code>ref</code> padahal seharusnya menjadi bagian dari URL — akibatnya tombol mundur dan refresh tidak pernah bekerja sebagaimana diharapkan.</p>'
    },
    {
      type: 'example',
      title: 'Halaman katalog yang mengikat seluruh state ke URL',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/produk/index.vue -->
<script setup lang="ts">
const route = useRoute()
const router = useRouter()

// seluruh state tampilan hidup di URL
const q = computed(() => String(route.query.q || ''))
const urut = computed(() => String(route.query.urut || 'terbaru'))
const halaman = computed(() => Math.max(1, Number(route.query.halaman || 1)))

// data diambil ulang setiap kali salah satu berubah
const { data, pending, error } = await useFetch('/api/produk', {
  query: { q: q, urut: urut, halaman: halaman },
  watch: [q, urut, halaman],
})

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode || 500,
    statusMessage: 'Katalog tidak dapat dimuat',
    fatal: true,
  })
}

function perbarui(kunci: string, nilai: string) {
  const query = { ...route.query }
  if (nilai) query[kunci] = nilai
  else delete query[kunci]
  if (kunci !== 'halaman') delete query.halaman // pencarian baru kembali ke halaman 1
  router.replace({ path: route.path, query })
}

// judul halaman mengikuti isi, bukan tetap statis
useSeoMeta({
  title: q.value ? 'Cari: ' + q.value : 'Katalog Produk',
  description: 'Jelajahi seluruh produk kami dengan filter yang bisa dibagikan.',
  canonical: 'https://contoh.com/produk',
})
</script>

<template>
  <section>
    <input :value="q" placeholder="Cari produk…" @input="perbarui('q', $event.target.value)" />
    <select :value="urut" @change="perbarui('urut', $event.target.value)">
      <option value="terbaru">Terbaru</option>
      <option value="termurah">Termurah</option>
      <option value="termahal">Termahal</option>
    </select>

    <p v-if="pending">Memuat katalog…</p>
    <p v-else-if="error">Katalog sedang tidak tersedia.</p>
    <ul v-else>
      <li v-for="p in data" :key="p.id">
        <NuxtLink :to="'/produk/' + p.slug">{{ p.nama }}</NuxtLink>
        Rp{{ p.harga.toLocaleString('id-ID') }}
      </li>
    </ul>
  </section>
</template>`,
      explain: [
        'Seluruh state tampilan berada di URL sehingga tautan hasil pencarian bisa dibagikan dan tombol mundur bekerja sebagaimana diharapkan.',
        'Reset <code>halaman</code> ketika pencarian berubah mencegah pengguna terjebak di halaman 15 ketika mencari kata baru.',
        'Pemeriksaan error dengan <code>fatal</code> membuat kegagalan katalog tampil sebagai halaman error yang jujur, bukan daftar kosong yang membingungkan.'
      ]
    },
    {
      type: 'example',
      title: 'Autentikasi, proteksi, dan SEO dalam satu proyek',
      lang: 'typescript',
      output: false,
      code: `// middleware/auth.ts — melindungi seluruh area anggota
export default defineNuxtRouteMiddleware(async () => {
  try {
    await $fetch('/api/saya')
  } catch {
    return navigateTo({
      path: '/masuk',
      query: { lanjut: useRoute().fullPath },
    })
  }
})

// app/pages/dasbor/layout.vue — satu pemeriksaan untuk semua anak
<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'dasbor' })
</script>

<!-- nuxt.config.ts — kebijakan render per area -->
export default defineNuxtConfig({
  routeRules: {
    '/':          { prerender: true },
    '/tentang':   { prerender: true },
    '/produk':    { prerender: true },
    '/produk/**': { isr: 3600 },
    '/artikel/**': { isr: 3600 },
    '/dasbor/**': { ssr: false, cache: false },
    '/masuk':     { ssr: false },
  },
})`,
      explain: [
        'Middleware menempatkan pemeriksaan di titik tunggal sehingga halaman anggota baru otomatis ikut terproteksi selama berada di folder yang benar.',
        'Peta <code>routeRules</code> berfungsi sebagai kebijakan situs yang bisa ditinjau: publik diprarender, anggota tidak pernah disimpan.',
        'Halaman masuk memakai CSR agar tampilannya tidak bergantung pada status sesi saat render server, yang justru membingungkan ketika pengguna sudah masuk.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pengujian singkat yang layak ditulis untuk proyek ini</h3><p>Proyek akhir tidak membutuhkan cakupan penuh, tetapi membutuhkan pengujian pada titik-titik yang paling mahal bila rusak. Lima pengujian berikut menutup sebagian besar risiko nyata dengan waktu penulisan yang wajar.</p><table><thead><tr><th>Lapis</th><th>Pengujian</th><th>Yang dijaga</th></tr></thead><tbody><tr><td>Unit</td><td><code>validasiProduk</code> menolak harga negatif</td><td>Aturan bisnis tidak berubah</td></tr><tr><td>Unit</td><td><code>buatSlug</code> menangani karakter khusus</td><td>URL detail selalu valid</td></tr><tr><td>Komponen</td><td>KartuProduk menampilkan harga terformat</td><td>Pemformatan konsisten</td></tr><tr><td>End-to-end</td><td>Masuk → dasbor → buat produk</td><td>Alur anggota lengkap</td></tr><tr><td>End-to-end</td><td>Pengunjung tanpa sesi dialihkan dari dasbor</td><td>Proteksi rute tetap bekerja</td></tr></tbody></table><p>Prinsip yang dipakai: <b>uji apa yang paling sering rusak dan paling mahal ditemukan terlambat</b>. Aturan bisnis dan proteksi rute masuk kategori itu; tata letak dekoratif tidak.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: menelusuri proyek dari beranda sampai deploy',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang=\"id\">
<head>
<meta charset=\"UTF-8\">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .steps { display: flex; flex-direction: column; gap: 6px; }
  .step { border: 1px solid #e2e8f0; border-radius: 7px; background: #fff; overflow: hidden; }
  .step .hd { display: flex; justify-content: space-between; gap: 8px; padding: 7px 10px; cursor: pointer; font-size: 12.5px; font-weight: 700; color: #334155; }
  .step .hd span.n { color: #94a3b8; font-family: ui-monospace, monospace; }
  .step .bd { display: none; padding: 0 10px 9px; font-size: 12.5px; color: #475569; line-height: 1.6; }
  .step.open .bd { display: block; }
  .step.open { border-color: #2563eb; }
  .step .bd code { background: #f1f5f9; padding: 1px 4px; border-radius: 3px; font-size: 11.5px; }
  .tick { color: #16a34a; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Buka tiap tahap untuk melihat apa yang dikerjakan dan apa hasilnya</h3>
<div class=\"steps\" id=\"steps\"></div>
<div class=\"foot\" id=\"foot\">Sudah dibuka: <b>0 dari 8 tahap</b> — urutkan dari perancangan sampai rilis.</div>
<script>
  var tahap = [
    { t: 'Perancangan fitur & peta rute',
      d: 'Tentukan area publik dan anggota, susun daftar halaman dari struktur <code>app/pages/</code>, lalu tetapkan mode render tiap area.' },
    { t: 'Kerangka: layouts & routing',
      d: 'Buat <code>default.vue</code>, <code>kosong.vue</code>, dan <code>dasbor.vue</code>; pasang <code>&lt;NuxtPage/&gt;</code> pada induk rute.' },
    { t: 'Server routes & data',
      d: 'Tulis endpoint daftar, detail, dan CRUD terproteksi dengan bentuk balasan serta status yang konsisten.' },
    { t: 'Fetch & state UI',
      d: 'Hubungkan halaman ke endpoint; ikat filter ke <code>route.query</code> agar bisa dibagikan dan bertahan saat refresh.' },
    { t: 'Autentikasi cookie + middleware',
      d: 'Endpoint masuk/keluar, cookie <code>httpOnly</code>, fungsi <code>dariSesi</code>, lalu <code>middleware/auth</code> pada folder dasbor.' },
    { t: 'SEO per halaman',
      d: '<code>useSeoMeta</code> dengan data dinamis, canonical, kartu Open Graph, dan template judul pada <code>app.head</code>.' },
    { t: 'Prerender halaman publik',
      d: 'Atur <code>routeRules</code> dan <code>nitro.prerender</code>; sertakan sitemap, robots, dan halaman 404 yang benar statusnya.' },
    { t: 'Pengujian & deploy',
      d: 'Unit untuk aturan bisnis, e2e untuk alur masuk, lalu build, isi variabel lingkungan, dan rilis dengan rencana mundur.' }
  ];
  var seen = {};

  function render() {
    var html = '';
    for (var i = 0; i < tahap.length; i++) {
      var open = seen[i] ? ' open' : '';
      html += '<div class=\"step' + open + '\" data-i=\"' + i + '\">' +
              '<div class=\"hd\"><span>' + (seen[i] ? '<span class=\"tick\">✓</span> ' : '') +
              tahap[i].t + '</span><span class=\"n\">' + (i + 1) + '/' + tahap.length + '</span></div>' +
              '<div class=\"bd\">' + tahap[i].d + '</div></div>';
    }
    document.getElementById('steps').innerHTML = html;
    document.querySelectorAll('.step .hd').forEach(function (el) {
      el.onclick = function () {
        var i = +this.parentNode.getAttribute('data-i');
        seen[i] = true;
        render();
      };
    });
    var n = Object.keys(seen).length;
    document.getElementById('foot').innerHTML =
      'Sudah dibuka: <b>' + n + ' dari ' + tahap.length + ' tahap</b> — urutkan dari perancangan sampai rilis.';
  }

  render();
</script>
</body>
</html>`,
      hint: 'Buka kedelapan tahap secara berurutan — perhatikan bagaimana tiap tahap bergantung pada tahap sebelumnya dan mana yang bisa dikerjakan paralel.'
    },
    {
      type: 'tip',
      title: 'Menjaga proyek tetap ringkas selama pengembangan',
      text: '<p>Tekanan terbesar pada proyek akhir adalah menambah fitur lebih cepat daripada menata kembali. Tiga kebiasaan menjaga hutang teknis tetap terkendali: <b>selesaikan satu alur sepenuhnya</b> — termasuk keadaan gagalnya — sebelum memulai alur berikutnya; <b>tulis bentuk balasan di awal</b> agar seluruh endpoint mengikuti pola yang sama; dan <b>perbarui <code>routeRules</code></b> setiap kali halaman baru ditambahkan, supaya kebijakan render tidak pernah tertinggal.</p><p>Bila waktu tersisa terbatas, kurangi cakupan fitur, bukan kualitasnya. Katalog dengan tiga halaman yang tuntas — termasuk proteksi, SEO, dan pengujian — lebih bernilai daripada dua puluh halaman yang setengah jadi dan tidak bisa dirilis dengan tenang.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kekeliruan pada penyusunan proyek akhir',
      text: '<ul><li><b>Menunda autentikasi ke akhir.</b> Autentikasi menyentuh hampir seluruh lapisan — middleware, server route, layout, dan fetch. Memasangnya di menit-menit terakhir berarti membongkar pekerjaan yang sudah selesai.</li><li><b>State tampilan yang tidak hidup di URL.</b> Filter yang hanya tersimpan di <code>ref</code> membuat tombol mundur, refresh, dan berbagi tautan tidak berfungsi — tiga hal yang paling cepat dinilai pengguna.</li><li><b>Satu mode render untuk seluruh proyek.</b> Memaksa halaman anggota ikut diprarender atau mematikan SSR untuk katalog mengorbankan salah satu pihak tanpa keuntungan yang setara.</li><li><b>Tanpa rencana mundur saat rilis.</b> Rilis pertama hampir selalu menemukan sesuatu; tanpa versi sebelumnya yang bisa dipulihkan, perbaikan dilakukan dalam tekanan waktu.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Capstone', 'Proyek akhir yang menggabungkan seluruh materi sebuah kurikulum menjadi satu aplikasi utuh.'],
        ['Peta rute', 'Daftar URL yang dihasilkan oleh struktur <code>app/pages/</code>, dipakai sebagai acuan sebelum kode ditulis.'],
        ['Kebijakan render', 'Pengaturan <code>routeRules</code> yang menyatakan prerender, ISR, atau CSR per area situs.'],
        ['Satu sumber kebenaran', 'Prinsip bahwa setiap data hanya disimpan di satu tempat sehingga tidak ada dua nilai yang bisa berbeda.'],
        ['State berbasis URL', 'Penyimpanan status tampilan pada query string agar bisa dibagikan dan selaras dengan tombol mundur.'],
        ['Kontrak endpoint', 'Kesepakatan bentuk balasan dan status kode yang diikuti seluruh server route tanpa kecuali.'],
        ['Proteksi berlapis', 'Pemeriksaan sesi di middleware untuk pengalaman dan di server route untuk kebenaran.'],
        ['Checklist rilis', 'Daftar pemeriksaan yang dilalui sebelum aplikasi dibuka, termasuk env, rahasia, status error, dan rencana mundur.'],
        ['Rencana mundur', 'Kesiapan untuk mengembalikan versi sebelumnya dengan cepat ketika rilis baru bermasalah.'],
        ['Hutang teknis', 'Biaya tambahan yang menumpuk karena pekerjaan tata ulang ditunda demi kecepatan menambah fitur.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Susun peta rute dan struktur folder untuk katalog, lalu buktikan setiap halaman pada daftar rute tanpa menulis satu baris komponen pun.</li><li>Bangun dua endpoint publik dan satu endpoint terproteksi; verifikasi status 401, 400, dan 404 dengan permintaan yang sengaja salah.</li><li>Hubungkan halaman katalog ke endpoint dengan seluruh filter di query, lalu salin URL hasil pencarian ke tab baru dan pastikan tampilannya identik.</li><li>Terapkan middleware pada folder dasbor dan uji dua kondisi: belum masuk dan sudah masuk.</li><li>Isi meta per halaman, aktifkan prerender untuk area publik, dan periksa sumber halaman hasil generate.</li><li>Tulis dua pengujian unit untuk aturan bisnis dan satu pengujian Playwright untuk alur masuk.</li><li>Build, isi variabel lingkungan, jalankan hasil build secara lokal, lalu rilis ke platform pilihan dengan rencana mundur yang jelas.</li><li><b>Checkpoint:</b> kamu bisa menyusun proyek lengkap dari perancangan sampai rilis, menghubungkan seluruh lapisan Nuxt dengan keputusan yang tepat, serta menjelaskan alasan di balik tiap pilihan tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Pisahkan proyek menjadi <b>area publik</b> yang cepat dan terindeks dengan <b>area anggota</b> yang aman dan tidak pernah disimpan; pemisahan ini menentukan seluruh keputusan berikutnya.',
    'Satu kontrak endpoint — <b>berhasil mengembalikan data, gagal melempar <code>createError</code></b> — membuat seluruh pemanggil menulis penanganan yang sama.',
    'State tampilan yang menentukan apa yang dilihat hidup di <b>URL</b>, data yang dipakai bersama lewat <b><code>useFetch</code></b>, dan rahasia tidak pernah menyentuh klien.',
    'Rilis ditutup dengan <b>checklist</b>: build bersih, env lengkap, tanpa rahasia di artefak, status error benar, pengujian inti lulus, dan rencana mundur tersedia.'
  ]
});
