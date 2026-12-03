/* ============================================================
   Pelajaran Tailwind CSS — 02: Instalasi, CSS-First Configuration & Tooling
   (Fase 1: Arsitektur, Filosofi & Setup)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'instalasi-konfigurasi-tooling',
  title: 'Instalasi, CSS-First Configuration & Tooling',
  chapter: 'Arsitektur, Filosofi & Setup',
  duration: '18 menit',
  intro: [
    'Setelah memahami cara kerja mesin Tailwind, langkah berikutnya adalah memilih lingkungan kerja yang paling sesuai: mulai dari eksperimen instan di <b>Tailwind Play</b>, menggunakan <b>Tailwind CLI</b> tanpa framework JavaScript, hingga integrasi dengan bundler modern seperti <b>Vite</b>.',
    'Perubahan arsitektur terbesar pada <b>Tailwind CSS v4</b> adalah pergeseran menuju <b>CSS-First Configuration</b>. Anda tidak lagi wajib membuat file JavaScript <code>tailwind.config.js</code> atau <code>postcss.config.js</code> yang rumit — cukup menulis <code>@import "tailwindcss";</code> dan mendefinisikan token desain langsung melalui blok <code>@theme</code> di dalam file CSS.',
    'Di pelajaran ini kita mempraktikkan cara instalasi lewat CLI dan Vite, membandingkan konfigurasi v4 (CSS-first) dengan v3 (<code>tailwind.config.js</code>) yang masih banyak ditemui di proyek lama, serta memasang ekstensi wajib <b>Tailwind CSS IntelliSense</b> di VS Code.'
  ],
  objectives: [
    'Menggunakan Tailwind Play untuk eksperimen cepat dan prototyping komponen',
    'Memasang Tailwind CSS menggunakan Tailwind CLI maupun plugin resmi Vite (@tailwindcss/vite)',
    'Memahami struktur CSS-First Configuration v4 (@import "tailwindcss"; dan @theme) serta perbandingannya dengan tailwind.config.js v3',
    'Menginstal dan mengonfigurasi Tailwind CSS IntelliSense di VS Code untuk autocomplete, hover preview, dan linting'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Pilihan Cara Memasang Tailwind CSS</h3><p>Tailwind menyediakan beberapa jalur pemasangan tergantung kompleksitas proyek Anda:</p><table><thead><tr><th>Metode</th><th>Kapan Dipakai</th><th>Kelebihan Utama</th></tr></thead><tbody><tr><td><b>Tailwind Play</b> (<code>play.tailwindcss.com</code>)</td><td>Belajar cepat, uji bug, berbagi cuplikan kode</td><td>Tanpa instalasi lokal, sudah mendukung IntelliSense &amp; <code>@theme</code> di browser</td></tr><tr><td><b>Tailwind CLI</b> (<code>@tailwindcss/cli</code>)</td><td>Proyek HTML statis, Laravel/Go/Lucee tanpa Vite</td><td>Hanya satu biner/perintah watch untuk mengompilasi CSS</td></tr><tr><td><b>Vite Plugin</b> (<code>@tailwindcss/vite</code>)</td><td>React, Vue, Svelte, Nuxt, atau web modern Vite</td><td>HMR super cepat dan terintegrasi langsung ke pipeline build</td></tr><tr><td><b>PostCSS Plugin</b> (<code>@tailwindcss/postcss</code>)</td><td>Next.js, Webpack, atau bundler berbasis PostCSS</td><td>Kompatibel dengan ekosistem framework yang sudah memakai PostCSS</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Setup Tailwind CSS v4 dengan Vite Plugin dan CSS-First @theme',
      lang: 'javascript',
      output: false,
      code: `// 1. Terminal: npm install tailwindcss @tailwindcss/vite
// 2. vite.config.js
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
});

/* -----------------------------------------------------------
   3. src/app.css — Konfigurasi CSS-First di Tailwind v4
   ----------------------------------------------------------- */
/*
@import "tailwindcss";

@theme {
  --color-brand: #0ea5e9;
  --color-brand-dark: #0369a1;
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
  --spacing-section: 5.5rem;
}
*/`,
      explain: [
        'Di Tailwind v4, plugin <code>@tailwindcss/vite</code> menggantikan kebutuhan menulis <code>postcss.config.js</code> dan daftar array <code>content: [...]</code> manual.',
        'Semua token di dalam <code>@theme { ... }</code> otomatis menghasilkan utility class baru, misalnya <code>--color-brand</code> langsung mengaktifkan <code>bg-brand</code>, <code>text-brand</code>, dan <code>border-brand</code>.',
        'Anda juga cukup menyisipkan satu baris <code>@import "tailwindcss";</code> menggantikan tiga directive lama (<code>@tailwind base</code>, <code>components</code>, <code>utilities</code>).'
      ]
    },
    {
      type: 'example',
      title: 'Perbandingan: Konfigurasi v4 (CSS-First) vs v3 (tailwind.config.js)',
      lang: 'css',
      output: false,
      code: `/* === TAILWIND v4 (CSS-First di src/input.css) === */
@import "tailwindcss";

@theme {
  --color-kopi: #6f4e37;
  --radius-card: 1.25rem;
}

/* === TAILWIND CLI v4 Perintah Kompilasi ===
   npx @tailwindcss/cli -i ./src/input.css -o ./dist/output.css --watch
*/

/* === TAILWIND v3 (Proyek Legacy: tailwind.config.js) ===
module.exports = {
  content: ["./src/** /*.{html,js,tsx}"],
  theme: {
    extend: {
      colors: { kopi: "#6f4e37" },
      borderRadius: { card: "1.25rem" }
    }
  }
}
*/`,
      explain: [
        'Memahami kedua format sangat penting karena banyak tutorial, template, dan proyek perusahaan masih memakai v3 (<code>tailwind.config.js</code>), sementara proyek baru memakai v4 (<code>@theme</code>).',
        'Di Tailwind v4, <code>@theme</code> secara otomatis memperluas tema bawaan tanpa memerlukan blok <code>extend</code> terpisah.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Wajib: Ekstensi Tailwind CSS IntelliSense di VS Code</h3><p>Mengingat jumlah kelas utilitas Tailwind sangat banyak, produktivitas Anda akan meningkat drastis jika memasang ekstensi resmi <b>Tailwind CSS IntelliSense</b> (ID: <code>bradlc.vscode-tailwindcss</code>) di VS Code. Ekstensi ini menyediakan empat fitur vital:</p><ul><li><b>Autocomplete:</b> menyarankan nama kelas lengkap beserta cuplikan warna dan ukuran piksel secara instan.</li><li><b>Hover Preview:</b> arahkan kursor ke kelas seperti <code>px-6</code> atau <code>shadow-lg</code> untuk melihat CSS asli yang dihasilkan.</li><li><b>Linting:</b> memberi garis peringatan bila ada dua kelas konflik di elemen yang sama (misalnya menulis <code>p-4 p-8</code> sekaligus).</li><li><b>Syntax Highlighting:</b> mengenali directive <code>@theme</code>, <code>@utility</code>, dan <code>@apply</code> di file CSS tanpa error merah dari linter bawaan VS Code.</li></ul>`
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Generator @theme CSS-First dan Preview Token Instan',
      lang: 'html',
      hint: 'Ubah nilai warna brand, radius kartu, atau spacing section untuk melihat bagaimana blok @theme di Tailwind v4 memetakan token ke utility class.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  :root {
    --color-brand: #0ea5e9;
    --radius-card: 16px;
    --spacing-box: 20px;
  }
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
  label { display: block; font-weight: 600; margin: 8px 0 4px; font-size: 12px; }
  input[type="range"] { width: 100%; }
  pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px; font-size: 12px; overflow-x: auto; margin: 10px 0 0; }
  .demo-card { background: #fff; border: 2px solid var(--color-brand); border-radius: var(--radius-card); padding: var(--spacing-box); box-shadow: 0 8px 20px -8px rgba(15,23,42,0.2); }
  .demo-btn { margin-top: 10px; border: 0; color: #fff; font-weight: 700; padding: 8px 14px; border-radius: 8px; background: var(--color-brand); cursor: pointer; }
</style>
</head>
<body>
  <div class="grid">
    <div class="panel">
      <div style="font-weight:700;margin-bottom:6px;">Token @theme Interaktif</div>
      <label>--color-brand: <span id="lbl-color">#0ea5e9</span></label>
      <input id="in-color" type="color" value="#0ea5e9">
      <label>--radius-card: <span id="lbl-rad">16px</span></label>
      <input id="in-rad" type="range" min="4" max="32" value="16">
      <label>--spacing-box: <span id="lbl-sp">20px</span></label>
      <input id="in-sp" type="range" min="8" max="40" value="20">
      <pre id="theme-code"></pre>
    </div>
    <div class="panel" style="background:#f1f5f9;">
      <div style="font-weight:700;margin-bottom:10px;">Pratinjau Komponen (bg-brand, rounded-card, p-box)</div>
      <div class="demo-card">
        <div style="font-weight:700;font-size:15px;">Konfigurasi CSS-First v4</div>
        <p style="margin:6px 0 0;color:#475569;">Token pada @theme otomatis tersedia sebagai CSS custom property sekaligus utility class.</p>
        <button class="demo-btn">Aksi bg-brand</button>
      </div>
    </div>
  </div>
  <script>
    var c = document.getElementById('in-color');
    var r = document.getElementById('in-rad');
    var s = document.getElementById('in-sp');
    var root = document.documentElement.style;
    function update() {
      root.setProperty('--color-brand', c.value);
      root.setProperty('--radius-card', r.value + 'px');
      root.setProperty('--spacing-box', s.value + 'px');
      document.getElementById('lbl-color').textContent = c.value;
      document.getElementById('lbl-rad').textContent = r.value + 'px';
      document.getElementById('lbl-sp').textContent = s.value + 'px';
      document.getElementById('theme-code').textContent =
        '@import "tailwindcss";\\n\\n@theme {\\n  --color-brand: ' + c.value + ';\\n  --radius-card: ' + r.value + 'px;\\n  --spacing-box: ' + s.value + 'px;\\n}';
    }
    c.oninput = r.oninput = s.oninput = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Aktifkan IntelliSense untuk File Non-Standar atau Fungsi Helper',
      text: '<p>Jika Anda memakai fungsi pembantu seperti <code>cn(...)</code> atau <code>cva(...)</code> di React/Vue, tambahkan pengaturan <code>"tailwindCSS.classFunctions": ["cva", "cn", "clsx"]</code> di <code>settings.json</code> VS Code agar autocomplete tetap muncul di dalam argumen fungsi tersebut.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Gunakan Play CDN di Aplikasi Produksi',
      text: '<p>Skrip Play CDN (<code>cdn.tailwindcss.com</code>) mengompilasi CSS langsung di browser pengguna saat runtime sehingga ukurannya besar dan memicu kedipan tampilan (FOUC). Untuk produksi, selalu kompilasi CSS di tahap build memakai Tailwind CLI, Vite, atau PostCSS.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Tailwind Play', 'Playground online resmi Tailwind CSS di browser untuk bereksperimen tanpa setup proyek lokal.'],
        ['Tailwind CLI', 'Alat baris perintah resmi (@tailwindcss/cli) untuk mengompilasi file CSS Tailwind secara mandiri.'],
        ['CSS-First Configuration', 'Pendekatan konfigurasi Tailwind v4 yang menulis pengaturan tema dan plugin langsung di file CSS alih-alih file JS.'],
        ['@import "tailwindcss";', 'Sintaks impor tunggal Tailwind v4 yang memuat layer theme, base (Preflight), dan utilities.'],
        ['@theme', 'Directive Tailwind v4 di file CSS untuk mendaftarkan design token (warna, font, spacing, breakpoint) yang menjadi utility class.'],
        ['Preflight', 'Reset CSS bawaan Tailwind (berbasis modern-normalize) agar gaya dasar antar-browser seragam.'],
        ['IntelliSense', 'Ekstensi resmi VS Code yang memberi autocomplete, hover CSS preview, dan deteksi konflik kelas Tailwind.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat folder proyek baru dan jalankan kompilasi menggunakan <code>npx @tailwindcss/cli -i ./input.css -o ./output.css --watch</code>, lalu amati bagaimana <code>output.css</code> berubah seketika saat Anda menambah kelas di <code>index.html</code>.</li><li>Tambahkan token <code>--color-primary</code> dan <code>--font-sans</code> di dalam blok <code>@theme</code>, lalu gunakan kelas <code>bg-primary</code> dan <code>text-primary</code> di HTML.</li><li>Pasang ekstensi <b>Tailwind CSS IntelliSense</b> di VS Code dan uji fitur hover preview di atas kelas seperti <code>rounded-xl</code>.</li><li><b>Checkpoint:</b> Anda mampu menyiapkan proyek Tailwind via CLI maupun Vite, mengonfigurasi token tema memakai <code>@theme</code>, dan membedakannya dengan konfigurasi <code>tailwind.config.js</code> versi v3.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <b>Tailwind Play</b> untuk eksperimen cepat, <b>Tailwind CLI</b> untuk proyek statis/backend, dan <b>@tailwindcss/vite</b> untuk aplikasi frontend modern.',
    'Tailwind v4 mengadopsi <b>CSS-First Configuration</b> lewat <code>@import "tailwindcss";</code> dan blok <code>@theme</code>.',
    'Proyek v3 masih menggunakan <code>tailwind.config.js</code> dengan opsi <code>content</code> dan <code>theme.extend</code>.',
    'Ekstensi <b>Tailwind CSS IntelliSense</b> di VS Code wajib dipasang untuk autocomplete, hover CSS preview, dan linting.'
  ]
});
