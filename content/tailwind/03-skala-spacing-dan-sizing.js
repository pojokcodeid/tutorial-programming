/* ============================================================
   Pelajaran Tailwind CSS — 03: Skala Spacing, Margin, Padding & Sizing
   (Fase 2: Sistem Desain & Utility Inti)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'skala-spacing-dan-sizing',
  title: 'Skala Spacing, Margin, Padding & Sizing',
  chapter: 'Sistem Desain & Utility Inti',
  duration: '18 menit',
  intro: [
    'Salah satu rahasia mengapa desain antarmuka buatan Tailwind terlihat rapi dan proporsional adalah penggunaan <b>skala spasi numerik yang konsisten</b>. Alih-alih menebak jarak piksel secara acak (seperti <code>13px</code> atau <code>22px</code>), Tailwind mendasarkan ukurannya pada kelipatan <code>0.25rem</code> (setara <code>4px</code> pada ukuran font browser standar <code>16px</code>).',
    'Di Tailwind CSS v4, skala ini bahkan semakin fleksibel dengan <i>dynamic spacing</i>: setiap angka integer maupun pecahan seperti <code>p-4</code>, <code>mt-7</code>, atau <code>gap-13</code> langsung dihitung sebagai kelipatan variabel <code>--spacing</code> (<code>0.25rem</code>) tanpa harus mendaftarkan setiap angka secara kaku.',
    'Pada pelajaran ini kita membahas cara mengontrol ruang dalam (<i>padding</i>), ruang luar (<i>margin</i> &amp; nilai negatif), perbandingan penting antara <code>space-x-*</code> / <code>space-y-*</code> dengan <code>gap-*</code>, serta utilitas dimensi (<i>sizing</i>) seperti <code>w-*</code>, <code>h-*</code>, <code>size-*</code>, <code>min-w-*</code>, dan <code>max-w-*</code>.'
  ],
  objectives: [
    'Menghitung konversi skala numerik Tailwind (1 unit = 0.25rem = 4px) untuk padding, margin, gap, dan sizing',
    'Menggunakan utility padding (p-*, px-*, py-*, ps-*, pe-*) dan margin termasuk nilai negatif (-mt-*) serta mx-auto',
    'Membedakan kapan memakai gap-* (Flex/Grid) vs space-x-*/space-y-* beserta dampaknya pada pembungkusan baris',
    'Mengatur dimensi elemen memakai w-*, h-*, size-*, min-w-*, dan max-w-* (max-w-prose, max-w-7xl)'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Sistem Skala Numerik 0.25rem (4px) &amp; Arah Logis</h3><p>Rumus cepat membaca angka di Tailwind: <b>kalikan angka dengan 4 untuk mendapatkan piksel</b> (pada root <code>16px</code>), atau bagi 4 untuk mendapatkan <code>rem</code>. Contohnya: <code>1</code> = <code>4px</code>, <code>2</code> = <code>8px</code>, <code>4</code> = <code>16px</code>, <code>6</code> = <code>24px</code>, <code>8</code> = <code>32px</code>, <code>12</code> = <code>48px</code>.</p><table><thead><tr><th>Prefiks</th><th>Sisi yang Diatur</th><th>Contoh</th><th>CSS Setara</th></tr></thead><tbody><tr><td><code>p-*</code> / <code>m-*</code></td><td>Keempat sisi sekaligus</td><td><code>p-4</code></td><td><code>padding: 1rem;</code> (16px)</td></tr><tr><td><code>px-*</code> / <code>mx-*</code></td><td>Kiri dan kanan (horizontal)</td><td><code>px-6</code></td><td><code>padding-inline: 1.5rem;</code> (24px)</td></tr><tr><td><code>py-*</code> / <code>my-*</code></td><td>Atas dan bawah (vertikal)</td><td><code>py-3</code></td><td><code>padding-block: 0.75rem;</code> (12px)</td></tr><tr><td><code>pt/pr/pb/pl-*</code></td><td>Atas, kanan, bawah, kiri fisik</td><td><code>pt-8</code></td><td><code>padding-top: 2rem;</code> (32px)</td></tr><tr><td><code>ps-*</code> / <code>pe-*</code></td><td><i>Logical start / end</i> (mendukung RTL)</td><td><code>ps-4</code></td><td><code>padding-inline-start: 1rem;</code></td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Padding, margin negatif (-m-*), dan pemusatan kontainer (mx-auto)',
      lang: 'html',
      output: false,
      code: `<!-- Kontainer terpusat dengan batas lebar maksimal -->
<div class="mx-auto max-w-3xl px-4 py-8">
  <div class="rounded-xl bg-sky-600 p-6 text-white">
    <h2 class="text-lg font-bold">Banner Promo</h2>
    <p class="mt-1 text-sm">Konten kartu di bawah akan menimpa sedikit ke atas.</p>
  </div>

  <!-- Margin negatif (-mt-4) menarik kartu naik 16px menutupi tepi banner -->
  <div class="mx-4 -mt-4 rounded-xl bg-white p-6 shadow-md">
    <p class="text-slate-700">Kartu overlap dengan margin negatif -mt-4.</p>
  </div>
</div>`,
      explain: [
        '<code>mx-auto</code> menyetel <code>margin-inline: auto</code> agar blok dengan lebar terbatas (seperti <code>max-w-3xl</code>) berada persis di tengah horizontal.',
        'Tanda minus di depan kelas (<code>-mt-4</code>, <code>-mx-2</code>) menghasilkan nilai negatif (<code>margin-top: -1rem</code>), sangat berguna untuk efek kartu tumpang-tindih (<i>overlapping card</i>).'
      ]
    },
    {
      type: 'text',
      html: `<h3><code>space-x-*</code> / <code>space-y-*</code> vs <code>gap-*</code></h3><p>Keduanya sama-sama memberi jarak antar-anak elemen, namun cara kerja CSS di baliknya sangat berbeda:</p><ul><li><b><code>gap-*</code></b> bekerja pada kontainer <code>flex</code> atau <code>grid</code>. Ia hanya menyisipkan celah di antara item dan otomatis menyesuaikan ketika item turun ke baris baru (<code>flex-wrap</code>).</li><li><b><code>space-x-*</code> / <code>space-y-*</code></b> bekerja dengan menyuntikkan <code>margin-left</code> atau <code>margin-top</code> pada semua elemen anak kecuali anak pertama (memakai selektor <code>&gt; :not(:first-child)</code>).</li></ul><p>Jika elemen Anda bisa membungkus baris (wrap) atau memakai Grid/Flexbox, <b>selalu pilih <code>gap-*</code></b> karena tidak meninggalkan margin samping yang aneh di baris kedua.</p>`
    },
    {
      type: 'example',
      title: 'Sizing lengkap: w-*, h-*, size-*, min-w-*, dan max-w-*',
      lang: 'html',
      output: false,
      code: `<article class="mx-auto max-w-prose p-6">
  <!-- size-12 = w-12 + h-12 (48px x 48px) untuk avatar / ikon persegi -->
  <div class="flex items-center gap-4">
    <div class="size-12 shrink-0 rounded-full bg-indigo-600"></div>
    <div class="min-w-0 flex-1">
      <h3 class="truncate font-semibold text-slate-900">Judul Panjang Sekali Agar Truncate Bekerja</h3>
      <p class="text-sm text-slate-500">min-w-0 mencegah flex item meluber keluar.</p>
    </div>
  </div>

  <!-- Lebar pecahan (w-1/2, w-full) dan tinggi viewport modern (min-h-dvh) -->
  <div class="mt-6 flex gap-3">
    <div class="w-1/3 rounded bg-slate-200 p-3 text-center">1/3 Lebar</div>
    <div class="w-2/3 rounded bg-slate-300 p-3 text-center">2/3 Lebar</div>
  </div>
</article>`,
      explain: [
        '<code>size-12</code> adalah singkatan modern yang mengatur <code>width: 3rem</code> dan <code>height: 3rem</code> sekaligus — jauh lebih ringkas daripada menulis <code>w-12 h-12</code>.',
        '<code>max-w-prose</code> membatasi lebar paragraf pada <code>65ch</code> (~65 karakter per baris), standar tipografi paling nyaman dibaca.',
        '<code>min-w-0</code> sangat krusial di dalam flex item agar teks dengan <code>truncate</code> tidak memaksa kontainer melebar.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Eksperimen Skala Spacing (p-*, gap-*, size-*)',
      lang: 'html',
      hint: 'Geser nilai padding, gap, dan size avatar untuk melihat hasil piksel/rem secara langsung dan perbedaan space-x vs gap.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .ctrl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; background: #fff; padding: 12px; border: 1px solid #e2e8f0; border-radius: 10px; margin-bottom: 12px; }
  label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
  input[type="range"] { width: 100%; }
  .stage { background: #e0f2fe; border: 1px dashed #0284c7; border-radius: 10px; display: inline-block; max-width: 100%; }
  .box-inner { background: #fff; border-radius: 8px; display: flex; flex-wrap: wrap; align-items: center; box-shadow: 0 2px 6px rgba(15,23,42,0.08); }
  .avatar { border-radius: 9999px; background: linear-gradient(135deg, #0284c7, #6366f1); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; }
  .pill { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 6px 10px; border-radius: 6px; font-weight: 600; }
  .summary { margin-top: 10px; background: #0f172a; color: #7dd3fc; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 12px; }
</style>
</head>
<body>
  <div class="ctrl">
    <div>
      <label>Padding luar: <b id="p-lbl">p-4</b></label>
      <input id="p-in" type="range" min="0" max="12" step="2" value="4">
    </div>
    <div>
      <label>Jarak antar-item: <b id="g-lbl">gap-4</b></label>
      <input id="g-in" type="range" min="0" max="10" step="2" value="4">
    </div>
    <div>
      <label>Ukuran ikon: <b id="s-lbl">size-10</b></label>
      <input id="s-in" type="range" min="6" max="16" step="2" value="10">
    </div>
  </div>
  <div id="wrap" class="stage">
    <div id="inner" class="box-inner">
      <div id="av" class="avatar">TW</div>
      <div class="pill">Item 1</div>
      <div class="pill">Item 2</div>
      <div class="pill">Item 3</div>
    </div>
  </div>
  <div class="summary" id="out"></div>
  <script>
    var pIn = document.getElementById('p-in');
    var gIn = document.getElementById('g-in');
    var sIn = document.getElementById('s-in');
    function update() {
      var pv = Number(pIn.value), gv = Number(gIn.value), sv = Number(sIn.value);
      document.getElementById('wrap').style.padding = (pv * 4) + 'px';
      document.getElementById('inner').style.padding = (pv * 2) + 'px';
      document.getElementById('inner').style.gap = (gv * 4) + 'px';
      var av = document.getElementById('av');
      av.style.width = (sv * 4) + 'px';
      av.style.height = (sv * 4) + 'px';
      document.getElementById('p-lbl').textContent = 'p-' + pv + ' (' + (pv * 4) + 'px / ' + (pv * 0.25) + 'rem)';
      document.getElementById('g-lbl').textContent = 'gap-' + gv + ' (' + (gv * 4) + 'px)';
      document.getElementById('s-lbl').textContent = 'size-' + sv + ' (' + (sv * 4) + 'px)';
      document.getElementById('out').textContent = '<div class="flex flex-wrap items-center p-' + pv + ' gap-' + gv + '"><div class="size-' + sv + '">...</div></div>';
    }
    pIn.oninput = gIn.oninput = sIn.oninput = update;
    update();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan ps-* dan pe-* untuk Dukungan Multi-Bahasa (LTR & RTL)',
      text: '<p>Menggunakan <code>ps-4</code> (<i>padding-start</i>) dan <code>me-2</code> (<i>margin-end</i>) alih-alih <code>pl-4</code> dan <code>mr-2</code> membuat tata letak otomatis menyesuaikan bila situs Anda suatu hari mendukung bahasa Arab atau Ibrani (<i>Right-to-Left</i>).</p>'
    },
    {
      type: 'warn',
      title: 'Hati-hati Memakai h-screen pada Browser Mobile',
      text: '<p><code>h-screen</code> bernilai <code>100vh</code>, yang di browser ponsel sering terpotong oleh bilah alamat (address bar) yang naik-turun. Gunakan unit modern <code>min-h-dvh</code> (<i>Dynamic Viewport Height</i>) untuk tinggi halaman penuh yang akurat di perangkat seluler.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Spacing Scale', 'Sistem satuan ukuran berbasis kelipatan 0.25rem (4px) yang dipakai untuk padding, margin, gap, dan dimensi.'],
        ['mx-auto', 'Utility untuk mengatur margin-inline: auto agar elemen blok berada di tengah kontainer.'],
        ['Negative Margin', 'Margin bernilai negatif (ditulis dengan awalan tanda minus, misal -mt-4) untuk menarik elemen saling tumpang-tindih.'],
        ['gap-*', 'Utility Flexbox/Grid untuk memberi jarak antar-item tanpa menambahkan margin luar di tepi baris.'],
        ['space-y-*', 'Utility yang memberi margin-top pada elemen anak setelah elemen pertama; rentan bermasalah jika baris membungkus.'],
        ['size-*', 'Shorthand modern Tailwind untuk mengatur width dan height sekaligus dalam satu kelas (misal size-10).'],
        ['max-w-prose', 'Batas lebar maksimum 65ch yang dioptimalkan untuk kenyamanan membaca paragraf teks panjang.'],
        ['dvh', 'Dynamic Viewport Height (min-h-dvh) yang memperhitungkan tinggi bar browser di perangkat mobile.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat sebuah kartu profil dengan kontainer <code>max-w-md mx-auto p-6</code>, avatar bulat <code>size-16</code> di sebelah kiri, dan jarak antar elemen <code>gap-4</code>.</li><li>Tambahkan banner berwarna di atas kartu, lalu gunakan margin negatif <code>-mt-8</code> pada avatar agar posisinya menumpuk separuh di atas banner.</li><li>Bandingkan daftar tag horizontal berisi 8 chip menggunakan <code>flex flex-wrap gap-2</code> melawan <code>space-x-2</code> agar terlihat mengapa <code>gap-2</code> jauh lebih rapi saat baris patah.</li><li><b>Checkpoint:</b> Anda hafal konversi skala <code>0.25rem</code> (<code>4px</code>) per unit, bisa memakai arah logis <code>ps-/pe-</code>, memilih <code>gap-*</code> dibanding <code>space-*</code> pada flex/grid, dan memakai <code>size-*</code> serta <code>max-w-*</code>.</li></ol>'
    }
  ],
  recap: [
    'Satu unit skala Tailwind setara <code>0.25rem</code> (<code>4px</code>); kalikan angka kelas dengan 4 untuk memperkirakan ukuran pikselnya.',
    'Gunakan <code>ps-*</code>/<code>pe-*</code> dan <code>ms-*</code>/<code>me-*</code> untuk spasi logis, serta awalan <code>-</code> (misal <code>-mt-4</code>) untuk margin negatif.',
    'Utamakan <code>gap-*</code> di dalam <code>flex</code> atau <code>grid</code>; gunakan <code>space-y-*</code> hanya untuk tumpukan vertikal sederhana.',
    '<code>size-*</code> menyatukan lebar dan tinggi, sedangkan <code>max-w-prose</code> dan <code>min-h-dvh</code> menjaga keterbacaan dan tampilan mobile.'
  ]
});
