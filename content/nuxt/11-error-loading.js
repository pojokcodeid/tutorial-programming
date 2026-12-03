/* ============================================================
   Pelajaran Nuxt — 11: Error & Loading Handling
   (Roadmap Level 3 — bab Layout & Middleware)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'error-loading',
  title: 'Error & Loading Handling',
  chapter: 'Layout & Middleware',
  duration: '20 menit',
  intro: [
    'Aplikasi web tidak pernah bebas dari kegagalan: koneksi terputus, server mengirim 500, atau sebuah berkas data tidak ditemukan. Yang membedakan aplikasi rapi dari aplikasi sembrono bukanlah ketiadaan error, melainkan <b>apa yang dilihat pengguna ketika error itu terjadi</b>. Layar kosong dengan ikon pemuatan yang berputar selamanya adalah kegagalan terburuk yang bisa ditampilkan sebuah antarmuka.',
    '<b>Nuxt menyediakan dua lapisan terpisah untuk dua masalah terpisah.</b> Untuk kegagalan, ada <code>app/error.vue</code> yang dirender ketika <code>createError</code> dilempar, lengkap dengan kode status HTTP yang benar. Untuk penantian, ada penunjuk pemuatan yang tampil selama navigasi berlangsung sehingga pengguna tahu bahwa sesuatu sedang terjadi.',
    'Pelajaran ini membahas penulisan halaman error yang berguna, perbedaan error fatal dan non-fatal, pemulihan dengan <code>clearError</code>, pembungkus kesalahan komponen, hingga indikator pemuatan dan bagaimana keduanya bekerja sama pada render awal di server.'
  ],
  objectives: [
    'Membuat <code>app/error.vue</code> yang menampilkan kode status dan pesan yang benar',
    'Membedakan error fatal dan non-fatal serta memulihkan aplikasi dengan <code>clearError</code>',
    'Menangani kegagalan asinkron pada halaman dan membatasi dampaknya dengan <code>NuxtErrorBoundary</code>',
    'Mengatur penunjuk pemuatan dan menjelaskan kapan ia muncul serta hilang'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dua jenis masalah, dua tempat penanganan</h3><p>Sebelum menulis kode, pisahkan dulu dua kategori yang sering tertukar. <b>Error</b> adalah keadaan ketika permintaan gagal dan halaman tidak bisa dirender sebagaimana mestinya — basis data mati, berkas tidak ditemukan, atau data rusak. <b>Loading</b> adalah keadaan ketika semuanya berjalan baik, hanya saja belum selesai. Menangani keduanya dengan satu mekanisme menghasilkan pengalaman yang membingungkan: pengguna melihat layar \"memuat\" selama sepuluh detik padahal sebenarnya permintaan sudah gagal.</p><table><thead><tr><th>Aspek</th><th>Error</th><th>Loading</th></tr></thead><tbody><tr><td>Sumber</td><td><code>throw createError</code> atau exception</td><td>Fetch atau navigasi yang belum selesai</td></tr><tr><td>Tempat tampil</td><td><code>app/error.vue</code></td><td><code>NuxtLoadingIndicator</code> atau <code>v-if</code></td></tr><tr><td>Status HTTP</td><td>Ikut berubah (404, 500)</td><td>Tetap 200</td></tr><tr><td>Harus ditangani</td><td>Ya, selalu</td><td>Ya, agar pengguna tidak menunggu tanpa kabar</td></tr></tbody></table><p>Perhatikan bahwa error juga <b>mengubah status HTTP</b>. Inilah alasan <code>createError({ statusCode: 404 })</code> bukan sekadar hiasan: mesin pencari dan klien HTTP membaca status tersebut, dan halaman yang mengembalikan 200 untuk konten yang hilang akan terus terindeks sebagai ada.</p>'
    },
    {
      type: 'example',
      title: 'Halaman error yang informatif dan tetap bisa dipulihkan',
      lang: 'html',
      output: false,
      code: `<!-- app/error.vue — menerima prop error dari Nuxt -->
<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const judul = computed(() => {
  switch (props.error.statusCode) {
    case 404: return 'Halaman tidak ditemukan'
    case 403: return 'Akses ditolak'
    case 500: return 'Terjadi kesalahan pada server'
    default: return 'Terjadi kesalahan'
  }
})

function keBeranda() {
  // bersihkan error lalu pindah — tanpa clearError, halaman error tetap menempel
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="layar-error">
    <p class="kode">{{ error.statusCode }}</p>
    <h1>{{ judul }}</h1>
    <p class="pesan">{{ error.statusMessage || 'Coba muat ulang halaman.' }}</p>
    <div class="aksi">
      <button @click="keBeranda">Ke beranda</button>
      <NuxtLink to="/bantuan">Hubungi bantuan</NuxtLink>
    </div>
    <!-- hanya tampil di pengembangan, tidak bocor ke pengguna -->
    <pre v-if="import.meta.dev" class="detail">{{ error.stack || error.message }}</pre>
  </div>
</template>`,
      explain: [
        'Prop <code>error</code> berisi <code>statusCode</code>, <code>statusMessage</code>, dan <code>stack</code>; ketiganya berasal dari objek yang dilempar oleh <code>createError</code>.',
        '<code>clearError({ redirect })</code> menghapus status error sekaligus berpindah halaman — tanpa argumen <code>redirect</code>, pengguna tetap berada pada halaman error kosong.',
        'Blok <code>import.meta.dev</code> menjaga detail teknis hanya tampil saat pengembangan; di produksi pengguna melihat pesan manusiawi, bukan tumpukan berkas.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Error fatal dan non-fatal</h3><p>Tidak semua error berhak menggantikan seluruh halaman. Sebuah kegagalan pada satu widget cuaca seharusnya tidak menghapus artikel yang sedang dibaca. Nuxt membedakan keduanya lewat properti <code>fatal</code>: bila <code>true</code>, render dihentikan dan <code>error.vue</code> ditampilkan; bila <code>false</code>, error dicatat pada <code>useError()</code> dan halaman tetap dirender.</p><table><thead><tr><th>Kasus</th><th><code>fatal</code></th><th>Perilaku</th></tr></thead><tbody><tr><td>Halaman tidak ditemukan</td><td><code>true</code></td><td>Layar 404 penuh, status 404</td></tr><tr><td>Endpoint utama gagal</td><td><code>true</code></td><td>Layar 500 penuh, konten tidak dipalsukan</td></tr><tr><td>Widget sampingan gagal</td><td><code>false</code></td><td>Widget menampilkan keadaan gagal, halaman tetap utuh</td></tr><tr><td>Validasi form di server</td><td><code>false</code></td><td>Pesan tampil di bawah input, bukan layar penuh</td></tr></tbody></table><p>Aturan praktisnya: <b>bila pengguna tidak bisa melanjutkan tugasnya karena kegagalan itu, jadikan fatal; bila masih bisa, jangan.</b> Pemilihan yang tepat membuat aplikasi terasa tahan banting tanpa kehilangan kejujuran pada kegagalan yang sebenarnya.</p>'
    },
    {
      type: 'example',
      title: 'Melempar error dari halaman dengan kode status yang tepat',
      lang: 'typescript',
      output: false,
      code: `<!-- app/pages/produk/[id].vue -->
<script setup lang="ts">
const route = useRoute()
const id = String(route.params.id)

const { data: produk, error } = await useFetch('/api/produk/' + id)

// gagal memuat: hentikan render, tampilkan app/error.vue dengan 404
if (error.value) {
  throw createError({
    statusCode: error.value.statusCode || 500,
    statusMessage: 'Produk tidak dapat dimuat',
    fatal: true,
  })
}

// berhasil tetapi kosong: 404 yang jujur, bukan halaman kosong
if (!produk.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Produk tidak ditemukan',
    fatal: true,
  })
}

// kegagalan non-fatal: catat, lalu tetap tampilkan bagian lain
const { data: ulasan, error: errUlasan } = await useFetch('/api/ulasan/' + id)
if (errUlasan) {
  console.warn('Ulasan gagal dimuat:', errUlasan.value?.message)
}
</script>

<template>
  <article>
    <h1>{{ produk.nama }}</h1>
    <section v-if="errUlasan" class="gagal">
      Ulasan sedang tidak tersedia.
    </section>
    <section v-else>
      <UlasanV v-for="u in ulasan" :key="u.id" :ulasan="u" />
    </section>
  </article>
</template>`,
      explain: [
        'Dua pemeriksaan berurutan membedakan \"permintaan gagal\" dari \"data tidak ada\" — keduanya layak 404, tetapi dengan pesan yang berbeda bermakna.',
        'Melempar error tanpa <code>fatal: true</code> pada kode yang berjalan di luar komponen tidak akan menghentikan render, sehingga properti itu disertakan secara eksplisit.',
        'Widget yang gagal memakai cabang non-fatal: pengguna kehilangan ulasan, tetapi artikel tetap terbaca — kegagalan sebagian tidak dijadikan kegagalan total.'
      ]
    },
    {
      type: 'example',
      title: 'Membatasi dampak kegagalan dengan NuxtErrorBoundary',
      lang: 'html',
      output: false,
      code: `<!-- app/pages/beranda.vue — satu widget gagal tidak menghapus seluruh halaman -->
<script setup lang="ts">
function tanganiError(err: unknown) {
  console.warn('Widget gagal:', err)
  // kirim laporan, lalu biarkan boundary menampilkan slot cadangan
}
</script>

<template>
  <div>
    <h1>Beranda</h1>

    <!-- tanpa boundary, kegagalan di sini menggantikan seluruh halaman -->
    <NuxtErrorBoundary @error="tanganiError">
      <template #error="{ error }">
        <div class="widget-gagal">
          <p>Grafik penjualan tidak dapat dimuat.</p>
          <code>{{ error?.message }}</code>
        </div>
      </template>

      <GrafikPenjualan />
    </NuxtErrorBoundary>

    <section class="lainnya">
      <KartuProduk v-for="p in produk" :key="p.id" :produk="p" />
    </section>
  </div>
</template>`,
      explain: [
        'Boundary menangkap error yang terjadi di dalam anaknya dan menampilkan slot <code>#error</code> alih-alih mengganti seluruh halaman.',
        'Slot cadangan membuat pengguna melihat penjelasan yang bisa dipahami, bukan layar kosong atau tumpukan teknis.',
        'Mengirim <code>@error</code> ke fungsi pelaporan memungkinkan kegagalan sebagian tetap terpantau tanpa harus mengorbankan seluruh halaman.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Penunjuk pemuatan dan keadaan menunggu</h3><p>Ada jeda antara klik dan halaman baru muncul. Tanpa isyarat visual, pengguna akan mengklik dua kali, menekan mundur, atau menutup tab — semuanya adalah akibat dari kebingungan, bukan dari lambatnya server. <code>&lt;NuxtLoadingIndicator/&gt;</code> menutup jeda itu dengan bar progres tipis di bagian atas layar selama navigasi berlangsung.</p><table><thead><tr><th>Elemen</th><th>Tampil kapan</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><code>NuxtLoadingIndicator</code></td><td>Selama perpindahan rute</td><td>Navigasi tunggal yang cepat</td></tr><tr><td><code>v-if=\"pending\"</code></td><td>Selama fetch berlangsung</td><td>Konten halaman yang berat</td></tr><tr><td><code>Skeleton</code></td><td>Selama menunggu, bentuk mirip akhir</td><td>Daftar, tabel, kartu</td></tr><tr><td><code>disabled</code> tombol</td><td>Selama submit berlangsung</td><td>Form yang tidak boleh dikirim dobel</td></tr></tbody></table><p>Perbedaan yang perlu diperhatikan: penunjuk pemuatan mengikuti <b>navigasi</b>, sedangkan <code>pending</code> pada <code>useFetch</code> mengikuti <b>permintaan data</b>. Keduanya bisa berjalan bersamaan atau terpisah — fetch yang lambat di halaman yang sudah tampil hanya memerlukan <code>pending</code>, tanpa penunjuk pemuatan.</p>'
    },
    {
      type: 'example',
      title: 'Kombinasi penunjuk pemuatan, skeleton, dan tombol terkunci',
      lang: 'html',
      output: false,
      code: `<!-- app.vue — penunjuk pemuatan untuk seluruh navigasi -->
<template>
  <NuxtLoadingIndicator color="#2563eb" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<!-- app/pages/keranjang.vue — status menunggu yang terlihat -->
<script setup lang="ts">
const { data, pending, refresh } = await useFetch('/api/keranjang')

const sedangKirim = ref(false)

async function selesaikanPesanan() {
  sedangKirim.value = true
  try {
    await $fetch('/api/pesanan', { method: 'POST' })
    await navigateTo('/pesanan/berhasil', { replace: true })
  } catch (e) {
    // keadaan gagal tetap ditampilkan di tempat, bukan lewat layar error
    console.error(e)
  } finally {
    sedangKirim.value = false
  }
}
</script>

<template>
  <section>
    <h1>Keranjang</h1>

    <div v-if="pending" class="skeleton" aria-busy="true">
      <div class="baris" v-for="i in 3" :key="i" />
    </div>

    <ul v-else>
      <li v-for="item in data" :key="item.id">{{ item.nama }} — {{ item.jumlah }}</li>
    </ul>

    <button :disabled="pending || sedangKirim" @click="selesaikanPesanan">
      {{ sedangKirim ? 'Mengirim pesanan…' : 'Selesaikan pesanan' }}
    </button>
  </section>
</template>`,
      explain: [
        'Skeleton dengan <code>aria-busy</code> memberi isyarat visual sekaligus isyarat aksesibilitas kepada pembaca layar bahwa area sedang dimuat.',
        'Tombol yang <code>disabled</code> selama pengiriman mencegah pesanan terkirim dua kali — penyebab paling umum transaksi dobel.',
        'Menggabungkan penunjuk pemuatan di <code>app.vue</code> dengan <code>pending</code> di halaman menutup dua jenis penantian sekaligus: berpindah rute dan menunggu data.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Error pada sisi server dan aliran data bertahap</h3><p>Sebagian kegagalan baru diketahui setelah halaman mulai dirender — basis data tidak menjawab, atau API pihak ketiga mengirim balasan yang tidak terduga. Pada mode server-side rendering, Nuxt menangani ini dengan dua strategi: bila error terjadi <i>sebelum</i> stream dimulai, respons dikirim sebagai halaman error utuh; bila terjadi <i>di tengah</i> stream, Nuxt mengirim penanda kegagalan agar klien tahu bahwa bagian yang tersisa tidak lengkap.</p><table><thead><tr><th>Waktu kejadian</th><th>Apa yang diterima klien</th><th>Status</th></tr></thead><tbody><tr><td>Sebelum render dimulai</td><td><code>error.vue</code> penuh</td><td>404 / 500</td></tr><tr><td>Saat stream berjalan</td><td>HTML parsial + penanda kegagalan</td><td>200 (sudah terkirim)</td></tr><tr><td>Saat fetch di klien</td><td>Kesalahan pada <code>error.value</code></td><td>Tetap 200</td></tr></tbody></table><p>Konsekuensinya penting: <b>status HTTP yang benar harus diputuskan secepat mungkin</b>. Memeriksa data lebih dulu lalu melempar error menghasilkan respons 404 yang jujur; melempar error setelah sebagian HTML terkirim membuat klien terjebak pada status 200 dengan konten setengah jadi. Prinsip yang sama berlaku pada streaming konten panjang: siapkan keadaan gagal di setiap segmen, bukan hanya di awal.</p>'
    },
    {
      type: 'example',
      title: 'Menangani kegagalan pada server route agar status tetap jujur',
      lang: 'typescript',
      output: false,
      code: `// server/api/laporan.ts — status yang benar lahir dari sini
export default defineEventHandler(async (event) => {
  const kategori = getQuery(event).kategori

  try {
    const data = await muatLaporan(String(kategori || 'semua'))
    return { ok: true, data }
  } catch (err) {
    // gagal karena input pengguna: 400, bukan 500
    if (err instanceof KategoriTidakDikenal) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Kategori tidak dikenal',
      })
    }

    // gagal karena sistem: 500, jangan bocorkan detail ke klien
    console.error('[laporan]', err)
    throw createError({
      statusCode: 500,
      statusMessage: 'Gagal memuat laporan',
    })
  }
})

// app/pages/laporan.vue — menampilkan status yang diterima
<script setup lang="ts">
const kategori = useRoute().query.kategori
const { data, error } = await useFetch('/api/laporan', {
  query: { kategori },
  // jangan simpan 400 di cache: pengguna akan memperbaiki inputnya
  getCachedData: () => undefined,
})

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode,
    statusMessage: error.value.statusMessage,
    fatal: true,
  })
}
</script>`,
      explain: [
        'Memisahkan 400 dan 500 pada server route membuat pesan yang diterima halaman sudah sesuai sebabnya — halaman dapat menampilkan saran perbaikan, bukan sekadar "terjadi kesalahan".',
        'Detail internal cukup dicatat di server; yang sampai ke klien hanya status dan pesan umum sehingga tidak ada informasi sistem yang bocor.',
        'Meneruskan <code>statusCode</code> dari respons ke <code>createError</code> di halaman menjaga status HTTP tetap jujur sampai ke pengguna akhir.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: membedakan error fatal, sebagian, dan penantian',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .bar button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 11px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: #334155; }
  .bar button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .prog { height: 3px; background: #2563eb; width: 0; transition: width .4s; border-radius: 2px; margin-bottom: 8px; }
  .stage { border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; min-height: 130px; padding: 12px; }
  .stage h4 { margin: 0 0 6px; font-size: 13px; }
  .stage .kode { font-size: 34px; font-weight: 800; color: #dc2626; line-height: 1; }
  .stage.err { background: #fef2f2; border-color: #fecaca; }
  .stage.ok { background: #f0fdf4; border-color: #bbf7d0; }
  .stage .skeleton div { height: 12px; background: #e2e8f0; border-radius: 4px; margin-bottom: 7px; }
  .stage .skeleton div:nth-child(2) { width: 80%; }
  .stage .skeleton div:nth-child(3) { width: 60%; }
  .stage .part { background: #fffbeb; border: 1px dashed #f59e0b; padding: 8px; border-radius: 6px; font-size: 12.5px; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih skenario kegagalan dan amati lapisan mana yang menanganinya</h3>
<div class="bar" id="bar"></div>
<div class="prog" id="prog"></div>
<div class="stage" id="stage">Pilih salah satu skenario di atas.</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 4 skenario</b> — perhatikan apakah seluruh halaman tertimpa atau hanya satu bagian.</div>
<script>
  var sken = [
    { nama: '404 fatal', render: function () {
      return '<div class="kode">404</div><h4>Halaman tidak ditemukan</h4>' +
             '<p>Coba muat ulang atau kembali ke beranda.</p>' +
             '<div class="part">app/error.vue menggantikan seluruh halaman · status HTTP 404</div>';
    } },
    { nama: '500 fatal', render: function () {
      return '<div class="kode">500</div><h4>Terjadi kesalahan pada server</h4>' +
             '<p>Tim kami sudah diberi tahu.</p>' +
             '<div class="part">createError({ fatal: true }) menghentikan render · status HTTP 500</div>';
    } },
    { nama: 'Widget sebagian', render: function () {
      return '<h4>Beranda</h4><p>Artikel utama tampil normal.</p>' +
             '<div class="part">NuxtErrorBoundary menangkap kegagalan grafik — hanya widget yang diganti, halaman tetap utuh.</div>' +
             '<p style="margin-top:6px">Kartu produk lain tetap bisa diklik.</p>';
    } },
    { nama: 'Menunggu (loading)', render: function () {
      return '<h4>Memuat data…</h4><div class="skeleton"><div></div><div></div><div></div></div>' +
             '<div class="part">pending = true · tidak ada error, hanya belum selesai · tombol dinonaktifkan</div>';
    } }
  ];
  var seen = {};
  var stage = document.getElementById('stage');
  var prog = document.getElementById('prog');

  function jalankan(i) {
    var s = sken[i];
    var btns = document.querySelectorAll('#bar button');
    for (var k = 0; k < btns.length; k++) btns[k].className = (k === i ? 'on' : '');
    prog.style.width = '0';
    stage.className = 'stage';
    stage.innerHTML = '<h4>Menjalankan ' + s.nama + '…</h4>';
    setTimeout(function () {
      prog.style.width = '100%';
      setTimeout(function () {
        stage.innerHTML = s.render();
        if (i < 2) stage.className = 'stage err';
        else if (i === 3) stage.className = 'stage';
        else stage.className = 'stage ok';
      }, 350);
    }, 120);
    seen[s.nama] = true;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + Object.keys(seen).length + ' dari ' + sken.length +
      ' skenario</b> — perhatikan apakah seluruh halaman tertimpa atau hanya satu bagian.';
  }

  var bar = document.getElementById('bar');
  for (var i = 0; i < sken.length; i++) {
    (function (idx) {
      var b = document.createElement('button');
      b.textContent = sken[idx].nama;
      b.onclick = function () { jalankan(idx); };
      bar.appendChild(b);
    })(i);
  }
</script>
</body>
</html>`,
      hint: 'Bandingkan "404 fatal" dengan "Widget sebagian": yang pertama menimpa seluruh halaman, yang kedua hanya mengganti satu bagian.'
    },
    {
      type: 'tip',
      title: 'Menulis pesan error yang benar-benar membantu',
      text: '<p>Pesan error terbaik menjawab tiga pertanyaan sekaligus: <b>apa yang terjadi, apa yang bisa dilakukan pengguna, dan apakah data mereka aman</b>. Bandingkan <code>\"Error 500\"</code> dengan <code>\"Gagal menyimpan perubahan. Data Anda tidak hilang — coba simpan ulang dalam beberapa detik.\"</code> Kedua pesan menunjukkan kegagalan yang sama, tetapi hanya yang kedua membuat pengguna tahu apa langkah berikutnya.</p><p>Satu kebiasaan yang membantu saat menguji: matikan koneksi sambil menelusuri aplikasi dan periksa satu per satu halaman yang muncul. Halaman yang menampilkan layar error tanpa tombol pulih adalah daftar pekerjaan yang sudah jadi.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan penanganan error yang paling merugikan',
      text: '<ul><li><b>Lupa <code>fatal</code> pada kegagalan utama.</b> Error non-fatal dicatat tetapi halaman tetap dirender — pengguna melihat halaman kosong dengan status 200, dan mesin pencari menganggap kontennya ada.</li><li><b>Menangkap semua exception tanpa menampilkannya.</b> <code>try/catch</code> yang hanya berisi <code>console.log</code> mengubah kegagalan menjadi keheningan; pengguna melihat data lama yang sudah usang tanpa tahu bahwa itu sudah kedaluwarsa.</li><li><b>Membuat <code>error.vue</code> tanpa tombol pulih.</b> Halaman error tanpa <code>clearError</code> atau tautan keluar membuat pengguna terjebak sampai ia menutup tab sendiri.</li><li><b>Menampilkan <code>stack</code> di produksi.</b> Selain menakuti pengguna, stack trace membocorkan struktur berkas dan nama internal proyek kepada siapa pun.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['createError', 'Fungsi untuk melempar error Nuxt yang membawa <code>statusCode</code>, <code>statusMessage</code>, dan opsi <code>fatal</code>.'],
        ['Error fatal', 'Kondisi ketika render dihentikan dan <code>app/error.vue</code> ditampilkan, disertai perubahan status HTTP.'],
        ['Error non-fatal', 'Kondisi ketika error dicatat pada <code>useError()</code> tetapi halaman tetap dirender.'],
        ['app/error.vue', 'Berkas halaman error bawaan yang menerima prop <code>error</code> berisi detail kegagalan.'],
        ['clearError', 'Fungsi untuk menghapus status error, sering dengan opsi <code>redirect</code> agar pengguna segera berpindah.'],
        ['NuxtErrorBoundary', 'Komponen pembungkus yang menangkap error pada keturunannya dan menampilkan slot <code>#error</code> sebagai gantinya.'],
        ['NuxtLoadingIndicator', 'Bar progres tipis pada bagian atas layar yang tampil selama perpindahan rute berlangsung.'],
        ['Pending', 'Status pada <code>useFetch</code> atau <code>useAsyncData</code> yang bernilai <code>true</code> selama permintaan berjalan.'],
        ['Skeleton', 'Bentuk bayangan yang meniru tata letak akhir konten agar pengguna mengenali apa yang sedang dimuat.'],
        ['Status HTTP', 'Kode respons seperti 200, 404, dan 500 yang ikut berubah ketika error dilempar; penting bagi mesin pencari dan klien.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>app/error.vue</code> yang menampilkan kode status, pesan, dan tombol ke beranda; lalu buka URL yang tidak ada untuk mengujinya.</li><li>Tambahkan kegagalan non-fatal pada satu widget di halaman beranda dengan <code>NuxtErrorBoundary</code>, lalu paksa widget itu gagal dan pastikan halaman tetap utuh.</li><li>Buat halaman detail yang melempar 404 ketika data kosong, dan periksa di tab Network bahwa status responsnya benar-benar 404.</li><li>Pasang <code>NuxtLoadingIndicator</code> pada <code>app.vue</code>, lalu tambahkan skeleton pada halaman yang fetch-nya lambat — amati keduanya berjalan pada saat yang sama.</li><li><b>Checkpoint:</b> kamu bisa membedakan error fatal dan non-fatal, menulis halaman error dengan tombol pulih, membatasi dampak kegagalan, serta memadukan penunjuk pemuatan dan skeleton tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    '<b>Error</b> dan <b>loading</b> adalah dua masalah berbeda: error mengubah status HTTP dan dirender lewat <code>app/error.vue</code>, loading cukup menampilkan isyarat penantian.',
    '<code>throw createError({ statusCode, statusMessage, fatal })</code> menentukan kode status dan apakah render berhenti seluruhnya.',
    'Gunakan <b>boundary</b> untuk mengurangi dampak kegagalan sebagian, dan <b><code>clearError({ redirect })</code></b> agar pengguna selalu punya jalan keluar dari layar error.',
    'Penunjuk pemuatan mengikuti <b>navigasi</b>, <code>pending</code> mengikuti <b>permintaan data</code>, dan tombol <code>disabled</code> mencegah tindakan ganda — ketiganya menutup jeda yang membingungkan.'
  ]
});
