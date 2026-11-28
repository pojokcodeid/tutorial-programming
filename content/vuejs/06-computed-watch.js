/* ============================================================
   Pelajaran Vue.js — 06: computed(), watch(), dan watchEffect()
   (Roadmap Level 2 — bab Reactivity & Interaksi)
   ============================================================ */
'use strict';

window.VUE_LESSONS = window.VUE_LESSONS || [];

window.VUE_LESSONS.push({
  id: 'computed-watch',
  title: 'computed(), watch(), dan watchEffect()',
  chapter: 'Reactivity & Interaksi',
  duration: '15 menit',
  intro: [
    'Setelah menguasai <code>ref()</code> dan <code>reactive()</code>, pertanyaan berikutnya langsung muncul: bagaimana menampilkan nilai yang <i>selalu</i> mengikuti data lain — total belanja, sisa stok, daftar yang sudah difilter — tanpa menghitungnya ulang di sepuluh tempat berbeda? <b>computed(), watch(), dan watchEffect() adalah tiga jawaban Vue untuk tiga kebutuhan yang berbeda</b>: menghitung nilai turunan, bereaksi terhadap perubahan, dan menjalankan efek samping yang melacak dependensinya sendiri.',
    'Ketiganya bekerja di atas mesin reaktivitas yang sama. <code>computed()</code> mencatat dependensi saat getter dijalankan lalu menyimpan hasilnya sampai ada dependensi yang berubah. <code>watch()</code> menjalankan callback hanya ketika sumber yang kamu tentukan berubah. <code>watchEffect()</code> menjalankan callback segera, mencatat dependensi yang terbaca saat itu, lalu menjalankannya ulang otomatis setiap kali dependensi itu berubah.',
    'Pelajaran ini membaca ketiganya dari sisi praktis: kapan memakai mana, bagaimana menulis <code>watch</code> dengan sumber ref/getter/objek reactive, opsi <code>deep</code> dan <code>immediate</code>, sampai menyusun <b>Mini Project Shopping Cart</b> yang subtotal dan totalnya dihitung otomatis, lengkap dengan log pemantauan keranjang.'
  ],
  objectives: [
    'Membedakan peran <code>computed()</code>, <code>watch()</code>, dan <code>watchEffect()</code> serta memilih salah satu dari ketiganya berdasarkan kebutuhan nyata',
    'Membangun nilai turunan dengan <code>computed()</code>, termasuk bentuk getter/setter untuk data yang bisa dua arah',
    'Menuliskan <code>watch()</code> pada sumber berupa ref, getter, dan objek reactive lengkap dengan opsi <code>deep</code> serta <code>immediate</code>',
    'Menyusun Mini Project Shopping Cart: daftar produk, tambah/kurangi jumlah, subtotal, total belanja, dan pemantauan perubahan keranjang'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Derived state: nilai yang dihitung, bukan disimpan</h3><p>Data dalam aplikasi ada dua jenis. Yang <b>asli</b> kamu simpan di <code>ref</code>/<code>reactive</code> karena memang masuk dari luar: isi keranjang, keyword pencarian, status login. Yang <b>turunan</b> selalu bisa dihitung dari data asli: total belanja, jumlah item, daftar produk yang cocok dengan kata kunci. Nilai turunan sebaiknya tidak pernah disimpan dalam <code>ref</code> terpisah — kalau kamu menyimpannya, ada dua tempat yang bisa tidak sinkron. Di sinilah <code>computed()</code> bekerja.</p><table><thead><tr><th>Aspek</th><th><code>computed()</code></th><th>Method biasa (fungsi di template)</th></tr></thead><tbody><tr><td><b>Kapan dihitung</b></td><td>Hanya ketika dependensi berubah</td><td>Setiap render, berapa kali pun dipanggil</td></tr><tr><td><b>Cache</b></td><td>Ada — nilai lama dipakai ulang selama tidak ada perubahan</td><td>Tidak ada, dihitung dari nol tiap render</td></tr><tr><td><b>Keterbacaan</b></td><td>Nama seperti <code>totalBelanja</code> mencerminkan satu konsep</td><td>Logika tersebar di template</td></tr><tr><td><b>Cocok untuk</b></td><td>Nilai turunan, filter, formatting, validasi singkat</td><td>Logika sekali jalan: navigasi, reset, efek samping</td></tr></tbody></table><p>Singkatnya: <b>kalau hasilnya tergantung state lain dan kamu membutuhkannya di template, pakai <code>computed()</code>.</b></p>'
    },
    {
      type: 'example',
      title: 'computed(): total belanja yang selalu sinkron',
      lang: 'html',
      output: false,
      code: `<!-- src/components/CartSummary.vue -->
<template>
  <ul>
    <li v-for="item in items" :key="item.id">
      {{ item.name }} — {{ item.qty }} x Rp {{ item.price.toLocaleString('id-ID') }}
    </li>
  </ul>
  <p>Jumlah item: {{ jumlahItem }}</p>
  <p>Total: Rp {{ totalBelanja.toLocaleString('id-ID') }}</p>
  <button @click="tambah(1)">+ Kopi Susu</button>
</template>

<script setup>
import { ref, computed } from 'vue';

const items = ref([
  { id: 1, name: 'Kopi Susu', price: 24000, qty: 2 },
  { id: 2, name: 'Roti Bakar', price: 18000, qty: 1 },
  { id: 3, name: 'Teh Manis', price: 12000, qty: 4 }
]);

// Nilai turunan — dihitung ulang hanya ketika items berubah
const totalBelanja = computed(() =>
  items.value.reduce((sum, item) => sum + item.price * item.qty, 0)
);

const jumlahItem = computed(() =>
  items.value.reduce((sum, item) => sum + item.qty, 0)
);

function tambah(id) {
  const item = items.value.find((i) => i.id === id);
  item.qty += 1;
}
</script>`,
      explain: [
        'Getter <code>computed</code> berjalan sekali, lalu hasilnya disimpan; render berikutnya memakai nilai cache tersebut selama <code>items</code> tidak berubah.',
        'Tidak ada <code>totalBelanja.value = ...</code> di mana pun — nilai itu <i>murni turunan</i>, sehingga mustahil tidak sinkron dengan keranjang.',
        'Method <code>tambah()</code> mengubah state asli; perubahan itu menandai <code>totalBelanja</code> dan <code>jumlahItem</code> sebagai kotor sehingga Vue menghitungnya lagi tepat satu kali.'
      ]
    },
    {
      type: 'example',
      title: 'Computed dengan getter dan setter: nilai yang bisa dua arah',
      lang: 'javascript',
      output: false,
      code: `// Dipakai bersama v-model pada input nama lengkap
import { ref, computed } from 'vue';

const namaDepan = ref('Budi');
const namaBelakang = ref('Santoso');

const namaLengkap = computed({
  // dibaca saat template merender {{ namaLengkap }}
  get: () => namaDepan.value + ' ' + namaBelakang.value,
  // dipanggil saat v-model menulis nilai baru
  set: (nilai) => {
    const bagian = nilai.trim().split(' ').filter(Boolean);
    namaDepan.value = bagian[0] || '';
    namaBelakang.value = bagian.slice(1).join(' ');
  }
});

// Hasil: mengetik "Siti Rahayu" pada input
// → namaDepan = 'Siti', namaBelakang = 'Rahayu'`,
      explain: [
        'Sebuah <code>computed</code> biasa bersifat read-only; memberinya objek <code>{ get, set }</code> membuatnya bisa dipakai oleh <code>v-model</code>.',
        'Setter menerima satu nilai mentah lalu mendistribusikannya kembali ke state asli — pola ini berguna ketika satu field form merepresentasikan dua sumber data.',
        'Hindari setter yang menulis ke dependensi yang dibaca getter-nya sendiri tanpa jaminan perbedaan nilai; itu memicu loop update yang tidak berhenti.'
      ]
    },
    {
      type: 'text',
      html: '<h3>watch(): bereaksi ketika sesuatu berubah</h3><p><code>computed()</code> menjawab "apa nilainya?". <code>watch()</code> menjawab "apa yang harus saya lakukan saat nilainya berubah?" — menyimpan ke localStorage, mengirim request, menampilkan toast, mengganti judul halaman. Callback-nya menerima <i>nilai baru</i>, <i>nilai lama</i>, dan objek <code>onCleanup</code> untuk membatalkan pekerjaan yang belum selesai.</p><table><thead><tr><th>Sumber <code>watch</code></th><th>Contoh</th><th>Catatan</th></tr></thead><tbody><tr><td><b>Ref</b></td><td><code>watch(keyword, cb)</code></td><td>Callback mendapatkan nilai barunya langsung</td></tr><tr><td><b>Getter</b></td><td><code>watch(() => a.value + b.value, cb)</code></td><td>Untuk gabungan beberapa ref; baca semua nilai di dalam fungsi</td></tr><tr><td><b>Objek reactive</b></td><td><code>watch(profil, cb)</code></td><td>Perubahan properti anak terdeteksi otomatis</td></tr><tr><td><b>Beberapa sumber</b></td><td><code>watch([a, b], cb)</code></td><td>Callback menerima dua nilai baru sebagai array</td></tr></tbody></table><p>Dua opsi paling sering dipakai: <b><code>immediate: true</code></b> menjalankan callback sekali saat komponen dipasang (berguna untuk memuat data awal), dan <b><code>deep: true</code></b> menyuruh Vue menyelururi objek bersarang yang sebenarnya tidak pernah kamu ganti secara langsung.</p>'
    },
    {
      type: 'example',
      title: 'watch(): nilai baru, nilai lama, dan immediate',
      lang: 'javascript',
      output: false,
      code: `import { ref, watch } from 'vue';

const keyword = ref('');
const hasil = ref([]);
const statusMemuat = ref(false);

// 1) Sumber ref — callback menerima (nilaiBaru, nilaiLama)
watch(keyword, (nilaiBaru, nilaiLama) => {
  if (nilaiBaru === nilaiLama) return;
  console.log('Pencarian:', nilaiLama, '->', nilaiBaru);
});

// 2) Sumber getter — nilai harus dibaca dari .value di dalam fungsi
watch(
  () => keyword.value.trim().length,
  (panjang) => console.log('Panjang kata kunci:', panjang)
);

// 3) immediate: callback berjalan sekali saat komponen dibuat,
//    sehingga daftar awal tidak perlu dimuat lewat cara lain
watch(keyword, async (nilaiBaru) => {
  statusMemuat.value = true;
  hasil.value = await cariProduk(nilaiBaru);
  statusMemuat.value = false;
}, { immediate: true });`,
      explain: [
        'Tanpa <code>immediate</code>, callback hanya berjalan pada perubahan <i>berikutnya</i> — data awal harus diambil di <code>onMounted</code> sehingga logika tersebar di dua tempat.',
        'Getter sumber dipanggil ulang setiap kali Vue mengecek perubahan; karena itu isinya harus murah dan bebas efek samping.',
        '<code>oldValue</code> pada kasus objek bersarang menunjuk objek yang sama (sudah dimutasi) — nilai lama yang benar-benar butuh disalin harus di-clone saat pendaftaran.'
      ]
    },
    {
      type: 'text',
      html: '<h3>watchEffect() dan aturan memilih ketiganya</h3><p><code>watchEffect()</code> menjalankan callback seketika, lalu mencatat semua reactive property yang terbaca selama callback berjalan sebagai dependensi. Kamu tidak menulis sumber sama sekali. Trade-off-nya: kamu tidak mendapatkan nilai lama, tidak bisa menunda eksekusi pertama, dan dependensi yang tidak terbaca (misalnya properti yang baru dibaca setelah kondisi tertentu) tidak ikut dipantau.</p><table><thead><tr><th>Kebutuhan</th><th>Pilihan</th><th>Alasan</th></tr></thead><tbody><tr><td><b>Menampilkan nilai turunan</b></td><td><code>computed()</code></td><td>Dibaca template, tidak ada efek samping</td></tr><tr><td><b>Reaksi terhadap perubahan tertentu</b></td><td><code>watch()</code></td><td>Sumber jelas, ada nilai lama dan kontrol timing</td></tr><tr><td><b>Menjalankan efek yang membaca banyak state</b></td><td><code>watchEffect()</code></td><td>Dependensi dilacak otomatis, kode lebih ringkas</td></tr><tr><td><b>Menyimpan/mengirim hasil</b></td><td><code>watch()</code></td><td>Biasanya butuh nilai lama, jeda, atau pembatalan</td></tr></tbody></table><p>Aturan praktis: <b>mulai dari <code>computed</code></b>; kalau tidak ada nilai yang dibaca tapi ada pekerjaan yang harus dijalankan, pakai <b><code>watch</code></b>; pakai <b><code>watchEffect</code></b> hanya bila daftar dependensinya memang berubah-ubah mengikuti alur callback.</p>'
    },
    {
      type: 'example',
      title: 'Deep watch, watchEffect, dan pembersihan efek',
      lang: 'javascript',
      output: false,
      code: `import { reactive, ref, watch, watchEffect, onScopeDispose } from 'vue';

const alamat = reactive({ jalan: 'Jl. Merdeka 12', kota: 'Bandung' });
const metode = ref('kurir');

// deep: objek dimutasi di tempat, jadi Vue harus menyelururi anaknya
watch(alamat, (nilai) => {
  simpanAlamat(nilai);
}, { deep: true });

// Alternatif yang lebih murah: pantau hanya properti yang relevan
// watch(() => alamat.kota, (kota) => simpanAlamat({ ...alamat, kota }));

// watchEffect: dependensi dilacak otomatis saat callback berjalan
watchEffect((onCleanup) => {
  const judul = 'Kirim via ' + metode.value + ' ke ' + alamat.kota;
  document.title = judul;

  const timer = setInterval(() => kirimPing(judul), 60000);
  onCleanup(() => clearInterval(timer)); // dijalankan sebelum efek berikutnya
});

onScopeDispose(() => console.log('komponen dilepas, efek dibersihkan'));`,
      explain: [
        '<code>deep</code> membuat Vue menyelururi seluruh isi objek — pada objek besar harganya mahal; memantau lewat getter properti spesifik selalu lebih hemat.',
        'Pada <code>watchEffect</code>, <code>metode</code> dan <code>alamat.kota</code> menjadi dependensi hanya karena dibaca di dalam callback; tidak ada daftar dependensi yang ditulis manual.',
        '<code>onCleanup</code> memastikan interval lama dibatalkan sebelum efek berjalan lagi — inilah cara menangani timer, request, dan listener agar tidak bocor.'
      ]
    },
    {
      type: 'example',
      title: 'Mini Project: Shopping Cart dengan subtotal, total, dan watch',
      lang: 'html',
      output: false,
      code: `<!-- src/App.vue — Mini Project: Shopping Cart -->
<script setup>
import { reactive, ref, computed, watch } from 'vue';

const produk = ref([
  { id: 1, nama: 'Kopi Susu', harga: 24000 },
  { id: 2, nama: 'Roti Bakar', harga: 18000 },
  { id: 3, nama: 'Teh Manis', harga: 12000 },
  { id: 4, nama: 'Kentang Goreng', harga: 21000 }
]);

const keranjang = reactive({ isi: [] }); // { id, nama, harga, qty }

function tambah(p) {
  const ada = keranjang.isi.find((i) => i.id === p.id);
  if (ada) ada.qty += 1;
  else keranjang.isi.push({ ...p, qty: 1 });
}

function kurangi(id) {
  const idx = keranjang.isi.findIndex((i) => i.id === id);
  if (idx === -1) return;
  keranjang.isi[idx].qty -= 1;
  if (keranjang.isi[idx].qty <= 0) keranjang.isi.splice(idx, 1);
}

// Subtotal per baris dan total keseluruhan: keduanya turunan
const rincian = computed(() =>
  keranjang.isi.map((i) => ({ ...i, subtotal: i.harga * i.qty }))
);
const jumlahItem = computed(() => keranjang.isi.reduce((s, i) => s + i.qty, 0));
const totalBelanja = computed(() => rincian.value.reduce((s, i) => s + i.subtotal, 0));
const ongkir = computed(() => (totalBelanja.value >= 100000 ? 0 : 15000));

// Watch: mencatat setiap perubahan keranjang untuk audit
const riwayat = ref([]);
watch(
  () => [totalBelanja.value, jumlahItem.value],
  ([total, jumlah]) => {
    riwayat.value.unshift(
      'Total Rp ' + total.toLocaleString('id-ID') + ' (' + jumlah + ' item)'
    );
    localStorage.setItem('keranjang', JSON.stringify(keranjang.isi));
  },
  { immediate: true }
);
</script>

<template>
  <button v-for="p in produk" :key="p.id" @click="tambah(p)">
    + {{ p.nama }} (Rp {{ p.harga.toLocaleString('id-ID') }})
  </button>

  <ul>
    <li v-for="i in rincian" :key="i.id">
      {{ i.nama }} × {{ i.qty }} = Rp {{ i.subtotal.toLocaleString('id-ID') }}
      <button @click="kurangi(i.id)">kurangi</button>
    </li>
    <li v-if="!rincian.length">Keranjang masih kosong.</li>
  </ul>

  <p>Jumlah item: {{ jumlahItem }}</p>
  <p>Total: Rp {{ totalBelanja.toLocaleString('id-ID') }}</p>
  <p>Ongkir: {{ ongkir === 0 ? 'Gratis' : 'Rp ' + ongkir.toLocaleString('id-ID') }}</p>

  <ol><li v-for="(r, idx) in riwayat" :key="idx">{{ r }}</li></ol>
</template>`,
      explain: [
        'State asli hanya satu: <code>keranjang.isi</code>. Rincian, jumlah item, total, dan ongkir semuanya <code>computed</code> sehingga tidak pernah menyimpang dari isi keranjang.',
        '<code>watch</code> dipasang pada tuple <code>[total, jumlah]</code> — dua nilai turunan sekaligus, jadi satu callback cukup untuk logging dan penyimpanan.',
        'Opsi <code>immediate</code> membuat riwayat terisi saat pertama kali render, dan <code>localStorage</code> menyimpan state supaya keranjang tidak hilang saat halaman dimuat ulang.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Shopping Cart — subtotal, total, dan deteksi perubahan',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .wrap { display: flex; gap: 10px; }
  .col { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .prod { display: flex; align-items: center; justify-content: space-between; gap: 6px;
          border: 1px dashed #cbd5e1; border-radius: 6px; padding: 6px 8px; margin-bottom: 6px; }
  .prod b { font-size: 13px; }
  .prod span { color: #64748b; font-size: 12px; }
  button { border: 1px solid #2563eb; background: #2563eb; color: #fff; border-radius: 6px;
           padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer; }
  button.minus { background: #fff; color: #2563eb; }
  button:disabled { opacity: .4; cursor: not-allowed; }
  .cart li { display: flex; align-items: center; justify-content: space-between; gap: 6px;
             list-style: none; border-bottom: 1px solid #f1f5f9; padding: 5px 0; font-size: 12.5px; }
  .cart { margin: 0; padding: 0; }
  .empty { color: #94a3b8; font-size: 12.5px; }
  .totals { margin-top: 8px; border-top: 2px solid #e2e8f0; padding-top: 6px; font-size: 12.5px; }
  .totals div { display: flex; justify-content: space-between; padding: 2px 0; }
  .totals .big { font-weight: 800; font-size: 14px; color: #2563eb; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px;
           font-weight: 700; color: #fff; background: #8b5cf6; margin-bottom: 6px; }
  #log { font-family: ui-monospace, monospace; font-size: 11.5px; background: #0f172a;
         color: #94a3b8; border-radius: 6px; padding: 8px; min-height: 64px; max-height: 110px; overflow: auto; }
  #log b { color: #38bdf8; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Shopping Cart: nilai turunan (computed) & pemantauan (watch)</h3>
<div class="wrap">
  <div class="col">
    <h4>Daftar produk</h4>
    <div id="products"></div>
  </div>
  <div class="col">
    <span class="badge">Keranjang</span>
    <ul class="cart" id="cart"></ul>
    <div class="totals" id="totals"></div>
  </div>
</div>
<div class="col" style="margin-top:10px">
  <h4>Log watch(keranjang, { immediate: true })</h4>
  <div id="log"></div>
</div>
<div class="foot" id="foot">Ubah jumlah minimal satu produk untuk melihat computed dan watch bekerja.</div>
<script>
  var PRODUK = [
    { id: 1, nama: 'Kopi Susu', harga: 24000 },
    { id: 2, nama: 'Roti Bakar', harga: 18000 },
    { id: 3, nama: 'Teh Manis', harga: 12000 },
    { id: 4, nama: 'Kentang Goreng', harga: 21000 }
  ];
  var cart = [];
  var logs = [];
  var watched = 0;

  function rupiah(n) { return 'Rp ' + n.toLocaleString('id-ID'); }

  function qtyOf(id) {
    var found = cart.filter(function (i) { return i.id === id; });
    return found.length ? found[0].qty : 0;
  }

  // computed: hanya dihitung ulang ketika cart berubah
  function subtotalOf(id) { var p = PRODUK.filter(function (x) { return x.id === id; })[0]; return p.harga * qtyOf(id); }
  function totalBelanja() { return cart.reduce(function (s, i) { return s + i.harga * i.qty; }, 0); }
  function jumlahItem() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function ongkir() { return totalBelanja() >= 100000 ? 0 : 15000; }

  function addLog(teks) {
    logs.unshift(teks);
    if (logs.length > 6) logs.pop();
    watched++;
    document.getElementById('log').innerHTML = logs.map(function (l) { return l; }).join('<br>');
  }

  function change(id, delta) {
    var idx = -1;
    cart.forEach(function (i, n) { if (i.id === id) idx = n; });
    var p = PRODUK.filter(function (x) { return x.id === id; })[0];
    if (delta > 0) {
      if (idx === -1) cart.push({ id: p.id, nama: p.nama, harga: p.harga, qty: 1 });
      else cart[idx].qty += 1;
    } else if (idx > -1) {
      cart[idx].qty -= 1;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
    }
    addLog('watch: total = <b>' + rupiah(totalBelanja()) + '</b> · jumlah = ' + jumlahItem());
    render();
  }

  function render() {
    document.getElementById('products').innerHTML = PRODUK.map(function (p) {
      var q = qtyOf(p.id);
      return '<div class="prod"><div><b>' + p.nama + '</b><br><span>' + rupiah(p.harga) + '</span></div>' +
        '<div style="display:flex;gap:4px;align-items:center">' +
        '<button class="minus" data-id="' + p.id + '" data-d="-1"' + (q === 0 ? ' disabled' : '') + '>−</button>' +
        '<b style="min-width:14px;text-align:center">' + q + '</b>' +
        '<button data-id="' + p.id + '" data-d="1">+</button></div></div>';
    }).join('');

    var cartHtml = cart.map(function (i) {
      return '<li><span>' + i.nama + ' × ' + i.qty + '</span>' +
        '<span><b>' + rupiah(i.harga * i.qty) + '</b></span>' +
        '<button class="minus" data-id="' + i.id + '" data-d="-1">−</button></li>';
    }).join('');
    document.getElementById('cart').innerHTML = cartHtml || '<li class="empty">Keranjang masih kosong.</li>';

    var sub = totalBelanja();
    document.getElementById('totals').innerHTML =
      '<div><span>Jumlah item (computed)</span><span>' + jumlahItem() + '</span></div>' +
      '<div><span>Subtotal (computed)</span><span>' + rupiah(sub) + '</span></div>' +
      '<div><span>Ongkir (computed, gratis ≥ 100.000)</span><span>' + (ongkir() === 0 ? 'Gratis' : rupiah(ongkir())) + '</span></div>' +
      '<div class="big"><span>Total belanja</span><span>' + rupiah(sub + ongkir()) + '</span></div>';

    document.getElementById('foot').innerHTML =
      'Perubahan keranjang terdeteksi: <b>' + watched + '</b> kali · ' +
      (watched === 0 ? 'coba tekan tombol + pada salah satu produk.' : 'nilai total selalu ikut berubah tanpa dihitung manual.');

    document.querySelectorAll('button[data-id]').forEach(function (b) {
      b.onclick = function () { change(parseInt(b.dataset.id, 10), parseInt(b.dataset.d, 10)); };
    });
  }

  addLog('watch: inisialisasi (immediate) — total = <b>' + rupiah(totalBelanja()) + '</b>');
  watched = 0;
  render();
</script>
</body>
</html>`,
      hint: 'Tambah dan kurangi beberapa produk, lalu perhatikan subtotal, ongkir, dan total belanja berubah otomatis — dan setiap perubahan tercatat di log watch di bawah.'
    },
    {
      type: 'tip',
      title: 'Urutan berpikir yang menghemat kode',
      text: '<ol><li><b>Apakah nilainya turunan dari state lain?</b> Pakai <code>computed()</code> — jangan pernah menyimpan salinan total, jumlah, atau hasil filter di <code>ref</code>.</li><li><b>Apakah ada pekerjaan saat nilai berubah?</b> Pakai <code>watch()</code> dengan sumber sesingkat mungkin, agar dependensinya jelas.</li><li><b>Apakah efeknya membaca banyak state sekaligus?</b> Baru <code>watchEffect()</code>, dan siapkan <code>onCleanup</code> untuk timer maupun request.</li></ol><p>Coba selalu tulis <code>computed</code> lebih dulu; sering kali kebutuhan "watch" ternyata selesai oleh nilai turunan yang sudah ada.</p>'
    },
    {
      type: 'warn',
      title: 'Jebakan computed dan watch yang paling sering muncul',
      text: '<ul><li><b>Computed dengan efek samping.</b> Getter yang <code>console.log</code>, memanggil API, atau mengubah state lain membuat debuging sulit dan bisa loop. Getter harus murni.</li><li><b>Computed yang di-assign.</b> <code>total.value = 5</code> akan error: hanya computed dengan <code>set</code> yang boleh ditulis.</li><li><b>Menyimpan hasil di <code>ref</code> lalu lupa sinkron.</b> <code>const total = ref(0)</code> yang diperbarui manual adalah sumber bug nomor satu — pindahkan ke <code>computed</code>.</li><li><b><code>watch</code> tanpa dependensi jelas.</b> Menaruh logika berat di callback yang berjalan tiap ketikan membuat UI terasa tersendat; tambahkan <code>watch</code> terpisah dengan debounce bila perlu.</li><li><b>Mengandalkan nilai lama pada objek <code>deep</code>.</b> Karena objek dimutasi di tempat, <code>oldValue</code> sering sama dengan nilai baru — salin (clone) state lama bila benar-benar dibutuhkan.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Derived state', 'Nilai yang dihitung dari state lain, bukan disimpan sendiri; di Vue diwakili oleh <code>computed()</code>.'],
        ['Computed property', 'Ref read-only hasil <code>computed()</code> yang menyimpan cache selama dependensinya tidak berubah.'],
        ['Getter', 'Fungsi yang hanya membaca nilai; pada computed, getter inilah yang dijalankan Vue untuk menghasilkan nilai.'],
        ['Setter', 'Bagian objek computed <code>{ get, set }</code> yang dipanggil ketika nilai ditulis dari luar, misal oleh <code>v-model</code>.'],
        ['Watch', 'API Vue untuk menjalankan callback setiap kali sumber reaktif tertentu berubah, lengkap dengan nilai lama.'],
        ['Watch source', 'Sumber yang dipantau watch: sebuah ref, fungsi getter, objek reactive, atau array berisi beberapa sumber.'],
        ['Deep watch', 'Opsi <code>deep: true</code> yang membuat perubahan properti bersarang di dalam objek ikut terdeteksi.'],
        ['Immediate watch', 'Opsi <code>immediate: true</code> yang menjalankan callback sekali segera saat pendaftaran, bukan menunggu perubahan.'],
        ['WatchEffect', 'API yang menjalankan callback langsung lalu melacak semua dependensi yang terbaca selama callback berjalan.'],
        ['Dependency tracking', 'Mekanisme Vue yang mencatat reactive property mana yang dibaca saat render/efek berjalan sehingga tahu apa yang harus diperbarui.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat daftar belanja berisi lima item dengan harga dan jumlah; tulis <code>computed</code> untuk total, jumlah item, dan item termahal, lalu pastikan ketiganya ikut berubah ketika jumlah salah satu item diedit.</li><li>Tulis satu <code>watch</code> dengan sumber getter yang menggabungkan dua ref (misal <code>lebar</code> dan <code>tinggi</code>), lengkap dengan <code>immediate: true</code>, dan jelaskan apa yang terjadi pada baris pertama saat komponen dimuat.</li><li>Modifikasi Mini Project Shopping Cart: tambahkan ongkir gratis untuk pembelian minimal Rp 100.000 (semua nilai turunan), lalu simpan isi keranjang ke <code>localStorage</code> di dalam <code>watch</code> dan muat kembali saat halaman dibuka.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan kapan <code>computed</code>, <code>watch</code>, dan <code>watchEffect</code> masing-masing dipakai, menulis watch dengan opsi <code>deep</code>/<code>immediate</code>, serta menyusun keranjang belanja yang totalnya dihitung otomatis dan terpantau.</li></ol>'
    }
  ],
  recap: [
    '<b>computed()</b> untuk nilai turunan: dihitung dari state lain, disimpan dalam cache, dan hanya dihitung ulang ketika dependensinya berubah — tidak pernah menyimpan salinan manual.',
    '<b>watch()</b> untuk reaksi: beri sumber berupa ref, getter, atau objek reactive, lalu pakai <code>immediate</code> untuk data awal dan <code>deep</code> bila objek dimutasi di tempat.',
    '<b>watchEffect()</b> melacak dependensi secara otomatis saat callback berjalan; cocok untuk efek yang membanyak state, dengan <code>onCleanup</code> untuk membatalkan timer atau request.',
    'Mini Project Shopping Cart memakai satu state asli (isi keranjang), beberapa <code>computed</code> (subtotal, jumlah, total, ongkir), dan satu <code>watch</code> untuk mencatat sekaligus menyimpan perubahan.'
  ]
});
