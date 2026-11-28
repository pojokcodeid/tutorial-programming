/* ============================================================
   Pelajaran Vue.js — 15: Lifecycle & Side Effects
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'lifecycle',
  title: 'Lifecycle & Side Effects',
  chapter: 'Composition API',
  duration: '16 menit',
  intro: [
    'Setiap komponen Vue melewati perjalanan yang sama: dibuat, dirender ke DOM, diperbarui saat data berubah, lalu dilepas ketika tidak lagi dibutuhkan. Perjalanan itu punya pemberhentian resmi yang disebut <b>lifecycle hook</b> — tempat di mana kode kamu diizinkan ikut campur. Memahami urutannya berarti kamu tahu kapan sebuah elemen benar-benar boleh disentuh, dan kapan semua itu dibersihkan.',
    'Di sinilah konsep <b>side effect</b> muncul: timer yang berjalan, event listener yang menempel, request jaringan yang menggantung, atau DOM yang kamu ukur dan gulirkan. Side effect bukan masalah selama ia dipasang di tempat yang tepat <i>dan dilepas kembali</i> saat komponen pergi. Komponen yang lupa melepas timer adalah sumber bug klasik: log yang terus berjalan setelah panel ditutup, listener ganda, sampai memory leak di aplikasi yang dipakai berjam-jam.',
    'Pelajaran ini memetakan seluruh hook dari <code>onBeforeMount</code> sampai <code>onUnmounted</code>, termasuk hook khusus <code><KeepAlive></code> dan penangkapan error. Kamu juga akan mempelajari <b>template refs</b> untuk menyentuh elemen DOM, <code>nextTick</code> untuk menunggu pembaruan selesai, memindahkan lifecycle ke dalam composable, dan menutup pelajaran dengan Mini Project <b>Live Clock & Dashboard Widget</b>.'
  ],
  objectives: [
    'Memeta urutan lifecycle komponen dan menempatkan tiap hook pada tahap yang benar',
    'Memasang dan melepas side effect — event listener, timer, dan fetch — tanpa membiarkan kebocoran',
    'Mengakses elemen DOM lewat template refs dan menunggu pembaruan DOM dengan nextTick',
    'Menulis composable yang membawa lifecycle-nya sendiri memakai onScopeDispose'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Diagram lifecycle: dari setup sampai unmount</h3><p>Vue menjalankan komponen dalam urutan tetap. Hook Composition API hanyalah fungsi callback yang kamu daftarkan <i>saat setup berjalan</i> — bukan dipanggil manual. Karena itu seluruh hook harus ditulis langsung di body <code><script setup></code>, bukan di dalam callback tombol.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 300" width="760" role="img" aria-label="Diagram lifecycle Vue: setup lalu mounted, updated, dan unmounted, ditambah hook KeepAlive serta error captured">
        <text x="16" y="26" class="u-title" text-anchor="start">Empat tahap utama lifecycle komponen Vue 3</text>
        <rect x="16" y="50" width="170" height="76" rx="8" class="u-hl"/>
        <text x="101" y="76" class="u-title" text-anchor="middle">1 · Setup</text>
        <text x="101" y="98" class="u-lbl" text-anchor="middle">setup() berjalan</text>
        <text x="101" y="116" class="u-lbl" text-anchor="middle">onBeforeMount()</text>
        <line x1="192" y1="88" x2="212" y2="88" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="216" y="50" width="170" height="76" rx="8" class="u-box"/>
        <text x="301" y="76" class="u-title" text-anchor="middle">2 · Mounted</text>
        <text x="301" y="98" class="u-lbl" text-anchor="middle">DOM pertama terpasang</text>
        <text x="301" y="116" class="u-lbl" text-anchor="middle">onMounted()</text>
        <line x1="392" y1="88" x2="412" y2="88" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="416" y="50" width="170" height="76" rx="8" class="u-box"/>
        <text x="501" y="76" class="u-title" text-anchor="middle">3 · Updated</text>
        <text x="501" y="98" class="u-lbl" text-anchor="middle">state berubah → render ulang</text>
        <text x="501" y="116" class="u-lbl" text-anchor="middle">onBefore/onUpdated()</text>
        <line x1="592" y1="88" x2="612" y2="88" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="616" y="50" width="128" height="76" rx="8" class="u-box"/>
        <text x="680" y="76" class="u-title" text-anchor="middle">4 · Unmounted</text>
        <text x="680" y="98" class="u-lbl" text-anchor="middle">onBeforeUnmount()</text>
        <text x="680" y="116" class="u-lbl" text-anchor="middle">onUnmounted()</text>
        <rect x="16" y="176" width="350" height="76" rx="8" class="u-box"/>
        <text x="191" y="202" class="u-title" text-anchor="middle">Dikurung <KeepAlive></text>
        <text x="191" y="224" class="u-lbl" text-anchor="middle">onActivated() · onDeactivated()</text>
        <text x="191" y="242" class="u-lbl" text-anchor="middle">komponen hidup tapi disembunyikan</text>
        <rect x="394" y="176" width="350" height="76" rx="8" class="u-box"/>
        <text x="569" y="202" class="u-title" text-anchor="middle">Error dari keturunan</text>
        <text x="569" y="224" class="u-lbl" text-anchor="middle">onErrorCaptured(err, instance, info)</text>
        <text x="569" y="242" class="u-lbl" text-anchor="middle">return false menghentikan error</text>
        <text x="380" y="284" class="u-lbl" text-anchor="middle">Updated bisa berulang tanpa batas; Unmounted hanya terjadi sekali</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 15.1</b> — Empat tahap utama plus dua jalur khusus: kurungan KeepAlive dan penangkapan error turunan.</figcaption></figure><p>Pola pentingnya: <b>mounted = DOM sudah ada</b>, <b>updated = DOM sudah ditulis ulang</b>, <b>unmounted = waktunya beres-beres</b>. Apa pun yang kamu pasang (listener, interval, observer), lepas pada pasangannya.</p>`
    },
    {
      type: 'text',
      html: '<h3>Peta hook dan tugasnya</h3><p>Sepuluh hook di bawah adalah yang paling sering dipakai di proyek nyata. Kolom "pasangan bersih-bersih" adalah aturan emasnya: setiap pemasangan side effect harus punya penyeimbang.</p><table><thead><tr><th>Hook</th><th>Kapan dipanggil</th><th>Umumnya dipakai untuk</th></tr></thead><tbody><tr><td><code>onBeforeMount</code></td><td>Sebelum DOM pertama dibuat</td><td>Persiapan state; DOM belum ada, jarang dipakai</td></tr><tr><td><code>onMounted</code></td><td>Setelah DOM terpasang</td><td>Akses elemen, fetch data, pasang listener/timer</td></tr><tr><td><code>onBeforeUpdate</code></td><td>Sebelum render ulang</td><td>Membaca kondisi lama (mis. diff jumlah baris)</td></tr><tr><td><code>onUpdated</code></td><td>Setelah DOM ditulis ulang</td><td>Mengukur hasil render, efek ketergantungan posisi</td></tr><tr><td><code>onBeforeUnmount</code></td><td>Sebelum komponen dilepas</td><td>Batalin timer, request, dan animasi</td></tr><tr><td><code>onUnmounted</code></td><td>Setelah komponen dilepas</td><td>Hapus listener global, konfirmasi bersih</td></tr><tr><td><code>onActivated</code></td><td>Ditampilkan kembali dari KeepAlive</td><td>Resume data, lanjutkan polling</td></tr><tr><td><code>onDeactivated</code></td><td>Disembunyikan oleh KeepAlive</td><td>Jeda polling <i>tanpa</i> unmount</td></tr><tr><td><code>onErrorCaptured</code></td><td>Ada error dari komponen anak</td><td>Error boundary, tampilkan panel cadangan</td></tr><tr><td><code>onScopeDispose</code></td><td>Scope aktif (umumnya komponen) dibuang</td><td>Cleanup di dalam composable</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Memasang dan melepas side effect: timer + listener',
      lang: 'javascript',
      output: false,
      code: `// src/components/LiveClock.vue
<template>
  <p class="clock">{{ jam }}</p>
  <button @click="paused = !paused">{{ paused ? 'Lanjut' : 'Jeda' }}</button>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, onUnmounted } from 'vue'

const jam = ref('--:--:--')
const paused = ref(false)
let timer = null // bukan reactive: tidak pernah tampil di template

function pad(n) { return String(n).padStart(2, '0') }

function start() {
  stop() // jangan pernah membiarkan dua interval hidup berdampingan
  timer = setInterval(() => {
    if (paused.value) return
    const d = new Date()
    jam.value = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
  }, 1000)
}

function stop() {
  if (!timer) return
  clearInterval(timer)
  timer = null
}

function onKey(e) {
  if (e.key === ' ') paused.value = !paused.value
}

onMounted(() => {
  start()                                   // DOM sudah ada, jam langsung terisi
  window.addEventListener('keydown', onKey)  // side effect kedua: listener global
})

onBeforeUnmount(() => stop())                              // timer dilepas lebih dulu
onUnmounted(() => window.removeEventListener('keydown', onKey)) // baru listener
</script>`,
      explain: [
        'Interval dan listener dipasang dalam satu blok <code>onMounted</code> dan dilepas pada dua hook penutup — pola pasangan ini membuat jejak pembersihan mudah diperiksa saat code review.',
        'Fungsi <code>stop()</code> dipanggil di awal <code>start()</code> sebagai pengaman: memanggil dua kali <code>onMounted</code> (mis. pada pengujian) tidak menghasilkan dua timer.',
        'Referensi <code>timer</code> disimpan sebagai variabel biasa, bukan <code>ref</code>, karena angka penanda timer tidak perlu dirender dan tidak perlu reaktivitas.'
      ]
    },
    {
      type: 'example',
      title: 'onBeforeUpdate, onUpdated, dan onErrorCaptured',
      lang: 'javascript',
      output: false,
      code: `// src/components/OrderList.vue
<template>
  <p v-if="fallback">Sebagian data gagal dirender — lihat konsol.</p>
  <ul ref="listEl">
    <li v-for="o in orders" :key="o.id">{{ o.total }}</li>
  </ul>
  <button @click="orders.reverse()">Balik urutan</button>
</template>

<script setup>
import { ref, onBeforeUpdate, onUpdated, onErrorCaptured } from 'vue'

const orders = ref([
  { id: 1, total: 120000 },
  { id: 2, total: 75000 },
  { id: 3, total: 40000 }
])
const listEl = ref(null)
const fallback = ref(false)
let prevCount = 0

onBeforeUpdate(() => {
  // DOM belum diubah — aman membaca keadaan lama
  prevCount = listEl.value?.children.length ?? 0
})

onUpdated(() => {
  // DOM sudah berisi hasil render terbaru
  const now = listEl.value?.children.length ?? 0
  if (now !== prevCount) console.log('Jumlah baris:', prevCount, '→', now)
})

onErrorCaptured((err, instance, info) => {
  console.warn('Error tertangkap di OrderList:', err.message, info)
  fallback.value = true
  return false // error TIDAK diteruskan ke komponen induk
})
</script>`,
      explain: [
        'Keduanya berpasangan: <code>onBeforeUpdate</code> menangkap keadaan sebelum render, <code>onUpdated</code> membaca hasilnya — membandingkan keduanya lebih berguna daripada merender ulang apa pun di dalam hook.',
        'Callback <code>onErrorCaptured</code> menerima tiga argumen: objek error, komponen tempat error terjadi, dan string info berisi jalur lengkap component tree dari Vue Devtools.',
        'Mengembalikan <code>false</code> menghentikan propagasi error; mengembalikan <code>true</code> atau tidak mengembalikan apa pun membuat error tetap naik ke global handler.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Template refs: menyentuh elemen DOM</h3><p>Kadang deklaratif saja tidak cukup — kamu perlu memanggil <code>focus()</code>, mengukur tinggi, atau menggulir ke bawah. Caranya dengan <b>template ref</b>: beri nama atribut <code>ref</code> pada elemen di template, lalu deklarasikan variabel dengan nama yang sama di script. Vue mengisi variabel itu dengan node DOM setelah elemen terpasang, dan mengosongkannya kembali saat komponen dilepas.</p><p>Dua perintang klasik muncul di sini. Pertama, <b>ref masih <code>null</code> selama setup</b> — DOM belum ada, jadi akses apa pun harus di dalam <code>onMounted</code> atau di belakang pengecekan <code>?.</code>. Kedama, <b>Vue menulis DOM secara asinkron</b>: begitu <code>messages.push(...)</code> dieksekusi, template belum tentu sudah menampilkan pesan baru. Untuk itu ada <code>nextTick()</code>, yang mengembalikan Promise yang tergenang tepat setelah Vue selesai memperbarui DOM.</p>'
    },
    {
      type: 'example',
      title: 'Template ref + nextTick: scroll ke pesan terbaru',
      lang: 'javascript',
      output: false,
      code: `// src/components/ChatPanel.vue
<template>
  <div class="log" ref="logEl">
    <p v-for="(m, i) in messages" :key="i">{{ m }}</p>
  </div>
  <button @click="send">Kirim pesan</button>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'

const logEl = ref(null)   // diisi Vue dengan <div class="log"> setelah mounted
const messages = ref(['Selamat datang di panel dukungan.'])

async function send() {
  messages.value.push('Pesan #' + (messages.value.length + 1))
  await nextTick()        // tunggu Vue menulis DOM
  logEl.value?.scrollTo({ top: logEl.value.scrollHeight, behavior: 'smooth' })
}

onMounted(async () => {
  await nextTick()
  logEl.value?.scrollTo({ top: logEl.value.scrollHeight })
})
</script>`,
      explain: [
        'Nama variabel <code>logEl</code> harus persis sama dengan nilai atribut <code>ref="logEl"</code>; kecocokan nama inilah yang membuat Vue mengikat elemen ke variabel.',
        'Tanpa <code>await nextTick()</code>, <code>scrollHeight</code> masih membaca tinggi DOM lama sehingga panel berhenti satu baris sebelum pesan terakhir.',
        'Operator <code>?.</code> membuat kode tetap aman saat ref belum terisi — misalnya saat fungsi dipanggil sebelum mounted atau setelah unmounted.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Lifecycle di dalam composable</h3><p>Composable adalah fungsi biasa, jadi ia tidak punya <code>this</code> dan tidak bisa memanggil <code>onMounted</code> semaunya. Syaratnya satu: composable harus dipanggil <i>selama</i> setup komponen berjalan, sehingga hook yang ia daftarkan ikut menempel pada komponen pemanggil. Pola ini yang membuat logic lintas komponen tetap punya pembersihannya sendiri.</p><p>Untuk cleanup di dalam composable, Vue menyediakan <code>onScopeDispose(fn)</code>: fungsi <code>fn</code> dijalankan ketika <i>scope</i> aktif dibuang — pada kasus biasa, scope itu adalah komponen yang sedang unmount. Ia lebih luas daripada <code>onUnmounted</code> karena juga bekerja di dalam scope non-komponen, seperti <code>effectScope()</code> atau composable bersarang.</p>'
    },
    {
      type: 'example',
      title: 'Composable yang membawa cleanup sendiri',
      lang: 'javascript',
      output: false,
      code: `// src/composables/useInterval.js
import { ref, onScopeDispose } from 'vue'

export function useInterval(callback, delay = 1000) {
  const isActive = ref(false)
  let timer = null

  function start() {
    if (timer) return
    isActive.value = true
    timer = setInterval(callback, delay)
  }

  function stop() {
    if (!timer) return
    clearInterval(timer)
    timer = null
    isActive.value = false
  }

  onScopeDispose(stop) // komponen pemanggil unmount → timer ikut berhenti
  return { isActive, start, stop }
}

// src/components/Ticker.vue
<script setup>
import { onMounted } from 'vue'
import { useInterval } from '@/composables/useInterval'

const { isActive, start, stop } = useInterval(() => {
  console.log('tick', new Date().toLocaleTimeString('id-ID'))
}, 1000)

onMounted(start)
</script>`,
      explain: [
        'Composable menyimpan logika sekaligus pembersihannya dalam satu tempat; pengguna tidak perlu tahu bahwa ada <code>setInterval</code> di balik layar untuk tetap aman.',
        '<code>onScopeDispose(stop)</code> menjamin tidak ada timer yatim: begitu Ticker dilepas, intervalnya berhenti otomatis tanpa kode tambahan di komponen.',
        'Mengembalikan <code>isActive</code> sebagai <code>ref</code> adalah kontrak composable yang sudah dibahas sebelumnya — state dirender sebagai ref agar consumer bisa menggunakannya di template.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: menjalankan lifecycle & membersihkan side effect',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 6px 12px;
          font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip:hover { border-color: #2563eb; }
  .chip:disabled { opacity: .4; cursor: not-allowed; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .chip.alt { background: #059669; border-color: #059669; color: #fff; }
  .cols { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 150px; }
  .card h4 { margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  #log { margin: 0; padding-left: 18px; height: 148px; overflow-y: auto; font-family: ui-monospace, Menlo, monospace; font-size: 11.5px; line-height: 1.6; }
  #log li.hook { color: #2563eb; }
  #log li.warn { color: #dc2626; }
  .stat { display: flex; justify-content: space-between; font-size: 12.5px; padding: 5px 0; border-bottom: 1px dashed #e2e8f0; }
  .stat b { font-family: ui-monospace, Menlo, monospace; }
  .state { display: inline-block; padding: 3px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; color: #fff; background: #94a3b8; margin-bottom: 8px; }
  .state.live { background: #059669; }
  .state.sleep { background: #d97706; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Widget dashboard: tombol memicu hook, log menunjukkan urutannya</h3>
<div class="chips">
  <button class="chip" id="btnMount">Mount</button>
  <button class="chip" id="btnUpdate">Ubah data</button>
  <button class="chip" id="btnToggle">Sembunyikan (KeepAlive)</button>
  <button class="chip" id="btnError">Lempar error</button>
  <button class="chip" id="btnUnmount">Unmount</button>
</div>
<div class="cols">
  <div class="card">
    <h4>Log hook</h4>
    <ol id="log"></ol>
  </div>
  <div class="card">
    <h4>Status widget</h4>
    <span class="state" id="state">belum dipasang</span>
    <div class="stat"><span>Jam tampil</span><b id="clock">--:--:--</b></div>
    <div class="stat"><span>Interval aktif</span><b id="timer">0 kali jalan</b></div>
    <div class="stat"><span>Listener keydown</span><b id="listener">0 terpasang</b></div>
    <div class="stat"><span>Data berubah</span><b id="updates">0×</b></div>
  </div>
</div>
<div class="foot" id="foot">Mulai dari <b>Mount</b> untuk melihat onBeforeMount → onMounted.</div>
<script>
  var mounted = false, active = true, ticks = 0, updates = 0, listener = false;
  var timer = null, count = 0;
  var tried = {};
  var logEl = document.getElementById('log');
  var foot = document.getElementById('foot');
  var stateEl = document.getElementById('state');
  var notes = {
    mount: 'onMounted: DOM sudah ada — inilah saat yang benar untuk memasang listener dan interval.',
    update: 'onBeforeUpdate → render → onUpdated: hook updated hanya terjadi bila ada data reaktif yang berubah.',
    hide: 'onDeactivated: komponen tetap hidup, polling dijeda. Saat ditampilkan lagi, onActivated dipanggil.',
    error: 'onErrorCaptured menangkap error dari keturunan lalu memutus propagasinya.',
    unmount: 'onBeforeUnmount → onUnmounted: interval dan listener dilepas, tidak ada side effect yatim.',
    done: 'Semua skenario sudah dicoba — itulah daftar periksa lifecycle yang lengkap.'
  };

  function log(text, cls) {
    var li = document.createElement('li');
    if (cls) li.className = cls;
    li.textContent = text;
    logEl.appendChild(li);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function mark(key) {
    tried[key] = true;
    var total = Object.keys(tried).length;
    foot.innerHTML = notes[key] + '  ·  Skenario sudah dicoba: <b>' + total + ' dari 6</b>';
  }

  function paint() {
    stateEl.textContent = !mounted ? 'belum dipasang' : (active ? 'mounted & aktif' : 'activated (tersembunyi)');
    stateEl.className = 'state' + (!mounted ? '' : (active ? ' live' : ' sleep'));
    document.getElementById('timer').textContent = count + ' kali jalan';
    document.getElementById('listener').textContent = listener ? '1 terpasang' : '0 terpasang';
    document.getElementById('updates').textContent = updates + '×';
    document.getElementById('btnMount').disabled = mounted;
    document.getElementById('btnUnmount').disabled = !mounted;
    document.getElementById('btnUpdate').disabled = !mounted;
    document.getElementById('btnToggle').disabled = !mounted;
    document.getElementById('btnError').disabled = !mounted;
  }

  function startTimer() {
    if (timer) return;
    timer = setInterval(function () {
      count++;
      var d = new Date();
      function p(n) { return String(n).padStart(2, '0'); }
      document.getElementById('clock').textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
      ticks++;
    }, 1000);
  }

  function stopTimer() {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
  }

  document.getElementById('btnMount').onclick = function () {
    mounted = true; active = true;
    log('onBeforeMount()', 'hook');
    log('setup() → render → onMounted()', 'hook');
    startTimer();
    listener = true;
    paint(); mark('mount');
  };

  document.getElementById('btnUpdate').onclick = function () {
    updates++;
    log('state berubah → onBeforeUpdate()', 'hook');
    log('DOM ditulis ulang → onUpdated()', 'hook');
    paint(); mark('update');
  };

  document.getElementById('btnToggle').onclick = function () {
    active = !active;
    if (active) { log('onActivated() — polling dilanjutkan', 'hook'); startTimer(); }
    else { log('onDeactivated() — polling dijeda, komponen tetap hidup', 'hook'); stopTimer(); }
    paint(); mark('hide');
  };

  document.getElementById('btnError').onclick = function () {
    log('ERROR: Cannot read properties of null', 'warn');
    log('onErrorCaptured(err, instance, info) → return false', 'hook');
    log('error tidak diteruskan ke induk', 'hook');
    paint(); mark('error');
  };

  document.getElementById('btnUnmount').onclick = function () {
    log('onBeforeUnmount() — clearInterval dipanggil', 'hook');
    stopTimer();
    listener = false;
    log('onUnmounted() — listener dilepas, DOM dibuang', 'hook');
    mounted = false;
    paint(); mark('unmount');
    if (Object.keys(tried).length === 5) mark('done');
  };

  paint();
</script>
</body>
</html>`,
      hint: 'Ikuti urutannya: Mount → Ubah data → Sembunyikan → Lempar error → Unmount, lalu perhatikan kolom "Interval aktif" dan "Listener keydown" yang wajib kembali nol setelah unmount.'
    },
    {
      type: 'tip',
      title: 'Aturan pasangan: satu pemasangan, satu pelepasan',
      text: '<p>Setiap kali menulis <code>addEventListener</code>, <code>setInterval</code>, <code>observe</code>, <code>fetch</code> dengan AbortController, atau subscription WebSocket, tulis juga baris pembersihnya <b>di blok yang sama</b> sebelum berpindah ke kode lain. Praktik yang terbukti: kelompokkan logika berpasangan ke dalam composable seperti <code>useEventListener()</code> atau <code>useInterval()</code>, sehingga seluruh pembersihan berada di satu file dan komponen hanya memanggilnya.</p><p>Untuk memeriksanya, jalankan aplikasi, buka-tutup halaman berkali-kali, lalu lihat tab <i>Performance</i> atau <i>Memory</i> di Vue Devtools: jumlah listener dan timer seharusnya kembali ke titik awal.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan lifecycle yang paling sering muncul',
      text: '<ul><li><b>Mengakses DOM di luar <code>onMounted</code></b> — pada saat setup, <code>ref</code> masih <code>null</code> sehingga kamu akan bertemu <i>Cannot read properties of null</i>. Bila perlu, bungkus dengan <code>?.()</code> agar aman.</li><li><b>Lupa cleanup</b> — satu <code>setInterval</code> yang selamat dari unmount akan terus menggerogoti memori dan bisa menulis ke state komponen yang sudah mati. Selalu tanyakan: "apa pasangan bersih-bersihnya?"</li><li><b>Bekerja berat di <code>onUpdated</code></b> — hook ini dipanggil <i>setiap</i> render ulang. Mengubah state di dalamnya tanpa penjaga akan memicu render beruntun; bila memang wajib, jaga dengan syarat seperti <code>if (now !== prevCount)</code>.</li><li><b>Mengandalkan urutan antar komponen</b> — <code>onMounted</code> anak berjalan <i>sebelum</code> induk, sedangkan <code>onUnmounted</code> induk berjalan setelah anak. Karena itu komunikasi antar komponen sebaiknya lewat props, provide/inject, atau store, bukan lewat asumsi urutan hook.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Lifecycle hook', 'Fungsi callback yang didaftarkan selama setup lalu dipanggil Vue pada tahap tertentu, misalnya <code>onMounted</code>.'],
        ['Side effect', 'Interaksi komponen ke luar dirinya: timer, listener, request, dan penulisan DOM; wajib punya pasangan cleanup.'],
        ['onMounted', 'Hook yang dipanggil setelah DOM pertama terpasang — tempat yang benar untuk akses elemen dan fetch awal.'],
        ['Cleanup', 'Tindakan melepas apa pun yang dipasang side effect (clearInterval, removeEventListener, abort) saat komponen pergi.'],
        ['Template ref', 'Variabel ber nama sama dengan atribut <code>ref</code> pada elemen; diisi Vue dengan node DOM setelah mounted.'],
        ['nextTick', 'API yang mengembalikan Promise, tergenang setelah Vue selesai menulis DOM akibat perubahan state.'],
        ['onScopeDispose', 'Hook cleanup untuk scope aktif; pada praktiknya menjadi cara bersih-bersih baku di dalam composable.'],
        ['KeepAlive hooks', 'Pasangan <code>onActivated</code>/<code>onDeactivated</code> untuk komponen yang dikurung <code><KeepAlive></code> — disembunyikan, bukan dilepas.'],
        ['onErrorCaptured', 'Hook penangkap error dari komponen keturunan; mengembalikan <code>false</code> menghentikan propagasi error.'],
        ['Memory leak', 'Memori yang tidak pernah kembali karena side effect lama terus hidup setelah komponennya dilepas.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen <code>FocusInput</code> yang memanggil <code>input.focus()</code> tepat sekali di <code>onMounted</code>, lalu jalankan di browser dan buktikan lewat <i>Event Listeners</i> Devtools bahwa fokus benar-benar terpasang setelah DOM siap.</li><li>Tulis komponen <code>useMousePosition</code> berupa composable yang memasang <code>mousemove</code> pada <code>window</code> dan melepasnya dengan <code>onScopeDispose</code>; gunakan di dua komponen berbeda dan pastikan keduanya berhenti menyimpan listener setelah unmount.</li><li>Reka ulang Mini Project <b>Live Clock & Dashboard Widget</b>: jam realtime dengan interval, widget yang bisa disembunyikan memakai pola <code>onDeactivated</code>, state loading/error saat data disimulasikan, dan tombol yang membuktikan timer berhenti setelah unmount.</li><li><b>Checkpoint:</b> kamu bisa menyebutkan urutan empat tahap lifecycle, menunjukkan tempat yang benar untuk memasang dan melepas side effect, serta menjelaskan kapan <code>nextTick</code> dibutuhkan dibanding <code>onMounted</code>.</li></ol>'
    }
  ],
  recap: [
    'Lifecycle berjalan dalam empat tahap: <b>setup → mounted → updated → unmounted</b>, ditambah hook khusus <code>onActivated</code>/<code>onDeactivated</code> untuk KeepAlive dan <code>onErrorCaptured</code> untuk error turunan.',
    'Setiap side effect harus punya pasangan cleanup: listener di <code>onMounted</code> dilepas di <code>onUnmounted</code>, timer dibatalkan di <code>onBeforeUnmount</code>.',
    '<b>Template ref</b> mengisi variabel dengan node DOM setelah mounted; <code>nextTick()</code> dipakai ketika kamu butuh DOM yang sudah selesai ditulis ulang oleh Vue.',
    'Lifecycle bisa dipindahkan ke composable memakai <code>onScopeDispose</code>, sehingga logika reusable sekaligus membersihkan dirinya sendiri.'
  ]
});
