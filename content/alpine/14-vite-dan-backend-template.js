/* ============================================================
   Pelajaran Alpine.js — 14: Alpine.js dengan Vite dan Template Backend
   (Fase 10: Alpine.js dengan Vite dan Backend Template)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'vite-dan-backend-template',
  title: 'Alpine.js dengan Vite Bundler dan Template Backend Server-Rendered',
  chapter: 'Plugin, Bundler & Backend',
  duration: '22 menit',
  intro: [
    'Pada proyek profesional, Alpine.js hampir selalu digunakan dalam salah satu dari dua skenario berikut: dibundel secara terstruktur menggunakan <b>Vite</b> sebagai asset frontend modern, atau disematkan langsung ke halaman yang dirender oleh template engine server seperti <b>Laravel Blade</b>, <b>Lucee CFML</b>, <b>Go html/template</b>, atau <b>Python Jinja2</b>.',
    'Ketika bekerja bersama backend server-rendered, tantangan terbesar adalah bagaimana mengoper data awal (<i>initial data</i>) dari server ke <code>x-data</code> dengan aman tanpa memicu error sintaks kutip atau celah keamanan <b>XSS</b>, serta memastikan template backend dan expression Alpine tidak saling bentrok.',
    'Di pelajaran ini kita membedah konfigurasi Vite + modul ES untuk development dan production build, serta teknik aman menyuntikkan data server (<code>&lt;script type="application/json"&gt;</code> vs HTML escaping) dan memilih bagian halaman yang tepat diberi interaktivitas Alpine.'
  ],
  objectives: [
    'Mengonfigurasi Alpine.js dalam proyek Vite lengkap dengan modul komponen, store, plugin, CSS, dan production build',
    'Mengintegrasikan Alpine.js ke halaman server-rendered (Blade, Lucee/CFML, Go, Jinja2) tanpa konflik sintaks',
    'Mengoper initial data dari server ke Alpine secara aman memakai JSON escaping atau script type="application/json"',
    'Menentukan batas yang tepat antara konten statis server dan widget interaktif Alpine'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Alur Bundler Vite &amp; Integrasi Backend Server-Rendered</h3><p>Saat aplikasi server-rendered tetap ingin menikmati kenyamanan modul ES, TypeScript, dan optimasi CSS dari Vite, backend cukup merender markup HTML beserta tag aset hasil build Vite, lalu Alpine menghidrasi interaktivitas widgetnya:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 200" width="760" role="img" aria-label="Alur integrasi Server-Rendered HTML dengan Vite Bundle Alpine.js">
        <rect x="16" y="24" width="225" height="152" rx="8" class="u-box"/>
        <text x="128" y="50" class="u-title">1. Template Backend</text>
        <text x="128" y="72" class="u-lbl" text-anchor="middle">(Blade / Lucee CFML / Go)</text>
        <text x="128" y="94" class="u-lbl" text-anchor="middle">Render HTML utama &amp; SEO</text>
        <text x="128" y="112" class="u-lbl" text-anchor="middle">Sisip data awal aman via</text>
        <text x="128" y="128" class="u-lbl" text-anchor="middle">application/json atau</text>
        <text x="128" y="144" class="u-lbl" text-anchor="middle">escaped attribute</text>

        <line x1="245" y1="100" x2="285" y2="100" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="289" y="24" width="220" height="152" rx="8" class="u-hl"/>
        <text x="399" y="50" class="u-title">2. Entry Vite (main.js)</text>
        <text x="399" y="74" class="u-lbl" text-anchor="middle">Import CSS + Alpine + Plugin</text>
        <text x="399" y="94" class="u-lbl" text-anchor="middle">Alpine.data('widget', ...)</text>
        <text x="399" y="114" class="u-lbl" text-anchor="middle">Alpine.store('ui', ...)</text>
        <text x="399" y="138" class="u-sub" text-anchor="middle">Alpine.start() di akhir</text>

        <line x1="513" y1="100" x2="553" y2="100" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="557" y="24" width="187" height="152" rx="8" class="u-box"/>
        <text x="650" y="50" class="u-title">3. Production Build</text>
        <text x="650" y="76" class="u-lbl" text-anchor="middle">dist/assets/app-[hash].js</text>
        <text x="650" y="96" class="u-lbl" text-anchor="middle">dist/assets/app-[hash].css</text>
        <text x="650" y="124" class="u-sub" text-anchor="middle">Cache-busting otomatis</text>
        <text x="650" y="142" class="u-sub" text-anchor="middle">&amp; minified bundle</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 14.1</b> — Kolaborasi template backend (pengendali HTML &amp; data awal) dengan bundle Vite yang menyusun komponen dan store Alpine.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Struktur proyek Vite modular dengan pemisahan komponen, store, dan CSS',
      lang: 'javascript',
      output: false,
      code: `// Struktur folder:
// src/
// ├── styles/app.css
// ├── stores/theme.js
// ├── components/filterTable.js
// └── main.js

// src/main.js
import './styles/app.css';
import Alpine from 'alpinejs';
import collapse from '@alpinejs/collapse';
import { themeStore } from './stores/theme.js';
import { filterTable } from './components/filterTable.js';

Alpine.plugin(collapse);
Alpine.store('theme', themeStore);
Alpine.data('filterTable', filterTable);

Alpine.start();`,
      explain: [
        'Mengimpor <code>./styles/app.css</code> di dalam <code>src/main.js</code> membuat Vite memproses CSS (termasuk Tailwind atau PostCSS) dan memancarkan satu bundle CSS teroptimasi saat <code>npm run build</code>.',
        'Semua modul komponen diimpor dan didaftarkan secara eksplisit sebelum <code>Alpine.start()</code> dijalankan.',
        'Pastikan saat <code>vite build</code> selesai, aset di <code>dist/</code> disajikan dengan header cache panjang karena nama file sudah memakai hash unik.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengoper Initial Data dari Template Backend secara Aman</h3><p>Kesalahan paling berisiko saat memadukan Alpine dengan Laravel Blade, Lucee CFML, Go, atau EJS adalah menempelkan string JSON mentah langsung ke atribut HTML <code>x-data="..."</code> tanpa encoding yang tepat. Jika data mengandung tanda kutip tunggal, tanda kutip ganda, atau teks <code>&lt;/script&gt;</code>, HTML akan pecah atau terbuka celah <b>XSS</b>!</p><p>Ada dua cara yang paling aman:</p><ol><li><b>Gunakan tag <code>&lt;script type="application/json" id="..."&gt;</code></b> (atau helper bawaan framework seperti <code>@json(...)</code> di Blade / <code>json_script</code> di Django) lalu baca dengan <code>JSON.parse(document.getElementById(...).textContent)</code> di dalam <code>init()</code>.</li><li><b>Gunakan atribut <code>data-*</code> atau escaping HTML penuh</b> pada template engine server saat menulis nilai ke atribut, dan pastikan serializer JSON di server meng-escape karakter <code>&lt;</code>, <code>&gt;</code>, dan <code>&amp;</code> (seperti <code>\u003c</code>).</li></ol>'
    },
    {
      type: 'example',
      title: 'Dua cara aman mengoper data server (Blade / Lucee CFML) ke Alpine.js',
      lang: 'html',
      output: false,
      code: `<!-- Cara 1 (Paling Direkomendasikan): Script JSON terpisah, lalu dibaca Alpine.data() -->
<script id="initial-products" type="application/json">
  [{"id":1,"name":"Monitor 24\"","stock":12},{"id":2,"name":"Keyboard","stock":5}]
</script>

<div x-data="productWidget('initial-products')">
  <p>Jumlah produk dari server: <strong x-text="products.length"></strong></p>
</div>

<script>
  document.addEventListener('alpine:init', function () {
    Alpine.data('productWidget', function (jsonElementId) {
      return {
        products: [],
        init: function () {
          var el = document.getElementById(jsonElementId);
          this.products = el ? JSON.parse(el.textContent) : [];
        }
      };
    });
  });
</script>

<!-- Cara 2 di Template Server (misal Lucee CFML / Blade): -->
<!-- Lucee CFML: <div x-data="profileCard" data-name="#encodeForHTMLAttribute(user.name)#"> -->
<!-- Laravel Blade: <div x-data="{ items: @js($items) }"> -->`,
      explain: [
        'Memakai <code>&lt;script type="application/json"&gt;</code> menghindari bentrokan tanda kutip tunggal/ganda di dalam atribut HTML <code>x-data</code> (browser hanya memperlakukannya sebagai teks JSON murni, bukan skrip yang dieksekusi).',
        'Di Lucee CFML, gunakan fungsi <code>encodeForHTMLAttribute()</code> atau <code>encodeForJavaScript()</code>; di Laravel Blade gunakan direktif <code>@js($data)</code> yang aman dari serangan XSS.',
        'Jangan render seluruh halaman statis (seperti artikel blog atau footer) di dalam <code>x-for</code> Alpine — biarkan backend merender HTML awalnya agar SEO maksimal, lalu pasang Alpine hanya pada bagian filter, modal, atau keranjang.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji parsing aman Initial Data dari <script type="application/json">',
      lang: 'html',
      hint: 'Uji mengoper teks yang mengandung tanda kutip ganda, kutip tunggal, dan tag HTML melalui blok JSON aman lalu lihat hasil baca Alpine.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
  textarea { width: 100%; box-sizing: border-box; font-family: ui-monospace, monospace; font-size: 12px; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px; }
  button { margin-top: 6px; padding: 6px 10px; border-radius: 6px; border: 0; background: #0284c7; color: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  .out { background: #0f172a; color: #7dd3fc; padding: 8px; border-radius: 6px; font-family: ui-monospace, monospace; font-size: 11.5px; white-space: pre-wrap; }
</style>
</head>
<body>
<div class="card">
  <b>Simulasi Output JSON dari Template Server:</b>
  <textarea id="srv-json" rows="3">{"user":"Asep 'Code'","bio":"Suka <b>HTMX</b> & \"Alpine\""}</textarea>
  <button id="parse-btn">Hydrate ke Komponen Alpine</button>
</div>
<div class="out" id="out">Tekan Hydrate untuk mem-parsing JSON server ke state komponen dengan aman...</div>
<script>
  document.getElementById('parse-btn').onclick = function () {
    var raw = document.getElementById('srv-json').value;
    try {
      var parsed = JSON.parse(raw);
      document.getElementById('out').textContent =
        'Berhasil di-hydrate tanpa pecah kutip atau XSS!\n' +
        'x-text user: ' + parsed.user + '\n' +
        'x-text bio : ' + parsed.bio;
    } catch (err) {
      document.getElementById('out').textContent = 'JSON tidak valid dari server: ' + err.message;
    }
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Hindari Konflik Sintaks antara Template Engine dan Shorthand Alpine',
      text: '<p>Di template engine seperti Laravel Blade, atribut <code>:class="..."</code> bisa terlihat mirip dengan komponen Blade jika diletakkan pada tag <code>&lt;x-button :class="..."&gt;</code>! Pada situasi tersebut, tulis bentuk lengkap <code>x-bind:class="..."</code> (atau <code>::class</code> di Blade) dan gunakan <code>x-on:click</code> alih-alih <code>@click</code> jika tanda <code>@</code> bentrok dengan direktif template seperti Razor/Blade.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Menginjeksikan Variabel String Server Langsung ke String x-data',
      text: '<p>Menulis <code>&lt;div x-data="{ nama: \'{{ $nama }}\' }"&gt;</code> sangat berbahaya: apabila <code>$nama</code> berisi <code>O\'Reilly</code> atau payload <code>\'; alert(1); //</code>, ekspresi JavaScript <code>x-data</code> langsung rusak atau tereksekusi sebagai serangan XSS. Selalu serialisasi menjadi JSON yang di-escape (<code>\u003c</code>, <code>\u0027</code>) atau baca dari <code>&lt;script type="application/json"&gt;</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Vite Bundler', 'Build tool modern yang menyediakan HMR cepat saat development dan bundle teroptimasi saat production.'],
        ['Server-Rendered Template', 'Template backend (Blade, Lucee CFML, Go html/template, Jinja2) yang menghasilkan HTML lengkap di server.'],
        ['Initial Data Hydration', 'Proses meneruskan data awal yang sudah diambil backend ke dalam state komponen Alpine saat halaman dibuka.'],
        ['application/json Script', 'Tag <script type="application/json"> yang menyimpan JSON aman tanpa dieksekusi browser sebagai kode JavaScript.'],
        ['HTML Attribute Escaping', 'Mengonversi karakter khusus (<, >, ", \') menjadi entitas HTML sebelum disisipkan ke atribut HTML.'],
        ['Template Syntax Conflict', 'Benturan simbol antara template server (@, :) dan shorthand Alpine (@click, :class) yang diselesaikan dengan x-on/x-bind.'],
        ['Production Build', 'Hasil kompilasi npm run build (minified JS/CSS dengan hash nama file) yang siap di-deploy ke server/CDN.'],
        ['Selective Interactivity', 'Strategi merender konten utama secara statis di server dan hanya menempelkan Alpine pada widget yang interaktif.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat proyek Vite + Alpine modular yang memisahkan <code>src/main.js</code>, <code>src/components/</code>, <code>src/stores/</code>, dan <code>src/styles/</code>, lalu jalankan <code>npm run build</code> dan periksa aset hasil build di <code>dist/</code>.</li><li>Simulasikan halaman server-rendered (HTML statis atau template engine pilihan Anda seperti Blade/CFML/Express) yang mengirim daftar item awal di dalam <code>&lt;script type="application/json"&gt;</code>.</li><li>Muat data JSON tersebut di dalam method <code>init()</code> komponen <code>Alpine.data()</code> lalu tambahkan filter pencarian interaktif di sisi klien tanpa menghilangkan konten awal yang sudah dirender server.</li><li><b>Checkpoint:</b> pembaca mampu membangun pipeline Vite produksi untuk Alpine dan mengintegrasikan Alpine secara aman pada template backend tanpa risiko pecah kutip maupun XSS.</li></ol>'
    }
  ],
  recap: [
    'Pada setup <b>Vite + npm</b>, impor CSS, plugin, <code>Alpine.store()</code>, dan <code>Alpine.data()</code> secara modular lalu akhiri dengan satu panggilan <code>Alpine.start()</code>.',
    'Oper <i>initial data</i> dari backend ke Alpine secara aman menggunakan <code>&lt;script type="application/json"&gt;</code> atau helper escaping resmi framework (seperti <code>@js</code> / <code>encodeForHTMLAttribute</code>).',
    'Gunakan sintaks lengkap <code>x-on:</code> dan <code>x-bind:</code> apabila shorthand <code>@</code> atau <code>:</code> bentrok dengan sintaks template backend.',
    'Biarkan backend merender struktur halaman utama untuk SEO dan kecepatan muat awal, lalu tempelkan Alpine secara selektif pada widget interaktif.'
  ]
});
