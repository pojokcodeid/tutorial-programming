/* ============================================================
   Pelajaran Nuxt — 13: Mutation, Form & Validasi
   (Roadmap Level 4 — bab Data Fetching & State)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'mutation-form',
  title: 'Mutation, Form & Validasi',
  chapter: 'Data Fetching & State',
  duration: '21 menit',
  intro: [
    'Halaman yang hanya menampilkan data belum menyentuh separuh pekerjaan aplikasi nyata. Ada form yang harus memvalidasi isian, request yang harus membawa cookie pengunjung, server route yang harus menolak nilai aneh, dan daftar yang menjadi usang begitu tulisan baru tersimpan. <b>Inilah sisi menulis data, atau mutation, yang menjadi pasangan alami dari pelajaran sebelumnya.</b>',
    'Tiga hal yang membedakan mutation dari sekadar membaca data: <b>validasi harus ada di dua tempat</b> (klien untuk kecepatan, server untuk keamanan), <b>status pengiriman harus terlihat</b> agar pengguna tidak menekan tombol dua kali, dan <b>data lain harus disegarkan kembali</b> setelah perubahan tersimpan supaya tidak ada tampilan yang berbohong.',
    'Pelajaran ini menyusun satu contoh utuh dari ujung ke ujung: form tambah produk dengan <code>&lt;form @submit.prevent&gt;</code>, request <code>useFetch</code> bermetode POST beserta penerusan header lewat <code>useRequestHeaders</code>, server route yang membaca body dengan <code>readBody</code>, galat per field, invalidasi lewat <code>refreshNuxtData</code>, pengalihan setelah sukses, sampai pembaruan optimis yang berani mundur bila server menolak.'
  ],
  objectives: [
    'Menulis form dengan <code>&lt;form @submit.prevent&gt;</code> beserta keadaan mengirim, sukses, dan gagal yang tampil jelas',
    'Membangun server route yang membaca body dengan <code>readBody</code>, memvalidasi ulang, dan mengembalikan galat per field',
    'Menerapkan validasi di klien sebagai pintu cepat tanpa pernah menggantikan validasi di server',
    'Menyegarkan data setelah mutasi sukses memakai <code>refreshNuxtData</code> atau opsi <code>watch</code>, lalu mengalihkan halaman dengan <code>navigateTo</code>'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Mutation bukan sekadar GET yang dibalik</h3><p>Setiap kali halaman menulis data — menambah produk, memperbarui profil, menghapus komentar — kita sedang melakukan <b>mutation</b>: request yang mengubah keadaan di sisi server. Perbedaannya dengan membaca data bukan terletak pada sintaks, melainkan pada tanggung jawabnya. Ada validasi yang wajib diulang di server, ada status menunggu yang harus ditampilkan, dan ada data lain yang menjadi tidak akurat setelah tulisan tersimpan.</p><p>Alur yang lazim berjalan lima langkah: <b>(1)</b> pengguna mengisi form lalu menekan tombol kirim, <b>(2)</b> validasi klien menolak kesalahan yang terlihat supaya server tidak dipanggil tanpa perlu, <b>(3)</b> server route membaca body, memvalidasi ulang, lalu menyimpan, <b>(4)</b> data yang sudah usang disegarkan kembali dengan kuncinya, <b>(5)</b> halaman dialihkan atau pesan sukses ditampilkan.</p><table><thead><tr><th>Keadaan</th><th>Penanda di komponen</th><th>Yang tampil</th></tr></thead><tbody><tr><td><b>idle</b></td><td>belum ada pengiriman</td><td>Form siap diisi, tombol aktif</td></tr><tr><td><b>mengirim</b></td><td><code>sibuk = true</code></td><td>Tombol dinonaktifkan, teks berubah menjadi Menyimpan...</td></tr><tr><td><b>sukses</b></td><td><code>pesan</code> berisi keterangan</td><td>Daftar diperbarui lalu pengunjung dialihkan</td></tr><tr><td><b>gagal</b></td><td><code>pesan</code> dan <code>galatField</code></td><td>Pesan umum di atas, galat per field di bawah kolomnya</td></tr></tbody></table><p>Keempat keadaan sebaiknya ditulis sejak baris pertama, bukan ditambahkan ketika pengguna mengeluh form terasa mati saat server sedang lambat.</p>'
    },
    {
      type: 'example',
      title: 'Server route: membaca body, memvalidasi ulang, menolak dengan rapi',
      lang: 'typescript',
      output: false,
      code: `// server/api/produk/index.ts — menerima POST /api/produk
import { defineEventHandler, readBody, createError } from 'h3'

const daftar: Array<Record<string, unknown>> = []

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const fields: Record<string, string> = {}

  // validasi di server WAJIB diulang — input klien bisa dimanipulasi
  const nama = String((body && body.nama) || '').trim()
  const harga = Number(body && body.harga)
  const stok = Number(body && body.stok)

  if (nama.length < 3) fields.nama = 'Nama minimal 3 karakter'
  if (!Number.isFinite(harga) || harga <= 0) fields.harga = 'Harga harus lebih dari 0'
  if (!Number.isInteger(stok) || stok < 0) fields.stok = 'Stok tidak boleh negatif'

  if (Object.keys(fields).length > 0) {
    throw createError({
      statusCode: 422,
      message: 'Isian belum sah',
      data: { fields }
    })
  }

  const produk = { id: String(daftar.length + 1), nama, harga, stok, dibuat: Date.now() }
  daftar.push(produk)
  return produk
})`,
      explain: [
        '<code>readBody</code> mengembalikan objek hasil parse JSON dari permintaan; nilai apa pun yang datang dari klien selalu diperlakukan sebagai teks mentah lalu dinormalisasi ulang di sini.',
        'Balasan <code>422</code> beserta objek <code>data.fields</code> adalah kontrak yang harus disepakati sejak awal: komponen membaca kunci <code>fields</code> untuk menempelkan pesan ke kolom yang bersangkutan, bukan menampilkan satu pesan umum.',
        'Penyimpanan dilakukan setelah seluruh pemeriksaan lolos; urutan ini penting — menulis dulu ke basis data baru memvalidasi berarti data rusak sempat masuk dan harus dibersihkan secara manual.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Form dengan @submit.prevent dan keadaan pengiriman</h3><p>Tanpa pencegahan bawaan, menekan tombol di dalam <code>&lt;form&gt;</code> akan memicu pengiriman formulir dan memuat ulang halaman, sehingga seluruh state Vue hilang seketika. Karena itu pola pertama yang selalu ditulis adalah <code>@submit.prevent</code>: mengirim tetap dilakukan, tetapi lewat fungsi yang kita kendalikan.</p><p><code>useFetch</code> menerima <code>method: "POST"</code> seperti <code>$fetch</code>, hanya saja dengan tambahan keadaan yang ikut dikelola. Untuk mutation, opsi <code>immediate: false</code> membuat request menunggu perintah <code>execute()</code> — sesuai sifatnya yang baru boleh berjalan setelah tombol ditekan. Header memakai <code>useRequestHeaders</code> ketika request dibuat saat render server: cookie pengunjung tidak ikut otomatis pada <code>$fetch</code> biasa, sedangkan useFetch dengan path relatif sudah meneruskan cookie dan header asli dari request yang masuk. Tombol juga wajib dinonaktifkan selama <code>sibuk</code>, kalau tidak pengguna yang lambat menekan dua kali akan membuat dua produk kembar.</p>'
    },
    {
      type: 'example',
      title: 'Contoh utuh: form tambah produk dari komponen sampai alih halaman',
      lang: 'vue',
      output: false,
      code: `<!-- app/pages/produk/baru.vue -->
<script setup lang="ts">
const headers = useRequestHeaders(['cookie'])
const form = reactive({ nama: '', harga: '', stok: '1' })
const galatField = reactive({ nama: '', harga: '', stok: '', _: '' })
const sibuk = ref(false)

const { data: produkBaru, error, execute } = await useFetch('/api/produk', {
  key: 'tambah-produk',
  method: 'POST',
  immediate: false,
  headers,
  body: computed(() => ({
    nama: form.nama.trim(),
    harga: Number(form.harga),
    stok: Number(form.stok)
  }))
})

async function kirim() {
  if (sibuk.value) return
  for (const k in galatField) galatField[k] = ''
  sibuk.value = true

  await execute()

  if (error.value) {
    const data = error.value.data
    if (data && data.fields) Object.assign(galatField, data.fields)
    galatField._ = (data && data.message) || 'Gagal menyimpan produk'
    sibuk.value = false
    return
  }

  // daftar memakai kunci produk-list, jadi segarkan kunci itu saja
  await refreshNuxtData('produk-list')
  sibuk.value = false
  await navigateTo('/')
}
</script>

<template>
  <main>
    <h1>Produk baru</h1>
    <form @submit.prevent="kirim">
      <label>Nama <input v-model="form.nama" :disabled="sibuk" />
        <small v-if="galatField.nama">{{ galatField.nama }}</small></label>
      <label>Harga <input v-model="form.harga" inputmode="numeric" :disabled="sibuk" />
        <small v-if="galatField.harga">{{ galatField.harga }}</small></label>
      <label>Stok <input v-model="form.stok" inputmode="numeric" :disabled="sibuk" /></label>
      <p v-if="galatField._" role="alert">{{ galatField._ }}</p>
      <button type="submit" :disabled="sibuk">{{ sibuk ? 'Menyimpan...' : 'Simpan produk' }}</button>
      <p v-if="produkBaru">Tersimpan: {{ produkBaru.nama }}</p>
    </form>
  </main>
</template>`,
      explain: [
        '<code>immediate: false</code> menahan request sampai <code>execute()</code> dipanggil; tanpa opsi ini, useFetch akan langsung mengirim POST begitu komponen dipasang — permintaan yang merusak dan pasti gagal.',
        'Setelah <code>execute()</code> selesai, keputusan diambil dari isi <code>error.value</code> karena <code>refresh</code> menangkap kegagalannya sendiri; galat per field lalu disalin ke <code>galatField</code> sehingga pesan muncul persis di bawah kolomnya.',
        '<code>refreshNuxtData("produk-list")</code> menyegarkan hanya data yang kuncinya cocok, dan <code>navigateTo("/")</code> dijalankan setelah penyegaran selesai sehingga halaman tujuan sudah membaca data terbaru.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Validasi di klien itu cepat, validasi di server itu wajib</h3><p>Validasi di kjen hanya satu tujuannya: umpan balik secepat mungkin. Kolom merah langsung setelah tab berpindah jauh lebih baik daripada menunggu putaran jaringan. Namun keputusan itu tidak pernah boleh dipercaya, karena setiap orang bebas mengirim body apa pun tanpa melewati form kita sama sekali.</p><table><thead><tr><th>Aspek</th><th>Validasi di klien</th><th>Validasi di server</th></tr></thead><tbody><tr><td><b>Tujuan</b></td><td>Kecepatan dan kenyamanan</td><td>Keamanan dan kebenaran data</td></tr><tr><td><b>Waktu jalan</b></td><td>Sebelum request dikirim</td><td>Setiap request, termasuk dari alat lain</td></tr><tr><td><b>Bisa dilewati?</b></td><td>Sangat mudah</td><td>Tidak, selama kodenya ditulis lengkap</td></tr><tr><td><b>Bentuk galat</b></td><td>Objek per field di komponen</td><td>Status 422 plus <code>data.fields</code></td></tr><tr><td><b>Nilai yang dipercaya</b></td><td>Pratinjau, bukan keputusan</td><td>Satu-satunya yang dipakai menyimpan</td></tr></tbody></table><p>Struktur galat per field adalah jembatan antara keduanya: klien menampilkan pesan dari objek yang sama ia bangun sendiri, lalu menimpanya dengan balasan server bila menolak. Satu aturan yang sering dilupakan: <b>nama field di objek <code>fields</code> harus sama persis dengan kunci form</b>, kalau pesan tidak akan pernah muncul di kolom mana pun.</p>'
    },
    {
      type: 'example',
      title: 'Pemeriksaan per field di klien dan pemetaan galat dari server',
      lang: 'javascript',
      output: false,
      code: `// app/utils/validasiProduk.ts — dijalankan sebelum request dikirim
export function validasiProduk(input) {
  const galat = {}
  const nama = String(input.nama || '').trim()
  const harga = Number(input.harga)
  const stok = Number(input.stok)

  if (nama.length < 3) galat.nama = 'Nama minimal 3 karakter'
  if (nama.length > 80) galat.nama = 'Nama maksimal 80 karakter'
  if (!Number.isFinite(harga) || harga <= 0) galat.harga = 'Harga harus angka lebih dari 0'
  if (!Number.isInteger(stok) || stok < 0) galat.stok = 'Stok harus bilangan bulat nol atau lebih'

  const sah = Object.keys(galat).length === 0
  return { sah, galat, nilai: { nama, harga, stok } }
}

// pemetaan balasan server: { statusCode, message, data: { fields } }
export function galatDariServer(err) {
  const data = err && err.data
  const hasil = { _: '' }
  if (data && data.fields) Object.assign(hasil, data.fields)
  hasil._ = (data && data.message) || 'Permintaan gagal, coba lagi'
  return hasil
}`,
      explain: [
        'Fungsi validasi klien mengembalikan dua hal sekaligus: objek galat siap tampil dan nilai yang sudah dinormalisasi, sehingga angka yang dikirim ke server adalah hasil <code>Number</code> yang benar, bukan teks berisi spasi.',
        'Pemetaan galat dari server memakai kunci yang sama dengan form, jadi pesan 422 dari Nitro langsung bisa ditempel ke kolomnya tanpa terjemahan tambahan.',
        'Karena keduanya berbagi bentuk objek, komponen hanya perlu satu cabang tampilan untuk sumber galat mana pun — klien menolak lebih dulu, server menolak terakhir.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Menyegarkan data setelah tulisan tersimpan</h3><p>Tersimpannya data baru tidak otomatis memperbarui daftar yang sedang terlihat. Halaman katalog tetap menampilkan sepuluh produk lama sampai ada yang menyegarkannya. Nuxt menyediakan tiga jalan untuk itu, masing-masing dengan karakter berbeda.</p><table><thead><tr><th>Cara</th><th>Bentuk</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><code>refreshNuxtData("kunci")</code></td><td>Panggilan tunggal dari mana pun</td><td>Hasil mutasi yang sudah pasti, misal setelah simpan atau hapus</td></tr><tr><td>Opsi <code>watch</code> pada <code>useAsyncData</code></td><td>Daftar sumber dipantau</td><td>Daftar ikut berubah ketika nomor halaman atau filter berubah</td></tr><tr><td>Pembaruan optimis</td><td>Ubah tampilan lebih dulu</td><td>Aksi ringan seperti suka atau tandai dibaca yang harus terasa instan</td></tr></tbody></table><p>Pembaruan optimis bekerja dengan asumsi server akan menerima, lalu berani mundur bila ternyata menolak: angka langsung bertambah saat tombol ditekan, dan bila request gagal nilai dikembalikan seperti semula dengan pesan keterangan. Setelah server mengonfirmasi, <code>refreshNuxtData</code> menarik data yang sebenarnya sehingga angka yang tampil tidak menyimpang dari basis data.</p>'
    },
    {
      type: 'example',
      title: 'Pembaruan optimis yang berani mundur',
      lang: 'vue',
      output: false,
      code: `<!-- app/components/HitungProduk.vue -->
<script setup lang="ts">
const kunci = 'produk-list'
const { data: daftar } = await useFetch('/api/produk', {
  key: kunci,
  default: () => []
})

const tambahan = ref(0)
const pesan = ref('')
const total = computed(() => daftar.value.length + tambahan.value)

async function sukai(id) {
  // asumsikan server menerima: tampilkan dulu hasilnya
  tambahan.value += 1
  pesan.value = ''
  try {
    await $fetch('/api/produk/' + id + '/suka', { method: 'POST' })
    // server setuju: tarik data sebenarnya, lalu buang selisih sementara
    await refreshNuxtData(kunci)
    tambahan.value = 0
    pesan.value = 'Suka tersimpan'
  } catch (err) {
    // server menolak: kembalikan angka seperti semula
    tambahan.value -= 1
    pesan.value = 'Gagal menyimpan, angka dikembalikan'
  }
}
</script>

<template>
  <div>
    <p>Total produk: <b>{{ total }}</b></p>
    <button @click="sukai('7')">Suka produk 7</button>
    <p v-if="pesan">{{ pesan }}</p>
  </div>
</template>`,
      explain: [
        'Selisih <code>tambahan</code> membuat tampilan berubah sebelum server menjawab, sehingga respons terasa instan tanpa menahan tombol sampai putaran jaringan selesai.',
        'Cabang <code>catch</code> mengembalikan angka ke posisi semula; tanpa pengembalian ini pengguna menyimpan angka yang tidak pernah terjadi dan kehilangan kepercayaan pada aplikasi.',
        'Setelah sukses, <code>refreshNuxtData(kunci)</code> menarik data sebenarnya lalu <code>tambahan</code> direset, sehingga angka akhir selalu berasal dari server, bukan dari penjumlahan manual.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: alur form dari validasi klien sampai invalidasi data',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .baris { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
  .baris button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 11px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .baris button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  #kirim { background: #0f172a; border-color: #0f172a; color: #fff; }
  .kartu { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 8px; }
  .kartu label { display: block; font-size: 11.5px; font-weight: 700; color: #475569; margin-bottom: 6px; }
  .kartu input { width: 100%; box-sizing: border-box; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; margin-bottom: 4px; }
  .kartu input.bad { border-color: #ef4444; background: #fef2f2; }
  .kartu small { display: block; color: #b91c1c; font-size: 11px; margin-bottom: 6px; min-height: 13px; }
  .pesan { font-size: 12px; border-radius: 6px; padding: 6px 8px; margin-bottom: 8px; min-height: 18px; }
  .pesan.ok { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
  .pesan.err { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 8px; padding: 10px; min-height: 120px; font-family: ui-monospace, monospace; font-size: 12px; white-space: pre-wrap; }
  .log .a { color: #38bdf8; } .log .b { color: #f87171; font-weight: 700; } .log .g { color: #4ade80; font-weight: 700; }
  .daftar { font-size: 12px; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px; }
  .foot { font-size: 12.5px; background: #111827; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Isi form lalu kirim: tonton urutan validasi, penyimpanan, dan invalidasi</h3>
<div class="baris">
  <button data-s="kosong" class="on">Isi kosong</button>
  <button data-s="negatif">Harga negatif</button>
  <button data-s="sah">Isi sah</button>
  <button id="kirim">Kirim Formulir</button>
</div>
<div class="kartu">
  <label>NAMA PRODUK</label><input id="f-nama" value="" />
  <small id="e-nama"></small>
  <label>HARGA</label><input id="f-harga" value="" />
  <small id="e-harga"></small>
  <label>STOK</label><input id="f-stok" value="1" />
  <small id="e-stok"></small>
</div>
<div class="pesan" id="pesan">Formulir siap dikirim.</div>
<div class="daftar" id="daftar">Daftar produk (kunci produk-list): Kemeja, Sepatu, Tas</div>
<div class="log" id="log">Log akan menampilkan tiap tahap: klien, server, penyimpanan, invalidasi.</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 3 skenario</b> — kirim ketiganya dan perhatikan galat per field.</div>
<script>
  var skenario = 'kosong';
  var sudah = {};
  var sibuk = false;

  var ISI = {
    kosong: { nama: '', harga: '', stok: '' },
    negatif: { nama: 'Kemeja Flanel', harga: '-20000', stok: '5' },
    sah: { nama: 'Kemeja Flanel', harga: '150000', stok: '5' }
  };

  var tombol = document.querySelectorAll('.baris button[data-s]');
  for (var i = 0; i < tombol.length; i++) {
    tombol[i].onclick = function () {
      if (sibuk) return;
      skenario = this.getAttribute('data-s');
      for (var j = 0; j < tombol.length; j++) {
        tombol[j].className = tombol[j].getAttribute('data-s') === skenario ? 'on' : '';
      }
      var isi = ISI[senario];
      document.getElementById('f-nama').value = isi.nama;
      document.getElementById('f-harga').value = isi.harga;
      document.getElementById('f-stok').value = isi.stok;
      bersih();
    };
  }

  function bersih() {
    document.getElementById('e-nama').textContent = '';
    document.getElementById('e-harga').textContent = '';
    document.getElementById('e-stok').textContent = '';
    document.getElementById('f-nama').className = '';
    document.getElementById('f-harga').className = '';
    document.getElementById('pesan').className = 'pesan';
    document.getElementById('pesan').textContent = 'Formulir siap dikirim.';
    document.getElementById('log').innerHTML = '';
  }

  function tandai(id, pesan) {
    document.getElementById('e-' + id).textContent = pesan;
    document.getElementById('f-' + id).className = 'bad';
  }

  document.getElementById('kirim').onclick = function () {
    if (sibuk) return;
    sibuk = true;
    bersih();
    var log = document.getElementById('log');
    var pesan = document.getElementById('pesan');
    var langkah = [];
    var sahKlien = true;

    var nama = document.getElementById('f-nama').value.trim();
    var harga = Number(document.getElementById('f-harga').value);
    var stok = Number(document.getElementById('f-stok').value);

    langkah.push(['a', '[klien] @submit.prevent menahan reload bawaan']);
    if (nama.length < 3) { tandai('nama', 'Nama minimal 3 karakter'); sahKlien = false; }
    if (!(harga > 0)) { tandai('harga', 'Harga harus angka lebih dari 0'); sahKlien = false; }
    if (!(stok >= 0)) { tandai('stok', 'Stok tidak boleh negatif'); sahKlien = false; }

    if (!sahKlien) {
      langkah.push(['b', '[klien] validasi menolak: request TIDAK dikirim ke server']);
      tampilkan(langkah, 'gagal');
      return;
    }

    langkah.push(['g', '[klien] validasi lolos, useFetch POST dikirim dengan body']);
    langkah.push(['a', '[server] readBody membaca body, validasi diulang']);
    langkah.push(['b', '[server] server menolak: 422 data.fields.harga']);
    tampilkan(langkah, 'ditolak');
  };

  function tampilkan(langkah, hasil) {
    var log = document.getElementById('log');
    var pesan = document.getElementById('pesan');
    var n = 0;
    var timer = setInterval(function () {
      log.innerHTML += '<span class="' + langkah[n][0] + '">' + langkah[n][1] + '</span>\\n';
      n++;
      if (n >= langkah.length) {
        clearInterval(timer);
        if (hasil === 'gagal') {
          pesan.className = 'pesan err';
          pesan.textContent = 'Perbaiki isian yang ditandai merah.';
        } else {
          pesan.className = 'pesan err';
          pesan.textContent = 'Ditolak server: ' + 'Harga harus lebih dari 0';
          log.innerHTML += '<span class="g">[invalidasi] refreshNuxtData("produk-list") menarik ulang daftar</span>\\n';
        }
        sudah[senario] = true;
        var total = (sudah.kosong ? 1 : 0) + (sudah.negatif ? 1 : 0) + (sudah.sah ? 1 : 0);
        document.getElementById('foot').innerHTML =
          'Sudah dicoba: <b>' + total + ' dari 3 skenario</b> — perhatikan siapa yang menolak: klien atau server.';
        sibuk = false;
      }
    }, 240);
  }
</script>
</body>
</html>`,
      hint: 'Kirim ketiga skenario satu per satu dan perhatikan tahap mana yang menolak, lalu lihat baris invalidasi yang memperbarui daftar.'
    },
    {
      type: 'text',
      html: '<h3>Header, cookie, dan batas kepercayaan pada klien</h3><p>Request yang dibuat selama render server tidak membawa cookie pengunjung secara otomatis. <code>useRequestHeaders(["cookie", "x-csrf-token"])</code> mengambil header dari permintaan yang masuk lalu meneruskannya ke <code>useFetch</code> atau <code>$fetch</code>, sehingga server route tetap tahu siapa yang mengirim. Untuk path relatif ke server route milik sendiri, useFetch sudah meneruskan cookie dan header aslinya; pemakaian eksplisit tetap relevan bila tujuannya endpoint eksternal atau bila kita ingin menambahkan header lain seperti penanda CSRF.</p><p>Batas kepercayaan harus ditaris tegas: <b>segala sesuatu yang datang dari klien adalah dugaan, bukan fakta.</b> Harga, stok, potongan, dan peran pengguna tidak boleh diambil dari body form begitu saja. Jangan pernah mengirim field sensitif dari komponen — kata sandi lama, token, atau <code>role</code> — karena pengguna bebas membuka DevTools lalu mengubah nilainya. Simpan identitas lewat cookie <code>httpOnly</code> yang dibaca server, tentukan peran di server, dan kirim ke klien hanya data yang memang layak dilihat.</p>'
    },
    {
      type: 'tip',
      title: 'Refleks menulis form baru di Nuxt',
      text: '<p>Tulis keempat keadaan (<code>idle</code>, mengirim, sukses, gagal) sebelum menambahkan kolom apa pun, karena keadaan itulah yang paling sering dilupakan. Pasangkan <code>@submit.prevent</code> dengan tombol yang dinonaktifkan selama <code>sibuk</code>, lalu siapkan dua sumber galat dengan bentuk objek yang sama agar template hanya perlu satu cabang tampilan. Terakhir, jadikan invalidasi sebagai bagian dari fungsi submit — <code>refreshNuxtData</code> dipanggil bersama <code>navigateTo</code>, bukan sebagai pikiran setelah semuanya jadi.</p><p>Uji satu hal yang paling mudah terlewat: kirim form yang kosong sambil menonaktifkan sambungan jaringan. Bila pengguna tetap melihat galat per field dan tombol kembali aktif, penanganan gagalnya sudah layak dipakai.</p>'
    },
    {
      type: 'warn',
      title: 'Lima kesalahan yang membuat form terasa tidak aman',
      text: '<ul><li><b>Mempercayai validasi klien saja.</b> Server yang hanya memeriksa panjang teks akan menerima body apa pun; seluruh pemeriksaan harus ditulis ulang di server route.</li><li><b>Lupa menonaktifkan tombol saat mengirim.</b> Dua klik berarti dua baris data kembar, dan pengguna tidak akan sadar sebelum memeriksanya.</li><li><b>Lupa menyegarkan daftar setelah simpan.</b> Pengunjung melihat sukses, kembali ke katalog, lalu mengira produknya gagal tersimpan.</li><li><b>Menampilkan pesan mentah dari server.</b> Teks stack trace atau pesan bawaan framework sebaiknya tetap di log, sedangkan pengguna menerima kalimat yang bisa dipahami.</li><li><b>Mengirim field sensitif dari klien.</b> Token, peran, dan harga coret yang berasal dari form bisa diubah; tentukan semuanya di server berdasarkan sesi yang terverifikasi.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Mutation', 'Permintaan yang mengubah keadaan di sisi server, misal menambah, memperbarui, atau menghapus data.'],
        ['Server route', 'Berkas di folder <code>server/api/</code> yang menjadi endpoint seperti <code>/api/produk</code> dan dijalankan Nitro.'],
        ['readBody', 'Utilitas h3 untuk membaca dan mengurai body permintaan menjadi objek JavaScript di dalam server route.'],
        ['Validasi klien', 'Pemeriksaan isian yang dijalankan di browser sebelum request dikirim, bertujuan memberi umpan balik secepat mungkin.'],
        ['Validasi server', 'Pemeriksaan yang dijalankan di server pada setiap request; satu-satunya validasi yang tidak bisa dilewati pengguna.'],
        ['Galat per field', 'Objek yang memetakan nama kolom ke pesan kesalahan sehingga pesan muncul tepat di bawah isian yang bermasalah.'],
        ['Invalidation', 'Tindakan menandai data tersimpan sebagai usang lalu mengambilnya ulang, lazim lewat <code>refreshNuxtData</code> dengan kunci tertentu.'],
        ['Optimistic update', 'Pembaruan tampilan yang dilakukan sebelum server menjawab, lengkap dengan pengembalian nilai bila server menolak.'],
        ['useRequestHeaders', 'Komposabel yang membaca header permintaan masuk seperti cookie, dipakai agar server route tahu pengirimnya.'],
        ['navigateTo', 'Utilitas Nuxt untuk mengalihkan halaman secara programatik, dijalankan setelah mutasi sukses dan penyegaran data.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat server route <code>POST /api/catatan</code> yang membaca body dengan <code>readBody</code>, menolak teks kurang dari lima karakter lewat status 422, lalu buktikan penolakannya dengan <code>curl</code> sebelum menulis antarmukanya.</li><li>Susun form catatan lengkap dengan <code>@submit.prevent</code>, keadaan mengirim, galat per field, dan cabang sukses; matikan sambungan jaringan saat mencoba kirim untuk memastikan keadaan gagal benar-benar tampil.</li><li>Tambahkan daftar catatan yang memakai kunci data, lalu buktikan bahwa tanpa <code>refreshNuxtData</code> daftar tetap usang dan sesudahnya ikut berubah; bandingkan dengan menyegarkannya lewat opsi <code>watch</code> pada <code>useAsyncData</code>.</li><li><b>Checkpoint:</b> kamu mampu menulis form dan server route yang saling berkontrak atas galat per field, membedakan peran validasi klien dan server, menyegarkan data setelah mutasi, serta menolak pengiriman field sensitif dari klien.</li></ol>'
    }
  ],
  recap: [
    '<b>Mutation berjalan lima langkah</b>: cegah reload bawaan dengan <code>@submit.prevent</code>, validasi klien, validasi ulang di server lewat <code>readBody</code>, segarkan data yang usang, lalu alihkan halaman.',
    'Validasi di kjen hanya untuk kecepatan; <b>validasi di server adalah satu-satunya yang menentukan</b>, dan galatnya dikembalikan per field agar pesan muncul di kolom yang tepat.',
    'Setelah tulisan tersimpan, data lain disegarkan dengan <code>refreshNuxtData("kunci")</code> atau opsi <code>watch</code>, sedangkan aksi ringan boleh memakai <b>pembaruan optimis</b> dengan pengembalian bila gagal.',
    'Cookie pengunjung diteruskan lewat <code>useRequestHeaders</code>, dan <b>tidak ada keputusan yang diambil dari body klien</b> — peran, harga, dan token selalu ditentukan di server.'
  ]
});
