/* ============================================================
   Pelajaran Next.js — Bab 1: Memahami Next.js dan Posisinya di Ekosistem React
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'pengenalan-nextjs',
  title: 'Memahami Next.js dan Posisinya di Ekosistem React',
  chapter: 'Fondasi',
  duration: '14 menit',
  intro: [
    'Bayangkan kamu memasak dengan <b>React</b>: tepung, gula, dan telur sudah ada, tetapi kamu mengukur sendiri, memanaskan oven sendiri, dan menentukan suhu sendiri. Hasilnya bisa enak, bisa gosong, dan setiap koki menghasilkan dapur yang berbeda. <b>Next.js</b> adalah resep lengkap plus oven yang sudah dikalibrasi — framework yang membungkus React dengan aturan baku agar aplikasinya cepat, mudah diindeks mesin pencari, dan langsung siap produksi.',
    'Masalah nyata yang muncul dari React mentah sangat konsisten: routing harus menambah pustaka lain, halaman awal sering kosong karena dirender di browser sehingga SEO lemah, konfigurasi bundler disusun sendiri, dan backend ditempatkan di proyek terpisah. Next.js menjawab semuanya dalam satu proyek: routing berbasis filesystem, berbagai strategi rendering, optimasi gambar dan font, plus route handler untuk API.',
    'Di pelajaran ini kamu akan membedakan mana yang datang dari React dan mana yang datang dari Next.js, membandingkan keduanya lewat tabel keputusan, memahami selisih framework dan library, memutuskan kapan Next.js layak dipakai, lalu memilih <b>App Router</b> sebagai jalur belajar. Prasyaratnya: component, props, state, hooks, JSX, dan event handling di React sudah kamu kuasai.'
  ],
  objectives: [
    'Menjelaskan peran Next.js sebagai framework yang berdiri di atas React',
    'Membandingkan React polos dan Next.js pada aspek routing, rendering, SEO, dan backend',
    'Membedakan framework dan library beserta konsekuensi kebebasan memilih alat',
    'Menentukan kapan Next.js layak dipakai dan kapan justru berlebihan',
    'Memilih App Router sebagai dasar dan memetakan konsep Pages Router ke dalamnya'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Apa Itu Next.js?</h3><p><b>Next.js</b> adalah framework produksi untuk React yang dibangun oleh Vercel dan dirilis pertama kali pada 2016. Ia <b>bukan pengganti React</b>: komponen, hooks, dan JSX yang kamu tulis tetap React murni. Yang ditambahkan Next.js adalah <i>lapisan keputusan</i> yang biasanya harus kamu ambil sendiri — routing, bundling, rendering di server, optimasi aset, dan cara aplikasi dijalankan di produksi.</p><p>Analoginya sederhana: React adalah mesin mobil, Next.js adalah pabrik yang sudah menentukan setir, transmisi, dan sistem knalpotnya. Kamu tetap mengemudi, tetapi keputusan dasar sudah distandardisasi sehingga satu tim pun bisa menghasilkan aplikasi yang seragam dan mudah dirawat bersama.</p>'
    },
    {
      type: 'text',
      html: '<h3>React vs Next.js</h3><p>Tabel ini adalah gambaran paling jujur dari selisih keduanya. Perhatikan bahwa kolom Next.js bukan sekadar "React plus fitur", melainkan React yang sudah diberi <b>pendapat</b> tentang cara aplikasi dibangun:</p><table class="vocab"><tr><th>Aspek</th><th>React</th><th>Next.js</th></tr><tr><td><b>Nature</b></td><td>Library UI</td><td>Framework berbasis React</td></tr><tr><td><b>Routing</b></td><td>Perlu pustaka tambahan (react-router)</td><td>Bawaan, berbasis filesystem</td></tr><tr><td><b>Rendering</b></td><td>Umumnya CSR di browser</td><td>CSR, SSR, SSG, ISR, streaming</td></tr><tr><td><b>SEO</b></td><td>Perlu konfigurasi tambahan</td><td>Metadata API dan HTML awal terintegrasi</td></tr><tr><td><b>Backend</b></td><td>Biasanya proyek terpisah</td><td>Route handler &amp; server actions dalam proyek yang sama</td></tr><tr><td><b>Build</b></td><td>Konfigurasi bundler ditentukan sendiri</td><td>Konfigurasi build terintegrasi (Turbopack/webpack)</td></tr><tr><td><b>Aset</b></td><td>Optimasi gambar dan font manual</td><td><code>next/image</code> dan <code>next/font</code> bawaan</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Satu permintaan URL, dua alur yang berbeda',
      lang: 'text',
      output: false,
      code: `REACT + VITE (SPA)
  Browser memuat index.html yang hampir kosong
    -> unduh bundle.js
    -> JavaScript menjalankan routing (react-router)
    -> fetch data dari API yang terpisah
    -> baru terlihat isinya
  Akibat: HTML awal tipis, mesin pencari dan pengguna pertama harus menunggu.

NEXT.JS APP ROUTER
  Server menerima URL
    -> mencocokkan folder di app/
    -> merender React menjadi HTML (statis atau per-request)
    -> mengirim HTML lengkap beserta datanya, lalu browser menghidrasi
    -> navigasi berikutnya hanya mengirim bagian yang berubah
  Akibat: konten awal langsung ada, SEO kuat, JavaScript bisa lebih sedikit.`,
      explain: [
        'Perbedaan terbesar bukan di kecepatan klik, melainkan di <b>siapa yang menyiapkan HTML pertama</b>: browser (CSR) atau server (SSR/SSG).',
        'Karena HTML datang sudah berisi, mesin pencari dan pembaca layar mendapat konten nyata tanpa harus mengeksekusi seluruh JavaScript dulu.',
        'Harga server-side rendering adalah server yang harus hidup dan proses hidrasi; tidak semua proyek membutuhkannya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Framework vs Library</h3><p>Perbedaan mendasarnya terletak pada <b>siapa yang mengambil keputusan</b>. <b>Library</b> memberi kamu kemampuan dan membiarkan kamu memilih sisanya: router mana, bundler bagaimana, data fetching pakai apa, folder seperti apa. <b>Framework</b> menetapkan konvensi lebih dulu, lalu kamu bekerja di dalam rel yang sudah ada.</p><p>React adalah library — dan itu kekuatannya: kamu bisa memakai Next.js, Vite, Remix, atau bundel sendiri untuk proyek yang berbeda. Next.js adalah framework — harganya adalah kebebasan yang dikurangi, manfaatnya adalah keputusan kontroversial (routing, caching, rendering) sudah dijawab oleh dokumentasi, bukan oleh perdebatan tim setiap kali memulai proyek baru. Prinsip yang berlaku: <b>convention over configuration</b>.</p>'
    },
    {
      type: 'text',
      html: '<h3>Kapan Next.js Layak Dipakai?</h3><p><b>Cocok</b> bila salah satu dari ini benar:</p><ul><li>Halaman publik yang butuh <b>SEO kuat</b>: produk, artikel, profil, katalog.</li><li>Aplikasi ingin menyatukan <b>frontend dan backend</b> dalam satu deploy (API ringan, server actions, webhook).</li><li>Butuh <b>performa awal yang baik</b> untuk pengguna dengan perangkat atau jaringan lambat.</li><li>Tim ingin standar yang jelas sehingga anggota baru tidak perlu memutuskan arsitektur dari nol.</li><li>Rencana memakai fitur ekosistem Vercel seperti <code>next/image</code>, ISR, atau edge middleware tanpa merakitnya sendiri.</li></ul><p><b>Belum perlu</b> bila: aplikasi internal yang hanya dipakai setelah login dan SEO-nya nol, dashboard admin murni, prototipe satu halaman, atau kamu memang ingin kebebasan penuh memilih router dan bundler. React + Vite tetap pilihan yang sangat wajar untuk kasus-kasus itu.</p>'
    },
    {
      type: 'text',
      html: '<h3>Kelebihan untuk Frontend dan Fullstack</h3><p>Dari sisi <b>frontend</b>, Next.js memberi HTML awal yang bermakna (SSR/SSG), streaming dan Suspense bawaan, optimasi gambar responsif, bundling per-rute, serta metadata SEO tanpa menyentuh tag <code>head</code> secara manual. Dari sisi <b>fullstack</b>, satu proyek dapat berisi halaman, REST endpoint lewat <code>route.ts</code>, dan mutasi data lewat server actions — satu repository, satu CI/CD, satu tempat environment variable hidup.</p><p>Konsekuensinya harus dipahami sejak awal: ada <b>server</b> yang harus dijaga, ada konsep baru seperti Server Components dan caching, dan keputusan framework berarti sebagian kebebasan kamu diserahkan ke Next.js. Untuk tim kecil yang sudah terbiasa dengan pola ini, pertukaran itu sangat menguntungkan.</p>'
    },
    {
      type: 'example',
      title: 'Peta ekosistem yang akan kamu jumpai',
      lang: 'text',
      output: false,
      code: `INTI
  next                      framework dan router
  react / react-dom         library UI yang dibungkus Next.js

ROUTING & DATA
  next/navigation           Link, useRouter, redirect, notFound
  next/server               NextRequest, NextResponse untuk route handler

OPTIMASI ASET
  next/image                gambar responsif, lazy loading, blur placeholder
  next/font                 optimasi font tanpa request tambahan ke Google
  next/link                 navigasi client-side dengan prefetch

KONFIGURASI & KUALITAS
  next.config.ts            opsi build, images, redirects, headers
  eslint-config-next        aturan lint khusus Next.js

SEKELILING (pilihan)
  TypeScript, Tailwind CSS, Prisma/Drizzle, Auth.js/Better Auth, Vitest/Playwright
  deploy: Vercel, Docker, VPS dengan Node.js server`,
      explain: [
        'Semua impor yang diawali <code>next/</code> adalah bagian dari framework; menghapus Next.js berarti mengganti seluruh daftar itu.',
        'Prinsipnya: mulai dari yang bawaan dulu. Pustaka tambahan baru dipasang ketika kebutuhan sudah terbukti, bukan karena tren.'
      ]
    },
    {
      type: 'text',
      html: '<h3>App Router vs Pages Router</h3><p>Next.js punya dua cara menyusun rute. <b>Pages Router</b> adalah gaya lama (folder <code>pages/</code>, ada sejak versi pertama), sedangkan <b>App Router</b> (folder <code>app/</code>) diperkenalkan pada Next.js 13 dan menjadi rekomendasi sejak stabil. Keduanya masih bisa berjalan bersama dalam satu proyek untuk keperluan migrasi, tetapi proyek baru sebaiknya langsung memakai App Router.</p><table class="vocab"><tr><th>Hal</th><th>Pages Router (<code>pages/</code>)</th><th>App Router (<code>app/</code>)</th></tr><tr><td><b>Layout</b></td><td><code>_app.tsx</code> untuk seluruh halaman</td><td><code>layout.tsx</code> bersarang per bagian</td></tr><tr><td><b>State halaman</b></td><td>Remount saat pindah rute</td><td>Layout bertahan saat pindah rute</td></tr><tr><td><b>Rendering</b></td><td>SSR/SSG per halaman</td><td>CSR, SSR, SSG, streaming, Server Components</td></tr><tr><td><b>Loading/error</b></td><td><code>getServerSideProps</code> dan pola manual</td><td><code>loading.tsx</code>, <code>error.tsx</code> otomatis</td></tr><tr><td><b>API</b></td><td><code>pages/api/*</code></td><td><code>app/api/*/route.ts</code></td></tr></table>'
    },
    {
      type: 'example',
      title: 'Memetakan konsep Pages Router ke App Router',
      lang: 'text',
      output: false,
      code: `PAGES ROUTER                 APP ROUTER
----------------------------  --------------------------------
pages/index.tsx               app/page.tsx
pages/about.tsx               app/about/page.tsx
pages/products/[id].tsx       app/products/[id]/page.tsx
pages/_app.tsx                app/layout.tsx (root, wajib)
pages/_document.tsx           app/layout.tsx (html & body)
pages/404.tsx                 app/not-found.tsx
pages/api/users.ts            app/api/users/route.ts
getServerSideProps()          async di dalam Server Component
getStaticProps()              async + opsi revalidate
Head dari next/head           export const metadata / generateMetadata`,
      explain: [
        'Pemetaan ini bukan sekadar penggantian nama berkas: <b>paradigmanya berubah</b> dari "halaman + fungsi data" menjadi "komponen yang bisa berjalan di server".',
        'Konsep seperti <code>getServerSideProps</code> hilang di App Router karena komponennya sendiri sudah async dan bisa membaca database langsung.',
        'Saat membuat lama ke App Router, kerjakan satu rute dulu dan bandingkan perilakunya sebelum memindahkan seluruh folder.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mengapa Jalur Belajar Kita Memakai App Router?</h3><p>App Router membawa <b>React Server Components</b>: komponen default dieksekusi di server, sehingga data bisa diambil tanpa mengirim JavaScript-nya ke browser. Di sinilah keunggulan Next.js yang sesungguhnya terasa — bukan sekadar folder yang otomatis menjadi URL, melainkan keputusan di mana kode dijalankan. Materi seperti streaming, caching, server actions, dan route handlers semuanya diasumsikan App Router.</p><p>Catatan versi yang perlu kamu tahu sejak awal: pada <b>Next.js 15</b>, <code>params</code> dan <code>searchParams</code> berubah menjadi <code>Promise</code> sehingga wajib <code>await</code>, dan perilaku <code>fetch</code> tidak lagi meng-cache secara agresif secara bawaan. Pada <b>Next.js 16</b>, mekanisme <code>middleware.ts</code> berkembang menjadi pendekatan <code>proxy.ts</code>. Prinsipnya tetap sama, tetapi selalu cocokkan kode dengan dokumentasi versi yang kamu pakai.</p>'
    },
    {
      type: 'tip',
      title: 'Kuasai React Dulu, Next.js Kedua',
      text: 'Banyak kesalahan "Next.js" yang sebenarnya salah React: hydration mismatch, state yang hilang saat navigasi, atau komponen yang tidak render ulang. Jika tiga hal itu masih terasa asing, kembali ke React sebentar. Next.js hanya menambah aturan di atas React — ia tidak menggantikan cara React bekerja.'
    },
    {
      type: 'warn',
      title: 'Jangan Memilih Next.js Karena Ikut-Ikutan',
      text: 'Next.js menambah server, konsep rendering, dan aturan caching yang harus dirawat. Untuk dashboard internal, prototipe cepat, atau aplikasi tanpa kebutuhan SEO, React + Vite sering kali lebih sederhana dan cukup cepat. Pilih Next.js karena masalahnya nyata (SEO, gabungan frontend-backend, performa awal), bukan karena semua tutorial memakainya.'
    },
    {
      type: 'vocab',
      items: [
        ['Next.js', 'Framework produksi untuk React yang menambahkan routing, rendering server, optimasi aset, dan jalur backend dalam satu proyek.'],
        ['Framework', 'Kumpulan konvensi dan alat yang mengambil keputusan struktural lebih dulu; pengembang bekerja di dalam rel yang sudah ditentukan.'],
        ['Library', 'Pustaka yang memberi kemampuan tanpa memaksa struktur; React, react-router, dan Axios adalah contohnya.'],
        ['CSR', 'Client-Side Rendering: HTML dibentuk di browser setelah JavaScript dimuat; awalnya kosong untuk mesin pencari.'],
        ['SSR', 'Server-Side Rendering: HTML dirender server setiap permintaan sehingga konten awal langsung tersedia.'],
        ['SSG', 'Static Site Generation: HTML dirender saat build dan disajikan statis; paling cepat untuk konten yang jarang berubah.'],
        ['ISR', 'Incremental Static Regeneration: halaman statis yang diperbarui berkala di latar belakang tanpa build ulang penuh.'],
        ['App Router', 'Sistem rute Next.js berbasis folder app/ yang mendukung layout bersarang, streaming, dan Server Components.'],
        ['Pages Router', 'Sistem rute lama berbasis folder pages/ dengan _app dan _document; masih didukung tetapi tidak lagi rekomendasi utama.'],
        ['Server Components', 'Komponen React yang dieksekusi di server sehingga kodenya tidak perlu dikirim ke browser.'],
        ['Metadata API', 'Cara Next.js menyetel title, description, dan tag SEO lewat export metadata atau generateMetadata.'],
        ['Hydration', 'Proses React menghidupkan HTML yang sudah dirender server dengan menambahkan perilaku interaktif di browser.']
      ]
    }
  ],
  recap: [
    'Next.js adalah framework di atas React: ia menambahkan routing, rendering server, optimasi aset, dan jalur backend tanpa menggantikan cara menulis komponen React.',
    'React polos memberi kebebasan memilih router, bundler, dan strategi data; Next.js menukar sebagian kebebasan itu dengan konvensi yang sudah teruji.',
    'Next.js layak dipakai untuk SEO, gabungan frontend-backend, dan performa awal — bukan untuk aplikasi tanpa kebutuhan itu.',
    'App Router adalah jalur belajar kita: layout bersarang, Server Components, streaming, dan file-based routing.',
    'Sesuaikan kode dengan versi: Next.js 15 membuat params/searchParams menjadi Promise, dan Next.js 16 mengembangkan middleware menjadi proxy.'
  ]
});
