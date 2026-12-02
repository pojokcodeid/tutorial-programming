/* ============================================================
   Pelajaran HTMX — 11: Arsitektur Backend dan Response Header HTMX
   (Fase 5: Ekosistem, Keamanan & Arsitektur)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'arsitektur-backend-header',
  title: 'Arsitektur Backend dan Response Header HTMX',
  chapter: 'Ekosistem, Keamanan & Arsitektur',
  duration: '22 menit',
  intro: [
    'Salah satu pertanyaan arsitektur terpenting saat membangun proyek HTMX berskala menengah hingga besar adalah: bagaimana menyusun template di sisi backend agar tidak terjadi duplikasi? Jika sebuah URL seperti <code>/tasks</code> dapat diakses langsung lewat address bar (atau tombol Refresh browser) maupun lewat <code>hx-get</code> / <code>hx-boost</code>, backend harus cerdas merespons keduanya dari satu sumber template.',
    'Kuncinya terletak pada header permintaan <code>HX-Request: true</code> (serta <code>HX-Boosted</code>) yang otomatis dikirim HTMX. Dengan mendeteksi header ini di server, satu endpoint bisa memutuskan untuk merender <b>Full Page Layout</b> (<code>&lt;html&gt;...&lt;/html&gt;</code>) bagi kunjungan langsung, atau hanya merender potongan <b>Partial/Fragment</b> bagi request HTMX.',
    'Di sisi sebaliknya, server memiliki seperangkat <b>Response Headers HTMX</b> yang sangat kuat untuk mengarahkan perilaku browser tanpa menulis logika kompleks di frontend: <code>HX-Redirect</code>, <code>HX-Location</code>, <code>HX-Refresh</code>, <code>HX-Trigger</code> / <code>HX-Trigger-After-Swap</code> (misalnya untuk toast notification), serta <code>HX-Retarget</code> dan <code>HX-Reswap</code>.'
  ],
  objectives: [
    'Merancang struktur template backend yang memisahkan Full Page Layout dan Partials secara DRY (Dont Repeat Yourself)',
    'Mendeteksi header HX-Request: true di backend untuk memilih render halaman penuh atau partial',
    'Menggunakan response header HX-Redirect, HX-Location, HX-Refresh, HX-Retarget, dan HX-Reswap secara tepat',
    'Mengirim event client-side dari server via HX-Trigger / HX-Trigger-After-Swap lengkap dengan payload JSON'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Arsitektur Template Backend &amp; Deteksi <code>HX-Request</code></h3><p>Pola terbaik dalam proyek HTMX (baik di Go, Python Django/FastAPI, Laravel, maupun Node/Express) adalah membagi folder template menjadi <code>layouts/</code> (kerangka HTML utama), <code>pages/</code> (halaman yang mewarisi layout), dan <code>partials/</code> (komponen kecil yang dipakai ulang di halaman maupun dikirim langsung ke HTMX).</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 205" width="760" role="img" aria-label="Alur deteksi HX-Request dan Response Header HTMX di backend">
        <rect x="16" y="48" width="160" height="92" rx="8" class="u-box"/>
        <text x="96" y="80" class="u-title">GET /tasks</text>
        <text x="96" y="100" class="u-lbl" text-anchor="middle">Satu Endpoint Backend</text>
        <text x="96" y="116" class="u-lbl" text-anchor="middle">Cek header HX-Request</text>

        <line x1="180" y1="74" x2="245" y2="52" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="180" y1="114" x2="245" y2="146" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="250" y="16" width="225" height="72" rx="8" class="u-hd"/>
        <text x="362" y="42" class="u-title">Tanpa HX-Request</text>
        <text x="362" y="62" class="u-lbl" text-anchor="middle">Browser F5 / buka link baru</text>
        <text x="362" y="76" class="u-lbl" text-anchor="middle">Render Layout + Partial</text>

        <rect x="250" y="112" width="225" height="72" rx="8" class="u-hl"/>
        <text x="362" y="138" class="u-title">HX-Request: true</text>
        <text x="362" y="158" class="u-lbl" text-anchor="middle">Permintaan parsial HTMX</text>
        <text x="362" y="172" class="u-lbl" text-anchor="middle">Render Partial saja + HX-* Headers</text>

        <line x1="480" y1="148" x2="520" y2="148" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="524" y="102" width="220" height="90" rx="8" class="u-box"/>
        <text x="634" y="128" class="u-title">Server Response Headers</text>
        <text x="634" y="148" class="u-lbl" text-anchor="middle">HX-Trigger (Toast / Event)</text>
        <text x="634" y="164" class="u-lbl" text-anchor="middle">HX-Retarget / HX-Reswap</text>
        <text x="634" y="180" class="u-lbl" text-anchor="middle">HX-Location / HX-Redirect</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 11.1</b> — Satu handler backend melayani kunjungan penuh dan partial HTMX berdasarkan header <code>HX-Request</code> serta mengontrol browser lewat response header.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Pola deteksi HX-Request untuk memilih Full Layout vs Partial di server',
      lang: 'javascript',
      output: false,
      code: `// Struktur folder template yang rapi:
// views/
// ├── layouts/base.html        (<html>, <head>, navbar, <main>)
// ├── pages/tasks.html         (membungkus partial daftar tugas)
// └── partials/task_list.html  (fragmen daftar tugas saja)

app.get('/tasks', async (req, res) => {
  const tasks = await db.getTasks(req.query.status);
  const isHtmx = req.headers['hx-request'] === 'true';
  const isBoosted = req.headers['hx-boosted'] === 'true';

  // Jika request HTMX biasa (bukan hx-boost), kirim fragmen partial saja
  if (isHtmx && !isBoosted) {
    return res.render('partials/task_list', { tasks });
  }

  // Jika kunjungan langsung browser atau hx-boost, kirim halaman lengkap
  return res.render('pages/tasks', { tasks, layout: 'layouts/base' });
});`,
      explain: [
        'Memeriksa <code>isHtmx &amp;&amp; !isBoosted</code> adalah trik penting: <code>hx-boost</code> mengharapkan dokumen halaman lengkap untuk menukar <code>&lt;body&gt;</code>, sedangkan <code>hx-get</code> pada filter hanya mengharapkan partial <code>task_list</code>.',
        'Dengan memisahkan <code>partials/task_list</code> lalu meng-include-nya ke dalam <code>pages/tasks</code>, Anda hanya menulis markup daftar tugas di satu file saja.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menguasai Response Headers HTMX dari Server</h3><p>Selain isi body HTML, server dapat menyisipkan instruksi kontrol ke browser melalui HTTP Response Headers:</p><table><thead><tr><th>Response Header</th><th>Fungsi &amp; Efek di Browser</th><th>Contoh Nilai</th></tr></thead><tbody><tr><td><code>HX-Redirect</code></td><td>Melakukan redirect penuh sisi klien (browser memuat ulang halaman baru)</td><td><code>HX-Redirect: /dashboard</code></td></tr><tr><td><code>HX-Location</code></td><td>Navigasi AJAX ke URL baru tanpa reload halaman penuh (mendukung target &amp; swap)</td><td><code>HX-Location: {"path":"/tasks","target":"#main"}</code></td></tr><tr><td><code>HX-Refresh</code></td><td>Memaksa browser melakukan full page refresh pada halaman aktif</td><td><code>HX-Refresh: true</code></td></tr><tr><td><code>HX-Trigger</code></td><td>Memicu event JavaScript custom segera saat respons diterima</td><td><code>HX-Trigger: {"showToast":{"msg":"Tersimpan!"}}</code></td></tr><tr><td><code>HX-Trigger-After-Swap</code></td><td>Memicu event custom tepat setelah DOM selesai di-swap</td><td><code>HX-Trigger-After-Swap: focusSearch</code></td></tr><tr><td><code>HX-Retarget</code></td><td>Mengubah CSS selector <code>hx-target</code> secara dinamis dari server</td><td><code>HX-Retarget: #form-errors</code></td></tr><tr><td><code>HX-Reswap</code></td><td>Mengubah strategi <code>hx-swap</code> secara dinamis dari server</td><td><code>HX-Reswap: innerHTML</code></td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Mengirim Toast Notification dengan HX-Trigger dan mengubah target error via HX-Retarget',
      lang: 'javascript',
      output: false,
      code: `// Contoh backend: mengembalikan partial + memicu toast JSON via HX-Trigger
app.post('/tasks', async (req, res) => {
  const { title } = req.body;
  if (!title || title.trim().length < 3) {
    // Jika validasi gagal, alihkan target ke #form-alert agar list tidak tertimpa!
    res.setHeader('HX-Retarget', '#form-alert');
    res.setHeader('HX-Reswap', 'innerHTML');
    return res.status(422).send('<p class="err">Judul tugas minimal 3 karakter.</p>');
  }

  const created = await db.createTask(title.trim());

  // Kirim event "showToast" beserta payload JSON ke browser
  res.setHeader('HX-Trigger', JSON.stringify({
    showToast: { message: 'Tugas "' + created.title + '" ditambahkan!', level: 'success' },
    refreshStats: true
  }));

  return res.render('partials/task_item', { task: created });
});`,
      explain: [
        'Penggunaan <code>HX-Retarget</code> dan <code>HX-Reswap</code> sangat efektif: form awal menargetkan <code>#task-list</code> dengan <code>beforeend</code>, namun bila validasi gagal server mengarahkannya ke <code>#form-alert</code> dengan <code>innerHTML</code>.',
        'Dengan format JSON pada <code>HX-Trigger</code>, satu respons bisa memicu beberapa event sekaligus (<code>showToast</code> dan <code>refreshStats</code>) lengkap dengan data detailnya yang terbaca di <code>evt.detail</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Listener sisi klien untuk menerima event HX-Trigger Toast Notification',
      lang: 'html',
      output: false,
      code: `<div id="toast-container" aria-live="polite"></div>

<script>
  document.body.addEventListener('showToast', function (evt) {
    var box = document.getElementById('toast-container');
    var item = document.createElement('div');
    item.className = 'toast toast-' + (evt.detail.level || 'info');
    item.textContent = evt.detail.message;
    box.appendChild(item);

    setTimeout(function () {
      item.remove();
    }, 3000);
  });
</script>`,
      explain: [
        'Properti JSON di dalam payload <code>showToast</code> otomatis tersedia langsung pada objek <code>evt.detail</code> (misalnya <code>evt.detail.message</code>).',
        'Pola ini memisahkan komponen notifikasi toast sepenuhnya dari markup partial tabel atau form yang dikembalikan server.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji efek Response Headers HTMX dari server ke browser',
      lang: 'html',
      hint: 'Pilih skenario respons server (HX-Trigger Toast, HX-Retarget error, atau HX-Location AJAX) dan lihat bagaimana browser bereaksi.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  button { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #2563eb; border-color: #2563eb; color: #fff; }
  .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
  .alert { padding: 6px 8px; border-radius: 6px; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; margin-bottom: 8px; display: none; }
  .toast { background: #0f172a; color: #38bdf8; padding: 8px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; margin-bottom: 8px; display: none; }
  pre { margin: 0; background: #0f172a; color: #e2e8f0; padding: 8px; border-radius: 6px; font-size: 11.5px; white-space: pre-wrap; }
</style>
</head>
<body>
<div class="bar">
  <button id="b-toast" class="pri">1. Sukses + HX-Trigger Toast</button>
  <button id="b-retarget">2. Error + HX-Retarget</button>
  <button id="b-loc">3. Navigasi HX-Location</button>
</div>
<div id="toast" class="toast"></div>
<div id="form-alert" class="alert"></div>
<div class="box">
  <b>#main-content:</b>
  <ul id="task-list" style="margin:6px 0 0;padding-left:18px;">
    <li>Siapkan template partial</li>
  </ul>
</div>
<pre id="hdr">Header Respons Server akan tampil di sini...</pre>
<script>
  function showToast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.style.display = 'block';
    setTimeout(function () { t.style.display = 'none'; }, 2600);
  }

  document.getElementById('b-toast').onclick = function () {
    document.getElementById('form-alert').style.display = 'none';
    document.getElementById('task-list').insertAdjacentHTML('beforeend', '<li>Tugas baru dari server</li>');
    document.getElementById('hdr').textContent = 'HTTP/1.1 200 OK\nHX-Trigger: {"showToast":{"message":"Tugas berhasil ditambahkan!"}}';
    showToast('Toast via HX-Trigger: Tugas berhasil ditambahkan!');
  };

  document.getElementById('b-retarget').onclick = function () {
    var a = document.getElementById('form-alert');
    a.style.display = 'block';
    a.textContent = 'Validasi gagal: judul kosong (dialihkan ke #form-alert oleh HX-Retarget).';
    document.getElementById('hdr').textContent = 'HTTP/1.1 422 Unprocessable Entity\nHX-Retarget: #form-alert\nHX-Reswap: innerHTML';
  };

  document.getElementById('b-loc').onclick = function () {
    document.getElementById('form-alert').style.display = 'none';
    document.getElementById('task-list').innerHTML = '<li><i>Halaman berpindah ke /projects/archive secara AJAX via HX-Location</i></li>';
    document.getElementById('hdr').textContent = 'HTTP/1.1 200 OK\nHX-Location: {"path":"/projects/archive","target":"#main-content"}';
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Response Header Vary: HX-Request untuk Keamanan Cache Browser',
      text: '<p>Jika satu URL yang sama (misal <code>/tasks</code>) mengembalikan halaman penuh untuk browser biasa dan potongan partial untuk request HTMX, selalu sertakan header <code>Vary: HX-Request</code> dari server. Tanpa header <code>Vary</code>, browser atau CDN bisa salah menyimpan cache partial HTMX lalu menampilkannya tanpa CSS saat pengguna menekan tombol Back atau membuka ulang URL tersebut.</p>'
    },
    {
      type: 'warn',
      title: 'Perbedaan Kritis HX-Redirect vs HX-Location',
      text: '<p><code>HX-Redirect</code> memicu pemuatan ulang halaman secara penuh (<i>hard navigation</i>), cocok saat login, logout, atau perubahan sesi besar. Sebaliknya, <code>HX-Location</code> melakukan navigasi AJAX di dalam HTMX tanpa me-reload aset <code>&lt;head&gt;</code>, cocok setelah membuat entitas baru lalu ingin langsung pindah ke halaman detailnya secara mulus.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['HX-Request', 'Request header bernilai true dari HTMX untuk memberitahu server bahwa pemanggil menginginkan respons partial HTMX.'],
        ['Vary: HX-Request', 'Response header HTTP agar cache browser/CDN memisahkan versi halaman penuh dan versi partial pada URL yang sama.'],
        ['HX-Redirect', 'Response header yang memerintahkan browser berpindah ke URL baru dengan full page reload.'],
        ['HX-Location', 'Response header untuk memicu navigasi AJAX HTMX ke URL baru tanpa reload penuh.'],
        ['HX-Refresh', 'Response header bernilai true untuk memaksa browser memuat ulang seluruh halaman saat ini.'],
        ['HX-Trigger', 'Response header dari server untuk memicu event JavaScript custom di browser (dapat membawa payload JSON).'],
        ['HX-Trigger-After-Swap', 'Varian HX-Trigger yang baru menembakkan event setelah elemen baru selesai dimasukkan ke DOM.'],
        ['HX-Retarget & HX-Reswap', 'Response header untuk menimpa target selector dan metode swap secara dinamis dari server.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Atur endpoint <code>GET /items</code> di backend Anda agar memeriksa header <code>HX-Request</code> dan <code>HX-Boosted</code>, serta mengembalikan header <code>Vary: HX-Request</code>.</li><li>Tambahkan validasi server-side yang mengembalikan status <code>422</code> bersama header <code>HX-Retarget</code> dan <code>HX-Reswap</code> agar pesan error tampil di kotak peringatan khusus tanpa merusak daftar utama.</li><li>Implementasikan sistem Toast Notification di halaman utama yang mendengarkan event <code>showToast</code>, lalu kirim header <code>HX-Trigger</code> berisi payload JSON saat data berhasil disimpan.</li><li><b>Checkpoint:</b> pembaca mampu menyusun arsitektur template Layout vs Partial yang bebas duplikasi serta mengendalikan perilaku browser sepenuhnya dari server memakai Response Headers <code>HX-*</code>.</li></ol>'
    }
  ],
  recap: [
    'Memisahkan <b>Full Page Layout</b> dan <b>HTML Partials</b> serta mendeteksi <code>HX-Request: true</code> (dan <code>HX-Boosted</code>) menjaga satu URL tetap mendukung reload penuh dan swap parsial.',
    'Selalu sertakan header HTTP <code>Vary: HX-Request</code> agar cache browser dan CDN tidak mencampur fragmen partial dengan dokumen HTML utuh.',
    '<code>HX-Redirect</code>, <code>HX-Location</code>, dan <code>HX-Refresh</code> mengatur navigasi dari server, sedangkan <code>HX-Retarget</code> dan <code>HX-Reswap</code> mengubah tujuan swap secara dinamis.',
    '<code>HX-Trigger</code> dan <code>HX-Trigger-After-Swap</code> memicu event custom (seperti toast notification atau tutup modal) langsung dari respons server.'
  ]
});
