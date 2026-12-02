/* ============================================================
   Pelajaran HTMX — 01: Dasar Paradigma HTMX dan Server-Rendered HTML
   (Fase 1: Fondasi & Paradigma Baru)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'dasar-paradigma-htmx',
  title: 'Dasar Paradigma HTMX dan Server-Rendered HTML',
  chapter: 'Fondasi & Paradigma Baru',
  duration: '18 menit',
  intro: [
    'Selama satu dekade terakhir, pembangunan aplikasi web modern sering identik dengan <b>Single Page Application (SPA)</b> yang memisahkan backend menjadi penyedia JSON API dan frontend menjadi aplikasi JavaScript besar lengkap dengan router, state manager, dan bundler. Pendekatan itu kuat untuk skenario tertentu, tetapi sering membawa kompleksitas berlebih bagi aplikasi bisnis, dashboard internal, atau portal konten yang sebagian besar logikanya memang berada di server.',
    '<b>HTMX</b> hadir dengan paradigma berbeda: <b>Hypermedia-Driven Application (HDA)</b>. Alih-alih mengirim JSON lalu merangkai DOM di browser menggunakan ratusan kilobyte JavaScript, server langsung mengirimkan potongan HTML (<i>HTML partials</i>) dan HTMX menyisipkannya ke bagian halaman yang tepat secara asinkron tanpa full page reload.',
    'Di pelajaran pertama ini kita membedah perbedaan arsitektur SPA vs HDA, memahami prinsip <b>HATEOAS</b> di balik pengiriman HTML, memasang HTMX (melalui CDN, npm, maupun berkas lokal) pada berbagai backend populer, serta melihat bagaimana atribut <code>hx-*</code> memperluas kemampuan HTML standar.'
  ],
  objectives: [
    'Membedakan arsitektur SPA (JSON API + Client State) dengan HDA (HTML over the wire)',
    'Menjelaskan prinsip HATEOAS dan alasan server HTMX mengirim HTML partials alih-alih JSON',
    'Memasang HTMX melalui CDN, npm, atau berkas lokal ke template backend pilihan',
    'Menggunakan atribut dasar hx-* agar elemen HTML apa pun bisa memicu HTTP request'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>SPA vs HDA: Dua Cara Membangun Web Interaktif</h3><p>Pada arsitektur <b>SPA</b>, browser mengunduh kerangka HTML kosong dan bundel JavaScript besar. Setelah itu aplikasi meminta data mentah berupa <b>JSON</b>, menyimpannya ke state lokal (Redux, Zustand, Pinia), memvalidasi ulang aturan tampilan, lalu merender DOM di browser. Akibatnya kita harus menjaga dua sumber kebenaran: logika di backend dan salinan state di frontend.</p><p>Sebaliknya, pada <b>Hypermedia-Driven Application (HDA)</b> dengan HTMX, server tetap menjadi satu-satunya sumber kebenaran (<i>single source of truth</i>). Ketika pengguna menekan tombol atau mengisi pencarian, HTMX mengirim request HTTP di balik layar dan menerima <b>potongan HTML siap pakai</b> dari server, lalu langsung menempelkannya ke target DOM.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 220" width="760" role="img" aria-label="Perbandingan arsitektur SPA JSON API dengan HDA HTMX">
        <rect x="16" y="16" width="728" height="86" rx="10" class="u-box"/>
        <text x="115" y="48" class="u-title">Arsitektur SPA</text>
        <text x="115" y="68" class="u-lbl" text-anchor="middle">JSON API + Client State</text>
        <rect x="220" y="34" width="130" height="50" rx="8" class="u-hd"/>
        <text x="285" y="63" class="u-sub" text-anchor="middle">Event Browser</text>
        <line x1="354" y1="59" x2="388" y2="59" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="392" y="34" width="150" height="50" rx="8" class="u-hd"/>
        <text x="467" y="56" class="u-sub" text-anchor="middle">Server kirim JSON</text>
        <text x="467" y="72" class="u-lbl" text-anchor="middle">{"ok":true,"items":[]}</text>
        <line x1="546" y1="59" x2="580" y2="59" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="584" y="34" width="144" height="50" rx="8" class="u-box"/>
        <text x="656" y="56" class="u-sub" text-anchor="middle">JS Render DOM</text>
        <text x="656" y="72" class="u-lbl" text-anchor="middle">State + Virtual DOM</text>

        <rect x="16" y="118" width="728" height="86" rx="10" class="u-hl"/>
        <text x="115" y="150" class="u-title">Arsitektur HDA (HTMX)</text>
        <text x="115" y="170" class="u-lbl" text-anchor="middle">HTML over the wire</text>
        <rect x="220" y="136" width="130" height="50" rx="8" class="u-box"/>
        <text x="285" y="165" class="u-sub" text-anchor="middle">Atribut hx-*</text>
        <line x1="354" y1="161" x2="388" y2="161" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="392" y="136" width="150" height="50" rx="8" class="u-box"/>
        <text x="467" y="158" class="u-sub" text-anchor="middle">Server kirim HTML</text>
        <text x="467" y="174" class="u-lbl" text-anchor="middle">&lt;li&gt;Item baru&lt;/li&gt;</text>
        <line x1="546" y1="161" x2="580" y2="161" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="584" y="136" width="144" height="50" rx="8" class="u-box"/>
        <text x="656" y="158" class="u-sub" text-anchor="middle">Swap DOM Langsung</text>
        <text x="656" y="174" class="u-lbl" text-anchor="middle">Tanpa bundler berat</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — SPA menukar JSON dan merender ulang di browser, sedangkan HDA (HTMX) menukar HTML partial siap tempel langsung dari server.</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>HATEOAS dan Mengapa Server Mengirim HTML Partials</h3><p><b>HATEOAS</b> (<i>Hypermedia as the Engine of Application State</i>) adalah prinsip asli arsitektur REST: server tidak hanya mengirim data mentah, melainkan mengirim representasi <i>hypermedia</i> yang sudah memuat tindakan valid berikutnya (link, form, tombol aksi). HTML secara alami adalah format hypermedia terbaik karena browser sudah mengerti cara merender link <code>&lt;a&gt;</code> dan formulir <code>&lt;form&gt;</code>.</p><p>Pada JSON API tradisional, client harus menebak atau men-hardcode aturan bisnis seperti: "jika <code>status === \'draft\'</code> dan <code>role === \'admin\'</code>, tampilkan tombol Publish". Dengan HTMX dan HATEOAS, keputusan itu cukup berada di template server. Bila pengguna boleh mempublikasikan, server menyertakan tombol <code>&lt;button hx-post="/posts/1/publish"&gt;</code> di dalam HTML yang dikirim; bila tidak berhak, tombol itu tidak pernah dirender.</p><table><thead><tr><th>Aspek</th><th>SPA (JSON API)</th><th>HDA (HTMX)</th></tr></thead><tbody><tr><td><b>Format payload jaringan</b></td><td>JSON</td><td>HTML utuh atau HTML partial</td></tr><tr><td><b>Lokasi state utama</b></td><td>Duplikat di browser &amp; server</td><td>Terpusat di server &amp; DOM</td></tr><tr><td><b>Ukuran JS ke browser</b></td><td>Ratusan KB hingga MB</td><td>~14 KB (gzip) tanpa build step wajib</td></tr><tr><td><b>Bahasa backend</b></td><td>Wajib serialisasi JSON API</td><td>Bebas: Go, Django, Laravel, Express, Rails</td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: '<h3>Memperluas Kemampuan HTML Standar dengan <code>hx-*</code></h3><p>Dalam HTML klasik tanpa JavaScript, ada empat keterbatasan mendasar yang membuat pengembang beralih ke framework SPA:</p><ol><li>Hanya tag <code>&lt;a&gt;</code> dan <code>&lt;form&gt;</code> yang bisa mengirim HTTP request (tombol biasa atau <code>&lt;div&gt;</code> tidak bisa).</li><li>Hanya event <code>click</code> (pada link) dan <code>submit</code> (pada form) yang memicu request.</li><li>Hanya metode <code>GET</code> dan <code>POST</code> yang didukung form HTML standar (<code>PUT</code>, <code>PATCH</code>, <code>DELETE</code> tidak tersedia langsung).</li><li>Setiap respons selalu mengganti seluruh halaman browser (<i>full page reload</i>).</li></ol><p>HTMX menghapus keempat batasan tersebut secara deklaratif: elemen apa pun dapat mengirim metode HTTP apa pun, dipicu event apa pun, dan menukar bagian spesifik mana pun di halaman.</p>'
    },
    {
      type: 'example',
      title: 'Setup HTMX via CDN, npm, atau berkas lokal pada template HTML',
      lang: 'html',
      output: false,
      code: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Aplikasi HDA dengan HTMX</title>

  <!-- Opsi 1: CDN (paling cepat untuk belajar & prototipe) -->
  <script src="https://unpkg.com/htmx.org@2.0.4"></script>

  <!-- Opsi 2: File lokal hasil salin atau bundler (direkomendasikan produksi) -->
  <!-- <script src="/static/vendor/htmx.min.js" defer></script> -->

  <!-- Opsi 3: Via npm (npm install htmx.org) lalu import di entry JS -->
  <!-- import 'htmx.org'; -->
</head>
<body>
  <h1>Daftar Berita</h1>
  <button hx-get="/partials/berita-terbaru" hx-target="#wadah-berita">
    Muat Berita Terbaru
  </button>
  <div id="wadah-berita">Klik tombol untuk mengambil HTML dari server.</div>
</body>
</html>`,
      explain: [
        'HTMX tidak memerlukan compiler, transpiler, atau bundler; menyertakan satu tag <code>&lt;script&gt;</code> sudah mengaktifkan seluruh atribut <code>hx-*</code>.',
        'Untuk produksi, simpan <code>htmx.min.js</code> secara lokal atau melalui npm agar aplikasi tidak bergantung pada ketersediaan CDN pihak ketiga.',
        'Atribut <code>hx-get</code> membuat tag <code>&lt;button&gt;</code> biasa mampu mengirim HTTP GET ke <code>/partials/berita-terbaru</code> dan menyisipkan HTML hasilnya ke <code>#wadah-berita</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Perbandingan kode server: JSON API vs HTML Partial (Express / Go / Python)',
      lang: 'javascript',
      output: false,
      code: `// Contoh Node.js / Express — pola HTML Partial untuk HTMX
app.get('/partials/berita-terbaru', (req, res) => {
  const daftar = [
    { id: 1, judul: 'Rilis HTMX 2.0 Stabil', tanggal: '2026-12-01' },
    { id: 2, judul: 'Arsitektur Hypermedia Modern', tanggal: '2026-12-02' }
  ];

  // Server merender potongan HTML (bukan JSON, bukan <html> penuh)
  const html = daftar
    .map((item) => '<article class="card"><h3>' + item.judul + '</h3><small>' + item.tanggal + '</small></article>')
    .join('');

  res.type('text/html').send(html);
});`,
      explain: [
        'Server tidak membungkus hasil dengan <code>&lt;!DOCTYPE html&gt;</code> atau <code>&lt;body&gt;</code>, cukup fragmen HTML yang langsung cocok dengan target.',
        'Di backend lain seperti Go (<code>html/template</code>), Python (Jinja2/Django Template), atau Laravel (Blade <code>@fragment</code>), alurnya persis sama: render file template partial lalu kirim sebagai <code>text/html</code>.',
        'Karena logika formatting tanggal dan otorisasi tetap di server, frontend tidak perlu menulis komponen templating ganda.'
      ]
    },
    {
      type: 'example',
      title: 'HATEOAS dalam praktik: server menentukan tombol aksi di dalam HTML',
      lang: 'html',
      output: false,
      code: `<!-- Potongan HTML yang dikembalikan server untuk satu baris pesanan -->
<tr id="order-42">
  <td>#ORD-042</td>
  <td><span class="badge">Menunggu Pembayaran</span></td>
  <td>
    <!-- Server menyertakan aksi yang sah saat status masih menunggu -->
    <button hx-post="/orders/42/pay" hx-target="#order-42" hx-swap="outerHTML">
      Bayar Sekarang
    </button>
    <button hx-delete="/orders/42" hx-target="#order-42" hx-swap="outerHTML">
      Batalkan
    </button>
  </td>
</tr>`,
      explain: [
        'Browser tidak perlu menyimpan aturan status pesanan; HTML yang dikirim server sudah membawa endpoint aksi yang valid pada state tersebut.',
        'Setelah tombol <code>Bayar Sekarang</code> diklik, server dapat mengembalikan baris <code>&lt;tr id="order-42"&gt;</code> baru dengan status Lunas dan tombol Cetak Struk saja.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: perbedaan alur JSON (SPA) vs HTML Partial (HTMX)',
      lang: 'html',
      hint: 'Klik kedua tombol untuk membandingkan muatan jaringan (payload) yang diterima browser pada pendekatan SPA dan HTMX.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
  button { border: 1px solid #cbd5e1; background: #fff; padding: 7px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 12px; }
  button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .lbl { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 6px; }
  pre { margin: 0; background: #0f172a; color: #e2e8f0; padding: 8px; border-radius: 6px; font-size: 11.5px; overflow-x: auto; white-space: pre-wrap; }
  .item { padding: 6px 8px; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 6px; background: #f8fafc; }
  .note { margin-top: 8px; font-size: 12px; color: #334155; background: #e0f2fe; padding: 7px 10px; border-radius: 6px; }
</style>
</head>
<body>
<h3>Bandingkan Respons Server: SPA vs HTMX</h3>
<div class="bar">
  <button id="btn-spa">1. Simulasi SPA (Fetch JSON + Render JS)</button>
  <button id="btn-htmx">2. Simulasi HTMX (hx-get + Swap HTML)</button>
</div>
<div class="grid">
  <div class="box">
    <div class="lbl">Payload dari Server (Network Tab)</div>
    <pre id="wire">Klik salah satu tombol di atas...</pre>
  </div>
  <div class="box">
    <div class="lbl">Hasil Tampilan di DOM</div>
    <div id="dom">Belum ada konten dimuat.</div>
  </div>
</div>
<div class="note" id="note">Amati bagaimana HTMX tidak butuh langkah parsing JSON dan templating di browser.</div>
<script>
  var data = [
    { judul: 'Belajar HTMX Dasar', tag: 'HTML' },
    { judul: 'Memahami HATEOAS', tag: 'Arsitektur' }
  ];
  document.getElementById('btn-spa').onclick = function () {
    this.className = 'on';
    document.getElementById('btn-htmx').className = '';
    document.getElementById('wire').textContent = 'Content-Type: application/json\n\n' + JSON.stringify(data, null, 2);
    var html = '';
    for (var i = 0; i < data.length; i++) {
      html += '<div class="item"><b>' + data[i].judul + '</b><br><small>Kategori: ' + data[i].tag + '</small></div>';
    }
    document.getElementById('dom').innerHTML = html;
    document.getElementById('note').textContent = 'SPA: Browser menerima JSON, lalu kode JS frontend harus me-loop array dan menyusun elemen HTML sendiri.';
  };
  document.getElementById('btn-htmx').onclick = function () {
    this.className = 'on';
    document.getElementById('btn-spa').className = '';
    var partial = '<div class="item"><b>Belajar HTMX Dasar</b><br><small>Kategori: HTML</small></div>\n<div class="item"><b>Memahami HATEOAS</b><br><small>Kategori: Arsitektur</small></div>';
    document.getElementById('wire').textContent = 'Content-Type: text/html\n\n' + partial;
    document.getElementById('dom').innerHTML = partial;
    document.getElementById('note').textContent = 'HTMX: Server mengirim HTML partial siap tempel; HTMX cukup melakukan swap ke elemen target tanpa state client.';
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Kapan HTMX Menjadi Pilihan Paling Tepat',
      text: '<p>HTMX sangat unggul untuk aplikasi CRUD bisnis, panel admin, sistem informasi, e-commerce tradisional, dan aplikasi server-rendered (Go, Django, Laravel, Rails, Express) yang ingin terasa cepat seperti SPA tanpa harus memelihara proyek frontend dan API JSON secara terpisah. Jika aplikasi membutuhkan canvas interaktif ekstrem seperti editor desain grafis atau game offline-first yang kompleks, SPA/framework client-heavy tetap lebih cocok.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Mencampur Pola JSON API di Endpoint HTMX',
      text: '<p>Kesalahan pemula yang paling sering terjadi adalah mengarahkan atribut <code>hx-get</code> ke endpoint REST API yang mengembalikan JSON mentah. HTMX secara bawaan tidak merender JSON menjadi UI; bila server membalas JSON, teks JSON mentah itulah yang akan langsung muncul di dalam DOM target.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['HDA (Hypermedia-Driven Application)', 'Arsitektur aplikasi web di mana server mengembalikan hypermedia (HTML) dan browser langsung merendernya tanpa state terpisah di klien.'],
        ['HATEOAS', 'Hypermedia as the Engine of Application State; server menyematkan tautan dan aksi yang valid langsung ke dalam respons hypermedia.'],
        ['HTML Partial / Fragment', 'Potongan HTML (bukan dokumen <html> penuh) yang dikembalikan server untuk disisipkan ke bagian tertentu halaman.'],
        ['Atribut hx-*', 'Atribut HTML khusus yang dikenali HTMX untuk mendefinisikan request HTTP, target, pemicu event, dan perilaku swap secara deklaratif.'],
        ['HTML over the wire', 'Teknik mengirim markup HTML lewat jaringan alih-alih JSON agar browser langsung memperbarui DOM.'],
        ['Full Page Reload', 'Pemuatan ulang seluruh dokumen HTML, CSS, dan JS oleh browser saat berpindah halaman secara tradisional.'],
        ['Single Source of Truth', 'Prinsip menyimpan logika bisnis, otorisasi, dan state utama di satu tempat (server) agar tidak terjadi inkonsistensi.'],
        ['CDN', 'Content Delivery Network; jaringan distribusi berkas publik seperti unpkg atau jsDelivr untuk memuat htmx.min.js dengan cepat.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat sebuah file HTML sederhana yang memuat HTMX via CDN atau berkas lokal, lalu hubungkan ke endpoint server lokal (Express, Python Flask/FastAPI, PHP, atau Go) yang mengembalikan potongan <code>&lt;p&gt;Waktu server: ...&lt;/p&gt;</code>.</li><li>Tambahkan atribut <code>hx-get</code> dan <code>hx-target</code> pada sebuah tombol, kemudian buka DevTools tab Network dan perhatikan header request serta payload HTML yang dikembalikan server.</li><li>Bandingkan jumlah baris kode yang diperlukan untuk fitur yang sama apabila memakai <code>fetch()</code> + JSON + manipulasi DOM manual.</li><li><b>Checkpoint:</b> pembaca mampu menjelaskan perbedaan SPA dan HDA, memahami alasan HATEOAS memilih HTML partials, memasang HTMX ke proyek backend, dan memicu request pertama memakai atribut <code>hx-*</code>.</li></ol>'
    }
  ],
  recap: [
    '<b>HTMX</b> membawa pendekatan <b>Hypermedia-Driven Application (HDA)</b> dengan mengirim potongan HTML langsung dari server (<i>HTML over the wire</i>).',
    'Prinsip <b>HATEOAS</b> memastikan aturan bisnis dan tombol aksi valid tetap dikendalikan oleh server tanpa duplikasi logika di JavaScript klien.',
    'Instalasi HTMX cukup dilakukan dengan menyertakan satu berkas skrip (CDN, npm, atau lokal) di template backend mana pun.',
    'Atribut <code>hx-*</code> memperluas HTML standar sehingga elemen apa pun bisa melakukan HTTP request dan memperbarui sebagian halaman tanpa reload penuh.'
  ]
});
