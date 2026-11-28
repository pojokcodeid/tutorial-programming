/* ============================================================
   Pelajaran Next.js — Bab 24: Internationalization dan SEO
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'i18n-seo',
  title: 'Internationalization dan SEO',
  chapter: 'Advanced',
  duration: '13–17 menit',
  intro: [
    'Bayangkan toko daring bernama <b>TokoKita</b> yang melayani pembeli di Jakarta, London, dan Tokyo. Pada hari yang sama, halaman produk yang sama harus terbaca sebagai "Tambah ke Keranjang", "Add to Cart", dan "カートに入れる" — lengkap dengan tanggal 27 November 2026, 27 November 2026, atau 2026年11月27日, serta harga Rp1.499.000, $99, atau ¥14,900. <b>Internationalization</b> adalah kerangka yang membuat semua itu mungkin tanpa kamu menyalin proyek menjadi tiga.',
    'Masalah yang paling sering muncul justru bukan pada penerjemahannya, melainkan pada strukturnya: teks bahasa Inggris tertanam di komponen sehingga menggantinya berarti menyentuh puluhan berkas; URL tidak menyimpan informasi bahasa sehingga mesin pencari menganggap tiga halaman sebagai duplikat; tanggal ditulis manual sehingga "03/04" bisa berarti 3 April atau 4 Maret; dan metadata — judul serta deskripsi yang tampil di Google — tetap berbahasa satu untuk semua negara. Satu halaman tanpa canonical dan hreflang yang benar bisa kehilangan posisi hanya karena mesin pencari bingung memilih versi mana yang layak ditampilkan.',
    'Bab ini mempelajari dua lapis yang saling mengunci. Lapisan pertama adalah <b>internationalization</b>: struktur route <code>[locale]</code> sehingga <code>/id/products</code>, <code>/en/products</code>, dan <code>/ja/products</code> lahir dari satu folder, kamus terjemahan per bahasa, format tanggal dan mata uang dengan Intl API, serta dukungan RTL. Lapisan kedua adalah <b>SEO</b>: Metadata API, <code>generateMetadata</code>, title template, Open Graph, Twitter cards, canonical, robots, sitemap, robots.txt, dan structured data JSON-LD. Prasyarat: App Router, dynamic routes, dan pemahaman Server Components.'
  ],
  objectives: [
    'Menyusun route berbasis locale sehingga /id/products, /en/products, dan /ja/products dirender dari satu segmen dinamis',
    'Memuat kamus terjemahan per locale dan menerapkannya pada layout serta halaman',
    'Memformat tanggal, angka, dan mata uang dengan Intl API sekaligus menyiapkan dukungan RTL',
    'Menghasilkan metadata statis dan dinamis lewat generateMetadata, title template, hreflang, dan canonical',
    'Menerbitkan sitemap, robots.txt, dan JSON-LD agar setiap versi bahasa terindeks dengan benar'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Locale Routing: Bahasa Hidup di URL</h3><p>Prinsip pertamanya adalah <b>satu bahasa, satu URL</b>. Dengan segmen dinamis <code>app/[locale]/</code>, seluruh halaman hidup di bawah satu folder, sehingga <code>/id/products</code>, <code>/en/products</code>, dan <code>/ja/products</code> dirender oleh page yang sama — yang berubah hanyalah nilai parameter <code>locale</code>. URL seperti ini bisa dibukukan, dibagikan, dan di-crawl tanpa menebak-nebak isi halaman.</p><p>Struktur foldernya pun ikut sederhana: <code>app/[locale]/layout.tsx</code> membaca parameter dan memilih kamus, <code>page.tsx</code> serta <code>products/page.tsx</code> menampilkan isi, dan <code>app/sitemap.ts</code> beserta <code>app/robots.ts</code> hidup di root.</p><p>Middleware bertugas mengarahkan pengunjung yang datang tanpa awalan (misalnya <code>/products</code>) ke locale yang tepat: dibaca lebih dulu dari cookie pilihan pengguna, lalu dari header <code>Accept-Language</code>, dan terakhir memakai locale bawaan. Untuk mesin pencari, biarkan mereka mengindeks semua versi — jangan memaksa redirect crawler ke satu bahasa, karena itu menghapus persaingan jujur antar versi dan menggagalkan hreflang.</p><table class="vocab"><tr><th>Pendekatan</th><th>Contoh URL</th><th>Kelebihan</th><th>Kekurangan</th></tr><tr><td>URL prefix (direkomendasikan)</td><td><code>/id/products</code></td><td>Bahasa terlihat jelas, hreflang sederhana, bookmark aman</td><td>Struktur folder berubah dan URL lama perlu redirect</td></tr><tr><td>Cookie / Accept-Language</td><td><code>/products</code> saja</td><td>URL bersih dan pendek</td><td>Satu URL untuk banyak bahasa; versi tidak bisa dibagikan dan crawl bergantung hreflang manual</td></tr><tr><td>Subdomain</td><td><code>id.toko.example</code></td><td>Pemisahan paling tegas</td><td>Butuh pengelolaan DNS dan canonical lintas subdomain lebih rumit</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Struktur [locale] dan middleware redirect',
      lang: 'tsx',
      output: false,
      code: `// middleware.ts — arahkan pengunjung ke locale yang tepat
import { NextResponse, type NextRequest } from "next/server"

const LOCALES = ["id", "en", "ja"]
const DEFAULT_LOCALE = "id"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hasLocale = LOCALES.some(
    (l) => pathname === "/" + l || pathname.startsWith("/" + l + "/")
  )
  if (hasLocale) return NextResponse.next()

  const header = request.headers.get("accept-language")?.split(",")[0]?.slice(0, 2)
  const preferred = request.cookies.get("locale")?.value ?? header
  const locale = preferred && LOCALES.includes(preferred) ? preferred : DEFAULT_LOCALE

  const url = request.nextUrl.clone()
  url.pathname = "/" + locale + pathname
  return NextResponse.redirect(url)
}

export const config = {
  // jangan sentuh aset internal Next.js dan API
  matcher: ["/((?!_next|api|favicon.ico|images).*)"],
}`,
      explain: [
        'Segmen <code>[locale]</code> membuat URL menjadi sumber kebenaran bahasa: satu page, tiga URL, parameter yang sama. Kamus, format, dan metadata semuanya membaca <code>locale</code> dari params.',
        'Pengurutan pilihan (cookie, lalu Accept-Language, lalu bawaan) menjaga pengunjung yang pernah memilih bahasa agar tidak terus-terusan dialihkan. Matcher mengecualikan <code>_next</code> dan <code>api</code> agar aset serta endpoint tidak pernah ter-redirect.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Kamus Terjemahan dan Localization</h3><p><b>Translation dictionary</b> memisahkan teks dari komponen: komponen hanya memanggil <code>t("products.title")</code>, sedangkan isi tiap bahasa hidup di berkas terpisah — <code>dictionaries/id.json</code>, <code>en.json</code>, dan <code>ja.json</code>. Karena kamus dimuat lewat import dinamis, halaman <code>/ja/products</code> hanya mengunduh kamus Jepang; kamus lain tidak ikut membesarkan bundle halaman itu.</p><p><b>Localization</b> berhenti di teks: tanggal, angka, dan mata uang harus mengikuti locale, bukan sekadar diterjemahkan. Pakai <code>Intl.DateTimeFormat</code> dan <code>Intl.NumberFormat</code> bawaan Node.js dan browser — tanpa pustaka format tambahan. Keduanya deterministik (hasil sama untuk locale sama), sehingga aman dirender di server tanpa memicu hydration mismatch. Untuk arah baca, set <code>dir="rtl"</code> pada elemen akar saat locale berbahasa Arab atau Ibrani, dan ganti jarak memakai properti logis seperti <code>margin-inline-start</code> alih-alih <code>margin-left</code> yang terkunci arah.</p>'
    },
    {
      type: 'example',
      title: 'Kamus per locale dengan format tanggal dan mata uang',
      lang: 'tsx',
      output: false,
      code: `// lib/dictionaries.ts — tiap locale hanya memuat kamusnya sendiri
const dictionaries = {
  id: () => import("@/dictionaries/id.json").then((m) => m.default),
  en: () => import("@/dictionaries/en.json").then((m) => m.default),
  ja: () => import("@/dictionaries/ja.json").then((m) => m.default),
}

export async function getDictionary(locale: "id" | "en" | "ja") {
  return dictionaries[locale]()
}

// app/[locale]/products/page.tsx
export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getDictionary(locale as "id" | "en" | "ja")
  const price = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: locale === "id" ? "IDR" : locale === "ja" ? "JPY" : "USD",
  }).format(1499000)

  return (
    <main>
      <h1>{t.products.title}</h1>
      <p>Diperbarui: {new Intl.DateTimeFormat(locale, { dateStyle: "long" })
        .format(new Date("2026-11-27"))}</p>
      <p>{price}</p>
    </main>
  )
}`,
      explain: [
        'Import dinamis pada objek dictionaries adalah code splitting alami: bundle halaman Jepang tidak memuat JSON Indonesia maupun Inggris. Simpan kamus sebagai modul, jangan satu objek raksasa yang selalu ikut terkirim.',
        'Format tanggal dan mata uang mengikuti locale sehingga tidak ada parsing manual yang bisa salah tafsir. Karena hasilnya sama di server dan browser, render awal tidak mengalami hydration mismatch.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Metadata API: Statis, Dinamis, dan Title Template</h3><p>Next.js mengekspor metadata dari <code>layout.tsx</code> atau <code>page.tsx</code> dalam dua bentuk. <b>Metadata statis</b> memakai <code>export const metadata</code> untuk halaman yang tidak berubah-ubah. <b>Metadata dinamis</b> memakai <code>export async function generateMetadata({ params })</code> ketika judul dan deskripsi bergantung data, misalnya nama produk. Pada Next.js 15+, <code>params</code> adalah Promise sehingga wajib di-<code>await</code>; tanpa itu, judul yang terbaca bisa berupa "[object Object]".</p><p>Definisikan <b>title template</b> di root layout: <code>title: { default: "TokoKita", template: "%s | TokoKita" }</code> membuat halaman produk bernama "Sepatu Lari" otomatis menjadi "Sepatu Lari | TokoKita", sementara halaman utama tetap memakai judul bawaan. Lengkapi dengan <code>description</code> (150–160 karakter), <code>alternates.canonical</code>, dan <code>alternates.languages</code> — inilah yang dihasilkan menjadi tag hreflang. <code>openGraph</code> dan <code>twitter</code> menentukan tampilan tautan saat dibagikan ke media sosial.</p>'
    },
    {
      type: 'example',
      title: 'generateMetadata dinamis dengan hreflang, OG, dan Twitter',
      lang: 'tsx',
      output: false,
      code: `// app/[locale]/products/[slug]/page.tsx
import type { Metadata } from "next"

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const product = await getProduct(slug) // fetch dengan URL sama di-cache per request
  const path = "/products/" + slug
  const base = "https://toko.example"
  const languages = Object.fromEntries(
    ["id", "en", "ja"].map((l) => [l, base + "/" + l + path])
  )

  return {
    metadataBase: new URL(base),
    title: product.name, // digabung title template root layout
    description: product.summary.slice(0, 160),
    alternates: { canonical: "/" + locale + path, languages },
    openGraph: {
      title: product.name,
      description: product.summary,
      url: "/" + locale + path,
      siteName: "TokoKita",
      images: [{ url: product.imageUrl, width: 1200, height: 630 }],
      locale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      images: [product.imageUrl],
    },
  }
}`,
      explain: [
        '<code>alternates.languages</code> menjadi tag hreflang: setiap versi bahasa saling menautkan, termasuk ke dirinya sendiri. <code>canonical</code> menunjuk versi yang sedang dirender — bukan satu URL untuk semua bahasa.',
        '<code>metadataBase</code> wajib ada agar URL relatif pada openGraph dan images diubah menjadi URL absolut; tanpanya, pratinjau tautan di media sosial bisa tampil tanpa gambar. Karena generateMetadata berjalan di server, aman memanggil fungsi pengambil data di dalamnya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Sitemap, Robots, dan Structured Data</h3><p>Berkas <code>app/sitemap.ts</code> mengekspor fungsi pengembalian <code>MetadataRoute.Sitemap</code>, lalu Next.js menayangkannya di <code>/sitemap.xml</code> — termasuk blok <code>alternates.languages</code> yang memperkuat hreflang. <code>app/robots.ts</code> menghasilkan <code>/robots.txt</code>: izinkan crawler menjelajah, tutup area admin dan API internal, dan catat lokasi sitemap. Keduanya dievaluasi saat build, jadi tanpa biaya runtime.</p><p><b>Structured data</b> atau JSON-LD memberi mesin pencari makna eksplisit: bahwa objek ini <code>Product</code>, harganya berapa, dan tersedia atau tidak. Next.js merendernya sebagai tag script di dalam Server Component — aman karena isinya data yang di-<code>JSON.stringify</code>, bukan eksekusi — dan Google membacanya untuk menampilkan rich result seperti harga dan rating. Tambahkan satu skema yang relevan per halaman; menumpuk skema yang tidak cocok dengan isi halaman justru berisiko ditolak.</p>'
    },
    {
      type: 'example',
      title: 'sitemap.ts, robots.ts, dan JSON-LD produk',
      lang: 'tsx',
      output: false,
      code: `// app/sitemap.ts
import type { MetadataRoute } from "next"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://toko.example"
  const locales = ["id", "en", "ja"]
  const products = await getSlugs()

  return products.flatMap((slug) => {
    const path = "/products/" + slug
    const languages = Object.fromEntries(
      locales.map((l) => [l, base + "/" + l + path])
    )
    return locales.map((l) => ({
      url: base + "/" + l + path,
      lastModified: new Date(),
      alternates: { languages },
    }))
  })
}

// app/robots.ts — MetadataRoute diimpor dari "next"
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/auth"] },
      { userAgent: "GPTBot", disallow: "/" },
    ],
    sitemap: "https://toko.example/sitemap.xml",
  }
}

// JSON-LD di dalam return halaman produk
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  offers: {
    "@type": "Offer",
    price: product.price,
    priceCurrency: "IDR",
    availability: "https://schema.org/InStock",
  },
}

return (
  <main>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
    <h1>{product.name}</h1>
  </main>
)`,
      explain: [
        'Sitemap dibangun dari data sehingga halaman baru otomatis muncul; setiap entri menyertakan hreflang sehingga mesin pencari menemukan seluruh versi bahasa dari satu file.',
        'Robots memisahkan yang boleh dan tidak boleh diindeks — area admin ditutup untuk semua, bukan untuk mesin pencari tertentu saja. JSON-LD dirender server-side sehingga langsung terbaca tanpa menunggu JavaScript.'
      ]
    },
    {
      type: 'tip',
      title: 'Centang Aturan hreflang Sebelum Rilis',
      text: 'Setiap versi halaman harus menautkan <b>semua</b> versi, termasuk dirinya sendiri, dan menambahkan <code>x-default</code> untuk pengunjung tanpa kecocokan bahasa. Canonical menunjuk ke dirinya sendiri per versi, bukan ke satu bahasa. hreflang yang bersifat searah (A menautkan B, tetapi B tidak menautkan A) dianggap tidak valid dan diabaikan mesin pencari.'
    },
    {
      type: 'warn',
      title: 'Jangan Ambil Data yang Sama Dua Kali dan Jangan Lupa metadataBase',
      text: 'Memanggil <code>getProduct()</code> di dalam <code>generateMetadata</code> lalu lagi di dalam page berarti dua eksekusi query. React 19 menyimpan cache untuk <code>fetch()</code> dengan URL sama dalam satu request, tetapi panggilan database langsung tidak ikut di-cache — pakai satu fungsi getter bersama atau manfaatkan request memoization. Selain itu, tanpa <code>metadataBase</code> gambar Open Graph bersifat relatif dan pratinjau tautan di WhatsApp, Slack, atau X bisa tampil tanpa gambar sama sekali.'
    },
    {
      type: 'vocab',
      items: [
        ['Internationalization (i18n)', 'Merancang aplikasi agar bisa menampung banyak bahasa: teks dipisah ke kamus, format mengikuti locale, struktur tidak tertanam satu bahasa.'],
        ['Localization (l10n)', 'Menerjemahkan pengalaman ke satu bahasa atau wilayah tertentu, termasuk tanggal, mata uang, satuan, dan arah baca.'],
        ['Locale', 'Pengenal bahasa plus wilayah, misalnya id-ID, en-US, atau ja-JP; menjadi parameter route dan kunci kamus.'],
        ['Translation dictionary', 'Berkas terjemahan per bahasa yang dimuat sesuai kebutuhan sehingga hanya bahasa aktif yang ikut ke bundle.'],
        ['Metadata API', 'Cara Next.js menghasilkan tag head dari export metadata atau fungsi generateMetadata pada layout dan page.'],
        ['generateMetadata', 'Fungsi async yang mengembalikan metadata dinamis; pada Next.js 15+ parameternya adalah Promise yang harus di-await.'],
        ['Title template', 'Pola judul di root layout sehingga judul halaman otomatis mendapat sufiks merek tanpa ditulis ulang.'],
        ['Hreflang', 'Tag alternates.languages yang memberi tahu mesin pencari versi bahasa mana saja dari halaman yang sama.'],
        ['Canonical URL', 'Satu URL resmi untuk konten yang sama; pada situs multibahasa, canonical bersifat self-referencing per versi bahasa.'],
        ['Open Graph', 'Standar metadata untuk pratinjau tautan di media sosial: judul, deskripsi, gambar, dan tipe halaman.'],
        ['Twitter Card', 'Metadata khusus X/Twitter yang menentukan bentuk kartu, misalnya summary_large_image dengan gambar lebar.'],
        ['Structured data / JSON-LD', 'Data terstruktur berformat JSON yang memberi mesin pencari makna halaman untuk rich result.'],
        ['Sitemap', 'Daftar URL situs yang dibangun dari app/sitemap.ts dan ditayangkan di /sitemap.xml beserta alternatif bahasanya.'],
        ['Robots.txt', 'Berkas hasil app/robots.ts yang membatasi crawler per user agent dan menunjuk lokasi sitemap.'],
        ['RTL', 'Right-to-left: arah baca Arab dan Ibrani; ditangani dengan atribut dir dan properti CSS logis.']
      ]
    }
  ],
  recap: [
    'Locale routing menempatkan bahasa di URL: satu folder app/[locale] melayani /id, /en, dan /ja tanpa menyalin halaman.',
    'Kamus terjemahan dimuat per locale lewat import dinamis, sementara tanggal dan mata uang diformat dengan Intl API yang deterministik.',
    'Metadata statis memakai export const metadata; metadata dinamis memakai generateMetadata yang pada Next.js 15+ wajib meng-await params.',
    'Title template menyatukan judul halaman dengan merek, sedangkan alternates.canonical dan alternates.languages menghasilkan canonical serta hreflang.',
    'Sitemap, robots.txt, dan JSON-LD dibangun di server sehingga setiap versi bahasa terindeks dan tampil sebagai rich result.'
  ]
});
