/* ============================================================
   Pelajaran HTMX — 04: Trigger, Debounce, Throttle, dan Live Search
   (Fase 2: Mekanisme Inti HTMX)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'trigger-debounce-live-search',
  title: 'Trigger, Debounce, Throttle, dan Live Search',
  chapter: 'Mekanisme Inti HTMX',
  duration: '20 menit',
  intro: [
    'Setiap elemen HTML memiliki pemicu bawaan (<i>natural trigger</i>) di HTMX: <code>&lt;input&gt;</code> dan <code>&lt;select&gt;</code> dipicu oleh event <code>change</code>, <code>&lt;form&gt;</code> dipicu oleh <code>submit</code>, sedangkan tombol dan elemen lainnya dipicu oleh <code>click</code>. Namun, aplikasi web interaktif menuntut kendali yang jauh lebih kaya — misalnya memanggil server saat pengguna mengetik, saat mouse masuk, atau tepat ketika elemen muncul di layar.',
    'Atribut <code>hx-trigger</code> memberi kendali penuh atas kapan request terjadi. Anda tidak hanya bisa mengganti nama event (<code>keyup</code>, <code>input</code>, <code>mouseenter</code>, <code>focus</code>), tetapi juga menambahkan modifier seperti <code>once</code>, <code>changed</code>, <code>delay</code> (debounce), dan <code>throttle</code> agar server tidak kebanjiran request yang sia-sia.',
    'Di pelajaran ini kita mempelajari event pemicu standar dan modifier-nya, trigger khusus HTMX (<code>load</code>, <code>revealed</code>, <code>intersect</code>), serta merangkainya dalam studi kasus nyata: membangun fitur <b>Live Search</b> yang responsif dan hemat beban server.'
  ],
  objectives: [
    'Mengubah event pemicu bawaan elemen menggunakan atribut hx-trigger beserta multi-event',
    'Menerapkan modifier once, changed, delay (debounce), dan throttle untuk efisiensi request',
    'Menggunakan trigger khusus HTMX (load, revealed, intersect) untuk lazy loading dan infinite scroll',
    'Membangun studi kasus Live Search lengkap dengan input changed delay:500ms, search'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Mengubah Event Pemicu &amp; Menggunakan Modifier <code>hx-trigger</code></h3><p>Sintaks <code>hx-trigger</code> memungkinkan Anda menentukan satu atau beberapa event (dipisahkan koma), lengkap dengan filter kondisi dan modifier perilaku:</p><table><thead><tr><th>Modifier / Bentuk</th><th>Fungsi</th><th>Contoh</th></tr></thead><tbody><tr><td><code>once</code></td><td>Request hanya dijalankan satu kali sepanjang hidup elemen</td><td><code>hx-trigger="mouseenter once"</code></td></tr><tr><td><code>changed</code></td><td>Hanya memicu request jika nilai elemen benar-benar berubah dibanding nilai sebelumnya</td><td><code>hx-trigger="keyup changed"</code></td></tr><tr><td><code>delay:&lt;waktu&gt;</code></td><td><b>Debounce</b>: menunggu pengguna berhenti memicu event selama durasi tertentu sebelum mengirim request</td><td><code>hx-trigger="input changed delay:500ms"</code></td></tr><tr><td><code>throttle:&lt;waktu&gt;</code></td><td><b>Throttle</b>: membatasi maksimal satu request per rentang waktu tertentu meski event terus terjadi</td><td><code>hx-trigger="click throttle:1s"</code></td></tr><tr><td><code>from:&lt;selector&gt;</code></td><td>Mendengarkan event dari elemen lain di halaman (misal <code>from:body</code> atau <code>from:#tombol</code>)</td><td><code>hx-trigger="reloadList from:body"</code></td></tr></tbody></table><p>Memahami perbedaan <b>Debounce (<code>delay</code>)</b> dan <b>Throttle</b> sangat krusial: <code>delay:500ms</code> me-reset timer setiap kali huruf baru diketik (cocok untuk Live Search), sedangkan <code>throttle:1s</code> langsung mengirim yang pertama lalu mengabaikan klik beruntun selama 1 detik (cocok untuk mencegah spam klik atau melacak posisi scroll).</p>'
    },
    {
      type: 'example',
      title: 'Kombinasi event pemicu dan modifier delay, throttle, once, changed',
      lang: 'html',
      output: false,
      code: `<!-- 1. Lazy preview saat kursor menyentuh kartu (cukup sekali saja) -->
<div class="product-card"
     hx-get="/products/10/quick-info"
     hx-trigger="mouseenter once"
     hx-target="find .quick-info">
  <h4>Keyboard Mekanik</h4>
  <div class="quick-info">Arahkan kursor untuk detail stok...</div>
</div>

<!-- 2. Filter JavaScript pada event: hanya kirim jika tombol Ctrl+Enter ditekan -->
<textarea name="note"
          hx-post="/notes/autosave"
          hx-trigger="keyup[ctrlKey&&key=='Enter']">
</textarea>

<!-- 3. Cegah klik spam dengan throttle 2 detik -->
<button hx-post="/reports/export"
        hx-trigger="click throttle:2s"
        hx-target="#export-status">
  Ekspor Laporan
</button>`,
      explain: [
        'Modifier <code>once</code> pada <code>mouseenter</code> memastikan hover berulang pada kartu yang sama tidak mengulang request HTTP yang sudah selesai.',
        'Anda dapat menyisipkan kondisi filter di dalam kurung siku <code>[...]</code> untuk mengecek properti objek event, seperti <code>ctrlKey</code> atau <code>key</code>.',
        '<code>throttle:2s</code> membatasi frekuensi eksekusi maksimal sekali setiap 2 detik apabila tombol ditekan berkali-kali secara cepat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Trigger Khusus HTMX: <code>load</code>, <code>revealed</code>, dan <code>intersect</code></h3><p>Selain event DOM standar, HTMX menyediakan tiga pemicu khusus yang tidak ada di HTML biasa:</p><ul><li><b><code>load</code></b>: dipicu otomatis tepat saat elemen selesai dimuat ke dalam DOM (cocok untuk menampilkan skeleton halaman awal lalu mengisi widget berat secara asinkron).</li><li><b><code>revealed</code></b>: dipicu ketika elemen masuk ke area pandang browser (viewport) saat pengguna menggulir halaman — fondasi utama pola <i>Infinite Scroll</i> dan <i>Lazy Image/Chart Loading</i>.</li><li><b><code>intersect</code></b>: lebih presisi menggunakan IntersectionObserver API, mendukung opsi seperti <code>intersect threshold:0.5</code> (baru terpicu ketika 50% elemen terlihat).</li></ul>'
    },
    {
      type: 'example',
      title: 'Lazy load dashboard dengan load dan infinite scroll dengan revealed',
      lang: 'html',
      output: false,
      code: `<!-- 1. Widget statistik berat dimuat terpisah setelah kerangka halaman tampil -->
<section hx-get="/dashboard/revenue-chart"
         hx-trigger="load delay:100ms"
         hx-swap="outerHTML">
  <p class="skeleton">Memuat grafik pendapatan...</p>
</section>

<!-- 2. Sentinel di akhir daftar: otomatis memuat halaman ke-2 saat di-scroll -->
<div id="feed-list">
  <article>Artikel 1</article>
  <article>Artikel 2</article>
  <div hx-get="/feed?page=2"
       hx-trigger="revealed"
       hx-swap="outerHTML">
    Memuat artikel berikutnya...
  </div>
</div>`,
      explain: [
        'Menggunakan <code>hx-trigger="load"</code> memungkinkan halaman utama merender sangat cepat, sementara bagian yang membutuhkan query database lambat dimuat belakangan.',
        'Pada pola <code>revealed</code> + <code>hx-swap="outerHTML"</code>, elemen pemuat akan digantikan oleh item halaman ke-2 beserta elemen sentinel baru untuk <code>page=3</code> (hingga halaman terakhir tidak lagi menyertakan sentinel).'
      ]
    },
    {
      type: 'text',
      html: '<h3>Studi Kasus: Live Search yang Rapi dan Efisien</h3><p>Fitur pencarian <i>real-time</i> (Live Search) adalah salah satu kegunaan HTMX paling populer. Pola standar terbaiknya adalah <code>hx-trigger="input changed delay:500ms, search"</code>:</p><ul><li><code>input</code> bereaksi terhadap pengetikan, tempel teks (<i>paste</i>), maupun penghapusan karakter.</li><li><code>changed</code> mencegah request baru bila pengguna menekan tombol panah, Shift, atau Tab yang tidak mengubah isi teks.</li><li><code>delay:500ms</code> menunggu pengguna berhenti mengetik setengah detik sebelum mengirim request.</li><li><code>, search</code> memastikan tombol silang (<i>clear</i>) bawaan pada <code>&lt;input type="search"&gt;</code> langsung memicu pencarian ulang tanpa menunggu debounce.</li></ul>'
    },
    {
      type: 'example',
      title: 'Implementasi lengkap Live Search dengan indikator loading',
      lang: 'html',
      output: false,
      code: `<div class="search-box">
  <label for="search-users">Cari Pengguna:</label>
  <input id="search-users"
         type="search"
         name="q"
         placeholder="Ketik nama atau email..."
         hx-get="/users/search"
         hx-trigger="input changed delay:500ms, search"
         hx-target="#search-results"
         hx-indicator="#search-spinner">
  <span id="search-spinner" class="htmx-indicator">Mencari...</span>
</div>

<table class="table">
  <thead>
    <tr><th>Nama</th><th>Email</th><th>Peran</th></tr>
  </thead>
  <tbody id="search-results">
    <tr><td colspan="3">Mulai ketik untuk mencari pengguna.</td></tr>
  </tbody>
</table>`,
      explain: [
        'Karena input memakai <code>name="q"</code> dan atribut <code>hx-get="/users/search"</code>, HTMX otomatis mengirim <code>GET /users/search?q=kata_kunci</code>.',
        'Kombinasi <code>input changed delay:500ms, search</code> menekan jumlah request hingga puluhan kali lipat dibanding memanggil server pada setiap tombol keyboard.',
        'Server cukup mengembalikan kumpulan tag <code>&lt;tr&gt;...&lt;/tr&gt;</code> yang langsung menggantikan isi <code>&lt;tbody id="search-results"&gt;</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji perbedaan Debounce (delay:500ms) vs Tanpa Debounce pada Live Search',
      lang: 'html',
      hint: 'Ketik sebuah kata dengan cepat pada mode Debounce lalu bandingkan jumlah HTTP request yang keluar dibanding mode Tanpa Debounce.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .top { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
  input { flex: 1; min-width: 180px; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; }
  button { border: 1px solid #cbd5e1; background: #fff; padding: 7px 10px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 12px; }
  button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .stats { display: flex; gap: 10px; margin-bottom: 10px; }
  .stat { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; }
  .stat b { font-size: 18px; color: #2563eb; display: block; }
  .res { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; min-height: 75px; }
  .row { padding: 4px 0; border-bottom: 1px solid #f1f5f9; }
</style>
</head>
<body>
<h3>Simulator Live Search: delay:500ms vs Tanpa Debounce</h3>
<div class="top">
  <button id="m-deb" class="on">Mode Debounce (delay:500ms)</button>
  <button id="m-raw">Mode Tanpa Debounce</button>
  <button id="btn-reset">Reset Hitungan</button>
</div>
<div class="top">
  <input id="q" type="search" placeholder="Ketik cepat misal: 'htmx' atau 'swap'...">
</div>
<div class="stats">
  <div class="stat"><b id="c-key">0</b>Event Input Terjadi</div>
  <div class="stat"><b id="c-req">0</b>HTTP Request Terkirim</div>
</div>
<div class="res" id="res">Hasil pencarian akan muncul di sini...</div>
<script>
  var items = ['HTMX Dasar', 'hx-get & hx-post', 'hx-target & hx-swap', 'hx-trigger delay:500ms', 'hx-swap-oob', 'hx-boost History'];
  var useDebounce = true;
  var keyCount = 0;
  var reqCount = 0;
  var timer = null;

  function renderResult(val) {
    reqCount++;
    document.getElementById('c-req').textContent = reqCount;
    var q = val.toLowerCase().trim();
    var matched = [];
    for (var i = 0; i < items.length; i++) {
      if (!q || items[i].toLowerCase().indexOf(q) !== -1) matched.push(items[i]);
    }
    var html = matched.length ? '' : '<em>Tidak ada materi yang cocok.</em>';
    for (var j = 0; j < matched.length; j++) html += '<div class="row">' + matched[j] + '</div>';
    document.getElementById('res').innerHTML = html;
  }

  document.getElementById('q').oninput = function () {
    var val = this.value;
    keyCount++;
    document.getElementById('c-key').textContent = keyCount;
    if (useDebounce) {
      clearTimeout(timer);
      document.getElementById('res').innerHTML = '<em>Menunggu 500ms setelah berhenti mengetik...</em>';
      timer = setTimeout(function () { renderResult(val); }, 500);
    } else {
      renderResult(val);
    }
  };

  document.getElementById('m-deb').onclick = function () {
    useDebounce = true; this.className = 'on'; document.getElementById('m-raw').className = '';
  };
  document.getElementById('m-raw').onclick = function () {
    useDebounce = false; this.className = 'on'; document.getElementById('m-deb').className = '';
  };
  document.getElementById('btn-reset').onclick = function () {
    keyCount = 0; reqCount = 0;
    document.getElementById('q').value = '';
    document.getElementById('c-key').textContent = '0';
    document.getElementById('c-req').textContent = '0';
    document.getElementById('res').textContent = 'Hasil pencarian akan muncul di sini...';
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Pilih Event input Dibanding keyup untuk Kolom Pencarian',
      text: '<p>Event <code>keyup</code> tidak terpanggil ketika pengguna menempelkan teks (<i>paste</i>) memakai klik kanan mouse, memakai pengisian otomatis browser, atau menghapus lewat menu konteks. Event <code>input</code> menangani semua perubahan nilai input secara konsisten baik dari keyboard, mouse, maupun layar sentuh.</p>'
    },
    {
      type: 'warn',
      title: 'Hati-Hati Menulis Kondisi Filter di hx-trigger',
      text: '<p>Di dalam ekspresi filter seperti <code>hx-trigger="keyup[key==\'Enter\']"</code>, gunakan operator standar JavaScript tanpa karakter spasi yang salah atau tanda kutip bertabrakan dengan atribut HTML. Selain itu, hindari memakai <code>hx-trigger="load"</code> pada elemen yang menggantikan dirinya sendiri dengan konten yang masih memiliki <code>hx-trigger="load"</code> — itu akan memicu perulangan request tanpa henti!</p>'
    },
    {
      type: 'vocab',
      items: [
        ['hx-trigger', 'Atribut HTMX yang menentukan event apa yang memicu pengiriman HTTP request.'],
        ['Natural Trigger', 'Pemicu bawaan elemen saat hx-trigger tidak diisi (change untuk input/select, submit untuk form, click untuk lainnya).'],
        ['Debounce (delay)', 'Menunda eksekusi request hingga jeda waktu tertentu berlalu tanpa event baru muncul.'],
        ['Throttle', 'Membatasi laju eksekusi agar maksimal terjadi satu request dalam selang waktu yang ditentukan.'],
        ['Modifier once', 'Memastikan trigger hanya berjalan satu kali saja lalu tidak memicu request lagi.'],
        ['Modifier changed', 'Mencegah request dikirim apabila nilai elemen pemicu sama dengan nilai sebelumnya.'],
        ['Trigger load', 'Event khusus HTMX yang langsung menembak request begitu elemen dimuat ke DOM.'],
        ['Trigger revealed / intersect', 'Event khusus HTMX yang berjalan saat elemen masuk ke area terlihat (viewport) pengguna.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen Live Search produk menggunakan <code>hx-get</code>, <code>hx-trigger="input changed delay:500ms, search"</code>, dan <code>hx-target</code>. Uji dengan mengetik cepat lalu menekan tombol silang clear.</li><li>Tambahkan sebuah widget statistik di bawah lipatan halaman (<i>below the fold</i>) yang hanya dimuat dari server ketika pengguna menggulir sampai ke elemen tersebut menggunakan <code>hx-trigger="revealed"</code>.</li><li>Pasang tombol "Kirim Ulang Kode OTP" dengan <code>hx-trigger="click throttle:5s"</code> dan perhatikan di tab Network bahwa klik beruntun di bawah 5 detik tidak mengirim request ganda.</li><li><b>Checkpoint:</b> pembaca menguasai pengaturan <code>hx-trigger</code>, mampu membedakan debounce dan throttle, menggunakan <code>load</code>/<code>revealed</code>/<code>intersect</code>, serta merangkai fitur Live Search yang hemat beban server.</li></ol>'
    }
  ],
  recap: [
    '<code>hx-trigger</code> mengganti pemicu bawaan elemen menjadi event DOM apa pun serta mendukung beberapa event yang dipisah koma.',
    'Modifier <code>once</code>, <code>changed</code>, <code>delay:&lt;waktu&gt;</code> (debounce), dan <code>throttle:&lt;waktu&gt;</code> mengendalikan kapan dan seberapa sering request dikirim.',
    'Pemicu khusus <code>load</code>, <code>revealed</code>, dan <code>intersect</code> memudahkan pola lazy loading dan infinite scroll tanpa menulis IntersectionObserver manual.',
    'Kombinasi <code>hx-trigger="input changed delay:500ms, search"</code> adalah pola standar emas untuk membangun fitur Live Search.'
  ]
});
