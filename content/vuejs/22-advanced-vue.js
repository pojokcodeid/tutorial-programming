/* ============================================================
   Pelajaran Vue.js — 22: Advanced Vue — Dynamic, Async, Teleport & KeepAlive
   (Roadmap Level 11 — bab Advanced Vue)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'advanced-vue',
  title: 'Advanced Vue: Dynamic, Async, Teleport & KeepAlive',
  chapter: 'Advanced Vue',
  duration: '17 menit',
  intro: [
    'Sejauh ini komponen dipasang di template secara statis: Vue tahu sejak awal komponen apa saja yang akan muncul. Pada kasus nyata ada yang berbeda — tab yang menampilkan panel berbeda, daftar menu yang menentukan komponen mana yang dibuka, komponen berat yang sebaiknya dimuat sesuai kebutuhan, modal yang harus berada di luar hierarki layout, dan panel yang datanya mahal dihitung sehingga layak disimpan sementara.',
    '<b>Pelajaran ini merangkum lima alat Vue untuk kasus tersebut</b>: <code><component :is></code> untuk komponen dinamis, <code>defineAsyncComponent</code> dan <code><Suspense></code> untuk pemuatan tertunda, <code><KeepAlive></code> untuk menyimpan keadaan antar panel, <code><Teleport></code> untuk memindahkan node, dan error boundary dengan <code>onErrorCaptured</code>.',
    'Kelima alat ini bukan fitur harian — tapi begitu kebutuhan muncul, tidak mengetahuinya berarti menulis solusi manual yang lebih rumit. Kuncinya adalah mengetahui <b>kapan tepatnya</b> memakai masing-masing, dan mana yang justru menambah masalah baru.'
  ],
  objectives: [
    'Membangun tab atau panel yang komponennya berganti dengan <code><component :is></code> beserta <code>KeepAlive</code>',
    'Menggunakan <code>defineAsyncComponent</code> beserta komponen loading, error, dan pemetaan ke <code><Suspense></code>',
    'Menempatkan modal atau toast di luar hierarki layout dengan <code><Teleport></code>',
    'Menangkap error komponen dengan <code>onErrorCaptured</code> dan membuka API internal secara terkendali dengan <code>defineExpose</code>'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Komponen dinamis: satu slot, banyak panel</h3><p>Alih-alih menumpuk <code>v-if</code>/<code>v-else</code> panjang, Vue menyediakan elemen dinamis: <code><component :is="yangDipakai"></code>. Nilai <code>:is</code> bisa berupa komponen yang sudah diimpor, atau nama string yang terdaftar (khusus untuk <code>app.component</code> global). Vue akan melepas panel lama dan memasang panel baru sebagai komponen yang berbeda — <b>artinya state di dalamnya hilang</b> kecuali kamu memintanya disimpan dengan <code><KeepAlive></code>.</p><table><thead><tr><th>Kebutuhan</th><th>Alat</th><th>State panel lama</th></tr></thead><tbody><tr><td>Ganti panel sesuai tab</td><td><code><component :is></code></td><td>Hilang</td></tr><tr><td>Ganti tapi simpan isi form</td><td><code><component :is></code> + <code><KeepAlive></code></td><td>Tersimpan</td></tr><tr><td>Panel yang berat dimuat sesuai kebutuhan</td><td><code>defineAsyncComponent</code></td><td>Dimuat saat dibutuhkan</td></tr><tr><td>Panel sekaligus menunggu data</td><td><code><Suspense></code></td><td>Fallback tampil sementara</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Tab dinamis dengan <code>:is</code> dan tombol yang tidak ikut tercampur',
      lang: 'html',
      output: false,
      code: `<!-- src/components/SettingTabs.vue -->
<template>
  <nav class="tabs">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      :class="{ active: tab.id === aktif }"
      @click="aktif = tab.id"
    >{{ tab.label }}</button>
  </nav>

  <!-- :is menerima komponen langsung, paling aman & ter-optimal -->
  <component :is="panelAktif" @save="simpan" />
</template>

<script setup>
import { computed, shallowRef } from 'vue';
import ProfilePanel from './ProfilePanel.vue';
import SecurityPanel from './SecurityPanel.vue';
import BillingPanel from './BillingPanel.vue';

const tabs = [
  { id: 'profile', label: 'Profil', comp: ProfilePanel },
  { id: 'security', label: 'Keamanan', comp: SecurityPanel },
  { id: 'billing', label: 'Tagihan', comp: BillingPanel }
];

const aktif = ref('profile');
// shallowRef: objek komponen tidak perlu reaktif — hanya referensinya yang berubah
const panelAktif = shallowRef(ProfilePanel);

watch(aktif, (id) => {
  panelAktif.value = tabs.find((t) => t.id === id).comp;
});

function simpan(payload) { console.log('simpan dari panel:', payload); }
</script>`,
      explain: [
        'Mengirim <b>objek komponen</b> langsung ke <code>:is</code> menghindari masalah nama global dan memungkinkan tree shaking.',
        '<code>shallowRef</code> tepat di sini: isi objek komponen tidak perlu dipantau, hanya pergantian referensinya — sedikit lebih hemat.',
        'Tanpa <code><KeepAlive></code>, berpindah tab menghapus state panel sebelumnya (misal form yang sedang diisi setengah jadi).'
      ]
    },
    {
      type: 'example',
      title: 'Komponen async: muat panel berat hanya saat dibutuhkan',
      lang: 'html',
      output: false,
      code: `// Panel grafik 400KB tidak perlu ikut diunduh saat aplikasi dibuka
import { defineAsyncComponent } from 'vue';

const HeavyChart = defineAsyncComponent({
  loader: () => import('./HeavyChart.vue'),
  // tampil selama pemuatan berlangsung
  loadingComponent: () => import('./Spinner.vue'),
  // tampil bila pemuatan gagal (misal jaringan putus di tengah)
  errorComponent: () => import('./LoadError.vue'),
  delay: 200,          // jangan menampilkan spinner untuk pemuatan < 200ms
  timeout: 8000,       // lewat dari ini dianggap gagal
  suspensible: false   // biarkan ditangani komponen ini sendiri, bukan Suspense
});

// Bentuk ringkas: cukup lewat fungsi
const AdminPanel = defineAsyncComponent(() => import('./AdminPanel.vue'));

// ——— Alternatif lain dengan <Suspense>: menunggu seluruh anak selesai
// <Suspense>
//   <template #default>
//     <DashboardAsync />        <!-- setup-nya boleh async -->
//   </template>
//   <template #fallback>
//     <SkeletonDashboard />
//   </template>
// </Suspense>`,
      explain: [
        'Komponen async membuat kode terpisah per potongan (code splitting) — browser hanya mengunduh apa yang benar-benar dibuka.',
        '<code>errorComponent</code> adalah bagian yang paling sering dilewatkan; tanpanya, pengguna hanya melihat layar kosong ketika pemuatan gagal.',
        '<code>delay</code> mencegah kedipan spinner untuk pemuatan yang terjadi dalam hitungan puluh milidetik.'
      ]
    },
    {
      type: 'text',
      html: '<h3><code>KeepAlive</code>: menyimpan keadaan antar panel</h3><p>Ketika <code><component :is></code> berganti, komponen lama dihancurkan — timer berhenti, form kosong, posisi gulir hilang. <code><KeepAlive></code> menyimpan instance komponen tersebut di dalam cache dan memulihkannya ketika dipakai lagi, lengkap dengan keadaannya. Batasi cache dengan <code>include</code>/<code>exclude</code> (nama komponen) dan <code>max</code> agar memori tidak membengkak.</p><p>Penting untuk diketahui: <b><code>KeepAlive</code> mematikan <code>onMounted</code>/<code>onUnmounted</code></b> pada komponen yang di-cache — gunakan <code>onActivated</code>/<code>onDeactivated</code> bila kamu perlu merespons saat panel ditampilkan kembali.</p>'
    },
    {
      type: 'example',
      title: 'Cache panel terpilih, bersihkan saat data berubah',
      lang: 'html',
      output: false,
      code: `<!-- Dipakai dalam satu panel: sumber cache yang diberi nama -->
<KeepAlive :include="['ReportPanel', 'FilterPanel']" :max="5">
  <component :is="panelAktif" :key="panelAktif.id" />
</KeepAlive>

<!-- Mode kedua: cache dengan ref agar bisa dibersihkan dari luar -->
<script setup>
import { ref, watch } from 'vue';

const cache = ref([]);   // daftar id panel yang layak disimpan

watch(daftarProduk, () => {
  cache.value = ['PanelFilter']; // buang cache ketika data sumber berubah
});
</script>

<template>
  <KeepAlive :max="3">
    <PanelFilter v-if="tampilFilter" />
  </KeepAlive>
</template>

<!-- Lifecycle khusus di dalam komponen yang di-cache -->
<script setup>
import { onActivated, onDeactivated, onMounted } from 'vue';

onMounted(() => console.log('pertama kali muncul (sekali)'));
onActivated(() => console.log('ditampilkan lagi — muat ulang data bila perlu'));
onDeactivated(() => console.log('disimpan ke cache — jaga timer tetap rapi'));
</script>`,
      explain: [
        '<code>include</code> menerima nama komponen (PascalCase) — memakai <code>component.name</code> atau <code>name</code> di <code>defineOptions</code>.',
        '<code>max</code> membatasi jumlah cache sehingga panel paling lama otomatis dibuang, seperti LRU mini.',
        'Bila data yang mendasari panel sudah berubah, cache justru menampilkan data lama — bersihkan atau jangan di-cache sama sekali.'
      ]
    },
    {
      type: 'example',
      title: 'Teleport: modal di luar hierarki layout',
      lang: 'html',
      output: false,
      code: `<!-- App.vue — modal tetap milik halaman ini, tapi node-nya dikirim ke body -->
<Teleport to="body">
  <transition name="fade">
    <div v-if="open" class="backdrop" @click.self="open = false">
      <div role="dialog" aria-modal="true" class="modal">
        <slot />
        <button @click="open = false">Tutup</button>
      </div>
    </div>
  </transition>
</Teleport>

<script setup>
import { ref } from 'vue';
const open = defineModel({ default: false });
</script>

<style>
/* Gaya tidak lagi terkunci oleh komponen induk */
.backdrop { position: fixed; inset: 0; background: rgb(15 23 42 / .55); display: grid; place-items: center; }
.modal { background: #fff; border-radius: 12px; padding: 18px; min-width: 320px; }
</style>

<style scoped>
/* Gaya yang tetap terbatas pada komponen ini */
.close { border: 0; background: transparent; }
</style>`,
      explain: [
        '<code>to="body"</code> memindahkan node modal ke akhir <code><body></code> sehingga tidak terpotong oleh <code>overflow</code>, <code>z-index</code>, atau <code>transform</code> di induknya.',
        'Logika, state, dan slot tetap hidup di komponen asal — yang dipindahkan hanyalah <b>posisi node</b> di DOM.',
        'Bungkus dengan <code><transition></code> untuk efek masuk/keluar; transisi CSS tetap bekerja karena Vue merender ulang node yang sama.'
      ]
    },
    {
      type: 'example',
      title: 'Error boundary dan akses terkendali ke komponen anak',
      lang: 'html',
      output: false,
      code: `<!-- Error boundary: satu panel rusak tidak menjatuhkan seluruh halaman -->
<script setup>
import { onErrorCaptured, ref } from 'vue';

const error = ref(null);

onErrorCaptured((err, instance, info) => {
  error.value = { pesan: err.message, info };
  console.warn('[boundary]', info);
  return false;   // false → hentikan propagasi error ke atas; true → teruskan
});
</script>

<template>
  <div v-if="error" class="fallback">
    <h3>Panel ini mengalami masalah</h3>
    <p>{{ error.pesan }}</p>
    <button @click="error = null">Coba lagi</button>
  </div>
  <slot v-else />
</template>

<!-- defineExpose: membuka hanya fungsi yang boleh dipanggil induk -->
<script setup>
import { ref } from 'vue';

const input = ref(null);
const panjang = ref(0);

function fokuskan() { input.value?.focus(); }
function bersihkan() { panjang.value = 0; }

// Hanya fokus dan bersihkan yang terlihat dari luar — input.value tetap privat
defineExpose({ fokuskan, bersihkan });
</script>`,
      explain: [
        '<code>onErrorCaptured</code> menerima <code>(err, instance, info)</code> — <code>info</code> berisi keterangan opsi <code>logRuntimeError</code> yang membantu menelusuri sumber kegagalan.',
        'Mengembalikan <code>false</code> menghentikan error merambat lebih jauh, sehingga boundary terdekat yang menanganinya.',
        '<code>defineExpose</code> adalah kebalikan dari <code>inheritAttrs</code>: kamu memilih API mana yang terbuka, sisanya tetap privat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memilih alat yang tepat untuk satu kebutuhan</h3><p>Semua alat di pelajaran ini terlihat serupa karena menyentuh <i>ke mana</i> dan <i>kapan</i> komponen dipasang. Bedakan dengan satu kalimat: <code>:is</code> menentukan <b>komponen apa</b>, <code>KeepAlive</code> menentukan <b>apakah keadaannya disimpan</b>, <code>defineAsyncComponent</code> menentukan <b>kapan kode diunduh</b>, <code>Suspense</code> menentukan <b>apa yang tampil selama menunggu</b>, dan <code>Teleport</code> menentukan <b>di mana node berada</b>.</p><p>Bila kamu membutuhkan semuanya sekaligus dalam satu layar (tab + cache + modal + grafik berat), susun berlapis — komponen pengguna tetap menulis satu baris <code><component :is></code>, sisanya adalah konfigurasi.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: tab dinamis, pemuatan tertunda, dan cache keadaan',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 14px; background: #f1f5f9; color: #0f172a; }
  .wrap { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0;
          border-radius: 10px; padding: 14px; }
  .tabs { display: flex; gap: 6px; margin-bottom: 10px; align-items: center; }
  .tabs button { padding: 7px 13px; border: 1px solid #cbd5e1; background: #fff; color: #334155;
                 border-radius: 7px; cursor: pointer; font-weight: 700; font-size: 12.5px; }
  .tabs button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .grow { flex: 1; }
  .chk { font-size: 12px; color: #475569; display: flex; align-items: center; gap: 5px; }
  .panel { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; min-height: 140px; background: #f8fafc; }
  .panel h5 { margin: 0 0 8px; font-size: 14px; }
  input[type=text] { width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px;
                     box-sizing: border-box; font-size: 13px; }
  .status { font-size: 11.5px; color: #475569; margin-top: 8px; font-family: ui-monospace, monospace; }
  .loading { color: #2563eb; font-weight: 700; padding: 30px 0; text-align: center; }
  .badge { display: inline-block; background: #eef2ff; color: #3730a3; border-radius: 999px;
           padding: 3px 9px; font-size: 11px; font-weight: 700; }
  .badge.g { background: #dcfce7; color: #166534; }
</style>
</head>
<body>
<div class="wrap">
  <div class="tabs" id="tabs">
    <button data-t="profil" class="on">Profil</button>
    <button data-t="grafik">Grafik (async)</button>
    <button data-t="tagihan">Tagihan</button>
    <span class="grow"></span>
    <label class="chk"><input type="checkbox" id="keep" checked> KeepAlive</label>
  </div>

  <div class="panel" id="panel"><div class="loading">memuat…</div></div>
  <div class="status" id="status"></div>
</div>

<script>
  var state = { profil: '', cache: {}, tab: 'profil', keep: true, riwayat: [] };
  var panel = document.getElementById('panel'), status = document.getElementById('status');

  function catat(t) {
    state.riwayat.unshift(t); state.riwayat = state.riwayat.slice(0, 4);
    status.innerHTML = 'log: ' + state.riwayat.join('  ·  ');
  }

  function render(tab) {
    state.tab = tab;
    [].forEach.call(document.getElementById('tabs').querySelectorAll('button'), function (b) {
      b.className = b.getAttribute('data-t') === tab ? 'on' : '';
    });

    // KeepAlive mati → state hilang
    if (!state.keep) state.cache = {};

    var cached = state.cache[tab];
    if (cached) {
      panel.innerHTML = cached;
      catat('keep-alive: ' + tab + ' dipulihkan dari cache (onActivated)');
      return;
    }

    if (tab === 'grafik') {
      panel.innerHTML = '<div class="loading">memuat komponen async… (simulate 400ms)</div>';
      catat('defineAsyncComponent: mengunduh chunk ' + tab);
      setTimeout(function () {
        state.cache[tab] = '<h5>📈 Grafik Penjualan</h5>' +
          '<div style="display:flex;gap:6px;align-items:flex-end;height:70px">' +
          '<div style="flex:1;height:40%;background:#93c5fd"></div>' +
          '<div style="flex:1;height:75%;background:#60a5fa"></div>' +
          '<div style="flex:1;height:55%;background:#93c5fd"></div>' +
          '<div style="flex:1;height:90%;background:#2563eb"></div>' +
          '<div style="flex:1;height:65%;background:#60a5fa"></div></div>' +
          '<p class="badge g">chunk dimuat sekali</p>';
        if (state.tab === 'grafik') { panel.innerHTML = state.cache[tab]; catat('resolver selesai → render'); }
      }, 400);
      return;
    }

    if (tab === 'profil') {
      state.cache[tab] = '<h5>👤 Profil</h5><label>Nama</label>' +
        '<input type="text" id="nm" placeholder="Ketik lalu ganti tab…" value="' +
        (state.cache._nm || '') + '"><p class="badge">isian form disimpan</p>';
      panel.innerHTML = state.cache[tab];
      var nm = document.getElementById('nm');
      if (nm) nm.oninput = function () { state.cache._nm = nm.value; };
      catat('profil dirender (onMounted)');
      return;
    }

    state.cache[tab] = '<h5>🧾 Tagihan</h5><p>Periode: November 2026</p><p class="badge">Rp 1.240.000</p>';
    panel.innerHTML = state.cache[tab];
    catat('tagihan dirender (onMounted)');
  }

  document.getElementById('tabs').onclick = function (e) {
    if (e.target.tagName !== 'BUTTON') return;
    render(e.target.getAttribute('data-t'));
  };
  document.getElementById('keep').onchange = function () {
    state.keep = this.checked;
    state.cache = {};
    catat('KeepAlive ' + (state.keep ? 'aktif' : 'mati → semua cache dibuang'));
    render(state.tab);
  };

  render('profil');
</script>
</body>
</html>`,
      hint: 'Isi nama pada tab Profil lalu pindah ke Grafik dan kembali — dengan KeepAlive aktif isian masih ada; matikan checkbox untuk melihat keadaannya hilang.'
    },
    {
      type: 'tip',
      title: 'Kapan benar-benar memakai tiap alat',
      text: '<ol><li><b><code>:is</code></b> ketika pilihan komponen ditentukan data (daftar modul, role, jenis dokumen) — bukan sekadar menampilkan/menyembunyikan.</li><li><b><code>defineAsyncComponent</code></b> untuk komponen yang besar atau jarang dipakai (grafik, editor, halaman admin).</li><li><b><code>Suspense</code></b> bila komponennya benar-benar async di <code>setup</code>; untuk sekadar menampilkan loading, state biasa lebih mudah dikendalikan.</li><li><b><code>KeepAlive</code></b> ketika keadaan panel mahal dikembalikan (form setengah jadi, filter, gulir panjang).</li><li><b><code>Teleport</code></b> untuk hal yang harus terlihat di atas segalanya: modal, toast, tooltip, drawer.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan advanced Vue',
      text: '<ul><li><b><code>KeepAlive</code> tanpa <code>include</code></b> pada aplikasi besar — semua instance ikut tersimpan dan memori merangkak naik. Batasi selalu.</li><li><b>Lupa <code>onActivated</code></b> padahal data di panel mungkin sudah basi — panel tampil lama dengan data lama setelah cache dipulihkan.</li><li><b><code>Teleport</code> dengan id ganda</b> — <code>to</code> yang tidak ada di DOM membuat komponen diam-diam tidak tampil; pastikan targetnya ada.</li><li><b>Error boundary yang menelan semua error</b> — mencatat hanya <code>console.log</code> tanpa menampilkan fallback membuat pengguna melihat layar kosong tanpa penjelasan. Tampilkan pesan dan tombol coba lagi.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['<code><component :is></code>', 'Elemen dinamis yang merender komponen berdasarkan nilai — menerima objek komponen atau nama terdaftar.'],
        ['Dynamic component', 'Komponen yang ditentukan saat runtime (berdasarkan data), biasanya untuk tab, panel, atau jenis konten.'],
        ['<code>defineAsyncComponent</code>', 'Membuat komponen yang kodenya diambil saat dibutuhkan, lengkap dengan komponen loading dan error.'],
        ['Code splitting', 'Pembagian bundel menjadi potongan yang diunduh sesuai kebutuhan, mengecilkan berkas awal.'],
        ['<code><Suspense></code>', 'Komponen penunggu yang menampilkan fallback selama anaknya (khususnya komponen async) belum siap.'],
        ['<code><KeepAlive></code>', 'Menyimpan instance komponen di cache agar keadaannya dipulihkan ketika dipakai kembali.'],
        ['<code>onActivated</code>', 'Lifecycle khusus komponen yang di-cache ketika ditampilkan kembali; pasangannya <code>onDeactivated</code>.'],
        ['<code><Teleport></code>', 'Memindahkan node hasil render ke target DOM lain (mis. <code>body</code>) tanpa memindahkan logikanya.'],
        ['Error boundary', 'Komponen yang menangkap error turunannya lewat <code>onErrorCaptured</code> lalu menampilkan fallback.'],
        ['<code>defineExpose</code>', 'Mendeklarasikan API mana yang terlihat dari luar ketika komponen dirujuk lewat <code>ref</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun pengaturan aplikasi dengan empat tab yang memakai <code>:is</code>, lalu tambahkan <code><KeepAlive></code> dan buktikan form yang setengah terisi tetap ada setelah pindah tab.</li><li>Pindahkan panel grafik ke <code>defineAsyncComponent</code> dengan <code>errorComponent</code>, lalu putus koneksi dan amati apa yang ditampilkan pengguna.</li><li>Buat modal dengan <code><Teleport to="body"></code> yang berada di dalam kontainer beroberflow <code>hidden</code> — buktikan ia tetap tampil utuh tanpa terpotong.</li><li><b>Checkpoint:</b> kamu mampu memilih di antara <code>:is</code>, async component, <code>Suspense</code>, <code>KeepAlive</code>, dan <code>Teleport</code> berdasarkan kebutuhan nyata, serta menangkap error komponen dengan <code>onErrorCaptured</code>.</li></ol>'
    }
  ],
  recap: [
    '<code><component :is></code> memilih komponen mana yang dirender berdasarkan data — pasangkan dengan <code>KeepAlive</code> bila keadaan panel harus disimpan.',
    '<code>defineAsyncComponent</code> menunda unduhan kode panel berat dan wajib menyediakan komponen loading sekaligus error; <code><Suspense></code> menangani penunggu pada level yang lebih halus.',
    '<code><KeepAlive></code> mengganti <code>onMounted</code>/<code>onUnmounted</code> dengan <code>onActivated</code>/<code>onDeactivated</code>, dan harus dibatasi dengan <code>include</code>/<code>max</code>.',
    '<code><Teleport></code> memindahkan node (modal, toast) ke <code>body</code> tanpa memindahkan logika, sedangkan <code>onErrorCaptured</code> + <code>defineExpose</code> memberi batas error dan API yang terkendali.'
  ]
});
