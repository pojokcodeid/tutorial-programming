/* ============================================================
   Pelajaran Nuxt — 15: Integrasi Pinia di Nuxt
   (Roadmap Level 4 — bab Data Fetching & State)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'pinia-nuxt',
  title: 'Integrasi Pinia di Nuxt',
  chapter: 'Data Fetching & State',
  duration: '21 menit',
  intro: [
    'Pelajaran sebelumnya membangun pola store dari tangan sendiri: satu <code>useState</code>, satu composable, satu berkas per domain. Pola itu sehat untuk aplikasi berukuran sedang, tetapi mulai terasa berat ketika sebuah domain dikelilingi banyak aksi, saling memanggil, dan perlu dipantau perubahannya. <b>Pinia adalah solusi state resmi untuk Vue</b> yang menyatukan ketiganya — state, getter, dan aksi — di dalam satu objek store yang bisa dibaca dari mana saja.',
    'Di Nuxt, Pinia dipasang lewat modul resmi <code>@pinia/nuxt</code> yang menambahkan satu baris di <code>nuxt.config</code>, meng-auto-import API pentingnya, dan yang paling menentukan: <b>mengirim state tiap store lewat payload sehingga nilai yang tampil di HTML pertama adalah nilai yang sama saat hidrasi</b>. Karena itu integrasinya tidak membutuhkan plugin buatan sendiri maupun penanganan khusus untuk SSR.',
    'Pelajaran ini memasang modul tersebut, menulis store keranjang yang utuh lengkap dengan state, getter, dan aksi, memakai <code>storeToRefs</code> agar reaktivitas tidak terputus, menyusun tabel keputusan <code>useState</code> versus Pinia, menambahkan persistensi yang aman untuk sisi server, membaca store dari route middleware, sampai menulis aksi asinkron dengan status memuat dan galat.'
  ],
  objectives: [
    'Memasang <code>@pinia/nuxt</code> di <code>nuxt.config.ts</code> dan menjelaskan apa yang otomatis disediakan modul itu untuk SSR',
    'Menulis store dengan <code>defineStore</code> berid unik berisi <code>state</code>, <code>getters</code>, dan <code>actions</code> beserta aksi asinkron berstatus memuat dan galat',
    'Membaca store lewat <code>storeToRefs</code> di dalam <code>&lt;script setup&gt;</code> serta memanggil aksi langsung dari template',
    'Menentukan kapan memakai <code>useState</code> dan kapan Pinia, termasuk persistensi state yang tetap aman ketika dirender di server'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Sekali pasang di nuxt.config, seluruh proyek siap memakai store</h3><p>Pinia berdiri sendiri sebagai pustaka Vue; tugas <code>@pinia/nuxt</code> adalah memasangnya ke dalam alur Nuxt. Caranya sesingkat menambahkan nama modul: <code>npm install pinia @pinia/nuxt</code>, lalu tulis <code>modules: [\'@pinia/nuxt\']</code> di <code>nuxt.config.ts</code>. Tidak ada plugin manual, tidak ada konfigurasi plugin Vue, dan tidak ada langkah tambahan untuk SSR — modul itulah yang membuat Pinia tersedia pada instance aplikasi yang dibuat Nitro maupun yang dibuat di browser.</p><p>Dua hal penting terjadi di balik layar. <b>Pertama</b>, seluruh isi store diserialisasi ke payload pada saat render server, lalu dipulihkan sebelum komponen mulai menghidrasi; karenanya HTML pertama sudah menampilkan nilai store yang sesungguhnya dan tidak ada kilatan nilai awal. <b>Kedua</b>, modul meng-auto-import API utamanya sehingga berkas store cukup berisi deklarasinya, dan berkas-berkas di <code>app/stores/</code> diimpor secara eksplisit oleh pemakainya dengan jalur <code>~/stores/nama</code> agar sumbernya selalu terbaca.</p><p>Struktur proyek yang dipakai sepanjang pelajaran ini:</p><table><thead><tr><th>Berkas</th><th>Isi</th></tr></thead><tbody><tr><td><code>nuxt.config.ts</code></td><td>Daftar <code>modules</code> berisi <code>@pinia/nuxt</code></td></tr><tr><td><code>app/stores/cart.ts</code></td><td>Store domain keranjang: state, getter, aksi</td></tr><tr><td><code>app/middleware/hak-akses.global.ts</code></td><td>Route middleware yang membaca store sebelum halaman dibuka</td></tr><tr><td><code>plugins/pinia-persist.client.ts</code></td><td>Plugin persistensi yang hanya dijalankan di browser</td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: '<h3>defineStore dengan id: state, getters, dan actions</h3><p>Satu panggilan <code>defineStore</code> menghasilkan sebuah store. Argumen pertamanya adalah <b>id yang wajib unik</b> di seluruh proyek — id itu menjadi nama store di payload, nama yang ditampilkan Devtools, dan kunci pemulihan saat persistensi bekerja; dua store dengan id sama akan saling menimpa isi. Argumen keduanya berisi definisi store, dan Nuxt menerima dua gaya penulisan yang setara:</p><table><thead><tr><th>Bagian</th><th>Gaya options store</th><th>Gaya setup store</th></tr></thead><tbody><tr><td><b>state</b></td><td><code>state: () => ({ ... })</code>, selalu fungsi penghasil objek baru</td><td><code>ref(...)</code> yang direturn dari fungsi store</td></tr><tr><td><b>getters</b></td><td><code>getters: { total(s) { ... } }</code>, menerima state dan boleh memakai <code>this</code></td><td><code>computed(() => ...)</code></td></tr><tr><td><b>actions</b></td><td><code>actions: { tambah() { ... } }</code>, boleh asinkron dan boleh memanggil aksi lain</td><td>Fungsi biasa yang dibuat sendiri di dalam setup</td></tr></tbody></table><p>Pilih salah satu gaya untuk seluruh proyek; mencampur keduanya dalam satu store membuat pembaca harus berpindah cara membaca. Getter didefinisikan sebagai fungsi biasa, bukan arrow, agar <code>this</code> tetap mengacu ke store; dan sama seperti halaman biasa, seluruh API Vue di-auto-import sehingga tidak ada baris <code>import { computed } from \'vue\'</code> yang perlu ditulis.</p>'
    },
    {
      type: 'example',
      title: 'Store keranjang yang utuh: state, getter, aksi',
      lang: 'typescript',
      output: false,
      code: `// app/stores/cart.ts
import { defineStore } from 'pinia'

export interface Baris {
  id: string
  nama: string
  harga: number
  jumlah: number
}

export const useCartStore = defineStore('cart', {
  // state selalu berbentuk fungsi agar tiap instance memperoleh objek baru
  state: () => ({
    items: [] as Baris[],
    promo: null as string | null,
    memproses: false,
    galat: ''
  }),

  getters: {
    // menerima state sebagai argumen, tanpa this
    jumlahItem: (state) => state.items.reduce((n, b) => n + b.jumlah, 0),
    totalHarga(state) {
      const kotor = state.items.reduce((t, b) => t + b.harga * b.jumlah, 0)
      return state.promo ? Math.round(kotor * 0.9) : kotor
    },
    kosong: (state) => state.items.length === 0
  },

  actions: {
    tambah(baru: Omit<Baris, 'jumlah'>) {
      const ada = this.items.find((b) => b.id === baru.id)
      if (ada) ada.jumlah++
      else this.items.push({ ...baru, jumlah: 1 })
      this.galat = ''
    },

    kurang(id: string) {
      const baris = this.items.find((b) => b.id === id)
      if (!baris) return
      baris.jumlah--
      this.items = this.items.filter((b) => b.jumlah > 0)
    },

    pakaiPromo(kode: string) {
      const valid = ['HEMAT10', 'ONGKIR']
      this.promo = valid.includes(kode) ? kode : null
      if (!this.promo) this.galat = 'Kode promo tidak dikenal'
    },

    kosongkan() {
      this.items = []
      this.promo = null
    }
  }
})`,
      explain: [
        'Id <code>cart</code> bukan sekadar label: id itu yang menghubungkan store dengan salinan di payload dan dengan tampilan Devtools, sehingga dua store beridik sama akan saling menimpa isi.',
        'Getter berupa fungsi dan bersifat <i>cached</i> seperti <code>computed</code> — <code>totalHarga</code> baru dihitung ulang ketika <code>items</code> atau <code>promo</code> berubah, bukan tiap kali template dirender.',
        'Aksi ditulis sebagai metode biasa sehingga boleh memakai <code>this</code>, memanggil aksi lain, dan memuat data asinkron tanpa perlu menyusun fungsi luar yang mengurus state secara manual.'
      ]
    },
    {
      type: 'text',
      html: '<h3>storeToRefs: membaca state tanpa memutus reaktivitas</h3><p>Ini jebakan paling khas Pinia. Bila sebuah store didestrukturisasi langsung — <code>const { jumlahItem, tambah } = useCartStore()</code> — nilai <code>jumlahItem</code> yang diperoleh adalah nilai pada saat itu juga, bukan ref, sehingga template tidak pernah diberi tahu ketika nilainya berubah. Aksinya aman karena fungsi tetap fungsi, tetapi seluruh bagian yang membaca nilai harus ditarik lewat <code>storeToRefs</code>:</p><p><code>const store = useCartStore()</code> · <code>const { jumlahItem, totalHarga } = storeToRefs(store)</code> · <code>store.tambah(item)</code> — pola tiga baris ini yang dipakai di seluruh komponen. Untuk nilai yang memang tidak reaktif, seperti hasil pemanggilan aksi yang mengembalikan data, cukup dibaca langsung dari <code>store</code>. Di template sendiri, <code>store.totalHarga</code> tanpa destrukturisasi apa pun sudah reaktif, karena Vue merambat melalui properti objek.</p><p>Untuk memeriksa semuanya, buka <b>Nuxt DevTools → tab Pinia</b>. Di sana terlihat daftar store menurut id, isi state terkini, daftar aksi, dan waktu tempuh tiap aksi beserta perubahan nilai yang ia sebabkan. Bila sebuah aksi mengubah state yang tidak semestinya tersentuh, tab ini langsung menunjukkannya; pada <code>useState</code>, temuan semacam itu baru terlihat setelah menelusuri berkas satu per satu.</p>'
    },
    {
      type: 'example',
      title: 'Membaca store dari script setup dan template',
      lang: 'vue',
      output: false,
      code: `<!-- app/components/KeranjangPanel.vue -->
<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import { storeToRefs } from 'pinia'

const store = useCartStore()

// state dan getter yang tampil di template harus lewat storeToRefs
const { items, jumlahItem, totalHarga, kosong, memproses, galat } =
  storeToRefs(store)

function tambah() {
  store.tambah({ id: 'p-3', nama: 'Teh Manis', harga: 12000 })
}
</script>

<template>
  <section>
    <header>
      <span>Keranjang: {{ jumlahItem }} item</span>
      <b>Rp{{ totalHarga.toLocaleString('id-ID') }}</b>
    </header>

    <ul v-if="!kosong">
      <li v-for="b in items" :key="b.id">
        {{ b.nama }} x{{ b.jumlah }}
        <button @click="store.kurang(b.id)">-</button>
      </li>
    </ul>
    <p v-else>Keranjang masih kosong.</p>

    <p v-if="galat" role="alert">{{ galat }}</p>
    <button :disabled="memproses" @click="tambah">
      {{ memproses ? 'Memproses...' : 'Tambah produk' }}
    </button>
  </section>
</template>`,
      explain: [
        'Bagian yang dipantau template didestrukturisasi lewat <code>storeToRefs</code>, sementara aksi dipanggil dari objek store; dua jalur berbeda ini adalah aturan yang harus diingat karena keduanya tampak sama di awal.',
        'Getter seperti <code>totalHarga</code> ikut masuk <code>storeToRefs</code> karena ia memang turunan reaktif — mengambilnya langsung dari store akan menyalin angkanya sekali dan membekukan tampilan.',
        'Di template, <code>store.kurang(b.id)</code> dipanggil tanpa destrukturisasi apa pun; Vue merambat properti objek store dengan sendirinya sehingga tidak ada risiko lupa menarik satu berkas.'
      ]
    },
    {
      type: 'text',
      html: '<h3>useState atau Pinia: tabel keputusan</h3><p>Keduanya bukan pesaing yang harus dipilih lebih dulu di awal proyek. <code>useState</code> adalah bagian dari Nuxt dan sengaja dibuat minimal; Pinia adalah pustaka terpisah yang membawa struktur store lengkap. Pemakaian bersamaan dalam satu proyek adalah keadaan yang normal, bukan tanda kekacauan.</p><table><thead><tr><th>Aspek</th><th><code>useState</code></th><th>Pinia</th></tr></thead><tbody><tr><td><b>Bentuk</b></td><td>Ref per kunci, aksi menyebar di composable</td><td>Store per domain: state, getters, aksi dalam satu tempat</td></tr><tr><td><b>Penamaan</b></td><td>Kunci teks yang harus konsisten antar berkas</td><td>Id store yang unik, satu tempat deklarasi</td></tr><tr><td><b>Getter</b></td><td><code>computed</code> ditulis di setiap composable</td><td>Getter menempel pada store, dipakai ulang oleh siapa pun</td></tr><tr><td><b>Aksi asinkron</b></td><td>Fungsi composable, status loading ditulis manual</td><td>Aksi boleh asinkron dan memanggil aksi lain melalui <code>this</code></td></tr><tr><td><b>Masuk payload SSR</b></td><td>Ya, otomatis per kunci</td><td>Ya, otomatis per id oleh <code>@pinia/nuxt</code></td></tr><tr><td><b>Devtools</b></td><td>Isi state terlihat, riwayat aksi tidak</td><td>Tab Pinia: aksi, waktu tempuh, perubahan nilai</td></tr><tr><td><b>Bantalan ekstra</b></td><td>Tidak ada dependensi sama sekali</td><td>Satu dependensi: <code>pinia</code></td></tr><tr><td><b>Paling tepat untuk</b></td><td>Satu nilai kecil: tema, dialog, filter halaman</td><td>Domain lintas halaman: keranjang, sesi, dasbor</td></tr></tbody></table><p>Aturan praktisnya: bila state hanya berisi data beserta satu dua aksi dan tetap dekat dengan halaman pemakainya, <code>useState</code> sudah memadai. Begitu muncul beberapa aksi yang saling memanggil, getter yang bergantung pada banyak bidang, atau kebutuhan melacak riwayat perubahan, pindahlah ke Pinia — dan pindahnya dilakukan beranda-ke-beranda, tanpa membongkar seluruh proyek sekaligus.</p>'
    },
    {
      type: 'example',
      title: 'Modul di nuxt.config dan plugin persistensi sisi klien',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],

  // bila diperlukan persistensi, daftarkan plugin sisi klien saja.
  // berkas dengan akhiran .client.ts otomatis hanya dijalankan di browser
  plugins: [{ src: '~/plugins/pinia-persist', mode: 'client' }]
})

// plugins/pinia-persist.ts
import persistedstate from 'pinia-plugin-persistedstate'

export default defineNuxtPlugin((nuxtApp) => {
  // localStorage tidak ada di server; oleh karena itu plugin ini
  // tidak pernah dijalankan Nitro saat me-render HTML
  nuxtApp.$pinia.use(persistedstate)
})

// app/stores/pengaturan.ts
export const usePengaturanStore = defineStore('pengaturan', {
  state: () => ({ tema: 'terang', bahasa: 'id' }),
  // state terpilih dipulihkan dari localStorage saat browser membuka aplikasi
  persist: true
})`,
      explain: [
        'Penanda <code>mode: \'client\'</code> pada <code>nuxt.config</code> adalah inti keamanan SSR: storage hanya ada di browser, sehingga menjalankan plugin itu di server akan berujung pada error <code>localStorage is not defined</code> saat render.',
        'Selama render di server, isi store tetap berasal dari payload hasil render — bukan dari penyimpanan perangkat — sehingga HTML yang dikirim konsisten dengan nilai yang dipakai komponen pada permintaan itu.',
        'Memulihkan nilai tersimpan baru terjadi setelah hidrasi; bila nilai itu harus ikut terbaca di HTML pertama, penyimpanannya harus dipindah ke cookie, bukan localStorage, karena cookie hanya satu-satunya media yang sampai ke server.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Store dibaca di middleware, dan batasnya di server route</h3><p>Karena store tersedia pada instance aplikasi Nuxt, route middleware boleh membacanya langsung untuk memutuskan halaman mana yang boleh dibuka. Middleware dijalankan di server untuk permintaan pertama, lalu di browser untuk navigasi berikutnya, dan di kedua sisi ia menemukan store dengan isi yang sama:</p><p><code>import { useAuthStore } from \'~/stores/auth\'</code> · <code>export default defineNuxtRouteMiddleware((to) => { const auth = useAuthStore(); if (to.path.startsWith(\'/dasbor\') && !auth.login) return navigateTo(\'/masuk\') })</code> — perhatikan dua hal: import dilakukan secara eksplisit karena berkas store berada di <code>app/stores/</code>, dan penjaga diarahkan ke halaman masuk alih-alih melempar error agar pengguna tetap menerima halaman yang benar.</p><p><b>Batas yang tidak boleh dilewati: server route tidak memakai Pinia.</b> Berkas di <code>server/api/</code> berjalan di Nitro, di luar Vue, sehingga tidak ada instance Pinia di sana — <code>useCartStore()</code> tidak akan menemukan konteks apa pun. Jembatannya selalu HTTP: aksi store memanggil server route lewat <code>$fetch</code>, atau data dikirim dalam permintaan. Bila memang harus berbagi nilai dari server, kirimkan lewat cookie lalu dibaca dengan <code>useRequestHeaders(\'cookie\')</code> atau <code>getCookie</code> dari h3. Sebaliknya, state yang sudah tiba dari client dapat dikirim kembali ke server route sebagai body atau query dalam satu request.</p><p>Sedangkan untuk aksi asinkron, pola yang disarankan menempatkan status memuat dan galat di dalam store sehingga seluruh pemanggil hanya membaca dua field yang sama, alih-alih menulis ulang <code>loading</code> dan <code>error</code> di tiap halaman:</p>'
    },
    {
      type: 'example',
      title: 'Aksi asinkron dengan status memuat dan galat',
      lang: 'typescript',
      output: false,
      code: `// app/stores/checkout.ts
export const useCheckoutStore = defineStore('checkout', {
  state: () => ({
    status: 'siap' as 'siap' | 'memproses' | 'selesai',
    galat: '',
    refBayar: ''
  }),

  actions: {
    async bayar(keranjang: { id: string; jumlah: number }[]) {
      if (this.status === 'memproses') return // cegah klik ganda
      this.status = 'memproses'
      this.galat = ''

      try {
        // aksi memanggil server route: di sinilah batas Pinia di server
        const hasil = await $fetch('/api/pembayaran', {
          method: 'POST',
          body: { items: keranjang }
        })
        this.refBayar = hasil.ref
        this.status = 'selesai'
      } catch (err: any) {
        // pesan rinci datang dari createError({ statusCode, data })
        this.galat = err?.data?.message || 'Pembayaran gagal, coba lagi'
        this.status = 'siap'
      }
    },

    ulangi() {
      this.status = 'siap'
      this.galat = ''
      this.refBayar = ''
    }
  }
})`,
      explain: [
        'Status disimpan sebagai satu bidang dengan tiga nilai, sehingga template cukup memeriksa <code>status === \'memproses\'</code> dan seluruh komponen pemanggil otomatis menampilkan keadaan yang sama tanpa menyimpan salinan sendiri.',
        'Penjaga di baris pertama aksi mencegah pembayaran ganda akibat klik berulang; menaruhnya di store membuat perlindungan itu berlaku bagi siapa pun yang memanggil aksi, termasuk pintasan keyboard.',
        'Galat ditangkap di dalam aksi, bukan dibiarkan menggelembung ke komponen: komponen tidak perlu menulis blok try-catch lagi, cukup menampilkan <code>store.galat</code> pada peranannya masing-masing.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: satu store, tiga pembaca, dan aturan penyimpanan',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; } .baris { display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; align-items: center; }
  .baris button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 7px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  .baris button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  #act { background: #0f172a; border-color: #0f172a; color: #fff; } .stat { display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
  .chip { font-size: 11.5px; font-weight: 700; padding: 4px 10px; border-radius: 9999px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
  .chip.bad { background: #fef2f2; color: #b91c1c; border-color: #fecaca; } .chip.good { background: #f0fdf4; color: #15803d; border-color: #bbf7d0; }
  .note { font-size: 12.5px; color: #475569; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; margin: 0 0 8px; min-height: 34px; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 8px; padding: 10px; min-height: 124px; font-family: ui-monospace, monospace; font-size: 12px; white-space: pre-wrap; }
  .log .s { color: #38bdf8; } .log .c { color: #facc15; } .log .b { color: #f87171; font-weight: 700; } .log .g { color: #4ade80; font-weight: 700; }
  .foot { margin-top: 8px; font-size: 12.5px; background: #111827; color: #94a3b8; padding: 8px 10px; border-radius: 6px; } .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih lingkungan, lalu tekan aksi pada store</h3>
<div class="baris">
  <button data-e="server" class="on">Lingkungan: server (SSR)</button> <button data-e="klien">Lingkungan: browser</button> <button id="act">Jalankan aksi</button>
</div>
<div class="baris">
  <button data-a="tambah" class="on">tambah()</button> <button data-a="kurang">kurang()</button> <button data-a="bayar">bayar() async</button> <button data-a="muat">muatUlang()</button>
</div>
<p class="note" id="note">Lingkungan server: state berdiri per permintaan, penyimpanan perangkat tidak tersedia.</p>
<div class="stat"><span class="chip" id="s1">store: -</span> <span class="chip" id="s2">payload: -</span> <span class="chip" id="s3">persist: -</span></div>
<div class="log" id="log">Log akan muncul di sini, urut dari aksi sampai pembaca terakhir.</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 4 langkah</b> — jalankan keempat aksi, lalu ulangi di lingkungan yang lain.</div>
<script>
  var lingkungan = 'server', aksi = 'tambah', sibuk = false, jumlah = 0, sudah = {};

  var AKSI = {
    tambah: {
      ringkas: 'state bertambah, tiga pembaca langsung melihat nilai baru.',
      s1: 'items: +1', s2: 'ikut payload', s3: 'menulis', s3baik: true,
      langkah: function () { return [
          ['s', '[store] state.items.push(...) → jumlahItem = ' + (jumlah + 1)],
          ['c', '[header] badge membaca jumlahItem = ' + (jumlah + 1)],
          ['c', '[halaman] totalHarga dihitung ulang oleh getter'],
          persistLine('simpan {"jumlah":' + (jumlah + 1) + '}')
        ]; }
    },
    kurang: {
      ringkas: 'aksi memanggil store lain, bukan menyalin nilai lewat props.',
      s1: 'items: -1', s2: 'ikut payload', s3: 'menulis', s3baik: true,
      langkah: function () { var baru = Math.max(0, jumlah - 1); return [
          ['s', '[store] kurang() mengubah items, jumlahItem = ' + baru],
          ['c', '[header] badge ikut menyusut tanpa event tambahan'],
          ['c', '[middleware] store dibaca lagi saat pindah halaman'],
          persistLine('simpan {"jumlah":' + baru + '}')
        ]; }
    },
    bayar: {
      ringkas: 'aksi asinkron mengubah status, lalu menampilkan galat bila gagal.',
      s1: 'status: proses', s2: 'ikut payload', s3: 'menulis', s3baik: true,
      langkah: function () { return [
          ['s', '[store] status = memproses — tombol dinonaktifkan'],
          ['s', '[store] $fetch("/api/pembayaran") berjalan asinkron'],
          ['g', '[store] status = selesai, refBayar terisi'],
          persistLine('simpan {"jumlah":0}')
        ]; }
    },
    muat: {
      ringkas: 'pemulihan nilai tersimpan hanya terjadi di browser, bukan di server.',
      s1: 'items: pulih', s2: 'payload menang', s3: 'membaca', s3baik: true,
      langkah: function () {
        if (lingkungan === 'klien') { return [
            ['s', '[plugin] persist: true dipasang lewat nuxtApp.$pinia.use()'],
            ['c', '[klien] localStorage.getItem("cart") → jumlah: ' + jumlah],
            ['g', '[klien] nilai tersimpan menggantikan nilai awal store'],
            ['g', '[klien] berikutnya langsung dibaca dari penyimpanan']
          ]; }
        return [
          ['s', '[server] Nitro me-render halaman dengan state per permintaan'],
          ['s', '[server] localStorage tidak ada — plugin tidak dijalankan'],
          ['c', '[server] nilai dikirim lewat payload dengan id store'],
          ['b', '[server] nilai perangkat tidak pernah ikut ke sini']
        ];
      }
    }
  };

  function persistLine(teks) { return lingkungan === 'klien' ? ['g', '[persist] ' + teks] : ['b', '[persist] ditolak: localStorage tidak ada di server']; }

  function setLingkungan(e) {
    if (sibuk) return;
    lingkungan = e;
    var tombol = document.querySelectorAll('.baris button[data-e]');
    for (var i = 0; i < tombol.length; i++) { tombol[i].className = tombol[i].getAttribute('data-e') === e ? 'on' : ''; }
    document.getElementById('note').textContent = e === 'server'
      ? 'Lingkungan server: state berdiri per permintaan, penyimpanan perangkat tidak tersedia.'
      : 'Lingkungan browser: persistensi aktif dan nilai tersimpan dipulihkan oleh plugin.';
    resetChip();
  }

  function setAksi(a) {
    if (sibuk) return;
    aksi = a;
    var tombol = document.querySelectorAll('.baris button[data-a]');
    for (var i = 0; i < tombol.length; i++) { tombol[i].className = tombol[i].getAttribute('data-a') === a ? 'on' : ''; }
    document.getElementById('note').textContent = AKSI[a].ringkas;
    resetChip();
  }

  function resetChip() {
    document.getElementById('s1').textContent = 'store: -'; document.getElementById('s2').textContent = 'payload: -'; document.getElementById('s3').textContent = 'persist: -';
    document.getElementById('s1').className = 'chip'; document.getElementById('s2').className = 'chip'; document.getElementById('s3').className = 'chip';
  }

  var tombol = document.querySelectorAll('.baris button[data-e]');
  for (var i = 0; i < tombol.length; i++) { tombol[i].onclick = function () { setLingkungan(this.getAttribute('data-e')); }; }
  var tombol2 = document.querySelectorAll('.baris button[data-a]');
  for (var j = 0; j < tombol2.length; j++) { tombol2[j].onclick = function () { setAksi(this.getAttribute('data-a')); }; }

  document.getElementById('act').onclick = function () {
    if (sibuk) return;
    sibuk = true;
    if (aksi === 'tambah') jumlah++;
    if (aksi === 'kurang') jumlah = Math.max(0, jumlah - 1);
    if (aksi === 'bayar') jumlah = 0;
    var cfg = AKSI[aksi];
    var langkah = cfg.langkah();
    var log = document.getElementById('log');
    log.innerHTML = '';
    document.getElementById('s1').textContent = 'store: menghitung';
    document.getElementById('s2').textContent = 'payload: menghitung';
    document.getElementById('s3').textContent = 'persist: menghitung';
    var n = 0;
    var timer = setInterval(function () {
      var baris = langkah[n];
      log.innerHTML += '<span class="' + baris[0] + '">' + baris[1] + '</span>\\n';
      n++;
      if (n >= langkah.length) {
        clearInterval(timer);
        document.getElementById('s1').textContent = 'store: ' + cfg.s1;
        document.getElementById('s2').textContent = 'payload: ' + cfg.s2;
        document.getElementById('s3').textContent = 'persist: ' + (lingkungan === 'klien' ? 'aktif' : 'tidak tersedia');
        document.getElementById('s3').className = 'chip ' + (lingkungan === 'klien' ? 'good' : 'bad');
        sudah[aksi] = true;
        var total = 0;
        for (var k in sudah) { if (sudah[k]) total++; }
        document.getElementById('foot').innerHTML =
          'Sudah dicoba: <b>' + total + ' dari 4 langkah</b> — ulangi langkah yang sama di lingkungan lain dan bandingkan baris persist.';
        sibuk = false;
      }
    }, 240);
  };
</script>
</body>
</html>`,
      hint: 'Jalankan keempat aksi di lingkungan server lalu di browser, dan bandingkan baris persist yang berubah dari ditolak menjadi aktif.'
    },
    {
      type: 'tip',
      title: 'Memindahkan satu domain ke Pinia tanpa membongkar proyek',
      text: '<p>Pindahkan satu domain pada satu waktu, mulai dari yang paling mandiri — biasanya keranjang atau preferensi tampilan. Salin isi <code>useState</code> ke <code>state</code>, pindahkan <code>computed</code> ke <code>getters</code>, lalu jadikan fungsi-fungsi perubahan sebagai <code>actions</code>. Setelah itu ganti pemanggil di komponen: destrukturisasi asli diganti <code>storeToRefs</code>, aksi dipanggil langsung dari objek store. Berkas composable lama dapat dibiarkan sebagai pembungkus tipis selama transisi berjalan, sehingga komponen yang belum disentuh tetap berfungsi.</p><p>Kembalikan kebiasaan memeriksa tab Pinia di Nuxt DevTools setelah memindah sebuah domain. Bila sebuah aksi berjalan tanpa tercatat, artinya pemanggilnya masih menulis state secara langsung — temuan semacam ini jauh lebih cepat ditemukan di Devtools daripada lewat laporan pengguna.</p>'
    },
    {
      type: 'warn',
      title: 'Lima kesalahan integrasi Pinia yang paling sering muncul',
      text: '<ul><li><b>Mendestrukturisasi store tanpa <code>storeToRefs</code>.</b> <code>const { totalHarga } = useCartStore()</code> menyalin angka pada saat itu; tampilan lalu membekuk tanpa peringatan apa pun. Nilai yang dibaca template wajib melewati <code>storeToRefs</code>.</li><li><b>Menyimpan rahasia di store.</b> Isi store ikut masuk payload seperti halnya <code>useState</code>. Token dan kunci API tetap harus berada di <code>runtimeConfig</code> di luar blok <code>public</code>.</li><li><b>Memanggil <code>useCartStore()</code> dari server route.</b> Berkas <code>server/api/</code> berjalan di Nitro tanpa instance Pinia; komunikasi ke sisi server selalu lewat HTTP.</li><li><b>Plugin persistensi dijalankan di server.</b> <code>localStorage</code> tidak ada ketika Nitro me-render, sehingga render gagal; beri penanda <code>.client.ts</code> atau <code>mode: \'client\'</code>.</li><li><b>Id store dipakai ulang atau berubah-ubah.</b> Id sama berarti dua store saling menimpa, id berganti berarti nilai tersimpan tidak lagi cocok dengan yang tersimpan sebelumnya.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['defineStore', 'Fungsi pembuat store yang menerima id unik lalu sebuah definisi berisi state, getters, dan actions.'],
        ['id store', 'Penanda unik sebuah store; menjadi kunci di payload, nama di Devtools, dan acuan pemulihan saat persistensi bekerja.'],
        ['state', 'Data mentah sebuah store, ditulis sebagai fungsi penghasil objek agar tiap instance memperoleh salinan baru.'],
        ['getters', 'Nilai turunan berupa fungsi berefek cached seperti computed, dapat menerima state sebagai argumen.'],
        ['actions', 'Metode store yang berhak mengubah state, boleh asinkron, dan boleh memanggil aksi lain melalui this.'],
        ['storeToRefs', 'Fungsi pengubah state dan getters menjadi ref sehingga reaktivitas tetap utuh setelah destrukturisasi.'],
        ['@pinia/nuxt', 'Modul resmi pendaftar Pinia ke Nuxt: menambahkan instance, meng-auto-import API, dan mengirim state lewat payload.'],
        ['Persistensi', 'Penyimpanan sebagian state ke localStorage atau cookie lalu memulihkannya, umumnya lewat pinia-plugin-persistedstate.'],
        ['Route middleware', 'Kode yang berjalan sebelum halaman dibuka, baik di server maupun browser, dan boleh membaca store untuk memutus navigasi.'],
        ['useState', 'Penyimpanan bawaan Nuxt berupa ref per kunci; pilihan yang lebih ringan untuk state kecil yang dekat dengan halamannya.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pasang <code>@pinia/nuxt</code>, tulis store <code>pengaturan</code> berisi tema dan bahasa beserta getter dan aksinya, lalu ubah tampilan dari header tanpa satu pun props.</li><li>Buat store <code>auth</code> lalu baca isinya dari route middleware global untuk menghalangi halaman dasbor; uji perilakunya pada pemuatan pertama maupun setelah navigasi di dalam aplikasi.</li><li>Tambahkan persistensi pada store pengaturan, jalankan aplikasi di lingkungan server lalu di browser, dan amati pesan galat ketika plugin lupa diberi penanda sisi klien.</li><li><b>Checkpoint:</b> pemahaman dianggap utuh bila penjelasan mencakup pemasangan modul di <code>nuxt.config</code>, penulisan <code>defineStore</code> dengan id beserta ketiga bagiannya, pemakaian <code>storeToRefs</code>, tabel keputusan <code>useState</code> versus Pinia, batas Pinia di server route, dan aksi asinkron berstatus memuat serta galat.</li></ol>'
    }
  ],
  recap: [
    '<b><code>@pinia/nuxt</code></b> dipasang sekali lewat <code>modules</code> di <code>nuxt.config.ts</code>; modul itu menyediakan instance Pinia, auto-import, dan pengiriman state store lewat payload sehingga SSR tetap aman.',
    'Store dibuat dengan <b><code>defineStore(id, ...)</code></b> berid unik yang berisi <code>state</code> berbentuk fungsi, <code>getters</code> cached, dan <code>actions</code> yang boleh asinkron.',
    'State yang tampil di template dibaca lewat <b><code>storeToRefs</code></b>, sedangkan aksi dipanggil langsung dari objek store; di Devtools, tab Pinia memperlihatkan isi store dan riwayat aksi.',
    'Persistensi harus <b>berjalan di sisi klien saja</b> karena localStorage tidak ada di server, dan route middleware boleh membaca store sementara server route tidak — komunikasinya lewat <code>$fetch</code>.'
  ]
});
