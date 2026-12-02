/* ============================================================
   Pelajaran Alpine.js — 11: Form Kompleks, Validasi, dan Multi-Step Form
   (Fase 7: Form Kompleks dan Validasi)
   ============================================================ */
'use strict';

window.ALPINE_LESSONS = window.ALPINE_LESSONS || [];

window.ALPINE_LESSONS.push({
  id: 'form-kompleks-validasi',
  title: 'Form Kompleks, Validasi Per Field, dan Multi-Step Form',
  chapter: 'Form Kompleks & Integrasi API',
  duration: '24 menit',
  intro: [
    'Pada aplikasi bisnis nyata, formulir jarang hanya berisi dua kolom teks sederhana. Kita harus mengelola banyak field, aturan wajib isi (<i>required</i>) dan format (email, panjang sandi), validasi antar-field (seperti kecocokan <i>password</i> dan konfirmasi password), serta menampilkan pesan error spesifik tepat di bawah masing-masing input.',
    'Pengalaman pengguna (UX) form yang baik juga menuntut ketepatan waktu validasi: error tidak boleh langsung memerah sebelum pengguna selesai mengetik (gunakan validasi saat <code>blur</code> atau sesudah <code>touched</code>, lalu perbaiki langsung saat <code>input</code>), tombol kirim harus mencegah double-submit dengan status <code>submitting</code>, dan data form yang panjang perlu dipecah menjadi <b>Multi-Step Form</b> (wizard) lengkap dengan penyimpanan draft sementara.',
    'Di pelajaran ini kita membangun arsitektur form kompleks dan multi-step di Alpine.js sambil tetap memegang prinsip keamanan: validasi di frontend adalah untuk kenyamanan UX, sedangkan validasi utama wajib tetap dijalankan di backend.'
  ],
  objectives: [
    'Mengelola state form dengan banyak field, objek errors per field, dan pelacakan field yang sudah disentuh (touched)',
    'Menerapkan validasi required, format, dan validasi antar-field pada event input, blur, serta submit',
    'Mengelola status submitting, mencegah double-submit, menampilkan feedback respons, dan me-reset form',
    'Membangun Multi-Step Form (wizard) dengan validasi per langkah, penyimpanan draft, dan ringkasan data akhir'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Arsitektur State Form Kompleks di Alpine.js</h3><p>Untuk form berskala menengah hingga besar, pisahkan state formulir menjadi empat bagian jelas di dalam komponen <code>Alpine.data()</code>:</p><ul><li><code>fields</code>: menyimpan nilai tiap input (<code>email</code>, <code>password</code>, <code>confirmPassword</code>, dll).</li><li><code>errors</code>: objek berisi pesan error per nama field (misal <code>errors.email = "Format email salah"</code>).</li><li><code>touched</code>: penanda apakah pengguna sudah keluar dari field tersebut (<code>@blur="touch(\'email\')"</code>) agar pesan error tidak memarahi pengguna yang baru mengetik satu huruf.</li><li><code>submitting</code> &amp; <code>serverStatus</code>: mengunci tombol saat proses kirim berjalan dan menampilkan banner sukses atau error dari backend.</li></ul>'
    },
    {
      type: 'example',
      title: 'Validasi per field, antar-field, status submitting, dan reset form',
      lang: 'javascript',
      output: false,
      code: `Alpine.data('registrationForm', function () {
  var emptyFields = function () {
    return { name: '', email: '', password: '', confirmPassword: '' };
  };

  return {
    fields: emptyFields(),
    errors: {},
    touched: {},
    submitting: false,
    serverMessage: '',

    touch: function (field) {
      this.touched[field] = true;
      this.validateField(field);
    },

    validateField: function (field) {
      var v = (this.fields[field] || '').trim();
      delete this.errors[field];

      if (field === 'name' && v.length < 3) {
        this.errors.name = 'Nama minimal 3 karakter.';
      }
      if (field === 'email' && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v)) {
        this.errors.email = 'Masukkan alamat email yang valid.';
      }
      if (field === 'password') {
        if (this.fields.password.length < 8) {
          this.errors.password = 'Kata sandi minimal 8 karakter.';
        }
        if (this.touched.confirmPassword) this.validateField('confirmPassword');
      }
      // Validasi antar-field: confirmPassword bergantung pada password
      if (field === 'confirmPassword' && this.fields.confirmPassword !== this.fields.password) {
        this.errors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
      }
    },

    validateAll: function () {
      var keys = Object.keys(this.fields);
      for (var i = 0; i < keys.length; i++) {
        this.touched[keys[i]] = true;
        this.validateField(keys[i]);
      }
      return Object.keys(this.errors).length === 0;
    },

    submitForm: async function () {
      if (this.submitting || !this.validateAll()) return;
      this.submitting = true;
      this.serverMessage = '';
      try {
        // Simulasi panggil endpoint backend (validasi utama tetap di server!)
        await new Promise(function (r) { setTimeout(r, 700); });
        this.serverMessage = 'Pendaftaran berhasil! Data tervalidasi.';
        this.resetForm();
      } finally {
        this.submitting = false;
      }
    },

    resetForm: function () {
      this.fields = emptyFields();
      this.errors = {};
      this.touched = {};
    }
  };
});`,
      explain: [
        'Memeriksa <code>if (this.submitting || !this.validateAll()) return;</code> mencegah submit berulang apabila pengguna menekan Enter dua kali saat request sedang berjalan.',
        'Pada validasi <code>password</code>, kita ikut memanggil ulang <code>validateField(\'confirmPassword\')</code> jika konfirmasi sudah disentuh agar error kecocokan sandi langsung hilang saat user memperbaiki password utama.',
        'Blok <code>try ... finally</code> menjamin <code>this.submitting</code> selalu dikembalikan ke <code>false</code> meskipun request jaringan gagal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pola Multi-Step Form (Wizard) &amp; Penyimpanan Draft</h3><p>Formulir pendaftaran panjang atau onboarding jauh lebih nyaman bila dipecah menjadi beberapa langkah (misal: Langkah 1 Data Diri &rarr; Langkah 2 Akun &rarr; Langkah 3 Ringkasan &amp; Kirim). Setiap tombol "Lanjut" cukup memvalidasi subset field untuk langkah saat ini sebelum menaikkan <code>step++</code>.</p><p>Untuk mencegah kehilangan data apabila tab browser tertutup, Anda bisa menyimpan salinan <code>fields</code> ke <code>localStorage</code> melalui <code>$watch(\'fields\', ...)</code> (atau plugin Persist — namun <b>jangan pernah</b> menyimpan kata sandi ke <code>localStorage</code> sebagai draft!).</p>'
    },
    {
      type: 'example',
      title: 'Template HTML Multi-Step Wizard dengan error per field dan ringkasan',
      lang: 'html',
      output: false,
      code: `<div x-data="{
  step: 1,
  fields: { fullName: '', email: '', plan: 'pro' },
  errors: {},
  nextStep() {
    this.errors = {};
    if (this.step === 1) {
      if (!this.fields.fullName.trim()) this.errors.fullName = 'Nama wajib diisi.';
      if (!this.fields.email.includes('@')) this.errors.email = 'Email tidak valid.';
    }
    if (Object.keys(this.errors).length === 0) this.step++;
  }
}">
  <p>Langkah <strong x-text="step"></strong> dari 3</p>

  <!-- Langkah 1: Data Diri -->
  <div x-show="step === 1">
    <input type="text" x-model="fields.fullName" placeholder="Nama Lengkap">
    <small x-show="errors.fullName" x-text="errors.fullName" class="err"></small>

    <input type="email" x-model="fields.email" placeholder="Email">
    <small x-show="errors.email" x-text="errors.email" class="err"></small>
    <button type="button" @click="nextStep()">Lanjut</button>
  </div>

  <!-- Langkah 2: Pilih Paket -->
  <div x-show="step === 2">
    <select x-model="fields.plan">
      <option value="free">Gratis</option>
      <option value="pro">Pro</option>
    </select>
    <button type="button" @click="step--">Kembali</button>
    <button type="button" @click="step++">Lihat Ringkasan</button>
  </div>

  <!-- Langkah 3: Ringkasan & Kirim -->
  <div x-show="step === 3">
    <p>Nama: <b x-text="fields.fullName"></b> | Email: <b x-text="fields.email"></b> | Paket: <b x-text="fields.plan"></b></p>
    <button type="button" @click="step--">Ubah</button>
    <button type="button" @click="alert('Kirim ke backend!')">Konfirmasi &amp; Kirim</button>
  </div>
</div>`,
      explain: [
        'Tombol "Lanjut" hanya meloloskan pengguna ke <code>step 2</code> jika seluruh validasi langkah 1 bersih dari error.',
        'Pada langkah 3, pengguna dapat meninjau ringkasan seluruh data sebelum benar-benar menekan tombol konfirmasi akhir.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi interaktif: Multi-Step Form dengan validasi per field, antar-field, & status submitting',
      lang: 'html',
      hint: 'Uji validasi saat blur/lanjut pada Langkah 1, cek kecocokan sandi antar-field pada Langkah 2, lalu lihat ringkasan dan submit di Langkah 3.',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  .card { max-width: 440px; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .steps { display: flex; gap: 6px; margin-bottom: 10px; font-size: 11.5px; }
  .st { flex: 1; text-align: center; padding: 4px; border-radius: 5px; background: #e2e8f0; font-weight: 700; }
  .st.on { background: #0284c7; color: #fff; }
  label { display: block; font-size: 12px; font-weight: 600; margin: 6px 0 3px; }
  input { width: 100%; box-sizing: border-box; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; }
  .err { color: #dc2626; font-size: 11.5px; min-height: 15px; margin-top: 2px; }
  .btns { display: flex; gap: 6px; margin-top: 10px; }
  button { padding: 6px 11px; border-radius: 6px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; font-size: 12px; font-weight: 600; }
  button.pri { background: #0284c7; border-color: #0284c7; color: #fff; }
  button:disabled { opacity: 0.55; cursor: not-allowed; }
  .ok { background: #f0fdf4; border: 1px solid #bbf7d0; color: #15803d; padding: 8px; border-radius: 6px; margin-top: 8px; font-size: 12px; }
</style>
</head>
<body>
<div class="card">
  <div class="steps">
    <div id="s1" class="st on">1. Profil</div>
    <div id="s2" class="st">2. Keamanan</div>
    <div id="s3" class="st">3. Ringkasan</div>
  </div>
  <div id="p1">
    <label>Nama Lengkap (min. 3 huruf)</label>
    <input id="f-name" type="text" placeholder="Siti Rahma">
    <div id="e-name" class="err"></div>
    <label>Email</label>
    <input id="f-email" type="text" placeholder="siti@contoh.id">
    <div id="e-email" class="err"></div>
    <div class="btns"><button id="n1" class="pri">Lanjut ke Langkah 2</button></div>
  </div>
  <div id="p2" style="display:none;">
    <label>Kata Sandi (min. 6 karakter)</label>
    <input id="f-pw" type="password">
    <div id="e-pw" class="err"></div>
    <label>Konfirmasi Sandi (validasi antar-field)</label>
    <input id="f-pw2" type="password">
    <div id="e-pw2" class="err"></div>
    <div class="btns"><button id="b2">Kembali</button><button id="n2" class="pri">Lihat Ringkasan</button></div>
  </div>
  <div id="p3" style="display:none;">
    <div id="sum" style="background:#f1f5f9;padding:8px;border-radius:6px;font-size:12px;"></div>
    <div class="btns"><button id="b3">Kembali</button><button id="sub" class="pri">Kirim Pendaftaran</button></div>
  </div>
  <div id="msg"></div>
</div>
<script>
  var step = 1;
  function showStep(n) {
    step = n;
    [1, 2, 3].forEach(function (i) {
      document.getElementById('p' + i).style.display = i === n ? 'block' : 'none';
      document.getElementById('s' + i).className = 'st' + (i === n ? ' on' : '');
    });
    if (n === 3) {
      document.getElementById('sum').innerHTML =
        '<b>Nama:</b> ' + document.getElementById('f-name').value +
        '<br><b>Email:</b> ' + document.getElementById('f-email').value +
        '<br><b>Sandi:</b> (siap dikirim ke server)';
    }
  }
  document.getElementById('n1').onclick = function () {
    var nm = document.getElementById('f-name').value.trim();
    var em = document.getElementById('f-email').value.trim();
    var e1 = nm.length < 3 ? 'Nama minimal 3 karakter.' : '';
    var e2 = em.indexOf('@') === -1 ? 'Email harus memuat @.' : '';
    document.getElementById('e-name').textContent = e1;
    document.getElementById('e-email').textContent = e2;
    if (!e1 && !e2) showStep(2);
  };
  document.getElementById('b2').onclick = function () { showStep(1); };
  document.getElementById('n2').onclick = function () {
    var p1 = document.getElementById('f-pw').value;
    var p2 = document.getElementById('f-pw2').value;
    var e1 = p1.length < 6 ? 'Kata sandi minimal 6 karakter.' : '';
    var e2 = p2 !== p1 ? 'Konfirmasi sandi tidak cocok.' : '';
    document.getElementById('e-pw').textContent = e1;
    document.getElementById('e-pw2').textContent = e2;
    if (!e1 && !e2) showStep(3);
  };
  document.getElementById('b3').onclick = function () { showStep(2); };
  document.getElementById('sub').onclick = function () {
    var btn = this;
    btn.disabled = true;
    btn.textContent = 'Mengirim...';
    setTimeout(function () {
      btn.disabled = false;
      btn.textContent = 'Kirim Pendaftaran';
      document.getElementById('msg').innerHTML = '<div class="ok">Sukses! Form terkirim tanpa double-submit.</div>';
    }, 800);
  };
</script>
</body>
</html>`
    },
    {
      type: 'tip',
      title: 'Tampilkan Error dari Backend ke Objek errors yang Sama',
      text: '<p>Ketika backend mengembalikan respons validasi (misalnya status <code>422</code> berisi <code>{ errors: { email: "Email sudah terdaftar" } }</code>), Anda cukup menyalinnya ke <code>this.errors = res.errors</code>. Karena template sudah mengikat <code>x-text="errors.email"</code>, error dari frontend dan dari server tampil konsisten di posisi yang persis sama di bawah field.</p>'
    },
    {
      type: 'warn',
      title: 'Jangan Simpan Password ke Draft localStorage dan Jangan Percaya Validasi Frontend',
      text: '<ul><li>Jika Anda membuat fitur simpan draft otomatis pada form multi-step, <b>kecualikan field sensitif</b> seperti kata sandi, PIN, atau nomor kartu dari <code>localStorage</code>.</li><li>Validasi JavaScript di Alpine mudah dimatikan atau dilewati lewat DevTools; backend tetap wajib memvalidasi ulang seluruh aturan wajib isi, format, keunikan data, dan hak akses sebelum menulis ke database.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Field-Level Validation', 'Validasi yang memeriksa setiap kolom input satu per satu dan menampilkan error tepat di bawah kolom bermasalah.'],
        ['Cross-Field Validation', 'Validasi yang membandingkan nilai dua field atau lebih, seperti kecocokan password dan confirmPassword.'],
        ['Touched State', 'Penanda bahwa pengguna sudah menyentuh dan meninggalkan suatu input (@blur) sebelum error mulai ditampilkan.'],
        ['Double-Submit Prevention', 'Mengunci tombol kirim memakai flag submitting selama proses request agar data tidak terkirim ganda.'],
        ['Multi-Step Form (Wizard)', 'Formulir panjang yang dibagi ke beberapa langkah berurutan dengan validasi per tahap dan ringkasan akhir.'],
        ['Form Draft', 'Penyimpanan sementara isian formulir (misal di localStorage) untuk mencegah data hilang saat halaman ter-refresh.'],
        ['Client UX vs Server Validation', 'Pemisahan peran: validasi Alpine memberi umpan balik cepat ke pengguna, validasi backend menjamin integritas data.'],
        ['Server Error Mapping', 'Memasukkan pesan error 422 dari respons API server ke objek errors komponen agar tampil tepat di bawah field terkait.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat formulir 3 langkah (Wizard): Langkah 1 (Nama, Email, No. HP), Langkah 2 (Kata Sandi &amp; Konfirmasi Sandi dengan validasi antar-field), dan Langkah 3 (Ringkasan &amp; Kirim).</li><li>Implementasikan pelacakan <code>touched</code> pada <code>@blur</code> dan validasi ulang pada <code>@input</code> agar error langsung hilang saat pengguna memperbaiki ketikannya.</li><li>Tambahkan penyimpanan draft ke <code>localStorage</code> khusus untuk field non-sensitif (Nama, Email, No. HP) dan hapus draft tersebut saat submit berhasil.</li><li><b>Checkpoint:</b> pembaca mampu mengelola form multi-field lengkap dengan validasi instan, pencegahan double-submit, pemetaan error server, serta alur Multi-Step Wizard.</li></ol>'
    }
  ],
  recap: [
    'Pisahkan state form kompleks menjadi <code>fields</code>, <code>errors</code>, <code>touched</code>, dan <code>submitting</code> agar logika validasi mudah dibaca dan diuji.',
    'Validasi pada <code>@blur</code> (saat disentuh) dan perbaiki langsung di <code>@input</code> memberikan UX terbaik tanpa memarahi pengguna terlalu dini.',
    'Multi-Step Form cukup memvalidasi subset field untuk langkah aktif sebelum mengizinkan <code>step++</code> menuju halaman ringkasan.',
    'Validasi Alpine hanya membantu UX; backend tetap menjadi benteng utama validasi data, dan data sensitif tidak boleh disimpan ke draft <code>localStorage</code>.'
  ]
});
