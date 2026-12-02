/* ============================================================
   Pelajaran HTMX — 09: Event Lifecycle dan Integrasi JavaScript
   (Fase 5: Ekosistem, Keamanan & Arsitektur)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'event-lifecycle-integrasi-js',
  title: 'Event Lifecycle dan Integrasi JavaScript',
  chapter: 'Ekosistem, Keamanan & Arsitektur',
  duration: '20 menit',
  intro: [
    'Memilih HTMX bukan berarti membuang JavaScript sepenuhnya. Ada interaksi yang memang murni bersifat lokal di sisi klien — seperti membuka menu dropdown, menggeser urutan kartu (drag-and-drop), menampilkan grafik interaktif, atau memilih tanggal lewat kalender <i>date picker</i>. Kekuatan HTMX justru terletak pada kemampuannya bekerja harmonis bersama JavaScript dan library pihak ketiga.',
    'Setiap kali HTMX memproses request dan menyisipkan fragmen HTML baru ke dalam DOM, ia memancarkan rangkaian <b>HTMX Events</b> yang terstruktur: mulai dari <code>htmx:configRequest</code>, <code>htmx:beforeRequest</code>, <code>htmx:beforeSwap</code>, <code>htmx:afterSwap</code>, <code>htmx:afterSettle</code>, hingga <code>htmx:load</code>.',
    'Di pelajaran ini kita mempelajari kegunaan tiap event lifecycle tersebut, cara menginisialisasi ulang library eksternal (seperti SortableJS, Flatpickr, Chart.js, atau Select2) melalui <code>htmx.onLoad(...)</code> pada elemen hasil swap, serta pola kolaborasi HTMX dengan Micro-JS seperti <b>Alpine.js</b> atau <b>Hyperscript</b>.'
  ],
  objectives: [
    'Memahami urutan dan peran event lifecycle HTMX (configRequest, beforeRequest, beforeSwap, afterSwap, afterSettle, load)',
    'Menginisialisasi library JavaScript pihak ketiga pada konten baru menggunakan htmx.onLoad(...)',
    'Mengolaborasikan HTMX dengan Micro-JS (Alpine.js atau Hyperscript) untuk client-side state tanpa request server',
    'Menghindari kebocoran memori (memory leak) dan duplikasi listener saat elemen di-swap berulang kali'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Memahami Rangkaian Event Lifecycle HTMX</h3><p>Setiap siklus interaksi HTMX memancarkan event DOM standar (menggunakan <code>CustomEvent</code> yang bisa didengarkan via <code>addEventListener</code> atau <code>htmx.on</code>). Berikut urutan lengkap event inti yang paling sering dipakai:</p><table><thead><tr><th>Nama Event</th><th>Waktu Terpicu</th><th>Penggunaan Umum</th></tr></thead><tbody><tr><td><code>htmx:configRequest</code></td><td>Sebelum request dikirim (saat parameter &amp; header dirakit)</td><td>Menyuntikkan header CSRF token atau parameter global</td></tr><tr><td><code>htmx:beforeRequest</code></td><td>Tepat sebelum XHR terbuka</td><td>Validasi kustom atau membatalkan request via <code>evt.preventDefault()</code></td></tr><tr><td><code>htmx:beforeSwap</code></td><td>Setelah respons diterima, sebelum DOM diubah</td><td>Mengizinkan swap status <code>422</code> atau memodifikasi teks respons</td></tr><tr><td><code>htmx:afterSwap</code></td><td>Tepat setelah fragmen baru masuk ke DOM</td><td>Membuka <code>&lt;dialog&gt;</code>, fokus ke input tertentu, scroll manual</td></tr><tr><td><code>htmx:afterSettle</code></td><td>Setelah transisi/settle selesai</td><td>Mengukur dimensi final elemen sesudah animasi</td></tr><tr><td><code>htmx:load</code></td><td>Pada setiap elemen baru yang masuk (termasuk muat halaman awal)</td><td>Titik utama inisialisasi library JS pihak ketiga via <code>htmx.onLoad</code></td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Menginisialisasi library pihak ketiga dengan htmx.onLoad(...)',
      lang: 'javascript',
      output: false,
      code: `// Jalankan otomatis saat halaman pertama dimuat DAN setiap kali HTMX menukar DOM baru
htmx.onLoad(function (content) {
  // 1. Inisialisasi datepicker (Flatpickr) hanya di dalam subtree baru "content"
  var dateInputs = content.querySelectorAll('.js-datepicker');
  dateInputs.forEach(function (el) {
    if (!el._flatpickr) {
      flatpickr(el, { dateFormat: 'Y-m-d' });
    }
  });

  // 2. Inisialisasi drag-and-drop Kanban (SortableJS) lalu kirim urutan baru ke HTMX
  var boards = content.querySelectorAll('.kanban-column');
  boards.forEach(function (col) {
    new Sortable(col, {
      group: 'kanban',
      animation: 150,
      onEnd: function (evt) {
        // Memicu event kustom yang didengar oleh hx-trigger atau memanggil htmx.ajax
        htmx.ajax('PATCH', '/tasks/' + evt.item.dataset.id + '/move', {
          values: { column: evt.to.dataset.column },
          swap: 'none'
        });
      }
    });
  });
});`,
      explain: [
        'Parameter <code>content</code> di dalam <code>htmx.onLoad(fn)</code> menunjuk ke <code>document.body</code> saat halaman awal dimuat, lalu menunjuk ke elemen baru hasil swap saat request HTMX berikutnya — sehingga Anda tidak menginisialisasi ulang seluruh halaman.',
        'Memeriksa flag seperti <code>if (!el._flatpickr)</code> mencegah inisialisasi ganda apabila elemen induk ikut diproses.',
        'Fungsi <code>htmx.ajax(method, url, options)</code> menjembatani event JavaScript dari library eksternal (seperti selesainya drag-and-drop SortableJS) kembali ke alur server HTMX.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kolaborasi HTMX + Micro-JS (Alpine.js &amp; Hyperscript)</h3><p>Aturan emas arsitektur hypermedia adalah: <b>HTMX mengurus komunikasi ke server, sedangkan Micro-JS (Alpine.js atau Hyperscript) mengurus state UI lokal di browser</b>. Contoh interaksi murni sisi klien yang tidak layak memanggil server:</p><ul><li>Membuka/menutup menu dropdown atau sidebar mobile.</li><li>Menyalin teks ke clipboard dan mengubah label tombol menjadi "Tersalin!".</li><li>Menghitung sisa karakter di textarea secara langsung atau mengganti tab statis.</li></ul><p>Kelebihan Alpine.js dan Hyperscript adalah keduanya bersifat deklaratif langsung di atribut HTML (<i>Locality of Behavior</i>) dan otomatis aktif kembali pada fragmen HTML baru hasil swap HTMX (via MutationObserver bawaan keduanya).</p>'
    },
    {
      type: 'example',
      title: 'Kolaborasi HTMX dengan Alpine.js dan Hyperscript dalam satu komponen',
      lang: 'html',
      output: false,
      code: `<!-- 1. Kolaborasi HTMX + Alpine.js: dropdown lokal + fetch detail server -->
<div x-data="{ open: false, copied: false }" class="card">
  <button type="button" @click="open = !open">
    <span x-text="open ? 'Tutup Opsi' : 'Buka Opsi'"></span>
  </button>

  <div x-show="open" x-transition>
    <!-- Aksi ke server tetap memakai HTMX -->
    <button hx-post="/items/9/duplicate"
            hx-target="#item-list"
            hx-swap="beforeend"
            @click="open = false">
      Duplikat di Server
    </button>
    <button type="button" @click="navigator.clipboard.writeText('ITEM-9'); copied = true">
      <span x-text="copied ? 'Kode Tersalin!' : 'Salin Kode'"></span>
    </button>
  </div>
</div>

<!-- 2. Alternatif Hyperscript (_="..." ): menghapus alert dengan animasi lokal -->
<div class="toast" _="on load wait 3s then transition opacity to 0 then remove me">
  Data berhasil disimpan!
</div>`,
      explain: [
        'Buka-tutup menu <code>open</code> dan status <code>copied</code> ditangani instan oleh Alpine.js tanpa menyentuh jaringan.',
        'Saat tombol "Duplikat di Server" diklik, HTMX mengirim request ke server sementara Alpine langsung menutup menu dropdown.',
        'Pada contoh Hyperscript, toast notifikasi yang dikirim server otomatis menghilang sendiri setelah 3 detik tanpa menulis blok skrip terpisah.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: pantau Event Lifecycle HTMX dan uji htmx.onLoad re-init',
      lang: 'html',
      hint: 'Klik tombol Simulasi Swap untuk memicu urutan event configRequest -> beforeRequest -> beforeSwap -> afterSwap -> afterSettle -> load dan melihat re-inisialisasi komponen.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
  button { padding: 7px 11px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #2563eb; border-color: #2563eb; color: #fff; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .log { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 11.5px; min-height: 120px; white-space: pre-wrap; }
  .widget { border: 1px dashed #2563eb; padding: 8px; border-radius: 6px; background: #eff6ff; margin-top: 6px; }
</style>
</head>
<body>
<div class="bar">
  <button id="sim-swap" class="pri">Simulasi Swap Partial + Widget JS</button>
  <button id="sim-clear">Bersihkan Log</button>
</div>
<div class="grid">
  <div class="card">
    <b>DOM Target (#widget-host)</b>
    <div id="widget-host">
      <div class="widget">Widget v1 — Inisialisasi JS: <b id="init-badge">1x</b></div>
    </div>
    <p style="font-size:12px;color:#475569;margin-top:8px;">Client-side Alpine-style toggle:
      <button id="local-tog">Buka Panel Lokal</button>
    </p>
    <div id="local-panel" style="display:none;background:#f1f5f9;padding:6px;border-radius:6px;font-size:12px;">Panel ini dikelola client-side state tanpa request server.</div>
  </div>
  <div class="log" id="elog">Log HTMX Event Lifecycle...</div>
</div>
<script>
  var ver = 1;
  function logEvent(name, detail) {
    var box = document.getElementById('elog');
    box.textContent += '[' + name + '] ' + detail + '\n';
  }
  document.getElementById('sim-swap').onclick = function () {
    ver++;
    document.getElementById('elog').textContent = '';
    logEvent('1. htmx:configRequest', 'Tambah header X-CSRF-Token');
    setTimeout(function () {
      logEvent('2. htmx:beforeRequest', 'Membuka XHR GET /widgets/' + ver);
    }, 150);
    setTimeout(function () {
      logEvent('3. htmx:beforeSwap', 'Status 200 OK (shouldSwap = true)');
    }, 350);
    setTimeout(function () {
      document.getElementById('widget-host').innerHTML =
        '<div class="widget" data-need-init="1">Widget v' + ver + ' — Inisialisasi JS: <b class="st">Menunggu...</b></div>';
      logEvent('4. htmx:afterSwap', 'Fragmen baru masuk ke #widget-host');
    }, 550);
    setTimeout(function () {
      logEvent('5. htmx:afterSettle', 'Transisi settle selesai');
    }, 750);
    setTimeout(function () {
      var st = document.querySelector('#widget-host .st');
      if (st) st.textContent = 'Aktif (htmx.onLoad selesai)';
      logEvent('6. htmx:load', 'Library pihak ketiga diinisialisasi ulang pada subtree baru');
    }, 950);
  };
  document.getElementById('sim-clear').onclick = function () {
    document.getElementById('elog').textContent = '';
  };
  document.getElementById('local-tog').onclick = function () {
    var p = document.getElementById('local-panel');
    var shown = p.style.display === 'block';
    p.style.display = shown ? 'none' : 'block';
    this.textContent = shown ? 'Buka Panel Lokal' : 'Tutup Panel Lokal';
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Event Delegation Sebelum Menulis Listener per Tombol',
      text: '<p>Jika Anda perlu memasang handler klik khusus di JavaScript untuk elemen yang sering muncul dan hilang akibat swap HTMX, pasang <i>event listener</i> pada kontainer statis induk (atau <code>document.body</code>) dengan mengecek <code>evt.target.closest(...)</code>. Dengan delegasi event, Anda tidak perlu memasang ulang listener setiap kali <code>htmx:afterSwap</code> terjadi.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Inisialisasi Ulang Seluruh document di htmx.onLoad',
      text: '<p>Di dalam callback <code>htmx.onLoad(function(content) { ... })</code>, selalu jalankan <code>content.querySelectorAll(...)</code> — bukan <code>document.querySelectorAll(...)</code>. Menggunakan <code>document</code> akan menginisialisasi ulang chart, kalender, atau editor teks pada elemen lama yang tidak ikut di-swap, yang berisiko menggandakan UI widget atau menyebabkan kebocoran memori.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['htmx:configRequest', 'Event yang berjalan sebelum request dikirim, ideal untuk menyuntikkan header atau parameter global.'],
        ['htmx:beforeRequest', 'Event tepat sebelum koneksi jaringan dibuka; dapat membatalkan request dengan preventDefault().'],
        ['htmx:beforeSwap', 'Event sesudah respons diterima dan sebelum DOM ditukar, untuk mengatur izin swap atau mengubah konten respons.'],
        ['htmx:afterSwap', 'Event segera setelah HTML baru ditempatkan di DOM target.'],
        ['htmx:afterSettle', 'Event di akhir siklus settle setelah animasi/transisi CSS selesai diterapkan.'],
        ['htmx.onLoad', 'Helper resmi HTMX yang memanggil fungsi inisialisasi pada muat halaman awal dan setiap fragmen baru hasil swap.'],
        ['htmx.ajax', 'API JavaScript HTMX untuk memicu request HTMX secara terprogram dari skrip atau callback library eksternal.'],
        ['Alpine.js / Hyperscript', 'Library Micro-JS deklaratif yang ideal dipadukan dengan HTMX untuk mengelola client-side UI state ringan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pasang listener untuk mencatat seluruh urutan event lifecycle (<code>configRequest</code> sampai <code>afterSettle</code>) di console browser saat menekan sebuah tombol <code>hx-get</code>.</li><li>Simulasikan integrasi library pihak ketiga (misalnya datepicker atau tooltip) menggunakan <code>htmx.onLoad(function(elt) { ... })</code> pada konten yang baru dimuat lewat tab dinamis, dan pastikan elemen di luar tab tidak terinisialisasi ganda.</li><li>Buat komponen kartu yang menggunakan Alpine.js (atau JS lokal sederhana) untuk toggle detail lokal, dan HTMX untuk tombol hapus/arsip ke server.</li><li><b>Checkpoint:</b> pembaca memahami seluruh event lifecycle HTMX, terampil menghubungkan library JS eksternal lewat <code>htmx.onLoad</code> dan <code>htmx.ajax</code>, serta mampu memisahkan state lokal dan state server secara bersih.</li></ol>'
    }
  ],
  recap: [
    'Siklus event HTMX (<code>configRequest</code>, <code>beforeRequest</code>, <code>beforeSwap</code>, <code>afterSwap</code>, <code>afterSettle</code>, <code>load</code>) memberi kendali penuh atas setiap tahap request dan pembaruan DOM.',
    '<code>htmx.onLoad(function(content) { ... })</code> adalah cara standar menginisialisasi ulang library JS pihak ketiga hanya pada fragmen DOM baru.',
    '<code>htmx.ajax()</code> memungkinkan integrasi dua arah antara callback JS eksternal (seperti SortableJS) dan endpoint HTML partial server.',
    'Padukan HTMX (server state) dengan Micro-JS seperti <b>Alpine.js</b> atau <b>Hyperscript</b> (client-side UI state) agar aplikasi tetap ringan dan deklaratif.'
  ]
});
