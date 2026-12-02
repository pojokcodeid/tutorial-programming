/* ============================================================
   Pelajaran Alpine.js — 08: Transisi dan Animasi (x-transition)
   (Fase 4: Membuat UI Interaktif — Bagian 2)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'transisi-animasi-alpine',
  title: 'Transisi dan Animasi (x-transition) serta Aksesibilitas Gerak',
  chapter: 'UI Interaktif & Transisi',
  duration: '18 menit',
  intro: [
    'Menampilkan dan menyembunyikan elemen dengan <code>x-show</code> secara tiba-tiba terasa kaku di mata pengguna. Dengan menambahkan satu directive saja — <code>x-transition</code> — Alpine otomatis menganimasikan kemunculan dan kepergian elemen menggunakan kombinasi efek pudar (<i>opacity</i>) dan skala (<i>scale</i>) yang halus.',
    'Di balik kemudahan itu, <code>x-transition</code> mendukung kustomisasi penuh: mulai dari modifier cepat (<code>.duration.300ms</code>, <code>.delay.100ms</code>, <code>.opacity</code>, <code>.scale.95</code>, <code>.origin.top</code>) hingga penulisan kelas CSS khusus untuk enam tahap fase <b>enter</b> dan <b>leave</b> (cocok dipadukan dengan Tailwind CSS atau CSS kustom Anda).',
    'Di pelajaran ini kita memahami alur kelas fase enter &amp; leave pada <code>x-transition</code>, batasannya (mengapa tidak bekerja pada <code>x-if</code>), serta cara menghormati preferensi aksesibilitas sistem pengguna melalui <code>prefers-reduced-motion</code>.'
  ],
  objectives: [
    'Menggunakan x-transition default dan modifier (.duration, .delay, .opacity, .scale, .origin) bersama x-show',
    'Mengonfigurasi kelas CSS enam fase enter dan leave (enter, enter-start, enter-end, leave, leave-start, leave-end)',
    'Memahami batas penggunaan x-transition (bekerja pada x-show, tidak bekerja pada x-if)',
    'Menghormati preferensi pengguna prefers-reduced-motion agar animasi ramah aksesibilitas'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Siklus Kelas Enter dan Leave pada <code>x-transition</code></h3><p>Ketika elemen ber-<code>x-show</code> berubah dari tersembunyi ke tampil (<b>Enter</b>) atau sebaliknya (<b>Leave</b>), Alpine menerapkan dan mencabut kelas transisi secara teratur di setiap frame animasi:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Siklus fase Enter dan Leave pada x-transition Alpine.js">
        <rect x="16" y="16" width="728" height="80" rx="8" class="u-hl"/>
        <text x="90" y="52" class="u-title">Fase ENTER</text>
        <text x="90" y="70" class="u-lbl" text-anchor="middle">(false -&gt; true)</text>
        <rect x="172" y="28" width="175" height="56" rx="6" class="u-box"/>
        <text x="259" y="50" class="u-sub" text-anchor="middle">x-transition:enter</text>
        <text x="259" y="68" class="u-lbl" text-anchor="middle">aktif selama durasi transisi</text>
        <line x1="351" y1="56" x2="375" y2="56" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="379" y="28" width="170" height="56" rx="6" class="u-box"/>
        <text x="464" y="50" class="u-sub" text-anchor="middle">enter-start (Frame 1)</text>
        <text x="464" y="68" class="u-lbl" text-anchor="middle">mis. opacity-0 scale-95</text>
        <line x1="553" y1="56" x2="577" y2="56" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="581" y="28" width="146" height="56" rx="6" class="u-box"/>
        <text x="654" y="50" class="u-sub" text-anchor="middle">enter-end (Akhir)</text>
        <text x="654" y="68" class="u-lbl" text-anchor="middle">opacity-100 scale-100</text>

        <rect x="16" y="110" width="728" height="80" rx="8" class="u-box"/>
        <text x="90" y="146" class="u-title">Fase LEAVE</text>
        <text x="90" y="164" class="u-lbl" text-anchor="middle">(true -&gt; false)</text>
        <rect x="172" y="122" width="175" height="56" rx="6" class="u-hd"/>
        <text x="259" y="144" class="u-sub" text-anchor="middle">x-transition:leave</text>
        <text x="259" y="162" class="u-lbl" text-anchor="middle">tahan display sebelum none</text>
        <line x1="351" y1="150" x2="375" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="379" y="122" width="170" height="56" rx="6" class="u-hd"/>
        <text x="464" y="144" class="u-sub" text-anchor="middle">leave-start (Frame 1)</text>
        <text x="464" y="162" class="u-lbl" text-anchor="middle">opacity-100 scale-100</text>
        <line x1="553" y1="150" x2="577" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="581" y="122" width="146" height="56" rx="6" class="u-hd"/>
        <text x="654" y="144" class="u-sub" text-anchor="middle">leave-end (Akhir)</text>
        <text x="654" y="162" class="u-lbl" text-anchor="middle">opacity-0 -&gt; display:none</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 8.1</b> — Alur penambahan dan pencabutan kelas CSS otomatis oleh <code>x-transition</code> pada fase Enter dan Leave.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Menggunakan modifier x-transition dan kelas CSS kustom enam fase',
      lang: 'html',
      output: false,
      code: `<!-- 1. Transisi cepat dengan modifier bawaan Alpine -->
<div x-data="{ open: false }">
  <button @click="open = !open">Toggle Menu</button>
  <div x-show="open"
       x-transition.duration.300ms.opacity.scale.95.origin.top>
    Menu muncul halus dengan durasi 300ms dari arah atas.
  </div>
</div>

<!-- 2. Mengatur durasi berbeda untuk masuk (enter) dan keluar (leave) + delay -->
<div x-data="{ showBanner: false }">
  <button @click="showBanner = !showBanner">Banner</button>
  <div x-show="showBanner"
       x-transition:enter.duration.400ms.delay.100ms
       x-transition:leave.duration.200ms>
    Masuk pelan (400ms + delay 100ms), keluar cepat (200ms).
  </div>
</div>

<!-- 3. Kustom kelas CSS penuh (mis. untuk slide drawer) -->
<aside x-show="drawerOpen"
       x-transition:enter="slide-transition"
       x-transition:enter-start="slide-hidden"
       x-transition:enter-end="slide-visible"
       x-transition:leave="slide-transition"
       x-transition:leave-start="slide-visible"
       x-transition:leave-end="slide-hidden">
  Isi Drawer Navigasi
</aside>`,
      explain: [
        'Menulis <code>x-transition</code> tanpa nilai sudah memberikan animasi fade + scale ringan siap pakai (150ms masuk, 75ms keluar).',
        'Modifier <code>.opacity</code> membatasi transisi hanya pada transparansi (tanpa efek zoom scale), yang jauh lebih cocok untuk modal layar penuh atau backdrop gelap.',
        'Anda dapat membedakan kecepatan masuk dan keluar dengan memasang modifier langsung pada <code>x-transition:enter</code> dan <code>x-transition:leave</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Batasan <code>x-transition</code> &amp; Dukungan <code>prefers-reduced-motion</code></h3><p>Ada dua hal penting agar animasi Alpine Anda tetap andal dan nyaman bagi seluruh pengguna:</p><ul><li><b><code>x-transition</code> hanya bekerja bersama <code>x-show</code></b> — ia tidak berfungsi pada <code>&lt;template x-if&gt;</code> karena <code>x-if</code> langsung mencabut elemen dari DOM sebelum CSS transition sempat berjalan. Jika perlu transisi pada item yang benar-benar dihapus, gunakan <code>x-show</code> (atau animasi keluar sebelum menghapus dari array).</li><li><b>Hormati <code>prefers-reduced-motion</code></b>: sebagian pengguna mengalami pusing akibat animasi skala atau pergeseran besar dan mengaktifkan opsi "Reduce Motion" di sistem operasinya. Tambahkan media query CSS berikut agar seluruh transisi menjadi instan ketika opsi tersebut aktif.</li></ul>'
    },
    {
      type: 'example',
      title: 'CSS aksesibel untuk menghormati prefers-reduced-motion',
      lang: 'css',
      output: false,
      code: `.slide-transition {
  transition: transform 250ms ease, opacity 250ms ease;
}
.slide-hidden {
  opacity: 0;
  transform: translateX(-100%);
}
.slide-visible {
  opacity: 1;
  transform: translateX(0);
}

/* Matikan atau percepat animasi jika pengguna mengaktifkan Reduce Motion di OS */
@media (prefers-reduced-motion: reduce) {
  .slide-transition,
  [x-show] {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}`,
      explain: [
        'Memakai <code>0.01ms</code> alih-alih <code>none</code> memastikan event <code>transitionend</code> yang ditunggu Alpine pada fase Leave tetap terpicu segera, sehingga elemen tetap disembunyikan menjadi <code>display: none</code> tanpa macet.',
        'Aturan ini menjaga seluruh modifier <code>x-transition</code> maupun kelas kustom tetap patuh pada preferensi aksesibilitas perangkat.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji modifier x-transition (.opacity, .scale, .duration) & reduced motion',
      lang: 'html',
      hint: 'Ubah tipe transisi, durasi, serta centang simulasi prefers-reduced-motion lalu klik Toggle Panel untuk membandingkan efek visualnya.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
  select, button { padding: 6px 9px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; font-size: 12px; font-weight: 600; cursor: pointer; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  .stage { min-height: 95px; display: flex; align-items: center; justify-content: center; border: 1px dashed #cbd5e1; border-radius: 8px; background: #fff; padding: 10px; }
  .box { background: #0284c7; color: #fff; padding: 14px 20px; border-radius: 8px; font-weight: 700; transform-origin: top center; }
  .stat { margin-top: 8px; font-size: 12px; color: #334155; }
</style>
</head>
<body>
<div class="bar">
  <select id="mode">
    <option value="both">Default (opacity + scale)</option>
    <option value="opacity">x-transition.opacity</option>
    <option value="slide">Slide turun + opacity</option>
  </select>
  <select id="dur">
    <option value="150">duration.150ms</option>
    <option value="400" selected>duration.400ms</option>
    <option value="800">duration.800ms</option>
  </select>
  <label style="font-size:12px;"><input type="checkbox" id="red"> prefers-reduced-motion</label>
  <button id="tog" class="pri">Sembunyikan Panel</button>
</div>
<div class="stage">
  <div id="box" class="box">Panel Animasi x-show + x-transition</div>
</div>
<div class="stat" id="stat">Status: tampil (enter-end)</div>
<script>
  var shown = true;
  var box = document.getElementById('box');
  document.getElementById('tog').onclick = function () {
    var mode = document.getElementById('mode').value;
    var dur = document.getElementById('red').checked ? 1 : Number(document.getElementById('dur').value);
    box.style.transition = 'all ' + dur + 'ms ease';
    shown = !shown;
    this.textContent = shown ? 'Sembunyikan Panel' : 'Tampilkan Panel';

    if (shown) {
      box.style.display = 'block';
      box.style.opacity = '0';
      box.style.transform = mode === 'both' ? 'scale(0.9)' : (mode === 'slide' ? 'translateY(-14px)' : 'none');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          box.style.opacity = '1';
          box.style.transform = 'none';
          document.getElementById('stat').textContent = 'Fase ENTER (' + dur + 'ms) -> selesai';
        });
      });
    } else {
      box.style.opacity = '0';
      box.style.transform = mode === 'both' ? 'scale(0.9)' : (mode === 'slide' ? 'translateY(-14px)' : 'none');
      document.getElementById('stat').textContent = 'Fase LEAVE (' + dur + 'ms) -> display:none';
      setTimeout(function () { if (!shown) box.style.display = 'none'; }, dur);
    }
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Origin yang Sesuai Arah Munculnya Menu',
      text: '<p>Untuk dropdown di bawah tombol, tambahkan <code>.origin.top.left</code> (atau <code>.origin.top.right</code> untuk dropdown di pojok kanan navbar). Efek <code>scale</code> yang membesar dari sudut tombol pemicu terasa jauh lebih natural daripada membesar dari tengah kotak.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Memasang x-transition Pada Elemen <template x-if>',
      text: '<p>Memasang <code>x-transition</code> pada <code>&lt;template x-if="..."&gt;</code> tidak akan menghasilkan animasi keluar ataupun masuk karena elemen langsung disisipkan dan dihapus dari DOM. Jika Anda membutuhkan animasi smooth pada dropdown, modal, atau alert, gunakan <code>x-show</code> bersama <code>x-cloak</code>.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['x-transition', 'Directive Alpine untuk menganimasikan kemunculan dan penyembunyian elemen x-show secara deklaratif.'],
        ['Fase Enter', 'Rangkaian langkah animasi saat elemen berubah dari tersembunyi menjadi terlihat (enter, enter-start, enter-end).'],
        ['Fase Leave', 'Rangkaian langkah animasi saat elemen berubah dari terlihat menjadi display: none (leave, leave-start, leave-end).'],
        ['.duration / .delay', 'Modifier x-transition untuk mengatur lama animasi serta jeda sebelum animasi dimulai.'],
        ['.opacity / .scale', 'Modifier untuk memilih hanya animasi transparansi atau mengatur besaran skala awal/akhir.'],
        ['.origin', 'Modifier pengatur CSS transform-origin (misal .origin.top.right) agar skala bergerak dari sudut yang tepat.'],
        ['prefers-reduced-motion', 'Media query CSS untuk mendeteksi preferensi pengguna yang menginginkan animasi minimal demi kenyamanan.'],
        ['transitionend', 'Event DOM yang ditunggu Alpine sebelum mengubah style elemen menjadi display: none setelah fase leave selesai.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tambahkan <code>x-transition.duration.250ms.origin.top</code> pada komponen Dropdown dan <code>x-transition.opacity</code> pada backdrop Modal dari pelajaran sebelumnya.</li><li>Buat komponen Drawer samping yang meluncur dari kiri memakai kelas kustom pada enam fase (<code>enter</code>, <code>enter-start</code>, <code>enter-end</code>, <code>leave</code>, <code>leave-start</code>, <code>leave-end</code>).</li><li>Tambahkan aturan CSS <code>@media (prefers-reduced-motion: reduce)</code> lalu uji menggunakan emulasi <i>prefers-reduced-motion: reduce</i> di tab Rendering DevTools browser.</li><li><b>Checkpoint:</b> pembaca mampu menganimasikan UI dengan modifier <code>x-transition</code> maupun kelas CSS enam fase, memahami batasnya dengan <code>x-if</code>, dan memastikan animasi patuh pada aksesibilitas gerak.</li></ol>'
    }
  ],
  recap: [
    '<code>x-transition</code> bekerja bersama <code>x-show</code> untuk menganimasikan fase <b>enter</b> dan <b>leave</b> secara halus.',
    'Modifier seperti <code>.duration</code>, <code>.delay</code>, <code>.opacity</code>, <code>.scale</code>, dan <code>.origin</code> menyederhanakan animasi umum tanpa menulis CSS tambahan.',
    'Untuk animasi khusus seperti slide drawer, gunakan keenam atribut fase (<code>enter</code>, <code>enter-start</code>, <code>enter-end</code>, <code>leave</code>, <code>leave-start</code>, <code>leave-end</code>).',
    'Selalu sertakan media query <code>prefers-reduced-motion: reduce</code> dengan durasi <code>0.01ms</code> agar pengguna sensitif gerak tetap nyaman.'
  ]
});
