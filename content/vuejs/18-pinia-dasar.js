/* ============================================================
   Pelajaran Vue.js — 18: Pinia — State Management Dasar
   (Roadmap Level 9 — bab State Management)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'pinia-dasar',
  title: 'Pinia: State Management Dasar',
  chapter: 'State Management',
  duration: '15 menit',
  intro: [
    'Props dan provide/inject menyelesaikan komunikasi antar komponen yang berdekatan. Masalah muncul ketika data harus dipakai di tempat yang jauh: tema yang dibaca sidebar, keranjang yang diisi halaman produk tapi dibaca header, dan status login yang dipertanyakannya tiap halaman. Menurunkan data lewat lima level komponen menghasilkan <b>props drilling</b> — panjang, rapuh, dan menyulitkan perubahan kontrak di tengah.',
    '<b>Pinia adalah state manager resmi Vue</b> untuk kasus seperti ini: satu tempat menyimpan state aplikasi, bisa diakses komponen mana pun, dengan API yang sengaja dibuat sangat sederhana — <code>state</code>, <code>getters</code>, dan <code>actions</code>. Ia menggantikan Vuex di hampir semua proyek baru karena berbasis Composition API, tanpa mutasi khusus, dan tanpa modul bertingkat.',
    'Pelajaran ini membangun fondasinya: mengapa state lokal harus tetap lokal, cara memasang Pinia, menulis setup store, membaca dan mengubah state dengan aman memakai <code>storeToRefs</code>, menulis action berjalan async, serta menentukan dengan sadar <b>mana yang layak dijadikan global</b>.'
  ],
  objectives: [
    'Menilai sebuah kebutuhan state: tetap lokal, di-provide, atau dijadikan store global',
    'Memasang Pinia dan menulis setup store berisi state, getters, dan actions',
    'Menggunakan <code>storeToRefs</code> agar state tetap reaktif saat di-destrukturisasi',
    'Menulis action async dengan loading dan error state, serta menerapkan aturan pembagian store per domain'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Lokal dulu, global kemudian</h3><p>Store global terdengar rapi, tapi harganya nyata: setiap nilai di dalamnya menjadi tanggung jawab seluruh aplikasi, lebih sulit diuji, dan lebih mudah berubah diam-diam. Sebelum membuat store, ajukan tiga pertanyaan berurutan.</p><table><thead><tr><th>Pertanyaan</th><th>Bila jawabannya ya</th><th>Contoh</th></tr></thead><tbody><tr><td>Apakah hanya dipakai satu komponen beserta turunannya?</td><td>Tetap <code>ref</code>/<code>reactive</code> lokal</td><td>Isi form, tab aktif, modal terbuka</td></tr><tr><td>Apakah dipakai beberapa komponen dalam satu cabang pohon?</td><td><code>provide</code>/<code>inject</code></td><td>Tema di satu bagian dashboard</td></tr><tr><td>Apakah dipakai jauh terpisah dan mewakili fakta aplikasi?</td><td><b>Store Pinia</b></td><td>Status login, keranjang, daftar notifikasi</td></tr></tbody></table><p>Kesalahan paling umum adalah melompat ke baris terakhir karena "nanti pasti butuh". Prinsipnya: <b>naikkan tingkat state ketika sudah terasa sakit, bukan karena antisipasi</b> — memindahkan <code>ref</code> ke store hampir selalu murah, tetapi membongkar store yang terlalu besar tidak.</p>'
    },
    {
      type: 'example',
      title: 'Memasang Pinia: dua langkah, satu tempat',
      lang: 'javascript',
      output: false,
      code: `// src/main.js
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';

const app = createApp(App);

app.use(createPinia()); // 1) pasang Pinia
app.use(router);        // 2) biasanya router dipasang sesudahnya
app.mount('#app');

// src/stores/counter.js — siap dipakai komponen mana pun
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0);
  const double = computed(() => count.value * 2);
  function increment() { count.value++; }
  return { count, double, increment };
});`,
      explain: [
        '<code>app.use(createPinia())</code> harus dipanggil <b>sebelum</b> <code>app.mount()</code> — jika tidak, store pertama yang dipanggil akan melempar error bahwa Pinia belum dipasang.',
        'Fungsi <code>defineStore</code> diberi id unik (<code>counter</code>) yang dipakai Devtools untuk menamai store dan melacak asal perubahannya.',
        'Komponen tidak perlu menyimpan instance store — memanggil <code>useCounterStore()</code> saat dibuat akan mengembalikan store aktif.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Setup store: state, getters, actions dalam satu blok</h3><p>Pinia punya dua gaya penulisan; gaya <b>setup store</b> (fungsional) memakai API Composition yang sudah kamu kuasai sehingga tidak ada hal baru untuk dihafal. <code>state</code> adalah ref yang kamu kembalikan, <code>getters</code> adalah computed, dan <code>actions</code> adalah fungsi biasa — termasuk fungsi async. Di Pinia tidak ada konsep <i>mutation</i>: mengubah state cukup lewat action atau langsung dari komponen.</p><p>Hal yang paling sering mengejutkan pendatang baru: <b>mendestrukturisasi store memutus reaktivitas</b>. <code>const { count } = useCart()</code> mengambil angka sekali dan menyimpannya. Gunakan <code>storeToRefs</code> untuk bagian data, dan fungsi boleh diambil langsung.</p>'
    },
    {
      type: 'example',
      title: 'Satu store lengkap: state, getters, action async, dan cara membacanya',
      lang: 'javascript',
      output: false,
      code: `// src/stores/auth.js
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  // ——— state
  const user = ref(null);
  const token = ref('');
  const loading = ref(false);
  const error = ref('');

  // ——— getters (computed)
  const isLoggedIn = computed(() => Boolean(token.value && user.value));
  const displayName = computed(() => user.value?.name ?? 'Tamu');
  const initials = computed(() =>
    (user.value?.name ?? '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  );

  // ——— actions (boleh async)
  async function login(email, password) {
    loading.value = true;
    error.value = '';
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) throw new Error('Email atau kata sandi salah.');
      const data = await res.json();
      user.value = data.user;
      token.value = data.token;
    } catch (e) {
      error.value = e.message ?? 'Gagal terhubung ke server.';
      throw e;               // lempar lagi agar pemanggil bisa bereaksi
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    user.value = null;
    token.value = '';
  }

  return { user, token, loading, error, isLoggedIn, displayName, initials, login, logout };
});

// ——— Cara membaca di komponen
// const auth = useAuthStore();
// auth.isLoggedIn            // dibaca langsung seperti properti biasa
// const { initials } = storeToRefs(auth)   // ✅ ref aman
// const { logout } = auth                 // ✅ fungsi aman diambil langsung`,
      explain: [
        'Loading dan error berada di store sehingga tombol "Masuk" di header dan di halaman login menampilkan status yang sama, bukan dua salinan yang bisa tidak sinkron.',
        '<code>storeToRefs(auth)</code> hanya diperlukan untuk bagian state/getters; fungsi action boleh didestrukturisasi langsung karena tidak berbasis reaktivitas.',
        'Action meng-<code>throw</code> ulang error: pemanggil (misal komponen form) tetap bisa menampilkan pesan atau menutup modal, sementara store menyimpan statusnya sendiri.'
      ]
    },
    {
      type: 'example',
      title: 'Menggunakan store di komponen — dan cara yang salah',
      lang: 'html',
      output: false,
      code: `<!-- Header.vue -->
<script setup>
import { storeToRefs } from 'pinia';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

// ✅ Benar: state/getters lewat storeToRefs, fungsi langsung
const { isLoggedIn, displayName } = storeToRefs(auth);
</script>

<template>
  <header>
    <span v-if="isLoggedIn">Halo, {{ displayName }}</span>
    <button v-else @click="auth.login('dinda@mail.com', 'rahasia')">Masuk</button>
    <button v-if="isLoggedIn" @click="auth.logout()">Keluar</button>
  </header>
</template>

<!-- ❌ Salah: destrukturisasi biasa memutus reaktivitas -->
<script setup>
const { isLoggedIn } = useAuthStore();
// isLoggedIn kini boolean beku — tidak akan pernah berubah walau store berubah
</script>`,
      explain: [
        'Karena store bersifat singleton, dua komponen yang memanggil <code>useAuthStore()</code> menerima <b>objek store yang sama</b> — inilah sumber "data sinkron tanpa prop drilling".',
        'Devtools Pinia menampilkan isi store beserta pelaku perubahan; bila nama action tidak jelas, kualitas debugging turun drastis.',
        'Simpan nama store sebagai <code>const auth = useAuthStore()</code> — panggil fungsi itu di dalam <code>setup</code>, bukan di dalam <code>computed</code>/callback, agar tidak membangun instance baru.'
      ]
    },
    {
      type: 'example',
      title: 'Actions async: memisahkan status permintaan dari data',
      lang: 'javascript',
      output: false,
      code: `// src/stores/products.js
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useProductStore = defineStore('products', () => {
  const items = ref([]);
  const status = ref('idle');   // 'idle' | 'loading' | 'success' | 'error'
  const message = ref('');

  async function fetchAll() {
    if (status.value === 'loading') return;   // cegah permintaan ganda
    status.value = 'loading';
    message.value = '';
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Server merespons ' + res.status);
      items.value = await res.json();
      status.value = 'success';
    } catch (e) {
      status.value = 'error';
      message.value = e.message;
    }
  }

  function remove(id) {
    const i = items.value.findIndex((p) => p.id === id);
    if (i !== -1) items.value.splice(i, 1);   // optimistis, tanpa menunggu server
  }

  function reset() {
    items.value = [];
    status.value = 'idle';
    message.value = '';
  }

  return { items, status, message, fetchAll, remove, reset };
});

// Dipakai:
// const product = useProductStore();
// await product.fetchAll();
// product.status === 'loading' ? <Spinner/> : product.items`,
      explain: [
        'Status tunggal (<code>idle/loading/success/error</code>) menggantikan tiga boolean yang saling bertabrakan (<code>isLoading</code>, <code>isEmpty</code>, <code>hasError</code>).',
        'Guard di awal action mencegah pengguna menekan tombol dan memicu dua permintaan paralel yang saling menimpa hasil.',
        '<code>remove</code> bekerja optimistis: UI langsung responsif, dan bila ternyata server menolak, action penarik data bisa dipanggil ulang untuk menyinkronkan.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: dua komponen, satu store',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 14px; background: #f1f5f9; color: #0f172a; }
  .wrap { max-width: 760px; margin: 0 auto; }
  .row { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; }
  .card h5 { margin: 0 0 8px; font-size: 13px; color: #475569; }
  .store { background: #0f172a; color: #e2e8f0; border-radius: 10px; padding: 12px; margin-bottom: 10px;
           font-family: ui-monospace, monospace; font-size: 12.5px; white-space: pre-wrap; }
  .store b { color: #38bdf8; }
  button { padding: 7px 12px; border: 1px solid #2563eb; background: #2563eb; color: #fff;
           border-radius: 6px; cursor: pointer; font-size: 12.5px; font-weight: 600; }
  button.alt { background: #fff; color: #2563eb; }
  button:disabled { background: #cbd5e1; border-color: #cbd5e1; cursor: not-allowed; }
  .line { display: flex; gap: 6px; align-items: center; margin: 6px 0; flex-wrap: wrap; }
  .badge { background: #eef2ff; color: #3730a3; border-radius: 999px; padding: 3px 9px;
           font-size: 11.5px; font-weight: 700; }
  .badge.ok { background: #dcfce7; color: #166534; }
  .note { background: #fff; border-left: 3px solid #2563eb; padding: 8px 10px;
          border-radius: 6px; font-size: 12.5px; color: #475569; margin-top: 8px; }
</style>
</head>
<body>
<div class="wrap">
  <div class="store" id="store">store auth — (belum ada perubahan)</div>

  <div class="row">
    <div class="card">
      <h5>Header (komponen terpisah)</h5>
      <div class="line" id="hdr">Belum masuk.</div>
      <button id="btnLogin">Masuk</button>
      <button class="alt" id="btnLogout" disabled>Keluar</button>
    </div>
    <div class="card">
      <h5>Halaman Profil (komponen lain)</h5>
      <div class="line" id="prof">—</div>
      <div class="line" id="role">Role: —</div>
      <button class="alt" id="btnHapus" disabled>Hapus dari store</button>
    </div>
  </div>

  <div class="note">Kedua kartu tidak pernah saling mengimpor — keduanya hanya memanggil <b>useAuthStore()</b> yang sama.</div>
</div>

<script>
  // ——— mini store: satu objek dengan ref ala Vue
  function ref(v) { return { value: v }; }
  var store = { user: ref(null), token: ref('') };
  var loading = ref(false), error = ref('');

  function isLoggedIn() { return Boolean(store.token.value && store.user.value); }

  var log = [];

  function catat(t) {
    log.unshift(t); log = log.slice(0, 5);
    renderStore();
  }

  function renderStore() {
    document.getElementById('store').innerHTML =
      '<b>useAuthStore()</b>  ← objek yang sama untuk kedua komponen\\n' +
      'user:  ' + JSON.stringify(store.user.value) + '\\n' +
      'token: "' + (store.token.value || '') + '"\\n' +
      'loading: ' + loading.value + '   error: "' + (error.value || '') + '"' +
      (log.length ? '\\nlog: ' + log.join('  |  ') : '');

    var masuk = isLoggedIn();
    document.getElementById('hdr').innerHTML = masuk
      ? 'Halo, <span class="badge ok">' + store.user.value.name + '</span>'
      : 'Belum masuk.';
    document.getElementById('prof').innerHTML = masuk
      ? 'Nama: <span class="badge">' + store.user.value.name + '</span>'
      : '—';
    document.getElementById('role').textContent =
      'Role: ' + (masuk ? store.user.value.role : '—');

    document.getElementById('btnLogin').disabled = masuk || loading.value;
    document.getElementById('btnLogout').disabled = !masuk;
    document.getElementById('btnHapus').disabled = !masuk;
  }

  document.getElementById('btnLogin').onclick = function () {
    loading.value = true;
    setTimeout(function () {
      store.user.value = { name: 'Dinda', role: 'admin' };
      store.token.value = 'eyJhbGciOi...';
      loading.value = false;
      catat('auth.login() → state diperbarui');
      renderStore();
    }, 550);
  };

  document.getElementById('btnLogout').onclick = function () {
    store.user.value = null; store.token.value = '';
    catat('auth.logout() → kedua kartu ikut berubah');
    renderStore();
  };

  document.getElementById('btnHapus').onclick = function () {
    store.user.value = null;  // misal: salah satu komponen mengubah langsung
    catat('user = null di satu komponen → komponen lain ikut berubah (store singleton!)');
    renderStore();
  };

  renderStore();
</script>
</body>
</html>`,
      hint: 'Tekan "Masuk" lalu perhatikan kedua kartu berubah bersama meski tidak saling terhubung — itulah store singleton. Tombol merah memperlihatkan efek perubahan dari satu komponen ke komponen lain.'
    },
    {
      type: 'text',
      html: '<h3>Membagi store: satu domain, satu berkas</h3><p>Store yang memuat data pengguna, keranjang, tema, notifikasi, dan pengaturan tabel sekaligus menjadi tempat di mana semua orang mengedit file yang sama. Sebaliknya, <b>store mengikuti domain</b>: <code>stores/auth.js</code>, <code>stores/cart.js</code>, <code>stores/catalog.js</code>, <code>stores/ui.js</code>. Tiap file punya tugasnya sendiri, bisa diuji terpisah, dan konsekuensinya mudah dilacak.</p><p>Store boleh saling memanggil — <code>useCheckout()</code> dapat memanggil <code>useCartStore()</code> di dalam action-nya. Namun jangan membuat lingkaran: bila dua store memanggil satu sama lain di dalam <code>computed</code>-nya, kamu akan mendapat siklus render yang sulit dipatahkan.</p>'
    },
    {
      type: 'tip',
      title: 'Enam aturan penggunaan Pinia yang membuat hidup lebih mudah',
      text: '<ol><li><b>Sebutkan id store secara jelas</b> dan konsisten (misal <code>"cart"</code>) — dipakai Devtools dan persist plugin.</li><li><b>Simpan pemanggilan di <code>setup</code></b>: <code>const cart = useCartStore()</code>, bukan memanggil <code>useCartStore()</code> di dalam <code>computed</code>.</li><li><b><code>storeToRefs</code> untuk data, objek langsung untuk fungsi</b> — itulah aturan tunggal membaca store.</li><li><b>Taruh status request (loading/error) di store</b> bila lebih dari satu komponen menampilkan atau mengendalikannya.</li><li><b>Simpan aksi bisnis di action</b>, bukan di komponen — supaya logika yang sama berlaku di mana pun dipanggil.</li><li><b>Berikan action <code>reset()</code></b> untuk setiap store; berguna saat logout, ganti tenant, dan saat menguji.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan pemula Pinia',
      text: '<ul><li><b>Mendestrukturisasi store tanpa <code>storeToRefs</code></b> — nilai beku dan UI tidak pernah ikut berubah. Ini kesalahan nomor satu.</li><li><b>Memanggil <code>useXxxStore()</code> di luar <code>setup()</code> atau fungsi composable</b> — instance dibuat saat tidak ada konteks aktif, Pinia akan menolak.</li><li><b>Menjadikan seluruh state aplikasi global</b> — tabel 50 baris, filter kolom, dan modal tertutup seharusnya tetap lokal.</li><li><b>Mengubah state dari tempat acak tanpa nama aksi</b> — Devtools hanya bisa melacak perubahan yang lewat jalur jelas; beri fungsi bernama untuk setiap aksi penting.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Pinia', 'State manager resmi Vue (pengganti Vuex) berbasis Composition API dengan API state, getters, dan actions.'],
        ['Store (singleton)', 'Satu instance dipakai seluruh pemanggil — dasar sinkronisasi data lintas komponen.'],
        ['<code>defineStore</code>', 'Fungsi mendaftarkan store dengan id unik dan callback yang mengembalikan state, getters, actions.'],
        ['Setup store', 'Gaya penulisan berbasis fungsi (<code>ref</code>, <code>computed</code>, fungsi biasa) — gaya modern dan baku.'],
        ['<code>storeToRefs</code>', 'Mengubah bagian state/getters store menjadi ref agar tetap reaktif ketika didestrukturisasi.'],
        ['Action', 'Fungsi dalam store yang mengubah state; boleh async dan menjadi tempat aksi bisnis dikerjakan.'],
        ['Getter', 'Nilai turunan berbasis <code>computed</code> di dalam store; bisa menerima argumen lewat getter lain.'],
        ['Props drilling', 'Penerusan data lewat banyak level komponen hanya untuk sampai ke komponen yang membutuhkan.'],
        ['Domain', 'Wilayah masalah aplikasi (auth, cart, catalog) yang dipakai sebagai batas pembagian store.'],
        ['<code>reset()</code>', 'Action pengembalian state ke nilai awal — penting untuk logout, test, dan pemulihan kondisi.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>stores/theme.js</code> yang menyimpan mode terang/gelap dengan action <code>toggle()</code>, lalu pasang di dua tempat berbeda (toggle di header, label di sidebar) dan buktikan keduanya sinkron.</li><li>Tulis <code>stores/counter.js</code> lalu hapus <code>storeToRefs</code> di satu komponen — amati kapan nilainya berhenti mengikuti, dan jelaskan sebabnya dengan kata-katamu sendiri.</li><li>Petakan lima potongan state di proyekmu ke tiga kategori (lokal / provide / store) dan pertahankan sebanyak mungkin di kategori pertama.</li><li><b>Checkpoint:</b> kamu mampu memasang Pinia, menulis setup store lengkap dengan action async, membaca store dengan <code>storeToRefs</code>, serta memutuskan mana state yang layak global dan mana yang harus tetap lokal.</li></ol>'
    }
  ],
  recap: [
    'Naikkan state ke store hanya bila sudah dipakai di <b>beberapa cabang pohon yang jauh</b>; lokal dulu, lalu provide/inject, baru Pinia.',
    'Setup store memakai API Composition: <code>ref</code> = state, <code>computed</code> = getters, fungsi biasa = actions (boleh async).',
    'Store adalah <b>singleton</b> — dua komponen memanggil <code>useAuthStore()</code> akan memperoleh objek yang sama dan langsung sinkron.',
    'Baca state dengan <code>storeToRefs</code> dan fungsi langsung; menggabungkan status request (loading/error) di store bila lebih dari satu komponen membutuhkannya.'
  ]
});
