/* ============================================================
   Pelajaran Alpine.js — 05: Magic Properties dan Pengelolaan Reaktivitas
   (Fase 3: Reaktivitas & Lifecycle — Bagian 1)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'magic-properties-reaktivitas',
  title: 'Magic Properties dan Pengelolaan Reaktivitas',
  chapter: 'Reaktivitas & Lifecycle',
  duration: '22 menit',
  intro: [
    'Di dalam komponen Alpine.js, sering kali kita membutuhkan akses ke hal-hal di luar variabel state biasa: misalnya ingin memfokuskan elemen input secara langsung, membaca elemen induk komponen, mengirim custom event ke luar, membuat ID unik untuk atribut <code>for</code>/<code>aria-labelledby</code>, atau menjalankan kode tepat setelah DOM selesai diperbarui.',
    'Untuk seluruh kebutuhan tersebut, Alpine menyediakan <b>Magic Properties</b> berawalan tanda dolar: <code>$el</code>, <code>$refs</code>, <code>$root</code>, <code>$data</code>, <code>$dispatch</code>, <code>$watch</code>, <code>$nextTick</code>, dan <code>$id</code>.',
    'Di pelajaran ini kita membedah fungsi masing-masing magic property tersebut sekaligus mendalami aturan reaktivitas Alpine: memakai JavaScript <i>getter</i> untuk nilai turunan, memantau perubahan lewat <code>$watch</code> tanpa memicu <i>infinite loop</i>, menunggu DOM stabil dengan <code>$nextTick</code>, dan mengelola mutasi array serta object dengan benar.'
  ],
  objectives: [
    'Menggunakan delapan magic properties utama Alpine ($el, $refs, $root, $data, $dispatch, $watch, $nextTick, $id)',
    'Memanfaatkan getter untuk menghitung nilai turunan otomatis tanpa menduplikasi state',
    'Memakai $watch secara aman tanpa menimbulkan watcher saling memicu tanpa batas (infinite loop)',
    'Memakai $nextTick untuk manipulasi DOM pasca-update serta mengelola array dan object reaktif'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Peta Magic Properties Alpine.js</h3><p>Setiap magic property tersedia otomatis di dalam ekspresi directive maupun method objek <code>x-data</code> (melalui <code>this.$refs</code>, <code>this.$watch</code>, dan seterusnya):</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 225" width="760" role="img" aria-label="Peta delapan Magic Properties utama Alpine.js">
        <rect x="16" y="16" width="174" height="88" rx="8" class="u-hl"/>
        <text x="103" y="42" class="u-title">$el &amp; $root</text>
        <text x="103" y="64" class="u-lbl" text-anchor="middle">$el = elemen saat ini</text>
        <text x="103" y="82" class="u-lbl" text-anchor="middle">$root = elemen x-data terluar</text>

        <rect x="202" y="16" width="174" height="88" rx="8" class="u-box"/>
        <text x="289" y="42" class="u-title">$refs &amp; x-ref</text>
        <text x="289" y="64" class="u-lbl" text-anchor="middle">Akses cepat ke elemen</text>
        <text x="289" y="82" class="u-lbl" text-anchor="middle">DOM bertanda x-ref="nama"</text>

        <rect x="388" y="16" width="174" height="88" rx="8" class="u-box"/>
        <text x="475" y="42" class="u-title">$data &amp; $id</text>
        <text x="475" y="64" class="u-lbl" text-anchor="middle">$data = objek state scope</text>
        <text x="475" y="82" class="u-lbl" text-anchor="middle">$id('key') = ID unik aksesibel</text>

        <rect x="574" y="16" width="170" height="88" rx="8" class="u-box"/>
        <text x="659" y="42" class="u-title">$dispatch</text>
        <text x="659" y="64" class="u-lbl" text-anchor="middle">Pancarkan CustomEvent</text>
        <text x="659" y="82" class="u-lbl" text-anchor="middle">ke induk / window</text>

        <rect x="16" y="118" width="360" height="90" rx="8" class="u-hd"/>
        <text x="196" y="144" class="u-title">$watch('prop', (val, oldVal) =&gt; ...)</text>
        <text x="196" y="166" class="u-lbl" text-anchor="middle">Menjalankan efek samping saat properti tertentu berubah</text>
        <text x="196" y="184" class="u-sub" text-anchor="middle">Hati-hati: jangan ubah properti yang saling memicu tanpa penjaga</text>

        <rect x="388" y="118" width="356" height="90" rx="8" class="u-hl"/>
        <text x="566" y="144" class="u-title">$nextTick(() =&gt; ...)</text>
        <text x="566" y="166" class="u-lbl" text-anchor="middle">Menunggu Alpine selesai mem-patch DOM setelah state berubah</text>
        <text x="566" y="184" class="u-sub" text-anchor="middle">Contoh: .focus() pada input yang baru saja tampil lewat x-show</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 5.1</b> — Delapan magic properties inti Alpine.js untuk navigasi DOM, reaktivitas asinkron, dan komunikasi.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Menggunakan $refs, $nextTick, $el, $root, $data, dan $id',
      lang: 'html',
      output: false,
      code: `<div x-data="{
  openSearch: false,
  openAndFocus() {
    this.openSearch = true;
    // DOM baru muncul setelah siklus tick reaktif selesai -> pakai $nextTick!
    this.$nextTick(() => {
      this.$refs.searchBox.focus();
    });
  }
}" x-id="['input-cari']">
  <button @click="openAndFocus()">Buka Pencarian</button>

  <div x-show="openSearch">
    <!-- $id('input-cari') menjamin ID tetap unik meski komponen di-copy berkali-kali -->
    <label :for="$id('input-cari')">Cari Materi:</label>
    <input :id="$id('input-cari')" x-ref="searchBox" type="text" placeholder="Ketik...">
    <button @click="console.log('Root:', $root, 'Self:', $el, 'State:', $data)">
      Inspeksi Scope
    </button>
  </div>
</div>`,
      explain: [
        'Memanggil <code>this.$refs.searchBox.focus()</code> langsung tanpa <code>$nextTick</code> akan gagal ketika elemen sebelumnya masih berstatus <code>display: none</code> dari <code>x-show="false"</code>.',
        '<code>x-id="[\'input-cari\']"</code> berpasangan dengan <code>$id(\'input-cari\')</code> menghasilkan ID unik (misal <code>input-cari-1</code>, <code>input-cari-2</code>) sehingga label dan input tetap terhubung benar pada banyak instance komponen.',
        '<code>$data</code> berguna saat Anda ingin mengoper seluruh objek state komponen ke fungsi helper eksternal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengelola Reaktivitas: Getter, <code>$watch</code>, Array &amp; Object</h3><p>Alpine melacak ketergantungan secara otomatis berbasis JavaScript <code>Proxy</code>. Untuk menjaga kode tetap bersih dan bebas bug, pegang tiga prinsip berikut:</p><ul><li><b>Gunakan Getter untuk Nilai Turunan</b>: alih-alih menyimpan <code>total</code> di state terpisah lalu menyinkronkannya dengan <code>$watch</code>, tulis <code>get total() { return this.items.reduce(...); }</code>. Getter selalu konsisten dan tidak pernah tidak sinkron.</li><li><b>Hindari Infinite Loop di <code>$watch</code></b>: jangan pernah memiliki dua watcher di mana <code>$watch(\'a\', ...)</code> mengubah <code>b</code> dan <code>$watch(\'b\', ...)</code> mengubah <code>a</code> tanpa kondisi penghenti (atau hindari saling ubah sama sekali — cukup hitung satu nilai lewat getter).</li><li><b>Mutasi Array &amp; Object</b>: method array standar seperti <code>push</code>, <code>splice</code>, dan penggantian ulang (<code>this.items = ...</code>) semuanya reaktif di Alpine 3. Untuk object baru pada properti yang belum ada saat inisialisasi, selalu deklarasikan kunci default-nya di awal dalam <code>x-data</code> agar terbaca jelas oleh tipe dan watcher.</li></ul>'
    },
    {
      type: 'example',
      title: 'Getter turunan dan penggunaan $watch yang aman dengan dot-notation',
      lang: 'html',
      output: false,
      code: `<div x-data="{
  items: [
    { name: 'Buku', qty: 1, price: 80000 },
    { name: 'Pena', qty: 2, price: 15000 }
  ],
  filters: { query: '', category: 'all' },
  historyLog: [],
  // Getter: dihitung otomatis saat items berubah, tanpa state ganda
  get subtotal() {
    return this.items.reduce(function (sum, it) { return sum + (it.qty * it.price); }, 0);
  },
  init() {
    // Mendengarkan properti bersarang dengan dot-notation
    this.$watch('filters.query', (newVal, oldVal) => {
      if (newVal !== oldVal) {
        this.historyLog.unshift('Cari: "' + newVal + '" (sebelumnya "' + oldVal + '")');
      }
    });
  }
}">
  <input type="search" x-model.debounce.300ms="filters.query" placeholder="Filter barang...">
  <p>Subtotal: <strong x-text="'Rp ' + subtotal.toLocaleString('id-ID')"></strong></p>
  <ul>
    <template x-for="log in historyLog">
      <li x-text="log"></li>
    </template>
  </ul>
</div>`,
      explain: [
        'Properti <code>get subtotal()</code> selalu mutakhir ketika <code>qty</code> atau <code>items</code> berubah tanpa perlu memanggil fungsi hitung secara manual.',
        '<code>this.$watch(\'filters.query\', (newVal, oldVal) =&gt; ...)</code> menerima parameter nilai baru dan nilai lama, serta mendukung jalur properti bersarang memakai titik.',
        'Perhatikan bahwa <code>$watch</code> memperbarui <code>historyLog</code> (bukan properti yang sedang di-watch), sehingga tidak ada risiko perulangan tak terbatas.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji $nextTick fokus otomatis, getter turunan, dan $watch log',
      lang: 'html',
      hint: 'Klik Buka Panel Edit untuk melihat efek $nextTick memfokuskan input, ubah kuantitas untuk melihat getter subtotal, dan ketik di filter untuk memicu $watch.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
  button { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  input { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  .log { background: #0f172a; color: #7dd3fc; padding: 8px; border-radius: 6px; font-family: ui-monospace, monospace; font-size: 11.5px; min-height: 60px; white-space: pre-wrap; }
</style>
</head>
<body>
<div class="card">
  <button id="tog-btn" class="pri">Buka Panel Edit ($nextTick &rarr; $refs.in.focus())</button>
  <div id="panel" style="display:none;margin-top:8px;">
    <input id="edit-in" type="text" value="Produk Utama" placeholder="Otomatis terfokus...">
  </div>
</div>
<div class="card">
  <span>Harga Satuan: Rp 50.000 &times; Qty: </span>
  <button id="q-dec">-</button> <b id="q-val">2</b> <button id="q-inc">+</button>
  <span style="margin-left:10px;">Getter <code>subtotal</code>: <b id="sub">Rp 100.000</b></span>
</div>
<div class="log" id="wlog">$watch log siap...</div>
<script>
  var state = { open: false, qty: 2, price: 50000 };
  function logW(msg) {
    var b = document.getElementById('wlog');
    b.textContent = msg + '\n' + b.textContent;
  }
  document.getElementById('tog-btn').onclick = function () {
    state.open = !state.open;
    var p = document.getElementById('panel');
    p.style.display = state.open ? 'block' : 'none';
    logW('$watch("open"): ' + (!state.open) + ' -> ' + state.open);
    if (state.open) {
      requestAnimationFrame(function () {
        document.getElementById('edit-in').focus();
        logW('$nextTick: $refs.editInput.focus() dijalankan setelah panel tampil.');
      });
    }
  };
  function updateQty(next) {
    var old = state.qty;
    state.qty = Math.max(1, next);
    document.getElementById('q-val').textContent = state.qty;
    document.getElementById('sub').textContent = 'Rp ' + (state.qty * state.price).toLocaleString('id-ID');
    logW('$watch("qty"): ' + old + ' -> ' + state.qty + ' | getter subtotal = ' + (state.qty * state.price));
  }
  document.getElementById('q-inc').onclick = function () { updateQty(state.qty + 1); };
  document.getElementById('q-dec').onclick = function () { updateQty(state.qty - 1); };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Prioritaskan Getter Sebelum Memakai $watch',
      text: '<p>Banyak pengembang pemula memakai <code>$watch</code> untuk menyinkronkan dua variabel state (misalnya memantau <code>price</code> dan <code>qty</code> lalu menulis ke variabel <code>total</code>). Pola itu rawan lupa inisialisasi awal. Gunakan <code>$watch</code> hanya untuk <b>efek samping</b> (seperti memanggil <code>fetch()</code>, menyimpan ke <code>localStorage</code>, atau mencatat log), sedangkan perhitungan data selalu gunakan <i>getter</i>.</p>'
    },
    {
      type: 'warn',
      title: 'Hati-Hati Menggunakan Arrow Function di Dalam Method x-data',
      text: '<p>Pada method tingkat atas di objek <code>x-data</code> (seperti <code>init()</code> atau <code>save()</code>), gunakan fungsi biasa / shorthand method (<code>save() { this.count++ }</code>), <b>bukan</b> arrow function (<code>save: () =&gt; { this.count++ }</code>), karena arrow function mengikat <code>this</code> ke scope luar (<code>window</code>) bukan objek komponen Alpine. Sebaliknya, di dalam callback seperti <code>this.$nextTick(() =&gt; { ... })</code> atau <code>this.$watch(..., () =&gt; { ... })</code>, arrow function justru membantu menjaga <code>this</code> tetap menunjuk ke komponen.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['$el', 'Magic property yang merujuk pada elemen DOM tempat ekspresi Alpine saat ini berada.'],
        ['$refs', 'Objek berisi referensi ke elemen DOM di dalam komponen yang ditandai dengan atribut x-ref.'],
        ['$root', 'Magic property yang merujuk ke elemen DOM paling terluar (root) milik komponen x-data saat ini.'],
        ['$data', 'Magic property yang mengembalikan objek state reaktif milik scope komponen saat ini.'],
        ['$watch', 'Magic function untuk mengamati perubahan suatu properti state dan menjalankan callback dengan (newVal, oldVal).'],
        ['$nextTick', 'Magic function yang menunda eksekusi callback hingga Alpine selesai memperbarui DOM setelah perubahan state.'],
        ['$id / x-id', 'Pasangan fitur Alpine untuk membangkitkan ID DOM yang dijamin unik per instance komponen (penting untuk aksesibilitas).'],
        ['JavaScript Getter', 'Properti terhitung (get nama() { ... }) pada objek x-data yang otomatis dievaluasi ulang ketika state penyusunnya berubah.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen keranjang belanja yang memiliki array <code>items</code> dan menghitung <code>totalQty</code> serta <code>totalPrice</code> menggunakan JavaScript <i>getter</i> (tanpa menyimpan variabel total terpisah).</li><li>Tambahkan tombol "Tambah Catatan" yang membuka kolom input tersembunyi via <code>x-show</code> lalu memfokuskan input tersebut menggunakan <code>$refs</code> di dalam <code>$nextTick</code>.</li><li>Pasang <code>$watch</code> untuk mencatat riwayat perubahan kata kunci pencarian ke array log, dan pastikan tidak terjadi pembaruan balik yang memicu infinite loop.</li><li><b>Checkpoint:</b> pembaca menguasai kedelapan magic properties Alpine, membedakan kapan memakai <i>getter</i> vs <code>$watch</code>, dan terampil memakai <code>$nextTick</code> + <code>$refs</code> untuk manipulasi DOM pasca-render.</li></ol>'
    }
  ],
  recap: [
    'Alpine menyediakan 8 magic properties inti: <code>$el</code>, <code>$refs</code>, <code>$root</code>, <code>$data</code>, <code>$dispatch</code>, <code>$watch</code>, <code>$nextTick</code>, dan <code>$id</code>.',
    'Gunakan <b>JavaScript getter</b> untuk nilai turunan yang selalu sinkron, dan simpan <code>$watch</code> khusus untuk efek samping (side effect).',
    '<code>$nextTick()</code> memastikan kode manipulasi DOM (seperti <code>.focus()</code> atau mengukur tinggi elemen) berjalan setelah patch reaktif DOM selesai.',
    'Gunakan shorthand method biasa untuk method komponen agar <code>this</code> terikat benar, dan gunakan arrow function pada callback di dalam <code>$watch</code> atau <code>$nextTick</code>.'
  ]
});
