/* ============================================================
   Pelajaran Alpine.js — 03: Event (x-on), Conditional (x-show/x-if), & List (x-for)
   (Fase 2: Directive Inti — Bagian 2)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'event-conditional-list',
  title: 'Event (x-on), Conditional (x-show/x-if), dan List (x-for)',
  chapter: 'Directive Inti',
  duration: '22 menit',
  intro: [
    'Agar sebuah antarmuka benar-benar hidup, ia harus mampu merespons interaksi pengguna (klik, ketikan keyboard, klik di luar elemen), menampilkan atau menyembunyikan elemen sesuai kondisi, dan merender daftar data yang berubah secara dinamis. Ketiga kemampuan inti ini ditangani di Alpine melalui <code>x-on</code> (<code>@</code>), <code>x-show</code>/<code>x-if</code>, dan <code>x-for</code>.',
    'Pada penanganan event, Alpine tidak sekadar menyambungkan event DOM standar — ia juga menyediakan objek <code>$event</code>, berbagai <i>event modifier</i> praktis (<code>.prevent</code>, <code>.stop</code>, <code>.once</code>, <code>.enter</code>, <code>.escape</code>, <code>.outside</code>, <code>.window</code>), serta fungsi <code>$dispatch</code> untuk mengirim custom event lintas komponen.',
    'Di pelajaran ini kita juga membedah perbedaan krusial antara <code>x-show</code> dan <code>x-if</code> agar tidak salah pilih, serta aturan wajib memakai tag <code>&lt;template&gt;</code> dan atribut <code>:key</code> saat merender daftar serta <i>empty state</i> dengan <code>x-for</code>.'
  ],
  objectives: [
    'Menangani event DOM memakai x-on (@) beserta $event dan modifier (.prevent, .stop, .once, .enter, .escape)',
    'Memahami event bubbling dan mengirim custom event antar komponen lewat $dispatch',
    'Memilih antara x-show dan x-if secara tepat berdasarkan cara kerja DOM masing-masing',
    'Merender daftar dinamis dan empty state menggunakan template x-for serta key unik'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Event Handling (<code>x-on</code> / <code>@</code>), Modifier, &amp; <code>$dispatch</code></h3><p>Menulis <code>@click="open = true"</code> adalah shorthand dari <code>x-on:click="open = true"</code>. Di dalam ekspresi handler, variabel ajaib <code>$event</code> selalu tersedia jika Anda butuh membaca detail event asli (seperti <code>$event.target.value</code> atau <code>$event.clientX</code>). Anda dapat merangkai modifier langsung di belakang nama event:</p><table><thead><tr><th>Modifier</th><th>Efek</th><th>Contoh</th></tr></thead><tbody><tr><td><code>.prevent</code></td><td>Memanggil <code>$event.preventDefault()</code></td><td><code>@submit.prevent="save()"</code></td></tr><tr><td><code>.stop</code></td><td>Memanggil <code>$event.stopPropagation()</code> (henti bubbling)</td><td><code>@click.stop="selectRow()"</code></td></tr><tr><td><code>.once</code></td><td>Handler hanya berjalan satu kali saja</td><td><code>@click.once="trackFirstView()"</code></td></tr><tr><td><code>.enter</code> / <code>.escape</code></td><td>Menyaring event keyboard untuk tombol Enter atau Esc</td><td><code>@keydown.escape.window="open = false"</code></td></tr><tr><td><code>.outside</code></td><td>Terpicu saat klik terjadi di luar elemen tersebut</td><td><code>@click.outside="open = false"</code></td></tr><tr><td><code>.shift</code> / <code>.ctrl</code></td><td>Modifier mouse/keyboard tambahan (kombinasi tombol)</td><td><code>@click.shift="selectRange()"</code></td></tr></tbody></table><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 200" width="760" role="img" aria-label="Perbandingan x-show vs x-if dan bubbling $dispatch">
        <rect x="16" y="18" width="356" height="164" rx="8" class="u-box"/>
        <text x="194" y="44" class="u-title">x-show vs x-if</text>
        <rect x="34" y="58" width="320" height="50" rx="6" class="u-hl"/>
        <text x="194" y="80" class="u-sub" text-anchor="middle">x-show="false" -&gt; Elemen TETAP di DOM</text>
        <text x="194" y="96" class="u-lbl" text-anchor="middle">Hanya diberi style="display: none;" (cocok toggle sering)</text>
        <rect x="34" y="118" width="320" height="50" rx="6" class="u-hd"/>
        <text x="194" y="140" class="u-sub" text-anchor="middle">&lt;template x-if="false"&gt; -&gt; DIHAPUS dari DOM</text>
        <text x="194" y="156" class="u-lbl" text-anchor="middle">Wajib &lt;template&gt; &amp; 1 elemen root (cocok konten jarang/berat)</text>

        <rect x="388" y="18" width="356" height="164" rx="8" class="u-box"/>
        <text x="566" y="44" class="u-title">Alur Event Bubbling &amp; $dispatch</text>
        <rect x="424" y="60" width="284" height="32" rx="6" class="u-box"/>
        <text x="566" y="80" class="u-lbl" text-anchor="middle">Induk / window (@notify.window="show($event.detail)")</text>
        <line x1="566" y1="126" x2="566" y2="96" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="424" y="128" width="284" height="36" rx="6" class="u-hl"/>
        <text x="566" y="150" class="u-sub" text-anchor="middle">Anak: $dispatch('notify', { msg: 'Tersimpan' })</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 3.1</b> — Kiri: perbedaan mekanisme DOM pada <code>x-show</code> dan <code>x-if</code>. Kanan: <code>$dispatch</code> memancarkan CustomEvent yang naik (<i>bubble</i>) ke induk/window.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Event modifier (.prevent, .stop, .outside, .escape) dan $dispatch',
      lang: 'html',
      output: false,
      code: `<div x-data="{ open: false, log: '' }" @toast.window="log = $event.detail.msg">
  <!-- Tutup dropdown saat klik di luar atau tekan Escape -->
  <div class="dropdown" @click.outside="open = false" @keydown.escape.window="open = false">
    <button @click="open = !open">Menu Aksi</button>
    <div x-show="open" class="menu">
      <button @click.stop="open = false; $dispatch('toast', { msg: 'Item dipilih!' })">
        Pilih Item
      </button>
    </div>
  </div>

  <!-- Form mencegah reload halaman dan menangani Enter pada input -->
  <form @submit.prevent="$dispatch('toast', { msg: 'Form terkirim!' })">
    <input type="text" @keydown.enter="$event.target.blur()" placeholder="Tekan Enter...">
    <button type="submit">Kirim</button>
  </form>

  <p x-text="log"></p>
</div>`,
      explain: [
        '<code>@click.stop</code> menghentikan event bubbling ke elemen pembungkus (misalnya bila baris kartu juga punya handler klik sendiri).',
        '<code>$dispatch(\'toast\', { msg: ... })</code> membuat <code>CustomEvent</code> bernama <code>toast</code> dengan payload di <code>$event.detail</code> yang otomatis merambat ke atas (<code>bubbles: true</code>).',
        'Memasang <code>.window</code> pada <code>@toast.window</code> atau <code>@keydown.escape.window</code> membuat elemen bisa mendengar event meski dipicu dari komponen lain di luar hierarkinya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Conditional Rendering (<code>x-show</code> vs <code>x-if</code>) dan List (<code>x-for</code>)</h3><p>Gunakan <code>x-show</code> untuk elemen yang sering dibuka-tutup (dropdown, tab, tooltip) karena biayanya murah dan mendukung <code>x-transition</code> dengan mulus. Sebaliknya, gunakan <code>&lt;template x-if="..."&gt;</code> saat ingin benar-benar melepas elemen berat dari DOM ketika kondisi salah (atau agar validasi input tersembunyi tidak ikut dijalankan browser).</p><p>Untuk merender array atau angka (misal <code>x-for="n in 5"</code>), aturan sintaks Alpine sangat ketat: <b><code>x-for</code> wajib diletakkan pada tag <code>&lt;template&gt;</code> yang memiliki tepat satu elemen root di dalamnya</b>, dan sangat disarankan menambahkan <code>:key="item.id"</code> saat daftar bisa berubah urutan, disaring, atau dihapus.</p>'
    },
    {
      type: 'example',
      title: 'Rendering daftar dengan template x-for, :key, x-if, dan empty state',
      lang: 'html',
      output: false,
      code: `<div x-data="{
  newItem: '',
  items: [
    { id: 1, name: 'Pelajari x-on' },
    { id: 2, name: 'Pahami x-for' }
  ],
  addItem() {
    if (!this.newItem.trim()) return;
    this.items.push({ id: Date.now(), name: this.newItem.trim() });
    this.newItem = '';
  },
  removeItem(id) {
    this.items = this.items.filter(function (i) { return i.id !== id; });
  }
}">
  <form @submit.prevent="addItem()">
    <input type="text" x-model="newItem" placeholder="Tambah topik...">
    <button type="submit">Tambah</button>
  </form>

  <!-- Empty state menggunakan template x-if -->
  <template x-if="items.length === 0">
    <p class="empty">Daftar masih kosong. Silakan tambahkan item baru.</p>
  </template>

  <!-- List rendering wajib di dalam <template> dengan 1 root element & :key unik -->
  <ul>
    <template x-for="(item, index) in items" :key="item.id">
      <li>
        <span x-text="(index + 1) + '. ' + item.name"></span>
        <button @click="removeItem(item.id)">Hapus</button>
      </li>
    </template>
  </ul>
</div>`,
      explain: [
        '<code>&lt;template&gt;</code> sendiri tidak dirender menjadi tag yang terlihat di DOM; ia hanya menjadi cetak biru bagi Alpine untuk menggandakan elemen <code>&lt;li&gt;</code> di dalamnya.',
        'Memakai <code>:key="item.id"</code> (ID unik stabil, bukan <code>index</code>) menjaga elemen DOM yang tidak berubah tidak dihancurkan ulang saat item di atasnya dihapus.',
        'Menampilkan <i>empty state</i> dengan <code>&lt;template x-if="items.length === 0"&gt;</code> memastikan pesan kosong benar-benar dicabut dari DOM saat daftar terisi.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji x-for (:key), x-if empty state, dan @keydown.enter',
      lang: 'html',
      hint: 'Tambahkan item dengan menekan Enter, hapus semua item untuk memunculkan empty state x-if, dan amati event $dispatch di panel log.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 6px; margin-bottom: 10px; }
  input { flex: 1; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; }
  button { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  ul { list-style: none; padding: 0; margin: 0 0 8px; }
  li { display: flex; justify-content: space-between; align-items: center; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 8px; margin-bottom: 5px; }
  .empty { padding: 10px; border: 1px dashed #94a3b8; border-radius: 6px; text-align: center; color: #64748b; background: #fff; margin-bottom: 8px; }
  .log { background: #0f172a; color: #7dd3fc; padding: 8px; border-radius: 6px; font-family: ui-monospace, monospace; font-size: 11.5px; }
</style>
</head>
<body>
<div class="bar">
  <input id="in-txt" type="text" placeholder="Ketik item lalu tekan Enter (@keydown.enter)...">
  <button id="add" class="pri">Tambah</button>
</div>
<div id="host"></div>
<div class="log" id="log">Event log ($dispatch): siap...</div>
<script>
  var list = [
    { id: 101, text: 'Directive x-on (@click.prevent)' },
    { id: 102, text: 'Conditional x-show vs x-if' }
  ];
  var next = 103;
  function render() {
    var host = document.getElementById('host');
    if (list.length === 0) {
      host.innerHTML = '<div class="empty">Empty State aktif (template x-if="items.length === 0")</div>';
      return;
    }
    var ul = '<ul>';
    for (var i = 0; i < list.length; i++) {
      ul += '<li><span>' + (i + 1) + '. ' + list[i].text + ' <small style="color:#64748b">[key:' + list[i].id + ']</small></span><button data-del="' + list[i].id + '">Hapus</button></li>';
    }
    ul += '</ul>';
    host.innerHTML = ul;
    document.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-del'));
        list = list.filter(function (x) { return x.id !== id; });
        document.getElementById('log').textContent = '$dispatch("item-removed", { id: ' + id + ' })';
        render();
      };
    });
  }
  function add() {
    var inp = document.getElementById('in-txt');
    var v = inp.value.trim();
    if (!v) return;
    var id = next++;
    list.push({ id: id, text: v });
    inp.value = '';
    document.getElementById('log').textContent = '$dispatch("item-added", { id: ' + id + ', text: "' + v + '" })';
    render();
  }
  document.getElementById('add').onclick = add;
  document.getElementById('in-txt').onkeydown = function (e) { if (e.key === 'Enter') add(); };
  render();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Memilih x-show vs x-if pada Form dan Animasi',
      text: '<p>Jika di dalam bagian yang disembunyikan terdapat <code>&lt;input required&gt;</code>, memakai <code>x-show="false"</code> masih menyisakan input itu di DOM sehingga browser bisa memblokir submit form dengan pesan "elemen tersembunyi tidak bisa difokuskan". Untuk bagian form kondisional seperti itu, selalu pilih <code>&lt;template x-if="..."&gt;</code>; sedangkan untuk animasi smooth dengan <code>x-transition</code>, pilih <code>x-show</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Kesalahan Umum pada <template x-for> dan <template x-if>',
      text: '<ul><li><b>Menaruh <code>x-for</code> atau <code>x-if</code> langsung pada tag <code>&lt;li&gt;</code> atau <code>&lt;div&gt;</code></b> — keduanya WAJIB dipasang pada tag <code>&lt;template&gt;</code>.</li><li><b>Memiliki lebih dari satu elemen root di dalam <code>&lt;template&gt;</code></b> — bungkus elemen sejajar ke dalam satu <code>&lt;div&gt;</code> atau <code>&lt;li&gt;</code> induk agar Alpine bisa melacak elemen hasil render dengan benar.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['x-on (@)', 'Directive untuk memasang event listener DOM (misal @click, @submit, @keydown) langsung pada elemen HTML.'],
        ['$event', 'Magic variable yang merujuk pada objek Event DOM asli di dalam handler x-on.'],
        ['Event Modifier', 'Akhiran setelah titik pada x-on seperti .prevent, .stop, .once, .enter, .escape, .outside, dan .window.'],
        ['$dispatch', 'Magic helper untuk memancarkan CustomEvent bernama khusus beserta payload detail yang naik ke induk DOM.'],
        ['x-show', 'Directive kondisional yang menyembunyikan elemen lewat CSS display: none tanpa menghapusnya dari DOM.'],
        ['x-if', 'Directive kondisional pada <template> yang benar-benar menambah atau mencabut elemen dari pohon DOM.'],
        ['x-for', 'Directive perulangan pada <template> untuk merender daftar item dari array atau rentang angka.'],
        [':key', 'Atribut pengenal unik per item di dalam x-for agar Alpine melacak identitas elemen saat daftar berubah.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat dropdown menu yang terbuka saat tombol diklik dan otomatis tertutup saat klik di luar (<code>@click.outside</code>) atau saat tombol Escape ditekan (<code>@keydown.escape.window</code>).</li><li>Bangun daftar belanja dinamis dengan <code>&lt;template x-for="..." :key="..."&gt;</code>, tombol hapus memakai <code>@click.stop</code>, dan <i>empty state</i> memakai <code>&lt;template x-if="..."&gt;</code>.</li><li>Tambahkan komponen notifikasi di tingkat halaman yang mendengarkan <code>@notify.window</code> lalu uji memancarkan pesan dari komponen anak menggunakan <code>$dispatch(\'notify\', { message: \'...\' })</code>.</li><li><b>Checkpoint:</b> pembaca terampil memanfaatkan <code>@</code> dan event modifier, memancarkan custom event dengan <code>$dispatch</code>, membedakan kapan memakai <code>x-show</code> vs <code>x-if</code>, serta merender list dinamis dengan <code>x-for</code> dan <code>:key</code>.</li></ol>'
    }
  ],
  recap: [
    '<code>x-on</code> (<code>@</code>) mendukung <code>$event</code> dan modifier praktis (<code>.prevent</code>, <code>.stop</code>, <code>.once</code>, <code>.enter</code>, <code>.escape</code>, <code>.outside</code>, <code>.window</code>).',
    '<code>$dispatch(event, detail)</code> memancarkan <i>CustomEvent</i> yang merambat ke atas untuk komunikasi antar-komponen yang terpisah.',
    '<code>x-show</code> menyembunyikan elemen via CSS <code>display: none</code> (cocok untuk toggle cepat &amp; transisi), sedangkan <code>&lt;template x-if&gt;</code> mencabut elemen sepenuhnya dari DOM.',
    '<code>&lt;template x-for&gt;</code> wajib memiliki tepat satu elemen root di dalamnya dan sebaiknya selalu diberi <code>:key</code> unik.'
  ]
});
