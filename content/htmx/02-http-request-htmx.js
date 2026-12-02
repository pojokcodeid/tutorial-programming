/* ============================================================
   Pelajaran HTMX — 02: HTTP Request Menggunakan hx-get, hx-post, dan Lainnya
   (Fase 2: Mekanisme Inti HTMX)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'http-request-htmx',
  title: 'HTTP Request: hx-get, hx-post, dan Lainnya',
  chapter: 'Mekanisme Inti HTMX',
  duration: '20 menit',
  intro: [
    'Pada HTML biasa, tag <code>&lt;form&gt;</code> hanya mendukung metode <code>GET</code> dan <code>POST</code>. Padahal dalam desain web RESTful, setiap jenis aksi memiliki semantik metode HTTP yang jelas: membaca data dengan <code>GET</code>, membuat data baru dengan <code>POST</code>, mengganti utuh dengan <code>PUT</code>, mengubah sebagian dengan <code>PATCH</code>, dan menghapus dengan <code>DELETE</code>.',
    'HTMX menghadirkan kelima metode HTTP tersebut langsung melalui atribut HTML: <code>hx-get</code>, <code>hx-post</code>, <code>hx-put</code>, <code>hx-patch</code>, dan <code>hx-delete</code>. Elemen apa pun — tombol, baris tabel, tautan, maupun container — dapat mengeksekusi permintaan HTTP yang sesuai semantiknya tanpa perlu menulis fungsi <code>fetch()</code> manual.',
    'Di pelajaran ini kita juga mempelajari cara mengirim data ekstra menggunakan <code>hx-vals</code> dan <code>hx-include</code>, menyaring parameter lewat <code>hx-params</code>, menyisipkan custom HTTP header dengan <code>hx-headers</code>, serta meminta persetujuan pengguna sebelum aksi destruktif menggunakan <code>hx-confirm</code>.'
  ],
  objectives: [
    'Menggunakan kelima atribut metode HTTP HTMX (hx-get, hx-post, hx-put, hx-patch, hx-delete) sesuai semantiknya',
    'Mengirim nilai tambahan secara statis maupun dinamis dengan hx-vals dan hx-include',
    'Mengelola parameter request memakai hx-params dan menambahkan header kustom dengan hx-headers',
    'Menerapkan dialog konfirmasi aman sebelum request berjalan menggunakan hx-confirm'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Metode HTTP Lengkap di HTMX</h3><p>Setiap atribut aksi HTTP di HTMX menerima URL tujuan sebagai nilainya. Cara HTMX mengirim parameter bergantung pada metode yang digunakan:</p><table><thead><tr><th>Atribut</th><th>Metode HTTP</th><th>Letak Parameter</th><th>Contoh Kasus Penggunaan</th></tr></thead><tbody><tr><td><code>hx-get</code></td><td><code>GET</code></td><td>Query string URL (<code>?q=...</code>)</td><td>Memuat detail, pencarian, filter, pagination</td></tr><tr><td><code>hx-post</code></td><td><code>POST</code></td><td>Request Body</td><td>Membuat item baru, login, mengirim komentar</td></tr><tr><td><code>hx-put</code></td><td><code>PUT</code></td><td>Request Body</td><td>Menyimpan pembaruan utuh satu baris data</td></tr><tr><td><code>hx-patch</code></td><td><code>PATCH</code></td><td>Request Body</td><td>Toggle status selesai/aktif pada satu field</td></tr><tr><td><code>hx-delete</code></td><td><code>DELETE</code></td><td>Query string / URL</td><td>Menghapus tugas atau item dari daftar</td></tr></tbody></table><p>Perhatikan satu perbedaan halus: untuk <code>POST</code>, <code>PUT</code>, dan <code>PATCH</code>, HTMX mengirimkan data sebagai body form-encoded secara bawaan, sedangkan untuk <code>GET</code> dan <code>DELETE</code> parameter ditempatkan di query string URL (kecuali dikonfigurasi lain di server).</p>'
    },
    {
      type: 'example',
      title: 'Menggunakan hx-get, hx-post, hx-put, hx-patch, dan hx-delete',
      lang: 'html',
      output: false,
      code: `<!-- 1. GET: memuat detail artikel ke kontainer -->
<button hx-get="/articles/15/preview" hx-target="#preview-panel">
  Lihat Pratinjau
</button>

<!-- 2. POST: mengirim komentar baru -->
<form hx-post="/articles/15/comments" hx-target="#comment-list" hx-swap="afterbegin">
  <input type="text" name="author" placeholder="Nama Anda" required>
  <textarea name="body" placeholder="Tulis komentar..." required></textarea>
  <button type="submit">Kirim Komentar</button>
</form>

<!-- 3. PATCH: mengubah status tugas (toggle) -->
<input type="checkbox" name="completed"
       hx-patch="/tasks/8/toggle"
       hx-target="closest tr"
       hx-swap="outerHTML">

<!-- 4. PUT: memperbarui data profil lengkap -->
<form hx-put="/profile" hx-target="#profile-card" hx-swap="outerHTML">
  <input type="text" name="fullName" value="Asep Komarudin">
  <button type="submit">Simpan Profil</button>
</form>

<!-- 5. DELETE: menghapus data dengan konfirmasi -->
<button hx-delete="/tasks/8"
        hx-confirm="Yakin ingin menghapus tugas ini secara permanen?"
        hx-target="closest tr"
        hx-swap="outerHTML">
  Hapus
</button>`,
      explain: [
        'Setiap tombol atau formulir langsung menyatakan niat HTTP-nya secara eksplisit di markup HTML.',
        'Atribut <code>hx-confirm</code> memunculkan dialog konfirmasi bawaan browser (<code>window.confirm</code>) sebelum request dikirim; jika pengguna menekan Batal, request tidak pernah keluar ke jaringan.',
        'Pada tombol hapus, menggabungkan <code>hx-delete</code> dengan <code>hx-confirm</code> mencegah penghapusan tidak sengaja akibat salah klik.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengirim Data Tambahan: <code>hx-vals</code> dan <code>hx-include</code></h3><p>Sering kali sebuah tombol tidak berada di dalam <code>&lt;form&gt;</code>, atau kita perlu menyertakan nilai ekstra yang tidak ingin ditulis sebagai <code>&lt;input type="hidden"&gt;</code>. HTMX menyediakan dua mekanisme utama:</p><ul><li><b><code>hx-vals</code></b> — menyisipkan pasangan kunci-nilai dalam format JSON. Secara bawaan nilainya statis, dan dapat dievaluasi secara dinamis dengan awalan <code>js:</code> (hati-hati hanya memakai ekspresi aman, jangan dari input tak tepercaya).</li><li><b><code>hx-include</code></b> — mengambil nilai dari elemen input lain di luar elemen pemicu menggunakan CSS selector (atau selector relatif seperti <code>closest form</code>, <code>this</code>, <code>previous input</code>).</li></ul>'
    },
    {
      type: 'example',
      title: 'Mengirim nilai JSON dengan hx-vals dan mengambil input lain via hx-include',
      lang: 'html',
      output: false,
      code: `<!-- hx-vals statis: mengirim status dan prioritas tanpa hidden input -->
<button hx-patch="/tasks/12/status"
        hx-vals='{"status": "done", "notify": true}'
        hx-target="#task-12"
        hx-swap="outerHTML">
  Tandai Selesai
</button>

<!-- hx-vals dinamis dengan prefix js: (mengambil data dari browser) -->
<button hx-post="/analytics/ping"
        hx-vals='js:{viewportWidth: window.innerWidth, path: location.pathname}'>
  Catat Ukuran Layar
</button>

<!-- hx-include: tombol di luar form mengambil nilai dari dua filter -->
<select id="filter-kategori" name="kategori">
  <option value="all">Semua Kategori</option>
  <option value="backend">Backend</option>
</select>
<input id="filter-tahun" type="number" name="tahun" value="2026">

<button hx-get="/laporan"
        hx-include="#filter-kategori, #filter-tahun"
        hx-target="#tabel-laporan">
  Terapkan Filter
</button>`,
      explain: [
        '<code>hx-vals</code> wajib menggunakan JSON valid dengan tanda kutip ganda pada nama properti (bungkus nilai atribut HTML dengan kutip tunggal <code>\'...\'</code>).',
        '<code>hx-include</code> sangat berguna saat tombol aksi dan kontrol filter berada di bagian layout yang terpisah sehingga tidak memungkinkan dibungkus satu tag <code>&lt;form&gt;</code>.',
        'Elemen yang ditunjuk oleh <code>hx-include</code> harus memiliki atribut <code>name</code> agar nilainya ikut terserialisasi ke parameter HTTP.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menyaring Parameter (<code>hx-params</code>) &amp; Header Kustom (<code>hx-headers</code>)</h3><p>Selain menambah data, terkadang kita justru ingin membatasi field apa saja yang ikut dikirim dari sebuah form atau menambahkan header HTTP khusus (misalnya API version, token CSRF, atau ID pelacakan klien).</p><ul><li><b><code>hx-params="*"</code></b> (bawaan): mengirim seluruh parameter yang ada.</li><li><b><code>hx-params="none"</code></b>: tidak mengirim parameter apa pun (berguna jika tombol di dalam form hanya ingin memanggil endpoint polos).</li><li><b><code>hx-params="not password_confirm"</code></b>: mengirim semua parameter <i>kecuali</i> field yang disebut.</li><li><b><code>hx-params="email, role"</code></b>: hanya mengirim daftar field yang diizinkan (whitelist).</li><li><b><code>hx-headers=\'{"X-App-Version": "2.1"}\'</code></b>: menambahkan custom HTTP header pada request HTMX.</li></ul>'
    },
    {
      type: 'example',
      title: 'Filter parameter dengan hx-params dan custom header lewat hx-headers',
      lang: 'html',
      output: false,
      code: `<!-- Hanya mengirim field email dan role, mengabaikan field lain di form -->
<form hx-post="/users/invite"
      hx-params="email, role"
      hx-headers='{"X-Client-Source": "admin-panel", "X-Timezone": "Asia/Jakarta"}'
      hx-target="#invite-result">
  <input type="text" name="draft_note" placeholder="Catatan internal (tidak dikirim)">
  <input type="email" name="email" placeholder="Email anggota" required>
  <select name="role">
    <option value="editor">Editor</option>
    <option value="viewer">Viewer</option>
  </select>
  <button type="submit">Kirim Undangan</button>
</form>

<!-- Mengabaikan field konfirmasi atau tombol reset tanpa membawa data form -->
<button type="button"
        hx-get="/users/invite/reset"
        hx-params="none"
        hx-target="#invite-result">
  Muat Ulang Form
</button>`,
      explain: [
        'Karena atribut <code>hx-params="email, role"</code> aktif, nilai <code>draft_note</code> tidak ikut dikirim ke server.',
        'Atribut <code>hx-headers</code> dapat diletakkan di elemen pemicu maupun di elemen induk seperti <code>&lt;body&gt;</code> karena sifat atribut HTMX yang diwariskan (<i>inherited</i>) ke elemen turunannya.',
        'Tombol di dalam form yang memicu request sekunder sering memakai <code>hx-params="none"</code> agar data form yang belum selesai diisi tidak ikut terkirim.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: merakit request HTMX (Method, hx-vals, hx-include, hx-params)',
      lang: 'html',
      hint: 'Ubah metode HTTP, pilih parameter yang disertakan atau disaring, lalu klik Kirim Request untuk melihat paket HTTP yang dikirim HTMX.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  select, input { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; background: #fff; }
  button { border: 1px solid #2563eb; background: #2563eb; color: #fff; padding: 7px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 12px; }
  button.del { background: #dc2626; border-color: #dc2626; }
  .out { background: #0f172a; color: #e2e8f0; padding: 10px; border-radius: 8px; font-family: ui-monospace, monospace; font-size: 12px; white-space: pre-wrap; line-height: 1.5; margin-top: 8px; }
  label { font-size: 12px; color: #334155; display: flex; align-items: center; gap: 4px; }
</style>
</head>
<body>
<h3>Inspector Request HTMX</h3>
<div class="row">
  <label>Metode:
    <select id="method">
      <option value="GET">hx-get</option>
      <option value="POST">hx-post</option>
      <option value="PATCH">hx-patch</option>
      <option value="DELETE">hx-delete (dengan hx-confirm)</option>
    </select>
  </label>
  <label>hx-params:
    <select id="params">
      <option value="*">* (semua)</option>
      <option value="status">status saja</option>
      <option value="not secret">not secret</option>
      <option value="none">none</option>
    </select>
  </label>
</div>
<div class="row">
  <label>Include input judul: <input id="judul" type="text" value="Rilis Fitur Baru"></label>
  <label>Input secret: <input id="secret" type="text" value="token-internal"></label>
</div>
<div class="row">
  <button id="send">Kirim Request HTMX</button>
</div>
<div class="out" id="out">Tekan Kirim Request HTMX untuk memeriksa URL, Header, dan Parameter...</div>
<script>
  document.getElementById('send').onclick = function () {
    var m = document.getElementById('method').value;
    var p = document.getElementById('params').value;
    if (m === 'DELETE') {
      var ok = confirm('hx-confirm: Yakin ingin menghapus resource /tasks/42?');
      if (!ok) {
        document.getElementById('out').textContent = '[DIBATALKAN oleh pengguna via hx-confirm]\nTidak ada HTTP request yang dikirim ke server.';
        return;
      }
    }
    var payload = {
      judul: document.getElementById('judul').value,
      secret: document.getElementById('secret').value,
      status: 'active' // berasal dari hx-vals
    };
    var filtered = {};
    if (p === '*') filtered = payload;
    else if (p === 'status') filtered = { status: payload.status };
    else if (p === 'not secret') filtered = { judul: payload.judul, status: payload.status };
    else filtered = {};

    var url = '/tasks/42';
    var bodyText = '(kosong)';
    if (m === 'GET' || m === 'DELETE') {
      var pairs = [];
      for (var k in filtered) pairs.push(encodeURIComponent(k) + '=' + encodeURIComponent(filtered[k]));
      if (pairs.length) url += '?' + pairs.join('&');
    } else {
      bodyText = JSON.stringify(filtered, null, 2);
    }

    document.getElementById('out').textContent =
      m + ' ' + url + ' HTTP/1.1\n' +
      'HX-Request: true\n' +
      'X-Client-Source: simulasi-htmx\n\n' +
      'Body / Data Terkirim:\n' + bodyText;
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Manfaatkan Pewarisan Atribut (Attribute Inheritance) HTMX',
      text: '<p>Mayoritas atribut HTMX seperti <code>hx-headers</code>, <code>hx-confirm</code>, <code>hx-vals</code>, dan <code>hx-target</code> bersifat menurun (<i>inherited</i>) ke seluruh elemen anak. Artinya, jika Anda memasang <code>hx-headers</code> pada tag <code>&lt;body&gt;</code> atau <code>hx-confirm</code> pada elemen pembungkus daftar tombol hapus, seluruh tombol di dalamnya otomatis mewarisi konfigurasi tersebut. Gunakan <code>hx-disinherit</code> bila ingin memutus pewarisan pada elemen tertentu.</p>'
    },
    {
      type: 'warn',
      title: 'Waspadai Kutip JSON Invalid dan Input Tanpa Atribut name',
      text: '<ul><li><b>JSON pada <code>hx-vals</code> dan <code>hx-headers</code></b> harus valid (kunci dan string memakai kutip ganda <code>"..."</code>). Jika memakai kutip tunggal di dalam JSON, HTMX gagal mem-parsing objeknya dan mencetak error di console.</li><li><b>Elemen yang dirujuk <code>hx-include</code> wajib punya atribut <code>name</code></b>. Elemen dengan <code>id="cari"</code> tanpa <code>name="cari"</code> tidak akan ikut dikirim karena HTML/HTTP menamai field parameter berdasarkan <code>name</code>.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['hx-get', 'Atribut HTMX untuk mengirim HTTP GET request ke URL tujuan.'],
        ['hx-post', 'Atribut HTMX untuk mengirim HTTP POST request dengan payload pada request body.'],
        ['hx-put / hx-patch', 'Atribut HTMX untuk mengirim HTTP PUT (ganti utuh) atau PATCH (ubah sebagian) langsung dari elemen HTML.'],
        ['hx-delete', 'Atribut HTMX untuk mengirim HTTP DELETE request ke endpoint penghapusan resource.'],
        ['hx-vals', 'Atribut untuk menyertakan data JSON tambahan ke parameter request HTTP.'],
        ['hx-include', 'Atribut untuk menyertakan nilai elemen input lain di luar elemen pemicu memakai selector.'],
        ['hx-params', 'Atribut untuk menyaring parameter apa saja yang boleh atau tidak boleh dikirim ke server.'],
        ['hx-headers', 'Atribut untuk menambahkan custom HTTP header ke request HTMX dalam format JSON.'],
        ['hx-confirm', 'Atribut yang menampilkan dialog konfirmasi sebelum request HTTP dieksekusi.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat daftar tugas sederhana yang memiliki tombol <b>Tambah</b> (<code>hx-post</code>), checkbox <b>Selesai</b> (<code>hx-patch</code>), dan tombol <b>Hapus</b> (<code>hx-delete</code> + <code>hx-confirm</code>).</li><li>Tambahkan sebuah dropdown filter di luar tombol "Muat Ulang", lalu hubungkan nilainya menggunakan <code>hx-include</code>.</li><li>Tambahkan header kustom <code>X-Fitur-Latihan</code> melalui <code>hx-headers</code> pada kontainer induk dan pastikan header tersebut terbaca di server dan di tab Network browser.</li><li><b>Checkpoint:</b> pembaca dapat memilih metode HTTP yang tepat dengan atribut <code>hx-*</code>, menyisipkan data ekstra via <code>hx-vals</code>/<code>hx-include</code>, memfilter parameter lewat <code>hx-params</code>, serta mengamankan aksi destruktif dengan <code>hx-confirm</code>.</li></ol>'
    }
  ],
  recap: [
    'HTMX mendukung lima metode HTTP utama: <code>hx-get</code>, <code>hx-post</code>, <code>hx-put</code>, <code>hx-patch</code>, dan <code>hx-delete</code> langsung dari elemen HTML apa pun.',
    'Data tambahan dapat dikirim memakai JSON lewat <code>hx-vals</code> atau ditarik dari elemen input lain memakai <code>hx-include</code>.',
    '<code>hx-params</code> mengatur daftar parameter yang dikirim (<code>*</code>, <code>none</code>, whitelist, atau <code>not ...</code>), sementara <code>hx-headers</code> menambahkan header kustom.',
    '<code>hx-confirm</code> melindungi aksi berbahaya seperti penghapusan data dengan meminta persetujuan pengguna sebelum request dikirim.'
  ]
});
