/* ============================================================
   Pelajaran Next.js — Bab 4: Nested Routes, Dynamic Routes, dan Search Params
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'nested-dynamic-routes',
  title: 'Nested Routes, Dynamic Routes, dan Search Params',
  chapter: 'Routing',
  duration: '16 menit',
  intro: [
    'Bayangkan sebuah gedung bertingkat: lantai satu adalah beranda, lantai dua adalah katalog produk, dan setiap ruangan bernomor — 201, 202, 203 — adalah halaman detail. <b>Nested routing</b> adalah struktur gedungnya, <b>dynamic segment</b> adalah nomor ruangannya, dan <b>search params</b> adalah catatan tambahan yang ditulis pengguna di pintu: "ruangan 202, hanya yang bebas". App Router menangani ketiganya lewat nama folder, bukan konfigurasi.',
    'Banyak pengembang tersandung di sini karena dua hal. Pertama, di Next.js 15 <code>params</code> dan <code>searchParams</code> berubah menjadi <b>Promise</b> — kode lama yang membacanya langsung seperti objek kini melempar galat atau menghasilkan <code>undefined</code>. Kedua, pola URL yang salah pilih: memakai <code>products/[id]</code> padahal yang dibutuhkan slug yang manusiawi, atau membuat segmen catch-all tanpa sadar menelan seluruh subtree URL.',
    'Di pelajaran ini kamu akan membaca peta folder menjadi URL bersarang, menulis halaman dinamis yang benar pada Next.js 15+, memilih antara segmen tunggal, catch-all, dan optional catch-all, membaca query string dengan <code>searchParams</code>, serta mengenali kapan sebuah rute berubah dari statis menjadi dinamis karena membaca parameter.'
  ],
  objectives: [
    'Membaca struktur folder bersarang menjadi URL dan hierarki layout',
    'Menulis dynamic segment [id] dan [slug] beserta pembacaan params yang di-await',
    'Memilih antara [...slug] dan [[...slug]] sesuai kebutuhan URL',
    'Membaca query string lewat searchParams pada Next.js 15+',
    'Menjelaskan kapan sebuah rute menjadi dinamis dan cara memperbaikinya'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Nested routing: alamat berlapis</h3><p>Folder bersarang menghasilkan URL bersarang, dan setiap lapisan bisa membawa layout sendiri. Aturan bacanya sederhana: gabungkan nama folder dari <code>app/</code> ke bawah, buang <code>app/</code>, lalu sisipkan nilai untuk folder berkonstanta kurung siku. Tabel ini adalah kamus cepat membaca struktur apa pun:</p><table class="vocab"><tr><th>Berkas</th><th>URL yang dihasilkan</th><th>Jenis</th></tr><tr><td><code>app/page.tsx</code></td><td><code>/</code></td><td>Statis</td></tr><tr><td><code>app/dashboard/page.tsx</code></td><td><code>/dashboard</code></td><td>Nested statis</td></tr><tr><td><code>app/dashboard/settings/page.tsx</code></td><td><code>/dashboard/settings</code></td><td>Nested dua tingkat</td></tr><tr><td><code>app/products/[id]/page.tsx</code></td><td><code>/products/1001</code>, <code>/products/1002</code></td><td>Dynamic satu segmen</td></tr><tr><td><code>app/blog/[slug]/page.tsx</code></td><td><code>/blog/cara-belajar</code></td><td>Dynamic (slug)</td></tr><tr><td><code>app/docs/[...slug]/page.tsx</code></td><td><code>/docs/a/b/c</code> — minimal satu segmen</td><td>Catch-all</td></tr><tr><td><code>app/docs/[[...slug]]/page.tsx</code></td><td><code>/docs</code>, <code>/docs/a</code>, <code>/docs/a/b</code></td><td>Optional catch-all</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Satu struktur, banyak URL',
      lang: 'text',
      output: false,
      code: `app/
├── page.tsx                        -> /
├── dashboard/
│   ├── layout.tsx                  -> sidebar dashboard (membungkus semua di bawahnya)
│   ├── page.tsx                    -> /dashboard
│   ├── profile/
│   │   └── page.tsx                -> /dashboard/profile
│   └── settings/
│       ├── page.tsx                -> /dashboard/settings
│       └── security/
│           └── page.tsx            -> /dashboard/settings/security
├── products/
│   ├── page.tsx                    -> /products  (bisa membaca ?category=)
│   └── [id]/
│       └── page.tsx                -> /products/42
└── docs/
    └── [...slug]/
        └── page.tsx                -> /docs/getting-started/installation

Yang berubah saat pindah dari /dashboard ke /dashboard/profile:
  layout dashboard TIDAK di-remount, hanya children yang berganti.
  layout root juga tetap terpasang — dua-duanya persist.`,
      explain: [
        'Semua rute di bawah <code>dashboard/</code> otomatis mendapat sidebar dari <code>dashboard/layout.tsx</code> tanpa diulang di tiap halaman.',
        'Panjang URL tidak menentukan kedalaman layout: <code>/dashboard/settings/security</code> masih tiga segmen folder dan tetap dibungkus dua layout sekaligus.',
        'Karena <code>products/[id]/page.tsx</code> hanya menangkap satu segmen, <code>/products/42/reviews</code> tidak akan cocok kecuali kamu menambah segmen atau catch-all lagi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Dynamic segments: [id], [slug], dan params</h3><p>Folder bersiku siku <code>[id]</code> mendefinisikan <b>dynamic segment</b>: folder itu mewakili nilai apa pun pada posisi tersebut. Nilainya dibaca dari prop <code>params</code> halaman. Pada <b>Next.js 15+, <code>params</code> adalah Promise</b> — komponen page menerimanya sebagai objek promise yang harus <code>await</code> sebelum dipakai. Perubahan ini menyelaraskan App Router dengan arah React yang mendukung komponen async sepenuhnya.</p><p>Nama folder bebas (<code>[id]</code>, <code>[slug]</code>, <code>[kode]</code>) — yang menentukan adalah kurung siku, bukan isinya. Yang tidak boleh adalah mencampur: <code>[id]-[slug]</code> bukan sintaks yang didukung sebagai dua param dalam satu segmen.</p>'
    },
    {
      type: 'example',
      title: 'Membaca params dengan benar di Next.js 15',
      lang: 'tsx',
      output: false,
      code: `// app/products/[id]/page.tsx
import { notFound } from 'next/navigation'

type Props = {
  params: Promise<{ id: string }>
}

// Page boleh async karena ia Server Component
export default async function ProductPage({ params }: Props) {
  // Next.js 15: params adalah Promise, wajib await
  const { id } = await params

  const product = await getProduct(id)

  // ID tidak dikenal -> tampilkan not-found.tsx, bukan error 500
  if (!product) notFound()

  return (
    <article>
      <h1>{product.name}</h1>
      <p>Kode produk: {id}</p>
    </article>
  )
}

// Opsional: biarkan rute statis untuk ID yang mungkin
export async function generateStaticParams() {
  return [{ id: '1001' }, { id: '1002' }, { id: '1003' }]
}`,
      explain: [
        'Tanpa <code>await</code>, variabel <code>id</code> adalah objek Promise — dipakai sebagai string ia menjadi <code>[object Object]</code> atau membuat galat tipe yang membingungkan.',
        '<code>notFound()</code> mengalihkan ke <code>not-found.tsx</code> terdekat; ini pola yang lebih bersih daripada melempar error untuk kasus "data tidak ada".',
        '<code>generateStaticParams</code> memberi tahu build rute mana yang boleh di-render lebih dulu; tanpanya rute tetap jalan sebagai dynamic rendering.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Catch-all dan optional catch-all</h3><p>Kadang satu halaman harus melayani banyak kedalaman URL — dokumentasi, panel admin dengan menu berlapis, atau blog yang punya kategori berjenjang. Di sinilah catch-all berperan:</p><ul><li><b><code>[...slug]</code></b> — menangkap <b>satu segmen atau lebih</b>. <code>/docs/a</code> cocok, <code>/docs</code> (tanpa segmen setelahnya) <b>tidak</b> cocok dan menghasilkan 404.</li><li><b><code>[[...slug]]</code></b> — menangkap <b>nol segmen atau lebih</b>. <code>/docs</code>, <code>/docs/a</code>, dan <code>/docs/a/b</code> semuanya cocok, sehingga satu halaman bisa melayani juga URL tanpa anak.</li></ul><p>Nilainya datang sebagai array: <code>slug = ['getting-started', 'installation']</code>, sedangkan pada optional catch-all saat URL berhenti di induknya, nilai bisa berupa <code>undefined</code> — jadi selalu tangani kedua kondisi itu.</p>'
    },
    {
      type: 'example',
      title: 'Catch-all untuk dokumentasi dan query string untuk filter',
      lang: 'tsx',
      output: false,
      code: `// app/docs/[...slug]/page.tsx — melayani /docs/a, /docs/a/b, /docs/a/b/c
type Props = {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function DocsPage({ params, searchParams }: Props) {
  const { slug } = await params
  const query = await searchParams

  // breadcrumb dari array segmen
  const judul = slug.join(' / ')

  // query string: /docs/a?highlight=useParams -> { highlight: 'useParams' }
  const highlight = query.highlight

  return (
    <div>
      <p>Anda berada di: {judul}</p>
      {highlight && <mark>Kata kunci: {highlight}</mark>}
    </div>
  )
}

// Alternatif: app/docs/[[...slug]]/page.tsx juga melayani /docs itu sendiri
// tetapi harus siap menangani slug yang undefined.`,
      explain: [
        'Pembeda kunci: <code>[...slug]</code> menolak <code>/docs</code>, <code>[[...slug]]</code> menerimanya — pilih berdasarkan apakah URL induk harus hidup, bukan berdasarkan selera penamaan.',
        '<code>searchParams</code> juga Promise; nilainya objek, dengan nilai ganda datang sebagai array dan parameter yang absen sebagai <code>undefined</code>.',
        'Membaca <code>searchParams</code> atau <code>params</code> dengan data dinamis membuat rute menjadi dynamic per-request; untuk halaman yang ingin tetap statis, hindari ketergantungan pada query yang berubah-ubah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Query string: pelengkap, bukan pengganti segmen</h3><p><b>Segment</b> menjawab <i>apa</i> yang dilihat (produk mana, artikel mana); <b>query string</b> menjawab <i>bagaimana</i> ia ditampilkan (urutan, halaman, pencarian, filter). Aturan praktis: data yang menentukan identitas isi masuk ke segmen, data tampilan dan penyaringan masuk ke query. <code>/products?category=sepatu&amp;sort=baru</code> sehat; <code>/products/sepatu/baru</code> menyulitkan karena mengubah filter menjadi identitas.</p><p>Keuntungan query: bisa dibagikan, bisa di-bookmark, dan bisa dibaca ulang setelah refresh. Karena itu jangan simpan filter hanya di state komponen — kalau pengguna menyalin URL dan membukanya di tab baru, filternya harus ikut.</p>'
    },
    {
      type: 'warn',
      title: 'Jebakan params/searchParams di Next.js 15',
      text: 'Kode dari Next.js 14 ke bawah seperti <code>const { id } = params</code> tidak lagi bekerja: <code>params</code> adalah Promise, jadi wajib <code>await params</code> (atau <code>React.use(params)</code> di Client Component). Gejalanya aneh — ID berubah jadi string kosong, <code>undefined</code>, atau error tipe TypeScript. Untuk komponen non-async, baca params dengan hook <code>useParams()</code> dari <code>next/navigation</code>, bukan dengan menyentuh props secara langsung.'
    },
    {
      type: 'tip',
      title: 'Validasi params, jangan percaya mentah',
      text: 'Nilai segmen datang dari URL dan bisa berisi apa pun. Untuk ID numerik, cek formatnya lalu panggil <code>notFound()</code> bila tidak valid — ini mencegah query database percuma dan tampilan 500 yang membocorkan detail internal. Untuk catch-all, simpan juga batas kedalaman agar rute aneh tidak membanjiri endpoint data.'
    },
    {
      type: 'vocab',
      items: [
        ['Nested routing', 'Struktur rute berlapis dari folder bersarang; setiap lapisan bisa membawa layout dan halaman sendiri.'],
        ['Route segment', 'Satu bagian URL hasil satu folder; nilai dinamis dibaca lewat props params pada page.'],
        ['Dynamic segment', 'Folder berkonstanta kurung siku seperti [id] yang mewakili nilai apa pun pada posisi itu.'],
        ['params', 'Objek berisi segmen dinamis URL; pada Next.js 15 berupa Promise yang harus di-await.'],
        ['searchParams', 'Query string halaman sebagai objek Promise; nilai ganda berupa array, yang absen berupa undefined.'],
        ['Catch-all', 'Segmen [...slug] yang menangkap satu atau lebih sisa path, tetapi tidak menangkap nol segmen.'],
        ['Optional catch-all', 'Segmen [[...slug]] yang juga menangkap nol segmen sehingga URL induk ikut cocok.'],
        ['Slug', 'Potongan URL yang manusiawi, misalnya cara-belajar, biasanya menggantikan ID mentah.'],
        ['generateStaticParams', 'Fungsi yang memberi tahu build nilai-segmen mana yang boleh dirender statis lebih dulu.'],
        ['notFound()', 'Fungsi dari next/navigation yang mengalihkan rendering ke not-found.tsx terdekat.'],
        ['Dynamic rendering', 'Mode rute yang dirender per permintaan karena membaca data runtime seperti params atau searchParams.'],
        ['Query string', 'Bagian URL setelah tanda tanya yang membawa filter dan opsi tampilan, bukan identitas isi.']
      ]
    }
  ],
  recap: [
    'Folder bersarang menghasilkan URL bersarang; setiap lapisan bisa membawa layout yang mewarisi seluruh turunannya.',
    'Dynamic segment ditulis [id] atau [slug]; nilainya dibaca dari params yang pada Next.js 15 adalah Promise dan wajib di-await.',
    'Catch-all [...slug] menolak URL tanpa anak, optional catch-all [[...slug]] menerimanya — pilih sesuai kebutuhan URL induk.',
    'searchParams membawa query string dan juga berupa Promise; gunakan untuk filter, bukan untuk identitas konten.',
    'Membaca parameter runtime membuat rute dinamis; validasi nilainya dan arahkan yang tidak dikenal ke notFound().'
  ]
});
