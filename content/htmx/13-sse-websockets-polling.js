/* ============================================================
   Pelajaran HTMX — 13: Polling, SSE, WebSockets, dan Fitur Lanjutan
   (Fase 6: Tingkat Mahir & Produksi)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'sse-websockets-polling',
  title: 'Polling, Server-Sent Events (SSE), WebSockets, dan Ekstensi',
  chapter: 'Tingkat Mahir & Produksi',
  duration: '22 menit',
  intro: [
    'Banyak aplikasi modern membutuhkan pembaruan data secara berkala atau <i>real-time</i> tanpa pengguna menekan tombol Refresh — misalnya memantau progres ekspor laporan di latar belakang, menampilkan notifikasi langsung, dasbor harga saham, hingga ruang obrolan tim (<i>live chat</i>).',
    'HTMX mendukung seluruh spektrum komunikasi real-time langsung lewat atribut HTML: <b>Polling</b> berkala memakai <code>hx-trigger="every 2s"</code> (lengkap dengan kode status HTTP <code>286</code> untuk menghentikan polling dari server), <b>Server-Sent Events (SSE)</b> satu arah via ekstensi <code>sse</code>, dan <b>WebSockets</b> dua arah via ekstensi <code>ws</code>.',
    'Di pelajaran ini kita membedakan kapan memilih Polling, SSE, atau WebSockets, serta mengenal ekstensi lanjutan ekosistem HTMX yang sangat berguna di produksi: <code>head-support</code>, <code>idiomorph</code> / <code>morphdom-swap</code>, dan <code>json-enc</code>.'
  ],
  objectives: [
    'Mengimplementasikan Polling berkala dengan hx-trigger="every 2s" dan menghentikannya lewat status HTTP 286',
    'Menggunakan ekstensi sse (sse-connect, sse-swap) untuk pembaruan satu arah real-time dari server',
    'Membangun komunikasi dua arah real-time via ekstensi ws (ws-connect, ws-send) dengan pertukaran HTML partial',
    'Memanfaatkan ekstensi lanjutan seperti head-support, idiomorph/morphdom-swap, dan json-enc sesuai kebutuhan'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Memilih Polling, Server-Sent Events (SSE), atau WebSockets</h3><p>Tidak semua fitur real-time membutuhkan WebSockets. Pilih mekanisme paling sederhana yang memenuhi kebutuhan aplikasi Anda:</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Perbandingan Polling HTTP 286, SSE, dan WebSockets di HTMX">
        <rect x="16" y="18" width="230" height="170" rx="8" class="u-box"/>
        <text x="131" y="44" class="u-title">1. Polling (HTTP)</text>
        <text x="131" y="68" class="u-lbl" text-anchor="middle">hx-trigger="every 2s"</text>
        <text x="131" y="88" class="u-lbl" text-anchor="middle">Klien tanya berkala</text>
        <text x="131" y="104" class="u-lbl" text-anchor="middle">Server stop dg HTTP 286</text>
        <text x="131" y="142" class="u-sub" text-anchor="middle">Cocok: job latar belakang,</text>
        <text x="131" y="158" class="u-sub" text-anchor="middle">status impor/ekspor</text>

        <rect x="264" y="18" width="232" height="170" rx="8" class="u-hl"/>
        <text x="380" y="44" class="u-title">2. SSE (Ekstensi sse)</text>
        <text x="380" y="68" class="u-lbl" text-anchor="middle">sse-connect &amp; sse-swap</text>
        <text x="380" y="88" class="u-lbl" text-anchor="middle">Aliran 1 arah: Server -&gt; Klien</text>
        <text x="380" y="104" class="u-lbl" text-anchor="middle">Berjalan di atas HTTP biasa</text>
        <text x="380" y="142" class="u-sub" text-anchor="middle">Cocok: notifikasi toast,</text>
        <text x="380" y="158" class="u-sub" text-anchor="middle">live feed &amp; progress log</text>

        <rect x="514" y="18" width="230" height="170" rx="8" class="u-box"/>
        <text x="629" y="44" class="u-title">3. WebSockets (Ekstensi ws)</text>
        <text x="629" y="68" class="u-lbl" text-anchor="middle">ws-connect &amp; ws-send</text>
        <text x="629" y="88" class="u-lbl" text-anchor="middle">Penuh 2 arah: Klien &lt;-&gt; Server</text>
        <text x="629" y="104" class="u-lbl" text-anchor="middle">Kirim form &amp; terima partial</text>
        <text x="629" y="142" class="u-sub" text-anchor="middle">Cocok: chat real-time,</text>
        <text x="629" y="158" class="u-sub" text-anchor="middle">kolaborasi multiplayer</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 13.1</b> — Tiga mekanisme pembaruan berkala dan real-time di HTMX beserta kasus penggunaan idealnya.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Polling berkala dengan hx-trigger="every 2s" dan berhenti lewat HTTP 286',
      lang: 'html',
      output: false,
      code: `<!-- 1. Elemen yang memantau progres job setiap 2 detik -->
<div id="export-job"
     hx-get="/jobs/88/status"
     hx-trigger="every 2s"
     hx-swap="outerHTML">
  <p>Memproses laporan... (35%)</p>
</div>

<!-- 2. Ketika pekerjaan di server selesai, server mengirim status HTTP 286! -->
<!-- Status: 286 Polling Stopped (khusus HTMX) -->
<div id="export-job" class="done">
  <p>Laporan selesai! <a href="/downloads/laporan-88.pdf">Unduh PDF</a></p>
</div>`,
      explain: [
        'Polling sangat mudah diimplementasikan dan ramah terhadap arsitektur <i>stateless</i> atau serverless yang tidak mempertahankan koneksi persisten.',
        'Status HTTP <code>286</code> (kode khusus yang dipahami HTMX) menyuruh HTMX melakukan swap satu kali terakhir lalu menghentikan timer polling sepenuhnya; alternatif lainnya, hapus saja atribut <code>hx-trigger="every 2s"</code> pada HTML final saat memakai <code>outerHTML</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Server-Sent Events (SSE) satu arah dan WebSockets dua arah via ekstensi',
      lang: 'html',
      output: false,
      code: `<!-- 1. SSE: menerima event HTML real-time dari server -->
<div hx-ext="sse" sse-connect="/events/notifications">
  <!-- Menukar isi setiap kali server mengirim event bernama "notif" -->
  <div sse-swap="notif" hx-swap="afterbegin">
    <p>Menunggu notifikasi real-time...</p>
  </div>
  <!-- Event lain bernama "stats" pada koneksi SSE yang sama -->
  <span sse-swap="stats">0 online</span>
</div>

<!-- 2. WebSockets: chat dua arah dengan pertukaran HTML partial -->
<div hx-ext="ws" ws-connect="/ws/chat">
  <div id="chat-messages"></div>

  <!-- ws-send mengirim nilai input sebagai JSON ke WebSocket server -->
  <form ws-send>
    <input type="text" name="message" placeholder="Tulis pesan..." required>
    <button type="submit">Kirim</button>
  </form>
</div>`,
      explain: [
        'Pada SSE, server mengirim stream bertipe <code>text/event-stream</code> dengan nama event (misal <code>event: notif</code>) dan data berupa HTML partial (<code>data: &lt;div&gt;Pesanan baru!&lt;/div&gt;</code>).',
        'Pada WebSockets dengan ekstensi <code>ws</code>, server cukup membalas pesan melalui socket berupa HTML ber-ID sama (misalnya <code>&lt;div id="chat-messages" hx-swap-oob="beforeend"&gt;...&lt;/div&gt;</code>) agar otomatis masuk ke daftar chat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Ekstensi Lanjutan Populer di Ekosistem HTMX</h3><p>Selain <code>sse</code>, <code>ws</code>, <code>preload</code>, dan <code>response-targets</code>, ada tiga ekstensi resmi yang sering memecahkan masalah tingkat mahir:</p><table><thead><tr><th>Nama Ekstensi</th><th>Fungsi Utama</th><th>Kapan Dipakai</th></tr></thead><tbody><tr><td><code>head-support</code></td><td>Menggabungkan atau memperbarui tag <code>&lt;title&gt;</code>, <code>&lt;meta&gt;</code>, dan stylesheet di dalam <code>&lt;head&gt;</code> saat navigasi/swap</td><td>Saat halaman berbeda butuh meta tag atau CSS khusus</td></tr><tr><td><code>idiomorph</code> / <code>morphdom-swap</code></td><td>Melakukan DOM diffing/morphing cerdas (<code>hx-swap="morph:innerHTML"</code>) alih-alih mengganti node secara kasar</td><td>Saat ingin mempertahankan fokus input, posisi scroll dalam kontainer, atau animasi CSS saat update besar</td></tr><tr><td><code>json-enc</code></td><td>Mengubah format body request dari form-urlencoded menjadi JSON (<code>application/json</code>)</td><td>Saat terpaksa berkomunikasi dengan endpoint backend legacy yang hanya menerima JSON body</td></tr></tbody></table>'
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji Polling (stop di HTTP 286) dan stream SSE real-time',
      lang: 'html',
      hint: 'Jalankan simulasi Polling untuk melihat progres berhenti otomatis di 100% (HTTP 286), lalu coba tombol Trigger Event SSE.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  h3 { margin: 0 0 8px; font-size: 13.5px; }
  button { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #2563eb; border-color: #2563eb; color: #fff; }
  .feed { margin-top: 8px; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px; min-height: 75px; background: #f8fafc; font-size: 12px; }
  .item { background: #fff; border-left: 3px solid #2563eb; padding: 4px 7px; margin-bottom: 4px; border-radius: 3px; }
  .log { font-family: ui-monospace, monospace; font-size: 11px; color: #475569; margin-top: 6px; }
</style>
</head>
<body>
<div class="grid">
  <div class="card">
    <h3>1. Polling every 800ms + HTTP 286</h3>
    <button id="start-poll" class="pri">Mulai Ekspor Job</button>
    <div class="feed" id="poll-view">Belum ada job berjalan.</div>
    <div class="log" id="poll-log">Status: idle</div>
  </div>
  <div class="card">
    <h3>2. Simulasi SSE (sse-swap="notif")</h3>
    <button id="push-sse" class="pri">Server Push Event "notif"</button>
    <div class="feed" id="sse-feed"><em>Menunggu stream SSE...</em></div>
  </div>
</div>
<script>
  var pollTimer = null;
  document.getElementById('start-poll').onclick = function () {
    clearInterval(pollTimer);
    var pct = 0;
    var view = document.getElementById('poll-view');
    var log = document.getElementById('poll-log');
    view.textContent = 'Memulai job... (0%)';
    pollTimer = setInterval(function () {
      pct += 25;
      if (pct < 100) {
        view.innerHTML = 'Memproses ekspor... <b>' + pct + '%</b>';
        log.textContent = 'GET /jobs/88 -> HTTP 200 OK (lanjut polling)';
      } else {
        clearInterval(pollTimer);
        view.innerHTML = '<b style="color:#15803d">Selesai 100%! Berkas siap diunduh.</b>';
        log.textContent = 'GET /jobs/88 -> HTTP 286 Polling Stopped!';
      }
    }, 800);
  };

  var sseN = 0;
  document.getElementById('push-sse').onclick = function () {
    sseN++;
    var feed = document.getElementById('sse-feed');
    if (sseN === 1) feed.innerHTML = '';
    var waktu = new Date().toLocaleTimeString();
    feed.insertAdjacentHTML('afterbegin', '<div class="item"><b>event: notif #' + sseN + '</b> (' + waktu + ') — Tugas diperbarui</div>');
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Idiomorph Ketika Ingin Update Tabel Tanpa Kehilangan Fokus',
      text: '<p>Apabila server mem-push pembaruan daftar atau tabel lewat SSE/Polling setiap beberapa detik sementara pengguna sedang mengetik di salah satu input di dalam area itu, strategi <code>innerHTML</code> biasa akan mereset fokus dan posisi kursor. Menggunakan ekstensi <code>idiomorph</code> (<code>hx-swap="morph:innerHTML"</code>) hanya menambal node DOM yang benar-benar berubah sehingga input tetap aman.</p>'
    },
    {
      type: 'warn',
      title: 'Batas Koneksi SSE di HTTP/1.1 dan Pembersihan EventSource',
      text: '<p>Pada protokol HTTP/1.1 lama, browser membatasi maksimal 6 koneksi paralel per domain sehingga terlalu banyak tab dengan koneksi SSE terbuka dapat membuat browser terasa macet — pastikan produksi berjalan di atas <b>HTTP/2</b> (atau HTTP/3) yang me-multiplex stream SSE dalam satu koneksi TCP. Jangan lupa pula menjaga ukuran pesan WebSocket/SSE tetap kecil dan mudah di-parse.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Polling (every)', 'Mekanisme request berkala menggunakan hx-trigger="every <waktu>" untuk memperbarui bagian halaman secara otomatis.'],
        ['HTTP 286', 'Kode status HTTP khusus HTMX yang menandakan server meminta polling dihentikan secara permanen.'],
        ['Server-Sent Events (SSE)', 'Protokol standar HTTP satu arah bagi server untuk mendorong pembaruan data real-time ke browser.'],
        ['sse-connect / sse-swap', 'Atribut ekstensi sse untuk membuka koneksi EventSource dan memetakan nama event ke target swap HTML.'],
        ['WebSockets (ws)', 'Protokol koneksi dua arah berlatensi rendah; di HTMX digunakan lewat ekstensi ws-connect dan ws-send.'],
        ['head-support', 'Ekstensi HTMX untuk memperbarui elemen <head> seperti <title> dan tag <meta> saat respons berisi <head>.'],
        ['idiomorph / morphdom-swap', 'Ekstensi DOM morphing yang hanya memperbarui atribut/node yang berubah agar fokus input dan state DOM terjaga.'],
        ['json-enc', 'Ekstensi HTMX untuk mengkodekan parameter request menjadi payload JSON alih-alih form-urlencoded.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat simulasi proses latar belakang yang dipantau menggunakan <code>hx-trigger="every 2s"</code> hingga progres mencapai 100%, lalu kembalikan status HTTP <code>286</code> dari server dan buktikan di tab Network bahwa request polling benar-benar berhenti.</li><li>Implementasikan stream notifikasi menggunakan ekstensi <code>sse</code> (<code>sse-connect</code> dan <code>sse-swap</code>) yang menyisipkan kartu notifikasi baru di bagian atas feed setiap kali event baru datang dari server.</li><li>Pasang ekstensi <code>idiomorph</code> pada kontainer yang sering diperbarui oleh polling/SSE dan uji apakah ketikan di dalam input di kontainer tersebut tetap utuh saat swap terjadi.</li><li><b>Checkpoint:</b> pembaca mampu memilih antara Polling (<code>286</code>), SSE, dan WebSockets sesuai kasus nyata serta memanfaatkan ekstensi lanjutan seperti <code>head-support</code>, <code>idiomorph</code>, dan <code>json-enc</code>.</li></ol>'
    }
  ],
  recap: [
    '<b>Polling</b> memakai <code>hx-trigger="every 2s"</code> dan dihentikan secara bersih dari server dengan mengembalikan status HTTP <code>286</code>.',
    '<b>SSE</b> (ekstensi <code>sse</code>) ideal untuk aliran satu arah dari server ke klien (notifikasi, progress log) di atas HTTP standar.',
    '<b>WebSockets</b> (ekstensi <code>ws</code>) mendukung komunikasi penuh dua arah seperti chat real-time dengan tetap menukar fragmen HTML.',
    'Ekstensi lanjutan seperti <code>head-support</code>, <code>idiomorph</code>, dan <code>json-enc</code> menjembatani kebutuhan khusus aplikasi skala produksi.'
  ]
});
