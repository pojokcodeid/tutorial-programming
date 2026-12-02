/* ============================================================
   Pelajaran Alpine.js — 13: Plugin Resmi Alpine.js
   (Fase 9: Plugin Resmi Alpine.js)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'plugin-resmi-alpine',
  title: 'Plugin Resmi Alpine.js: Persist, Collapse, Focus, Intersect, Mask, dan Lainnya',
  chapter: 'Plugin, Bundler & Backend',
  duration: '22 menit',
  intro: [
    'Inti Alpine.js sengaja dijaga tetap ramping agar tidak membebani halaman dengan fitur yang belum tentu Anda pakai. Ketika sebuah proyek benar-benar membutuhkan kemampuan khusus — seperti menyimpan state otomatis ke <code>localStorage</code>, animasi tinggi accordion yang mulus, atau menjebak fokus keyboard di dalam modal — ekosistem resmi Alpine menyediakan kumpulan plugin modular.',
    'Dalam roadmap resmi terdapat sembilan plugin utama: <b>Persist</b>, <b>Collapse</b>, <b>Focus</b>, <b>Intersect</b>, <b>Resize</b>, <b>Morph</b>, <b>Mask</b>, <b>Anchor</b>, dan <b>Sort</b>. Setiap plugin dapat dipasang terpisah via CDN (harus dimuat <b>sebelum</b> skrip inti Alpine!) maupun melalui paket npm <code>@alpinejs/*</code> dengan <code>Alpine.plugin(...)</code>.',
    'Di pelajaran ini kita membedah API serta batasan tiap plugin, aturan instalasinya, cara menguji perilaku keyboard dan mobile, serta praktik menerapkannya secara selektif pada form draft tersimpan, accordion, focus trap modal, dan format input.'
  ],
  objectives: [
    'Memasang plugin resmi Alpine.js dengan urutan yang benar baik melalui CDN maupun npm/Vite',
    'Memahami API, kasus penggunaan ideal, dan batasan sembilan plugin resmi (Persist, Collapse, Focus, Intersect, Resize, Morph, Mask, Anchor, Sort)',
    'Menerapkan Persist ($persist), Collapse (x-collapse), Focus (x-trap), dan Mask (x-mask) dalam proyek mini',
    'Mengevaluasi dampak plugin terhadap aksesibilitas keyboard, mobile, ukuran bundle, dan performa DOM'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta Sembilan Plugin Resmi Alpine.js</h3><p>Gunakan plugin hanya jika memberi manfaat nyata dibanding solusi CSS/HTML standar:</p><table><thead><tr><th>Plugin</th><th>Directive / Magic</th><th>Kegunaan Utama &amp; Catatan Batasan</th></tr></thead><tbody><tr><td><b>Persist</b></td><td><code>$persist(val)</code></td><td>Menyimpan nilai state ke <code>localStorage</code>/<code>sessionStorage</code> otomatis; gunakan <code>.as(\'kunci\')</code> agar unik dan hindari untuk data sensitif.</td></tr><tr><td><b>Collapse</b></td><td><code>x-collapse</code></td><td>Menganimasikan tinggi elemen (<code>height: 0 &harr; auto</code>) pada accordion saat dipakai bersama <code>x-show</code>.</td></tr><tr><td><b>Focus</b></td><td><code>x-trap</code></td><td>Menjaga fokus tombol <code>Tab</code> tetap berada di dalam modal/drawer (mendukung <code>.inert</code> &amp; <code>.noscroll</code>).</td></tr><tr><td><b>Intersect</b></td><td><code>x-intersect</code></td><td>Memicu aksi saat elemen masuk/keluar viewport via <code>IntersectionObserver</code> (cocok untuk lazy load &amp; infinite scroll).</td></tr><tr><td><b>Resize</b></td><td><code>x-resize</code></td><td>Menjalankan callback saat dimensi lebar/tinggi elemen berubah via <code>ResizeObserver</code>.</td></tr><tr><td><b>Morph</b></td><td><code>Alpine.morph()</code></td><td>Menyelaraskan DOM lama ke HTML baru dari server secara halus tanpa menghapus fokus/state Alpine yang ada.</td></tr><tr><td><b>Mask</b></td><td><code>x-mask</code></td><td>Memformat input pengguna (tanggal, telepon, nominal dinamis <code>x-mask:dynamic</code>); uji perilaku backspace di keyboard mobile!</td></tr><tr><td><b>Anchor</b></td><td><code>x-anchor</code></td><td>Memposisikan popover/tooltip/dropdown menempel akurat terhadap elemen pemicu (menggantikan logika posisi manual).</td></tr><tr><td><b>Sort</b></td><td><code>x-sort</code></td><td>Mengaktifkan drag-and-drop pengurutan daftar dengan handler urutan item (perlu versi Alpine terbaru &amp; uji sentuh mobile).</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Urutan instalasi CDN vs npm dan penggunaan Persist, Collapse, Focus, & Mask',
      lang: 'html',
      output: false,
      code: `<!-- MODE CDN: SEMUA PLUGIN WAJIB DIMUAT SEBELUM SCRIPT CORE ALPINE -->
<script defer src="https://cdn.jsdelivr.net/npm/@alpinejs/persist@3.x.x/dist/cdn.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/@alpinejs/collapse@3.x.x/dist/cdn.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/@alpinejs/focus@3.x.x/dist/cdn.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/@alpinejs/mask@3.x.x/dist/cdn.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>

<!-- 1. Persist + Mask pada Form Draft -->
<form x-data="{
  draftName: $persist('').as('form_draft_name'),
  phone: $persist('').as('form_draft_phone')
}">
  <input type="text" x-model="draftName" placeholder="Nama (otomatis tersimpan)">
  <input type="text" x-model="phone" x-mask="9999-9999-9999" placeholder="0812-3456-7890">
</form>

<!-- 2. Collapse pada Accordion -->
<div x-data="{ open: false }">
  <button @click="open = !open" :aria-expanded="open">Lihat Rincian</button>
  <div x-show="open" x-collapse.duration.300ms>
    <p>Konten mengembang dan menyusut mulus walau tingginya dinamis!</p>
  </div>
</div>

<!-- 3. Focus Trap pada Modal -->
<div x-data="{ modalOpen: false }">
  <button @click="modalOpen = true">Buka Modal Aman</button>
  <div x-show="modalOpen" x-trap.inert.noscroll="modalOpen" @keydown.escape.window="modalOpen = false">
    <input type="text" placeholder="Tab hanya berputar di dalam modal ini">
    <button @click="modalOpen = false">Tutup</button>
  </div>
</div>`,
      explain: [
        'Pada mode CDN, urutan tag <code>&lt;script defer&gt;</code> sangat krusial: seluruh plugin harus berada di atas tag CDN inti <code>alpinejs</code> karena Alpine mendaftarkan plugin tersebut saat start.',
        '<code>$persist(\'\').as(\'kunci_unik\')</code> mencegah tabrakan nama kunci jika beberapa halaman memakai nama properti state yang sama seperti <code>name</code> atau <code>open</code>.',
        'Modifier <code>x-trap.inert.noscroll</code> tidak hanya menahan tombol Tab di dalam modal, tetapi juga menonaktifkan interaksi elemen di luar modal (<code>inert</code>) dan mengunci scroll body di belakang modal.'
      ]
    },
    {
      type: 'example',
      title: 'Registrasi plugin via npm + Vite dan penggunaan Intersect, Anchor, Resize',
      lang: 'javascript',
      output: false,
      code: `// src/main.js
import Alpine from 'alpinejs';
import persist from '@alpinejs/persist';
import collapse from '@alpinejs/collapse';
import focus from '@alpinejs/focus';
import intersect from '@alpinejs/intersect';
import mask from '@alpinejs/mask';
import anchor from '@alpinejs/anchor';

// Pasang hanya plugin yang benar-benar dipakai proyek
Alpine.plugin(persist);
Alpine.plugin(collapse);
Alpine.plugin(focus);
Alpine.plugin(intersect);
Alpine.plugin(mask);
Alpine.plugin(anchor);

Alpine.start();`,
      explain: [
        'Dengan bundler Vite, Anda menginstal plugin seperti <code>npm i @alpinejs/persist @alpinejs/focus</code> dan mendaftarkannya lewat <code>Alpine.plugin(...)</code> sebelum <code>Alpine.start()</code>.',
        'Memasang hanya plugin yang dibutuhkan menjaga ukuran JavaScript produksi tetap ramping.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji Persist Draft, Collapse Accordion, Focus Trap, dan Input Mask',
      lang: 'html',
      hint: 'Ketik nomor HP (otomatis diformat mask 9999-9999-9999) dan nama (tersimpan di storage), buka Accordion Collapse, dan uji Focus Trap Modal.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
  input { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; width: 180px; }
  button { padding: 5px 10px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  .col-body { overflow: hidden; max-height: 0; transition: max-height .3s ease; background: #f1f5f9; border-radius: 6px; margin-top: 6px; }
  .col-body.open { max-height: 120px; }
  .col-inner { padding: 8px; font-size: 12px; }
</style>
</head>
<body>
<div class="card">
  <b>1. $persist Draft + x-mask ("9999-9999-9999")</b><br><br>
  <input id="p-name" type="text" placeholder="Nama draft...">
  <input id="p-phone" type="text" placeholder="0812-3456-7890" maxlength="14">
  <div id="p-stat" style="font-size:11.5px;color:#0284c7;margin-top:5px;">Draft tersimpan otomatis di memori/storage.</div>
</div>
<div class="card">
  <b>2. x-collapse Accordion</b><br><br>
  <button id="acc-btn" class="pri">Buka / Tutup Accordion</button>
  <div id="acc-box" class="col-body">
    <div class="col-inner">Tinggi konten ini dianimasikan mulus oleh plugin <b>Collapse</b> tanpa harus menebak tinggi piksel di CSS.</div>
  </div>
</div>
<script>
  var pName = document.getElementById('p-name');
  var pPhone = document.getElementById('p-phone');
  try {
    pName.value = sessionStorage.getItem('alp_demo_name') || '';
    pPhone.value = sessionStorage.getItem('alp_demo_phone') || '';
  } catch (e) {}

  pName.oninput = function () {
    try { sessionStorage.setItem('alp_demo_name', this.value); } catch (e) {}
    document.getElementById('p-stat').textContent = '$persist: nama "' + this.value + '" disimpan.';
  };
  pPhone.oninput = function () {
    var digits = this.value.replace(/\\D/g, '').slice(0, 12);
    var parts = [];
    for (var i = 0; i < digits.length; i += 4) parts.push(digits.slice(i, i + 4));
    this.value = parts.join('-');
    try { sessionStorage.setItem('alp_demo_phone', this.value); } catch (e) {}
    document.getElementById('p-stat').textContent = 'x-mask + $persist: "' + this.value + '"';
  };
  document.getElementById('acc-btn').onclick = function () {
    document.getElementById('acc-box').classList.toggle('open');
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Cek Kebutuhan CSS Sebelum Memasang Plugin Collapse atau Anchor',
      text: '<p>Di browser modern, beberapa efek kini bisa diselesaikan tanpa plugin tambahan — misalnya animasi CSS Grid <code>grid-template-rows: 0fr -&gt; 1fr</code> untuk accordion atau CSS Anchor Positioning (pada browser tertentu). Gunakan plugin resmi Alpine ketika Anda membutuhkan kompatibilitas lintas-browser instan dan integrasi mulus dengan <code>x-show</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Uji x-mask pada Keyboard Android/iOS dan Hindari Persist pada Data Rahasia',
      text: '<ul><li>Plugin <code>x-mask</code> berinteraksi langsung dengan posisi kursor (selection caret) dan event <code>input</code>; sebagian keyboard virtual di Android berperilaku unik saat menghapus tanda hubung. Selalu uji form ber-<code>x-mask</code> di perangkat seluler nyata.</li><li>Jangan membungkus token auth, kata sandi, atau data pribadi sensitif dengan <code>$persist</code> karena nilainya tersimpan sebagai teks polos di <code>localStorage</code>.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['$persist', 'Plugin untuk menyimpan dan memulihkan nilai properti x-data secara otomatis ke browser storage (localStorage).'],
        ['x-collapse', 'Plugin animasi tinggi elemen secara halus (0 ke auto) ketika dipadukan dengan x-show.'],
        ['x-trap', 'Plugin Focus untuk menjebak navigasi tombol Tab agar tetap berada di dalam modal/dialog aktif.'],
        ['x-intersect', 'Plugin berbasis IntersectionObserver untuk menjalankan ekspresi saat elemen terlihat di viewport.'],
        ['x-resize', 'Plugin berbasis ResizeObserver untuk bereaksi saat ukuran lebar/tinggi elemen berubah.'],
        ['Alpine.morph()', 'Plugin Morph untuk menyelaraskan DOM lama dengan HTML baru tanpa menghilangkan state Alpine dan fokus.'],
        ['x-mask', 'Plugin pemformat input otomatis seperti nomor telepon, tanggal, atau angka mata uang.'],
        ['x-anchor & x-sort', 'Plugin resmi untuk memposisikan popover menempel pada elemen pemicu (Anchor) dan mengurutkan daftar drag-and-drop (Sort).']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat formulir kontak dengan draft tersimpan menggunakan <code>$persist</code> (beri alias unik dengan <code>.as(...)</code>) serta nomor telepon terformat dengan <code>x-mask="9999-9999-9999"</code>.</li><li>Bangun daftar FAQ Accordion memakai <code>x-show</code> + <code>x-collapse</code> dan uji kelancaran animasinya pada teks pendek maupun paragraf panjang.</li><li>Pasang <code>x-trap.inert.noscroll</code> pada komponen Modal lalu uji menavigasi seluruh isi modal hanya memakai tombol <code>Tab</code>, <code>Shift+Tab</code>, dan <code>Escape</code>.</li><li><b>Checkpoint:</b> pembaca mengetahui sembilan plugin resmi Alpine beserta urutannya saat instalasi CDN maupun npm, memahami batasannya, dan terampil memilih plugin sesuai kebutuhan nyata.</li></ol>'
    }
  ],
  recap: [
    'Pada mode CDN, seluruh skrip plugin resmi wajib dimuat <b>sebelum</b> skrip inti <code>alpinejs</code>; pada mode npm/Vite, panggil <code>Alpine.plugin(...)</code> sebelum <code>Alpine.start()</code>.',
    '<b>Persist</b>, <b>Collapse</b>, <b>Focus</b>, dan <b>Mask</b> langsung menyelesaikan kebutuhan umum web modern (draft, animasi accordion, focus trap modal, format input).',
    '<b>Intersect</b>, <b>Resize</b>, <b>Morph</b>, <b>Anchor</b>, dan <b>Sort</b> menyediakan kemampuan lanjutan tanpa menarik library eksternal besar.',
    'Selalu uji plugin di keyboard &amp; mobile, dan hindari memakai <code>$persist</code> untuk informasi sensitif.'
  ]
});
