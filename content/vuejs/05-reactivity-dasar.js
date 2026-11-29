/* ============================================================
   Pelajaran Vue.js — 05: Reactivity: ref() dan reactive()
   (Roadmap Level 2 — bab Reactivity & Interaksi)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'reactivity-dasar',
  title: 'Reactivity: ref() dan reactive()',
  chapter: 'Reactivity & Interaksi',
  duration: '15 menit',
  intro: [
    'Pelajaran sebelumnya menunjukkan bahwa satu perubahan data mampu memperbarui banyak bagian tampilan sekaligus. Pertanyaan berikutnya jelas: <b>bagaimana Vue tahu bahwa data itu berubah?</b> Jawabannya adalah sistem reaktivitas — Vue membungkus state dengan objek khusus yang mencatat siapa saja yang membacanya (dependensi), lalu menjalankan ulang mereka begitu nilai itu ditulis.',
    'Vue 3 menyediakan dua API utama untuk membuat state reaktif. <b><code>ref()</code></b> membungkus satu nilai di dalam container dan mengharuskan akses lewat <code>.value</code> di script — dengan kompensasi: container itu tidak pernah diganti sehingga dia bisa memegang nilai apa pun, dari angka sampai array. <b><code>reactive()</code></b> membungkus seluruh objek dengan <code>Proxy</code>, sehingga setiap properti di dalamnya, termasuk yang bersarang, terlacak otomatis tanpa <code>.value</code>.',
    'Pelajaran ini membedah keduanya dari sisi mekanisme: dependency tracking, auto-unwrapping di template, tabel perbandingan <code>ref</code> versus <code>reactive</code>, data bersarang di balik Proxy, kontras antara <b>memutasi</b> dan <b>mengganti referensi</b>, kriteria memilih salah satunya, serta pengantar <code>shallowRef</code> dan <code>markRaw</code> untuk data besar yang tidak perlu dilacak sampai ke dalam.'
  ],
  objectives: [
    'Menjelaskan konsep reaktivitas dan dependency tracking beserta urutan peristiwa ketika sebuah state berubah',
    'Menggunakan <code>ref()</code> beserta <code>.value</code> di script dan memanfaatkan auto-unwrapping di template',
    'Menerapkan <code>reactive()</code> pada data bersarang lalu membedakannya dari <code>ref()</code> lewat tabel perbandingan',
    'Memilih strategi pembaruan yang tepat — memutasi atau mengganti referensi — serta menilai kapan <code>shallowRef</code>/<code>markRaw</code> diperlukan'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Bagaimana reaktivitas bekerja: dependency tracking</h3><p><b>Reaktivitas adalah hubungan dua arah antara data dan kode yang membacanya.</b> Vue tidak mengubah data diam-diam; ia mencatat <i>siapa yang sedang membaca</i> selama sebuah fungsi berjalan, lalu menjalankan fungsi itu lagi ketika data yang dibacanya berubah. Pencatatan ini disebut <b>dependency tracking</b>, dan di Vue 3 dijalankan oleh <code>Proxy</code>.</p><p>Alurnya selalu berurutan seperti ini:</p><table><thead><tr><th>Langkah</th><th>Yang terjadi</th><th>Contoh</th></tr></thead><tbody><tr><td><b>1. Render</b></td><td>Template diubah menjadi fungsi render biasa</td><td>fungsi yang membaca <code>count</code></td></tr><tr><td><b>2. Baca</b></td><td>Saat membaca <code>count</code>, Proxy mencatat efek ini sebagai dependensi</td><td>get pada <code>count</code></td></tr><tr><td><b>3. Simpan</b></td><td>Daftar dependensi disimpan di dalam nilai reaktifnya</td><td>dep list pada ref tersebut</td></tr><tr><td><b>4. Tulis</b></td><td>Saat <code>count.value = 5</code>, trigger menyalakan seluruh efek terdaftar</td><td>set pada <code>count</code></td></tr><tr><td><b>5. Patch</b></td><td>Vue membandingkan hasil render baru dengan DOM lama lalu menyentuh yang berbeda saja</td><td>diffing + patch</td></tr></tbody></table><p>Konsekuensi penting: <b>hanya state yang dibungkus API reaktif yang bisa melacak dependensi</b>. Variabel biasa seperti <code>let saldo = 1000</code> dibaca oleh render, tetapi tidak ada yang mencatat pembacaannya, sehingga perubahannya tidak memicu apa pun.</p>'
    },
    {
      type: 'example',
      title: 'ref(): satu container, .value di script, tanpa .value di template',
      lang: 'html',
      output: false,
      code: `<!-- src/components/Counter.vue -->
<script setup>
import { ref } from 'vue';

// ref membungkus nilai: objek { value: 0 } + pemantau internal
const count = ref(0);
const nama = ref('Dita');
const daftar = ref(['Vue', 'Vite']);

function tambah() {
  count.value++;        // .value WAJIB saat membaca/menulis di script
}

function gantiNama() {
  nama.value = nama.value.trim() + '!';   // tulis lewat .value
}
</script>

<template>
  <!-- Auto-unwrapping: di template, ref dibuka otomatis -->
  <p>Halo {{ nama }}</p>
  <p>Nilai: {{ count }}</p>
  <p>Item pertama: {{ daftar[0] }}</p>
  <button @click="tambah">Tambah</button>
  <button @click="gantiNama">Ubah nama</button>
</template>`,
      explain: [
        'Di script, <code>count</code> adalah objek ref sehingga membaca <code>count</code> mentah menghasilkan objeknya, bukan angkanya — selalu pakai <code>count.value</code>.',
        'Di template, Vue mengompilasi <code>{{ count }}</code> menjadi <code>count.value</code> secara otomatis; inilah yang dimaksud <i>auto-unwrapping</i> sehingga kode tampilan terlihat bersih.',
        'Membongkar ref dengan <code>const { value } = count</code> sama sekali kehilangan reaktivitas: yang tersisa hanya angka biasa yang tidak pernah dipantau.'
      ]
    },
    {
      type: 'text',
      html: '<h3>reactive(): objek yang dibungkus Proxy</h3><p><b><code>reactive()</code> mengembalikan Proxy dari objek aslinya</b> dan melacak seluruh propertinya, termasuk yang bersarang berapa pun dalamnya. Tidak ada <code>.value</code> — cukup baca dan tulis langsung seperti objek biasa. Contoh <code>reactive({ alamat: { kota } })</code> membuat <code>state.alamat.kota = "Bandung"</code> langsung terdeteksi tanpa opsi <code>deep</code>.</p><p>Tiga sifat yang perlu diingat: (1) objek dan array boleh dimutasi langsung, (2) objek yang dikembalikan <b>adalah</b> objek yang sama dengan <code>===</code>, dan (3) sifat ini berlaku pada objek, array, <code>Map</code>, dan <code>Set</code> — tetapi <b>bukan</b> pada primitif seperti angka atau string.</p>'
    },
    {
      type: 'example',
      title: 'reactive() pada data bersarang: Proxy bekerja sampai ke dasar',
      lang: 'javascript',
      output: false,
      code: `import { reactive } from 'vue';

const dataMentah = {
  nama: 'Budi Santoso',
  peran: 'QA Engineer',
  alamat: { kota: 'Bandung', kode: '40111' },   // bersarang
  hobi: ['menggambar', 'bersepeda'],             // array anak
  aktif: true
};

const profil = reactive(dataMentah);

// 1. Mutasi bersarang terdeteksi tanpa deep: true
profil.alamat.kota = 'Jakarta';

// 2. Objek yang direturn adalah objek asli, bukan salinan
console.log(profil === dataMentah);   // true
console.log(profil.alamat.kota);      // "Jakarta"

// 3. Menambah kunci baru di Vue 3 juga terdeteksi (Proxy, bukan defineProperty)
profil.email = 'budi@mail.test';

// 4. Array anak: push memicu pembaruan daftar
profil.hobi.push('fotografi');

// 5. Yang TIDAK bisa: mengganti seluruh root-nya
// profil = { ... }  →  salah, root reactive tidak boleh diganti referensi`,
      explain: [
        'Setiap akses seperti <code>profil.alamat</code> melewati Proxy sehingga pembacaan terekam sebagai dependensi; karena itu mutasi paling dalam sekalipun tetap terdeteksi.',
        'Objek yang diterima <code>reactive()</code> identik dengan objek masukan, sehingga menyimpannya ke variabel lain tetap merujuk data reaktif yang sama.',
        'Baris terakhir menunjukkan batas utamanya: <code>reactive</code> hanya bisa dimutasi, tidak bisa diganti seluruh root-nya — berbeda dengan <code>ref</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>ref vs reactive: tabel perbandingan</h3><p>Keduanya menghasilkan data reaktif yang sama-sama melacak dependensi; yang membedakan adalah bentuk nilai awal, cara akses, dan batas penggunaannya.</p><table><thead><tr><th>Aspek</th><th><code>ref()</code></th><th><code>reactive()</code></th></tr></thead><tbody><tr><td><b>Nilai diterima</b></td><td>Nilai apa pun: angka, string, objek, array</td><td>Hanya objek, array, <code>Map</code>, <code>Set</code></td></tr><tr><td><b>Cara akses di script</b></td><td><code>x.value</code></td><td><code>x.prop</code> langsung</td></tr><tr><td><b>Di template</b></td><td>Di-auto-unwrap, tanpa <code>.value</code></td><td>Sama seperti objek biasa</td></tr><tr><td><b>Ganti seluruh isi</b></td><td><code>x.value = baru</code> — selalu bisa</td><td>Root tidak boleh diganti; properti anak boleh</td></tr><tr><td><b>Dekonstruksi</b></td><td><code>const { value } = x</code> → reaktivitas hilang</td><td><code>const { p } = x</code> → nilai primitif hilang pantauannya</td></tr><tr><td><b>Keunggulan</b></td><td>Seragam, mudah dipindah ke composable, aman untuk primitif</td><td>Kode lebih ringkas, tidak perlu <code>.value</code></td></tr><tr><td><b>Kelemahan</b></td><td>Rawan lupa <code>.value</code> di script</td><td>Terbatas pada objek; destructuring berbahaya</td></tr></tbody></table><p><b>Kapan memilih ref?</b> Untuk hampir semua kasus: satu ref bisa memegang primitif maupun objek, mudah diekspor dari composable, dan lolos dari jebakan destrukturisasi. Pakai <code>reactive</code> bila state memang berupa satu objek form/bentuk yang utuh dan kamu nyaman mengaksesnya langsung — lalu bungkus ke <code>ref</code> bila kelak harus diganti seluruhnya.</p>'
    },
    {
      type: 'text',
      html: '<h3>Memutasi vs mengganti referensi</h3><p>Ini sumber bug nomor satu pada reaktivitas dasar. <b>Memutasi</b> mengubah isi objek yang sama (<code>push</code>, <code>splice</code>, <code>nama =</code>), sedangkan <b>mengganti referensi</b> menempelkan objek baru ke tempat yang sama (<code>items = []</code>). Vue hanya bisa mendeteksi perubahan yang melewati pemantau — sehingga keduanya punya konsekuensi berbeda per API.</p><table><thead><tr><th>Aksi</th><th>Pada <code>ref</code></th><th>Pada <code>reactive</code></th></tr></thead><tbody><tr><td><code>items.push(...)</code></td><td>Terdeteksi lewat <code>.value</code></td><td>Terdeteksi</td></tr><tr><td><code>items.value = []</code></td><td>Terdeteksi — wrapper-nya tetap</td><td>Tidak berlaku (tidak ada <code>.value</code>)</td></tr><tr><td><code>state.items = []</code></td><td>—</td><td>Terdeteksi (properti anak diganti)</td></tr><tr><td><code>state = { ... }</code></td><td>—</td><td><b>Tidak terdeteksi</b>: variabel biasa, proxy lama tetap dipakai template</td></tr><tr><td><code>const { count } = state</code></td><td><code>count++</code> tidak memicu render</td><td><code>count++</code> tidak memicu render</td></tr></tbody></table><p>Aturan singkatnya: <b>kalau data disimpan di <code>ref</code>, ganti isi dengan <code>.value = ...</code> atau mutasi dengan <code>.value.push(...)</code> — keduanya aman.</b> Bila memakai <code>reactive</code>, jangan pernah mengganti root-nya; ganti properti anaknya saja. Pada kasus daftar panjang, <code>items.value = items.value.filter(...)</code> justru lebih murah daripada menghapus satu per satu karena Vue hanya membandingkan array baru dengan lama.</p>'
    },
    {
      type: 'example',
      title: 'Memutasi, mengganti referensi, dan destrukturisasi yang kehilangan reaktivitas',
      lang: 'javascript',
      output: false,
      code: `import { ref, reactive } from 'vue';

// --- ref: kedua cara aman ---
const items = ref(['apel', 'mangga']);
items.value.push('jeruk');     // mutasi lewat .value  → terdeteksi
items.value = ['nanas'];       // ganti lewat .value   → terdeteksi
// items = ['nanas']           → SALAH: variabel lokalnya yang diganti

// --- reactive: mutasi aman, ganti root tidak ---
const state = reactive({ keranjang: ['roti'], total: 0 });
state.keranjang.push('susu');  // mutasi anak    → terdeteksi
state.keranjang = ['nasi'];    // ganti anak      → terdeteksi
state = { keranjang: [], total: 0 }; // root diganti → TIDAK memicu render

// --- destrukturisasi: reaktivitas ikut terkubur ---
const user = reactive({ nama: 'Rina', umur: 27 });
const { nama } = user;         // "Rina" — string biasa, bukan ref
nama = 'Rina Wijaya';          // tidak memicu apa pun
// Solusi: toRefs(user) bila ingin tetap reaktif setelah didekonstruksi`,
      explain: [
        'Pada <code>ref</code>, wrapper-nya tidak pernah diganti sehingga menulis <code>.value = ...</code> selalu memicu trigger — inilah alasan <code>items.value = [...]</code> dianggap aman.',
        'Pada <code>reactive</code>, mengganti root memutus hubungan dengan template karena variabelnya sendiri bukan objek reaktif; yang tertinggal tetap proxy lama.',
        'Dekonstruksi mengambil nilai mentah, bukan ref — bila memang perlu, gunakan <code>toRefs()</code> agar tiap kunci tetap berupa <code>ref</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Pengantar performa: shallowRef dan markRaw untuk data besar',
      lang: 'javascript',
      output: false,
      code: `import { ref, shallowRef, markRaw, triggerRef, reactive } from 'vue';

// Data besar: 10.000 baris yang hanya di-render ulang secara penuh
const rows = shallowRef([]);          // hanya referensi top-level yang dilacak

rows.value = await ambilData();       // ganti referensi → terdeteksi
rows.value.push(satuBaris);           // mutasi dalam    → TIDAK terdeteksi
rows.value[0].nama = 'Baru';          // mutasi dalam    → TIDAK terdeteksi
triggerRef(rows);                    // paksa notifikasi setelah mutasi

// Objek berat yang tidak pernah diubah isinya oleh Vue
const peta = markRaw(new MaprikaPeta());   // tidak pernah dibungkus Proxy
state.peta = peta;                          // penyimpanan aman, tanpa biaya tracking

// Perbandingan biaya pembacaan (1.000.000 iterasi acak)
// ref penuh (Proxy per properti)  : paling lambat
// shallowRef (Proxy sekali)       : jauh lebih cepat
// markRaw (tanpa Proxy sama sekali): tercepat`,
      explain: [
        '<code>shallowRef</code> hanya melacak perubahan pada <code>.value</code>-nya sendiri; isi objek di dalamnya dianggap konstan sehingga mutasi tidak memicu render apa pun.',
        '<code>triggerRef()</code> menjadi tombol manual ketika kamu tahu isi telah berubah, misalnya setelah hasil dimutasi di luar Vue.',
        '<code>markRaw()</code> menandai objek agar tidak pernah dibungkus Proxy — cocok untuk instance peta, editor, atau kelas besar yang dijadikan bagian dari state.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: dependency tracking, mutasi, dan penggantian referensi',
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
  .num { font-size: 28px; font-weight: 800; margin: 2px 0; }
  .row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
  button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  button:hover { border-color: #2563eb; }
  .primary { background: #2563eb; border-color: #2563eb; color: #fff; }
  .pill { display: inline-block; padding: 3px 9px; border-radius: 9999px; font-size: 11.5px; font-weight: 700; background: #f1f5f9; border: 1px solid #e2e8f0; color: #334155; }
  .ok { background: #f0fdf4; color: #15803d; border-color: #bbf7d0; }
  .bad { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
  .items li { list-style: none; border: 1px solid #e2e8f0; border-radius: 6px; padding: 5px 8px; margin-bottom: 5px; font-size: 12.5px; background: #f8fafc; }
  .items { margin: 0; padding: 0; }
  #log { font-family: ui-monospace, monospace; font-size: 11.5px; background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px; min-height: 60px; max-height: 96px; overflow: auto; }
  #log b { color: #38bdf8; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Reaktivitas: siapa yang melacak, dan apa yang memicu render</h3>
<div class="cols">
  <div class="card">
    <div class="lbl">ref() — count.value</div>
    <div class="num" id="refNum">0</div>
    <div class="row">
      <button class="primary" id="refAdd">count.value++</button>
      <button id="refSet">count.value = 42</button>
    </div>
    <div class="lbl">Status</div>
    <span class="pill ok" id="refSt">render ulang terpicu</span>
  </div>
  <div class="card">
    <div class="lbl">reactive() — profil.alamat.kota</div>
    <div class="num" id="reactKota" style="font-size:20px">Bandung</div>
    <div class="row">
      <button class="primary" id="reactMut">Mutasi dalam: kota = Jakarta</button>
      <button id="reactReset">Reset</button>
    </div>
    <div class="lbl">Status</div>
    <span class="pill ok" id="reactSt">terdeteksi tanpa deep:true</span>
  </div>
</div>
<div class="card" style="margin-top:10px">
  <div class="lbl">reactive: state.items — mutasi vs ganti root</div>
  <ul class="items" id="items"></ul>
  <div class="row">
    <button class="primary" id="doPush">state.items.push('baru') — mutasi</button>
    <button id="doSwap">state = { items: [] } — ganti root</button>
  </div>
  <div class="lbl">ref: items.value — wrapper tidak pernah diganti</div>
  <ul class="items" id="refItems"></ul>
  <div class="row">
    <button class="primary" id="doRefSwap">items.value = [...baru] — ganti isi</button>
    <button id="doRefReset">items.value = ['apel', 'mangga']</button>
  </div>
  <div class="lbl">Hasil</div>
  <span class="pill" id="swapSt">belum ada aksi</span>
</div>
<div class="lbl" style="margin-top:10px">Log render effect</div>
<div id="log"></div>
<div class="foot" id="foot">Mulai dari kartu ref: ubah <b>count.value</b> lalu lihat log render di bawah.</div>
<script>
  var count = { value: 0 };
  var profil = { alamat: { kota: 'Bandung' } };
  var state = { items: ['apel', 'mangga'] };
  var refBox = { value: ['apel', 'mangga'] };   // ref: wrapper-nya tidak pernah diganti
  var seen = {};
  var renders = 0;

  function mark(kunci) {
    seen[kunci] = true;
    var n = 0;
    for (var k in seen) { if (seen[k]) n++; }
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari 3 langkah</b> — ubah count.value, mutasi profil bersarang, lalu bandingkan push dengan penggantian root.';
  }

  function log(teks) {
    renders++;
    document.getElementById('log').innerHTML =
      'render #' + renders + ' — ' + teks;
  }

  function renderRef() {
    document.getElementById('refNum').textContent = count.value;
    var st = document.getElementById('refSt');
    st.textContent = 'render ulang terpicu (wrapper tetap)';
    st.className = 'pill ok';
    log('membaca <b>count.value</b> → ' + count.value);
  }

  function renderKota() {
    document.getElementById('reactKota').textContent = profil.alamat.kota;
    var st = document.getElementById('reactSt');
    st.textContent = 'terdeteksi tanpa deep:true';
    st.className = 'pill ok';
    log('membaca <b>profil.alamat.kota</b> → ' + profil.alamat.kota);
  }

  function renderItems() {
    document.getElementById('items').innerHTML = state.items.length
      ? state.items.map(function (i) { return '<li>' + i + '</li>'; }).join('')
      : '<li style="color:#94a3b8">(daftar kosong — inilah yang tampak bila root reactive diganti tanpa pemberitahuan)</li>';
    log('membaca <b>state.items</b> → ' + state.items.length + ' item');
  }

  function renderRefItems() {
    document.getElementById('refItems').innerHTML =
      refBox.value.map(function (i) { return '<li>' + i + '</li>'; }).join('');
    log('membaca <b>items.value</b> → ' + refBox.value.length + ' item');
  }

  function setSt(id, teks, ok) {
    var el = document.getElementById(id);
    el.textContent = teks;
    el.className = 'pill ' + (ok ? 'ok' : 'bad');
  }

  document.getElementById('refAdd').onclick = function () {
    count.value++; renderRef(); mark('ref');
  };
  document.getElementById('refSet').onclick = function () {
    count.value = 42; renderRef(); mark('ref');
  };
  document.getElementById('reactMut').onclick = function () {
    profil.alamat.kota = 'Jakarta'; renderKota(); mark('reactive');
  };
  document.getElementById('reactReset').onclick = function () {
    profil.alamat.kota = 'Bandung'; renderKota();
  };
  document.getElementById('doPush').onclick = function () {
    state.items.push('baru ' + (state.items.length + 1));
    renderItems();
    setSt('swapSt', 'mutasi terdeteksi — list ikut berubah', true);
    log('mutasi: <b>state.items.push()</b> → trigger berjalan');
  };
  document.getElementById('doSwap').onclick = function () {
    state = { items: [] };   // proxy/root lama ditinggalkan: template tetap membaca yang lama
    setSt('swapSt', 'root diganti: tampilan TIDAK ikut berubah', false);
    log('penggantian root: <b>render tidak terpicu</b> — state baru tidak terhubung');
  };
  document.getElementById('doRefSwap').onclick = function () {
    refBox.value = ['apel segar', 'jeruk', 'pisang'];
    renderRefItems();
    setSt('swapSt', 'items.value = [...] terdeteksi — wrapper ref tetap', true);
    log('ganti isi lewat <b>.value</b> → trigger berjalan');
  };
  document.getElementById('doRefReset').onclick = function () {
    refBox.value = ['apel', 'mangga'];
    renderRefItems();
    setSt('swapSt', 'ref kembali ke nilai awal', true);
    log('reset <b>items.value</b> → trigger berjalan');
  };

  renderRef();
  renderKota();
  renderItems();
  renderRefItems();
  renders = 0;
  document.getElementById('log').innerHTML = 'menunggu aksi pertama...';
</script>
</body>
</html>`,
      hint: 'Ubah count.value dan mutasi profil.alamat.kota untuk melihat render terpicu, lalu tekan tombol ganti root untuk membuktikan bahwa tampilan tidak berubah sampai datanya dimutasi lewat jalur yang benar.'
    },
    {
      type: 'tip',
      title: 'Satu kebiasaan yang menghapus setengah bug reaktivitas',
      text: '<ol><li><b>Simpan state di <code>ref</code></b> sebagai default — satu pola akses untuk primitif maupun objek, dan aman ketika harus diganti seluruhnya.</li><li><b>Tulis <code>.value</code> konsisten</b> di dalam script dan biarkan template tanpa <code>.value</code>; jangan mencampur keduanya dalam satu blok.</li><li><b>Perbarui lewat jalur yang dilacak</b>: <code>push</code>/<code>splice</code>/<code>filter</code> lewat <code>.value</code>, bukan menyimpan salinan di variabel baru.</li><li><b>Tunda optimasi</b> — <code>shallowRef</code> dan <code>markRaw</code> baru dipasang ketika profil menunjukkan biaya tracking yang nyata.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan reaktivitas yang paling sering membuat bingung',
      text: '<ul><li><b>Lupa <code>.value</code> di script.</b> <code>console.log(count)</code> menampilkan objek ref, dan <code>count = 5</code> hanya mengganti variabel lokal tanpa memicu render.</li><li><b>Mengganti root objek <code>reactive</code>.</b> <code>state = objekBaru</code> tidak memicu apa pun; ganti properti anaknya atau gunakan <code>ref</code>.</li><li><b>Dekonstruksi objek reactive.</b> <code>const { nama } = profil</code> menghasilkan nilai mentah yang lepas dari pantauan Vue — pakai <code>toRefs()</code>.</li><li><b>Menyimpan hasil turunan ke <code>ref</code>.</b> Nilai seperti total dan jumlah seharusnya <code>computed()</code>; menyimpannya manual membuat dua sumber kebenaran yang lama-lama tidak sinkron.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Reactivity', 'Kemampuan Vue memantau perubahan data lalu menjalankan ulang kode yang bergantung padanya.'],
        ['Dependency tracking', 'Pencatatan state mana yang dibaca selama sebuah efek berjalan, agar perubahan state tahu efek mana yang harus dijalankan lagi.'],
        ['<code>ref()</code>', 'API yang membungkus satu nilai dalam container reaktif; diakses lewat <code>.value</code> pada script dan di-auto-unwrap di template.'],
        ['<code>.value</code>', 'Properti tempat membaca dan menulis isi sebuah ref di luar template.'],
        ['Auto-unwrapping', 'Perlakuan Vue membuka ref secara otomatis di dalam template sehingga <code>{{ count }}</code> tidak perlu ditulis <code>count.value</code>.'],
        ['<code>reactive()</code>', 'API yang membungkus objek dengan <code>Proxy</code> sehingga seluruh propertinya, termasuk bersarang, terlacak tanpa <code>.value</code>.'],
        ['Proxy', 'Objek perantara JavaScript yang menyelimuti target dan menangani operasi baca/tulis — dasar reaktivitas Vue 3.'],
        ['Mutasi', 'Perubahan isi objek yang sama, misalnya <code>push()</code> atau <code>nama = ...</code>; selalu melewati pemantau bila lewat jalur reaktif.'],
        ['Penggantian referensi', 'Menempelkan objek baru ke variabel/properti yang sama; aman pada <code>ref</code>, tetapi mematikan reaktivitas bila root <code>reactive</code> diganti.'],
        ['<code>shallowRef</code>/<code>markRaw</code>', 'Optimasi yang membatasi pelacakan hanya pada referensi teratas atau mengecualikan objek tertentu dari Proxy untuk menekan biaya performa.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat counter dengan <code>ref</code> yang memiliki dua angka (hitungan dan skor tertinggi), tulis tiga fungsi yang memodifikasi keduanya, lalu pastikan semuanya memakai <code>.value</code> dan perubahannya terlihat di template.</li><li>Buat objek <code>reactive</code> berisi profil dengan data bersarang (alamat, hobi, preferensi), ubah properti paling dalam, dan periksa lewat Vue Devtools bahwa Vue tidak memerlukan <code>deep: true</code>.</li><li>Tuliskan empat baris kode yang membuktikan perbedaan memutasi dan mengganti referensi, beserta penjelasan singkat mengapa baris pengganti root pada <code>reactive</code> tidak memicu render.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan dependency tracking, membedakan <code>ref</code> dari <code>reactive</code> lewat tabel perbandingan, memilih kapan memakai <code>.value = ...</code> dibanding <code>push()</code>, serta menyebutkan kapan <code>shallowRef</code> dan <code>markRaw</code> layak dipakai.</li></ol>'
    }
  ],
  recap: [
    '<b>Reaktivitas bekerja lewat dependency tracking</b>: Vue mencatat pembaca saat render, lalu menjalankan ulang efek itu ketika nilai yang dibacanya ditulis.',
    '<b><code>ref()</code></b> memakai <code>.value</code> di script dan di-auto-unwrap di template; <b><code>reactive()</code></b> memakai Proxy sehingga mutasi bersarang terdeteksi tanpa <code>.value</code>.',
    'Perbarui data lewat jalur yang dilacak: <b><code>items.value = [...]</code> atau <code>items.value.push()</code> pada ref aman</b>, mengganti root objek <code>reactive</code> tidak memicu render.',
    '<b><code>shallowRef</code> dan <code>markRaw</code></b> adalah optimasi bila data besar tidak perlu dilacak sampai ke dalam — pasang setelah profil menunjukkan biayanya, bukan sejak awal.'
  ]
});
