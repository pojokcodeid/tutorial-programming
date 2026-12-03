/* ============================================================
   Pelajaran Tailwind CSS — 14: Directives @layer, @apply, @utility (v4) & Plugin Resmi
   (Fase 5: Kustomisasi & Arsitektur CSS)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'directives-apply-utility-dan-plugin',
  title: 'Directives @layer, @apply, @utility (v4) & Plugin Resmi',
  chapter: 'Kustomisasi & Arsitektur CSS',
  duration: '18 menit',
  intro: [
    'Saat membangun sistem desain atau mengintegrasikan konten HTML yang berasal dari CMS / Markdown (di mana Anda tidak dapat menempelkan kelas Tailwind ke setiap tag <code>&lt;h2&gt;</code> atau <code>&lt;p&gt;</code>), Anda perlu menulis aturan CSS kustom yang tetap menyatu rapi dengan urutan cascade Tailwind.',
    'Tailwind CSS menyediakan mekanisme layer (<code>@layer base</code>, <code>@layer components</code>, <code>@layer utilities</code>) serta directive <code>@apply</code> untuk mengomposisikan utility class ke dalam aturan CSS. Di <b>Tailwind v4</b>, hadir pula directive baru yang jauh lebih kuat: <b><code>@utility</code></b> untuk membuat utility class kustom yang otomatis bekerja dengan seluruh variant seperti <code>hover:</code> dan <code>md:</code>.',
    'Selain itu, kita juga mempelajari dua plugin resmi paling populer: <b><code>@tailwindcss/typography</code></b> (kelas <code>prose</code> untuk menata konten artikel Markdown/CMS secara instan) dan <b><code>@tailwindcss/forms</code></b> (untuk mereset elemen form bawaan browser agar mudah di-style).'
  ],
  objectives: [
    'Memahami urutan cascade dan fungsi @layer base, @layer components, serta @layer utilities',
    'Menggunakan @apply secara bijak hanya untuk gaya dasar/global tanpa terjebak abstraksi berlebihan',
    'Membuat utility class kustom di Tailwind v4 menggunakan @utility agar otomatis mendukung variants (hover:, md:, dark:)',
    'Mengaktifkan plugin resmi @tailwindcss/typography (prose) dan @tailwindcss/forms di Tailwind v4 dan v3'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Urutan Cascade: <code>@layer base</code>, <code>components</code>, dan <code>utilities</code></h3><p>Mengapa aturan CSS kustom harus dibungkus ke dalam layer? Karena CSS memiliki aturan prioritas (<i>cascade</i>). Bila Anda menaruh kelas komponen di luar layer, ia bisa mengalahkan kelas utilitas Tailwind yang ingin menimpanya di HTML (misal <code>&lt;button class="btn bg-rose-600"&gt;</code> gagal menimpa warna tombol!). Dengan membungkusnya di layer yang tepat, utility class Tailwind selalu menang.</p><table><thead><tr><th>Directive</th><th>Peran &amp; Urutan Prioritas</th><th>Contoh Isi yang Tepat</th></tr></thead><tbody><tr><td><code>@layer base</code></td><td>Paling dasar (setelah Preflight)</td><td>Font default <code>body</code>, gaya dasar tag <code>h1</code>/<code>a</code> global</td></tr><tr><td><code>@layer components</code></td><td>Tengah (bisa ditimpa oleh utility class!)</td><td>Komponen kompleks atau kelas pihak ketiga seperti <code>.card</code></td></tr><tr><td><code>@utility</code> (v4) / <code>@layer utilities</code></td><td>Tertinggi — setara utility class asli</td><td>Utility khusus seperti <code>content-auto</code> atau <code>scrollbar-none</code></td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Penggunaan @layer base, @apply yang bijak, dan @utility di Tailwind v4',
      lang: 'css',
      output: false,
      code: `@import "tailwindcss";

/* 1. @layer base: mengatur gaya dasar tag HTML global */
@layer base {
  body {
    @apply bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100;
  }
  h1 {
    @apply text-3xl font-bold tracking-tight;
  }
}

/* 2. @layer components: boleh ditimpa utility seperti p-8 atau bg-emerald-600 di HTML */
@layer components {
  .btn-global {
    @apply inline-flex items-center justify-center rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700;
  }
}

/* 3. @utility (v4): otomatis mendukung hover:, md:, dark:, dll.! */
@utility scrollbar-none {
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}

@utility card-glass {
  @apply border border-white/30 bg-white/75 backdrop-blur-md;
}`,
      explain: [
        'Karena <code>.btn-global</code> berada di dalam <code>@layer components</code>, menulis <code>&lt;button class="btn-global bg-rose-600"&gt;</code> tetap berhasil mengubah tombol menjadi merah.',
        'Aturan yang dibuat memakai <code>@utility scrollbar-none</code> otomatis dikenali oleh Oxide Engine sebagai utility penuh sehingga Anda bisa menulis <code>md:scrollbar-none</code> di HTML.'
      ]
    },
    {
      type: 'example',
      title: 'Memasang Plugin @tailwindcss/typography (prose) & @tailwindcss/forms di v4',
      lang: 'css',
      output: false,
      code: `/* Di file CSS Tailwind v4 setelah npm install @tailwindcss/typography @tailwindcss/forms */
@import "tailwindcss";
@plugin "@tailwindcss/typography";
@plugin "@tailwindcss/forms";

/* Lalu di HTML untuk artikel Markdown/CMS:
<article class="prose prose-slate lg:prose-lg dark:prose-invert mx-auto">
  <h1>Judul Artikel dari Markdown</h1>
  <p>Paragraf, daftar, tabel, dan blockquote otomatis tertata rapi!</p>
</article>
*/`,
      explain: [
        'Di Tailwind v4, plugin dimuat langsung dari file CSS menggunakan directive <code>@plugin "...";</code> (di v3, plugin didaftarkan pada array <code>plugins: [require(...)]</code> di <code>tailwind.config.js</code>).',
        'Kelas <code>prose</code> dari <code>@tailwindcss/typography</code> adalah solusi terbaik untuk blog, dokumentasi, atau hasil konversi Markdown yang tidak punya kelas Tailwind pada tag-tag HTML-nya, lengkap dengan varian <code>dark:prose-invert</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Preview Plugin prose (Typography) vs Tanpa Prose & Cascade @layer',
      lang: 'html',
      hint: 'Aktifkan/matikan kelas prose dan prose-invert (mode gelap) untuk melihat bagaimana satu kelas menata seluruh artikel HTML mentah dari CMS.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
  .btn { border: 1px solid #cbd5e1; background: #fff; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; }
  .btn.on { background: #0284c7; color: #fff; border-color: #0284c7; }
  .wrap { border: 1px solid #cbd5e1; border-radius: 12px; padding: 20px; background: #ffffff; transition: all 0.2s; }
  .wrap.dark { background: #0f172a; color: #cbd5e1; border-color: #334155; }
  /* Simulasi kelas .prose dari @tailwindcss/typography */
  .prose { max-width: 65ch; line-height: 1.7; color: #334155; }
  .prose h1 { font-size: 1.75em; font-weight: 800; color: #0f172a; margin: 0 0 0.6em; letter-spacing: -0.025em; }
  .prose p { margin: 0.9em 0; }
  .prose blockquote { border-left: 4px solid #cbd5e1; padding-left: 1em; font-style: italic; color: #475569; margin: 1.1em 0; }
  .prose code { background: #f1f5f9; padding: 2px 5px; border-radius: 4px; font-size: 0.9em; color: #0f172a; }
  .prose ul { padding-left: 1.4em; list-style: disc; }
  .wrap.dark .prose { color: #cbd5e1; }
  .wrap.dark .prose h1 { color: #f8fafc; }
  .wrap.dark .prose blockquote { border-color: #475569; color: #94a3b8; }
  .wrap.dark .prose code { background: #1e293b; color: #38bdf8; }
  /* Reset mentah saat prose dimatikan (simulasi Preflight) */
  .raw h1, .raw p, .raw blockquote, .raw ul { margin: 0; padding: 0; font-size: inherit; font-weight: inherit; list-style: none; }
</style>
</head>
<body>
  <div class="bar">
    <button id="b-prose" class="btn on" onclick="togProse()">Kelas prose aktif</button>
    <button id="b-dark" class="btn" onclick="togDark()">dark:prose-invert</button>
  </div>
  <div id="wrap" class="wrap">
    <article id="art" class="prose">
      <h1>Judul Artikel dari Markdown / CMS</h1>
      <p>Tanpa plugin <code>@tailwindcss/typography</code>, Preflight Tailwind mereset ukuran <code>&lt;h1&gt;</code> dan margin paragraf agar seragam.</p>
      <blockquote>"Tambahkan satu kelas <code>prose</code> pada pembungkus artikel, maka tipografi konten langsung tertata."</blockquote>
      <ul>
        <li>Spasi antar paragraf proporsional</li>
        <li>Lebar baca otomatis dibatasi 65ch</li>
      </ul>
    </article>
  </div>
  <script>
    var hasProse = true, isDark = false;
    function togProse() {
      hasProse = !hasProse;
      document.getElementById('art').className = hasProse ? 'prose' : 'raw';
      document.getElementById('b-prose').classList.toggle('on', hasProse);
      document.getElementById('b-prose').textContent = hasProse ? 'Kelas prose aktif' : 'Tanpa prose (Preflight mentah)';
    }
    function togDark() {
      isDark = !isDark;
      document.getElementById('wrap').classList.toggle('dark', isDark);
      document.getElementById('b-dark').classList.toggle('on', isDark);
    }
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Hindari Abstraksi Berlebihan dengan @apply',
      text: '<p>Pembuat Tailwind CSS (Adam Wathan) sendiri menyarankan untuk sangat hemat memakai <code>@apply</code>. Jika Anda membuat <code>.card</code>, <code>.card-header</code>, <code>.card-body</code> dengan <code>@apply</code>, Anda kembali ke masalah CSS tradisional: file CSS membengkak, sulit mencari kelas mana dipakai di mana, dan kehilangan fleksibilitas. Gunakan <code>@apply</code> hanya untuk tag dasar (<code>@layer base</code>) atau komponen kecil yang tak bisa diubah menjadi komponen JS/Template; selebihnya buat komponen UI di React/Vue/Blade.</p>'
    },
    {
      type: 'warn',
      title: 'Utility di Luar @layer atau @utility Tidak Dapat Ditimpa di HTML',
      text: '<p>Jangan menulis kelas kustom biasa di luar <code>@layer</code> atau <code>@utility</code> lalu berharap utility Tailwind seperti <code>mt-8</code> atau <code>bg-red-500</code> akan menimpanya — aturan di luar layer memiliki prioritas CSS Cascade Layer yang lebih tinggi daripada layer utilities bawaan Tailwind.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['@layer base', 'Blok CSS untuk mengatur gaya bawaan tag HTML global (body, h1, a) setelah Preflight.'],
        ['@layer components', 'Blok CSS untuk kelas komponen global yang masih bisa ditimpa oleh utility class Tailwind di HTML.'],
        ['@apply', 'Directive untuk menyisipkan utility class Tailwind ke dalam deklarasi aturan CSS kustom.'],
        ['@utility', 'Directive Tailwind v4 untuk mendefinisikan utility class baru yang otomatis mendukung semua variants (hover:, md:).'],
        ['@plugin', 'Directive Tailwind v4 di file CSS untuk memuat plugin resmi atau pihak ketiga seperti typography dan forms.'],
        ['prose', 'Kelas utama dari plugin @tailwindcss/typography untuk menata otomatis konten HTML/Markdown dari CMS.'],
        ['@tailwindcss/forms', 'Plugin resmi yang menyetel ulang tampilan standar input, select, dan checkbox browser agar mudah di-style.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat file CSS Tailwind v4 yang mengatur font dan warna latar default <code>body</code> di dalam <code>@layer base</code>.</li><li>Buat satu custom utility <code>@utility text-shadow-sm</code> dan uji memakainya dengan variant <code>hover:text-shadow-sm</code> atau <code>md:text-shadow-sm</code>.</li><li>Aktifkan <code>@plugin "@tailwindcss/typography";</code> lalu bungkus contoh artikel HTML (h1, h2, p, blockquote, ul, code) dengan <code>class="prose prose-slate dark:prose-invert"</code>.</li><li><b>Checkpoint:</b> Anda memahami aturan cascade <code>@layer</code>, tahu kapan <code>@apply</code> tepat atau harus dihindari, mampu membuat utility v4 lewat <code>@utility</code>, serta menguasai plugin <code>typography</code> dan <code>forms</code>.</li></ol>'
    }
  ],
  recap: [
    'Gunakan <code>@layer base</code> untuk elemen global dan <code>@layer components</code> agar kelas komponen tetap dapat ditimpa utility class.',
    'Batasi penggunaan <code>@apply</code> hanya untuk gaya dasar/global; gunakan komponen framework untuk menghindari pengulangan kelas.',
    'Di Tailwind v4, <code>@utility</code> menciptakan utility kustom yang otomatis mendukung seluruh variant (<code>hover:</code>, <code>md:</code>, <code>dark:</code>).',
    '<code>@tailwindcss/typography</code> (<code>prose</code>) dan <code>@tailwindcss/forms</code> dimuat langsung lewat <code>@plugin</code> di v4.'
  ]
});
