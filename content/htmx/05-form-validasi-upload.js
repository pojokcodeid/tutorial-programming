/* ============================================================
   Pelajaran HTMX — 05: Form, Validasi, dan Upload File
   (Fase 3: Interaksi Form & UX)
   ============================================================ */
'use strict';

window.HTMX_LESSONS = window.HTMX_LESSONS || [];

window.HTMX_LESSONS.push({
  id: 'form-validasi-upload',
  title: 'Form, Validasi Server-Side, dan Upload File',
  chapter: 'Interaksi Form & UX',
  duration: '22 menit',
  intro: [
    'Formulir adalah jantung interaksi hampir setiap aplikasi web, mulai dari pendaftaran akun hingga transaksi bisnis. Saat menggunakan <code>hx-post</code> atau <code>hx-put</code> pada elemen <code>&lt;form&gt;</code>, HTMX otomatis mengambil seluruh nilai input yang memiliki atribut <code>name</code> (termasuk checkbox, radio, select, dan textarea), menjalankan validasi HTML5 bawaan browser, lalu mengirimkannya tanpa memuat ulang halaman.',
    'Keunggulan HTMX tampak paling jelas pada <b>validasi server-side</b> dan <b>inline validation</b>. Alih-alih mengembalikan JSON error lalu menuliskan logika pemetaan pesan error di JavaScript, server cukup merender ulang potongan form atau pesan error di bawah field input yang bermasalah. Baik memakai status <code>200 OK</code> maupun <code>422 Unprocessable Entity</code>, pesan validasi tampil instan dan konsisten dengan aturan bisnis server.',
    'Di pelajaran ini kita juga mempelajari <code>hx-preserve</code> untuk menjaga elemen media atau input tertentu agar tidak ikut ter-reset saat terjadi swap, serta cara mengunggah file menggunakan <code>hx-encoding="multipart/form-data"</code> lengkap dengan progress bar berbasis event <code>htmx:xhr:progress</code>.'
  ],
  objectives: [
    'Mengirim formulir secara asinkron memakai hx-post dan memahami cara serialisasi input otomatis HTMX',
    'Membangun validasi server-side dan inline validation per field tanpa duplikasi aturan di JavaScript',
    'Mempertahankan state elemen tertentu (video, audio, atau input khusus) saat swap dengan hx-preserve',
    'Mengimplementasikan upload file multipart dengan progress bar menggunakan event htmx:xhr:progress'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Pengiriman Form dan Serialisasi Otomatis di HTMX</h3><p>Ketika atribut <code>hx-post</code> dipasang pada tag <code>&lt;form&gt;</code>, HTMX mendengarkan event <code>submit</code>. Sebelum mengirim request, HTMX tetap menghormati atribut validasi HTML5 standar seperti <code>required</code>, <code>type="email"</code>, <code>minlength</code>, dan <code>pattern</code> — jika tidak valid, browser menampilkan balon peringatan dan request tidak dikirim.</p><p>Setelah lolos validasi HTML5, HTMX mengumpulkan semua kontrol di dalam form yang tidak berstatus <code>disabled</code> dan memiliki atribut <code>name</code>. Nilai <code>&lt;button type="submit" name="action" value="draft"&gt;</code> yang diklik oleh pengguna juga ikut disertakan, persis seperti perilaku form browser standar.</p>'
    },
    {
      type: 'example',
      title: 'Inline validation per field saat pengguna berpindah input',
      lang: 'html',
      output: false,
      code: `<form id="register-form" hx-post="/register" hx-swap="outerHTML">
  <div class="field">
    <label for="email">Email Kerja</label>
    <!-- Validasi inline langsung saat nilai berubah/keluar fokus -->
    <input id="email"
           type="email"
           name="email"
           hx-post="/register/validate-email"
           hx-trigger="change, blur"
           hx-target="#email-feedback"
           hx-swap="innerHTML"
           required>
    <div id="email-feedback" class="feedback"></div>
  </div>

  <div class="field">
    <label for="password">Kata Sandi</label>
    <input id="password" type="password" name="password" minlength="8" required>
  </div>

  <button type="submit">Daftar Akun</button>
</form>`,
      explain: [
        'Input email memiliki endpoint validasi tersendiri (<code>/register/validate-email</code>) yang terpicu saat <code>change</code> atau <code>blur</code>, sehingga ketersediaan email di database langsung terverifikasi tanpa menunggu tombol Daftar diklik.',
        'Pada saat tombol Daftar ditekan, seluruh form dikirim ke <code>POST /register</code>; jika ada error di server, server mengembalikan ulang markup <code>&lt;form id="register-form"&gt;</code> lengkap dengan nilai input lama dan pesan errornya.',
        'Perhatikan penggunaan <code>hx-target="#email-feedback"</code> pada input agar hasil cek email tidak menimpa form utama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menangani Status <code>422 Unprocessable Entity</code> &amp; Menjaga Elemen dengan <code>hx-preserve</code></h3><p>Secara bawaan di HTMX, hanya respons berstatus <code>2xx</code> (seperti <code>200 OK</code>) yang akan melakukan swap ke DOM, sedangkan status <code>4xx</code>/<code>5xx</code> (seperti <code>422</code>) dianggap error sehingga tidak diswap. Untuk mendukung validasi RESTful dengan HTTP <code>422</code>, kita dapat menggunakan konfigurasi <code>htmx.config.responseHandling</code> (HTMX 2.x) atau event <code>htmx:beforeSwap</code>.</p><p>Sementara itu, atribut <code>hx-preserve="true"</code> (wajib memiliki atribut <code>id</code> unik) memerintahkan HTMX untuk tidak menghancurkan dan membuat ulang elemen tersebut saat induknya di-swap. Ini sangat penting untuk elemen pemutar video/audio agar tidak berhenti memutar, atau input tertentu yang fokus dan isinya ingin tetap terjaga.</p>'
    },
    {
      type: 'example',
      title: 'Mengizinkan swap status 422 dan menjaga elemen dengan hx-preserve',
      lang: 'html',
      output: false,
      code: `<!-- 1. Izinkan status 422 tetap melakukan swap agar error validasi tampil -->
<script>
  document.body.addEventListener('htmx:beforeSwap', function (evt) {
    if (evt.detail.xhr.status === 422) {
      evt.detail.shouldSwap = true;
      evt.detail.isError = false;
    }
  });
</script>

<!-- 2. Video player dan input catatan dipertahankan walau #episode-box diswap -->
<div id="episode-box" hx-get="/episodes/2" hx-trigger="click from:#next-ep">
  <video id="main-player" hx-preserve="true" controls src="/media/intro.mp4"></video>
  <input id="quick-note" hx-preserve="true" type="text" placeholder="Catatan tetap aman">
  <div class="episode-desc">
    <h4>Episode 1: Pengenalan HDA</h4>
    <p>Ringkasan materi episode pertama...</p>
  </div>
</div>`,
      explain: [
        'Dengan mengatur <code>evt.detail.shouldSwap = true</code> pada <code>htmx:beforeSwap</code> untuk status <code>422</code>, backend tetap bisa memakai status semantik REST yang benar sekaligus mengirim HTML berisi pesan error.',
        'Setiap elemen yang memakai <code>hx-preserve="true"</code> wajib memiliki <code>id</code> yang sama pada HTML lama dan HTML baru dari server agar HTMX memindahkan instance DOM yang sama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Upload File dengan <code>hx-encoding="multipart/form-data"</code> &amp; Progress Bar</h3><p>Untuk mengirim berkas (<code>&lt;input type="file"&gt;</code>), form harus memakai <code>hx-encoding="multipart/form-data"</code> (sama seperti <code>enctype</code> pada form klasik). HTMX membungkus payload menggunakan objek <code>FormData</code> dan memancarkan event <code>htmx:xhr:progress</code> secara berkala selama proses unggah berlangsung. Dengan memanfaatkan <code>evt.detail.loaded</code> dan <code>evt.detail.total</code>, kita bisa memperbarui tag <code>&lt;progress&gt;</code> dengan beberapa baris skrip saja.</p>'
    },
    {
      type: 'example',
      title: 'Form upload file multipart lengkap dengan progress bar',
      lang: 'html',
      output: false,
      code: `<form id="upload-form"
      hx-post="/files/upload"
      hx-encoding="multipart/form-data"
      hx-target="#upload-result">
  <label for="doc">Pilih Dokumen PDF (maks. 5MB):</label>
  <input id="doc" type="file" name="document" accept=".pdf" required>
  <button type="submit">Unggah Berkas</button>

  <progress id="upload-progress" value="0" max="100" style="width:100%; display:none;"></progress>
  <small id="upload-percent"></small>
</form>
<div id="upload-result"></div>

<script>
  var form = document.getElementById('upload-form');
  var bar = document.getElementById('upload-progress');
  var pct = document.getElementById('upload-percent');

  form.addEventListener('htmx:xhr:progress', function (evt) {
    if (evt.detail.lengthComputable) {
      bar.style.display = 'block';
      var percent = Math.round((evt.detail.loaded / evt.detail.total) * 100);
      bar.setAttribute('value', percent);
      pct.textContent = 'Mengunggah: ' + percent + '%';
    }
  });
</script>`,
      explain: [
        '<code>hx-encoding="multipart/form-data"</code> memberi tahu HTMX untuk tidak menserialisasi input menjadi URL-encoded string melainkan objek <code>FormData</code> biner.',
        'Event <code>htmx:xhr:progress</code> meneruskan event asli <code>XMLHttpRequest.upload.onprogress</code> sehingga progress bar akurat mengikuti byte yang benar-benar terkirim.',
        'Setelah unggahan selesai, server membalas fragmen HTML berisi ringkasan berkas (nama, ukuran, tautan unduh) yang otomatis masuk ke <code>#upload-result</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: validasi form server-side (422 vs 200) & progress upload file',
      lang: 'html',
      hint: 'Uji validasi email/password dengan skenario error 422 dan sukses 200, lalu coba simulasi upload file untuk melihat progress bar bekerja.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  h3 { margin: 0 0 8px; font-size: 13.5px; }
  label { display: block; font-size: 12px; font-weight: 600; margin: 6px 0 3px; }
  input[type=text], input[type=password] { width: 100%; box-sizing: border-box; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  input.err { border-color: #dc2626; background: #fef2f2; }
  .msg-err { color: #dc2626; font-size: 11.5px; margin-top: 3px; }
  .msg-ok { color: #15803d; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 6px 8px; border-radius: 6px; font-size: 12px; margin-top: 8px; }
  button { margin-top: 8px; border: 0; background: #2563eb; color: #fff; padding: 7px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 12px; }
  progress { width: 100%; height: 14px; margin-top: 8px; }
</style>
</head>
<body>
<div class="grid">
  <div class="card">
    <h3>1. Simulasi Validasi 422 / 200</h3>
    <label>Email (coba kosong / tanpa @ / admin@test.id)</label>
    <input id="f-email" type="text" value="admin@test.id">
    <div id="e-email" class="msg-err"></div>
    <label>Password (min. 6 karakter)</label>
    <input id="f-pass" type="password" value="123">
    <div id="e-pass" class="msg-err"></div>
    <button id="btn-reg">Kirim Form (hx-post)</button>
    <div id="f-status"></div>
  </div>
  <div class="card">
    <h3>2. Simulasi htmx:xhr:progress</h3>
    <label>Pilih berkas atau tekan Unggah langsung:</label>
    <input id="file-in" type="file">
    <button id="btn-up">Unggah Multipart</button>
    <progress id="pbar" value="0" max="100"></progress>
    <div id="up-stat" style="font-size:12px; margin-top:6px; color:#475569;">Siap mengunggah...</div>
  </div>
</div>
<script>
  document.getElementById('btn-reg').onclick = function () {
    var em = document.getElementById('f-email').value.trim();
    var pw = document.getElementById('f-pass').value;
    var errE = ''; var errP = '';
    if (em.indexOf('@') === -1) errE = 'Format email tidak valid.';
    else if (em === 'admin@test.id') errE = 'Email sudah terdaftar di server.';
    if (pw.length < 6) errP = 'Password minimal 6 karakter.';

    document.getElementById('e-email').textContent = errE;
    document.getElementById('e-pass').textContent = errP;
    document.getElementById('f-email').className = errE ? 'err' : '';
    document.getElementById('f-pass').className = errP ? 'err' : '';

    if (errE || errP) {
      document.getElementById('f-status').innerHTML = '<div class="msg-err"><b>HTTP 422 Unprocessable Entity</b>: fragment error diswap ke field terkait.</div>';
    } else {
      document.getElementById('f-status').innerHTML = '<div class="msg-ok"><b>HTTP 200 OK</b>: Akun ' + em + ' berhasil dibuat!</div>';
    }
  };

  document.getElementById('btn-up').onclick = function () {
    var bar = document.getElementById('pbar');
    var stat = document.getElementById('up-stat');
    var f = document.getElementById('file-in').files[0];
    var fname = f ? f.name : 'laporan-keuangan.pdf';
    var pct = 0;
    bar.value = 0;
    var iv = setInterval(function () {
      pct += 20;
      bar.value = pct;
      stat.textContent = 'Mengunggah ' + fname + ': ' + pct + '%';
      if (pct >= 100) {
        clearInterval(iv);
        stat.innerHTML = '<span style="color:#15803d;font-weight:600">Selesai! Server membalas partial link unduh ' + fname + '.</span>';
      }
    }, 180);
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Attribute hx-encoding di Tombol atau Form',
      text: '<p>Atribut <code>hx-encoding="multipart/form-data"</code> paling umum diletakkan di tag <code>&lt;form&gt;</code>, namun bisa juga dipasang pada tombol spesifik apabila sebuah form memiliki dua tombol dengan format pengiriman berbeda. Jangan lupa memvalidasi ulang tipe MIME dan ukuran file di sisi server karena atribut <code>accept=".pdf"</code> di HTML mudah dilewati pengguna.</p>'
    },
    {
      type: 'warn',
      title: 'Perhatian Saat Memakai hx-preserve pada Elemen Input',
      text: '<p>Jangan memasang <code>hx-preserve="true"</code> pada elemen input yang memang seharusnya dikosongkan atau diisi ulang nilainya oleh server setelah form berhasil disubmit. Gunakan <code>hx-preserve</code> hanya untuk elemen yang status internalnya harus bertahan lintas swap (seperti pemutar media, peta, atau bilah pencarian persisten).</p>'
    },
    {
      type: 'vocab',
      items: [
        ['Serialisasi Form', 'Proses HTMX mengumpulkan nilai seluruh elemen input bernama di dalam form menjadi payload HTTP request.'],
        ['Inline Validation', 'Validasi langsung per field input sebelum seluruh form dikirim sehingga pengguna mendapat umpan balik seketika.'],
        ['HTTP 422 Unprocessable Entity', 'Kode status HTTP standar untuk menandakan format request benar tetapi data gagal lolos aturan validasi bisnis.'],
        ['htmx:beforeSwap', 'Event lifecycle HTMX sebelum HTML hasil respons disisipkan ke DOM, berguna untuk mengizinkan swap pada status 422.'],
        ['hx-preserve', 'Atribut untuk mempertahankan instance elemen DOM (berdasarkan id) agar tidak ter-reset ketika kontainer induknya di-swap.'],
        ['hx-encoding', 'Atribut untuk mengatur tipe encoding request, terutama multipart/form-data untuk unggah file.'],
        ['htmx:xhr:progress', 'Event HTMX yang melaporkan progres unggahan berkas (loaded dan total byte) secara real-time.'],
        ['FormData', 'Antarmuka Web API untuk menyusun pasangan kunci-nilai termasuk data biner berkas dalam request multipart.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat formulir pendaftaran dengan validasi inline pada field <code>username</code> (memeriksa ketersediaan nama ke server) dan validasi form lengkap yang mengembalikan status <code>422</code> bersama pesan error di bawah setiap field.</li><li>Tambahkan sebuah elemen <code>&lt;audio&gt;</code> atau <code>&lt;input&gt;</code> dengan <code>hx-preserve="true"</code> di dalam kontainer yang di-swap oleh tombol navigasi, lalu buktikan pemutaran audio tidak terputus saat konten di sekitarnya berganti.</li><li>Implementasikan form upload gambar profil memakai <code>hx-encoding="multipart/form-data"</code> dan tampilkan <code>&lt;progress&gt;</code> yang bergerak dari 0% hingga 100% lewat <code>htmx:xhr:progress</code>.</li><li><b>Checkpoint:</b> pembaca mampu membangun form asinkron dengan validasi server-side/inline yang rapi, menjaga elemen persisten lewat <code>hx-preserve</code>, serta menangani upload berkas beserta progress bar.</li></ol>'
    }
  ],
  recap: [
    '<code>hx-post</code> / <code>hx-put</code> pada <code>&lt;form&gt;</code> otomatis menserialisasi input bernama dan tetap menghormati validasi HTML5 bawaan.',
    'Validasi server-side dan inline validation cukup mengembalikan HTML pesan error; gunakan <code>htmx:beforeSwap</code> jika memakai status <code>422</code>.',
    '<code>hx-preserve="true"</code> menjaga elemen ber-ID unik (seperti video player) agar tidak ter-reset saat kontainer sekitarnya di-swap.',
    'Upload berkas menggunakan <code>hx-encoding="multipart/form-data"</code> dan kemajuan unggahan dipantau lewat event <code>htmx:xhr:progress</code>.'
  ]
});
