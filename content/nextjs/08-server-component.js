/* ============================================================
   Pelajaran Next.js — Bab 8: Server Components dan Komposisi Batas Client
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'server-component',
  title: 'Server Components dan Komposisi Batas Client',
  chapter: 'Rendering',
  duration: '12–16 menit',
  intro: [
    'Bayangkan papan bacaan di perpustakaan. Buku-buku tebal (data, query database, logika server) tidak perlu dibawa pulang; kamu cukup duduk di tempat dan membacanya langsung dari rak. <b>Server Component</b> bekerja seperti itu: komponen dieksekusi di server, membaca sumber data apa pun di sana, lalu hanya mengirim hasil tampilannya ke browser.',
    'Masalah nyata: proyek yang menandai hampir seluruh halaman dengan <code>"use client"</code> akhirnya mengirim bundle raksasa, membuka peluang secret bocor, dan tetap harus memanggil API terpisah hanya untuk mengambil data yang sebenarnya bisa dibaca langsung dari database. Sebaliknya, tim yang memaksa semua komponen menjadi server justru terblokir saat ingin membuat tombol suka atau form interaktif.',
    'Di bab ini kamu akan mempelajari React Server Components sebagai default App Router, perbedaan tegas server vs client (lengkap dengan tabel), cara mengakses database dari server, keuntungan dan batasannya, serta strategi komposisi: boundary <code>"use client"</code> sekecil mungkin, Server sebagai parent, Client sebagai child, dan pola <i>children slot</i>. Prasyarat: bab 07 tentang Client Component dan hydration.'
  ],
  objectives: [
    'Menjelaskan cara React Server Component dieksekusi dan apa yang dikirimnya ke browser',
    'Membandingkan Server Component dan Client Component dalam satu tabel per aspek',
    'Mengakses database atau REST API langsung dari Server Component dengan aman',
    'Menempatkan boundary "use client" sekecil mungkin pada komponen yang interaktif',
    'Menerapkan pola composition (children slot) tanpa membungkus Server Component dengan Client Component'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>React Server Components: Default di App Router</h3><p><b>React Server Components (RSC)</b> adalah komponen yang <b>hanya dieksekusi di server</b> — tidak pernah dikirim sebagai JavaScript ke browser. Di App Router, inilah defaultnya: setiap berkas komponen menjadi Server Component kecuali ditandai <code>"use client"</code>. Hasil eksekusinya dikirim sebagai <b>RSC payload</b>: semacam ringkasan UI berupa deskripsi elemen (bukan kode React-nya) yang dipakai server dan browser untuk menyelaraskan tampilan.</p><p>Tiga konsekuensi langsung: (1) kamu bisa menulis <code>async</code> dan <code>await</code> langsung di dalam komponen; (2) kamu bisa mengimpor modul berat (pustaka markdown, pemroses gambar, driver database) tanpa menambah satu byte pun ke bundle browser; (3) secret aman karena kode server tidak pernah meninggalkan server. Sebagai pengaman tambahan, paket <code>server-only</code> membuat build langsung gagal bila modul server ini tidak sengaja diimpor dari Client Component.</p>'
    },
    {
      type: 'example',
      title: 'Server Component yang async: membaca data langsung, bukan lewat API',
      lang: 'tsx',
      output: false,
      code: `// lib/db.ts — modul server-only, tidak akan pernah masuk bundle browser
import 'server-only';
import { db } from './prisma';

export async function getProdukTerbaru() {
  // koneksi database dilakukan di server, tanpa endpoint API tambahan
  return db.produk.findMany({ take: 8, orderBy: { dibuatPada: 'desc' } });
}

// app/produk/page.tsx — Server Component (default), boleh async
import { getProdukTerbaru } from '@/lib/db';

export default async function ProdukPage() {
  const produk = await getProdukTerbaru(); // await langsung di dalam render

  return (
    <main>
      <h1>Produk terbaru</h1>
      {produk.map((p) => (
        <article key={p.id}>
          <h2>{p.nama}</h2>
          <p>{p.deskripsiSingkat}</p>
        </article>
      ))}
    </main>
  );
}`,
      explain: [
        '<code>async</code> di Server Component berarti fungsi render boleh menunggu data; React akan menahan bagian yang belum selesai (lihat Suspense di bab 12).',
        '<code>import \'server-only\'</code> adalah jaring pengaman: bila suatu saat komponen client mengimpor berkas ini, build akan gagal sebelum secret sempat bocor ke browser.',
        'Tidak ada <code>fetch(\'/api/produk\')</code> di sini — jalur data dipendekkan langsung ke database, satu hop lebih sedikit.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Server vs Client: Tabel Perbedaan</h3><p>Gunakan tabel ini sebagai rujukan cepat saat ragu menempatkan sebuah komponen:</p><table><thead><tr><th>Aspek</th><th>Server Component</th><th>Client Component</th></tr></thead><tbody><tr><td><b>Status default</b></td><td>Ya (default App Router)</td><td>Tidak, harus ditandai <code>"use client"</code></td></tr><tr><td><b>Eksekusi</b></td><td>Di server, sekali per request/build</td><td>Di server (HTML awal) lalu di browser (hydration)</td></tr><tr><td><b>Hooks</b></td><td>Tidak ada <code>useState</code>/<code>useEffect</code></td><td>Boleh semua hooks React</td></tr><tr><td><b>Event handling</b></td><td>Tidak bisa <code>onClick</code> dan sejenisnya</td><td>Boleh</td></tr><tr><td><b>Akses database / sumber data server</b></td><td>Langsung lewat kode server</td><td>Tidak langsung; harus lewat API/Server Action</td></tr><tr><td><b>Browser API</b></td><td>Tidak (tidak ada <code>window</code>)</td><td>Boleh</td></tr><tr><td><b>Komponen async</b></td><td>Boleh <code>async function</code></td><td>Tidak untuk pola async RSC</td></tr><tr><td><b>JavaScript ke browser</b></td><td>Tidak dikirim (hanya RSC payload)</td><td>Dikirim dan di-hydration</td></tr><tr><td><b>Cocok untuk</b></td><td>Layout, data fetching, konten, metadata</td><td>Interaktif: form, tombol, widget, modal</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Salah: Client Component membungkus Server Component — Benar: composition dengan children',
      lang: 'tsx',
      output: false,
      code: `// ===== SALAH =====
// components/product-card.tsx
'use client';
import { getProduk } from '@/lib/db'; // ❌ ikut ter-bundle ke browser
                                     // (dengan import 'server-only' → build gagal)

export default function ProductCard({ id }: { id: string }) {
  const produk = getProduk(id); // juga tidak async, dan membuka data mentah
  return <section>{produk.nama}</section>;
}

// ===== BENAR =====
// components/product-card.tsx — client hanya untuk bagian interaktif
'use client';
import { useState } from 'react';

export default function ProductCard({ children }: { children: React.ReactNode }) {
  const [disukai, setDisukai] = useState(false);
  return (
    <article>
      {children} {/* slot ini tetap di-render di server oleh induknya */}
      <button onClick={() => setDisukai(!disukai)}>
        {disukai ? 'Disukai' : 'Suka'}
      </button>
    </article>
  );
}

// app/produk/[id]/page.tsx — Server Component sebagai parent
import { getProduk } from '@/lib/db';
import ProductCard from '@/components/product-card';

export default async function ProdukDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // Next.js 15+: params adalah Promise
  const produk = await getProduk(id);

  return (
    <ProductCard>
      <h1>{produk.nama}</h1>          {/* tetap server: tidak masuk bundle */}
      <p>{produk.deskripsi}</p>
    </ProductCard>
  );
}`,
      explain: [
        'Client Component <b>tidak boleh mengimpor</b> Server Component dan menjadikannya bagian dari UI-nya; semua yang diimpor komponen client otomatis ikut ke bundle browser.',
        'Jalur yang benar adalah kebalikannya: Server Component mengimpor Client Component lalu meneruskan <code>children</code>. Anak yang dikirim dari server tetap dirender di server — inilah yang disebut <b>composition pattern</b>.',
        'Struktur "Server sebagai parent, Client sebagai child" membuat boundary jelas: data dan konten di server, interaksi di client, dan keduanya bertukar lewat props sederhana.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Keuntungan, Batasan, dan Strategi Batas</h3><p><b>Keuntungan Server Components:</b> bundle browser jauh lebih kecil (pustaka berat tidak ikut terkirim), akses langsung ke database tanpa membangun endpoint API tambahan, secret tetap di server, data bisa di-streaming per bagian, dan SEO terisi HTML penuh. <b>Batasannya:</b> tidak ada state, efek, event handler, maupun browser API; tidak bisa menjadi interaktif sendiri; dan setiap dependensi client menular ke seluruh subtree.</p><p>Strategi komposisi yang terbukti di lapangan:</p><ol><li><b>Minimal <code>"use client"</code></b> — mulailah seluruh halaman sebagai Server Component, baru tambahkan directive saat ada kode yang menolak.</li><li><b>Boundary sekecil mungkin</b> — pecah satu halaman raksasa menjadi komponen server besar dengan komponen client kecil di daunnya (tombol, input, dropdown).</li><li><b>Server sebagai parent</b> — halaman dan layout tetap server agar metadata, data, dan konten tetap hemat.</li><li><b>Client sebagai child</b> — komponen interaktif menerima data lewat props dari induk servernya.</li><li><b>Composition (children slot)</b> — bila Client Component butuh menampilkan konten kaya dari server, terima <code>children</code>; jangan mengimpornya.</li></ol><p><b>Jangan pernah</b> membalik pola ini dengan membungkus Server Component di dalam Client Component. Satu-satunya hal yang "terbungkus" dengan aman adalah <code>children</code> yang sudah dirender server.</p>'
    },
    {
      type: 'example',
      title: 'Menurunkan boundary: dari satu "use client" besar menjadi daun kecil',
      lang: 'tsx',
      output: false,
      code: `// ===== SALAH: satu directive mengubah seluruh halaman menjadi client =====
'use client';

export default function DashboardPage() {
  const [filter, setFilter] = useState('semua'); // hanya ini yang butuh client
  return (
    <main>
      <Header />               {/* ikut ke bundle padahal statis */}
      <Statistik />            {/* ikut padahal hasil query database */}
      <Filter value={filter} onChange={setFilter} /> // yang benar-benar butuh
      <TabelProduk filter={filter} /> // datanya tetap harus lewat API
    </main>
  );
}

// ===== BENAR: boundary di titik interaktif terkecil =====
// app/dashboard/page.tsx (Server Component)
import Header from '@/components/header';
import Statistik from '@/components/statistik';
import Filter from '@/components/filter';       // client, kecil
import TabelProduk from '@/components/tabel-produk'; // server

export default async function DashboardPage() {
  const produk = await getProduk(); // data dibaca sekali di server
  return (
    <main>
      <Header />
      <Statistik />
      <Filter />                    {/* hanya filter yang dikirim ke browser */}
      <TabelProduk data={produk} /> {/* data lewat props, bukan fetch ulang */}
    </main>
  );
}`,
      explain: [
        'Versi pertama memaksa React mengunduh dan meng-hydrate seluruh halaman hanya gara-gara satu state filter; versi kedua mengirim beberapa kilobyte untuk filter saja.',
        'Perhatikan data mengalir <b>sekali</b>: diambil di server, diteruskan sebagai props. Client Component tidak perlu (dan tidak boleh) memanggil database sendiri.',
        'Kalau sebuah komponen client ternyata butuh data, terima lewat props dari induk servernya — bukan dengan mengimpor modul database ke dalamnya.'
      ]
    },
    {
      type: 'tip',
      title: 'Uji Batas dengan Impor server-only',
      text: 'Tambahkan <code>import \'server-only\'</code> pada modul yang memuat secret atau koneksi database. Bila suatu saat komponen client tidak sengaja mengimpornya, <code>npm run build</code> langsung gagal dengan pesan jelas. Ini mengubah kesalahan arsitektur yang tadinya muncul sebagai kebocoran data di produksi menjadi error di meja pengembang.'
    },
    {
      type: 'warn',
      title: 'Server Component Bukan Tempat Interaksi',
      text: 'Menempel <code>onClick</code> atau <code>useState</code> di Server Component akan gagal — dan itu memang disengaja, karena React tidak mengirim kode server ke browser untuk menjalankannya. Jangan mencoba mengakalinya dengan <code>dangerouslySetInnerHTML</code> atau skrip inline. Pecah bagian interaktifnya menjadi komponen client kecil, lalu susun ulang dengan pola parent server / child client.'
    },
    {
      type: 'vocab',
      items: [
        ['React Server Component', 'Komponen yang hanya dieksekusi di server dan tidak pernah mengirim JavaScript-nya ke browser.'],
        ['RSC payload', 'Bertukar deskripsi UI antara server dan browser agar DOM, props, dan hook tetap sinkron tanpa kode server.'],
        ['Server Component', 'Istilah praktis untuk komponen tanpa directive "use client"; default di App Router.'],
        ['Client Component', 'Komponen ber-leaf "use client" yang ikut dikirim ke browser dan bisa interaktif.'],
        ['Boundary client', 'Batas tempat modul berpindah dari eksekusi server ke bundle browser; ditaruh serendah mungkin.'],
        ['Composition pattern', 'Pola Server Component mengimpor Client Component lalu meneruskan konten sebagai children.'],
        ['Children slot', 'Prop children yang dirender di server lalu ditempatkan Client Component di titik yang diinginkan.'],
        ['server-only', 'Paket guard yang membuat build gagal bila modul server diimpor dari jalur client.'],
        ['Direct data access', 'Pola membaca database langsung dari Server Component tanpa endpoint API tambahan.'],
        ['Bundle', 'Arsip JavaScript hasil build yang harus diunduh browser; Server Component tidak menambah isinya.'],
        ['Data lewat props', 'Cara memindahkan data dari server ke client: dikirim sebagai props, bukan di-fetch ulang.']
      ]
    }
  ],
  recap: [
    'Server Component adalah default App Router: dieksekusi di server, boleh async, dan hanya mengirim RSC payload ke browser.',
    'Perbedaan inti: server boleh hooks? tidak; event? tidak; database? langsung; client kebalikannya, plus browser API.',
    'Keuntungan utamanya bundle kecil, secret aman, dan akses data langsung tanpa API tambahan — dibayar dengan hilangnya interaktivitas.',
    'Strategi batas: minimal "use client", boundary sekecil mungkin, Server sebagai parent, Client sebagai child.',
    'Pola composition (children slot) adalah cara menampilkan konten server di dalam Client Component tanpa mengimpornya.',
    'Jangan pernah membungkus Server Component dengan Client Component; tambahkan import server-only agar pelanggaran tertangkap saat build.'
  ]
});
