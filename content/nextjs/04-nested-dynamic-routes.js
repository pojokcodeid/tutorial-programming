/* ============================================================
<<<<<<< HEAD
<<<<<<< HEAD
   Pelajaran Next.js — 04: Nested Routes & Dynamic Routes
   (Roadmap Tahap 1.2–1.3 — bab Routing & Navigation)
=======
   Pelajaran Next.js — Bab 4: Nested Routes, Dynamic Routes, dan Search Params
>>>>>>> origin/main
=======
   Pelajaran Next.js — 04: Nested Routes & Dynamic Routes
   (Roadmap Tahap 1.2–1.3 — bab Routing & Navigation)
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'nested-dynamic-routes',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  title: 'Nested Routes & Dynamic Routes',
  chapter: 'Routing & Navigation',
  duration: '15 menit',
  intro: [
    'Bayangkan peta sebuah gedung perkantoran. Denahnya tetap: lantai demi lantai, ruangan demi ruangan — itu <b>nested routes</b>. Lalu perhatikan nomor ruangan 3A; hari ini dihuni tim desain, besok tim data — nomornya tidak berubah walau isinya berganti. Itu <b>dynamic routes</b>. Next.js menggabungkan keduanya: folder membuat denahnya, tanda kurung siku membuat nomornya, dan server mengisi isinya berdasarkan URL yang diminta.',
    'Di pelajaran ini kamu menata route bertingkat dengan shared layout yang diwarisi ke bawah, lalu memasang pola dinamis <code>[id]</code> dan <code>[slug]</code>, catch-all <code>[...slug]</code>, serta optional catch-all <code>[[...slug]]</code>. Kamu juga membaca <code>params</code> dan <code>searchParams</code> yang pada Next.js 15+ berupa <b>Promise</b> sehingga wajib di-<code>await</code>, dan mengarahkan halaman statis lewat <code>generateStaticParams</code>.',
    'Semua contoh memakai pola App Router versi 15/16 dan ditutup dengan simulator pencocokan URL: ketik sebuah alamat, lalu lihat pola mana yang menang, file mana yang dirender, dan params apa yang dihasilkan. Simulator itu alat paling cepat untuk memastikan kamu memahami urutan pencocokan route.'
  ],
  objectives: [
    'Menata nested routes dengan shared layout serta menjelaskan pewarisan dan persistensi layout antar segment',
    'Membuat dynamic segment <code>[id]</code>/<code>[slug]</code>, catch-all <code>[...slug]</code>, dan optional catch-all <code>[[...slug]]</code> beserta pola URL yang dihasilkan',
    'Membaca <code>params</code> dan <code>searchParams</code> dengan benar pada Next.js 15+ karena keduanya berupa Promise yang harus di-await',
    'Memakai <code>generateStaticParams</code> untuk mengarahkan pembuatan halaman statis serta memilih pola URL dari tabel perbandingan'
<<<<<<< HEAD
=======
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
      html: '<h3>Nested routes: denah berjenjang dan layout bersama</h3><p>Route bertingkat lahir begitu kamu menumpuk folder. <code>app/products/reviews/page.tsx</code> menghasilkan dua segmen, dan setiap folder yang kamu lewati berhak menyumbang satu <code>layout.tsx</code> yang membungkus halaman di bawahnya. Inilah yang disebut <b>shared layout</b>: navbar katalog, filter kategori, dan judul bagian cukup ditulis sekali lalu dipakai semua halaman di cabang itu.</p><p>Sifat paling penting dari layout adalah <b>persistence</b>. Saat pengguna berpindah dari <code>/products</code> ke <code>/products/42</code>, layout <code>products</code> tidak dirender ulang — ia tetap terpasang dan hanya bagian <code>{children}</code>-nya yang diganti. Karena itu sidebar tidak kedip, posisi scroll tidak lompat, dan state lokal di layout (seperti isi kolom pencarian) tidak hilang.</p>'
    },
    {
      type: 'example',
      title: 'Shared layout untuk seluruh cabang /products',
      lang: 'tsx',
      output: false,
      code: `// app/products/layout.tsx — membungkus semua halaman di bawah /products
export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return (
    <section>
      <h1>Katalog Produk</h1>
      <nav>
        <a href="/products">Semua</a>
        <a href="/products/terbaru">Terbaru</a>
      </nav>
      {children}
    </section>
  );
}

// app/products/page.tsx → /products
export default function ProductsPage() {
  return <p>Daftar semua produk.</p>;
}

// app/products/terbaru/page.tsx → /products/terbaru
export default function TerbaruPage() {
  return <p>Produk yang baru masuk.</p>;
}`,
      explain: [
        'Kedua halaman menerima <code>ProductsLayout</code> sebagai pembungkus: judul dan navigasi ditulis sekali, tampil untuk keduanya.',
        'Saat pengguna berpindah antara <code>/products</code> dan <code>/products/terbaru</code>, layout tidak dibuat ulang — hanya <code>{children}</code> yang berganti, sehingga state dan scroll-nya bertahan.',
        'Folder <code>reviews</code> di bawah <code>products</code> otomatis ikut menerima layout yang sama, tanpa kamu menulis ulang atau mendaftarkan apa pun.',
        'Bila kamu memindahkan layout ini ke <code>app/layout.tsx</code>, pengaruhnya akan meluas ke seluruh aplikasi — pewarisan layout selalu dibaca dari folder di atasnya.'
<<<<<<< HEAD
=======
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
      html: '<h3>Empat pola segmen dinamis</h3><p>Kurung siku pada nama folder memberi tahu Next.js bahwa segmen itu bukan teks tetap melainkan <b>variabel</b>. Ada empat bentuk, masing-masing dengan aturan jumlah segmen yang boleh ditangkap:</p><table><thead><tr><th>Pola folder</th><th>Contoh URL</th><th>Nilai <code>params</code></th><th>Aturan</th></tr></thead><tbody><tr><td><code>[id]/page.tsx</code></td><td><code>/products/42</code></td><td><code>{ id: &quot;42&quot; }</code></td><td>Wajib tepat satu segmen</td></tr><tr><td><code>[slug]/page.tsx</code></td><td><code>/blog/halo-dunia</code></td><td><code>{ slug: &quot;halo-dunia&quot; }</code></td><td>Nama folder bebas — <code>[slug]</code> sama saja dengan <code>[id]</code></td></tr><tr><td><code>[...slug]/page.tsx</code></td><td><code>/docs/a/b</code></td><td><code>{ slug: [&quot;a&quot;, &quot;b&quot;] }</code></td><td>Catch-all: minimal satu segmen, hasilnya array</td></tr><tr><td><code>[[...slug]]/page.tsx</code></td><td><code>/guides</code> atau <code>/guides/a/b</code></td><td><code>undefined</code> atau <code>[&quot;a&quot;]</code></td><td>Optional catch-all: nol segmen pun diterima</td></tr></tbody></table><p>Dua segmen dinamis tidak boleh berdiri sejajar dalam satu folder — <code>app/blog/[slug]/</code> bersandingan dengan <code>app/blog/[category]/</code> membuat Next.js menolak karena keduanya punya tingkat spesifisitas yang sama.</p>'
    },
    {
      type: 'example',
      title: 'Membaca params dan searchParams (wajib await di Next 15+)',
      lang: 'tsx',
      output: false,
      code: `// app/products/[id]/page.tsx — satu file melayani banyak URL
type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ warna?: string }>;
};

export default async function ProductPage({ params, searchParams }: Props) {
  // Next.js 15+: params dan searchParams adalah Promise
  const { id } = await params;
  const { warna } = await searchParams;

  const res = await fetch('https://api.example.com/products/' + id, {
    cache: 'no-store'
  });
  const produk = await res.json();

  return (
    <article>
      <h1>{produk.nama}</h1>
      <p>Kode produk: {id}</p>
      {warna ? <p>Warna pilihanmu: {warna}</p> : <p>Pilih warna lewat query string.</p>}
    </article>
  );
}

// /products/42              → id = "42"
// /products/42?warna=merah  → id = "42", warna = "merah"`,
      explain: [
        'Folder <code>[id]</code> menangkap tepat satu potongan URL; nama folder bebas, yang penting kamu memakai kunci yang sama saat membaca <code>params</code>.',
        'Di Next.js 15 dan 16, <code>params</code> serta <code>searchParams</code> adalah <b>Promise</b> — membaca tanpa <code>await</code> menghasilkan Promise kosong atau error, bukan nilai string.',
        'Query string <code>?warna=merah</code> muncul sebagai <code>searchParams.warna</code>; membacanya membuat route menjadi dinamis sehingga tidak bisa dibuat statis penuh saat build.',
        'Fetch dengan <code>cache: &apos;no-store&apos;</code> meminta data terbaru tiap request — pilihan yang berbeda dari halaman katalog yang boleh di-cache, dibahas di pelajaran Caching.'
      ]
    },
    {
      type: 'example',
      title: 'Catch-all dan optional catch-all',
      lang: 'tsx',
      output: false,
      code: `// app/docs/[...slug]/page.tsx — menangkap satu sampai banyak segmen
type Props = { params: Promise<{ slug: string[] }> };

export default async function DocsPage({ params }: Props) {
  const { slug } = await params;
  return (
    <article>
      <p>Bagian dokumentasi: {slug.join(' / ')}</p>
    </article>
  );
}

// /docs/getting-started         → slug = ["getting-started"]
// /docs/getting-started/install  → slug = ["getting-started", "install"]
// /docs                         → 404, catch-all menolak URL tanpa segmen

// app/guides/[[...slug]]/page.tsx — optional catch-all
type PropsG = { params: Promise<{ slug?: string[] }> };

export default async function GuidesPage({ params }: PropsG) {
  const { slug } = await params;
  if (!slug) return <h2>Panduan umum</h2>;
  return <h2>Panduan: {slug.join(' / ')}</h2>;
}

// /guides         → slug = undefined (tetap cocok)
// /guides/routing → slug = ["routing"]`,
      explain: [
        'Catch-all selalu berupa <b>array</b>, jadi gunakan <code>join</code> atau iterasi untuk menampilkannya — bukan string tunggal seperti pada <code>[id]</code>.',
        'Perbedaan kunci <code>[...slug]</code> dan <code>[[...slug]]</code> hanya satu: yang pertama menolak URL tanpa anak (menghasilkan 404), yang kedua tetap menerimanya dengan nilai kosong.',
        'Karena <code>[[...slug]]</code> bisa menangkap nol segmen, folder itu juga melayani URL dasarnya — <code>guides</code> dan <code>guides/routing</code> berbagi satu file yang sama.',
        'Keduanya wajib berada di paling akhir pola; menaruhnya di tengah membuat sisa URL tidak terbaca dan kehilangan makna.'
      ]
    },
    {
      type: 'example',
      title: 'generateStaticParams: pilih mana yang dibuat saat build',
      lang: 'tsx',
      output: false,
      code: `// app/products/[id]/page.tsx — kombinasikan dengan halaman dinamis
export async function generateStaticParams() {
  const daftar = ['laptop-01', 'keyboard-02', 'mouse-03'];
  return daftar.map(function (kode) {
    return { id: kode };
  });
}

// Saat npm run build, Next.js membuat tiga halaman statis:
//   /products/laptop-01
//   /products/keyboard-02
//   /products/mouse-03

// Nilai di luar daftar tetap dilayani (dynamicParams bawaan true).
// Untuk menolaknya, tambahkan satu ekspor:
// export const dynamicParams = false;

// Judul per halaman memakai params yang sama:
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: 'Produk ' + id };
}`,
      explain: [
        '<code>generateStaticParams</code> memberi tahu Next daftar kombinasi <code>params</code> yang harus dibuat sebagai halaman statis pada saat build, bukan saat diminta.',
        'Kembalian berupa array objek; setiap objek harus memakai kunci yang sama dengan nama folder dinamismu, di sini <code>id</code>.',
        'Dengan <code>dynamicParams</code> bawaan <code>true</code>, URL di luar daftar tetap dirender sesuai permintaan; menyetelnya <code>false</code> membuat URL lain langsung 404.',
        '<code>generateMetadata</code> menerima <code>params</code> yang sama sehingga judul halaman bisa dibuat per item tanpa fetch data dua kali.'
<<<<<<< HEAD
=======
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
      html: '<h3>params adalah Promise: catatan versi yang tidak boleh dilewat</h3><p>Ini titik tempat pengalaman lama sering menyesatkan. Pada Next.js 14, <code>params</code> dan <code>searchParams</code> adalah objek biasa sehingga langsung dibaca. Sejak Next.js 15 keduanya menjadi <b>Promise</b> supaya server bisa menyiapkan data lebih dulu sebelum komponen membacanya — dan perubahan ini bertahan di versi 16.</p><table><thead><tr><th>Hal</th><th>Next.js 14</th><th>Next.js 15 &amp; 16</th></tr></thead><tbody><tr><td><code>params</code></td><td>Objek, dibaca langsung</td><td><b>Promise</b>, wajib <code>await</code></td></tr><tr><td><code>searchParams</code></td><td>Objek, dibaca langsung</td><td><b>Promise</b>, wajib <code>await</code></td></tr><tr><td><code>generateStaticParams</code></td><td>Mengembalikan array objek</td><td>Sama</td></tr><tr><td>Gejala salah baca</td><td>Nilai tampil benar</td><td>Nilai kosong, <code>[object Promise]</code>, atau error runtime</td></tr></tbody></table><p>Satu aturan pendamping: <b>membaca <code>searchParams</code> menjadikan route dinamis</b>. Kalau halaman itu seharusnya dibuat statis, jangan sentuh <code>searchParams</code> — misalnya dengan menempatkan filter pada komponen client saja.</p>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 390" width="760" role="img" aria-label="Pencocokan URL produk 42 reviews ke pola route: kandidat statis dan dynamic pertama ditolak lalu kandidat ketiga cocok menghasilkan params id 42 yang dibaca lewat await, di samping ilustrasi catch-all dan optional catch-all">
        <text x="380" y="30" class="u-title">Mencocokkan URL ke pola route: statis dulu, baru dinamis, lalu catch-all</text>
        <rect x="220" y="54" width="320" height="46" rx="8" class="u-hd"/>
        <text x="380" y="82" class="u-title">URL: /products/42/reviews</text>
        <line x1="380" y1="106" x2="380" y2="130" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="136" width="210" height="76" rx="8" class="u-box"/>
        <text x="135" y="162" class="u-title">Kandidat 1</text>
        <text x="135" y="186" class="u-lbl" text-anchor="middle">/products — kurang segmen</text>
        <text x="135" y="206" class="u-lbl" text-anchor="middle">tidak cocok</text>
        <rect x="275" y="136" width="210" height="76" rx="8" class="u-box"/>
        <text x="380" y="162" class="u-title">Kandidat 2</text>
        <text x="380" y="186" class="u-lbl" text-anchor="middle">/products/[id] — sisa /reviews</text>
        <text x="380" y="206" class="u-lbl" text-anchor="middle">tidak cocok</text>
        <rect x="520" y="136" width="210" height="76" rx="8" class="u-hl"/>
        <text x="625" y="162" class="u-title">Kandidat 3</text>
        <text x="625" y="186" class="u-lbl" text-anchor="middle">/products/[id]/reviews</text>
        <text x="625" y="206" class="u-lbl" text-anchor="middle">pemenang: cocok</text>
        <line x1="625" y1="218" x2="625" y2="242" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="470" y="248" width="260" height="94" rx="8" class="u-box"/>
        <text x="600" y="276" class="u-title">params (Promise)</text>
        <text x="600" y="302" class="u-lbl" text-anchor="middle">{ id: "42" }</text>
        <text x="600" y="328" class="u-lbl" text-anchor="middle">const { id } = await params</text>
        <rect x="30" y="248" width="300" height="94" rx="8" class="u-box"/>
        <text x="180" y="276" class="u-title">Catch-all di ujung pola</text>
        <text x="180" y="302" class="u-lbl" text-anchor="middle">/docs/[...slug] → /docs/a/b → ["a", "b"]</text>
        <text x="180" y="328" class="u-lbl" text-anchor="middle">/guides/[[...slug]] → /guides juga cocok</text>
        <text x="380" y="374" class="u-lbl" text-anchor="middle">polanya diuji berurutan; params baru terbaca setelah pemenangnya diketahui</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 4.1</b> — Next.js menguji pola route satu per satu sampai ada yang cocok, lalu menyerahkan params sebagai Promise yang wajib di-await</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi: URL mana yang menang dan params apa yang dihasilkan',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .presets { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 5px 11px; font-size: 12px; font-weight: 600; cursor: pointer; color: #334155; }
  .chip:hover { border-color: #2563eb; }
  .bar { display: flex; gap: 6px; margin-bottom: 10px; }
  .bar input { flex: 1; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; font-family: ui-monospace, monospace; }
  .bar button { padding: 7px 13px; border: 0; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 700; font-size: 12.5px; cursor: pointer; }
  .bar button:hover { background: #1d4ed8; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 210px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin-bottom: 6px; }
  .row { border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 8px; margin-bottom: 5px; }
  .row.on { border-color: #2563eb; background: #eef2ff; }
  .pat { font-family: ui-monospace, monospace; font-size: 12.5px; font-weight: 700; color: #0f172a; }
  .row.on .pat { color: #1d4ed8; }
  .meta { font-size: 11.5px; color: #64748b; margin-top: 2px; }
  .badge { display: inline-block; color: #fff; font-size: 11.5px; font-weight: 700; border-radius: 9999px; padding: 3px 10px; margin-bottom: 8px; }
  .badge.ok { background: #16a34a; }
  .badge.bad { background: #dc2626; }
  .kv { font-family: ui-monospace, monospace; font-size: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 9px; margin-bottom: 5px; word-break: break-word; }
  .note { margin-top: 10px; font-size: 12px; color: #334155; background: #eef2ff; border-left: 3px solid #2563eb; padding: 8px 10px; border-radius: 0 6px 6px 0; }
  .note b { color: #1d4ed8; }
</style>
</head>
<body>
<h3>Pencocokan URL → route App Router</h3>
<div class="presets" id="presets"></div>
<div class="bar">
  <input type="text" id="url" value="/products/42">
  <button id="go">Cocokkan</button>
</div>
<div class="grid">
  <div class="card">
    <div class="lbl">Route terdaftar (diurutkan prioritas)</div>
    <div id="list"></div>
  </div>
  <div class="card">
    <div class="lbl">Hasil</div>
    <div id="out"></div>
  </div>
</div>
<div class="note" id="note">—</div>
<script>
  var ROUTES = [
    { pat: '/', file: 'app/page.tsx', kind: 'static' },
    { pat: '/products', file: 'app/products/page.tsx', kind: 'static' },
    { pat: '/dashboard/settings', file: 'app/dashboard/settings/page.tsx', kind: 'static' },
    { pat: '/products/[id]', file: 'app/products/[id]/page.tsx', kind: 'dynamic' },
    { pat: '/products/[id]/reviews', file: 'app/products/[id]/reviews/page.tsx', kind: 'dynamic' },
    { pat: '/guides/[[...slug]]', file: 'app/guides/[[...slug]]/page.tsx', kind: 'optional catch-all' },
    { pat: '/docs/[...slug]', file: 'app/docs/[...slug]/page.tsx', kind: 'catch-all' }
  ];

  var PRESETS = ['/', '/products', '/products/42', '/products/42/reviews', '/dashboard/settings',
                 '/guides', '/guides/routing', '/docs/getting-started/install', '/docs', '/tidak-ada'];

  function clean(seg) {
    var out = '';
    for (var k = 0; k < seg.length; k++) {
      var c = seg.charAt(k);
      if (c !== '[' && c !== ']') out = out + c;
    }
    return out;
  }

  function parseSeg(seg) {
    var name = clean(seg);
    var optional = seg.indexOf('[[') === 0;
    var rest = name.indexOf('...') === 0;
    if (rest) name = name.slice(3);
    return { name: name, rest: rest, optional: optional };
  }

  function split(url) {
    return url.split('/').filter(function (s) { return s.length > 0; });
  }

  function matchRoute(pat, url) {
    var ps = split(pat);
    var us = split(url);
    var params = {};
    var i = 0, j = 0;
    while (i < ps.length && j < us.length) {
      var info = parseSeg(ps[i]);
      if (info.rest) { params[info.name] = us.slice(j); return { ok: true, params: params }; }
      if (ps[i].charAt(0) === '[') { params[info.name] = us[j]; i++; j++; continue; }
      if (ps[i] !== us[j]) return { ok: false };
      i++; j++;
    }
    if (j < us.length) return { ok: false };
    while (i < ps.length) {
      var sisa = parseSeg(ps[i]);
      if (sisa.rest && sisa.optional) { params[sisa.name] = undefined; i++; continue; }
      return { ok: false };
    }
    return { ok: true, params: params };
  }

  function fmtParams(params) {
    var keys = Object.keys(params);
    if (keys.length === 0) return '{ }';
    var parts = [];
    keys.forEach(function (k) {
      var v = params[k];
      if (v === undefined) parts.push(k + ': undefined');
      else if (Array.isArray(v)) parts.push(k + ': [' + v.map(function (x) { return "'" + x + "'"; }).join(', ') + ']');
      else parts.push(k + ': "' + v + '"');
    });
    return '{ ' + parts.join(', ') + ' }';
  }

  var list = document.getElementById('list');
  var out = document.getElementById('out');
  var note = document.getElementById('note');
  var urlInput = document.getElementById('url');

  function renderList(matched) {
    list.innerHTML = '';
    ROUTES.forEach(function (r, i) {
      var row = document.createElement('div');
      row.className = 'row' + (i === matched ? ' on' : '');
      var a = document.createElement('div');
      a.className = 'pat';
      a.textContent = r.pat;
      var b = document.createElement('div');
      b.className = 'meta';
      b.textContent = r.kind + '  →  ' + r.file;
      row.appendChild(a);
      row.appendChild(b);
      list.appendChild(row);
    });
  }

  function baris(label, isi) {
    var d = document.createElement('div');
    d.className = 'kv';
    d.textContent = label + ' : ' + isi;
    out.appendChild(d);
  }

  function test() {
    var url = urlInput.value.trim() || '/';
    if (url.charAt(0) !== '/') url = '/' + url;
    urlInput.value = url;

    var matched = -1, hasil = null;
    for (var r = 0; r < ROUTES.length; r++) {
      var m = matchRoute(ROUTES[r].pat, url);
      if (m.ok) { matched = r; hasil = m; break; }
    }
    renderList(matched);
    out.innerHTML = '';

    var badge = document.createElement('span');
    badge.className = 'badge ' + (matched >= 0 ? 'ok' : 'bad');
    badge.textContent = matched >= 0 ? '200 OK' : '404 Not Found';
    out.appendChild(badge);

    if (matched >= 0) {
      var kind = ROUTES[matched].kind;
      baris('file', ROUTES[matched].file);
      baris('pola', ROUTES[matched].pat + '  (' + kind + ')');
      baris('params', fmtParams(hasil.params));
      if (kind === 'static') {
        note.textContent = 'Route statis menang tanpa params; Next.js menguji pola paling spesifik lebih dulu.';
      } else if (kind === 'dynamic') {
        note.textContent = 'Segmen dinamis menangkap satu potongan URL sebagai string — baca lewat await params pada Next.js 15+.';
      } else if (kind === 'catch-all') {
        note.textContent = 'Catch-all menangkap sisa URL sebagai array; minimal satu segmen, kalau kosong route ini menghasilkan 404.';
      } else {
        note.textContent = 'Optional catch-all menerima URL tanpa anak juga — nilainya undefined sehingga halaman bisa menampilkan tampilan dasar.';
      }
    } else {
      baris('file', 'app/not-found.tsx');
      if (url === '/docs') {
        note.textContent = 'Catch-all [...slug] menolak /docs karena tidak ada segmen yang bisa ditangkap; bandingkan dengan /guides yang memakai [[...slug]].';
      } else {
        note.textContent = 'Tidak ada pola yang cocok, jadi Next.js merender app/not-found.tsx.';
      }
    }
  }

  var presets = document.getElementById('presets');
  PRESETS.forEach(function (u) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.textContent = u;
    b.addEventListener('click', function () {
      urlInput.value = u;
      test();
    });
    presets.appendChild(b);
  });

  function dariInput() {
    var u = urlInput.value.trim() || '/';
    if (u.charAt(0) !== '/') u = '/' + u;
    urlInput.value = u;
    test();
  }

  document.getElementById('go').addEventListener('click', dariInput);
  urlInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') dariInput();
  });

  test();
</script>
</body>
</html>`,
      hint: 'Klik URL contoh (atau ketik sendiri) lalu tekan Enter — perhatikan baris mana yang menyala, file mana yang menang, dan bagaimana params berubah dari string menjadi array pada catch-all.'
    },
    {
      type: 'tip',
      title: 'Strategi: kuasai urutan pencocokan sebelum menghafal pola',
      text: '<p>Uji satu per satu dengan simulator di atas: mulai dari <code>/products</code>, lalu <code>/products/42</code>, lalu <code>/products/42/reviews</code>. Perhatikan bahwa route statis selalu dimenangkan lebih dulu walau ada pola dinamis yang secara kebetulan bisa menangkapnya. Setelah yakin, jalankan <code>npm run build</code> dan baca tabel <b>Route (app)</b> di terminal — di situ tercetak seluruh URL beserta parameter statisnya, termasuk URL yang dihasilkan <code>generateStaticParams</code>. Gunakan daftar itu sebagai kebenaran tertinggi saat kamu ragu.</p>'
    },
    {
      type: 'warn',
      title: 'Jebakan dynamic route yang paling sering terjadi',
      text: '<ul><li><b>Membaca <code>params</code> tanpa <code>await</code></b> di Next.js 15/16 — yang kamu dapat adalah Promise, bukan string; gejalanya nilai kosong atau error runtime. Tulis <code>const { id } = await params;</code> sejak awal.</li><li><b>Dua segmen dinamis sejajar</b> — <code>app/blog/[slug]/</code> dan <code>app/blog/[category]/</code> dalam satu folder membuat build berhenti karena tingkat spesifisitasnya sama. Gabungkan namanya atau pindahkan salah satunya ke folder lain.</li><li><b>Catch-all ditaruh di tengah pola</b> — <code>[...slug]</code> paling bermakna sebagai segmen terakhir; selain itu sisa URL tidak lagi terbaca dan mudah bentrok dengan route lain.</li><li><b>Mengandalkan <code>generateStaticParams</code> tanpa <code>dynamicParams</code> yang dipahami</b> — daftar itu bukan daftar izin. Nilai di luar tetap dilayani selama <code>dynamicParams</code> masih <code>true</code>, dan hanya dengan <code>false</code> nilai lain menjadi 404.</li><li><b>Membaca <code>searchParams</code> di halaman yang seharusnya statis</b> — satu pembacaan saja membuat route menjadi dinamis dan kehilangan keuntungan prapembuatan saat build.</li></ul>'
<<<<<<< HEAD
=======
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
        ['Nested route', 'Route yang dibangun dari folder berjenjang; tiap folder yang dilewati menambah satu segmen URL.'],
        ['Shared layout', '<code>layout.tsx</code> yang membungkus banyak halaman dan tetap terpasang saat pengguna pindah halaman dalam segmentnya.'],
        ['Dynamic segment', 'Folder berformat <code>[nama]</code> yang menangkap tepat satu potongan URL sebagai string.'],
        ['Catch-all', 'Folder berformat <code>[...nama]</code> yang menangkap satu sampai banyak segmen URL sebagai array.'],
        ['Optional catch-all', 'Folder berformat <code>[[...nama]]</code> yang juga menangani nol segmen sehingga URL dasar tetap cocok.'],
        ['params', 'Objek berisi nilai segmen dinamis; pada Next.js 15+ berupa Promise sehingga wajib di-await.'],
        ['searchParams', 'Objek query string seperti <code>?warna=merah</code>; juga Promise di Next.js 15+ dan membacanya membuat route menjadi dinamis.'],
        ['generateStaticParams', 'Fungsi yang memberi Next daftar kombinasi params untuk dibuat menjadi halaman statis saat build.'],
        ['dynamicParams', 'Penanda apakah URL di luar daftar generateStaticParams tetap dirender (true) atau langsung 404 (false).']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun cabang <code>app/products/</code> dengan <code>layout.tsx</code>, <code>page.tsx</code>, dan <code>[id]/page.tsx</code>; buktikan bahwa navigasi antara keduanya tidak merender ulang layout dengan menambahkan hitungan render sederhana.</li><li>Tambahkan halaman <code>app/docs/[...slug]/page.tsx</code>, lalu uji tiga URL: <code>/docs/a</code>, <code>/docs/a/b/c</code>, dan <code>/docs</code> — catat hasil dan alasan masing-masing.</li><li>Bandingkan <code>[...slug]</code> dengan <code>[[...slug]]</code> pada folder terpisah, lalu jelaskan dengan kalimatmu sendiri kenapa <code>/guides</code> bisa sementara <code>/docs</code> tidak.</li><li>Gunakan <code>generateStaticParams</code> untuk lima item, jalankan <code>npm run build</code>, dan pastikan kelima URL tercetak sebagai halaman statis; lalu uji URL keenam dengan <code>dynamicParams</code> tetap bawaan dan setelah di-set <code>false</code>.</li><li><b>Checkpoint:</b> kamu bisa menata route bertingkat dengan layout bersama, memilih pola <code>[id]</code>, <code>[...slug]</code>, atau <code>[[...slug]]</code> sesuai kebutuhan, membaca <code>params</code> dan <code>searchParams</code> dengan <code>await</code>, serta menjelaskan kapan sebuah route dibuat statis lewat <code>generateStaticParams</code>.</li></ol>'
    }
  ],
  recap: [
    '<b>Nested routes</b> lahir dari folder berjenjang; <code>layout.tsx</code> bersama membungkus cabang itu dan <b>persisten</b> — hanya <code>{children}</code> yang berganti saat pindah halaman.',
    'Empat pola dinamis: <b><code>[id]</code></b> satu segmen sebagai string, <b><code>[...slug]</code></b> minimal satu segmen sebagai array, dan <b><code>[[...slug]]</code></b> yang juga menerima nol segmen.',
    'Pada Next.js 15/16, <code>params</code> dan <code>searchParams</code> adalah <b>Promise</b> sehingga wajib di-<code>await</code>; membaca <code>searchParams</code> sekaligus menjadikan route dinamis.',
    '<code>generateStaticParams</code> menentukan kombinasi mana yang dibuat statis saat build, dan <code>dynamicParams</code> mengatur apakah nilai di luar daftar tetap dilayani.'
<<<<<<< HEAD
=======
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
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  ]
});
