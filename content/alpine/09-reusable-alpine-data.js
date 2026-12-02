/* ============================================================
   Pelajaran Alpine.js — 09: Komponen Reusable dengan Alpine.data()
   (Fase 5: Komponen Reusable dengan Alpine.data())
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'reusable-alpine-data',
  title: 'Komponen Reusable dengan Alpine.data() dan Struktur Kode',
  chapter: 'Reusable Component & Global State',
  duration: '22 menit',
  intro: [
    'Menulis logika langsung di atribut HTML <code>x-data="{ ... }"</code> sangat nyaman untuk komponen kecil 2–5 baris. Namun begitu komponen memiliki 50 baris method, watcher, validasi, dan parameter konfigurasi, menjejalkan seluruh JavaScript ke dalam atribut HTML membuat markup sulit dibaca, rawan salah kutip, dan mustahil dipakai ulang di halaman lain tanpa salin-tempel.',
    'Di sinilah <b><code>Alpine.data()</code></b> hadir. Anda memindahkan definisi logika komponen ke berkas JavaScript terpisah sebagai fungsi pabrik (<i>factory function</i>) yang dapat menerima parameter konfigurasi, lalu cukup memanggil namanya yang bersih di HTML seperti <code>x-data="dropdown()"</code> atau <code>x-data="tabs(\'umum\')"</code>.',
    'Di pelajaran ini kita membahas cara mendaftarkan <code>Alpine.data()</code> sebelum Alpine berjalan, merancang factory component berparameter, pola komunikasi komponen (mandiri, nested scope, vs <code>$dispatch</code>), serta memisahkan struktur folder komponen agar proyek tetap terkelola rapi.'
  ],
  objectives: [
    'Mendaftarkan factory component reusable menggunakan Alpine.data() sebelum Alpine.start() dijalankan',
    'Mengirim parameter konfigurasi ke komponen Alpine.data() serta menentukan state dan method publiknya',
    'Memilih pola komunikasi antar-komponen secara tepat (mandiri, nested parent-child scope, atau $dispatch)',
    'Mengelompokkan file JavaScript komponen berdasarkan fitur sehingga markup HTML tetap bersih dan mudah dibaca'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Mengenal <code>Alpine.data()</code> &amp; Factory Component Berparameter</h3><p>Sintaksnya sederhana: <code>Alpine.data(\'namaKomponen\', (param1, param2) =&gt; ({ ... }))</code>. Setiap kali elemen HTML memakai <code>x-data="namaKomponen(\'nilai\')"</code>, Alpine memanggil fungsi pabrik tersebut untuk menghasilkan salinan objek state baru yang terisolasi untuk elemen itu saja — sehingga dua instance dropdown di halaman yang sama tidak pernah saling bertabrakan state-nya.</p><p>Pastikan registrasi <code>Alpine.data()</code> dilakukan di dalam event <code>alpine:init</code> (bila memakai CDN) atau tepat sebelum <code>Alpine.start()</code> (bila memakai Vite/npm).</p>'
    },
    {
      type: 'example',
      title: 'Membuat reusable dropdown(), modal(), tabs(), dan searchableSelect()',
      lang: 'javascript',
      output: false,
      code: `// src/components/ui.js — dipisahkan dari markup HTML
export function registerUiComponents(Alpine) {
  // 1. Dropdown dengan opsi tutup otomatis saat Escape
  Alpine.data('dropdown', function (initialOpen) {
    return {
      open: Boolean(initialOpen),
      toggle: function () { this.open = !this.open; },
      close: function () { this.open = false; }
    };
  });

  // 2. Tabs menerima tab default sebagai parameter konfigurasi
  Alpine.data('tabs', function (defaultTab) {
    return {
      active: defaultTab || '',
      select: function (name) { this.active = name; },
      isActive: function (name) { return this.active === name; }
    };
  });

  // 3. Searchable Select reusable yang menerima daftar opsi
  Alpine.data('searchableSelect', function (options) {
    return {
      open: false,
      query: '',
      selected: null,
      options: options || [],
      get filtered() {
        var q = this.query.toLowerCase().trim();
        return this.options.filter(function (o) {
          return o.label.toLowerCase().indexOf(q) !== -1;
        });
      },
      choose: function (opt) {
        this.selected = opt;
        this.open = false;
        this.$dispatch('option-selected', opt);
      }
    };
  });
}`,
      explain: [
        'Setiap fungsi di <code>Alpine.data</code> bertindak sebagai <i>factory</i> yang mengembalikan objek baru untuk setiap elemen HTML yang memakainya.',
        'Method pembantu seperti <code>isActive(name)</code> atau getter <code>filtered</code> menyembunyikan ekspresi rumit dari HTML sehingga template cukup menulis <code>x-show="isActive(\'profil\')"</code>.',
        '<code>searchableSelect</code> mengirim <code>$dispatch(\'option-selected\', opt)</code> agar komponen induk bisa bereaksi tanpa perlu mengaitkan kode keras di dalam komponen pilihannya.'
      ]
    },
    {
      type: 'example',
      title: 'Pemakaian komponen Alpine.data() yang bersih di markup HTML',
      lang: 'html',
      output: false,
      code: `<!-- Markup menjadi ringkas, terbaca jelas, dan bebas logika rumit -->
<div x-data="tabs('detail')">
  <button @click="select('detail')" :class="{ active: isActive('detail') }">Detail</button>
  <button @click="select('ulasan')" :class="{ active: isActive('ulasan') }">Ulasan</button>

  <div x-show="isActive('detail')">Informasi produk lengkap...</div>
  <div x-show="isActive('ulasan')">Daftar ulasan pembeli...</div>
</div>

<!-- Dua dropdown terpisah dengan state terisolasi -->
<div x-data="dropdown(false)" @click.outside="close()">
  <button @click="toggle()">Menu 1</button>
  <div x-show="open">Isi Menu 1</div>
</div>

<!-- Searchable Select dengan parameter daftar opsi + listener $dispatch -->
<div @option-selected="console.log('Dipilih:', $event.detail)"
     x-data="searchableSelect([{id:1,label:'Jakarta'},{id:2,label:'Bandung'}])">
  <button @click="open = !open" x-text="selected ? selected.label : 'Pilih Kota'"></button>
  <div x-show="open">
    <input type="search" x-model="query" placeholder="Cari kota...">
    <template x-for="opt in filtered" :key="opt.id">
      <button type="button" @click="choose(opt)" x-text="opt.label"></button>
    </template>
  </div>
</div>`,
      explain: [
        'HTML hanya mendeskripsikan struktur tampilan dan memanggil method publik (<code>select</code>, <code>toggle</code>, <code>choose</code>).',
        'Dua elemen yang memakai <code>x-data="dropdown(false)"</code> tidak pernah saling memengaruhi karena masing-masing mendapat objek state baru dari factory.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pola Komponen, Pemecahan Komponen Besar, &amp; Struktur Kode</h3><p>Seiring bertumbuhnya proyek, ikuti panduan desain berikut agar kode tetap mudah dirawat:</p><ul><li><b>Kapan Memisah Komponen</b>: jika satu objek <code>x-data</code> mulai mencampur dua tanggung jawab berbeda (misal mengelola tabel daftar sekaligus mengelola form modal komentar yang rumit), pisahkan menjadi dua komponen <code>Alpine.data()</code> terpisah.</li><li><b>Parent-Child Scope vs <code>$dispatch</code></b>: gunakan pembacaan scope induk hanya untuk komponen anak yang terikat erat dan selalu bersarang di dalamnya. Untuk komponen independen agar tetap reusable di halaman mana pun, berkomunikasilah via event <code>$dispatch</code>.</li><li><b>Struktur File Berdasarkan Fitur</b>: kelompokkan komponen ke folder seperti <code>src/components/ui/</code> (<code>dropdown.js</code>, <code>modal.js</code>, <code>tabs.js</code>) dan <code>src/components/tasks/</code> (<code>taskBoard.js</code>, <code>taskForm.js</code>), lalu daftarkan semuanya di <code>src/main.js</code> sebelum <code>Alpine.start()</code>.</li></ul>'
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji reusable component searchableSelect() dan tabs() secara bersamaan',
      lang: 'html',
      hint: 'Pilih tab dan uji dua instance komponen searchableSelect terpisah untuk melihat isolasi state factory Alpine.data().',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  input { width: 100%; box-sizing: border-box; padding: 5px 7px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; margin-bottom: 6px; }
  button { padding: 5px 9px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; margin: 2px 2px 2px 0; }
  button.on { background: #0284c7; border-color: #0284c7; color: #fff; }
  .out { margin-top: 8px; font-size: 12px; background: #0f172a; color: #7dd3fc; padding: 7px 9px; border-radius: 6px; font-family: ui-monospace, monospace; }
</style>
</head>
<body>
<div class="grid">
  <div class="card">
    <b>Instance 1: searchableSelect(Kota)</b>
    <div id="sel-kota" style="margin-top:6px;"></div>
  </div>
  <div class="card">
    <b>Instance 2: searchableSelect(Divisi)</b>
    <div id="sel-div" style="margin-top:6px;"></div>
  </div>
</div>
<div class="out" id="out">Belum ada pilihan — tiap instance menyimpan state filter & pilihan sendiri.</div>
<script>
  function mountSelect(hostId, label, options) {
    var host = document.getElementById(hostId);
    var state = { query: '', selected: null };
    function render() {
      var q = state.query.toLowerCase();
      var html = '<input placeholder="Cari ' + label + '..." value="' + state.query + '">';
      options.filter(function (o) { return o.toLowerCase().indexOf(q) !== -1; }).forEach(function (o) {
        var cls = state.selected === o ? 'on' : '';
        html += '<button class="' + cls + '" data-opt="' + o + '">' + o + '</button>';
      });
      host.innerHTML = html;
      var inp = host.querySelector('input');
      inp.oninput = function () { state.query = this.value; render(); var i2 = host.querySelector('input'); i2.focus(); i2.setSelectionRange(state.query.length, state.query.length); };
      host.querySelectorAll('[data-opt]').forEach(function (b) {
        b.onclick = function () {
          state.selected = this.getAttribute('data-opt');
          document.getElementById('out').textContent = '$dispatch("option-selected", { komponen: "' + label + '", value: "' + state.selected + '" })';
          render();
        };
      });
    }
    render();
  }
  mountSelect('sel-kota', 'Kota', ['Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta']);
  mountSelect('sel-div', 'Divisi', ['Engineering', 'Design', 'Product', 'QA']);
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Konvensi Penamaan Konsisten pada Alpine.data()',
      text: '<p>Gunakan nama camelCase yang jelas dan deskriptif untuk setiap komponen seperti <code>dropdown</code>, <code>confirmModal</code>, <code>searchableSelect</code>, atau <code>taskFilterBar</code>. Ketika parameter tidak diperlukan, di HTML Anda boleh menulis ringkas <code>x-data="dropdown"</code> tanpa tanda kurung; bila butuh parameter, tulis <code>x-data="tabs(\'ringkasan\')"</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Kembalikan Objek Literal Tunggal di Luar Fungsi Factory',
      text: '<p>Selalu kembalikan objek baru dari dalam fungsi <code>Alpine.data(\'nama\', () =&gt; ({ ... }))</code>. Jangan pernah mendefinisikan satu variabel objek di luar fungsi lalu mengembalikan referensi objek yang sama, karena semua elemen di halaman akan saling menimpa state milik satu sama lain.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Alpine.data()', 'API global Alpine untuk mendaftarkan definisi komponen reusable di file JavaScript terpisah.'],
        ['Factory Function', 'Fungsi yang dipanggil setiap inisialisasi komponen untuk mengembalikan objek state baru yang terisolasi.'],
        ['Parameter Konfigurasi', 'Argumen yang dikirim dari markup (misal tabs("info")) ke fungsi Alpine.data() untuk menyesuaikan perilaku awal.'],
        ['Publik API Komponen', 'Kumpulan state dan method yang sengaja disediakan komponen untuk dipanggil dari template HTML.'],
        ['Separation of Concerns', 'Memisahkan logika JavaScript kompleks ke file terpisah sambil menjaga markup HTML tetap deklaratif dan mudah dibaca.'],
        ['Component Isolation', 'Jaminan bahwa setiap pemakaian komponen x-data memiliki salinan state masing-masing yang tidak saling mencampuri.'],
        ['$dispatch Communication', 'Pola komunikasi longgar antar-komponen dengan memancarkan event alih-alih mengubah state komponen lain secara langsung.'],
        ['Feature-Based Structure', 'Pengelompokan file komponen Alpine berdasarkan fitur bisnis atau domain UI.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Ekstrak komponen <code>dropdown()</code>, <code>modal()</code>, dan <code>tabs(defaultTab)</code> ke dalam satu file JavaScript terpisah menggunakan <code>Alpine.data()</code> dan daftarkan di <code>alpine:init</code> (atau sebelum <code>Alpine.start()</code>).</li><li>Bangun komponen <code>searchableSelect(options)</code> yang mendukung pencarian teks, pemilihan opsi, dan memancarkan event <code>$dispatch(\'select\', opsi)</code>.</li><li>Pasang dua instance <code>searchableSelect</code> berbeda di halaman yang sama (misal Kota dan Kategori) lalu pastikan pencarian dan pilihan keduanya terisolasi sempurna.</li><li><b>Checkpoint:</b> pembaca mampu merancang komponen reusable berparameter lewat <code>Alpine.data()</code>, memisahkan logika dari markup HTML, dan mengatur komunikasi antar-komponen secara bersih.</li></ol>'
    }
  ],
  recap: [
    '<code>Alpine.data()</code> memindahkan logika JavaScript yang panjang keluar dari atribut HTML menjadi fungsi pabrik yang rapi dan reusable.',
    'Selalu daftarkan <code>Alpine.data()</code> di <code>alpine:init</code> (CDN) atau sebelum <code>Alpine.start()</code> (Vite/npm).',
    'Factory function menerima parameter konfigurasi dan menghasilkan salinan objek state terisolasi untuk tiap instance elemen.',
    'Gunakan <code>$dispatch</code> untuk komunikasi antar-komponen mandiri dan pecah komponen besar sebelum melampaui satu tanggung jawab.'
  ]
});
