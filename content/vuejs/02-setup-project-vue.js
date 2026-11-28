/* ============================================================
   Pelajaran Vue.js — 02: Setup Project: create-vue, Vite, dan Struktur Folder
   (Roadmap Level 0 — bab Fundamental)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'setup-project-vue',
  title: 'Setup Project: create-vue, Vite, dan Struktur Folder',
  chapter: 'Fundamental',
  duration: '15 menit',
  intro: [
    'Ada dua cara memulai proyek Vue: menempelkan skrip manual ke satu berkas HTML, atau memanggil generator resmi yang langsung menyiapkan seluruh perlengkapan. Cara kedua menang telak karena dalam tiga menit kita sudah memiliki dev server, bundler produksi, pemeriksa kode, dan tempat untuk test — semuanya sudah diatur agar saling cocok. <b>Generator itulah create-vue</b>, dijalankan lewat satu perintah: <code>npm create vue@latest</code>.',
    'Di pelajaran ini kita menyiapkan prasyarat Node.js dan package manager, menjawab sepuluh pertanyaan wizard create-vue, lalu membaca struktur folder yang dihasilkan beserta tiga berkas paling penting: <code>index.html</code> sebagai pintu masuk, <code>src/main.js</code> sebagai titik awal Vue, dan <code>App.vue</code> sebagai komponen paling atas.',
    'Setelah itu kita menghidupkan development server, mengamati bagaimana <b>Hot Module Replacement (HMR)</b> mengganti kode yang berubah tanpa memuat ulang halaman, memetakan lima script di <code>package.json</code> (<code>dev</code>, <code>build</code>, <code>preview</code>, <code>test</code>, <code>lint</code>), dan menutupnya dengan pemasangan ekstensi Vue Devtools.'
  ],
  objectives: [
    'Memeriksa prasyarat Node.js dan package manager (npm, pnpm, atau yarn) sebelum membuat proyek Vue pertama',
    'Membuat proyek baru dengan <code>npm create vue@latest</code> beserta pilihan TypeScript, Vue Router, Pinia, Vitest, dan ESLint',
    'Membaca struktur folder hasil generator beserta peran <code>index.html</code>, <code>src/main.js</code>, dan <code>App.vue</code>',
    'Menjalankan dev server dan lima script di <code>package.json</code>, serta menjelaskan cara kerja HMR dan Vue Devtools'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Prasyarat: Node.js LTS dan package manager</h3><p>Vue berjalan di atas <b>Node.js</b>, baik saat pengembangan maupun saat build. Vite 7 mensyaratkan <b>Node 20.19+ atau 22.12+</b> (keluaran LTS mana pun di atas angka itu aman), sedangkan Node 18 sudah tidak lagi didukung. Selain Node, kita membutuhkan satu <b>package manager</b> untuk mengunduh dependensi dan menjalankan script — pilih salah satu, hasilnya sama.</p><table><thead><tr><th>Prasyarat</th><th>Perintah cek</th><th>Catatan</th></tr></thead><tbody><tr><td><b>Node.js</b></td><td><code>node -v</code></td><td>harus <code>v20.19+</code> atau <code>v22.12+</code>; unduh LTS dari nodejs.org bila belum ada</td></tr><tr><td><b>npm</b></td><td><code>npm -v</code></td><td>bawaan Node.js, dipakai sebagai perintah baku di materi ini</td></tr><tr><td><b>pnpm</b></td><td><code>pnpm -v</code></td><td>lebih hemat disk; aktifkan dengan <code>corepack enable pnpm</code></td></tr><tr><td><b>Git</b></td><td><code>git -v</code></td><td>dipakai generator untuk inisialisasi repository dan <code>.gitignore</code></td></tr><tr><td><b>Editor</b></td><td>—</td><td>VS Code + ekstensi <b>Vue - Official</b> (Volar) untuk syntax & tipe</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Dari terminal kosong sampai dev server berjalan',
      lang: 'bash',
      output: false,
      code: `# 1) pastikan prasyarat terpasang
node -v
npm -v

# 2) buat proyek baru — wizard create-vue akan bertanya satu per satu
npm create vue@latest

# 3) cara kedua: seluruh jawaban diberikan lewat flag, hasilnya identik
npm create vue@latest proyek-vue --typescript --router --pinia --eslint --with-tests

# 4) masuk ke folder, pasang dependensi, nyalakan dev server
cd proyek-vue
npm install
npm run dev   # → Local: http://localhost:5173/`,
      explain: [
        '<code>npm create vue@latest</code> menarik paket <code>create-vue</code> dari registry lalu menjalankannya sesaat — tidak ada instalasi permanen di komputer.',
        'Jawaban wizard tersimpan sebagai flag, sehingga proyek identik bisa dibuat ulang di komputer rekan atau di pipeline CI tanpa jeda interaktif.',
        '<code>npm install</code> membaca <code>package.json</code> lalu mengisi folder <code>node_modules/</code>; langkah ini cukup dijalankan sekali per proyek dan saat dependensi berubah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Sembilan pertanyaan yang diajukan wizard</h3><p>Setiap pertanyaan bersifat opsional — menekan Enter berarti menerima jawaban baku (biasanya "tidak" untuk fitur, "ya" untuk ESLint). Bila ragu, aktifkan dulu; menambah <code>vue-router</code> atau <code>pinia</code> kemudian jauh lebih merepotkan daripada melepasnya.</p><table><thead><tr><th>Pertanyaan</th><th>Aktif bila…</th><th>Menambahkan</th></tr></thead><tbody><tr><td><b>Add TypeScript?</b></td><td>tim atau proyek menuntut tipe data</td><td><code>tsconfig.json</code>, <code>main.ts</code>, <code>vue-tsc</code></td></tr><tr><td><b>Add Vue Router?</b></td><td>ada lebih dari satu halaman</td><td><code>src/router/index.js</code>, <code><RouterView></code> di App.vue</td></tr><tr><td><b>Add Pinia?</b></td><td>state dipakai lintas halaman</td><td><code>src/stores/</code>, plugin Pinia di <code>main.js</code></td></tr><tr><td><b>Add Vitest?</b></td><td>ingin test unit sejak awal</td><td>script <code>test</code>, folder <code>tests/</code>, <code>vite.config</code> berisi <code>test</code></td></tr><tr><td><b>Add Vitest Coverage?</b></td><td>butuh laporan cakupan kode</td><td>konfigurasi coverage provider</td></tr><tr><td><b>Add Playwright?</b></td><td>butuh uji alur di browser sungguhan</td><td>konfigurasi & folder <code>e2e/</code></td></tr><tr><td><b>Add ESLint?</b></td><td>selalu — agar gaya kode terjaga</td><td><code>eslint.config.js</code> + plugin <code>eslint-plugin-vue</code></td></tr><tr><td><b>Add Prettier?</b></td><td>ingin format kode otomatis</td><td><code>.prettierrc.json</code> + script format</td></tr><tr><td><b>Install and start now?</b></td><td>langsung mencoba</td><td><code>npm install</code> + <code>npm run dev</code> otomatis</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Struktur folder yang lahir dari wizard',
      lang: 'text',
      output: false,
      code: `proyek-vue/
├── public/                 # berkas statis yang disalin apa adanya (favicon, gambar)
├── src/
│   ├── assets/             # CSS, gambar, ikon yang ikut di-bundle
│   │   └── main.css
│   ├── components/         # komponen .vue yang bisa dipakai ulang
│   │   └── HelloWorld.vue
│   ├── App.vue             # komponen paling atas — seluruh halaman berada di dalamnya
│   └── main.js             # titik masuk: createApp(App).mount('#app')
├── index.html              # satu-satunya berkas HTML; menjadi pintu masuk browser
├── package.json            # dependensi + script (dev, build, preview, test, lint)
├── vite.config.js          # konfigurasi Vite (plugin Vue, path alias, test)
├── eslint.config.js        # konfigurasi ESLint (flat config)
└── .gitignore              # daftar berkas yang tidak boleh masuk repository`,
      explain: [
        'Folder <code>src/</code> adalah isi aplikasimu; folder <code>public/</code> hanya untuk berkas statis yang tidak perlu diproses bundler.',
        '<code>index.html</code> ada di root (bukan di <code>src/</code>) karena Vite memakainya sebagai titik masuk, lalu mengimpor <code>main.js</code> sebagai modul.',
        'Belum ada folder <code>router/</code> atau <code>stores/</code> — folder itu baru muncul saat pertanyaan Vue Router dan Pinia dijawab "ya".'
      ]
    },
    {
      type: 'example',
      title: 'src/main.js: di sinilah Vue dinyalakan',
      lang: 'javascript',
      output: false,
      code: `// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import './assets/main.css'

const app = createApp(App)   // 1) bikin instance aplikasi dari komponen root
app.mount('#app')            // 2) tanamkan ke <div id="app"> di index.html

// Bila wizard memilih Router dan Pinia, baris di bawah ikut ditambahkan:
// import { router } from './router'
// import { createPinia } from 'pinia'
// app.use(createPinia())
// app.use(router)            // urutan: pinia dulu, router sesudahnya`,
      explain: [
        '<code>createApp(App)</code> membuat instance aplikasi kosong — belum ada yang dirender sampai <code>mount</code> dipanggil.',
        '<code>\'#app\'</code> merujuk ke elemen di <code>index.html</code>; mengganti id di salah satu sisi tanpa sisi lain membuat halaman terlihat kosong tanpa error yang jelas.',
        '<code>app.use()</code> memasang plugin. Urutan pemasangan berpengaruh: Pinia harus terpasang sebelum router agar guard bisa membaca state.'
      ]
    },
    {
      type: 'example',
      title: 'package.json: rumah bagi lima script harian',
      lang: 'json',
      output: false,
      code: `{
  "name": "proyek-vue",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run",
    "lint": "eslint . --ext .vue,.js,.jsx,.cjs,.mjs",
    "format": "prettier --write .",
    "type-check": "vue-tsc --build"
  },
  "dependencies": {
    "pinia": "^3.0.0",
    "vue": "^3.5.0",
    "vue-router": "^4.5.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^6.0.0",
    "@vue/eslint-config-prettier": "^10.0.0",
    "eslint": "^9.0.0",
    "eslint-plugin-vue": "^10.0.0",
    "vite": "^7.0.0",
    "vitest": "^3.0.0",
    "vue-tsc": "^3.0.0"
  }
}`,
      explain: [
        'Lima script inti: <code>dev</code> untuk menulis kode, <code>build</code> untuk produksi, <code>preview</code> untuk menjajaki hasil build, <code>test</code> untuk Vitest, dan <code>lint</code> untuk memeriksa kode.',
        'Dependensi runtime hanya tiga baris — <code>vite</code>, <code>vitest</code>, dan <code>vue-tsc</code> ada di <code>devDependencies</code> karena tidak pernah dikirim ke browser pengunjung.',
        '<code>"type": "module"</code> membuat seluruh berkas memakai <code>import/export</code> modern; tanpa baris ini, modul tertentu bisa gagal dibaca di Node.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Dev server, HMR, dan index.html sebagai pintu masuk</h3><p>Saat <code>npm run dev</code> dijalankan, Vite menyalakan dev server di <code>http://localhost:5173/</code> dan menyajikan <code>index.html</code>. Berbeda dengan bundler lama, Vite tidak mengompilasi seluruh proyek lebih dulu — ia mengirim modul JavaScript apa adanya lewat native ES module, sehingga server siap dalam hitungan milidetik.</p><p>Saat sebuah berkas diubah, Vite mengirim hanya modul yang berubah melalui <b>Hot Module Replacement</b>: elemen diperbarui di tempat, dan <b>state yang sedang hidup tetap tersimpan</b>. Karena itu mengubah teks di <code>App.vue</code> tidak menghitung ulang counter yang sedang kamu tekan. Ekstensi <b>Vue Devtools</b> menempel di toolbar browser dan menampilkan komponen, props, dan state reaktif secara langsung — pasang dari halaman ekstensi browser, lalu muat ulang halaman sekali.</p>'
    },
    {
      type: 'example',
      title: 'index.html — berkas tunggal yang dimuat browser',
      lang: 'html',
      output: false,
      code: `<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Proyek Vue</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>`,
      explain: [
        'Tidak ada HTML halaman di sini — hanya satu <code><div id="app"></code> yang menjadi wadah seluruh aplikasi Vue.',
        '<code>type="module"</code> mengaktifkan <code>import</code> di browser; Vite kemudian menggantinya dengan bundel produksi saat <code>vite build</code> dijalankan.',
        'Jalur <code>/src/main.js</code> diawali garis miring karena merujuk root proyek; inilah yang menjelaskan kenapa <code>index.html</code> harus berada di root, bukan di <code>src/</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: dev server, HMR, dan kapan terjadi full reload',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .cols { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 6px 0 4px; }
  input[type=text] { width: 100%; box-sizing: border-box; padding: 7px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; }
  .switch { display: flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 700; color: #334155; margin-top: 8px; }
  .prev { margin-top: 8px; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 6px; padding: 10px; }
  .prev h4 { margin: 0 0 4px; font-size: 14px; }
  .prev p { margin: 0; font-size: 12.5px; color: #475569; }
  .counter { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
  .counter b { font-size: 16px; }
  button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 7px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  button:hover { border-color: #2563eb; }
  .primary { background: #2563eb; border-color: #2563eb; color: #fff; }
  .primary:hover { background: #1d4ed8; }
  pre { margin: 0; background: #0f172a; color: #e2e8f0; padding: 9px 10px; border-radius: 6px; font-size: 11.5px; line-height: 1.55; white-space: pre-wrap; word-break: break-word; min-height: 168px; }
  .ok { color: #4ade80; }
  .info { color: #38bdf8; }
  .bad { color: #fca5a5; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi dev server Vite — edit, simpan, amati terminal</h3>
<div class="cols">
  <div class="card">
    <div class="lbl">src/App.vue — sapaan</div>
    <input type="text" id="greet" value="Halo dari Vue!">
    <label class="switch"><input type="checkbox" id="hmr" checked> HMR aktif (bawaan Vite)</label>
    <div class="lbl">Preview halaman</div>
    <div class="prev">
      <h4 id="prevTitle">Halo dari Vue!</h4>
      <p>Komponen counter hidup di bawah ini — state-nya harus bertahan saat HMR bekerja.</p>
      <div class="counter">
        <button class="primary" id="plus">Klik saya: 0</button>
      </div>
    </div>
    <div class="row" style="margin-top:10px">
      <button class="primary" id="save">Simpan App.vue (Ctrl+S)</button>
    </div>
  </div>
  <div class="card">
    <div class="lbl">Terminal — npm run dev</div>
    <pre id="term"><span class="ok">VITE v7.0.0  ready in 214 ms</span>
➜  Local:   http://localhost:5173/
➜  Network: gunakan --host untuk mengekspos</pre>
  </div>
</div>
<div class="foot" id="foot">Status: <b>0 dari 3 langkah</b> — ubah sapaan, simpan, lalu matikan HMR dan simpan lagi.</div>
<script>
  var count = 0;
  var steps = {};
  var term = document.getElementById('term');

  function log(cls, text) {
    term.innerHTML += '\\n<span class="' + cls + '">' + text + '</span>';
    term.scrollTop = term.scrollHeight;
  }
  function step(name) {
    steps[name] = true;
    var n = Object.keys(steps).length;
    var pesan = 'Status: <b>' + n + ' dari 3 langkah</b>';
    if (n === 1) pesan += ' — sekarang tekan Simpan dengan HMR masih aktif.';
    else if (n === 2) pesan += ' — terakhir: matikan HMR lalu simpan lagi.';
    else pesan += ' — lengkap. Perhatikan: full reload mengulang state counter!';
    document.getElementById('foot').innerHTML = pesan;
  }

  document.getElementById('plus').onclick = function () {
    count++;
    this.textContent = 'Klik saya: ' + count;
  };

  document.getElementById('greet').addEventListener('input', function () {
    document.getElementById('prevTitle').textContent = this.value;
    step('edit');
  });

  document.getElementById('save').onclick = function () {
    var hmr = document.getElementById('hmr').checked;
    if (hmr) {
      log('info', '[vite] hmr update /src/App.vue (28 ms)');
      log('ok', '  → elemen diperbarui di tempat, state counter tetap ' + count);
      step('hmr');
    } else {
      log('bad', '[vite] full-reload → / (page reload)');
      count = 0;
      document.getElementById('plus').textContent = 'Klik saya: 0';
      log('bad', '  → state counter hilang: ' + '0 kembali seperti awal');
      step('reload');
    }
  };
</script>
</body>
</html>`,
      hint: 'Naikkan counter, ubah sapaan lalu simpan — dengan HMR state tetap; matikan HMR dan simpan lagi untuk melihat full reload yang menghapus state.'
    },
    {
      type: 'tip',
      title: 'Sepuluh menit pertama: kenali tiga berkas sebelum menulis kode',
      text: '<p>Sebelum menambah komponen apa pun, buka dan ubah ketiga berkas ini satu per satu: ganti teks di <code>index.html</code> (judul tab), ganti teks di <code>App.vue</code> (tampilan), lalu ubah angka counter di <code>main.js</code> bila ada. Tujuannya membentuk peta mental: <b>browser memuat index.html → main.js menyalakan Vue → App.vue mengisi #app</b>.</p><p>Setelah itu jalankan <code>npm run build</code> lalu <code>npm run preview</code> sekali. Melihat hasil produksi sejak hari pertama membuat perbedaan mode dev dan produksi terasa nyata, bukan sekadar istilah.</p>'
    },
    {
      type: 'warn',
      title: 'Jebakan klasik setelah menjalankan create-vue',
      text: '<ul><li><b>Dev server dijalankan dari folder yang salah</b> — gejalanya <code>Cannot find module</code> atau port tidak pernah terbuka. Pastikan terminal berada di folder berisi <code>package.json</code> (cek dengan <code>ls</code> sebelum <code>npm run dev</code>).</li><li><b>Mengedit HTML di luar <code>#app</code></b> — Vue hanya mengisi elemen dengan id <code>app</code>; tulisan lain yang ditambahkan di <code>index.html</code> memang tampil, tapi bukan bagian dari Vue.</li><li><b>Menjalankan <code>npm run build</code> tanpa <code>npm run preview</code></b> — bug yang hanya muncul di produksi (jalur aset, base URL) jadi terlewat. Selalu jajaki hasil build lokal.</li><li><b>Menghapus atau mengganti nama <code>node_modules</code> dan <code>package-lock.json</code> secara manual</b> — bergantung pada lock file membuat instal ulang tidak pernah identik. Untuk memperbarui dependensi, pakai <code>npm update</code> atau hapus lewat perintah package manager.</li><li><b>Node.js versi terlalu tua</b> — Vite 7 menolak diam-diam dengan error aneh; periksa <code>node -v</code> dan perbarui ke LTS sebelum menyelidiki kode.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Node.js', 'Runtime JavaScript di luar browser; prasyarat menjalankan Vite dan script npm — minimal 20.19 atau 22.12.'],
        ['npm / pnpm / yarn', 'Package manager yang mengunduh dependensi ke <code>node_modules</code> dan menjalankan script di <code>package.json</code>.'],
        ['create-vue', 'Generator resmi Vue; menanyakan TypeScript, Router, Pinia, Vitest, ESLint, lalu menulis seluruh konfigurasinya.'],
        ['Vite', 'Toolchain build Vue: dev server instan lewat native ES module dan build produksi dengan Rollup.'],
        ['Dev server', 'Server lokal yang menyajikan proyek saat pengembangan; di Vite berjalan di port 5173 dan tidak dipakai di produksi.'],
        ['HMR', 'Hot Module Replacement — mengganti modul yang berubah di tempat tanpa memuat ulang halaman, sehingga state aplikasi bertahan.'],
        ['index.html', 'Satu-satunya berkas HTML di root proyek; berisi <code><div id="app"></code> dan tag modul yang menuju <code>src/main.js</code>.'],
        ['createApp().mount()', 'API pembuka Vue: membuat instance aplikasi lalu menanamkannya ke elemen DOM sasaran.'],
        ['Vue Devtools', 'Ekstensi browser untuk mengintip pohon komponen, props, events, dan state reaktif secara langsung.'],
        ['Script package.json', 'Perintah baku <code>dev</code>, <code>build</code>, <code>preview</code>, <code>test</code>, dan <code>lint</code> yang dijalankan lewat <code>npm run</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat proyek <code>belajar-vue</code> dengan <code>npm create vue@latest</code> tanpa opsi apa pun, jalankan <code>npm run dev</code>, lalu pastikan halaman bawaan terbuka di <code>localhost:5173</code>.</li><li>Tulis tiga baris penjelasan sendiri tentang alur: <code>index.html</code> → <code>main.js</code> → <code>App.vue</code>, sambil menunjukkan baris mana yang menerima elemen <code>#app</code>.</li><li>Ulangi pembuatan proyek kedua dengan Router, Pinia, Vitest, dan ESLint aktif; bandingkan kedua struktur folder serta catat berkas apa saja yang bertambah dan mengapa.</li><li><b>Checkpoint:</b> kamu bisa menjalankan dev server dari nol, menyebutkan fungsi lima script utama <code>package.json</code>, menjelaskan apa yang dilakukan HMR terhadap state, dan membuka Vue Devtools untuk melihat komponen yang sedang berjalan.</li></ol>'
    }
  ],
  recap: [
    '<b>Prasyarat</b>: Node 20.19+/22.12+, package manager (npm/pnpm/yarn), Git, dan ekstensi Vue - Official di editor.',
    '<code>npm create vue@latest</code> menanyakan TypeScript, Router, Pinia, Vitest, dan ESLint — semuanya bisa dijawab lewat flag untuk hasil yang identik.',
    'Tiga berkas inti: <code>index.html</code> (pintu masuk), <code>src/main.js</code> (<code>createApp(App).mount(\'#app\')</code>), dan <code>App.vue</code> (komponen root).',
    'Lima script harian: <code>dev</code>, <code>build</code>, <code>preview</code>, <code>test</code>, dan <code>lint</code>; HMR mengganti modul berubah tanpa memuat ulang sehingga state tetap hidup.'
  ]
});
