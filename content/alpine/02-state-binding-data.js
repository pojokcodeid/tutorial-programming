/* ============================================================
   Pelajaran Alpine.js — 02: State (x-data, x-init) dan Binding Data
   (Fase 2: Directive Inti — Bagian 1)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'state-binding-data',
  title: 'State (x-data, x-init) dan Binding Data (x-text, x-html, x-bind)',
  chapter: 'Directive Inti',
  duration: '20 menit',
  intro: [
    'Seluruh kekuatan Alpine.js berawal dari cara kita mendefinisikan state lokal di dalam <code>x-data</code>, menginisialisasinya dengan <code>x-init</code>, lalu mengikat nilai tersebut ke teks maupun atribut HTML. Tidak seperti JavaScript imperatif yang memaksa kita mencari elemen setiap kali data berubah, directive pengikat data di Alpine menjaga DOM selalu selaras otomatis dengan state.',
    'Di pelajaran ini kita mempelajari bagaimana <code>x-data</code> tidak hanya menyimpan properti primitif dan objek, tetapi juga method dan getter, serta bagaimana aturan pewarisan <b>scope parent-child</b> bekerja ketika terdapat komponen bersarang (<i>nested component</i>).',
    'Kita juga membahas tuntas cara menampilkan data dengan aman memakai <code>x-text</code> (beserta risiko XSS pada <code>x-html</code>), dan memanipulasi atribut HTML dinamis lewat <code>x-bind</code> atau shorthand titik dua (<code>:class</code>, <code>:style</code>, <code>:disabled</code>, <code>:value</code>).'
  ],
  objectives: [
    'Mendefinisikan property dan method di dalam x-data serta menjalankan logika awal lewat x-init',
    'Memahami aturan akses scope parent-child pada nested component x-data',
    'Membedakan x-text yang aman dari XSS dengan x-html beserta risiko keamanannya',
    'Menggunakan x-bind (shorthand :) untuk mengikat class (object/array), style, disabled, dan value secara dinamis'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3><code>x-data</code>, <code>x-init</code>, dan Scope Parent-Child</h3><p>Setiap elemen dengan atribut <code>x-data</code> menciptakan sebuah <b>scope reaktif</b>. Seluruh elemen anak di dalamnya dapat membaca dan memanggil properti maupun method dari objek <code>x-data</code> tersebut. Di dalam method, gunakan kata kunci <code>this</code> untuk merujuk ke state milik komponen itu sendiri.</p><p>Jika sebuah elemen <code>x-data</code> berada di dalam elemen <code>x-data</code> lain (<i>nested component</i>), elemen anak otomatis mewarisi seluruh properti dari induknya. Apabila anak mendefinisikan nama properti yang sama dengan induknya, properti dari <b>scope terdekat</b> (milik anak) yang akan diprioritaskan (<i>shadowing</i>).</p><p>Sementara itu, <code>x-init</code> dijalankan tepat satu kali ketika elemen pertama kali diinisialisasi Alpine (berguna untuk menyiapkan timer, mengambil data awal, atau membaca nilai dari atribut HTML).</p>'
    },
    {
      type: 'example',
      title: 'State, method dalam x-data, x-init, dan scope parent-child',
      lang: 'html',
      output: false,
      code: `<!-- Scope Induk -->
<div x-data="{ theme: 'terang', user: 'Siti', toggleTheme() { this.theme = this.theme === 'terang' ? 'gelap' : 'terang'; } }"
     x-init="console.log('Komponen induk siap untuk:', user)">
  <p>Tema global: <strong x-text="theme"></strong></p>
  <button @click="toggleTheme()">Ganti Tema Induk</button>

  <!-- Scope Anak (Nested Component): mewarisi 'theme', menimpa 'user' -->
  <div x-data="{ user: 'Budi (Admin)', badge: 'VIP' }">
    <!-- 'user' diambil dari scope terdekat (anak), 'theme' diambil dari induk -->
    <p>Pengguna aktif: <span x-text="user"></span> (<span x-text="badge"></span>)</p>
    <p>Masih bisa membaca tema induk: <span x-text="theme"></span></p>
  </div>
</div>`,
      explain: [
        'Method <code>toggleTheme()</code> di dalam <code>x-data</code> mengakses properti saudaranya lewat <code>this.theme</code>.',
        'Scope anak memiliki <code>user</code> sendiri sehingga ekspresi <code>x-text="user"</code> membaca <code>Budi (Admin)</code>, sedangkan <code>theme</code> yang tidak ada di anak dicari ke atas hingga ke scope induk.',
        '<code>x-init</code> berjalan sebelum interaksi pertama pengguna terjadi; jika state di <code>x-data</code> sudah berbentuk fungsi dengan method <code>init()</code>, Alpine juga memanggil <code>init()</code> otomatis.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menampilkan Konten: <code>x-text</code> vs <code>x-html</code></h3><p>Alpine menyediakan dua directive utama untuk mengisi isi teks elemen:</p><table><thead><tr><th>Directive</th><th>Mekanisme DOM</th><th>Keamanan XSS</th><th>Kapan Dipakai</th></tr></thead><tbody><tr><td><code>x-text</code></td><td>Mengatur <code>element.textContent</code></td><td><b>Aman</b> (tag HTML ditampilkan sebagai teks biasa)</td><td>Hampir semua teks dinamis (nama, harga, pesan error, jumlah)</td></tr><tr><td><code>x-html</code></td><td>Mengatur <code>element.innerHTML</code></td><td><b>Berisiko XSS</b> jika data berasal dari input user/API luar</td><td>Hanya untuk HTML tepercaya atau sudah disanitasi (mis. DOMPurify)</td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: '<h3>Mengikat Atribut dengan <code>x-bind</code> (Shorthand <code>:</code>)</h3><p>Untuk mengubah atribut HTML secara dinamis — seperti <code>class</code>, <code>style</code>, <code>disabled</code>, <code>href</code>, <code>src</code>, atau <code>value</code> — gunakan <code>x-bind:nama-atribut="ekspresi"</code> atau cukup bentuk singkatnya <code>:nama-atribut="ekspresi"</code>.</p><ul><li><b>Binding <code>:class</code> dengan Object</b>: <code>:class="{ \'bg-red\': hasError, \'opacity-50\': isLoading }"</code> — nama kelas aktif jika nilainya truthy; kelas statis di atribut <code>class="..."</code> biasa tetap dipertahankan!</li><li><b>Binding <code>:class</code> dengan Array / String</b>: <code>:class="[isActive ? \'btn-primary\' : \'btn-ghost\', sizeClass]"</code>.</li><li><b>Binding <code>:style</code></b>: menerima objek CSS properti kebab-case atau camelCase seperti <code>:style="{ color: textColor, \'font-size\': size + \'px\' }"</code>.</li><li><b>Boolean attribute</b> (<code>:disabled</code>, <code>:readonly</code>, <code>:checked</code>): atribut akan ditambah bila ekspresi truthy dan dihapus bila falsy.</li></ul>'
    },
    {
      type: 'example',
      title: 'Binding :class (object & array), :style, :disabled, dan x-text vs x-html',
      lang: 'html',
      output: false,
      code: `<div x-data="{
  status: 'error',
  isSubmitting: false,
  progress: 65,
  rawHtml: '<em>Teks tepercaya dari template</em>'
}">
  <!-- Menggabungkan class statis + dynamic class object -->
  <div class="alert"
       :class="{ 'alert-danger': status === 'error', 'alert-ok': status === 'ok' }">
    Status saat ini: <strong x-text="status"></strong>
  </div>

  <!-- Binding class memakai array -->
  <span :class="['badge', status === 'error' ? 'badge-red' : 'badge-green']">Label</span>

  <!-- Binding style dinamis untuk lebar progress bar -->
  <div class="bar-track">
    <div class="bar-fill" :style="{ width: progress + '%', backgroundColor: progress > 50 ? '#16a34a' : '#eab308' }"></div>
  </div>

  <!-- Binding boolean disabled dan nilai value -->
  <input type="text" :value="'Progres: ' + progress + '%'" readonly>
  <button :disabled="isSubmitting" @click="isSubmitting = true">
    <span x-text="isSubmitting ? 'Menyimpan...' : 'Simpan'"></span>
  </button>

  <!-- x-html hanya untuk markup yang benar-benar terpercaya -->
  <div x-html="rawHtml"></div>
</div>`,
      explain: [
        'Atribut <code>class="alert"</code> tidak tertimpa oleh <code>:class</code>; Alpine hanya menambah atau menghapus kelas dinamis yang didefinisikan di dalam objek/array.',
        'Pada <code>:style</code>, properti CSS bisa ditulis dengan camelCase (<code>backgroundColor</code>) atau diapit tanda kutip (<code>\'font-size\'</code>).',
        'Saat <code>isSubmitting</code> menjadi <code>true</code>, atribut <code>disabled</code> otomatis menempel pada tombol dan teks tombol ikut berubah lewat <code>x-text</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji x-text vs x-html dan dynamic :class / :style',
      lang: 'html',
      hint: 'Ubah status kartu, geser slider lebar progress, dan lihat bagaimana x-text meng-escape tag HTML dibanding x-html.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .bar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
  button { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  .card { border-radius: 8px; padding: 12px; border: 2px solid #cbd5e1; background: #fff; transition: all .2s; }
  .card.ok { border-color: #16a34a; background: #f0fdf4; }
  .card.warn { border-color: #d97706; background: #fffbeb; }
  .card.err { border-color: #dc2626; background: #fef2f2; }
  .track { height: 12px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin: 8px 0; }
  .fill { height: 100%; transition: width .2s; }
  .box { background: #fff; border: 1px solid #e2e8f0; padding: 6px 8px; border-radius: 6px; margin-top: 6px; font-size: 12px; }
</style>
</head>
<body>
<div class="bar">
  <button data-st="ok">:class ok</button>
  <button data-st="warn">:class warn</button>
  <button data-st="err">:class err</button>
  <label>Progress (:style): <input id="rng" type="range" min="10" max="100" value="60"></label>
</div>
<div id="card" class="card ok">
  <div><b>Status Kartu:</b> <span id="st-lbl">ok</span></div>
  <div class="track"><div id="fill" class="fill" style="width:60%;background:#16a34a"></div></div>
  <label style="font-size:12px;">Input teks HTML: <input id="txt-in" type="text" value="<b>Halo</b> <i>Alpine</i>" style="width:200px;padding:3px 6px;"></label>
  <div class="box"><b>x-text (aman):</b> <span id="out-text"></span></div>
  <div class="box"><b>x-html (render HTML):</b> <span id="out-html"></span></div>
</div>
<script>
  var stColors = { ok: '#16a34a', warn: '#d97706', err: '#dc2626' };
  var curSt = 'ok';
  function updateText() {
    var v = document.getElementById('txt-in').value;
    document.getElementById('out-text').textContent = v;
    document.getElementById('out-html').innerHTML = v;
  }
  document.querySelectorAll('[data-st]').forEach(function (b) {
    b.onclick = function () {
      curSt = this.getAttribute('data-st');
      document.getElementById('card').className = 'card ' + curSt;
      document.getElementById('st-lbl').textContent = curSt;
      document.getElementById('fill').style.background = stColors[curSt];
    };
  });
  document.getElementById('rng').oninput = function () {
    document.getElementById('fill').style.width = this.value + '%';
  };
  document.getElementById('txt-in').oninput = updateText;
  updateText();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan x-bind="objekReusable" untuk Mengikat Sekumpulan Atribut Sekaligus',
      text: '<p>Selain mengikat satu per satu atribut (<code>:class</code>, <code>:disabled</code>), Alpine mendukung <b>x-bind tanpa nama atribut</b>: Anda cukup mengembalikan objek berisi gabungan atribut dan event (misalnya <code>x-bind="triggerButton"</code> di mana <code>triggerButton</code> berisi <code>{ type: \'button\', \'@click\': ... }</code>). Pola ini sangat efektif menjaga markup tetap rapi pada komponen besar.</p>'
    },
    {
      type: 'warn',
      title: 'Bahaya XSS Saat Menggunakan x-html pada Data dari User atau API',
      text: '<p>Jangan pernah menulis <code>&lt;div x-html="comment.body"&gt;&lt;/div&gt;</code> jika <code>comment.body</code> berasal dari input pengguna atau database tanpa sanitasi ketat. Penyerang dapat menyisipkan payload seperti <code>&lt;img src=x onerror="alert(document.cookie)"&gt;</code>. Selalu gunakan <code>x-text</code> secara default kecuali benar-benar wajib merender HTML yang sudah disanitasi.</p>'
    },
    {
      type: 'vocab',
      items: [
        ['x-data', 'Directive pembentuk scope komponen reaktif yang menampung state (property) dan aksi (method).'],
        ['x-init', 'Directive yang menjalankan ekspresi satu kali tepat saat komponen selesai diinisialisasi.'],
        ['Scope Parent-Child', 'Mekanisme pewarisan state di mana komponen anak bisa membaca properti milik x-data induknya.'],
        ['Shadowing', 'Ketika scope anak mendefinisikan properti bernama sama dengan induk, sehingga scope terdekat yang dipakai.'],
        ['x-text', 'Directive pengisi textContent elemen secara reaktif dan aman dari injeksi tag HTML/XSS.'],
        ['x-html', 'Directive pengisi innerHTML elemen; hanya boleh digunakan untuk konten HTML yang terpercaya atau tersanitasi.'],
        ['x-bind (:)', 'Directive untuk mengikat nilai atribut HTML (class, style, disabled, value, href) secara dinamis ke state.'],
        ['Boolean Attribute', 'Atribut HTML seperti disabled atau readonly yang cukup ada/tidak ada tanpa nilai teks khusus.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen kartu profil memakai <code>x-data</code> dengan properti <code>name</code>, <code>role</code>, <code>active</code>, dan method <code>toggleActive()</code>, serta tampilkan log awal menggunakan <code>x-init</code>.</li><li>Tambahkan komponen anak (<i>nested</i> <code>x-data</code>) di dalam kartu tersebut yang menimpa properti <code>role</code> tetapi tetap menampilkan <code>name</code> milik induknya.</li><li>Buat tombol dengan <code>:class</code> berbasis object (berubah warna saat aktif/nonaktif), progress bar memakai <code>:style</code>, dan bandingkan hasil rendering tag <code>&lt;b&gt;teks&lt;/b&gt;</code> di <code>x-text</code> vs <code>x-html</code>.</li><li><b>Checkpoint:</b> pembaca menguasai deklarasi state dan method di <code>x-data</code>, paham aturan scope bersarang, mengerti keamanan <code>x-text</code> vs <code>x-html</code>, dan mahir mengikat atribut dinamis lewat <code>:class</code> dan <code>:style</code>.</li></ol>'
    }
  ],
  recap: [
    '<code>x-data</code> mendefinisikan state dan method reaktif komponen, sementara <code>x-init</code> menjalankan logika inisialisasi awal.',
    'Komponen bersarang (<i>nested</i>) mewarisi properti dari scope induknya, namun scope terdekat selalu menang jika nama properti sama.',
    'Selalu prioritaskan <code>x-text</code> untuk menampilkan teks dinamis dan hindari <code>x-html</code> untuk input pengguna tak tersanitasi guna mencegah XSS.',
    'Shorthand <code>:</code> (<code>x-bind</code>) mendukung binding dinamis pada <code>:class</code> (object/array), <code>:style</code>, <code>:disabled</code>, dan atribut HTML lainnya.'
  ]
});
