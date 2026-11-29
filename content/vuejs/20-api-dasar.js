/* ============================================================
   Pelajaran Vue.js — 20: Integrasi API: Fetch, Loading, Error & Empty State
   (Level 10 — API Integration)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'api-dasar',
  title: 'Integrasi API: Fetch, Loading, Error & Empty State',
  chapter: 'API Integration',
  duration: '15 menit',
  intro: [
    'Halaman yang hanya bagus saat koneksi lancar akan terasa murahan begitu server lambat atau gagal. <b>Integrasi API adalah tempat aplikasi web diuji kenyataannya</b>: data datang terlambat, datang salah format, datang kosong, atau tidak datang sama sekali. Vue tidak menyembunyikan kenyataan itu — ia hanya memastikan setiap kondisi punya tampilan yang disengaja.',
    'Pelajaran ini berangkat dari satu kebiasaan yang sering terlewat: <b>menyusun empat state UI sekaligus — loading, error, empty, dan data</b> — sebelum menulis satu baris <code>fetch</code> pun. Dari situ kita masuk ke kapan request dijalankan: pada <code>onMounted</code>, pada perubahan <code>route.params</code>, atau mengikuti nilai pencarian lewat <code>watch</code>, beserta alasan tegas kenapa <code>fetch()</code> tidak boleh dipanggil langsung di dalam setup komponen.',
    'Bagian akhir menangani dua masalah yang muncul begitu ada pencarian: <b>race condition</b> (respons lama tiba belakangan dan menimpa hasil baru) serta <b>request berlebihan</b> (satu huruf memicu satu request). Keduanya diselesaikan dengan <code>AbortController</code>, composable <code>useFetch</code> sederhana, dan debounce — ditutup simulasi interaktif berisi skeleton loading dan API latihan jsonplaceholder/PokeAPI.'
  ],
  objectives: [
    'Menyusun empat state UI (loading, error, empty, data) pada satu halaman beserta tampilan skeleton-nya',
    'Menjalankan <code>fetch</code> + <code>async/await</code> pada <code>onMounted</code> dan mengikuti <code>route.params</code> atau pencarian lewat <code>watch</code>',
    'Membuat composable <code>useFetch</code> sederhana yang mengembalikan refs siap pakai',
    'Mengakhiri request usang dengan <code>AbortController</code> dan menahan ledakan request memakai debounce'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat state UI: loading, error, empty, data</h3><p>Sebuah daftar dari API hanya bisa berada di salah satu dari empat kondisi ini. Menuliskannya sejak awal membuat tampilan tidak pernah "kosong tanpa penjelasan" — layar yang tampak macet hanyalah layar yang tidak punya state <code>loading</code>.</p><table><thead><tr><th>State</th><th>Nilai</th><th>Tampilan yang layak</th></tr></thead><tbody><tr><td><b>loading</b></td><td><code>loading = true</code></td><td>Skeleton (blok abu-abu berkedip), bukan layar putih polos; tombol ikut dinonaktifkan</td></tr><tr><td><b>error</b></td><td><code>error = "pesan"</code></td><td>Pesan manusiawi + tombol <b>Coba lagi</b>; jangan tampilkan <code>TypeError: Failed to fetch</code></td></tr><tr><td><b>empty</b></td><td>sukses, tapi <code>items.length === 0</code></td><td>"Belum ada data" dengan ajakan aksi; ini <b>bukan</b> error</td></tr><tr><td><b>data</b></td><td><code>items.length > 0</code></td><td>Daftar normal — satu-satunya kondisi yang sering dipikirkan duluan</td></tr></tbody></table><p><b>Kenapa fetch di <code>onMounted</code>, bukan langsung di setup?</b> Kode setup berjalan tepat sekali saat komponen dibuat, sebelum ia masuk DOM. Fetch di sana berarti: komponen menyiapkan tampilan sambil menunggu, tidak ada jeda untuk menampilkan skeleton, request tidak bisa dibatalkan saat pengguna segera berpindah halaman, dan logika pengujud sulit diuji. Setelah <code>onMounted</code>, DOM sudah ada, komponen sudah siap menerima hasil, dan <code>onUnmounted</code> menjadi tempat wajib membatalkan request.</p>'
    },
    {
      type: 'example',
      title: 'Fetch pada onMounted dengan empat state dan skeleton',
      lang: 'html',
      output: false,
      code: `<!-- src/views/PostList.vue -->
<template>
  <section>
    <!-- 1. loading: skeleton meniru bentuk akhir agar layout tidak melompat -->
    <ul v-if="loading" class="skeleton">
      <li v-for="n in 5" :key="n"><span class="bar w60"></span><span class="bar w40"></span></li>
    </ul>

    <!-- 2. error: pesan manusiawi + tombol coba lagi -->
    <div v-else-if="error" class="state-error">
      <p>{{ error }}</p>
      <button @click="muat">Coba lagi</button>
    </div>

    <!-- 3. empty: sukses tetapi tidak ada baris -->
    <p v-else-if="!posts.length" class="state-empty">
      Belum ada postingan. Jadilah penulis pertama.
    </p>

    <!-- 4. data -->
    <ul v-else class="posts">
      <li v-for="post in posts" :key="post.id">{{ post.title }}</li>
    </ul>
  </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const posts = ref([])
const loading = ref(false)
const error = ref(null)
let controller = null            // dipakai untuk membatalkan saat komponen dilepas

async function muat() {
  controller?.abort()            // request sebelumnya dibatalkan dulu
  controller = new AbortController()
  loading.value = true
  error.value = null
  try {
    const res = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=20', { signal: controller.signal })
    if (!res.ok) throw new Error('Server menjawab ' + res.status)
    posts.value = await res.json()
  } catch (e) {
    if (e.name !== 'AbortError') error.value = 'Gagal memuat postingan. Periksa koneksi lalu coba lagi.'
  } finally {
    loading.value = false
  }
}

onMounted(muat)
onUnmounted(() => controller?.abort())
</script>

<style scoped>
.skeleton li { padding: 10px 0; border-bottom: 1px solid #eee; }
.bar { display: block; height: 12px; border-radius: 4px; margin-bottom: 6px; background: linear-gradient(90deg, #eee, #f8f8f8, #eee); background-size: 200% 100%; animation: shimmer 1.2s infinite; }
.w60 { width: 60%; } .w40 { width: 40%; }
@keyframes shimmer { to { background-position: -200% 0; } }
</style>`,
      explain: [
        'Urutan <code>v-if</code> → <code>v-else-if</code> → <code>v-else</code> adalah penerapan langsung dari empat state: hanya satu yang aktif per waktu, sehingga tidak mungkin daftar tampil tanpa isi tanpa keterangan.',
        'Skeleton dibuat meniru bentuk akhir (lima baris dengan dua garis) sehingga halaman tidak melompat ketika data datang; animasi <code>shimmer</code> murni CSS dan tidak memengaruhi logika sama sekali.',
        'Pesan error ditulis ulang menjadi bahasa manusiawi — status HTTP dipakai hanya untuk pengembang lewat konsol, sementara pengguna melihat ajakan yang bisa ia lakukan: memeriksa koneksi dan menekan tombol coba lagi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kapan request dijalankan: mount, params, atau watch</h3><p>Setelah kebiasaan fetch-on-mount, pertanyaan berikutnya adalah <i>apa yang memicu request berikutnya</i>. Tiga pola paling umum, masing-masing dengan biaya yang berbeda:</p><table><thead><tr><th>Pola</th><th>Pemicu</th><th>Cocok untuk</th><th>Peringatan</th></tr></thead><tbody><tr><td><code>onMounted</code></td><td>Sekali, saat komponen masuk DOM</td><td>Daftar, dashboard, data statis per halaman</td><td>Tidak bereaksi saat <code>params</code> berubah pada komponen yang sama</td></tr><tr><td><code>watch</code> + <code>immediate: true</code></td><td>Mount <i>dan</i> setiap perubahan sumber</td><td>Detail berdasarkan <code>route.params.id</code>, filter</td><td>Awali nilai lama dulu dibersihkan; siapkan <code>AbortController</code></td></tr><tr><td><code>watch</code> + debounce</td><td>Nilai berubah, ditunda beberapa ratus ms</td><td>Pencarian bebas (<code>?q=</code>)</td><td>Tanpa debounce, satu huruf = satu request</td></tr></tbody></table><p>Detail route adalah jebakan paling sering: pengguna membuka <code>/users/1</code> lalu <code>/users/2</code>. Bila keduanya memakai komponen yang sama, Vue <b>tidak</b> membangunnya ulang — <code>onMounted</code> tidak dipanggil lagi dan layar tetap menampilkan user pertama. <code>watch</code> pada <code>route.params.id</code> adalah obatnya.</p>'
    },
    {
      type: 'example',
      title: 'Mengikuti route params dengan watch + immediate',
      lang: 'html',
      output: false,
      code: `<!-- src/views/UserDetail.vue — rute: /users/:id -->
<template>
  <article>
    <p v-if="loading">Memuat profil…</p>
    <div v-else-if="error" class="state-error">{{ error }}</div>
    <template v-else-if="user">
      <h1>{{ user.name }}</h1> <p>{{ user.email }}</p>
    </template>
    <p v-else>Pengguna tidak ditemukan.</p>
  </article>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const user = ref(null)
const loading = ref(false)
const error = ref(null)
let controller = null

async function ambilUser(id) {
  controller?.abort()
  controller = new AbortController()
  loading.value = true; error.value = null
  user.value = null               // data lama dibersihkan agar tidak sesaat tampil basi
  try {
    const res = await fetch('/api/users/' + id, { signal: controller.signal })
    if (res.status === 404) return void (user.value = null)
    if (!res.ok) throw new Error('Server menjawab ' + res.status)
    user.value = await res.json()
  } catch (e) {
    if (e.name !== 'AbortError') error.value = 'Profil gagal dimuat. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}

// immediate: true => berjalan juga saat pertama kali mount
watch(() => route.params.id, ambilUser, { immediate: true })

onUnmounted(() => controller?.abort())
</script>`,
      explain: [
        'Sumber <code>watch</code> adalah getter <code>() => route.params.id</code>, bukan objek <code>route</code> seluruhnya — dengan begitu perubahan query atau hash tidak ikut memicu request yang tidak perlu.',
        'Opsi <code>immediate: true</code> membuat watcher berjalan tepat pada saat setup, sehingga tidak perlu memanggil <code>ambilUser()</code> dua kali (sekali manual, sekali oleh watcher).',
        'Baris <code>user.value = null</code> sebelum request adalah detail kecil berdampak besar: tanpanya, pengguna melihat profil orang lama sementara URL sudah berubah — data basi yang sering dikira bug.'
      ]
    },
    {
      type: 'example',
      title: 'Composable useFetch: logika request menjadi paket reusable',
      lang: 'javascript',
      output: false,
      code: `// src/composables/useFetch.js
import { ref, watch, unref, isRef } from 'vue'

export function useFetch(url, { immediate = true, transform = (d) => d } = {}) {
  const data = ref(null)
  const error = ref(null)
  const loading = ref(false)
  let controller = null

  async function execute() {
    controller?.abort()
    controller = new AbortController()
    loading.value = true
    error.value = null
    try {
      const res = await fetch(unref(url), { signal: controller.signal })
      if (!res.ok) throw new Error('Server menjawab ' + res.status)
      data.value = transform(await res.json())
    } catch (e) {
      if (e.name !== 'AbortError') error.value = e.message
    } finally {
      loading.value = false
    }
  }

  // url ternyata ref? ubah nilainya berarti request ulang
  if (isRef(url)) watch(url, execute, { immediate })
  else if (immediate) execute()

  return { data, error, loading, execute, abort: () => controller?.abort() }
}`,
      explain: [
        'Komponen tidak lagi menulis urutan loading/error/catch; ia cukup memanggil <code>useFetch(url)</code> dan merender empat refs yang dikembalikan — logika identik di daftar, detail, dan dashboard tidak ditulis ulang.',
        '<code>unref(url)</code> membuat composable menerima string biasa maupun ref; cabang <code>isRef(url)</code> menentukan apakah ada watcher yang perlu dipasang untuk merespons perubahan.',
        'Opsi <code>transform</code> memindahkan pemetaan data (misal menyusun ulang field server) ke komposabel, sehingga komponen menerima bentuk yang siap dirender dan fungsi murni itu mudah diuji dengan Vitest.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Race condition, AbortController, dan debounce</h3><p>Pencarian bebas adalah pabrik race condition. Pengguna mengetik <code>vue</code>, lalu <code>vue r</code>, lalu <code>vue ro</code>; tiga request berjalan bersamaan dan bisa tiba <b>berurutan terbalik</b>. Bila respons pertama paling lambat, hasil "vue" menimpa hasil "vue ro" — layar menampilkan data yang sudah tidak relevan, tanpa error apa pun.</p><table><thead><tr><th>Masalah</th><th>Gejala</th><th>Obat</th></tr></thead><tbody><tr><td>Race condition</td><td>Hasil lama menimpa hasil baru</td><td><code>AbortController</code> — batalkan request lama sebelum memulai yang baru</td></tr><tr><td>Request berlebihan</td><td>1 huruf = 1 request; server terbebani</td><td>Debounce — jalankan setelah pengguna berhenti mengetik ±300ms</td></tr><tr><td>Request yatim</td><td>Respons datang untuk komponen yang sudah ditutup</td><td><code>onUnmounted(() => controller.abort())</code></td></tr><tr><td>Hasil salah urutan</td><td>Respon cepat datang belakangan</td><td>Abalkan lama <i>atau</i> abaikan bila <code>requestId</code> bukan yang terbaru</td></tr></tbody></table><p>Debounce dan Abort bekerja saling melengkapi: debounce <b>mengurangi</b> jumlah request, Abort menjamin request yang tetap terjadi tidak saling menimpa. Untuk latihan, dua API publik sangat cocok karena tidak butuh kunci: <code>jsonplaceholder.typicode.com</code> untuk CRUD dan <code>pokeapi.co</code> untuk pencarian dengan respons beragam.</p>'
    },
    {
      type: 'example',
      title: 'Pencarian dengan debounce dan AbortController',
      lang: 'html',
      output: false,
      code: `<!-- src/components/SearchBox.vue -->
<template>
  <input v-model="keyword" placeholder="Cari pokemon…" />
  <p v-if="loading">Mencari…</p>
  <ul v-else>
    <li v-for="p in results" :key="p.name">{{ p.name }}</li>
    <li v-if="keyword && !results.length" class="empty">Tidak ada hasil untuk "{{ keyword }}".</li>
  </ul>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'

const keyword = ref('')
const results = ref([])
const loading = ref(false)
let controller = null
let timer = null                     // penanda debounce

watch(keyword, (q) => {
  clearTimeout(timer)                 // setiap ketikan membatalkan jadwal sebelumnya
  if (!q.trim()) { results.value = []; return }
  timer = setTimeout(() => cari(q.trim()), 350)
})

async function cari(q) {
  controller?.abort()                // hanya request terakhir yang boleh hidup
  controller = new AbortController()
  loading.value = true
  try {
    const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1200', { signal: controller.signal })
    const json = await res.json()
    results.value = json.results.filter((p) => p.name.includes(q.toLowerCase())).slice(0, 8)
  } catch (e) {
    if (e.name !== 'AbortError') results.value = []
  } finally {
    loading.value = false
  }
}

onUnmounted(() => { clearTimeout(timer); controller?.abort() })
</script>`,
      explain: [
        'Debounce menahan request sampai jeda 350ms tanpa ketikan baru; dengan asumsi kecepatan mengetik biasa, sepuluh huruf yang tadinya sepuluh request menjadi satu request terakhir.',
        '<code>AbortController</code> mengurus sisa masalahnya: ketika jadwal debounce memicu <code>cari()</code> untuk ketikan berikutnya, request sebelumnya dihentikan sehingga respons lama tidak sempat menimpa hasil baru.',
        'Baris <code>onUnmounted</code> membersihkan dua antrian sekaligus — timer debounce dan request aktif — karena keduanya akan menulis ke state komponen yang sudah tidak ada di DOM.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: empat state UI, skeleton, debounce, dan race condition',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 10px 0 6px; font-size: 11.5px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .btn { padding: 7px 12px; border: 0; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 700; cursor: pointer; font-size: 12px; }
  .btn.ghost { background: #fff; border: 1px solid #cbd5e1; color: #334155; }
  .btn.danger { background: #fee2e2; color: #b91c1c; }
  .btn:disabled { opacity: .45; cursor: not-allowed; }
  input { width: 100%; box-sizing: border-box; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; }
  .badge { display: inline-block; padding: 1px 9px; border-radius: 9999px; font-size: 10px; font-weight: 800; color: #fff; background: #94a3b8; }
  .badge.loading { background: #f59e0b; } .badge.error { background: #ef4444; }
  .badge.empty { background: #8b5cf6; } .badge.data { background: #16a34a; }
  .list { list-style: none; margin: 8px 0 0; padding: 0; min-height: 96px; }
  .list li { padding: 6px 8px; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 5px; background: #fff; font-size: 12.5px; display: flex; justify-content: space-between; }
  .sk li { border: 0; padding: 6px 0; display: block; }
  .bar { display: block; height: 12px; border-radius: 4px; margin-bottom: 6px; background: linear-gradient(90deg, #e2e8f0, #f8fafc, #e2e8f0); background-size: 200% 100%; animation: shimmer 1.1s infinite; }
  .w60 { width: 60%; } .w40 { width: 40%; }
  @keyframes shimmer { to { background-position: -200% 0; } }
  .msg { font-size: 12.5px; padding: 10px; border-radius: 6px; margin-top: 8px; }
  .msg.err { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
  .msg.empty { background: #f5f3ff; color: #6d28d9; border: 1px solid #ddd6fe; }
  .out { font-family: monospace; font-size: 11.5px; background: #0f172a; color: #a7f3d0; border-radius: 6px; padding: 7px 8px; min-height: 60px; white-space: pre-wrap; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
  .hintline { font-size: 11.5px; color: #64748b; margin: 6px 0 0; }
</style>
</head>
<body>
<h3>Simulasi fetch: loading → data / error / empty</h3>
<div class="grid">
  <div class="card">
    <h4>1. Empat state UI <span class="badge loading" id="state">idle</span></h4>
    <div class="bar" style="width:100%"></div>
    <button class="btn" id="btnLoad">Muat data</button>
    <button class="btn ghost" id="btnError">Simulasikan error 500</button>
    <button class="btn ghost" id="btnEmpty">Simulasikan respons kosong</button>
    <ul class="list sk" id="list"></ul>
    <p class="hintline">Skeleton tampil selama loading — bukan layar kosong.</p>
    <h4>2. Route params berubah</h4>
    <div id="nav" style="display:flex;gap:6px"></div>
    <div class="out" id="detail">Buka salah satu id — perhatikan watch(() => route.params.id).</div>
  </div>
  <div class="card">
    <h4>3. Pencarian: debounce + Abort</h4>
    <input id="q" placeholder="Ketik minimal 2 huruf, mis. ro" />
    <p class="hintline" id="deb">Debounce 350ms — request akan berjalan setelah berhenti mengetik.</p>
    <div class="out" id="search">Menunggu ketikan…</div>
    <h4>4. Race condition</h4>
    <button class="btn danger" id="btnRace">Kirim 3 request (latensi terbalik)</button>
    <div class="out" id="race">Belum ada request dikirim.</div>
  </div>
</div>
<div class="foot" id="foot">Belum ada yang dicoba — mulai dari tombol <b>Muat data</b>.</div>
<script>
  var tried = {};
  var LABELS = ['state UI', 'route params', 'debounce', 'race condition', 'error & empty'];
  function mark(k, note) {
    tried[k] = true;
    var done = [];
    for (var i = 0; i < LABELS.length; i++) if (tried['k' + i]) done.push(LABELS[i]);
    document.getElementById('foot').innerHTML = (note || '') +
      '  ·  Sudah dicoba: <b>' + done.length + ' dari ' + LABELS.length + '</b> (' + done.join(', ') + ')';
  }
  var $ = (id) => document.getElementById(id);
  var DB = [
    { id: 1, name: 'Vue.js', tag: 'framework' }, { id: 2, name: 'Pinia', tag: 'state' },
    { id: 3, name: 'Vue Router', tag: 'routing' }, { id: 4, name: 'Vite', tag: 'tooling' }
  ];

  function setState(name) { $('state').textContent = name; $('state').className = 'badge ' + name; }
  /* ---- 1. empat state ---- */
  function load(mode) {
    setState('loading');
    var ul = $('list');
    ul.className = 'list sk';
    var sk = '';
    for (var s = 0; s < 3; s++) sk += '<li><span class="bar w60"></span><span class="bar w40"></span></li>';
    ul.innerHTML = sk;
    setTimeout(function () {
      if (mode !== 'data') {
        setState(mode);
        ul.className = 'list';
        ul.innerHTML = mode === 'error'
          ? '<li class="msg err">Gagal memuat data. Periksa koneksi lalu tekan <b>Coba lagi</b>.</li>'
          : '<li class="msg empty">Belum ada data. Jadilah yang pertama menambahkan.</li>';
        mark('k4', mode === 'error'
          ? 'Error state memakai pesan manusiawi + tombol coba lagi, bukan teks mentah fetch.'
          : 'Respons sukses dengan 0 baris = empty state, bukan error.');
        return;
      }
      setState('data');
      var html = '';
      for (var i = 0; i < DB.length; i++) html += '<li><span>' + DB[i].name + '</span><span>' + DB[i].tag + '</span></li>';
      ul.className = 'list'; ul.innerHTML = html;
      mark('k0', 'Loading (skeleton) berubah menjadi data setelah respons sukses.');
    }, 850);
  }
  $('btnLoad').onclick = function () { load('data'); };
  $('btnError').onclick = function () { load('error'); };
  $('btnEmpty').onclick = function () { load('empty'); };

  /* ---- 2. route params ---- */
  var current = 1;
  function renderNav() {
    var html = '';
    for (var i = 1; i <= 3; i++) html += '<button class="btn ' + (current === i ? '' : 'ghost') +
      '" data-id="' + i + '">/users/' + i + '</button>';
    $('nav').innerHTML = html;
    var btns = $('nav').querySelectorAll('button');
    for (var j = 0; j < btns.length; j++) btns[j].onclick = function () {
      current = parseInt(this.dataset.id, 10);
      $('detail').textContent = 'loading…  watch(() => route.params.id) terpicu untuk id=' + current;
      setTimeout(function () {
        $('detail').textContent = 'GET /api/users/' + current + '  →  { id: ' + current + ', name: "Pengguna ' + current + '" }';
      }, 500);
      renderNav();
      mark('k1', 'Params berubah tanpa mount ulang — watch immediate yang memanggil ulang fetch.');
    };
  }
  renderNav();
  /* ---- 3. debounce ---- */
  var timer = null;
  $('q').oninput = function () {
    var val = this.value;
    clearTimeout(timer);
    if (val.length < 2) { $('search').textContent = 'Mengetik… (belum ada request)'; return; }
    $('deb').textContent = 'Menahan request… jadwal baru setiap ketikan (debounce 350ms)';
    $('search').textContent = 'menunggu jeda 350ms…';
    timer = setTimeout(function () {
      $('deb').textContent = 'Jadwal habis → fetch berjalan 1x untuk "' + val + '"';
      $('search').textContent = 'GET /api/search?q=' + val + '  →  hasil disaring dari ' + DB.length + ' data';
      mark('k2', '10 ketikan menghasilkan 1 request karena timer di-reset setiap karakter.');
    }, 350);
  };

  /* ---- 4. race condition ---- */
  $('btnRace').onclick = function () {
    var log = $('race');
    log.textContent = 'request #1 (latensi 900ms, paling lambat)\\n' +
                      'request #2 (latensi 600ms)\\nrequest #3 (latensi 300ms, paling cepat)\\n';
    function selesai(n, ms) { log.textContent += '→ respons #' + n + ' tiba (' + ms + 'ms)  [MENIMPA hasil — inilah bug race condition]\\n'; }
    setTimeout(function () { selesai(3, 300); }, 300);
    setTimeout(function () { selesai(2, 600); }, 600);
    setTimeout(function () {
      selesai(1, 900);
      mark('k3', 'Respons #1 tiba terakhir dan menimpa — inilah yang dicegah AbortController.');
    }, 900);
  };
</script>
</body>
</html>`,
      hint: 'Tekan tiap tombol dan perhatikan chip state berubah loading → data/error/empty, lalu buktikan debounce menggabungkan banyak ketikan jadi satu request serta respons pertama pada simulasi race justru tiba paling akhir.'
    },
    {
      type: 'tip',
      title: 'Menulis pesan error yang manusiawi',
      text: '<ol><li><b>Pisahkan pesan untuk pengguna dan untuk pengembang.</b> Pengguna melihat "Gagal memuat data. Coba lagi dalam beberapa detik."; detail <code>res.status</code> dan URL dicatat ke konsol atau error monitoring.</li><li><b>Bedakan penyebab:</b> jaringan putus ("Tidak ada koneksi internet"), 404 ("Data yang dicari sudah tidak tersedia"), 500 ("Server sedang bermasalah — coba lagi nanti"), dan timeout ("Respons terlalu lama"). Satu pesan untuk semuanya membuat pengguna menebak-nebak.</li><li><b>Selalu sediakan jalan keluar:</b> tombol coba lagi pada error state, dan pada empty state beri ajakan aksi (tulis postingan pertama, ubah kata kunci). Layar buntu tanpa tombol adalah ujung dari keempat state ini.</li><li><b>Latihan dengan API nyata:</b> <code>jsonplaceholder.typicode.com</code> untuk daftar/CRUD dan <code>pokeapi.co</code> untuk pencarian; keduanya tanpa kunci sehingga bisa langsung dicoba di proyek latihan.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan fetch di Vue',
      text: '<ul><li><b>Memanggil <code>fetch()</code> langsung di setup.</b> Setup berjalan sebelum komponen masuk DOM: tidak ada momen menampilkan skeleton, request tidak terikat siklus hidup, dan saat komponen dilepas respons tetap datang lalu menulis ke state yang sudah tidak dipakai.</li><li><b>Mengabaikan <code>res.ok</code>.</b> <code>fetch</code> hanya menolak saat jaringan benar-benar gagal; respons 404 atau 500 tetap dianggap sukses, sehingga <code>res.json()</code> menghasilkan objek error yang tampil sebagai daftar kosong.</li><li><b>Lupa empty state.</b> Kode yang hanya menulis loading dan error membuat layar kosong tanpa keterangan saat API berhasil tetapi mengembalikan <code>[]</code> — pengguna mengira aplikasinya rusak.</li><li><b>Menyimpan hasil request usang.</b> Tanpa <code>AbortController</code> (atau penanda request terbaru), respons lama bisa tiba setelah yang baru dan mengembalikan tampilan ke data lama — bug yang tidak muncul di test lokal berlatensi nol.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Fetch API', 'API bawaan browser untuk request HTTP, dipakai dengan <code>async/await</code> dan mengembalikan objek <code>Response</code> yang harus diperiksa <code>ok</code>-nya.'],
        ['Loading state', 'Penanda boolean bahwa request sedang berjalan; tampilannya berupa skeleton atau spinner, bukan layar kosong.'],
        ['Error state', 'Kondisi request gagal yang menampilkan pesan manusiawi dan aksi pemulihan seperti tombol coba lagi.'],
        ['Empty state', 'Kondisi request sukses tetapi hasilnya kosong; dibedakan dari error karena datanya valid.'],
        ['Race condition', 'Situasi dua request berjalan bersamaan sehingga respons lama tiba belakangan dan menimpa hasil yang lebih baru.'],
        ['<code>AbortController</code>', 'Objek pembatal request: hasilnya bisa diberikan ke <code>fetch({ signal })</code> lalu dipanggil <code>abort()</code> sehingga respons dibuang dan errornya bernama <code>AbortError</code>.'],
        ['Debounce', 'Menunda pemanggilan fungsi sampai jeda tertentu tanpa panggilan baru; lazim 250–400ms untuk pencarian.'],
        ['Composable', 'Fungsi <code>useXxx()</code> berisi logika reusable yang mengembalikan refs; <code>useFetch</code> adalah salah satu wujudnya.'],
        ['Skeleton loading', 'Kerangka abu-abu berkedip yang meniru bentuk akhir konten sehingga tata letak tidak melompat saat data datang.'],
        ['Route watcher', '<code>watch</code> pada <code>route.params</code>/<code>route.query</code> untuk memicu request ulang ketika URL berubah pada komponen yang sama.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat halaman <code>PostList.vue</code> yang memuat 20 post dari jsonplaceholder pada <code>onMounted</code>, lengkap dengan keempat state: skeleton, pesan error + tombol coba lagi, empty state, dan daftar. Uji dengan mematikan jaringan lewat tab Network di DevTools.</li><li>Tulis composable <code>useFetch(url)</code> yang mengembalikan <code>{ data, error, loading, execute }</code>, lalu pakai dua kali di halaman berbeda untuk membuktikan logikanya benar-benar reusable dan tidak saling mengganggu.</li><li>Implementasikan pencarian di PokeAPI dengan debounce 350ms dan <code>AbortController</code>; buktikan di tab Network bahwa ketikan cepat hanya menyisakan satu request aktif.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan alasan fetch diletakkan di <code>onMounted</code>, menyusun empat state UI termasuk skeleton, mengikuti perubahan route params dengan <code>watch</code>, serta mencegah race condition pada pencarian.</li></ol>'
    }
  ],
  recap: [
    'Setiap request hanya punya <b>empat kemungkinan tampilan</b> — loading (skeleton), error (pesan manusiawi + tombol coba lagi), empty (sukses tanpa isi), dan data — dan keempatnya disusun sebelum logika fetch ditulis.',
    '<code>fetch</code> dijalankan di <b><code>onMounted</code></b>, bukan di setup; perubahan <code>route.params</code> dan nilai pencarian ditangani <code>watch</code> (dengan <code>immediate: true</code> bila perlu sejak awal).',
    'Logika request yang dipakai lintas halaman dipindahkan ke <b>composable</b> seperti <code>useFetch</code> yang mengembalikan refs siap pakai.',
    '<b><code>AbortController</code> menghentikan request usang</b> dan <b>debounce</b> menahan ledakan ketikan; keduanya berpasangan, dibersihkan di <code>onUnmounted</code>, dan wajib memeriksa <code>res.ok</code> sebelum memproses data.'
  ]
});
