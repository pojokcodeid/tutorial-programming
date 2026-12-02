/* ============================================================
   Pelajaran HTMX — 14: Capstone Project: Task Tracker & Cheat Sheet
   (Fase 7: Capstone Project, Quality Checklist & Lampiran Cheat Sheet)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'capstone-task-tracker',
  title: 'Capstone: Task Tracker (Kanban & Issue Tracker) dan Cheat Sheet',
  chapter: 'Capstone & Referensi',
  duration: '30 menit',
  intro: [
    'Selamat tiba di tahap puncak perjalanan belajar HTMX dari nol hingga mahir. Pada pelajaran penutup ini kita menyatukan seluruh konsep Fase 1 hingga Fase 6 ke dalam satu aplikasi Full-Stack nyata: <b>Aplikasi Manajemen Proyek / Task Tracker (Kanban &amp; Issue Tracker)</b> dengan backend pilihan Anda (Node/Express, Go, Python, atau PHP/Laravel) dan frontend hipermedia HTMX.',
    'Proyek capstone ini mengintegrasikan tujuh pilar wajib: Autentikasi &amp; CSRF dengan <code>HX-Redirect</code>, Dashboard dengan <code>hx-boost</code>, CRUD tugas lengkap dengan Inline Edit &amp; Modal detail, Live Search + Multi-Filter + Sorting tersinkron URL (<code>hx-push-url</code>), Infinite Scroll pada activity log, Upload lampiran file beserta progress bar, serta Toast Notification real-time lewat <code>HX-Trigger</code> dan <b>SSE</b>.',
    'Di akhir pelajaran ini tersedia pula <b>Checklist Kualitas Aplikasi HTMX</b> untuk audit sebelum rilis produksi serta <b>Lampiran Cheat Sheet Lengkap</b> berisi atribut utama, strategi <code>hx-swap</code>, dan HTTP Headers <code>HX-*</code>.'
  ],
  objectives: [
    'Merancang arsitektur Full-Stack Task Tracker (layout, partials, endpoints, SSE, keamanan) berbasis HDA',
    'Mengintegrasikan ketujuh fitur wajib Capstone menggunakan pola HTMX yang bersih dan tahan race condition',
    'Mengaudit aplikasi sebelum rilis menggunakan Checklist Kualitas Aplikasi HTMX (6 kriteria inti)',
    'Menguasai referensi cepat atribut utama, modifier hx-swap, dan HTTP headers Request/Response HTMX'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Arsitektur Capstone: Task Tracker (Kanban &amp; Issue Tracker)</h3><p>Aplikasi Task Tracker dibangun di atas satu template layout dasar (<code>layouts/base.html</code>) yang membungkus navigasi <code>hx-boost="true"</code>, proteksi CSRF global via <code>htmx:configRequest</code>, kontainer <code>#modal-root</code>, dan stream notifikasi <code>sse-connect</code>. Semua rute halaman merender HTML utuh jika diakses langsung atau fragmen partial apabila mendeteksi <code>HX-Request: true</code>.</p><figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 220" width="760" role="img" aria-label="Arsitektur Full-Stack Capstone Task Tracker HTMX">
        <rect x="16" y="16" width="228" height="188" rx="10" class="u-box"/>
        <text x="130" y="42" class="u-title">Shell Browser (base.html)</text>
        <text x="130" y="66" class="u-lbl" text-anchor="middle">hx-boost="true" + CSRF Header</text>
        <text x="130" y="84" class="u-lbl" text-anchor="middle">Filter Bar (hx-push-url)</text>
        <text x="130" y="102" class="u-lbl" text-anchor="middle">Kanban / Task List (Inline Edit)</text>
        <text x="130" y="120" class="u-lbl" text-anchor="middle">Activity Log (revealed scroll)</text>
        <text x="130" y="138" class="u-lbl" text-anchor="middle">#modal-root + Upload Progress</text>
        <text x="130" y="156" class="u-lbl" text-anchor="middle">SSE Notif + HX-Trigger Toast</text>
        <text x="130" y="182" class="u-sub" text-anchor="middle">0 bundler SPA, ~14KB gzip</text>

        <line x1="248" y1="110" x2="292" y2="110" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="296" y="16" width="228" height="188" rx="10" class="u-hl"/>
        <text x="410" y="42" class="u-title">Backend Server &amp; Middleware</text>
        <text x="410" y="66" class="u-lbl" text-anchor="middle">Auth + RBAC + CSRF Check</text>
        <text x="410" y="84" class="u-lbl" text-anchor="middle">(Session habis -&gt; HX-Redirect)</text>
        <text x="410" y="102" class="u-lbl" text-anchor="middle">Deteksi HX-Request &amp; Vary</text>
        <text x="410" y="120" class="u-lbl" text-anchor="middle">Validasi 422 + HX-Retarget</text>
        <text x="410" y="138" class="u-lbl" text-anchor="middle">Upload Multipart (&lt;= 5MB)</text>
        <text x="410" y="156" class="u-lbl" text-anchor="middle">SSE Stream + HX-Trigger JSON</text>
        <text x="410" y="182" class="u-sub" text-anchor="middle">Single Source of Truth</text>

        <line x1="528" y1="110" x2="572" y2="110" class="u-line" marker-end="url(#u-arrow)"/>

        <rect x="576" y="16" width="168" height="188" rx="10" class="u-box"/>
        <text x="660" y="42" class="u-title">Templates &amp; Data</text>
        <text x="660" y="72" class="u-lbl" text-anchor="middle">layouts/base.html</text>
        <text x="660" y="90" class="u-lbl" text-anchor="middle">pages/board.html</text>
        <text x="660" y="108" class="u-lbl" text-anchor="middle">partials/_task_card</text>
        <text x="660" y="126" class="u-lbl" text-anchor="middle">partials/_modal_detail</text>
        <text x="660" y="144" class="u-lbl" text-anchor="middle">partials/_activity_row</text>
        <text x="660" y="178" class="u-sub" text-anchor="middle">SQLite / Postgres + Disk</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 14.1</b> — Arsitektur lengkap Capstone Task Tracker yang memadukan tujuh fitur wajib dari Fase 1 hingga Fase 6.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Kerangka Shell Utama Task Tracker (hx-boost, CSRF, SSE, Filter, Modal)',
      lang: 'html',
      output: false,
      code: `<body hx-boost="true" hx-ext="response-targets,sse">
  <header class="topbar">
    <nav>
      <a href="/dashboard">Dashboard</a>
      <a href="/board">Kanban Board</a>
      <button hx-post="/logout" hx-confirm="Keluar dari akun?">Logout</button>
    </nav>
    <!-- Stream notifikasi real-time SSE -->
    <div sse-connect="/events/stream" sse-swap="toast" hx-swap="afterbegin" id="sse-toast"></div>
  </header>

  <main id="workspace">
    <!-- Live Search, Multi-Filter & Sorting tersinkron URL -->
    <form id="task-filters"
          hx-get="/tasks"
          hx-trigger="change, input changed delay:400ms from:#q"
          hx-target="#task-board"
          hx-push-url="true"
          hx-sync="this:replace">
      <input id="q" type="search" name="q" placeholder="Cari tugas...">
      <select name="priority">
        <option value="">Semua Prioritas</option>
        <option value="high">Tinggi</option>
        <option value="normal">Normal</option>
      </select>
      <select name="sort">
        <option value="newest">Terbaru</option>
        <option value="due_asc">Tenggat Terdekat</option>
      </select>
    </form>

    <section id="task-board">
      <!-- Daftar tugas (Inline Edit + Buka Modal + Hapus) -->
      <article id="task-1" class="task-card">
        <h4 hx-get="/tasks/1/edit-title" hx-target="this" hx-swap="outerHTML">
          Implementasi Proteksi CSRF
        </h4>
        <button hx-get="/tasks/1/modal" hx-target="#modal-root">Detail &amp; Lampiran</button>
      </article>
    </section>

    <!-- Infinite Scroll Activity Log -->
    <aside id="activity-log">
      <h3>Riwayat Aktivitas</h3>
      <div hx-get="/activities?page=2" hx-trigger="revealed" hx-swap="outerHTML">
        Memuat aktivitas...
      </div>
    </aside>
  </main>

  <div id="modal-root"></div>
</body>`,
      explain: [
        'Shell ini menggabungkan <code>hx-boost="true"</code> untuk navigasi antar halaman, <code>hx-push-url="true"</code> + <code>hx-sync="this:replace"</code> untuk filter tanpa race condition, serta SSE untuk stream notifikasi.',
        'Setiap kartu tugas mendukung <b>Inline Edit</b> pada judulnya dan membuka <b>Modal</b> detail (berisi deskripsi, komentar, dan form upload lampiran multipart) ke dalam <code>#modal-root</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Endpoint Modal Upload Lampiran dengan validasi & HX-Trigger Toast',
      lang: 'html',
      output: false,
      code: `<!-- Partial Modal Detail Tugas (/tasks/1/modal) -->
<div class="modal-backdrop">
  <div class="modal-dialog">
    <h3>Tugas #1: Implementasi Proteksi CSRF</h3>
    <div id="attach-error"></div>

    <form id="attach-form"
          hx-post="/tasks/1/attachments"
          hx-encoding="multipart/form-data"
          hx-target="#attach-list"
          hx-swap="beforeend"
          hx-target-422="#attach-error"
          hx-disabled-elt="find button">
      <input type="file" name="attachment" accept=".png,.jpg,.pdf" required>
      <button type="submit">Unggah Lampiran</button>
      <progress id="attach-bar" value="0" max="100" style="display:none;"></progress>
    </form>

    <ul id="attach-list"></ul>
  </div>
</div>`,
      explain: [
        'Jika ukuran file melebihi batas atau tipe MIME ditolak server, status <code>422</code> diarahkan ke <code>#attach-error</code> oleh ekstensi <code>response-targets</code> tanpa mengganggu daftar lampiran.',
        'Saat unggah berhasil, server membalas item <code>&lt;li&gt;</code> baru ke <code>#attach-list</code> sambil mengirim header <code>HX-Trigger</code> untuk memunculkan Toast Notification.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Checklist Kualitas Aplikasi HTMX (Sebelum Rilis)</h3><ul><li><b>Progressive Enhancement</b>: Link dan form utama tetap memakai <code>href</code> dan <code>action</code> yang masuk akal serta berfungsi saat JavaScript dimatikan.</li><li><b>URL Statefulness</b>: Halaman hasil filter, pencarian, dan pagination memakai <code>hx-push-url</code> / <code>hx-replace-url</code> sehingga tahan di-refresh dan di-bookmark.</li><li><b>Feedback Visual</b>: Setiap aksi asinkron memiliki indikator loading (<code>hx-indicator</code> / <code>.htmx-request</code>) dan proteksi double-submit (<code>hx-disabled-elt</code>).</li><li><b>Penanganan Error Anggun</b>: Kegagalan jaringan atau status <code>422</code>/<code>500</code> ditangani lewat <code>htmx:responseError</code>, <code>htmx:sendError</code>, atau <code>response-targets</code>.</li><li><b>Keamanan Terjamin</b>: Semua request mutasi dilindungi token CSRF, konten user dibungkus <code>hx-disable</code>, sesi habis memakai <code>HX-Redirect</code>, dan hak akses divalidasi di backend.</li><li><b>Responsif &amp; Cepat</b>: Payload HTML partial kecil, terkompresi Gzip/Brotli, serta bebas race condition berkat <code>hx-sync</code> dan <code>delay</code>.</li></ul>'
    },
    {
      type: 'text',
      html: '<h3>Lampiran: Cheat Sheet Atribut Utama, Modifier Swap, &amp; HTTP Headers</h3><table><thead><tr><th>Atribut</th><th>Fungsi</th><th>Contoh Penggunaan</th></tr></thead><tbody><tr><td><code>hx-get</code> / <code>hx-post</code></td><td>Mengirim HTTP GET atau POST ke URL</td><td><code>hx-get="/api/items"</code></td></tr><tr><td><code>hx-put</code> / <code>hx-patch</code> / <code>hx-delete</code></td><td>Mengirim HTTP PUT, PATCH, atau DELETE</td><td><code>hx-delete="/api/items/1"</code></td></tr><tr><td><code>hx-target</code></td><td>Menentukan elemen target hasil swap</td><td><code>hx-target="#item-list"</code></td></tr><tr><td><code>hx-swap</code></td><td>Cara penyisipan DOM (<code>innerHTML</code>, <code>outerHTML</code>, <code>beforeend</code>, <code>afterbegin</code>, <code>delete</code>, <code>none</code>)</td><td><code>hx-swap="beforeend"</code></td></tr><tr><td><code>hx-trigger</code></td><td>Event pemicu request + modifier</td><td><code>hx-trigger="input changed delay:400ms"</code></td></tr><tr><td><code>hx-vals</code> / <code>hx-include</code></td><td>Menambah data JSON atau menyertakan input lain</td><td><code>hx-vals=\'{"status":"done"}\'</code></td></tr><tr><td><code>hx-indicator</code> / <code>hx-disabled-elt</code></td><td>Indikator loading dan disable tombol selama request</td><td><code>hx-disabled-elt="this"</code></td></tr><tr><td><code>hx-push-url</code> / <code>hx-boost</code></td><td>Update URL browser &amp; ubah link/form menjadi AJAX</td><td><code>hx-boost="true"</code></td></tr><tr><td><code>hx-confirm</code> / <code>hx-sync</code></td><td>Konfirmasi dialog dan sinkronisasi antrean request</td><td><code>hx-sync="closest form:abort"</code></td></tr><tr><td><code>hx-swap-oob</code></td><td>Memperbarui elemen di luar target utama sekaligus</td><td><code>hx-swap-oob="true"</code></td></tr></tbody></table><table><thead><tr><th>Tipe</th><th>Nama Header</th><th>Fungsi</th></tr></thead><tbody><tr><td><b>Request</b></td><td><code>HX-Request</code> / <code>HX-Target</code> / <code>HX-Trigger</code></td><td>Menandai request HTMX, ID target, dan ID elemen pemicu</td></tr><tr><td><b>Response</b></td><td><code>HX-Redirect</code> / <code>HX-Location</code> / <code>HX-Refresh</code></td><td>Redirect penuh, navigasi AJAX, atau refresh penuh dari server</td></tr><tr><td><b>Response</b></td><td><code>HX-Trigger</code> / <code>HX-Trigger-After-Swap</code></td><td>Memicu custom event JS dari server (mis. toast JSON)</td></tr><tr><td><b>Response</b></td><td><code>HX-Retarget</code> / <code>HX-Reswap</code></td><td>Mengganti selector target dan strategi swap secara dinamis</td></tr></tbody></table>'
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Mini Capstone Task Tracker (Kanban, Filter, Inline Edit, Upload, Toast)',
      lang: 'html',
      hint: 'Uji fitur capstone secara terpadu: filter prioritas, klik judul untuk Inline Edit, unggah lampiran tugas, dan pantau notifikasi Toast HX-Trigger.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 10px; background: #f8fafc; color: #0f172a; }
  .top { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  input, select { padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  button { padding: 5px 9px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #2563eb; border-color: #2563eb; color: #fff; }
  .toast { background: #0f172a; color: #38bdf8; padding: 6px 10px; border-radius: 6px; font-size: 12px; margin-bottom: 8px; display: none; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .col { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px; }
  .card { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 6px; padding: 7px; margin-bottom: 6px; }
  .badge { font-size: 10.5px; padding: 1px 6px; border-radius: 9999px; background: #dbeafe; color: #1d4ed8; font-weight: 700; }
</style>
</head>
<body>
<div id="toast" class="toast"></div>
<div class="top">
  <input id="q" type="search" placeholder="Live Search + push-url...">
  <select id="prio">
    <option value="all">Semua Prioritas</option>
    <option value="high">Tinggi</option>
    <option value="normal">Normal</option>
  </select>
  <button id="add" class="pri">+ Tugas Baru</button>
</div>
<div class="cols">
  <div class="col"><b>Todo</b><div id="todo-col" style="margin-top:6px;"></div></div>
  <div class="col"><b>Done</b><div id="done-col" style="margin-top:6px;"></div></div>
</div>
<script>
  var tasks = [
    { id: 1, title: 'Pasang CSRF & HX-Redirect', prio: 'high', done: false },
    { id: 2, title: 'Tambahkan Infinite Scroll Log', prio: 'normal', done: false },
    { id: 3, title: 'Setup SSE Toast Notification', prio: 'high', done: true }
  ];
  var nextId = 4;

  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = '[HX-Trigger Toast] ' + msg;
    t.style.display = 'block';
    setTimeout(function () { t.style.display = 'none'; }, 2400);
  }

  function render() {
    var q = document.getElementById('q').value.toLowerCase();
    var p = document.getElementById('prio').value;
    var todoHtml = ''; var doneHtml = '';
    for (var i = 0; i < tasks.length; i++) {
      var t = tasks[i];
      if (q && t.title.toLowerCase().indexOf(q) === -1) continue;
      if (p !== 'all' && t.prio !== p) continue;
      var card = '<div class="card"><div><span class="badge">' + t.prio + '</span> <b data-edit="' + t.id + '" style="cursor:pointer" title="Klik untuk Inline Edit">' + t.title + '</b></div>' +
        '<div style="margin-top:5px;display:flex;gap:4px;"><button data-tog="' + t.id + '">' + (t.done ? 'Kembalikan' : 'Selesai') + '</button><button data-del="' + t.id + '">Hapus</button></div></div>';
      if (t.done) doneHtml += card; else todoHtml += card;
    }
    document.getElementById('todo-col').innerHTML = todoHtml || '<em>Kosong</em>';
    document.getElementById('done-col').innerHTML = doneHtml || '<em>Kosong</em>';

    document.querySelectorAll('[data-tog]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-tog'));
        tasks.forEach(function (t) { if (t.id === id) t.done = !t.done; });
        toast('Status tugas #' + id + ' diperbarui.');
        render();
      };
    });
    document.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-del'));
        if (!confirm('hx-confirm: Hapus tugas #' + id + '?')) return;
        tasks = tasks.filter(function (t) { return t.id !== id; });
        toast('Tugas #' + id + ' dihapus.');
        render();
      };
    });
    document.querySelectorAll('[data-edit]').forEach(function (el) {
      el.onclick = function () {
        var id = Number(this.getAttribute('data-edit'));
        var cur = tasks.filter(function (t) { return t.id === id; })[0];
        var nextTitle = prompt('Inline Edit Judul:', cur.title);
        if (nextTitle && nextTitle.trim()) {
          cur.title = nextTitle.trim();
          toast('Judul tugas #' + id + ' disimpan.');
          render();
        }
      };
    });
  }

  document.getElementById('q').oninput = render;
  document.getElementById('prio').onchange = render;
  document.getElementById('add').onclick = function () {
    tasks.push({ id: nextId++, title: 'Tugas Baru #' + (nextId - 1), prio: 'normal', done: false });
    toast('Tugas baru ditambahkan via beforeend.');
    render();
  };
  render();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Mulai Capstone Secara Bertahap dari Server-Rendered HTML Polos',
      text: '<p>Jangan mencoba memasang SSE, Infinite Scroll, dan Inline Edit sekaligus di menit pertama. Bangun dulu halaman CRUD standar dengan link dan form HTML biasa yang bekerja tanpa JavaScript, lalu tambahkan atribut <code>hx-*</code> lapis demi lapis sambil memverifikasi setiap langkah dengan Integration Test dan E2E Test.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Abaikan Checklist Kualitas Saat Proyek Membesar',
      text: '<p>Ketika fitur bertambah banyak, jebakan terbesar adalah melupakan header <code>Vary: HX-Request</code>, membiarkan tombol mutasi tanpa <code>hx-disabled-elt</code>, atau lupa memeriksa otorisasi pada endpoint partial baru seperti modal komentar dan upload lampiran. Jadikan enam butir Checklist Kualitas sebagai bagian dari ulasan kode (<i>code review</i>) setiap fitur baru.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Capstone Task Tracker', 'Proyek akhir Full-Stack Kanban & Issue Tracker yang menggabungkan seluruh teknik HTMX dari Fase 1 sampai Fase 6.'],
        ['URL Statefulness', 'Kemampuan halaman mempertahankan hasil filter, pencarian, dan halaman aktif saat di-refresh atau dibagikan melalui URL.'],
        ['Kanban Board', 'Papan visual pengelompokan tugas berdasarkan status kolom (Todo, In Progress, Done) dengan pembaruan partial per kartu.'],
        ['Activity Log', 'Riwayat aktivitas proyek yang dimuat bertahap menggunakan pola Infinite Scroll (hx-trigger="revealed").'],
        ['Multipart Validation', 'Pemeriksaan ukuran maksimum dan tipe MIME file di server sebelum menyimpan lampiran dan mengembalikan partial.'],
        ['Cheat Sheet HTMX', 'Daftar ringkas atribut inti, strategi hx-swap, dan header HX-* sebagai rujukan cepat selama pengembangan.'],
        ['Quality Checklist', 'Enam kriteria audit mutu aplikasi HTMX mencakup progressive enhancement, UX feedback, error handling, keamanan, dan performa.'],
        ['Locality of Behavior', 'Prinsip desain HTMX di mana perilaku elemen terlihat jelas langsung di dekat markup HTML-nya tanpa melompat ke banyak file terpisah.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun proyek <b>Task Tracker</b> full-stack dengan backend pilihan Anda (Go, Express, Django/FastAPI, atau Laravel) yang memenuhi ketujuh fitur wajib Capstone pada Fase 7 roadmap.</li><li>Lakukan audit proyek Anda terhadap enam poin <b>Checklist Kualitas Aplikasi HTMX</b> dan perbaiki setiap celah (misalnya tambah <code>Vary: HX-Request</code>, <code>hx-disabled-elt</code>, dan <code>hx-disable</code> pada komentar).</li><li>Tulis minimal satu Backend Integration Test (untuk autentikasi + CRUD partial) dan satu Playwright E2E Test untuk alur Live Search dan Upload Lampiran.</li><li><b>Checkpoint:</b> pembaca telah menguasai ekosistem HTMX dari paradigma dasar HDA hingga siap membangun, menguji, mengamankan, dan merilis aplikasi web interaktif modern di produksi.</li></ol>'
    }
  ],
  recap: [
    'Proyek Capstone <b>Task Tracker</b> membuktikan bahwa aplikasi modern lengkap (Auth, Kanban CRUD, Inline Edit, Modal, Live Search, Upload Progress, dan SSE Toast) dapat dibangun tanpa kompleksitas SPA.',
    'Selalu audit aplikasi menggunakan enam butir <b>Checklist Kualitas</b>: Progressive Enhancement, URL Statefulness, Feedback Visual, Error Handling, Keamanan, dan Performa.',
    'Cheat Sheet atribut <code>hx-*</code>, strategi <code>hx-swap</code>, dan HTTP Headers <code>HX-*</code> menjadi referensi cepat sehari-hari.',
    'Dengan selesainya pelajaran ke-14 ini, Anda siap melanjutkan ke kuis evaluasi akhir untuk menguji pemahaman menyeluruh seluruh materi HTMX.'
  ]
});
