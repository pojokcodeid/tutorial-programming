/* ============================================================
   Pelajaran Next.js — 19: SEO: Metadata API, Sitemap & Structured Data
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'seo-metadata',
  title: 'SEO: Metadata API, Sitemap & Structured Data',
  chapter: 'Advanced',
  duration: '14 menit',
  intro: [
    'Bayangkan toko di pusat perbelanjaan. Papan nama di atas etalase menarik perhatian (title), etalase menentukan apakah orang berhenti melihat (Open Graph), direktori mal mengarahkan pengunjung ke tokomu (sitemap), dan pintu utama yang kamu tunjukkan adalah alamat resmi yang benar (canonical). <b>Mesin pencari dan media sosial tidak melihat tampilan halamanmu</b> — mereka hanya membaca isi <code>&lt;head&gt;</code>.',
    'Di Next.js, membaca <code>&lt;head&gt;</code> jadi pekerjaan server: cukup ekspor objek <code>metadata</code> untuk halaman yang isinya tetap, atau fungsi <code>generateMetadata</code> bila judul dan deskripsi harus diambil dari database. Next.js merender keduanya menjadi tag HTML sejak respons pertama, jadi crawler tidak perlu menjalankan satu baris JavaScript pun.',
    'Di pelajaran ini kamu akan memakai Metadata API (statis dan dinamis dengan <code>params</code> yang di-<code>await</code>), mengatur title template, description, Open Graph, Twitter cards, canonical, robots, viewport, dan ikon, lalu membuat <code>sitemap.ts</code>, <code>robots.ts</code>, serta structured data JSON-LD — semuanya kamu uji dengan simulasi crawler.'
  ],
  objectives: [
    'Menulis metadata statis dengan ekspor <code>metadata</code> serta mengatur title template dan <code>metadataBase</code> di root layout',
    'Membuat metadata dinamis dengan <code>generateMetadata</code> yang meng-<code>await</code> <code>params</code> pada Next.js 15+',
    'Melengkapi Open Graph, Twitter cards, canonical, robots, viewport, dan ikon untuk hasil pencarian serta pratinjau media sosial',
    'Membuat <code>sitemap.ts</code>, <code>robots.ts</code>, dan structured data JSON-LD lalu menguji dampaknya lewat simulasi crawler'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dua cara menulis metadata: statis dan dinamis</h3><p>Metadata API hanya punya dua pintu masuk, dan pilihannya bergantung pada satu pertanyaan: <b>apakah isi metadata butuh data per halaman?</b> Bila tidak, ekspor objek statis — paling cepat dan bisa dirender saat build. Bila butuh (nama produk, judul artikel), tulis fungsi async yang membaca database.</p><table><thead><tr><th>Aspek</th><th>Statis: <code>export const metadata</code></th><th>Dinamis: <code>generateMetadata</code></th></tr></thead><tbody><tr><td><b>Bentuk</b></td><td>Objek <code>Metadata</code></td><td>Fungsi async yang mengembalikan <code>Metadata</code></td></tr><tr><td><b>Kapan dipakai</b></td><td>Konten judul/deskripsi tidak berubah per request</td><td>Butuh data dari database atau parameter URL</td></tr><tr><td><b>Lokasi file</b></td><td><code>page.tsx</code> atau <code>layout.tsx</code></td><td><code>page.tsx</code> (layout tidak memakainya)</td></tr><tr><td><b>Biaya</b></td><td>Nol tambahan — ikut proses render</td><td>Query tambahan; jalankan secepat mungkin dan jangan berantai</td></tr><tr><td><b>Di Next.js 15+</b></td><td>Objek biasa, tanpa <code>await</code></td><td><code>params</code> dan <code>searchParams</code> adalah Promise yang wajib di-<code>await</code></td></tr></tbody></table><p>Aturan warisan: metadata di <code>layout.tsx</code> menurun ke seluruh halaman anak, dan setiap field yang didefinisikan ulang oleh anak <b>menimpa</b> induknya (judul anak menggantikan judul induk, deskripsi anak menggantikan deskripsi induk). Karena itu title template paling tepat diletakkan di root layout.</p>'
    },
    {
      type: 'example',
      title: 'Metadata statis + title template di root layout',
      lang: 'tsx',
      output: false,
      code: `// app/layout.tsx — metadata global untuk seluruh aplikasi
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://toko.example.com'),
  title: {
    default: 'Toko Ritel — Belanja Mudah',
    template: '%s | Toko Ritel'
  },
  description: 'Katalog produk lengkap dengan pengiriman cepat ke seluruh Indonesia.',
  robots: { index: true, follow: true },
  openGraph: { type: 'website', siteName: 'Toko Ritel', locale: 'id_ID' },
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' }
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}

// app/products/page.tsx — judul akhirnya: "Laptop | Toko Ritel"
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Laptop',
  description: 'Pilihan laptop untuk kerja, kuliah, dan bermain.'
};`,
      explain: [
        '<code>template: &#39;%s | Toko Ritel&#39;</code> membuat setiap halaman anak otomatis menyimpan sufiks nama situs — kamu tidak perlu menulis ulang &quot;| Toko Ritel&quot; di puluhan file.',
        '<code>metadataBase</code> menentukan asal URL, sehingga <code>og:image: /og.jpg</code> yang relatif tetap menjadi URL absolut yang bisa di-crawl media sosial.',
        '<code>viewport</code> diekspor terpisah sejak Next.js 14 — sebelumnya masih bagian dari <code>Metadata</code>, dan mencampurnya akan memicu peringatan build.',
        'Field yang sama di halaman anak (title, description, robots) menimpa nilai induk; field yang tidak disentuh tetap mewarisi dari layout.'
      ]
    },
    {
      type: 'example',
      title: 'generateMetadata: judul dan gambar dari database',
      lang: 'tsx',
      output: false,
      code: `// app/products/[slug]/page.tsx — Next.js 15+: params adalah Promise
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;                    // wajib await di Next.js 15+
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: 'Produk tidak ditemukan' };

  return {
    title: product.name,                            // template menempel: "Laptop X | Toko Ritel"
    description: product.summary.slice(0, 155),
    alternates: { canonical: '/products/' + product.slug },
    openGraph: {
      title: product.name,
      description: product.summary,
      images: [{ url: product.imageUrl, width: 1200, height: 630 }]
    },
    twitter: { card: 'summary_large_image', images: [product.imageUrl] }
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) notFound();
  return <h1>{product.name}</h1>;
}`,
      explain: [
        '<code>generateMetadata</code> berjalan di server dan boleh membaca database — hasilnya digabung dengan metadata induk lalu ikut dalam HTML pertama yang dikirim.',
        'Di Next.js 15 dan 16, <code>params</code> adalah Promise; mengakses <code>params.slug</code> tanpa <code>await</code> menghasilkan objek Promise, bukan nilai slug.',
        '<code>alternates.canonical</code> menandai URL resmi satu halaman sehingga parameter pelacak atau versi www tidak dihitung sebagai konten duplikat.',
        'Saat produk tidak ditemukan, kembalikan judul pengganti yang aman di <code>generateMetadata</code>, lalu panggil <code>notFound()</code> di halamannya — metadata tetap masuk akal sebelum 404 ditampilkan.'
      ]
    },
    {
      type: 'example',
      title: 'sitemap.ts dan robots.ts: peta untuk crawler',
      lang: 'typescript',
      output: false,
      code: `// app/sitemap.ts — daftar halaman yang layak dikunjungi crawler
import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await prisma.product.findMany({
    select: { slug: true, updatedAt: true }
  });

  return [
    { url: 'https://toko.example.com', lastModified: new Date(), priority: 1 },
    { url: 'https://toko.example.com/products', lastModified: new Date(), priority: 0.8 },
    ...products.map((product) => ({
      url: 'https://toko.example.com/products/' + product.slug,
      lastModified: product.updatedAt,
      priority: 0.6
    }))
  ];
}

// app/robots.ts — aturan mana yang boleh dikunjungi
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] },
      { userAgent: 'GPTBot', disallow: '/' }
    ],
    sitemap: 'https://toko.example.com/sitemap.xml'
  };
}`,
      explain: [
        'Keduanya cukup hidup sebagai file di <code>app/</code>: Next.js menyajikannya sebagai <code>/sitemap.xml</code> dan <code>/robots.txt</code> tanpa konfigurasi tambahan.',
        'Karena fungsi <code>sitemap</code> async, halaman baru dari database otomatis muncul di peta pada build atau revalidasi berikutnya — tidak ada daftar yang dijaga manual.',
        'Baris <code>disallow</code> mencegah crawler membuang kuota pada <code>/admin/</code> dan <code>/api/</code>, sementara <code>sitemap</code> di dalamnya menunjukkan alamat peta lengkap.',
        'Catatan penting: <code>disallow</code> bukan keamanan — halaman yang dilarang tetap bisa dibuka orang langsung dengan mengetik URL-nya.'
      ]
    },
    {
      type: 'example',
      title: 'Structured data JSON-LD untuk cuplikan kaya',
      lang: 'tsx',
      output: false,
      code: `// app/products/[slug]/page.tsx — data terstruktur untuk mesin pencari
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

type Props = { params: Promise<{ slug: string }> };

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.imageUrl,
    description: product.summary,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'IDR',
      availability: 'https://schema.org/InStock'
    }
  };

  return (
    <section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1>{product.name}</h1>
    </section>
  );
}`,
      explain: [
        'JSON-LD adalah bahasa yang paling disukai mesin pencari untuk memahami jenis konten: produk, harga, ketersediaan, lalu artikel, acara, dan resep.',
        '<code>dangerouslySetInnerHTML</code> di sini aman karena isinya adalah <code>JSON.stringify</code> dari data milikmu sendiri, bukan HTML mentah dari pengguna.',
        'Data terstruktur membuka peluang <i>rich result</i> — bintang rating, harga, dan stok yang tampil langsung di hasil pencarian, meningkatkan peluang diklik.',
        'Satu objek JSON-LD per halaman sudah cukup; tag ini dirender di server sehingga ikut terbaca tanpa menunggu JavaScript selesai dijalankan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tag pendukung: Open Graph, Twitter, canonical, robots, viewport</h3><p>Title dan deskripsi menang di hasil pencarian; kelompok tag berikut menentukan <b>bagaimana tautanmu tampil</b> saat dibagikan dan <b>bolehkah halaman diindeks</b>. Semuanya ditulis lewat field yang sama pada <code>Metadata</code>, tanpa menyusun tag HTML manual.</p><table><thead><tr><th>Tag</th><th>Fungsi</th><th>Nilai yang lazim</th></tr></thead><tbody><tr><td><code>openGraph.image</code></td><td>Pratinjau saat tautan dibagikan</td><td>1200 × 630 piksel, format PNG/JPG, URL absolut</td></tr><tr><td><code>twitter.card</code></td><td>Gaya kartu di X/Twitter</td><td><code>summary</code> (kecil) atau <code>summary_large_image</code> (besar)</td></tr><tr><td><code>alternates.canonical</code></td><td>URL resmi halaman</td><td>Path final tanpa parameter pelacak</td></tr><tr><td><code>robots.noindex</code></td><td>Sembunyikan dari indeks</td><td><code>true</code> untuk halaman uji, terima kasih, dan area internal</td></tr><tr><td><code>viewport</code> &amp; <code>icons</code></td><td>Responsif layar &amp; identitas browser</td><td><code>width: device-width</code>; favicon serta apple-touch-icon</td></tr><tr><td>JSON-LD</td><td>Data terstruktur untuk rich result</td><td><code>Product</code>, <code>Article</code>, <code>BreadcrumbList</code></td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 370" width="760" role="img" aria-label="Alur metadata SEO di Next.js: halaman page.tsx dan layout.tsx mengekspor metadata atau generateMetadata, Next.js merender tag head berisi title description canonical dan Open Graph, lalu crawler membaca head tersebut dan menghasilkan tampilan di hasil pencarian, pratinjau media sosial, dan cuplikan kaya JSON-LD">
        <text x="380" y="32" class="u-title" text-anchor="middle">Dari generateMetadata ke head yang dibaca crawler</text>
        <rect x="30" y="90" width="180" height="120" rx="8" class="u-box"/>
        <text x="120" y="120" class="u-title" text-anchor="middle">page.tsx / layout.tsx</text>
        <text x="120" y="152" class="u-lbl" text-anchor="middle">export const metadata</text>
        <text x="120" y="178" class="u-lbl" text-anchor="middle">generateMetadata()</text>
        <line x1="216" y1="150" x2="254" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="260" y="90" width="170" height="120" rx="8" class="u-hd"/>
        <text x="345" y="120" class="u-title" text-anchor="middle">Next.js render</text>
        <text x="345" y="152" class="u-lbl" text-anchor="middle">&lt;head&gt; HTML</text>
        <text x="345" y="178" class="u-lbl" text-anchor="middle">title · og · canonical</text>
        <line x1="436" y1="130" x2="466" y2="82" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="472" y="40" width="258" height="72" rx="8" class="u-box"/>
        <text x="601" y="70" class="u-title" text-anchor="middle">Hasil pencarian (SERP)</text>
        <text x="601" y="96" class="u-lbl" text-anchor="middle">judul biru + deskripsi abu-abu</text>
        <line x1="436" y1="150" x2="466" y2="172" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="472" y="140" width="258" height="72" rx="8" class="u-box"/>
        <text x="601" y="170" class="u-title" text-anchor="middle">Pratinjau media sosial</text>
        <text x="601" y="196" class="u-lbl" text-anchor="middle">og:image 1200 × 630</text>
        <line x1="436" y1="170" x2="466" y2="252" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="472" y="240" width="258" height="72" rx="8" class="u-hl"/>
        <text x="601" y="270" class="u-title" text-anchor="middle">JSON-LD / rich result</text>
        <text x="601" y="296" class="u-lbl" text-anchor="middle">harga · rating · ketersediaan</text>
        <text x="245" y="350" class="u-lbl" text-anchor="middle">Crawler membaca head — bukan tampilan, bukan JavaScript</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 19.1</b> — Metadata yang kamu ekspor di server menjadi tag head; dari sanalah hasil pencarian, pratinjau sosial, dan cuplikan kaya lahir.</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi: crawler membaca head halamanmu',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  .lbl { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .04em; min-width: 78px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  input[type=text] { padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12.5px; }
  #title { width: 320px; } #desc { width: 440px; } #canon { width: 300px; }
  .cnt { font-size: 11px; color: #64748b; font-family: monospace; }
  .cnt.bad { color: #dc2626; font-weight: 700; }
  label.ck { font-size: 12px; color: #334155; display: flex; gap: 5px; align-items: center; }
  .btn { padding: 8px 14px; border: 0; border-radius: 6px; background: #16a34a; color: #fff; font-weight: 700; cursor: pointer; }
  .grid { display: flex; gap: 10px; margin-top: 8px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 170px; }
  .card h4 { margin: 0 0 6px; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: .05em; }
  pre { margin: 0; font-family: monospace; font-size: 12px; white-space: pre-wrap; line-height: 1.5; }
  .tg { color: #7c3aed; }
  .serp .u { color: #1a0dab; font-size: 16px; font-weight: 600; }
  .serp .g { color: #006621; font-size: 12px; margin-bottom: 2px; }
  .serp .d { color: #4d5156; font-size: 13px; line-height: 1.45; }
  .verdict { display: inline-block; padding: 3px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700; color: #fff; background: #94a3b8; margin-bottom: 6px; }
  .verdict.good { background: #16a34a; }
  .verdict.bad { background: #ef4444; }
  .verdict.mid { background: #f59e0b; }
  ul.checks { list-style: none; margin: 0; padding: 0; font-size: 12.5px; }
  ul.checks li { padding: 5px 0; border-bottom: 1px dashed #e2e8f0; }
  ul.checks li.ok { color: #15803d; } ul.checks li.ok:before { content: "✓ "; font-weight: 700; }
  ul.checks li.no { color: #b91c1c; } ul.checks li.no:before { content: "✗ "; font-weight: 700; }
  ul.checks li.wr { color: #92400e; } ul.checks li.wr:before { content: "! "; font-weight: 700; }
  .note { margin-top: 8px; font-size: 12px; background: #f1f5f9; color: #475569; border-radius: 6px; padding: 7px 9px; }
</style>
</head>
<body>
<h3>Simulasi: crawler membaca &lt;head&gt; halamanmu</h3>
<div class="row"><span class="lbl">Halaman</span><span id="presets"></span></div>
<div class="row"><span class="lbl">Title</span><input type="text" id="title"><span class="cnt" id="tlen"></span></div>
<div class="row"><span class="lbl">Description</span><input type="text" id="desc"><span class="cnt" id="dlen"></span></div>
<div class="row"><span class="lbl">Canonical</span><input type="text" id="canon">
  <label class="ck"><input type="checkbox" id="noindex"> noindex</label>
  <label class="ck"><input type="checkbox" id="og" checked> og:image</label>
  <button class="btn" id="send">Kirim ke crawler</button>
</div>
<div class="grid">
  <div class="card"><h4>&lt;head&gt; yang dikirim server</h4><pre id="head"></pre></div>
  <div class="card"><h4>Pratinjau di hasil pencarian</h4><div class="serp" id="serp"></div></div>
  <div class="card"><h4>Crawler memeriksa</h4><span class="verdict" id="verdict">— tekan Kirim ke crawler</span><ul class="checks" id="checks"></ul></div>
</div>
<div class="note" id="note">Pilih salah satu halaman untuk melihat metadata hasil generateMetadata, lalu tekan Kirim ke crawler.</div>
<script>
  var PRESETS = [
    { label: 'Beranda (static)',
      title: 'Toko Ritel — Belanja Mudah',
      desc: 'Belanja kebutuhan harian dengan pengiriman cepat ke seluruh Indonesia, harga transparan tanpa biaya tersembunyi.',
      canon: 'https://toko.example.com/', noindex: false, og: true, jsonld: false },
    { label: 'Produk (generateMetadata)',
      title: 'Laptop Gaming RTX 4060 | Toko Ritel',
      desc: 'Laptop gaming RTX 4060 dengan prosesor terbaru, RAM 16 GB, dan garansi resmi 2 tahun. Kirim hari ini juga.',
      canon: 'https://toko.example.com/products/laptop-rtx-4060', noindex: false, og: true, jsonld: true },
    { label: 'Halaman uji (noindex)',
      title: 'Uji',
      desc: 'Pendek.',
      canon: '', noindex: true, og: false, jsonld: false }
  ];
  var current = 0;

  function esc(s) {
    return String(s).split('&').join('&amp;').split('<').join('&lt;')
      .split('>').join('&gt;').split('"').join('&quot;');
  }

  function val(id) { return document.getElementById(id); }

  function renderHead() {
    var t = val('title').value, d = val('desc').value, c = val('canon').value;
    var no = val('noindex').checked, og = val('og').checked;
    var lines = [];
    lines.push('<span class="tg">&lt;title&gt;</span>' + esc(t) + '<span class="tg">&lt;/title&gt;</span>');
    lines.push('<span class="tg">&lt;meta name="description" content="</span>' + esc(d) + '<span class="tg">"&gt;</span>');
    if (c) lines.push('<span class="tg">&lt;link rel="canonical" href="</span>' + esc(c) + '<span class="tg">"&gt;</span>');
    lines.push('<span class="tg">&lt;meta name="robots" content="</span>' + (no ? 'noindex, follow' : 'index, follow') + '<span class="tg">"&gt;</span>');
    if (og) {
      lines.push('<span class="tg">&lt;meta property="og:title" content="</span>' + esc(t) + '<span class="tg">"&gt;</span>');
      lines.push('<span class="tg">&lt;meta property="og:image" content="</span>https://cdn.toko.example.com/og.jpg<span class="tg">"&gt;</span>');
      lines.push('<span class="tg">&lt;meta name="twitter:card" content="</span>summary_large_image<span class="tg">"&gt;</span>');
    }
    if (PRESETS[current].jsonld) {
      lines.push('<span class="tg">&lt;script type="application/ld+json"&gt;</span>');
      lines.push('{"@context":"https://schema.org","@type":"Product","name":"' + esc(t) + '","priceCurrency":"IDR"}');
      lines.push('<span class="tg">&lt;/script&gt;</span>');
    }
    val('head').innerHTML = lines.join('\\n');
    val('tlen').textContent = t.length + ' karakter';
    val('tlen').className = (t.length >= 10 && t.length <= 60) ? 'cnt' : 'cnt bad';
    val('dlen').textContent = d.length + ' karakter';
    val('dlen').className = (d.length >= 50 && d.length <= 160) ? 'cnt' : 'cnt bad';
  }

  function renderSerp() {
    var t = val('title').value, d = val('desc').value, c = val('canon').value;
    var parts = c.split('://');
    var shown = parts.length > 1 ? parts[1] : (c || 'toko.example.com');
    val('serp').innerHTML =
      '<div class="g">' + esc(shown) + '</div>' +
      '<div class="u">' + esc(t.slice(0, 60)) + '</div>' +
      '<div class="d">' + esc(d.slice(0, 160)) + '</div>';
  }

  function renderAll() { renderHead(); renderSerp(); }

  function runCrawler() {
    var t = val('title').value.trim(), d = val('desc').value.trim();
    var c = val('canon').value.trim(), no = val('noindex').checked;
    var og = val('og').checked, jsonld = PRESETS[current].jsonld;
    var rows = [];

    if (t.length >= 10 && t.length <= 60) rows.push(['ok', 'Title ' + t.length + ' karakter — panjang ideal 10 sampai 60']);
    else rows.push(['no', 'Title ' + t.length + ' karakter — idealnya 10 sampai 60']);

    if (d.length >= 50 && d.length <= 160) rows.push(['ok', 'Description ' + d.length + ' karakter — ideal 50 sampai 160']);
    else rows.push(['no', 'Description ' + d.length + ' karakter — idealnya 50 sampai 160']);

    if (no) rows.push(['no', 'noindex terbaca — halaman tidak akan masuk hasil pencarian']);
    else rows.push(['ok', 'robots: index, follow — halaman layak diindeks']);

    if (c.indexOf('https://') === 0) rows.push(['ok', 'Canonical menunjuk URL resmi berawalan https']);
    else rows.push(['wr', 'Canonical kosong — risiko konten duplikat tercatat']);

    if (og) rows.push(['ok', 'og:image tersedia — pratinjau sosial terisi']);
    else rows.push(['wr', 'Tanpa og:image — tautan yang dibagikan tampak polos']);

    if (jsonld) rows.push(['ok', 'JSON-LD terbaca — peluang rich result harga dan stok']);
    else rows.push(['wr', 'Tanpa JSON-LD — tidak ada data terstruktur untuk cuplikan kaya']);

    val('checks').innerHTML = rows.map(function (r) {
      return '<li class="' + r[0] + '">' + r[1] + '</li>';
    }).join('');

    var v = val('verdict');
    if (no) { v.className = 'verdict bad'; v.textContent = 'TIDAK DIINDEKS'; }
    else if (t.length >= 10 && t.length <= 60 && d.length >= 50 && d.length <= 160) {
      v.className = 'verdict good'; v.textContent = 'LAYAK INDEX';
    } else { v.className = 'verdict mid'; v.textContent = 'PERLU PERBAIKAN'; }

    val('note').textContent = no
      ? 'Tag robots noindex memerintahkan crawler mundur — berguna untuk halaman uji, tetapi berbahaya bila tidak sengaja tertinggal di produksi.'
      : 'Crawler hanya menilai isi head: JavaScript tidak dijalankan, jadi judul yang muncul lewat useEffect tidak pernah terbaca.';
  }

  function applyPreset(i) {
    current = i;
    var p = PRESETS[i];
    val('title').value = p.title;
    val('desc').value = p.desc;
    val('canon').value = p.canon;
    val('noindex').checked = p.noindex;
    val('og').checked = p.og;
    val('verdict').className = 'verdict';
    val('verdict').textContent = '— tekan Kirim ke crawler';
    val('checks').innerHTML = '';
    renderAll();
    renderPresets();
  }

  function renderPresets() {
    var box = val('presets');
    box.innerHTML = '';
    PRESETS.forEach(function (p, i) {
      var b = document.createElement('button');
      b.className = 'chip' + (i === current ? ' on' : '');
      b.textContent = p.label;
      b.onclick = function () { applyPreset(i); };
      box.appendChild(b);
    });
  }

  ['title', 'desc', 'canon'].forEach(function (id) {
    val(id).oninput = renderAll;
  });
  ['noindex', 'og'].forEach(function (id) {
    val(id).onchange = renderAll;
  });
  val('send').onclick = runCrawler;

  renderPresets();
  applyPreset(0);
</script>
</body>
</html>`,
      hint: 'Pilih preset "Produk" untuk melihat title template dan JSON-LD di head, lalu tekan Kirim ke crawler. Ubah title jadi terlalu pendek, matikan og:image, atau centang noindex — perhatikan badge verdict berubah dari LAYAK INDEX menjadi PERLU PERBAIKAN atau TIDAK DIINDEKS.'
    },
    {
      type: 'tip',
      title: 'Alur kerja SEO yang menempel sejak halaman dibuat',
      text: '<ol><li><b>Tulis metadata bersamaan dengan halamannya</b> — menunda SEO sampai &quot;nanti&quot; berarti ratusan halaman tanpa judul unik. Satu <code>export const metadata</code> cukup untuk memulai.</li><li><b>Wajibkan template title dan description unik</b> di seluruh halaman; judul kembar adalah sinyal lemah paling mudah diperbaiki.</li><li><b>Uji tiap perubahan</b> dengan simulasi di atas atau alat seperti Rich Results Test dan lighthouse — bukan dengan menebak-nebak dari tampilan browser.</li><li><b>Selarakan sitemap dengan produksi</b>: setiap kali menambah kategori atau artikel, pastikan ia muncul di <code>/sitemap.xml</code> setelah build berikutnya.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan metadata yang membuat peringkat terjun',
      text: '<ul><li><b>Metadata ditulis lewat <code>useEffect</code> di client</b> — crawler tidak menunggu JavaScript selesai; judul yang baru muncul setelah hydration tidak ikut HTML pertama.</li><li><b><code>noindex</code> tertinggal dari lingkungan uji ke produksi</b> — seluruh situs bisa hilang dari pencarian tanpa error apa pun. Periksa baris robots sebelum rilis.</li><li><b>Canonical menunjuk domain yang salah</b> (versi www vs non-www, http vs https) — dua halaman dianggap duplikat dan salah satu dinilai.</li><li><b><code>og:image</code> relatif tanpa <code>metadataBase</code></b> — media sosial menerima URL patah sehingga tautan tampil tanpa gambar.</li><li><b><code>generateMetadata</code> memanggil banyak query berantai</b> — metadata ikut menambah TTFB; ambil data yang benar-benar dibutuhkan saja, atau percepat dengan cache.</li><li><b>Deskripsi hasil copy-paste di semua halaman</b> — deskripsi unik menaikkan rasio klik; kembar berarti membuang peluang.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Metadata API', 'Cara men-deklarasikan title, description, dan tag SEO di Next.js lewat ekspor <code>metadata</code> (statis) atau <code>generateMetadata</code> (dinamis).'],
        ['generateMetadata', 'Fungsi async yang mengembalikan metadata berdasarkan data per halaman; <code>params</code>-nya adalah Promise di Next.js 15+.'],
        ['Title template', 'Pola judul di root layout dengan penanda <code>%s</code> yang menggantikan judul halaman anak, misalnya &quot;Laptop | Toko Ritel&quot;.'],
        ['Open Graph', 'Protokol metadata yang menentukan pratinjau tautan saat dibagikan ke media sosial; gambar idealnya 1200 × 630.'],
        ['Twitter Card', 'Gaya kartu di X/Twitter yang dipilih lewat <code>twitter.card</code>, dari ringkasan kecil sampai gambar besar.'],
        ['Canonical', 'URL resmi sebuah halaman pada <code>alternates.canonical</code>, mencegah versi berganda dianggap konten duplikat.'],
        ['Noindex', 'Instruksi robots agar halaman tidak masuk indeks mesin pencari; wajib untuk halaman uji dan area internal.'],
        ['Sitemap', 'Berkas <code>/sitemap.xml</code> dari <code>app/sitemap.ts</code> yang mendaftar URL beserta waktu perubahan terakhir.'],
        ['JSON-LD', 'Structured data berformat JSON yang membuat mesin pencari memahami jenis konten — produk, artikel, acara — dan membuka rich result.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tambahkan <code>export const metadata</code> pada tiga halaman proyekmu dengan title template aktif, lalu pastikan tiap judul tampil unik dan berakhiran nama situs.</li><li>Buat halaman detail dengan <code>generateMetadata</code> yang meng-<code>await</code> <code>params</code>, mengambil data dari database, lalu mengisi canonical dan <code>openGraph.images</code>; uji dengan mengubah URL jadi salah satu slug yang tidak ada.</li><li>Hasilkan <code>app/sitemap.ts</code> dari daftar data nyata (artikel atau produk) dan <code>app/robots.ts</code> yang melarang <code>/admin/</code>; buka <code>/sitemap.xml</code> dan <code>/robots.txt</code> untuk memeriksanya.</li><li><b>Checkpoint:</b> kamu bisa menulis metadata statis dan dinamis, menjelaskan alur title template serta canonical, membuat sitemap dan robots, dan memprediksi hasil crawler dari isi <code>&lt;head&gt;</code> satu halaman.</li></ol>'
    }
  ],
  recap: [
    '<b>Metadata API punya dua pintu</b>: objek <code>metadata</code> untuk halaman tetap dan <code>generateMetadata</code> untuk data dari database — keduanya dirender di server ikut HTML pertama.',
    '<b>Title template <code>%s</code> dan <code>metadataBase</code></b> diletakkan di root layout; <code>viewport</code> diekspor terpisah sejak Next.js 14, dan <code>params</code> wajib di-<code>await</code> di Next.js 15+.',
    '<b>Tag pendukung menentukan tampilan tautan</b>: Open Graph 1200 × 630 untuk media sosial, Twitter card, canonical untuk anti-duplikat, serta robots noindex untuk halaman yang disembunyikan.',
    '<b><code>sitemap.ts</code>, <code>robots.ts</code>, dan JSON-LD</b> melengkapi cerita: crawler membaca head dan data terstruktur, bukan tampilan maupun JavaScript yang baru berjalan.'
  ]
});
