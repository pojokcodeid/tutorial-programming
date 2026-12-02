/* ============================================================
   Pelajaran Alpine.js — 01: Pengenalan, Filosofi, dan Setup Alpine.js
   (Fase 1: Pengenalan dan Setup Alpine.js)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'pengenalan-setup-alpine',
  title: 'Pengenalan, Filosofi, dan Setup Alpine.js',
  chapter: 'Fondasi & Setup',
  duration: '18 menit',
  intro: [
    'Banyak aplikasi web tidak dibangun sebagai Single Page Application penuh — misalnya portal berita, toko online berbasis template server (Laravel Blade, Go, Django, Lucee CFML), atau dashboard admin internal. Namun halaman-halaman tersebut tetap membutuhkan komponen interaktif seperti dropdown, modal, tabs, dan validasi form tanpa harus mengorbankan kesederhanaan HTML server-rendered dengan memasang bundler SPA raksasa.',
    '<b>Alpine.js</b> hadir dengan filosofi "<i>Tailwind untuk JavaScript</i>": Anda menulis perilaku interaktif secara deklaratif langsung di dalam atribut HTML (<code>x-data</code>, <code>x-on</code>, <code>x-show</code>, <code>x-text</code>). Alpine bekerja sebagai <i>progressive enhancement</i> dengan jejak ukuran yang sangat ringan (~15 KB gzip), tanpa Virtual DOM, dan tanpa langkah build wajib saat memulai.',
    'Di pelajaran pembuka ini kita membedah cara Alpine menginisialisasi elemen DOM, membandingkannya dengan SPA dan manipulasi DOM manual, melihat kapan Alpine tepat digunakan, serta mempelajari instalasi via CDN, npm, dan Vite termasuk aturan urutan <code>Alpine.start()</code>.'
  ],
  objectives: [
    'Menjelaskan filosofi Alpine.js sebagai progressive enhancement langsung di markup HTML',
    'Membedakan pendekatan Alpine.js dengan framework SPA penuh dan manipulasi DOM manual',
    'Memasang Alpine.js melalui CDN maupun npm + Vite bundler untuk development dan production',
    'Memahami urutan registrasi komponen/plugin dan aturan memanggil Alpine.start() tepat satu kali'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Filosofi Alpine.js vs SPA vs Manipulasi DOM Manual</h3><p>Saat butuh interaktivitas di browser, pengembang biasanya memilih salah satu dari dua kutub ekstrem: menulis <code>document.querySelector</code> + <code>addEventListener</code> secara manual (yang cepat berantakan saat state bertambah) atau membungkus seluruh situs menjadi SPA React/Vue lengkap dengan router klien dan JSON API. <b>Alpine.js</b> menempati titik manis di tengah keduanya.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Perbandingan Manipulasi DOM Manual, Alpine.js, dan SPA Framework">
        <rect x="16" y="18" width="228" height="170" rx="8" class="u-box"/>
        <text x="130" y="44" class="u-title">DOM Manual (Vanilla JS)</text>
        <text x="130" y="68" class="u-lbl" text-anchor="middle">querySelector + classList</text>
        <text x="130" y="86" class="u-lbl" text-anchor="middle">Imperatif: urus sinkronisasi</text>
        <text x="130" y="104" class="u-lbl" text-anchor="middle">DOM &amp; state sendiri</text>
        <text x="130" y="144" class="u-sub" text-anchor="middle">Cepat rapuh saat UI</text>
        <text x="130" y="160" class="u-sub" text-anchor="middle">punya banyak kondisi</text>

        <rect x="264" y="18" width="232" height="170" rx="8" class="u-hl"/>
        <text x="380" y="44" class="u-title">Alpine.js (Deklaratif)</text>
        <text x="380" y="68" class="u-lbl" text-anchor="middle">x-data, x-show, @click</text>
        <text x="380" y="86" class="u-lbl" text-anchor="middle">Menempel di HTML yang</text>
        <text x="380" y="104" class="u-lbl" text-anchor="middle">sudah dirender server</text>
        <text x="380" y="144" class="u-sub" text-anchor="middle">Ideal: widget, admin,</text>
        <text x="380" y="160" class="u-sub" text-anchor="middle">halaman server-rendered</text>

        <rect x="514" y="18" width="230" height="170" rx="8" class="u-box"/>
        <text x="629" y="44" class="u-title">SPA Penuh (React / Vue)</text>
        <text x="629" y="68" class="u-lbl" text-anchor="middle">Virtual DOM / Compiler</text>
        <text x="629" y="86" class="u-lbl" text-anchor="middle">Ambil alih seluruh halaman,</text>
        <text x="629" y="104" class="u-lbl" text-anchor="middle">routing &amp; build pipeline</text>
        <text x="629" y="144" class="u-sub" text-anchor="middle">Ideal: app kompleks berskala</text>
        <text x="629" y="160" class="u-sub" text-anchor="middle">besar &amp; client-heavy</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — Alpine.js membawa reaktivitas deklaratif langsung ke HTML tanpa mengambil alih seluruh halaman seperti SPA.</figcaption></figure><p>Di balik layar, Alpine memakai mesin reaktivitas yang sama dengan inti <b>Vue 3</b> (berbasis JavaScript <code>Proxy</code>). Ketika halaman selesai di-parse, Alpine memindai seluruh elemen bertanda <code>x-data</code>, menginisialisasi scope reaktif pada pohon DOM elemen tersebut, dan mengamati mutasi DOM baru secara otomatis via <code>MutationObserver</code>.</p>`
    },
    {
      type: 'example',
      title: 'Setup Alpine.js via CDN dengan komponen Counter pertama',
      lang: 'html',
      output: false,
      code: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Belajar Alpine.js</title>
  <!-- Atribut defer wajib agar HTML selesai di-parse sebelum Alpine berjalan -->
  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
</head>
<body>
  <!-- Satu blok HTML mandiri dengan state dan perilaku interaktif -->
  <div x-data="{ count: 0 }">
    <button @click="count--">-</button>
    <span x-text="count"></span>
    <button @click="count++">+</button>
    <button @click="count = 0" :disabled="count === 0">Reset</button>
  </div>
</body>
</html>`,
      explain: [
        'Atribut <code>defer</code> memastikan skrip Alpine dieksekusi setelah seluruh dokumen HTML selesai dibaca, tepat sebelum event <code>DOMContentLoaded</code>.',
        'Atribut <code>x-data="{ count: 0 }"</code> mendeklarasikan batas komponen sekaligus state awal lokal untuk elemen tersebut beserta semua elemen di dalamnya.',
        'Setiap kali tombol mengubah nilai <code>count</code>, Alpine otomatis memperbarui teks pada <code>x-text="count"</code> dan status atribut <code>:disabled</code> tanpa querySelector manual.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Instalasi via npm + Vite dan Urutan <code>Alpine.start()</code></h3><p>Untuk proyek menengah atau produksi yang membutuhkan pemisahan modul JavaScript, plugin resmi, dan optimasi bundle (<i>minification</i> serta <i>tree-shaking</i> kode Anda sendiri), pasang Alpine melalui <code>npm install alpinejs</code> dan muat di entry point aplikasi (misal <code>src/main.js</code> pada Vite).</p><table><thead><tr><th>Aspek</th><th>Mode CDN</th><th>Mode npm + Vite Bundler</th></tr></thead><tbody><tr><td><b>Inisialisasi</b></td><td><code>Alpine.start()</code> dipanggil otomatis</td><td>Wajib memanggil <code>Alpine.start()</code> manual</td></tr><tr><td><b>Registrasi Komponen</b></td><td>Dengarkan event <code>alpine:init</code> sebelum start</td><td>Daftarkan <code>Alpine.data()</code>/<code>plugin()</code> sebelum <code>Alpine.start()</code></td></tr><tr><td><b>Environment</b></td><td>Cocok untuk prototipe cepat &amp; template sederhana</td><td>Cocok untuk produksi, linting, TypeScript, &amp; bundle lokal</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Entry point npm + Vite: urutan benar registrasi sebelum Alpine.start()',
      lang: 'javascript',
      output: false,
      code: `// src/main.js (setelah menjalankan: npm install alpinejs)
import Alpine from 'alpinejs';
import persist from '@alpinejs/persist';

// 1. Daftarkan plugin resmi terlebih dahulu
Alpine.plugin(persist);

// 2. Daftarkan reusable component atau store sebelum Alpine.start()
Alpine.data('counter', function (awal) {
  return {
    count: awal || 0,
    inc: function () { this.count++; },
    dec: function () { this.count--; }
  };
});

// 3. Opsional: ekspos ke window agar mudah di-inspect saat development di DevTools
window.Alpine = Alpine;

// 4. Jalankan Alpine TEPAT SATU KALI di akhir entry point
Alpine.start();`,
      explain: [
        'Jika Anda memanggil <code>Alpine.data()</code> atau <code>Alpine.plugin()</code> sesudah <code>Alpine.start()</code>, komponen yang sudah ter-render di DOM awal tidak akan mengenali definisi tersebut.',
        'Pastikan <code>Alpine.start()</code> tidak pernah dipanggil dua kali (misalnya karena mengimpor dua file bundler atau mencampur CDN dan npm sekaligus), karena pemanggilan ganda akan memicu event dan listener ganda di DOM.',
        'Saat build produksi (<code>npm run build</code>), Vite membundel Alpine secara lokal sehingga aplikasi tidak bergantung pada CDN eksternal.'
      ]
    },
    {
      type: 'example',
      title: 'Mendaftarkan komponen pada mode CDN menggunakan event alpine:init',
      lang: 'html',
      output: false,
      code: `<script>
  // Dijalankan tepat sebelum Alpine memindai DOM pada mode CDN
  document.addEventListener('alpine:init', function () {
    Alpine.data('counterWidget', function () {
      return { count: 0 };
    });
  });
</script>
<script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>`,
      explain: [
        'Pada mode CDN, Alpine memanggil <code>Alpine.start()</code> sendiri secara otomatis; event <code>alpine:init</code> menjadi celah resmi untuk mendaftarkan plugin, data, atau store tepat sebelum pemindaian DOM dimulai.',
        'Letakkan listener <code>alpine:init</code> sebelum tag <code>&lt;script defer&gt;</code> milik CDN Alpine.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: eksperimen komponen Counter deklaratif bergaya Alpine.js',
      lang: 'html',
      hint: 'Uji tombol tambah, kurang, ubah langkah (step), dan reset pada simulasi reaktif komponen Counter.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .card { max-width: 420px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
  h3 { margin: 0 0 10px; font-size: 14px; }
  .row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
  button { border: 1px solid #cbd5e1; background: #fff; padding: 6px 12px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 13px; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  .val { font-size: 24px; font-weight: 800; min-width: 48px; text-align: center; color: #0f172a; }
  .state { background: #0f172a; color: #7dd3fc; padding: 8px 10px; border-radius: 6px; font-family: ui-monospace, monospace; font-size: 12px; }
</style>
</head>
<body>
<div class="card">
  <h3>Komponen Counter (x-data="{ count: 0, step: 1 }")</h3>
  <div class="row">
    <button id="dec">-</button>
    <div class="val" id="count-txt">0</div>
    <button id="inc" class="pri">+</button>
    <button id="rst">Reset</button>
  </div>
  <div class="row">
    <label>Step: <input id="step-in" type="number" value="1" min="1" max="10" style="width:60px;padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;"></label>
  </div>
  <div class="state" id="state-box"></div>
</div>
<script>
  var state = { count: 0, step: 1 };
  function syncUI() {
    document.getElementById('count-txt').textContent = state.count;
    document.getElementById('rst').disabled = state.count === 0;
    document.getElementById('state-box').textContent = 'Reactive x-data state: ' + JSON.stringify(state);
  }
  document.getElementById('inc').onclick = function () { state.count += state.step; syncUI(); };
  document.getElementById('dec').onclick = function () { state.count -= state.step; syncUI(); };
  document.getElementById('rst').onclick = function () { state.count = 0; syncUI(); };
  document.getElementById('step-in').oninput = function () {
    var n = parseInt(this.value, 10);
    state.step = isNaN(n) || n < 1 ? 1 : n;
    syncUI();
  };
  syncUI();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan x-cloak agar Konten Tersembunyi Tidak Berkedip Saat Memuat',
      text: '<p>Ketika memuat Alpine via CDN, sesaat sebelum skrip Alpine selesai dijalankan, elemen bertanda <code>x-show="false"</code> mungkin sempat terlihat sekejap (<i>Flash of Unstyled Content</i>). Tambahkan aturan CSS global <code>[x-cloak] { display: none !important; }</code> dan pasang atribut <code>x-cloak</code> pada modal atau dropdown; Alpine otomatis mencabut atribut <code>x-cloak</code> begitu selesai menginisialisasi elemen tersebut.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari Memuat Alpine Dua Kali atau Memanggil Alpine.start() Berulang',
      text: '<p>Jangan pernah menyisipkan tag CDN Alpine sekaligus membundel <code>alpinejs</code> lewat Vite di halaman yang sama, dan jangan memanggil <code>Alpine.start()</code> lebih dari satu kali. Inisialisasi ganda menyebabkan setiap event <code>@click</code> berjalan dua kali sehingga angka counter meloncat 2 langkah setiap klik.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Alpine.js', 'Framework JavaScript ringan (~15 KB gzip) untuk menulis perilaku reaktif deklaratif langsung pada markup HTML.'],
        ['Progressive Enhancement', 'Pendekatan di mana markup HTML dasar tetap utuh dan bermakna, lalu ditingkatkan interaktivitasnya oleh Alpine.'],
        ['x-data', 'Directive utama yang menandai batas komponen Alpine sekaligus mendefinisikan objek state dan method lokalnya.'],
        ['Alpine.start()', 'Fungsi untuk menyalakan Alpine agar memindai DOM; dipanggil otomatis di CDN, tetapi wajib dipanggil sekali di mode npm/bundler.'],
        ['alpine:init', 'Event DOM yang dipancarkan tepat sebelum Alpine memulai inisialisasi, tempat mendaftarkan plugin/data/store di mode CDN.'],
        ['defer', 'Atribut HTML pada tag <script> agar pengunduhan paralel dan eksekusi ditunda sampai dokumen selesai di-parse.'],
        ['x-cloak', 'Atribut penanda agar elemen disembunyikan CSS sampai Alpine selesai menginisialisasinya (mencegah kedipan FOUC).'],
        ['Server-Rendered HTML', 'Halaman yang markup awalnya dirangkai dan dikirim oleh server (Blade, Go, Django, Lucee) sebelum disentuh Alpine.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat halaman HTML sederhana yang memuat Alpine.js via CDN dengan atribut <code>defer</code>, lalu bangun komponen Counter yang memiliki tombol tambah, kurang, reset (ter-disable saat 0), dan pengatur kelipatan step.</li><li>Inisialisasi proyek kecil memakai Vite (<code>npm create vite@latest</code>), pasang <code>alpinejs</code> lewat npm, daftarkan satu komponen <code>Alpine.data</code> sebelum <code>Alpine.start()</code>, dan jalankan mode development maupun <code>npm run build</code>.</li><li>Tambahkan CSS <code>[x-cloak] { display: none !important; }</code> dan uji pada elemen panel tersembunyi untuk memastikan tidak berkedip saat refresh.</li><li><b>Checkpoint:</b> pembaca memahami filosofi Alpine.js dibanding SPA/DOM manual, dapat memasang Alpine lewat CDN maupun Vite/npm, dan memahami aturan registrasi sebelum <code>Alpine.start()</code>.</li></ol>'
    }
  ],
  recap: [
    '<b>Alpine.js</b> menambahkan interaktivitas reaktif deklaratif langsung pada HTML tanpa kompleksitas SPA atau manipulasi DOM manual.',
    'Alpine ideal untuk widget, admin panel, form interaktif, dan aplikasi <i>server-rendered</i>.',
    'Mode CDN menjalankan <code>Alpine.start()</code> otomatis (gunakan event <code>alpine:init</code> untuk registrasi), sedangkan mode npm/Vite mengharuskan pemanggilan <code>Alpine.start()</code> tepat satu kali sesudah registrasi.',
    'Gunakan <code>defer</code> pada skrip CDN dan <code>[x-cloak]</code> untuk mencegah tampilan berkedip sebelum Alpine aktif.'
  ]
});
