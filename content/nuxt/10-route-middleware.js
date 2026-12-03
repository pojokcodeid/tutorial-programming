/* ============================================================
   Pelajaran Nuxt — 10: Route Middleware
   (Roadmap Level 3 — bab Layout & Middleware)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'route-middleware',
  title: 'Route Middleware',
  chapter: 'Layout & Middleware',
  duration: '20 menit',
  intro: [
    'Ada sejumlah keputusan yang harus dijatuhkan <i>sebelum</i> halaman dirender: pengguna belum masuk, peran pengguna bukan admin, atau ia sudah menyelesaikan langkah pertama. Menaruh pemeriksaan ini di dalam tiap halaman berarti menyalin blok yang sama puluhan kali — dan pada halaman ke-dua puluh, blok itu pasti sudah tidak lagi identik dengan yang pertama.',
    '<b>Middleware adalah fungsi yang berjalan di antara perpindahan URL dan render halaman.</b> Ia menerima objek rute tujuan, boleh membaca sesi dari cookie, dan boleh memutuskan untuk melanjutkan, mengalihkan, atau membatalkan. Karena ia berjalan sebelum komponen halaman dibuat, tidak ada kilasan konten yang bocor ke pengguna yang seharusnya tidak melihatnya.',
    'Pelajaran ini membahas penulisan middleware global pada <code>app/middleware/</code>, pemasangan per halaman lewat <code>definePageMeta</code>, urutan eksekusi ketika beberapa middleware aktif, pola proteksi rute dan pemeriksaan peran, serta batasan yang perlu diingat saat middleware berjalan pada sisi server.'
  ],
  objectives: [
    'Menulis middleware global dengan <code>defineNuxtRouteMiddleware</code> dan membaca <code>to</code> serta <code>from</code>',
    'Memasang middleware per halaman, menonaktifkan middleware bawaan, dan mengatur urutannya',
    'Menerapkan pola proteksi rute dan pemeriksaan peran tanpa menyebarkan logika di banyak halaman',
    'Menjelaskan kapan middleware berjalan di server dan di klien serta dampaknya pada keamanan'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Anatomi sebuah middleware</h3><p>Setiap berkas pada <code>app/middleware/</code> mengekspor satu fungsi yang dibungkus <code>defineNuxtRouteMiddleware</code>. Fungsi itu menerima satu argumen — objek berisi <code>to</code> (tujuan) dan <code>from</code> (asal) — dan mengembalikan salah satu dari tiga hal: <code>undefined</code> untuk melanjutkan, objek navigasi untuk mengalihkan, atau nilai lain yang ditolak oleh Nuxt.</p><table><thead><tr><th>Nilai kembalian</th><th>Arti</th><th>Contoh</th></tr></thead><tbody><tr><td><code>undefined</code> / tidak ada</td><td>Lanjutkan ke halaman tujuan</td><td>Sesi valid, lanjut membuka dasbor</td></tr><tr><td><code>navigateTo(\'/login\')</code></td><td>Alihkan ke tujuan lain</td><td>Belum masuk, pindah ke halaman masuk</td></tr><tr><td><code>abortNavigation()</code></td><td>Batalkan perpindahan</td><td>Peran tidak cukup, tetap di halaman lama</td></tr></tbody></table><p>Dua argumen yang selalu tersedia: <b><code>to</code></b> berisi path, params, query, dan meta halaman tujuan; <b><code>from</code></b> berisi informasi serupa untuk halaman yang ditinggalkan. Membandingkan keduanya memungkinkan logika seperti \"hanya jalankan saat rute tujuan berbeda\", yang mencegah pemeriksaan berjalan berulang tanpa perlu.</p>'
    },
    {
      type: 'example',
      title: 'Middleware global: log navigasi yang berguna untuk diagnosis',
      lang: 'typescript',
      output: false,
      code: `// middleware/catatan.ts — berjalan untuk SETIAP perpindahan halaman
export default defineNuxtRouteMiddleware((to, from) => {
  // hanya di klien dan hanya saat mode pengembangan
  if (import.meta.dev && import.meta.client) {
    console.log('[navigasi]', from.path, '→', to.path)
  }

  // jangan catat halaman yang sama berulang kali
  if (to.path === from.path) return

  // biarkan perpindahan berjalan tanpa mengubah apa pun
})

// nuxt.config.ts — daftarkan agar selalu ikut
export default defineNuxtConfig({
  app: {
    router: {
      // middleware bernama yang tidak dipasang per halaman
      options: {},
    },
  },
})`,
      explain: [
        'Middleware tanpa <code>return</code> apa pun berarti \"lanjutkan\"; inilah alasan log navigasi bisa berjalan tanpa mempengaruhi perilaku aplikasi.',
        'Penjaga <code>import.meta.dev</code> memastikan log tidak ikut terkompilasi ke dalam produksi sehingga tidak membanjiri konsol pengunjung nyata.',
        'Pengecekan <code>to.path === from.path</code> mencegah duplikasi ketika perubahan hanya terjadi pada query string.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Global, per halaman, dan nonaktif — tiga cara pemasangan</h3><p>Middleware bisa dipasang dengan tiga cara yang punya jangkauan berbeda. <b>Global</b> berarti berkas pada <code>app/middleware/</code> yang berakhiran <code>.global.ts</code> ikut berjalan untuk seluruh rute tanpa perlu dinyatakan di mana pun. <b>Per halaman</b> berarti middleware dipanggil lewat <code>definePageMeta</code> pada halaman yang membutuhkannya. <b>Nonaktif</b> berarti halaman sengaja menolak middleware bawaan dengan <code>middleware: false</code>.</p><table><thead><tr><th>Cara</th><th>Penulisan</th><th>Cakupan</th><th>Cocok untuk</th></tr></thead><tbody><tr><td>Global</td><td><code>app/middleware/catatan.global.ts</code></td><td>Semua rute</td><td>Log, pengukuran, setelan bahasa</td></tr><tr><td>Per halaman</td><td><code>definePageMeta({ middleware: \'auth\' })</code></td><td>Halaman bertanda</td><td>Proteksi area anggota</td></tr><tr><td>Bertumpuk</td><td><code>middleware: [\'auth\', \'peran\']</code></td><td>Urutan yang disebut</td><td>Pemeriksaan bertahap</td></tr><tr><td>Nonaktif</td><td><code>middleware: false</code></td><td>Menolak global</td><td>Halaman publik di proyek tertutup</td></tr></tbody></table><p>Urutan eksekusinya selalu sama: <b>global berjalan lebih dulu</b>, lalu middleware halaman sesuai urutan pada array, baru setelah itu komponen halaman dirender. Bila global menolak, middleware halaman tidak pernah sempat berjalan — sifat ini berguna untuk pemeriksaan sesi yang ingin diterapkan di seluruh proyek.</p>'
    },
    {
      type: 'example',
      title: 'Proteksi rute dengan fallback yang mengingat tujuan',
      lang: 'typescript',
      output: false,
      code: `// middleware/auth.ts — berjalan hanya untuk halaman yang menandainya
export default defineNuxtRouteMiddleware(async (to) => {
  const sesi = useSesi()

  // belum menaruh data? ambil dulu dari server — bukan berasumsi kosong
  if (!sesi.terisi) {
    await muatSesi()
  }

  if (!sesi.terautentikasi) {
    // sampaikan tujuan agar bisa dilanjutkan setelah masuk
    return navigateTo({
      path: '/masuk',
      query: { lanjut: to.fullPath },
    })
  }

  // sudah masuk tapi membuka halaman masuk: buang ke beranda
  if (to.path === '/masuk') return navigateTo('/')
})

// middleware/peran.ts — berjalan setelah auth pada array yang sama
export default defineNuxtRouteMiddleware((to) => {
  const peran = to.meta.peran
  const sesi = useSesi()

  if (peran && sesi.peran !== peran) {
    // tolak, jangan alihkan: pengguna sudah masuk, bukan salah halaman
    return abortNavigation({ statusCode: 403, statusMessage: 'Akses ditolak' })
  }
})

// app/pages/dasbor/profil.vue
<script setup lang="ts">
definePageMeta({
  middleware: ['auth', 'peran'],
  peran: 'admin',
})
</script>`,
      explain: [
        'Mengambil sesi bila belum tersedia membuat middleware aman dipanggil untuk navigasi pertama di server, bukan hanya untuk navigasi klien berikutnya.',
        'Mengirim <code>lanjut</code> berupa <code>fullPath</code> memungkinkan pengguna kembali persis ke tujuan aslinya, lengkap dengan query-nya.',
        'Pada array middleware, urutan dibaca dari kiri ke kanan sehingga <code>auth</code> selesai sebelum <code>peran</code> mulai — pemeriksaan peran hanya punya makna bila sesi sudah pasti ada.'
      ]
    },
    {
      type: 'example',
      title: 'Menonaktifkan middleware global pada halaman publik',
      lang: 'typescript',
      output: false,
      code: `// app/middleware/auth.global.ts — selalu ikut, kecuali halaman menolak
export default defineNuxtRouteMiddleware((to) => {
  // halaman yang menandai middleware: false tidak masuk pemeriksaan ini
  if (to.meta.middleware === false) return
  // ... logika pemeriksaan sesi
})

// app/pages/masuk.vue — publik, harus tetap terbuka
<script setup lang="ts">
definePageMeta({ middleware: false, layout: 'kosong' })
</script>

// app/pages/index.vue — halaman pendaratan juga publik
<script setup lang="ts">
definePageMeta({ middleware: false })
</script>`,
      explain: [
        'Middleware global yang cerdas memeriksa <code>to.meta.middleware</code> sehingga halaman publik bisa mengecualikan dirinya dengan satu baris metadata.',
        'Tanpa pengecualian ini, halaman masuk tidak akan pernah terbuka karena pemeriksaan sesi selalu berjalan lebih dulu dan mengalihkan pengguna kembali.',
        'Menempatkan <code>layout: \'kosong\'</code> bersama pengecualian membuat halaman masuk bebas dari kerangka sekaligus bebas dari pemeriksaan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Di sisi mana middleware berjalan?</h3><p>Pertanyaan ini menentukan apakah sebuah pemeriksaan bisa dipercaya. Pada navigasi pertama — pengguna membuka URL langsung dari address bar — middleware berjalan di <b>server</b>. Pada navigasi berikutnya di dalam aplikasi, ia berjalan di <b>klasien</b>. Keduanya menjalankan kode yang sama, tetapi keduanya tidak punya akses yang sama terhadap hal-hal tertentu.</p><table><thead><tr><th>Aspek</th><th>Saat render awal (server)</th><th>Saat navigasi klien</th></tr></thead><tbody><tr><td>Waktu jalan</td><td>Sebelum HTML dikirim</td><td>Sebelum komponen baru dibuat</td></tr><tr><td>Akses <code>useCookie</code></td><td>Ya, dari permintaan masuk</td><td>Ya, dari cookie dokumen</td></tr><tr><td>Akses basis data</td><td>Langsung, via server route</td><td>Hanya lewat <code>$fetch</code></td></tr><tr><td>Biaya bagi pengguna</td><td>Menambah TTFB</td><td>Terasa sebagai jeda navigasi</td></tr></tbody></table><p>Kesimpulan praktisnya: <b>anggap middleware tidak pernah menggantikan pemeriksaan di server route</b>. Middleware membuat pengalaman pengguna lebih baik dengan mengalihkan lebih awal, sedangkan penjaga sebenarnya tetap berada pada endpoint yang memegang data rahasia.</p>'
    },
    {
      type: 'text',
      html: '<h3>Middleware untuk kebutuhan non-keamanan</h3><p>Proteksi rute adalah penggunaan paling terkenal, tetapi middleware jauh lebih luas dari itu. Setelan bahasa, penanda halaman yang sedang dibaca, pengalihan lama ke alamat baru, hingga pengukuran waktu navigasi semuanya merupakan pekerjaan yang harus tahu ke mana pengguna pergi sebelum halaman tampil. Karena berada di titik itu, middleware adalah satu-satunya tempat yang bisa menangkap seluruh perpindahan tanpa menyentuh tiap halaman.</p><table><thead><tr><th>Kebutuhan</th><th>Apa yang dibaca</th><th>Apa yang dilakukan</th></tr></thead><tbody><tr><td>Bahasa situs</td><td>Cookie atau segmen path</td><td>Mengalihkan ke <code>/id/...</code> bila belum ada</td></tr><tr><td>Pengalihan lama</td><td>Daftar peta alamat</td><td><code>navigateTo</code> permanen ke alamat baru</td></tr><tr><td>Pengukuran</td><td>Waktu mulai dan selesai</td><td>Mengirim metrik ke endpoint analitik</td></tr><tr><td>Mode baca</td><td>Query <code>?baca=1</code></td><td>Menyetel tema sebelum halaman tampil</td></tr></tbody></table><p>Satu peringatan yang perlu diingat: <b>middleware bukan tempat untuk menulis URL</b>. Menambahkan query pada <code>to</code> dari dalam middleware memicu navigasi tambahan yang bisa berulang tanpa henti bila kondisinya tidak pernah terpenuhi. Simpan perubahan seperti itu pada halaman, dan biarkan middleware hanya mengambil keputusan pergi atau tetap.</p>'
    },
    {
      type: 'example',
      title: 'Pengalihan alamat lama dan penyetelan bahasa',
      lang: 'typescript',
      output: false,
      code: `// middleware/bahasa.ts — hanya untuk rute yang memakai segmen bahasa
export default defineNuxtRouteMiddleware((to) => {
  // daftar ini biasanya dibaca dari konfigurasi, bukan ditulis tangan
  const peta: Record<string, string> = {
    '/old-produk': '/produk',
    '/old-tentang': '/tentang',
    '/old-kontak': '/kontak',
  }

  if (peta[to.path]) {
    return navigateTo({ path: peta[to.path], query: to.query }, { replace: true })
  }

  // pastikan selalu ada bahasa; default berasal dari cookie yang sudah ada
  const bahasa = useCookie('bahasa', { default: () => 'id' })
  if (!to.path.startsWith('/' + bahasa.value)) {
    // biarkan halaman tanpa segmen bahasa, cukup setel cookie-nya
    bahasa.value = 'id'
  }
})`,
      explain: [
        'Pengalihan memakai <code>replace: true</code> sehingga alamat lama tidak tertimbun di riwayat — pengguna menekan mundur dan langsung mendarat di halaman sebelum alamat lama itu.',
        'Memakai <code>default</code> pada cookie membuat kode aman saat cookie belum pernah ditulis, tanpa perlu cabang pemeriksaan manual.',
        'Bila peta alamat panjang, pindahkan ke berkas terpisah agar middleware tetap terbaca dan mudah diuji dengan pemeriksaan sederhana.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: urutan middleware dan keputusan tiap langkah',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .ctl { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  .ctl label { font-size: 12.5px; color: #475569; font-weight: 700; }
  .ctl select, .ctl button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12.5px; color: #334155; }
  .ctl button { font-weight: 700; cursor: pointer; background: #2563eb; border-color: #2563eb; color: #fff; }
  .flow { display: flex; flex-direction: column; gap: 6px; }
  .step { border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 10px; background: #fff; font-size: 12.5px; display: flex; justify-content: space-between; gap: 8px; }
  .step .nm { font-weight: 700; }
  .step.pass { border-left: 4px solid #16a34a; }
  .step.fail { border-left: 4px solid #dc2626; background: #fef2f2; }
  .step.skip { border-left: 4px solid #cbd5e1; color: #94a3b8; }
  .step .st { font-family: ui-monospace, monospace; font-size: 11.5px; }
  .step.fail .st { color: #dc2626; font-weight: 700; }
  .step.pass .st { color: #16a34a; font-weight: 700; }
  .res { margin-top: 8px; font-size: 12.5px; background: #0f172a; color: #94a3b8; padding: 9px 10px; border-radius: 6px; }
  .res b { color: #38bdf8; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Jalankan sebuah rute dan lihat middleware mana yang menolak</h3>
<div class="ctl">
  <label>Tujuan</label>
  <select id="tujuan">
    <option value="/dasbor">/dasbor (butuh auth)</option>
    <option value="/dasbor/profil">/dasbor/profil (butuh auth + admin)</option>
    <option value="/masuk">/masuk (publik, tolak bila sudah masuk)</option>
    <option value="/produk">/produk (publik, tanpa middleware)</option>
  </select>
  <label>Sesi</label>
  <select id="sesi">
    <option value="tidak">belum masuk</option>
    <option value="user">masuk sebagai user</option>
    <option value="admin">masuk sebagai admin</option>
  </select>
  <label>Global</label>
  <select id="global">
    <option value="on">aktif</option>
    <option value="off">nonaktif (middleware: false)</option>
  </select>
  <button id="go">Navigasi</button>
</div>
<div class="flow" id="flow"></div>
<div class="res" id="res">Tekan Navigasi untuk menjalankan urutan middleware.</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 4 kombinasi</b> — coba gabungkan sesi berbeda dengan tujuan berbeda.</div>
<script>
  var seen = {};

  function run() {
    var tujuan = document.getElementById('tujuan').value;
    var sesi = document.getElementById('sesi').value;
    var glob = document.getElementById('global').value;
    var butuhAuth = tujuan.indexOf('/dasbor') === 0;
    var butuhAdmin = tujuan.indexOf('/profil') >= 0;
    var keMasuk = tujuan === '/masuk';

    var langkah = [];
    langkah.push({ nm: 'catatan.global.ts', jln: glob === 'on' });
    if (butuhAuth || keMasuk) langkah.push({ nm: 'auth.ts', jln: glob !== 'on' || butuhAuth || keMasuk });
    if (butuhAdmin) langkah.push({ nm: 'peran.ts', jln: true });

    var hasil = '', henti = false;
    var html = '';
    for (var i = 0; i < langkah.length; i++) {
      var l = langkah[i];
      var kelas = 'skip', status = 'dilewati';
      if (!henti && l.jln) {
        if (l.nm === 'catatan.global.ts') { kelas = 'pass'; status = 'lanjut (log saja)'; }
        else if (l.nm === 'auth.ts') {
          if (keMasuk && sesi !== 'tidak') { kelas = 'fail'; status = 'navigateTo /'; henti = true; hasil = 'Sudah masuk: dialihkan ke beranda (replace).'; }
          else if (!butuhAuth && !keMasuk) { kelas = 'skip'; status = 'tidak dipanggil'; }
          else if (sesi === 'tidak') { kelas = 'fail'; status = 'navigateTo /masuk'; henti = true; hasil = 'Belum masuk: dialihkan ke /masuk?lanjut=' + encodeURIComponent(tujuan); }
          else { kelas = 'pass'; status = 'lanjut'; }
        } else if (l.nm === 'peran.ts') {
          if (sesi === 'admin') { kelas = 'pass'; status = 'lanjut'; }
          else { kelas = 'fail'; status = 'abort 403'; henti = true; hasil = 'Peran tidak cukup: navigation dibatalkan, status 403.'; }
        }
      } else if (henti) { status = 'tidak dijalankan'; }
      html += '<div class="step ' + kelas + '"><span class="nm">' + l.nm +
              '</span><span class="st">' + status + '</span></div>';
    }
    if (!henti) hasil = 'Seluruh middleware lolos — halaman tujuan dirender.';

    document.getElementById('flow').innerHTML = html;
    document.getElementById('res').innerHTML = '<b>Hasil:</b> ' + hasil;
    seen[tujuan + '|' + sesi + '|' + glob] = true;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + Object.keys(seen).length + ' dari 4 kombinasi</b> — coba gabungkan sesi berbeda dengan tujuan berbeda.';
  }

  document.getElementById('go').onclick = run;
</script>
</body>
</html>`,
      hint: 'Coba tujuan /dasbor/profil dengan sesi "user": auth lolos tetapi peran menolak dengan 403, berbeda dengan kasus belum masuk yang justru dialihkan ke /masuk.'
    },
    {
      type: 'tip',
      title: 'Menjaga middleware tetap ringan dan dapat diprediksi',
      text: '<p>Middleware berjalan pada <b>setiap</b> perpindahan halaman, termasuk yang dilakukan berkali-kali dalam hitungan detik. Karena itu pekerjaan berat seperti memanggil tiga endpoint atau membaca basis data sebaiknya tidak dilakukan di sana. Bila sesi memang harus divalidasi, simpan hasilnya pada composable agar hanya divalidasi sekali per sesi, bukan sekali per klik.</p><p>Kebiasaan yang membantu: tulis middleware murni — <b>membaca keadaan, lalu memutuskan</b> — tanpa menuliskan apa pun ke keadaan lain. Middleware yang mengubah state global sulit diuji dan sering menghasilkan urutan eksekusi yang hanya benar pada satu jalur navigasi tertentu.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan pada route middleware',
      text: '<ul><li><b>Berasumsi sesi selalu terisi.</b> Pada render pertama di server, <code>useSesi()</code> mungkin masih kosong ketika middleware berjalan. Muat sesinya terlebih dahulu sebelum memeriksa statusnya.</li><li><b>Lupa <code>middleware: false</code> pada halaman masuk.</b> Akibatnya pengguna yang sudah masuk tidak bisa pernah membuka halaman masuk, dan yang belum masuk terus dialihkan ke halaman yang juga terproteksi — situasi tanpa jalan keluar.</li><li><b>Menyimpan secret pada <code>meta</code> halaman.</b> Metadata halaman ikut dikirim ke klien sebagai bagian dari payload. Informasi rahasia harus diperiksa di server route, bukan disimpan di <code>definePageMeta</code>.</li><li><b>Menjalankan logika berat di middleware global.</b> Middleware global berjalan untuk seluruh rute termasuk aset; satu blok yang mahal mengubah seluruh navigasi menjadi lambat tanpa keuntungan yang terlihat.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Route middleware', 'Fungsi yang berjalan antara perubahan URL dan render halaman, berhak melanjutkan, mengalihkan, atau membatalkan navigasi.'],
        ['defineNuxtRouteMiddleware', 'Pembungkus yang dipakai pada berkas middleware untuk mendapatkan tipe dan autocompletion yang benar.'],
        ['to dan from', 'Objek rute tujuan dan asal yang menjadi argumen tunggal middleware; keduanya berisi path, params, query, dan meta.'],
        ['Middleware global', 'Berkas berakhiran <code>.global.ts</code> pada <code>app/middleware/</code> yang berjalan untuk setiap rute tanpa perlu dinyatakan.'],
        ['definePageMeta', 'Makro kompilasi untuk metadata halaman, termasuk daftar <code>middleware</code> yang dipasang pada halaman tersebut.'],
        ['navigateTo', 'Fungsi pengalihan yang dikembalikan dari middleware untuk mengganti tujuan navigasi.'],
        ['abortNavigation', 'Fungsi untuk membatalkan perpindahan sehingga pengguna tetap berada di halaman sebelumnya.'],
        ['middleware: false', 'Penanda pada metadata halaman untuk mengecualikan diri dari middleware global.'],
        ['meta halaman', 'Data tambahan yang menempel pada rute, dibaca middleware lewat <code>to.meta</code> dan bisa diperluas bebas.'],
        ['Server route guard', 'Pemeriksaan keamanan yang sebenarnya berada pada endpoint data; middleware hanya pelengkap pengalaman, bukan penggantinya.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>app/middleware/catatan.global.ts</code> yang mencetak rute asal dan tujuan ke konsol, lalu buktikan ia berjalan pada setiap perpindahan halaman.</li><li>Tulis <code>middleware/auth.ts</code> yang mengalihkan ke <code>/masuk</code> dengan query <code>lanjut</code>, lalu lanjutkan tujuan itu setelah berhasil masuk.</li><li>Pasang <code>middleware: [\'auth\', \'peran\']</code> pada halaman admin dan buktikan urutan eksekusinya dengan menambahkan log sementara pada tiap berkas.</li><li>Tambahkan <code>middleware: false</code> pada halaman masuk dan uji kedua kondisi: belum masuk dan sudah masuk.</li><li><b>Checkpoint:</b> kamu bisa menulis middleware global dan per halaman, mengatur urutan serta pengecualian, menjelaskan perbedaan perilaku server-klasien, dan menempatkan pemeriksaan keamanan sebenarnya di tempat yang tepat tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Middleware ditulis dengan <b><code>defineNuxtRouteMiddleware((to, from) =&gt; ...)</code></b>; tidak mengembalikan apa pun berarti melanjutkan navigasi.',
    'Tiga cara pemasangan: <b>global</b> (<code>.global.ts</code>), <b>per halaman</b> (<code>definePageMeta</code>), dan <b>nonaktif</b> (<code>middleware: false</code>); urutannya selalu global dulu, lalu daftar per halaman.',
    'Gunakan <b><code>navigateTo</code></b> untuk mengalihkan dengan membawa tujuan asal, dan <b><code>abortNavigation</code></b> untuk menolak tanpa memindahkan pengguna.',
    'Middleware berjalan di server saat render awal dan di klien saat navigasi berikutnya — karena itu <b>penjaga keamanan sejati tetap berada di server route</b>.'
  ]
});
