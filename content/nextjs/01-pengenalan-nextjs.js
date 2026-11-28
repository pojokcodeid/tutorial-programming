/* ============================================================
   Pelajaran Next.js — 01: Pengenalan Next.js: Framework di Atas React
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'pengenalan-nextjs',
  title: 'Pengenalan Next.js: Framework di Atas React',
  chapter: 'Fundamental',
  duration: '12 menit',
  intro: [
    'Bayangkan React itu mesin mobil yang sudah terbukti handal: komponennya kuat, irit, dan dipakai jutaan orang. Tapi mesin sendiri belum jadi mobil — kamu masih harus memilih rangka, setir, kelistrikan, dan sistem navigasi sendiri. <b>Next.js mengambil mesin itu lalu merakitnya menjadi mobil jadi</b>: routing, cara render, bundler, sampai pintu belakang untuk logika server sudah terpasang sejak menit pertama proyek dibuat.',
    '<b>Next.js adalah framework React</b> yang dikembangkan Vercel dan dirilis sebagai proyek open source sejak 2016. Artinya semua API React yang sudah kamu kuasai tetap berlaku — yang berubah adalah cara kamu menyusun aplikasi: folder menjadi URL, halaman bisa dirender di server, dan backend bisa hidup di proyek yang sama.',
    'Di pelajaran ini kamu akan membandingkan React dan Next.js pada lima aspek (routing, rendering, SEO, backend, bundler), menentukan kapan framework ini tepat untuk proyekmu, mengenal ekosistem pendukungnya, serta membedakan <b>App Router</b> yang jadi standar sekarang dengan <b>Pages Router</b> generasi lama.'
  ],
  objectives: [
    'Menjelaskan perbedaan library dan framework, lalu menempatkan React serta Next.js pada posisi masing-masing',
    'Membandingkan React dengan Next.js pada routing, rendering, SEO, backend, dan bundler lewat tabel perbandingan',
    'Menentukan kapan Next.js tepat dipakai — dan kapan proyek lebih baik tetap bertahan di React murni',
    'Mengenali ekosistem pendukung Next.js serta membedakan App Router dengan Pages Router beserta jejak versinya'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Library vs framework: kenapa Next.js bukan React versi baru</h3><p>Perbedaan mendasarnya sederhana: <b>library</b> memberimu alat dan kamu menentukan sendiri bagaimana semuanya disusun; <b>framework</b> memberimu cara baku (konvensi) dan mengatur alur besar aplikasimu. React memberi component, props, state, hooks, dan JSX — semuanya keputusan ada di tanganmu. Next.js mengambil komponen-komponen itu lalu menambahkan lapisan yang selalu kamu butuhkan di setiap proyek web.</p><table><thead><tr><th>Aspek</th><th>React (library)</th><th>Next.js (framework)</th></tr></thead><tbody><tr><td><b>Routing</b></td><td>Pasang react-router, tulis <code>Route</code> manual</td><td>Folder di <code>app/</code> otomatis menjadi URL</td></tr><tr><td><b>Rendering</b></td><td>Client-side secara bawaan; SSR/SSG dirakit sendiri</td><td>Hybrid per route: static, server-rendered, atau streaming</td></tr><tr><td><b>SEO</b></td><td>HTML tipis, perlu prerender tambahan</td><td>HTML dikirim dari server + Metadata API</td></tr><tr><td><b>Backend</b></td><td>Proyek dan deploy terpisah dari frontend</td><td>Route Handlers &amp; Server Actions di proyek yang sama</td></tr><tr><td><b>Bundler</b></td><td>Pilih sendiri (Vite, esbuild, webpack)</td><td>Turbopack bawaan, konfigurasi minim</td></tr><tr><td><b>Konfigurasi</b></td><td>Bebas penuh, semua keputusan di tanganmu</td><td>Konvensi kuat: satu cara baku untuk hampir semua hal</td></tr><tr><td><b>Deploy</b></td><td>Hosting statis atau Node server mana pun</td><td>Vercel (asli), Node, Docker, sampai static export</td></tr></tbody></table><p>Pola yang muncul: React maksimal bebas maksimal keputusan; Next.js sedikit kurang bebas, tapi keputusan rutin sudah dijawab sejak awal.</p>'
    },
    {
      type: 'example',
      title: 'React murni: kamu merakit routing sendiri',
      lang: 'tsx',
      output: false,
      code: `// React (library) — setiap bagian dipilih dan dirakit manual
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import About from './pages/About';

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}

// Belum termasuk: pilih bundler (Vite), pasang SSR bila perlu,
// bikin endpoint API terpisah, dan konfigurasi SEO manual.`,
      explain: [
        'Route ditulis eksplisit satu per satu — begitu ada halaman baru, kamu membuka file router ini lagi dan menambahkan baris.',
        'Ini baru <i>routing</i>; masih ada keputusan bundler, cara render, dan tempat backend yang semuanya di luar React.',
        'Seluruh halaman dirender di browser (client-side), sehingga HTML awal yang dikirim ke crawler sangat tipis.'
      ]
    },
    {
      type: 'example',
      title: 'Next.js: folder dan file page.tsx sudah cukup',
      lang: 'tsx',
      output: false,
      code: `// app/about/page.tsx — cukup buat folder "about", lalu file ini
// Otomatis menjadi URL /about tanpa pendaftaran route apa pun
export default function AboutPage() {
  return (
    <main>
      <h1>Tentang Kami</h1>
      <p>Halaman ini murni dari struktur folder: app → about → page.tsx.</p>
    </main>
  );
}`,
      explain: [
        'Tidak ada import router, tidak ada daftar route — konvensi <code>page.tsx</code> yang membuat folder menjadi halaman yang bisa diakses.',
        'Komponen ini adalah <b>Server Component</b> bawaan App Router: tidak ada <code>"use client"</code>, jadi tidak ada JavaScript routing yang dibebankan ke browser untuk komponen ini.',
        'Bandingkan dengan contoh sebelumnya: keputusan yang tadi kamu pikirkan, sekarang sudah dijawab oleh framework.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Anatomi yang bertambah: React tetap di inti</h3><p>Yang berubah bukan React-nya, melainkan lingkaran di sekelilingnya. Next.js menambahkan empat lapisan yang saling terhubung: <b>routing</b> berbasis folder, <b>rendering</b> hybrid (static, server, streaming), <b>backend</b> berupa Route Handlers dan Server Actions, serta <b>bundler</b> Turbopack dengan code splitting otomatis. Keempatnya memakai API React yang sama — tidak ada bahasa baru yang harus kamu pelajari.</p>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 330" width="760" role="img" aria-label="Diagram lapisan Next.js: React sebagai inti berisi component props state hooks JSX, dikelilingi empat lapisan framework yaitu routing berbasis folder, rendering hybrid SSR SSG ISR, backend Route Handlers dan Server Actions, serta bundler Turbopack">
        <text x="30" y="32" class="u-title" text-anchor="start">React di inti, Next.js menambah lapisan framework</text>
        <rect x="280" y="110" width="200" height="100" rx="10" class="u-hl"/>
        <text x="380" y="145" class="u-title" text-anchor="middle">React (library)</text>
        <text x="380" y="172" class="u-lbl" text-anchor="middle">component · props · state</text>
        <text x="380" y="196" class="u-lbl" text-anchor="middle">hooks · JSX · virtual DOM</text>
        <rect x="30" y="60" width="200" height="70" rx="8" class="u-box"/>
        <text x="130" y="90" class="u-title" text-anchor="middle">Routing</text>
        <text x="130" y="114" class="u-lbl" text-anchor="middle">app/ folder menjadi URL</text>
        <line x1="274" y1="124" x2="236" y2="100" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="190" width="200" height="70" rx="8" class="u-box"/>
        <text x="130" y="220" class="u-title" text-anchor="middle">Rendering</text>
        <text x="130" y="244" class="u-lbl" text-anchor="middle">SSR · SSG · ISR · streaming</text>
        <line x1="274" y1="196" x2="236" y2="220" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="530" y="60" width="200" height="70" rx="8" class="u-box"/>
        <text x="630" y="90" class="u-title" text-anchor="middle">Backend</text>
        <text x="630" y="114" class="u-lbl" text-anchor="middle">Route Handlers · Server Actions</text>
        <line x1="486" y1="124" x2="524" y2="100" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="530" y="190" width="200" height="70" rx="8" class="u-box"/>
        <text x="630" y="220" class="u-title" text-anchor="middle">Bundler</text>
        <text x="630" y="244" class="u-lbl" text-anchor="middle">Turbopack · code splitting</text>
        <line x1="486" y1="196" x2="524" y2="220" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="380" y="308" class="u-lbl" text-anchor="middle">Next.js = React + lapisan framework yang saling terhubung</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 1.1</b> — React tetap menjadi inti; Next.js memasang routing, rendering, backend, dan bundler di sekelilingnya.</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>Kelebihan frontend &amp; fullstack, plus ekosistemnya</h3><p>Di sisi <b>frontend</b>, Next.js memberimu HTML yang sudah jadi dari server (bagus untuk SEO dan koneksi lambat), optimasi gambar dan font bawaan, navigasi instan lewat <code>&lt;Link&gt;</code> dengan prefetch, serta metadata yang dideklarasikan per halaman. Di sisi <b>fullstack</b>, kamu cukup satu repository: halaman, API, dan mutasi data berbagi tipe TypeScript yang sama, tanpa perlu menyamakan kontrak antarproyek.</p><p>Ekosistemnya juga sudah matang — kamu hampir tidak perlu memilih dari nol:</p><table><thead><tr><th>Kebutuhan</th><th>Pilihan populer</th><th>Peran</th></tr></thead><tbody><tr><td><b>Hosting &amp; deploy</b></td><td>Vercel</td><td>Perusahaan pembuat Next.js; deploy otomatis dari Git dengan build cache</td></tr><tr><td><b>Styling</b></td><td>Tailwind CSS</td><td>Utility-first CSS, didukung penuh oleh starter <code>create-next-app</code></td></tr><tr><td><b>Database &amp; ORM</b></td><td>Prisma, Drizzle</td><td>Akses PostgreSQL/MariaDB dengan type-safe dari Server Component</td></tr><tr><td><b>Autentikasi</b></td><td>Auth.js (NextAuth)</td><td>Login session/JWT yang dirancang khusus untuk Next.js</td></tr><tr><td><b>Validasi</b></td><td>Zod</td><td>Skema input untuk form, Server Action, dan Route Handler</td></tr></tbody></table><p>Semua ini tetap opsional: Next.js bisa berjalan tanpa satu pun dari mereka, tapi kombinasi di atas adalah jalur paling lazim untuk proyek produksi.</p>'
    },
    {
      type: 'example',
      title: 'SEO dan metadata datang bawaan lewat Metadata API',
      lang: 'tsx',
      output: false,
      code: `// app/layout.tsx — metadata global untuk seluruh aplikasi
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Toko Ritel — Belanja Mudah',
  description: 'Katalog produk lengkap dengan pengiriman cepat.',
  openGraph: {
    title: 'Toko Ritel',
    description: 'Belanja mudah, kirim cepat.',
    url: 'https://toko.example.com',
    siteName: 'Toko Ritel',
    type: 'website'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}`,
      explain: [
        'Di React murni, judul dan deskripsi halaman harus diubah lewat JavaScript di browser — crawler kadang tidak sempat membacanya.',
        'Dengan Next.js, metadata dideklarasikan sebagai ekspor statis di server sehingga sudah ikut dalam HTML pertama yang dikirim.',
        'Tipe <code>Metadata</code> dari <code>next</code> memberi autocompletion untuk title, description, Open Graph, canonical, dan lainnya; pelajaran SEO akan membahas versi dinamisnya.'
      ]
    },
    {
      type: 'example',
      title: 'Proyek Next.js terlihat seperti ini di package.json',
      lang: 'json',
      output: false,
      code: `{
  "name": "toko-ritel",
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
    "typescript": "^5.6.0"
  }
}`,
      explain: [
        'Dependensi runtime hanya tiga: <code>next</code>, <code>react</code>, dan <code>react-dom</code> — sisanya adalah alat bantu build dan pengetikan.',
        'Empat script di <code>scripts</code> adalah ritual harian pengembangan Next.js: <code>dev</code> untuk lokal, <code>build</code> untuk produksi, <code>start</code> untuk menjalankan hasil build, dan <code>lint</code> untuk memeriksa kode.',
        '<code>next</code> dan <code>eslint-config-next</code> memakai versi yang sama; ketidakcocokan versi keduanya adalah penyebab umum error build yang membingungkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>App Router vs Pages Router, dan jejak versinya</h3><p>Next.js punya dua generasi cara menulis route. <b>Pages Router</b> (folder <code>pages/</code>) adalah pendekatan asli sejak 2016 dan masih didukung, sedangkan <b>App Router</b> (folder <code>app/</code>) hadir sejak Next.js 13 dan kini menjadi standar untuk proyek baru. App Router membawa Server Components, layout bertingkat, dan primitives data fetching yang lebih jujur terhadap cara server bekerja.</p><table><thead><tr><th>Hal</th><th>Pages Router (<code>pages/</code>)</th><th>App Router (<code>app/</code>)</th></tr></thead><tbody><tr><td><b>Status</b></td><td>Legacy, tetap didukung</td><td>Standar untuk proyek baru</td></tr><tr><td><b>File pembungkus</b></td><td><code>_app.tsx</code> &amp; <code>_document.tsx</code></td><td><code>layout.tsx</code> bertingkat &amp; rekursif</td></tr><tr><td><b>Komponen</b></td><td>Semua client-side</td><td>Server Component secara bawaan</td></tr><tr><td><b>Loading &amp; error</b></td><td>Ditangani manual</td><td><code>loading.tsx</code>, <code>error.tsx</code>, <code>not-found.tsx</code></td></tr><tr><td><b>Data fetching</b></td><td><code>getStaticProps</code> / <code>getServerSideProps</code></td><td><code>fetch</code> langsung di Server Component</td></tr></tbody></table><p>Jejak versinya singkat tapi padat: lahir 2016 sebagai framework routing sederhana, menambah API Routes di v9 (2019) dan Middleware di v12 (2021), memperkenalkan App Router serta Server Components di v13 (2022) yang baru stabil di 13.4 (2023), lalu v14 (2023), v15 (2024) dengan React 19 dan request API yang menjadi async, serta v16 (2025) yang menjadikan Turbopack bawaan untuk dev sekaligus build dan memperkenalkan <code>proxy.ts</code> sebagai nama baru untuk middleware. Nama dan mekanisme bisa berubah antarversi — selalu cocokkan dengan dokumentasi versi yang kamu pakai.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: membandingkan React saja vs React + Next.js',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 6px 12px;
          font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip:hover { border-color: #2563eb; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .cols { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 110px; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; color: #fff; margin-bottom: 6px; }
  .b-lib { background: #8b5cf6; }
  .b-fw { background: #2563eb; }
  .card h4 { margin: 4px 0 4px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .card p { margin: 0; font-size: 12.5px; line-height: 1.55; }
  .foot { margin-top: 10px; font-size: 12px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Lima aspek: React (library) vs Next.js (framework)</h3>
<div class="chips" id="chips"></div>
<div class="cols">
  <div class="card">
    <span class="badge b-lib">React saja</span>
    <h4>Apa yang kamu kerjakan</h4>
    <p id="libText">Klik salah satu aspek di atas untuk membandingkan.</p>
  </div>
  <div class="card">
    <span class="badge b-fw">React + Next.js</span>
    <h4>Apa yang Next.js sediakan</h4>
    <p id="fwText">Klik salah satu aspek di atas untuk membandingkan.</p>
  </div>
</div>
<div class="foot" id="foot">Belum ada aspek dibandingkan — mulai dari <b>Routing</b>.</div>
<script>
  var FEATURES = [
    { key: 'routing', label: 'Routing',
      lib: 'Pasang react-router, tulis Route satu per satu, dan jaga sendiri setiap kali ada halaman baru.',
      fw: 'Folder di app/ langsung menjadi URL; tidak ada file router yang harus didaftarkan.',
      note: 'Next.js: filesystem routing — struktur folder adalah peta URL.' },
    { key: 'rendering', label: 'Rendering',
      lib: 'Default client-side rendering; SSR atau SSG harus dirakit manual dengan plugin dan server tambahan.',
      fw: 'Tiap route bisa static, server-rendered, atau streaming — cukup dipilih per folder.',
      note: 'Next.js: rendering hybrid per route, dibahas lengkap di bab Rendering.' },
    { key: 'seo', label: 'SEO',
      lib: 'SPA mengirim HTML tipis; crawler dan preview sosial butuh prerender atau SSR ekstra.',
      fw: 'HTML dikirim dari server lengkap dengan Metadata API untuk title, description, dan Open Graph.',
      note: 'Next.js: Metadata API + render di server sejak HTML pertama.' },
    { key: 'backend', label: 'Backend',
      lib: 'API dibuat di proyek terpisah (Express atau Fastify) dan dideploy terpisah pula.',
      fw: 'Route Handlers dan Server Actions hidup di folder yang sama dengan halaman.',
      note: 'Next.js: satu repository untuk frontend sekaligus backend.' },
    { key: 'bundler', label: 'Bundler',
      lib: 'Pilih sendiri Vite, esbuild, atau webpack beserta konfigurasi dan pembaruannya.',
      fw: 'Turbopack bawaan dengan konfigurasi minim serta code splitting otomatis.',
      note: 'Next.js: Turbopack menjadi bundler bawaan di versi 16.' }
  ];

  var seen = {};
  var chips = document.getElementById('chips');

  FEATURES.forEach(function (f) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.id = 'chip-' + f.key;
    b.textContent = f.label;
    b.onclick = function () { select(f.key); };
    chips.appendChild(b);
  });

  function select(key) {
    var f = FEATURES.filter(function (x) { return x.key === key; })[0];
    seen[key] = true;
    FEATURES.forEach(function (x) {
      document.getElementById('chip-' + x.key).className = (x.key === key) ? 'chip on' : 'chip';
    });
    document.getElementById('libText').textContent = f.lib;
    document.getElementById('fwText').textContent = f.fw;
    var total = Object.keys(seen).length;
    document.getElementById('foot').innerHTML = f.note + ' &nbsp;·&nbsp; Aspek sudah dibandingkan: <b>' + total + ' dari ' + FEATURES.length + '</b>';
  }

  select('routing');
</script>
</body>
</html>`,
      hint: 'Klik kelima chip aspek (Routing, Rendering, SEO, Backend, Bundler) dan amati kolom mana yang berubah — itu pekerjaan yang kamu ambil alih dari framework.'
    },
    {
      type: 'tip',
      title: 'Empat pertanyaan sebelum memilih Next.js',
      text: '<ol><li><b>Apakah halaman ini butuh SEO atau tampilan saat dibagikan?</b> Jika ya, render di server yang disediakan Next.js hampir selalu lebih mudah daripada merakit SSR sendiri.</li><li><b>Apakah ada rute yang cukup banyak dan berjenjang?</b> Ratusan URL dengan folder jauh lebih terawat daripada ratusan baris konfigurasi router.</li><li><b>Apakah backend ikut dalam proyek yang sama?</b> Jika iya, Route Handlers dan Server Actions menghemat satu repo dan satu deploy.</li><li><b>Apakah tim nyaman dengan konvensi?</b> Next.js memaksa satu cara baku — itu justru nilai jualnya selama tim sepakat.</li></ol><p>Bila semua jawaban &quot;tidak&quot;, proyek React murni dengan Vite tetap keputusan yang benar dan lebih ringan.</p>'
    },
    {
      type: 'warn',
      title: 'Mitos dan jebakan pemula di pelajaran pertama',
      text: '<ul><li><b>&quot;Next.js itu React versi baru&quot;</b> — keliru. API React tidak berubah; yang berubah adalah cara menyusun aplikasi. Komponen, hooks, dan JSX tetap persis yang kamu kenal.</li><li><b>Langsung menempel <code>"use client"</code> di semua komponen</b> karena terbiasa SPA — kebiasaan ini mematikan keunggulan terbesar App Router (Server Component) sebelum kamu sempat merasakannya.</li><li><b>Mencampur Pages Router dan App Router setengah-setengah</b> di proyek baru — keduanya memang bisa hidup berdampingan, tapi membuat mental model berantakan. Untuk proyek baru, pilih App Router dan konsisten.</li><li><b>Langsung deploy tanpa paham <code>next build</code></b> — build produksi memeriksa tipe dan lint; error yang muncul di sana lebih baik ditemukan di laptopmu.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Next.js', 'Framework open source di atas React (dibuat Vercel, sejak 2016) yang menambahkan routing, rendering, backend, dan bundler dengan konvensi baku.'],
        ['Library', 'Kumpulan alat yang memanggil kode aplikasimu saat dibutuhkan — keputusan struktur ada pada kamu. Contoh: React, react-router.'],
        ['Framework', 'Kerangka yang mengatur alur besar aplikasi dan memanggil kode miliknya saat waktunya tiba. Contoh: Next.js, Nuxt, Django.'],
        ['App Router', 'Sistem routing generasi baru berbasis folder <code>app/</code> dengan Server Components, layout bertingkat, dan primitives loading/error bawaan.'],
        ['Pages Router', 'Sistem routing lawas berbasis folder <code>pages/</code>; masih didukung Next.js tapi tidak lagi jadi pilihan untuk proyek baru.'],
        ['Bundler', 'Alat yang menggabungkan modul JavaScript menjadi berkas siap kirim ke browser; di Next.js berupa Turbopack (dulu webpack).'],
        ['Metadata API', 'Cara men-deklarasikan title, description, Open Graph, dan tag SEO lain per halaman lewat ekspor <code>metadata</code> atau <code>generateMetadata</code>.'],
        ['Vercel', 'Perusahaan pembuat Next.js sekaligus platform deploy paling lazim untuk framework ini, dengan build cache dan preview per pull request.'],
        ['Rendering hybrid', 'Kemampuan satu aplikasi mencampur halaman static (SSG), server-rendered (SSR), dan streaming dalam waktu bersamaan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat daftar lima hal yang biasanya kamu kerjakan manual di proyek React murni (routing, bundler, SEO, API, deploy), lalu tandai mana yang langsung terjawab oleh Next.js.</li><li>Tulis dua skenario proyek: satu yang jelas butuh Next.js (misal situs katalog publik) dan satu yang lebih cocok React murni (misal dashboard internal kecil) — sertakan alasan per aspek.</li><li>Buka halaman <code>nextjs.org/docs</code> dan temukan tiga halaman dokumentasi App Router yang akan kamu butuhkan di tahap berikutnya; catat juga perbedaan istilah <i>page</i>, <i>layout</i>, dan <i>segment</i>.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan perbedaan library dan framework, membandingkan React vs Next.js pada lima aspek, serta memutuskan sendiri kapan sebuah proyek layak memakai Next.js.</li></ol>'
    }
  ],
  recap: [
    '<b>Next.js adalah framework React</b> — React tetap di inti (component, state, hooks), Next.js menambahkan routing, rendering, backend, dan bundler di sekelilingnya.',
    'Perbedaan kunci React vs Next.js ada di lima aspek: <b>routing</b> berbasis folder, <b>rendering</b> hybrid, <b>SEO</b> bawaan, <b>backend</b> satu repo, dan <b>bundler</b> Turbopack.',
    'Next.js tepat saat kamu butuh SEO, banyak rute berjenjang, atau backend satu proyek; <b>React murni tetap benar</b> untuk SPA ringan yang tidak butuh hal itu.',
    '<b>App Router (app/)</b> adalah standar sejak Next 13.4 dan Pages Router (pages/) hanya legacy; ekosistemnya ditopang Vercel, Tailwind, Prisma, Auth.js, dan Zod.'
  ]
});
