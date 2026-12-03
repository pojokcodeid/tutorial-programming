/* ============================================================
   Pelajaran Tailwind CSS — 05: Efek Visual: Border, Ring, Shadow, Blur & Gradien
   (Fase 2: Sistem Desain & Utility Inti)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'efek-visual-border-shadow-gradien',
  title: 'Efek Visual: Border, Ring, Shadow, Blur & Gradien',
  chapter: 'Sistem Desain & Utility Inti',
  duration: '17 menit',
  intro: [
    'Setelah spasi, warna, dan tipografi tertata, sentuhan visual seperti garis tepi, elevasi bayangan, cincin fokus (<i>focus ring</i>), efek kaca buram (<i>glassmorphism</i>), dan gradasi warna membuat komponen terasa hidup serta membedakan elemen interaktif dari elemen statis.',
    'Tailwind CSS memisahkan antara <code>border-*</code> (yang memakan ruang kotak) dan <code>ring-*</code> (yang digambar memakai <code>box-shadow</code> tanpa menggeser tata letak — sangat penting untuk aksesibilitas fokus keyboard). Di samping itu, Tailwind v4 menyempurnakan sintaks gradien menjadi <code>bg-linear-to-r</code> (menggantikan <code>bg-gradient-to-r</code> di v3) serta mendukung interpolasi warna yang lebih halus.',
    'Di pelajaran ini kita mempelajari seluruh utilitas efek visual: <code>border-*</code>, <code>rounded-*</code>, <code>shadow-*</code>, <code>ring-*</code>, <code>backdrop-blur-*</code>, serta gradien dengan <code>from-*</code>, <code>via-*</code>, dan <code>to-*</code>.'
  ],
  objectives: [
    'Mengatur garis tepi dan lengkungan sudut dengan border-*, divide-*, dan rounded-*',
    'Membedakan border-* dengan ring-* serta menerapkan focus:ring-* untuk aksesibilitas keyboard',
    'Membangun kedalaman visual menggunakan shadow-* dan efek kaca dengan backdrop-blur-*',
    'Membuat gradien warna menggunakan bg-linear-to-r (v4) / bg-gradient-to-r (v3) beserta from-*, via-*, dan to-*'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Border vs Ring, Shadow, dan Backdrop Blur</h3><p>Sering muncul pertanyaan: kapan memakai <code>border</code> dan kapan memakai <code>ring</code>? <code>border-2</code> menambah ukuran kotak sebesar 2px di setiap sisi kecuali <code>box-sizing: border-box</code> menyerapnya ke dalam padding, dan perubahan ketebalan border saat <code>hover</code> atau <code>focus</code> bisa membuat konten bergeser 1px. Sebaliknya, <code>ring-2</code> memakai <code>box-shadow</code> sehingga <b>tidak pernah menggeser tata letak</b> dan bisa dikombinasikan dengan <code>ring-offset-2</code> untuk memberi jarak antara elemen dan cincin fokus.</p><table><thead><tr><th>Kategori</th><th>Kelas Utama</th><th>Kegunaan Praktis</th></tr></thead><tbody><tr><td><b>Border &amp; Radius</b></td><td><code>border</code>, <code>border-slate-200</code>, <code>rounded-xl</code>, <code>divide-y</code></td><td>Bingkai kartu, pemisah baris daftar, tombol kapsul (<code>rounded-full</code>)</td></tr><tr><td><b>Ring Fokus</b></td><td><code>ring-2</code>, <code>ring-sky-500/50</code>, <code>ring-offset-2</code></td><td>Indikator fokus keyboard yang tegas dan aksesibel</td></tr><tr><td><b>Bayangan (Shadow)</b></td><td><code>shadow-xs</code>, <code>shadow-sm</code>, <code>shadow-md</code>, <code>shadow-xl</code>, <code>shadow-sky-500/25</code></td><td>Menunjukkan tingkat elevasi kartu, dropdown, dan modal</td></tr><tr><td><b>Efek Kaca (Blur)</b></td><td><code>bg-white/75</code> + <code>backdrop-blur-md</code></td><td>Navbar sticky atau modal transparan di atas gambar/konten</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Kombinasi shadow-*, ring-* fokus, dan efek glassmorphism backdrop-blur',
      lang: 'html',
      output: false,
      code: `<!-- Navbar sticky dengan efek kaca buram (glassmorphism) -->
<nav class="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 px-6 py-3 backdrop-blur-md">
  <div class="flex items-center justify-between">
    <span class="font-bold text-slate-900">BrandUI</span>
    <!-- Tombol dengan colored shadow dan ring fokus keyboard -->
    <button class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
      Mulai Gratis
    </button>
  </div>
</nav>

<!-- Daftar item dengan garis pemisah otomatis lewat divide-y -->
<ul class="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-sm">
  <li class="p-4 text-sm text-slate-700">Item Pertama</li>
  <li class="p-4 text-sm text-slate-700">Item Kedua (terpisah garis tanpa border ganda)</li>
</ul>`,
      explain: [
        '<code>backdrop-blur-md</code> harus dipasangkan dengan latar semi-transparan seperti <code>bg-white/80</code>; jika latarnya solid (<code>bg-white</code>), efek blur di belakangnya tidak akan terlihat.',
        '<code>shadow-indigo-500/30</code> memberi warna pada bayangan tombol sehingga tampak lebih menyatu daripada bayangan abu-abu standar.',
        '<code>divide-y divide-slate-200</code> menyisipkan garis pembatas tipis hanya di antara elemen anak, mencegah garis ganda di bagian atas atau bawah daftar.'
      ]
    },
    {
      type: 'example',
      title: 'Gradien di Tailwind v4 (bg-linear-to-r) vs v3 (bg-gradient-to-r)',
      lang: 'html',
      output: false,
      code: `<!-- Tailwind v4: gunakan bg-linear-to-* (atau sudut angka seperti bg-linear-45) -->
<div class="rounded-2xl bg-linear-to-r from-sky-500 via-indigo-500 to-purple-600 p-8 text-white shadow-xl">
  <h2 class="text-2xl font-bold">Gradien Tiga Warna (v4)</h2>
  <p class="mt-2 text-sky-100">Memakai bg-linear-to-r from-sky-500 via-indigo-500 to-purple-600.</p>
</div>

<!-- Gradien pada Teks (Gradient Text) -->
<h1 class="mt-6 bg-linear-to-r from-emerald-500 to-teal-600 bg-clip-text text-4xl font-extrabold text-transparent">
  Teks Bergradien Modern
</h1>

<!-- Catatan v3 (proyek lama): ganti bg-linear-to-r menjadi bg-gradient-to-r -->`,
      explain: [
        'Tailwind v4 mengganti <code>bg-gradient-to-*</code> menjadi <code>bg-linear-to-*</code> agar selaras dengan standar CSS <code>linear-gradient()</code> dan memberi ruang bagi <code>bg-radial</code> serta <code>bg-conic</code>.',
        'Untuk membuat teks bergradien, gabungkan tiga kelas: arah &amp; warna gradien (<code>bg-linear-to-r from-* to-*</code>), pemotongan latar ke bentuk huruf (<code>bg-clip-text</code>), dan warna teks transparan (<code>text-transparent</code>).'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Eksplorasi Shadow, Ring, Blur & Gradien',
      lang: 'html',
      hint: 'Uji perbedaan tampilan kartu saat mengubah elevasi shadow, focus ring, efek backdrop-blur di atas pola latar, dan gradien tombol.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .btn-t { border: 1px solid #cbd5e1; background: #fff; padding: 6px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; }
  .btn-t.on { background: #4f46e5; color: #fff; border-color: #4f46e5; }
  .backdrop-scene { position: relative; padding: 28px; border-radius: 12px; background: linear-gradient(120deg, #0ea5e9, #6366f1, #ec4899); overflow: hidden; }
  .dots { position: absolute; inset: 0; background-image: radial-gradient(rgba(255,255,255,0.35) 2px, transparent 2px); background-size: 18px 18px; }
  .glass-card { position: relative; max-width: 440px; margin: 0 auto; border-radius: 14px; padding: 20px; transition: all 0.2s ease; border: 1px solid rgba(255,255,255,0.45); }
  .cta { margin-top: 12px; border: 0; padding: 9px 16px; border-radius: 8px; color: #fff; font-weight: 700; cursor: pointer; }
  .out { margin-top: 10px; background: #0f172a; color: #bae6fd; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 11.5px; }
</style>
</head>
<body>
  <div class="bar">
    <button class="btn-t on" id="b-blur" onclick="tog('blur')">backdrop-blur-md</button>
    <button class="btn-t on" id="b-sh" onclick="tog('shadow')">shadow-xl</button>
    <button class="btn-t" id="b-ring" onclick="tog('ring')">ring-4 ring-white/50</button>
    <button class="btn-t on" id="b-grad" onclick="tog('grad')">Tombol Gradien</button>
  </div>
  <div class="backdrop-scene">
    <div class="dots"></div>
    <div id="gcard" class="glass-card">
      <div style="font-weight:800;font-size:16px;">Kartu Efek Visual</div>
      <p style="margin:6px 0 0;line-height:1.5;">Lihat bagaimana <code>bg-white/80</code> + <code>backdrop-blur-md</code> memburamkan titik-titik latar belakang secara halus.</p>
      <button id="gbtn" class="cta">Tombol Aksi</button>
    </div>
  </div>
  <div class="out" id="cls-out"></div>
  <script>
    var st = { blur: true, shadow: true, ring: false, grad: true };
    function tog(k) {
      st[k] = !st[k];
      document.getElementById('b-' + (k === 'shadow' ? 'sh' : k)).classList.toggle('on', st[k]);
      render();
    }
    function render() {
      var c = document.getElementById('gcard');
      c.style.background = st.blur ? 'rgba(255,255,255,0.78)' : '#ffffff';
      c.style.backdropFilter = st.blur ? 'blur(12px)' : 'none';
      c.style.boxShadow = st.ring && st.shadow
        ? '0 0 0 4px rgba(255,255,255,0.55), 0 20px 25px -5px rgba(15,23,42,0.25)'
        : st.ring ? '0 0 0 4px rgba(255,255,255,0.55)'
        : st.shadow ? '0 20px 25px -5px rgba(15,23,42,0.25)' : 'none';
      var b = document.getElementById('gbtn');
      b.style.background = st.grad ? 'linear-gradient(to right, #0ea5e9, #6366f1, #9333ea)' : '#0284c7';
      var list = ['rounded-2xl', 'border', 'border-white/40'];
      if (st.blur) list.push('bg-white/80', 'backdrop-blur-md'); else list.push('bg-white');
      if (st.shadow) list.push('shadow-xl');
      if (st.ring) list.push('ring-4', 'ring-white/50');
      document.getElementById('cls-out').textContent = 'Kartu: ' + list.join(' ') + ' | Tombol: ' + (st.grad ? 'bg-linear-to-r from-sky-500 via-indigo-500 to-purple-600' : 'bg-sky-600');
    }
    render();
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan focus-visible:ring-* Daripada focus:ring-*',
      text: '<p><code>focus:ring-2</code> muncul bahkan saat tombol diklik dengan mouse, yang kadang terasa mengganggu secara estetika. Dengan memakai <code>focus-visible:ring-2</code>, cincin fokus hanya tampil saat pengguna bernavigasi lewat keyboard (tombol <code>Tab</code>), menjaga tampilan bersih sekaligus aksesibel.</p>'
    },
    {
      type: 'warn',
      title: 'Waspadai Performa backdrop-blur-* pada Banyak Elemen Sekaligus',
      text: '<p>Efek <code>backdrop-blur-*</code> memaksa GPU mengomposisi ulang piksel di belakang elemen secara terus-menerus. Hindari memasang <code>backdrop-blur</code> pada puluhan kartu di dalam daftar yang digulir cepat; cukup pakai pada elemen khusus seperti sticky header, dropdown aktif, atau overlay modal.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['ring-*', 'Utility berbasis box-shadow untuk menggambar garis luar (terutama focus state) tanpa mengubah dimensi elemen.'],
        ['ring-offset-*', 'Jarak ruang kosong antara tepi elemen dan cincin ring agar fokus terlihat lebih jelas.'],
        ['divide-y / divide-x', 'Utility untuk menyisipkan border pemisah otomatis di antara elemen anak.'],
        ['backdrop-blur-*', 'Efek CSS backdrop-filter: blur() untuk membuat latar semi-transparan terlihat seperti kaca buram.'],
        ['bg-linear-to-*', 'Sintaks Tailwind v4 untuk gradien linear (menggantikan bg-gradient-to-* dari v3).'],
        ['from-* / via-* / to-*', 'Penanda titik warna awal, tengah, dan akhir pada gradien Tailwind.'],
        ['bg-clip-text', 'Memotong background (seperti gradien) tepat mengikuti bentuk huruf teks ketika dipadukan dengan text-transparent.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat tombol primer yang memiliki bayangan berwarna (<code>shadow-lg shadow-sky-500/30</code>) dan cincin fokus keyboard (<code>focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2</code>).</li><li>Buat judul hero berukuran besar yang memakai teks gradien tiga warna (<code>bg-linear-to-r from-sky-500 via-indigo-500 to-rose-500 bg-clip-text text-transparent</code>).</li><li>Susun bilah navigasi sticky dengan <code>bg-white/75 backdrop-blur-md border-b border-slate-200/70</code> dan amati tampilannya saat halaman digulir melewati konten berwarna.</li><li><b>Checkpoint:</b> Anda mampu membedakan fungsi <code>border</code> dan <code>ring</code>, menerapkan <code>shadow-*</code> berwarna, membangun efek kaca <code>backdrop-blur-*</code>, serta membuat gradien di v4 dan v3.</li></ol>'
    }
  ],
  recap: [
    '<code>ring-*</code> digambar memakai <code>box-shadow</code> tanpa menggeser tata letak, sangat ideal dipadukan dengan <code>focus-visible:</code>.',
    '<code>divide-x</code>/<code>divide-y</code> memisahkan elemen anak tanpa menumpuk border ganda.',
    '<code>backdrop-blur-*</code> memerlukan latar semi-transparan (misal <code>bg-white/80</code>) agar latar belakang terlihat buram.',
    'Gunakan <code>bg-linear-to-r</code> (v4) atau <code>bg-gradient-to-r</code> (v3) bersama <code>from-*</code>, <code>via-*</code>, dan <code>to-*</code>.'
  ]
});
