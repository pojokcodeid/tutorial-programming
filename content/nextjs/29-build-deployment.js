/* ============================================================
   Pelajaran Next.js — Bab 29: Production Build dan Deployment
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'build-deployment',
  title: 'Production Build dan Deployment',
  chapter: 'Produksi',
  duration: '13–17 menit',
  intro: [
    'Bermain di lapangan latihan jauh lebih berbeda daripada pertandingan final. <code>next dev</code> adalah lapangan latihan: kode dikompilasi ulang saat kamu menyimpan berkas, error ditampilkan santai, dan server menunggu dengan sabar. <code>next build</code> lalu <code>next start</code> adalah pertandingan: semua kode harus terkompilasi sempurna dalam satu kali jalan, dimampatkan, dan dilayani secepat mungkin.',
    'Masalah nyata yang muncul dari jurang ini: aplikasi mulus di dev, lalu build produksi gagal karena satu tipe data yang tidak pernah dicek, atau sukses build tetapi halaman putih karena variabel <code>NEXT_PUBLIC_*</code> tidak tersedia saat proses build. Debugging jadi menyakitkan karena dev server menyembunyikan masalah yang baru terlihat di mode produksi.',
    'Bab ini membahas perbedaan development dan produksi, cara membaca output <code>next build</code>, menangani build error dan runtime error, mengatur environment variable dan konfigurasi produksi, sampai memilih platform deployment: Vercel, VPS, Docker dengan Nginx, atau cloud hosting. Prasyarat: kamu sudah bisa menjalankan <code>npm run build</code> dan <code>npm run start</code> serta memahami env var dasar.'
  ],
  objectives: [
    'Membedakan perilaku next dev dari next build dan next start',
    'Membaca output build: jenis route, First Load JS, dan sumber error',
    'Mengatur environment variable produksi tanpa membocorkan secret',
    'Menulis konfigurasi next.config.ts yang aman untuk produksi',
    'Membandingkan pilihan platform deployment beserta trade-off-nya'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Development vs Production</h3><p>Perbedaan bukan hanya soal kecepatan; <b>seluruh perilaku server berubah</b> ketika kamu berpindah dari dev ke produksi. Memahami tabel ini menyelamatkan berjam-jam debugging yang sebenarnya bisa dicegah:</p><table><thead><tr><th>Aspek</th><th><code>next dev</code></th><th><code>next build</code> + <code>next start</code></th></tr></thead><tbody><tr><td>Kompilasi</td><td>Saat berkas disimpan (lazy)</td><td>Sekali di awal, lalu semua siap</td></tr><tr><td>Routing</td><td>On-demand, belum dipanen</td><td>Halaman statis dipanen di build time</td></tr><tr><td>JavaScript</td><td>Belum dimampatkan, source map penuh</td><td>Dipangkas, dimampatkan, di-code-split</td></tr><tr><td>Error</td><td>Overlay rinci di layar</td><td>Stack trace ringkas + log server</td></tr><tr><td>Env var</td><td>Dibaca ulang tiap request</td><td><code>NEXT_PUBLIC_*</code> dikunci saat build</td></tr><tr><td>Kecepatan awal</td><td>Ringan, kompilasi bertahap</td><td>Perlu waktu build, tapi serving cepat</td></tr></tbody></table><p>Konsekuensi praktisnya: <b>tidak ada kode yang aman hanya karena lolos di dev</b>. Satu-satunya bukti lolos adalah build produksi yang hijau.</p>'
    },
    {
      type: 'example',
      title: 'Build produksi dan cara membacanya',
      lang: 'bash',
      output: false,
      code: `# 1. build — inilah gerbang yang menentukan layak deploy atau tidak
npm run build

# contoh output yang harus kamu pahami:
#   Route (app)                                Size     First Load JS
#   ┌ ● /                                      1.2 kB        89.4 kB
#   ├ ● /products                              3.4 kB       102.1 kB
#   ├ ○ /products/[slug]                       0 B            0 B
#   ├ ƒ /api/employees                        1.1 kB        90.2 kB
#   └ ƒ /dashboard                             8.7 kB       120.5 kB
#
#   ● = statis (SSG)   ○ = dirender ulang per request
#   ƒ = dinamis (server)   First Load JS = yang dibawa saat halaman dibuka

# 2. jalankan — tanpa build, perintah ini akan gagal
npm run start            # default port 3000

# 3. verifikasi cepat dari terminal
curl -I http://localhost:3000/`,
      explain: [
        'Kolom <b>First Load JS</b> adalah angka paling penting: total JavaScript yang harus diunduh pengguna sebelum halaman bisa diinteraksi. Angka yang melonjak di satu route menandakan ada import berat yang seharusnya di-code-split.',
        'Jika <code>next start</code> menjawab bahwa belum ada build, artinya kamu lupa <code>npm run build</code> — atau build-nya gagal dan kamu melewatkannya. Selalu baca hasil build, jangan hanya melihat exit code.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Build Error vs Runtime Error</h3><p><b>Build error</b> terjadi sebelum aplikasi berjalan: TypeScript gagal, impor berkas yang tidak ada, konfigurasi tidak valid, atau kode yang hanya berjalan di browser (misalnya <code>window</code>) dievaluasi saat server membangun halaman statis. Karena terjadi lebih awal, biayanya kecil — perbaiki lalu build ulang.</p><p><b>Runtime error</b> terjadi saat aplikasi melayani request: query database gagal, data dari API tidak sesuai bentuk, atau pembagian dengan nol di komponen. Ini yang berbahaya, karena baru terlihat setelah deploy — dan sering hanya menimpa sebagian halaman tertentu.</p><ul><li>Build error → perbaiki di kode; jangan disamarkan dengan <code>ignoreBuildErrors</code>.</li><li>Runtime error → tangkap dengan <code>error.tsx</code>, catat ke log, lalu reproduksi dengan build produksi di lokal.</li><li>Kalau error hanya muncul di <code>next start</code>, itu tanda kamu menemukan perbedaan dev/produksi — catat penyebabnya sebelum memperbaiki.</li></ul>'
    },
    {
      type: 'warn',
      title: 'Jangan Matikan Pemeriksaan Hanya agar Build Lolos',
      text: 'Mengaktifkan <code>typescript.ignoreBuildErrors: true</code> atau <code>eslint.ignoreDuringBuilds: true</code> membuat build selalu hijau — dan produksi tetap rusak. Error tipe justru paling sering tertangkap di gerbang build. Bila pemeriksaan memang harus diliburkan karena alasan mendesak, jadwalkan pengaktifan kembali sebagai tugas tercatat, bukan keputusan diam-diam yang lupa dikembalikan.'
    },
    {
      type: 'example',
      title: 'next.config.ts untuk produksi',
      lang: 'ts',
      output: false,
      code: `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // header X-Powered-By disembunyikan: informasi versi tidak perlu bocor
  poweredByHeader: false,

  // kompresi gzip/brotli otomatis aktif di bawah reverse proxy
  compress: true,

  images: {
    // batasi format dan domain yang boleh diproses agar server tidak dieksploitasi
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "cdn.koperasi.example" }],
  },

  // header keamanan dasar; nilai ketat ada di konfigurasi Nginx (Bab 30)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;`,
      explain: [
        'Konfigurasi ini berlaku saat build maupun serve. Perubahan <code>headers()</code> atau <code>images</code> menuntut build ulang — menyimpannya setelah deploy tidak mengubah apa pun karena hasil build sudah terkunci.',
        'Catatan penting: fitur seperti image optimization butuh proses server. Jika kelak kamu memakai <code>output: "export"</code> untuk situs statis, sebagian fitur ini harus dicarikan pengganti — dibahas di Bab 30.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Environment Variables di Produksi</h3><p>Aturan yang paling sering dilupakan: variabel dengan awalan <code>NEXT_PUBLIC_</code> <b>di-inline ke dalam JavaScript saat proses build</b>. Artinya nilainya terkunci sejak build dan ikut terkirim ke browser — apa pun yang kamu taruh di situ bisa dibaca siapa pun. Sebaliknya, variabel tanpa awalan hanya dibaca di server, kapan pun aplikasi berjalan.</p><ul><li><b>Secret (database URL, API key, DSN)</b> → tanpa prefix, hanya di server, diatur lewat environment platform saat runtime.</li><li><b>Data publik (nama aplikasi, URL)</b> → boleh <code>NODE_ENV_PUBLIC_*</code>... maksudnya <code>NEXT_PUBLIC_*</code>, dengan asumsi isinya memang boleh diketahui publik.</li><li><b>Urutan prioritas baca Next.js:</b> <code>process.env</code> (runtime) &gt; <code>.env.production</code> &gt; <code>.env.local</code> &gt; <code>.env</code>.</li><li>Jangan pernah commit <code>.env.local</code>; masukkan <code>.env.example</code> berisi nama variabel tanpa nilainya.</li></ul>'
    },
    {
      type: 'example',
      title: 'Memvalidasi env var server saat startup',
      lang: 'ts',
      output: false,
      code: `// config/env.ts — gagal cepat dan jelas, bukan error misterius di tengah request
import { z } from "zod";

const serverSchema = z.object({
  DATABASE_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  NODE_ENV: z.enum(["development", "test", "production"]),
});

const parsed = serverSchema.safeParse({
  DATABASE_URL: process.env.DATABASE_URL,
  SESSION_SECRET: process.env.SESSION_SECRET,
  NODE_ENV: process.env.NODE_ENV,
});

if (!parsed.success) {
  // pesan rinci hanya di server; ke pengguna cukup "konfigurasi salah"
  console.error("ENV tidak valid:", parsed.error.flatten().fieldErrors);
  throw new Error("Konfigurasi environment tidak valid — hentikan startup.");
}

export const env = parsed.data;

// Kode client TIDAK boleh mengimpor berkas ini (membuka server env).
// Untuk client, tulis terpisah: export const publicEnv = { ... };`,
      explain: [
        'Validasi di startup mengubah kegagalan yang tadinya muncul sebagai <code>undefined is not a function</code> di tengah malam menjadi pesan jelas tepat saat proses menyala — jauh lebih murah untuk diperbaiki.',
        'Berkas ini hanya diimpor sisi server. Jika Server Component mengimpornya, next dev akan memperingatkan; abaikan peringatan itu dan rapikan arsitektur impormu, karena itulah tanda secret berisiko bocor ke client.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Static Assets dan Production Debugging</h3><p>File di folder <code>public/</code> dilayani apa adanya di jalur akar — <code>public/logo.png</code> menjadi <code>/logo.png</code> — dan di-cache oleh browser serta CDN. Untuk perubahan yang sering, pakai <code>next/image</code> atau penamaan ber-<i>hash</i> agar cache tidak menyajikan versi basi. Aset di dalam <code>.next/static/</code> sudah ber-<i>hash</i> dan aman diberi cache panjang.</p><p>Untuk debugging produksi di lokal, tiru kondisinya persis: build lalu start, matikan overlay dev, dan uji lewat HTTP sungguhan — bukan lewat editor.</p><ol><li><code>npm run build &amp;&amp; npm run start</code> — bila hanya gagal di jalur ini, perbedaan dev/produksi adalah tersangkanya.</li><li>Periksa <b>response header</b> dan status dengan <code>curl -I</code>; halaman 200 yang isinya error biasanya menandakan error ditelan boundary.</li><li>Baca log server (stdout) — stack trace lengkap ada di sana, bukan di layar browser.</li><li>Reproduksi request yang sama, tambahkan <code>requestId</code> pada log, lalu cocokkan dengan laporan pengguna.</li></ol>'
    },
    {
      type: 'text',
      html: '<h3>Memilih Platform Deployment</h3><p>Tidak ada yang paling benar secara mutlak; pilihan bergantung pada kebutuhan, anggaran, dan seberapa banyak kontrol yang kamu inginkan:</p><table><thead><tr><th>Platform</th><th>Cocok untuk</th><th>Kelebihan</th><th>Kekurangan</th></tr></thead><tbody><tr><td><b>Vercel</b></td><td>Tim kecil, produk cepat, tanpa server khusus</td><td>Deploy sekali klik, preview per PR, edge, tanpa urus server</td><td>Biaya naik cepat, kontrol terbatas, vendor lock-in</td></tr><tr><td><b>VPS</b> (DigitalOcean, Hetzner, dsb.)</td><td>Kontrol penuh, biaya tetap, data dalam negeri</td><td>Murah dan bebas, semua bisa dikonfigurasi</td><td>Urusan OS, SSL, backup, dan keamanan jadi tugasmu</td></tr><tr><td><b>Docker + VPS</b></td><td>Tim yang butuh reproduksibilitas dan staging identik</td><td>Lingkungan sama persis dari laptop ke produksi</td><td>Perlu memahami image, volume, dan orkestrasi</td></tr><tr><td><b>Cloud hosting</b> (AWS, GCP)</td><td>Skala besar, kebutuhan enterprise</td><td>Skalabel, layanan managed lengkap</td><td>Konfigurasi rumit, biaya sulit diprediksi</td></tr></tbody></table><p>Untuk belajar dan aplikasi bisnis kecil-menengah, jalur paling realistis: <b>Vercel untuk prototype, lalu Docker + VPS + Nginx untuk produksi sungguhan</b> — persis yang akan kita bangun di Bab 30.</p>'
    },
    {
      type: 'tip',
      title: 'Satu Perintah Menuju Produksi',
      text: 'Jadikan <code>npm run build &amp;&amp; npm run start</code> sebagai rutinitas sebelum setiap pull request di-merge. Build yang gagal ditemukan di laptop jauh lebih murah daripada build yang gagal di pipeline — dan kebiasaan ini sekaligus menguji apakah konfigurasi produksimu benar-benar lengkap, termasuk env var yang dibutuhkan.'
    },
    {
      type: 'vocab',
      items: [
        ['next build', 'Perintah yang mengompilasi aplikasi menjadi artefak produksi: route statis dipanen, kode dimampatkan dan di-code-split.'],
        ['next start', 'Perintah yang menjalankan server produksi dari hasil build; gagal bila belum ada build.'],
        ['Build error', 'Kegagalan saat proses build: tipe TypeScript, impor hilang, atau kode client yang dievaluasi di server.'],
        ['Runtime error', 'Kegagalan saat aplikasi melayani request; baru terlihat setelah deploy tanpa penanganan yang tepat.'],
        ['First Load JS', 'Total JavaScript yang harus diunduh saat halaman pertama dibuka; metrik utama efisiensi bundle.'],
        ['Environment variable', 'Nilai konfigurasi dari luar kode; NEXT_PUBLIC_ di-inline saat build, sisanya hanya untuk server.'],
        ['NextConfig', 'Berkas next.config.ts: tempat mengatur image, header, output build, dan perilaku framework.'],
        ['Static asset', 'Berkas yang dilayani tanpa diproses; public/ untuk berkas mentah, .next/static/ untuk berkas ber-hash.'],
        ['Reverse proxy', 'Server perantara (Nginx) di depan aplikasi yang menangani TLS, caching, dan routing; dibahas di Bab 30.'],
        ['Vendor lock-in', 'Ketergantungan pada satu platform sehingga berpindah menjadi mahal secara teknis maupun finansial.'],
        ['Preview deployment', 'Salinan aplikasi dari suatu branch yang bisa dibuka sebelum digabungkan ke produksi.']
      ]
    }
  ],
  recap: [
    'next dev melayani kemudahan develop; next build dan next start adalah gerbang mutlak kelayakan produksi.',
    'Output build membaca dua hal: jenis route (statis vs dinamis) dan First Load JS sebagai ukuran beban awal pengguna.',
    'Build error diperbaiki di kode, runtime error ditangkap boundary dan dicatat — jangan pernah mematikan pemeriksaan agar build selalu hijau.',
    'NEXT_PUBLIC_ dikunci saat build dan terekspos ke browser; secret harus tanpa prefix, divalidasi saat startup, dan tidak pernah di-commit.',
    'Memilih platform adalah trade-off: Vercel untuk kecepatan, VPS/Docker untuk kontrol, cloud untuk skala.',
    'Bukti produksi yang jujur selalu sama: build hijau di lokal, start berhasil, lalu verifikasi lewat request sungguhan.'
  ]
});
