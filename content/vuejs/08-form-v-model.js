/* ============================================================
   Pelajaran Vue.js — 08: Form Input dengan v-model & Validasi
   (Roadmap Level 3 — bab Reactivity & Interaksi)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'form-v-model',
  title: 'Form Input dengan v-model & Validasi',
  chapter: 'Reactivity & Interaksi',
  duration: '16 menit',
  intro: [
    'Form adalah tempat data berpindah dari pengguna ke aplikasi. Menuliskan dua arah secara manual — membaca <code>input.value</code> saat event, menulisnya balik saat state berubah — adalah pekerjaan berulang yang mudah salah. <b><code>v-model</code> adalah sintaks sintesis untuk itu</b>: satu atribut yang merangkai binding nilai dan event menjadi satu baris.',
    'Di balik kemudahannya, <code>v-model</code> berperilaku berbeda pada tiap jenis kontrol: <code>value</code> untuk teks dan select, <code>checked</code> untuk checkbox dan radio, plus perilaku khusus untuk checkbox multi-nilai yang menyimpan array. Ditambah tiga modifier — <code>.lazy</code>, <code>.number</code>, dan <code>.trim</code> — kita bisa mengatur kapan dan bagaimana nilai dikirim ke state.',
    'Bagian kedua pelajaran ini menangani sisi yang paling sering tertunda: <b>submit, reset, dan validasi</b>. Kita memakai <code>@submit.prevent</code>, menyusun state error per field, lalu membangun dua form nyata — <b>form login</b> dan <b>form registrasi</b> — sampai siap dihubungkan ke API.'
  ],
  objectives: [
    'Menerapkan <code>v-model</code> pada input teks, checkbox, radio, select, dan textarea beserta nilai bawaan masing-masing',
    'Membuat checkbox multi-nilai berbasis array serta memilih modifier <code>.lazy</code>, <code>.number</code>, atau <code>.trim</code> sesuai kebutuhan',
    'Menangani submit dan reset form memakai <code>@submit.prevent</code> tanpa memicu muat ulang halaman',
    'Menyusun validasi sederhana dengan state dan computed untuk form login serta form registrasi lengkap dengan pesan error per field'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>v-model: satu baris untuk dua arah</h3><p><b><code>v-model="x"</code> setara dengan <code>:value="x"</code> plus <code>@input="x = $event.target.value"</code></b> — Vue menulis ke state saat pengguna mengetik, dan menulis balik ke input saat state berubah dari tempat lain. Karena sintaksnya sama, yang berubah hanya cara setiap kontrol melaporkan nilainya.</p><table><thead><tr><th>Kontrol</th><th>Nilai default di state</th><th>Event yang dipakai</th></tr></thead><tbody><tr><td><code><input type="text"></code></td><td>string kosong <code>""</code></td><td><code>input</code> (atau <code>change</code> dengan <code>.lazy</code>)</td></tr><tr><td><code><textarea></code></td><td>string kosong</td><td><code>input</code></td></tr><tr><td><code><select></code></td><td>value dari opsi terpilih</td><td><code>change</code></td></tr><tr><td><code>type="checkbox"</code></td><td><code>boolean</code></td><td><code>change</code></td></tr><tr><td><code>type="checkbox"</code> + array</td><td><code>array</code> berisi value tercentang</td><td><code>change</code></td></tr><tr><td><code>type="radio"</code></td><td>value radio yang terpilih</td><td><code>change</code></td></tr></tbody></table><p>Dua kebiasaan yang menghemat banyak revisi: <b>selalu sediakan nilai awal</b> yang sesuai tipe (string untuk teks, boolean untuk checkbox, array untuk checkbox ganda), dan <b>hindari mencampur <code>v-model</code> dengan <code>:value</code> pada input yang sama</code></b> karena keduanya akan saling menimpa.</p>'
    },
    {
      type: 'example',
      title: 'v-model pada text, textarea, radio, select, dan checkbox',
      lang: 'html',
      output: false,
      code: `<!-- src/components/ProfilForm.vue -->
<script setup>
import { ref } from 'vue';

const nama = ref('');                         // text
const bio = ref('');                          // textarea
const kota = ref('yogyakarta');               // select
const jenisKelamin = ref('');                 // radio
const setuju = ref(false);                    // checkbox tunggal
</script>

<template>
  <label>Nama <input v-model="nama" type="text" placeholder="Nama lengkap"></label>

  <label>Bio
    <textarea v-model="bio" rows="3" placeholder="Maks 160 karakter"></textarea>
  </label>

  <label>Kota
    <select v-model="kota">
      <option value="" disabled>Pilih kota</option>
      <option value="yogyakarta">Yogyakarta</option>
      <option value="bandung">Bandung</option>
      <option value="surabaya">Surabaya</option>
    </select>
  </label>

  <label><input v-model="jenisKelamin" type="radio" value="pria"> Pria</label>
  <label><input v-model="jenisKelamin" type="radio" value="wanita"> Wanita</label>

  <label><input v-model="setuju" type="checkbox"> Saya setuju dengan ketentuan</label>

  <p>{{ nama }} · {{ kota }} · setuju: {{ setuju }}</p>
</template>`,
      explain: [
        '<code>select</code> membutuhkan <code>value</code> pada tiap <code><option></code>; opsi placeholder memakai <code>value=""</code> dan <code>disabled</code> agar pengguna benar-benar memilih.',
        'Semua radio dalam satu grup harus berbagi <code>v-model</code> yang sama — value-nya yang berbeda, dan state otomatis menyimpan value radio terpilih.',
        'Checkbox tunggal menyimpan <code>true</code>/<code>false</code>; inilah alasan state-nya harus diinisialisasi sebagai boolean, bukan string kosong.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Checkbox multi-nilai dan modifier v-model</h3><p>Ketika <code>v-model</code> pada checkbox dibuat mengarah ke <b>array</b>, Vue mengelolanya sebagai daftar nilai yang tercentang: menambah centang menambah value ke array, melepas centang menghapusnya. Pola ini dipakai untuk hobi, role, kategori filter, dan preferensi apa pun yang pilihannya lebih dari satu.</p><table><thead><tr><th>Modifier</th><th>Perilaku</th><th>Kapan dipakai</th></tr></thead><tbody><tr><td><code>.lazy</code></td><td>Event <code>change</code> menggantikan <code>input</code> — state diperbarui saat fokus berpindah</td><td>Input mahal: format ulang, pencarian dengan debounce, validasi berat</td></tr><tr><td><code>.number</code></td><td>Mengonversi nilai menjadi angka; bila bukan angka valid, nilai asli dipertahankan</td><td>Kuantitas, harga, umur — hindari <code>"3" + 1</code></td></tr><tr><td><code>.trim</code></td><td>Memangkas spasi di awal dan akhir sebelum masuk state</td><td>Nama, email, kata kunci — spasi tak terlihat sering jadi penyebab bug</td></tr></tbody></table><p>Catatan untuk <code>.number</code>: konversinya memakai <code>Number.parseFloat</code>, sehingga input <code>12abc</code> tetap berupa string. Selalu sediakan validasi terpisah untuk nilai numerik yang wajib benar.</p><p>Secara singkat, <b><code>v-model</code> juga bisa dipakai pada komponen buatan sendiri</b> — komponen itu menerima <code>modelValue</code> sebagai prop dan memancarkan <code>update:modelValue</code>. Mekanisme lengkapnya dibahas di pelajaran 11, cukup catat dulu bahwa seluruh teknik di pelajaran ini terbawa ke sana.</p>'
    },
    {
      type: 'example',
      title: 'Checkbox array, modifier .lazy, .number, dan .trim',
      lang: 'html',
      output: false,
      code: `<!-- src/components/FilterPanel.vue -->
<script setup>
import { ref } from 'vue';

const hobi = ref(['membaca']);          // array → checkbox multi-nilai
const opsiHobi = ['membaca', 'masak', 'bersepeda', 'fotografi'];

const keyword = ref('');                // .lazy: update saat blur
const jumlah = ref(1);                  // .number: state berupa angka
const kode = ref('');                   // .trim: spasi otomatis dipangkas

const pilihSemua = computed({
  get: () => hobi.value.length === opsiHobi.length,
  set: (nilai) => { hobi.value = nilai ? [...opsiHobi] : []; }
});
</script>

<template>
  <label v-for="h in opsiHobi" :key="h">
    <input type="checkbox" :value="h" v-model="hobi"> {{ h }}
  </label>
  <label><input type="checkbox" v-model="pilihSemua"> Pilih semua</label>
  <p>Tercentang: {{ hobi.join(', ') || '(kosong)' }}</p>

  <input v-model.lazy="keyword" type="text" placeholder="Ketik lalu pindah fokus">
  <input v-model.number="jumlah" type="text">
  <p>Jumlah bertipe: {{ typeof jumlah }} ({{ jumlah }})</p>

  <input v-model.trim="kode" type="text" placeholder="   NV-120   ">
  <p>Kode: [{{ kode }}]</p>
</template>`,
      explain: [
        'Checkbox array tidak memakai <code>value</code> yang dibinding, melainkan atribut <code>value</code> tetap per opsi — daftar nilai yang tercentang disimpan apa adanya di <code>hobi</code>.',
        '<code>.lazy</code> memindahkan pembaruan ke event <code>change</code>, sehingga state hanya berubah setelah pengguna selesai mengetik, bukan tiap huruf.',
        '<code>.number</code> membuat <code>typeof jumlah</code> menjadi <code>number</code>; gabungan dengan <code>.trim</code> memastikan input seperti <code>" 24 "</code> tetap terbaca sebagai angka.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Submit, reset, dan validasi per field</h3><p>Form HTML secara bawaan memuat ulang halaman ketika disubmit. Vue menyelesaikannya dengan modifier event: <b><code>@submit.prevent</code></b> memanggil <code>preventDefault()</code> lalu menjalankan handler milik kita. Reset memakai pola sama — <code>@reset.prevent="resetForm"</code> — agar pengosongan dilakukan lewat state, bukan oleh browser.</p><table><thead><tr><th>Bagian form</th><th>Isi state</th><th>Aturan</th></tr></thead><tbody><tr><td><b>Nilai input</b></td><td>Satu objek <code>reactive</code> per form</td><td>Semua field terikat <code>v-model</code>, termasuk field konfirmasi</td></tr><tr><td><b>Pesan error</b></td><td>Objek <code>errors</code> berisi string per field</td><td>Kosong = valid; diisi saat submit atau setelah field disentuh</td></tr><tr><td><b>Status valid</b></td><td><code>computed</code> dari data + errors</td><td>Menggerakkan tombol submit, bukan variabel boolean manual</td></tr><tr><td><b>Submit</b></td><td><code>@submit.prevent="kirim"</code></td><td>Validasi dulu, baru lanjut ke API</td></tr><tr><td><b>Reset</b></td><td><code>@reset.prevent="reset"</code></td><td>Kembalikan nilai awal dan bersihkan seluruh error</td></tr></tbody></table><p>Strategi yang paling ramah pengguna: <b>validasi saat submit, tampilkan error per field, lalu bersihkan error begitu field diperbaiki</b>. Menampilkan pesan merah sejak karakter pertama justru membuat pengguna merasa disalahkan.</p>'
    },
    {
      type: 'example',
      title: 'Submit dan reset tanpa memuat ulang halaman',
      lang: 'html',
      output: false,
      code: `<!-- src/components/KontakForm.vue -->
<script setup>
import { ref, reactive } from 'vue';

const form = reactive({ perusahaan: '', email: '', pesan: '' });
const status = ref('');       // "" | "terkirim" | "direset"

function kirim() {
  if (!form.email.includes('@')) {
    status.value = 'gagal';
    return;
  }
  console.log('payload:', { ...form });
  status.value = 'terkirim';
}

function resetSemua() {
  form.perusahaan = '';
  form.email = '';
  form.pesan = '';
  status.value = 'direset';
}
</script>

<template>
  <!-- .prevent menghentikan navigasi bawaan browser -->
  <form @submit.prevent="kirim" @reset.prevent="resetSemua">
    <input v-model="form.perusahaan" type="text" placeholder="Perusahaan">
    <input v-model="form.email" type="email" placeholder="Email kerja">
    <textarea v-model="form.pesan" rows="3" placeholder="Pesan"></textarea>
    <button type="submit">Kirim</button>
    <button type="reset">Isi ulang</button>
  </form>

  <p v-if="status === 'terkirim'">Pesan terkirim ✔</p>
  <p v-else-if="status === 'gagal'">Email belum valid ✖</p>
  <p v-else-if="status === 'direset'">Form dikosongkan</p>
</template>`,
      explain: [
        'Tanpa <code>.prevent</code>, browser akan memuat ulang halaman dan seluruh state Vue ikut hilang; dengan modifier itu, alurnya sepenuhnya dikuasai fungsi <code>kirim()</code>.',
        'Reset dilakukan dengan menulis ulang state, bukan mengandalkan <code>form.reset()</code> milik DOM, sehingga <code>v-model</code> langsung mengosongkan tampilan.',
        'Tombol <code>type="submit"</code> dan <code>type="reset"</code> wajib ditulis — tombol tanpa tipe di dalam form berperilaku sebagai submit dan sering memicu kejutan.'
      ]
    },
    {
      type: 'example',
      title: 'Form login dengan validasi sederhana',
      lang: 'html',
      output: false,
      code: `<!-- src/components/LoginForm.vue -->
<script setup>
import { ref, computed } from 'vue';

const form = ref({ email: '', password: '' });
const errors = ref({});
const terkirim = ref(false);

const formValid = computed(() =>
  form.value.email.includes('@') && form.value.password.length >= 8
);

function validasi() {
  const e = {};
  if (!form.value.email.includes('@')) e.email = 'Email belum valid';
  if (form.value.password.length < 8) e.password = 'Password minimal 8 karakter';
  errors.value = e;
  return Object.keys(e).length === 0;
}

function submit() {
  terkirim.value = false;
  if (!validasi()) return;        // gagal → error per field tampil
  terkirim.value = true;
  console.log('login:', form.value.email);
}

// Error hilang begitu field diperbaiki
function bersihkan(field) {
  if (errors.value[field]) {
    const e = { ...errors.value };
    delete e[field];
    errors.value = e;
  }
}
</script>

<template>
  <form @submit.prevent="submit" novalidate>
    <label>Email
      <input
        v-model.trim="form.email" type="email"
        placeholder="nama@mail.test"
        @input="bersihkan('email')"
      >
      <small v-if="errors.email" class="err">{{ errors.email }}</small>
    </label>

    <label>Password
      <input
        v-model="form.password" type="password" placeholder="minimal 8 karakter"
        @input="bersihkan('password')"
      >
      <small v-if="errors.password" class="err">{{ errors.password }}</small>
    </label>

    <button type="submit" :disabled="!formValid">Masuk</button>
    <p v-if="terkirim" class="ok">Berhasil masuk ✔</p>
  </form>
</template>`,
      explain: [
        'State dipisah menjadi <code>form</code> (nilai) dan <code>errors</code> (pesan) sehingga menampilkan error tidak perlu menyentuh nilai input pengguna.',
        'Computed <code>formValid</code> menggerakkan atribut <code>:disabled</code>, sedangkan <code>validasi()</code> tetap dijalankan saat submit untuk menangani kasus yang tidak tercakup tombol.',
        'Handler <code>bersihkan()</code> menghapus pesan begitu pengguna mengetik kembali — error tidak menetap setelah diperbaiki.'
      ]
    },
    {
      type: 'example',
      title: 'Form registrasi dengan error per field dan konfirmasi password',
      lang: 'html',
      output: false,
      code: `<!-- src/components/RegisterForm.vue -->
<script setup>
import { ref, reactive, computed } from 'vue';

const awal = () => ({
  nama: '', email: '', password: '', konfirmasi: '', setuju: false
});

const form = reactive(awal());
const errors = ref({});
const langkah = ref(1);

const lemah = computed(() => {
  const p = form.password;
  return p.length < 8 || !/[0-9]/.test(p) || !/[A-Z]/.test(p);
});

function periksa() {
  const e = {};
  if (form.nama.trim().length < 3) e.nama = 'Nama minimal 3 karakter';
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(form.email)) e.email = 'Format email salah';
  if (lemah.value) e.password = 'Minimal 8 karakter, ada angka dan huruf besar';
  if (form.konfirmasi !== form.password) e.konfirmasi = 'Konfirmasi tidak sama';
  if (!form.setuju) e.setuju = 'Centang persetujuan untuk melanjutkan';
  errors.value = e;
  return Object.keys(e).length === 0;
}

function lanjut() {
  if (periksa()) langkah.value = 2;
}

function daftar() {
  console.log('registrasi:', { ...form });
  langkah.value = 3;
}
</script>

<template>
  <form @submit.prevent="lanjut" novalidate>
    <input v-model="form.nama" type="text" placeholder="Nama lengkap">
    <small v-if="errors.nama">{{ errors.nama }}</small>

    <input v-model.trim="form.email" type="email" placeholder="Email">
    <small v-if="errors.email">{{ errors.email }}</small>

    <input v-model="form.password" type="password" placeholder="Password">
    <small v-if="errors.password">{{ errors.password }}</small>

    <input v-model="form.konfirmasi" type="password" placeholder="Ulangi password">
    <small v-if="errors.konfirmasi">{{ errors.konfirmasi }}</small>

    <label><input v-model="form.setuju" type="checkbox"> Saya menyetujui ketentuan</label>
    <small v-if="errors.setuju">{{ errors.setuju }}</small>

    <button type="submit">Lanjut</button>
  </form>

  <div v-if="langkah === 2">
    <p>Konfirmasi akun untuk <b>{{ form.email }}</b></p>
    <button @click="daftar">Daftarkan sekarang</button>
    <button @click="langkah = 1">Kembali</button>
  </div>
  <p v-else-if="langkah === 3">Registrasi selesai ✔</p>
</template>`,
      explain: [
        'Fungsi <code>awal()</code> mengembalikan salinan objek segar sehingga reset benar-benar mengembalikan seluruh field, termasuk checkbox yang sering terlewat.',
        'Semua aturan validasi berada dalam satu fungsi <code>periksa()</code> yang mengisi objek <code>errors</code> — pola ini mudah dipindah ke server bila aturannya kelak sama.',
        'Dua langkah memperlihatkan pola umum: validasi form menggerakkan alur, sedangkan tampilan tiap langkah ditentukan <code>v-if</code> pada state <code>langkah</code>.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: v-model, modifier, checkbox array, dan validasi form',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 8px 0 4px; }
  .cols { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  input[type=text], input[type=email], input[type=password] { width: 100%; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 8px; font-size: 12.5px; margin-bottom: 6px; }
  label { display: flex; align-items: center; gap: 6px; font-size: 12.5px; margin-bottom: 5px; }
  button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  button:hover { border-color: #2563eb; }
  .primary { background: #2563eb; border-color: #2563eb; color: #fff; }
  .pill { display: inline-block; padding: 3px 9px; border-radius: 9999px; font-size: 11.5px; font-weight: 700; background: #f1f5f9; border: 1px solid #e2e8f0; color: #334155; }
  .ok { background: #f0fdf4; color: #15803d; border-color: #bbf7d0; }
  .bad { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
  .chip { display: inline-block; padding: 3px 8px; border-radius: 9999px; font-size: 11.5px; background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; margin: 0 4px 4px 0; }
  .err { display: block; color: #dc2626; font-size: 11.5px; margin: -4px 0 6px; }
  .mono { font-family: ui-monospace, monospace; font-size: 12px; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 6px; padding: 5px 8px; margin-bottom: 6px; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Form Input — simulasi v-model dan validasi</h3>
<div class="cols">
  <div class="card">
    <div class="lbl">v-model biasa vs .lazy</div>
    <input type="text" id="eager" placeholder="setiap ketikan">
    <div class="mono">state = <span id="eagerOut">""</span> · update: <span id="eagerCount">0</span>x</div>
    <input type="text" id="lazy" placeholder=".lazy — saat blur">
    <div class="mono">state = <span id="lazyOut">""</span> · update: <span id="lazyCount">0</span>x</div>
    <span class="pill" id="lazySt">belum ada pembaruan</span>
  </div>
  <div class="card">
    <div class="lbl">.trim + .number</div>
    <input type="text" id="num" value="  120  ">
    <div class="mono">tanpa modifier: <span id="rawOut">"  120  "</span> (string)</div>
    <div class="mono">dengan modifier: <span id="modOut">120</span> (<span id="modType">number</span>)</div>
    <div class="row" style="display:flex;gap:6px">
      <button class="primary" id="applyMod">Terapkan .trim.number</button>
      <button id="clearMod">Kosongkan</button>
    </div>
  </div>
</div>
<div class="cols" style="margin-top:10px">
  <div class="card">
    <div class="lbl">Checkbox multi-nilai (array)</div>
    <label><input type="checkbox" class="hobi" value="membaca"> membaca</label>
    <label><input type="checkbox" class="hobi" value="masak"> masak</label>
    <label><input type="checkbox" class="hobi" value="bersepeda"> bersepeda</label>
    <label><input type="checkbox" class="hobi" value="fotografi"> fotografi</label>
    <div id="chips"></div>
    <div class="mono">hobi = <span id="hobiOut">[]</span></div>
  </div>
  <div class="card">
    <div class="lbl">Form login — validasi saat submit</div>
    <input type="email" id="email" placeholder="nama@mail.test">
    <small class="err" id="errEmail" style="display:none"></small>
    <input type="password" id="pass" placeholder="minimal 8 karakter">
    <small class="err" id="errPass" style="display:none"></small>
    <div style="display:flex;gap:6px">
      <button class="primary" id="doLogin">Masuk</button>
      <button id="doReset">Reset</button>
    </div>
    <div style="margin-top:8px"><span class="pill" id="loginSt">belum disubmit</span></div>
  </div>
</div>
<div class="foot" id="foot">Mulai dari kolom kiri atas: ketik di kedua input dan bandingkan kapan state diperbarui.</div>
<script>
  var seen = {};

  function mark(kunci) {
    seen[kunci] = true;
    var n = 0;
    for (var k in seen) { if (seen[k]) n++; }
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari 4 langkah</b> — bandingkan v-model/.lazy, terapkan modifier, centang hobi, lalu submit form login.';
  }

  function setSt(id, teks, ok) {
    var el = document.getElementById(id);
    el.textContent = teks;
    el.className = 'pill ' + (ok ? 'ok' : 'bad');
  }

  var eagerN = 0, lazyN = 0;
  document.getElementById('eager').oninput = function () {
    eagerN++;
    document.getElementById('eagerOut').textContent = JSON.stringify(this.value);
    document.getElementById('eagerCount').textContent = eagerN;
    mark('lazy');
  };
  document.getElementById('lazy').oninput = function () {
    setSt('lazySt', 'mengetik: state BELUM diperbarui (.lazy)', false);
  };
  document.getElementById('lazy').onchange = function () {
    lazyN++;
    document.getElementById('lazyOut').textContent = JSON.stringify(this.value);
    document.getElementById('lazyCount').textContent = lazyN;
    setSt('lazySt', 'blur terjadi: state diperbarui sekali', true);
    mark('lazy');
  };

  document.getElementById('applyMod').onclick = function () {
    var asli = document.getElementById('num').value;
    document.getElementById('rawOut').textContent = JSON.stringify(asli);
    var bersih = asli.trim();
    var angka = Number.isNaN(Number.parseFloat(bersih)) ? bersih : Number.parseFloat(bersih);
    document.getElementById('modOut').textContent = JSON.stringify(angka);
    document.getElementById('modType').textContent = typeof angka;
    mark('mod');
  };
  document.getElementById('clearMod').onclick = function () {
    document.getElementById('num').value = '';
    document.getElementById('applyMod').onclick();
  };

  var hobi = [];
  function renderHobi() {
    document.getElementById('hobiOut').textContent = JSON.stringify(hobi);
    var html = hobi.length
      ? hobi.map(function (h) { return '<span class="chip">' + h + '</span>'; }).join('')
      : '<span style="color:#94a3b8;font-size:12px">belum ada yang tercentang</span>';
    document.getElementById('chips').innerHTML = html;
    if (hobi.length) mark('array');
  }
  Array.prototype.forEach.call(document.querySelectorAll('.hobi'), function (cb) {
    cb.onchange = function () {
      var v = cb.value;
      if (cb.checked) { if (hobi.indexOf(v) === -1) hobi.push(v); }
      else { hobi = hobi.filter(function (x) { return x !== v; }); }
      renderHobi();
    };
  });

  document.getElementById('doLogin').onclick = function () {
    var email = document.getElementById('email').value.trim();
    var pass = document.getElementById('pass').value;
    var e = 0;
    var ee = document.getElementById('errEmail');
    var ep = document.getElementById('errPass');
    ee.style.display = 'none';
    ep.style.display = 'none';
    if (email.indexOf('@') === -1) { ee.textContent = 'Email belum valid'; ee.style.display = 'block'; e++; }
    if (pass.length < 8) { ep.textContent = 'Password minimal 8 karakter'; ep.style.display = 'block'; e++; }
    if (e === 0) setSt('loginSt', 'submit lolos — payload siap dikirim', true);
    else setSt('loginSt', e + ' field bermasalah', false);
    mark('login');
  };
  document.getElementById('doReset').onclick = function () {
    document.getElementById('email').value = '';
    document.getElementById('pass').value = '';
    document.getElementById('errEmail').style.display = 'none';
    document.getElementById('errPass').style.display = 'none';
    setSt('loginSt', 'form dikosongkan lewat state', true);
  };

  document.getElementById('applyMod').onclick();
  renderHobi();
</script>
</body>
</html>`,
      hint: 'Ketik di input biasa dan input .lazy untuk membandingkan kapan state diperbarui, lalu submit form login kosong agar pesan error per field muncul persis seperti pada Vue.'
    },
    {
      type: 'tip',
      title: 'Resep form yang rapi sejak awal',
      text: '<ol><li><b>Satu objek state per form</b> — <code>reactive({ ... })</code> berisi seluruh field, termasuk checkbox dan field konfirmasi, agar reset cukup satu fungsi.</li><li><b>Errors terpisah dari nilai</b> — objek <code>errors</code> berisi string per field; kosong berarti valid, sehingga tidak ada boolean valid yang harus dijaga manual.</li><li><b>Validasi saat submit, perbaikan saat input</b> — tampilkan pesan hanya setelah pengguna mencoba mengirim, lalu hapus pesan begitu field diperbaiki.</li><li><b>Modifier dipakai sesuai kebutuhan</b> — <code>.trim</code> untuk teks, <code>.number</code> untuk kuantitas, <code>.lazy</code> bila proses per field mahal.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan form yang paling sering muncul di review',
      text: '<ul><li><b>State awal salah tipe.</b> Checkbox diisi string kosong membuat nilainya selalu truthy; select tanpa opsi default membuat pengguna memilih opsi pertama tanpa sadar.</li><li><b><code>type="number"</code> tapi state string.</b> Tanpa <code>.number</code>, <code>v-model</code> tetap menyimpan string sehingga perhitungan menjadi <code>"3" * 2</code> atau malah <code>"3" + 1</code>.</li><li><b>Form disubmit tanpa <code>.prevent</code>.</b> Halaman termuat ulang, state hilang, dan pesan error tidak sempat terlihat.</li><li><b>Validasi hanya di sisi klien.</b> Error per field adalah kenyamanan bagi pengguna; aturan yang sama wajib diulang di server karena bisa dilewati.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['<code>v-model</code>', 'Direktif dua arah yang mengikat nilai input ke state sekaligus menulis balik ke input saat state berubah.'],
        ['Two-way binding', 'Pola sinkronisasi dua arah antara input pengguna dan data komponen; disingkat menjadi binding dua arah.'],
        ['Checkbox multi-nilai', 'Penggunaan <code>v-model</code> pada checkbox yang diarahkan ke array, sehingga menyimpan daftar value yang tercentang.'],
        ['<code>.lazy</code>', 'Modifier yang menukar event <code>input</code> dengan <code>change</code> sehingga state diperbarui saat fokus berpindah.'],
        ['<code>.number</code>', 'Modifier yang mengonversi nilai input menjadi angka; bila bukan angka valid, nilai asli dipertahankan.'],
        ['<code>.trim</code>', 'Modifier yang memangkas spasi di awal dan akhir nilai sebelum ditulis ke state.'],
        ['Submit event', 'Event pengiriman form; ditangani dengan <code>@submit.prevent</code> agar halaman tidak dimuat ulang.'],
        ['Reset event', 'Event pengosongan form bawaan browser; ditangani dengan <code>@reset.prevent</code> lalu mengosongkan state sendiri.'],
        ['Field error', 'Pesan validasi yang menempel pada satu field, disimpan dalam objek error terpisah agar mudah ditampilkan dan dihapus.'],
        ['Form validation', 'Pemeriksaan aturan terhadap isi form sebelum data diproses; mencakup validasi saat submit dan pembersihan saat diperbaiki.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat form pemesanan tiket: tanggal, jumlah penumpang (dengan <code>.number</code>), kelas (select), serta dua checkbox fasilitas yang nilainya tersimpan sebagai array.</li><li>Ubah form tersebut agar memakai <code>.lazy</code> pada kolom catatan khusus, lalu jelaskan perbedaan jumlah pembaruan state saat mengetik 20 karakter berturut-turut.</li><li>Tulis form login lengkap dengan objek <code>errors</code>, tombol yang ter-disabled selama belum valid, pesan yang hilang saat field diperbaiki, serta tombol reset yang mengembalikan state ke nilai awal.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan setara sintaksis <code>v-model</code>, memilih kontrol dan modifier yang tepat untuk tiap jenis data, serta membangun form registrasi dengan validasi per field tanpa memuat ulang halaman.</li></ol>'
    }
  ],
  recap: [
    '<b><code>v-model</code></b> adalah gabungan binding nilai dan event; nilainya berupa boolean untuk checkbox tunggal, array untuk checkbox ganda, dan value opsi untuk select/radio.',
    '<b>Modifier</b> menyesuaikan perilaku update: <code>.lazy</code> menunda ke event change, <code>.number</code> mengonversi ke angka, <code>.trim</code> memangkas spasi berlebih.',
    '<b>Submit dan reset</b> ditangani dengan <code>@submit.prevent</code> dan <code>@reset.prevent</code> sehingga seluruh alur dikuasai state, bukan navigasi bawaan browser.',
    'Validasi sederhana memakai <b>objek error per field</b> plus <code>computed</code> untuk status valid — diterapkan pada form login dan form registrasi lengkap.'
  ]
});
