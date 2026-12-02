/* ============================================================
   Pelajaran Alpine.js — 07: Pola Komponen UI Interaktif (UI Kit)
   (Fase 4: Membuat UI Interaktif — Bagian 1 & 3)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'komponen-ui-interaktif',
  title: 'Pola Komponen UI Interaktif: Dropdown, Modal, Tabs, Accordion, Toast',
  chapter: 'UI Interaktif & Transisi',
  duration: '24 menit',
  intro: [
    'Kekuatan utama Alpine.js bersinar paling terang ketika kita membangun komponen antarmuka yang paling sering dibutuhkan di web modern — yaitu <b>Dropdown</b>, <b>Modal/Dialog</b>, <b>Tabs</b>, <b>Accordion</b>, <b>Tooltip</b>, <b>Drawer/Sidebar</b>, dan <b>Toast Notification</b> — tanpa menginstal library UI eksternal puluhan kilobyte.',
    'Namun komponen UI yang profesional tidak sekadar menampilkan dan menyembunyikan kotak. Dropdown harus menutup saat pengguna mengklik di luar area menu (<code>@click.outside</code>) atau menekan Escape; Modal harus mengelola fokus keyboard saat dibuka dan mengembalikan fokus ke tombol pemicu saat ditutup; sedangkan Accordion dan Tabs harus menjaga konsistensi state serta aksesibilitas ARIA.',
    'Di pelajaran ini kita membedah resep arsitektur komponen UI Kit tersebut beserta pola komunikasi event antar-komponen menggunakan <code>$dispatch</code> dan <code>.window</code>.'
  ],
  objectives: [
    'Membangun Dropdown, Tabs, Accordion, Tooltip, dan Drawer responsif secara deklaratif dengan Alpine.js',
    'Merancang Modal/Dialog yang mendukung Escape, klik backdrop, dan pengembalian fokus keyboard',
    'Menerapkan komunikasi antar-komponen memakai $dispatch dan listener .window untuk Toast Notification',
    'Menjaga konsistensi state antar sub-komponen (seperti panel aktif pada Tabs dan Accordion)'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Anatomi Komponen UI Kit di Alpine.js</h3><p>Hampir seluruh pola UI interaktif dapat dirangkum ke dalam kombinasi kecil antara state boolean/string di <code>x-data</code>, pengatur visibilitas <code>x-show</code>, dan modifier event:</p><table><thead><tr><th>Komponen</th><th>State Inti</th><th>Interaksi Lanjutan Wajib</th></tr></thead><tbody><tr><td><b>Dropdown</b></td><td><code>open: false</code></td><td><code>@click.outside="open = false"</code>, <code>@keydown.escape.window</code>, <code>aria-expanded</code></td></tr><tr><td><b>Tabs</b></td><td><code>tab: \'umum\'</code></td><td><code>role="tablist"</code>, <code>:aria-selected</code>, konsisten antara header tab &amp; panel</td></tr><tr><td><b>Accordion</b></td><td><code>activeId: 1</code> (atau array)</td><td>Klik item sama untuk menutup (<code>activeId === id ? null : id</code>)</td></tr><tr><td><b>Modal / Dialog</b></td><td><code>isOpen: false</code> + <code>lastFocus</code></td><td>Simpan tombol pemicu, fokus elemen dalam modal via <code>$nextTick</code>, kembalikan fokus saat tutup</td></tr><tr><td><b>Drawer / Sidebar</b></td><td><code>drawerOpen: false</code></td><td>Backdrop overlay + <code>@keydown.escape.window</code></td></tr><tr><td><b>Tooltip</b></td><td><code>tip: false</code></td><td><code>@mouseenter</code>/<code>@mouseleave</code> sekaligus <code>@focus</code>/<code>@blur</code> untuk keyboard</td></tr><tr><td><b>Toast</b></td><td><code>toasts: []</code></td><td>Dengarkan <code>@toast.window</code> lalu <code>setTimeout</code> otomatis menghapus item</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Pola Dropdown, Tabs, dan Accordion dengan interaksi keyboard & ARIA',
      lang: 'html',
      output: false,
      code: `<!-- 1. Dropdown dengan klik di luar & Escape -->
<div x-data="{ open: false }" @click.outside="open = false" @keydown.escape.window="open = false">
  <button @click="open = !open" :aria-expanded="open">Opsi Akun</button>
  <ul x-show="open" x-cloak>
    <li><a href="/profil" @click="open = false">Profil</a></li>
    <li><a href="/keluar" @click="open = false">Keluar</a></li>
  </ul>
</div>

<!-- 2. Tabs dengan konsistensi state & ARIA -->
<div x-data="{ activeTab: 'profil' }">
  <div role="tablist">
    <button role="tab" :aria-selected="activeTab === 'profil'" @click="activeTab = 'profil'">Profil</button>
    <button role="tab" :aria-selected="activeTab === 'keamanan'" @click="activeTab = 'keamanan'">Keamanan</button>
  </div>
  <div role="tabpanel" x-show="activeTab === 'profil'">Konten Profil Pengguna</div>
  <div role="tabpanel" x-show="activeTab === 'keamanan'">Pengaturan Kata Sandi</div>
</div>

<!-- 3. Accordion: hanya 1 panel terbuka sekaligus (klik ulang untuk menutup) -->
<div x-data="{ active: 1 }">
  <div>
    <button @click="active = (active === 1 ? null : 1)" :aria-expanded="active === 1">Apa itu Alpine?</button>
    <div x-show="active === 1">Framework JS reaktif ringan langsung di HTML.</div>
  </div>
  <div>
    <button @click="active = (active === 2 ? null : 2)" :aria-expanded="active === 2">Kapan dipakai?</button>
    <div x-show="active === 2">Untuk widget dan halaman server-rendered.</div>
  </div>
</div>`,
      explain: [
        'Pada Dropdown, <code>@click.outside</code> dipasang di elemen pembungkus yang memuat baik tombol maupun daftar menu — jika dipasang hanya di daftar menu, klik pada tombol pembuka justru dianggap "di luar" dan langsung menutupnya kembali.',
        'Pada Accordion, ekspresi <code>active = (active === 1 ? null : 1)</code> membuat pengguna bisa menutup panel yang sedang terbuka tanpa harus membuka panel lain.',
        'Mengikat <code>:aria-expanded</code> dan <code>:aria-selected</code> membantu pembaca layar (<i>screen reader</i>) memahami state aktif komponen.'
      ]
    },
    {
      type: 'example',
      title: 'Modal dengan manajemen fokus & komunikasi Toast antar-komponen via $dispatch',
      lang: 'html',
      output: false,
      code: `<!-- 1. Modal dengan pengembalian fokus ke tombol pemicu -->
<div x-data="{
  open: false,
  opener: null,
  openModal(el) {
    this.opener = el;
    this.open = true;
    this.$nextTick(() => this.$refs.closeBtn.focus());
  },
  closeModal() {
    this.open = false;
    if (this.opener) this.$nextTick(() => this.opener.focus());
  }
}" @keydown.escape.window="if (open) closeModal()">
  <button @click="openModal($el)">Buka Dialog</button>

  <div x-show="open" x-cloak class="backdrop" @click.self="closeModal()" role="dialog" aria-modal="true">
    <div class="modal-card">
      <h3>Konfirmasi Aksi</h3>
      <button @click="$dispatch('toast', { text: 'Berhasil disimpan!' }); closeModal()">Simpan</button>
      <button x-ref="closeBtn" @click="closeModal()">Tutup</button>
    </div>
  </div>
</div>

<!-- 2. Penerima Toast Global -->
<div x-data="{
  items: [],
  pushToast(text) {
    var id = Date.now();
    this.items.push({ id: id, text: text });
    setTimeout(() => {
      this.items = this.items.filter(function (t) { return t.id !== id; });
    }, 3000);
  }
}" @toast.window="pushToast($event.detail.text)">
  <template x-for="t in items" :key="t.id">
    <div class="toast" x-text="t.text"></div>
  </template>
</div>`,
      explain: [
        'Modifier <code>@click.self="closeModal()"</code> pada lapisan backdrop memastikan modal hanya tertutup apabila klik terjadi tepat di area backdrop luar, bukan saat pengguna mengklik isi <code>.modal-card</code>.',
        'Menyimpan <code>this.opener = el</code> lalu memanggil <code>this.opener.focus()</code> saat modal ditutup adalah aturan aksesibilitas penting agar pengguna keyboard tidak kehilangan posisi fokus di halaman.',
        'Komponen Modal dan Toast terpisah sepenuhnya; komunikasi berjalan murni lewat <code>$dispatch(\'toast\', ...)</code> dan <code>@toast.window</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: UI Kit Mini (Dropdown, Tabs, Accordion, Modal + Escape & Toast)',
      lang: 'html',
      hint: 'Uji semua komponen UI Kit: klik di luar dropdown untuk menutupnya, ganti tab, buka accordion, dan tekan tombol Modal atau Escape.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; position: relative; }
  button { padding: 5px 10px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.on { background: #0284c7; border-color: #0284c7; color: #fff; }
  .menu { position: absolute; top: 40px; left: 10px; background: #fff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); z-index: 5; }
  .menu div { padding: 5px 8px; cursor: pointer; border-radius: 4px; }
  .menu div:hover { background: #f1f5f9; }
  .acc-btn { width: 100%; text-align: left; margin-top: 4px; }
  .acc-body { padding: 6px 8px; background: #f1f5f9; border-radius: 4px; font-size: 12px; margin-top: 3px; }
  .backdrop { position: fixed; inset: 0; background: rgba(15,23,42,0.5); display: flex; align-items: center; justify-content: center; z-index: 20; }
  .modal { background: #fff; padding: 14px; border-radius: 8px; width: 260px; }
  .toast { position: fixed; bottom: 10px; right: 10px; background: #0f172a; color: #7dd3fc; padding: 7px 11px; border-radius: 6px; font-size: 12px; display: none; z-index: 30; }
</style>
</head>
<body>
<div class="grid">
  <div class="card">
    <b>1. Dropdown + Modal</b><br><br>
    <button id="dd-btn">Menu Dropdown</button>
    <button id="m-btn" class="on">Buka Modal</button>
    <div id="dd-menu" class="menu" style="display:none;">
      <div data-t="Profil dibuka">Lihat Profil</div>
      <div data-t="Pengaturan disimpan">Pengaturan</div>
    </div>
  </div>
  <div class="card">
    <b>2. Tabs + Accordion</b><br><br>
    <button class="on" data-tab="t1">Tab 1</button>
    <button data-tab="t2">Tab 2</button>
    <div id="tab-view" style="margin:6px 0;font-size:12px;">Konten Tab 1 aktif.</div>
    <button class="acc-btn" id="acc1">Accordion A (klik toggle)</button>
    <div class="acc-body" id="acc1-b" style="display:none;">Isi accordion terbuka.</div>
  </div>
</div>
<div id="modal-bg" class="backdrop" style="display:none;">
  <div class="modal">
    <h4 style="margin:0 0 6px;">Modal UI Kit</h4>
    <p style="margin:0 0 10px;font-size:12px;">Tekan Escape atau klik backdrop untuk menutup.</p>
    <button id="m-save" class="on">Kirim Toast</button>
    <button id="m-close">Tutup</button>
  </div>
</div>
<div id="toast" class="toast"></div>
<script>
  function showToast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.style.display = 'block';
    setTimeout(function () { t.style.display = 'none'; }, 2200);
  }
  var dd = document.getElementById('dd-menu');
  var ddBtn = document.getElementById('dd-btn');
  ddBtn.onclick = function (e) { e.stopPropagation(); dd.style.display = dd.style.display === 'none' ? 'block' : 'none'; };
  document.addEventListener('click', function () { dd.style.display = 'none'; });
  dd.querySelectorAll('div').forEach(function (item) {
    item.onclick = function () { showToast(this.getAttribute('data-t')); dd.style.display = 'none'; };
  });
  document.querySelectorAll('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll('[data-tab]').forEach(function (x) { x.className = ''; });
      this.className = 'on';
      document.getElementById('tab-view').textContent = 'Konten ' + this.textContent + ' aktif.';
    };
  });
  document.getElementById('acc1').onclick = function () {
    var b = document.getElementById('acc1-b');
    b.style.display = b.style.display === 'none' ? 'block' : 'none';
  };
  var mBg = document.getElementById('modal-bg');
  var mBtn = document.getElementById('m-btn');
  function closeModal() { mBg.style.display = 'none'; mBtn.focus(); }
  mBtn.onclick = function () { mBg.style.display = 'flex'; document.getElementById('m-close').focus(); };
  document.getElementById('m-close').onclick = closeModal;
  mBg.onclick = function (e) { if (e.target === mBg) closeModal(); };
  document.getElementById('m-save').onclick = function () { showToast('Toast dikirim dari Modal!'); closeModal(); };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { dd.style.display = 'none'; if (mBg.style.display === 'flex') closeModal(); }
  });
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan .self pada Backdrop Modal dan .focus pada Tooltip',
      text: '<p>Selalu pasang <code>@click.self</code> pada latar backdrop modal agar klik di dalam kotak dialog tidak menutup modal secara tidak sengaja. Untuk Tooltip, kombinasikan <code>@mouseenter</code>/<code>@mouseleave</code> dengan <code>@focus</code>/<code>@blur</code> sehingga pengguna keyboard yang berpindah lewat tombol <code>Tab</code> tetap dapat membaca tooltip.</p>'
    },
    {
      type: 'warn',
      title: 'Hati-Hati Menaruh Komponen x-data Terlalu Luas pada UI Kit',
      text: '<p>Jangan menaruh satu state <code>open</code> yang sama untuk beberapa dropdown atau accordion independen di halaman. Setiap dropdown mandiri sebaiknya punya <code>x-data="{ open: false }"</code> sendiri, dan untuk menampung banyak toast gunakan array dengan ID unik agar toast satu tidak memadamkan toast lain lebih cepat.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['@click.outside', 'Event modifier Alpine untuk menjalankan aksi ketika pengguna mengklik area di luar elemen tersebut.'],
        ['@click.self', 'Event modifier agar handler hanya berjalan jika klik tepat mengenai elemen itu sendiri, bukan elemen anaknya.'],
        ['Focus Return', 'Mengembalikan fokus keyboard ke tombol pembuka setelah modal/drawer ditutup demi aksesibilitas.'],
        ['ARIA Attributes', 'Atribut seperti aria-expanded, aria-selected, role="dialog", dan aria-modal untuk pembaca layar.'],
        ['Accordion', 'Pola daftar panel lipat di mana mengklik header membuka/menutup isi panelnya.'],
        ['Drawer / Sidebar', 'Panel navigasi atau detail yang meluncur dari sisi layar dengan lapisan backdrop penutup.'],
        ['Toast Notification', 'Pesan status mengambang sementara yang muncul akibat aksi atau event global lalu menghilang otomatis.'],
        ['Tooltip', 'Label bantuan kecil yang muncul saat elemen disentuh kursor atau difokuskan oleh keyboard.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun satu halaman <b>Alpine UI Kit</b> kecil yang memuat Dropdown (<code>@click.outside</code> + Escape), Tabs (dengan <code>role="tab"</code>), dan Accordion.</li><li>Tambahkan Modal dialog dengan <code>@click.self</code> pada backdrop, fokus otomatis ke tombol tutup saat dibuka, serta pengembalian fokus ke tombol pembuka saat ditutup.</li><li>Sambungkan Modal atau tombol di dalam Tabs ke komponen Toast global melalui <code>$dispatch(\'toast\', ...)</code> dan <code>@toast.window</code>.</li><li><b>Checkpoint:</b> pembaca mampu menyusun seluruh komponen UI standar (Dropdown, Modal, Tabs, Accordion, Tooltip, Drawer, Toast) dengan manajemen fokus, keyboard Escape, dan komunikasi antar-komponen yang bersih.</li></ol>'
    }
  ],
  recap: [
    'Dropdown, Tabs, Accordion, Drawer, dan Tooltip dapat dibangun ringkas menggunakan state lokal <code>x-data</code>, <code>x-show</code>, dan modifier event Alpine.',
    'Gunakan <code>@click.outside</code> untuk menutup dropdown/popover dan <code>@click.self</code> pada backdrop modal.',
    'Komponen Modal wajib mendukung penutupan via <code>Escape</code>, fokus awal di dalam modal, dan mengembalikan fokus ke tombol pemicu saat ditutup.',
    'Komunikasi Toast antar-komponen berjalan rapi tanpa ketergantungan langsung melalui <code>$dispatch</code> dan <code>@event.window</code>.'
  ]
});
