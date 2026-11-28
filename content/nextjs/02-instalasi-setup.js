/* ============================================================
   Pelajaran Next.js — Bab 2: Instalasi, Struktur Project, dan Konfigurasi
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'instalasi-setup',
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
  ],
  sections: [
    {
      type: 'text',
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
      ]
    },
    {
      type: 'text',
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
      ]
    },
    {
      type: 'text',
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
      ]
    },
    {
      type: 'text',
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
      ]
    },
    {
      type: 'text',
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
    },
    {
      type: 'vocab',
      items: [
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
  ]
});
