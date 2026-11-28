/* ============================================================
<<<<<<< HEAD
<<<<<<< HEAD
   Pelajaran Next.js — 02: Instalasi, Struktur Project & Konfigurasi
   (Roadmap Tahap 0.2–0.3 — bab Fundamental)
=======
   Pelajaran Next.js — Bab 2: Instalasi, Struktur Project, dan Konfigurasi
>>>>>>> origin/main
=======
   Pelajaran Next.js — 02: Instalasi, Struktur Project & Konfigurasi
   (Roadmap Tahap 0.2–0.3 — bab Fundamental)
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'instalasi-setup',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  title: 'Instalasi, Struktur Project & Konfigurasi',
  chapter: 'Fundamental',
  duration: '15 menit',
  intro: [
    'Bayangkan kamu ingin membangun rumah. Kalau dari nol, kamu harus menghitung sendiri volume pondasi, menyusun instalasi listrik, dan menggambar denah. Dengan kontraktor yang baik, kamu cukup menyebutkan kebutuhan — rumah langsung berdiri dengan saluran air yang benar. <b>create-next-app berperan seperti kontraktor itu untuk Next.js</b>: satu perintah sudah menghasilkan proyek yang langsung bisa dijalankan, lengkap dengan TypeScript, ESLint, Tailwind, dan App Router bila kamu memintanya.',
    'Di pelajaran ini kamu memasang prasyarat Node.js dan npm, menjalankan <code>npx create-next-app@latest</code> beserta enam pilihan yang ditanyakannya, lalu membaca struktur folder awal beserta empat perintah harian: <code>dev</code>, <code>build</code>, <code>start</code>, dan <code>lint</code>.',
    'Setelah itu kamu membedah berkas konfigurasi <code>package.json</code>, <code>next.config.ts</code>, dan <code>tsconfig.json</code>, menata environment variables di <code>.env.local</code> dengan aturan awalan <code>NEXT_PUBLIC_</code>, membedakan mode development dari produksi, lalu menutup tahap Fundamental dengan mini project <b>Personal Profile</b>: homepage, profile, skills, projects, contact, dan tampilan responsive.'
  ],
  objectives: [
    'Memeriksa prasyarat Node.js dan npm, lalu membuat proyek Next.js baru dengan <code>npx create-next-app@latest</code> beserta pilihan TypeScript, ESLint, Tailwind, <code>src/</code>, App Router, dan Turbopack',
    'Membaca struktur folder awal App Router serta peran tiap berkas konfigurasi: <code>package.json</code>, <code>next.config.ts</code>, dan <code>tsconfig.json</code>',
    'Menjalankan empat perintah harian (dev, build, start, lint) serta membedakan environment variables development di <code>.env.local</code> dengan variabel publik berawalan <code>NEXT_PUBLIC_</code>',
    'Menyusun mini project Personal Profile (homepage, profile, skills, projects, contact) yang responsive sebagai proyek latihan akhir tahap Fundamental'
<<<<<<< HEAD
=======
  title: 'Instalasi, Struktur Project, dan Konfigurasi',
  chapter: 'Fondasi',
  duration: '16 menit',
  intro: [
    'Memulai project Next.js ibarat memasang peralatan dapur: <code>create-next-app</code> menanyakan beberapa pertanyaan singkat (TypeScript? ESLint? Tailwind? App Router?), lalu menghasilkan proyek yang langsung bisa dijalankan. Sayangnya banyak pengembang menekan Enter tanpa membaca pertanyaannya, lalu bingung kenapa ada folder <code>src/</code>, kenapa ada <code>eslint.config.mjs</code>, dan kenapa Tailwind ikut terpasang.',
    'Masalah yang sering muncul setelah instalasi: perintah <code>npm run dev</code> tidak dikenal, environment variable tidak terbaca karena salah penamaan, dan kode yang sudah jalan di development tiba-tiba bersikap aneh di production karena asumsi caching dan aset berbeda. Semua itu bermula dari pemahaman yang dangkal terhadap hasil instalasi.',
    'Pelajaran ini membuka satu per satu bagian hasil <code>create-next-app</code>: pilihan instalasi dan alasan memilihnya, struktur folder, empat perintah inti, konfigurasi <code>next.config.ts</code> dan <code>tsconfig.json</code>, serta environment variable. Ditutup dengan mini project <b>Personal Profile Website</b> agar seluruhnya benar-benar kamu sentuh. Prasyarat: Node.js LTS terpasang dan pelajaran 01 sudah selesai.'
  ],
  objectives: [
    'Membuat project Next.js dengan pilihan instalasi yang disadari alasannya',
    'Menjelaskan peran setiap folder dan berkas penting pada hasil instalasi',
    'Menjalankan siklus kerja dev, build, start, dan lint dengan tepat',
    'Menyimpan dan membaca environment variable tanpa membocorkan rahasia',
    'Menyelesaikan mini project Personal Profile Website yang responsif'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  ],
  sections: [
    {
      type: 'text',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      html: '<h3>Prasyarat: Node.js LTS dan npm</h3><p>Next.js berjalan di atas <b>Node.js</b>, jadi pastikan runtime itu sudah ada sebelum melangkah. Next.js 15 masih menerima Node 18.18+, sedangkan Next.js 16 menaikkan syaratnya ke <b>Node 20.9 atau lebih baru</b> — memakai versi LTS adalah jalan paling aman karena perilakunya tidak berubah tiap rilis. <code>npm</code> ikut terpasang bersama Node.js, dan <code>npx</code> (yang akan kamu pakai berulang) menjalankan paket npm tanpa memasangnya secara permanen.</p><table><thead><tr><th>Prasyarat</th><th>Perintah cek</th><th>Catatan</th></tr></thead><tbody><tr><td><b>Node.js</b></td><td><code>node -v</code></td><td>v20.9+ untuk Next 16; unduh LTS dari nodejs.org bila belum ada</td></tr><tr><td><b>npm</b></td><td><code>npm -v</code></td><td>otomatis ikut terpasang bersama Node.js</td></tr><tr><td><b>npx</b></td><td><code>npx -v</code></td><td>menjalankan create-next-app sesaat, tanpa instal permanen</td></tr><tr><td><b>Git</b></td><td><code>git -v</code></td><td>dipakai create-next-app untuk inisialisasi repository</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Cek prasyarat, lalu bangun proyek pertama',
      lang: 'bash',
      output: false,
      code: `# 1) pastikan Node.js dan npm terpasang (pilih LTS dari nodejs.org bila belum ada)
node -v
npm -v

# 2) buat proyek baru bernama profil-saya — wizard akan menanyakan pilihan
npx create-next-app@latest profil-saya

# 3) cara kedua: semua jawaban diberikan lewat flag, hasilnya identik
npx create-next-app@latest profil-saya --ts --eslint --tailwind --src-dir --app --turbopack --import-alias "@/*" --use-npm

# 4) masuk ke folder lalu nyalakan server pengembangan
cd profil-saya
npm run dev`,
      explain: [
        '<code>node -v</code> dan <code>npm -v</code> dijalankan dulu supaya kegagalan prasyarat tertangkap sebelum proyek dibuat; angka yang keluar harus memenuhi syarat di tabel sebelumnya.',
        'Wizard <code>create-next-app</code> menanyakan pilihan satu per satu; menekan Enter berarti menerima jawaban baku, dan di akhir proyek langsung bisa dijalankan dengan <code>npm run dev</code>.',
        'Baris ketiga memakai flag eksplisit — cara yang sama persis untuk membuat proyek identik di komputer lain atau di pipeline CI tanpa jeda interaktif.',
        '<code>npx</code> menarik paket <code>create-next-app</code> dari registry, menjalankannya, lalu menyimpannya di cache sesaat — tidak ada instalasi permanen di komputermu.'
<<<<<<< HEAD
=======
      html: '<h3>Prasyarat dan Perintah Pembuatan Project</h3><p>Pastikan <b>Node.js versi LTS</b> terpasang (cek dengan <code>node -v</code>; Next.js 15 membutuhkan Node.js 18.18 atau lebih baru, dan versi 20+ lebih disarankan). Lalu buat project dengan satu perintah:</p>'
    },
    {
      type: 'example',
      title: 'Membuat project dengan create-next-app',
      lang: 'bash',
      output: false,
      code: `# versi interaktif — akan menanyakan pilihan satu per satu
npx create-next-app@latest belajar-nextjs

# versi eksplisit — cocok untuk skrip dan CI
npx create-next-app@latest profil-saya \\
  --typescript --eslint --tailwind --app \\
  --src-dir --import-alias "@/*" --turbopack

cd profil-saya
npm run dev`,
      explain: [
        '<code>npx</code> menjalankan paket tanpa menginstalnya permanen; <code>@latest</code> memastikan kamu memakai versi generator terbaru, bukan sisa cache.',
        'Semua flag di baris kedua sama dengan menekan "Yes" pada pertanyaan interaktif — keduanya menghasilkan struktur yang sama.',
        '<code>--turbopack</code> memilih bundler Turbopack untuk development; bila tidak yakin, lewati saja dan pakai bawaan generator.'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      ]
    },
    {
      type: 'text',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      html: '<h3>Enam pilihan yang ditanya wizard</h3><p>Saat <code>npx create-next-app@latest</code> berjalan, kamu akan ditanya beberapa hal. Jawaban yang sama bisa diberikan lewat flag pada satu baris perintah — hasilnya identik, dan inilah yang dipakai saat kamu menduplikasi proyek atau menjalankannya di CI.</p><table><thead><tr><th>Pilihan</th><th>Bila kamu menyetujui</th><th>Flag setara</th></tr></thead><tbody><tr><td><b>TypeScript</b></td><td>File ber-<code>.ts</code>/<code>.tsx</code> dan <code>tsconfig.json</code> langsung tersedia</td><td><code>--ts</code></td></tr><tr><td><b>ESLint</b></td><td>Pemeriksa kode jalan selama pengembangan</td><td><code>--eslint</code></td></tr><tr><td><b>Tailwind CSS</b></td><td>Utility CSS siap pakai plus <code>postcss.config.mjs</code></td><td><code>--tailwind</code></td></tr><tr><td><b>src/ directory</b></td><td>Seluruh route pindah ke <code>src/app/</code>, bukan <code>app/</code> di root</td><td><code>--src-dir</code></td></tr><tr><td><b>App Router</b></td><td>Sistem routing modern, standar untuk proyek baru</td><td><code>--app</code></td></tr><tr><td><b>Turbopack</b></td><td>Bundler cepat untuk mode development</td><td><code>--turbopack</code></td></tr></tbody></table><p>Ada satu pertanyaan lanjutan yang menentukan alias impor, biasanya <code>@/*</code> yang menunjuk ke <code>src/*</code> — alias inilah yang akan kamu tulis saat mengimpor komponen dari folder mana pun.</p>'
    },
    {
      type: 'example',
      title: 'Struktur folder yang lahir dari wizard',
      lang: 'text',
      output: false,
      code: `profil-saya/
├── public/                 # berkas statis: gambar, favicon, robots.txt
├── src/
│   ├── app/                # inti App Router: seluruh route ada di sini
│   │   ├── layout.tsx      # root layout (WAJIB, membingkai semua halaman)
│   │   ├── page.tsx        # halaman utama → /
│   │   ├── globals.css     # gaya global (berisi @import "tailwindcss")
│   │   └── favicon.ico
│   ├── components/         # komponen dipakai lintas halaman
│   └── lib/                # helper, klien database, utilitas
├── next.config.ts          # konfigurasi Next.js
├── tsconfig.json           # konfigurasi TypeScript + alias @/*
├── eslint.config.mjs       # konfigurasi ESLint (flat config)
├── package.json            # dependensi + skrip perintah
├── .env.local              # rahasia & konfigurasi lokal (jangan di-commit)
├── .gitignore
└── README.md`,
      explain: [
        'Seluruh route berada di <code>app/</code>: setiap folder menjadi satu segmen URL dan setiap <code>page.tsx</code> menjadi satu halaman yang bisa dikunjungi.',
        '<code>layout.tsx</code> di root adalah berkas wajib — tanpa <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code> di dalamnya, proses build berhenti dengan error yang jelas.',
        'Folder <code>components/</code> dan <code>lib/</code> bukan bagian routing; hanya file khusus seperti <code>page</code>, <code>layout</code>, dan <code>loading</code> di dalam <code>app/</code> yang memengaruhi URL.',
        'Bila kamu memilih tanpa <code>src/</code>, seluruh isi <code>src/</code> di atas berpindah ke root proyek — konsep route-nya tetap sama persis.'
      ]
    },
    {
      type: 'example',
      title: 'package.json: rumah bagi empat perintah harian',
      lang: 'json',
      output: false,
      code: `{
  "name": "profil-saya",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^16.0.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0"
  },
  "devDependencies": {
    "@types/node": "^24.0.0",
    "@types/react": "^19.0.0",
    "eslint": "^9.0.0",
    "eslint-config-next": "^16.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.0"
  }
}`,
      explain: [
        'Dependensi runtime hanya tiga: <code>next</code>, <code>react</code>, dan <code>react-dom</code> — sisanya alat bantu build, tipe, dan pemeriksaan kode.',
        'Empat script di <code>scripts</code> adalah ritual harian pengembangan Next.js; semuanya dipanggil lewat <code>npm run</code> dari terminal.',
        'Angka versi pada <code>next</code> dan <code>eslint-config-next</code> harus selaras; ketidakcocokan versi keduanya adalah penyebab umum error build yang membingungkan.',
        'Beberapa versi terbaru menandai <code>next lint</code> sebagai usang dan mengarahkan ke <code>npx eslint .</code> langsung — selalu cocokkan dengan dokumentasi versi yang kamu pakai.'
      ]
    },
    {
      type: 'example',
      title: 'next.config.ts: opsi framework dengan tipe yang aman',
      lang: 'typescript',
      output: false,
      code: `// next.config.ts — konfigurasi Next.js, dibaca saat next dev dan next build
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // React StrictMode membantu menangkap efek samping ganda saat development
  reactStrictMode: true,
  images: {
    // hanya domain berikut yang boleh dimuat oleh next/image
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' }
    ]
  }
};

export default nextConfig;`,
      explain: [
        'Tipe <code>NextConfig</code> dari paket <code>next</code> memberi autocompletion; salah menulis nama opsi langsung ditandai merah oleh editor sebelum kamu menjalankan build.',
        '<code>reactStrictMode</code> mengaktifkan pemeriksaan ketat React pada mode development saja dan tidak memengaruhi hasil produksi.',
        '<code>remotePatterns</code> membatasi gambar yang boleh dimuat <code>next/image</code>; tanpa aturan ini, domain asing akan ditolak dan tampilan gambar menjadi rusak.',
        'Berkas ini juga tempat kamu menambahkan <code>redirect</code>, <code>rewrites</code>, dan <code>output: standalone</code> untuk Docker — semuanya dibahas di pelajaran Deployment.'
<<<<<<< HEAD
=======
      html: '<h3>Memahami Setiap Pilihan Instalasi</h3><p>Jangan menjawab semua pertanyaan dengan "yes" tanpa tahu konsekuensinya. Tabel berikut menjadi panduan cepat saat generator bertanya:</p><table class="vocab"><tr><th>Pilihan</th><th>Yang dihasilkan</th><th>Kapan memilih</th></tr><tr><td><b>TypeScript</b></td><td><code>tsconfig.json</code>, berkas <code>.tsx</code>, dependensi <code>@types/*</code></td><td>Hampir selalu; menangkap kesalahan props dan params sebelum runtime</td></tr><tr><td><b>ESLint</b></td><td><code>eslint.config.mjs</code> dan script <code>lint</code></td><td>Selalu; mencegah kode rusak masuk ke repo</td></tr><tr><td><b>Tailwind CSS</b></td><td><code>globals.css</code> berisi directive Tailwind</td><td>Suka utility class; kalau tidak, pilih "No" dan pakai CSS Modules</td></tr><tr><td><b>App Router</b></td><td>Folder <code>app/</code> sebagai dasar rute</td><td>Selalu untuk proyek baru; Pages Router hanya untuk migrasi</td></tr><tr><td><b>src/ directory</b></td><td>Kode dipindah ke <code>src/app/</code></td><td>Disarankan agar akar repo berisi konfigurasi saja</td></tr><tr><td><b>Import alias</b></td><td><code>@/*</code> di <code>tsconfig.json</code></td><td>Selalu; menghapus import relatif berlapis <code>../../</code></td></tr><tr><td><b>Turbopack</b></td><td>Bundler Turbopack untuk <code>npm run dev</code></td><td>Development lebih cepat pada proyek besar; build produksi tetap bisa memakai webpack</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Struktur folder hasil instalasi dan perannya',
      lang: 'text',
      output: false,
      code: `belajar-nextjs/
├── app/                    semua rute hidup di sini (atau src/app/)
│   ├── layout.tsx          kerangka bersama: <html>, <body>, font
│   ├── page.tsx            halaman untuk URL /
│   ├── globals.css         gaya global
│   └── favicon.ico         ikon yang disajikan otomatis
├── public/                 aset statis yang disajikan apa adanya
├── node_modules/           dependensi — jangan disentuh
├── package.json            script dan daftar dependensi
├── next.config.ts          opsi Next.js: images, redirects, headers
├── tsconfig.json           konfigurasi TypeScript + path alias
├── eslint.config.mjs       aturan lint
├── .env.local              rahasia lokal — tidak ikut ke git
└── .gitignore`,
      explain: [
        'Yang wajib kamu hafal hanya tiga: <code>app/</code> untuk rute, <code>public/</code> untuk aset, dan <code>.env.local</code> untuk rahasia. Sisanya dipahami perlahan saat dibutuhkan.',
        'Bila generator memilih opsi <code>src/</code>, seluruh isi <code>app/</code> berada di <code>src/app/</code> — lokasinya berubah, aturan rutenya tetap sama.'
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      ]
    },
    {
      type: 'text',
<<<<<<< HEAD
      html: '<h3>Empat Perintah Inti</h3><p>Siklus kerja Next.js berputar di empat perintah yang didefinisikan di <code>package.json</code>:</p><ul><li><b><code>npm run dev</code></b> — server development dengan hot reload, pesan error rinci, dan source map. Bukan untuk produksi karena compile setiap kali dan memakai modul development.</li><li><b><code>npm run build</code></b> — mengompilasi seluruh rute menjadi artefak produksi; di sini juga terdeteksi error yang hanya muncul saat build (misalnya komponen server yang memakai hook).</li><li><b><code>npm run start</code></b> — menjalankan hasil build produksi. Wajib setelah build; tidak akan mengompilasi ulang.</li><li><b><code>npm run lint</code></b> — memeriksa pola berbahaya seperti penggunaan <code>&lt;img&gt;</code> mentah atau tag <code>&lt;head&gt;</code> manual.</li></ul><p>Perbedaan paling penting: development <b>memaafkan</b> dan memberi pesan panjang, production <b>ketat dan cepat</b>. Karena itu biasakan menjalankan <code>build</code> sebelum menganggap sebuah fitur selesai.</p>'
    },
    {
      type: 'example',
      title: 'Siklus kerja harian sampai produksi',
      lang: 'bash',
      output: false,
      code: `npm run dev          # http://localhost:3000, hot reload, untuk menulis kode
npm run lint         # periksa pola berbahaya sebelum commit
npm run build        # kompilasi produksi; catat waktu build dan ukuran rute
npm run start        # sajikan hasil build di http://localhost:3000

# build yang sehat akan mencantumkan rute beserta statusnya:
#   ○  (SSG)   /            siap dari file, dikirim statis
#   ●  (SSR)   /contact     dirender per permintaan
#   λ  (Dynamic) /api/users handler API

# bila port 3000 terpakai:
npm run dev -- -p 3001`,
      explain: [
        'Simbol di output build memberi tahu strategi rendering tiap rute — biasakan membacanya, karena ia adalah cara termudah memverifikasi bahwa rute yang kamu harapkan statis memang statis.',
        'Urutannya selalu <b>dev untuk menulis, lint untuk memeriksa, build untuk memastikan, start untuk menguji produksi</b>. Melewati build berarti menunda masalah, bukan menghindarinya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>next.config.ts dan tsconfig.json</h3><p><b><code>next.config.ts</code></b> adalah satu-satunya tempat mengubah perilaku framework: izin domain gambar lewat <code>images.remotePatterns</code>, <code>redirects</code>/<code>headers</code>, dan <code>output</code> untuk container. Bila tidak ada yang dikonfigurasikan, <b>biarkan kosong</b> — menyalin konfigurasi dari proyek lain adalah sumber bug yang paling sulit ditemukan karena tidak jelas kebutuhannya apa.</p><p><b><code>tsconfig.json</code></b> mengatur TypeScript, dan bagian yang paling sering kamu sentuh adalah <code>paths</code> yang mengikat alias <code>@/*</code> ke root. Catatan: Next.js mengedit <code>tsconfig.json</code> secara otomatis (misalnya menyalakan <code>jsx: preserve</code>) — perubahan itu wajib dipertahankan, jangan dikembalikan.</p>'
    },
    {
      type: 'example',
      title: 'Konfigurasi minimal yang wajar',
      lang: 'ts',
      output: false,
      code: `// next.config.ts — hanya diisi saat ada kebutuhan nyata
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // izinkan gambar dari CDN tertentu; tanpa ini next/image akan menolak
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.contoh.com' }
    ]
  },
  // bila dijalankan di Docker/VPS dengan folder di luar cwd
  // outputFileTracingRoot: process.cwd()
}

export default nextConfig`,
      explain: [
        'Konfigurasi gambar adalah yang paling sering dibutuhkan; tanpa <code>remotePatterns</code>, <code>next/image</code> menolak URL eksternal sebagai perlindungan dari beban tak terduga.',
        'Setiap opsi yang ditambahkan harus punya alasan tertulis di komentar — konfigurasi tanpa alasan akan tetap ada selamanya meski kebutuhannya sudah hilang.'
>>>>>>> origin/main
      ]
    },
    {
      type: 'text',
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      html: '<h3>Empat perintah harian, dua mode kerja</h3><p>Seluruh hidup pengembangan Next.js berputar pada empat perintah yang sudah tersedia di <code>package.json</code>:</p><table><thead><tr><th>Perintah</th><th>Menjalankan</th><th>Fungsi</th><th>Kapan dipakai</th></tr></thead><tbody><tr><td><code>npm run dev</code></td><td><code>next dev</code></td><td>Server development + hot reload</td><td>Saat menulis dan menguji kode</td></tr><tr><td><code>npm run build</code></td><td><code>next build</code></td><td>Optimasi, analisis route, cek tipe</td><td>Sebelum deploy atau commit besar</td></tr><tr><td><code>npm run start</code></td><td><code>next start</code></td><td>Menjalankan hasil build produksi</td><td>Setelah <code>build</code>, di server</td></tr><tr><td><code>npm run lint</code></td><td><code>next lint</code></td><td>Memeriksa gaya dan pola kode</td><td>Rutin sebelum commit</td></tr></tbody></table><p>Dua mode kerja yang perlu kamu hafalkan: <b>development</b> (<code>next dev</code>) menekankan kecepatan iterasi — hot reload, tanpa optimasi berat, membaca <code>.env.local</code>. <b>Produksi</b> (<code>next build</code> lalu <code>next start</code>) menekankan hasil akhir — bundle dipampatkan, route dianalisis, tipe diperiksa, lalu server menjalankan hasilnya. Semua hasil build tersimpan di folder <code>.next/</code>; folder itulah yang dibawa ke Vercel, Docker, atau VPS.</p>'
    },
    {
      type: 'example',
      title: 'Environment variables: rahasia server vs data publik',
      lang: 'text',
      output: false,
      code: `# .env.local — berkas lokal, sudah masuk .gitignore, jangan pernah di-commit

# Tanpa awalan: hanya dibaca di sisi server, aman untuk rahasia
DATABASE_URL="postgresql://user:password@localhost:5432/profil"
API_TOKEN="rahasia-untuk-server"

# Awalan NEXT_PUBLIC_: nilainya ikut ter-bundle ke browser
NEXT_PUBLIC_SITE_URL="https://profil-saya.example.com"
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"

# Cara membaca di kode (Server Component maupun Client Component)
# const url = process.env.NEXT_PUBLIC_SITE_URL;
# const secret = process.env.API_TOKEN;   // hanya di server`,
      explain: [
        'Berkas <code>.env.local</code> dibaca Next.js saat server berjalan dan sudah masuk <code>.gitignore</code> bawaan sehingga tidak ikut terpush ke repository.',
        'Variabel tanpa awalan <code>NEXT_PUBLIC_</code> hanya hidup di sisi server; mencoba membacanya dari Client Component akan menghasilkan <code>undefined</code>.',
        'Variabel berawalan <code>NEXT_PUBLIC_</code> ikut ter-bundle ke JavaScript yang dikirim ke browser, jadi apa pun di sana harus dianggap publik selamanya.',
        'Di produksi, tentukan nilainya lewat panel hosting atau berkas <code>.env.production</code> — jangan pernah menyalin <code>.env.local</code> ke server.'
<<<<<<< HEAD
=======
      html: '<h3>Environment Variable dan .env.local</h3><p>Next.js membaca berkas <code>.env.*</code> secara berlapis: <code>.env</code> (semua lingkungan) → <code>.env.local</code> (menimpa, tidak di-commit) → <code>.env.development</code>/<code>.env.production</code> (per mode). File <code>.env.local</code> adalah tempat rahasia seperti kunci API dan string koneksi database.</p><p>Aturan nomor satu: <b>variabel dengan awalan <code>NEXT_PUBLIC_</code> akan ikut terkirim ke browser</b> karena nilainya disisipkan (inline) saat build. Artinya apa pun di situ bukan rahasia lagi — siapa pun bisa membukanya lewat DevTools. Kunci database, token, dan secret session <b>tidak boleh</b> memakai prefix itu. Untuk server, cukup pakai nama tanpa prefix dan baca lewat <code>process.env</code> di dalam kode server saja.</p>'
    },
    {
      type: 'example',
      title: 'Membaca environment variable dengan benar',
      lang: 'tsx',
      output: false,
      code: `// .env.local
// DATABASE_URL=postgresql://user:pass@localhost:5432/app   <-- hanya server
// NEXT_PUBLIC_SITE_URL=https://profil-saya.vercel.app      <-- ikut ke browser

// Server Component (default di App Router) — boleh membaca rahasia
import { db } from '@/lib/database'

export default async function ProfilePage() {
  const rows = await db.query(process.env.DATABASE_URL!)
  return <main>Jumlah data: {rows.length}</main>
}

// Client Component — hanya bisa melihat NEXT_PUBLIC_*
'use client'

export function SiteBanner() {
  const url = process.env.NEXT_PUBLIC_SITE_URL
  return <p>Kunjungi: {url}</p>
}`,
      explain: [
        'Kode server membaca <code>DATABASE_URL</code> tanpa pernah masuk ke bundle browser; kode client hanya mengenal variabel ber-prefix <code>NEXT_PUBLIC_</code>, selebihnya menjadi <code>undefined</code>.',
        'Variabel baru yang ditambahkan ke <code>.env.local</code> hanya terbaca setelah server development <b>dimulai ulang</b> — hot reload tidak memantaunya.',
        'Tambahkan <code>.env.local</code> ke <code>.gitignore</code> sejak menit pertama; sekali rahasia ter-commit ke riwayat, menghapusnya dari HEAD tidak menghapusnya dari riwayat.'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      ]
    },
    {
      type: 'text',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 370" width="760" role="img" aria-label="Alur setup Next.js: create-next-app menghasilkan struktur project lalu bercabang menjadi mode development dengan next dev Turbopack dan .env.local, serta mode produksi dengan next build lalu next start dengan environment variables produksi, dengan environment variables sebagai jembatan di bawah struktur project">
        <text x="380" y="30" class="u-title">Dari create-next-app sampai produksi: satu basis kode, dua mode</text>
        <rect x="30" y="70" width="210" height="110" rx="8" class="u-hd"/>
        <text x="135" y="98" class="u-title">create-next-app</text>
        <text x="135" y="124" class="u-lbl" text-anchor="middle">npx create-next-app@latest</text>
        <text x="135" y="148" class="u-lbl" text-anchor="middle">wizard: TS · Tailwind · src/</text>
        <text x="135" y="170" class="u-lbl" text-anchor="middle">App Router · Turbopack</text>
        <line x1="246" y1="125" x2="274" y2="125" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="280" y="70" width="200" height="110" rx="8" class="u-box"/>
        <text x="380" y="98" class="u-title">Struktur project</text>
        <text x="380" y="124" class="u-lbl" text-anchor="middle">package.json · tsconfig</text>
        <text x="380" y="148" class="u-lbl" text-anchor="middle">next.config.ts</text>
        <text x="380" y="170" class="u-lbl" text-anchor="middle">src/app/ (atau app/)</text>
        <line x1="486" y1="105" x2="514" y2="105" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="520" y="60" width="210" height="90" rx="8" class="u-hd"/>
        <text x="625" y="88" class="u-title">next dev</text>
        <text x="625" y="114" class="u-lbl" text-anchor="middle">development · hot reload</text>
        <text x="625" y="136" class="u-lbl" text-anchor="middle">Turbopack · .env.local</text>
        <line x1="486" y1="150" x2="514" y2="185" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="520" y="160" width="210" height="90" rx="8" class="u-box"/>
        <text x="625" y="188" class="u-title">next build → next start</text>
        <text x="625" y="214" class="u-lbl" text-anchor="middle">production · bundle optimal</text>
        <text x="625" y="236" class="u-lbl" text-anchor="middle">cek tipe · .next/ siap deploy</text>
        <line x1="380" y1="186" x2="380" y2="214" class="u-dash" marker-end="url(#u-arrow)"/>
        <rect x="280" y="220" width="200" height="76" rx="8" class="u-box"/>
        <text x="380" y="248" class="u-title">Environment</text>
        <text x="380" y="272" class="u-lbl" text-anchor="middle">.env.local → server</text>
        <text x="380" y="292" class="u-lbl" text-anchor="middle">NEXT_PUBLIC_* → browser</text>
        <text x="380" y="346" class="u-lbl" text-anchor="middle">development menulis kode cepat; build memeriksa lalu memampatkan untuk pengunjung</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 2.1</b> — Satu basis kode dengan dua mode: development untuk iterasi cepat, build lalu start untuk hasil produksi yang terverifikasi</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>Mini project: Personal Profile</h3><p>Tahap Fundamental ditutup dengan satu proyek kecil yang memaksa semua hal di pelajaran ini dipakai bersamaan: <b>Personal Profile</b> — situs perkenalan diri yang dibangun halaman per halaman. Buat folder per halaman di dalam <code>app/</code> (atau <code>src/app/</code>):</p><table><thead><tr><th>Route</th><th>Folder</th><th>Isi halaman</th></tr></thead><tbody><tr><td><code>/</code></td><td><code>app/page.tsx</code></td><td>Homepage: sapaan singkat, foto, dan tautan ke halaman lain</td></tr><tr><td><code>/profile</code></td><td><code>app/profile/page.tsx</code></td><td>Bio, riwayat singkat, dan pendidikan</td></tr><tr><td><code>/skills</code></td><td><code>app/skills/page.tsx</code></td><td>Daftar keahlian beserta tingkat penguasaan</td></tr><tr><td><code>/projects</code></td><td><code>app/projects/page.tsx</code></td><td>Kartu proyek: judul, deskripsi, dan tautan demo</td></tr><tr><td><code>/contact</code></td><td><code>app/contact/page.tsx</code></td><td>Form kontak sederhana dan tautan sosial</td></tr></tbody></table><p>Tarik bagian yang dipakai berulang (Header, Footer, KartuProyek) ke <code>components/</code>, lalu praktikkan responsive dengan Tailwind: satu kolom di layar kecil, menjadi dua atau tiga kolom pada breakpoint <code>sm:</code> dan <code>md:</code>. Uji dengan memperkecil jendela browser selama <code>npm run dev</code> berjalan — itulah checkpoint pertamamu.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: wizard create-next-app dan struktur yang dihasilkan',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .wrap { display: grid; grid-template-columns: 250px 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin-bottom: 6px; }
  input[type=text] { width: 100%; box-sizing: border-box; padding: 7px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; margin-bottom: 10px; }
  .opt { display: flex; align-items: center; gap: 8px; padding: 6px 4px; border-radius: 6px; cursor: pointer; font-size: 13px; }
  .opt:hover { background: #f1f5f9; }
  .opt input { margin: 0; }
  .run { margin-top: 8px; width: 100%; padding: 9px; border: 0; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 700; font-size: 13px; cursor: pointer; }
  .run:hover { background: #1d4ed8; }
  pre { margin: 0 0 10px; background: #0f172a; color: #e2e8f0; padding: 9px 10px; border-radius: 6px; font-size: 12px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
  .tree { background: #f8fafc; border: 1px dashed #cbd5e1; color: #334155; padding: 9px 10px; border-radius: 6px; font-size: 12px; line-height: 1.55; white-space: pre-wrap; }
  .note { grid-column: 1 / -1; font-size: 12px; color: #334155; background: #eef2ff; border-left: 3px solid #2563eb; padding: 8px 10px; border-radius: 0 6px 6px 0; }
  .note b { color: #1d4ed8; }
</style>
</head>
<body>
<h3>Simulasi wizard create-next-app</h3>
<div class="wrap">
  <div class="card">
    <div class="lbl">Nama proyek</div>
    <input type="text" id="nama" value="profil-saya">
    <div class="lbl">Pilihan wizard</div>
    <div id="opts"></div>
    <button class="run" id="run">Jalankan create-next-app</button>
  </div>
  <div class="card">
    <div class="lbl">Perintah setara (flag non-interaktif)</div>
    <pre id="cmd"></pre>
    <div class="lbl">Struktur folder yang dihasilkan</div>
    <div class="tree" id="tree">Belum dijalankan — klik tombol di panel kiri.</div>
  </div>
  <div class="note" id="note">Centang atau lepas pilihan di kiri: perintah dan struktur folder langsung berubah mengikuti jawabanmu.</div>
</div>
<script>
  var OPTIONS = [
    { key: 'ts', label: 'TypeScript', flag: '--ts', off: '--js', on: true },
    { key: 'eslint', label: 'ESLint', flag: '--eslint', off: '--no-eslint', on: true },
    { key: 'tailwind', label: 'Tailwind CSS', flag: '--tailwind', off: '--no-tailwind', on: true },
    { key: 'src', label: 'src/ directory', flag: '--src-dir', off: '--no-src-dir', on: true },
    { key: 'app', label: 'App Router', flag: '--app', off: '--no-app', on: true },
    { key: 'turbopack', label: 'Turbopack', flag: '--turbopack', off: '', on: true }
  ];
  var state = {};
  var box = document.getElementById('opts');
  var namaInput = document.getElementById('nama');

  OPTIONS.forEach(function (o) {
    state[o.key] = o.on;
    var row = document.createElement('label');
    row.className = 'opt';
    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = o.on;
    cb.addEventListener('change', function () {
      state[o.key] = cb.checked;
      render();
    });
    var span = document.createElement('span');
    span.textContent = o.label;
    row.appendChild(cb);
    row.appendChild(span);
    box.appendChild(row);
  });

  function flags() {
    var out = [];
    OPTIONS.forEach(function (o) {
      if (state[o.key]) { if (o.flag) out.push(o.flag); }
      else if (o.off) { out.push(o.off); }
    });
    return out.join(' ');
  }

  function render() {
    var nama = namaInput.value.trim() || 'profil-saya';
    document.getElementById('cmd').textContent = 'npx create-next-app@latest ' + nama + ' ' + flags();
  }

  function buildTree() {
    var nama = namaInput.value.trim() || 'profil-saya';
    var root = state.src ? 'src/' : '';
    var lines = [];
    lines.push(nama + '/');
    lines.push('├── public/');
    lines.push('├── ' + root + 'app/');
    lines.push('│   ├── layout.tsx      (root layout wajib)');
    lines.push('│   ├── page.tsx        → /');
    if (state.tailwind) { lines.push('│   └── globals.css     (@import "tailwindcss")'); }
    else { lines.push('│   └── globals.css'); }
    lines.push('├── ' + root + 'components/');
    lines.push('├── ' + root + 'lib/');
    lines.push('├── next.config' + (state.ts ? '.ts' : '.mjs'));
    if (state.ts) { lines.push('├── tsconfig.json'); }
    if (state.eslint) { lines.push('├── eslint.config.mjs'); }
    lines.push('├── package.json');
    lines.push('├── .env.local');
    lines.push('└── .gitignore');
    return lines.join('\\n');
  }

  function run() {
    var nama = namaInput.value.trim() || 'profil-saya';
    var aktif = OPTIONS.filter(function (o) { return state[o.key]; }).length;
    document.getElementById('tree').textContent = buildTree();
    var catatan = 'Proyek ' + nama + ' dibuat dengan ' + aktif + ' dari ' + OPTIONS.length + ' pilihan aktif. ';
    catatan += state.src ? 'Route berada di src/app/. ' : 'Route langsung di app/ tanpa src/. ';
    catatan += state.ts ? 'TypeScript menambah tsconfig.json. ' : 'Tanpa TypeScript: konfigurasi memakai next.config.mjs. ';
    catatan += state.app ? 'App Router aktif — seluruh folder di app/ menjadi URL.' : 'Tanpa App Router kamu masuk Pages Router generasi lama.';
    document.getElementById('note').textContent = catatan;
  }

  namaInput.addEventListener('input', render);
  document.getElementById('run').addEventListener('click', run);
  render();
</script>
</body>
</html>`,
      hint: 'Centang dan lepas pilihan wizard (TypeScript, Tailwind, src/, dst.), ubah nama proyek, lalu klik tombol biru — perintah flag dan struktur folder akan berubah mengikuti jawabanmu.'
    },
    {
      type: 'tip',
      title: 'Strategi setup: baku dulu, ubah satu per satu',
      text: '<p>Saat wizard bertanya, tekan Enter untuk semua jawaban baku pada percobaan pertama — tujuanmu adalah melihat proyek berjalan dalam lima menit. Setelah aplikasi hidup, ulangi dengan satu pilihan yang berbeda (misal menonaktifkan <code>src/</code> atau Tailwind) dan bandingkan strukturnya. Belajar setup dengan mengubah <b>satu variabel pada satu waktu</b> jauh lebih mudah diingat daripada mengubah semuanya sekaligus.</p><p>Simpan perintah andalanmu sebagai catatan: <code>npx create-next-app@latest nama --ts --eslint --tailwind --src-dir --app</code> membuat proyek identik di komputer mana pun, termasuk milik rekan kerjamu.</p>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan paling sering setelah instalasi',
      text: '<ul><li><b>Menaruh rahasia di variabel berawalan <code>NEXT_PUBLIC_</code></b> — nilainya ikut ter-bundle ke browser dan siapa pun bisa membacanya lewat tab DevTools. Gunakan hanya untuk data publik seperti URL situs atau ID analitik.</li><li><b>Menjalankan <code>npm run start</code> tanpa <code>npm run build</code></b> — server akan menolak dengan pesan bahwa folder <code>.next</code> produksi tidak ditemukan. Urutan yang benar selalu build dulu, start kemudian.</li><li><b>Node.js versi terlalu lama</b> — gejalanya berupa error <code>engines</code> atau kegagalan misterius saat dev server mulai. Periksa dengan <code>node -v</code> dan perbarui ke LTS.</li><li><b>Commit folder <code>node_modules</code>, <code>.next</code>, atau <code>.env.local</code></b> — repository membengkak dan rahasia bocor. Bawaan <code>.gitignore</code> sudah melindunginya; jangan menghapus baris itu.</li></ul>'
<<<<<<< HEAD
=======
      html: '<h3>Development vs Production</h3><p>Mode development memberi hot reload, komponen server yang tidak di-cache, stack trace rinci, dan kompilasi on-demand — enak untuk menulis, tetapi lambat dan memaafkan. Mode production menjalankan kode hasil <code>build</code>: sudah dikompilasi, sudah dioptimasi, memakai strategi rendering dan caching yang sudah ditentukan, dan gagal lebih cepat bila ada kesalahan konfigurasi. Perilaku yang "aneh hanya di production" hampir selalu berasal dari salah satu dari dua hal: <b>variabel environment yang belum ada di server produksi</b> atau <b>asumsi caching yang berbeda</b>.</p>'
    },
    {
      type: 'text',
      html: '<h3>Mini Project: Personal Profile Website</h3><p>Targetnya bukan tampilan secantik mungkin, melainkan kamu benar-benar memahami struktur project dan workflow Next.js. Buat lima rute berikut dengan data statis di dalam kode (belum perlu database):</p><table class="vocab"><tr><th>URL</th><th>Berkas</th><th>Isi</th></tr><tr><td><code>/</code></td><td><code>app/page.tsx</code></td><td>Ringkasan diri dan tautan ke semua halaman</td></tr><tr><td><code>/profile</code></td><td><code>app/profile/page.tsx</code></td><td>Biodata, pendidikan, dan pengalaman singkat</td></tr><tr><td><code>/skills</code></td><td><code>app/skills/page.tsx</code></td><td>Daftar keahlian dalam bentuk daftar/kartu</td></tr><tr><td><code>/projects</code></td><td><code>app/projects/page.tsx</code></td><td>Daftar proyek dengan deskripsi dan tautan</td></tr><tr><td><code>/contact</code></td><td><code>app/contact/page.tsx</code></td><td>Form kontak sederhana dan info kontak</td></tr></table><p>Susunan pengerjaannya: (1) bangun project dengan <code>src-dir</code>, (2) rapikan <code>layout.tsx</code> root dengan judul situs dan navigasi, (3) buat kelima halaman satu per satu, (4) pastikan tampilan tetap rapi di lebar 360 px sampai desktop, (5) jalankan <code>lint</code> dan <code>build</code>, baru menganggap selesai.</p>'
    },
    {
      type: 'example',
      title: 'Kerangka homepage yang responsif',
      lang: 'tsx',
      output: false,
      code: `// src/app/page.tsx
import Link from 'next/link'

const menu = [
  { href: '/profile', label: 'Profil' },
  { href: '/skills', label: 'Keahlian' },
  { href: '/projects', label: 'Proyek' },
  { href: '/contact', label: 'Kontak' }
]

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Hai, saya Andi</h1>
      <p className="mt-2 text-gray-600">
        Fresh graduate informatika yang suka membangun aplikasi web.
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {menu.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="block rounded-lg border p-4 hover:bg-gray-50"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}`,
      explain: [
        'Class <code>sm:grid-cols-2</code> membuat kartu menumpuk vertikal di layar kecil dan baru berubah menjadi dua kolom di atas lebar sm — inilah cara paling ringan membuat halaman responsif tanpa media query manual.',
        'Semua data dipisahkan ke dalam konstanta di atas komponen; ketika nanti pindah ke data eksternal, hanya bagian itu yang berubah.'
      ]
    },
    {
      type: 'tip',
      title: 'Biasakan Build Sebelum Anggap Selesai',
      text: 'Satu <code>npm run build</code> yang hijau setiap akhir sesi menangkap lebih banyak kesalahan daripada jam-jam debugging di development: berkas yang lupa export default, komponen server yang memakai hook, atau impor yang tidak ada. Jadikan build sebagai bagian dari definisi "fitur selesai".'
    },
    {
      type: 'warn',
      title: 'Rahasia Tidak Boleh Memakai Prefix NEXT_PUBLIC_',
      text: 'Variabel <code>NEXT_PUBLIC_*</code> disisipkan ke dalam bundle JavaScript yang dikirim ke semua pengunjung. Menyimpan kunci API, password database, atau token di sana berarti membocorkannya ke publik — dan biasanya baru sadar setelah ketahuan lewat DevTools. Gunakan prefix itu hanya untuk hal yang memang boleh dilihat semua orang, seperti URL situs atau konfigurasi tampilan.'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
    },
    {
      type: 'vocab',
      items: [
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
        ['Node.js', 'Runtime JavaScript di luar browser; prasyarat wajib Next.js — minimal Node 20.9 untuk Next.js 16.'],
        ['npm & npx', 'npm memasang paket secara permanen; npx menjalankan paket sesaat dari registry tanpa instal permanen.'],
        ['create-next-app', 'Generator resmi Next.js yang membangun proyek baru lengkap dengan konfigurasi sesuai pilihanmu.'],
        ['App Router', 'Sistem routing berbasis folder <code>app/</code> yang menjadi bawaan proyek baru sejak Next.js 13.4.'],
        ['Turbopack', 'Bundler berbasis Rust yang cepat; menjadi bawaan untuk development dan build pada Next.js 16.'],
        ['Environment variable', 'Pasangan nama-nilai yang dibaca lewat <code>process.env</code>; ditempatkan di <code>.env.local</code> untuk kebutuhan lokal.'],
        ['NEXT_PUBLIC_', 'Awalan yang membuat variabel ikut ter-bundle ke browser — hanya untuk data yang memang publik.'],
        ['next.config.ts', 'Berkas konfigurasi Next.js (gambar, redirect, strict mode) yang dibaca pada saat dev dan build.'],
        ['Mode development vs produksi', 'Development menekankan kecepatan iterasi; produksi menekankan ukuran bundle, keamanan, dan kecepatan respons.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat proyek <code>profil-saya</code> dengan <code>npx create-next-app@latest</code>, catat versi Node dan npm yang kamu pakai, lalu jalankan <code>npm run dev</code> dan pastikan halaman bawaan terbuka di <code>localhost:3000</code>.</li><li>Ulangi pembuatan proyek kedua tanpa opsi <code>src/</code>, bandingkan kedua struktur folder, dan tulis satu paragraf: bagian mana yang berubah dan bagian mana yang tetap identik.</li><li>Tambahkan <code>.env.local</code> dengan satu variabel rahasia dan satu variabel <code>NEXT_PUBLIC_</code>, lalu buktikan dengan kode sederhana mana yang bisa dibaca dari komponen browser dan mana yang tidak.</li><li>Buat lima folder halaman untuk mini project Personal Profile, ubah lebar jendela browser untuk menguji tata letak responsive, lalu jalankan <code>npm run build</code> dan perbaiki setiap error yang muncul.</li><li><b>Checkpoint:</b> kamu bisa membuat proyek Next.js dari nol, menjelaskan peran tiap berkas konfigurasi, menjalankan keempat perintah harian, serta menempatkan rahasia di tempat yang benar.</li></ol>'
    }
  ],
  recap: [
    '<b>create-next-app adalah kontraktor proyek Next.js</b>: satu perintah sudah menghasilkan TypeScript, ESLint, Tailwind, App Router, dan Turbopack sesuai pilihanmu.',
    'Struktur awal berpusat di <code>app/</code> (atau <code>src/app/</code>) dengan <code>layout.tsx</code> wajib; <code>package.json</code>, <code>next.config.ts</code>, dan <code>tsconfig.json</code> mengatur skrip, opsi framework, dan TypeScript.',
    'Empat perintah harian: <code>dev</code> untuk menulis kode, <code>build</code> untuk memeriksa dan memampatkan, <code>start</code> untuk menjalankan hasil build, dan <code>lint</code> untuk memeriksa kode.',
    '<code>.env.local</code> menyimpan konfigurasi lokal — hanya variabel berawalan <code>NEXT_PUBLIC_</code> yang boleh diketahui browser, sisanya rahasia server.'
<<<<<<< HEAD
=======
        ['create-next-app', 'Generator resmi yang membuat project Next.js lengkap dengan pilihan TypeScript, ESLint, Tailwind, App Router, dan src directory.'],
        ['Development server', 'Server <code>npm run dev</code> dengan hot reload dan pesan rinci; bukan untuk trafik produksi.'],
        ['Production build', 'Hasil <code>npm run build</code>: kode terkompilasi, dioptimasi, dan siap dijalankan <code>npm run start</code>.'],
        ['next.config.ts', 'Berkas konfigurasi perilaku Next.js: izin gambar, redirects, headers, dan opsi output.'],
        ['tsconfig.json', 'Konfigurasi TypeScript termasuk path alias <code>@/*</code> yang dipakai seluruh import proyek.'],
        ['Environment variable', 'Nilai konfigurasi dari luar kode yang dibaca lewat process.env; dibedakan per mode development dan produksi.'],
        ['.env.local', 'Berkas environment lokal yang menimpa berkas .env lain dan tidak boleh ikut ter-commit ke git.'],
        ['NEXT_PUBLIC_', 'Prefix yang membuat variabel ikut terkirim ke browser sehingga nilainya tidak lagi rahasia.'],
        ['Turbopack', 'Bundler generasi baru dari Tim Vercel untuk Next.js, dirancang cepat pada proyek besar.'],
        ['ESLint', 'Pemeriksa statis yang menandai pola berbahaya; dijalankan lewat script lint sebelum kode masuk ke repo.'],
        ['App Router', 'Struktur rute berbasis folder app/ yang menjadi bawaan create-next-app untuk proyek baru.'],
        ['Import alias', 'Jalan pintas impor seperti <code>@/components</code> yang menggantikan jalur relatif berlapis.']
      ]
    }
  ],
  recap: [
    'create-next-app menanyakan pilihan yang menentukan wajah proyek; TypeScript, ESLint, App Router, src directory, dan import alias adalah pilihan aman untuk proyek baru.',
    'Yang wajib dikuasai dari struktur project hanya tiga: app/ untuk rute, public/ untuk aset, dan .env.local untuk rahasia.',
    'Empat perintah inti: dev untuk menulis, lint untuk memeriksa, build untuk memastikan, start untuk menguji produksi.',
    'next.config.ts diisi hanya saat ada kebutuhan nyata; tsconfig.json memegang path alias yang dipakai seluruh import.',
    'Variabel NEXT_PUBLIC_ ikut terkirim ke browser, jadi rahasia tidak boleh memakai prefix itu.',
    'Mini project Personal Profile Website membuktikan kamu sudah paham struktur dan workflow sebelum masuk ke routing.'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  ]
});
