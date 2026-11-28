/* ============================================================
<<<<<<< HEAD
<<<<<<< HEAD
   Pelajaran Next.js — 03: File-Based Routing & Special Files
   (Roadmap Tahap 1.1 — bab Routing & Navigation)
=======
   Pelajaran Next.js — Bab 3: File-Based Routing dan Berkas Istimewa App Router
>>>>>>> origin/main
=======
   Pelajaran Next.js — 03: File-Based Routing & Special Files
   (Roadmap Tahap 1.1 — bab Routing & Navigation)
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'file-based-routing',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  title: 'File-Based Routing & Special Files',
  chapter: 'Routing & Navigation',
  duration: '14 menit',
  intro: [
    'Bayangkan food court modern: setiap kios punya lokasi tetap mengikuti denah gedung, jadi kamu cukup berjalan mengikuti papan penunjuk — tidak ada yang perlu menyebutkan nomor meja kepada siapa pun. <b>File-based routing bekerja persis begitu</b>: kamu membuat folder dan file di dalam <code>app/</code>, dan struktur itu sendiri yang menjadi alamat URL-nya. Tidak ada berkas router yang didaftarkan, tidak ada konfigurasi path.',
    'Di pelajaran ini kamu menelusuri bagaimana folder berubah menjadi URL dan membaca <b>segment tree</b> dari sebuah alamat, lalu mempelajari tujuh file khusus: <code>page.tsx</code>, <code>layout.tsx</code> (root layout wajib), <code>template.tsx</code>, <code>loading.tsx</code>, <code>error.tsx</code>, <code>not-found.tsx</code>, dan <code>global-error.tsx</code>.',
    'Kamu juga akan membedakan layout yang bertahan antar navigasi dengan template yang selalu dirender ulang, memetakan folder ke URL secara manual lewat tabel, dan menutup dengan simulator yang menunjukkan file mana yang melayani satu URL beserta file khusus apa saja yang ikut meringkupinya.'
  ],
  objectives: [
    'Menjelaskan cara kerja filesystem routing dan membaca segment tree dari satu URL',
    'Membuat <code>page.tsx</code> untuk route statis serta memetakan struktur folder ke URL dengan tepat',
    'Memasang file khusus (layout, template, loading, error, not-found, global-error) pada segment yang tepat beserta kapan masing-masing dipakai',
    'Membedakan persistensi layout dari render ulang template serta menunjukkan posisi root layout yang wajib ada'
<<<<<<< HEAD
=======
  title: 'File-Based Routing dan Berkas Istimewa App Router',
  chapter: 'Routing',
  duration: '15 menit',
  intro: [
    'Di React polos, peta alamat web ditulis tangan dalam satu berkas konfigurasi: satu daftar rute yang harus dijaga, diperbarui, dan dipastikan tidak saling bentrok setiap kali ada halaman baru. Di App Router, <b>folder adalah alamat</b> — membuat folder <code>about</code> di dalam <code>app/</code> sudah menghasilkan URL <code>/about</code> tanpa registrasi apa pun. Konvensi ini terasa sepele sampai kamu menyadari bahwa struktur folder proyek kini menjadi peta situs yang bisa dibaca siapa pun, termasuk oleh mesin pencari.',
    'Masalah nyata yang paling sering muncul justru karena konvensi ini tidak dipahami: halaman 404 tampil tanpa pesan yang benar, satu kesalahan data membuat seluruh aplikasi menjadi layar putih, pengguna menatap layar kosong lama saat halaman lambat, dan sidebar ikut ter-reset setiap kali berpindah halaman. Semua itu bukan bug React — melainkan berkas istimewa yang salah tempat, salah nama, atau belum dibuat sama sekali.',
    'Pelajaran ini memetakan delapan berkas istimewa App Router — <code>page</code>, <code>layout</code>, <code>template</code>, <code>loading</code>, <code>error</code>, <code>not-found</code>, <code>global-error</code>, dan <code>route</code> — beserta aturan mainnya: mana yang membuat URL, mana yang hanya membungkus, mana yang bertahan saat navigasi, dan mana yang wajib menjadi Client Component.'
  ],
  objectives: [
    'Menjelaskan bagaimana folder di app/ menjadi route segment dan URL',
    'Membedakan page, layout, dan template beserta perilakunya saat navigasi',
    'Memasang loading, error, not-found, dan global-error pada tempat yang tepat',
    'Menjelaskan sebab layar putih dan state yang hilang saat pindah rute',
    'Menyusun struktur app/ yang rapi untuk aplikasi multi-halaman'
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
      html: '<h3>Folder adalah alamat: filesystem routing</h3><p>Di App Router, <b>setiap folder di <code>app/</code> mewakili satu segmen URL</b>, dan <code>page.tsx</code> adalah file yang membuat segmen itu menjadi halaman yang bisa dikunjungi. Tidak ada pendaftaran route, tidak ada array konfigurasi — menambah satu folder sama saja dengan menambah satu alamat. Struktur folder inilah yang disebut <b>segment tree</b>: akarnya adalah <code>app/</code>, cabangnya adalah folder, daunnya adalah halaman.</p><p>Konsekuensinya sangat praktis: dua developer yang membuat folder yang sama akan menghasilkan URL yang sama, dan siapa pun bisa menebak alamat sebuah halaman hanya dengan membaca struktur folder. Kekuatan itu datang bersama satu kewajiban: <b>penamaan file harus benar</b>, karena Next.js hanya mengenali nama khusus tertentu.</p>'
    },
    {
      type: 'example',
      title: 'page.tsx: satu file untuk satu halaman',
      lang: 'tsx',
      output: false,
      code: `// app/page.tsx — melayani URL persis /
export default function HomePage() {
  return (
    <main>
      <h1>Selamat datang</h1>
      <p>Halaman ini lahir dari folder app yang berisi page.tsx.</p>
    </main>
  );
}

// app/about/page.tsx — melayani URL /about
export default function AboutPage() {
  return (
    <main>
      <h1>Tentang Saya</h1>
      <p>Cukup buat folder about, lalu file page.tsx di dalamnya.</p>
    </main>
  );
}`,
      explain: [
        'Nama file wajib <code>page</code> dengan ekstensi <code>.tsx</code>, <code>.jsx</code>, atau <code>.js</code>; nama lain tidak akan dikenali sebagai halaman sehingga URL-nya tidak ada.',
        'Tidak ada baris pendaftaran route di mana pun — menambah folder <code>about</code> otomatis menambah alamat <code>/about</code> begitu server menyegarkan.',
        'Komponen di dalamnya adalah Server Component bawaan App Router: tidak ada <code>"use client"</code>, sehingga tidak ada JavaScript routing yang dibebankan ke browser untuk komponen ini.',
        'Ekspor default wajib ada; yang diekspor bukan URL melainkan React component yang merender konten halaman.'
      ]
    },
    {
      type: 'example',
      title: 'Peta folder ke URL (baca seperti peta gedung)',
      lang: 'text',
      output: false,
      code: `app/
├── page.tsx                          → /
├── about/page.tsx                    → /about
├── blog/
│   ├── page.tsx                      → /blog
│   ├── loading.tsx                   → (bukan URL: skeleton untuk /blog)
│   └── [slug]/page.tsx               → /blog/halo-dunia   (slug = "halo-dunia")
├── dashboard/
│   ├── layout.tsx                    → (bukan URL: pembungkus /dashboard)
│   ├── page.tsx                      → /dashboard
│   └── settings/page.tsx             → /dashboard/settings
└── products/[id]/page.tsx            → /products/42       (id = "42")

# Perhatikan tiga aturan baca:
# 1. folder = segmen, page.tsx = halaman
# 2. folder tanpa page.tsx TIDAK menjadi halaman (dashboard saja tidak cukup)
# 3. tanda kurung siku menangkap isi segmen — dibahas lengkap di pelajaran berikutnya`,
      explain: [
        'Setiap baris pohon dibaca dari akar ke bawah: <code>dashboard</code> lalu <code>settings</code> menghasilkan dua segmen sehingga URL-nya <code>/dashboard/settings</code>.',
        'File khusus seperti <code>loading.tsx</code> dan <code>layout.tsx</code> hidup berdampingan dengan <code>page.tsx</code> tetapi tidak menambah segmen URL — mereka mengatur perilaku segmen, bukan alamatnya.',
        'Folder <code>dashboard</code> tanpa <code>page.tsx</code> hanya menjadi wadah; mengakses <code>/dashboard</code> akan menghasilkan 404 sampai kamu membuat halamannya.',
        'Segmen dinamis ditulis dalam kurung siku dan bisa bernama bebas — yang penting konsisten karena namanya menjadi kunci saat membaca <code>params</code>.'
<<<<<<< HEAD
=======
      html: '<h3>Folder adalah URL</h3><p>App Router memakai <b>filesystem routing</b>: setiap folder di dalam <code>app/</code> mewakili satu <b>route segment</b>, dan URL dibentuk dengan menggabungkan nama folder dari atas ke bawah. Namun folder saja tidak cukup — rute baru benar-benar hidup ketika ada <code>page.tsx</code> di dalamnya. Folder tanpa <code>page.tsx</code> hanya menjadi wadah layout dan berkas lain, tidak menangkap URL apa pun.</p><p>Berkas di bawah ini adalah "aturan main" App Router. Hafalkan <b>tugas</b>-nya, bukan urutannya:</p><table class="vocab"><tr><th>Berkas</th><th>Tugas</th><th>Catatan penting</th></tr><tr><td><code>page.tsx</code></td><td>Menampilkan UI untuk satu URL</td><td>Satu-satunya pembuat rute; wajib <code>export default</code></td></tr><tr><td><code>layout.tsx</code></td><td>Membungkus seluruh turunan segmen</td><td>Root layout wajib merender <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code>; bertahan saat navigasi</td></tr><tr><td><code>template.tsx</code></td><td>Wrapper yang dipasang ulang tiap navigasi</td><td>Dipakai bila state harus di-reset, misalnya wizard</td></tr><tr><td><code>loading.tsx</code></td><td>Fallback saat segmen sedang disiapkan</td><td>Otomatis membungkus page dengan Suspense</td></tr><tr><td><code>error.tsx</code></td><td>Error boundary untuk segmennya</td><td>Wajib Client Component; punya props <code>reset</code></td></tr><tr><td><code>not-found.tsx</code></td><td>Tampilan 404 lokal</td><td>Untuk URL tanpa pasangan dan pemanggilan <code>notFound()</code></td></tr><tr><td><code>global-error.tsx</code></td><td>Error boundary terakhir di root</td><td>Menggantikan root layout, harus render <code>&lt;html&gt;</code> sendiri</td></tr><tr><td><code>route.ts</code></td><td>Endpoint HTTP di rute itu</td><td>Tidak boleh bersamaan dengan <code>page.tsx</code> di folder sama</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Dari folder ke URL: membaca peta rute',
      lang: 'text',
      output: false,
      code: `app/
├── layout.tsx              -> kerangka <html> & <body>, WAJIB di root
├── page.tsx                -> /
├── about/
│   ├── page.tsx            -> /about
│   └── layout.tsx          -> membungkus /about dan semua turunannya
├── products/
│   ├── page.tsx            -> /products
│   ├── loading.tsx         -> fallback untuk /products
│   ├── not-found.tsx       -> 404 khusus bagian produk
│   └── [id]/
│       └── page.tsx        -> /products/1001, /products/1002, ...
├── api/
│   └── users/
│       └── route.ts        -> endpoint /api/users (GET, POST, ...)
└── favicon.ico             -> /favicon.ico, bukan rute aplikasi

Aturan baca:
  - folder TANPA page.tsx bukan rute; ia hanya wadah.
  - nama berkas peka huruf besar-kecil: page.tsx bukan Page.tsx.
  - [id] adalah dynamic segment, bukan nama folder literal "id".`,
      explain: [
        'URL dibaca dari akar <code>app/</code> ke bawah: <code>products/[id]/page.tsx</code> menjadi <code>/products/&lt;nilai-id&gt;</code> — folder menyusun path, berkas memberi isi.',
        'Perhatikan <code>about/layout.tsx</code>: ia tidak membuat rute baru, ia hanya membungkus rute yang sudah ada di bawahnya.',
        'Kalau sebuah URL menghasilkan 404 padahal kamu yakin filenya ada, periksa dulu salah nama berkas dan salah huruf — dua penyebab paling umum.'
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
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 400" width="760" role="img" aria-label="Segment tree untuk URL blog halo: URL dipecah menjadi akar app dengan root layout lalu segment blog dengan layout loading dan error lalu halaman dynamic slug, ditemani daftar tujuh file khusus dan perannya masing-masing">
        <text x="380" y="30" class="u-title">URL dipecah menjadi segment; file khusus mengatur perilakunya</text>
        <rect x="30" y="54" width="300" height="48" rx="8" class="u-hd"/>
        <text x="180" y="74" class="u-title">URL: /blog/halo</text>
        <text x="180" y="94" class="u-lbl" text-anchor="middle">dua segmen: blog · halo</text>
        <line x1="180" y1="106" x2="180" y2="132" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="136" width="300" height="56" rx="8" class="u-box"/>
        <text x="180" y="160" class="u-title">app/ — root segment</text>
        <text x="180" y="182" class="u-lbl" text-anchor="middle">layout.tsx (wajib membingkai)</text>
        <line x1="180" y1="192" x2="180" y2="214" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="218" width="300" height="56" rx="8" class="u-box"/>
        <text x="180" y="242" class="u-title">app/blog/ — segment</text>
        <text x="180" y="264" class="u-lbl" text-anchor="middle">layout.tsx · loading.tsx · error.tsx</text>
        <line x1="180" y1="274" x2="180" y2="296" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="300" width="300" height="56" rx="8" class="u-hl"/>
        <text x="180" y="324" class="u-title">app/blog/[slug]/page.tsx</text>
        <text x="180" y="346" class="u-lbl" text-anchor="middle">slug = "halo" → konten halaman</text>
        <rect x="400" y="136" width="330" height="220" rx="8" class="u-box"/>
        <text x="565" y="164" class="u-title">Tujuh file khusus dan perannya</text>
        <text x="418" y="192" class="u-lbl">page.tsx → konten halaman (jadi URL)</text>
        <text x="418" y="216" class="u-lbl">layout.tsx → pembungkus persisten</text>
        <text x="418" y="240" class="u-lbl">template.tsx → dirender ulang tiap pindah</text>
        <text x="418" y="264" class="u-lbl">loading.tsx → skeleton saat segment dimuat</text>
        <text x="418" y="288" class="u-lbl">error.tsx → tangkap error satu segment</text>
        <text x="418" y="312" class="u-lbl">not-found.tsx → 404 pada segment</text>
        <text x="418" y="336" class="u-lbl">global-error.tsx → jaga saat root layout gagal</text>
        <text x="380" y="386" class="u-lbl" text-anchor="middle">file khusus diwarisi dari folder di atasnya — di situlah letak kekuatan segment tree</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 3.1</b> — Segment tree memecah URL menjadi berkas: root layout membingkai, segment menambah file khususnya, dan page.tsx menyediakan konten</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>Tabel file khusus: kapan dipakai</h3><p>Enam file khusus pertama hidup di dalam folder segment, sedangkan satu sisanya menempel di root. Semuanya opsional kecuali <code>layout.tsx</code> pada root:</p><table><thead><tr><th>File</th><th>Fungsi</th><th>Catatan penting</th></tr></thead><tbody><tr><td><code>page.tsx</code></td><td>Menyediakan konten halaman untuk URL segment itu</td><td>Satu-satunya yang membuat folder menjadi halaman</td></tr><tr><td><code>layout.tsx</code></td><td>Membungkus seluruh anak segment dan <b>persisten</b> antar navigasi</td><td>Root layout wajib me-render <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code></td></tr><tr><td><code>template.tsx</code></td><td>Seperti layout, tetapi <b>dirender ulang</b> setiap kali segment dimasuki</td><td>Tepat untuk animasi transisi atau mereset state</td></tr><tr><td><code>loading.tsx</code></td><td>Skeleton otomatis selama segment belum selesai dirender</td><td>Merupakan Suspense boundary tanpa menulis Suspense manual</td></tr><tr><td><code>error.tsx</code></td><td>Menangkap error saat render segment beserta anaknya</td><td>Wajib <code>"use client"</code> dan menerima prop <code>error</code> serta <code>reset</code></td></tr><tr><td><code>not-found.tsx</code></td><td>Tampil ketika <code>notFound()</code> dipanggil atau URL tidak cocok</td><td>Bisa dipasang per segment maupun di root</td></tr><tr><td><code>global-error.tsx</code></td><td>Penjaga terakhir saat root layout sendiri yang gagal</td><td>Harus me-render <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code> sendiri</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Root layout: satu-satunya berkas wajib',
      lang: 'tsx',
      output: false,
      code: `// app/layout.tsx — WAJIB ada, membingkai seluruh aplikasi
import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Personal Profile',
  description: 'Situs perkenalan diri'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <header>
          <a href="/">Beranda</a> <a href="/about">Tentang</a>
        </header>
        <main>{children}</main>
        <footer>Dibuat dengan Next.js</footer>
      </body>
    </html>
  );
}`,
      explain: [
        'Root layout wajib me-render <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code>; tanpa keduanya build akan berhenti dengan pesan error yang jelas.',
        'Prop <code>children</code> adalah outlet: di situlah Next.js menaruh halaman yang sedang diminta, sementara header dan footer tetap tinggal.',
        'Karena layout membingkai seluruh route, layout inilah tempat yang tepat untuk navbar global, penyedia tema, dan metadata dasar aplikasi.',
        'Ekspor <code>metadata</code> dibaca server dan ikut dalam HTML pertama — itulah bahan utama SEO yang dibahas pada pelajaran Metadata.'
      ]
    },
    {
      type: 'example',
      title: 'loading, not-found, error, dan global-error bekerja berdampingan',
      lang: 'tsx',
      output: false,
      code: `// app/blog/loading.tsx — skeleton untuk /blog dan seluruh anaknya
export default function BlogLoading() {
  return <p>Memuat artikel...</p>;
}

// app/blog/not-found.tsx — dipanggil ketika notFound() dijalankan
export default function BlogNotFound() {
  return <h2>Artikel tidak ditemukan</h2>;
}

// app/blog/error.tsx — error boundary segment (wajib Client Component)
'use client';

export default function BlogError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <h2>Gagal memuat artikel</h2>
      <p>{error.message}</p>
      <button onClick={reset}>Coba lagi</button>
    </div>
  );
}

// app/global-error.tsx — menggantikan root layout saat layout yang gagal
'use client';

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html>
      <body>
        <h2>Terjadi kesalahan fatal</h2>
        <button onClick={reset}>Muat ulang</button>
      </body>
    </html>
  );
}`,
      explain: [
        '<code>loading.tsx</code> bekerja tanpa konfigurasi apa pun: begitu segmen <code>blog</code> mulai dirender, skeleton ini yang dikirim lebih dulu.',
        '<code>error.tsx</code> memakai directive <code>"use client"</code> karena ia menangani event klik; prop <code>reset</code> meminta Next.js mencoba render ulang segmen tersebut.',
        'Prop <code>digest</code> pada objek error adalah kode ringkas yang aman ditampilkan di produksi tanpa membocorkan detail internal.',
        '<code>global-error.tsx</code> berdiri di atas root layout, jadi ia harus menyediakan <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code> miliknya sendiri — inilah perbedaan paling mudah dilupakan.'
<<<<<<< HEAD
=======
      html: '<h3>page.tsx: satu-satunya pembuat URL</h3><p><code>page.tsx</code> bertanggung jawab menampilkan UI yang sesuai dengan URL segmennya. Ia wajib mengekspor satu komponen <b>default</b>, boleh berupa komponen biasa maupun <b>async Server Component</b> yang mengambil data langsung di server. Tidak ada <code>export default</code> berarti rute itu gagal dibangun — dan kesalahan ini baru terlihat saat <code>npm run build</code>, bukan selalu di development.</p><p>Karena page adalah titik akhir rendering, ia juga satu-satunya tempat yang "mengenal" URL. Layout tidak menerima parameter rute, loading tidak tahu isinya, dan error hanya menerima objek galat. Desain ini menjaga setiap berkas istimewa tetap sederhana dan bisa diuji terpisah.</p>'
    },
    {
      type: 'text',
      html: '<h3>layout.tsx: kerangka yang bertahan</h3><p><b>Nested layout</b> berarti setiap folder boleh punya <code>layout.tsx</code> yang menerima <code>children</code> lalu membungkusnya dengan UI bersama — sidebar, header, navigasi. Layout induk berlaku untuk seluruh turunannya (<b>inheritance</b>): layout root membungkus semua halaman, layout <code>products/</code> menambah kerangka untuk seluruh rute produk.</p><p>Perilaku paling penting: <b>layout persist</b>. Saat pengguna berpindah antar rute dalam satu layout, React <b>tidak me-remount layout</b> — state di dalamnya (posisi scroll, isi input, video yang sedang berjalan) tetap hidup. Hanya bagian <code>children</code> yang berganti. Inilah alasan navigasi App Router terasa cepat sekaligus alasan state Anda "hilang" ketika struktur layout tidak Anda sadari berubah.</p>'
    },
    {
      type: 'example',
      title: 'page dan layout bekerja bersama',
      lang: 'tsx',
      output: false,
      code: `// app/layout.tsx — root layout, wajib ada dan wajib merender html & body
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <body>
        <header>Logo | Beranda | Produk | Kontak</header>
        <main>{children}</main>
      </body>
    </html>
  )
}

// app/products/layout.tsx — menambah sidebar khusus produk
export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-6 md:grid-cols-[240px_1fr]">
      <aside>Kategori | Filter | Riwayat</aside>
      <section>{children}</section>
    </div>
  )
}

// app/products/page.tsx — halaman daftar produk (bisa async)
export default async function ProductsPage() {
  const products = await getProducts()
  return <ul>{products.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
}`,
      explain: [
        'Dua layout ini bersarang otomatis: root untuk seluruh situs, lalu <code>products/</code> menambah sidebar tanpa menyentuh halaman lain.',
        'Berganti dari <code>/products</code> ke <code>/products/1001</code> membuat sidebar <b>tidak</b> di-remount — itulah persistensi layout yang menstabilkan UI.',
        'Field <code>children</code> adalah kontraknya: layout tidak perlu tahu isi halaman, cukup menampilkannya di posisi yang tepat.'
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
      html: '<h3>Layout bertahan, template dirender ulang</h3><p>Pertanyaan paling sering muncul di tahap ini: &quot;bagaimana caranya agar sidebar tidak kedip setiap kali aku pindah halaman?&quot; Jawabannya ada di sifat <b>layout yang persisten</b>. Ketika kamu berpindah dalam satu segment, layout tidak dirender ulang — hanya <code>{children}</code>-nya yang berganti, sehingga state seperti posisi scroll dan isi input tetap terjaga.</p><table><thead><tr><th>Aspek</th><th><code>layout.tsx</code></th><th><code>template.tsx</code></th></tr></thead><tbody><tr><td>Render ulang saat pindah halaman</td><td>Tidak — komponen tetap terpasang</td><td>Ya — selalu dibuat baru</td></tr><tr><td>State dan DOM</td><td>Dipertahankan</td><td>Disetel ulang</td></tr><tr><td>Cocok untuk</td><td>Navbar, sidebar, penyedia tema</td><td>Animasi transisi, reset scroll, toast per halaman</td></tr><tr><td>Pewarisan</td><td>Membungkus segmen di bawahnya</td><td>Hanya segmen tempat file itu berada</td></tr><tr><td>Bisa keduanya sekaligus?</td><td colspan="2">Bisa — layout membingkai lebih dulu, template berada di dalamnya</td></tr></tbody></table><p>Aturan baca pewarisannya sederhana: file khusus pada folder manapun di atas segmentmu ikut meringkupi halaman itu, kecuali kamu berpindah ke cabang pohon lain. Karena itu <code>error.tsx</code> di root menangkap error dari mana pun, sedangkan <code>error.tsx</code> di <code>blog/</code> hanya menangani isi blog.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: menebak file yang melayani sebuah URL',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 6px; margin-bottom: 8px; }
  .bar input { flex: 1; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; font-family: ui-monospace, monospace; }
  .bar button { padding: 7px 13px; border: 0; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 700; font-size: 12.5px; cursor: pointer; }
  .bar button:hover { background: #1d4ed8; }
  .presets { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 5px 11px; font-size: 12px; font-weight: 600; cursor: pointer; color: #334155; }
  .chip:hover { border-color: #2563eb; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 200px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin-bottom: 6px; }
  .file { display: block; width: 100%; text-align: left; border: 0; background: transparent; padding: 5px 7px; font-family: ui-monospace, monospace; font-size: 12px; border-radius: 5px; cursor: pointer; color: #334155; }
  .file:hover { background: #f1f5f9; }
  .file.on { background: #eef2ff; color: #1d4ed8; font-weight: 700; }
  .role { display: inline-block; background: #2563eb; color: #fff; font-size: 11px; font-weight: 700; border-radius: 9999px; padding: 3px 9px; margin-bottom: 6px; }
  .role.bad { background: #dc2626; }
  .role.ok { background: #16a34a; }
  .kv { font-family: ui-monospace, monospace; font-size: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 9px; margin-bottom: 6px; word-break: break-word; }
  .desc { margin: 4px 0 0; font-size: 12.5px; line-height: 1.55; color: #475569; }
  .chain { font-family: ui-monospace, monospace; font-size: 11.5px; line-height: 1.7; color: #334155; white-space: pre-wrap; }
  .note { margin-top: 10px; font-size: 12px; color: #334155; background: #eef2ff; border-left: 3px solid #2563eb; padding: 8px 10px; border-radius: 0 6px 6px 0; }
  .note b { color: #1d4ed8; }
</style>
</head>
<body>
<h3>Peta file khusus → URL (App Router)</h3>
<div class="bar">
  <input type="text" id="url" value="/blog/halo">
  <button id="go">Cocokkan URL</button>
</div>
<div class="presets" id="presets"></div>
<div class="grid">
  <div class="card">
    <div class="lbl">Klik file untuk melihat perannya</div>
    <div id="tree"></div>
  </div>
  <div class="card">
    <div class="lbl">Hasil pencocokan URL</div>
    <div id="hasil"></div>
  </div>
</div>
<div class="note" id="note">Klik salah satu URL contoh, atau ketik URL sendiri lalu tekan Enter.</div>
<script>
  var FILES = [
    { p: 'app/layout.tsx', url: 'membungkus semua URL', role: 'root layout',
      desc: 'Wajib ada: me-render tag html dan body, lalu menerima children sebagai seluruh isi aplikasi.' },
    { p: 'app/page.tsx', url: '/', role: 'page',
      desc: 'Satu-satunya file yang membuat folder menjadi halaman; ini halaman beranda.' },
    { p: 'app/about/page.tsx', url: '/about', role: 'page',
      desc: 'Folder about menjadi segmen, page.tsx menyediakan kontennya.' },
    { p: 'app/blog/layout.tsx', url: '/blog dan anaknya', role: 'layout segment',
      desc: 'Membungkus semua halaman di bawah /blog dan tetap tampil saat pindah antar artikel.' },
    { p: 'app/blog/loading.tsx', url: '/blog dan anaknya', role: 'loading',
      desc: 'Skeleton otomatis untuk segment blog; tidak menambah URL apa pun.' },
    { p: 'app/blog/error.tsx', url: '/blog dan anaknya', role: 'error boundary',
      desc: 'Menangkap error di dalam blog saja; wajib Client Component karena memakai event.' },
    { p: 'app/blog/[slug]/page.tsx', url: '/blog/halo', role: 'page dinamis',
      desc: 'Satu file melayani banyak URL; isi segmen dibaca dari params.slug.' },
    { p: 'app/dashboard/layout.tsx', url: '/dashboard dan anaknya', role: 'layout segment',
      desc: 'Pembungkus dashboard; tetap tinggal saat kamu pindah ke settings.' },
    { p: 'app/dashboard/settings/page.tsx', url: '/dashboard/settings', role: 'page nested',
      desc: 'Dua folder berjenjang menghasilkan dua segmen URL.' },
    { p: 'app/not-found.tsx', url: '404', role: 'not-found',
      desc: 'Dipakai ketika tidak ada page.tsx yang cocok atau notFound() dipanggil.' },
    { p: 'app/global-error.tsx', url: 'seluruh aplikasi', role: 'global error',
      desc: 'Penjaga terakhir saat root layout gagal; menyediakan html dan body sendiri.' }
  ];

  var tree = document.getElementById('tree');
  var hasil = document.getElementById('hasil');
  var note = document.getElementById('note');
  var urlInput = document.getElementById('url');

  FILES.forEach(function (f, i) {
    var b = document.createElement('button');
    b.className = 'file';
    b.textContent = f.p;
    b.addEventListener('click', function () {
      document.querySelectorAll('.file').forEach(function (x) { x.className = 'file'; });
      b.className = 'file on';
      showFile(f);
    });
    tree.appendChild(b);
  });

  function showFile(f) {
    hasil.innerHTML = '';
    var badge = document.createElement('span');
    badge.className = 'role';
    badge.textContent = f.role;
    hasil.appendChild(badge);
    var kv = document.createElement('div');
    kv.className = 'kv';
    kv.textContent = f.p + '   →   ' + f.url;
    hasil.appendChild(kv);
    var d = document.createElement('p');
    d.className = 'desc';
    d.textContent = f.desc;
    hasil.appendChild(d);
    note.innerHTML = '';
    note.appendChild(document.createTextNode('File khusus tidak menambah URL: yang menentukan alamat hanyalah '));
    var strong = document.createElement('b');
    strong.textContent = 'page.tsx';
    note.appendChild(strong);
    note.appendChild(document.createTextNode(' di dalam folder.'));
  }

  function resolve(url) {
    var parts = url.split('/').filter(function (s) { return s.length > 0; });
    if (parts.length === 0) {
      return { ok: true, file: 'app/page.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/page.tsx  — konten halaman'],
        note: 'URL kosong (root) dilayani page.tsx paling atas, dibungkus root layout.' };
    }
    if (parts.length === 1 && parts[0] === 'about') {
      return { ok: true, file: 'app/about/page.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/about/page.tsx  — konten halaman'],
        note: 'Satu folder satu segmen; tidak ada file khusus di folder about sehingga hanya root layout yang meringkupi.' };
    }
    if (parts.length === 1 && parts[0] === 'blog') {
      return { ok: true, file: 'app/blog/page.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/blog/layout.tsx  — layout segment',
                'app/blog/loading.tsx  — skeleton bila lambat', 'app/blog/error.tsx  — penjaga error',
                'app/blog/page.tsx  — konten halaman'],
        note: 'File khusus pada folder blog ikut meringkupi halaman ini; layout-nya bertahan saat kamu pindah antar artikel.' };
    }
    if (parts.length === 2 && parts[0] === 'blog') {
      return { ok: true, file: 'app/blog/[slug]/page.tsx', params: '{ slug: "' + parts[1] + '" }',
        chain: ['app/layout.tsx  — root layout', 'app/blog/layout.tsx  — layout segment',
                'app/blog/loading.tsx  — skeleton bila lambat', 'app/blog/error.tsx  — penjaga error',
                'app/blog/[slug]/page.tsx  — konten halaman'],
        note: 'Segmen kedua ditangkap oleh folder [slug]; nilainya dibaca lewat await params pada Next.js 15+.' };
    }
    if (parts.length === 1 && parts[0] === 'dashboard') {
      return { ok: false, file: 'app/not-found.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/not-found.tsx  — halaman 404'],
        note: 'Folder dashboard ada, tetapi tanpa page.tsx ia bukan halaman — /dashboard menghasilkan 404.' };
    }
    if (parts.length === 2 && parts[0] === 'dashboard' && parts[1] === 'settings') {
      return { ok: true, file: 'app/dashboard/settings/page.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/dashboard/layout.tsx  — layout segment',
                'app/dashboard/settings/page.tsx  — konten halaman'],
        note: 'Dua folder dua segmen; layout dashboard tetap tampil karena kamu masih berada di dalam cabangnya.' };
    }
    return { ok: false, file: 'app/not-found.tsx', params: '{ }',
      chain: ['app/layout.tsx  — root layout', 'app/not-found.tsx  — halaman 404'],
      note: 'Tidak ada folder yang cocok dengan URL itu, jadi Next.js merender app/not-found.tsx.' };
  }

  function cocokkan(url) {
    var r = resolve(url);
    hasil.innerHTML = '';
    var badge = document.createElement('span');
    badge.className = 'role ' + (r.ok ? 'ok' : 'bad');
    badge.textContent = r.ok ? '200 OK' : '404 Not Found';
    hasil.appendChild(badge);
    var kv = document.createElement('div');
    kv.className = 'kv';
    kv.textContent = 'file : ' + r.file + '\\nparams : ' + r.params;
    hasil.appendChild(kv);
    var lbl = document.createElement('div');
    lbl.className = 'lbl';
    lbl.textContent = 'Rantai file khusus yang meringkupi';
    lbl.style.marginTop = '8px';
    hasil.appendChild(lbl);
    var chain = document.createElement('div');
    chain.className = 'chain';
    chain.textContent = r.chain.join('\\n');
    hasil.appendChild(chain);
    note.textContent = r.note;
  }

  var PRESETS = ['/', '/about', '/blog', '/blog/halo', '/dashboard', '/dashboard/settings', '/halaman-tidak-ada'];
  var presets = document.getElementById('presets');
  PRESETS.forEach(function (u) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.textContent = u;
    b.addEventListener('click', function () {
      urlInput.value = u;
      cocokkan(u);
    });
    presets.appendChild(b);
  });

  function dariInput() {
    var u = urlInput.value.trim() || '/';
    if (u.charAt(0) !== '/') u = '/' + u;
    urlInput.value = u;
    cocokkan(u);
  }

  document.getElementById('go').addEventListener('click', dariInput);
  urlInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') dariInput();
  });

  cocokkan('/blog/halo');
</script>
</body>
</html>`,
      hint: 'Klik file di panel kiri untuk melihat perannya, lalu ketik URL (atau pakai tombol contoh) untuk melihat file mana yang melayani serta rantai file khusus yang meringkupinya — coba /dashboard untuk melihat 404.'
    },
    {
      type: 'tip',
      title: 'Strategi: baca URL dari akar, uji dengan build',
      text: '<p>Latih membaca segment tree dengan cara ini: potong URL pada setiap garis miring, lalu petakan potongan itu ke folder dari <code>app/</code> ke bawah. <code>/dashboard/settings</code> menjadi dua potongan, jadi kamu butuh <code>app/dashboard/settings/page.tsx</code>. Setelah yakin, jalankan <code>npm run build</code> — terminal akan mencetak tabel <b>Route (app)</b> berisi semua URL yang berhasil didaftarkan beserta ukuran berkasnya. Periksa apakah daftar itu persis seperti dugaanmu; selisihnya menunjukkan file yang salah nama atau folder yang belum punya <code>page.tsx</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jebakan penamaan file dan root layout',
      text: '<ul><li><b>Salah menulis nama file</b> — <code>index.tsx</code>, <code>Index.tsx</code>, atau <code>pages.tsx</code> tidak dikenali App Router. Yang valid hanya <code>page</code>, <code>layout</code>, <code>template</code>, <code>loading</code>, <code>error</code>, <code>not-found</code>, dan <code>global-error</code> dengan ekstensi yang didukung.</li><li><b>Lupa root layout</b> — tanpa <code>app/layout.tsx</code> yang me-render <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code>, build langsung berhenti. File bawaan dari create-next-app sudah benar; jangan menghapusnya.</li><li><b>Menaruh <code>"use client"</code> di seluruh file khusus</b> — hanya <code>error.tsx</code> dan <code>global-error.tsx</code> yang memang wajib client karena menangani event; <code>loading</code>, <code>not-found</code>, dan layout tetap Server Component.</li><li><b>Mengira <code>error.tsx</code> menangkap error di seluruh aplikasi</b> — ia menangani satu segment beserta anaknya; untuk kegagalan global yang menimpa root layout, pasang <code>global-error.tsx</code>.</li><li><b>Menaruh folder tanpa <code>page.tsx</code> lalu bingung kenapa 404</b> — folder hanya menjadi halaman ketika ada <code>page</code> di dalamnya.</li></ul>'
<<<<<<< HEAD
=======
      html: '<h3>template.tsx: ketika state harus di-reset</h3><p><code>template.tsx</code> terlihat seperti layout — menerima <code>children</code> dan membungkus UI — tetapi perilakunya berlawanan: template <b>dipasang ulang setiap kali pengguna memasuki segmen</b>, termasuk saat berpindah antar rute saudara. State di dalamnya hilang, effect berjalan ulang.</p><p>Pilih layout untuk hampir semua kasus (sidebar, navigasi, kerangka). Pilih template hanya ketika setiap kunjungan memang harus mulai dari awal: wizard bertahap, tur virtual yang memulai dari intro, atau demo yang tidak boleh menyimpan state antar sesi. Prinsipnya: <b>layout untuk menyimpan, template untuk mengatur ulang</b>.</p>'
    },
    {
      type: 'text',
      html: '<h3>loading, error, not-found, global-error: lapisan pertahanan</h3><p>Empat berkas ini menjawab empat keadaan yang pasti terjadi pada aplikasi nyata — lambat, gagal, tidak ada, dan rusak total:</p><ul><li><b><code>loading.tsx</code></b> — segera menampilkan fallback sementara halaman disiapkan, tanpa memblokir layout di atasnya. Di balik layar ia memasang satu Suspense boundary per segmen.</li><li><b><code>error.tsx</code></b> — error boundary yang menangkap galat render di segmennya dan menampilkan UI pemulihan. <b>Wajib Client Component</b> karena memakai hook <code>reset</code>.</li><li><b><code>not-found.tsx</code></b> — tampil ketika URL tidak punya pasangan atau kode memanggil <code>notFound()</code>, misalnya ID produk tidak ada di database.</li><li><b><code>global-error.tsx</code></b> — jaring pengaman terakhir; ia menggantikan <b>root layout</b>, jadi harus merender <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code>-nya sendiri.</li></ul><p>Urutan pikirnya: segmen punya <code>error.tsx</code> sendiri → root punya <code>global-error.tsx</code> → tanpa keduanya, React menampilkan layar putih developer yang menakutkan.</p>'
    },
    {
      type: 'example',
      title: 'Tiga berkas pertahanan yang paling sering dibuat',
      lang: 'tsx',
      output: false,
      code: `// app/products/loading.tsx — tampil selama data produk disiapkan
export default function Loading() {
  return <p role="status">Memuat produk...</p>
}

// app/products/error.tsx — WAJIB 'use client' agar bisa memakai reset()
'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div>
      <h2>Gagal memuat produk</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Coba lagi</button>
    </div>
  )
}

// app/products/not-found.tsx — untuk notFound() dan URL tanpa pasangan
export default function NotFound() {
  return (
    <div>
      <h2>Produk tidak ditemukan</h2>
      <a href="/products">Kembali ke daftar produk</a>
    </div>
  )
}`,
      explain: [
        '<code>reset()</code> merender ulang segmen — cocok untuk kegagalan jaringan sesekali, bukan untuk galat kode yang pasti terulang.',
        'Letakkan <code>error.tsx</code> pada level segmen yang masuk akal: error di folder produk tidak boleh menghapus header dan sidebar seluruh situs.',
        'Untuk galat yang terjadi di root layout, satu-satunya penangkapnya <code>global-error.tsx</code> — karena itu berkas itu sendiri harus sanggup berdiri tanpa layout apa pun.'
      ]
    },
    {
      type: 'tip',
      title: 'Buat loading.tsx sebelum data lambat',
      text: 'Skeleton atau teks "Memuat..." di <code>loading.tsx</code> segmen lebih murah daripada optimasi data: ia langsung menghilangkan kesan halaman hang. Pasang lebih dulu di rute yang membaca database atau API, lalu optimasi kecepatan datanya setelah tampilan pemulihan tersedia.'
    },
    {
      type: 'warn',
      title: 'Dua jebakan paling mahal',
      text: '<b>Pertama:</b> <code>error.tsx</code> tanpa <code>'use client'</code> akan gagal saat runtime karena memakai hook — pesan errornya sering menyesatkan. <b>Kedua:</b> menaruh seluruh state di root <code>layout.tsx</code> membuatnya tampak "selalu ada", padahal itu justru membuat setiap halaman menunggu data yang sama; simpan state di level sesuai kebutuhan, bukan di paling atas.'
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
        ['File-based routing', 'Sistem routing App Router di mana struktur folder di <code>app/</code> menentukan URL tanpa berkas konfigurasi router.'],
        ['Segment', 'Satu potongan URL yang diwakili satu folder; <code>/dashboard/settings</code> terdiri dari dua segmen.'],
        ['Segment tree', 'Pohon folder dari <code>app/</code> ke bawah yang menjadi sumber kebenaran seluruh alamat aplikasi.'],
        ['page.tsx', 'File khusus yang menyediakan konten halaman; satu-satunya yang membuat folder menjadi URL.'],
        ['layout.tsx', 'File khusus yang membungkus anak segment dan bertahan antar navigasi; wajib pada root.'],
        ['template.tsx', 'Varian layout yang selalu dirender ulang setiap segment dimasuki, sehingga state-nya disetel ulang.'],
        ['loading.tsx', 'Skeleton otomatis yang menjadi Suspense boundary untuk satu segment tanpa menulis Suspense manual.'],
        ['error.tsx', 'Error boundary per segment yang wajib Client Component dan menerima prop error serta reset.'],
        ['not-found.tsx', 'Halaman 404 segment yang tampil ketika <code>notFound()</code> dipanggil atau URL tidak cocok.'],
        ['global-error.tsx', 'Penjaga terakhir yang menggantikan root layout saat layout itu sendiri gagal dirender.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat empat halaman statis (<code>/</code>, <code>/about</code>, <code>/skills</code>, <code>/projects</code>) beserta root layout yang memuat navbar, lalu cocokkan URL-nya di browser dan catat folder mana yang menampilkannya.</li><li>Tempatkan <code>loading.tsx</code> dan <code>error.tsx</code> pada satu segment, lalu paksa error dengan melempar <code>throw new Error</code> di halaman itu dan amati file mana yang tampil.</li><li>Buat folder <code>app/legacy</code> tanpa <code>page.tsx</code>, akses <code>/legacy</code>, lalu jelaskan mengapa hasilnya 404 dan perbaiki dengan menambahkan file yang tepat.</li><li>Tambahkan <code>template.tsx</code> bersandingan dengan <code>layout.tsx</code> pada satu segment dan buktikan perbedaannya: state input di layout bertahan, sedangkan di template hilang.</li><li><b>Checkpoint:</b> kamu bisa membaca segment tree dari sebuah URL, memetakan folder ke URL tanpa bantuan, memasang ketujuh file khusus pada tempatnya, serta menjelaskan kapan layout bertahan dan kapan template dirender ulang.</li></ol>'
    }
  ],
  recap: [
    '<b>File-based routing</b>: setiap folder di <code>app/</code> adalah satu segmen URL dan <code>page.tsx</code> membuatnya menjadi halaman yang bisa dikunjungi.',
    'Tujuh file khusus mengatur perilaku segment: <b>page</b> (konten), <b>layout</b> (pembungkus persisten), <b>template</b> (render ulang), <b>loading</b> (skeleton), <b>error</b> (penjaga), <b>not-found</b> (404), dan <b>global-error</b> (jaga root).',
    '<b>Root layout wajib ada</b> di <code>app/layout.tsx</code> dan harus me-render <code>&lt;html&gt;</code> serta <code>&lt;body&gt;</code>; tanpa itu build langsung berhenti.',
    'File khusus diwarisi dari folder di atasnya, dan hanya <code>page.tsx</code> yang menentukan alamat — folder tanpa <code>page</code> tetap 404.'
<<<<<<< HEAD
=======
        ['Filesystem routing', 'Cara App Router membentuk URL dari struktur folder di dalam app/ tanpa konfigurasi rute terpisah.'],
        ['Route segment', 'Satu bagian URL yang dibentuk oleh satu folder; bisa berisi page, layout, loading, dan berkas istimewa lain.'],
        ['page.tsx', 'Berkas yang menampilkan UI untuk satu URL; satu-satunya pembuat rute dan wajib mengekspor default.'],
        ['layout.tsx', 'Berkas pembungkus yang bersarang, menerima children, dan bertahan (tidak di-remount) saat pindah rute.'],
        ['Root layout', 'Layout di app/layout.tsx yang wajib ada dan merender tag html serta body untuk seluruh aplikasi.'],
        ['template.tsx', 'Wrapper yang dipasang ulang setiap pengguna memasuki segmen sehingga state di dalamnya direset.'],
        ['loading.tsx', 'Berkas yang otomatis membungkus page dengan Suspense sehingga fallback tampil selama data disiapkan.'],
        ['Error boundary', 'Komponen yang menangkap galat render anaknya lalu menampilkan UI pemulihan; diwujudkan oleh error.tsx.'],
        ['not-found.tsx', 'Tampilan 404 yang dipakai untuk URL tanpa pasangan dan pemanggilan fungsi notFound().'],
        ['global-error.tsx', 'Error boundary terakhir yang menggantikan root layout; wajib merender html dan body sendiri.'],
        ['route.ts', 'Berkas yang mengubah folder menjadi endpoint HTTP; tidak boleh berbagi folder dengan page.tsx.'],
        ['Persistensi layout', 'Perilaku layout tetap terpasang saat navigasi sehingga state dan posisi scroll tidak hilang.']
      ]
    }
  ],
  recap: [
    'Filesystem routing: folder menyusun URL, tetapi hanya page.tsx yang benar-benar membuat rute hidup.',
    'Layout bersarang membungkus turunannya dan bertahan saat navigasi; template adalah kebalikannya — dipasang ulang agar state direset.',
    'loading.tsx, error.tsx, not-found.tsx, dan global-error.tsx adalah empat lapisan pertahanan untuk lambat, gagal, tidak ada, dan rusak total.',
    'error.tsx wajib Client Component dengan props error dan reset; global-error.tsx harus render html serta body sendiri.',
    'Letakkan berkas istimewa pada level segmen yang tepat agar masalah tidak merambat ke seluruh aplikasi.'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  ]
});
