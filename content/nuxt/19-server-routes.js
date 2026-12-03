/* ============================================================
   Pelajaran Nuxt — 19: Server Routes & API
   (Roadmap Level 6 — bab Server & API)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'server-routes',
  title: 'Server Routes & API',
  chapter: 'Server & API',
  duration: '24 menit',
  intro: [
    'Hampir setiap aplikasi nyata membutuhkan tempat yang menjawab permintaan dengan data, bukan dengan halaman. Endpoint untuk daftar produk, endpoint untuk menyimpan komentar, endpoint untuk memeriksa ketersediaan nama pengguna — semuanya harus berjalan di tempat yang aman, dekat dengan basis data, dan tidak membocorkan kunci rahasia kepada klien.',
    '<b>Nuxt menyediakan server route di dalam proyek yang sama.</b> Berkas pada <code>server/api/</code> menjadi URL berawalan <code>/api/</code> tanpa konfigurasi tambahan, berjalan pada runtime Nitro yang sama dengan render halaman, dan bisa memanggil basis data langsung. Tidak perlu proyek terpisah, tidak perlu pengaturan proxy, dan tidak ada perbedaan perilaku antara pengembangan dan produksi.',
    'Pelajaran ini membedah penulisan handler dengan <code>defineEventHandler</code>, pembacaan body, query, dan parameter rute, pengiriman balasan serta status yang benar, penanganan error dan validasi, hingga konsumsi endpoint tersebut dari halaman dengan <code>$fetch</code> dan <code>useFetch</code>.'
  ],
  objectives: [
    'Membuat server route pada <code>server/api/</code> dan menjelaskan pemetaan berkas ke URL',
    'Membaca body, query, dan parameter rute dengan utilitas bawaan Nitro',
    'Mengirim balasan, menyetel status, dan melempar error dengan kode yang tepat',
    'Mengonsumsi endpoint dari halaman serta membedakan <code>$fetch</code> dan <code>useFetch</code>'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Peta folder server menjadi URL yang melayani</h3><p>Struktur <code>server/</code> mengikuti prinsip yang sama dengan folder halaman: <b>nama berkas adalah URL</b>. Berkas bernama <code>produk.ts</code> menjadi <code>/api/produk</code>, berkas <code>[id].ts</code> menangkap satu segmen dinamis, dan penamaan berkas khusus menentukan metode permintaan. Tidak ada router yang harus didaftarkan.</p><figure class="fig"><svg viewBox="0 0 640 250" width="100%" role="img" aria-label="Diagram arsitektur Nitro dari halaman dan klien menuju server route"><defs><marker id="u-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#2563eb"/></marker></defs><rect x="14" y="24" width="150" height="60" rx="7" class="u-box"/><text x="89" y="47" text-anchor="middle" class="u-title">Halaman Nuxt</text><text x="89" y="65" text-anchor="middle" class="u-lbl">useFetch(\'/api/…\')</text><rect x="14" y="160" width="150" height="60" rx="7" class="u-box"/><text x="89" y="183" text-anchor="middle" class="u-title">Klien luar</text><text x="89" y="201" text-anchor="middle" class="u-lbl">fetch(\'/api/…\')</text><line x1="164" y1="54" x2="236" y2="104" class="u-line" marker-end="url(#u-arrow)"/><line x1="164" y1="190" x2="236" y2="140" class="u-line" marker-end="url(#u-arrow)"/><rect x="240" y="86" width="156" height="72" rx="7" class="u-hl"/><text x="318" y="110" text-anchor="middle" class="u-title">Nitro Server</text><text x="318" y="128" text-anchor="middle" class="u-lbl">routing + handler</text><text x="318" y="146" text-anchor="middle" class="u-lbl">middleware + plugin</text><line x1="396" y1="106" x2="464" y2="66" class="u-line" marker-end="url(#u-arrow)"/><line x1="396" y1="138" x2="464" y2="178" class="u-line" marker-end="url(#u-arrow)"/><rect x="468" y="30" width="158" height="58" rx="7" class="u-box"/><text x="547" y="53" text-anchor="middle" class="u-title">server/api/*.ts</text><text x="547" y="71" text-anchor="middle" class="u-lbl">defineEventHandler</text><rect x="468" y="150" width="158" height="58" rx="7" class="u-box"/><text x="547" y="173" text-anchor="middle" class="u-title">Sumber data</text><text x="547" y="191" text-anchor="middle" class="u-lbl">DB · berkas · API</text><rect x="240" y="204" width="156" height="34" rx="7" class="u-dash"/><text x="318" y="226" text-anchor="middle" class="u-lbl">satu proses, satu deploy</text></svg><figcaption>Arsitektur Nitro: halaman, klien luar, dan server route berbagi satu proses yang sama.</figcaption></figure><p>Karena berada pada proses yang sama, server route boleh membaca basis data langsung tanpa melalui HTTP — permintaan internal tidak perlu meninggalkan mesin. Namun hal ini juga berarti <b>berkas server tidak pernah dikirim ke klien</b>: apapun yang diimpor di sana, termasuk kunci basis data, aman dari inspeksi peramban.</p>'
    },
    {
      type: 'example',
      title: 'Server route pertama: membaca, memproses, membalas',
      lang: 'typescript',
      output: false,
      code: `// server/api/produk/index.ts → GET /api/produk
export default defineEventHandler(async (event) => {
  // query string: /api/produk?kategori=sepatu&halaman=2
  const kategori = getQuery(event).kategori
  const halaman = Number(getQuery(event).halaman || 1)

  const hasil = await db.produk.findMany({
    where: kategori ? { kategori: String(kategori) } : undefined,
    take: 12,
    skip: (halaman - 1) * 12,
  })

  return { data: hasil, halaman }
})

// server/api/produk/[id].ts → GET /api/produk/42
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  const produk = await db.produk.findUnique({ where: { id: String(id) } })
  if (!produk) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Produk tidak ditemukan',
    })
  }

  return produk
})`,
      explain: [
        'Nilai kembalian handler otomatis menjadi JSON dengan status 200 dan header <code>content-type</code> yang benar — tidak perlu disetel manual.',
        '<code>getQuery</code> dan <code>getRouterParam</code> selalu mengembalikan nilai string atau array string; konversi angka dilakukan secara eksplisit.',
        'Melempar <code>createError</code> menghasilkan respons JSON berisi kode status yang sesuai, sehingga pemanggil bisa membaca <code>error.statusCode</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Menerima data masuk dan memvalidasinya',
      lang: 'typescript',
      output: false,
      code: `// server/api/ulasan.ts → POST /api/ulasan
export default defineEventHandler(async (event) => {
  // pastikan permintaan datang dari sesi yang sah
  const sesi = await getSesi(event)
  if (!sesi) {
    throw createError({ statusCode: 401, statusMessage: 'Belum masuk' })
  }

  // baca body dan pastikan bertipe yang diharapkan
  const body = await readBody(event)
  if (!body || typeof body.produkId !== 'string' || typeof body.teks !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Body tidak lengkap' })
  }

  if (body.teks.length < 10) {
    throw createError({ statusCode: 400, statusMessage: 'Ulasan terlalu pendek' })
  }

  const ulasan = await db.ulasan.create({
    data: {
      produkId: body.produkId,
      teks: body.teks,
      penulisId: sesi.userId,
    },
  })

  // 201: entitas berhasil dibuat, bukan sekadar permintaan diterima
  setResponseStatus(event, 201)
  return { ok: true, id: ulasan.id }
})`,
      explain: [
        'Pemeriksaan tipe dilakukan sebelum memakai body — server yang mempercayai input klien adalah sumber kebocoran paling umum.',
        'Status 201 membedakan \"berhasil membuat\" dari \"berhasil menerima\", sehingga klien bisa mengambil keputusan yang tepat.',
        'Validasi di server wajib ada meski form sudah divalidasi di klien; validasi klien hanya untuk kenyamanan, bukan untuk keamanan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Utilitas yang selalu tersedia pada setiap handler</h3><p>Nitro menyediakan rangkaian fungsi kecil untuk kebutuhan yang paling sering muncul. Memakainya menghindari penulisan ulang logika parsing yang mudah salah — terutama pada kasus seperti multipart form atau parameter rute yang bisa berupa array.</p><table><thead><tr><th>Fungsi</th><th>Membaca</th><th>Contoh</th></tr></thead><tbody><tr><td><code>readBody(event)</code></td><td>Body JSON</td><td><code>{ nama: \'Budi\' }</code></td></tr><tr><td><code>getQuery(event)</code></td><td>Query string</td><td><code>?halaman=2</code></td></tr><tr><td><code>getRouterParam(event, \'id\')</code></td><td>Segmen dinamis</td><td><code>/produk/42</code> → <code>\'42\'</code></td></tr><tr><td><code>readMultipartFormData(event)</code></td><td>Unggahan berkas</td><td>Field + stream file</td></tr><tr><td><code>setResponseStatus(event, 204)</code></td><td>Status balasan</td><td>Tanpa konten</td></tr><tr><td><code>setHeader(event, …)</code></td><td>Header balasan</td><td>Cache, CORS</td></tr><tr><td><code>sendRedirect(event, \'/\')</code></td><td>Pengalihan</td><td>Setelah form terkirim</td></tr></tbody></table><p>Satu hal yang perlu diingat: <b>handler adalah fungsi biasa</b>. Ia boleh mengimpor utilitas dari <code>server/utils/</code>, boleh memanggil layanan lain, dan boleh melempar error kapan pun. Tidak ada pola khusus yang harus diikuti selain mengembalkan nilai atau melempar error.</p>'
    },
    {
      type: 'example',
      title: 'Endpoint dengan metode yang dibedakan',
      lang: 'typescript',
      output: false,
      code: `// server/api/keranjang.ts — satu berkas untuk dua metode
export default defineEventHandler(async (event) => {
  const metode = event.method

  if (metode === 'GET') {
    return await ambilKeranjang(event)
  }

  if (metode === 'POST') {
    const body = await readBody(event)
    await tambahKeKeranjang(event, body)
    setResponseStatus(event, 201)
    return { ok: true }
  }

  if (metode === 'DELETE') {
    await kosongkanKeranjang(event)
    return { ok: true }
  }

  // metode yang tidak didukung: 405, bukan 404
  throw createError({
    statusCode: 405,
    statusMessage: 'Metode tidak didukung',
  })
})

// Alternatif: pisahkan berkas per metode
// server/api/keranjang/post.ts → POST /api/keranjang
// server/api/keranjang/delete.ts → DELETE /api/keranjang`,
      explain: [
        'Membaca <code>event.method</code> memungkinkan satu berkas melayani beberapa metode, tetapi untuk API yang berkembang, pemisahan per metode lebih mudah ditelusuri.',
        'Status 405 memberi tahu pemanggil bahwa URL-nya benar tetapi metodenya salah — perbedaan yang penting bagi klien yang menguji API.',
        'Pisahan berkas membuat aturan CORS dan pemeriksaan sesi bisa ditetapkan per metode tanpa cabang bersarang.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengonsumsi endpoint dari dalam halaman</h3><p>Server route yang sudah jadi perlu dipanggil, dan Nuxt menyediakan dua jalan dengan perilaku berbeda. <code>$fetch</code> adalah pemanggilan langsung — cocok di dalam event handler seperti <code>@click</code> atau submit form. <code>useFetch</code> adalah versi reaktif yang berjalan saat setup, memiliki status <code>pending</code> dan <code>error</code>, serta menyimpan hasilnya agar tidak diambil ulang tanpa perlu.</p><table><thead><tr><th>Aspek</th><th><code>$fetch</code></th><th><code>useFetch</code></th></tr></thead><tbody><tr><td>Di mana dipanggil</td><td>Fungsi dan event</td><td>Setup halaman atau komponen</td></tr><tr><td>Status dan error</td><td>Lewat <code>try/catch</code></td><td><code>pending</code>, <code>error</code>, <code>refresh</code></td></tr><tr><td>Deduplikasi</td><td>Tidak</td><td>Ya, dalam satu render</td></tr><tr><td>Terlihat server saat render awal</td><td>Tidak otomatis</td><td>Ya, HTML sudah memuat hasilnya</td></tr></tbody></table><p>Perbedaan terakhir adalah yang paling menentukan. Memakai <code>$fetch</code> di <code>onMounted</code> menghasilkan halaman yang tampil kosong lebih dulu lalu terisi; memakai <code>useFetch</code> di setup menghasilkan HTML yang sudah memuat data — penting bagi kecepatan sekaligus SEO.</p>'
    },
    {
      type: 'example',
      title: 'Memanggil API dari halaman dengan dua cara',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/keranjang.vue -->
<script setup lang="ts">
// untuk data awal halaman: reaktif, terlihat pada render server
const { data: keranjang, pending, error, refresh } =
  await useFetch('/api/keranjang')

// untuk tindakan: dipanggil saat pengguna menekan tombol
const sedangKirim = ref(false)

async function tambah(produkId: string) {
  sedangKirim.value = true
  try {
    await $fetch('/api/keranjang', {
      method: 'POST',
      body: { produkId, jumlah: 1 },
    })
    // muat ulang data awal agar tampilan selaras dengan server
    await refresh()
  } catch (e) {
    // tangkap kegagalan validasi dan tampilkan di tempat
    const pesan = e instanceof Error ? e.message : 'Gagal menambah item'
    alert(pesan)
  } finally {
    sedangKirim.value = false
  }
}
</script>

<template>
  <div v-if="pending">Memuat keranjang…</div>
  <div v-else-if="error">Gagal memuat: {{ error.statusMessage }}</div>
  <ul v-else>
    <li v-for="item in keranjang" :key="item.id">
      {{ item.nama }} × {{ item.jumlah }}
      <button :disabled="sedangKirim" @click="tambah(item.id)">Tambah</button>
    </li>
  </ul>
</template>`,
      explain: [
        '<code>useFetch</code> untuk data awal membuat HTML yang dikirim server sudah memuat isi keranjang, bukan layar kosong yang menunggu skrip.',
        '<code>$fetch</code> pada aksi pengguna memakai <code>try/catch</code> biasa — tidak ada status <code>pending</code> yang perlu dikelola karena tombol sudah menanganinya.',
        '<code>refresh()</code> setelah POST menyelaraskan tampilan dengan keadaan terbaru di server tanpa memuat ulang seluruh halaman.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: memetakan berkas server ke URL dan metodenya',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .wrap { display: flex; gap: 10px; }
  .col { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin-bottom: 6px; }
  .files { font-family: ui-monospace, monospace; font-size: 12px; line-height: 1.9; color: #334155; }
  .files .hit { background: #dcfce7; color: #15803d; font-weight: 700; }
  .req { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .req button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; font-family: ui-monospace, monospace; color: #334155; }
  .req button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .out { background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 6px; padding: 9px 10px; font-family: ui-monospace, monospace; font-size: 12px; min-height: 96px; color: #0f172a; }
  .out b { color: #2563eb; }
  .out .err { color: #dc2626; font-weight: 700; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Kirim permintaan dan lihat berkas server mana yang menanganinya</h3>
<div class="req" id="req"></div>
<div class="wrap">
  <div class="col">
    <div class="lbl">server/api/</div>
    <div class="files" id="files"></div>
  </div>
  <div class="col">
    <div class="lbl">Hasil handler</div>
    <div class="out" id="out">Pilih salah satu permintaan di atas.</div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 6 permintaan</b> — coba satu 401, satu 404, dan satu 405.</div>
<script>
  var files = ['produk/index.ts', 'produk/[id].ts', 'ulasan.ts', 'keranjang.ts', 'login.ts', 'profil.ts'];
  var reqs = [
    { m: 'GET', u: '/api/produk?kategori=sepatu', file: 'produk/index.ts',
      out: '<b>200 OK</b> · content-type: application/json<br>{ data: [ …12 item ], halaman: 1 }<br>getQuery() membaca kategori dan halaman.' },
    { m: 'GET', u: '/api/produk/42', file: 'produk/[id].ts',
      out: '<b>200 OK</b><br>{ id: \'42\', nama: \'Sepatu Lari Pro\', harga: 499000 }<br>getRouterParam() membaca id sebagai string.' },
    { m: 'GET', u: '/api/produk/tidak-ada', file: 'produk/[id].ts',
      out: '<span class="err">404 Not Found</span><br>throw createError({ statusCode: 404 })<br>URL benar, data yang tidak ditemukan.' },
    { m: 'POST', u: '/api/ulasan', file: 'ulasan.ts',
      out: '<span class="err">401 Unauthorized</span><br>Belum masuk — cookie sesi tidak ada.<br>readBody() tidak sempat dijalankan.' },
    { m: 'PATCH', u: '/api/keranjang', file: 'keranjang.ts',
      out: '<span class="err">405 Method Not Allowed</span><br>URL benar, metode tidak didukung.<br>event.method dibaca lalu ditolak.' },
    { m: 'GET', u: '/api/profil', file: 'profil.ts',
      out: '<b>200 OK</b><br>{ nama: \'Budi\', peran: \'user\' }<br>Diambil dari sesi yang sudah divalidasi.' }
  ];
  var seen = {};

  function renderFiles(hit) {
    var html = '';
    for (var i = 0; i < files.length; i++) {
      html += '<div class="' + (files[i] === hit ? 'hit' : '') + '">' + files[i] + '</div>';
    }
    document.getElementById('files').innerHTML = html;
  }

  function kirim(i) {
    var r = reqs[i];
    document.getElementById('out').innerHTML = r.out;
    renderFiles(r.file);
    var btns = document.querySelectorAll('#req button');
    for (var k = 0; k < btns.length; k++) btns[k].className = (k === i ? 'on' : '');
    seen[r.m + ' ' + r.u] = true;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + Object.keys(seen).length + ' dari ' + reqs.length +
      ' permintaan</b> — coba satu 401, satu 404, dan satu 405.';
  }

  var box = document.getElementById('req');
  for (var i = 0; i < reqs.length; i++) {
    (function (idx) {
      var b = document.createElement('button');
      b.textContent = reqs[idx].m + ' ' + reqs[idx].u;
      b.onclick = function () { kirim(idx); };
      box.appendChild(b);
    })(i);
  }
  renderFiles(null);
</script>
</body>
</html>`,
      hint: 'Perhatikan bagaimana GET /api/produk/tidak-ada menghasilkan 404 dari berkas yang sama dengan sukses, sedangkan PATCH menghasilkan 405 — tiga jenis kegagalan yang berbeda.'
    },
    {
      type: 'tip',
      title: 'Menjaga kontrak API tetap stabil',
      text: '<p>Server route adalah antarmuka yang dipakai orang lain — atau diri sendiri enam bulan kemudian. Tiga kebiasaan menjaganya tetap dapat dipercaya: <b>konsisten</b> dalam bentuk balasan (selalu <code>{ data }</code> atau selalu objek datar), <b>jujur</b> dalam status (404 bila tidak ada, 400 bila input salah), dan <b>terdokumentasi</b> melalui komentar singkat di setiap berkas yang menyatakan metode dan tujuannya.</p><p>Kebiasaan yang paling membantu saat mengembangkan: tulis permintaan uji di berkas terpisah sebelum endpoint-nya ada. Mengisi <code>curl</code> atau berkas pengujian terlebih dahulu memaksa keputusan soal status dan bentuk balasan diambil di awal, bukan setelah klien mulai bergantung pada bentuk yang kebetulan muncul.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan server route yang paling sering terjadi',
      text: '<ul><li><b>Mempercayai body tanpa memeriksa.</b> Server yang tidak memvalidasi input memungkinkan klien mengirim apa pun — termasuk field yang seharusnya hanya bisa ditentukan server seperti harga dan pemilik.</li><li><b>Mengembalikan 200 untuk keadaan gagal.</b> Klien membaca <code>statusCode</code>; bila semuanya 200, penanganan error di sisi klien tidak akan pernah berjalan dan pengguna tidak pernah diberi tahu.</li><li><b>Memakai <code>$fetch</code> untuk data awal halaman.</b> HTML yang dikirim server tetap kosong, sehingga kecepatan awal dan indeks mesin pencari sama-sama hilang.</li><li><b>Lupa <code>event.method</code>.</b> Endpoint yang menerima DELETE tanpa pemeriksaan metode akan menghapus data ketika dipanggil oleh klien yang salah memahami kontraknya.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Server route', 'Berkas pada <code>server/api/</code> yang otomatis menjadi endpoint HTTP dengan URL yang mencerminkan struktur folder.'],
        ['defineEventHandler', 'Pembungkus yang menandai sebuah fungsi sebagai penanggung jawab permintaan pada server Nitro.'],
        ['readBody', 'Utilitas untuk membaca dan mengurai body JSON dari permintaan yang masuk.'],
        ['getQuery', 'Utilitas untuk membaca pasangan kunci-nilai pada query string.'],
        ['getRouterParam', 'Utilitas untuk membaca segmen dinamis URL, misalnya <code>[id].ts</code> menjadi <code>id</code>.'],
        ['setResponseStatus', 'Fungsi untuk menentukan status balasan seperti 201, 204, atau 405 sebelum respons dikirim.'],
        ['createError', 'Fungsi untuk melempar error berstatus yang diubah Nuxt menjadi respons JSON dengan kode status yang tepat.'],
        ['Nitro', 'Server runtime bawaan Nuxt yang menjalankan render halaman, server route, middleware, dan plugin dalam satu proses.'],
        ['$fetch', 'Pemanggilan HTTP langsung dari dalam fungsi dan event handler; tidak memiliki status reaktif.'],
        ['useFetch', 'Composable reaktif untuk memuat data saat setup, lengkap dengan <code>pending</code>, <code>error</code>, dan deduplikasi.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>server/api/produk/index.ts</code> yang membaca query <code>kategori</code>, lalu uji dengan <code>curl</code> dan periksa header responsnya.</li><li>Tambahkan <code>server/api/produk/[id].ts</code> yang melempar 404 ketika data kosong; buktikan statusnya lewat tab Network.</li><li>Buat endpoint POST yang memvalidasi body dan mengembalikan 400 pada input yang kurang, lalu kirim permintaan yang sengaja salah untuk mengujinya.</li><li>Panggil endpoint itu dari halaman dengan <code>useFetch</code> untuk data awal dan <code>$fetch</code> untuk tombol; bandingkan kapan HTML mulai berisi data.</li><li><b>Checkpoint:</b> kamu bisa memetakan berkas ke URL, membaca berbagai jenis input, mengirim status yang benar, serta memilih <code>$fetch</code> atau <code>useFetch</code> sesuai konteks tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Berkas pada <b><code>server/api/</code></b> menjadi URL berawalan <code>/api/</code> secara otomatis, dengan <code>[id].ts</code> sebagai segmen dinamis.',
    'Handler memakai <b><code>defineEventHandler</code></b>, membaca input lewat <code>readBody</code>, <code>getQuery</code>, dan <code>getRouterParam</code>, lalu mengembalikan JSON.',
    'Status yang jujur — <b>400</b> untuk input salah, <b>401</b> belum masuk, <b>404</b> tidak ada, <b>405</b> metode salah — membuat klien bisa menangani kegagalan dengan benar.',
    'Data awal halaman memakai <b><code>useFetch</code></b> agar ikut terkirim pada HTML; aksi pengguna memakai <b><code>$fetch</code></b> di dalam fungsi.'
  ]
});
