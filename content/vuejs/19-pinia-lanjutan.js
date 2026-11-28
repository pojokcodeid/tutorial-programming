/* ============================================================
   Pelajaran Vue.js — 19: Pinia: Store Lanjutan & Shopping Cart SPA
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'pinia-lanjutan',
  title: 'Pinia: Store Lanjutan & Shopping Cart SPA',
  chapter: 'State Management',
  duration: '16 menit',
  intro: [
    'Pelajaran Pinia sebelumnya membuat satu store berisi sedikit state, lalu dipakai dari beberapa komponen. Aplikasi yang mulai serius punya masalah baru: satu file store akhirnya menampung katalog produk, isi keranjang, sesi login, tema, dan status form sekaligus — sulit dicari, sulit diuji, dan salah memulihkan nilai saat halaman dimuat ulang. <b>Pinia Lanjutan berurusan dengan masalah itu</b>: bagaimana memecah state menjadi store per domain, menyambungkan satu store ke store lain, dan mengelola siklus hidupnya.',
    'Tiga pilar pelajaran ini adalah <b>store composition</b> (action atau getter sebuah store memanggil store lain), <b>action async</b> yang membawa status <code>loading</code> dan <code>error</code> agar tampilan selalu punya jawaban, serta <b>persist state</b> ke <code>localStorage</code> — lewat plugin resmi <code>pinia-plugin-persistedstate</code> atau tulisan sendiri bila hanya beberapa bidang yang perlu disimpan. Kita juga membahas strategi <code>$reset</code>, ulasan <code>storeToRefs</code>, dan inspeksi store lewat Vue Devtools.',
    'Pelajaran ini ditutup dengan <b>Mini Project Shopping Cart SPA</b>: dua store saling terhubung (product dan cart), menambah dan menghapus item, mengubah quantity, menghitung total, sampai status checkout — semuanya bisa dicoba langsung di simulasi interaktif.'
  ],
  objectives: [
    'Memecah state aplikasi menjadi store per domain (product, cart, auth) beserta batas tanggung jawab masing-masing',
    'Menyambungkan beberapa store lewat store composition dan menulis action async yang lengkap dengan status loading serta error',
    'Mempersistensikan sebagian state ke <code>localStorage</code> dengan plugin maupun tulisan sendiri, lalu me-resetnya secara tepat',
    'Membangun Mini Project Shopping Cart SPA: daftar produk, keranjang, quantity, total, dan status checkout'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Satu domain, satu store: product, cart, auth</h3><p>Pembagian store bukan soal selera, melainkan soal <b>siapa yang berhak mengubah apa</b>. Sebuah store layak dibuat ketika datanya punya siklus hidup dan aturan main sendiri; state yang hanya dipakai satu komponen sebaiknya tetap lokal. Pola paling lazim di aplikasi e-commerce sederhana:</p><table><thead><tr><th>Domain</th><th>Store</th><th>Isi state & action</th><th>Alasan dibuat global</th></tr></thead><tbody><tr><td>Katalog</td><td><code>products</code></td><td><code>items</code>, <code>loading</code>, <code>error</code>, <code>fetchProduk()</code>, <code>byId(id)</code></td><td>Dipakai halaman daftar, detail, dan keranjang sekaligus</td></tr><tr><td>Keranjang</td><td><code>cart</code></td><td><code>lines</code>, <code>totalHarga</code>, <code>tambah()</code>, <code>hapus()</code>, <code>checkoutState</code></td><td>Harus bertahan saat pengguna pindah halaman</td></tr><tr><td>Sesi</td><td><code>auth</code></td><td><code>token</code>, <code>user</code>, <code>login()</code>, <code>logout()</code></td><td>Dibaca router guard, header, dan action checkout</td></tr><tr><td>Preferensi</td><td><code>ui</code></td><td><code>darkMode</code>, <code>sidebarTerbuka</code></td><td>Hanya bila dipakai lintas halaman; kalau satu layar, biarkan lokal</td></tr></tbody></table><p>Perhatikan kolom terakhir: aturan praktisnya adalah <b>state global harus layak disimpan, layak dibagikan, dan layak di-reset</b>. Form pencarian sementara atau item yang sedang di-hover tidak memenuhi syarat itu.</p>'
    },
    {
      type: 'example',
      title: 'Store product: domain katalog dengan aksi async-nya sendiri',
      lang: 'javascript',
      output: false,
      code: `// src/stores/products.js — domain: katalog barang
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export const useProductStore = defineStore('products', () => {
  const items = ref([]);
  const loading = ref(false);
  const error = ref(null);

  const stokHabis = computed(() => items.value.filter((p) => p.stock === 0));

  async function fetchProduk() {
    loading.value = true;
    error.value = null;
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Server menjawab ' + res.status);
      items.value = await res.json();
    } catch (e) {
      error.value = e.message;
    } finally {
      loading.value = false; // selalu turun, sukses maupun gagal
    }
  }

  const byId = (id) => items.value.find((p) => p.id === id) || null;

  return { items, loading, error, stokHabis, fetchProduk, byId };
});`,
      explain: [
        'Semua urusan katalog — memuat, menyimpan, mencari berdasarkan id, sampai menghitung stok habis — berada di satu file, sehingga komponen cukup memanggil <code>fetchProduk()</code> tanpa mengulang logikanya.',
        'Status <code>loading</code> dan <code>error</code> ikut menjadi bagian store karena ketiganya dipakai lebih dari satu halaman; menaruhnya di komponen berarti menulis ulang untuk setiap tampilan.',
        'Blok <code>finally</code> menjamin tombol memuat selalu kembali aktif meski request gagal — pola ini wajib untuk setiap action async.'
      ]
    },
    {
      type: 'example',
      title: 'Store composition: cart memanggil product dan auth',
      lang: 'javascript',
      output: false,
      code: `// src/stores/cart.js — domain keranjang, memakai dua store lain
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { useProductStore } from './products';
import { useAuthStore } from './auth';

export const useCartStore = defineStore('cart', () => {
  const lines = ref([]);                 // [{ productId, qty }]
  const checkoutState = ref('idle');    // idle | processing | success | error

  const jumlahItem = computed(() => lines.value.reduce((n, l) => n + l.qty, 0));

  const totalHarga = computed(() => {
    const catalog = useProductStore();   // store lain dipanggil di dalam getter
    return lines.value.reduce((sum, l) => {
      const p = catalog.byId(l.productId);
      return sum + (p ? p.price * l.qty : 0);
    }, 0);
  });

  function tambah(productId, qty = 1) {
    const line = lines.value.find((l) => l.productId === productId);
    if (line) line.qty += qty;
    else lines.value.push({ productId, qty });
  }

  function ubahQty(productId, qty) {
    if (qty <= 0) return hapus(productId);
    const line = lines.value.find((l) => l.productId === productId);
    if (line) line.qty = qty;
  }

  const hapus = (productId) =>
    (lines.value = lines.value.filter((l) => l.productId !== productId));

  async function checkout() {
    const auth = useAuthStore();
    if (!auth.token) return void (checkoutState.value = 'error');
    checkoutState.value = 'processing';
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + auth.token },
        body: JSON.stringify({ items: lines.value, total: totalHarga.value })
      });
      if (!res.ok) throw new Error('Status ' + res.status);
      lines.value = [];
      checkoutState.value = 'success';
    } catch {
      checkoutState.value = 'error';
    }
  }

  function $reset() {
    lines.value = [];
    checkoutState.value = 'idle';
  }

  return { lines, checkoutState, jumlahItem, totalHarga, tambah, ubahQty, hapus, checkout, $reset };
});`,
      explain: [
        'Pemanggilan <code>useProductStore()</code> dan <code>useAuthStore()</code> dilakukan <i>di dalam</i> getter atau action, bukan di atas modul — pada saat itu Pinia sudah punya instance aktif sehingga tidak perlu diteruskan lewat argumen.',
        'Aliran datanya satu arah: cart membaca product untuk harga dan auth untuk token, sedangkan dua store lain tidak pernah tahu ada cart. Keterbalikan arah (product memanggil cart) membuat dependensi melingkar yang sulit diuji.',
        'Status <code>checkoutState</code> dipisah dari <code>loading</code> daftar produk karena keduanya mewakili antrean pekerjaan berbeda: tombol checkout tetap bisa dinilai saat katalog sedang memuat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Aturan store composition: aman, satu arah, tanpa melingkar</h3><p>Store composition adalah keunggulan Pinia: sebuah store boleh membaca dan memanggil store lain tanpa menyambungkannya lewat props atau provide/inject. Syaratnya ada tiga. <b>Pertama</b>, panggil <code>useXxxStore()</code> hanya di dalam badan fungsi (getter, action, atau callback) — memanggilnya di atas modul saat file dimuat akan gagal karena Pinia belum terpasang. <b>Kedua</b>, arahnya satu sisi: keranjang membaca katalog, bukan sebaliknya. <b>Ketiga</b>, jangan mengekspor instance hasil <code>useCartStore()</code> di level modul (<code>export const cart = useCartStore()</code>) — itu mengikat satu instance untuk seluruh aplikasi dan merusak urutan pemasangan di <code>main.js</code>.</p><p>Untuk kebutuhan lintas domain yang lebih terkontrol, pola umumnya adalah memindahkan logika ke composable, bukan menggabungkan semua store menjadi satu raksasa. Prinsip yang sama berlaku untuk data API: pelajaran berikutnya mengambilnya lewat composable, bukan menaruhnya semua di Pinia.</p>'
    },
    {
      type: 'example',
      title: 'Action async dengan loading, error, dan pengaman klik ganda',
      lang: 'javascript',
      output: false,
      code: `// src/stores/orders.js — status request menjadi bagian state
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useOrderStore = defineStore('orders', () => {
  const list = ref([]);
  const status = ref('idle');   // idle | loading | success | error
  const message = ref('');
  const saving = ref(false);    // status terpisah untuk aksi tulis

  async function muat() {
    status.value = 'loading';
    message.value = '';
    try {
      const res = await fetch('/api/orders');
      if (!res.ok) throw new Error('Server menjawab ' + res.status);
      list.value = await res.json();
      status.value = 'success';
    } catch (e) {
      status.value = 'error';
      message.value = e.message;   // disimpan agar bisa dirender kapan pun
    }
  }

  async function simpan(payload) {
    if (saving.value) return;     // pengaman: abaikan klik kedua
    saving.value = true;
    message.value = '';
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Gagal menyimpan (' + res.status + ')');
      list.value.unshift(await res.json());
    } catch (e) {
      message.value = e.message;
      throw e;                     // pemanggil tetap tahu aksinya gagal
    } finally {
      saving.value = false;
    }
  }

  return { list, status, message, saving, muat, simpan };
});`,
      explain: [
        'Ada dua penanda menunggu yang berbeda: <code>status</code> untuk memuat daftar dan <code>saving</code> untuk menyimpan satu baris, sehingga tampilan daftar tidak ikut berkedip saat tombol simpan ditekan.',
        'Pengaman <code>if (saving.value) return</code> mencegah pesanan ganda akibat klik dobel — jauh lebih sederhana daripada menonaktifkan tombol di banyak komponen sekaligus.',
        'Error tidak hanya ditangkap tetapi juga disimpan ke <code>message</code> agar bisa ditampilkan nanti, sementara <code>throw</code> ulang memperbolehkan komponen menampilkan pesannya sendiri.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Persist state: apa yang layak disimpan di localStorage</h3><p><code>localStorage</code> bertahan setelah tab ditutup, sedangkan Pinia hidup selama halaman terbuka. Karena itu persist adalah keputusan <b>selektif</b>: simpan yang memang harus pulang bersama pengguna, bukan segalanya.</p><table><thead><tr><th>Layak dipersist</th><th>Tidak layak</th></tr></thead><tbody><tr><td>Isi keranjang, tema, bahasa, filter terakhir, penanda langkah wizard</td><td>Status <code>loading</code> dan <code>error</code> — saat halaman dibuka ulang keduanya pasti basi</td></tr><tr><td>Bidang pilihan lewat <code>paths: ["lines"]</code></td><td>Hasil daftar API yang besar — memperlambat pembacaan dan cepat kedaluwarsa</td></tr><tr><td>Token sesi, dengan risiko keamanannya yang disadari</td><td>State mentah yang menempel di komponen, misal <code>isOpen</code> modal</td></tr></tbody></table><p>Dua cara menyimpannya: <b>plugin</b> <code>pinia-plugin-persistedstate</code> (konfigurasi deklaratif, mendukung <code>paths</code>, <code>storage</code>, dan filter pemulihan) atau <b>tulis sendiri</b> dengan <code>watch</code> ber-<code>deep</code> — pilihan kedua masuk akal bila hanya satu store dan tidak ingin dependensi tambahan. Yang perlu diingat: persist mengubah state menjadi data yang harus lolos <code>JSON</code>, jadi fungsi dan objek bersarang non-serializable tidak ikut tersimpan apa adanya.</p>'
    },
    {
      type: 'example',
      title: 'Persist dengan plugin resmi dan versi tulisan sendiri',
      lang: 'javascript',
      output: false,
      code: `// === A. Plugin pinia-plugin-persistedstate ===
// src/main.js
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createPersistedState } from 'pinia-plugin-persistedstate';
import App from './App.vue';

const pinia = createPinia();
pinia.use(createPersistedState({ storage: window.localStorage }));
createApp(App).use(pinia).mount('#app');

// src/stores/cart.js — cukup deklarasikan di opsi store ketiga
export const useCartStore = defineStore('cart', () => {
  const lines = ref([]);
  // ...state, getters, actions seperti biasa
  return { lines };
}, { persist: { paths: ['lines'] } });   // hanya lines yang disimpan

// === B. Tanpa plugin: tulis sendiri ===
const KEY = 'vue-toko-cart';

function muatKeranjang() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];                     // data rusak dianggap kosong
  }
}

export const useCartStore = defineStore('cart', () => {
  const lines = ref(muatKeranjang());

  watch(lines, (nilai) => localStorage.setItem(KEY, JSON.stringify(nilai)),
    { deep: true });               // mendeteksi perubahan objek di dalam array

  function $reset() {
    lines.value = [];
    localStorage.removeItem(KEY); // reset harus menghapus jejak persist
  }

  return { lines, $reset };
});`,
      explain: [
        'Plugin bekerja untuk seluruh store; pilihannya cukup satu objek <code>persist</code> per store, dan <code>paths</code> membatasi bidang yang benar-benar perlu ikut.',
        'Versi tulisan sendiri membaca sekali saat store dibuat, lalu menulis ulang setiap kali berubah lewat <code>watch</code> ber-<code>deep</code>. Ringkas, tapi kamu mengurus sendiri soal reset dan data rusak.',
        'Baris <code>localStorage.removeItem(KEY)</code> di dalam <code>$reset</code> menunjukkan aturan yang sering terlupa: reset tanpa menghapus persist akan menghidupkan lagi data lama saat halaman dibuka ulang.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Reset store dan pengingat storeToRefs</h3><p>Dua pertanyaan yang muncul di proyek nyata: bagaimana mengembalikan store ke kondisi awal (saat logout, selesai checkout, ganti penyewa, atau menjalankan test), dan bagaimana membaca state tanpa kehilangan reaktivitas.</p><table><thead><tr><th>Aspek</th><th>Options store: <code>$reset()</code></th><th>Setup store: versi manual</th></tr></thead><tbody><tr><td>Ketersediaan</td><td>Tersedia bawaan, memanggil ulang <code>state()</code></td><td><b>Tidak ada</b> — Pinia tidak tahu nilai awal tiap <code>ref</code></td></tr><tr><td>Penulisan</td><td>Cukup panggil <code>store.$reset()</code></td><td>Tulis fungsi <code>$reset()</code> sendiri lalu ikut di <code>return</code></td></tr><tr><td>Cakupan</td><td>Semua state ikut kembali, termasuk yang tidak diinginkan</td><td>Boleh memilih: kembalikan sebagian, hapus kunci persist, batalkan request</td></tr><tr><td>Catatan</td><td>State awal tidak boleh objek bersama — harus dibuat baru tiap pemanggilan</td><td>Kelupaan mengembalikan satu <code>ref</code> membuat reset terasa setengah jalan</td></tr></tbody></table><p>Untuk pembacaan state, <b><code>storeToRefs</code> dipakai ketika state didestrukturisasi</b>: <code>const { items, loading } = storeToRefs(store)</code> menjaga kedua ref tetap reaktif di template. Mengakses langsung lewat <code>store.items</code> di template juga aman, tetapi <code>const { items } = store</code> di <code><script setup></code> menyalin nilai dan memutus reaktivitasnya. Action dan getter tidak memerlukan <code>storeToRefs</code> — cukup <code>store.tambah()</code>.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: Shopping Cart SPA dengan tiga store',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 6px 12px; font-size: 12px;
          font-weight: 700; cursor: pointer; color: #334155; }
  .chip:hover { border-color: #2563eb; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .cols { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .card h4 { margin: 0 0 8px; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: #64748b; }
  .row { display: flex; align-items: center; gap: 7px; padding: 6px 0; border-bottom: 1px dashed #e2e8f0; font-size: 12.5px; }
  .row:last-child { border-bottom: 0; }
  .nm { flex: 1; }
  .pr { font-weight: 700; color: #1d4ed8; }
  .out { color: #94a3b8; font-size: 11px; }
  .btn { border: 0; border-radius: 6px; padding: 5px 9px; font-size: 12px; font-weight: 700; cursor: pointer; }
  .add { background: #2563eb; color: #fff; }
  .rm { background: #fee2e2; color: #b91c1c; font-size: 11px; }
  .btn:disabled { opacity: .45; cursor: not-allowed; }
  .q { width: 22px; height: 22px; border: 1px solid #cbd5e1; background: #fff; border-radius: 5px; cursor: pointer; font-weight: 700; }
  .muted { color: #94a3b8; font-size: 12px; padding: 8px 0; }
  .total { display: flex; justify-content: space-between; margin-top: 10px; font-size: 13px; }
  .total b { color: #1d4ed8; }
  .checkout { width: 100%; margin-top: 8px; padding: 9px; border: 0; border-radius: 6px; background: #16a34a;
              color: #fff; font-weight: 700; cursor: pointer; }
  .checkout:disabled { opacity: .5; cursor: not-allowed; }
  .badge { display: inline-block; padding: 1px 8px; border-radius: 9999px; font-size: 10px; font-weight: 800;
           color: #fff; background: #94a3b8; }
  .badge.processing { background: #f59e0b; } .badge.success { background: #16a34a; } .badge.error { background: #ef4444; }
  .err { color: #b91c1c; font-size: 12px; min-height: 15px; margin: 6px 0 0; }
  details { margin-top: 10px; background: #0f172a; border-radius: 6px; padding: 8px 10px; }
  summary { cursor: pointer; color: #38bdf8; font-size: 12px; font-weight: 700; }
  pre { margin: 8px 0 0; color: #94a3b8; font-family: monospace; font-size: 11px; white-space: pre-wrap; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #4ade80; }
  .prog { height: 6px; background: #1e293b; border-radius: 999px; margin-top: 6px; overflow: hidden; }
  .prog i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #22c55e, #4ade80); transition: width .3s; }
</style>
</head>
<body>
<h3>Shopping Cart SPA — product, cart, dan auth store</h3>
<div class="bar">
  <button class="chip" id="btnLogin">Auth: belum login</button>
  <button class="chip on" id="btnPersist">Persist: aktif</button>
  <button class="chip" id="btnReset">Reset store</button>
</div>
<div class="cols">
  <div class="card"><h4>product store</h4><div id="products"></div></div>
  <div class="card">
    <h4>cart store <span class="badge" id="cstate">idle</span></h4>
    <div id="cart"></div>
    <div class="total"><span>Total (<span id="count">0</span> item)</span><b id="total">Rp 0</b></div>
    <button class="checkout" id="btnCheckout">Checkout</button>
    <p class="err" id="err"></p>
  </div>
</div>
<details open><summary>Inspector store (seperti tab Pinia di Vue Devtools)</summary><pre id="inspector"></pre></details>
<div class="foot" id="foot">Belum ada aksi — mulai dari menambah produk.</div>
<div class="prog"><i id="progBar"></i></div>
<script>
  var storage = {};   // simulasi localStorage (aman untuk iframe offline)
  var state = {
    auth: { token: null, user: null },
    products: { items: [
      { id: 1, name: 'Kopi Susu Gula Aren', price: 24000, stock: 8 },
      { id: 2, name: 'Roti Sourdough', price: 38000, stock: 3 },
      { id: 3, name: 'Telur Ayam (10)', price: 32000, stock: 0 },
      { id: 4, name: 'Madu Hutan 250ml', price: 75000, stock: 5 }
    ] },
    cart: { lines: [], checkout: 'idle' }
  };
  var seen = {};
  var byId = (id) => state.products.items.filter((p) => p.id === id)[0];
  var rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID');
  var $ = (id) => document.getElementById(id);

  function step(key, pesan) {
    if (seen[key]) return;
    seen[key] = true;
    var n = Object.keys(seen).length;
    $('foot').innerHTML = pesan + '  ·  Langkah dicoba: <b>' + n + ' dari 6</b>';
    $('progBar').style.width = (n / 6 * 100) + '%';
  }

  function persist() {
    if ($('btnPersist').classList.contains('on')) {
      storage.cart = JSON.stringify(state.cart.lines);
      step('persist', 'Perubahan cart ditulis ke localStorage (simulasi)');
    }
  }

  function render() {
    var p = $('products');
    p.innerHTML = '';
    state.products.items.forEach((item) => {
      var row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = '<span class="nm">' + item.name +
        (item.stock === 0 ? ' <span class="out">(stok habis)</span>' : '') + '</span>' +
        '<span class="pr">' + rupiah(item.price) + '</span>';
      var b = document.createElement('button');
      b.className = 'btn add';
      b.textContent = '+ Keranjang';
      b.disabled = item.stock === 0;
      b.onclick = () => {
        var line = state.cart.lines.filter((l) => l.productId === item.id)[0];
        if (line) line.qty += 1;
        else state.cart.lines.push({ productId: item.id, qty: 1 });
        state.cart.checkout = 'idle';
        step('add', 'cart store memakai product store untuk menambah item');
        persist();
        render();
      };
      row.appendChild(b);
      p.appendChild(row);
    });

    var c = $('cart');
    c.innerHTML = '';
    if (!state.cart.lines.length) c.innerHTML = '<div class="muted">Keranjang kosong (empty state).</div>';
    state.cart.lines.forEach((l) => {
      var row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = '<span class="nm">' + byId(l.productId).name + '</span>' +
        '<button class="q" data-a="minus">−</button><b>' + l.qty + '</b>' +
        '<button class="q" data-a="plus">+</button><button class="btn rm" data-a="hapus">hapus</button>';
      row.querySelectorAll('button').forEach((b) => {
        b.onclick = () => {
          if (b.dataset.a === 'plus') l.qty += 1;
          else if (b.dataset.a === 'minus') l.qty -= 1;
          else step('hapus', 'Item dihapus dari cart store');
          if (b.dataset.a !== 'hapus') step('qty', 'Quantity diubah, total dihitung ulang oleh getter');
          if (l.qty <= 0 || b.dataset.a === 'hapus') {
            state.cart.lines = state.cart.lines.filter((x) => x.productId !== l.productId);
          }
          persist();
          render();
        };
      });
      c.appendChild(row);
    });

    $('count').textContent = state.cart.lines.reduce((n, l) => n + l.qty, 0);
    $('total').textContent = rupiah(state.cart.lines.reduce((s, l) => s + byId(l.productId).price * l.qty, 0));
    var badge = $('cstate');
    badge.textContent = state.cart.checkout;
    badge.className = 'badge ' + state.cart.checkout;
    $('btnCheckout').disabled = state.cart.checkout === 'processing';
    $('btnCheckout').textContent = state.cart.checkout === 'processing' ? 'Memproses…' : 'Checkout';
    $('btnLogin').textContent = state.auth.token ? 'Auth: ' + state.auth.user : 'Auth: belum login';
    $('btnLogin').className = state.auth.token ? 'chip on' : 'chip';
    $('inspector').textContent =
      'auth:     ' + JSON.stringify(state.auth) + '\\n' +
      'products: ' + state.products.items.length + ' produk, stok habis: ' +
        state.products.items.filter((i) => i.stock === 0).length + '\\n' +
      'cart:     ' + JSON.stringify(state.cart.lines) + '\\n' +
      'checkout: ' + state.cart.checkout + '\\n' +
      'storage:  ' + JSON.stringify(storage);
  }

  $('btnLogin').onclick = function () {
    if (state.auth.token) {
      state.auth = { token: null, user: null };
      state.cart.checkout = 'idle';
      $('err').textContent = '';
    } else {
      state.auth = { token: 'tkn-' + Math.random().toString(36).slice(2, 8), user: 'budi@example.id' };
      step('login', 'auth store menyimpan token yang dibaca action checkout');
    }
    render();
  };

  $('btnPersist').onclick = function () {
    this.classList.toggle('on');
    this.textContent = this.classList.contains('on') ? 'Persist: aktif' : 'Persist: mati';
    if (!this.classList.contains('on')) delete storage.cart;
    render();
  };

  $('btnReset').onclick = function () {
    state.cart = { lines: [], checkout: 'idle' };
    delete storage.cart;
    $('err').textContent = '';
    step('reset', 'Reset mengembalikan state sekaligus menghapus jejak persist');
    render();
  };

  $('btnCheckout').onclick = function () {
    var err = $('err');
    err.textContent = '';
    if (!state.cart.lines.length) {
      err.textContent = 'Keranjang kosong — tidak ada yang bisa dibayar.';
      return;
    }
    if (!state.auth.token) {
      state.cart.checkout = 'error';
      err.textContent = 'checkout() dibatalkan: auth store belum punya token (store composition).';
      render();
      return;
    }
    state.cart.checkout = 'processing';
    render();
    setTimeout(() => {
      state.cart = { lines: [], checkout: 'success' };
      delete storage.cart;
      step('checkout', 'Checkout sukses: cart dikosongkan dan status tersimpan di store');
      render();
    }, 900);
  };

  render();
</script>
</body>
</html>`,
      hint: 'Coba urutan menambah item, mengubah quantity, login, lalu checkout — perhatikan bagaimana cart store membaca auth store dan bagaimana inspector berubah mengikuti setiap aksi.'
    },
    {
      type: 'tip',
      title: 'Inspeksi store dengan Vue Devtools dan pemilihan persist',
      text: '<p>Pasang ekstensi <b>Vue Devtools</b>, lalu buka tab <b>Pinia</b>: setiap store tampil lengkap dengan state, getters, dan action, tersedia tombol <b>edit state</b> langsung (hot state) dan jejak perubahan di tab Timeline — sangat membantu saat total tidak cocok dan perlu diketahui aksi mana yang mengubah <code>lines</code>. Saat persist diaktifkan, tulis juga daftar kunci yang dipersist di komentar store: ketika skema berubah (misal <code>lines</code> kini berisi objek baru), pengguna dengan data lama tetap memakai format lama sampai kunci itu dibersihkan. Uji tiga skenario secara berkala: muat ulang halaman (persist), tekan reset (kembali ke awal), dan logout (state sesi ikut hilang).</p>'
    },
    {
      type: 'warn',
      title: 'Jangan jadikan semua state global',
      text: '<ul><li><b>State yang hanya dipakai satu komponen tidak layak global.</b> Nilai input pencarian, item yang sedang di-hover, atau status modal terbuka sebaiknya tetap <code>ref</code> lokal — dipindah ke store membuat komponen sulit dipakai ulang dan sulit diuji.</li><li><b>Store raksasa.</b> Satu file berisi produk, keranjang, login, tema, dan notifikasi berarti perubahan kecil mana pun menyentuh satu store yang sama; pecah per domain sebelum file melewati ± 200 baris.</li><li><b>Memanggil <code>useXxxStore()</code> di atas modul</b> atau menulis <code>export const cart = useCartStore()</code> — keduanya mengikat instance pada impor file dan gagal saat Pinia belum terpasang.</li><li><b>Setup store mengira <code>$reset</code> sudah tersedia.</b> Method itu hanya ada di Options store; untuk setup store tulis reset sendiri dan ingat menghapus kunci persist-nya.</li><li><b>Mempersist state mentah tanpa pikir panjang.</b> Token di <code>localStorage</code> mudah dibaca skrip lain, dan status <code>loading</code> yang tersimpan membuat tampilan aneh saat dibuka ulang.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Store per domain', 'Pemecahan state berdasarkan wilayah masalah (katalog, keranjang, sesi) sehingga setiap store punya data, aturan, dan siklus hidupnya sendiri.'],
        ['Store composition', 'Pola di mana action atau getter sebuah store memanggil store lain, misal <code>cart</code> membaca <code>products</code> dan <code>auth</code>.'],
        ['Action async', 'Action yang berjalan asinkron dan menaruh status <code>loading</code>/<code>error</code> ke state agar tampilan selalu punya jawaban.'],
        ['Persist state', 'Menyimpan sebagian state ke penyimpanan browser (biasanya <code>localStorage</code>) agar nilainya bertahan setelah halaman dibuka ulang.'],
        ['pinia-plugin-persistedstate', 'Plugin resmi Pinia yang mengurus persist secara deklaratif lewat opsi <code>persist</code>, termasuk pemilihan bidang dan penyimpanan.'],
        ['<code>$reset()</code>', 'Method bawaan Options store untuk mengembalikan seluruh state ke hasil awal <code>state()</code>; tidak tersedia otomatis pada setup store.'],
        ['storeToRefs', 'Helper yang mengubah properti store menjadi ref saat didestrukturisasi sehingga reaktivitasnya tidak hilang di template.'],
        ['Vue Devtools Pinia', 'Tab pada Vue Devtools yang menampilkan daftar store, mengedit state langsung, dan merekam perubahan di tab Timeline.'],
        ['Empty state', 'Tampilan untuk daftar tanpa isi (misal keranjang kosong), berbeda dari error state yang menandakan kegagalan.'],
        ['Siklus hidup state', 'Rentang waktu sebuah nilai hidup: dibuat, diubah, dipersist, sampai direset atau dihapus saat logout.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat tiga store — <code>products</code>, <code>cart</code>, dan <code>auth</code> — lalu tulis action <code>checkout()</code> yang membaca token dari store auth dan mengubah status checkout menjadi <code>processing</code>, <code>success</code>, atau <code>error</code>.</li><li>Tambahkan persist selektif pada keranjang: aktifkan <code>pinia-plugin-persistedstate</code> dengan <code>paths: ["lines"]</code>, lalu bandingkan dengan versi tulisan sendiri memakai <code>watch</code> ber-<code>deep</code>; catat perbedaan perilaku reset keduanya.</li><li>Uji tiga alur di Vue Devtools: (a) muat ulang halaman setelah menambah item, (b) tekan reset, (c) logout lalu mencoba checkout — pastikan tidak ada state basi yang tersisa.</li><li><b>Checkpoint:</b> kamu bisa memecah state menjadi store per domain, menyambungkan store lewat store composition, menulis action async dengan loading/error, serta memutuskan kapan state layak dipersist dan kapan ia harus tetap lokal.</li></ol>'
    }
  ],
  recap: [
    'Pecah state menurut <b>domain</b> (product, cart, auth): global hanya untuk data yang layak dibagikan, dipersist, dan direset — sisanya tetap lokal di komponen.',
    '<b>Store composition</b> dilakukan di dalam getter/action dengan arah satu sisi; action async wajib membawa status <code>loading</code>, pesan <code>error</code>, dan blok <code>finally</code>.',
    'Persist bersifat <b>selektif</b>: plugin <code>pinia-plugin-persistedstate</code> untuk konfigurasi deklaratif, <code>watch</code> tulisan sendiri bila hanya satu bidang.',
    '<code>$reset()</code> hanya ada di Options store; setup store menulis reset manual, dan reset yang benar ikut menghapus kunci persist-nya.'
  ]
});
