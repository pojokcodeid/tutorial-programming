/* ============================================================
   Pelajaran Next.js — Bab 6: Route Groups, Parallel Routes, dan Intercepting Routes
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'route-group-paralel',
  title: 'Route Groups, Parallel Routes, dan Intercepting Routes',
  chapter: 'Routing',
  duration: '16 menit',
  intro: [
    'Bayangkan sebuah gedung perkantoran: lantai publik (penerimaan, informasi) tidak boleh terlihat dari lift karyawan, lantai administrasi punya kartu akses sendiri, dan di tengah lobi ada layar yang menampilkan dua hal sekaligus — berita utama dan pengumuman — tanpa berganti halaman. <b>Route groups</b> memisahkan lantai tanpa mengubah alamat, <b>parallel routes</b> menampilkan beberapa layar sekaligus, dan <b>intercepting routes</b> memungkinkan satu halaman "mengintip" isi halaman lain ke dalam modalnya.',
    'Tiga fitur ini adalah jawaban App Router untuk kebutuhan yang paling sering dipaksakan dengan cara manual: memisahkan layout publik dan privat tanpa menduplikasi kode, menampilkan dua area data bersamaan, serta membuka detail dalam modal sambil URL-nya tetap benar untuk dibagikan. Tanpa memahaminya, pengembang biasanya memasang modal global yang saling bertabrakan atau menggandakan layout di banyak folder.',
    'Pelajaran ini membedah aturan penamaan yang gampang tertukar — <code>(group)</code> untuk pengelompokan, <code>@slot</code> untuk slot paralel, <code>(..)</code> untuk intercepting — beserta jebakan <code>default.tsx</code> yang sering membuat layar kosong. Ditutup dengan mini project <b>Admin Dashboard</b> yang menggabungkan seluruh materi tahap Routing.'
  ],
  objectives: [
    'Mengelompokkan rute dengan (group) tanpa memengaruhi URL',
    'Menampilkan beberapa bagian halaman bersamaan memakai parallel routes',
    'Menjelaskan kapan default.tsx diperlukan dan apa akibatnya bila absen',
    'Membuka halaman lain sebagai modal dengan intercepting routes',
    'Menyusun Admin Dashboard yang memakai seluruh fitur routing tahap ini'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Route groups: mengelompokkan tanpa mengubah URL</h3><p>Folder yang dibungkus kurung bundar — <code>(public)</code>, <code>(auth)</code>, <code>(dashboard)</code> — adalah <b>route group</b>. Isinya <b>tidak menjadi bagian URL</b>: <code>(public)/about/page.tsx</code> tetap melayani <code>/about</code>, bukan <code>/public/about</code>. Fungsinya murni organisasi: memisahkan area yang butuh layout berbeda, mengelompokkan fitur per tim, atau membagi aplikasi besar menjadi beberapa pohon yang rapi.</p><p>Yang membuatnya berharga: setiap group boleh punya <code>layout.tsx</code> sendiri. Satu group tanpa kerangka untuk halaman publik, satu group dengan sidebar untuk area admin, satu group kosong untuk login yang bebas dari navigasi utama — semuanya dalam satu <code>app/</code> tanpa konflik URL. Tabel ini memperlihatkan pemisahannya:</p><table class="vocab"><tr><th>Folder</th><th>URL</th><th>Layout sendiri</th></tr><tr><td><code>app/(public)/page.tsx</code></td><td><code>/</code></td><td>Tanpa sidebar, cocok untuk landing</td></tr><tr><td><code>app/(public)/about/page.tsx</code></td><td><code>/about</code></td><td>Mewarisi layout root saja</td></tr><tr><td><code>app/(auth)/login/page.tsx</code></td><td><code>/login</code></td><td>Layout minim, tanpa navigasi utama</td></tr><tr><td><code>app/(dashboard)/dashboard/page.tsx</code></td><td><code>/dashboard</code></td><td>Sidebar admin, header berbeda</td></tr><tr><td><code>app/(dashboard)/settings/page.tsx</code></td><td><code>/settings</code></td><td>Masih memakai layout dashboard</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Tiga group dengan tiga wajah aplikasi',
      lang: 'text',
      output: false,
      code: `app/
├── layout.tsx                     -> root: <html>, <body>, font global
├── (public)/
│   ├── layout.tsx                 -> header + footer marketing
│   ├── page.tsx                   -> /           beranda
│   └── about/
│       └── page.tsx               -> /about
├── (auth)/
│   ├── layout.tsx                 -> kartu login di tengah layar
│   ├── login/
│   │   └── page.tsx               -> /login
│   └── register/
│       └── page.tsx               -> /register
└── (dashboard)/
    ├── layout.tsx                 -> sidebar + topbar admin
    ├── dashboard/
    │   └── page.tsx               -> /dashboard
    ├── users/
    │   ├── page.tsx               -> /users
    │   └── [id]/
    │       └── page.tsx           -> /users/7
    └── settings/
        └── page.tsx               -> /settings

Catatan:
  - (public) tidak pernah muncul di URL.
  - /users dan /settings tetap memakai sidebar dashboard
    karena berada di dalam group yang sama.`,
      explain: [
        'Yang dipisahkan oleh group adalah <b>layout dan organisasi</b>, bukan alamat — karena itu memindahkan halaman antar group mengubah tampilannya, bukan URL-nya.',
        'Dua <code>page.tsx</code> yang menghasilkan URL sama di group berbeda adalah konflik build; pastikan setiap URL hanya punya satu pemilik.',
        'Group kosong tanpa <code>layout.tsx</code> juga valid — ia hanya menata folder, berguna saat aplikasi mulai tumbuh.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Parallel routes: banyak tampilan dalam satu URL</h3><p><b>Parallel routes</b> memungkinkan satu halaman merender <b>beberapa slot sekaligus</b>. Slot dideklarasikan sebagai folder berawalan <code>@</code> — <code>@analytics</code>, <code>@team</code> — lalu layout menerima masing-masing sebagai properti bernama sama. Dengan begitu satu segmen bisa menampilkan dua area yang punya data dan loading terpisah, misalnya dashboard dengan panel statistik dan umpan aktivitas berdampingan.</p><p>Keuntungannya tiga: kedua slot dirender dan dimuat <b>bersamaan</b> (bukan berurutan), masing-masing punya <code>loading.tsx</code> dan <code>error.tsx</code> sendiri sehingga satu panel gagal tidak meruntuhkan yang lain, dan tampilan bisa diganti per-perlengkapan seperti tab tanpa mengganti URL utama. Syaratnya: slot harus diakses dari layout yang memilikinya — halaman tidak menerima slot sebagai props.</p>'
    },
    {
      type: 'example',
      title: 'Layout dengan dua slot paralel dan cadangannya',
      lang: 'tsx',
      output: false,
      code: `// Struktur:
// app/dashboard/layout.tsx
// app/dashboard/@analytics/page.tsx   -> statistik
// app/dashboard/@team/page.tsx        -> aktivitas tim
// app/dashboard/@team/default.tsx     -> cadangan saat slot tak punya pasangan

// app/dashboard/layout.tsx
export default function DashboardLayout({
  children,
  analytics,
  team,
}: {
  children: React.ReactNode
  analytics: React.ReactNode
  team: React.ReactNode
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* children: rute utama, misalnya /dashboard atau /dashboard/reports */}
      <section className="md:col-span-2">{children}</section>
      <aside>{analytics}</aside>
      <aside>{team}</aside>
    </div>
  )
}`,
      explain: [
        'Nama properti <b>harus sama dengan nama folder</b> — <code>@analytics</code> datang sebagai prop <code>analytics</code>; salah huruf membuat slot tidak pernah tampil.',
        'Dua slot dimuat serentak sehingga panel statistik tidak menunggu aktivitas tim selesai — inilah "parallel" pada namanya.',
        'Karena slot adalah bagian dari layout, halaman seperti <code>/dashboard/reports</code> tetap mengisi <code>children</code> tanpa menyentuh slot.'
      ]
    },
    {
      type: 'text',
      html: '<h3>default.tsx: penyelamat slot yang kehilangan pasangan</h3><p>Slot paralel punya aturan yang tidak dimiliki rute biasa: ketika pengguna berpindah ke rute yang <b>tidak menyediakan isi untuk suatu slot</b> — misalnya dari <code>/dashboard</code> (yang punya <code>@team/page.tsx</code>) ke <code>/dashboard/reports</code> yang tidak — React harus memutuskan apa yang dirender di slot itu. Tanpa arahan, hasilnya bisa layar kosong atau galat.</p><p><b><code>default.tsx</code></b> adalah arahan itu: ia menjadi isi cadangan slot saat tidak ada pasangan pada soft navigation. Aturan mainnya: sediakan <code>default.tsx</code> untuk <b>setiap slot</b>, berisi tampilan netral ("Pilih laporan untuk melihat aktivitas"). Default tidak berlaku saat hard load — pada pemuatan pertama, URL yang benar-benar tidak punya halaman tetap menuju 404. Perhatikan bedanya dengan <code>loading.tsx</code>: loading untuk menunggu, default untuk tidak punya isi.</p>'
    },
    {
      type: 'text',
      html: '<h3>Intercepting routes: mengintip halaman lain</h3><p><b>Intercepting routes</b> membuat satu rute "mengambil alih" render rute lain. Konvensinya memakai kurung bertitik: <code>(..)</code> menaikkan <b>satu</b> level dari posisi folder saat ini, <code>(..)(..)</code> dua level, dan <code>(...)</code> kembali ke root. Khas penggunaannya adalah pola modal: pengguna di <code>/feed</code> mengklik foto, URL berubah menjadi <code>/feed/photo-1</code>, tetapi yang tampil adalah <b>modal detail di atas feed yang tetap terlihat</b> — bukan halaman penuh yang menggantikan feed.</p><p>Yang membuat pola ini elegan: karena URL benar-benar berubah, tautannya tetap bisa dibagikan dan di-refresh. Beda dengan modal yang hanya mengubah state — URL palsu akan menghasilkan halaman kosong ketika disalin ke tab baru. Intercepting menangani dua arah: langsung membuka <code>/feed/photo-1</code> menampilkan halaman penuh, sedangkan navigasi lembut dari feed menampilkannya sebagai modal.</p>'
    },
    {
      type: 'example',
      title: 'Feed dengan modal foto yang URL-nya jujur',
      lang: 'text',
      output: false,
      code: `app/
├── feed/
│   ├── layout.tsx              -> grid feed + area modal
│   ├── page.tsx                -> /feed                daftar foto
│   ├── @modal/
│   │   └── default.tsx         -> tanpa modal (ruang kosong)
│   └── photo/
│       ├── (..)/               -> intercepting: satu level ke atas
│       │   └── [id]/
│       │       ├── page.tsx    -> /feed/photo/7 DALAM MODAL
│       │       └── default.tsx
│       └── [id]/
│           └── page.tsx        -> /feed/photo/7 HALAMAN PENUH

Cara membaca (..)/[id]:
  folder ini berada di feed/photo/, (..) naik ke feed/,
  lalu [id] menangkap /feed/photo/7 — tetapi memakai
  konvensi intercepting karena diberi kurung bertitik.

Perilaku:
  klik dari feed  -> modal foto terbuka, feed tetap di belakang
  refresh / direct -> halaman foto penuh, feed tidak ikut
  tutup modal     -> kembali ke /feed tanpa memuat ulang`,
      explain: [
        'Perhatikan dua <code>[id]</code> yang sama: satu untuk halaman penuh, satu lagi di dalam <code>(..)</code> untuk versi modal — Next.js memilih berdasarkan cara pengguna sampai ke URL.',
        '<code>@modal/default.tsx</code> memastikan tampilan feed bersih saat tidak ada foto yang dibuka; tanpa itu, slot bisa kosong atau galat.',
        'Satu pola untuk dua keadaan URL adalah bukti Intercepting Routes bekerja: dibagikan sebagai tautan tetap utuh, diklik dari dalam aplikasi tampil sebagai modal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Mini Project: Admin Dashboard</h3><p>Selesaikan tahap Routing dengan membangun satu aplikasi yang memakai semuanya: route groups untuk memisahkan login dan area admin, nested layout untuk sidebar, dynamic route untuk detail user, loading/error/not-found untuk ketahanan, serta parallel route untuk panel ringkasan. Susunan targetnya:</p><table class="vocab"><tr><th>URL</th><th>Berkas</th><th>Fitur yang diuji</th></tr><tr><td><code>/login</code></td><td><code>(auth)/login/page.tsx</code></td><td>Route group tanpa navigasi admin</td></tr><tr><td><code>/</code></td><td><code>(public)/page.tsx</code></td><td>Landing di group publik</td></tr><tr><td><code>/dashboard</code></td><td><code>(dashboard)/dashboard/page.tsx</code></td><td>Nested layout sidebar + slot ringkasan</td></tr><tr><td><code>/users</code></td><td><code>(dashboard)/users/page.tsx</code></td><td>Tabel dengan loading.tsx sendiri</td></tr><tr><td><code>/users/7</code></td><td><code>(dashboard)/users/[id]/page.tsx</code></td><td>Dynamic route + await params + notFound()</td></tr><tr><td><code>/settings</code></td><td><code>(dashboard)/settings/page.tsx</code></td><td>Mewarisi layout yang sama</td></tr><tr><td><code>/profile</code></td><td><code>(dashboard)/profile/page.tsx</code></td><td>Form + router.replace setelah simpan</td></tr><tr><td><code>—</code></td><td><code>not-found.tsx</code>, <code>error.tsx</code></td><td>404 dan pemulihan galat per segmen</td></tr></table><p>Kriteria selesai: navigasi antar halaman tidak mereset sidebar, URL detail user bisa dibagikan, membuka user yang tidak ada menampilkan halaman 404 yang ramah, dan <code>npm run build</code> berjalan tanpa error.</p>'
    },
    {
      type: 'tip',
      title: 'Mulai dari kebutuhan, bukan dari fitur',
      text: 'Route groups dipakai ketika layout mulai berbeda; parallel routes ketika dua area harus dimuat bersamaan; intercepting ketika detail dibuka tanpa meninggalkan daftar. Jangan memasang ketiganya hanya karena terlihat canggih — setiap slot menambah berkas <code>default.tsx</code>, <code>loading</code>, dan <code>error</code> yang harus dirawat.'
    },
    {
      type: 'warn',
      title: 'Tiga jebakan parallel dan intercepting',
      text: '<b>Satu:</b> lupa <code>default.tsx</code> di slot membuat navigasi ke rute tanpa pasangan gagal atau tampil kosong. <b>Dua:</b> nama prop tidak sama dengan nama folder <code>@slot</code> — tidak ada error, slotnya hanya diam-diam tidak muncul. <b>Tiga:</b> intercepting hanya bekerja pada navigasi lembut; membuka URL modal secara langsung menampilkan halaman penuh — itu memang perilaku yang benar, bukan bug.'
    },
    {
      type: 'vocab',
      items: [
        ['Route group', 'Folder dalam kurung bundar seperti (dashboard) yang mengelompokkan rute beserta layoutnya tanpa menjadi bagian URL.'],
        ['Layout group', 'layout.tsx di dalam route group yang hanya berlaku untuk rute di group tersebut.'],
        ['Parallel route', 'Slot berfolder @ yang dirender bersamaan dalam satu URL, diterima layout sebagai properti bernama sama.'],
        ['Slot', 'Area dalam layout yang diisi oleh folder @; masing-masing punya loading dan error sendiri.'],
        ['default.tsx', 'Berkas cadangan yang dirender saat slot tidak punya pasangan pada navigasi lembut.'],
        ['Intercepting route', 'Rute yang mengambil alih render rute lain dengan konvensi (..), (..)(..), atau (...).'],
        ['Modal navigation', 'Pola membuka detail dalam modal sementara URL berubah jujur dan tetap bisa dibagikan.'],
        ['Soft navigation', 'Pindah rute melalui aplikasi (Link atau router) tanpa memuat ulang dokumen.'],
        ['Hard navigation', 'Pemuatan langsung URL oleh browser (refresh, tempel tautan ke tab baru).'],
        ['Nested layout', 'Layout yang bersarang di bawah layout lain sehingga warisan tampilan berlapis.'],
        ['Segment', 'Satu bagian URL hasil satu folder; dipisahkan garis miring dalam alamat.'],
        ['Parallel rendering', 'Pemuatan beberapa bagian halaman bersamaan, bukan menunggu satu per satu.']
      ]
    }
  ],
  recap: [
    'Route group (folder) mengelompokkan rute dan layout tanpa pernah muncul di URL — alat memisahkan area publik, auth, dan dashboard.',
    'Parallel routes @slot dirender bersamaan dalam satu URL; nama prop di layout harus persis sama dengan nama folder slot.',
    'default.tsx menjadi isi cadangan slot saat navigasi menuju rute tanpa pasangan; tanpanya tampilan bisa kosong atau galat.',
    'Intercepting routes (..) memungkinkan halaman lain dirender sebagai modal sementara URL tetap jujur dan bisa dibagikan.',
    'Admin Dashboard adalah ujian akhir tahap Routing: group, nested layout, dynamic route, loading, error, dan not-found dalam satu proyek.'
  ]
});
