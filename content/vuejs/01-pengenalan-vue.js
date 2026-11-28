/* ============================================================
   Pelajaran Vue.js — 01: Pengenalan Vue.js: Progressive Framework untuk UI
   (Roadmap Level 0 — bab Fundamental)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'pengenalan-vue',
  title: 'Pengenalan Vue.js: Progressive Framework untuk UI',
  chapter: 'Fundamental',
  duration: '13 menit',
  intro: [
    'Membangun antarmuka secara manual di JavaScript terasa seperti menyetir tanpa setir: setiap kali nilainya berubah, kita harus menemukan sendiri elemen mana yang harus diperbarui, menimpanya, lalu berharap tidak ada bagian lain yang tertinggal. <b>Vue.js mengambil alih tugas itu</b> — kita menyatakan <i>bagaimana</i> tampilan seharusnya terlihat, Vue yang menerjemahkannya ke DOM dan memperbaruinya setiap kali datanya berubah.',
    '<b>Vue adalah progressive JavaScript framework</b> untuk membangun antarmuka pengguna. Bukan library raksasa yang memaksa satu cara kerja, dan bukan framework berat dengan seribu konvensi: Vue dimulai dari satu file, lalu bertambah lapisannya — routing, state, tooling — hanya ketika proyek benar-benar membutuhkannya.',
    'Di pelajaran ini kita membedah empat hal sekaligus: perbedaan antara penulisan imperatif dan deklaratif, makna <i>reactive UI</i> beserta dependency tracking di baliknya, jejak sejarah Vue 2 menuju Vue 3, serta peta ekosistem (Vue Router, Pinia, Vite, Vue Devtools, create-vue) yang akan menemani sepanjang bab ini.'
  ],
  objectives: [
    'Menjelaskan pengertian Vue.js sebagai progressive framework serta menempatkannya dibanding React dan Angular lewat tabel perbandingan',
    'Membedakan penulisan imperatif dengan deklaratif-reaktif pada sederet kode counter yang sama',
    'Membaca peta ekosistem Vue — create-vue, Vite, Vue Router, Pinia, dan Vue Devtools — beserta peran masing-masing',
    'Menentukan kapan sebuah proyek layak memilih Vue, termasuk mempertimbangkan jarak Vue 2 dan Vue 3'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Apa itu Vue.js, dan mengapa disebut framework?</h3><p><b>Vue.js adalah framework JavaScript reaktif untuk membangun antarmuka pengguna</b>, dibuat Evan You pada 2014 dan kini dikembangkan oleh tim inti bersama komunitas open source di bawah payung Organisasi OpenJS. Versi yang dipakai sepanjang materi ini adalah <b>Vue 3.5+</b> dengan Composition API. Kunci kerjanya cuma satu kalimat: <b>kamu mendeklarasikan state, Vue merender tampilan, dan setiap perubahan state memperbarui tampilan otomatis</b>.</p><p>Bila dibandingkan dua tetangga paling sering diperdebatkan, posisinya kira-kira begini:</p><table><thead><tr><th>Aspek</th><th>Vue</th><th>React</th><th>Angular</th></tr></thead><tbody><tr><td><b>Jenis</b></td><td>Progressive framework</td><td>Library UI</td><td>Framework lengkap</td></tr><tr><td><b>Penulisan tampilan</b></td><td>Template HTML + <code>{{ }}</code></td><td>JSX (JavaScript dengan sintaks XML)</td><td>Template HTML + TypeScript</td></tr><tr><td><b>Ukuran inti</b></td><td>± 34 KB (gzip)</td><td>± 45 KB (gzip)</td><td>± 140 KB (gzip)</td></tr><tr><td><b>Belajar dari nol</b></td><td>HTML + CSS + JS sudah cukup</td><td>Butuh paham JSX dan pola hooks</td><td>Butuh TypeScript dan RxJS</td></tr><tr><td><b>Standar baku</b></td><td>Vue Router + Pinia (pilihan)</td><td>React Router + Redux (pilihan)</td><td>Semua sudah terpasang</td></tr></tbody></table><p>Pola yang muncul: Vue berada di tengah — lebih terstruktur daripada React yang menyerahkan semua keputusan, lebih ringan dan longgar daripada Angular yang mengatur semuanya.</p>'
    },
    {
      type: 'example',
      title: 'Cara imperatif: manusia yang menyuruh DOM berubah',
      lang: 'javascript',
      output: false,
      code: `// Tanpa framework — kita menulis sendiri setiap langkah perubahan tampilan
const state = { count: 0 };

const angka = document.getElementById('angka');
const status = document.getElementById('status');
const tombol = document.getElementById('tombol');

function render() {
  angka.textContent = state.count;                              // bagian 1
  status.textContent = state.count % 2 === 0 ? 'genap' : 'ganjil'; // bagian 2
  tombol.disabled = state.count >= 10;                          // bagian 3
}

tombol.addEventListener('click', () => {
  state.count++;
  render(); // lupa memanggil ini satu kali = tampilan tidak sinkron
});

render();`,
      explain: [
        'Tiga potongan tampilan (angka, status, tombol) semuanya bergantung pada <code>state.count</code>, jadi ketiganya harus disentuh manual setiap kali nilai berubah.',
        'Begitu proyek membesar, daftar pembaruan manual ini tumbuh cepat dan satu lupa render akan menghasilkan bug yang sulit ditemukan.',
        'Inilah beban yang dihapus Vue: kita tidak lagi menulis <code>render()</code>, cukup menyatakan ketergantungan antara data dan tampilan.'
      ]
    },
    {
      type: 'example',
      title: 'Cara deklaratif-reaktif: cukup nyatakan keinginan',
      lang: 'html',
      output: false,
      code: `<!-- src/components/Counter.vue -->
<script setup>
import { ref } from 'vue'

// state reaktif: satu deklarasi, seluruh tampilan mengikutinya
const count = ref(0)
</script>

<template>
  <button @click="count++">Tambah</button>
  <p>Nilai: {{ count }}</p>
  <p>Status: {{ count % 2 === 0 ? 'genap' : 'ganjil' }}</p>
  <button :disabled="count >= 10" @click="count = 0">Reset</button>
</template>`,
      explain: [
        'Tidak ada <code>addEventListener</code> dan tidak ada <code>textContent</code>: <code>@click</code> hanya menyatakan "jalankan ini saat diklik", sisanya Vue yang mengeksekusi.',
        'Tiga potongan tampilan tadi semuanya membaca <code>count</code> yang sama, sehingga Vue otomatis mengetahui apa saja yang harus diperbarui saat nilai berubah.',
        '<code>:disabled</code> memakai binding atribut — nilai <code>false</code> membuat atributnya dihapus, bukan sekadar ditulis sebagai teks.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Progressive framework: satu inti, lapisan yang menyusul</h3><p>Kata <b>progressive</b> berarti perkembangan. Vue bisa dimulai seminimal mungkin dan bertambah sesuai kebutuhan — tidak ada momen "wajib memasang semuanya sejak menit pertama". Setiap lapisan berdiri sendiri, dan tiap lapisan hanya menambah satu masalah baru yang memang muncul saat proyek tumbuh.</p><table><thead><tr><th>Tahap</th><th>Masalah yang muncul</th><th>Lapisan Vue</th></tr></thead><tbody><tr><td><b>1. Satu halaman</b></td><td>Tampilan harus bereaksi terhadap data</td><td>Inti Vue: template, <code>ref</code>, <code>v-if</code>, <code>v-for</code></td></tr><tr><td><b>2. Banyak halaman</b></td><td>URL berubah tanpa memuat ulang browser</td><td><b>Vue Router</b> (pelajaran 16)</td></tr><tr><td><b>3. Banyak komponen</b></td><td>State bersama antar halaman & komponen</td><td><b>Pinia</b> (pelajaran 18)</td></tr><tr><td><b>4. Banyak orang</b></td><td>Perlu pemeriksa kode, test, dan build</td><td><b>Vite</b>, ESLint, Vitest, <code>vue-tsc</code></td></tr></tbody></table><p>Konsekuensinya jelas: proyek kecil tetap ringan karena belum mengunduh lapisan atas, sementara proyek besar punya jalur resmi untuk bertambah — tanpa harus menulis ulang dari nol.</p>'
    },
    {
      type: 'example',
      title: 'Vue 2 vs Vue 3: tulisan lama dan tulisan modern',
      lang: 'javascript',
      output: false,
      code: `// --- Vue 2 (Options API) — generasi lama, masih banyak ditemukan di proyek lama ---
export default {
  data() {
    return { count: 0 }
  },
  methods: {
    tambah() { this.count++ }
  },
  computed: {
    label() { return this.count + ' kali' }
  }
}

// --- Vue 3 (Composition API + <script setup>) — gaya yang dipakai seluruh materi ini ---
import { ref, computed } from 'vue'

const count = ref(0)
const label = computed(() => count.value + ' kali')

function tambah() {
  count.value++
}`,
      explain: [
        'Vue 2 menaruh state di <code>data</code>, logika di <code>methods</code>, dan turunan di <code>computed</code> — logika yang berhubungan harus dipecah ke beberapa kunci objek.',
        'Composition API mengumpulkan logika yang berkaitan berdasarkan <i>fungsinya</i>, sehingga lebih mudah dipindah ke file terpisah menjadi composable (pelajaran 14).',
        'Vue 2 resmi mencapai End of Life pada 31 Desember 2023; proyek baru seharusnya langsung memakai Vue 3 dengan <code><script setup></code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Declarative & reactive UI: dua sisi satu koin</h3><p><b>Deklaratif</b> menjawab pertanyaan "apa hasilnya": kita menulis bahwa baris status <i>adalah</i> genap/ganjil dari <code>count</code>, tanpa menuliskan langkah memperbaruinya. <b>Reaktif</b> menjawab pertanyaan "kapan diperbarui": Vue mencatat bahwa elemen tersebut bergantung pada <code>count</code>, lalu menyalakan kembali proses render begitu nilai itu berubah. Keduanya bekerja pada mekanisme yang sama, disebut <b>dependency tracking</b>.</p><table><thead><tr><th>Sisi</th><th>Imperatif</th><th>Deklaratif & reaktif</th></tr></thead><tbody><tr><td><b>Menulis</b></td><td>Langkah-langkah perubahan DOM</td><td>Hasil akhir tampilan dari state</td></tr><tr><td><b>Menambah fitur</b></td><td>Tambah logika update di banyak tempat</td><td>Tambah data, lalu pakai di template</td></tr><tr><td><b>Risiko</b></td><td>Bagian yang terlewat tidak sinkron</td><td>Salah menulis ketergantungan (jarang)</td></tr><tr><td><b>Performa</b></td><td>Update seminimal mungkin, manual</td><td>Vue hanya menyentuh node yang berubah</td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 300" width="760" role="img" aria-label="Diagram dependency tracking Vue: state count menjadi sumber render effect, lalu menghasilkan DOM, dan setiap perubahan count kembali memicu render effect secara otomatis">
        <text x="30" y="30" class="u-title" text-anchor="start">Dependency tracking: Vue tahu siapa bergantung pada apa</text>
        <rect x="40" y="70" width="180" height="90" rx="8" class="u-hl"/>
        <text x="130" y="100" class="u-title" text-anchor="middle">State reaktif</text>
        <text x="130" y="126" class="u-lbl" text-anchor="middle">count = ref(0)</text>
        <text x="130" y="148" class="u-lbl" text-anchor="middle">dibaca saat render</text>
        <line x1="226" y1="115" x2="284" y2="115" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="290" y="70" width="180" height="90" rx="8" class="u-box"/>
        <text x="380" y="100" class="u-title" text-anchor="middle">Render effect</text>
        <text x="380" y="126" class="u-lbl" text-anchor="middle">mencatat: "baris ini"</text>
        <text x="380" y="148" class="u-lbl" text-anchor="middle">membaca count</text>
        <line x1="476" y1="115" x2="534" y2="115" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="540" y="70" width="180" height="90" rx="8" class="u-box"/>
        <text x="630" y="100" class="u-title" text-anchor="middle">DOM pengguna</text>
        <text x="630" y="126" class="u-lbl" text-anchor="middle">Nilai: 0 · Genap</text>
        <text x="630" y="148" class="u-lbl" text-anchor="middle">Tombol aktif</text>
        <path d="M 630 176 L 630 224 L 130 224 L 130 176" class="u-dash" marker-end="url(#u-arrow)"/>
        <text x="380" y="252" class="u-lbl" text-anchor="middle">perubahan count memicu ulang render effect — tanpa satu baris pembaruan DOM pun ditulis manual</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — Vue mencatat dependensi saat render, lalu menyalakan kembali render yang sama ketika state berubah.</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>SPA singkat dan peta ekosistem Vue</h3><p><b>Single Page Application (SPA)</b> adalah aplikasi yang mengirim satu <code>index.html</code> ke browser, lalu <b>mengganti isi halaman lewat JavaScript</b> — tidak ada permintaan HTML baru setiap kali pengguna berpindah menu. Browser tetap di tab yang sama, hanya URL dan komponen yang berubah. Itulah sebabnya SPA butuh <i>routing di sisi klien</i>, yaitu pekerjaan Vue Router. Vue itu sendiri tidak memaksanya: dari satu file, kita bisa berkembang ke peta berikut ini.</p><table><thead><tr><th>Alat</th><th>Peran singkat</th><th>Dipelajari di</th></tr></thead><tbody><tr><td><b>Vue (inti)</b></td><td>Template, reaktivitas, komponen</td><td>Pelajaran ini s.d. 15</td></tr><tr><td><b>create-vue</b></td><td>Generator proyek resmi <code>npm create vue@latest</code></td><td>Pelajaran 02</td></tr><tr><td><b>Vite</b></td><td>Dev server super cepat + bundler produksi</td><td>Pelajaran 02, 26</td></tr><tr><td><b>Vue Router</b></td><td>Routing klien: URL, param, guard</td><td>Pelajaran 16–17</td></tr><tr><td><b>Pinia</b></td><td>State management terpusat</td><td>Pelajaran 18–19</td></tr><tr><td><b>Vue Devtools</b></td><td>Ekstensi browser untuk mengintip state & komponen</td><td>Pelajaran 02</td></tr><tr><td><b>Vitest</b></td><td>Test unit dengan konfigurasi Vite</td><td>Pelajaran 25</td></tr></tbody></table><p>Aturan mainnya satu: <b>hanya pasang lapisan yang menyelesaikan masalah yang sedang dihadapi</b>. Memasang Pinia untuk aplikasi satu halaman adalah beban, begitu pula sebaliknya.</p>'
    },
    {
      type: 'example',
      title: 'Begitu proyek dibuat, ekosistemnya terlihat di package.json',
      lang: 'json',
      output: false,
      code: `{
  "name": "katalog-produk",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "lint": "eslint ."
  },
  "dependencies": {
    "pinia": "^3.0.0",
    "vue": "^3.5.0",
    "vue-router": "^4.5.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^6.0.0",
    "eslint": "^9.0.0",
    "eslint-plugin-vue": "^10.0.0",
    "vite": "^7.0.0",
    "vitest": "^3.0.0"
  }
}`,
      explain: [
        'Tiga dependensi runtime hanya <code>vue</code>, <code>vue-router</code>, dan <code>pinia</code> — semuanya opsional, berbeda dengan framework yang memasang semuanya sejak awal.',
        '<code>vite</code> dan <code>@vitejs/plugin-vue</code> ada di <code>devDependencies</code> karena hanya dipakai saat pengembangan dan build, bukan oleh browser pengunjung.',
        'Seluruh bab ini mengikuti konfigurasi ini; bila pilihan wizard berbeda, cukup tambah atau hapus baris yang relevan.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: imperatif yang gagal sinkron vs reaktivitas Vue',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .cols { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 150px; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; color: #fff; margin-bottom: 8px; }
  .b-imp { background: #dc2626; }
  .b-react { background: #16a34a; }
  .num { font-size: 30px; font-weight: 800; margin: 4px 0; }
  .row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
  button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 7px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  button:hover { border-color: #2563eb; }
  button:disabled { opacity: .45; cursor: not-allowed; }
  .primary { background: #2563eb; border-color: #2563eb; color: #fff; }
  .primary:hover { background: #1d4ed8; }
  .pill { display: inline-block; padding: 3px 9px; border-radius: 9999px; font-size: 11.5px; font-weight: 700; background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0; }
  .stale { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
  .ok { background: #f0fdf4; color: #15803d; border-color: #bbf7d0; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 6px 0 4px; }
  .switch { display: flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 700; color: #334155; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Satu state, dua cara memperbarui tampilan</h3>
<div class="cols">
  <div class="card">
    <span class="badge b-imp">Imperatif</span>
    <div class="lbl">Angka (dicek manual)</div>
    <div class="num" id="impNum">0</div>
    <div class="lbl">Status (dicek manual)</div>
    <span class="pill" id="impStatus">genap</span>
    <div class="row" style="margin-top:10px">
      <button id="impPlus">Tambah</button>
      <button id="impRender">Panggil render()</button>
    </div>
    <div class="lbl">Kondisi</div>
    <span class="pill ok" id="impSync">sinkron</span>
  </div>
  <div class="card">
    <span class="badge b-react">Reaktif (Vue)</span>
    <label class="switch"><input type="checkbox" id="auto" checked> Auto-render aktif</label>
    <div class="lbl">Angka (dihitung Vue)</div>
    <div class="num" id="reNum">0</div>
    <div class="lbl">Status (dihitung Vue)</div>
    <span class="pill" id="reStatus">genap</span>
    <div class="row" style="margin-top:10px">
      <button class="primary" id="rePlus">Tambah</button>
      <button id="reReset">Reset</button>
    </div>
    <div class="lbl">Kondisi</div>
    <span class="pill ok" id="reSync">sinkron</span>
  </div>
</div>
<div class="foot" id="foot">Mulai dari kolom kiri: klik <b>Tambah</b> lalu lihat apakah status ikut berubah.</div>
<script>
  var imp = { count: 0, touched: false };
  var re = { count: 0 };
  var seen = {};

  function mark(step) {
    seen[step] = true;
    var n = Object.keys(seen).length;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari 3 langkah</b> — tambah di kolom kiri, panggil render(), lalu matikan auto-render di kanan.';
  }

  // --- kolom kiri: manual ---
  function impRender() {
    document.getElementById('impNum').textContent = imp.count;
    document.getElementById('impStatus').textContent = imp.count % 2 === 0 ? 'genap' : 'ganjil';
    imp.touched = true;
    checkImp();
  }
  function checkImp() {
    var el = document.getElementById('impStatus');
    var seharusnya = imp.count % 2 === 0 ? 'genap' : 'ganjil';
    var sinkron = el.textContent === seharusnya;
    el.className = 'pill ' + (sinkron ? 'ok' : 'stale');
    var st = document.getElementById('impSync');
    st.textContent = sinkron ? 'sinkron' : 'TIDAK sinkron';
    st.className = 'pill ' + (sinkron ? 'ok' : 'stale');
    return sinkron;
  }
  document.getElementById('impPlus').onclick = function () {
    imp.count++;
    // sengaja TIDAK memanggil render() — inilah kelalaian khas imperatif
    checkImp();
    mark('imperatif');
  };
  document.getElementById('impRender').onclick = function () {
    impRender();
    mark('render');
  };

  // --- kolom kanan: reactive ---
  function reRender() {
    document.getElementById('reNum').textContent = re.count;
    document.getElementById('reStatus').textContent = re.count % 2 === 0 ? 'genap' : 'ganjil';
    var auto = document.getElementById('auto').checked;
    var st = document.getElementById('reSync');
    st.textContent = auto ? 'sinkron otomatis' : 'menunggu render manual';
    st.className = 'pill ' + (auto ? 'ok' : 'stale');
  }
  document.getElementById('rePlus').onclick = function () {
    re.count++;
    if (document.getElementById('auto').checked) { reRender(); }
    else {
      var el = document.getElementById('reSync');
      el.textContent = 'angka naik, status basi';
      el.className = 'pill stale';
    }
    mark('reaktif');
  };
  document.getElementById('reReset').onclick = function () {
    re.count = 0;
    reRender();
  };
  document.getElementById('auto').onchange = reRender;

  impRender();
  reRender();
</script>
</body>
</html>`,
      hint: 'Klik Tambah di kolom kiri tanpa menekan render() — status langsung berstatus TIDAK sinkron, persis bug yang dihindari reaktivitas Vue di kolom kanan.'
    },
    {
      type: 'tip',
      title: 'Belajar Vue dimulai dari membaca state, bukan membaca template',
      text: '<p>Setiap kali melihat kode Vue baru, tanyakan satu hal dulu: <b>data apa yang diubah, dan siapa saja yang membacanya?</b> Temukan <code>ref()</code> atau <code>reactive()</code>, lalu telusuri ke mana nilainya dipakai di <code><template></code>. Kebiasaan ini membuat seluruh bab berikutnya terasa seperti pengembangan wajar, bukan hafalan direktif.</p><p>Mulailah juga dari inti: satu komponen dengan <code>ref</code>, <code>v-if</code>, dan <code>v-for</code> yang berjalan di Vite. Router dan Pinia baru dipasang ketika proyek benar-benar membutuhkannya — itulah makna <i>progressive</i> yang sebenarnya.</p>'
    },
    {
      type: 'warn',
      title: 'Empat salah kaprah paling sering di pelajaran pertama',
      text: '<ul><li><b>"Vue hanya untuk proyek kecil"</b> — keliru. Vue dipakai di aplikasi berskala besar (termasuk GitLab pada fase migrasinya); yang membuat proyek terasa kecil adalah arsitektur komponennya, bukan frameworknya.</li><li><b>Menganggap Vue 2 masih aman</b> — Vue 2 berhenti menerima pembaruan sejak 31 Desember 2023, termasuk perbaikan keamanan. Proyek baru wajib Vue 3.</li><li><b>Berkira reaktivitas berarti Vue mengupdate semua DOM</b> — Vue hanya menyentuh node yang dependensinya berubah. Tanpa mekanisme itu, setiap ketikan akan memicu render ulang penuh dan aplikasi berat terasa lambat.</li><li><b>Langsung memasang Pinia dan Vue Router di proyek satu halaman</b> — menambah lapisan sebelum masalahnya muncul membuat kode sulit dibaca tanpa manfaat apa pun. Pasang saat dibutuhkan, bukan karena tutorial memakainya.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Vue.js', 'Framework JavaScript reaktif untuk membangun antarmuka, dibuat Evan You (2014), kini berada di bawah Organisasi OpenJS.'],
        ['Progressive framework', 'Kerangka yang dimulai dari inti minimal dan bertambah lapisannya (router, state, tooling) hanya ketika dibutuhkan.'],
        ['Declarative rendering', 'Menyatakan hubungan antara state dan tampilan (mis. <code>{{ count }}</code>) tanpa menuliskan langkah pembaruan DOM.'],
        ['Reactivity', 'Kemampuan Vue memantau perubahan data lalu memperbarui bagian tampilan yang bergantung padanya secara otomatis.'],
        ['Dependency tracking', 'Mekanisme Vue mencatat state mana saja yang dibaca selama render, agar perubahan state itu tahu efek mana yang harus dijalankan ulang.'],
        ['SPA (Single Page Application)', 'Aplikasi yang mengirim satu <code>index.html</code> lalu mengganti isi halaman lewat JavaScript; perpindahan halaman ditangani router klien.'],
        ['Vue Router', 'Router resmi untuk Vue yang menangani URL, param, navigasi, dan guard di sisi klien — diperkenalkan pelajaran 16.'],
        ['Pinia', 'State management resmi Vue untuk state yang dipakai lintas komponen dan lintas halaman; penerus Vuex.'],
        ['Vite', 'Toolchain build modern buatan pembuat Vue: dev server instan lewat native ES module, build produksi dengan Rollup.'],
        ['create-vue', 'Generator proyek resmi yang dijalankan dengan <code>npm create vue@latest</code>; menanyakan TypeScript, Router, Pinia, ESLint, dan Vitest.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis ulang counter imperatif dari pelajaran ini tanpa membuka catatan, lalu ubah menjadi komponen Vue dengan <code><script setup></code> dan buktikan bahwa fungsi <code>render()</code> tidak diperlukan lagi.</li><li>Buat tabel pribadi berisi lima proyek yang pernah atau ingin kamu kerjakan, lalu tandai lapisan Vue mana yang benar-benar dibutuhkan masing-masing — dan mana yang hanya akan menambah beban.</li><li>Bandingkan Vue 2 dengan Vue 3 pada empat aspek: cara menulis state, dukungan TypeScript, status dukungan resmi, dan cara kerja deteksi perubahan (Proxy vs Object.defineProperty).</li><li><b>Checkpoint:</b> kamu bisa menjelaskan apa itu Vue dan makna <i>progressive</i>, membedakan penulisan imperatif dari deklaratif-reaktif, serta menyebutkan peran create-vue, Vite, Vue Router, Pinia, dan Vue Devtools tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    '<b>Vue adalah progressive framework</b>: dimulai dari satu komponen, bertambah lapisan (Vue Router, Pinia, tooling) hanya saat masalahnya benar-benar muncul.',
    'Penulisan <b>deklaratif-reaktif</b> menggantikan manipulasi DOM manual — kita menyatakan hubungan state dan tampilan, Vue yang mengeksekusi pembaruannya lewat dependency tracking.',
    '<b>Vue 3 dengan Composition API</b> adalah standar proyek baru; Vue 2 sudah End of Life sejak 31 Desember 2023.',
    'Peta ekosistem: <b>create-vue</b> membuat proyek, <b>Vite</b> menjalankan dan membangunnya, <b>Vue Router</b> menangani URL SPA, <b>Pinia</b> mengelola state global, dan <b>Vue Devtools</b> mengintipnya dari browser.'
  ]
});
