/* ============================================================
   Pelajaran Nuxt — 12: Data Fetching: useFetch & useAsyncData
   (Roadmap Level 4 — bab Data Fetching & State)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'data-fetching',
  title: 'Data Fetching: useFetch & useAsyncData',
  chapter: 'Data Fetching & State',
  duration: '22 menit',
  intro: [
    'Membaca data adalah pekerjaan paling sering di dalam sebuah halaman Nuxt, dan Nuxt menyediakan tiga cara untuk melakukannya. <b><code>$fetch</code> adalah fungsi jaringan biasa yang berjalan di server maupun browser; <code>useFetch</code> adalah komposabel yang mengeksekusi request yang sama hanya sekali pada universal rendering; <code>useAsyncData</code> adalah komposabel inti yang membungkus fungsi apa pun sebagai handler dengan kendali penuh.</b> Pilihan di antara ketiganya menentukan apakah HTML pertama sudah berisi data, apakah terjadi request ganda saat hidrasi, dan seberapa banyak kode status yang harus ditulis sendiri.',
    'Masalah yang diselesaikan kedua komposabel itu berakar pada cara kerja universal rendering: komponen yang sama dijalankan di server untuk membangun HTML, lalu dijalankan sekali lagi di browser ketika halaman dihidrasi. Bila request dibuat dengan <code>$fetch</code> langsung di badan setup, permintaan itu terjadi dua kali dan hasil server tidak pernah sampai ke browser. <b>useFetch dan useAsyncData menyimpan hasil request ke payload, sehingga saat hidrasi cukup membacanya tanpa menghubungi API sekali lagi.</b>',
    'Pelajaran ini menelusuri seluruh isi kotak peralatannya: tabel perbandingan ketiga jalur, opsi <code>key</code>, <code>watch</code>, <code>immediate</code>, <code>lazy</code>, <code>server</code>, <code>pick</code>, <code>default</code>, <code>transform</code>, dan <code>getCachedData</code>, status <code>pending</code>/<code>error</code>/<code>refresh</code>, polling berkala, penanganan error, sampai dua catatan khusus: pemakaian useFetch dari server route dengan path relatif dan useAsyncData dengan kunci berupa computed.'
  ],
  objectives: [
    'Membedakan cara kerja <code>$fetch</code>, <code>useFetch</code>, dan <code>useAsyncData</code> beserta situasi di mana masing-masing paling tepat dipakai',
    'Memakai opsi <code>key</code>, <code>watch</code>, <code>immediate</code>, <code>lazy</code>, <code>server</code>, <code>pick</code>, <code>default</code>, <code>transform</code>, dan <code>getCachedData</code> secara sadar, bukan sekadar menyalin',
    'Menangani status <code>pending</code>, <code>error</code>, dan <code>refresh</code> termasuk polling berkala yang bersih saat komponen dilepas',
    'Menjelaskan penyebab tidak adanya request ganda saat hidrasi dan menentukan kapan <code>$fetch</code> biasa di dalam <code>onMounted</code> masih dibolehkan'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Tiga jalur mengambil data</h3><p>Semua permintaan jaringan di Nuxt pada akhirnya dijalankan pustaka <code>$fetch</code> (alias ofetch) yang sudah terpasang sebagai auto-import. Yang membedakan ketiga jalur adalah apa yang terjadi <i>sesudah</i> request selesai: apakah hasilnya ikut dikirim sebagai payload, apakah request kedua dicegah, dan siapa yang bertanggung jawab atas status menunggu.</p><table><thead><tr><th>Aspek</th><th><code>$fetch</code></th><th><code>useFetch</code></th><th><code>useAsyncData</code></th></tr></thead><tbody><tr><td><b>Bentuk</b></td><td>Fungsi async biasa</td><td>Komposabel di <code>&lt;script setup&gt;</code></td><td>Komposabel di <code>&lt;script setup&gt;</code></td></tr><tr><td><b>Hasil saat SSR</b></td><td>Tidak ikut payload</td><td>Ikut payload</td><td>Ikut payload</td></tr><tr><td><b>Request saat hidrasi</b></td><td>Bisa terjadi dua kali</td><td>Dicegah otomatis</td><td>Dicegah otomatis</td></tr><tr><td><b>Sumber data</b></td><td>URL apa pun</td><td>URL sebagai handler</td><td>Fungsi handler buatan sendiri</td></tr><tr><td><b>Reaktivitas</b></td><td>Diurus manual</td><td>Argumen reaktif diawasi</td><td>Opsi <code>watch</code> atau kunci computed</td></tr><tr><td><b>Status</b></td><td>Ditulis sendiri</td><td><code>data</code>, <code>pending</code>, <code>error</code>, <code>refresh</code></td><td>Sama, plus <code>status</code> dan <code>clear</code></td></tr><tr><td><b>Paling tepat untuk</b></td><td>Aksi setelah klik, panggilan tunggal</td><td>Membaca data yang tampil di halaman</td><td>Gabung banyak request, query layer pihak ketiga</td></tr></tbody></table><p>Aturan pemilihan yang paling sering tepat: <b>data yang tampil pada muatan pertama memakai useFetch, kebutuhan yang tidak terjangkau oleh URL biasa memakai useAsyncData, dan $fetch disisakan untuk aksi yang dipicu pengguna.</b> Ketiganya boleh berdampingan dalam satu proyek, bahkan dalam satu halaman.</p>'
    },
    {
      type: 'example',
      title: '$fetch: kuat untuk aksi, tetapi tidak punya ingatan',
      lang: 'javascript',
      output: false,
      code: `// app/composables/useCheckout.ts — $fetch berdiri sendiri tanpa payload
// auto-import: tidak perlu import apa pun, termasuk ref dan $fetch

export function useCheckout() {
  const status = ref('siap')
  const pesan = ref('')
  // tempat paling tepat: aksi yang dipicu pengguna
  async function bayar(keranjang) {
    status.value = 'memproses'
    try {
      const hasil = await $fetch('/api/pembayaran', {
        method: 'POST',
        body: { items: keranjang, metode: 'qris' }
      })
      pesan.value = 'Pembayaran ' + hasil.ref + ' diterima'
      return hasil
    } catch (err) {
      // err.data membawa JSON yang dikirim server route lewat createError
      pesan.value = (err.data && err.data.message) || 'Pembayaran gagal'
      return null
    } finally {
      status.value = 'siap'
    }
  }

  // masih sah bila datanya memang hanya ada di browser
  async function bacaRiwayat() {
    if (!import.meta.client) return null
    try {
      return await $fetch('/api/riwayat', {
        headers: { 'x-perangkat': localStorage.getItem('perangkat') || '' }
      })
    } catch {
      return null
    }
  }

  // jangan: await $fetch di badan setup halaman — hasilnya tidak ikut payload,
  // server hanya menunggu request yang tidak mengisi HTML sama sekali
  return { status, pesan, bayar, bacaRiwayat }
}`,
      explain: [
        'Opsi <code>method</code> dan <code>body</code> sama seperti fetch biasa; yang ditambahkan ofetch adalah serialisasi JSON otomatis, lemparan exception untuk status gagal, serta hasil yang tidak perlu dipanggil <code>json()</code> lagi.',
        'Blok kedua dibungkus <code>import.meta.client</code> supaya niatnya terbaca: hanya browser yang memiliki <code>localStorage</code>, dan penjaga itu mencegah potongan kode diminta saat render di server.',
        'Blok terakhir adalah jebakan paling umum — request memang selesai, tetapi hasilnya tidak pernah masuk payload sehingga HTML tetap kosong dan waktu tunggu server terbuang percuma.'
      ]
    },
    {
      type: 'text',
      html: `<h3>useFetch: satu panggilan, dua lingkungan, nol request ganda</h3><p><code>useFetch</code> adalah pembungkus <code>useAsyncData</code> yang handler-nya sudah ditentukan untuk sebuah URL. Ia dirancang dipanggil di dalam <code>&lt;script setup&gt;</code>: saat render server ia menarik data lebih dulu lalu menyimpannya ke payload di bawah kunci tertentu; saat HTML tiba di browser, kode yang sama berjalan lagi ketika hidrasi, tetapi Nuxt menemukan payload itu dan tidak mengirim request kedua. Bila komponen lain memakai kunci yang sama, ia ikut membaca data yang sama tanpa request baru.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 300" width="760" role="img" aria-label="Diagram useFetch: pengunjung meminta halaman, Nitro menjalankan useFetch sekali di server, hasilnya masuk payload HTML, lalu hidrasi membaca payload tanpa request tambahan; memakai $fetch polos menyebabkan request kedua saat hidrasi">
        <text x="380" y="28" class="u-title" text-anchor="middle">useFetch: request sekali, hasil dibawa lewat payload</text>
        <rect x="20" y="56" width="150" height="84" rx="8" class="u-hl"/>
        <text x="95" y="86" class="u-title" text-anchor="middle">Pengunjung</text>
        <text x="95" y="112" class="u-lbl" text-anchor="middle">GET /produk</text>
        <text x="95" y="132" class="u-lbl" text-anchor="middle">browser / crawler</text>
        <line x1="176" y1="98" x2="194" y2="98" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="200" y="56" width="186" height="84" rx="8" class="u-box"/>
        <text x="293" y="86" class="u-title" text-anchor="middle">Nitro (SSR)</text>
        <text x="293" y="112" class="u-lbl" text-anchor="middle">useFetch('/api/produk')</text>
        <text x="293" y="132" class="u-lbl" text-anchor="middle">1 request, kunci produk</text>
        <line x1="392" y1="98" x2="410" y2="98" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="416" y="56" width="160" height="84" rx="8" class="u-box"/>
        <text x="496" y="86" class="u-title" text-anchor="middle">HTML + payload</text>
        <text x="496" y="112" class="u-lbl" text-anchor="middle">teks sudah terlihat</text>
        <text x="496" y="132" class="u-lbl" text-anchor="middle">data ikut terkirim</text>
        <line x1="582" y1="98" x2="600" y2="98" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="606" y="56" width="134" height="84" rx="8" class="u-hl"/>
        <text x="673" y="86" class="u-title" text-anchor="middle">Hidrasi</text>
        <text x="673" y="112" class="u-lbl" text-anchor="middle">baca payload</text>
        <text x="673" y="132" class="u-lbl" text-anchor="middle">0 request baru</text>
        <path d="M 293 146 L 293 176" class="u-dash" marker-end="url(#u-arrow)"/>
        <rect x="120" y="184" width="300" height="64" rx="8" class="u-box"/>
        <text x="270" y="210" class="u-title" text-anchor="middle">Bila memakai $fetch polos</text>
        <text x="270" y="234" class="u-lbl" text-anchor="middle">request kedua terjadi saat hidrasi</text>
        <rect x="446" y="184" width="294" height="64" rx="8" class="u-box"/>
        <text x="593" y="210" class="u-title" text-anchor="middle">Konsekuensinya</text>
        <text x="593" y="234" class="u-lbl" text-anchor="middle">HTML awal kosong, waktu terbuang</text>
        <text x="380" y="274" class="u-lbl" text-anchor="middle">payload disimpan per kunci sehingga komponen lain dapat memakai data yang sama tanpa request baru</text>
        <text x="380" y="294" class="u-lbl" text-anchor="middle">kunci bawaan dibangun dari URL, opsi, dan lokasi pemanggilan — beri key eksplisit bila ingin berbagi</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 12.1</b> — Hasil request disimpan ke payload saat render server, lalu dibaca kembali saat hidrasi sehingga tidak ada request ganda.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Halaman yang menampilkan data beserta statusnya',
      lang: 'vue',
      output: false,
      code: `<!-- app/pages/produk/index.vue -->
<script setup lang="ts">
// kunci eksplisit: dua komponen dengan kunci sama berbagi satu data
const q = ref('')

const { data, pending, error, status, refresh } = await useFetch('/api/produk', {
  key: 'daftar-produk',
  // seluruh opsi boleh berupa ref atau computed, lalu diawasi Nuxt
  query: computed(() => ({ q: q.value })),
  pick: ['id', 'nama', 'harga'],
  default: () => []
})

function cobaLagi() {
  error.value = null
  refresh()
}
</script>

<template>
  <main>
    <input v-model="q" placeholder="Cari produk" />
    <p v-if="status === 'pending'">Memuat produk...</p>
    <p v-else-if="error" role="alert">
      Gagal memuat: {{ error.message }}
      <button @click="cobaLagi">Coba lagi</button>
    </p>
    <ul v-else>
      <li v-for="p in data" :key="p.id">{{ p.nama }} — Rp{{ p.harga }}</li>
    </ul>
  </main>
</template>`,
      explain: [
        'Opsi <code>query</code> berupa <code>computed</code> membuat Nuxt mengawasinya: setiap huruf yang diketik mengubah nilai kueri, request dijalankan ulang dengan nilai baru, dan URL dihitung ulang — bukan string beku dari panggilan pertama.',
        '<code>pending</code> dan <code>error</code> adalah ref yang diisi Nuxt, sehingga komponen tidak menulis state loading manual; gantinya, komponen tetap wajib menampilkan keadaan itu di template.',
        '<code>pick</code> memperkecil payload yang dikirim dari server ke browser, sedangkan <code>default</code> mencegah <code>data</code> berupa <code>undefined</code> pada render pertama sehingga <code>v-for</code> tidak membutuhkan pengaman tambahan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>useAsyncData: kunci, handler, dan kendali penuh</h3><p><code>useAsyncData</code> adalah inti dari keduanya — pada dasarnya <code>useFetch</code> hanyalah <code>useAsyncData</code> yang handler-nya sudah ditentukan untuk sebuah URL. Bentuk pemanggilannya: kunci unik, fungsi handler pengembal hasil, lalu objek opsi yang sama seperti useFetch. Pakailah ketika URL saja tidak menggambarkan pekerjaannya: menggabungkan beberapa request dengan <code>Promise.all</code>, memakai query layer milik CMS atau pihak ketiga, atau mengolah hasil justru di dalam handler.</p><p>Dua hal khas yang perlu diingat. <b>Pertama, handler harus bebas efek samping</b> dan mengembalikan nilai yang bukan <code>undefined</code> atau <code>null</code> — bila tidak, data dianggap gagal dan request diulang di klien. <b>Kedua, kunci boleh berupa computed</b>: saat kunci bergantung pada nilai reaktif seperti id di address bar, tulis <code>computed(() => "user-" + route.params.id)</code> sebagai argumen pertama; Nuxt mengawasi kunci itu, menjalankan ulang request saat nilainya berubah, dan membersihkan data lama bila sudah tidak dipakai komponen mana pun. Kunci otomatis yang dibangun dari lokasi pemanggilan memang ada, tetapi beri kunci sendiri agar mudah dibagikan lewat <code>useNuxtData</code> dan diperbarui lewat <code>refreshNuxtData</code>.</p>'
    },
    {
      type: 'example',
      title: 'Handler gabungan dengan kunci computed',
      lang: 'typescript',
      output: false,
      code: `// app/pages/beranda.vue — bagian <script setup>
const route = useRoute()
const q = computed(() => String(route.query.q || ''))

const { data, status, error, refresh } = await useAsyncData(
  // kunci computed: berganti saat pencarian berubah, request ikut dijalankan ulang
  computed(() => 'hasil-' + q.value),
  // handler bebas: boleh menggabungkan banyak request sekaligus
  async (_nuxtApp, { signal }) => {
    const [promo, produk] = await Promise.all([
      $fetch('/api/promo', { signal }),
      $fetch('/api/produk', { query: { q: q.value }, signal })
    ])
    return { promo, produk }
  },
  {
    server: true,   // juga dijalankan saat render server
    immediate: true, // langsung jalan, bukan menunggu execute()
    default: () => ({ promo: null, produk: [] }),
    transform: (hasil) => ({
      promo: hasil.promo,
      produk: hasil.produk.map((p) => ({
        id: p.id,
        nama: p.nama,
        ringkas: p.deskripsi.slice(0, 60)
      }))
    })
  }
)
</script>

<template>
  <p v-if="status === 'pending'">Menghitung hasil...</p>
  <p v-else-if="error" role="alert">{{ error.message }}</p>
  <ul v-else>
    <li v-for="p in data.produk" :key="p.id">{{ p.nama }} — {{ p.ringkas }}</li>
  </ul>
  <button @click="refresh()">Muat ulang</button>
</template>`,
      explain: [
        'Kunci berbentuk <code>computed</code> membuat Nuxt mengawasi nilainya: berganti satu huruf pada query, kunci berubah, data lama dibuang, lalu handler dijalankan kembali — cara paling bersih menangani parameter dinamis.',
        'Handler menerima <code>signal</code> dari Nuxt; meneruskannya ke <code>$fetch</code> berarti request lama otomatis dibatalkan ketika kunci berganti atau saat refresh dipanggil berulang kali.',
        '<code>default</code> mengisi <code>data</code> sebelum hasil siap sehingga template tidak menabrak <code>undefined</code>, sedangkan <code>transform</code> memangkas field sebelum masuk payload — kombinasi inilah yang menjaga HTML yang dikirim ke browser tetap ringan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Katalog opsi: sembilan sakelar yang perlu dipahami</h3><p>Seluruh opsi berikut berlaku sama untuk <code>useFetch</code> dan <code>useAsyncData</code>, dan semuanya boleh diberi nilai statis, ref, maupun computed. Nilai bawaan dipilih agar perilaku aman untuk SEO; kita hanya mengubahnya ketika memang ada alasan.</p><table><thead><tr><th>Opsi</th><th>Bawaan</th><th>Fungsi</th><th>Kapan dipakai</th></tr></thead><tbody><tr><td><code>key</code></td><td>otomatis dari URL</td><td>Kunci identitas data di payload</td><td>Berbagi data antar komponen atau memperbarui lewat <code>refreshNuxtData</code></td></tr><tr><td><code>watch</code></td><td>tidak ada</td><td>Daftar sumber yang dipantau</td><td>Menjalankan ulang ketika <code>page</code>, <code>id</code>, atau ref lain berubah</td></tr><tr><td><code>immediate</code></td><td><code>true</code></td><td>Langsung eksekusi saat komponen dipasang</td><td><code>false</code> bila menunggu aksi pengguna, lalu panggil <code>execute()</code></td></tr><tr><td><code>lazy</code></td><td><code>false</code></td><td>Navigasi tidak menunggu data</td><td>Halaman dengan data sekunder agar perpindahan terasa instan</td></tr><tr><td><code>server</code></td><td><code>true</code></td><td>Ikut dijalankan saat render server</td><td><code>false</code> untuk data yang hanya ada di browser; catatan: datanya baru terisi setelah hidrasi</td></tr><tr><td><code>pick</code></td><td>tidak ada</td><td>Ambil hanya field tertentu dari hasil</td><td>Memperkecil payload ketika API mengirim lebih banyak dari yang ditampilkan</td></tr><tr><td><code>default</code></td><td>tidak ada</td><td>Nilai awal <code>data</code> sebelum hasil siap</td><td>Menghindari <code>undefined</code> saat <code>lazy</code> atau <code>immediate: false</code></td></tr><tr><td><code>transform</code></td><td>tidak ada</td><td>Ubah bentuk hasil setelah request</td><td>Memformat tanggal, memangkas field, atau menyusun ulang struktur</td></tr><tr><td><code>getCachedData</code></td><td>baca payload lalu cache statis</td><td>Menentukan sumber data tanpa request</td><td>Memakai hasil route rules <code>swr</code>/<code>isr</code> atau memaksa data selalu segar</td></tr></tbody></table><p>Dua opsi pelengkap yang layak diketahui: <code>deep</code> menentukan apakah <code>data</code> menjadi ref dalam (default <code>false</code> demi performa), dan <code>dedupe</code> menentukan perilaku ketika ada beberapa request bersamaan, dengan pilihan <code>cancel</code> (bawaan, yang terakhir menang) atau <code>defer</code> (yang pertama menang).</p>'
    },
    {
      type: 'example',
      title: 'Lazy, getCachedData, dan polling yang rapi',
      lang: 'vue',
      output: false,
      code: `<!-- app/pages/monitoring.vue -->
<script setup lang="ts">
const { data, pending, error, refresh } = await useFetch('/api/status', {
  key: 'monitoring-status',
  lazy: true, // navigasi tidak ditahan menunggu data
  default: () => ({ aktif: 0, antre: 0 }),
  // tentukan sendiri kapan cache dipakai; kembalikan undefined agar selalu segar
  getCachedData: (key, nuxtApp) => {
    if (nuxtApp.isHydrating) return nuxtApp.payload.data[key]
    return undefined
  }
})

// polling: ambil ulang tiap 15 detik selama halaman terbuka
let jadwal = 0
onMounted(() => {
  jadwal = window.setInterval(() => { refresh() }, 15000)
})
onUnmounted(() => { window.clearInterval(jadwal) })
</script>

<template>
  <section>
    <p v-if="pending">Memeriksa status...</p>
    <p v-else-if="error" role="alert">Status tidak tersedia: {{ error.message }}</p>
    <template v-else>
      <b>{{ data.aktif }}</b> pengguna aktif, {{ data.antre }} menunggu
      <button @click="refresh()">Perbarui sekarang</button>
    </template>
  </section>
</template>`,
      explain: [
        '<code>lazy: true</code> membuat navigasi tidak menunggu data; konsekuensinya komponen harus menampilkan keadaan <code>pending</code> sendiri, dan <code>await</code> di sana tidak lagi menahan perpindahan halaman.',
        '<code>getCachedData</code> adalah titik keputusan tanpa request: saat hidrasi ia membaca payload, setelah itu kita bebas memakai cache statis dari route rules atau mengembalikan <code>undefined</code> agar data selalu diambil segar.',
        'Polling wajib dibersihkan di <code>onUnmounted</code> — tanpa <code>clearInterval</code>, tab yang ditinggalkan akan terus memanggil endpoint yang sudah tidak relevan dan membuang kuota pengguna.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: membandingkan ketiga jalur dari sisi jumlah request',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .jalur { display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
  .jalur button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 7px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  .jalur button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  #run { background: #0f172a; border-color: #0f172a; color: #fff; }
  .note { font-size: 12.5px; color: #475569; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; margin: 0 0 8px; min-height: 34px; }
  .stat { display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
  .chip { font-size: 11.5px; font-weight: 700; padding: 4px 10px; border-radius: 9999px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
  .chip.bad { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
  .chip.good { background: #f0fdf4; color: #15803d; border-color: #bbf7d0; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 8px; padding: 10px; min-height: 140px; font-family: ui-monospace, monospace; font-size: 12px; white-space: pre-wrap; }
  .log .s { color: #38bdf8; } .log .c { color: #facc15; }
  .log .b { color: #f87171; font-weight: 700; } .log .g { color: #4ade80; font-weight: 700; }
  .foot { margin-top: 8px; font-size: 12.5px; background: #111827; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih jalur lalu tekan Muat Halaman</h3>
<div class="jalur"><button data-j="fetch" class="on">$fetch polos</button> <button data-j="usefetch">useFetch</button> <button data-j="async">useAsyncData</button> <button id="run">Muat Halaman</button></div>
<p class="note" id="note">$fetch polos: request berjalan di server, lalu diulang di browser karena hasilnya tidak ikut payload.</p>
<div class="stat"><span class="chip" id="s1">request server: -</span> <span class="chip" id="s2">request browser: -</span> <span class="chip" id="s3">payload: -</span></div>
<div class="log" id="log">Log akan muncul di sini, urut dari render server sampai hidrasi selesai.</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 3 jalur</b> — jalankan ketiganya lalu bandingkan jumlah request.</div>
<script>
  var jalur = 'fetch';
  var sibuk = false;
  var sudah = {};

  var DATA = {
    fetch: {
      note: '$fetch polos: request berjalan di server, lalu diulang di browser karena hasilnya tidak ikut payload.',
      server: 1, browser: 1, payload: 'tidak ada',
      akhir: 'Total 2 request · HTML awal tanpa daftar',
      kelas: 'bad',
      langkah: [
        ['s', '[server] halaman mulai dirender'],
        ['s', '[server] $fetch("/api/produk") dikirim — request 1'],
        ['s', '[server] HTML jadi, data TIDAK ikut payload'],
        ['c', '[browser] hidrasi berjalan, daftar masih kosong'],
        ['b', '[browser] $fetch("/api/produk") dikirim lagi — request 2'],
        ['b', '[browser] daftar baru muncul, terasa ada kilatan kosong']
      ]
    },
    usefetch: {
      note: 'useFetch: request dijalankan di server, hasilnya masuk payload, hidrasi cukup membacanya.',
      server: 1, browser: 0, payload: 'ada',
      akhir: 'Total 1 request · HTML awal sudah berisi daftar',
      kelas: 'good',
      langkah: [
        ['s', '[server] halaman mulai dirender'],
        ['s', '[server] useFetch("/api/produk") dikirim — request 1'],
        ['s', '[server] hasil disimpan ke payload dengan kunci daftar-produk'],
        ['s', '[server] HTML lengkap berisi daftar produk'],
        ['g', '[browser] hidrasi membaca payload, 0 request tambahan'],
        ['g', '[browser] tombol dan pencarian langsung aktif']
      ]
    },
    async: {
      note: 'useAsyncData: sama pintarnya dengan useFetch, tetapi handler-nya ditulis sendiri dan bisa menggabungkan banyak request.',
      server: 1, browser: 0, payload: 'ada',
      akhir: 'Total 1 request (gabungan) · payload berisi hasil olahan',
      kelas: 'good',
      langkah: [
        ['s', '[server] halaman mulai dirender'],
        ['s', '[server] handler useAsyncData dijalankan di server'],
        ['s', '[server] Promise.all: promo + produk — 1 request logis'],
        ['s', '[server] hasil transform disimpan ke payload'],
        ['g', '[browser] hidrasi membaca payload kunci yang sama'],
        ['g', '[browser] 0 request tambahan, data langsung siap']
      ]
    }
  };

  function setJalur(j) {
    if (sibuk) return;
    jalur = j;
    var tombol = document.querySelectorAll('.jalur button[data-j]');
    for (var i = 0; i < tombol.length; i++) {
      tombol[i].className = tombol[i].getAttribute('data-j') === j ? 'on' : '';
    }
    document.getElementById('note').textContent = DATA[j].note;
    document.getElementById('s1').textContent = 'request server: -';
    document.getElementById('s2').textContent = 'request browser: -';
    document.getElementById('s3').textContent = 'payload: -';
    document.getElementById('s1').className = 'chip';
    document.getElementById('s2').className = 'chip';
    document.getElementById('s3').className = 'chip';
  }

  var tombol = document.querySelectorAll('.jalur button[data-j]');
  for (var i = 0; i < tombol.length; i++) {
    tombol[i].onclick = function () { setJalur(this.getAttribute('data-j')); };
  }

  document.getElementById('run').onclick = function () {
    if (sibuk) return;
    sibuk = true;
    var cfg = DATA[jalur];
    var log = document.getElementById('log');
    var langkah = cfg.langkah;
    log.innerHTML = '';
    document.getElementById('s1').textContent = 'request server: menghitung';
    document.getElementById('s2').textContent = 'request browser: menghitung';
    document.getElementById('s3').textContent = 'payload: menghitung';

    var n = 0;
    var timer = setInterval(function () {
      var baris = langkah[n];
      log.innerHTML += '<span class="' + baris[0] + '">' + baris[1] + '</span>\\n';
      n++;
      if (n >= langkah.length) {
        clearInterval(timer);
        document.getElementById('s1').textContent = 'request server: ' + cfg.server;
        document.getElementById('s2').textContent = 'request browser: ' + cfg.browser;
        document.getElementById('s3').textContent = 'payload: ' + cfg.payload;
        if (cfg.browser > 0) {
          document.getElementById('s2').className = 'chip bad';
          document.getElementById('s3').className = 'chip bad';
        } else {
          document.getElementById('s2').className = 'chip good';
          document.getElementById('s3').className = 'chip good';
        }
        log.innerHTML += '<span class="g">[' + cfg.akhir + ']</span>\\n';
        sudah[jalur] = true;
        var total = (sudah.fetch ? 1 : 0) + (sudah.usefetch ? 1 : 0) + (sudah.async ? 1 : 0);
        document.getElementById('foot').innerHTML =
          'Sudah dicoba: <b>' + total + ' dari 3 jalur</b> — perhatikan kolom request browser pada tiap jalur.';
        sibuk = false;
      }
    }, 260);
  };
</script>
</body>
</html>`,
      hint: 'Jalankan ketiga jalur satu per satu dan bandingkan angka request browser: hanya $fetch polos yang mengirim request kedua saat hidrasi.'
    },
    {
      type: 'text',
      html: '<h3>Pending, error, refresh, dan dua catatan khusus</h3><p>Keduanya komposabel mengembalikan objek yang isinya sama: <code>data</code>, <code>error</code>, <code>pending</code>, <code>status</code>, <code>refresh</code> (alias <code>execute</code>), dan <code>clear</code>. Nilai <code>status</code> bergerak melalui empat tahap — <code>idle</code> ketika belum dipanggil, <code>pending</code> saat request berjalan, <code>success</code> ketika handler mengembalikan nilai, dan <code>error</code> ketika handler melempar. <code>pending</code> sendiri hanyalah boolean yang benar selama request berjalan, sehingga memakai keduanya dalam satu kondisi adalah hal yang wajar. Untuk error, perlu diingat bahwa di produksi error dari server yang bukan HTTP error akan sampai sebagai 500 generik — pesan rinci sebaiknya dikirim server route lewat <code>createError({ statusCode, data })</code> agar aman dibaca di klien.</p><p>Dua catatan khusus sering membingungkan. <b>Pertama, <code>$fetch</code> langsung di <code>onMounted</code> masih dibolehkan</b> bila datanya memang hanya ada di browser (geolokasi, kamera, penyimpanan) atau ketika request dipicu setelah ada aksi pengguna; yang tidak dibolehkan adalah memakainya di badan setup untuk data yang seharusnya tampil di HTML pertama. <b>Kedua, useFetch dengan path relatif</b> seperti <code>/api/produk</code> diselesaikan terhadap origin aktif, sehingga aman di dev maupun produksi; saat render server Nuxt memakai <code>useRequestFetch</code> sehingga cookie dan header pengunjung ikut diteruskan ke server route tanpa menulis <code>useRequestHeaders</code> secara manual. Perlu dipahami juga bahwa useFetch hanya bisa dipanggil di dalam konteks Nuxt (halaman, komponen, plugin) — di dalam server route, gunakan <code>$fetch</code> biasa karena di sana tidak ada konteks Nuxt yang menaunginya.</p>'
    },
    {
      type: 'tip',
      title: 'Alur memilih jalur yang bisa dijalankan berulang',
      text: '<p>Mulailah dari satu pertanyaan: apakah data ini tampil pada HTML pertama? Bila ya, tulis <code>useFetch</code> dengan kunci eksplisit dan biarkan Nuxt mengurus payload. Bila tidak — data muncul setelah klik, pencarian, atau tab — mulai dari <code>immediate: false</code> lalu panggil <code>execute()</code>, atau pakai <code>$fetch</code> biasa di dalam handler. Baru ketika handler-nya butuh lebih dari satu request atau logika pengolahan, naikkan ke <code>useAsyncData</code>.</p><p>Agar mudah dirawat, beri kunci yang terbaca seperti <code>produk-list</code> atau <code>user-42</code>. Kunci itulah yang membuat data bisa dibagikan antar komponen lewat <code>useNuxtData</code>, diperbarui dari mana pun dengan <code>refreshNuxtData</code>, dan didiagnosis lewat tab Payload di Nuxt DevTools.</p>'
    },
    {
      type: 'warn',
      title: 'Enam jebakan yang paling sering ditemui',
      text: '<ul><li><b><code>await</code> bersama <code>lazy: true</code> tidak menahan navigasi.</b> Di server tetap menunggu, tetapi di klien <code>await</code> langsung selesai; <code>data</code> masih <code>default</code> sesudahnya. Turunkan <code>lazy</code> bila memang ingin navigasi menunggu data.</li><li><b>Memantau ref tidak mengubah URL yang dibangun dari nilai beku.</b> <code>watch: [id]</code> pada URL string tetap memanggil id lama; gunakan URL berbentuk fungsi getter atau opsi <code>query</code> berupa ref/computed.</li><li><b>Handler yang mengembalikan <code>undefined</code> atau <code>null</code>.</b> Nilai itu dianggap gagal sehingga request diulang di klien — selalu kembalikan struktur data yang valid.</li><li><b>Menaruh efek samping di dalam handler</b> seperti memanggil aksi Pinia; fungsi handler harus murni, dan efek sekali jalan lebih tepat memakai <code>callOnce</code>.</li><li><b>Memakai kunci otomatis lalu heran data tidak terbagi.</b> Kunci otomatis memperhitungkan lokasi pemanggilan, jadi dua komponen dengan URL sama tetap memperoleh kunci berbeda dan request ganda.</li><li><b>Lupa memeriksa <code>error</code> di template.</b> Tanpa cabang itu, kegagalan request tampil sebagai daftar kosong tanpa keterangan dan pengguna mengira produknya memang tidak ada.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['$fetch', 'Fungsi jaringan dari pustaka ofetch yang dibundel Nuxt; berjalan di server maupun browser, tetapi tidak menyimpan hasil ke payload.'],
        ['useFetch', 'Komposabel pembungkus <code>useAsyncData</code> yang handler-nya menunjuk ke sebuah URL, dirancang untuk dipanggil di dalam <code>script setup</code>.'],
        ['useAsyncData', 'Komposabel inti yang membungkus fungsi handler apa pun, mengembalikan <code>data</code>, <code>error</code>, <code>status</code>, <code>pending</code>, dan <code>refresh</code>.'],
        ['Payload', 'Objek JSON yang membawa data dari server ke browser saat render server, dibaca saat hidrasi agar request tidak diulang.'],
        ['Kunci (key)', 'Penanda unik sebuah data di dalam payload; menentukan deduplikasi, berbagi data antar komponen, dan sasaran pembaruan.'],
        ['Deduplikasi', 'Mekanisme yang menahan request kedua dengan kunci yang sama sehingga server dan browser tidak mengambil data yang sama dua kali.'],
        ['Hidrasi', 'Proses Vue memasang ulang komponen di atas HTML hasil server; saat inilah payload dibaca menggantikan request baru.'],
        ['Opsi lazy', 'Sakelar yang membuat navigasi tidak menunggu data selesai, sehingga tanggung jawab menampilkan status menunggu jatuh ke komponen.'],
        ['getCachedData', 'Fungsi penentu sumber data tanpa request, dipakai untuk membaca payload saat hidrasi atau cache statis hasil route rules.'],
        ['refreshNuxtData', 'Utilitas untuk menjalankan ulang seluruh data dengan kunci tertentu dari bagian mana pun aplikasi, lazim dipakai setelah mutasi sukses.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat halaman yang menampilkan daftar dari server route buatan sendiri, lalu amati di tab Network apakah ada dua request setelah halaman dimuat ulang; catat perbedaannya ketika memakai <code>$fetch</code> di badan setup dan memakai <code>useFetch</code>.</li><li>Tambahkan kolom pencarian yang mengubah URL lewat <code>query</code> berbentuk computed, lalu buktikan bahwa request berjalan ulang hanya ketika isinya berubah, bukan setiap render.</li><li>Buat satu pemanggilan <code>useAsyncData</code> yang menggabungkan dua endpoint dengan <code>Promise.all</code>, lengkapi dengan <code>default</code>, <code>transform</code>, dan cabang <code>error</code> di template, lalu ukur berapa byte payload yang terkirim dengan menyalakan opsi <code>pick</code>.</li><li><b>Checkpoint:</b> kamu mampu memilih di antara <code>$fetch</code>, <code>useFetch</code>, dan <code>useAsyncData</code> berdasarkan kebutuhan halaman, menjelaskan mengapa tidak ada request ganda saat hidrasi, serta menangani <code>pending</code>, <code>error</code>, dan <code>refresh</code> termasuk polling yang dibersihkan dengan benar.</li></ol>'
    }
  ],
  recap: [
    '<b>$fetch</b> adalah fungsi jaringan biasa tanpa ingatan; <b>useFetch</b> membungkusnya agar berjalan sekali pada universal rendering; <b>useAsyncData</b> adalah intinya dengan handler buatan sendiri.',
    'Hasil request disimpan ke <b>payload</b> di bawah kunci tertentu sehingga hidrasi membacanya kembali — inilah alasan tidak terjadi request ganda.',
    'Sembilan opsi utama — <code>key</code>, <code>watch</code>, <code>immediate</code>, <code>lazy</code>, <code>server</code>, <code>pick</code>, <code>default</code>, <code>transform</code>, <code>getCachedData</code> — mengatur kapan data diambil, berapa besar yang dikirim, dan dari mana hasilnya berasal.',
    'Status bergerak <code>idle</code> → <code>pending</code> → <code>success</code>/<code>error</code>, dipantau lewat <code>pending</code>, <code>error</code>, dan <code>status</code>, lalu diperbarui lewat <code>refresh</code> atau <code>execute</code>.'
  ]
});
