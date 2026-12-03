/* ============================================================
   Pelajaran Nuxt — 08: Navigasi, Query & Route Parameters
   (Roadmap Level 2 — bab Routing & Navigasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'navigasi-route-param',
  title: 'Navigasi, Query & Route Parameters',
  chapter: 'Routing & Navigasi',
  duration: '22 menit',
  intro: [
    'Tautan yang berpindah halaman terasa mudah sampai kita menemukan tiga pertanyaan yang tidak terjawab oleh <code>&lt;a href&gt;</code> biasa: bagaimana menambahkan penanda aktif pada menu, bagaimana menyimpan urutan pencarian di URL agar bisa dibagikan, dan bagaimana membawa pengguna kembali ke halaman sebelumnya setelah login. <b>Nuxt menyediakan jawaban untuk ketiganya dalam satu API navigasi.</b>',
    '<b><code>&lt;NuxtLink&gt;</code> adalah tautan biasa yang dipromosikan.</b> Ia tetap menghasilkan elemen anchor yang bisa diklik kanan dan dibuka di tab baru, tetapi di dalam aplikasi ia menangkap klik, memuat komponen halaman berikutnya, menggulir ke posisi yang tepat, dan menghemat unduhan karena berkas tujuan sudah lebih dulu dimuat. <code>navigateTo()</code> adalah sisi programatiknya — dipakai ketika perpindahan halaman adalah akibat dari logika, bukan dari klik pengguna.',
    'Pelajaran ini merangkum seluruh alat perpindahan halaman dalam Nuxt: tautan, perintah programatik, query string sebagai penyimpan state yang bisa dibagikan, hash sebagai penanda posisi, perilaku pengguliran, penanganan 404, serta sebuah mini proyek katalog yang memakai semuanya sekaligus.'
  ],
  objectives: [
    'Menggunakan <code>&lt;NuxtLink&gt;</code> dan <code>navigateTo()</code> dengan memilih opsi yang tepat untuk tiap kasus',
    'Membaca dan menulis query string agar status halaman (urutan, pencarian, halaman) bisa dibagikan lewat URL',
    'Mengatur perilaku pengguliran serta menampilkan halaman 404 yang benar status HTTP-nya',
    'Menyusun mini proyek katalog yang menggabungkan daftar, detail, dan filter dalam satu alur navigasi'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dua alat navigasi, dua alasan berbeda</h3><p>Sebagian besar perpindahan halaman lahir dari klik, dan untuk itu <code>&lt;NuxtLink&gt;</code> adalah pilihan yang jelas. Sebagian lain lahir dari keputusan program: form selesai dikirim, sesi kedaluwarsa, atau pengguna menekan tombol simpan. Untuk kasus kedua, <code>navigateTo()</code> dipanggil dari dalam fungsi, komposabel, atau middleware.</p><table><thead><tr><th>Situasi</th><th>Alat</th><th>Catatan</th></tr></thead><tbody><tr><td>Menu, kartu produk, tautan artikel</td><td><code>&lt;NuxtLink to="/x"&gt;</code></td><td>Tetap anchor asli; dukung klik kanan dan tab baru</td></tr><tr><td>Setelah submit form berhasil</td><td><code>navigateTo(\'/terima-kasih\')</code></td><td>Perpindahan sebagai akibat logika</td></tr><tr><td>Middleware menolak akses</td><td><code>navigateTo(\'/login\')</code></td><td>Bisa <code>{ replace: true }</code> agar tidak tertimbun di riwayat</td></tr><tr><td>Menuju situs lain / berkas PDF</td><td><code>navigateTo(url, { external: true })</code></td><td>Wajib eksplisit; Nuxt menolak URL asing secara bawaan</td></tr></tbody></table><p>Dua opsi yang paling sering dipakai: <b><code>replace</code></b> menggantikan entri riwayat sehingga tombol kembali tidak membawa pengguna kembali ke halaman yang baru saja ia tinggalkan, dan <b><code>external</code></b> menandai bahwa tujuan berada di luar aplikasi. Keduanya tidak boleh dilewatkan saat bekerja dengan form dan integrasi pihak ketiga.</p><p>Perhatikan bahwa <code>&lt;NuxtLink&gt;</code> tetap menghasilkan elemen <code>&lt;a&gt;</code> dengan atribut <code>href</code> yang sah. Hal ini penting untuk dua alasan sekaligus: mesin pencari bisa menelusuri tautan, dan pengguna bisa membuka halaman di tab baru dengan klik kanan tanpa kehilangan halaman yang sedang dibaca. Tautan yang dibuat dengan <code>@click</code> + <code>router.push</code> kehilangan kedua kemampuan tersebut, sehingga sebaiknya hanya dipakai ketika tujuannya memang bukan sekadar berpindah halaman.</p>'
    },
    {
      type: 'example',
      title: 'Tautan internal, tautan eksternal, dan perpindahan programatik',
      lang: 'html',
      output: false,
      code: `<!-- app/components/NavigasiKatalog.vue -->
<script setup lang="ts">
const q = ref('')

async function cari() {
  // query di URL: /produk?q=nuxt — bisa disalin dan dibagikan
  await navigateTo({ path: '/produk', query: { q: q.value || undefined } })
}

function keHalamanBantuan() {
  // tujuan di luar aplikasi wajib ditandai external
  navigateTo('https://nuxt.com/docs', { external: true })
}
</script>

<template>
  <nav>
    <NuxtLink to="/produk">Semua Produk</NuxtLink>
    <NuxtLink to="/tentang" active-class="aktif">Tentang</NuxtLink>
    <NuxtLink :to="{ path: '/produk', query: { urut: 'termurah' } }">
      Termurah
    </NuxtLink>
  </nav>
  <form @submit.prevent="cari">
    <input v-model="q" placeholder="Cari produk…" />
    <button type="submit">Cari</button>
    <button type="button" @click="keHalamanBantuan">Bantuan</button>
  </form>
</template>`,
      explain: [
        'Objek <code>:to</code> memungkinkan query dibentuk secara terstruktur sehingga tidak ada string yang disusun manual — menghindari kesalahan escape pada nilai berisi spasi.',
        '<code>active-class</code> mengganti kelas ketika URL sedang cocok, sehingga penanda menu tidak perlu dihitung sendiri di tiap halaman.',
        'Tanpa <code>{ external: true }</code>, Nuxt memperlakukan URL asing sebagai rute internal dan hasilnya adalah halaman 404 yang membingungkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Query string sebagai state yang bisa dibagikan</h3><p>State yang hilang setelah tab ditutup bukan state yang layak disimpan di memori semata. Ketika urutan daftar, kata kunci pencarian, atau halaman aktif menentukan apa yang dilihat pengguna, <b>nilainya harus hidup di URL</b> — dengan begitu tautan yang disalin ke rekan kerja membuka tampilan yang sama persis, tombol mundur bekerja sebagaimana diharapkan, dan refresh halaman tidak mengembalikan ke kondisi awal.</p><table><thead><tr><th>Kebutuhan</th><th>Contoh URL</th><th>Dibaca dari</th></tr></thead><tbody><tr><td>Pencarian</td><td><code>/produk?q=nuxt</code></td><td><code>route.query.q</code></td></tr><tr><td>Urutan</td><td><code>/produk?urut=termurah</code></td><td><code>route.query.urut</code></td></tr><tr><td>Halaman aktif</td><td><code>/artikel?halaman=3</code></td><td><code>route.query.halaman</code></td></tr><tr><td>Penanda posisi</td><td><code>/artikel#bagian-2</code></td><td><code>route.hash</code></td></tr></tbody></table><p>Perbedaan mendasar antara <code>params</code> dan <code>query</code>: <b>params menentukan <i>apa</i> yang dibuka</b> (produk mana), sedangkan <b>query menentukan <i>bagaimana</i> ia ditampilkan</i></b> (diurutkan menurut apa). Menempatkan nilai pada tempat yang salah membuat URL kehilangan makna.</p><p>Ukuran keberhasilan sebuah desain URL bisa diuji tanpa membuka kode: <b>salin URL, kirim ke perangkat lain, buka</b>. Bila tampilannya identik berarti seluruh state yang relevan sudah hidup di URL; bila berbeda, ada state tersembunyi di memori yang suatu saat akan hilang. Uji sesederhana ini menangkap lebih banyak bug daripada seluruh pemeriksaan otomatis yang pernah ditulis untuk topik navigasi.</p><p>Ada satu pengecualian yang layak dicatat: <b>data yang besar atau rahasia tidak boleh masuk URL</b>. Token sesi, daftar belanja panjang, dan isi dokumen termasuk kategori ini. Untuk kasus tersebut, simpan di cookie atau penyimpanan sisi server, dan gunakan query hanya untuk nilai kecil yang aman dibagikan.</p>'
    },
    {
      type: 'example',
      title: 'Mengikat filter ke URL dan menghidupkannya kembali',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/produk.vue -->
<script setup lang="ts">
const route = useRoute()
const router = useRouter()

// baca dari URL saat halaman dibuka — termasuk saat tautan dibagikan
const q = computed(() => String(route.query.q || ''))
const urut = computed(() => String(route.query.urut || 'terbaru'))

// tulis kembali ke URL tanpa menambah entri riwayat tiap ketikan
function perbaruiQuery(nilai: string, kunci: string) {
  const query = { ...route.query }
  if (nilai) query[kunci] = nilai
  else delete query[kunci]
  router.replace({ path: route.path, query })
}

const { data: produk, pending } = await useFetch('/api/produk', {
  query: { q: q, urut: urut },
  watch: [q, urut],
})
</script>

<template>
  <input :value="q" placeholder="Cari…" @input="perbaruiQuery($event.target.value, 'q')" />
  <select :value="urut" @change="perbaruiQuery($event.target.value, 'urut')">
    <option value="terbaru">Terbaru</option>
    <option value="termurah">Termurah</option>
  </select>
  <p v-if="pending">Memuat…</p>
  <ul v-else><li v-for="p in produk" :key="p.id">{{ p.nama }}</li></ul>
</template>`,
      explain: [
        '<code>computed</code> membaca langsung dari <code>route.query</code>, sehingga tombol mundur dan refresh otomatis mengembalikan tampilan yang sama — state tidak perlu disalin ke variabel lokal.',
        '<code>router.replace</code> menimpa URL alih-alih menambah riwayat; tanpa itu, setiap ketikan menciptakan satu entri dan tombol kembali menjadi tidak berguna.',
        'Memberi <code>watch</code> pada <code>useFetch</code> membuat permintaan berjalan ulang begitu query berubah, lengkap dengan status memuat yang bisa ditampilkan.'
      ]
    },
    {
      type: 'example',
      title: 'Perilaku pengguliran dan halaman 404 yang benar',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — pengguliran bawaan untuk seluruh rute
export default defineNuxtConfig({
  app: {
    router: {
      options: {
        scrollBehavior(to, from, savedPosition) {
          // kembali ke posisi tersimpan saat tombol mundur ditekan
          if (savedPosition) return savedPosition
          // selain itu, hormati penanda #bagian
          if (to.hash) return { el: to.hash, top: 80 }
          // perpindahan rute biasa: mulai dari atas
          return { left: 0, top: 0 }
        },
      },
    },
  },
})

// app/pages/[...slug].vue — jaring pengaman 404 di akhir sistem rute
<script setup lang="ts">
throw createError({
  statusCode: 404,
  statusMessage: 'Halaman tidak ditemukan',
  fatal: true,
})
</script>`,
      explain: [
        'Urutan prioritas di <code>scrollBehavior</code> penting: riwayat diutamakan agar tombol mundur terasa alami, lalu hash, lalu posisi paling atas.',
        'Offset <code>top: 80</code> menahan judul agar tidak tertutup header tetap — detail kecil yang membuat penautan internal terasa rapi.',
        '<code>fatal: true</code> menghentikan render sehingga pengguna benar-benar melihat <code>app/error.vue</code>, bukan halaman kosong yang diberi status 404 di belakang layar.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mini Project: Katalog Produk dengan filter di URL</h3><p>Proyek kecil ini menggabungkan seluruh isi pelajaran dalam tiga berkas: halaman daftar yang menyimpan pencarian dan urutan di query, halaman detail yang membaca parameter, serta tautan kartu yang membentuk URL dengan benar. Bila ketiganya berjalan, artinya alur navigasi sudah dikuasai — dan hal yang sama persis akan dipakai pada proyek akhir.</p><table><thead><tr><th>Berkas</th><th>Tanggung jawab</th><th>Konsep yang diuji</th></tr></thead><tbody><tr><td><code>app/pages/produk/index.vue</code></td><td>Daftar + filter</td><td>Query, <code>router.replace</code>, fetch berulang</td></tr><tr><td><code>app/pages/produk/[id].vue</code></td><td>Detail satu produk</td><td>Param, konversi tipe, 404 saat tidak ada</td></tr><tr><td><code>app/components/KartuProduk.vue</code></td><td>Kartu yang dapat diklik</td><td><code>NuxtLink</code> berbasis objek</td></tr></tbody></table><p>Urutan pengerjaannya menentukan keberhasilan: <b>daftar dulu, baru detail</b>. Dengan daftar yang sudah mengikat filter ke URL, pengujian bisa dilakukan dengan menyalin tautan ke tab baru dan memastikan tampilannya identik — sebuah kebiasaan pengujian yang jauh lebih cepat daripada mengklik ulang dari awal.</p>'
    },
    {
      type: 'example',
      title: 'Kartu produk yang membentuk URL parameter dengan benar',
      lang: 'html',
      output: false,
      code: `<!-- app/components/KartuProduk.vue -->
<script setup lang="ts">
defineProps<{
  id: number
  nama: string
  harga: number
  gambar?: string
}>()
</script>

<template>
  <article class="kartu">
    <!-- objek :to membuat URL dari data, bukan dari string rakitan -->
    <NuxtLink :to="{ path: '/produk/' + id }">
      <img v-if="gambar" :src="gambar" :alt="nama" loading="lazy" />
      <h3>{{ nama }}</h3>
      <p>Rp{{ harga.toLocaleString('id-ID') }}</p>
    </NuxtLink>
    <button @click="navigateTo({ path: '/produk/' + id, query: { dari: 'katalog' } })">
      Buka cepat
    </button>
  </article>
</template>`,
      explain: [
        'Membangun path dari data mencegah URL rusak ketika nama produk mengandung spasi atau karakter khusus — nilai diteruskan apa adanya dan diberi escape oleh router.',
        'Query <code>dari=katalog</code> menyimpan asal kedatangan, sehingga tombol kembali di halaman detail bisa mengembalikan pengguna ke posisi daftar yang tepat.',
        '<code>loading="lazy"</code> pada gambar menunda unduhan di luar viewport; pada daftar panjang ini mengurangi permintaan awal secara drastis.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Penjaga navigasi: menghentikan perpindahan sebelum terjadi</h3><p>Ada momen ketika halaman tujuan belum layak dibuka: sesi habis, keranjang kosong, atau pengguna belum melengkapi langkah sebelumnya. Bila perpindahan baru dihentikan setelah halaman tujuan mulai dirender, pengguna sempat melihat kilasan konten yang seharusnya tersembunyi. Karena itu Nuxt menyediakan <b>penjaga rute</b> yang berjalan sebelum perpindahan dikonfirmasi.</p><table><thead><tr><th>Tempat menulis</th><th>Cakupan</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><code>middleware/auth.ts</code> + <code>definePageMeta</code></td><td>Halaman yang ditandai saja</td><td>Proteksi terarah, mudah dilacak</td></tr><tr><td><code>app/router.options.ts</code></td><td>Seluruh rute</td><td>Pengguliran dan perilaku global</td></tr><tr><td><code>router.beforeEach</code> di plugin</td><td>Seluruh rute, bisa asinkron</td><td>Pemeriksaan sesi lintas halaman</td></tr></tbody></table><p>Prinsip yang perlu dipegang: <b>penjaga boleh mengubah keputusan, bukan menyimpan state</b>. Bila ia menaruh data di variabel module-level, data itu bertahan antar request pada mode server dan bocor ke pengguna lain. Simpan sesi di cookie atau composable yang reaktif, dan biarkan penjaga hanya membaca.</p>'
    },
    {
      type: 'example',
      title: 'Middleware satu kali pakai dengan fallback menuju login',
      lang: 'typescript',
      output: false,
      code: `// middleware/auth.ts — hanya berjalan untuk halaman yang menandainya
export default defineNuxtRouteMiddleware((to) => {
  const sesi = useSesi()

  // belum login: paksa ke login, sampaikan tujuan agar bisa dilanjutkan
  if (!sesi.terautentikasi) {
    return navigateTo({
      path: '/login',
      query: { lanjut: to.fullPath },
    })
  }

  // sudah login tapi membuka halaman login: kembalikan ke beranda
  if (to.path === '/login') return navigateTo('/')
})

// app/pages/dasbor/layout.vue — halaman yang dijaga
<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
</script>`,
      explain: [
        'Middleware berjalan di server untuk navigasi pertama dan di klien untuk navigasi berikutnya, sehingga pemeriksaan sesi tidak pernah bolos.',
        'Mengirim <code>lanjut=fullPath</code> memungkinkan pengguna kembali ke tujuan aslinya setelah login — pengalaman yang jauh lebih baik daripada selalu mendarat di beranda.',
        'Dua cabang return membuat middleware tetap murni: ia hanya menentukan ke mana pergi, tanpa mengubah data apa pun.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: navigasi, query, dan tombol mundur dalam satu halaman',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  .bar button, .bar input, .bar select { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12.5px; color: #334155; }
  .bar button { font-weight: 700; cursor: pointer; }
  .bar button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .bar button:disabled { opacity: .4; cursor: not-allowed; }
  .addr { font-family: ui-monospace, monospace; font-size: 12px; background: #0f172a; color: #38bdf8; padding: 7px 9px; border-radius: 6px; margin-bottom: 8px; word-break: break-all; }
  .list { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; min-height: 110px; font-size: 12.5px; }
  .list li { padding: 3px 0; list-style: none; border-bottom: 1px dashed #e2e8f0; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Status halaman disimpan di URL, bukan di memori</h3>
<div class="bar">
  <input id="q" placeholder="Ketik untuk mencari…" />
  <select id="urut">
    <option value="terbaru">Terbaru</option>
    <option value="termurah">Termurah</option>
  </select>
  <button id="back" disabled>Mundur</button>
  <button id="share">Salin tautan</button>
</div>
<div class="addr" id="addr">/produk</div>
<ul class="list" id="list"></ul>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 4 langkah</b> — ubah pencarian, ubah urutan, tekan Mundur, lalu salin tautan.</div>
<script>
  var data = [
    { nama: 'Nuxt dalam Aksi', harga: 189000 },
    { nama: 'Vue 3 Composition', harga: 149000 },
    { nama: 'Nitro Server', harga: 129000 },
    { nama: 'Testing Vitest', harga: 99000 }
  ];
  var state = { q: '', urut: 'terbaru' };
  var history = [];
  var seen = {};

  function url() {
    var s = '/produk';
    var parts = [];
    if (state.q) parts.push('q=' + encodeURIComponent(state.q));
    if (state.urut !== 'terbaru') parts.push('urut=' + state.urut);
    if (parts.length) s += '?' + parts.join('&');
    return s;
  }

  function render() {
    document.getElementById('addr').textContent = url();
    var t = state.q.toLowerCase();
    var out = data.filter(function (d) { return d.nama.toLowerCase().indexOf(t) >= 0; });
    if (state.urut === 'termurah') out = out.slice().sort(function (a, b) { return a.harga - b.harga; });
    var html = '';
    for (var i = 0; i < out.length; i++) {
      html += '<li>' + out[i].nama + ' — Rp' + out[i].harga + '</li>';
    }
    document.getElementById('list').innerHTML = html || '<li>Tidak ada hasil.</li>';
    document.getElementById('back').disabled = history.length === 0;
    mark(state.q ? 'cari' : (state.urut !== 'terbaru' ? 'urut' : 'lihat'));
  }

  function mark(step) {
    seen[step] = true;
    var n = Object.keys(seen).length;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari 4 langkah</b> — ubah pencarian, ubah urutan, tekan Mundur, lalu salin tautan.';
  }

  function push() {
    history.push({ q: state.q, urut: state.urut });
  }

  document.getElementById('q').oninput = function () {
    push();
    state.q = this.value;
    render();
  };
  document.getElementById('urut').onchange = function () {
    push();
    state.urut = this.value;
    render();
  };
  document.getElementById('back').onclick = function () {
    var prev = history.pop();
    if (!prev) return;
    state = prev;
    document.getElementById('q').value = state.q;
    document.getElementById('urut').value = state.urut;
    render();
    mark('mundur');
  };
  document.getElementById('share').onclick = function () {
    mark('salin');
    document.getElementById('addr').textContent = url() + '   ← siap dibagikan';
  };
  render();
</script>
</body>
</html>`,
      hint: 'Ubah pencarian lalu tekan Mundur: URL ikut berubah dan riwayat benar-benar tertelusuri, persis perilaku router.setelah query diikat ke URL.'
    },
    {
      type: 'tip',
      title: 'Memilih antara membuka halaman baru dan menimpa yang sekarang',
      text: '<p>Gunakan <b>replace</b> ketika perpindahan adalah perbaikan dari keadaan yang sama: pencarian disempurnakan, filter ditambahkan, form gagal lalu dikirim ulang. Gunakan <b>push</b> (perilaku bawaan) ketika pengguna benar-benar maju ke tujuan baru — dari daftar ke detail, dari halaman satu ke halaman dua. Aturan ini membuat tombol kembali selalu terasa benar, dan itu merupakan salah satu indikator kualitas navigasi yang paling cepat dinilai pengguna.</p><p>Satu kebiasaan yang membantu: ketika menulis halaman baru, tanyakan <b>URL apa yang seharusnya terlihat</b> sebelum menulis satu baris template. Bila jawabannya masih kabur, biasanya state-nya sedang disimpan di tempat yang salah.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan navigasi yang paling sering muncul',
      text: '<ul><li><b>Memakai <code>&lt;a href&gt;</code> biasa untuk rute internal.</b> Setiap klik memuat ulang seluruh aplikasi dan membuang state. Gunakan <code>NuxtLink</code>; anchor biasa hanya untuk URL eksternal murni.</li><li><b>Menyusun URL dengan <code>\'</code> + nilai + <code>\'</code>.</b> Nilai berisi spasi, <code>&amp;</code>, atau <code>#</code> menghasilkan URL rusak. Serahkan pada router lewat objek <code>{ path, query }</code>.</li><li><b>Menyimpan pencarian di <code>ref</code> saja.</b> Refresh dan tombol mundur menghapusnya, dan tautan yang dibagikan membuka tampilan awal. URL adalah tempat penyimpanan yang benar.</li><li><b>Lupa <code>external: true</code>.</b> Nuxt sengaja menolak tujuan asing agar tidak ada tautan yang salah ditangani sebagai rute internal; tanpa opsi ini, pengguna berakhir di halaman 404.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['NuxtLink', 'Komponen tautan Nuxt yang menghasilkan anchor asli sekaligus menangani pemuatan halaman tanpa refresh penuh.'],
        ['navigateTo', 'Fungsi programatik untuk berpindah halaman; menerima path, objek rute, atau URL eksternal dengan opsi <code>replace</code> dan <code>external</code>.'],
        ['Query string', 'Bagian URL setelah tanda tanya yang menyimpan pasangan kunci-nilai, dipakai untuk filter, pencarian, dan status yang bisa dibagikan.'],
        ['route.params', 'Objek reaktif berisi segmen dinamis dari path; nilainya selalu string atau array.'],
        ['active-class', 'Kelas CSS yang diterapkan <code>NuxtLink</code> ketika URL halaman sedang cocok dengan tujuannya.'],
        ['Scroll behavior', 'Aturan pengguliran saat rute berganti: ke posisi tersimpan, ke penanda hash, atau ke paling atas.'],
        ['replace vs push', '<code>replace</code> menimpa entri riwayat, <code>push</code> menambahkannya; pilihan ini menentukan perilaku tombol mundur.'],
        ['404 catch-all', 'Berkas <code>[...slug].vue</code> di posisi terakhir sistem rute yang menangkap URL tak dikenal dan melempar error 404.'],
        ['fatal error', 'Opsi <code>createError({ fatal: true })</code> yang menghentikan render dan memaksa halaman error ditampilkan.'],
        ['Router options', 'Konfigurasi perilaku router di <code>nuxt.config.ts</code> atau <code>app/router.options.ts</code>, termasuk <code>scrollBehavior</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun halaman daftar dengan dua filter yang seluruhnya disimpan di query, lalu salin URL hasil pencarian ke tab baru dan pastikan tampilannya identik.</li><li>Tambahkan tombol Mundur pada simulasi konsep di atas dan amati kapan entri riwayat bertambah serta kapan ia justru ditimpa.</li><li>Buat halaman detail yang melempar <code>createError({ statusCode: 404 })</code> ketika ID tidak ditemukan, lalu buktikan lewat tab Network bahwa status responsnya benar-benar 404.</li><li><b>Checkpoint:</b> kamu bisa memilih <code>NuxtLink</code> atau <code>navigateTo</code> dengan tepat, mengikat state ke URL agar bisa dibagikan, mengatur <code>scrollBehavior</code>, serta menampilkan 404 yang benar tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    '<b><code>&lt;NuxtLink&gt;</code></b> untuk tautan yang berasal dari klik dan <b><code>navigateTo()</code></b> untuk perpindahan yang lahir dari logika; keduanya menolak URL eksternal kecuali diberi <code>{ external: true }</code>.',
    'State yang menentukan tampilan — pencarian, urutan, halaman — sebaiknya hidup di <b>query string</b> agar bisa dibagikan, bertahan saat refresh, dan selaras dengan tombol mundur.',
    'Tulis perubahan query dengan <b><code>router.replace</code></b> agar riwayat tidak membanjir, dan biarkan <code>useFetch</code> mengamati query agar data ikut dimuat ulang.',
    'Perilaku pengguliran diatur lewat <code>scrollBehavior</code>, sedangkan 404 ditangani berkas catch-all yang melempar <code>createError({ statusCode: 404 })</code>.'
  ]
});
