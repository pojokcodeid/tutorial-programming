/* ============================================================
   Pelajaran Next.js — Bab 9: CSR, SSR, SSG, ISR, dan Streaming
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'strategi-rendering',
  title: 'CSR, SSR, SSG, ISR, dan Streaming',
  chapter: 'Rendering',
  duration: '12–16 menit',
  intro: [
    'Bayangkan sebuah warung makan. <b>CSR</b> seperti pengunjung yang duduk dulu lalu menunggu pramusaji mengambil pesanan ke dapur — mejanya tampak lengkap hanya setelah semua tiba. <b>SSR</b> seperti masakan yang dimasak begitu pesanan datang, sehingga hidangan langsung tersaji. <b>SSG</b> seperti katering yang menyiapkan ratusan bungkusan malam sebelum acara, dan <b>ISR</b> menulis ulang bungkusan itu tiap jam tanpa mengulang seluruh persiapan. <b>Streaming</b> menambahkan satu trik: sup disajikan lebih dulu, lauk menyusul begitu matang.',
    'Masalah nyata di lapangan: satu tim memilih strategi secara asal, lalu halaman katalog tampil kosong selama dua detik sebelum isi muncul (CLS melonjak, pengunjung pergi), artikel blog tidak terindeks karena kontennya baru diambil browser, atau server produksi menangis karena semua rute dipaksa render ulang setiap request padahal isinya jarang berubah. Sebaliknya, halaman yang dibekukan total menampilkan harga lama setelah promo berakhir.',
    'Di bab ini kamu akan mempelajari kelima strategi beserta trade-off-nya, cara App Router menentukan route menjadi <i>static</i> atau <i>dynamic</i> (termasuk konfigurasi paksa dan perubahan default caching di Next.js 15), praktik membandingkan lima pendekatan halaman dari sisi loading, network, SEO, performa, beban server, dan UX, serta mini project <b>Blog Website</b> dengan homepage, detail slug, generateStaticParams, metadata, loading skeleton, dan not-found.'
  ],
  objectives: [
    'Menjelaskan perbedaan CSR, SSR, SSG, ISR, dan streaming SSR beserta trade-off masing-masing',
    'Menentukan apakah satu route dirender static atau dynamic pada Next.js 15+',
    'Membandingkan lima pendekatan halaman dari sisi loading, network, SEO, performa, beban server, dan UX',
    'Menerapkan generateStaticParams, metadata, loading skeleton, dan not-found pada Blog Website',
    'Memilih strategi rendering berdasarkan sifat data, bukan kebiasaan tim'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Lima Strategi, Satu Tujuan: Konten Tepat Waktu</h3><p>Berbeda istilah, satu pertanyaan yang sama: <b>kapan HTML untuk halaman ini dibuat, dan dari mana datanya?</b></p><ul><li><b>CSR (Client-Side Rendering)</b> — browser mengunduh shell kosong, lalu JavaScript mengambil data dan mengisi halaman. Server tidak mengirim konten; SEO dan first paint bergantung pada kecepatan JS.</li><li><b>SSR (Server-Side Rendering)</b> — server merender halaman pada <i>setiap request</i> dengan data terbaru, lalu browser meng-hydrate. Segar selalu, tetapi beban server ikut naik.</li><li><b>SSG (Static Site Generation)</b> — HTML dibuat sekali saat <code>next build</code> dan disajikan dari CDN. Tercepat dan termudah di-scale, tetapi konten membeku sampai build berikutnya.</li><li><b>ISR (Incremental Static Regeneration)</b> — SSG yang boleh menulis ulang diri sendiri pada interval tertentu atau lewat invalidasi on-demand, tanpa build ulang penuh.</li><li><b>Streaming SSR</b> — server mengirim HTML bertahap: shell dan bagian yang sudah siap dikirim lebih dulu, bagian yang menunggu data menyusul lewat Suspense boundary.</li></ul><p>Di App Router, kategori besarnya hanya dua: <b>static rendering</b> (hasilnya dibagikan ke semua pengunjung, dirender sekali) dan <b>dynamic rendering</b> (dirender ulang per request karena membaca data personal atau waktu nyata). CSR, SSG, dan ISR berada di sisi static; SSR per-request dan streaming yang membaca data segar berada di sisi dynamic — keduanya bisa dipadukan dalam satu halaman.</p>'
    },
    {
      type: 'example',
      title: 'Menentukan static vs dynamic: otomatis, konfigurasi, dan paksaan',
      lang: 'tsx',
      output: false,
      code: `// ===== OTOMATIS: Next.js memutuskan dari isi route =====
// app/harga/page.tsx — tidak ada dynamic function → static saat build
import { getHarga } from '@/lib/harga';

export const revalidate = 3600; // ISR: bangun ulang tiap 1 jam
export default async function HargaPage() {
  const harga = await getHarga(); // hasilnya dibekukan, lalu diregenerasi
  return <main>{harga.map((h) => <p key={h.id}>{h.nama}: {h.harga}</p>)}</main>;
}

// app/akun/page.tsx — membaca cookies/headers → otomatis dynamic
import { cookies } from 'next/headers';

export default async function AkunPage() {
  const store = await cookies();           // Next.js 15+: cookies() adalah Promise
  const token = store.get('token')?.value;
  return <main>Status: {token ? 'login' : 'belum'}</main>;
}

// ===== PAKSAAN EKSPLISIT lewat route segment config =====
export const dynamic = 'force-dynamic';  // render ulang tiap request
export const dynamic = 'force-static';   // abaikan sinyal dynamic saat build
export const fetchCache = 'force-no-store'; // jangan simpan fetch ke Data Cache

// ===== Pemindaian cepat di production build =====
// $ npm run build
// ├ ○ /harga        Revalidate: 3600s
// ├ ● /posts/[slug] SSG: 12 rute dari generateStaticParams
// └ ƒ /akun         Dynamic (uses cookies)`,
      explain: [
        'Aturannya: membaca <code>cookies()</code>, <code>headers()</code>, <code>searchParams</code>, atau <code>connection()</code> membuat route menjadi dynamic secara otomatis; tanpa itu, halaman yang hanya memakai fetch bisa menjadi static.',
        'Baris terakhir pada contoh adalah cara paling jujur memverifikasi keputusanmu: keluaran <code>next build</code> menandai tiap rute dengan <b>○ static</b>, <b>● SSG</b>, atau <b>ƒ dynamic</b>. Selalu periksa ini setelah menambah fungsi baru.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Praktik: Membandingkan Lima Pendekatan Halaman</h3><p>Roadmap tahap 2 meminta kamu membangun halaman yang sama dengan lima cara lalu mengukurnya. Misalnya halaman berita yang datanya berubah tiap menit. Lima kandidatnya: <b>(1) client-side fetching</b> — komponen client mengambil data sendiri; <b>(2) server-side fetching</b> — Server Component mengambil data per request; <b>(3) static</b> — dibekukan saat build; <b>(4) dynamic</b> — dirender per request dengan fungsi dynamic; <b>(5) revalidation</b> — static yang diperbarui berkala atau on-demand. Jalankan kelimanya di device yang sama, buka tab Network dan Lighthouse, lalu isi tabel perbandingan berikut sebagai dasar keputusanmu.</p><table class="vocab"><tr><th>Aspek</th><th>1 · Client fetch</th><th>2 · Server fetch</th><th>3 · Static</th><th>4 · Dynamic</th><th>5 · Revalidation</th></tr><tr><td><b>Loading</b></td><td>Terlihat: ada spinner/skeleton setelah halaman kosong</td><td>Tidak terlihat, data ikut HTML pertama</td><td>Tidak ada, langsung siap</td><td>Tidak terlihat, menunggu server</td><td>Tidak ada; konten berumur maksimal interval</td></tr><tr><td><b>Network request</b></td><td>2 tahap: dokumen lalu API dari browser</td><td>1 tahap; API dipanggil server, browser hanya menerima HTML</td><td>Tidak ada request data saat kunjungan</td><td>Request server per kunjungan</td><td>Request server hanya saat regenerasi</td></tr><tr><td><b>SEO</b></td><td>Lemah: crawler sering tidak mengeksekusi JS</td><td>Kuat: HTML lengkap</td><td>Kuat dan paling stabil</td><td>Kuat, tergantung kecepatan server</td><td>Kuat</td></tr><tr><td><b>Performance</b></td><td>First paint cepat, konten menyusul (CLS riskan)</td><td>TTFB lebih tinggi, konten utuh</td><td>TTFB terendah, cache CDN</td><td>TTFB mengikuti beban server</td><td>Hampir seperti static</td></tr><tr><td><b>Server workload</b></td><td>Rendah (data lewat API), API tetap bekerja</td><td>Tinggi: render + query per request</td><td>Nol saat runtime</td><td>Tinggi dan tidak merata saat ramai</td><td>Rendah: kerja sesaat tiap interval</td></tr><tr><td><b>UX</b></td><td>Shell dulu, lalu isi berkedip; jelek untuk artikel</td><td>Konten utuh sejak awal</td><td>Instan, tetapi bisa basi</td><td>Konten benar selalu, sedikit lebih lambat</td><td>Konten cukup segar dengan biaya rendah</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Lima versi halaman berita dalam satu berkas panduan',
      lang: 'tsx',
      output: false,
      code: `// ===== 1) CLIENT-SIDE FETCHING (CSR) =====
'use client';
import { useEffect, useState } from 'react';

export default function BeritaClient() {
  const [items, setItems] = useState<string[]>([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    fetch('https://api.example.com/news')
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((d) => { setItems(d); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, []);

  if (status === 'loading') return <p>Memuat berita…</p>; // skeleton manual
  if (status === 'error') return <p>Gagal memuat. Coba lagi.</p>;
  return <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

// ===== 2) SERVER-SIDE FETCHING per request =====
export const dynamic = 'force-dynamic';
export default async function BeritaServer() {
  const res = await fetch('https://api.example.com/news', { cache: 'no-store' });
  if (!res.ok) throw new Error('Gagal memuat berita'); // diteruskan ke error.tsx
  const items = await res.json();
  return <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

// ===== 3) STATIC: dibekukan saat build =====
export default async function BeritaStatis() {
  const res = await fetch('https://api.example.com/news'); // hasil build dibekukan
  const items = await res.json();
  return <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

// ===== 4) DYNAMIC: ada dynamic function, render ulang tiap request =====
import { headers } from 'next/headers';
export default async function BeritaPerRequest() {
  const h = await headers(); // membaca header → route otomatis dynamic
  const agent = h.get('user-agent') ?? '-';
  const res = await fetch('https://api.example.com/news', { cache: 'no-store' });
  return <p>Data untuk {agent}</p>;
}

// ===== 5) REVALIDATION (ISR): segar tiap 60 detik =====
export const revalidate = 60;
export default async function BeritaRevalidasi() {
  const res = await fetch('https://api.example.com/news', { next: { revalidate: 60 } });
  const items = await res.json();
  return <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}`,
      explain: [
        'Perhatikan hanya versi 1 yang membutuhkan state, efek, dan penanganan error manual — itulah beban CSR yang sering dilupakan. Versi 2–5 menyerahkan error ke <code>error.tsx</code> dan loading ke <code>loading.tsx</code> bila kamu menyediakannya.',
        'Versi 3 dan 5 terlihat hampir sama; bedanya <b>siapa yang membayar</b>: versi 3 tidak ada biaya runtime sama sekali, versi 5 membayar regenerasi berkala — dan hasilnya bisa disajikan dari cache sambil diperbarui di latar belakang.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Streaming SSR dan Partial Rendering</h3><p><b>Streaming SSR</b> mengubah kontrak antara server dan browser: server tidak menunggu seluruh halaman selesai, melainkan mengirim HTML begitu setiap bagian siap. Kuncinya adalah <b>Suspense boundary</b> (dibahas tuntas di bab 12): komponen yang belum selesai menahan hanya dirinya sendiri, sementara header, navigasi, dan konten lain sudah terbang ke pengguna. Hasilnya TTFB turun drastis karena halaman pertama tidak lagi digantung oleh query terlambat.</p><p><b>Partial rendering</b> adalah efek samping yang menguntungkan: pada navigasi antar route, Next.js hanya merender ulang bagian yang berubah — layout yang sama dipertahankan dan tidak dibangun ulang, sehingga pindah halaman terasa instan. Kombinasi keduanya berarti kamu boleh menulis data fetching yang lambat tanpa mengorbankan seluruh halaman: bungkus bagian lambat dengan <code>&lt;Suspense&gt;</code>, sediakan skeleton, dan biarkan sisanya tampil lebih dulu.</p>'
    },
    {
      type: 'example',
      title: 'Mini Project Blog Website: homepage statis, detail slug, skeleton, dan 404',
      lang: 'tsx',
      output: false,
      code: `// Struktur:
// app/
// ├── page.tsx               homepage (ISR)
// ├── loading.tsx            skeleton untuk seluruh route
// ├── not-found.tsx          halaman 404
// └── posts/[slug]/
//     └── page.tsx           detail dynamic slug (SSG + generateStaticParams)

// app/page.tsx
import Link from 'next/link';
import { getAllPosts } from '@/lib/posts';

export const revalidate = 300; // daftar artikel segar tiap 5 menit
export const metadata = {
  title: 'Blog Belajar Next.js',
  description: 'Artikel tentang rendering, data fetching, dan caching.',
};

export default async function HomePage() {
  const posts = await getAllPosts();
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1>Artikel Terbaru</h1>
      <ul className="grid gap-4 sm:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={'/posts/' + p.slug}>{p.title}</Link>
            <p>{p.excerpt}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}

// app/posts/[slug]/page.tsx — Next.js 15+: params adalah Promise
import { notFound } from 'next/navigation';
import { getAllPosts, getPostBySlug } from '@/lib/posts';

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug })); // 12 HTML dibuat saat build
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: 'Artikel tidak ditemukan' };
  return { title: post.title, description: post.excerpt }; // SEO per artikel
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound(); // memicu not-found.tsx
  return (
    <article className="prose mx-auto max-w-3xl px-4 py-8">
      <h1>{post.title}</h1>
      <p>{post.publishedAt}</p>
      <div>{post.content}</div>
    </article>
  );
}`,
      explain: [
        '<code>generateStaticParams</code> mendaftarkan semua slug saat build sehingga artikel menjadi SSG; slug yang tidak dikenal pada runtime jatuh ke <code>notFound()</code> dan halaman 404 buatanmu.',
        'Layout memakai <code>max-w-3xl</code> plus kelas <code>sm:grid-cols-2</code> agar homepage menjadi dua kolom di layar lebar dan satu kolom di ponsel — inilah bagian <i>responsive</i> dari spek mini project. Skeleton-nya tinggal kamu isi di <code>loading.tsx</code>.'
      ]
    },
    {
      type: 'tip',
      title: 'Pilih Berdasarkan Sifat Data, Bukan Selera',
      text: 'Aturan praktis: data pribadi (profil, keranjang, dashboard) → dynamic; artikel, dokumentasi, katalog yang berubah menit → revalidation; halaman promosi yang berubah per kampanye → static dengan rebuild terjadwal; data harga/saham nyata → dynamic atau streaming. Bila ragu, mulailah dari yang paling murah (static/revalidation), lalu turunkan ke dynamic hanya setelah ada alasan terukur di <code>next build</code> atau Lighthouse.'
    },
    {
      type: 'warn',
      title: 'Perubahan Default Caching Antarversi Next.js',
      text: 'Jangan menyalin tutorial lama tanpa memeriksa versinya. Pada Next.js 14, <code>fetch</code> di-cache secara default; pada <b>Next.js 15+, fetch tidak lagi di-cache secara default</b>, Route Handler GET juga tidak di-cache default, dan <code>params</code>/<code>searchParams</code> berubah menjadi Promise. Artinya cache sekarang harus di-opt-in secara eksplisit (lihat bab 11), dan kode yang mengandalkan caching otomatis dari era lama bisa tiba-tiba menembak API di setiap request. Selalu sematkan catatan versi pada keputusan caching timmu.'
    },
    {
      type: 'vocab',
      items: [
        ['CSR', 'Client-Side Rendering: browser mengambil data dan mengisi halaman lewat JavaScript setelah dokumen dimuat.'],
        ['SSR', 'Server-Side Rendering: server merender halaman pada setiap request dengan data terbaru.'],
        ['SSG', 'Static Site Generation: HTML dibuat sekali saat build dan disajikan tanpa render ulang.'],
        ['ISR', 'Incremental Static Regeneration: static yang menulis ulang diri secara berkala atau on-demand tanpa build penuh.'],
        ['Streaming SSR', 'Server mengirim HTML bertahap per bagian melalui Suspense boundary alih-alih menunggu seluruh halaman selesai.'],
        ['Partial rendering', 'Saat navigasi, hanya route segment yang berubah yang dirender ulang; layout bersama dipertahankan.'],
        ['Static rendering', 'Route yang dirender sekali dan hasilnya dibagikan ke semua pengunjung.'],
        ['Dynamic rendering', 'Route yang dirender ulang pada setiap request karena membaca data waktu nyata atau personal.'],
        ['Route segment config', 'Ekspor seperti dynamic, revalidate, dan fetchCache yang mengatur perilaku render satu segmen route.'],
        ['generateStaticParams', 'Fungsi yang mendaftarkan kombinasi params untuk diprarendir saat build.'],
        ['TTFB', 'Time to First Byte: waktu sampai byte pertama HTML tiba; streaming menurunkannya dengan mengirim shell lebih dulu.'],
        ['Hydration', 'Proses React membuat HTML hasil render server menjadi interaktif di browser.']
      ]
    }
  ],
  recap: [
    'Kelima strategi berbeda pada satu hal: kapan HTML dibuat dan dari mana datanya — CSR per-browser, SSR per-request, SSG saat build, ISR menulis ulang berkala, streaming mengirim bertahap.',
    'App Router pada dasarnya memilih antara static dan dynamic; cookies, headers, dan searchParams otomatis membuat route menjadi dynamic.',
    'Periksa keputusan render dengan keluaran next build: tanda ○, ●, dan ƒ memberi tahu strategi nyata tiap rute.',
    'Membandingkan lima pendekatan menunjukkan trade-off jujur: CSR kaya state tapi lemah di SEO, static tercepat tapi berisiko basi, dynamic selalu segar tapi membebani server.',
    'Streaming SSR dan partial rendering memungkinkan bagian lambat menyusul tanpa menahan seluruh halaman.',
    'Mini project Blog memakai ISR untuk homepage, generateStaticParams untuk slug statis, generateMetadata untuk SEO, loading.tsx untuk skeleton, dan notFound() untuk 404.'
  ]
});
