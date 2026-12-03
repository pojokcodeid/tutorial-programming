/* ============================================================
   Pelajaran Tailwind CSS — 01: Filosofi Utility-First & Cara Kerja Engine
   (Fase 1: Arsitektur, Filosofi & Setup)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'filosofi-cara-kerja-tailwind',
  title: 'Filosofi Utility-First & Cara Kerja Engine',
  chapter: 'Arsitektur, Filosofi & Setup',
  duration: '16 menit',
  intro: [
    'Selama bertahun-tahun, penulisan CSS tradisional mengandalkan pemisahan antara HTML dan file stylesheet menggunakan penamaan kelas semantik seperti <code>.card-wrapper</code>, <code>.btn-submit-primary</code>, atau metodologi BEM (<code>.card__header--active</code>). Pendekatan ini sering membuat file CSS terus membengkak, sulit dihapus karena takut merusak halaman lain, dan memaksa pengembang terus-menerus memikirkan nama kelas.',
    '<b>Tailwind CSS</b> memperkenalkan paradigma <b>Utility-First</b>: alih-alih menulis aturan CSS kustom untuk setiap komponen, Anda menyusun tampilan langsung di markup HTML menggunakan kelas utilitas kecil yang memiliki satu tugas spesifik (seperti <code>flex</code>, <code>p-6</code>, <code>rounded-xl</code>, <code>bg-white</code>, <code>shadow-md</code>).',
    'Di pelajaran pembuka ini kita membandingkan pendekatan CSS tradisional vs Utility-First, membedah cara kerja mesin kompilasi <b>JIT (Just-In-Time)</b> dan <b>Oxide Engine</b> di Tailwind v4 dalam memindai kode sumber, serta mempelajari cara cepat menavigasi dokumentasi resmi Tailwind CSS.'
  ],
  objectives: [
    'Membedakan paradigma Utility-First Tailwind CSS dengan penulisan CSS tradisional (BEM/semantic classes)',
    'Menjelaskan cara kerja JIT Engine dan Oxide Engine (Tailwind v4) dalam memindai file dan menghasilkan CSS on-demand',
    'Membaca pola konvensi nama utility class sehingga mudah memetakan properti CSS ke kelas Tailwind',
    'Menggunakan dokumentasi resmi Tailwind CSS untuk menemukan properti dan nilai CSS dengan cepat'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Paradigma Utility-First vs CSS Tradisional</h3><p>Pada CSS tradisional, setiap komponen baru menuntut Anda berpindah bolak-balik antara HTML dan CSS, menciptakan nama abstrak, lalu menulis deklarasi berulang seperti <code>display: flex</code>, <code>padding: 1rem</code>, dan <code>border-radius: 0.75rem</code>. Pada <b>Utility-First</b>, tiap properti desain sudah tersedia sebagai blok bangunan kecil yang konsisten skalanya.</p><table><thead><tr><th>Aspek</th><th>CSS Tradisional / BEM</th><th>Tailwind CSS (Utility-First)</th></tr></thead><tbody><tr><td><b>Penamaan kelas</b></td><td>Harus memikirkan nama semantik (.notif-box__title)</td><td>Langsung pakai konvensi terstandar (text-lg font-semibold)</td></tr><tr><td><b>Pertumbuhan ukuran CSS</b></td><td>Bertambah linear seiring jumlah halaman &amp; komponen baru</td><td>Cenderung stabil karena utility class dipakai ulang di seluruh proyek</td></tr><tr><td><b>Keamanan refactor</b></td><td>Mengubah satu kelas berisiko merusak komponen lain secara diam-diam</td><td>Perubahan terlokalisasi pada markup elemen yang sedang diedit</td></tr><tr><td><b>Konsistensi desain</b></td><td>Rentan angka acak (13px, 15px, #334156)</td><td>Terkunci pada token desain (skala spacing, warna, dan ukuran)</td></tr></tbody></table>`
    },
    {
      type: 'text',
      html: `<h3>Cara Kerja JIT Engine &amp; Oxide Engine (v4)</h3><p>Banyak pemula khawatir Tailwind mengirim ribuan kelas CSS yang tidak terpakai ke browser. Faktanya, sejak era JIT dan disempurnakan oleh <b>Oxide Engine</b> berbasis Rust pada Tailwind CSS v4, Tailwind bekerja sebagai <b>kompilator statis</b>: ia memindai file template Anda (HTML, JSX, Vue, Blade, Svelte, dll.), mengekstrak kandidat nama kelas, lalu hanya menghasilkan aturan CSS yang benar-benar tertulis di kode Anda.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Alur kerja Oxide Engine Tailwind CSS dari pemindaian file hingga CSS output">
        <rect x="16" y="34" width="165" height="120" rx="8" class="u-box"/>
        <text x="98" y="64" class="u-title">1. File Sumber</text>
        <text x="98" y="88" class="u-lbl" text-anchor="middle">.html, .tsx, .vue</text>
        <text x="98" y="106" class="u-lbl" text-anchor="middle">.blade.php, .svelte</text>
        <text x="98" y="130" class="u-sub" text-anchor="middle">class="flex p-6 ..."</text>

        <line x1="185" y1="94" x2="225" y2="94" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="230" y="24" width="245" height="140" rx="10" class="u-hl"/>
        <text x="352" y="54" class="u-title">2. Oxide / JIT Engine</text>
        <text x="352" y="80" class="u-lbl" text-anchor="middle">Deteksi file otomatis (v4)</text>
        <text x="352" y="100" class="u-lbl" text-anchor="middle">Tokenisasi kandidat kelas</text>
        <text x="352" y="120" class="u-lbl" text-anchor="middle">Cocokkan dengan @theme &amp; variants</text>
        <text x="352" y="144" class="u-sub" text-anchor="middle">On-demand &amp; Lightning CSS</text>

        <line x1="479" y1="94" x2="519" y2="94" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="524" y="34" width="220" height="120" rx="8" class="u-box"/>
        <text x="634" y="64" class="u-title">3. Output CSS Minimal</text>
        <text x="634" y="88" class="u-lbl" text-anchor="middle">Hanya kelas yang dipakai</text>
        <text x="634" y="108" class="u-lbl" text-anchor="middle">Otomatis terurut cascade</text>
        <text x="634" y="130" class="u-sub" text-anchor="middle">Siap produksi (~5-15 KB)</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — Mesin Tailwind memindai markup Anda dan mengompilasi hanya utility class yang benar-benar digunakan menjadi CSS final yang ringkas.</figcaption></figure><p>Karena pemindaian bersifat statis (mencari string teks utuh di file), Tailwind <b>tidak mengeksekusi JavaScript</b> Anda saat build. Inilah alasan mengapa penamaan kelas harus selalu ditulis utuh sebagai string lengkap agar ditemukan oleh scanner.</p>`
    },
    {
      type: 'example',
      title: 'Perbandingan: komponen kartu notifikasi dengan CSS BEM vs Tailwind Utility-First',
      lang: 'html',
      output: false,
      code: `<!-- Pendekatan Tradisional (harus memelihara HTML + CSS terpisah) -->
<div class="notif-card">
  <div class="notif-card__badge">Baru</div>
  <div>
    <h4 class="notif-card__title">Pembayaran Diterima</h4>
    <p class="notif-card__desc">Invoice #1024 telah lunas otomatis.</p>
  </div>
</div>

<!-- Pendekatan Tailwind CSS (gaya terlihat langsung pada struktur HTML) -->
<div class="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
  <span class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
    Baru
  </span>
  <div>
    <h4 class="text-sm font-semibold text-slate-900">Pembayaran Diterima</h4>
    <p class="mt-1 text-sm text-slate-600">Invoice #1024 telah lunas otomatis.</p>
  </div>
</div>`,
      explain: [
        'Pada versi Tailwind, setiap keputusan visual (<code>flex</code>, <code>gap-4</code>, <code>rounded-xl</code>, <code>p-5</code>, <code>text-slate-900</code>) langsung terbaca tanpa melompat ke file CSS lain.',
        'Jika Anda perlu mengubah jarak kartu hanya di satu halaman, cukup ganti <code>p-5</code> menjadi <code>p-6</code> tanpa khawatir merusak komponen lain yang memakai kelas yang sama.'
      ]
    },
    {
      type: 'example',
      title: 'Pola konvensi dokumentasi: memetakan properti CSS ke utility class',
      lang: 'html',
      output: false,
      code: `<!-- Pola Umum: {properti}-{nilai} atau {properti}-{sisi}-{nilai} -->
<section class="mx-auto max-w-2xl px-6 py-8">
  <!-- display: flex; justify-content: space-between; align-items: center; -->
  <header class="flex items-center justify-between border-b border-slate-200 pb-4">
    <!-- font-size: 1.25rem; font-weight: 700; letter-spacing: -0.025em; -->
    <h2 class="text-xl font-bold tracking-tight text-slate-900">Ringkasan</h2>
    <!-- background-color + text-color + border-radius + padding -->
    <button class="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700">
      Unduh PDF
    </button>
  </header>
</section>`,
      explain: [
        'Hampir semua properti CSS punya padanan langsung: <code>padding-inline</code> menjadi <code>px-*</code>, <code>margin-inline: auto</code> menjadi <code>mx-auto</code>, dan <code>letter-spacing</code> menjadi <code>tracking-*</code>.',
        'Di dokumentasi resmi (<code>tailwindcss.com/docs</code>), tekan tombol <code>Cmd+K</code> / <code>Ctrl+K</code> lalu ketik nama properti CSS aslinya (misalnya <code>line-height</code>) untuk langsung menemukan kelas <code>leading-*</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: bandingkan Utility-First dan ubah kelas langsung pada kartu',
      lang: 'html',
      hint: 'Klik tombol preset utility atau ubah kelas di panel markup simulasi untuk melihat efek instan tiap utility class.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f1f5f9; color: #0f172a; font-size: 13px; }
  .toolbar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
  .btn { border: 1px solid #cbd5e1; background: #fff; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; }
  .btn.active { background: #0284c7; color: #fff; border-color: #0284c7; }
  .stage { background: #e2e8f0; padding: 20px; border-radius: 10px; }
  .preview-card { transition: all 0.2s ease; }
  /* Subset utility CSS setara hasil kompilasi Tailwind */
  .flex { display: flex; }
  .items-start { align-items: flex-start; }
  .gap-4 { gap: 1rem; }
  .p-4 { padding: 1rem; }
  .p-6 { padding: 1.5rem; }
  .rounded-lg { border-radius: 0.5rem; }
  .rounded-2xl { border-radius: 1rem; }
  .bg-white { background: #ffffff; color: #0f172a; }
  .bg-slate-900 { background: #0f172a; color: #f8fafc; }
  .border { border: 1px solid #cbd5e1; }
  .shadow-sm { box-shadow: 0 1px 2px rgba(0,0,0,0.06); }
  .shadow-xl { box-shadow: 0 20px 25px -5px rgba(15,23,42,0.18); }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 9999px; background: #d1fae5; color: #065f46; font-size: 11px; font-weight: 700; }
  .code-out { margin-top: 10px; background: #0f172a; color: #38bdf8; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 12px; word-break: break-word; }
</style>
</head>
<body>
  <div class="toolbar">
    <button class="btn active" onclick="toggleCls('p-6', 'p-4', this)">Padding: p-6 vs p-4</button>
    <button class="btn" onclick="toggleCls('rounded-2xl', 'rounded-lg', this)">Radius: rounded-2xl</button>
    <button class="btn" onclick="toggleCls('shadow-xl', 'shadow-sm', this)">Shadow: shadow-xl</button>
    <button class="btn" onclick="toggleCls('bg-slate-900', 'bg-white', this)">Tema Kartu Gelap</button>
  </div>
  <div class="stage">
    <div id="card" class="preview-card flex items-start gap-4 p-6 rounded-lg bg-white border shadow-sm">
      <span class="badge">v4</span>
      <div>
        <div style="font-weight:700;font-size:15px;">Oxide Engine Aktif</div>
        <div style="opacity:0.8;margin-top:4px;">Setiap klik menambah atau mengganti satu utility class tanpa menulis file CSS baru.</div>
      </div>
    </div>
  </div>
  <div class="code-out" id="cls-display"></div>
  <script>
    var card = document.getElementById('card');
    var out = document.getElementById('cls-display');
    function sync() { out.textContent = 'class="' + card.className.replace('preview-card ', '') + '"'; }
    function toggleCls(a, b, btn) {
      if (card.classList.contains(a)) { card.classList.remove(a); card.classList.add(b); btn.classList.remove('active'); }
      else { card.classList.remove(b); card.classList.add(a); btn.classList.add('active'); }
      sync();
    }
    sync();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Tailwind CSS hanya untuk Styling, Bukan Pengganti Semantik HTML',
      text: '<p>Utility-first tetap harus dipadukan dengan tag HTML semantik (<code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;button&gt;</code>, <code>&lt;article&gt;</code>). Jangan mengganti tombol menjadi <code>&lt;div class="cursor-pointer ..."&gt;</code> hanya karena terlihat sama secara visual, sebab aksesibilitas keyboard dan screen reader bergantung pada elemen HTML semantik.</p>'
    },
    {
      type: 'warn',
      title: 'Utility-First Bukan Inline Style',
      text: '<p>Banyak orang mengira menulis banyak utility class sama dengan inline style (<code>style="..."</code>). Perbedaannya sangat besar: inline style tidak mendukung media query responsif (<code>md:</code>), tidak mendukung pseudo-class (<code>hover:</code>, <code>focus:</code>), dan tidak terikat pada skala sistem desain. Tailwind tetap menghasilkan kelas CSS nyata di stylesheet.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Utility-First', 'Pendekatan menyusun antarmuka dari kelas CSS kecil tunggal-fungsi langsung di markup, bukan kelas komponen besar.'],
        ['JIT Engine', 'Just-In-Time compiler yang menghasilkan CSS hanya untuk kelas yang terdeteksi saat pengembangan dan build.'],
        ['Oxide Engine', 'Mesin pemindai dan kompilator baru berbasis Rust di Tailwind CSS v4 yang jauh lebih cepat dan otomatis mendeteksi file template.'],
        ['Design Token', 'Nilai desain terstandar (warna, spasi, ukuran font, radius) yang menjaga konsistensi di seluruh proyek.'],
        ['Static Scanning', 'Proses membaca file sumber sebagai teks mentah untuk mencari nama kelas Tailwind tanpa mengeksekusi kode JavaScript.'],
        ['BEM', 'Block Element Modifier — konvensi penamaan CSS tradisional yang memisahkan struktur gaya dari HTML.'],
        ['On-Demand CSS', 'CSS yang hanya dicetak ketika utility class bersangkutan benar-benar dipakai dalam file proyek.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buka dokumentasi resmi Tailwind CSS (<code>tailwindcss.com/docs</code>) dan gunakan fitur pencarian (<code>Ctrl+K</code> / <code>Cmd+K</code>) untuk menemukan kelas padanan dari properti CSS: <code>letter-spacing</code>, <code>line-height</code>, <code>border-radius</code>, dan <code>gap</code>.</li><li>Ambil satu potongan komponen HTML + CSS tradisional berukuran kecil (misalnya kartu profil atau badge notifikasi), lalu tulis ulang tampilannya murni menggunakan utility class Tailwind tanpa file CSS tambahan.</li><li><b>Checkpoint:</b> Anda memahami alasan paradigma utility-first mencegah pembengkakan CSS, bagaimana JIT/Oxide Engine memindai file secara statis, serta mampu mencari padanan properti CSS di dokumentasi resmi.</li></ol>'
    }
  ],
  recap: [
    '<b>Utility-First</b> menyusun UI dari kelas atomik terstandar sehingga CSS tidak terus membengkak dan refactoring lebih aman.',
    'Tailwind berbeda dari <i>inline style</i> karena mendukung <i>design token</i>, <i>responsive breakpoint</i>, dan <i>pseudo-class variants</i>.',
    '<b>JIT / Oxide Engine</b> memindai file template secara statis dan hanya menghasilkan CSS untuk kelas yang benar-benar tertulis.',
    'Menguasai pola penamaan <code>{properti}-{nilai}</code> serta pencarian di dokumentasi resmi mempercepat pemetaan dari CSS ke Tailwind.'
  ]
});
