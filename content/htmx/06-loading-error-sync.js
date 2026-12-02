/* ============================================================
   Pelajaran HTMX — 06: Loading State, Error Handling, dan Sinkronisasi Request
   (Fase 3: Interaksi Form & UX)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'loading-error-sync',
  title: 'Loading State, Error Handling, dan Sinkronisasi Request',
  chapter: 'Interaksi Form & UX',
  duration: '22 menit',
  intro: [
    'Salah satu perbedaan besar antara aplikasi web amatir dan aplikasi siap produksi terletak pada bagaimana aplikasi bersikap saat jaringan lambat, pengguna menekan tombol dua kali berturut-turut, atau server mengalami kegagalan (<code>4xx</code>/<code>5xx</code>). Tanpa umpan balik visual yang jelas, pengguna akan mengira tombol rusak lalu menekan berulang kali.',
    'HTMX mempermudah pengelolaan UX asinkron secara deklaratif: class otomatis <code>.htmx-request</code> dan atribut <code>hx-indicator</code> untuk spinner/skeleton, <code>hx-disabled-elt</code> untuk menonaktifkan tombol selama request berjalan, serta <code>hx-sync</code> untuk membereskan <i>race condition</i> ketika beberapa request saling bertabrakan.',
    'Di pelajaran ini kita mempelajari semua mekanisme loading dan proteksi double-submit tersebut, membedah strategi sinkronisasi <code>hx-sync</code> (<code>abort</code>, <code>drop</code>, <code>queue</code>, <code>replace</code>), dan menangani error HTTP <code>4xx</code>/<code>5xx</code> dengan elegan melalui event <code>htmx:responseError</code> maupun ekstensi <code>response-targets</code>.'
  ],
  objectives: [
    'Menampilkan spinner atau skeleton loading menggunakan hx-indicator dan kelas CSS .htmx-request',
    'Mencegah double-submit dengan menonaktifkan tombol atau input lewat hx-disabled-elt',
    'Mengatasi race condition antar request menggunakan hx-sync (abort, drop, queue, replace)',
    'Menangani error respons 4xx dan 5xx secara anggun lewat htmx:responseError dan ekstensi response-targets'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Indikator Loading (<code>hx-indicator</code>) &amp; Mencegah Double-Submit (<code>hx-disabled-elt</code>)</h3><p>Selama request HTMX berlangsung, HTMX otomatis menambahkan kelas CSS <code>.htmx-request</code> ke elemen pemicu (atau ke elemen yang ditunjuk oleh <code>hx-indicator</code>) dan mencabutnya kembali ketika respons tiba. HTMX juga menyertakan gaya bawaan sehingga elemen berkelas <code>.htmx-indicator</code> tersembunyi (<code>opacity: 0</code>) dan tampil ketika kelas <code>.htmx-request</code> aktif.</p><p>Untuk mencegah pengguna mengirimkan form pembayaran atau pembuatan data dua kali saat koneksi lambat, tambahkan <code>hx-disabled-elt="this"</code> (pada tombol) atau <code>hx-disabled-elt="find button"</code> (pada form). Selama request aktif, atribut <code>disabled</code> dipasang otomatis dan dilepas kembali begitu request selesai.</p>'
    },
    {
      type: 'example',
      title: 'Kombinasi hx-indicator, kelas .htmx-request, dan hx-disabled-elt',
      lang: 'html',
      output: false,
      code: `<style>
  .spinner { display: none; }
  .htmx-request .spinner,
  .htmx-request.spinner { display: inline-block; }
  button:disabled { opacity: 0.6; cursor: not-allowed; }
</style>

<form hx-post="/orders"
      hx-target="#order-summary"
      hx-indicator="#order-btn"
      hx-disabled-elt="find button, find input">
  <input type="text" name="product_code" placeholder="Kode Produk" required>
  <button id="order-btn" type="submit">
    <span class="btn-label">Buat Pesanan</span>
    <span class="spinner">Memproses...</span>
  </button>
</form>

<div id="order-summary"></div>`,
      explain: [
        'Memakai <code>display: none</code> dan <code>display: inline-block</code> saat <code>.htmx-request</code> aktif menjaga spinner tidak memakan ruang tata letak sebelum tombol ditekan.',
        'Atribut <code>hx-disabled-elt="find button, find input"</code> menonaktifkan seluruh input dan tombol di dalam form sehingga pengguna tidak bisa mengubah data atau menekan submit ulang di tengah proses.',
        'Jika Anda ingin skeleton loading muncul di area target, arahkan <code>hx-indicator="#skeleton-box"</code>.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Sinkronisasi Request (<code>hx-sync</code>) untuk Mengatasi Race Condition</h3><p>Bayangkan sebuah kolom pencarian berada di dalam form yang sama dengan tombol Simpan, atau pengguna mengetik cepat lalu menekan Submit sebelum request validasi selesai. Tanpa sinkronisasi, respons request lama yang datang terlambat bisa menimpa hasil request terbaru (<i>race condition</i>).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Empat strategi sinkronisasi request hx-sync">
        <rect x="16" y="16" width="172" height="172" rx="8" class="u-hl"/>
        <text x="102" y="42" class="u-title">abort</text>
        <text x="102" y="64" class="u-lbl" text-anchor="middle">Request baru</text>
        <text x="102" y="80" class="u-lbl" text-anchor="middle">MEMBATALKAN</text>
        <text x="102" y="96" class="u-lbl" text-anchor="middle">request lama</text>
        <text x="102" y="128" class="u-sub" text-anchor="middle">Contoh: form submit</text>
        <text x="102" y="144" class="u-sub" text-anchor="middle">batalkan validasi</text>

        <rect x="200" y="16" width="172" height="172" rx="8" class="u-box"/>
        <text x="286" y="42" class="u-title">drop</text>
        <text x="286" y="64" class="u-lbl" text-anchor="middle">Request baru</text>
        <text x="286" y="80" class="u-lbl" text-anchor="middle">DIABAIKAN</text>
        <text x="286" y="96" class="u-lbl" text-anchor="middle">jika lama aktif</text>
        <text x="286" y="128" class="u-sub" text-anchor="middle">Contoh: klik ganda</text>
        <text x="286" y="144" class="u-sub" text-anchor="middle">pada aksi simpan</text>

        <rect x="384" y="16" width="172" height="172" rx="8" class="u-box"/>
        <text x="470" y="42" class="u-title">replace</text>
        <text x="470" y="64" class="u-lbl" text-anchor="middle">Mirip abort:</text>
        <text x="470" y="80" class="u-lbl" text-anchor="middle">batalkan lama lalu</text>
        <text x="470" y="96" class="u-lbl" text-anchor="middle">jalankan baru</text>
        <text x="470" y="128" class="u-sub" text-anchor="middle">Contoh: live search</text>
        <text x="470" y="144" class="u-sub" text-anchor="middle">atau filter cepat</text>

        <rect x="568" y="16" width="176" height="172" rx="8" class="u-box"/>
        <text x="656" y="42" class="u-title">queue [all|first|last]</text>
        <text x="656" y="64" class="u-lbl" text-anchor="middle">Request baru</text>
        <text x="656" y="80" class="u-lbl" text-anchor="middle">MENGANTRI</text>
        <text x="656" y="96" class="u-lbl" text-anchor="middle">sampai lama selesai</text>
        <text x="656" y="128" class="u-sub" text-anchor="middle">Contoh: autosave</text>
        <text x="656" y="144" class="u-sub" text-anchor="middle">queue last</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 6.1</b> — Empat strategi utama <code>hx-sync</code> untuk menjaga urutan dan konsistensi request bersamaan.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Menggunakan hx-sync untuk mencegah tabrakan validasi dan submit form',
      lang: 'html',
      output: false,
      code: `<!-- Jika form disubmit saat validasi username masih berjalan, batalkan validasi! -->
<form hx-post="/accounts" hx-sync="this:replace">
  <input type="text"
         name="username"
         hx-post="/accounts/check-username"
         hx-trigger="change"
         hx-sync="closest form:abort"
         hx-target="#username-status">
  <span id="username-status"></span>

  <button type="submit">Simpan Akun</button>
</form>

<!-- Pada tombol autosave: antrikan hanya perubahan terakhir -->
<textarea name="draft"
          hx-post="/notes/1/save"
          hx-trigger="keyup changed delay:500ms"
          hx-sync="this:queue last"></textarea>`,
      explain: [
        '<code>hx-sync="closest form:abort"</code> pada input membuat submit form selalu menang: jika form disubmit, request cek username yang masih menggantung otomatis di-abort.',
        'Pada <code>textarea</code> autosave, <code>queue last</code> memastikan penyimpanan tidak tumpang tindih dan jika ada beberapa perubahan selama request berjalan, hanya versi terakhir yang dikirim sesudahnya.',
        'Atribut <code>hx-sync</code> menerima format <code>&lt;selector-elemen-penjaga&gt;:&lt;strategi&gt;</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Error Handling: Menangani Status HTTP <code>4xx</code>, <code>5xx</code>, dan Jaringan Putus</h3><p>Jangan biarkan aplikasi diam saja saat server membalas error <code>404</code>, <code>500</code>, atau saat internet pengguna terputus. HTMX menyediakan dua pendekatan utama:</p><ul><li><b>Event global JavaScript</b>: dengarkan <code>htmx:responseError</code> (server merespons status <code>4xx</code>/<code>5xx</code>) dan <code>htmx:sendError</code> (jaringan terputus/timeout) pada <code>document.body</code> untuk memunculkan banner atau toast error yang jelas.</li><li><b>Ekstensi resmi <code>response-targets</code></b>: mengarahkan respons berdasarkan kode status secara deklaratif langsung di HTML, seperti <code>hx-target-500="#error-banner"</code> atau <code>hx-target-4*="closest .form-errors"</code>.</li></ul>'
    },
    {
      type: 'example',
      title: 'Menangani error 4xx/5xx via htmx:responseError dan ekstensi response-targets',
      lang: 'html',
      output: false,
      code: `<!-- Pendekatan 1: Global listener untuk htmx:responseError & htmx:sendError -->
<div id="global-alert" role="alert" style="display:none"></div>
<script>
  document.body.addEventListener('htmx:responseError', function (evt) {
    var box = document.getElementById('global-alert');
    box.style.display = 'block';
    box.textContent = 'Terjadi kesalahan server (' + evt.detail.xhr.status + '). Silakan coba lagi.';
  });
  document.body.addEventListener('htmx:sendError', function () {
    var box = document.getElementById('global-alert');
    box.style.display = 'block';
    box.textContent = 'Koneksi jaringan terputus. Periksa internet Anda.';
  });
</script>

<!-- Pendekatan 2: Deklaratif memakai ekstensi response-targets -->
<div hx-ext="response-targets">
  <div id="server-error-box"></div>
  <form hx-post="/checkout"
        hx-target="#receipt"
        hx-target-422="#validation-errors"
        hx-target-5*="#server-error-box">
    <div id="validation-errors"></div>
    <button type="submit">Bayar</button>
  </form>
  <div id="receipt"></div>
</div>`,
      explain: [
        '<code>htmx:responseError</code> memudahkan pembuatan penangan error terpusat satu tempat untuk seluruh halaman.',
        'Ekstensi <code>response-targets</code> (<code>hx-ext="response-targets"</code>) mendukung wildcard seperti <code>hx-target-5*</code> (semua status 500-599) dan <code>hx-target-4*</code> sehingga error validasi dan error server tidak menimpa kontainer sukses.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji hx-disabled-elt, hx-sync (abort/drop/queue), dan error handling',
      lang: 'html',
      hint: 'Klik tombol Kirim Pesanan berkali-kali dengan cepat atau uji simulasi error 500 dan mode hx-sync untuk melihat cara kerja proteksinya.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; align-items: center; }
  select, button { padding: 7px 11px; border-radius: 6px; font-size: 12px; font-weight: 600; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; }
  button.primary { background: #2563eb; border-color: #2563eb; color: #fff; }
  button.err { background: #dc2626; border-color: #dc2626; color: #fff; }
  button:disabled { opacity: 0.55; cursor: not-allowed; }
  .alert { padding: 8px 10px; border-radius: 6px; margin-bottom: 8px; display: none; font-size: 12px; }
  .alert.bad { display: block; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
  .alert.ok { display: block; background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
  .log { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 11.5px; min-height: 90px; white-space: pre-wrap; }
</style>
</head>
<body>
<div class="row">
  <label>Strategi hx-sync:
    <select id="sync-mode">
      <option value="drop">drop (abaikan klik saat aktif)</option>
      <option value="abort">abort / replace (batalkan lama)</option>
      <option value="queue">queue (antrikan berurutan)</option>
    </select>
  </label>
  <button id="btn-ok" class="primary">Kirim Request (1.2s)</button>
  <button id="btn-500" class="err">Simulasi HTTP 500</button>
</div>
<div id="banner" class="alert"></div>
<div class="log" id="log">Siap menguji request lifecycle...</div>
<script>
  var active = false;
  var reqId = 0;
  var activeTimer = null;
  var queued = false;

  function appendLog(msg) {
    var el = document.getElementById('log');
    el.textContent = msg + '\n' + el.textContent;
  }

  function runRequest(forceErr) {
    var mode = document.getElementById('sync-mode').value;
    var btn = document.getElementById('btn-ok');
    var banner = document.getElementById('banner');
    banner.className = 'alert';

    if (active) {
      if (mode === 'drop') {
        appendLog('[hx-sync:drop] Request baru diabaikan karena request sebelumnya masih berjalan.');
        return;
      } else if (mode === 'abort') {
        clearTimeout(activeTimer);
        appendLog('[hx-sync:abort] Request lama dibatalkan!');
      } else if (mode === 'queue') {
        queued = true;
        appendLog('[hx-sync:queue] Request baru masuk antrean...');
        return;
      }
    }

    reqId++;
    var myId = reqId;
    active = true;
    if (mode === 'drop') btn.disabled = true;
    btn.textContent = 'Memproses #' + myId + '...';
    appendLog('-> Request #' + myId + ' dimulai (.htmx-request aktif)');

    activeTimer = setTimeout(function () {
      active = false;
      btn.disabled = false;
      btn.textContent = 'Kirim Request (1.2s)';
      if (forceErr) {
        banner.className = 'alert bad';
        banner.textContent = 'htmx:responseError -> Server mengembalikan HTTP 500 Internal Server Error.';
        appendLog('<- Request #' + myId + ' GAGAL (500)');
      } else {
        banner.className = 'alert ok';
        banner.textContent = 'Request #' + myId + ' sukses (200 OK) — DOM diperbarui.';
        appendLog('<- Request #' + myId + ' SELESAI (200 OK)');
      }
      if (queued) {
        queued = false;
        appendLog('[hx-sync:queue] Menjalankan antrean berikutnya...');
        runRequest(false);
      }
    }, 1200);
  }

  document.getElementById('btn-ok').onclick = function () { runRequest(false); };
  document.getElementById('btn-500').onclick = function () { runRequest(true); };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan CSS Transition Delay untuk Menghindari Kedipan Spinner',
      text: '<p>Untuk request lokal atau API sangat cepat di bawah 150ms, menampilkan lalu langsung menyembunyikan spinner dapat membuat tampilan berkedip. Anda bisa memakai <code>transition: opacity 200ms ease-in 150ms</code> pada <code>.htmx-indicator</code> sehingga indikator hanya muncul apabila request memakan waktu lebih dari 150ms.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Mengganti hx-disabled-elt dengan Penyembunyian Tombol Saja',
      text: '<p>Mengandalkan CSS untuk menyembunyikan tombol tanpa menonaktifkannya (atau tanpa <code>hx-disabled-elt</code>) masih memungkinkan pengguna mengirim form ganda dengan menekan tombol Enter di dalam input teks. Pasang <code>hx-disabled-elt="find button"</code> pada <code>&lt;form&gt;</code> dan tetap jaga idempotency di sisi server.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['hx-indicator', 'Atribut untuk menunjuk elemen indikator loading (spinner/skeleton) yang mendapat kelas .htmx-request selama request berjalan.'],
        ['.htmx-request', 'Kelas CSS otomatis yang ditambahkan HTMX saat request HTTP sedang aktif di jaringan.'],
        ['hx-disabled-elt', 'Atribut untuk menonaktifkan elemen (seperti tombol submit) selama request berlangsung guna mencegah double-submit.'],
        ['hx-sync', 'Atribut pengatur sinkronisasi request bersamaan (abort, drop, replace, queue) untuk menghindari race condition.'],
        ['Race Condition', 'Kondisi ketika urutan kedatangan respons asinkron yang berbeda membuat data lama menimpa hasil terbaru.'],
        ['htmx:responseError', 'Event yang dipancarkan HTMX ketika server merespons dengan status kode HTTP error (4xx atau 5xx).'],
        ['htmx:sendError', 'Event yang dipancarkan ketika request gagal dikirim akibat masalah jaringan atau server tidak terjangkau.'],
        ['response-targets', 'Ekstensi resmi HTMX untuk memetakan target swap berbeda berdasarkan kode status HTTP (misal hx-target-500).']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tambahkan spinner loading menggunakan <code>hx-indicator</code> dan kelas <code>.htmx-request</code> pada sebuah tombol simpan, lalu uji dengan memperlambat jaringan di DevTools (Slow 3G).</li><li>Pasang <code>hx-disabled-elt="find button"</code> pada form mutasi data dan buktikan tombol tidak dapat diklik dua kali sebelum respons tiba.</li><li>Implementasikan <code>hx-sync="this:replace"</code> pada input Live Search dan <code>htmx:responseError</code> untuk menampilkan pesan error ramah saat endpoint sengaja mengembalikan status <code>500</code>.</li><li><b>Checkpoint:</b> pembaca mampu membangun UX asinkron yang aman dari double-submit, bebas race condition berkat <code>hx-sync</code>, dan memiliki penanganan error <code>4xx</code>/<code>5xx</code> yang informatif.</li></ol>'
    }
  ],
  recap: [
    '<code>hx-indicator</code> dan kelas otomatis <code>.htmx-request</code> menampilkan indikator loading tanpa kode toggle JavaScript manual.',
    '<code>hx-disabled-elt</code> menonaktifkan tombol atau field secara otomatis selama request aktif untuk mencegah pengiriman ganda.',
    '<code>hx-sync</code> dengan strategi <code>abort</code>, <code>drop</code>, <code>replace</code>, dan <code>queue</code> menyelesaikan masalah race condition.',
    'Status error <code>4xx</code>/<code>5xx</code> dan kegagalan jaringan ditangani secara terpusat melalui <code>htmx:responseError</code>, <code>htmx:sendError</code>, atau ekstensi <code>response-targets</code>.'
  ]
});
