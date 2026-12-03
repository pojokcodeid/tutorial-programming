/* ============================================================
   Pelajaran Tailwind CSS — 07: Posisi, Tumpukan (Z-Index), Sticky & Overflow
   (Fase 3: Layouting & Responsive System)
   ============================================================ */
'use strict';

window.TAILWIND_LESSONS = window.TAILWIND_LESSONS || [];

window.TAILWIND_LESSONS.push({
  id: 'posisi-tumpukan-dan-layout',
  title: 'Posisi, Tumpukan (Z-Index), Sticky & Overflow',
  chapter: 'Layouting & Responsive System',
  duration: '16 menit',
  intro: [
    'Tata letak tidak hanya soal menyusun kotak berdampingan; sering kali kita perlu menempelkan badge notifikasi di sudut ikon, membuat navbar tetap menempel di atas saat halaman digulir, menempatkan modal tepat menutupi seluruh layar, atau mengatur lapisan mana yang berada di atas lapisan lain.',
    'Tailwind CSS menyediakan kontrol penuh atas properti positioning CSS melalui <code>relative</code>, <code>absolute</code>, <code>fixed</code>, <code>sticky</code>, koordinat ringkas <code>inset-*</code> (<code>top-*</code>, <code>right-*</code>, <code>bottom-*</code>, <code>left-*</code>, <code>start-*</code>, <code>end-*</code>), dan kontrol tumpukan <code>z-*</code>.',
    'Di pelajaran ini kita membedah mekanisme positioning berpasangan (<code>relative</code> pada induk dan <code>absolute</code> pada anak), cara kerja <code>sticky</code> yang sering gagal karena <code>overflow-hidden</code>, serta teknik centering instan menggunakan <code>inset-0</code>.'
  ],
  objectives: [
    'Membedakan perilaku static, relative, absolute, fixed, dan sticky beserta referensi koordinatnya',
    'Menggunakan inset-*, top-*, right-*, bottom-*, left-* (termasuk inset-0 dan nilai negatif) untuk penempatan presisi',
    'Mengatur urutan lapisan tumpukan secara terstruktur memakai z-0 hingga z-50 serta isolation (isolate)',
    'Menangani masalah umum overflow (overflow-hidden, overflow-x-auto) yang memengaruhi sticky dan shadow'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Memahami Lima Mode Positioning di Tailwind</h3><p>Kesalahan paling sering terjadi ketika memakai <code>absolute</code> tanpa memasang <code>relative</code> pada kontainer induk yang diinginkan — akibatnya elemen melompat jauh ke sudut jendela browser. Berikut ringkasan referensi koordinat tiap mode:</p><table><thead><tr><th>Kelas</th><th>Referensi Posisi</th><th>Keluar dari Aliran Normal?</th><th>Kasus Penggunaan</th></tr></thead><tbody><tr><td><code>static</code></td><td>Aliran dokumen normal (bawaan)</td><td>Tidak</td><td>Mereset posisi pada breakpoint tertentu (misal <code>md:static</code>)</td></tr><tr><td><code>relative</code></td><td>Posisi awalnya sendiri</td><td>Tidak</td><td>Menjadi jangkar bagi elemen anak bertipe <code>absolute</code></td></tr><tr><td><code>absolute</code></td><td>Leluhur terdekat yang bukan <code>static</code></td><td>Ya</td><td>Badge sudut, ikon di dalam input, dropdown</td></tr><tr><td><code>fixed</code></td><td>Viewport (jendela layar)</td><td>Ya</td><td>Backdrop modal layar penuh, tombol floating chat</td></tr><tr><td><code>sticky</code></td><td>Hibrida <code>relative</code> &amp; <code>fixed</code> di dalam kontainer scroll</td><td>Tidak</td><td>Navbar atas, header tabel, sidebar daftar isi</td></tr></tbody></table>`
    },
    {
      type: 'example',
      title: 'Pola badge sudut dengan relative + absolute dan overlay modal inset-0 fixed',
      lang: 'html',
      output: false,
      code: `<!-- 1. Jangkar relative + badge absolute di pojok kanan atas -->
<button class="relative rounded-xl bg-slate-100 p-3 text-slate-700">
  <span>Notifikasi</span>
  <span class="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-rose-600 text-[11px] font-bold text-white">
    3
  </span>
</button>

<!-- 2. Input dengan ikon di sebelah kiri secara presisi -->
<div class="relative mt-4 max-w-xs">
  <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
    🔍
  </span>
  <input type="text" placeholder="Cari materi..." class="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm">
</div>

<!-- 3. Backdrop modal fixed menutupi seluruh viewport memakai inset-0 -->
<div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
  <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">Konten Modal</div>
</div>`,
      explain: [
        '<code>-top-1.5 -right-1.5</code> menarik badge merah sedikit keluar melewati sudut tombol sehingga tampak melayang.',
        '<code>inset-y-0 left-3 flex items-center</code> memusatkan ikon kaca pembesar secara vertikal di dalam kotak input, sementara <code>pointer-events-none</code> memastikan klik di atas ikon tetap meneruskan fokus ke <code>&lt;input&gt;</code>.',
        '<code>fixed inset-0 z-50</code> adalah singkatan untuk <code>top: 0; right: 0; bottom: 0; left: 0;</code> sehingga backdrop langsung memenuhi layar dan berada di lapisan teratas.'
      ]
    },
    {
      type: 'example',
      title: 'Sticky sidebar dan pengendalian stacking context dengan isolate',
      lang: 'html',
      output: false,
      code: `<div class="grid grid-cols-12 gap-6">
  <!-- Sticky sidebar menempel di top-6 selama halaman digulir -->
  <aside class="col-span-4">
    <div class="sticky top-6 rounded-xl border border-slate-200 bg-white p-4">
      <h4 class="font-semibold text-slate-900">Daftar Isi</h4>
      <p class="mt-1 text-xs text-slate-500">Tetap terlihat saat artikel panjang digulir.</p>
    </div>
  </aside>

  <!-- isolate menciptakan stacking context lokal agar z-10 di dalamnya tidak bocor keluar -->
  <main class="isolate col-span-8 space-y-4">
    <div class="relative z-10 rounded-xl bg-sky-50 p-6">Kartu dengan z-10 terisolasi</div>
  </main>
</div>`,
      explain: [
        'Elemen <code>sticky</code> wajib memiliki koordinat pemicu seperti <code>top-0</code> atau <code>top-6</code> agar browser tahu di titik mana elemen harus berhenti menempel.',
        'Kelas <code>isolate</code> (<code>isolation: isolate</code>) sangat berguna untuk mengurung <code>z-index</code> anak-anak komponen agar tidak bertabrakan dengan dropdown atau modal di bagian lain halaman.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Uji Sticky Header, Badge Absolute & Skala Z-Index',
      lang: 'html',
      hint: 'Gulir kotak artikel di dalam pratinjau untuk melihat sticky header bekerja, dan klik tukar z-index untuk melihat urutan lapisan kartu.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; margin: 14px; background: #f8fafc; color: #0f172a; font-size: 13px; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
  .scroll-pane { height: 190px; overflow-y: auto; border: 1px solid #cbd5e1; border-radius: 8px; background: #f1f5f9; }
  .sticky-bar { position: sticky; top: 0; z-index: 10; background: rgba(255,255,255,0.9); backdrop-filter: blur(6px); border-bottom: 1px solid #cbd5e1; padding: 8px 12px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; }
  .z-stage { position: relative; height: 150px; margin-top: 10px; }
  .card-a, .card-b { position: absolute; width: 155px; height: 95px; border-radius: 10px; padding: 12px; font-weight: 700; color: #fff; box-shadow: 0 10px 15px -3px rgba(15,23,42,0.2); transition: transform 0.2s; }
  .card-a { top: 10px; left: 16px; background: #0284c7; }
  .card-b { top: 44px; left: 86px; background: #6366f1; }
  button { border: 1px solid #cbd5e1; background: #fff; padding: 5px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; }
  button.pri { background: #0f172a; color: #fff; border-color: #0f172a; }
</style>
</head>
<body>
  <div class="cols">
    <div class="box">
      <div style="font-weight:700;margin-bottom:8px;">1. Uji Sticky Header (sticky top-0 z-10)</div>
      <div class="scroll-pane">
        <div class="sticky-bar">
          <span>Header Sticky</span>
          <span style="position:relative;background:#e2e8f0;padding:3px 8px;border-radius:6px;font-size:11px;">
            Pesan
            <span style="position:absolute;top:-6px;right:-6px;background:#e11d48;color:#fff;border-radius:9999px;padding:1px 5px;font-size:10px;">5</span>
          </span>
        </div>
        <div style="padding:10px 12px;line-height:1.6;">
          <p>Gulir panel ini ke bawah untuk melihat header menempel di atas.</p>
          <p>Baris konten ke-2: <code>position: sticky</code> membutuhkan <code>top-0</code> dan induk tanpa <code>overflow-hidden</code>.</p>
          <p>Baris konten ke-3: Badge angka 5 memakai <code>absolute -top-1.5 -right-1.5</code> di dalam induk <code>relative</code>.</p>
          <p>Baris konten ke-4: Selesai digulir!</p>
        </div>
      </div>
    </div>
    <div class="box">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-weight:700;">2. Lapisan Z-Index</span>
        <button class="pri" onclick="swapZ()">Tukar Lapisan z-10 / z-20</button>
      </div>
      <div class="z-stage">
        <div id="ca" class="card-a" style="z-index:20;">Kartu Biru<br><small id="za">z-20</small></div>
        <div id="cb" class="card-b" style="z-index:10;">Kartu Indigo<br><small id="zb">z-10</small></div>
      </div>
    </div>
  </div>
  <script>
    var aTop = true;
    function swapZ() {
      aTop = !aTop;
      document.getElementById('ca').style.zIndex = aTop ? 20 : 10;
      document.getElementById('cb').style.zIndex = aTop ? 10 : 20;
      document.getElementById('za').textContent = aTop ? 'z-20' : 'z-10';
      document.getElementById('zb').textContent = aTop ? 'z-10' : 'z-20';
    }
  </script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Pakai overflow-x-clip daripada overflow-x-hidden agar Sticky Tetap Berjalan',
      text: '<p>Memasang <code>overflow-hidden</code> atau <code>overflow-x-hidden</code> pada pembungkus halaman akan mematikan efek <code>sticky</code> di seluruh elemen anak. Gunakan <code>overflow-x-clip</code> yang memotong luapan horizontal tanpa menciptakan scroll container baru, sehingga navbar atau sidebar <code>sticky</code> tetap menempel normal.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari Perang z-index (z-[99999])',
      text: '<p>Menulis angka z-index acak seperti <code>z-[9999]</code> menandakan arsitektur lapisan tidak terencana. Patuhi skala standar Tailwind: <code>z-10</code> untuk elemen menempel/floating lokal, <code>z-20</code> untuk sticky header, <code>z-30</code>/<code>z-40</code> untuk dropdown dan drawer, serta <code>z-50</code> khusus untuk modal dan toast notifikasi. Gunakan <code>isolate</code> pada pembungkus kartu.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['relative', 'Menjadikan elemen sebagai acuan koordinat bagi anak bertipe absolute tanpa mengeluarkannya dari aliran normal.'],
        ['absolute', 'Menempatkan elemen secara bebas relatif terhadap leluhur terdekat yang bukan static.'],
        ['fixed', 'Mengunci elemen relatif terhadap viewport layar sehingga tetap diam saat halaman digulir.'],
        ['sticky', 'Elemen yang ikut tergulir seperti relative lalu menempel seperti fixed saat mencapai ambang koordinat (misal top-0).'],
        ['inset-0', 'Shorthand untuk menyetel top: 0, right: 0, bottom: 0, dan left: 0 secara bersamaan.'],
        ['z-*', 'Mengatur urutan lapisan depan-belakang (z-0, z-10, z-20, z-30, z-40, z-50).'],
        ['isolate', 'Menciptakan stacking context terpisah sehingga z-index di dalamnya tidak bertabrakan dengan komponen luar.'],
        ['overflow-x-clip', 'Memotong konten yang meluber ke samping tanpa mematikan perilaku position: sticky pada elemen anak.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat tombol ikon keranjang belanja dengan badge angka <code>9+</code> di pojok kanan atas menggunakan pasangan <code>relative</code> dan <code>absolute -top-1.5 -right-1.5</code>.</li><li>Bangun dialog modal terpusat penuh layar memakai <code>fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50</code>.</li><li>Buat halaman dua kolom dengan artikel panjang di kanan dan menu navigasi <code>sticky top-6</code> di kiri, lalu uji perbedaan jika pembungkusnya diberi <code>overflow-hidden</code> vs <code>overflow-x-clip</code>.</li><li><b>Checkpoint:</b> Anda memahami hubungan <code>relative</code>–<code>absolute</code>, penggunaan <code>inset-*</code> dan <code>z-*</code> terukur, serta solusi penyebab <code>sticky</code> gagal bekerja.</li></ol>'
    }
  ],
  recap: [
    'Pasangkan <code>relative</code> pada kontainer induk sebelum memosisikan anak dengan <code>absolute</code>.',
    '<code>inset-0</code> sangat praktis untuk backdrop <code>fixed</code> dan <code>inset-y-0 left-3</code> untuk ikon di dalam input.',
    'Elemen <code>sticky</code> membutuhkan koordinat (<code>top-0</code>) dan tidak boleh berada di dalam leluhur ber-<code>overflow-hidden</code> (pakai <code>overflow-x-clip</code>).',
    'Pertahankan skala <code>z-10</code> hingga <code>z-50</code> serta gunakan <code>isolate</code> untuk mengurung konteks tumpukan.'
  ]
});
