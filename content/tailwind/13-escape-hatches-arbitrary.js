/* ============================================================
   Pelajaran Tailwind CSS — 13: Escape Hatches: Arbitrary Values, Properties & Variants
   (Fase 5: Kustomisasi & Arsitektur CSS)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'escape-hatches-arbitrary',
  title: 'Escape Hatches: Arbitrary Values, Properties & Variants',
  chapter: 'Kustomisasi & Arsitektur CSS',
  duration: '17 menit',
  intro: [
    'Walaupun sistem skala bawaan Tailwind mencakup hampir 95% kebutuhan desain sehari-hari, ada kalanya Anda berhadapan dengan desain spesifik hingga piksel terakhir (<i>pixel-perfect</i>), properti CSS baru yang belum punya utility class khusus, atau keharusan menata elemen anak dari luar tanpa bisa menyunting HTML di dalamnya.',
    'Untuk situasi seperti itu, Tailwind menyediakan mekanisme <b>Escape Hatches</b> menggunakan tanda kurung siku <code>[...]</code>. Anda bisa menyisipkan nilai acak (<b>Arbitrary Values</b>) seperti <code>w-[342px]</code>, menulis deklarasi properti CSS mentah (<b>Arbitrary Properties</b>) seperti <code>[writing-mode:vertical-rl]</code>, maupun membuat selektor kompleks langsung di HTML (<b>Arbitrary Variants</b>) seperti <code>[&amp;&gt;p]:mt-4</code>.',
    'Di pelajaran ini kita mempelajari aturan sintaks kurung siku (termasuk cara menulis spasi sebagai garis bawah <code>_</code>), kapan <i>escape hatches</i> tepat digunakan vs memindahkannya ke <code>@theme</code>, serta contoh nyata untuk <i>arbitrary values</i>, <i>properties</i>, dan <i>variants</i>.'
  ],
  objectives: [
    'Menyisipkan nilai spesifik di luar skala bawaan menggunakan Arbitrary Values (w-[342px], top-[117px], bg-[#1e293b])',
    'Menulis properti CSS yang belum memiliki utility bawaan memakai Arbitrary Properties ([mask-type:luminance], [writing-mode:vertical-rl])',
    'Menargetkan elemen anak atau selektor kompleks langsung dari HTML dengan Arbitrary Variants ([&>p]:mt-4, [&_svg]:size-5)',
    'Memahami aturan penggantian spasi dengan underscore (_) dan kapan sebaiknya mempromosikan nilai berulang ke @theme'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Tiga Jenis Escape Hatch di Tailwind CSS</h3><p>Engine JIT / Oxide menafsirkan tanda kurung siku <code>[...]</code> saat kompilasi dan langsung mencetak aturan CSS yang sesuai secara <i>on-demand</i>. Anda bahkan dapat menggabungkannya dengan variant lain seperti <code>md:w-[342px]</code> atau <code>hover:[&amp;_svg]:text-sky-500</code>.</p><table><thead><tr><th>Jenis Escape Hatch</th><th>Contoh Kelas</th><th>CSS yang Dihasilkan Engine</th></tr></thead><tbody><tr><td><b>Arbitrary Value</b></td><td><code>w-[342px]</code>, <code>top-[117px]</code>, <code>bg-[#1e293b]</code></td><td><code>width: 342px;</code>, <code>top: 117px;</code>, <code>background-color: #1e293b;</code></td></tr><tr><td><b>Arbitrary Property</b></td><td><code>[writing-mode:vertical-rl]</code>, <code>[mask-type:luminance]</code></td><td><code>writing-mode: vertical-rl;</code>, <code>mask-type: luminance;</code></td></tr><tr><td><b>Arbitrary Variant</b></td><td><code>[&amp;&gt;p]:mt-4</code>, <code>[&amp;_svg]:size-5</code></td><td><code>.el &gt; p { margin-top: 1rem; }</code>, <code>.el svg { width: 1.25rem; height: 1.25rem; }</code></td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Arbitrary Values & Properties: grid kompleks, warna hex spesifik, dan teks vertikal',
      lang: 'html',
      output: false,
      code: `<!-- Arbitrary Values: ukuran tepat, posisi spesifik, dan warna hex khusus -->
<div class="relative w-[342px] rounded-xl bg-[#1e293b] p-5 text-white">
  <span class="absolute top-[14px] right-[14px] rounded bg-sky-500/20 px-2 py-0.5 text-[11px] text-sky-300">
    342px
  </span>

  <!-- Catatan spasi: gunakan underscore (_) di dalam kurung siku untuk grid-cols -->
  <div class="mt-4 grid grid-cols-[64px_1fr_auto] items-center gap-3">
    <div class="h-12 rounded bg-sky-500"></div>
    <div class="text-sm">Kolom fleksibel (1fr)</div>
    <span class="text-xs text-slate-400">auto</span>
  </div>
</div>

<!-- Arbitrary Properties: menulis properti CSS langsung -->
<div class="mt-4 flex items-center gap-4">
  <span class="rounded bg-amber-100 px-1.5 py-3 text-xs font-bold text-amber-800 [writing-mode:vertical-rl]">
    LABEL VERTIKAL
  </span>
  <svg class="size-10 [mask-type:luminance]" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill="#0284c7" />
  </svg>
</div>`,
      explain: [
        'Karena nama kelas HTML dipisahkan oleh spasi, spasi di dalam kurung siku (seperti <code>64px 1fr auto</code>) <b>wajib ditulis dengan underscore</b>: <code>grid-cols-[64px_1fr_auto]</code>. Tailwind otomatis mengonversi <code>_</code> kembali menjadi spasi di CSS.',
        '<code>[writing-mode:vertical-rl]</code> dan <code>[mask-type:luminance]</code> menuliskan properti CSS penuh secara langsung saat Tailwind belum menyediakan nama kelas pendeknya.'
      ]
    },
    {
      type: 'example',
      title: 'Arbitrary Variants: menata anak langsung (&>p) dan turunan SVG (&_svg)',
      lang: 'html',
      output: false,
      code: `<!-- [&>p]:mt-4 memberi jarak atas hanya pada elemen <p> anak langsung dari artikel -->
<article class="rounded-xl border border-slate-200 bg-white p-6 [&>p]:mt-4 [&>p:first-of-type]:mt-0">
  <p class="text-slate-700">Paragraf pertama tidak punya margin atas.</p>
  <p class="text-slate-700">Paragraf kedua otomatis mendapat mt-4 dari induknya.</p>
  <p class="text-slate-700">Paragraf ketiga juga otomatis mendapat mt-4.</p>
</article>

<!-- [&_svg]:size-5 mengatur ukuran semua ikon SVG di dalam tombol tanpa mengedit tiap ikon -->
<button class="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white [&_svg]:size-5 hover:[&_svg]:text-sky-400">
  <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>
  <span>Sinkronkan Data</span>
</button>`,
      explain: [
        'Karakter <code>&amp;</code> mewakili elemen yang sedang memakai kelas tersebut. Tanda <code>&gt;</code> menargetkan anak langsung (<i>direct child</i>), sedangkan underscore <code>_</code> mewakili spasi (<i>descendant combinator</i>) seperti <code>.btn svg</code>.',
        'Arbitrary variants sangat membantu ketika Anda merender konten HTML dari CMS atau memakai komponen ikon pihak ketiga di mana Anda tidak ingin mengulang kelas yang sama pada setiap tag anak.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Arbitrary Values, Writing-Mode & Arbitrary Variants',
      lang: 'html',
      hint: 'Ubah lebar piksel kustom, orientasi writing-mode, dan aturan spacing anak (&>p) untuk melihat cara kerja Escape Hatches secara langsung.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .ctrl { display: flex; flex-wrap: wrap; gap: 10px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 12px; margin-bottom: 12px; align-items: center; }
  label { font-size: 12px; font-weight: 700; }
  select, input[type="range"] { padding: 4px 6px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  .box { background: #1e293b; color: #f8fafc; border-radius: 12px; padding: 16px; display: flex; gap: 12px; align-items: flex-start; transition: width 0.1s; }
  .tag { background: #fde68a; color: #78350f; padding: 8px 5px; border-radius: 6px; font-weight: 800; font-size: 11px; flex-shrink: 0; }
  .art p { margin: 0; font-size: 12.5px; color: #cbd5e1; line-height: 1.5; }
  .out { margin-top: 10px; background: #0f172a; color: #7dd3fc; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 11.5px; }
</style>
</head>
<body>
  <div class="ctrl">
    <label>w-[<span id="wl">342</span>px]:
      <input id="wi" type="range" min="240" max="540" value="342">
    </label>
    <label>writing-mode:
      <select id="wm">
        <option value="vertical-rl">[writing-mode:vertical-rl]</option>
        <option value="horizontal-tb">[writing-mode:horizontal-tb]</option>
      </select>
    </label>
    <label>[&amp;&gt;p]:mt-*:
      <select id="pm">
        <option value="8">[&amp;&gt;p]:mt-2 (8px)</option>
        <option value="16" selected>[&amp;&gt;p]:mt-4 (16px)</option>
        <option value="24">[&amp;&gt;p]:mt-6 (24px)</option>
      </select>
    </label>
  </div>
  <div id="box" class="box" style="width:342px;">
    <div id="tag" class="tag" style="writing-mode:vertical-rl;">V4 PRO</div>
    <div id="art" class="art">
      <p style="font-weight:700;color:#fff;">Kartu bg-[#1e293b]</p>
      <p id="p2">Paragraf ke-2 terkena [&amp;&gt;p]:mt-*</p>
      <p id="p3">Paragraf ke-3 ikut terjarak konsisten.</p>
    </div>
  </div>
  <div class="out" id="out"></div>
  <script>
    var wi = document.getElementById('wi'), wm = document.getElementById('wm'), pm = document.getElementById('pm');
    function update() {
      var w = wi.value, m = wm.value, g = pm.value;
      document.getElementById('wl').textContent = w;
      document.getElementById('box').style.width = w + 'px';
      document.getElementById('tag').style.writingMode = m;
      document.getElementById('p2').style.marginTop = g + 'px';
      document.getElementById('p3').style.marginTop = g + 'px';
      var mtName = g === '8' ? 'mt-2' : g === '16' ? 'mt-4' : 'mt-6';
      document.getElementById('out').textContent = 'class="w-[' + w + 'px] bg-[#1e293b]" | Tag: "[' + 'writing-mode:' + m + ']" | Artikel: "[&>p]:' + mtName + '"';
    }
    wi.oninput = wm.onchange = pm.onchange = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Di Tailwind v4, Nilai Angka Spacing Boleh Langsung Tanpa Kurung Siku',
      text: '<p>Di Tailwind v3, jika butuh lebar 17 unit (<code>4.25rem</code> / <code>68px</code>), Anda harus menulis <code>w-[68px]</code>. Di Tailwind v4, sistem dynamic spacing mengizinkan Anda langsung menulis <code>w-17</code> atau <code>mt-13</code> secara native! Simpan kurung siku hanya untuk nilai non-skala seperti <code>w-[342px]</code> atau <code>grid-cols-[200px_1fr]</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Menyalahgunakan Arbitrary Values untuk Semua Elemen',
      text: '<p>Jika Anda mendapati diri menulis warna hex yang sama <code>bg-[#1e293b]</code> atau lebar yang sama <code>w-[342px]</code> di puluhan file berbeda, itu tanda token tersebut seharusnya masuk ke <code>@theme</code> (misalnya <code>--color-midnight: #1e293b;</code>). Terlalu sering memakai angka acak menghancurkan konsistensi sistem desain.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Escape Hatch', 'Sintaks kurung siku [...] di Tailwind untuk menyisipkan nilai, properti, atau selektor kustom di luar daftar standar.'],
        ['Arbitrary Value', 'Nilai spesifik di dalam kurung siku yang dipasangkan dengan prefiks utility, contohnya w-[342px] atau bg-[#1e293b].'],
        ['Arbitrary Property', 'Deklarasi properti:nilai CSS lengkap di dalam kurung siku, misalnya [writing-mode:vertical-rl].'],
        ['Arbitrary Variant', 'Selektor CSS kustom berbentuk variant sebelum titik dua, seperti [&>p]:mt-4 atau [&_svg]:size-5.'],
        ['Underscore (_)', 'Karakter pengganti spasi di dalam tanda kurung siku agar nama kelas tetap dianggap satu token oleh parser HTML.'],
        ['Dynamic Spacing (v4)', 'Kemampuan Tailwind v4 menerima angka kelipatan apa pun (misal p-13, w-17) tanpa arbitrary value.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat layout panel admin dengan sidebar tetap selebar <code>260px</code> dan area konten fleksibel memakai <code>grid-cols-[260px_1fr]</code>.</li><li>Buat label vertikal di tepi kartu memakai <code>[writing-mode:vertical-rl]</code> dan beri latar warna khusus <code>bg-[#1e293b]</code>.</li><li>Pada sebuah kontainer <code>&lt;ul&gt;</code> yang berisi ikon <code>&lt;svg&gt;</code> di tiap barisnya, atur ukuran semua ikon sekaligus dari kontainer menggunakan <code>[&amp;_svg]:size-5 [&amp;_svg]:text-sky-600</code>.</li><li><b>Checkpoint:</b> Anda memahami aturan penggunaan <i>Arbitrary Values</i>, <i>Arbitrary Properties</i>, <i>Arbitrary Variants</i>, aturan underscore pengganti spasi, dan batas pemakaiannya agar sistem desain tetap bersih.</li></ol>'
    }
  ],
  recap: [
    '<b>Arbitrary Values</b> (<code>w-[342px]</code>, <code>bg-[#1e293b]</code>) menyisipkan nilai sekali pakai di luar skala bawaan.',
    '<b>Arbitrary Properties</b> (<code>[writing-mode:vertical-rl]</code>) menulis properti CSS secara langsung.',
    '<b>Arbitrary Variants</b> (<code>[&amp;&gt;p]:mt-4</code>, <code>[&amp;_svg]:size-5</code>) menargetkan elemen anak atau turunan dari kontainer luar.',
    'Ganti spasi di dalam <code>[...]</code> dengan underscore (<code>_</code>), dan promosikan nilai yang sering berulang ke blok <code>@theme</code>.'
  ]
});
