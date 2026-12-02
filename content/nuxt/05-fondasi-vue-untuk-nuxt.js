/* ============================================================
   Pelajaran Nuxt — 05: Fondasi Vue 3 untuk Nuxt
   (Roadmap Level 1 — bab Fondasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'fondasi-vue-untuk-nuxt',
  title: 'Fondasi Vue 3 untuk Nuxt',
  chapter: 'Fondasi',
  duration: '26 menit',
  intro: [
    'Nuxt memakai Vue yang sama persis dengan proyek Vue biasa — komponen, reaktivitas, template, dan Composition API semuanya tidak berubah. Yang berubah adalah <b>cara komponen itu dipasang ke dalam aplikasi</b>: di Vue kita menulis <code>createApp</code>, mendaftarkan router, lalu memanggil <code>mount</code>, sedangkan di Nuxt seluruh bagian itu sudah dibangun sehingga komponen cukup diletakkan di tempat yang benar.',
    'Karena itu penyesuaian utama bukan pada logika, melainkan pada kebiasaan menulis: <code>&lt;script setup&gt;</code> sebagai bentuk bawaan, props dan emits yang saling terketik, <code>defineModel</code> untuk <code>v-model</code>, slot untuk komponen yang fleksibel, serta lifecycle yang sadar dua sisi — sebagian kode hanya boleh berjalan di browser.',
    'Pelajaran ini merapikan fondasi itu: cara menulis komponen dengan <code>&lt;script setup&gt;</code>, props, emits, model, slot, lifecycle, dan template ref; langkah memindahkan komponen Vue lama ke <code>app/components/</code> tanpa <code>main.js</code>; uji kapan komponen aman dirender dua sisi dan kapan wajib dibungkus <code>&lt;ClientOnly&gt;</code>; serta posisi Options API yang tetap diperbolehkan.'
  ],
  objectives: [
    'Menulis komponen Nuxt dengan <code>&lt;script setup&gt;</code> beserta <code>ref</code>, <code>computed</code>, dan <code>watch</code> yang tertata rapi',
    'Mendeklarasikan props, emits, dan <code>defineModel</code> dengan tipe TypeScript serta default yang benar',
    'Menggunakan slot (termasuk slot scoped), template ref, dan lifecycle dengan paham kapan hook itu dijalankan',
    'Menyesuaikan komponen Vue lama agar hidup di Nuxt dan menentukan kapan memakai <code>&lt;ClientOnly&gt;</code> atau tetap memakai Options API'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>&lt;script setup&gt; dan alur data satu arah</h3><p><code>&lt;script setup&gt;</code> adalah bentuk paling ringkas untuk menulis komponen Vue 3: seluruh deklarasi di dalamnya menjadi bagian dari fungsi setup, nama yang dibuat di sana otomatis tersedia di template, dan tidak ada <code>export default</code> yang perlu ditulis. Nuxt memakai bentuk ini sejak template bawaan, sehingga <code>ref</code>, <code>computed</code>, dan seluruh API Vue langsung dapat dipakai tanpa impor.</p><p>Aturan dasar yang menopang seluruh materi berikutnya adalah <b>alur data satu arah</b>: data mengalir turun melalui props, peristiwa mengalir naik melalui emits. Sebuah komponen tidak pernah mengubah milik induknya — ia memberi tahu lewat peristiwa, lalu induk yang memutuskan. Pola sederhana itu membuat komponen mudah dipindah dan diuji, sekaligus menjadi sumber kesalahan paling sering ketika komponen Vue lama dipindahkan ke Nuxt.</p>'
    },
    {
      type: 'example',
      title: 'Komponen lengkap: props bertipe, emits, ref, computed, dan watch',
      lang: 'vue',
      output: false,
      code: `<!-- app/components/KartuProduk.vue -->
<script setup lang="ts">
// props: tipenya ditulis sebagai generic, nilai awal lewat withDefaults
interface Props {
  judul: string
  harga: number
  diskon?: number
}
const props = withDefaults(defineProps<Props>(), { diskon: 0 })

// emits: daftar peristiwa ikut terketik sehingga nama salah eja tertangkap build
const emit = defineEmits<{ beli: [judul: string] }>()

// ref, computed, dan watch tidak perlu diimpor — API Vue sudah auto-import
const terlihat = ref(true)
const akhir = computed(() => props.harga - props.diskon)
watch(() => props.harga, (baru, lama) => {
  console.log('harga berubah dari', lama, 'ke', baru)
})
</script>

<template>
  <article v-show="terlihat">
    <h3>{{ judul }}</h3>
    <p>Rp{{ akhir.toLocaleString('id-ID') }}</p>
    <button @click="emit('beli', judul)">Beli</button>
  </article>
</template>`,
      explain: [
        '<code>withDefaults</code> diperlukan karena tipe TypeScript tidak boleh menyimpan nilai default di dalamnya; tanpa itu, prop opsional <code>diskon</code> menjadi <code>undefined</code> dan perhitungan harga gagal sejak render pertama.',
        'Props bersifat baca-saja: <code>props.harga</code> hanya dibaca, tidak pernah ditulis. Upaya menugaskan nilai baru ke props memunculkan peringatan karena merusak alur satu arah — keputusan perubahan tetap berada di tangan induk.',
        'Kolom <code>watch</code> memantau perubahan prop dari induk; watcher beropsi <code>immediate</code> ikut berjalan saat render server, sehingga efek samping yang menyentuh <code>window</code> sebaiknya dipindah ke <code>onMounted</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Props, emits, dan v-model lewat defineModel</h3><p>Nuxt tidak menambah aturan baru untuk props dan emits — semuanya mengikuti Vue 3 dengan compiler macro yang tidak perlu diimpor. Yang memudahkan adalah bentuk penulisan bertipe: satu deklarasi sudah cukup untuk mendokumentasikan kontrak antara induk dan anak.</p><table><thead><tr><th>Macro</th><th>Fungsi</th><th>Contoh penulisan</th></tr></thead><tbody><tr><td><code>defineProps</code></td><td>Menerima data dari induk, selalu baca-saja</td><td><code>defineProps&lt;{ judul: string }&gt;()</code></td></tr><tr><td><code>defineEmits</code></td><td>Memberi tahu induk bahwa sesuatu terjadi</td><td><code>defineEmits&lt;{ simpan: [] }&gt;()</code></td></tr><tr><td><code>defineModel</code></td><td>Menggabungkan prop <code>modelValue</code> dan emit <code>update:modelValue</code> untuk <code>v-model</code></td><td><code>const kata = defineModel&lt;string&gt;()</code></td></tr><tr><td><code>defineExpose</code></td><td>Membuka metode tertentu ke induk lewat template ref</td><td><code>defineExpose({ bersihkan })</code></td></tr><tr><td><code>defineSlots</code></td><td>Mengetik slot agar nama prop slot ikut terperiksa</td><td><code>defineSlots&lt;{ default(): any }&gt;()</code></td></tr></tbody></table><p>Dua kebiasaan yang perlu dibentuk sejak awal: <b>tidak pernah memutasi props</b>, dan <b>selalu memancarkan peristiwa lewat <code>emit</code></b> untuk setiap perubahan yang diinginkan induk. Perpindahan dari pola <code>modelValue</code> manual ke <code>defineModel</code> menghapus separuh boilerplate pada komponen form.</p>'
    },
    {
      type: 'example',
      title: 'defineModel: v-model dua arah dalam satu baris deklarasi',
      lang: 'vue',
      output: false,
      code: `<!-- app/components/InputCari.vue — induk memakai <InputCari v-model="kata" /> -->
<script setup lang="ts">
// defineModel otomatis mendaftarkan prop modelValue sekaligus emit update:modelValue
const kata = defineModel<string>({ default: '' })
const emit = defineEmits<{ cari: [kata: string]; bersih: [] }>()
</script>

<template>
  <label>
    Cari produk
    <input v-model="kata" @keyup.esc="kata = ''; emit('bersih')" />
  </label>
  <button @click="emit('cari', kata)">Cari</button>
</template>`,
      explain: [
        'Tanpa <code>defineModel</code>, induk dan anak harus sepakat menulis nama prop <code>modelValue</code> serta memancarkan <code>update:modelValue</code> di dua berkas; satu deklarasi membuat kontrak <code>v-model</code> tidak lagi bisa salah eja.',
        '<code>kata</code> berupa ref yang terhubung ke induk: menugaskannya dari template langsung memancarkan peristiwa, sehingga pemilik data tetap sang induk dan alur satu arah tidak dilanggar walau terlihat seperti dua arah.',
        'Kombinasi <code>v-model</code> dengan event bawaan HTML seperti <code>keyup.esc</code> tetap sah; Escape membersihkan nilai lalu memancarkan <code>bersih</code> untuk logika tambahan seperti membatalkan pencarian yang sedang berjalan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Slots, template ref, dan lifecycle singkat</h3><p><b>Slot</b> memisahkan struktur milik komponen dari isinya milik induk. Ada tiga bentuk yang paling sering dipakai: slot default (isi bila induk tidak mengirim apa pun), slot bernama untuk bagian khusus, dan slot scoped yang mengirim data balik ke induk sehingga tampilan tetap bisa disesuaikan di sana.</p><table><thead><tr><th>Di anak</th><th>Di induk</th></tr></thead><tbody><tr><td><code>&lt;slot /&gt;</code></td><td><code>&lt;Kartu&gt;isi&lt;/Kartu&gt;</code></td></tr><tr><td><code>&lt;slot name="aksi" /&gt;</code></td><td><code>&lt;template #aksi&gt;Tombol&lt;/template&gt;</code></td></tr><tr><td><code>&lt;slot :produk="p" /&gt;</code></td><td><code>&lt;template #default="{ produk }"&gt;{{ produk.nama }}&lt;/template&gt;</code></td></tr></tbody></table><p><b>Template ref</b> menghubungkan elemen HTML dengan variabel di skrip: tulis <code>ref="daftar"</code> pada elemen, lalu ambil nilainya lewat <code>useTemplateRef&lt;HTMLElement&gt;("daftar")</code> (Vue 3.5) atau ref biasa yang namanya sama. Nama yang tidak cocok membuat hasilnya selalu <code>undefined</code> tanpa error di awal. Untuk <b>lifecycle</b>, cukup hafal tiga: <code>onMounted</code> setelah komponen terpasang, <code>onUnmounted</code> saat dilepas, dan <code>onServerPrefetch</code> untuk menyiapkan data sebelum halaman dirender di server — ketiganya hanya dijalankan di sisi masing-masing, tidak pernah dua kali.</p>'
    },
    {
      type: 'example',
      title: 'Slot default, slot scoped, template ref, dan onMounted dalam satu komponen',
      lang: 'vue',
      output: false,
      code: `<!-- app/components/DaftarProduk.vue -->
<script setup lang="ts">
interface Produk { id: number; nama: string; harga: number }
defineProps<{ items: Produk[] }>()

const pilih = (id: number) => console.log('terpilih', id)

// ref="daftar" pada template harus cocok persis dengan nama di sini
const daftar = useTemplateRef<HTMLElement>('daftar')

onMounted(() => {
  // hanya berjalan di browser, jadi API DOM aman dipakai di sini
  daftar.value?.scrollIntoView({ block: 'nearest' })
})
</script>

<template>
  <div ref="daftar" class="daftar">
    <slot name="atas" :jumlah="items.length" />
    <ul>
      <li v-for="p in items" :key="p.id" @click="pilih(p.id)">
        <slot :produk="p">{{ p.nama }}</slot>
      </li>
    </ul>
    <slot name="aksi" />
  </div>
</template>`,
      explain: [
        'Slot default menyediakan isi bila induk diam saja, slot bernama menampung bagian seperti tombol aksi, dan slot scoped mengirim <code>items.length</code> balik ke induk — struktur tetap milik anak, tampilan tetap milik induk.',
        '<code>useTemplateRef</code> menautkan nama <code>ref</code> di template dengan variabel di skrip; bila namanya tidak cocok, <code>daftar.value</code> selalu <code>undefined</code> dan kesalahannya baru terlihat pada runtime, bukan saat build.',
        '<code>onMounted</code> tidak dijalankan saat render server karena browser belum tersedia, sehingga memakai <code>document</code> atau <code>window</code> di dalamnya aman — sebaliknya, kode DOM yang ditulis di luar hook itu harus dijaga dengan penanda <code>import.meta.client</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memindahkan komponen Vue lama ke Nuxt</h3><p>Komponen Vue yang sudah jadi hampir selalu bisa dipindahkan apa adanya; yang perlu dibuang adalah kerangka di sekitarnya. Empat bagian berikut ini menjadi daftar periksa saat migrasi:</p><table><thead><tr><th>Di proyek Vue lama</th><th>Di Nuxt</th></tr></thead><tbody><tr><td><code>main.js</code> berisi <code>createApp</code>, <code>app.use(router)</code>, <code>app.mount</code></td><td>Dibuang seluruhnya — Nuxt sudah membangun instance aplikasi</td></tr><tr><td><code>app.component("Nama", ...)</code> (pendaftaran global)</td><td>Cukup pindahkan berkas ke <code>app/components/</code></td></tr><tr><td>Router manual dengan <code>routes</code> dan <code>history</code></td><td>Berkas di <code>app/pages/</code> menjadi rute otomatis</td></tr><tr><td><code>router-link</code> dan <code>this.$router.push</code></td><td><code>&lt;NuxtLink&gt;</code> dan <code>navigateTo()</code></td></tr><tr><td>Pustaka butuh <code>window</code> dipasang di <code>main.js</code></td><td>Plugin <code>app/plugins/xxx.client.ts</code> dengan <code>defineNuxtPlugin</code></td></tr><tr><td>CSS global diimpor dari <code>main.js</code></td><td>Kunci <code>css</code> pada <code>nuxt.config.ts</code></td></tr></tbody></table><p>Urutan paling aman: pindahkan berkas komponen dulu ke <code>app/components/</code>, jalankan dev server, perbaiki nama yang belum dikenal, baru setelah itu rapikan berkas lama yang tidak terpakai. Jangan mencoba migrasi besar-besaran dalam satu commit — komponen yang berpindah tanpa diuji lebih sulit dilacak daripada komponen yang pindah bertahap.</p>'
    },
    {
      type: 'example',
      title: 'Dari main.js yang dibuang sampai plugin penggantinya',
      lang: 'typescript',
      output: false,
      code: `// main.js (proyek Vue lama) — seluruh berkas ini tidak dipakai lagi di Nuxt
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'
import ModalDialog from './components/ModalDialog.vue'
import App from './App.vue'
import { routes } from './router'

const app = createApp(App)
app.use(createRouter({ history: createWebHistory(), routes }))
app.use(createPinia())
app.component('ModalDialog', ModalDialog)
app.mount('#app')

// app/plugins/leaflet.client.ts — pengganti app.use() untuk pustaka berbasis window
import L from 'leaflet'
export default defineNuxtPlugin(() => {
  return { provide: { leaflet: L } }
})

// app/pages/peta.vue — hasil provide tersedia di komponen mana pun
const { $leaflet } = useNuxtApp()
console.log($leaflet.version)`,
      explain: [
        'Empat langkah pada berkas lama — membuat aplikasi, memasang router, memasang Pinia, lalu <code>mount</code> — sudah dikerjakan Nuxt; menyisakannya membuat dua instance router hidup berdampingan sehingga navigasi berperilaku tidak menentu.',
        'Pendaftaran global <code>app.component</code> digantikan oleh lokasi berkas: memindahkan <code>ModalDialog.vue</code> ke <code>app/components/</code> mendaftarkannya otomatis lengkap dengan tipe dan dukungan prefix <code>Lazy</code>.',
        'Pustaka yang membutuhkan <code>window</code> dipindah ke plugin berakhiran <code>.client</code> agar hanya dijalankan di browser; <code>provide</code> di sana menjadi <code>$leaflet</code> yang dapat dibaca lewat <code>useNuxtApp()</code> tanpa impor tambahan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Aman dijalankan dua sisi atau wajib ClientOnly</h3><p>Setiap komponen Nuxt dirender dua kali: sekali di server untuk menghasilkan HTML, sekali di browser untuk menghidupkan interaktivitas. Komponen <b>aman dua sisi</b> bila memenuhi seluruh syarat berikut:</p><ul><li>Tidak membaca <code>window</code>, <code>document</code>, <code>localStorage</code>, maupun <code>navigator</code> pada waktu setup berjalan.</li><li>Menghasilkan HTML yang deterministik — hindari <code>Date.now()</code>, <code>Math.random()</code>, atau pemformatan waktu tanpa zona yang sama di kedua sisi.</li><li>Tidak bergantung pada data yang baru tersedia setelah halaman selesai dimuat.</li></ul><p>Komponen yang melanggar salah satu syarat memunculkan <b>hydration mismatch</b>: browser menemukan HTML yang berbeda dari hasil hitungannya lalu memperingatkan dan memperbaiki sendiri — proses yang membuang waktu dan kadang menghasilkan tampilan aneh. Solusinya berjenjang: bungkus dengan <code>&lt;ClientOnly&gt;</code> bila komponen hanya tampil di klien, gunakan akhiran <code>.client.vue</code> bila seluruh berkas memang klien murni, atau set <code>ssr: false</code> pada rute bila halaman itu sendiri tidak butuh render server.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: menguji sebuah komponen di sisi server dan sisi browser',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .wrap { display: flex; gap: 12px; flex-wrap: wrap; }
  .col { flex: 1 1 250px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 8px 0 4px; }
  .steps button { display: block; width: 100%; text-align: left; margin-bottom: 6px; padding: 8px 10px;
                  border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; font-size: 12px;
                  cursor: pointer; color: #334155; font-family: ui-monospace, monospace; }
  .steps button:hover { border-color: #94a3b8; }
  .steps button.done { background: #f0fdf4; border-color: #86efac; color: #15803d; font-weight: 700; }
  .pane { background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px; min-height: 54px; }
  .pane h4 { margin: 0 0 4px; font-size: 12px; color: #475569; }
  .pane p { margin: 0; font-family: ui-monospace, monospace; font-size: 11.5px; color: #0f172a; }
  .tag { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; }
  .t-ok { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
  .t-bad { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
  .t-warn { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
  .note { font-size: 12px; color: #475569; background: #fff; border: 1px solid #e2e8f0;
          border-radius: 6px; padding: 8px 10px; margin-top: 8px; min-height: 58px; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi: apa yang terjadi ketika komponen dirender di dua sisi</h3>
<div class="wrap">
  <div class="col steps" id="steps">
    <button data-i="0">1 · pakai new Date() di template</button>
    <button data-i="1">2 · baca localStorage saat setup</button>
    <button data-i="2">3 · pindahkan akses ke onMounted</button>
    <button data-i="3">4 · bungkus dengan &lt;ClientOnly&gt;</button>
    <button data-i="4">5 · hidrasi dijalankan ulang</button>
  </div>
  <div class="col">
    <div class="pane">
      <h4>HTML dari server</h4>
      <p id="srv">belum dirender</p>
    </div>
    <div class="pane">
      <h4>HTML di browser</h4>
      <p id="brw">belum dihidrasi</p>
    </div>
    <div class="lbl">Status hidrasi <span class="tag t-warn" id="st">belum dievaluasi</span></div>
    <div class="note" id="note">Langkah 1 meniru komponen yang mencetak waktu saat render; bandingkan kedua kotak setelah ditekan.</div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 5 langkah</b> — mulai dari komponen yang mencetak waktu.</div>
<script>
  var done = {};
  var out = [];
  var steps = [
    {
      srv: 'Terakhir diperbarui: 09:41:07',
      brw: 'Terakhir diperbarui: 09:41:19',
      tag: 'bad', st: 'hydration mismatch',
      note: 'Nilai waktu berubah di antara render server dan hidrasi, sehingga isi DOM browser berbeda dari HTML yang diterima.'
    },
    {
      srv: 'ReferenceError: localStorage is not defined',
      brw: 'tampil normal setelah hidrasi',
      tag: 'bad', st: 'error di server',
      note: 'Setup komponen juga dijalankan di Node tempat localStorage tidak ada; kode semacam ini harus dijaga atau ditunda ke klien.'
    },
    {
      srv: 'Terakhir diperbarui: 09:41:07',
      brw: 'Terakhir diperbarui: 09:41:07',
      tag: 'ok', st: 'server aman',
      note: 'Setelah akses dipindah ke onMounted, server tetap menghasilkan HTML yang sama seperti biasa dan tidak ada lagi akses DOM prematur.'
    },
    {
      srv: 'grafik menunggu di klien',
      brw: 'grafik: 128 titik data',
      tag: 'ok', st: 'ClientOnly bekerja',
      note: 'Server mengirim pengganti ringan, lalu komponen berat hanya dimuat di browser sehingga mismatch tidak mungkin terjadi.'
    },
    {
      srv: 'Terakhir diperbarui: 09:41:07',
      brw: 'Terakhir diperbarui: 09:41:07',
      tag: 'ok', st: 'hidrasi bersih',
      note: 'Isi kedua kotak identik: inilah kondisi hidrasi sehat ketika perhitungan komponen sama persis di server dan di browser.'
    }
  ];

  var srv = document.getElementById('srv');
  var brw = document.getElementById('brw');
  var st = document.getElementById('st');
  var note = document.getElementById('note');
  var foot = document.getElementById('foot');

  function render() {
    var n = 0;
    for (var k in done) if (done[k]) n++;
    foot.innerHTML = 'Sudah dicoba: <b>' + n + ' dari 5 langkah</b> — ' +
      (n === 5 ? 'seluruh skenario sudah dicoba, dari mismatch sampai hidrasi bersih.' :
        'lanjutkan berurutan agar perbandingan kedua kotak terasa bedanya.');
  }

  var btns = document.querySelectorAll('#steps button');
  for (var i = 0; i < btns.length; i++) {
    btns[i].onclick = function () {
      var idx = +this.getAttribute('data-i');
      var s = steps[idx];
      if (done[idx]) return;
      done[idx] = true;
      this.className = 'done';
      srv.textContent = s.srv;
      brw.textContent = s.brw;
      st.className = 'tag t-' + s.tag;
      st.textContent = s.st;
      note.textContent = s.note;
      render();
    };
  }
</script>
</body>
</html>`,
      hint: 'Tekan kelima langkah berurutan dan perhatikan status hidrasi berubah dari mismatch menjadi bersih setelah akses klien dipindah ke tempat yang tepat.'
    },
    {
      type: 'tip',
      title: 'Options API tetap diperbolehkan, pilih berdasarkan situasi',
      text: '<p>Nuxt tidak melarang Options API: blok <code>&lt;script&gt;</code> biasa dengan <code>export default { ... }</code> tetap berjalan penuh, bahkan dapat digabung dengan <code>&lt;script setup&gt;</code> dalam satu berkas untuk menampung opsi seperti <code>name</code> atau <code>inheritAttrs</code>. Untuk komponen lama yang sudah stabil, mempertahankannya lebih baik daripada merewrite tanpa tujuan yang jelas. Satu pengecualian perlu diingat: komponen Options API yang memanggil komposabel Nuxt sebaiknya dibungkus <code>defineNuxtComponent</code> alih-alih <code>defineComponent</code>, karena hanya bentuk pertama yang menjaga konteks Nuxt tetap aktif.</p>'
    },
    {
      type: 'warn',
      title: 'Lima kesalahan fondasi yang paling sering muncul saat migrasi',
      text: '<ul><li><b>Memutasi props.</b> Menugaskan <code>props.judul = "Baru"</code> memunculkan peringatan dan membuat data induk tidak konsisten; kirim peristiwa lewat <code>emit</code> lalu biarkan induk yang mengubah.</li><li><b>Membaca <code>window</code> atau <code>localStorage</code> di luar <code>onMounted</code>.</b> Setup komponen ikut dijalankan di Node, sehingga baris itu langsung menggagalkan render server.</li><li><b>Menganggap <code>onMounted</code> berjalan juga di server.</b> Hook ini hanya dijalankan di browser; untuk pekerjaan sebelum render server, pakai <code>onServerPrefetch</code>.</li><li><b>Nama template ref tidak cocok.</b> <code>useTemplateRef("daftar")</code> dengan elemen <code>ref="daftarList"</code> menghasilkan <code>null</code> tanpa error apa pun.</li><li><b>Memindahkan komponen tanpa membersihkan kerangkanya.</b> <code>main.js</code> lama, router ganda, dan pendaftaran global yang masih tersisa menyebabkan perilaku aneh yang sulit dilacak.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['<code>&lt;script setup&gt;</code>', 'Bentuk penulisan komponen Vue yang membuat isi blok menjadi fungsi setup dan seluruh namanya otomatis tersedia di template tanpa <code>export default</code>.'],
        ['Compiler macro', 'Fungsi seperti <code>defineProps</code> dan <code>defineEmits</code> yang dibaca compiler saat kompilasi sehingga tidak perlu diimpor dan tidak menjadi kode runtime.'],
        ['Props', 'Data yang diberikan induk kepada anak; selalu baca-saja dan hanya boleh berubah dari sisi induk.'],
        ['Emits', 'Daftar peristiwa yang boleh dipancarkan komponen kepada induk; mendeklarasikannya membuat nama peristiwa ikut terketik.'],
        ['<code>defineModel</code>', 'Macro yang menggabungkan prop <code>modelValue</code> dan emit <code>update:modelValue</code> sehingga <code>v-model</code> cukup dideklarasikan satu kali.'],
        ['Slot scoped', 'Slot yang mengirim data milik anak kembali ke induk sehingga induk dapat menentukan tampilan isinya sendiri.'],
        ['Template ref', 'Hubungan antara atribut <code>ref</code> pada elemen template dengan variabel di skrip, dipakai untuk menyentuh DOM secara langsung.'],
        ['Lifecycle hook', 'Titik eksekusi dalam usia komponen seperti <code>onMounted</code> dan <code>onUnmounted</code>; di Nuxt sebagian hanya berjalan di browser.'],
        ['<code>&lt;ClientOnly&gt;</code>', 'Komponen pembungkus yang merender isinya hanya setelah browser siap, solusi utama untuk komponen yang tidak aman dirender di server.'],
        ['Hydration mismatch', 'Kondisi ketika HTML hasil render server berbeda dari hitungan browser saat hidrasi, biasanya akibat waktu, angka acak, atau akses API browser.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen <code>KartuProduk</code> dengan <code>&lt;script setup&gt;</code> yang menerima props bertipe (judul, harga, diskon) dan memancarkan peristiwa <code>beli</code>; pakai di satu halaman tanpa menulis import apa pun.</li><li>Tulis komponen <code>InputCari</code> memakai <code>defineModel</code>, lalu bandingkan jumlah barisnya dengan versi lama yang menulis prop <code>modelValue</code> dan emit <code>update:modelValue</code> secara manual.</li><li>Pindahkan satu komponen Vue lama ke <code>app/components/</code>, hapus sisa <code>main.js</code> yang tidak terpakai, lalu catat pesan error apa yang muncul sebelum akhirnya komponen berjalan bersih.</li><li><b>Checkpoint:</b> penulis mampu menjelaskan alur data satu arah, menulis props/emits/defineModel dengan tipe, memakai slot dan template ref, serta menentukan sendiri sebuah komponen aman dua sisi atau wajib dibungkus <code>&lt;ClientOnly&gt;</code>.</li></ol>'
    }
  ],
  recap: [
    '<code>&lt;script setup&gt;</code> menjadi bentuk bawaan: tanpa <code>export default</code>, seluruh nama di setup otomatis terlihat di template, dan <b>alur data satu arah</b> — props turun, emits naik — tetap dijaga.',
    'Deklarasi bertipe lewat <code>defineProps</code>, <code>defineEmits</code>, dan <code>defineModel</code> menggantikan boilerplate manual, dengan <code>withDefaults</code> sebagai satu-satunya cara menaruh nilai awal pada props bertipe.',
    'Slot, template ref, dan lifecycle melengkapi komponen yang fleksibel; <code>onMounted</code> hanya dijalankan di browser sehingga aman untuk API DOM, sementara kebutuhan sebelum render server dijawab <code>onServerPrefetch</code>.',
    'Migrasi komponen lama berarti membuang <code>main.js</code>, router manual, dan pendaftaran global; komponen yang tidak aman dua sisi dibungkus <code>&lt;ClientOnly&gt;</code>, sementara Options API tetap sah dipakai bila memang dibutuhkan.'
  ]
});
