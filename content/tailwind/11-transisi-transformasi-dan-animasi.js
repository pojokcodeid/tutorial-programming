/* ============================================================
   Pelajaran Tailwind CSS — 11: Transisi, Transformasi 2D/3D & Animasi
   (Fase 4: Variants, Modifiers & Interaktivitas)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'transisi-transformasi-dan-animasi',
  title: 'Transisi, Transformasi 2D/3D & Animasi',
  chapter: 'Variants, Modifiers & Interaktivitas',
  duration: '18 menit',
  intro: [
    'Gerakan halus memandu perhatian pengguna, memberi umpan balik saat tombol ditekan, serta membuat perpindahan kondisi terasa alami daripada muncul tiba-tiba. Tailwind CSS menyederhanakan CSS Transitions, Transforms, dan Keyframe Animations ke dalam kelas-kelas singkat yang mudah dikombinasikan.',
    'Untuk transisi antar-state (seperti saat <code>hover:</code>), kita memadukan <code>transition-*</code>, <code>duration-*</code>, <code>ease-*</code>, dan <code>delay-*</code> dengan transformasi 2D/3D seperti <code>scale-*</code>, <code>rotate-*</code>, <code>translate-*</code>, dan <code>skew-*</code>.',
    'Selain animasi bawaan (<code>animate-spin</code>, <code>animate-pulse</code>, <code>animate-bounce</code>, <code>animate-ping</code>), Tailwind v4 juga mendukung variant modern <b><code>starting:</code></b> (berbasis aturan CSS <code>@starting-style</code>) untuk menganimasikan elemen tepat ketika pertama kali muncul di DOM atau saat dialog dibuka.'
  ],
  objectives: [
    'Mengonfigurasi transisi properti CSS dengan transition-*, duration-*, ease-*, dan delay-*',
    'Menerapkan transformasi 2D/3D (scale-*, rotate-*, translate-*, skew-*) yang ramah performa GPU',
    'Menggunakan animasi keyframe bawaan (animate-spin, animate-pulse, animate-bounce, animate-ping)',
    'Menerapkan variant entry animation starting: (@starting-style) dan menghormati motion-reduce:'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Anatomi Transisi &amp; Transformasi yang Halus</h3><p>Dalam CSS modern, transisi paling mulus hanya menganimasikan properti yang diproses di tahap komposit GPU: <b><code>transform</code></b> dan <b><code>opacity</code></b>. Di Tailwind, menulis <code>transition</code> sudah mengaktifkan transisi untuk <code>color</code>, <code>background-color</code>, <code>border-color</code>, <code>opacity</code>, <code>box-shadow</code>, <code>transform</code>, dan properti terkait dengan durasi default <code>150ms</code>.</p><table><thead><tr><th>Kategori</th><th>Kelas Utama</th><th>Keterangan</th></tr></thead><tbody><tr><td><b>Jenis Transisi</b></td><td><code>transition</code>, <code>transition-colors</code>, <code>transition-transform</code>, <code>transition-all</code></td><td>Memilih properti apa saja yang dianimasikan</td></tr><tr><td><b>Waktu &amp; Kurva</b></td><td><code>duration-200</code>, <code>duration-300</code>, <code>ease-out</code>, <code>ease-in-out</code>, <code>delay-150</code></td><td>Mengatur kecepatan (ms) dan percepatan gerak</td></tr><tr><td><b>Transformasi</b></td><td><code>scale-95</code>, <code>hover:scale-105</code>, <code>rotate-45</code>, <code>-translate-y-1</code>, <code>skew-x-3</code></td><td>Skala, putar, geser, dan miringkan elemen</td></tr><tr><td><b>Animasi Bawaan</b></td><td><code>animate-spin</code>, <code>animate-pulse</code>, <code>animate-bounce</code>, <code>animate-ping</code></td><td>Ikon loading, skeleton placeholder, indikator live</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Transisi kartu interaktif, transformasi hover/active, dan skeleton loading',
      lang: 'html',
      output: false,
      code: `<!-- Kartu dengan transisi naik halus saat hover -->
<div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 ease-out hover:-translate-y-1 hover:shadow-lg">
  <h3 class="font-bold text-slate-900">Kartu Melayang</h3>
  <p class="mt-1 text-sm text-slate-600">Mengangkat -4px dan memperbesar bayangan selama 300ms.</p>
</div>

<!-- Indikator status live dengan animate-ping dan skeleton loading animate-pulse -->
<div class="mt-4 flex items-center gap-3">
  <span class="relative flex size-3">
    <span class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
    <span class="relative inline-flex size-3 rounded-full bg-emerald-500"></span>
  </span>
  <span class="text-sm font-medium text-slate-700">Server Online</span>
</div>

<div class="mt-4 animate-pulse space-y-2 rounded-xl border border-slate-200 p-4">
  <div class="h-4 w-1/3 rounded bg-slate-200"></div>
  <div class="h-3 w-full rounded bg-slate-200"></div>
</div>`,
      explain: [
        '<code>transition duration-300 ease-out hover:-translate-y-1 hover:shadow-lg</code> adalah resep klasik kartu modern: gerakan cepat di awal lalu melambat halus di akhir (<code>ease-out</code>).',
        'Kombinasi lingkaran statis di depan lingkaran <code>animate-ping</code> menciptakan efek radar notifikasi live tanpa CSS keyframe tambahan.'
      ]
    },
    {
      type: 'example',
      title: 'Entry animation dengan starting: (@starting-style) dan aksesibilitas motion-reduce:',
      lang: 'html',
      output: false,
      code: `<!-- Popover atau elemen baru di DOM dengan entry animation murni CSS (v4) -->
<div class="rounded-xl bg-slate-900 p-4 text-white opacity-100 transition duration-300 starting:translate-y-2 starting:opacity-0">
  <p class="text-sm font-medium">Notifikasi baru masuk dengan animasi halus dari bawah!</p>
</div>

<!-- Menghormati preferensi pengguna yang sensitif terhadap gerak -->
<button class="rounded-lg bg-sky-600 px-4 py-2 text-white transition hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100">
  Tombol Ramah Aksesibilitas
</button>`,
      explain: [
        'Sebelumnya, elemen yang baru disisipkan ke DOM atau baru berubah dari <code>display: none</code> ke <code>block</code> tidak bisa bertransisi dari <code>opacity-0</code> ke <code>opacity-100</code>. Variant <code>starting:</code> di Tailwind v4 membungkus nilai awal di dalam CSS <code>@starting-style</code> agar transisi masuk berjalan mulus.',
        '<code>motion-reduce:</code> aktif ketika pengguna mengaktifkan opsi "Reduce Motion" di sistem operasinya, mencegah rasa pusing akibat animasi berlebihan.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Galeri Transisi, Transformasi & Animasi Bawaan',
      lang: 'html',
      hint: 'Arahkan kursor dan klik kartu atau tombol di bawah, lalu uji tombol Tambah Toast untuk melihat efek entry animation ala starting:.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; transition: transform 0.25s cubic-bezier(0,0,0.2,1), box-shadow 0.25s; }
  .hover-card:hover { transform: translateY(-4px) scale(1.02); box-shadow: 0 12px 20px -6px rgba(15,23,42,0.18); }
  .rot-box { width: 42px; height: 42px; border-radius: 8px; background: #6366f1; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; transition: transform 0.35s ease; margin-top: 8px; }
  .card:hover .rot-box { transform: rotate(12deg) scale(1.1); }
  .spin { display: inline-block; width: 18px; height: 18px; border: 3px solid #cbd5e1; border-top-color: #0284c7; border-radius: 50%; animation: sp 0.8s linear infinite; }
  .pulse-line { height: 10px; border-radius: 5px; background: #cbd5e1; margin-top: 6px; animation: pl 1.4s ease-in-out infinite; }
  @keyframes sp { to { transform: rotate(360deg); } }
  @keyframes pl { 50% { opacity: 0.45; } }
  .btn { margin-top: 10px; border: 0; background: #0f172a; color: #fff; padding: 7px 12px; border-radius: 8px; font-weight: 700; cursor: pointer; }
  .toast { margin-top: 10px; background: #0284c7; color: #fff; padding: 10px 12px; border-radius: 8px; font-weight: 600; transition: opacity 0.3s, transform 0.3s; }
  .toast.enter { opacity: 0; transform: translateY(10px); }
</style>
</head>
<body>
  <div class="grid">
    <div class="card hover-card">
      <div style="font-weight:700;">Hover Lift + Scale</div>
      <div style="font-size:12px;color:#475569;margin-top:4px;"><code>hover:-translate-y-1 hover:scale-102 duration-250 ease-out</code></div>
      <div class="rot-box">UI</div>
    </div>
    <div class="card">
      <div style="font-weight:700;">Animasi Bawaan</div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:8px;">
        <span class="spin"></span><span><code>animate-spin</code></span>
      </div>
      <div class="pulse-line"></div>
      <div class="pulse-line" style="width:70%;"></div>
    </div>
    <div class="card">
      <div style="font-weight:700;">Entry Animation (starting:)</div>
      <button class="btn" onclick="spawnToast()">Tampilkan Toast</button>
      <div id="slot"></div>
    </div>
  </div>
  <script>
    function spawnToast() {
      var slot = document.getElementById('slot');
      slot.innerHTML = '<div id="t" class="toast enter">Tersimpan! (@starting-style)</div>';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          var t = document.getElementById('t');
          if (t) t.classList.remove('enter');
        });
      });
    }
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Utamakan transition-transform / transition-colors daripada transition-all',
      text: '<p><code>transition-all</code> memerintahkan browser mengawasi puluhan properti CSS sekaligus termasuk layout seperti width atau height yang berat dihitung ulang. Pilih kelas spesifik seperti <code>transition</code> (hanya warna, opacity, shadow, transform), <code>transition-colors</code>, atau <code>transition-transform</code> untuk performa frame rate 60fps.</p>'
    },
    {
      type: 'warn',
      title: 'Membuat Animasi Kustom di v4 Menggunakan @theme --animate-* dan @keyframes',
      text: '<p>Jangan menumpuk utility animasi kompleks secara paksa; bila butuh animasi meluncur khusus (misal <code>animate-wiggle</code>), definisikan token <code>--animate-wiggle: wiggle 1s ease-in-out infinite;</code> di dalam <code>@theme</code> bersama blok <code>@keyframes wiggle { ... }</code> di file CSS Anda.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['transition-*', 'Utility untuk mengaktifkan transisi halus pada properti tertentu seperti warna, opasitas, atau transformasi.'],
        ['duration-* / delay-*', 'Mengatur lama berlangsungnya transisi dan jeda waktu sebelum transisi dimulai (dalam milidetik).'],
        ['ease-in / ease-out', 'Fungsi kurva waktu (timing function) yang mengatur percepatan awal dan perlambatan akhir animasi.'],
        ['scale-* / rotate-*', 'Transformasi 2D/3D untuk memperbesar/memperkecil dan memutar elemen tanpa memengaruhi tata letak sekitar.'],
        ['translate-* / skew-*', 'Transformasi untuk menggeser posisi koordinat X/Y/Z dan memiringkan sudut elemen.'],
        ['animate-spin / pulse', 'Animasi keyframe siap pakai bawaan Tailwind untuk indikator pemuatan dan skeleton UI.'],
        ['starting:', 'Variant berbasis @starting-style untuk menentukan gaya awal saat elemen baru muncul atau dibuka pertama kali.'],
        ['motion-reduce:', 'Variant aksesibilitas yang menonaktifkan atau melunakkan gerak jika pengguna mengaktifkan Reduce Motion di OS.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat tombol CTA yang membesar halus saat hover (<code>transition duration-200 ease-out hover:scale-105</code>) dan mengecil sedikit saat ditekan (<code>active:scale-95</code>).</li><li>Bangun kartu skeleton loading berisi 3 baris placeholder abu-abu yang berdenyut menggunakan <code>animate-pulse</code>.</li><li>Tambahkan toast notifikasi yang memakai <code>starting:opacity-0 starting:translate-y-4 transition duration-300</code> serta pengaman <code>motion-reduce:transition-none</code>.</li><li><b>Checkpoint:</b> Anda mampu menyusun transisi dan transformasi yang ramah performa serta memahami kegunaan animasi bawaan dan <code>starting:</code>.</li></ol>'
    }
  ],
  recap: [
    'Gabungkan <code>transition</code>, <code>duration-*</code>, <code>ease-*</code>, dan <code>delay-*</code> agar perubahan state terasa mulus.',
    'Transformasi (<code>scale-*</code>, <code>rotate-*</code>, <code>translate-*</code>, <code>skew-*</code>) diproses di GPU tanpa memicu reflow layout.',
    'Tailwind menyediakan animasi siap pakai (<code>animate-spin</code>, <code>animate-pulse</code>, <code>animate-bounce</code>, <code>animate-ping</code>).',
    'Gunakan <code>starting:</code> untuk animasi elemen yang baru tampil dan <code>motion-reduce:</code> untuk menjaga kenyamanan aksesibilitas.'
  ]
});
