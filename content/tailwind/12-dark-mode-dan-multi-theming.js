/* ============================================================
   Pelajaran Tailwind CSS — 12: Dark Mode, Strategi Tema & Multi-Theming
   (Fase 5: Kustomisasi & Arsitektur CSS)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'dark-mode-dan-multi-theming',
  title: 'Dark Mode, Strategi Tema & Multi-Theming',
  chapter: 'Kustomisasi & Arsitektur CSS',
  duration: '19 menit',
  intro: [
    'Dukungan mode gelap (<i>Dark Mode</i>) kini menjadi standar ekspektasi pengguna pada hampir setiap aplikasi web modern. Tailwind CSS menyediakan variant <b><code>dark:</code></b> sehingga Anda cukup menambahkan <code>dark:bg-slate-900 dark:text-slate-100</code> tepat di samping kelas mode terangnya.',
    'Secara bawaan, variant <code>dark:</code> mengikuti preferensi sistem operasi pengguna melalui media query <code>prefers-color-scheme: dark</code>. Namun, banyak aplikasi juga menyediakan tombol sakelar manual (toggle) agar pengguna bisa memilih tema terang/gelap terlepas dari pengaturan OS — yang di Tailwind v4 diatur lewat satu baris <code>@custom-variant dark</code>.',
    'Lebih jauh lagi, di dunia nyata aplikasi sering memerlukan <b>multi-theme</b> (misalnya tema Ocean, Forest, Sunset, atau branding per klien). Di pelajaran ini kita memadukan <b>CSS Custom Properties</b> dengan <code>@theme</code> untuk membangun arsitektur multi-tema berbasis token semantik (seperti <code>bg-surface</code>, <code>text-ink</code>, <code>bg-brand</code>) tanpa mengulang ribuan kelas <code>dark:</code> di markup.'
  ],
  objectives: [
    'Menggunakan variant dark: untuk menata latar, teks, border, dan bayangan komponen pada mode gelap',
    'Mengonfigurasi strategi Dark Mode berbasis OS vs manual (.dark atau data-theme="dark") dengan @custom-variant dark',
    'Merancang token semantik (surface, ink, brand) menggunakan CSS Variables yang dipetakan ke @theme',
    'Membangun halaman yang mendukung multi-theme sekaligus Dark Mode secara bersih dan terukur'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Dua Strategi Dark Mode: OS Preference vs Manual Toggle</h3><p>Tailwind mendukung dua cara menentukan kapan <code>dark:</code> aktif:</p><table><thead><tr><th>Strategi</th><th>Konfigurasi di Tailwind v4</th><th>Kapan Dipakai</th></tr></thead><tbody><tr><td><b>Otomatis OS</b> (<i>default</i>)</td><td>Tidak perlu konfigurasi tambahan (memakai <code>prefers-color-scheme: dark</code>)</td><td>Situs statis/dokumentasi tanpa tombol toggle tema manual</td></tr><tr><td><b>Manual Kelas / Atribut</b></td><td><code>@custom-variant dark (&amp;:where(.dark, .dark *));</code> atau <code>[data-theme="dark"]</code></td><td>Aplikasi web yang menyediakan tombol switch Terang/Gelap yang disimpan di <code>localStorage</code></td></tr></tbody></table><p>Untuk aplikasi dengan tombol toggle yang juga menghormati preferensi OS saat pertama kali berkunjung, Anda bisa menyisipkan skrip kecil di <code>&lt;head&gt;</code> sebelum halaman di-render guna memasang kelas <code>.dark</code> pada <code>&lt;html&gt;</code> sehingga tidak terjadi kilatan layar putih (FOUC).</p>`
    },
    {
      type: 'text',
      html: `<h3>Arsitektur Multi-Theme dengan Token Semantik + CSS Variables</h3><p>Menulis <code>bg-white dark:bg-slate-900 theme-ocean:bg-sky-50 ...</code> di ratusan elemen cepat menjadi berantakan. Pendekatan profesional memisahkan antara <b>token warna mentah</b> dan <b>token peran semantik</b> (seperti <code>--surface</code> untuk latar kartu, <code>--ink</code> untuk teks utama, dan <code>--brand</code> untuk warna tombol).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Arsitektur multi-theme menggunakan CSS variables dan @theme Tailwind">
        <rect x="16" y="22" width="215" height="160" rx="8" class="u-box"/>
        <text x="123" y="50" class="u-title">1. Theme Scope (:root)</text>
        <text x="123" y="76" class="u-lbl" text-anchor="middle">:root { --bg: #ffffff; }</text>
        <text x="123" y="98" class="u-lbl" text-anchor="middle">.dark { --bg: #0f172a; }</text>
        <text x="123" y="120" class="u-lbl" text-anchor="middle">[data-theme="forest"] {</text>
        <text x="123" y="138" class="u-lbl" text-anchor="middle">  --brand: #059669; }</text>

        <line x1="235" y1="102" x2="275" y2="102" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="280" y="22" width="225" height="160" rx="10" class="u-hl"/>
        <text x="392" y="50" class="u-title">2. Pemetaan @theme inline</text>
        <text x="392" y="80" class="u-sub" text-anchor="middle">@theme inline {</text>
        <text x="392" y="102" class="u-lbl" text-anchor="middle">--color-surface: var(--bg);</text>
        <text x="392" y="122" class="u-lbl" text-anchor="middle">--color-brand: var(--brand);</text>
        <text x="392" y="144" class="u-sub" text-anchor="middle">}</text>

        <line x1="509" y1="102" x2="549" y2="102" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="554" y="22" width="190" height="160" rx="8" class="u-box"/>
        <text x="649" y="50" class="u-title">3. Markup HTML Bersih</text>
        <text x="649" y="84" class="u-sub" text-anchor="middle">bg-surface</text>
        <text x="649" y="106" class="u-sub" text-anchor="middle">text-ink bg-brand</text>
        <text x="649" y="138" class="u-lbl" text-anchor="middle">Berubah otomatis di</text>
        <text x="649" y="156" class="u-lbl" text-anchor="middle">semua tema &amp; dark mode!</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 12.1</b> — Memetakan CSS Variables ke <code>@theme inline</code> memungkinkan satu kelas seperti <code>bg-surface</code> beradaptasi ke berbagai tema secara dinamis.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Konfigurasi Dark Mode manual (.dark) dan multi-theme di Tailwind v4',
      lang: 'css',
      output: false,
      code: `@import "tailwindcss";

/* Aktifkan dark: berdasarkan kelas .dark pada elemen leluhur (misal <html>) */
@custom-variant dark (&:where(.dark, .dark *));

/* Nilai variabel tema default (Light + Ocean) */
:root {
  --surface: #ffffff;
  --surface-muted: #f1f5f9;
  --ink: #0f172a;
  --brand: #0284c7;
}

/* Override saat mode gelap aktif */
.dark {
  --surface: #0f172a;
  --surface-muted: #1e293b;
  --ink: #f8fafc;
}

/* Override khusus tema Forest (dapat dikombinasikan dengan .dark) */
[data-brand="forest"] {
  --brand: #059669;
}

/* Petakan ke token Tailwind agar menjadi utility bg-surface, text-ink, bg-brand */
@theme inline {
  --color-surface: var(--surface);
  --color-surface-muted: var(--surface-muted);
  --color-ink: var(--ink);
  --color-brand: var(--brand);
}`,
      explain: [
        '<code>@theme inline</code> memberitahu Tailwind v4 untuk mereferensikan <code>var(--surface)</code> secara langsung di nilai utility (<code>background-color: var(--surface)</code>), sehingga saat <code>.dark</code> atau <code>[data-brand]</code> berubah di runtime, seluruh UI ikut berubah seketika.',
        'Pada Tailwind v3 (<code>tailwind.config.js</code>), strategi manual ditulis memakai <code>darkMode: "class"</code> (atau <code>"selector"</code> di v3.4).'
      ]
    },
    {
      type: 'example',
      title: 'Pemakaian kelas dark: eksplisit vs kelas token semantik di markup HTML',
      lang: 'html',
      output: false,
      code: `<!-- Pendekatan 1: Memakai variant dark: eksplisit per elemen -->
<div class="rounded-xl border border-slate-200 bg-white p-6 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
  <h3 class="font-bold">Kartu dengan dark: eksplisit</h3>
  <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">
    Cocok untuk bagian khusus yang perlu penyesuaian kontras berbeda di mode gelap.
  </p>
</div>

<!-- Pendekatan 2: Memakai token semantik dari @theme inline (lebih ringkas & multi-theme!) -->
<div class="mt-4 rounded-xl bg-surface p-6 text-ink shadow-sm">
  <h3 class="font-bold">Kartu dengan Token Semantik</h3>
  <button class="mt-3 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">
    Tombol Mengikuti Tema Aktif
  </button>
</div>`,
      explain: [
        'Memakai token semantik (<code>bg-surface</code>, <code>text-ink</code>, <code>bg-brand</code>) mengurangi duplikasi puluhan prefiks <code>dark:</code> sekaligus membuka dukungan multi-theme tanpa mengubah HTML.',
        'Anda tetap bisa menggabungkan <code>dark:</code> pada elemen spesifik bila hanya butuh penyesuaian halus seperti <code>dark:shadow-none</code> atau <code>dark:border-white/10</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Sakelar Dark Mode & Multi-Theme (Ocean / Forest / Berry)',
      lang: 'html',
      hint: 'Ubah sakelar Mode Gelap dan pilih skema warna tema untuk melihat CSS Variables + @theme bekerja mengubah seluruh UI secara instan.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  :root {
    --surface: #ffffff;
    --page: #f1f5f9;
    --ink: #0f172a;
    --muted: #475569;
    --border: #cbd5e1;
    --brand: #0284c7;
    --brand-soft: #e0f2fe;
  }
  [data-mode="dark"] {
    --surface: #0f172a;
    --page: #020617;
    --ink: #f8fafc;
    --muted: #94a3b8;
    --border: #334155;
  }
  [data-palette="forest"] { --brand: #059669; --brand-soft: #d1fae5; }
  [data-palette="berry"]  { --brand: #9333ea; --brand-soft: #f3e8ff; }
  body { font-family: system-ui, sans-serif; margin: 0; padding: 14px; background: var(--page); color: var(--ink); font-size: 13px; transition: background 0.2s, color 0.2s; }
  .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; background: var(--surface); border: 1px solid var(--border); padding: 10px 12px; border-radius: 10px; margin-bottom: 12px; }
  .btn { border: 1px solid var(--border); background: transparent; color: var(--ink); padding: 5px 10px; border-radius: 6px; font-weight: 600; font-size: 12px; cursor: pointer; }
  .btn.on { background: var(--brand); color: #fff; border-color: var(--brand); }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
  .chip { display: inline-block; padding: 3px 9px; border-radius: 9999px; background: var(--brand-soft); color: #0f172a; font-size: 11px; font-weight: 700; }
  .cta { margin-top: 12px; border: 0; background: var(--brand); color: #fff; padding: 8px 14px; border-radius: 8px; font-weight: 700; cursor: pointer; }
</style>
</head>
<body data-mode="light" data-palette="ocean">
  <div class="bar">
    <button id="tog" class="btn" onclick="togDark()">🌙 Mode Gelap: OFF</button>
    <span style="opacity:0.5;">|</span>
    <button class="btn on" onclick="setPal('ocean', this)">Ocean (Sky)</button>
    <button class="btn" onclick="setPal('forest', this)">Forest (Emerald)</button>
    <button class="btn" onclick="setPal('berry', this)">Berry (Purple)</button>
  </div>
  <div class="card">
    <span class="chip">Multi-Theme + Dark Mode</span>
    <h3 style="margin:10px 0 4px;">Komponen Adaptif Berbasis Token Semantik</h3>
    <p style="margin:0;color:var(--muted);line-height:1.5;">Kartu ini memakai <code>bg-surface</code>, <code>text-ink</code>, dan <code>bg-brand</code>. Mengganti <code>data-mode</code> atau <code>data-palette</code> langsung membarui seluruh antarmuka.</p>
    <button class="cta">Tombol bg-brand</button>
  </div>
  <script>
    function togDark() {
      var b = document.body;
      var dark = b.getAttribute('data-mode') === 'dark';
      b.setAttribute('data-mode', dark ? 'light' : 'dark');
      document.getElementById('tog').textContent = dark ? '🌙 Mode Gelap: OFF' : '☀️ Mode Gelap: ON';
    }
    function setPal(p, btn) {
      document.body.setAttribute('data-palette', p);
      document.querySelectorAll('.bar .btn:not(#tog)').forEach(function (el) { el.classList.remove('on'); });
      btn.classList.add('on');
    }
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Hindari Hitam Murni (#000000) untuk Latar Dark Mode',
      text: '<p>Menggunakan <code>bg-black</code> untuk seluruh halaman dark mode sering membuat teks putih terlihat terlalu menyilaukan dan menghilangkan ruang bayangan antar-lapisan. Gunakan gradasi abu-abu kebiruan gelap seperti <code>bg-slate-950</code> untuk latar dasar, <code>bg-slate-900</code> untuk kartu, dan <code>border-slate-800</code> atau <code>border-white/10</code> untuk pemisah antar-elevasi.</p>'
    },
    {
      type: 'warn',
      title: 'Pakai @theme inline saat Memetakan CSS Variable ke @theme',
      text: '<p>Jika Anda menulis <code>--color-brand: var(--brand);</code> di dalam <code>@theme</code> biasa (tanpa kata kunci <code>inline</code>), beberapa skenario pewarisan nilai antar-scope bisa membeku di nilai <code>:root</code> saat dikompilasi. Gunakan <code>@theme inline</code> agar kelas Tailwind selalu merujuk langsung ke <code>var(--brand)</code> yang dinamis.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['dark:', 'Variant Tailwind yang menerapkan utility class hanya saat mode gelap aktif (OS maupun manual).'],
        ['prefers-color-scheme', 'Media query CSS bawaan browser yang membaca preferensi tema Terang/Gelap dari sistem operasi pengguna.'],
        ['@custom-variant dark', 'Directive Tailwind v4 untuk menimpa pemicu dark: menjadi berbasis kelas (.dark) atau atribut data-theme.'],
        ['@theme inline', 'Variasi @theme di Tailwind v4 agar utility class mengacu langsung ke CSS variable dinamis pada elemen.'],
        ['Semantic Token', 'Nama warna berbasis fungsi (surface, ink, brand, danger) bukan nama warna fisik (white, slate-900, red-600).'],
        ['Multi-Theme', 'Kemampuan mengganti seluruh palet warna aplikasi (misal Ocean, Forest, atau branding klien) hanya dengan menukar atribut/kelas akar.'],
        ['FOUC Tema', 'Kedipan layar terang sesaat sebelum JavaScript membaca preferensi dark mode dari localStorage.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Konfigurasikan <code>@custom-variant dark (&amp;:where(.dark, .dark *));</code> di file CSS v4 Anda dan buat tombol toggle yang menambahkan/menghapus kelas <code>dark</code> pada elemen <code>&lt;html&gt;</code>.</li><li>Buat dua tema warna (misalnya Default Biru dan Tema Hijau) menggunakan CSS variables <code>--surface</code>, <code>--ink</code>, dan <code>--brand</code> yang dipetakan melalui <code>@theme inline</code>.</li><li>Ubah kartu profil Anda agar memakai kelas semantik <code>bg-surface text-ink</code> dan pastikan kontras teks tetap jelas di mode terang maupun mode gelap.</li><li><b>Checkpoint:</b> Anda memahami cara kerja variant <code>dark:</code>, perbedaan strategi OS vs manual, serta cara membangun sistem multi-tema bersih dengan CSS Variables dan <code>@theme inline</code>.</li></ol>'
    }
  ],
  recap: [
    'Variant <code>dark:</code> secara default mengikuti OS (<code>prefers-color-scheme</code>), tetapi bisa diubah ke mode manual lewat <code>@custom-variant dark</code>.',
    'Gunakan <code>slate-950</code>/<code>slate-900</code> dan border tipis <code>border-white/10</code> untuk hirarki elevasi yang nyaman di mode gelap.',
    'Kombinasikan CSS Variables pada <code>:root</code> / <code>[data-theme]</code> dengan <code>@theme inline</code> untuk membangun sistem <b>multi-theme</b> tanpa mengulang prefiks tema di HTML.',
    'Selalu uji kontras teks dan status interaktif (hover, focus, disabled) pada setiap tema.'
  ]
});
