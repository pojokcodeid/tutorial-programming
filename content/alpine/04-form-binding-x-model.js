/* ============================================================
   Pelajaran Alpine.js — 04: Form Binding Lengkap dengan x-model
   (Fase 2: Directive Inti — Bagian 3)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'form-binding-x-model',
  title: 'Form Binding Lengkap dengan x-model',
  chapter: 'Directive Inti',
  duration: '20 menit',
  intro: [
    'Mengelola input formulir dengan membaca <code>document.getElementById(...).value</code> secara manual lalu menyinkronkannya kembali saat reset memakan banyak kode berulang. Di Alpine.js, directive <code>x-model</code> menyediakan pengikatan data dua arah (<i>two-way data binding</i>) yang otomatis menyinkronkan nilai state JavaScript dengan elemen input HTML.',
    '<code>x-model</code> bekerja konsisten di seluruh elemen formulir standar: <code>&lt;input type="text"&gt;</code>, <code>&lt;textarea&gt;</code>, <code>&lt;select&gt;</code> (tunggal maupun multiple), <code>&lt;input type="checkbox"&gt;</code> (baik boolean maupun array pilihan), dan <code>&lt;input type="radio"&gt;</code>.',
    'Selain itu, Alpine menyediakan modifier <code>.trim</code>, <code>.number</code>, <code>.lazy</code>, dan <code>.debounce</code> untuk membersihkan input dan mengatur kapan state diperbarui, serta pola bersih untuk mengatur status form dan me-reset seluruh field sekaligus.'
  ],
  objectives: [
    'Menerapkan x-model pada input teks, textarea, select, checkbox (boolean & array), dan radio button',
    'Menggunakan modifier x-model (.trim, .number, .lazy, .debounce) sesuai kebutuhan input',
    'Mengelola status form (kotor/bersih, tombol simpan aktif/nonaktif) berdasarkan nilai state',
    'Menerapkan pola reset form dan pengelolaan objek state form yang bersih'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Cara Kerja <code>x-model</code> pada Berbagai Elemen Form</h3><p>Saat Anda memasang <code>x-model="form.nama"</code>, Alpine melakukan dua hal sekaligus: menyetel nilai awal elemen dari state <code>form.nama</code> dan mendengarkan event input/change untuk memperbarui state saat pengguna mengetik atau memilih opsi:</p><table><thead><tr><th>Elemen Form</th><th>Tipe State yang Dianjurkan</th><th>Perilaku Sinkronisasi</th></tr></thead><tbody><tr><td><code>input[type=text/email]</code> &amp; <code>textarea</code></td><td>String (<code>""</code>)</td><td>Sinkron setiap event <code>input</code> (ketik/paste)</td></tr><tr><td><code>input[type=checkbox]</code> tunggal</td><td>Boolean (<code>true</code> / <code>false</code>)</td><td>Bernilai <code>true</code> saat dicentang, <code>false</code> saat dilepas</td></tr><tr><td>Banyak <code>checkbox</code> ke satu state</td><td>Array (<code>[]</code>)</td><td>Menambah/menghapus nilai atribut <code>value</code> ke dalam array</td></tr><tr><td>Grup <code>input[type=radio]</code></td><td>String (<code>"..."</code>)</td><td>Menyimpan nilai <code>value</code> dari radio yang dipilih</td></tr><tr><td><code>select</code> tunggal / <code>multiple</code></td><td>String atau Array</td><td>Menyimpan <code>option.value</code> yang dipilih</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Binding x-model untuk text, textarea, select, checkbox array, dan radio',
      lang: 'html',
      output: false,
      code: `<form x-data="{
  form: {
    name: '',
    bio: '',
    role: 'frontend',
    agree: false,
    skills: ['html'],
    level: 'pemula'
  },
  resetForm() {
    this.form = { name: '', bio: '', role: 'frontend', agree: false, skills: [], level: 'pemula' };
  }
}" @submit.prevent="alert('Terkirim: ' + JSON.stringify(form))">

  <input type="text" x-model.trim="form.name" placeholder="Nama lengkap">
  <textarea x-model="form.bio" placeholder="Bio singkat"></textarea>

  <select x-model="form.role">
    <option value="frontend">Frontend Developer</option>
    <option value="backend">Backend Developer</option>
  </select>

  <!-- Checkbox tunggal (boolean) -->
  <label><input type="checkbox" x-model="form.agree"> Setuju syarat &amp; ketentuan</label>

  <!-- Multi-checkbox terikat ke array yang sama -->
  <label><input type="checkbox" value="html" x-model="form.skills"> HTML</label>
  <label><input type="checkbox" value="alpine" x-model="form.skills"> Alpine.js</label>

  <!-- Radio button -->
  <label><input type="radio" value="pemula" x-model="form.level"> Pemula</label>
  <label><input type="radio" value="mahir" x-model="form.level"> Mahir</label>

  <button type="submit" :disabled="!form.agree || !form.name">Kirim</button>
  <button type="button" @click="resetForm()">Reset</button>
</form>`,
      explain: [
        'Membungkus seluruh field di dalam satu objek <code>form</code> membuat proses <code>resetForm()</code> dan pengiriman payload ke API sangat ringkas.',
        'Pada multi-checkbox <code>x-model="form.skills"</code>, atribut <code>value</code> di setiap checkbox otomatis dimasukkan atau dikeluarkan dari array <code>skills</code> saat dicentang.',
        'Tombol submit otomatis dinonaktifkan selama <code>form.name</code> masih kosong atau <code>form.agree</code> bernilai <code>false</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Modifier <code>x-model</code>: <code>.trim</code>, <code>.number</code>, <code>.lazy</code>, dan <code>.debounce</code></h3><p>Nilai dari elemen HTML secara bawaan selalu berupa <i>string</i>. Alpine menyediakan empat modifier untuk merapikan tipe dan waktu pembaruannya:</p><ul><li><b><code>.trim</code></b>: membuang spasi di awal dan akhir teks secara otomatis.</li><li><b><code>.number</code></b>: mengonversi input menjadi angka JavaScript (<code>Number</code>) — sangat penting agar <code>10 + 5</code> menjadi <code>15</code>, bukan <code>"105"</code>!</li><li><b><code>.lazy</code></b>: menunda pembaruan state dari event <code>input</code> menjadi event <code>change</code> (baru berubah setelah fokus keluar dari kolom atau menekan Enter).</li><li><b><code>.debounce</code></b> (misal <code>x-model.debounce.400ms="query"</code>): menunggu pengguna berhenti mengetik selama durasi tertentu sebelum memperbarui state — ideal untuk pemicu pencarian.</li></ul>'
    },
    {
      type: 'example',
      title: 'Penggunaan modifier .number, .trim, .lazy, dan .debounce',
      lang: 'html',
      output: false,
      code: `<div x-data="{
  qty: 2,
  price: 25000,
  keyword: '',
  coupon: '',
  get total() { return this.qty * this.price; }
}">
  <!-- .number memastikan qty bertipe angka asli -->
  <label>Jumlah: <input type="number" min="1" x-model.number="qty"></label>
  <p>Total Harga: <strong x-text="'Rp ' + total.toLocaleString('id-ID')"></strong></p>

  <!-- .debounce.500ms menunda update state keyword saat mengetik cepat -->
  <label>Cari: <input type="search" x-model.debounce.500ms="keyword" placeholder="Ketik kata kunci..."></label>
  <p>Kata kunci tersimpan: <span x-text="keyword"></span></p>

  <!-- .lazy + .trim baru mengupdate coupon saat input kehilangan fokus -->
  <label>Kupon: <input type="text" x-model.lazy.trim="coupon" placeholder="Mis. DISKON10"></label>
</div>`,
      explain: [
        'Tanpa <code>.number</code>, nilai dari <code>&lt;input type="number"&gt;</code> tetap dibaca JavaScript sebagai string seperti <code>"2"</code>.',
        '<code>x-model.debounce.500ms</code> sangat praktis dipasangkan dengan <code>$watch(\'keyword\', ...)</code> agar pencarian API tidak dipanggil pada setiap ketikan.',
        'Kombinasi <code>.lazy.trim</code> berguna untuk validasi kode kupon atau email saat pengguna selesai mengetik dan berpindah ke kolom lain.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: uji x-model pada berbagai input & modifier (.number, .trim, .debounce)',
      lang: 'html',
      hint: 'Isi semua jenis kontrol form dan lihat objek state JSON di bawahnya ikut berubah serta ter-reset otomatis.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  label { display: block; font-size: 12px; margin: 6px 0 3px; font-weight: 600; }
  input[type=text], input[type=number], select { width: 100%; box-sizing: border-box; padding: 5px 7px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  .inline { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 4px; font-weight: 400; }
  .inline label { display: flex; align-items: center; gap: 4px; font-weight: 400; margin: 0; }
  button { margin-top: 8px; padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  pre { margin: 0; background: #0f172a; color: #7dd3fc; padding: 10px; border-radius: 8px; font-size: 11.5px; white-space: pre-wrap; min-height: 170px; }
</style>
</head>
<body>
<div class="grid">
  <div class="card">
    <label>Nama (.trim)</label>
    <input id="f-name" type="text" placeholder="  Asep  ">
    <label>Jumlah (.number)</label>
    <input id="f-qty" type="number" value="1" min="1">
    <label>Peran (select)</label>
    <select id="f-role">
      <option value="frontend">Frontend</option>
      <option value="backend">Backend</option>
    </select>
    <label>Keahlian (checkbox array)</label>
    <div class="inline">
      <label><input type="checkbox" class="sk" value="html" checked> HTML</label>
      <label><input type="checkbox" class="sk" value="alpine"> Alpine</label>
      <label><input type="checkbox" class="sk" value="css"> CSS</label>
    </div>
    <label>Level (radio)</label>
    <div class="inline">
      <label><input type="radio" name="lv" value="pemula" checked> Pemula</label>
      <label><input type="radio" name="lv" value="mahir"> Mahir</label>
    </div>
    <button id="rst">Reset State Form</button>
  </div>
  <pre id="out"></pre>
</div>
<script>
  var formState = { name: '', qty: 1, role: 'frontend', skills: ['html'], level: 'pemula' };
  function syncOut() {
    document.getElementById('out').textContent = 'State x-model live:\n\n' + JSON.stringify(formState, null, 2) +
      '\n\nTipe qty: ' + typeof formState.qty;
  }
  document.getElementById('f-name').oninput = function () { formState.name = this.value.trim(); syncOut(); };
  document.getElementById('f-qty').oninput = function () { formState.qty = Number(this.value || 0); syncOut(); };
  document.getElementById('f-role').onchange = function () { formState.role = this.value; syncOut(); };
  document.querySelectorAll('.sk').forEach(function (cb) {
    cb.onchange = function () {
      var arr = [];
      document.querySelectorAll('.sk:checked').forEach(function (c) { arr.push(c.value); });
      formState.skills = arr;
      syncOut();
    };
  });
  document.querySelectorAll('input[name="lv"]').forEach(function (r) {
    r.onchange = function () { if (this.checked) formState.level = this.value; syncOut(); };
  });
  document.getElementById('rst').onclick = function () {
    formState = { name: '', qty: 1, role: 'frontend', skills: [], level: 'pemula' };
    document.getElementById('f-name').value = '';
    document.getElementById('f-qty').value = 1;
    document.getElementById('f-role').value = 'frontend';
    document.querySelectorAll('.sk').forEach(function (c) { c.checked = false; });
    document.querySelector('input[name="lv"][value="pemula"]').checked = true;
    syncOut();
  };
  syncOut();
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Gunakan Helper initialForm() agar Reset Form Selalu Bersih',
      text: '<p>Daripada menuliskan ulang properti default satu per satu saat me-reset form, buat fungsi pabrik kecil seperti <code>const emptyForm = () =&gt; ({ name: \'\', email: \'\', role: \'user\' })</code>. Saat inisialisasi pakai <code>form: emptyForm()</code> dan saat reset cukup jalankan <code>this.form = emptyForm()</code> agar selalu menghasilkan objek baru tanpa referensi tertinggal.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Campur x-model dengan :value atau value="..." Statis yang Berbeda',
      text: '<p>Ketika <code>x-model</code> aktif pada sebuah input, Alpine menjadikan state JavaScript sebagai sumber kebenaran utama. Jangan memasang atribut <code>value="..."</code> statis dari server sekaligus <code>x-model</code> dengan nilai awal kosong karena Alpine akan menimpa teks HTML awal dengan nilai state <code>x-data</code>. Inisialisasi nilai awalnya langsung di <code>x-data</code> (atau gunakan <code>x-model</code> pada input terisi saat memakai <code>x-init</code>).</p>'
    },
    {
      type: 'vocab',
      items: [
        ['x-model', 'Directive pengikatan data dua arah (two-way binding) antara kontrol form HTML dan properti state Alpine.'],
        ['Two-Way Binding', 'Sinkronisasi otomatis: perubahan input di UI mengubah state, dan perubahan state langsung memperbarui UI.'],
        ['Modifier .trim', 'Modifier x-model yang otomatis menghapus spasi kosong di awal dan akhir string input.'],
        ['Modifier .number', 'Modifier x-model untuk mengonversi nilai string dari input menjadi tipe Number JavaScript.'],
        ['Modifier .lazy', 'Modifier x-model yang menunda pembaruan state hingga event change (kehilangan fokus atau Enter).'],
        ['Modifier .debounce', 'Modifier x-model untuk menunggu jeda waktu tertentu setelah ketikan terakhir sebelum mengubah state.'],
        ['Checkbox Array Binding', 'Mengikat beberapa elemen checkbox ke satu properti array menggunakan x-model sehingga value-nya otomatis ditambah/hapus.'],
        ['Form State Reset', 'Mengembalikan seluruh field objek form ke nilai awal default setelah submit berhasil atau tombol reset ditekan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat formulir profil lengkap yang memakai <code>x-model.trim</code> untuk nama, <code>x-model.number</code> untuk usia, <code>&lt;select&gt;</code> untuk domisili, grup checkbox untuk hobi (array), dan radio untuk status keanggotaan.</li><li>Tambahkan fitur pratinjau langsung di samping form dan indikator tombol "Simpan" yang hanya aktif apabila seluruh field wajib terisi (status valid form).</li><li>Tambahkan tombol "Reset" yang mengembalikan semua field ke nilai default awalnya melalui fungsi helper objek form.</li><li><b>Checkpoint:</b> pembaca mampu menggunakan <code>x-model</code> pada seluruh jenis kontrol form HTML beserta modifier <code>.trim</code>, <code>.number</code>, <code>.lazy</code>, dan <code>.debounce</code> serta mengelola reset state form dengan rapi.</li></ol>'
    }
  ],
  recap: [
    '<code>x-model</code> menghadirkan <i>two-way binding</i> pada input teks, textarea, select, checkbox (boolean maupun array), dan radio button.',
    'Modifier <code>.trim</code>, <code>.number</code>, <code>.lazy</code>, dan <code>.debounce</code> membantu membersihkan input, menjaga tipe angka, dan menghemat frekuensi update.',
    'Mengelompokkan field ke dalam satu objek <code>form</code> memudahkan pemantauan status validasi tombol serta reset form secara menyeluruh.',
    'Selalu tempatkan nilai awal field di dalam objek state <code>x-data</code> agar selaras dengan <code>x-model</code>.'
  ]
});
