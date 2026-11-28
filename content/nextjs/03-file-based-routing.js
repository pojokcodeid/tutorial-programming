/* ============================================================
   Pelajaran Next.js — Bab 3: File-Based Routing dan Berkas Istimewa App Router
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'file-based-routing',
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
  ],
  sections: [
    {
      type: 'text',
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
      ]
    },
    {
      type: 'text',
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
      ]
    },
    {
      type: 'text',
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
    },
    {
      type: 'vocab',
      items: [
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
  ]
});
