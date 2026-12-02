/* ============================================================
   Pelajaran HTMX — 07: CRUD, Pagination, Filtering, Sorting, Inline Edit, Modal
   (Fase 4: Pola UI Modern / Design Patterns)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'pola-ui-crud-modal',
  title: 'CRUD, Pagination, Filter, Sort, Inline Edit, dan Modal',
  chapter: 'Pola UI Modern',
  duration: '25 menit',
  intro: [
    'Setelah menguasai request, target, swap, trigger, dan form, saatnya merangkai semuanya menjadi pola desain UI dunia nyata (<i>Hypermedia Design Patterns</i>). Hampir seluruh interaksi aplikasi bisnis — mulai dari tabel data dengan filter dan pengurutan, edit data langsung di tempat, hingga jendela dialog/modal — dapat dibangun dengan kode HTML yang sangat ringkas.',
    'Dalam arsitektur HTMX, <b>CRUD</b> tidak butuh state array di JavaScript: Create menyisipkan baris baru ke daftar via <code>beforeend</code>, Read memuat partial, Update mengganti satu baris via <code>outerHTML</code>, dan Delete menghapus baris dengan animasi fade-out. Pagination dan Infinite Scroll cukup memanfaatkan tombol <i>Load More</i> atau pemicu <code>hx-trigger="revealed"</code>.',
    'Di pelajaran ini kita juga membedah dua pola UX modern yang paling digemari: <b>Inline Edit (Click-to-Edit)</b> yang menukar teks statis menjadi form edit di tempatnya, serta <b>Modal Dinamis</b> yang kontennya dimuat dari server dan ditutup rapi lewat event atau header <code>HX-Trigger</code>.'
  ],
  objectives: [
    'Membangun operasi CRUD lengkap berbasis partial HTML (append, replace row, fade-out delete)',
    'Mengimplementasikan Pagination (Load More), Infinite Scroll (revealed), serta Filtering & Sorting tersinkron URL',
    'Merancang pola Inline Edit (Click-to-Edit) menggunakan transisi hx-get form edit dan hx-put simpan',
    'Memuat konten Modal/Dialog secara dinamis dari server dan menutupnya lewat event atau HX-Trigger'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Pola CRUD Lengkap, Pagination, serta Filtering &amp; Sorting</h3><p>Pada tabel atau daftar data dengan HTMX, setiap baris idealnya dibungkus dalam satu file partial tersendiri (misalnya <code>_contact_row.html</code>) sehingga baik saat rendering halaman awal, saat menambah baris baru, maupun saat memperbarui satu baris, server memakai template yang sama persis.</p><ul><li><b>Pagination &amp; Infinite Scroll</b>: alih-alih melacak nomor halaman di state JavaScript, baris terakhir dari halaman ke-<code>N</code> cukup menyertakan tombol <i>Load More</i> atau sentinel <code>hx-trigger="revealed"</code> yang mengarah ke <code>?page=N+1</code> dengan <code>hx-swap="outerHTML"</code>.</li><li><b>Filtering &amp; Sorting</b>: gabungkan beberapa kontrol filter dengan <code>hx-include</code> (atau bungkus dalam satu <code>&lt;form&gt;</code>), arahkan ke <code>&lt;tbody&gt;</code>, dan tambahkan <code>hx-push-url="true"</code> agar hasil filter tersimpan di URL browser dan bisa di-bookmark.</li></ul>'
    },
    {
      type: 'example',
      title: 'CRUD baris tabel + Filtering & Sorting dengan hx-include dan hx-push-url',
      lang: 'html',
      output: false,
      code: `<!-- Bar kontrol Filter & Sorting -->
<div id="filter-bar"
     hx-get="/contacts"
     hx-trigger="change, input delay:400ms from:#q-filter"
     hx-include="#q-filter, #sort-by, #role-filter"
     hx-target="#contacts-tbody"
     hx-push-url="true">
  <input id="q-filter" type="search" name="q" placeholder="Cari kontak...">
  <select id="role-filter" name="role">
    <option value="">Semua Peran</option>
    <option value="admin">Admin</option>
    <option value="member">Member</option>
  </select>
  <select id="sort-by" name="sort">
    <option value="name_asc">Nama A-Z</option>
    <option value="newest">Terbaru</option>
  </select>
</div>

<!-- Tabel daftar kontak + Infinite Scroll di baris paling akhir -->
<table>
  <tbody id="contacts-tbody">
    <tr id="contact-1">
      <td>Siti Rahma</td>
      <td>siti@contoh.id</td>
      <td>
        <button hx-delete="/contacts/1"
                hx-confirm="Hapus Siti Rahma?"
                hx-target="closest tr"
                hx-swap="outerHTML swap:250ms">Hapus</button>
      </td>
    </tr>
    <!-- Sentinel Infinite Scroll -->
    <tr hx-get="/contacts?page=2" hx-trigger="revealed" hx-swap="outerHTML">
      <td colspan="3">Memuat kontak berikutnya...</td>
    </tr>
  </tbody>
</table>`,
      explain: [
        '<code>hx-push-url="true"</code> memperbarui query string browser menjadi misalnya <code>/contacts?q=siti&amp;role=admin</code> sehingga me-refresh browser tetap mempertahankan filter yang sama.',
        'Baris sentinel <code>hx-trigger="revealed"</code> dengan <code>hx-swap="outerHTML"</code> mengganti dirinya sendiri dengan kumpulan <code>&lt;tr&gt;</code> halaman kedua plus sentinel halaman ketiga.',
        'Tombol hapus memakai <code>swap:250ms</code> agar animasi fade-out CSS pada kelas <code>.htmx-swapping</code> terlihat halus sebelum baris lenyap.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pola Inline Edit (Click-to-Edit)</h3><p>Pola <b>Click-to-Edit</b> memungkinkan pengguna mengubah nama tugas atau baris data langsung di tempat tanpa berpindah halaman atau membuka modal besar. Alurnya berupa dua langkah bolak-balik yang elegan:</p><ol><li><b>Mode Baca &rarr; Mode Edit</b>: tombol/teks memanggil <code>hx-get="/items/5/edit"</code> dengan <code>hx-target="closest .item-row"</code> dan <code>hx-swap="outerHTML"</code>. Server mengembalikan partial berisi <code>&lt;form&gt;</code> input plus tombol Simpan dan Batal.</li><li><b>Simpan atau Batal &rarr; Mode Baca</b>: tombol Simpan mengirim <code>hx-put="/items/5"</code> dan server mengembalikan partial mode baca baru; tombol Batal cukup memanggil <code>hx-get="/items/5"</code> untuk mengembalikan tampilan awal tanpa menyimpan.</li></ol>'
    },
    {
      type: 'example',
      title: 'Implementasi dua arah Inline Edit (Mode Baca <-> Mode Edit)',
      lang: 'html',
      output: false,
      code: `<!-- 1. Partial Mode Baca (dikembalikan saat awal dan setelah simpan/batal) -->
<div id="task-5" class="task-row">
  <span>Menulis Dokumentasi HTMX</span>
  <button hx-get="/tasks/5/edit"
          hx-target="closest .task-row"
          hx-swap="outerHTML">
    Edit Judul
  </button>
</div>

<!-- 2. Partial Mode Edit (dikembalikan oleh GET /tasks/5/edit) -->
<form id="task-5"
      class="task-row editing"
      hx-put="/tasks/5"
      hx-target="this"
      hx-swap="outerHTML">
  <input type="text" name="title" value="Menulis Dokumentasi HTMX" autofocus required>
  <button type="submit">Simpan</button>
  <button type="button"
          hx-get="/tasks/5"
          hx-target="closest .task-row"
          hx-swap="outerHTML">
    Batal
  </button>
</form>`,
      explain: [
        'Kedua fragmen memiliki ID (<code>id="task-5"</code>) dan kelas (<code>class="task-row"</code>) yang sama sehingga pertukaran bolak-balik antara <code>&lt;div&gt;</code> dan <code>&lt;form&gt;</code> bekerja mulus.',
        'Atribut <code>autofocus</code> pada input langsung mengarahkan kursor pengetikan begitu form edit disisipkan ke DOM.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pola Modal &amp; Dialog Dinamis</h3><p>Daripada merender puluhan modal tersembunyi di halaman sejak awal, pola HTMX yang bersih cukup menyediakan satu kontainer kosong (misalnya <code>&lt;div id="modal-root"&gt;&lt;/div&gt;</code>) atau satu tag <code>&lt;dialog&gt;</code> di tata letak utama. Ketika tombol detail diklik, <code>hx-get</code> memuat konten modal dari server ke dalam <code>#modal-root</code>.</p><p>Untuk menutup modal secara otomatis setelah form di dalam modal sukses disimpan, server dapat memicu custom event via header respons <code>HX-Trigger: closeModal</code>, atau mengosongkan kembali <code>#modal-root</code> menggunakan <code>hx-swap-oob="innerHTML"</code>.</p>'
    },
    {
      type: 'example',
      title: 'Memuat konten modal dari server dan menutupnya lewat HX-Trigger',
      lang: 'html',
      output: false,
      code: `<!-- Tombol pemicu di halaman utama -->
<button hx-get="/tasks/5/modal" hx-target="#modal-root">
  Buka Detail &amp; Komentar
</button>

<!-- Kontainer modal kosong di dasar <body> -->
<div id="modal-root"></div>

<!-- Contoh partial HTML yang dikirim server ke #modal-root -->
<!--
<div class="modal-backdrop" id="active-modal">
  <div class="modal-card">
    <h3>Detail Tugas #5</h3>
    <form hx-post="/tasks/5/comments" hx-target="#comment-list" hx-swap="beforeend">
      <input type="text" name="comment" required>
      <button type="submit">Simpan Komentar</button>
      <button type="button" onclick="document.getElementById('modal-root').innerHTML = ''">Tutup</button>
    </form>
  </div>
</div>
-->

<script>
  // Server mengirim header: HX-Trigger: closeModal setelah mutasi sukses
  document.body.addEventListener('closeModal', function () {
    document.getElementById('modal-root').innerHTML = '';
  });
</script>`,
      explain: [
        'Halaman awal tetap ringan karena HTML detail modal hanya diambil ketika benar-benar dibuka pengguna.',
        'Memakai header respons <code>HX-Trigger: closeModal</code> memastikan modal hanya tertutup apabila server benar-benar sukses menyimpan data (bukan saat validasi 422 gagal).'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji CRUD, Filter, Inline Edit, dan Modal dalam satu demo',
      lang: 'html',
      hint: 'Coba filter daftar, klik Edit pada salah satu tugas untuk melakukan Inline Edit, buka Modal detail, atau hapus baris.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap; }
  input, select { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  button { padding: 5px 9px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #2563eb; border-color: #2563eb; color: #fff; }
  button.del { color: #dc2626; border-color: #fecaca; }
  .row { display: flex; align-items: center; gap: 6px; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 9px; margin-bottom: 6px; }
  .row .title { flex: 1; font-weight: 500; }
  .modal-bg { position: fixed; inset: 0; background: rgba(15,23,42,0.5); display: flex; align-items: center; justify-content: center; }
  .modal { background: #fff; padding: 14px; border-radius: 8px; width: 290px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); }
</style>
</head>
<body>
<div class="bar">
  <input id="q" type="search" placeholder="Filter tugas (hx-get)...">
  <input id="new-t" type="text" placeholder="Tugas baru...">
  <button id="add" class="pri">+ Tambah (beforeend)</button>
</div>
<div id="list"></div>
<div id="modal-root"></div>
<script>
  var tasks = [
    { id: 1, title: 'Rancang skema partial HTML', editing: false },
    { id: 2, title: 'Terapkan hx-push-url pada filter', editing: false },
    { id: 3, title: 'Uji modal dengan HX-Trigger', editing: false }
  ];
  var nextId = 4;

  function render() {
    var q = document.getElementById('q').value.toLowerCase();
    var html = '';
    for (var i = 0; i < tasks.length; i++) {
      var t = tasks[i];
      if (q && t.title.toLowerCase().indexOf(q) === -1) continue;
      if (t.editing) {
        html += '<div class="row"><input id="ed-' + t.id + '" style="flex:1" value="' + t.title + '"><button class="pri" data-save="' + t.id + '">Simpan</button><button data-cancel="' + t.id + '">Batal</button></div>';
      } else {
        html += '<div class="row"><span class="title">' + t.title + '</span><button data-edit="' + t.id + '">Edit</button><button data-modal="' + t.id + '">Detail</button><button class="del" data-del="' + t.id + '">Hapus</button></div>';
      }
    }
    document.getElementById('list').innerHTML = html || '<em>Tidak ada tugas cocok.</em>';
    bindRowButtons();
  }

  function bindRowButtons() {
    document.querySelectorAll('[data-edit]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-edit'));
        tasks.forEach(function (t) { if (t.id === id) t.editing = true; });
        render();
      };
    });
    document.querySelectorAll('[data-cancel]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-cancel'));
        tasks.forEach(function (t) { if (t.id === id) t.editing = false; });
        render();
      };
    });
    document.querySelectorAll('[data-save]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-save'));
        var val = document.getElementById('ed-' + id).value.trim();
        tasks.forEach(function (t) { if (t.id === id) { if (val) t.title = val; t.editing = false; } });
        render();
      };
    });
    document.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-del'));
        tasks = tasks.filter(function (t) { return t.id !== id; });
        render();
      };
    });
    document.querySelectorAll('[data-modal]').forEach(function (b) {
      b.onclick = function () {
        var id = Number(this.getAttribute('data-modal'));
        var item = tasks.filter(function (t) { return t.id === id; })[0];
        document.getElementById('modal-root').innerHTML =
          '<div class="modal-bg"><div class="modal"><h4 style="margin:0 0 6px">Detail Tugas #' + item.id + '</h4><p style="margin:0 0 10px">' + item.title + '</p><button id="close-m" class="pri">Tutup Modal</button></div></div>';
        document.getElementById('close-m').onclick = function () { document.getElementById('modal-root').innerHTML = ''; };
      };
    });
  }

  document.getElementById('q').oninput = render;
  document.getElementById('add').onclick = function () {
    var v = document.getElementById('new-t').value.trim();
    if (!v) return;
    tasks.push({ id: nextId++, title: v, editing: false });
    document.getElementById('new-t').value = '';
    render();
  };
  render();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Elemen Native <dialog> untuk Aksesibilitas Modal',
      text: '<p>Elemen HTML5 <code>&lt;dialog&gt;</code> yang dibuka via <code>dialog.showModal()</code> otomatis menangani tombol <code>Escape</code>, <i>focus trapping</i>, serta lapisan backdrop tanpa library tambahan. Anda cukup memuat isi <code>&lt;dialog&gt;</code> lewat HTMX lalu memanggil <code>showModal()</code> pada event <code>htmx:afterSwap</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Hindari Kehilangan State Filter Saat Pagination Berjalan',
      text: '<p>Ketika pengguna memfilter tabel (misalnya <code>?role=admin</code>) lalu menggulir ke bawah untuk Infinite Scroll, pastikan URL sentinel pagination di halaman kedua ikut membawa parameter filter yang sedang aktif (<code>/contacts?role=admin&amp;page=2</code>), atau tambahkan <code>hx-include="#filter-bar"</code> pada elemen sentinel.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['HTML Partial Template', 'Template komponen kecil di server (seperti satu baris tabel) yang dipakai ulang baik pada render penuh maupun swap HTMX.'],
        ['Infinite Scroll', 'Teknik memuat halaman data berikutnya otomatis saat pengguna menggulir ke elemen sentinel (hx-trigger="revealed").'],
        ['Sentinel Element', 'Elemen penanda di akhir daftar yang memicu request halaman selanjutnya ketika masuk ke viewport.'],
        ['Click-to-Edit (Inline Edit)', 'Pola UI yang menukar teks statis menjadi form input di tempatnya saat diklik, lalu kembali ke teks setelah disimpan.'],
        ['Dynamic Modal', 'Jendela dialog yang HTML-nya dimuat on-demand dari server ke dalam kontainer modal kosong.'],
        ['HX-Trigger Header', 'Response header dari server untuk memicu event JavaScript custom (seperti menutup modal atau menampilkan toast).'],
        ['Query String Sync', 'Menyimpan state filter, pencarian, dan sorting ke URL browser agar tahan di-refresh dan dapat di-bookmark.'],
        ['Focus Trapping', 'Menjaga fokus keyboard tetap berada di dalam modal selama jendela modal aktif untuk aksesibilitas.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat halaman manajemen kontak dengan fitur tambah data (<code>hx-swap="beforeend"</code>), edit inline (<code>hx-get</code> form edit &rarr; <code>hx-put</code> simpan), dan hapus dengan animasi fade-out.</li><li>Tambahkan filter kategori dan dropdown pengurutan yang digabung memakai <code>hx-include</code> dan disinkronkan ke URL dengan <code>hx-push-url="true"</code>.</li><li>Buat tombol "Detail" pada tiap baris yang memuat konten modal ke <code>#modal-root</code> dan otomatis menutup modal ketika form di dalam modal menerima header <code>HX-Trigger: closeModal</code>.</li><li><b>Checkpoint:</b> pembaca mampu mengimplementasikan seluruh pola UI inti web modern (CRUD, Pagination/Infinite Scroll, Filter/Sort, Inline Edit, dan Modal dinamis) murni dengan HTMX dan partial HTML.</li></ol>'
    }
  ],
  recap: [
    'CRUD dengan HTMX memanfaatkan template partial baris tunggal untuk Create (<code>beforeend</code>), Update (<code>outerHTML</code>), dan Delete (<code>swap:250ms</code>).',
    'Pagination dan Infinite Scroll cukup memakai sentinel <code>hx-trigger="revealed"</code> dengan <code>hx-swap="outerHTML"</code>.',
    'Filtering &amp; Sorting tetap stateful di URL menggunakan <code>hx-include</code> dan <code>hx-push-url="true"</code>.',
    'Inline Edit (<code>hx-get</code> &harr; <code>hx-put</code>) serta Modal dinamis yang ditutup via <code>HX-Trigger</code> memberikan pengalaman setara SPA dengan kompleksitas minimal.'
  ]
});
