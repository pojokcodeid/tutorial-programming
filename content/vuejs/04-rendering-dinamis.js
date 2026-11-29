/* ============================================================
   Pelajaran Vue.js — 04: Conditional & List Rendering
   (Roadmap Level 1 — bab Fundamental)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'rendering-dinamis',
  title: 'Conditional & List Rendering',
  chapter: 'Fundamental',
  duration: '14 menit',
  intro: [
    'Hampir setiap antarmuka nyata punya dua kebutuhan dasar: menampilkan sesuatu <i>hanya ketika syaratnya terpenuhi</i>, dan menampilkan daftar yang <i>isinya datang dari data</i>. Vue menyelesaikan keduanya langsung di template lewat <b>v-if/v-else-if/v-else</b> untuk percabangan dan <b>v-for</b> untuk perulangan — tanpa satu baris manipulasi DOM pun.',
    'Yang membuat kedua direktif ini menarik adalah <i>cara kerja di balik layar</i>. <code>v-if</code> benar-benar menambah dan menghapus elemen, sementara <code>v-show</code> hanya membalik properti CSS. Begitu pula <code>v-for</code>: Vue tidak merender ulang seluruh daftar setiap kali berubah, melainkan membandingkan (diffing) node lama dan baru dengan bantuan atribut <code>key</code> sebagai identitas tiap item.',
    'Pelajaran ini membaca ketiga hal tersebut dari sisi mekanisme dan konsekuensinya: kapan memilih <code>v-if</code> dibanding <code>v-show</code>, bagaimana bentuk <code>v-for</code> pada array, objek, angka, dan template, mengapa <code>key</code> wajib ada, serta apa yang salah ketika index dipakai sebagai key. Semuanya dipraktikkan lewat <b>Mini Project Dynamic Profile Page</b>.'
  ],
  objectives: [
    'Menuliskan rantai <code>v-if</code>/<code>v-else-if</code>/<code>v-else</code> beserta aturan urutan dan dukungan <code><template></code>',
    'Membandingkan <code>v-if</code> dengan <code>v-show</code> lewat tabel perbedaan lalu memilih salah satunya berdasarkan frekuensi perubahan',
    'Menerapkan <code>v-for</code> pada array, objek, angka, dan template lengkap dengan atribut <code>key</code> yang benar',
    'Menyusun Mini Project Dynamic Profile Page: data profil, daftar skill, status aktif, dan styling dinamis'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Kontrol alur tampilan: v-if, v-else-if, v-else</h3><p><b><code>v-if</code> bekerja secara kondisional di level DOM</b>: ketika kondisi bernilai false, elemen tersebut tidak pernah dibuat — atau, bila sudah ada, dihapus beserta seluruh anaknya. Karena itu instruksi <code>v-else-if</code> dan <code>v-else</code> harus berada tepat setelah cabang sebelumnya, dengan maksimal satu baris kosong di antaranya; kalau jaraknya terlalu jauh, Vue menganggapnya sebagai <code>v-if</code> baru.</p><table><thead><tr><th>Bentuk</th><th>Ditulis</th><th>Artinya</th></tr></thead><tbody><tr><td><b>Cabang pertama</b></td><td><code><p v-if="a"></code></td><td>Dirender hanya saat <code>a</code> truthy</td></tr><tr><td><b>Cabang tengah</b></td><td><code><p v-else-if="b"></code></td><td>Diuji hanya bila seluruh cabang sebelumnya false</td></tr><tr><td><b>Cabang terakhir</b></td><td><code><p v-else></code></td><td>Cadangan tanpa kondisi; wajib berurutan</td></tr><tr><td><b>Bungkus banyak node</b></td><td><code><template v-if="a"></code></td><td>Menggabungkan beberapa elemen dalam satu kondisi tanpa node tambahan</td></tr></tbody></table><p>Penting: <code>v-else</code> boleh berada di elemen berbeda asalkan bersaudara dengan <code>v-if</code>-nya. Struktur ini membuat logika percabangan tetap terlihat di template, bukan tersembunyi di dalam JavaScript yang menyulitkan pembaca saat template memanjang.</p>'
    },
    {
      type: 'example',
      title: 'Rantai v-if dan toggle v-show dalam satu komponen',
      lang: 'html',
      output: false,
      code: `<!-- src/components/StatusPanel.vue -->
<script setup>
import { ref } from 'vue';

const suhu = ref(31);
const modeHemat = ref(false);
</script>

<template>
  <!-- Satu cabang saja yang ada di DOM -->
  <p v-if="suhu > 40" class="panas">Suhu kritis — sistem dimatikan</p>
  <p v-else-if="suhu > 30" class="hangat">Cuaca panas, kipas dinyalakan</p>
  <p v-else-if="suhu > 20" class="sejuk">Suhu nyaman</p>
  <p v-else class="dingin">Dingin — pemanas dinyalakan</p>

  <!-- v-show: panel tetap ada di DOM, hanya display yang dibalik -->
  <section v-show="modeHemat" class="panel">
    Mode hemat energi aktif — kecerahan layar dikurangi 30%.
  </section>

  <button @click="suhu += 5">Suhu +5</button>
  <button @click="modeHemat = !modeHemat">Toggle mode hemat</button>
</template>`,
      explain: [
        'Empat cabang <code>v-if</code>/<code>v-else-if</code>/<code>v-else</code> menghasilkan tepat satu elemen di DOM; mengubah <code>suhu</code> membuat cabang lama dihapus dan cabang baru dibuat, bukan sekadar disembunyikan.',
        '<code>v-show</code> memakai gaya CSS sehingga panel sudah dirender sejak awal — membalik statusnya sangat murah dan tidak menyentuh struktur DOM.',
        'Pilih <code>v-if</code> untuk kondisi yang jarang berubah (izin, role, empty state), pilih <code>v-show</code> untuk yang sering dibuka-tutup (dropdown, tab, panel bantuan).'
      ]
    },
    {
      type: 'text',
      html: '<h3>v-if vs v-show: dua mekanisme, dua biaya</h3><p>Keduanya menghasilkan tampilan yang sama bagi pengguna; perbedaannya ada di <i>kapan elemen dibuat</i> dan <i>apa yang dikerjakan setiap kali kondisi berubah</i>. Tabel berikut adalah pegangan saat memilih:</p><table><thead><tr><th>Aspek</th><th><code>v-if</code></th><th><code>v-show</code></th></tr></thead><tbody><tr><td><b>Elemen saat kondisi false</b></td><td>Tidak ada di DOM (dihapus)</td><td>Tetap ada, <code>display: none</code></td></tr><tr><td><b>Biaya awal</b></td><td>Ringan bila kondisi awal false</td><td>Elemen selalu dirender sekali</td></tr><tr><td><b>Biaya perubahan</b></td><td>Mahal: hapus/buat subtree + jalankan lifecycle</td><td>Murah: balik satu properti CSS</td></tr><tr><td><b>Dukungan <code><template></code></b></td><td>Ya</td><td>Tidak — harus pada elemen nyata</td></tr><tr><td><b>Dukungan <code><Transition></code></b></td><td>Ya, dengan hook masuk/keluar</td><td>Terbatas karena elemen tidak pernah dilepas</td></tr><tr><td><b>Cocok untuk</b></td><td>Kondisi jarang berubah, hak akses, empty state</td><td>Sering ditoggle, filter, panel, tooltip</td></tr></tbody></table><p>Ukuran sederhananya: kalau pengguna hanya melihat elemen itu beberapa detik dalam satu sesi, pakai <code>v-show</code>; kalau elemen nyaris selalu tersembunyi, <code>v-if</code> menghemat pekerjaan render yang sia-sia.</p>'
    },
    {
      type: 'text',
      html: '<h3>v-for pada array, objek, angka, dan template</h3><p><code>v-for</code> merender satu blok berulang untuk setiap item. Signature-nya selalu berbentuk <code>item in sumber</code>, dengan turunan indeks di kiri tanda titik-koma. Sumbernya bisa empat bentuk sekaligus:</p><table><thead><tr><th>Sumber</th><th>Sintaks</th><th>Nilai yang diterima</th></tr></thead><tbody><tr><td><b>Array</b></td><td><code>v-for="(item, index) in list"</code></td><td>Elemen dan posisinya (0-based)</td></tr><tr><td><b>Objek</b></td><td><code>v-for="(nilai, kunci, i) in obj"</code></td><td>Nilai properti, nama kunci, dan urutan kunci</td></tr><tr><td><b>Angka / rentang</b></td><td><code>v-for="n in 10"</code></td><td>Bilangan 1 sampai 10 — berguna untuk star rating, stepper, pagination dummy</td></tr><tr><td><b>Banyak node</b></td><td><code><template v-for></code></td><td>Membungkus beberapa elemen dengan satu perulangan (wajib punya key sendiri)</td></tr></tbody></table><p>Dua catatan yang sering dilupakan: pada objek, urutan mengikuti kunci milik objek (bukan dijamin alfabetis), dan nilai <code>index</code> di sini hanya berlaku di dalam <code>v-for</code> — bukan identitas item.</p>'
    },
    {
      type: 'example',
      title: 'Empat bentuk v-for dalam satu template',
      lang: 'html',
      output: false,
      code: `<!-- src/components/ListShowcase.vue -->
<script setup>
import { ref } from 'vue';

const buah = ref(['Apel', 'Jeruk', 'Mangga']);
const orang = { nama: 'Dita', kota: 'Bandung', peran: 'Editor' };
const aktif = ref(true);
</script>

<template>
  <!-- 1. Array: (item, index) -->
  <li v-for="(b, i) in buah" :key="b">{{ i + 1 }}. {{ b }}</li>

  <!-- 2. Objek: (nilai, kunci, index) -->
  <span v-for="(nilai, kunci, i) in orang" :key="kunci">
    {{ i }} · {{ kunci }}: {{ nilai }}
  </span>

  <!-- 3. Angka: n berjalan dari 1 sampai 10 -->
  <span v-for="n in 10" :key="'bintang' + n">★</span>

  <!-- 4. template: satu perulangan untuk banyak node -->
  <template v-for="(b, i) in buah" :key="'grup' + i">
    <dt>{{ b }}</dt>
    <dd v-if="aktif">stok tersedia</dd>
  </template>
</template>`,
      explain: [
        'Array memakai dua alias, objek memakai tiga — urutan parameter mengikuti signature resmi Vue, bukan kebutuhan kita.',
        '<code>v-for="n in 10"</code> menghasilkan 1 sampai 10 sehingga bintang rating bisa dibuat tanpa menyimpan array angka di script.',
        '<code><template></code> hanya membungkus; hasil akhir di DOM tetap berupa <code><dt></code> dan <code><dd></code> tanpa elemen perantara.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Atribut key: identitas stabil di balik diffing</h3><p>Saat data berubah, Vue tidak merender ulang seluruh daftar. Ia melakukan <b>diffing</b>: membandingkan daftar node lama dengan yang baru, lalu hanya menyentuh bagian yang berbeda. Agar bisa mencocokkan item lama dengan item baru, Vue butuh <b>identitas yang tidak berpindah</b> — itulah tugas <code>:key</code>. Tanpa key, Vue memakai <i>posisi</i> sebagai identitas.</p><table><thead><tr><th>Situasi</th><th>Key = index</th><th>Key = id</th></tr></thead><tbody><tr><td><b>Hapus item pertama</b></td><td>Semua key bergeser; node dianggap sama, isinya yang diganti</td><td>Node yang dihapus benar-benar hilang, sisanya tetap</td></tr><tr><td><b>Elemen berstate lokal</b> (fokus, input, video)</b></td><td>State tertinggal di posisi lama</td><td>State ikut pindah bersama itemnya</td></tr><tr><td><b>Urutkan ulang daftar</b></td><td>Sulit dilacak, animasi <code><TransitionGroup></code> rusak</td><td>Perpindahan terdeteksi per item</td></tr><tr><td><b>Tambah di tengah</b></td><td>Semua key setelah titik insert dianggap baru</td><td>Hanya item baru yang dimasukkan</td></tr></tbody></table><p>Kesimpulan praktis: <b>key harus stabil, unik, dan berasal dari data</b> — <code>item.id</code>, slug, atau <code>uuid</code>. Pakai index hanya bila daftar bersifat statis sekali tulis dan tidak pernah diurutkan ulang.</p>'
    },
    {
      type: 'example',
      title: 'key dengan id vs key dengan index: beda nyata saat item dihapus',
      lang: 'html',
      output: false,
      code: `<!-- src/components/TodoKeyDemo.vue -->
<script setup>
import { ref } from 'vue';

const todos = ref([
  { id: 1, teks: 'Belajar v-for', selesai: false },
  { id: 2, teks: 'Pahami makna key', selesai: true },
  { id: 3, teks: 'Hapus yang pertama', selesai: false }
]);

function hapusPertama() {
  todos.value.shift(); // identitas berpindah, posisi tetap
}
</script>

<template>
  <!-- BENAR: identitas item melekat pada node-nya -->
  <label v-for="t in todos" :key="t.id">
    <input type="checkbox" v-model="t.selesai"> {{ t.teks }}
  </label>

  <!-- KURANG TEPAT: posisi dipakai sebagai identitas -->
  <label v-for="(t, i) in todos" :key="i">
    <input type="checkbox" v-model="t.selesai"> {{ t.teks }}
  </label>

  <button @click="hapusPertama">Hapus item pertama</button>
</template>`,
      explain: [
        'Dengan <code>:key="t.id"</code>, menghapus item pertama membuat Vue melepas node milik id 1 dan membiarkan dua node lain utuh.',
        'Dengan <code>:key="i"</code>, node di posisi 0 dianggap item yang sama sehingga hanya isinya yang diganti — fokus, scroll, atau nilai input yang tidak dibinding ikut tertinggal.',
        'Masalah index sebagai key semakin terasa pada animasi list dan elemen berstate; karenanya id selalu menjadi pilihan pertama.'
      ]
    },
    {
      type: 'example',
      title: 'Mini Project: Dynamic Profile Page',
      lang: 'html',
      output: false,
      code: `<!-- src/App.vue — Mini Project: Dynamic Profile Page -->
<script setup>
import { ref, computed } from 'vue';

const profil = ref({
  nama: 'Alya Pradana',
  peran: 'Frontend Developer',
  kota: 'Yogyakarta',
  bio: 'Sedang mendalami Vue 3 dan desain sistem.'
});

const statusAktif = ref(true);

const skills = ref([
  { id: 1, nama: 'Vue 3', tingkat: 'Mahir' },
  { id: 2, nama: 'TypeScript', tingkat: 'Menengah' },
  { id: 3, nama: 'Tailwind CSS', tingkat: 'Mahir' },
  { id: 4, nama: 'Vitest', tingkat: 'Pemula' }
]);

// Nilai turunan: skill berlabel Mahir
const unggulan = computed(() =>
  skills.value.filter((s) => s.tingkat === 'Mahir')
);

function tambahSkill() {
  skills.value.push({
    id: Date.now(),
    nama: 'Skill baru',
    tingkat: 'Pemula'
  });
}

function ubahTingkat(id) {
  const urut = ['Pemula', 'Menengah', 'Mahir'];
  const s = skills.value.find((x) => x.id === id);
  s.tingkat = urut[(urut.indexOf(s.tingkat) + 1) % urut.length];
}
</script>

<template>
  <article
    class="kartu"
    :class="{ aktif: statusAktif, diam: !statusAktif }"
    :style="{ opacity: statusAktif ? 1 : 0.65 }"
  >
    <header>
      <h2>{{ profil.nama }}</h2>
      <span v-if="statusAktif" class="badge on">Online</span>
      <span v-else class="badge off">Offline</span>
    </header>

    <p>{{ profil.peran }} · {{ profil.kota }}</p>
    <p v-show="profil.bio">{{ profil.bio }}</p>

    <ul>
      <li
        v-for="s in skills"
        :key="s.id"
        :class="'level-' + s.tingkat.toLowerCase()"
        @click="ubahTingkat(s.id)"
      >
        {{ s.nama }} — {{ s.tingkat }}
      </li>
    </ul>

    <p v-if="!skills.length">Belum ada skill. Tambahkan satu.</p>
    <p v-else-if="!unggulan.length">Belum ada skill berlevel Mahir.</p>

    <footer>
      <span>Skill unggulan: {{ unggulan.length }} dari {{ skills.length }}</span>
      <button @click="statusAktif = !statusAktif">Ubah status</button>
      <button @click="tambahSkill">Tambah skill</button>
    </footer>
  </article>
</template>`,
      explain: [
        'Data profil, status, dan daftar skill disimpan sebagai state reaktif; seluruh tampilan — badge, kelas kartu, opasitas, dan hitungan unggulan — diturunkan dari data itu lewat <code>v-if</code>, <code>:class</code>, <code>:style</code>, dan <code>computed</code>.',
        'Daftar skill memakai <code>:key="s.id"</code>, sehingga menambah atau mengubah satu skill tidak merusak state baris lain; <code>v-if="!skills.length"</code> menyediakan empty state yang benar-benar hilang dari DOM.',
        'Klik pada satu baris skill mengubah tingkatnya — kelas CSS <code>level-mahir</code>, <code>level-menengah</code>, dan <code>level-pemula</code> ikut berganti karena binding kelas membaca data yang sama.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: v-if vs v-show dan key pada daftar skill',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .cols { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin: 8px 0 4px; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; color: #fff; }
  .b-if { background: #2563eb; }
  .b-show { background: #8b5cf6; }
  .b-key { background: #0f172a; }
  .box { border: 1px dashed #cbd5e1; border-radius: 6px; padding: 8px; font-size: 12.5px; background: #f8fafc; min-height: 34px; }
  .gone { color: #94a3b8; font-style: italic; }
  button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  button:hover { border-color: #2563eb; }
  .primary { background: #2563eb; border-color: #2563eb; color: #fff; }
  .danger { background: #fff; border-color: #fecaca; color: #dc2626; }
  .pill { display: inline-block; padding: 3px 9px; border-radius: 9999px; font-size: 11.5px; font-weight: 700; background: #f1f5f9; border: 1px solid #e2e8f0; color: #334155; }
  .ok { background: #f0fdf4; color: #15803d; border-color: #bbf7d0; }
  .bad { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
  .row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
  .skill { display: flex; align-items: center; justify-content: space-between; gap: 8px; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 8px; margin-bottom: 6px; font-size: 12.5px; }
  .skill span { color: #64748b; font-size: 11.5px; }
  .switch { display: flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 700; color: #334155; margin-top: 8px; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Conditional & List Rendering — simulasi DOM Vue</h3>
<div class="cols">
  <div class="card">
    <span class="badge b-if">v-if</span>
    <div class="lbl">Isi elemen</div>
    <div class="box" id="ifBox">Status aktif — elemen dibuat Vue</div>
    <div class="lbl">Kondisi: <b id="ifCond">true</b></div>
    <div class="row"><button class="primary" id="toggleIf">Toggle kondisi</button></div>
    <div class="lbl">Status elemen</div>
    <span class="pill ok" id="ifDom">ada di DOM</span>
  </div>
  <div class="card">
    <span class="badge b-show">v-show</span>
    <div class="lbl">Isi elemen</div>
    <div class="box" id="showBox">Panel hemat — selalu dirender</div>
    <div class="lbl">Kondisi: <b id="showCond">true</b></div>
    <div class="row"><button class="primary" id="toggleShow">Toggle kondisi</button></div>
    <div class="lbl">Status elemen</div>
    <span class="pill ok" id="showDom">ada di DOM, display: none</span>
  </div>
</div>
<div class="card" style="margin-top:10px">
  <span class="badge b-key">v-for + key</span>
  <div class="lbl">Daftar skill (kotak = sudah dipelajari)</div>
  <div id="skills"></div>
  <label class="switch"><input type="checkbox" id="useIndex"> Pakai index sebagai key (anti-pola)</label>
  <div class="row" style="margin-top:8px">
    <button id="addSkill">Tambah skill</button>
    <button class="danger" id="removeFirst">Hapus skill pertama</button>
    <button id="resetSkill">Reset</button>
  </div>
</div>
<div class="foot" id="foot">Mulai dari kedua kartu atas: toggle kondisi lalu bandingkan status DOM-nya.</div>
<script>
  var ifOn = true;
  var showOn = true;
  var useIndex = false;
  var seq = 4;
  var items = [{ id: 1, nama: 'Vue 3' }, { id: 2, nama: 'TypeScript' }, { id: 3, nama: 'Vitest' }];
  // state per item (id) vs state per posisi (index) — inilah bedanya key
  var flagById = { 1: true, 2: false, 3: true };
  var flagByPos = [true, false, true];
  var seen = {};

  function mark(kunci) {
    seen[kunci] = true;
    var n = 0;
    for (var k in seen) { if (seen[k]) n++; }
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari 3 langkah</b> — toggle v-if, toggle v-show, lalu hapus skill pertama dengan index sebagai key.';
  }

  function renderIf() {
    var box = document.getElementById('ifBox');
    var dom = document.getElementById('ifDom');
    document.getElementById('ifCond').textContent = String(ifOn);
    if (ifOn) {
      box.className = 'box';
      box.textContent = 'Status aktif — elemen dibuat Vue';
      dom.textContent = 'ada di DOM';
      dom.className = 'pill ok';
    } else {
      box.className = 'box gone';
      box.textContent = '(node dihapus dari DOM)';
      dom.textContent = 'TIDAK ada di DOM';
      dom.className = 'pill bad';
    }
  }

  function renderShow() {
    var box = document.getElementById('showBox');
    var dom = document.getElementById('showDom');
    document.getElementById('showCond').textContent = String(showOn);
    box.className = 'box' + (showOn ? '' : ' gone');
    box.style.display = showOn ? '' : 'none';
    box.textContent = showOn ? 'Panel hemat — selalu dirender' : '(tersembunyi via display: none)';
    dom.textContent = 'ada di DOM' + (showOn ? '' : ', display: none');
    dom.className = 'pill ok';
  }

  function renderSkills() {
    var html = '';
    items.forEach(function (it, i) {
      var checked = useIndex ? flagByPos[i] : flagById[it.id];
      var via = useIndex ? 'posisi ' + i : 'id ' + it.id;
      html += '<div class="skill"><label><input type="checkbox" data-id="' + it.id +
        '" data-i="' + i + '"' + (checked ? ' checked' : '') + '> ' + it.nama +
        '</label><span>key: ' + via + '</span></div>';
    });
    document.getElementById('skills').innerHTML = html;
    document.querySelectorAll('#skills input').forEach(function (cb) {
      cb.onchange = function () {
        var id = parseInt(cb.dataset.id, 10);
        var i = parseInt(cb.dataset.i, 10);
        if (useIndex) { flagByPos[i] = cb.checked; }
        else { flagById[id] = cb.checked; }
      };
    });
  }

  document.getElementById('toggleIf').onclick = function () {
    ifOn = !ifOn; renderIf(); mark('v-if');
  };
  document.getElementById('toggleShow').onclick = function () {
    showOn = !showOn; renderShow(); mark('v-show');
  };
  document.getElementById('useIndex').onchange = function () {
    useIndex = this.checked;
    if (useIndex) { flagByPos = items.map(function (it) { return !!flagById[it.id]; }); }
    else { items.forEach(function (it, i) { flagById[it.id] = flagByPos[i]; }); }
    renderSkills();
  };
  document.getElementById('addSkill').onclick = function () {
    seq += 1;
    items.push({ id: seq, nama: 'Skill ' + seq });
    flagById[seq] = false;
    flagByPos.push(false);
    renderSkills();
  };
  document.getElementById('removeFirst').onclick = function () {
    var first = items.shift();
    delete flagById[first.id];
    if (useIndex) { mark('index'); }
    // mode id: flag ikut item; mode index: flag tetap di posisi lama
    renderSkills();
  };
  document.getElementById('resetSkill').onclick = function () {
    items = [{ id: 1, nama: 'Vue 3' }, { id: 2, nama: 'TypeScript' }, { id: 3, nama: 'Vitest' }];
    flagById = { 1: true, 2: false, 3: true };
    flagByPos = [true, false, true];
    useIndex = false;
    document.getElementById('useIndex').checked = false;
    renderSkills();
  };

  renderIf();
  renderShow();
  renderSkills();
</script>
</body>
</html>`,
      hint: 'Bandingkan kartu v-if dan v-show saat kondisinya false, lalu centang beberapa skill dan hapus skill pertama dengan mode index sebagai key — centangannya ikut bergeser ke baris lain.'
    },
    {
      type: 'tip',
      title: 'Urutan berpikir saat menulis tampilan dinamis',
      text: '<ol><li><b>Apakah elemennya jarang muncul?</b> Pakai <code>v-if</code> — termasuk empty state dan blok berhak-akses; sisanya <code>v-show</code>.</li><li><b>Apakah datanya berupa daftar?</b> Pakai <code>v-for</code> dengan <code>:key</code> berupa id yang stabil, bukan index.</li><li><b>Apakah ada nilai turunan daftar?</b> Hitung dengan <code>computed</code>, jangan menyaring array di dalam template.</li></ol><p>Tulis dulu bentuk datanya (array? objek? angka?), baru tentukan direktifnya — arah ini jauh lebih jarang keliru dibanding kebalikannya.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan rendering dinamis yang paling sering muncul',
      text: '<ul><li><b><code>v-if</code> bersama <code>v-for</code> pada elemen yang sama.</b> Vue 3 mengevaluasi <code>v-if</code> lebih dulu sehingga <code>item</code> belum tersedia di dalam kondisinya. Pisahkan: bungkus dengan <code><template v-for></code>, lalu taruh <code>v-if</code> di dalamnya.</li><li><b>Index sebagai key pada daftar yang bisa diurutkan atau diedit.</b> Gejalanya: fokus pindah sendiri, centang tertinggal, animasi list kacau. Pakai id.</li><li><b><code>v-show</code> dipakai untuk cabang yang saling menggantikan.</b> Empat panel yang selalu ada di DOM hanya untuk satu yang tampil membuang render percuma — pakai <code>v-else-if</code>.</li><li><b><code>v-else</code> yang kejauhan dari <code>v-if</code>-nya.</b> Komentar satu-dua baris masih diperbolehkan, tetapi elemen lain di antaranya membuat cabang terakhir gagal terhubung dan Vue melempar peringatan.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Conditional rendering', 'Pola menampilkan elemen hanya ketika kondisi tertentu terpenuhi; di Vue diwakili <code>v-if</code>, <code>v-else-if</code>, dan <code>v-else</code>.'],
        ['<code>v-if</code>', 'Direktif yang membuat atau menghapus elemen dari DOM mengikuti nilai kondisinya.'],
        ['<code>v-else-if</code>/<code>v-else</code>', 'Cabang lanjutan dan cadangan yang harus langsung mengikuti <code>v-if</code> sebagai saudara.'],
        ['<code>v-show</code>', 'Direktif yang selalu merender elemen lalu membalik <code>display: none</code> sesuai kondisi.'],
        ['List rendering', 'Pola merender satu blok template untuk setiap item sebuah koleksi memakai <code>v-for</code>.'],
        ['<code>v-for</code>', 'Direktif perulangan dengan sumber array, objek, angka, atau <code><template></code>.'],
        ['<code>key</code>', 'Atribut identitas stabil per item yang dipakai Vue mencocokkan node lama dengan node baru saat diffing.'],
        ['Diffing', 'Proses membandingkan tree DOM lama dan baru untuk menentukan perubahan minimum yang perlu diterapkan.'],
        ['Virtual DOM', 'Representasi DOM dalam bentuk objek JavaScript yang dibandingkan Vue sebelum menyentuh DOM sungguhan.'],
        ['Empty state', 'Tampilan saat daftar kosong, biasanya ditulis dengan <code>v-if="!list.length"</code> agar benar-benar hilang dari DOM.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat komponen daftar menu restoran: tampilkan empat kategori dengan <code>v-if</code>/<code>v-else-if</code> berdasarkan waktu buka (pagi, siang, sore, malam), lalu buktikan lewat Vue Devtools bahwa hanya satu elemen yang ada di DOM.</li><li>Tulis ulang daftar tersebut memakai <code>v-show</code>, bandingkan jumlah node di panel Elements, dan jelaskan kapan versi <code>v-if</code> lebih hemat.</li><li>Buat daftar produk dengan array objek (id, nama, harga), lalu ubah-urutkan dan hapus item-nya: perhatikan perbedaan perilaku ketika <code>:key</code> memakai <code>item.id</code> dibanding index.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan perbedaan <code>v-if</code> dan <code>v-show</code> beserta tabel perbandingannya, menulis <code>v-for</code> untuk array, objek, dan angka, serta memilih key yang tepat untuk daftar dinamis.</li></ol>'
    }
  ],
  recap: [
    '<b>v-if/v-else-if/v-else</b> menghasilkan tepat satu cabang di DOM, sedangkan <b>v-show</b> hanya membalik CSS — pilih berdasarkan frekuensi perubahan, bukan kenyamanan menulis.',
    '<b>v-for</b> mendukung array <code>(item, index)</code>, objek <code>(nilai, kunci, index)</code>, angka <code>n in 10</code>, dan pembungkus <code><template></code>.',
    '<b>Atribut key</b> adalah identitas stabil yang dipakai diffing Vue; tanpanya posisi menjadi identitas dan state lokal bisa tertinggal di baris yang salah.',
    'Mini Project <b>Dynamic Profile Page</b> menggabungkan semuanya: <code>v-if</code> untuk badge status, <code>v-for</code> untuk daftar skill, serta <code>:class</code> dan <code>:style</code> untuk styling dinamis.'
  ]
});
