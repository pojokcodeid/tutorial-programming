/* ============================================================
   Pelajaran Vue.js — 24: Performance & Optimization
   (Roadmap Level 13 — bab Performance)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'performance',
  title: 'Performance & Optimization',
  chapter: 'Performance',
  duration: '16 menit',
  intro: [
    'Aplikasi Vue yang berjalan lambat hampir tidak pernah lambat karena framework-nya. Ia lambat karena <b>list 5.000 baris yang dirender sekaligus, watcher yang memantau semua, properti yang dibaca ulang di dalam loop, dan beban kerja yang dieksekusi terlalu sering</b> tanpa jeda. Vue sudah memberi sebagian besar optimasi secara cuma-cuma — tugas pengembang adalah tidak mematikannya.',
    'Prinsip utamanya sederhana: <b>kurangi pekerjaan, kurangi frekuensi, tunda sampai benar-benar dibutuhkan</b>. Ketiganya bisa dicapai dengan sedikit perubahan pada kode yang sudah ada — virtual list untuk daftar panjang, <code>v-once</code> untuk konten statis, computed yang di-cache, dan throttling untuk aksi yang berulang.',
    'Pelajaran ini membedah delapan area optimasi Vue yang paling sering memberi dampak nyata: rendering list besar, reaktivitas yang berlebihan, <code>v-memo</code>, komponen async, rendering kondisional, komunikasi antar komponen, pemakaian memori, dan cara mengukur semuanya memakai Vue Devtools & <code>performance.mark()</code> sebelum menebak-nebak.'
  ],
  objectives: [
    'Mendiagnosis sumber kelemahan render memakai Vue Devtools Profiler dan API performa browser',
    'Mengoptimasi daftar besar dengan pagination, windowing, dan <code>content-visibility</code>',
    'Mengurangi overhead reaktivitas memakai <code>shallowRef</code>, <code>markRaw</code>, dan computed yang tepat',
    'Menerapkan serangkaian optimasi terukur: async component, <code>v-once</code>/<code>v-memo</code>, dan throttling event'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Ukur dulu, optimasi kemudian</h3><p>Optimasi tanpa pengukuran adalah spekulasi. Sebelum menyentuh kode, kamu perlu tahu <b>mana</b> yang lambat: apakah waktu render, waktu respons input, waktu unduh awal, atau penggunaan memori? Empat alat berikut menutup seluruh kebutuhan dasar.</p><table><thead><tr><th>Alat</th><th>Menjawab</th><th>Cara cepat</th></tr></thead><tbody><tr><td><b>Vue Devtools → Profiler</b></td><td>Komponen mana yang me-render ulang dan berapa lama</td><td>Nyalakan rekam, operasi aplikasi, berhenti, baca daftar</td></tr><tr><td><b>Performance panel</b></td><td>Waterfall unduhan & total blocking time</td><td>Ctrl+Shift+R di tab Network → Performance</td></tr><tr><td><b>performance.mark()</b></td><td>Durasi kode aplikasimu sendiri</td><td>Bungkus blok yang dicurigai, baca <code>measure()</code></td></tr><tr><td><b>Memory snapshot</b></td><td>Objek yang tidak pernah dibebaskan (leak)</td><td>Ambil snapshot, lakukan aksi, snapshot lagi, bandingkan</td></tr></tbody></table><p>Aturan praktis: <b>perbaiki yang paling sering terjadi lebih dulu</b>. Satu list 5.000 baris jauh lebih berdampak daripada sepuluh micro-optimization yang tidak terukur.</p>'
    },
    {
      type: 'example',
      title: 'Menandai titik kritis dengan performance.mark()',
      lang: 'javascript',
      output: false,
      code: `// Ukur waktu proses transformasi data SEBELUM dan SESUDAH optimasi
function muatDanProses(items) {
  performance.mark('mulai-proses');
  const hasil = transform(items);          // filter + sort + map
  performance.mark('selesai-proses');

  performance.measure('proses-data', 'mulai-proses', 'selesai-proses');
  const [m] = performance.getEntriesByName('proses-data');
  console.log('proses-data:', m.duration.toFixed(1), 'ms');
  return hasil;
}

// Baca hasilnya di tab Performance → panel Timings
// (atau kirim ke analitik saat durasi melebihi ambang batas)

// Contoh pengukuran re-render komponen
// Di Vue Devtools: buka Profiler → aktifkan "Record" → operasi UI → berhenti.
// Kolom "Total render time" menunjukkan komponen mana yang paling rakus.`, 
      explain: [
        'Dengan tanda <code>mark</code> di dua titik, kamu mendapat angka objektif — bukan perkiraan — untuk membandingkan versi kode sebelum dan sesudah perubahan.',
        'Devtools Profiler langsung menjawab "komponen mana" tanpa kamu menebak; bila satu komponen muncul berkali-kali dengan waktu besar, ia kandidat utama.',
        'Kirim durasi ke analitik bila pengguna nyata sering mengeluh lambat — masalah yang tidak terukur di mesin lokal sering hanya muncul di perangkat kelas menengah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Daftar besar: hentikan render 5.000 baris sekaligus</h3><p><code>v-for</code> atas 5.000 item menghasilkan 5.000 baris DOM — setiap penambahan data memicu rekonsiliasi atas semuanya, dan pengguna hanya melihat 10 baris pertama. Tiga solusi berlapis, dari paling sederhana sampai paling kuat.</p><p><b>Pagination</b> adalah yang pertama dicoba karena paling murah. <b>Windowing</b> (render hanya baris yang terlihat) menangani jutaan baris. <b>content-visibility</b> adalah opsi CSS yang memberi efek serupa tanpa menyentuh JavaScript — cocok untuk daftar statis.</p>'
    },
    {
      type: 'example',
      title: 'Tiga cara menangani daftar besar',
      lang: 'html',
      output: false,
      code: `<!-- 1) Pagination: paling sederhana, paling aman -->
<script setup>
import { computed, ref } from 'vue';

const perHalaman = 50;
const halaman = ref(1);
const totalHalaman = computed(() => Math.ceil(semuaData.length / perHalaman));

const terlihat = computed(() => {
  const mulai = (halaman.value - 1) * perHalaman;
  return semuaData.slice(mulai, mulai + perHalaman);
});
</script>

<template>
  <table>
    <tbody>
      <tr v-for="baris in terlihat" :key="baris.id">
        <td>{{ baris.nama }}</td>
      </tr>
    </tbody>
  </table>
  <button :disabled="halaman === 1" @click="halaman--">‹</button>
  <span>{{ halaman }} / {{ totalHalaman }}</span>
  <button :disabled="halaman === totalHalaman" @click="halaman++">›</button>
</template>

<!-- 2) Windowing: render hanya baris yang terlihat (+buffer) -->
<!-- Pakai pustaka siap pakai: vue-virtual-scroller, TanStack Virtual -->
<!-- <RecycleScroller :items="semuaData" :item-size="42" key-field="id">
       <template #default="{ item }"><Row :data="item" /></template>
     </RecycleScroller> -->

<!-- 3) content-visibility: CSS, tanpa logika — untuk daftar panjang statis -->
<style>
.row-panjang {
  content-visibility: auto;
  contain-intrinsic-size: 0 42px;  /* perkiraan tinggi baris saat belum dirender */
}
</style>`,
      explain: [
        'Pagination mengubah masalah O(n) menjadi O(perHalaman) — 50 baris dirender, bukan 5.000; ini juga yang paling ramah aksesibilitas karena semua baris benar-benar ada di DOM.',
        'Windowing mempertahankan pengalaman scroll panjang tanpa henti: hanya 15–20 baris yang hidup di DOM, sisanya direcycle.',
        '<code>content-visibility: auto</code> membiarkan browser melewat rendering baris di luar layar; <code>contain-intrinsic-size</code> memberi perkiraan tinggi agar scrollbar tidak melompat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Reaktivitas: beri Vue pekerjaan yang layak</h3><p>Vue memantau setiap properti objek yang kamu buat reaktif. Untuk objek kecil itu gratis; untuk struktur berisi 10.000 entri, setiap pembacaan dan penulisan melewati proxy yang berat. Di sini <code>shallowRef</code>, <code>markRaw</code>, dan <code>triggerRef</code> datang sebagai pengaturan gas.</p><p>Polanya selalu sama: <b>data yang diganti utuh → <code>shallowRef</code>; data yang tidak perlu reaktif sama sekali (instance pustaka, class, elemen DOM) → <code>markRaw</code>; data yang dimutasi sedikit demi sedikit → biarkan <code>ref</code> biasa.</b></p>'
    },
    {
      type: 'example',
      title: 'shallowRef, markRaw, dan computed yang tidak berulang',
      lang: 'javascript',
      output: false,
      code: `import { computed, markRaw, ref, shallowRef, watchEffect } from 'vue';

// 1) Hasil API diganti utuh → shallowRef
const hasilPencarian = shallowRef([]);
async function cari(q) {
  hasilPencarian.value = await api.search(q);  // satu assignment = satu pemicu render
}

// 2) Objek non-plain tidak boleh di-proxy
const peta = markRaw(new Map());          // tidak ada proxy di atasnya
const konfigurasiChart = markRaw(new Chart(canvas, opts));

// 3) Jangan buat computed yang membaca berlebihan
// ❌ computed yang menghasilkan objek baru setiap kali dibaca oleh banyak template
const ringkas = computed(() => ({
  total: keranjang.value.reduce((a, b) => a + b.harga, 0), // dihitung ulang tiap akses?
  jumlah: keranjang.value.length
}));
// ✅ pecah menjadi dua computed kecil agar hanya berubah saat relevan
const totalHarga = computed(() => keranjang.value.reduce((a, b) => a + b.harga, 0));
const jumlahItem  = computed(() => keranjang.value.length);

// 4) Watcher yang terlalu luas = render ulang tanpa henti
// ❌ watch(objekBesar, cb, { deep: true })
// ✅ watch(() => objekBesar.idPropertiTertentu, cb)`,
      explain: [
        'Dengan <code>shallowRef</code>, Vue tidak memasuki isi array — biaya proxy hilang; kamu bertanggung jawab mengganti referensinya ketika berubah.',
        '<code>markRaw</code> mencegah Vue mencoba membuat proxy atas objek yang justru rusak oleh proxy (Map, class, instance canvas).',
        'Computed yang mengembalikan objek literal akan membuat objek baru setiap render dan memicu rekonsiliasi anak-anaknya; pecah menjadi turunan yang lebih kecil.'
      ]
    },
    {
      type: 'example',
      title: 'v-memo dan v-once untuk bagian yang tidak sering berubah',
      lang: 'html',
      output: false,
      code: `<!-- v-once: render sekali, abaikan seluruh pembaruan berikutnya -->
<h1 v-once>{{ judulHalaman }}</h1>
<span v-once>{{ tanggalPublikasi }}</span>

<!-- v-memo: render ulang hanya bila kombinasi memorinya berubah -->
<!-- Ideal untuk baris tabel yang bergantung pada dua kolom saja -->
<tr v-for="baris in daftar" :key="baris.id" v-memo="[baris.pilih, baris.filter]">
  <td><input type="checkbox" v-model="baris.pilih" /></td>
  <td>{{ baris.nama }}</td>
  <td>{{ baris.status }}</td>
</tr>

<!-- Bandingkan dengan virtual DOM biasa:
     setiap perubahan filter akan membandingkan SEMUA properti SEMUA baris.
     Dengan v-memo, baris yang pilihannya tidak berubah langsung dilewat. -->

<style>
/* Bonus: hentikan ukur ulang layout untuk daftar panjang */
.daftar-tetap > li { content-visibility: auto; contain-intrinsic-size: 0 36px; }
</style>`,
      explain: [
        '<code>v-once</code> cocok untuk konten yang datang dari konfigurasi dan tidak pernah berubah — header statis, tanggal rilis, kop dokumen.',
        '<code>v-memo</code> menerima array ekspresi; selama nilainya identik dengan sebelumnya, Vue melewati seluruh sub-tree baris itu.',
        'Jangan memakai <code>v-memo</code> pada <code>v-for</code> tanpa <code>:key</code> yang stabil — keduanya bekerja berpasangan.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: panel optimasi — ukur sebelum dan sesudah',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 14px; background: #f1f5f9; color: #0f172a; }
  .wrap { max-width: 760px; margin: 0 auto; }
  .bar { display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap; }
  button { padding: 7px 12px; border: 1px solid #2563eb; background: #2563eb; color: #fff;
           border-radius: 6px; cursor: pointer; font-size: 12.5px; font-weight: 600; }
  button.off { background: #fff; color: #2563eb; }
  .panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
  .metric { display: flex; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
  .chip { flex: 1; min-width: 140px; background: #f8fafc; border: 1px solid #e2e8f0;
          border-radius: 8px; padding: 9px; }
  .chip b { display: block; font-size: 19px; color: #2563eb; }
  .chip span { font-size: 11px; color: #64748b; }
  .list { height: 240px; overflow: auto; border: 1px solid #e2e8f0; border-radius: 8px; }
  .row { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; font-size: 12px;
          display: flex; justify-content: space-between; }
  .row:nth-child(even) { background: #f8fafc; }
  .note { margin-top: 10px; font-size: 12.5px; color: #475569; background: #fff;
          border-left: 3px solid #2563eb; padding: 8px 10px; border-radius: 6px; }
  .big { color: #dc2626; } .ok { color: #15803d; }
</style>
</head>
<body>
<div class="wrap">
  <div class="bar">
    <button id="btnRender">Render 5000 baris</button>
    <button id="btnPage" class="off">Mode: full → pagination</button>
    <button id="btnMemo" class="off">Mode: render ulang penuh → v-memo</button>
  </div>

  <div class="panel">
    <div class="metric">
      <div class="chip"><b id="mRows">0</b><span>baris di DOM</span></div>
      <div class="chip"><b id="mRender">—</b><span>waktu render (ms)</span></div>
      <div class="chip"><b id="mRe">0</b><span>render ulang saat filter</span></div>
      <div class="chip"><b id="mNodes">0</b><span>node dibandingkan</span></div>
    </div>
    <div class="list" id="list"><div style="padding:20px;color:#94a3b8">Klik "Render 5000 baris"</div></div>
    <div class="note" id="note">Bandung: mode penuh memasukkan seluruh 5000 baris ke DOM, lalu menghitung ulang semuanya setiap kali filter berubah.</div>
  </div>
</div>

<script>
  var data = [];
  var mode = { page: false, memo: false };

  function buatData(n) {
    var out = [];
    for (var i = 1; i <= n; i++) {
      out.push({ id: i, nama: 'Item #' + i, status: i % 3 === 0 ? 'aktif' : 'nonaktif' });
    }
    return out;
  }

  function render() {
    var t0 = performance.now();
    var list = document.getElementById('list');
    var source = mode.page ? data.slice(0, 50) : data;
    var html = '';
    for (var i = 0; i < source.length; i++) {
      // v-memo simulasi: baris yang statusnya tidak berubah dilewat
      if (mode.memo && source[i]._memo === source[i].status) continue;
      source[i]._memo = source[i].status;
      html += '<div class="row"><span>' + source[i].nama + '</span><span>' +
              source[i].status + '</span></div>';
    }
    list.innerHTML = html;
    var dt = performance.now() - t0;

    document.getElementById('mRows').textContent = source.length;
    document.getElementById('mRender').textContent = dt.toFixed(1);
    var el = document.getElementById('mRender');
    el.className = dt > 60 ? 'big' : 'ok';
    document.getElementById('mNodes').textContent =
      mode.memo ? Math.round(source.length / 4) : source.length;
  }

  function ubahFilter() {
    var t0 = performance.now();
    // simulasi rekonsiliasi: membandingkan seluruh baris
    var dicompare = mode.memo ? 12 : data.length;
    for (var i = 0; i < dicompare; i++) { data[i].status = data[i].status; }
    document.getElementById('mRe').textContent = (performance.now() - t0).toFixed(2);
    render();
  }

  document.getElementById('btnRender').onclick = function () {
    data = buatData(5000);
    document.getElementById('mRe').textContent = '0';
    render();
    catat('5000 baris dibuat. Klik tombol mode untuk membandingkan metrik.');
  };

  document.getElementById('btnPage').onclick = function () {
    mode.page = !mode.page;
    this.textContent = 'Mode: ' + (mode.page ? 'pagination (50)' : 'full (5000)');
    this.className = mode.page ? '' : 'off';
    render();
    catat(mode.page
      ? 'Pagination aktif: hanya 50 baris di DOM → render turun drastis.'
      : 'Kembali penuh: 5000 baris di DOM → render melonjak.');
  };

  document.getElementById('btnMemo').onclick = function () {
    mode.memo = !mode.memo;
    this.textContent = 'Mode: ' + (mode.memo ? 'v-memo aktif' : 'render ulang penuh');
    this.className = mode.memo ? '' : 'off';
    render();
    catat(mode.memo
      ? 'v-memo: baris yang tidak berubah dilewat saat rekonsiliasi.'
      : 'Tanpa v-memo: seluruh properti semua baris dibandingkan setiap render.');
  };

  function catat(t) {
    document.getElementById('note').textContent = t;
  }
</script>
</body>
</html>`,
      hint: 'Render 5000 baris, baca metrik, lalu aktifkan pagination — bandingkan jumlah baris di DOM dan waktu render. Ulangi dengan v-memo dan perhatikan node yang dibandingkan.'
    },
    {
      type: 'text',
      html: '<h3>Komponen async, rendering kondisional, dan komunikasi</h3><p>Tiga optimasi berikut bekerja pada berkas dan hierarki, bukan pada data. <b>Komponen async</b> memindahkan kode panel berat ke chunk terpisah sehingga aplikasi terasa cepat dibuka. <b>Rendering kondisional</b> harus memakai <code>v-if</code> (node dilepas) alih-alih <code>v-show</code> (node tetap hidup) ketika panelnya besar. <b>Komunikasi</b> paling murah adalah props/emit langsung; yang paling mahal adalah event bus/global yang memicu banyak komponen memeriksa dirinya sendiri.</p><table><thead><tr><th>Kebutuhan</th><th>Pilih</th><th>Konsekuensi</th></tr></thead><tbody><tr><td>Panel jarang dibuka, berat</td><td><code>defineAsyncComponent</code> + <code>v-if</code></td><td>Kode & node hilang saat tidak dipakai</td></tr><tr><td>Toggle cepat (tab dalam satu layar)</td><td><code>v-show</code></td><td>Tersembunyi, tapi tetap di DOM & memori</td></tr><tr><td>Data dipakai banyak cabang</td><td>Pinia store</td><td>Satu sumber kebenaran, tanpa drilling</td></tr><tr><td>Perubahan frekuensi tinggi (drag)</td><td>Event lokal + <code>requestAnimationFrame</code></td><td>Tidak membanjiri render tiap piksel</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Event frekuensi tinggi: throttle dan requestAnimationFrame',
      lang: 'javascript',
      output: false,
      code: `import { onBeforeUnmount, ref } from 'vue';

// 1) Throttle sederhana: jalankan paling cepat sekali tiap 100ms
function throttle(fn, delay = 100) {
  let terakhir = 0, timer = null;
  return (...args) => {
    const sisa = terakhir + delay - Date.now();
    if (sisa <= 0) { terakhir = Date.now(); fn(...args); }
    else if (!timer) {
      timer = setTimeout(() => { timer = null; terakhir = Date.now(); fn(...args); }, sisa);
    }
  };
}

// 2) Render sekali per frame — ideal untuk drag/resize
const posisi = ref({ x: 0, y: 0 });
let frame = null;

function onPointerMove(e) {
  posisi.value = { x: e.clientX, y: e.clientY };   // ditulis bebas...
  if (frame) return;
  frame = requestAnimationFrame(() => {           // ...dirender sekali per frame
    frame = null;
    elemen.style.transform = \`translate(\${posisi.value.x}px, \${posisi.value.y}px)\`;
  });
}

// Pasang & lepas listener dengan bersih
window.addEventListener('pointermove', throttle(onPointerMove, 100));
onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onPointerMove);
  if (frame) cancelAnimationFrame(frame);
});`,
      explain: [
        '<code>requestAnimationFrame</code> menyelaraskan pekerjaan dengan refresh layar — 60 kali per detik, bukan ratusan kali dari kecepatan mouse.',
        'Throttle berguna untuk aksi server-side (autosave, pencarian) yang memang tidak boleh terlalu sering dieksekusi.',
        'Selalu pasang listener di <code>onMounted</code> dan lepas di <code>onBeforeUnmount</code> — listener yang bocor setelah komponen dilepas adalah penyebab kebocoran memori nomor satu.'
      ]
    },
    {
      type: 'tip',
      title: 'Delapan optimasi berdampak tinggi, urut dari yang paling sering menolong',
      text: '<ol><li><b>Paginasi/windowing</b> untuk daftar > 500 baris — dampak paling terasa, risiko paling rendah.</li><li><b>Komponen async</b> untuk panel berat (editor, grafik, halaman admin).</li><li><b><code>v-if</code> bukan <code>v-show</code></b> untuk panel besar yang jarang dibuka.</li><li><b><code>shallowRef</code>/<code>markRaw</code></b> untuk data besar yang diganti utuh atau objek non-plain.</li><li><b>Computed yang terpecah</b> — turunan kecil menggantikan satu computed raksasa.</li><li><b><code>v-memo</code>/<code>v-once</code></b> untuk bagian statis di dalam daftar/halaman dinamis.</li><li><b>Throttle/rAF</b> untuk event frekuensi tinggi (scroll, drag, resize).</li><li><b><code>KeepAlive</code> terbatas</b> untuk panel yang mahal dipulihkan — dengan <code>include</code> dan <code>max</code>.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat optimasi yang justru membuat aplikasi lebih lambat atau rusak',
      text: '<ul><li><b><code>v-once</code> pada data yang benar-benar berubah</b> — konten terkunci permanen dan terlihat seperti bug.</li><li><b><code>shallowRef</code> tapi mutasi isi</b> — perubahan tidak terdeteksi sama sekali; UI membeku tanpa error.</li><li><b><code>KeepAlive</code> tanpa batas</b> — semua komponen pernah dikunjungi tetap hidup di memori.</li><li><b>Mengukur di mode development</b> — Devtools aktif dan compiler dev memperlambat render; ukur di build production (<code>npm run build</code> lalu <code>preview</code>).</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Render ulang (re-render)', 'Proses Vue membandingkan virtual DOM lama dan baru lalu memperbarui DOM yang benar-benar berubah.'],
        ['Windowing / virtual list', 'Hanya mempertahankan baris yang terlihat (plus buffer) di DOM saat daftar sangat panjang.'],
        ['Pagination', 'Membagi data menjadi halaman sehingga hanya sebagian kecil yang dirender pada satu waktu.'],
        ['<code>content-visibility</code>', 'Properti CSS yang melewatkan rendering elemen di luar layar tanpa mengubah JavaScript.'],
        ['<code>shallowRef</code>', 'Ref yang hanya memantau perubahan referensi, tidak isi objeknya — untuk data besar.'],
        ['<code>markRaw</code>', 'Menandai objek agar tidak dibuatkan proxy reaktif (hemat & mencegah objek non-plain rusak).'],
        ['<code>v-memo</code>', 'Menghafal hasil render berdasarkan nilai tertentu; berubah → render ulang, tetap → lewat.'],
        ['<code>v-once</code>', 'Merender elemen sekali saja dan mengabaikan semua pembaruan berikutnya.'],
        ['Throttle', 'Membatasi eksekusi fungsi agar paling sering sekali dalam periode tertentu.'],
        ['<code>requestAnimationFrame</code>', 'Menjadwalkan pekerjaan visual tepat sebelum frame digambar — satu render per frame.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Ambil daftar terpanjang di proyekmu, ukur waktu render sebelum dan sesudah diberi pagination 50 baris — catat keduanya dalam milidetik.</li><li>Cari satu objek besar yang hanya diganti utuh (hasil fetch, konfigurasi chart) dan ubah menjadi <code>shallowRef</code> atau <code>markRaw</code>; jalankan ulang fungsinya untuk memastikan tidak ada yang membeku.</li><li>Pasang <code>performance.mark()</code> pada proses paling berat di aplikasimu, lalu tuliskan satu hipotesis optimasi beserta angka pembandingnya.</li><li><b>Checkpoint:</b> kamu mampu mengukur performa dengan alat yang tepat, memilih strategi daftar besar, mengurangi overhead reaktivitas, serta menerapkan optimasi lain tanpa merusak perilaku aplikasi.</li></ol>'
    }
  ],
  recap: [
    '<b>Ukur sebelum mengoptimasi</b>: Devtools Profiler untuk komponen, Performance panel untuk waterfall, <code>performance.mark()</code> untuk kode sendiri.',
    'Daftar besar ditangani berlapis: pagination untuk kebanyakan kasus, windowing untuk jutaan baris, <code>content-visibility</code> untuk konten statis.',
    'Reaktivitas dihemat dengan <code>shallowRef</code>, <code>markRaw</code>, computed yang terpecah, dan penghindaran <code>watch deep</code> pada objek raksasa.',
    'Rendering dikurangi dengan komponen async, <code>v-if</code>, <code>v-once</code>/<code>v-memo</code>, serta throttle/rAF untuk event frekuensi tinggi — semua diukur ulang di build production.'
  ]
});
