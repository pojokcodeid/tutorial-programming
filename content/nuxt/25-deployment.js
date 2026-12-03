/* ============================================================
   Pelajaran Nuxt — 25: Deployment: Node, Static & Cloud
   (Roadmap Level 9–11 — bab Deployment & Proyek)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'deployment',
  title: 'Deployment: Node, Static & Cloud',
  chapter: 'Deployment & Proyek',
  duration: '24 menit',
  intro: [
    'Kode yang berjalan sempurna di mesin pengembang belum berarti apa-apa sampai orang lain bisa membukanya. Proses memindahkan aplikasi dari laptop ke lingkungan yang selalu menyala inilah yang disebut deploy — dan di titik inilah seluruh keputusan arsitektur diuji: apakah ada berkas yang lama tidak ikut terbawa, apakah variabel lingkungan tersedia, dan apakah aplikasi mampu berjalan pada runtime yang disediakan hosting.',
    '<b>Nuxt menghasilkan tiga bentuk keluaran yang berbeda.</b> Server Node penuh untuk aplikasi yang membutuhkan render saat diminta, situs statis untuk yang sepenuhnya bisa dibangun di muka, dan fungsi serverless untuk platform yang menjalankan kode per permintaan. Pilihan keluaran menentukan perintah build, lokasi artefak, dan cara variabel lingkungan dibaca saat berjalan.',
    'Pelajaran ini membahas menjalankan server hasil build secara manual, menghasilkan situs statis, memilih preset Nitro untuk tiap platform, mengatur variabel lingkungan di produksi, menyusun Docker bila diperlukan, hingga checklist rilis yang sebaiknya dilalui sebelum menekan tombol terakhir.'
  ],
  objectives: [
    'Menjalankan hasil build sebagai server Node dan sebagai situs statis',
    'Memilih preset Nitro yang sesuai untuk tiap platform penempatan',
    'Mengatur variabel lingkungan dan runtime config pada produksi',
    'Menyusun Docker serta melalui checklist rilis sebelum aplikasi dibuka publik'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Tiga bentuk keluaran dan siapa yang menjalankannya</h3><p>Perintah build menentukan bentuk keluaran, dan bentuk keluaran menentukan siapa yang bertanggung jawab menjalankannya. Pada server Node, tanggung jawab ada pada proses yang selalu hidup. Pada situs statis, tanggung jawab ada pada penyaji berkas. Pada serverless, tanggung jawab ada pada platform yang memanggil fungsi per permintaan. Memahami pembagian ini mencegah kesalahan konfigurasi yang paling sering muncul saat deploy pertama.</p><table><thead><tr><th>Keluaran</th><th>Perintah</th><th>Hasil</th><th>Untuk</th></tr></thead><tbody><tr><td>Server Node</td><td><code>nuxt build</code></td><td><code>.output/server/</code></td><td>VPS, Docker, VM</td></tr><tr><td>Situs statis</td><td><code>nuxt generate</code></td><td><code>.output/public/</code></td><td>CDN, GitHub Pages</td></tr><tr><td>Serverless</td><td><code>nuxt build</code> + preset</td><td>Berkas fungsi</td><td>Vercel, Netlify, Cloudflare</td></tr></tbody></table><p>Cara tercepat mengetahui keluaran apa yang dihasilkan: periksa isi <code>.output/</code> setelah build. Bila ada <code>server/index.mjs</code>, itu server penuh; bila hanya ada HTML dan aset, itu situs statis. <b>Bukti dari berkas lebih dapat dipercaya daripada asumsi dari konfigurasi.</b></p>'
    },
    {
      type: 'example',
      title: 'Menjalankan server Node hasil build sendiri',
      lang: 'bash',
      output: false,
      code: `# 1. bangun aplikasi
$ nuxt build

# 2. jalankan server hasil build — bukan server pengembangan
$ node .output/server/index.mjs
# > listen on http://localhost:3000

# 3. periksa bahwa benar-benar mode produksi
$ curl -I http://localhost:3000
# HTTP/1.1 200 OK
# x-powered-by: nitro

# 4. beri tahu server alamat yang benar bila tidak di port 3000
$ PORT=8080 HOST=0.0.0.0 node .output/server/index.mjs

# 5. periksa versi artefak sebelum diunggah
$ du -sh .output
# 4.2M	.output

# contoh systemd service untuk VPS
# [Service]
# Environment=PORT=3000
# Environment=HOST=127.0.0.1
# Environment=NUXT_DB_URL=postgres://...
# ExecStart=/usr/bin/node /var/app/.output/server/index.mjs
# Restart=always`,
      explain: [
        'Menjalankan <code>.output/server/index.mjs</code> memakai artefak produksi sehingga perilakunya sama persis dengan yang akan dilihat pengguna.',
        'Variabel <code>PORT</code> dan <code>HOST</code> menentukan alamat dengar; tanpanya server bermendengar pada port yang mungkin sudah terisi.',
        'Mencantumkan <code>Restart=always</code> pada unit layanan membuat server pulih sendiri setelah crash atau reboot mesin.'
      ]
    },
    {
      type: 'example',
      title: 'Menghasilkan situs statis dan memeriksanya',
      lang: 'bash',
      output: false,
      code: `# bangun seluruh halaman yang bisa diprarender
$ nuxt generate

# periksa keluarannya
$ find .output/public -maxdepth 2 -type d | head
.output/public
.output/public/produk
.output/public/artikel
.output/public/tentang

# jalankan penyaji statis sederhana untuk menguji
$ npx serve .output/public
# Serving on http://localhost:3000

# pastikan halaman 404 benar-benar mengembalikan status 404
$ curl -I http://localhost:3000/halaman-tidak-ada
# HTTP/1.1 404 Not Found

# unggah isi folder ke CDN atau penyaji statis apa pun
$ rsync -av --delete .output/public/ user@server:/var/www/situs/`,
      explain: [
        'Folder <code>.output/public</code> adalah satu-satunya yang perlu diunggah; seluruh kebutuhan sudah berada di dalamnya.',
        'Memeriksa status 404 setelah deploy mencegah kesalahan umum di mana penyaji statis mengembalikan 200 untuk halaman yang tidak ada.',
        'Perintah <code>rsync</code> dengan <code>--delete</code> memastikan berkas lama yang sudah tidak dipakai ikut terhapus, bukan menumpuk.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Preset Nitro: satu konfigurasi, banyak platform</h3><p>Nitro memiliki lapisan penyesuaian untuk tiap platform penempatan, dan lapisan itu disebut preset. Dengan preset yang tepat, platform mengenali cara menjalankan aplikasi, di mana menyimpan aset, dan bagaimana memetakan fungsi. Tanpa preset, hampir selalu ada satu langkah manual yang terlupa pada deploy pertama.</p><table><thead><tr><th>Platform</th><th>Preset</th><th>Catatan</th></tr></thead><tbody><tr><td>VPS / Docker</td><td><code>node-server</code></td><td>Default, menghasilkan server Node penuh</td></tr><tr><td>Vercel</td><td><code>vercel</code></td><td>Otomatis terdeteksi, fungsi per rute</td></tr><tr><td>Netlify</td><td><code>netlify</code></td><td>Edge function untuk render</td></tr><tr><td>Cloudflare</td><td><code>cloudflare-pages</code></td><td>Berjalan pada Workers</td></tr><tr><td>GitHub Pages</td><td><code>static</code></td><td>Hanya situs statis</td></tr></tbody></table><p>Nilai preset bisa ditetapkan lewat variabel lingkungan <code>NITRO_PRESET</code> tanpa menyentuh berkas konfigurasi — pendekatan yang lebih bersih karena satu berkas konfigurasi tetap berlaku untuk seluruh platform sekaligus.</p>'
    },
    {
      type: 'example',
      title: 'Memilih preset dan mengatur variabel lingkungan',
      lang: 'typescript',
      output: false,
      code: `// nuxt.config.ts — preset bisa ditentukan dari lingkungan
export default defineNuxtConfig({
  // biasanya diisi oleh platform, bukan ditulis keras di sini
  nitro: {
    preset: process.env.NITRO_PRESET,
  },

  runtimeConfig: {
    public: {
      apiBase: 'https://api.contoh.com',
    },
    // rahasia: wajib diisi lewat lingkungan saat produksi
    dbUrl: '',
    jwtRahasia: '',
  },
})

// .env.example — daftar yang harus tersedia di setiap lingkungan
// SALIN menjadi .env lalu isi nilainya; .env tidak ikut ter-commit
NITRO_PRESET=node-server
NUXT_DB_URL=postgres://user:pass@host:5432/db
NUXT_JWT_RAHASIA=ganti-dengan-nilai-acak-panjang
NUXT_PUBLIC_API_BASE=https://api.contoh.com

// perintah deploy dengan preset tertentu
// NITRO_PRESET=vercel nuxt build
// NITRO_PRESET=cloudflare-pages nuxt build`,
      explain: [
        'Membaca preset dari lingkungan membuat satu berkas konfigurasi melayani seluruh platform tanpa perubahan.',
        'Berkas <code>.env.example</code> menjadi dokumentasi yang bisa dipercaya tentang kebutuhan lingkungan — lebih andal daripada halaman wiki yang sering terlupakan.',
        'Nilai rahasia yang dipastikan kosong di kode membuat deploy tanpa variabel lingkungan gagal cepat dan jelas, bukan diam-diam memakai nilai kosong.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Rahasia di produksi: apa yang boleh dan tidak boleh</h3><p>Batas antara nilai publik dan rahasia adalah garis keamanan paling penting dalam deploy. Nilai publik ikut terkirim ke peramban sehingga siapa pun bisa membacanya; nilai rahasia hanya hidup di server. Satu kesalahan penempatan membuat seluruh lapisan keamanan lain tidak relevan.</p><table><thead><tr><th>Termasuk</th><th>Contoh</th><th>Tempat</th></tr></thead><tbody><tr><td>Publik</td><td>Alamat API, kunci publik peta, versi aplikasi</td><td><code>public</code> pada runtime config</td></tr><tr><td>Rahasia</td><td>Kunci basis data, token JWT, kunci pembayaran</td><td>Env server, manajer rahasia</td></tr><tr><td>Jangan pernah</td><td>Rahasia tertulis di berkas, di commit, di log</td><td>Tidak ada tempatnya</td></tr></tbody></table><p>Dua pemeriksaan yang layak dilakukan rutin: <b>cari nilai rahasia di folder hasil build</b> — bila ketemu, nilai itu sudah bocor ke klien — dan <b>periksa riwayat commit</b> untuk memastikan tidak ada berkas <code>.env</code> yang pernah ikut terkirim. Kebocoran dari riwayat commit adalah salah satu insiden paling umum dan paling jarang disadari.</p>'
    },
    {
      type: 'example',
      title: 'Docker untuk server Node yang portabel',
      lang: 'dockerfile',
      output: false,
      code: `# Dockerfile — dua tahap agar berkas build tidak ikut ke gambar akhir
FROM node:22-alpine AS bangun
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN nuxt build

FROM node:22-alpine AS jalan
WORKDIR /app
ENV NODE_ENV=production
COPY --from=bangun /app/.output ./

# port yang didengar aplikasi
EXPOSE 3000
USER node

# satu perintah untuk memulai server produksi
CMD ["node", "server/index.mjs"]

# .dockerignore — jangan ikut membawa berkas besar atau rahasia
# node_modules
# .env
# .git
# .nuxt
# .output

# perintah build dan jalankan
# docker build -t kontonuxt .
# docker run -p 3000:3000 --env-file .env kontonuxt`,
      explain: [
        'Dua tahap memastikan berkas sumber dan dependensi pengembangan tidak ikut ke gambar akhir sehingga ukurannya jauh lebih kecil.',
        'Pernyataan <code>USER node</code> menjalankan aplikasi sebagai pengguna non-root — perisai penting bila container berhasil ditembus.',
        'Menggunakan <code>--env-file</code> saat menjalankan menjaga rahasia keluar dari gambar Docker dan tetap berada di sisi eksekusi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memantau setelah rilis: tanda-tanda aplikasi sehat</h3><p>Deploy bukan akhir pekerjaan. Menit-menit pertama setelah aplikasi dibuka adalah saat paling penting untuk memastikan tidak ada yang keliru, dan untuk itu diperlukan tiga jenis informasi: <b>log</b> yang menceritakan apa yang terjadi, <b>metrik</b> yang mengukur seberapa baik, dan <b>peringatan</b> yang memberi tahu ketika sesuatu melewati batas. Tanpa ketiganya, masalah baru diketahui dari pengguna.</p><table><thead><tr><th>Jenis</th><th>Sumber</th><th>Pertanyaan yang dijawab</th></tr></thead><tbody><tr><td>Log</td><td><code>console</code> ke pengumpul log</td><td>Apa yang baru saja terjadi?</td></tr><tr><td>Metrik</td><td>Waktu respons, kode status</td><td>Seberapa cepat dan seberapa sering gagal?</td></tr><tr><td>Peringatan</td><td>Ambang yang ditetapkan</td><td>Kapan sesuatu perlu diperiksa sekarang?</td></tr><tr><td>Kesehatan</td><td>Endpoint health check</td><td>Apakah prosesnya masih hidup?</td></tr></tbody></table><p>Titik awal yang wajar untuk aplikasi baru: pantau <b>tingkat kegagalan</b>, <b>waktu respons p50 dan p95</b>, serta <b>jumlah permintaan</b>. Ketiganya sudah cukup untuk menangkap sebagian besar masalah nyata — basis data yang melambat, endpoint yang gagal diam-diam, atau lonjakan trafik yang tidak terduga.</p>'
    },
    {
      type: 'example',
      title: 'Endpoint kesehatan dan pengukuran dasar',
      lang: 'typescript',
      output: false,
      code: `// server/api/health.ts — hanya mengembalikan status, tanpa data rahasia
export default defineEventHandler(async (event) => {
  const mulai = Date.now()

  // periksa ketergantungan yang kritis, bukan semuanya
  try {
    await db.$queryRaw('SELECT 1')
  } catch {
    throw createError({
      statusCode: 503,
      statusMessage: 'Basis data tidak terjangkau',
    })
  }

  return {
    status: 'sehat',
    versi: useRuntimeConfig().public.versiAplikasi,
    durasiPemeriksaan: Date.now() - mulai,
  }
})

// scripts/pantau.mjs — pemeriksaan sederhana dari luar
const res = await fetch('https://situs-contoh.com/api/health')
if (!res.ok) {
  console.error('SEHAT gagal:', res.status)
  process.exitCode = 1
} else {
  const isi = await res.json()
  console.log('sehat ·', isi.versi, '·', isi.durasiPemeriksaan + 'ms')
}`,
      explain: [
        'Health check hanya memeriksa ketergantungan yang benar-benar kritis; memeriksa semuanya justru membuatnya sendiri sering gagal.',
        'Mengembalikan versi memudahkan memastikan bahwa instance yang diuji memang menjalankan rilis terbaru.',
        'Skrip pemantauan yang berjalan dari luar memberi tahu ketika aplikasi tidak terjangkau dari sisi pengguna, bukan hanya dari dalam.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: memilih bentuk keluaran yang tepat untuk tiap platform',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .pool { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 9px; margin-bottom: 8px; }
  .pool h4 { margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 9px 10px; }
  .card h4 { margin: 0 0 4px; font-size: 13px; }
  .card .req { font-size: 11.5px; color: #64748b; min-height: 30px; }
  .opts { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 6px; }
  .opts button { border: 1px solid #cbd5e1; background: #fff; border-radius: 5px; padding: 4px 8px; font-size: 11.5px; cursor: pointer; font-weight: 700; color: #334155; }
  .opts button.benar { background: #16a34a; border-color: #16a34a; color: #fff; }
  .opts button.salah { background: #dc2626; border-color: #dc2626; color: #fff; }
  .score { margin-top: 9px; font-size: 12.5px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .score b { color: #38bdf8; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Pilih perintah dan preset yang tepat untuk tiap platform</h3>
<div class="pool"><h4>Tersedia</h4><div id="pool"></div></div>
<div class="grid" id="grid"></div>
<div class="score" id="score">Terjawab: <b>0 dari 6</b> · Tepat: <b>0</b></div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 6 platform</b> — perhatikan mana yang tidak butuh server sama sekali.</div>
<script>
  var pilihan = ['nuxt build', 'nuxt generate', 'preset=vercel', 'preset=netlify'];
  var tugas = [
    { nama: 'VPS dengan Docker', req: 'Butuh render saat diminta, jalan 24 jam pada satu proses.', jwb: 'nuxt build' },
    { nama: 'GitHub Pages', req: 'Hanya menyajikan berkas statis, tanpa eksekusi kode.', jwb: 'nuxt generate' },
    { nama: 'Vercel', req: 'Platform serverless yang mengelola fungsi per rute.', jwb: 'preset=vercel' },
    { nama: 'CDN untuk katalog', req: 'Halaman dibangun sekali, disegarkan saat build berikutnya.', jwb: 'nuxt generate' },
    { nama: 'Netlify', req: 'Menjalankan render lewat fungsi yang dikelola platform.', jwb: 'preset=netlify' },
    { nama: 'Server statis internal', req: 'Hanya perlu HTML dan aset, tanpa basis data.', jwb: 'nuxt generate' }
  ];
  var skor = { jawab: 0, benar: 0 };

  function render() {
    var html = '';
    for (var i = 0; i < tugas.length; i++) {
      var t = tugas[i];
      html += '<div class="card"><h4>' + t.nama + '</h4><div class="req">' + t.req + '</div><div class="opts">';
      for (var j = 0; j < pilihan.length; j++) {
        var kelas = '';
        if (t.pilih !== undefined) {
          if (pilihan[j] === t.jwb) kelas = 'benar';
          else if (pilihan[j] === t.pilih) kelas = 'salah';
        }
        html += '<button class="' + kelas + '" data-i="' + i + '" data-j="' + j + '"' +
                (t.pilih !== undefined ? ' disabled' : '') + '>' + pilihan[j] + '</button>';
      }
      html += '</div></div>';
    }
    document.getElementById('grid').innerHTML = html;
    document.querySelectorAll('.opts button').forEach(function (b) { b.onclick = pilih; });
    document.getElementById('score').innerHTML =
      'Terjawab: <b>' + skor.jawab + ' dari ' + tugas.length + '</b> · Tepat: <b>' + skor.benar + '</b>';
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + skor.jawab + ' dari ' + tugas.length + ' platform</b> — perhatikan mana yang tidak butuh server sama sekali.';
  }

  function pilih(e) {
    var i = +e.target.getAttribute('data-i');
    var j = +e.target.getAttribute('data-j');
    if (tugas[i].pilih !== undefined) return;
    tugas[i].pilih = pilihan[j];
    skor.jawab++;
    if (pilihan[j] === tugas[i].jwb) skor.benar++;
    render();
  }

  render();
</script>
</body>
</html>`,
      hint: 'Jawab keenam platform — perhatikan bahwa GitHub Pages dan CDN katalog sama-sama tidak membutuhkan server, sehingga memilih generate bukan build.'
    },
    {
      type: 'tip',
      title: 'Checklist sebelum menekan tombol terakhir',
      text: '<p>Rilis yang tenang hampir selalu berasal dari pemeriksaan yang membosankan. Daftar berikut layak ditempel di dekat meja kerja: <b>build lulus di lingkungan bersama</b>, <b>seluruh variabel lingkungan tersedia</b>, <b>tidak ada rahasia di folder build</b>, <b>halaman error mengembalikan status yang benar</b>, <b>log berjalan tanpa pesan yang tidak dikenal</b>, dan <b>satu pengguna nyata berhasil menyelesaikan alur utama</b>.</p><p>Terakhir, pastikan ada <b>rencana mundur</b>. Tag versi sebelumnya yang masih bisa dijalankan ulang dalam satu menit membuat rilis yang gagal menjadi kejadian yang tenang, bukan kepanikan. Kesediaan untuk mundur dengan cepat justru yang membuat tim berani merilis lebih sering.</p>'
    },
    {
      type: 'warn',
      title: 'Empat kesalahan deploy yang paling sering terjadi',
      text: '<ul><li><b>Menjalankan server pengembangan di produksi.</b> <code>nuxt dev</code> memuat ulang kode dan berkas sumber; di publik ini berarti lambat, bocor, dan tidak stabil. Selalu jalankan hasil <code>nuxt build</code>.</li><li><b>Variabel lingkungan tidak tersedia.</b> Aplikasi jalan tetapi seluruh panggilan basis data gagal karena nilai rahasia hanya ada di mesin pengembang. Gunakan <code>.env.example</code> sebagai daftar periksa.</li><li><b>Lupa mengunggah aset.</b> HTML terkirim tetapi tanpa gaya dan skrip karena folder <code>_nuxt</code> tidak ikut disalin; periksa tab Network sebelum mengumumkan rilis.</li><li><b>Tanpa rencana mundur.</b> Ketika rilis gagal tanpa versi sebelumnya yang bisa dipulihkan, keputusannya menjadi panik daripada penilaian.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Preset Nitro', 'Konfigurasi penyesuaian keluaran untuk platform tertentu, dipilih lewat <code>NITRO_PRESET</code> atau blok <code>nitro.preset</code>.'],
        ['Server Node', 'Keluaran berupa proses Node yang selalu berjalan dan menjawab sendiri setiap permintaan masuk.'],
        ['Situs statis', 'Keluaran berupa HTML dan aset yang disajikan penyaji berkas tanpa eksekusi kode sama sekali.'],
        ['Serverless', 'Model di mana platform menjalankan fungsi per permintaan sehingga tidak ada proses yang harus selalu hidup.'],
        ['.output', 'Folder hasil build yang berisi seluruh kebutuhan aplikasi; yang dipindahkan ke server hanyalah isi folder ini.'],
        ['Runtime config', 'Konfigurasi yang dibaca saat aplikasi berjalan, memisahkan nilai publik dari rahasia.'],
        ['Variabel lingkungan', 'Nilai di luar berkas yang membawa konfigurasi lingkungan, berawalan <code>NUXT_</code> untuk Nuxt.'],
        ['Docker image', 'Gambar berisi aplikasi beserta runtime-nya agar berperilaku sama di mesin mana pun.'],
        ['Health check', 'Endpoint yang hanya mengembalikan status sehat, dipakai platform untuk memeriksa apakah aplikasi hidup.'],
        ['Rencana mundur', 'Persiapan untuk mengembalikan versi sebelumnya dengan cepat ketika rilis baru bermasalah.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan <code>nuxt build</code> lalu <code>node .output/server/index.mjs</code>; pastikan aplikasi berjalan dalam mode produksi dan tidak memuat ulang kode.</li><li>Buat <code>nuxt generate</code>, sajikan hasilnya secara lokal, dan periksa status respons halaman yang tidak ada.</li><li>Deploy ke salah satu platform dengan preset yang sesuai, lalu cocokkan keluarannya dengan yang dihasilkan pada langkah pertama.</li><li>Isi variabel lingkungan yang salah secara sengaja dan amati bagaimana aplikasi melaporkannya — lalu perbaiki dan uji ulang.</li><li>Susun Dockerfile dua tahap, bangun gambarnya, dan jalankan dengan <code>--env-file</code> agar rahasia tidak tertanam.</li><li><b>Checkpoint:</b> kamu bisa memilih bentuk keluaran sesuai platform, mengatur variabel lingkungan dengan benar, menulis Dockerfile yang aman, serta melalui checklist rilis tanpa melihat catatan.</li></ol>'
    }
  ],
  recap: [
    'Tiga bentuk keluaran: <b>server Node</b> (<code>nuxt build</code>), <b>situs statis</b> (<code>nuxt generate</code>), dan <b>serverless</b> (build dengan preset platform).',
    'Preset Nitro menentukan cara platform menjalankan aplikasi; atur melalui <b><code>NITRO_PRESET</code></code> agar satu konfigurasi melayani banyak platform.',
    'Nilai publik hidup di <code>public</code> runtime config, nilai rahasia hanya lewat <b>variabel lingkungan</b> — dan tidak boleh tertulis di berkas maupun riwayat commit.',
    'Sebelum rilis: build bersih, env lengkap, tanpa rahasia di artefak, status error benar, log jelas, satu alur utama teruji, dan <b>rencana mundur tersedia</b>.'
  ]
});
