/* ============================================================
   Pelajaran Vue.js — 23: Transition, TransitionGroup & Custom Directive
   (Level 11 — Advanced Vue)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'transisi-direktif',
  title: 'Transition, TransitionGroup & Custom Directive',
  chapter: 'Advanced Vue',
  duration: '16 menit',
  intro: [
    'Ada satu momen yang membedakan antarmuka terasa "dihidupkan" atau terasa seperti lampu on/off: <b>perpindahan</b>. Saat modal muncul, saat tab berganti, saat notifikasi terhapus — tanpa transisi, mata pengguna kehilangan konteks tentang "dari mana datangnya" dan "ke mana perginya". Vue menyediakan komponen bawaan <code><Transition></code> sehingga kamu cukup menulis <i>state</i>-nya: menampilkan atau menyembunyikan, Vue yang mengatur penambahan kelas CSS di frame yang tepat.',
    '<b>Ada dua skala gerak yang berbeda.</b> Satu elemen masuk/keluar ditangani <code><Transition></code>; daftar yang anggotanya masuk, keluar, dan bergeser posisi ditangani <code><TransitionGroup></code>. Keduanya menempel pada mekanisme yang sama — enam kelas CSS berprefiks nama transisi, atau delapan hook JavaScript bila animasinya memang harus dihitung program.',
    'Pelajaran ini juga membahas sisi lain dari "menyentuh DOM": <b>custom directive</b>. Direktif bawaan (<code>v-if</code>, <code>v-for</code>, <code>v-model</code>) sudah menyelesaikan 95% kebutuhan; direktif kustom dipakai saat yang kamu butuhkan memang manipulasi DOM level rendah pada elemen polos, misalnya memfokuskan input saat dimasukkan atau menutup dropdown saat klik di luar.'
  ],
  objectives: [
    'Menerapkan <code><Transition></code> CSS dengan enam kelas <code>v-enter-*</code>/<code>v-leave-*</code>, nama transisi, dan mode <code>out-in</code>/<code>in-out</code>',
    'Menggunakan hook JavaScript transisi (<code>before-enter</code> sampai <code>leave-cancelled</code>) beserta <code>:css="false"</code> dan callback <code>done</code>',
    'Menganimasi daftar dengan <code><TransitionGroup></code> termasuk kelas perpindahan (<code>-move</code>) dan kunci yang wajib unik',
    'Menulis custom directive dengan siklus <code>created</code>/<code>mounted</code>/<code>updated</code>/<code>unmounted</code> serta memutuskan kapan direktif layak dipakai alih-alih komponen atau composable'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Transisi di Vue: enam kelas, satu ritme</h3><p><code><Transition></code> adalah komponen bawaan — tidak perlu diimpor, cukup bungkus satu elemen tunggal. Pemicunya hanya empat: <code>v-if</code>, <code>v-show</code>, komponen dinamis <code><component :is></code>, serta atribut <code>key</code>. Begitu elemen masuk atau keluar, Vue memasang dan melepas kelas secara berurutan:</p><table><thead><tr><th>Kelas</th><th>Momen</th><th>Isi yang biasanya ditulis</th></tr></thead><tbody><tr><td><code>v-enter-from</code></td><td>Satu frame sebelum elemen masuk DOM</td><td>Titik awal: <code>opacity: 0; transform: translateY(12px)</code></td></tr><tr><td><code>v-enter-active</code></td><td>Seluruh fase masuk</td><td><code>transition: all .3s ease</code> (durasi & easing)</td></tr><tr><td><code>v-enter-to</code></td><td>Satu frame setelah masuk</td><td>Tujuan akhir (sering sederhana saja)</td></tr><tr><td><code>v-leave-from</code></td><td>Saat fase keluar dimulai</td><td>Titik awal sebelum bergerak keluar</td></tr><tr><td><code>v-leave-active</code></td><td>Seluruh fase keluar</td><td><code>transition</code> untuk keluar, boleh beda durasi</td></tr><tr><td><code>v-leave-to</code></td><td>Satu frame setelah keluar dimulai</td><td>Kondisi akhir sebelum elemen dilepas</td></tr></tbody></table><p>Dengan <code>name="slide"</code>, keenam kelas itu menjadi <code>slide-enter-from</code>, <code>slide-enter-active</code>, dan seterusnya. Vue 3 juga menyediakan tiga kelas serupa untuk transisi pada render pertama (<code>appear</code>): <code>v-appear-from</code>, <code>v-appear-active</code>, <code>v-appear-to</code>. Sedangkan prop kustom <code>enter-active-class</code>, <code>leave-from-class</code>, dan sebagainya dipakai bila kamu menumpang pada library animasi pihak ketiga sehingga penamaannya bebas dari konvensi <code>v-*</code>.</p><p>Tiga jalur yang bisa dipilih: <b>CSS transition</b> (paling umum, murah di layout), <b>CSS animation</b> (<code>@keyframes</code>; <code>-from</code> baru dilepas setelah <code>animationend</code>), dan <b>JavaScript hooks</code> untuk animasi berbasis fisika atau data. Prioritaskan animasi <code>transform</code> dan <code>opacity</code> — keduanya tidak memicu ulang perhitungan layout dan bisa dipercepat GPU, sementara <code>height</code> atau <code>margin</code> memaksa browser menghitung ulang tata letak setiap frame.</p>'
    },
    {
      type: 'example',
      title: 'Transisi CSS dengan mode out-in dan appear',
      lang: 'html',
      output: false,
      code: `<!-- src/components/NoticeCard.vue -->
<template>
  <button @click="show = !show">Tampilkan notifikasi</button>

  <!-- mode="out-in": elemen lama selesai keluar dulu, baru yang baru masuk -->
  <Transition name="slide" mode="out-in" appear>
    <div v-if="show" class="notice">
      <b>Sinkronisasi berhasil</b>
      <p>Data terakhir diperbarui 2 menit lalu.</p>
    </div>
    <p v-else class="empty">Belum ada notifikasi.</p>
  </Transition>
</template>

<script setup>
import { ref } from 'vue'
const show = ref(false)
</script>

<style scoped>
.slide-enter-active { transition: all .3s cubic-bezier(.22, 1, .36, 1); }
.slide-leave-active { transition: all .18s ease-in; }

.slide-enter-from,
.slide-leave-to { opacity: 0; transform: translateY(10px); }

/* kelas kustom saat ingin menumpuk gaya pihak ketiga */
.slide-leave-to { transform: translateY(-6px); }
</style>`,
      explain: [
        '<code>mode="out-in"</code> menyelesaikan masalah dua elemen berdampingan: tanpanya, elemen lama dan baru berada di DOM bersamaan sehingga blok teks meloncat naik-turun — solusi klasiknya <code>position: absolute</code>, tetapi mode ini menghilangkan kebutuhan itu.',
        '<code>appear</code> membuat transisi yang sama juga berjalan saat render pertama, bukan hanya saat <code>v-if</code> berubah — cocok untuk hero atau panel yang muncul bersama halaman.',
        'Durasi masuk (300ms) sengaja lebih lambat daripada durasi keluar (180ms): perhatian pengguna saat membuka memang lebih panjang daripada saat menutup, dan keduanya didefinisikan terpisah di <code>-enter-active</code> serta <code>-leave-active</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Hook JavaScript: animasi tanpa CSS sama sekali',
      lang: 'html',
      output: false,
      code: `<!-- src/components/FlyoutPanel.vue -->
<template>
  <button @click="open = !open">Panel analitik</button>

  <Transition
    :css="false"
    @before-enter="onBeforeEnter"
    @enter="onEnter"
    @after-enter="onAfterEnter"
    @leave="onLeave"
    @after-leave="onAfterLeave"
  >
    <section v-if="open" class="panel">Metrik mingguan, rata-rata, dan tren.</section>
  </Transition>
</template>

<script setup>
import { ref } from 'vue'

const open = ref(false)

function onBeforeEnter(el) {
  // elemen sudah ada di DOM, belum dianimasikan: atur kondisi awal
  el.style.opacity = '0'
  el.style.transform = 'scale(.96)'
}

function onEnter(el, done) {
  // done WAJIB dipanggil karena :css="false" menonaktifkan deteksi CSS
  el.animate(
    [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1)' }],
    { duration: 280, easing: 'cubic-bezier(.22, 1, .36, 1)' }
  ).onfinish = done
}

function onAfterEnter(el) {
  el.style.transform = 'none'
}

function onLeave(el, done) {
  el.animate(
    [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.96)' }],
    { duration: 160, easing: 'ease-in' }
  ).onfinish = done
}

function onAfterLeave(el) {
  el.style.opacity = ''
}
</script>`,
      explain: [
        '<code>:css="false"</code> memberi tahu Vue untuk tidak memantau <code>transitionend</code>/<code>animationend</code> sama sekali; konsekuensinya callback <code>done</code> menjadi wajib, dan bila lupa dipanggil transisi dianggap selesai secara sinkron sehingga animasi langsung terpotong.',
        'Urutan hook masuk: <code>before-enter</code> → <code>enter</code> → <code>after-enter</code>; bila diganggu di tengah jalan, <code>enter-cancelled</code> terpanggil. Untuk keluar urutannya sama, ditambah <code>leave-cancelled</code> yang hanya berguna pada <code>v-show</code>.',
        'Kaitan JavaScript dipakai ketika animasinya tidak bisa diekspresikan sebagai kelas statis — pantulan berbasis kecepatan klik, ketergantungan data, atau integrasi library animasi seperti GSAP/Anime.js.'
      ]
    },
    {
      type: 'text',
      html: '<h3><TransitionGroup>: daftar yang anggotanya bergerak</h3><p>Begitu yang beranimasi adalah <code>v-for</code>, <code><Transition></code> tidak cukup — ia hanya menangani satu elemen dan tidak punya mode. <code><TransitionGroup></code> menerima prop <code>tag</code> untuk elemen pembungkus dan menerapkan kelas yang sama pada <b>setiap item</b>, bukan pada wadahnya.</p><table><thead><tr><th>Aspek</th><th><code><Transition></code></th><th><code><TransitionGroup></code></th></tr></thead><tbody><tr><td><b>Sasaran</b></td><td>Satu elemen tunggal</td><td>Banyak item dalam <code>v-for</code></td></tr><tr><td><b>Prop wajib</b></td><td>Tidak ada</td><td><code>tag</code> sebagai pembungkus, mis. <code>tag="ul"</code></td></tr><tr><td><b>Kunci</b></td><td>Diperlukan bila memaksa render ulang</td><td><code>:key</code> unik <b>wajib</b> untuk tiap item</td></tr><tr><td><b>Mode</b></td><td><code>in-out</code> dan <code>out-in</code></td><td>Tidak tersedia (item saling bersaing posisi)</td></tr><tr><td><b>Kelas tambahan</b></td><td>—</td><td><code>list-move</code> untuk item yang bergeser posisi</td></tr><tr><td><b>Prop kelas kustom</b></td><td><code>enter-active-class</code>, dst.</td><td><code>move-class</code> untuk perpindahan</td></tr></tbody></table><p>Tanpa kelas <code>-move</code>, item memang langsung melompat ke posisi barunya begitu tetangganya dihapus — transisi masuk/keluar terlihat bagus tetapi sisanya terasa patah. Satu detail teknis yang sering bikin bingung: <code>-leave-active</code> biasanya diberi <code>position: absolute</code> agar item yang keluar tidak ikut mendorong tata letak saat dihitung.</p>'
    },
    {
      type: 'example',
      title: 'Daftar animasi: tambah, acak, dan hapus dengan kelas -move',
      lang: 'html',
      output: false,
      code: `<!-- src/components/ActivityList.vue -->
<template>
  <button @click="add">Tambah item</button>
  <button @click="shuffle">Acak urutan</button>

  <TransitionGroup name="list" tag="ul" class="activity">
    <li v-for="item in items" :key="item.id" class="row">
      {{ item.label }}
      <button class="ghost" @click="remove(item.id)">x</button>
    </li>
  </TransitionGroup>
</template>

<script setup>
import { ref } from 'vue'

const items = ref([
  { id: 1, label: 'Deployment produksi' },
  { id: 2, label: 'Review pull request' },
  { id: 3, label: 'Perbaikan bug login' }
])
let seq = 4

const add = () => items.value.push({ id: seq++, label: 'Aktivitas #' + seq })
const remove = (id) => { items.value = items.value.filter((i) => i.id !== id) }
const shuffle = () => {
  const next = [...items.value]
  next.sort(() => Math.random() - 0.5)
  items.value = next
}
</script>

<style scoped>
.list-enter-active,
.list-leave-active,
.list-move { transition: all .4s ease; }

.list-enter-from,
.list-leave-to { opacity: 0; transform: translateX(-24px); }

.list-leave-active { position: absolute; }
</style>`,
      explain: [
        '<code>:key</code> berbasis <code>item.id</code> adalah penghubung identitas: Vue memakainya untuk menetapkan mana item yang sama, mana yang benar-benar baru, dan mana yang hilang — tanpa kunci yang unik, animasi perpindahan tidak mungkin dihitung.',
        '<code>list-move</code> (prefiks nama transisi) adalah kelas yang dipasang pada item yang posisinya berubah saat daftar disusun ulang; inilah yang membuat geseran halus alih-alih lompatan.',
        'Baris <code>position: absolute</code> pada <code>list-leave-active</code> mengeluarkan item yang keluar dari aliran tata letak, sehingga sisa item boleh bergerak mengisi ruang sambil item lama tetap menyelesaikan animasinya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Direktif bawaan vs custom directive: kapan kamu memang butuh DOM</h3><p>Direktif adalah sintaks deklaratif untuk <b>manipulasi DOM level rendah pada elemen polos</b>. Vue mengingatkan agar pilihan pertama tetap komponen (bagian UI yang punya state) atau composable (logika state yang bisa dipakai ulang); direktif baru menang saat yang dibagikan adalah perilaku pada elemen: fokus, klik di luar, tooltip, atau deteksi scroll.</p><table><thead><tr><th>Kebutuhan</th><th>Alat yang tepat</th><th>Contoh</th></tr></thead><tbody><tr><td>Data memengaruhi <i>apa</i> yang dirender</td><td><code>v-if</code>, <code>v-for</code>, <code>v-bind</code></td><td>Tampilkan daftar setelah data datang</td></tr><tr><td>Logika state yang dipakai lintas komponen</td><td>Composable</td><td><code>useDebounce(keyword)</code></td></tr><tr><td>Sebagian UI berulang dengan perilakunya</td><td>Component</td><td>Modal, tabel, kartu</td></tr><tr><td>Sentuhan DOM pada elemen tanpa struktur sendiri</td><td>Custom directive</td><td><code>v-focus</code>, <code>v-click-outside</code></td></tr></tbody></table><p>Siklus direktif mirip siklus komponen, hanya berjalan pada elemen terikat dan menerima <code>(el, binding, vnode, prevVnode)</code>:</p><table><thead><tr><th>Hook</th><th>Momen</th></tr></thead><tbody><tr><td><code>created</code></td><td>Atribut dan listener belum dipasang, tapi <code>binding.value</code> sudah tersedia</td></tr><tr><td><code>beforeMount</code> / <code>mounted</code></td><td>Saat elemen hendak masuk / sudah masuk DOM (tempat <code>el.focus()</code>)</td></tr><tr><td><code>beforeUpdate</code> / <code>updated</code></td><td>Saat komponen induk menyelesaikan update; <code>oldValue</code> baru tersedia di sini</td></tr><tr><td><code>beforeUnmount</code> / <code>unmounted</code></td><td>Sebelum / sesudah elemen dilepas — <b>tempat wajib membersihkan listener global</b></td></tr></tbody></table><p>Objek <code>binding</code> membawa <code>value</code>, <code>oldValue</code>, <code>arg</code> (dari <code>v-tip:top</code>), <code>modifiers</code> (dari <code>v-tip.stop</code>), <code>instance</code>, dan <code>dir</code>. Dalam <code><script setup></code>, variabel yang diawali huruf besar dengan prefiks <code>v</code> otomatis tersedia di template: <code>vClickOutside</code> dipakai sebagai <code>v-click-outside</code>.</p>'
    },
    {
      type: 'example',
      title: 'v-autofocus dan v-click-outside dengan pembersihan listener',
      lang: 'html',
      output: false,
      code: `<!-- src/components/QuickSearch.vue -->
<script setup>
import { ref } from 'vue'

// memberi fokus saat elemen dimasukkan Vue (atribut autofocus biasa hanya
// bekerja pada muat halaman, bukan saat elemen muncul akibat v-if)
const vAutofocus = {
  mounted: (el) => el.focus()
}

const vClickOutside = {
  mounted(el, binding) {
    el._handler = (event) => {
      if (!el.contains(event.target)) binding.value(event)
    }
    document.addEventListener('click', el._handler)
  },
  updated(el, binding) {
    // simpan handler terbaru supaya argumen binding tidak basi
    el._binding = binding
  },
  unmounted(el) {
    // tanpa baris ini, listener menumpuk di document setiap buka/tutup
    document.removeEventListener('click', el._handler)
  }
}

const open = ref(false)
const onOutside = () => { open.value = false }
</script>

<template>
  <div v-click-outside="onOutside" class="wrapper">
    <input v-autofocus placeholder="Cari karyawan..." />
    <button @click="open = !open">{{ open ? 'Tutup' : 'Buka' }} menu</button>
    <ul v-if="open" class="menu">
      <li>Profil</li>
      <li>Pengaturan</li>
      <li>Keluar</li>
    </ul>
  </div>
</template>`,
      explain: [
        '<code>v-autofocus</code> hanya menangani satu baris, tetapi menyelamatkan kasus yang tidak bisa diselesaikan atribut HTML: input yang baru dibuat setelah pengguna menekan tombol.',
        'Dua direktif menunjukkan dua gaya penulisan — hook tunggal ditulis sebagai fungsi (<code>mounted: (el) => ...</code>), sedangkan kebutuhan pembersihan memakai objek penuh; <code>unmounted</code> di sini setara dengan <code>onUnmounted</code> pada komponen.',
        'Argumen kedua <code>binding</code> harus dianggap <b>baca-saja</b>: menyimpannya di <code>el._handler</code>/properti elemen adalah cara lazim untuk menjembatani nilai terbaru antar hook tanpa bergantung pada penutupan variabel yang basi.'
      ]
    },
    {
      type: 'example',
      title: 'Mini Project: kerangka Advanced UI Playground',
      lang: 'html',
      output: false,
      code: `<!-- src/App.vue -->
<script setup>
import { ref, defineAsyncComponent } from 'vue'
import StatPanel from './panels/StatPanel.vue'
import UserPanel from './panels/UserPanel.vue'

// panel berat diimpor asinkron -> terpotong jadi chunk tersendiri
const ReportPanel = defineAsyncComponent(() => import('./panels/ReportPanel.vue'))

const panels = { stat: StatPanel, user: UserPanel, report: ReportPanel }
const activeTab = ref('stat')
const cached = ref(['stat', 'user'])     // panel mana yang boleh disimpan KeepAlive
const modalOpen = ref(false)
const toasts = ref([])
let seq = 0

function notify(text) {
  const id = ++seq
  toasts.value.push({ id, text })
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }, 2600)
}
</script>

<template>
  <nav class="tabs">
    <button
      v-for="(_, name) in panels"
      :key="name"
      :class="{ on: activeTab === name }"
      @click="activeTab = name; notify('Tab ' + name + ' dibuka')"
    >{{ name }}</button>
  </nav>

  <!-- panel diganti berdasarkan tab; KeepAlive menyimpan state panel terpilih -->
  <KeepAlive :include="cached" :max="3">
    <component :is="panels[activeTab]" :key="activeTab" @edit="modalOpen = true" />
  </KeepAlive>

  <!-- modal dipindah ke body agar tidak terjebak overflow container -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modalOpen" class="overlay">
        <div class="dialog">
          <p>Simpan perubahan data?</p>
          <button @click="modalOpen = false">Tutup</button>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- daftar toast memakai Transiti onGroup agar item lama menyingkir -->
  <TransitionGroup tag="ul" name="toast" class="toasts">
    <li v-for="t in toasts" :key="t.id">{{ t.text }}</li>
  </TransitionGroup>
</template>`,
      explain: [
        'Enam fitur mini project bertumpuk di satu template: tab lewat <code><component :is></code>, cache halaman dengan <code><KeepAlive></code>, panel berat lewat <code>defineAsyncComponent</code>, modal lewat <code><Teleport></code>, dan toast lewat <code><TransitionGroup></code>.',
        '<code>include</code> pada <code>KeepAlive</code> memakai <b>nama komponen</b>, bukan nama tab; <code>max</code> membatasi jumlah panel yang disimpan supaya cache tidak tumbuh tanpa batas seiring pengguna berpindah tab.',
        'Toast mengandalkan kunci id yang bertambah — tanpa <code>:key</code> yang unik, Vue akan menganggap <code><li></code> pertama dan kedua adalah elemen yang sama sehingga animasi keluar tidak pernah berjalan.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: tiga jalur transisi dan dua direktif',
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
  .btn:disabled { opacity: .45; cursor: default; }
  .stage { position: relative; height: 62px; border: 1px dashed #cbd5e1; border-radius: 6px; overflow: hidden; margin-bottom: 6px; }
  .box { position: absolute; inset: 8px; display: flex; align-items: center; justify-content: center;
         background: #2563eb; color: #fff; border-radius: 6px; font-weight: 700; }
  .box.fade-enter-from, .box.fade-leave-to { opacity: 0; }
  .box.fade-enter-active, .box.fade-leave-active { transition: opacity .45s ease; }
  .box.slide-enter-from { transform: translateX(-40px); opacity: 0; }
  .box.slide-leave-to { transform: translateX(40px); opacity: 0; }
  .box.slide-enter-active, .box.slide-leave-active { transition: all .45s cubic-bezier(.22,1,.36,1); }
  .chips { display: flex; flex-wrap: wrap; gap: 5px; min-height: 22px; }
  .cls { font-family: monospace; font-size: 11px; background: #0f172a; color: #7dd3fc; padding: 3px 7px; border-radius: 5px; }
  .cls.off { background: #e2e8f0; color: #94a3b8; }
  .out { font-family: monospace; font-size: 11.5px; background: #0f172a; color: #a7f3d0; border-radius: 6px; padding: 7px 8px; min-height: 34px; }
  .toast { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-direction: column; gap: 5px; }
  .toast li { background: #0f172a; color: #fff; padding: 6px 9px; border-radius: 6px; font-size: 12px;
              animation: tin .25s ease; }
  .toast li.out { animation: tout .3s ease forwards; }
  @keyframes tin { from { opacity: 0; transform: translateY(8px); } }
  @keyframes tout { to { opacity: 0; transform: translateX(24px); } }
  input { width: 100%; box-sizing: border-box; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; }
  input.focused { border-color: #2563eb; box-shadow: 0 0 0 3px #dbeafe; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi Vue: kelas transisi & siklus direktif</h3>
<div class="grid">
  <div class="card">
    <h4>1. <Transition> — fase kelas</h4>
    <div class="stage"><div class="box fade" id="box">ELEMEN</div></div>
    <button class="btn" id="btnToggle">Sembunyikan (leave)</button>
    <button class="btn ghost" id="btnMode">Mode: out-in</button>
    <div class="chips" id="chips" style="margin-top:8px"></div>
    <div class="out" id="log">Klik tombol untuk menjalankan siklus v-leave-*…</div>

    <h4>2. Direktif v-autofocus</h4>
    <input id="inp" placeholder="Klik Tombol Tambah untuk memasukkan input baru" />
    <button class="btn ghost" id="btnMount" style="margin-top:6px">+ Tambah elemen (mounted)</button>

    <h4>3. Direktif v-click-outside</h4>
    <div class="out" id="outside">Klik di luar kotak ini…</div>
  </div>
  <div class="card">
    <h4>4. <TransitionGroup> — daftar bergerak</h4>
    <button class="btn" id="btnAdd">Tambah</button>
    <button class="btn ghost" id="btnShuffle">Acak</button>
    <ul class="toast" id="list"></ul>
    <div class="out" id="moveLog">Item: 0 · perpindahan: 0</div>

    <h4>5. <Teleport> + toast</h4>
    <button class="btn" id="btnToast">Kirim toast</button>
    <button class="btn ghost" id="btnModal">Buka modal</button>
    <ul class="toast" id="toasts"></ul>
  </div>
</div>
<div class="foot" id="foot">Belum ada yang dicoba — mulai dari <b>fase leave</b>.</div>
<script>
  var tried = {};
  function mark(k, note) {
    tried[k] = true;
    var n = Object.keys(tried).length;
    var labels = ['fase leave', 'fase enter', 'mode out-in', 'autofocus', 'klik di luar', 'list & toast'];
    var done = [];
    for (var i = 0; i < labels.length; i++) if (tried['k' + i]) done.push(labels[i]);
    document.getElementById('foot').innerHTML = (note || '') +
      '  ·  Sudah dicoba: <b>' + done.length + ' dari ' + labels.length + '</b> (' + done.join(', ') + ')';
  }

  /* ---- 1. simulasi enam kelas transisi ---- */
  var box = document.getElementById('box');
  var chips = document.getElementById('chips');
  var log = document.getElementById('log');
  var visible = true, mode = 'in-out';
  var ALL = ['fade-enter-from', 'fade-enter-active', 'fade-enter-to',
             'fade-leave-from', 'fade-leave-active', 'fade-leave-to'];

  function paint(active) {
    chips.innerHTML = '';
    for (var i = 0; i < ALL.length; i++) {
      var s = document.createElement('span');
      var on = active.indexOf(ALL[i]) > -1;
      s.className = 'cls' + (on ? '' : ' off');
      s.textContent = ALL[i];
      chips.appendChild(s);
    }
  }
  paint([]);

  function run(phase, cls) {
    var pre = cls;
    var seq = phase === 'enter'
      ? [pre + '-enter-from', pre + '-enter-active', pre + '-enter-to']
      : [pre + '-leave-from', pre + '-leave-active', pre + '-leave-to'];
    var i = 0;
    log.innerHTML = '';
    (function step() {
      if (i >= seq.length) { paint([]); log.innerHTML += '<br>→ transisi selesai (hook after-' + phase + ')'; return; }
      if (i === 1) {
        if (phase === 'enter') { box.style.display = 'flex'; box.classList.add(pre + '-enter-from'); }
        else { box.style.display = 'flex'; }
      }
      if (i === 2) {
        box.classList.remove(phase === 'enter' ? pre + '-enter-from' : pre + '-leave-from');
        box.classList.add(phase === 'enter' ? pre + '-enter-to' : pre + '-leave-to');
        if (phase === 'leave' && mode === 'out-in') box.style.display = 'none';
      }
      if (i === 0) box.classList.add(seq[0]);
      if (i === 0) box.classList.add(seq[1]);
      paint([seq[0], seq[1]]);
      log.innerHTML += (i ? '<br>' : '') + 'frame ' + i + ': <b>' + seq[0] + '</b> + ' + seq[1];
      i++;
      setTimeout(step, 260);
    })();
  }

  document.getElementById('btnToggle').onclick = function () {
    if (visible) {
      run('leave', 'fade');
      this.textContent = 'Tampilkan (enter)';
      mark('k0', 'Elemen keluar: v-leave-from → v-leave-active → v-leave-to');
      setTimeout(function () { box.style.display = 'none'; }, 700);
    } else {
      box.style.display = 'flex';
      run('enter', 'fade');
      this.textContent = 'Sembunyikan (leave)';
      mark('k1', 'Elemen masuk: v-enter-from → v-enter-active → v-enter-to');
    }
    visible = !visible;
  };

  document.getElementById('btnMode').onclick = function () {
    mode = mode === 'out-in' ? 'in-out' : 'out-in';
    this.textContent = 'Mode: ' + mode;
    mark('k2', 'Mode <b>' + mode + '</b> mengatur urutan antara elemen lama dan baru.');
  };

  /* ---- 2. v-autofocus ---- */
  var mountSeq = 0;
  document.getElementById('btnMount').onclick = function () {
    mountSeq++;
    var inp = document.getElementById('inp');
    inp.placeholder = 'Input baru #' + mountSeq + ' (mounted dipanggil)';
    inp.focus();
    inp.classList.add('focused');
    mark('k3', 'Directive mounted() berjalan pada elemen yang baru dimasukkan — bukan hanya saat halaman dimuat.');
  };

  /* ---- 3. v-click-outside ---- */
  var outside = document.getElementById('outside');
  document.addEventListener('click', function (e) {
    if (!outside.contains(e.target)) {
      outside.innerHTML = 'Klik terdeteksi <b>di luar</b> → binding.value(event) dipanggil';
      mark('k4', 'Listener global dipasang di mounted() dan dilepas di unmounted().');
    }
  });

  /* ---- 4. TransitionGroup ---- */
  var items = [], nextId = 1, moves = 0;
  var list = document.getElementById('list');
  var moveLog = document.getElementById('moveLog');

  function renderList() {
    list.innerHTML = '';
    for (var i = 0; i < items.length; i++) {
      var li = document.createElement('li');
      li.textContent = 'Item ' + items[i];
      li.dataset.id = items[i];
      list.appendChild(li);
    }
    moveLog.innerHTML = 'Item: <b>' + items.length + '</b> · perpindahan: <b>' + moves + '</b>';
  }
  for (var s = 0; s < 3; s++) items.push(nextId++);
  renderList();

  document.getElementById('btnAdd').onclick = function () {
    items.push(nextId++);
    renderList();
    mark('k5', 'Item baru masuk dengan animasi list-enter-*; item lama bergeser lewat list-move.');
  };
  document.getElementById('btnShuffle').onclick = function () {
    for (var i = items.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = items[i]; items[i] = items[j]; items[j] = t;
    }
    moves++;
    renderList();
    mark('k5', 'Setiap baris berpindah posisi — inilah momen kelas <b>list-move</b> bekerja.');
  };

  /* ---- 5. toast ---- */
  var toastSeq = 0;
  document.getElementById('btnToast').onclick = function () {
    toastSeq++;
    var ul = document.getElementById('toasts');
    var li = document.createElement('li');
    li.textContent = 'Notifikasi #' + toastSeq + ' — masuk, lalu menyingkir sendiri';
    ul.appendChild(li);
    setTimeout(function () { li.className = 'out'; setTimeout(function () { li.remove(); }, 280); }, 1400);
    mark('k5', 'Toast memakai prinsip yang sama dengan TransitionGroup: kunci unik + enter/leave.');
  };
  document.getElementById('btnModal').onclick = function () {
    mark('k5', 'Modal dirender di luar alur utama (Teleport) agar tumpang tindih container tidak memotongnya.');
    alert('Modal (Teleport to="body"): isian dialog terletak di akar document, bukan di dalam panel.');
  };
</script>
</body>
</html>`,
      hint: 'Jalankan siklus leave/enter dan perhatikan chip kelas yang menyala, lalu buktikan v-autofocus pada elemen baru, deteksi klik di luar, serta perpindahan posisi item di daftar — targetnya keenam penanda "sudah dicoba" terisi.'
    },
    {
      type: 'tip',
      title: 'Urutan keputusan sebelum menulis animasi atau direktif baru',
      text: '<ol><li><b>Pakai kelas bawaan</b> <code><Transition></code>/<code><TransitionGroup></code> untuk 80% kasus — murah, mudah dibaca, dan otomatis menangani timing.</li><li><b>Beralih ke hook JavaScript</b> hanya bila animasinya bergantung data (kecepatan klik, jumlah item) atau butuh library; jangan lupa <code>:css="false"</code> dan callback <code>done</code>.</li><li><b>Pertimbangkan direktif</b> bila logikanya memang menyentuh DOM pada elemen polos dan akan dipakai di banyak tempat; kalau logikanya menghasilkan state, composable lebih tepat.</li><li><b>Ukur dulu</b>: animasi panjang pada daftar besar terasa patah karena jumlah elemen, bukan karena CSS-nya. Buka tab Performance di DevTools sebelum menambah durasi.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan transisi dan direktif yang paling sering muncul',
      text: '<ul><li><b>Menulis <code>v-enter-class</code> di CSS lalu heran tidak ada efeknya.</b> Vue 3 hanya memasang enam kelas baku (<code>v-enter-from</code>, <code>v-enter-active</code>, <code>v-enter-to</code> plus tiga untuk leave) dan tiga untuk <code>appear</code>; nama bebas datang dari prop <code>name</code>, bukan dari akhiran <code>-class</code>.</li><li><b>Dua anak di dalam <code><Transition></code>.</b> Komponen ini menerima tepat satu elemen (atau satu komponen berakar tunggal); bila perlu dua, bungkus dengan satu pembungkus.</li><li><b>Lupa <code>:key</code> pada <code><TransitionGroup></code>.</b> Tanpa kunci unik, Vue mencocokkan posisi indeks dan daftar yang diacak justru beranimasi secara keliru.</li><li><b>Listener global tidak dilepas di <code>unmounted</code>.</b> Ini kebocoran memori sekaligus bug diam-diam: fungsi lama tetap berjalan pada elemen yang sudah tidak ada di DOM.</li><li><b>Memakai directive untuk komponen.</b> Pada komponen berakar ganda, direktif diabaikan dan memunculkan peringatan; gunakan props/emits atau <code>v-bind="$attrs"</code> sebagai gantinya.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['<code><Transition></code>', 'Komponen bawaan Vue yang menambahkan kelas transisi saat satu elemen masuk atau keluar karena <code>v-if</code>, <code>v-show</code>, <code><component :is></code>, atau perubahan <code>key</code>.'],
        ['Kelas transisi', 'Enam nama baku <code>v-enter-from/active/to</code> dan <code>v-leave-from/active/to</code> yang dipasang Vue pada satu frame tertentu; dengan <code>name="fade"</code> prefiksnya menjadi <code>fade-</code>.'],
        ['Mode transisi', 'Prop <code>mode</code> yang menentukan urutan: <code>out-in</code> (elemen lama selesai dulu) dan <code>in-out</code> (elemen baru masuk lebih dulu, jarang dipakai).'],
        ['Transition on appear', 'Kebiasaan menambahkan <code>appear</code> agar transisi juga berjalan pada render pertama, bukan hanya pada perubahan state berikutnya.'],
        ['Hook JavaScript transisi', 'Listener <code>before-enter</code>, <code>enter</code>, <code>after-enter</code>, <code>enter-cancelled</code>, serta empat padanan sisi leave yang memberi kendali penuh atas animasi.'],
        ['<code><TransitionGroup></code>', 'Varian untuk daftar: menerima prop <code>tag</code>, mewajibkan kunci unik per item, dan menambahkan kelas <code>-move</code> untuk item yang bergeser posisi.'],
        ['Custom directive', 'Objek berisi hook siklus yang diikatkan ke elemen polos; didefinisikan sebagai variabel berprefiks <code>v</code> pada <code><script setup></code> atau lewat <code>app.directive()</code>.'],
        ['<code>binding</code>', 'Objek argumen kedua hook direktif: <code>value</code>, <code>oldValue</code>, <code>arg</code>, <code>modifiers</code>, <code>instance</code>, dan <code>dir</code> — anggap baca-saja.'],
        ['Direktif bawaan', 'Sintaks inti Vue seperti <code>v-if</code>, <code>v-for</code>, <code>v-bind</code>, <code>v-model</code>, <code>v-show</code>; pilihan pertama sebelum membuat direktif sendiri.'],
        ['<code><Teleport></code>', 'Komponen yang memindahkan subtree (modal, toast) ke target lain seperti <code>body</code> agar terbebas dari <code>overflow</code> container.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen <code>NoticeCard</code> dengan transisi <code>slide</code> yang durasi masuknya 300ms dan keluarnya 150ms, lalu ukur bedanya dengan menambahkan properti <code>height</code> alih-alih <code>transform</code>.</li><li>Tulis ulang contoh hook JavaScript tanpa library animasi apa pun (hanya <code>requestAnimationFrame</code> atau Web Animations API), dan buktikan bahwa menghapus satu pemanggilan <code>done</code> membuat animasi terpotong.</li><li>Perluas <code>ActivityList</code> menjadi daftar 20 item: tambahkan kelas <code>-move</code>, tombol urutkan berdasarkan label, dan jelaskan peran <code>position: absolute</code> pada <code>-leave-active</code>.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan enam kelas transisi beserta urutan frame-nya, memilih antara CSS/JS hooks/directive dengan alasan, serta menulis <code>v-autofocus</code> dan <code>v-click-outside</code> lengkap dengan siklus dan pembersihannya dalam kerangka Mini Project <b>Advanced UI Playground</b>.</li></ol>'
    }
  ],
  recap: [
    '<b><code><Transition></code> mengelola satu elemen</b> lewat enam kelas <code>v-enter-*</code>/<code>v-leave-*</code> (plus tiga untuk <code>appear</code>), dengan <code>name</code> sebagai prefiks dan prop <code>enter-active-class</code> untuk menumpang gaya pihak ketiga.',
    '<b>Hook JavaScript</b> (<code>before-enter</code> → <code>enter</code> → <code>after-enter</code> dan padanan leave) dipakai bila animasi tidak bisa diekspresikan sebagai kelas statis; aktifkan <code>:css="false"</code> dan wajibkan callback <code>done</code>.',
    '<b><code><TransitionGroup></code></b> menangani daftar: prop <code>tag</code>, kunci unik wajib, kelas <code>-move</code> untuk pergeseran, dan <code>position: absolute</code> pada item yang keluar — tanpa mode <code>in-out</code>/<code>out-in</code>.',
    '<b>Custom directive</b> untuk manipulasi DOM level rendah pada elemen polos dengan siklus <code>created</code>…<code>unmounted</code>; gunakan komponen atau composable bila yang dibagikan adalah state atau UI, dan selalu lepas listener di <code>unmounted</code>.'
  ]
});
