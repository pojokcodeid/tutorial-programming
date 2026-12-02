/* ============================================================
   Pelajaran HTMX — 08: hx-boost dan Browser History
   (Fase 4: Pola UI Modern / Design Patterns)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'hx-boost-browser-history',
  title: 'hx-boost dan Manajemen Browser History',
  chapter: 'Pola UI Modern',
  duration: '20 menit',
  intro: [
    'Salah satu daya tarik SPA adalah perpindahan antar halaman yang instan tanpa layar berkedip putih dan tanpa mengunduh ulang CSS/JavaScript pada tag <code>&lt;head&gt;</code>. Dengan HTMX, Anda bisa mendapatkan kecepatan navigasi seperti SPA untuk seluruh aplikasi multi-halaman (MPA) hanya dengan menambahkan satu atribut: <code>hx-boost="true"</code>.',
    'Lebih hebat lagi, <code>hx-boost</code> bekerja dengan prinsip <b>Progressive Enhancement</b>. Tautan <code>&lt;a href="/tentang"&gt;</code> dan formulir <code>&lt;form action="/cari"&gt;</code> tetap ditulis dengan HTML standar sehingga tetap berfungsi normal bahkan jika JavaScript gagal dimuat atau dimatikan oleh pengguna.',
    'Di pelajaran ini kita mempelajari cara kerja <code>hx-boost="true"</code>, perbedaan <code>hx-push-url</code> dan <code>hx-replace-url</code> untuk mengelola riwayat browser, serta mekanisme <b>History Cache &amp; Restoration</b> di <code>localStorage</code> beserta atribut <code>hx-history-elt</code> dan <code>hx-history="false"</code>.'
  ],
  objectives: [
    'Menerapkan hx-boost="true" untuk mengubah navigasi link dan form standar menjadi AJAX secara progressive enhancement',
    'Membedakan penggunaan hx-push-url="true" (menambah entri history) dan hx-replace-url="true" (mengganti URL saat ini)',
    'Memahami cara kerja History Cache HTMX di localStorage saat pengguna menekan tombol Back/Forward',
    'Mengontrol area snapshot history dengan hx-history-elt dan melindungi data sensitif dengan hx-history="false"'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Cara Kerja Progressive Enhancement dengan <code>hx-boost="true"</code></h3><p>Ketika Anda meletakkan <code>hx-boost="true"</code> pada tag <code>&lt;body&gt;</code> atau kontainer navigasi, HTMX mencegat klik pada seluruh tag <code>&lt;a&gt;</code> lokal (same-origin) dan pengiriman <code>&lt;form&gt;</code> di dalamnya. Alih-alih membiarkan browser melakukan full reload, HTMX mengirim request AJAX, mengambil tag <code>&lt;body&gt;</code> dari HTML penuh yang dikembalikan server, menukar isi <code>&lt;body&gt;</code> halaman saat ini, memperbarui <code>&lt;title&gt;</code>, dan mendorong URL baru ke riwayat browser.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 210" width="760" role="img" aria-label="Alur hx-boost dan History Cache HTMX">
        <rect x="16" y="20" width="165" height="78" rx="8" class="u-box"/>
        <text x="98" y="48" class="u-title">Klik &lt;a href="/docs"&gt;</text>
        <text x="98" y="68" class="u-lbl" text-anchor="middle">di dalam hx-boost="true"</text>
        <text x="98" y="84" class="u-lbl" text-anchor="middle">(Jika JS mati -&gt; link biasa)</text>

        <line x1="185" y1="59" x2="225" y2="59" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="229" y="20" width="175" height="78" rx="8" class="u-hd"/>
        <text x="316" y="48" class="u-title">AJAX + HX-Boosted: true</text>
        <text x="316" y="68" class="u-lbl" text-anchor="middle">Simpan snapshot DOM lama</text>
        <text x="316" y="84" class="u-lbl" text-anchor="middle">ke localStorage cache</text>

        <line x1="408" y1="59" x2="448" y2="59" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="452" y="20" width="292" height="78" rx="8" class="u-hl"/>
        <text x="598" y="48" class="u-title">Ekstrak &lt;title&gt; &amp; &lt;body&gt; baru</text>
        <text x="598" y="68" class="u-lbl" text-anchor="middle">Swap ke &lt;body&gt; + history.pushState('/docs')</text>
        <text x="598" y="84" class="u-lbl" text-anchor="middle">CSS &amp; JS di &lt;head&gt; tidak diunduh ulang</text>

        <rect x="16" y="122" width="728" height="70" rx="8" class="u-box"/>
        <text x="380" y="148" class="u-title">Saat Tombol Back/Forward Browser Ditekan</text>
        <text x="380" y="168" class="u-lbl" text-anchor="middle">HTMX memulihkan snapshot dari localStorage ke hx-history-elt (instan), atau fetch ulang jika hx-history="false"</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 8.1</b> — Mekanisme <code>hx-boost</code> menjaga aset di <code>&lt;head&gt;</code> tetap aktif dan mengandalkan snapshot cache untuk tombol Back/Forward.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Mengaktifkan hx-boost pada navigasi dan mengecualikan link unduhan',
      lang: 'html',
      output: false,
      code: `<body hx-boost="true">
  <header>
    <nav>
      <a href="/">Beranda</a>
      <a href="/produk">Katalog Produk</a>
      <a href="/tentang">Tentang Kami</a>
      <!-- Matikan boost untuk link download file biner atau logout penuh -->
      <a href="/files/katalog.pdf" hx-boost="false">Unduh Katalog PDF</a>
      <a href="/external-sso" hx-boost="false">Login SSO</a>
    </nav>
  </header>

  <main id="app-content" hx-history-elt>
    <h1>Selamat Datang</h1>
    <p>Navigasi antar halaman kini secepat SPA.</p>
  </main>
</body>`,
      explain: [
        'Link ke <code>/produk</code> tetap merupakan link HTML murni: klik kanan "Open in New Tab", crawler SEO, dan browser tanpa JS tetap berjalan 100%.',
        'Link eksternal otomatis diabaikan oleh <code>hx-boost</code>, namun untuk tautan lokal yang mengembalikan file PDF/ZIP atau memerlukan full reload, tambahkan <code>hx-boost="false"</code>.',
        'Atribut <code>hx-history-elt</code> pada <code>&lt;main id="app-content"&gt;</code> memberitahu HTMX agar hanya menyimpan snapshot bagian <code>&lt;main&gt;</code> ke riwayat, bukan seluruh <code>&lt;body&gt;</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Manajemen URL: <code>hx-push-url</code> vs <code>hx-replace-url</code></h3><p>Untuk request non-boosted (seperti <code>hx-get</code> pada tab atau filter), URL browser secara bawaan tidak berubah. Anda dapat mengaturnya secara eksplisit:</p><table><thead><tr><th>Atribut</th><th>Perilaku History Browser</th><th>Kapan Dipakai</th></tr></thead><tbody><tr><td><code>hx-push-url="true"</code></td><td>Memanggil <code>history.pushState</code> dengan URL request HTMX (menambah entri baru)</td><td>Pindah tab utama, buka halaman detail, pagination halaman</td></tr><tr><td><code>hx-push-url="/custom"</code></td><td>Mendorong URL kustom ke address bar (berbeda dari endpoint partial)</td><td>Endpoint partial <code>/partials/users</code> ingin tampil sebagai <code>/users</code></td></tr><tr><td><code>hx-replace-url="true"</code></td><td>Memanggil <code>history.replaceState</code> (menimpa entri history saat ini)</td><td>Filter cepat/live search agar tombol Back tidak harus mundur 10 huruf ke belakang</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Perbedaan hx-push-url dan hx-replace-url dalam navigasi tab & filter',
      lang: 'html',
      output: false,
      code: `<!-- 1. Tab halaman: tambah ke history agar tombol Back kembali ke tab sebelumnya -->
<nav class="tabs">
  <button hx-get="/partials/dashboard/overview"
          hx-target="#tab-panel"
          hx-push-url="/dashboard/overview">Ringkasan</button>
  <button hx-get="/partials/dashboard/billing"
          hx-target="#tab-panel"
          hx-push-url="/dashboard/billing">Tagihan</button>
</nav>

<!-- 2. Live search: pakai replace-url agar ketikan beruntun tidak memenuhi history Back -->
<input type="search"
       name="q"
       hx-get="/katalog"
       hx-trigger="input changed delay:400ms"
       hx-target="#katalog-grid"
       hx-replace-url="true">

<!-- 3. Halaman sensitif: larang HTMX menyimpan DOM ke localStorage -->
<section hx-history="false">
  <h2>Data Rekening &amp; Pin Rahasia</h2>
</section>`,
      explain: [
        'Memasang <code>hx-push-url="/dashboard/billing"</code> sangat penting ketika endpoint partial (<code>/partials/...</code>) berbeda dari URL halaman penuh yang dibuka saat user menekan F5/Refresh.',
        'Memakai <code>hx-replace-url="true"</code> pada live search menjaga URL tetap bisa di-copy/share tanpa memaksa user menekan Back berkali-kali untuk keluar dari halaman pencarian.',
        '<code>hx-history="false"</code> mencegah HTMX menyimpan HTML sensitif (seperti saldo rekening atau data rahasia) ke <code>localStorage</code>; saat tombol Back ditekan, HTMX akan meminta ulang dari server.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji hx-boost, hx-push-url, hx-replace-url, dan tombol Back',
      lang: 'html',
      hint: 'Klik menu navigasi (push-url), ubah filter (replace-url), lalu tekan tombol Back simulasi untuk melihat tumpukan History Browser.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .browser { border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; background: #fff; }
  .bar { display: flex; gap: 6px; padding: 8px; background: #e2e8f0; align-items: center; }
  .url { flex: 1; background: #fff; padding: 5px 8px; border-radius: 5px; font-family: ui-monospace, monospace; font-size: 12px; border: 1px solid #cbd5e1; }
  button { padding: 5px 9px; border-radius: 5px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .nav { display: flex; gap: 6px; padding: 8px; border-bottom: 1px solid #e2e8f0; flex-wrap: wrap; align-items: center; }
  .body { padding: 10px; min-height: 70px; }
  .stack { background: #0f172a; color: #94a3b8; padding: 8px 10px; font-family: ui-monospace, monospace; font-size: 11.5px; }
  .stack b { color: #38bdf8; }
</style>
</head>
<body>
<div class="browser">
  <div class="bar">
    <button id="back">&larr; Back</button>
    <div class="url" id="addr">https://app.test/beranda</div>
  </div>
  <div class="nav">
    <button class="on" data-push="/beranda">Beranda (boost)</button>
    <button data-push="/produk">Produk (push-url)</button>
    <button data-push="/profil">Profil (push-url)</button>
    <input id="flt" type="text" placeholder="Filter (replace-url)..." style="padding:4px 7px;font-size:12px;border:1px solid #cbd5e1;border-radius:5px;">
  </div>
  <div class="body" id="view">Halaman <b>/beranda</b> dimuat (snapshot tersimpan di cache).</div>
  <div class="stack" id="stack"></div>
</div>
<script>
  var historyStack = ['/beranda'];
  var idx = 0;

  function render() {
    var cur = historyStack[idx];
    document.getElementById('addr').textContent = 'https://app.test' + cur;
    document.getElementById('view').innerHTML = 'Konten aktif untuk rute <b>' + cur + '</b> (aset &lt;head&gt; tidak di-reload).';
    document.getElementById('back').disabled = idx === 0;
    document.getElementById('stack').innerHTML = 'History Stack [' + (idx + 1) + '/' + historyStack.length + ']: <b>' + historyStack.join(' &rarr; ') + '</b>';
  }

  document.querySelectorAll('[data-push]').forEach(function (b) {
    b.onclick = function () {
      var u = this.getAttribute('data-push');
      historyStack = historyStack.slice(0, idx + 1);
      historyStack.push(u);
      idx = historyStack.length - 1;
      document.querySelectorAll('[data-push]').forEach(function (x) { x.className = ''; });
      this.className = 'on';
      render();
    };
  });

  document.getElementById('flt').oninput = function () {
    var base = historyStack[idx].split('?')[0];
    var v = this.value.trim();
    historyStack[idx] = v ? base + '?q=' + encodeURIComponent(v) : base;
    render();
  };

  document.getElementById('back').onclick = function () {
    if (idx > 0) { idx--; render(); }
  };

  render();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Pastikan Endpoint yang Di-push-url Juga Valid Saat Di-Refresh Penuh',
      text: '<p>Setiap URL yang masuk ke address bar melalui <code>hx-push-url</code> harus bisa merender halaman penuh yang sah ketika pengguna menekan tombol Refresh (F5) atau membagikan tautannya. Gunakan pemeriksaan header <code>HX-Request: true</code> di server: jika header ada, kirim partial; jika tidak ada (request langsung browser), kirim layout penuh beserta partial tersebut.</p>'
    },
    {
      type: 'warn',
      title: 'Waspadai Skrip di Dalam <body> Saat Menggunakan hx-boost',
      text: '<p>Karena <code>hx-boost</code> menukar seluruh isi <code>&lt;body&gt;</code>, skrip inline yang berada di bagian bawah <code>&lt;body&gt;</code> akan dieksekusi ulang setiap navigasi — berhati-hatilah terhadap deklarasi <code>let</code> atau <code>const</code> global agar tidak memicu error <i>Identifier already declared</i>. Letakkan skrip global di <code>&lt;head&gt;</code> dengan <code>defer</code> dan gunakan <code>htmx.onLoad(...)</code> untuk inisialisasi per halaman.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['hx-boost', 'Atribut untuk mengubah tautan <a> dan <form> HTML standar menjadi request AJAX secara progressive enhancement.'],
        ['Progressive Enhancement', 'Strategi pengembangan di mana fitur dasar HTML tetap berjalan meski JavaScript tidak tersedia, lalu ditingkatkan dengan JS/HTMX.'],
        ['HX-Boosted', 'Request header bernilai true yang dikirim HTMX ketika request berasal dari elemen yang di-boost.'],
        ['hx-push-url', 'Atribut untuk memperbarui URL di address bar sekaligus menambahkan entri baru ke riwayat navigasi browser.'],
        ['hx-replace-url', 'Atribut untuk mengubah URL di address bar tanpa menambah entri baru di riwayat Back/Forward.'],
        ['History Cache', 'Mekanisme HTMX menyimpan snapshot HTML halaman sebelumnya di localStorage agar tombol Back instan.'],
        ['hx-history-elt', 'Atribut penanda elemen spesifik yang isi DOM-nya diambil sebagai snapshot untuk cache history.'],
        ['hx-history="false"', 'Atribut untuk melarang HTMX menyimpan snapshot halaman sensitif ke localStorage.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pasang <code>hx-boost="true"</code> pada <code>&lt;body&gt;</code> aplikasi multi-halaman Anda, lalu klik beberapa tautan menu dan perhatikan di tab Network bahwa file CSS dan HTMX di <code>&lt;head&gt;</code> tidak diunduh ulang.</li><li>Tambahkan tautan unduh file statis dengan <code>hx-boost="false"</code> agar browser mengunduhnya secara normal.</li><li>Buat halaman katalog dengan tab kategori memakai <code>hx-push-url="true"</code> dan input filter memakai <code>hx-replace-url="true"</code>, lalu uji tombol Back dan tombol Refresh browser.</li><li><b>Checkpoint:</b> pembaca memahami konsep progressive enhancement dengan <code>hx-boost</code>, dapat membedakan kapan memakai <code>hx-push-url</code> vs <code>hx-replace-url</code>, serta mengonfigurasi History Cache dengan aman.</li></ol>'
    }
  ],
  recap: [
    '<code>hx-boost="true"</code> menghadirkan navigasi secepat SPA di atas link dan form HTML standar tanpa merusak kompatibilitas non-JS.',
    '<code>hx-push-url</code> menambah entri riwayat navigasi baru, sedangkan <code>hx-replace-url</code> memperbarui URL saat ini tanpa menumpuk riwayat Back.',
    'HTMX menyimpan snapshot DOM di <code>localStorage</code> untuk pemulihan tombol Back/Forward secara instan.',
    'Gunakan <code>hx-history-elt</code> untuk membatasi area cache dan <code>hx-history="false"</code> pada halaman yang memuat data sensitif.'
  ]
});
