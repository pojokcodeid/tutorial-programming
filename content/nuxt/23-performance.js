/* ============================================================
   Pelajaran Nuxt — 23: Web Workers & Optimasi Performa
   (Roadmap Level 8 — bab Kualitas & Optimasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'performance',
  title: 'Web Workers & Optimasi Performa',
  chapter: 'Kualitas & Optimasi',
  duration: '24 menit',
  intro: [
    'Satu tugas yang berjalan 200 milidetik terasa cepat saat terjadi sekali, dan menghancurkan pengalaman ketika terjadi pada setiap ketikan. Mengurutkan daftar puluhan ribu baris, mengurai berkas CSV besar, atau menghitung ulang grafik di tengah animasi semuanya memperebutkan utas utama — utas yang sama yang menangani klik, ketikan, dan pengguliran.',
    '<b>Web Worker memindahkan pekerjaan itu ke utas terpisah.</b> Ia berjalan pada benang sendiri, tidak bisa menyentuh DOM, dan berkomunikasi hanya lewat pesan. Perubahan arsitektur ini terdengar berat, tetapi biayanya kecil: satu berkas worker, satu fungsi kirim, satu pendengar balasan. Yang didapat adalah antarmuka yang tetap responsif berapa pun beratnya perhitungan.',
    'Pelajaran ini membahas pemindahan komputasi berat ke worker dari dalam Nuxt, pemuatan lazy hydration agar komponen tidak berebut benang pada awal muat, pembagian kode per rute, hingga pengukuran performa dengan <code>nuxt analyze</code> dan penjadwalan ulang pekerjaan yang berat.'
  ],
  objectives: [
    'Memindahkan komputasi berat ke Web Worker dan berkomunikasi lewat <code>postMessage</code>',
    'Menjelaskan hydration tertunda serta memakai <code>lazy</code> dan <code>hydrate-on-visible</code>',
    'Mengukur dan mengurangi ukuran bundel dengan code splitting serta analisis',
    'Menyusun perbaikan performa berdasarkan pengukuran, bukan dugaan'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Utama, worker, dan batas yang memisahkan keduanya</h3><p>Utama utama memegang seluruh yang bersentuhan dengan pengguna: DOM, event, animasi, dan pengguliran. Worker memegang perhitungan murni — fungsi masukan-keluaran tanpa tahu sedikitpun tentang tampilan. Keduanya hanya bisa berbicara melalui pesan, dan keterbatasan ini justru yang membuatnya aman: mustahil bagi worker untuk membekukan antarmuka secara tidak sengaja.</p><table><thead><tr><th>Aspek</th><th>Utama utama</th><th>Web Worker</th></tr></thead><tbody><tr><td>Akses DOM</td><td>Ya</td><td>Tidak sama sekali</td></tr><tr><td>Menangani klik dan ketikan</td><td>Ya</td><td>Tidak</td></tr><tr><td>Perhitungan berat</td><td>Bersaing dengan UI</td><td>Berjalan sendiri</td></tr><tr><td>Bagaimana bertukar data</td><td>Fungsi langsung</td><td><code>postMessage</code> (salinan)</td></tr><tr><td>Waktu pembuatan</td><td>Selalu ada</td><td>Saat pertama dibutuhkan</td></tr></tbody></table><p>Satu hal yang perlu diingat soal <code>postMessage</code>: data yang dikirim <b>disalin</b>, bukan dirujuk. Untuk objek kecil ini tidak terasa; untuk larik besar, penyalinan itu sendiri bisa berbiaya. Pada kasus data yang sangat besar, cara yang lebih hemat adalah mentransfer kepemilikan buffer dengan <code>transfer</code> — data berpindah sepenuhnya dan pengirim kehilangan aksesnya.</p>'
    },
    {
      type: 'example',
      title: 'Worker yang mengurutkan data tanpa membekukan antarmuka',
      lang: 'html',
      output: false,
      code: `<!-- public/workers/urut.js — berkas worker di folder publik -->
self.onmessage = function (e) {
  const data = e.data
  if (data.perintah === 'urut') {
    const hasil = data.baris.slice().sort(function (a, b) {
      return data.kolom === 'harga' ? a.harga - b.harga : a.nama.localeCompare(b.nama)
    })
    self.postMessage({ perintah: 'selesai', baris: hasil })
  }
}

<!-- app/components/TabelBesar.vue -->
<script setup lang="ts">
const baris = ref<any[]>([])
const sedangProses = ref(false)
let worker: Worker | null = null

onMounted(() => {
  // worker dibuat sekali dan dipakai ulang untuk setiap permintaan
  worker = new Worker('/workers/urut.js')
  worker.onmessage = (e) => {
    baris.value = e.data.baris
    sedangProses.value = false
  }
})

async function proses() {
  sedangProses.value = true
  const mentah = await $fetch('/api/penjualan-besar')
  // kirim salinan; UI tetap bisa diklik selama pengurutan berlangsung
  worker?.postMessage({ perintah: 'urut', baris: mentah, kolom: 'harga' })
}

onBeforeUnmount(() => {
  worker?.terminate()
  worker = null
})
</script>

<template>
  <button :disabled="sedangProses" @click="proses">
    {{ sedangProses ? 'Mengurutkan…' : 'Muat dan urutkan' }}
  </button>
  <p v-if="sedangProses">Tombol lain tetap bisa diklik.</p>
</template>`,
      explain: [
        'Worker dibuat sekali pada <code>onMounted</code> dan dibersihkan pada <code>onBeforeUnmount</code> agar tidak menumpuk selama pengguna berpindah halaman.',
        'Data dikirim sebagai salinan sehingga worker bebas mengubahnya tanpa mempengaruhi state halaman.',
        'Status <code>sedangProses</code> memberi isyarat visual tanpa memblokir tombol lain — persis manfaat utama dari pemisahan benang.'
      ]
    },
    {
      type: 'example',
      title: 'Memindahkan pekerjaan berat tanpa membuat berkas worker terpisah',
      lang: 'typescript',
      output: false,
      code: `// composable/useProsesBerat.ts — worker dibuat dari Blob, tanpa berkas tambahan
export function useProsesBerat() {
  const hasil = ref<number | null>(null)
  const sedang = ref(false)
  let worker: Worker | null = null

  async function hitung(input: number[]) {
    sedang.value = true

    // isi worker ditulis sebagai teks, lalu dijadikan sementara
    const sumber = [
      'self.onmessage = function (e) {',
      '  var total = 0',
      '  for (var i = 0; i < e.data.length; i++) total += e.data[i]',
      '  self.postMessage(total)',
      '}',
    ].join('\n')
    const url = URL.createObjectURL(new Blob([sumber], { type: 'text/javascript' }))
    worker = new Worker(url)
    URL.revokeObjectURL(url)

    worker.onmessage = (e) => {
      hasil.value = e.data
      sedang.value = false
      worker?.terminate()
      worker = null
    }

    worker.postMessage(input)
  }

  return { hasil, sedang, hitung }
}`,
      explain: [
        'Pendekatan Blob menghilangkan kebutuhan berkas worker terpisah — cocok untuk logika kecil yang hanya dipakai satu tempat.',
        '<code>revokeObjectURL</code> membebaskan memori yang dipakai URL sementara begitu worker dibuat.',
        'Worker langsung dihentikan setelah selesai sehingga tidak ada benang menganggur yang menunggu pesan berikutnya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Hydration tertunda: memberi antarmuka waktu bernapas</h3><p>Seluruh komponen yang dirender di server ikut diambil alih ketika skrip termuat. Untuk halaman sederhana ini tidak terasa; untuk halaman dengan banyak komponen, prosesnya memperebutkan benang utama tepat saat pengguna mulai berinteraksi. <b>Lazy hydration</b> menunda pengambilan alih sampai komponen benar-benar dibutuhkan.</p><table><thead><tr><th>Strategi</th><th>Kapan diambil alih</th><th>Cocok untuk</th></tr></thead><tbody><tr><td>Bawaan</td><td>Segera setelah skrip siap</td><td>Konten di atas layar</td></tr><tr><td><code>lazy</code></td><td>Saat koneksi menganggur</td><td>Konten di bawah layar</td></tr><tr><td><code>hydrate-on-visible</code></td><td>Saat masuk viewport</td><td>Komentar, kartu lanjutan</td></tr><tr><td><code>hydrate-on-idle</code></td><td>Saat benang menganggur</td><td>Konten penting tapi tidak mendesak</td></tr><tr><td><code>hydrate-on-media-query</code></td><td>Saat kondisi layar terpenuhi</td><td>Sidebar yang hanya ada di layar lebar</td></tr></tbody></table><p>Aturan pemilihan yang praktis: <b>komponen yang bisa diklik harus segera hidup, komponen yang hanya dibaca boleh menunggu</b>. Menunda hydration pada tombol utama justru menghasilkan pengalaman yang terasa rusak — pengguna menekan tanpa ada respon.</p>'
    },
    {
      type: 'example',
      title: 'Menunda hydration pada komponen yang tidak mendesak',
      lang: 'html',
      output: false,
      code: `<!-- app/pages/beranda.vue -->
<script setup lang="ts">
// hydration tertunda berdasarkan posisi di layar
definePageMeta({
  // komponen anak bisa dinyatakan tertunda per kasus
})
</script>

<template>
  <div>
    <!-- segera hidup: ini yang diklik pengguna lebih dulu -->
    <HeroPencarian />

    <!-- menunggu masuk viewport: komentar bisa menunggu -->
    <ClientOnly>
      <Komentar
        hydrate-on-visible="{ visibleMargin: '300px' }"
        :artikel-id="artikel.id"
      />
      <template #fallback>
        <div class="skeleton-komentar" aria-busy="true" />
      </template>
    </ClientOnly>

    <!-- menunggu benang menganggur: rekomendasi tidak mendesak -->
    <Rekomendasi hydrate-on-idle="{ timeout: 3000 }" />
  </div>
</template>`,
      explain: [
        '<code>ClientOnly</code> menjamin komponen hanya dirender di klien sehingga fallback-nya tampil selama hydration tertunda.',
        'Margin viewport pada <code>hydrate-on-visible</code> membuat komponen hidup sedikit sebelum terlihat, sehingga tidak ada jeda saat pengguna mulai membaca.',
        'Konten pencarian tetap tanpa penundaan karena komponen inilah yang paling sering disentuh dalam beberapa detik pertama.'
      ]
    },
    {
      type: 'example',
      title: 'Mengurangi bundel: pemisahan kode dan analisis',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — pengaturan yang mempengaruhi ukuran bundel
export default defineNuxtConfig({
  // impor dinamis otomatis memisahkan rute menjadi berkas terpisah
  experimental: {
    payloadExtraction: true, // payload dipisah dari HTML utama
  },

  build: {
    transpile: ['konvivensi-besar'], // hanya bila perlu
  },

  vite: {
    build: {
      chunkSizeWarningLimit: 600, // batas peringatan dalam KB
    },
  },
})

// cara memisahkan pustaka berat agar tidak ikut pada bundel awal
const { data } = await useAsyncData('ringkas', async () => {
  // impor dinamis: hanya diunduh saat fungsi ini dipanggil
  const { hitungPanjang } = await import('../utils/hitung-panjang')
  return hitungPanjang(await $fetch('/api/dokumen'))
})

// perintah untuk melihat isi bundel
// npx nuxt build --analyze
// npx nuxt analyze`,
      explain: [
        'Impor dinamis membuat berkas pustaka terpisah sehingga pengunjung halaman awal tidak mengunduhnya.',
        'Perintah analyze menghasilkan peta ukuran tiap modul — biasanya menunjukkan satu-dua pustaka yang tidak terduga menyumbang paling besar.',
        'Payload yang dipisahkan membuat HTML awal tetap kecil walaupun data halaman cukup besar.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Urutan perbaikan yang didasarkan pengukuran</h3><p>Perbaikan performa tanpa pengukuran hampir selalu menebak. Angka yang dibutuhkan datang dari dua sisi: <b>lab</b> untuk perbandingan yang stabil antar perubahan, dan <b>lapangan</b> untuk mengetahui apa yang benar-benar dirasakan pengguna pada perangkat nyata. Keduanya punya peran berbeda dan tidak saling menggantikan.</p><table><thead><tr><th>Metrik</th><th>Sumber</th><th>Target wajar</th></tr></thead><tbody><tr><td>LCP (konten utama)</td><td>Lighthouse, CrUX</td><td>&lt; 2,5 detik</td></tr><tr><td>INP (respons interaksi)</td><td>Lighthouse, CrUX</td><td>&lt; 200 ms</td></tr><tr><td>CLS (geser tata letak)</td><td>Lighthouse, CrUX</td><td>&lt; 0,1</td></tr><tr><td>Ukuran bundel awal</td><td><code>nuxt analyze</code></td><td>&lt; 200 KB terkompresi</td></tr><tr><td>TTFB</td><td>Ukur server</td><td>&lt; 800 ms</td></tr></tbody></table><p>Urutan yang biasanya memberi hasil terbesar: <b>pertama</b> perbaiki gambar dan aset yang paling sering muncul, <b>kedua</b> kurangi ukuran bundel awal dengan impor dinamis, <b>ketiga</b> pindahkan pekerjaan berat ke worker, dan <b>keempat</b> baru menyempurnakan hydration. Setiap langkah diukur ulang sebelum lanjut ke langkah berikutnya.</p>'
    },
    {
      type: 'text',
      html: '<h3>Aset, gambar, dan anggaran unduhan</h3><p>Sebagian besar halaman berat bukan berat karena JavaScript, melainkan karena gambar yang dikirim tanpa pertimbangan ukuran. Satu gambar lebar 4000 piksel yang ditampilkan dalam kotak 300 piksel membuang jutaan byte untuk detail yang tidak pernah terlihat. Perbaikan paling murah pada topik performa justru ada di sini.</p><table><thead><tr><th>Praktik</th><th>Efek</th><th>Biaya penerapan</th></tr></thead><tbody><tr><td>Format modern (AVIF/WebP)</td><td>50–70% lebih kecil</td><td>Rendah, satu atribut</td></tr><tr><td>Ukuran sesuai tampilan</td><td>Unduhan turun drastis</td><td>Rendah</td></tr><tr><td><code>loading="lazy"</code></td><td>Unduhan awal berkurang</td><td>Nol</td></tr><tr><td>Preload gambar utama</td><td>LCP membaik</td><td>Sedang, satu tag</td></tr><tr><td>Dimensi eksplisit</td><td>Pergeseran tata letak nol</td><td>Nol</td></tr></tbody></table><p>Urutan pemeriksaan yang paling efisien: buka tab Network, urutkan berkas menurut ukuran, lalu periksa lima teratas. Hampir selalu ada satu atau dua gambar yang menyumbang lebih dari separuh total, dan memperbaikinya memberi hasil lebih besar daripada seluruh penyesuaian konfigurasi yang ada.</p>'
    },
    {
      type: 'example',
      title: 'Menyiapkan gambar agar murah dan tidak bergeser',
      lang: 'html',
      output: false,
      code: `<!-- app/components/KartuProduk.vue -->
<script setup lang="ts">
defineProps<{
  gambar: string
  alt: string
  judul: string
}>()

// format modern diberikan lebih dulu, format lama sebagai cadangan
const srcSet = (nama: string) =>
  [
    nama + '?w=400&format=avif 400w',
    nama + '?w=800&format=avif 800w',
    nama + '?w=400&format=webp 400w',
  ].join(', ')
</script>

<template>
  <article class="kartu">
    <img
      :src="gambar + '?w=800&format=webp'"
      :srcset="srcSet(gambar)"
      sizes="(max-width: 640px) 100vw, 400px"
      :alt="alt"
      width="800"
      height="600"
      loading="lazy"
      decoding="async"
    />
    <h3>{{ judul }}</h3>
  </article>
</template>`,
      explain: [
        'Atribut <code>width</code> dan <code>height</code> membuat ruang gambar dipesan sebelum gambar tiba sehingga tata letak tidak bergeser.',
        '<code>loading="lazy"</code> menunda unduhan gambar yang berada di luar viewport; gambar utama justru sebaiknya tidak ditunda.',
        '<code>sizes</code> memberi tahu peramban lebar tampilan sebenarnya sehingga ia memilih sumber yang sesuai, bukan yang terbesar.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: membandingkan benang terblokir dengan pekerjaan di worker',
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
  .demo { display: flex; gap: 10px; }
  .col { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin-bottom: 6px; }
  .meter { height: 14px; background: #f1f5f9; border-radius: 4px; overflow: hidden; margin-bottom: 6px; }
  .meter i { display: block; height: 100%; background: #2563eb; width: 0; transition: width .2s; }
  .clicks { font-size: 12.5px; color: #334155; min-height: 40px; }
  .clicks b { color: #2563eb; }
  .stat { font-family: ui-monospace, monospace; font-size: 12px; color: #475569; line-height: 1.7; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Klik tombol "hitung" lalu terus klik kotak — bandingkan respons kedua kolom</h3>
<div class="bar" id="bar"></div>
<div class="demo">
  <div class="col">
    <div class="lbl">Di benang utama</div>
    <div class="meter"><i id="m1"></i></div>
    <div class="clicks" id="c1">Belum dijalankan.</div>
    <div class="stat" id="s1">—</div>
  </div>
  <div class="col">
    <div class="lbl">Di Web Worker</div>
    <div class="meter"><i id="m2"></i></div>
    <div class="clicks" id="c2">Belum dijalankan.</div>
    <div class="stat" id="s2">—</div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 2 mode</b> — jalankan keduanya dan hitung berapa kali kotak bisa diklik.</div>
<script>
  var mode = [
    { nama: 'Benang utama', id: 1 },
    { nama: 'Web Worker', id: 2 }
  ];
  var seen = {};
  var klik = { 1: 0, 2: 0 };
  var jalan = { 1: false, 2: false };
  var mulai = { 1: 0, 2: 0 };

  function berat(n) {
    var total = 0;
    for (var i = 0; i < n; i++) total += Math.sqrt(i * i) % 97;
    return total;
  }

  function pilih(i) {
    var btns = document.querySelectorAll('#bar button');
    for (var k = 0; k < btns.length; k++) btns[k].className = (k === i ? 'on' : '');
    var id = mode[i].id;
    if (jalan[id]) return;
    jalan[id] = true;
    mulai[id] = Date.now();
    klik[id] = 0;

    var bar = document.getElementById('m' + id);
    var kliks = document.getElementById('c' + id);
    var stat = document.getElementById('s' + id);
    kliks.innerHTML = 'Menghitung… <b>terus klik kotak ini</b>';
    stat.textContent = 'berjalan…';

    var progres = 0;
    var interval = setInterval(function () {
      progres += 4;
      bar.style.width = Math.min(progres, 100) + '%';
      if (progres >= 100) clearInterval(interval);
    }, 40);

    setTimeout(function () {
      // pekerjaan berat: di utama ia memblokir, di worker tidak
      var hasil = berat(12000000);
      var durasi = Date.now() - mulai[id];
      jalan[id] = false;
      bar.style.width = '100%';
      kliks.innerHTML = 'Selesai. Kotak terklik <b>' + klik[id] + '×</b> selama proses.';
      stat.textContent = 'hasil ' + hasil + ' · durasi ' + durasi + ' ms';
      seen[mode[i].nama] = true;
      document.getElementById('foot').innerHTML =
        'Sudah dicoba: <b>' + Object.keys(seen).length + ' dari ' + mode.length +
        ' mode</b> — jalankan keduanya dan hitung berapa kali kotak bisa diklik.';
    }, id === 1 ? 50 : 600);
  }

  document.querySelectorAll('.clicks').forEach(function (el, idx) {
    el.style.cursor = 'pointer';
    el.style.border = '1px dashed #cbd5e1';
    el.style.borderRadius = '6px';
    el.style.padding = '6px 8px';
    el.onclick = function () {
      var id = idx + 1;
      if (!jalan[id]) return;
      klik[id]++;
      el.innerHTML = 'Menghitung… <b>klik ke-' + klik[id] + '</b>';
    };
  });

  var bar = document.getElementById('bar');
  for (var i = 0; i < mode.length; i++) {
    (function (idx) {
      var b = document.createElement('button');
      b.textContent = mode[idx].nama;
      b.onclick = function () { pilih(idx); };
      bar.appendChild(b);
    })(i);
  }
</script>
</body>
</html>`,
      hint: 'Jalankan "Benang utama" lalu terus klik kotaknya — hampir tidak ada respon. Ulangi dengan "Web Worker" dan bandingkan jumlah klik yang tercatat.'
    },
    {
      type: 'tip',
      title: 'Mengukur sebelum dan sesudah setiap perubahan',
      text: '<p>Simpan angka sebelum memulai perbaikan: waktu muat, ukuran bundel, dan jumlah komponen yang ikut hydrate. Tanpa angka awal, hasil sesudahnya tidak bermakna — perasaan \"terasa lebih cepat\" sering berbeda dengan kenyataan pada perangkat yang lebih lambat.</p><p>Kebiasaan yang membantu: ukur pada perangkat kelas menengah, bukan hanya pada laptop pengembangan. Perbedaan yang tidak terlihat di perangkat cepat sering muncul sebagai jeda yang menyebalkan pada perangkat yang lebih lambat, dan justru di situlah mayoritas pengguna berada.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan optimasi yang justru memperlambat',
      text: '<ul><li><b>Memindahkan pekerjaan kecil ke worker.</b> Biaya menyalin data melalui <code>postMessage</code> melampaui manfaatnya; pekerjaan di bawah 50 ms hampir selalu lebih cepat dijalankan langsung.</li><li><b>Menunda hydration pada tombol utama.</b> Pengguna menekan tanpa respon karena listener belum terpasang — terasa rusak padahal skrip sudah termuat.</li><li><b>Optimasi tanpa pengukuran.</b> Mengganti pustaka berdasarkan rekomendasi orang lain tanpa memeriksa dampaknya pada kasus sendiri menghasilkan kode yang lebih rumit tanpa kecepatan yang terbukti.</li><li><b>Mengabaikan gambar.</b> Satu gambar 3 MB menelan lebih banyak waktu daripada seluruh pengoptimalan JavaScript yang pernah dilakukan; periksa aset lebih dulu sebelum menyentuh kode.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Web Worker', 'Benang eksekusi terpisah yang menjalankan JavaScript tanpa akses DOM, berkomunikasi lewat <code>postMessage</code>.'],
        ['postMessage', 'Cara bertukar data antara utama dan worker; nilai yang dikirim disalin, bukan dirujuk bersama.'],
        ['Transferable', 'Opsi pengiriman yang memindahkan kepemilikan buffer sehingga tidak ada penyalinan data besar.'],
        ['Lazy hydration', 'Menunda pengambilan alih komponen dari server sampai komponen benar-benar dibutuhkan.'],
        ['hydrate-on-visible', 'Strategi hydration yang menunggu komponen masuk viewport sebelum listener dipasang.'],
        ['hydrate-on-idle', 'Strategi hydration yang menunggu benang utama menganggur, dengan batas waktu maksimum.'],
        ['Code splitting', 'Membagi bundel menjadi berkas terpisah agar hanya yang dibutuhkan yang diunduh.'],
        ['LCP', 'Largest Contentful Paint — waktu sampai konten terbesar terlihat; indikator utama kecepatan visual.'],
        ['INP', 'Interaction to Next Paint — ukuran responsivitas saat pengguna berinteraksi dengan halaman.'],
        ['CLS', 'Cumulative Layout Shift — ukuran seberapa banyak tata letak bergeser selama halaman dimuat.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat worker yang mengurutkan daftar besar, lalu ukur waktu klik sampai tampilan berubah sebelum dan sesudah pemindahan.</li><li>Tambahkan <code>hydrate-on-visible</code> pada komomentar dan buktikan lewat tab Network bahwa skrip komponen baru dimuat ketika mendekati viewport.</li><li>Jalankan <code>nuxt build --analyze</code>, identifikasi tiga modul terbesar, lalu pisahkan salah satunya dengan impor dinamis.</li><li>Bandingkan angka LCP pada halaman sebelum dan sesudah mengompresi gambar utama; catat selisihnya.</li><li><b>Checkpoint:</b> kamu bisa memindahkan komputasi ke worker, menunda hydration dengan tepat, mengukur ukuran bundel, serta menyusun urutan perbaikan berdasarkan pengukuran tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Web Worker menjalankan perhitungan pada benang terpisah tanpa akses DOM; komunikasi hanya lewat <b><code>postMessage</code></b> yang menyalin data.',
    'Pindahkan pekerjaan yang <b>lebih dari 50 ms</b>; pekerjaan kecil justru lebih lambat karena biaya penyalinan.',
    '<b>Lazy hydration</b> menunda pengambilan alih komponen — konten yang hanya dibaca boleh menunggu, tombol utama tidak.',
    'Perbaiki berdasarkan angka: ukur aset lebih dulu, lalu bundel, lalu worker, lalu hydration — <b>tiap langkah diukur ulang</b> sebelum lanjut.'
  ]
});
