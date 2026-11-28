/* ============================================================
   Pelajaran Vue.js — 03: Single File Component & Template Syntax
   (Roadmap Level 1 — bab Fundamental)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'template-sfc',
  title: 'Single File Component & Template Syntax',
  chapter: 'Fundamental',
  duration: '14 menit',
  intro: [
    'Satu berkas, tiga bahasa: itulah <b>Single File Component (SFC)</b>, unit kerja sehari-hari pengembang Vue. Di dalam satu ekstensi <code>.vue</code> kita menulis markup di <code><template></code>, logika di <code><script setup></code>, dan gaya di <code><style></code> — ketiganya didefinisikan berdampingan sehingga sebuah komponen bisa dibaca utuh dari atas ke bawah tanpa berpindah berkas.',
    'Vite tidak mengirim berkas <code>.vue</code> apa adanya ke browser; berkas itu dikompilasi menjadi modul JavaScript biasa. Karena itu template mendapat keistimewaan yang tidak dimiliki string HTML: <b>ekspresi yang bisa dihitung, binding atribut, dan class dinamis</b> — semuanya diverifikasi sebelum halaman tampil.',
    'Di pelajaran ini kita membedah anatomi SFC, menulis text interpolation <code>{{ }}</code> beserta batasannya, memakai <code>v-bind</code>/<code>:</code> untuk atribut, class, dan style, lalu mempertimbangkan <code>v-text</code> versus <code>v-html</code> beserta risiko XSS yang menyertainya. Satu pelajaran: logika di template dijaga tetap sederhana.'
  ],
  objectives: [
    'Mengidentifikasi tiga blok Single File Component beserta peran dan aturan masing-masing',
    'Menulis text interpolation <code>{{ }}</code> dan ekspresi template yang sah menurut aturan Vue',
    'Menggunakan <code>v-bind</code>/<code>:</code> untuk atribut, class, dan style termasuk bentuk array dan objek',
    'Menimbang <code>v-text</code> versus <code>v-html</code> serta mengenali risiko XSS pada penyisipan HTML'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Anatomi satu berkas .vue</h3><p>Sebuah komponen Vue berisi tiga blok yang saling melengkapi. Dua blok terakhir bersifat opsional (komponen boleh hanya template, atau hanya logika), tetapi <b><code><template></code> selalu ada</b> bila komponen merender sesuatu.</p><table><thead><tr><th>Blok</th><th>Peran</th><th>Aturan</th></tr></thead><tbody><tr><td><code><template></code></td><td>Markup yang dilihat pengguna</td><td>Maksimal satu blok utama; boleh berisi <code>v-if</code>/<code>v-for</code> yang tidak dibungkus elemen</td></tr><tr><td><code><script setup></code></td><td>Logika komponen: state, fungsi, import</td><td>Satu per komponen; deklarasi di sini otomatis tersedia di template</td></tr><tr><td><code><style></code></td><td>Gaya CSS</td><td>Boleh lebih dari satu; atribut <code>scoped</code> membatasi gaya agar tidak bocor</td></tr></tbody></table><p>Kata <b>single</b> pada namanya menekankan satu berkas untuk satu komponen — bukan berkas terpisah <code>Template.html</code>, <code>Component.js</code>, dan <code>style.css</code> yang harus dicocokkan secara manual.</p>'
    },
    {
      type: 'example',
      title: 'ProfilCard.vue: ketiga blok dalam satu berkas',
      lang: 'html',
      output: false,
      code: `<!-- src/components/ProfilCard.vue -->
<script setup>
import { ref } from 'vue'

// state reaktif — tersedia langsung di <template> tanpa di-return
const nama = ref('Nadia Prameswari')
const peran = ref('Frontend Developer')
const aktif = ref(true)
</script>

<template>
  <article class="kartu" :class="{ terang: aktif }">
    <h3>{{ nama }}</h3>
    <p>{{ peran }}</p>
    <span v-if="aktif" class="badge">Aktif</span>
    <span v-else class="badge mati">Offline</span>
  </article>
</template>

<style scoped>
.kartu { padding: 16px; border: 1px solid #e2e8f0; border-radius: 12px; }
.terang { background: #f8fafc; }
.badge { font-size: 12px; color: #16a34a; }
.mati { color: #94a3b8; }
</style>`,
      explain: [
        'Yang diekspor berkas ini adalah komponennya; <code>nama</code>, <code>peran</code>, dan <code>aktif</code> tidak perlu dikembalikan secara manual — <code><script setup></code> mengurusnya.',
        '<code>:class="{ terang: aktif }"</code> menggabungkan class statis <code>kartu</code> dengan class kondisional; saat <code>aktif</code> berubah, class ikut berubah tanpa manipulasi DOM.',
        '<code><style scoped></code> menambahkan atribut data unik pada elemen sehingga gaya di berkas ini tidak menimpa komponen lain.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Text interpolation {{ }} dan ekspresi yang sah</h3><p><code>{{ }}</code> (disebut <i>moustache</i>) hanya bekerja di dalam <b>node teks</b>, bukan di atribut. Apa pun di dalam kurung kurawal akan dihitung sebagai ekspresi JavaScript, bukan sebagai potongan pernyataan.</p><table><thead><tr><th>Boleh</th><th>Tidak boleh</th></tr></thead><tbody><tr><td><code>{{ jumlah + 1 }}</code></td><td><code>{{ var x = 1 }}</code> — deklarasi variabel</td></tr><tr><td><code>{{ ok ? \'Ya\' : \'Tidak\' }}</code></td><td><code>{{ if (ok) ... }}</code> — pernyataan kontrol</td></tr><tr><td><code>{{ pesan.split(\'\').reverse().join(\'\') }}</code></td><td><code>{{ console.log(pesan) }}</code> — efek samping</td></tr><tr><td><code>{{ daftar.length ? daftar : \'kosong\' }}</code></td><td><code>{{ window.location }}</code> — objek global di luar whitelist</td></tr></tbody></table><p>Whitelist global yang diizinkan: <code>Math</code>, <code>Date</code>, <code>JSON</code>, <code>Intl</code>, <code>undefined</code>, <code>NaN</code>, <code>Infinity</code>, <code>null</code>, dan <code>true/false</code>. Bila sebuah nilai butuh tiga ekspresi untuk terbaca, itu tanda logikanya harus dipindah ke <code>script setup</code> — biasanya menjadi <code>computed()</code> (pelajaran 06).</p>'
    },
    {
      type: 'example',
      title: 'Interpolasi yang bekerja dan yang harus dipindahkan ke script',
      lang: 'html',
      output: false,
      code: `<!-- src/components/Tagihan.vue -->
<script setup>
import { ref, computed } from 'vue'

const harga = ref(150000)
const jumlah = ref(3)

// dipindahkan ke script: satu nama, satu tanggung jawab
const total = computed(() => harga.value * jumlah.value)
const ringkas = computed(() =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(total.value)
)
</script>

<template>
  <p>Total: {{ ringkas }}</p>
  <p>Sisa: {{ jumlah > 0 ? 'masih ada' : 'habis' }}</p>
  <p>{{ 'vue'.toUpperCase() }} {{ 10 / 4 }} {{ null ?? '-' }}</p>
  <!-- komentar HTML biasa, tidak ikut dirender -->
  <p v-text="'tanpa interpolasi: ' + ringkas"></p>
</template>`,
      explain: [
        'Pengformatan mata uang dipindahkan ke <code>computed()</code> karena melibatkan banyak baris — template tetap berisi satu nama yang mudah dibaca.',
        'Ekspresi pendek seperti kebalikan string atau pembagian tetap wajar di template: tujuannya adalah menampilkan hasil, bukan menjalankan algoritma.',
        'Komentar <code><!-- --></code> boleh ditulis langsung di template dan akan dibuang oleh kompilator.'
      ]
    },
    {
      type: 'example',
      title: 'v-bind / : — atribut, class, dan style yang mengikuti data',
      lang: 'html',
      output: false,
      code: `<script setup>
import { ref, computed } from 'vue'

const judul = ref('Vue 3 dalam Praktik')
const gambar = ref('/img/cover-vue.jpg')
const skor = ref(82)
const selesai = ref(true)
const tema = ref('gelap')

// class gabungan: statis + kondisional + daftar array
const kelasLulus = computed(() => ({
  kartu: true,
  lulus: skor.value >= 75,
  'margin-atas': selesai.value
}))
</script>

<template>
  <!-- atribut biasa -->
  <img :src="gambar" :alt="'Sampul ' + judul">
  <button :disabled="!selesai">Kirim</button>

  <!-- class: bentuk objek -->
  <section class="kartu" :class="kelasLulus" :data-tema="tema">...</section>

  <!-- class: bentuk array (gabungkan beberapa sumber) -->
  <div :class="[skor >= 75 ? 'hijau' : 'merah', { besar: skor >= 90 }]">...</div>

  <!-- style: nilai reaktif memakai camelCase atau tanda hubung -->
  <div :style="{ width: skor + '%', backgroundColor: tema === 'gelap' ? '#0f172a' : '#f8fafc' }">
    {{ skor }}%
  </div>
</template>`,
      explain: [
        'Setiap kependekan <code>:</code> identik dengan <code>v-bind:</code> — Vue hanya menyediakannya karena menulis atribut dua kali setiap baris melelahkan.',
        'Saat <code>:disabled</code> bernilai <code>false</code>, atributnya dihapus dari DOM; dengan <code>v-text</code> atau teks biasa, angkanya tetap tampil sebagai string.',
        'Pada <code>:style</code>, kunci mengikuti JavaScript (camelCase) atau CSS (tanda hubung dalam tanda kutip); pada <code>:class</code>, gabungan statis dan dinamis selalu digabungkan otomatis, bukan ditimpa.'
      ]
    },
    {
      type: 'text',
      html: '<h3>v-text, v-html, dan risiko XSS</h3><p>Direktif ketiga untuk teks adalah <code>v-text</code>, dan ia hanya melakukan satu hal: menetapkan <code>textContent</code> — seluruh isi elemen diganti, jadi <code>{{ }}</code> di dalamnya tidak akan pernah berjalan. Ia bertahan karena berguna pada elemen tanpa anak, tapi hampir selalu bisa digantikan interpolation.</p><p><code>v-html</code> berbeda total: ia menyisipkan string sebagai HTML mentah. Berguna untuk konten yang memang kamu buat sendiri (hasil <i>markdown</i> dari CMS, potongan artikel yang sudah disanitasi server), dan <b>bencana</b> bila datang dari pengguna.</p><table><thead><tr><th>Direktif</th><th>Yang ditulis ke DOM</th><th>Aman dari XSS?</th></tr></thead><tbody><tr><td><code>{{ nilai }}</code></td><td>Teks polos, karakter khusus di-escape</td><td>Ya</td></tr><tr><td><code>v-text="nilai"</code></td><td>Teks polos melalui <code>textContent</code></td><td>Ya</td></tr><tr><td><code>v-html="nilai"</code></td><td>String diparse sebagai HTML</td><td><b>Tidak</b> — hanya untuk konten tepercaya</td></tr></tbody></table><p>Contoh serangan: pengguna mengisi kolom komentar dengan <code><img src=x onerror="..."></code>. Bila string itu masuk lewat <code>v-html</code>, browser mengeksekusi skrip atas nama pengguna lain. Selain <code>v-html</code>, jalur klasik lain adalah menulis langsung ke <code>innerHTML</code> atau menempel URL <code>javascript:</code> ke <code>href</code>.</p>'
    },
    {
      type: 'example',
      title: 'v-html: penggunaan wajar dan jebakannya',
      lang: 'html',
      output: false,
      code: `<script setup>
import { ref } from 'vue'

// AMAN: konten berasal dari editor kita sendiri, sudah dibersihkan server
const artikel = ref('<p>Vue dikompilasi menjadi <b>render function</b>.</p>')

// BERBAHAYA: string dari pengguna, langsung dirender sebagai HTML
const komentar = ref('<img src=x onerror="alert(document.cookie)">')
</script>

<template>
  <!-- boleh: artikel dari CMS tepercaya -->
  <article v-html="artikel"></article>

  <!-- jangan: komentar pengguna -->
  <blockquote v-html="komentar"></blockquote>

  <!-- selalu aman: tampilkan apa adanya -->
  <blockquote>{{ komentar }}</blockquote>
</template>`,
      explain: [
        'Bentuk baris ketiga menampilkan tag sebagai teks yang terlihat — inilah perilaku bawaan <code>{{ }}</code> dan alasan interpolation menjadi pilihan pertama.',
        'Kompilator Vue meng-escape interpolasi, sehingga karakter <code><</code> dan <code>&</code> tampil literal, bukan menjadi tag.',
        'Bila <code>v-html</code> memang tidak terhindarkan, sanitasi harus terjadi di server dengan pustaka seperti DOMPurify sebelum datanya sampai ke komponen.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: template → DOM, escape vs v-html, class & style binding',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .wrap { display: grid; grid-template-columns: 240px 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 8px 0 4px; }
  input[type=text], input[type=number] { width: 100%; box-sizing: border-box; padding: 7px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; }
  .chips { display: flex; gap: 6px; flex-wrap: wrap; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 5px 11px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .switch { display: flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 700; margin-top: 10px; color: #334155; }
  .out { margin-top: 8px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc; }
  .out.terang { background: #fff; }
  .out.gelap { background: #0f172a; color: #e2e8f0; }
  .out .judul { font-size: 15px; font-weight: 800; margin: 0 0 6px; }
  .bar { height: 10px; border-radius: 9999px; background: #e2e8f0; overflow: hidden; margin-top: 8px; }
  .bar > i { display: block; height: 100%; background: #2563eb; transition: width .25s; }
  .warnx { margin-top: 8px; font-size: 12px; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; padding: 7px 9px; border-radius: 6px; display: none; }
  .code { margin-top: 8px; font-family: ui-monospace, monospace; font-size: 11.5px; background: #0f172a; color: #e2e8f0; padding: 8px 9px; border-radius: 6px; white-space: pre-wrap; word-break: break-word; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Simulasi kompilasi template Vue</h3>
<div class="wrap">
  <div class="card">
    <div class="lbl">State (ref di script setup)</div>
    <input type="text" id="judul" value="Belajar Vue">
    <input type="number" id="skor" value="72" style="margin-top:8px">
    <div class="lbl">Tema</div>
    <div class="chips" id="tema">
      <button class="chip on" data-t="gelap">gelap</button>
      <button class="chip" data-t="terang">terang</button>
    </div>
    <label class="switch"><input type="checkbox" id="vh"> Render judul dengan v-html</label>
  </div>
  <div class="card">
    <div class="lbl">DOM hasil render</div>
    <div class="out gelap" id="out">
      <p class="judul" id="judulOut">Belajar Vue</p>
      <div>Skor: <span id="skorTxt">72</span> — status <b id="status">belum lulus</b></div>
      <div class="bar"><i id="bar" style="width:72%"></i></div>
    </div>
    <div class="warnx" id="warnx">⚠️ Tag HTML ikut dieksekusi — inilah jalan masuk XSS yang dihindari <code>{{ }}</code>.</div>
    <div class="code" id="code"><h3 class="judul" data-tema="gelap">Belajar Vue</h3></div>
  </div>
</div>
<div class="foot" id="foot">Status: <b>0 dari 4 langkah</b> — ubah judul, ketik tag HTML di kolom judul, ubah skor ke 90, lalu nyalakan v-html.</div>
<script>
  var steps = {};
  var judul = document.getElementById('judul');
  var skor = document.getElementById('skor');
  var vh = document.getElementById('vh');

  function mark(n, next) {
    steps[n] = true;
    var total = Object.keys(steps).length;
    document.getElementById('foot').innerHTML =
      'Status: <b>' + total + ' dari 4 langkah</b> — ' + (total === 4 ? 'lengkap. Perhatikan baris terakhir pada panel kode.' : next);
  }

  function render() {
    var j = judul.value;
    var s = Math.max(0, Math.min(100, Number(skor.value) || 0));
    var tema = document.querySelector('#tema .chip.on').dataset.t;
    var out = document.getElementById('out');
    var jOut = document.getElementById('judulOut');

    out.className = 'out ' + tema;

    if (vh.checked) {
      jOut.innerHTML = j; // v-html: string diparse sebagai HTML
      document.getElementById('warnx').style.display = 'block';
    } else {
      jOut.textContent = j; // {{ }} dan v-text: teks polos
      document.getElementById('warnx').style.display = 'none';
    }

    document.getElementById('skorTxt').textContent = s;
    document.getElementById('status').textContent = s >= 75 ? 'lulus' : 'belum lulus';
    document.getElementById('bar').style.width = s + '%';
    document.getElementById('bar').style.background = s >= 75 ? '#16a34a' : '#2563eb';

    document.getElementById('code').textContent =
      '<h3 class="judul" data-tema="' + tema + '">\\u2026</h3>\\n' +
      'class  = "' + (s >= 75 ? 'lulus' : 'belum') + '"\\n' +
      'style  = "width: ' + s + '%"';
  }

  judul.addEventListener('input', function () { render(); mark('judul', 'coba ketik <b>halo</b> pada kolom yang sama.'); });
  skor.addEventListener('input', function () { render(); mark('skor', 'ubah skor ke 90 untuk melihat class & style berganti.'); });
  vh.addEventListener('change', function () { render(); mark('vhtml', 'selesai.'); });
  document.querySelectorAll('#tema .chip').forEach(function (c) {
    c.onclick = function () {
      document.querySelectorAll('#tema .chip').forEach(function (x) { x.className = 'chip'; });
      c.className = 'chip on';
      render();
      mark('tema', 'selesai.');
    };
  });

  render();
</script>
</body>
</html>`,
      hint: 'Ketik tag HTML pada kolom judul: saat v-html mati tag tampil sebagai teks, saat v-html menyala tag itu langsung dieksekusi oleh DOM.'
    },
    {
      type: 'tip',
      title: 'Jaga template tetap membosankan',
      text: '<p>Pertanda template yang sehat: ia bisa dibaca seperti kalimat biasa. Bila menemukan ekspresi bersarung tiga tingkat, kondisi dengan <code>&&</code> panjang, atau pemanggilan fungsi yang mengerjakan perhitungan — pindahkan ke <code>script setup</code> beri nama, lalu panggil namanya saja dari template.</p><p>Strategi praktisnya: tulis logika dulu di <code>script setup</code> (biasanya <code>computed()</code>), baru gunakan satu baris di <code><template></code>. Keuntungannya langsung terasa saat menulis unit test — fungsi bernama jauh lebih mudah diuji daripada ekspresi yang terkubur di markup.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan template yang sering membuat bingung',
      text: '<ul><li><b>Memakai <code>{{ }}</code> di dalam atribut</b> — <code>id="{{ id }}"</code> akan dirender sebagai teks literal di dalam atribut. Gunakan <code>:id="id"</code> untuk atribut dan <code>{{ }}</code> hanya untuk teks.</li><li><b>Menaruh pernyataan <code>if</code> atau deklarasi <code>let</code> di dalam <code>{{ }}</code></b> — kompilator menolaknya. Ekspresi hanya boleh menghasilkan nilai; pernyataan dipindahkan ke <code>script setup</code>.</li><li><b>Menyalahgunakan <code>v-html</code> demi kemudahan</b> — data dari pengguna atau API pihak ketiga harus dirender sebagai teks. Sekali tag jahat masuk, skripnya berjalan sebagai pengguna yang melihat halaman.</li><li><b>Lupa <code>.value</code> di dalam script</b> — <code>ref</code> hanya di-unwrap otomatis di template; di <code>script setup</code>, <code>count = count + 1</code> tanpa <code>.value</code> menimpa ref itu sendiri dan mematikan reaktivitasnya.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['SFC (Single File Component)', 'Berkas <code>.vue</code> yang memuat <code><template></code>, <code><script setup></code>, dan <code><style></code> dalam satu unit.'],
        ['<script setup>', 'Sintaks sugar untuk Composition API: seluruh deklarasi di top-level otomatis diekspor ke template, tanpa <code>return</code>.'],
        ['Text interpolation', 'Penyisipan nilai lewat <code>{{ }}</code> di node teks; hasilnya selalu di-escape menjadi teks polos.'],
        ['Ekspresi template', 'Potongan JavaScript satu ekspresi yang menghasilkan nilai; pernyataan dan efek samping tidak diizinkan.'],
        ['v-bind / :', 'Direktif pengikat atribut: nilai di kanan dihitung, lalu ditulis ke atribut DOM; <code>false</code> menghapus atribut.'],
        ['Class binding', 'Pengikatan <code>:class</code> berbentuk string, array, atau objek — digabungkan otomatis dengan class statis.'],
        ['Style binding', 'Pengikatan <code>:style</code> berbentuk objek/array dengan kunci CSS; nilainya diperbarui mengikuti state.'],
        ['v-text', 'Direktif yang mengganti seluruh isi elemen dengan teks polos lewat <code>textContent</code>; kini jarang dipakai.'],
        ['v-html', 'Direktif yang memasukkan string sebagai HTML mentah; hanya untuk konten tepercaya milik sendiri.'],
        ['XSS (Cross-Site Scripting)', 'Serangan menyisipkan skrip melalui input pengguna; dicegah dengan escape bawaan dan sanitasi sebelum <code>v-html</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat berkas <code>src/components/Badges.vue</code> berisi ketiga blok SFC, lalu tampilkan nama, peran, dan status dengan <code>{{ }}</code> serta satu <code>v-if</code>/<code>v-else</code>.</li><li>Tulis empat ekspresi template yang sah dan empat yang ditolak kompilator; jalankan keduanya di dev server dan catat pesan error yang muncul untuk yang ditolak.</li><li>Tambahkan <code>:class</code> dan <code>:style</code> pada satu elemen yang bergantung pada dua buah state, lalu buktikan bahwa mengubah state tidak mengubah satu pun baris manipulasi DOM.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan peran tiga blok SFC, menyebutkan batasan ekspresi <code>{{ }}</code>, membedakan <code>v-text</code> dengan <code>v-html</code>, dan menjelaskan dengan contoh konkret mengapa <code>v-html</code> berbahaya untuk data pengguna.</li></ol>'
    }
  ],
  recap: [
    '<b>SFC</b> menggabungkan markup (<code><template></code>), logika (<code><script setup></code>), dan gaya (<code><style scoped></code>) dalam satu berkas <code>.vue</code>.',
    '<code>{{ }}</code> hanya di node teks dan hanya menerima <b>ekspresi</b> — pernyataan, deklarasi, dan efek samping tidak diizinkan; sisanya dipindahkan ke <code>script setup</code>.',
    '<code>v-bind</code>/<code>:</code> mengikat atribut, <code>:class</code> menggabungkan class statis dengan kondisional, dan <code>:style</code> menerima objek atau array.',
    '<code>v-text</code> menulis teks polos, <code>v-html</code> memasukkan HTML mentah — yang terakhir hanya untuk konten tepercaya karena menjadi pintu masuk XSS.'
  ]
});
