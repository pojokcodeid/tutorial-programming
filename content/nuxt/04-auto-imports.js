/* ============================================================
   Pelajaran Nuxt — 04: Auto-Import, Komposabel & Utilitas
   (Roadmap Level 1 — bab Fondasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'auto-imports',
  title: 'Auto-Import, Komposabel & Utilitas',
  chapter: 'Fondasi',
  duration: '24 menit',
  intro: [
    'Proyek Vue biasa diawali dengan deretan baris import: satu untuk <code>ref</code>, satu untuk komponen, satu lagi untuk utilitas kecil. Di Nuxt deretan itu hilang karena <b>Nuxt membaca isi folder proyek lalu menuliskan import-nya sendiri</b> — hasilnya berkas jauh lebih ringkas, tetapi nama yang muncul begitu saja tetap punya aturan penulisan yang wajib dipahami sejak awal.',
    'Ada empat sumber: <code>app/components/</code> untuk komponen, <code>app/composables/</code> untuk komposabel, <code>app/utils/</code> untuk utilitas, serta bawaan kerangka berupa API Vue (<code>ref</code>, <code>computed</code>, <code>useRoute</code>) dan komposabel Nuxt (<code>useFetch</code>, <code>useState</code>). Scanner bekerja saat dev server menyala dan saat build, lalu menulis hasilnya ke <code>.nuxt/imports.d.ts</code> supaya editor ikut memahami daftar nama yang sama.',
    'Pelajaran ini membedah aturan pemindaian beserta penamaannya, alias <code>#imports</code>, konfigurasi pada <code>nuxt.config</code> untuk menambah lokasi atau mematikan auto-import, prefix <code>Lazy</code>, manfaat tree-shaking bagi ukuran bundel, pelengkapan IDE, sampai situasi di mana import manual tetap harus ditulis.'
  ],
  objectives: [
    'Menjelaskan empat sumber auto-import beserta cara scanner membaca folder dan aturan penamaan tiap sumbernya',
    'Menulis komposabel pada <code>app/composables/</code> dan utilitas pada <code>app/utils/</code> sehingga langsung dapat dipakai tanpa import',
    'Mengatur auto-import lewat <code>nuxt.config</code>: menambah direktori, mematikan sebagian atau seluruhnya, serta mendaftarkan paket pihak ketiga',
    'Menentukan kapan memakai prefix <code>Lazy</code>, kapan import manual tetap diperlukan, dan bagaimana auto-import menjaga ukuran bundel'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat sumber nama yang muncul tanpa import</h3><p><b>Auto-import bukan pendaftaran global.</b> Pendaftaran global menaruh seluruh nama di memori sepanjang aplikasi sehingga bundler sulit membuang bagian yang tidak terpakai; auto-import justru menyuntikkan satu baris import tepat di tempat nama dipakai. Karena itu tipenya tetap utuh, DevTools masih menunjukkan berkas asal sebuah komponen, dan tree-shaking tetap bekerja seperti pada proyek Vue biasa.</p><table><thead><tr><th>Sumber</th><th>Lokasi</th><th>Contoh berkas</th><th>Jadi nama</th></tr></thead><tbody><tr><td><b>Komponen</b></td><td><code>app/components/</code></td><td><code>base/Button.vue</code></td><td><code>&lt;BaseButton&gt;</code></td></tr><tr><td><b>Komposabel</b></td><td><code>app/composables/</code></td><td><code>useCounter.ts</code></td><td><code>useCounter()</code></td></tr><tr><td><b>Utilitas</b></td><td><code>app/utils/</code></td><td><code>formatHarga.ts</code></td><td><code>formatHarga()</code></td></tr><tr><td><b>API Vue dan Nuxt</b></td><td>bawaan kerangka</td><td><code>ref</code>, <code>useRoute</code>, <code>useFetch</code></td><td>selalu tersedia</td></tr></tbody></table><p>Tiga baris pertama berasal dari isi folder proyek, sedangkan baris terakhir bawaan kerangka sehingga tetap ada walau folder komponen masih kosong. Akibatnya sebuah halaman Nuxt dapat berisi <code>ref</code>, <code>await useFetch(...)</code>, dan <code>&lt;AppHeader/&gt;</code> dalam satu berkas yang bersih tanpa satu pun baris import — dan semua nama itu tetap bisa dilacak kembali ke berkasnya masing-masing.</p>'
    },
    {
      type: 'example',
      title: 'Satu halaman tanpa import: komponen, API Vue, dan komposabel',
      lang: 'html',
      output: false,
      code: `<!-- app/pages/index.vue — nol baris import; semua nama datang dari scanner -->
<script setup lang="ts">
// API Vue: ref dan computed sudah tersedia tanpa import
const kata = ref('')
const terisi = computed(() => kata.value.trim().length > 0)

// komposabel bawaan Nuxt: useFetch ikut auto-import
const { data: produk } = await useFetch('/api/produk')

// komposabel buatan sendiri: app/composables/useKeranjang.ts
const { jumlah, tambah } = useKeranjang()
</script>

<template>
  <section>
    <!-- komponen: app/components/base/Button.vue dibaca sebagai BaseButton -->
    <BaseButton :disabled="!terisi" @press="tambah(produk[0])">
      Beli sekarang
    </BaseButton>
    <p>{{ formatRupiah(produk[0].harga) }} · {{ jumlah }} item</p>
  </section>
</template>`,
      explain: [
        'Tidak ada baris <code>import</code> sama sekali, tetapi setiap nama tetap punya berkas asal: <code>BaseButton</code> dari <code>app/components/base/Button.vue</code>, <code>useKeranjang</code> dari <code>app/composables/useKeranjang.ts</code>, dan <code>formatRupiah</code> dari <code>app/utils/formatRupiah.ts</code> — ketiganya disusun scanner satu kali lalu disuntikkan di belakang layar.',
        'Karena disuntikkan sebagai import biasa, <code>await useFetch(...)</code> tetap bekerja pada komponen yang dirender di server; auto-import mengganti cara menulis import, bukan mengganti cara kerja Vue maupun Nuxt.',
        'Jalur berkas ikut menyusun nama: segmen folder menempel di depan nama berkas sehingga <code>base/Button.vue</code> terbaca <code>BaseButton</code>, dan dua berkas bernama sama di folder berbeda tidak pernah saling bentrok.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Cara scanner membaca folder</h3><p>Pemindaian berlangsung dua kali: saat <code>nuxt dev</code> menyala dan saat <code>nuxt build</code> dijalankan. Hasilnya ditulis ke <code>.nuxt/imports.d.ts</code> untuk fungsi serta ke daftar komponen internal untuk berkas <code>.vue</code>, sehingga editor dan bundler memperoleh informasi yang sama dari satu sumber. Lima aturan berikut menentukan apakah sebuah nama dikenal atau tidak:</p><ul><li><b>Komposabel dan utilitas hanya dibaca dari tingkat atas</b> — <code>app/composables/nested/utils.ts</code> tidak ikut terbaca. Buka lewat re-export pada <code>app/composables/index.ts</code>, atau tambahkan pola folder ke <code>imports.dirs</code>.</li><li><b>Ekspor bernama dipakai apa adanya</b>, sedangkan ekspor default diambil dari nama berkas dalam bentuk camelCase: <code>use-jam.ts</code> menjadi <code>useJam()</code>.</li><li><b>Komponen justru dibaca berjenjang</b> — seluruh subfolder ikut dipindai dengan segmen folder menempel di depan nama berkas.</li><li><b>Berkas berawalan tanda hubung diabaikan</b> oleh <code>ignorePrefix</code> (bawaan <code>-</code>) di folder rute, layout, dan middleware, sehingga <code>-draft.vue</code> boleh disimpan sebagai arsip tanpa ikut dirender.</li><li><b>Hanya ekstensi terdaftar yang dipakai</b> — <code>.js</code>, <code>.ts</code>, <code>.mjs</code>, <code>.jsx</code>, <code>.tsx</code>, dan <code>.vue</code> sesuai kunci <code>extensions</code> pada konfigurasi.</li></ul><p>Scanner bekerja berdasarkan lokasi berkas, bukan berdasarkan isi tulisan di dalamnya: menambahkan fungsi bernama <code>useFilter</code> di berkas mana pun di luar folder itu tidak otomatis menjadikannya auto-import.</p>'
    },
    {
      type: 'example',
      title: 'Komposabel dengan ekspor default dan utilitas yang langsung siap pakai',
      lang: 'typescript',
      output: false,
      code: `# app/composables/useCounter.ts — named export, dipakai persis seperti ditulis
export const useCounter = () => {
  const count = useState('counter', () => 0)
  const tambah = () => { count.value++ }
  const reset = () => { count.value = 0 }
  return { count, tambah, reset }
}

# app/composables/use-jam.ts — default export diambil dari nama berkas
export default function () {
  const jam = ref(new Date())
  const ulang = () => { jam.value = new Date() }
  return { jam, ulang }
}

# app/utils/formatRupiah.ts — fungsi utilitas dipanggil langsung dari template
export const formatRupiah = (n: number) =>
  'Rp' + n.toLocaleString('id-ID')

# app/composables/index.ts — pintu masuk untuk berkas di subfolder
export { useFilter } from './nested/useFilter.ts'`,
      explain: [
        'Berkas komposabel tidak menuntut pola khusus: yang menentukan nama adalah ekspornya. Named export dipakai persis seperti ditulis, sementara default export diambil dari nama berkas dalam bentuk camelCase — itulah sebabnya <code>use-jam.ts</code> manggil <code>useJam()</code>.',
        '<code>useState</code> dipanggil di dalam komposabel, bukan di luar; inilah alasan komposabel Nuxt harus dipanggil dari setup komponen, plugin, atau middleware supaya konteks Nuxt masih aktif saat dieksekusi.',
        'Berkas di subfolder tidak ikut dipindai, sehingga re-export pada <code>index.ts</code> adalah cara paling ringkas membukanya; alternatifnya adalah menambahkan pola folder ke <code>imports.dirs</code> di berkas konfigurasi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Alias #imports dan kapan import tetap ditulis</h3><p>Setiap nama yang di-auto-import juga diekspos lewat alias <code>#imports</code>, sehingga impor dapat dibuat eksplisit tanpa kehilangan kenyamanan: <code>import { ref, useFetch } from "#imports"</code>. Cara ini berguna saat menulis komposabel yang akan dibagikan ke proyek lain atau saat sebuah linter menuntut setiap simbol berasal dari tempat yang jelas. Komponen memiliki padanan serupa berupa <code>#components</code>.</p><p>Empat situasi berikut tetap menuntut import manual:</p><ul><li><b>Nama bentrok.</b> Dua berkas mengekspor fungsi dengan nama sama, lalu scanner hanya bisa memilih salah satu dan memunculkan peringatan. Solusi terbaik adalah mengganti nama salah satunya, atau mengimpor eksplisit dari <code>#imports</code> pada berkas yang bersangkutan.</li><li><b>Pemakaian dinamis.</b> <code>&lt;component :is="nama"&gt;</code> membutuhkan referensi komponen sebagai nilai, bukan string; karena itu tulis <code>import { BaseCard } from "#components"</code>, atau pakai <code>resolveComponent("Nama")</code> yang hanya menerima string literal.</li><li><b>Paket pihak ketiga.</b> Tanpa modul Nuxt, ekspor pustaka luar tidak ikut tersedia; daftarkan lewat <code>imports.presets</code> atau impor sendiri seperti proyek Vue biasa.</li><li><b>Kode di luar aplikasi.</b> Berkas uji atau skrip yang dijalankan tanpa instance Nuxt tidak memperoleh hasil scan, sehingga imporan eksplisit adalah satu-satunya jalan.</li></ul>'
    },
    {
      type: 'example',
      title: 'Mengatur, mematikan, dan menambah auto-import dari satu konfigurasi',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts
export default defineNuxtConfig({
  imports: {
    // true (bawaan) | false -> mematikan auto-import komposabel dan utils
    autoImport: true,
    // true (bawaan) | false -> berhenti memindai folder composable milik proyek
    scan: true,
    // lokasi tambahan selain ~/composables dan ~/utils
    dirs: ['~/shared/composables', '~/domains/*/utils'],
    // mendaftarkan ekspor pustaka pihak ketiga
    presets: [
      { from: 'vue-i18n', imports: ['useI18n'] },
      { from: '@vueuse/core', imports: ['useDark', 'useWindowSize'] },
    ],
  },

  components: {
    // [] -> mematikan auto-import komponen dari folder milik proyek
    dirs: [],
  },
})`,
      explain: [
        'Ada dua sakelar terpisah: <code>autoImport</code> mematikan seluruh mekanisme, sedangkan <code>scan</code> hanya berhenti membaca folder kita sendiri — API Vue seperti <code>ref</code> tetap hidup pada opsi kedua sehingga migrasi besar bisa dilakukan bertahap tanpa merusak seluruh halaman.',
        '<code>dirs</code> menambah lokasi pemindaian tanpa menghapus bawaan, jadi folder komposabel lama tetap berfungsi selama polanya cocok; lewat <code>presets</code>, <code>useI18n()</code> menjadi tersedia di seluruh berkas tanpa satu pun baris import.',
        '<code>components.dirs: []</code> mematikan pemindaian komponen milik proyek tetapi tidak mempengaruhi komponen yang didaftarkan modul, sehingga komponen dari pustaka UI tetap muncul walau konfigurasi ini diisi kosong.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Prefix Lazy untuk komponen berat</h3><p>Nama komponen yang diawali <code>Lazy</code> otomatis diubah menjadi impor dinamis. <code>&lt;LazyBaseChart/&gt;</code> tidak ikut terbungkus dalam bundel halaman: kodenya dipisah menjadi berkas tersendiri dan baru diminta ketika komponen itu benar-benar dirender. Pola ini tepat untuk bagian halaman yang besar dan tidak selalu tampil — tabel analitik, peta, editor teks, atau panel grafik.</p><p>Pemakaian yang sehat: bungkus dengan <code>v-if</code>, tampilkan pengganti ringan selama kode belum tiba, lalu biarkan komponen berat datang belakangan. <code>Lazy</code> hanya menunda pemuatan kode, bukan menghidrasinya; untuk komponen yang memang tidak perlu interaktif, Nuxt menyediakan strategi hidrasi tertunda seperti <code>hydrate-on-visible</code> yang dibahas pada pelajaran optimasi performa.</p>'
    },
    {
      type: 'example',
      title: 'Lazy untuk komponen berat, impor eksplisit untuk nama dinamis',
      lang: 'vue',
      output: false,
      code: `<!-- app/pages/index.vue -->
<script setup lang="ts">
const siap = ref(false)
const data = [12, 38, 24, 31]

// jalur eksplisit: dipakai ketika referensi harus dibawa sebagai nilai
import { BaseCard } from '#components'

// resolveComponent hanya menerima string literal, bukan variabel
const ikon = resolveComponent('IkonCek')
</script>

<template>
  <button @click="siap = true">Tampilkan grafik</button>

  <!-- kode komponen diunduh hanya pada saat benar-benar dirender -->
  <LazyBaseChart v-if="siap" :data="data" />

  <component :is="BaseCard" judul="Ringkasan" />
  <component :is="ikon" />
</template>`,
      explain: [
        'Dua jalur berbeda melayani kebutuhan dinamis: <code>resolveComponent</code> menerima string nama lalu mengembalikan referensinya, sedangkan impor dari <code>#components</code> dipakai ketika referensi itu harus disimpan sebagai nilai — keduanya diperlukan karena compiler hanya menganalisis bentuk statis dari template.',
        'Tanpa prefix, <code>BaseChart</code> ikut terbungkus bersama halaman sehingga pengunjung membayar ukurannya sejak berkas pertama dimuat; dengan <code>Lazy</code>, berkasnya terpisah dan hanya diminta ketika tombol di atas ditekan.',
        'Pemisahan chunk seperti ini sebaiknya diputuskan sejak menulis template, bukan ditunda ke fase optimasi: setelah bundel produksi jadi, memindahkan komponen antar chunk berarti mengubah struktur import dan menguji ulang seluruh halaman.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kenapa bundel tetap kecil dan editor tetap pintar</h3><p>Dua manfaat ini berangkat dari keputusan yang sama. Karena impor disuntikkan hanya pada tempat pemakaian, bundler dapat membuang fungsi yang tidak pernah dipanggil: komposabel yang hanya dibuka di satu halaman tidak ikut ke halaman lain, dan komponen yang tidak pernah muncul di template tidak menjadi bagian dari berkas output sama sekali. Sebaliknya, mendaftarkan seluruh komponen secara global memaksa setiap berkas berdiri sendiri sebagai chunk sehingga navigasi pertama justru lebih berat.</p><p>Di sisi editor, kuncinya adalah <code>.nuxt/imports.d.ts</code>. Berkas deklarasi itu dibuat oleh <code>nuxt prepare</code>, <code>nuxt dev</code>, dan <code>nuxt build</code>; selama belum ada, menulis <code>useKeranjang()</code> akan menampilkan garis merah <i>Cannot find name</i> meskipun kodenya sudah benar. Setelah <code>git clone</code>, jalankan <code>npm run prepare</code> sekali agar pelengkapan nama, tipe props, dan daftar rute langsung pulih tanpa menyalakan dev server.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: dari berkas di folder sampai nama siap dipakai',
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
  .term { background: #0f172a; color: #a5f3fc; font-family: ui-monospace, monospace; font-size: 11.5px;
          padding: 10px; border-radius: 6px; min-height: 170px; white-space: pre-wrap; line-height: 1.5; }
  .term b { color: #4ade80; }
  .term i { color: #facc15; font-style: normal; }
  .chips { display: flex; gap: 6px; flex-wrap: wrap; }
  .chip { padding: 4px 10px; border-radius: 9999px; font-size: 11.5px; font-weight: 700;
          background: #f1f5f9; color: #94a3b8; border: 1px dashed #cbd5e1; font-family: ui-monospace, monospace; }
  .chip.on { background: #eef2ff; color: #4338ca; border: 1px solid #a5b4fc; border-style: solid; }
  .note { font-size: 12px; color: #475569; background: #fff; border: 1px solid #e2e8f0;
          border-radius: 6px; padding: 8px 10px; margin-top: 8px; min-height: 58px; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi: scanner Nuxt membangun daftar nama dari isi folder</h3>
<div class="wrap">
  <div class="col steps" id="steps">
    <button data-i="0">1 · tulis app/composables/useKeranjang.ts</button>
    <button data-i="1">2 · tulis app/utils/formatRupiah.ts</button>
    <button data-i="2">3 · tulis app/components/base/Button.vue</button>
    <button data-i="3">4 · nuxt dev: scanner membaca folder</button>
    <button data-i="4">5 · .nuxt/imports.d.ts terbentuk</button>
    <button data-i="5">6 · pakai tanpa import, cek bundle</button>
  </div>
  <div class="col">
    <div class="term" id="term">$ jalankan langkah di kiri secara berurutan</div>
    <div class="lbl">Nama yang tersedia</div>
    <div class="chips">
      <span class="chip" id="k1">useKeranjang()</span>
      <span class="chip" id="k2">formatRupiah()</span>
      <span class="chip" id="k3">&lt;BaseButton&gt;</span>
      <span class="chip" id="k4">ref()</span>
    </div>
    <div class="lbl">Catatan langkah</div>
    <div class="note" id="note">Langkah 1 membuat komposabel; nama baru baru terdaftar setelah scanner membacanya.</div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 6 langkah</b> — mulai dari membuat berkas komposabel.</div>
<script>
  var done = {};
  var out = [];
  var steps = [
    {
      line: '<b># app/composables/useKeranjang.ts</b>\\nexport const useKeranjang = () => { ... }\\n<i>-> berkas baru, nama belum terdaftar</i>',
      note: 'Berkas diletakkan tepat di tingkat atas app/composables; subfolder baru tidak ikut terbaca.',
      chip: 'k1'
    },
    {
      line: '<b># app/utils/formatRupiah.ts</b>\\nexport const formatRupiah = (n) => "Rp" + n\\n<i>-> utilitas siap menjadi fungsi global</i>',
      note: 'Folder app/utils diperlakukan sama dengan composables: ekspor bernama dipakai apa adanya.',
      chip: 'k2'
    },
    {
      line: '<b># app/components/base/Button.vue</b>\\n&lt;template&gt;&lt;button&gt;&lt;slot /&gt;&lt;/button&gt;&lt;/template&gt;\\n<i>-> jalur folder menentukan nama</i>',
      note: 'Segmen folder base menempel di depan nama berkas sehingga kelak menjadi BaseButton.',
      chip: 'k3'
    },
    {
      line: '<b>$ nuxt dev</b>\\nNuxt 4.7.0 with Node v22.14.0\\n<i>-> memindai components, composables, utils</i>',
      note: 'Scanner berjalan saat dev server menyala; hasilnya disimpan di folder .nuxt/ yang tidak boleh diedit.',
      folder: true
    },
    {
      line: '<b>$ cat .nuxt/imports.d.ts</b>\\ndeclare global { const useKeranjang: typeof import(...).useKeranjang }\\n<i>-> editor menerima daftar nama</i>',
      note: 'Berkas inilah yang membuat pelengkapan nama bekerja; tanpanya editor menampilkan Cannot find name.'
    },
    {
      line: '<b># app/pages/index.vue</b>\\nconst { jumlah } = useKeranjang()   // tanpa import\\n<i>-> bundle: fungsi tak terpakai ikut terbuang</i>',
      note: 'Karena impor menyertai pemakaian, bundler membuang kode yang tidak pernah dipanggil dan ukuran berkas akhir mengecil.',
      done: true
    }
  ];

  var term = document.getElementById('term');
  var note = document.getElementById('note');
  var foot = document.getElementById('foot');

  function render() {
    term.innerHTML = out.join('\\n');
    term.scrollTop = term.scrollHeight;
    var n = 0;
    for (var k in done) if (done[k]) n++;
    foot.innerHTML = 'Sudah dicoba: <b>' + n + ' dari 6 langkah</b> — ' +
      (n === 6 ? 'seluruh alur scanner sudah dicoba, dari berkas baru sampai bundle yang mengecil.' :
        'lanjutkan berurutan agar terlihat kapan sebuah nama resmi dikenal.');
  }

  var btns = document.querySelectorAll('#steps button');
  for (var i = 0; i < btns.length; i++) {
    btns[i].onclick = function () {
      var idx = +this.getAttribute('data-i');
      var s = steps[idx];
      if (done[idx]) return;
      done[idx] = true;
      this.className = 'done';
      out.push(s.line);
      note.textContent = s.note;
      if (s.chip) document.getElementById(s.chip).className = 'chip on';
      render();
    };
  }
</script>
</body>
</html>`,
      hint: 'Jalankan enam langkah berurutan, lalu perhatikan kapan chip nama menyala — titik itulah scanner mengubah berkas menjadi impor yang siap dipakai.'
    },
    {
      type: 'tip',
      title: 'Tiga kebiasaan yang menjaga auto-import tetap terbaca',
      text: '<p><b>Pertama</b>, jalankan <code>npm run prepare</code> setelah <code>git clone</code> atau setelah menambah komposabel baru sementara dev server sedang mati — perintah itu membangun ulang <code>.nuxt/imports.d.ts</code> tanpa menyalakan seluruh aplikasi. <b>Kedua</b>, paksa penamaan yang disiplin: komposabel selalu berawalan <code>use</code>, utilitas memakai kata kerja yang jelas seperti <code>formatRupiah</code> atau <code>parseTanggal</code>, dan komponen memakai PascalCase. <b>Ketiga</b>, saat menulis berkas yang akan dipakai lintas proyek, tulis impor eksplisit dari <code>#imports</code> agar berkas itu tetap hidup walau dipindah ke luar Nuxt.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan auto-import yang paling sering memakan waktu',
      text: '<ul><li><b>Menganggap subfolder ikut dipindai.</b> <code>app/composables/nested/useFilter.ts</code> tidak dikenal sampai dire-ekspor dari <code>index.ts</code> atau dimasukkan ke <code>imports.dirs</code>; gejalanya hanya satu: nama tidak dikenal di editor.</li><li><b>Membiarkan dua berkas berebut satu nama.</b> Scanner memilih salah satu dan memunculkan peringatan saat build. Rename salah satunya, jangan mengandalkan urutan pemindaian yang bisa berubah kapan saja.</li><li><b>Memberi variabel ke <code>resolveComponent</code>.</b> Fungsi itu hanya menerima string literal yang dianalisis saat kompilasi; nama yang dibentuk dari variabel akan gagal diam-diam dan menghasilkan komponen kosong.</li><li><b>Memanggil komposabel Nuxt di luar konteksnya.</b> <code>useState</code> atau <code>useFetch</code> yang dipanggil di luar setup, plugin, atau middleware memunculkan error <i>Nuxt instance is unavailable</i> — ini masalah penempatan pemanggilan, bukan masalah auto-import.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Auto-import', 'Mekanisme Nuxt yang menyuntikkan baris import pada tempat sebuah nama dipakai, menggantikan pendaftaran global tanpa menghilangkan tiping maupun tree-shaking.'],
        ['Komposabel (composable)', 'Fungsi Composition API yang membungkus logika berulang; ditulis di <code>app/composables/</code> dan langsung dapat dipanggil dengan nama ekspornya.'],
        ['Scanner Nuxt', 'Proses pembaca isi folder yang berjalan saat dev dan build, lalu menulis daftar nama ke <code>.nuxt/imports.d.ts</code> serta daftar komponen internal.'],
        ['pathPrefix', 'Opsi penamaan komponen yang menempelkan segmen folder di depan nama berkas; aktif sebagai bawaan, misalnya <code>base/Button.vue</code> menjadi <code>BaseButton</code>.'],
        ['#imports', 'Alias berisi seluruh auto-import sehingga sebuah berkas dapat menuliskan impornya secara eksplisit tanpa kehilangan tipe.'],
        ['#components', 'Alias berisi daftar komponen yang terdaftar, dipakai ketika referensi komponen harus dibawa sebagai nilai atau untuk memaksa impor eksplisit.'],
        ['Prefix Lazy', 'Awalan pada nama komponen yang mengubahnya menjadi impor dinamis sehingga kodenya terpisah menjadi berkas chunk tersendiri.'],
        ['Tree-shaking', 'Pembuangan kode yang tidak pernah dipakai oleh bundler; bekerja efektif karena auto-import menyertai pemakaian, bukan mendaftarkan semuanya sejak awal.'],
        ['.nuxt/imports.d.ts', 'Berkas deklarasi tipe hasil <code>nuxt prepare</code> atau <code>nuxt dev</code> yang membuat editor melengkapi nama auto-import beserta tipenya.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat tiga berkas — satu di <code>app/composables/</code>, satu di <code>app/utils/</code>, satu di <code>app/components/</code> — lalu pakai ketiganya di satu halaman tanpa menulis import sama sekali dan catat nama apa saja yang muncul di pelengkapan editor.</li><li>Tambahkan komposabel pada <code>app/composables/nested/</code>, amati bahwa namanya tidak dikenal, lalu perbaiki dengan dua cara berbeda (re-export dari <code>index.ts</code> dan <code>imports.dirs</code>) serta bandingkan hasilnya.</li><li>Set <code>imports: { autoImport: false }</code> sementara waktu, jalankan dev server, dan daftar semua nama yang mendadak tidak dikenal; kembalikan konfigurasi setelah paham apa saja yang hilang.</li><li><b>Checkpoint:</b> penulis mampu menjelaskan empat sumber auto-import, menulis komposabel dan utilitas yang langsung terbaca scanner, mengatur <code>imports.dirs</code> serta <code>presets</code>, dan menyebut tiga situasi di mana import manual tetap ditulis tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    '<b>Auto-import menyuntikkan impor pada tempat pemakaian</b>, bukan mendaftarkan nama secara global — tipenya utuh, asal berkas tetap terlacak, dan tree-shaking tetap berjalan.',
    'Penamaan mengikuti lokasi: komponen ikut jalur folder (<code>base/Button.vue</code> menjadi <code>&lt;BaseButton&gt;</code>), komposabel dan utilitas mengikuti ekspornya, dengan pemindaian tingkat atas saja untuk folder komposabel.',
    '<code>nuxt.config</code> mengatur segalanya lewat <code>imports.autoImport</code>, <code>imports.scan</code>, <code>imports.dirs</code>, <code>imports.presets</code>, dan <code>components.dirs</code>.',
    'Prefix <code>Lazy</code> memisahkan kode berat menjadi chunk sendiri, alias <code>#imports</code> menyediakan jalur eksplisit, dan <code>.nuxt/imports.d.ts</code> membuat editor tetap melengkapi tanpa import.'
  ]
});
