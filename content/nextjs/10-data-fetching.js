/* ============================================================
<<<<<<< HEAD
<<<<<<< HEAD
   Pelajaran Next.js — 10: Data Fetching: Server, Client & Pola Request
   (Roadmap Tahap 3.1 & 3.2 — bab Data Fetching & Mutation)
=======
   Pelajaran Next.js — Bab 10: Data Fetching pada Server dan Client
>>>>>>> origin/main
=======
   Pelajaran Next.js — 10: Data Fetching: Server, Client & Pola Request
   (Roadmap Tahap 3.1 & 3.2 — bab Data Fetching & Mutation)
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'data-fetching',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  title: 'Data Fetching: Server, Client & Pola Request',
  chapter: 'Data Fetching & Mutation',
  duration: '15 menit',
  intro: [
    `Bayangkan kamu punya dua cara mengambil laundry: datang langsung ke konter sambil menunggu, atau memesan lewat aplikasi yang mengantar setelah kamu tiba di rumah. <b>App Router memberi pilihan serupa untuk data</b>: mengambilnya di server ketika halaman dirender (Server Component), atau di browser setelah ada interaksi pengguna (Client Component). Pilihan ini menentukan kecepatan tampil, ukuran JavaScript yang dikirim, dan di mana kamu menangani error.`,
    `<b>Di server kamu cukup menulis await fetch(...) di dalam komponen async</b> — tanpa useEffect dan tanpa state loading manual, karena Next.js sudah menyiapkan loading.tsx dan Suspense untuk status menunggu. <b>Di client</b>, fetch harus dipicu efek atau event, sehingga kamu mengelola loading dan error sendiri. Kamu juga akan membaca opsi fetch seperti next: { revalidate, tags } yang jadi bahan bakar pelajaran Caching &amp; Revalidation berikutnya.`,
    `Pelajaran ini menyelesaikan tiga penyebab aplikasi terasa lambat: waterfall akibat await berurutan, penanganan error yang setengah-setengah, dan integrasi REST API yang tidak memeriksa status respons. Semua contoh memakai pola App Router Next.js 15/16 — ingat, params dan searchParams adalah Promise yang harus di-await.`
  ],
  objectives: [
    'Menulis <code>fetch</code> async di Server Component lengkap dengan pemeriksaan status dan penanganan error',
    'Membaca data di Client Component dengan <code>useEffect</code> beserta state loading, error, dan pembersihan efek',
    'Membedakan waterfall berantai, <code>Promise.all</code>, dan dependent fetching, lalu memilih pola yang tepat',
    'Mengintegrasikan REST API (eksternal maupun Route Handler sendiri) serta membaca opsi <code>next: { revalidate, tags }</code>'
<<<<<<< HEAD
=======
  title: 'Data Fetching pada Server dan Client',
  chapter: 'Data Fetching',
  duration: '12–16 menit',
  intro: [
    'Bayangkan kamu membangun dapur restoran. Mengambil bahan dari gudang sendiri (Server Component membaca database) jauh lebih cepat daripada mengirim pramusaji ke pasar setiap kali ada pesanan (Client Component memanggil API). Namun ada kalanya pramusaji memang harus pergi: saat pengguna mengetik di kolom pencarian dan hasilnya harus berubah seketika di depan mata.',
    'Masalah nyata yang paling sering dijumpai: komponen yang langsung memakai <code>data.map()</code> padahal data masih <code>null</code> (layar putih saat pertama kali dibuka), tiga fetch berurutan yang membuat halaman menunggu 3 detik padahal bisa 1 detik, API rahasia yang tidak sengaja ikut terkirim ke browser karena di-fetch dari komponen client, dan error jaringan yang tidak tertangani sehingga pengguna hanya melihat halaman kosong tanpa penjelasan.',
    'Di bab ini kamu akan mempelajari perbedaan fetch di Server vs Client Component, pola async Server Component untuk REST API eksternal, error handling dan loading state yang benar, serta kunci performa: sequential vs parallel dengan <code>Promise.all</code>, dependent fetching, waterfall request, dan streaming data. Prasyarat: bab 07–08 tentang Client dan Server Components.'
  ],
  objectives: [
    'Menempatkan fetch pada Server atau Client Component berdasarkan kebutuhan halaman',
    'Menangani error HTTP dan status 404 dengan error.tsx serta notFound()',
    'Mengubah waterfall request menjadi parallel dengan Promise.all tanpa memutus ketergantungan data',
    'Membedakan dependent fetching yang wajib berurutan dari fetch independen yang bisa diparalelkan',
    'Menyediakan loading state yang aman: skeleton di server, status state di client'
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
      html: `<h3>Dua tempat mengambil data (dan aturan mainnya)</h3><p>Di App Router, semua komponen default-nya adalah Server Component. Artinya kamu bisa menulis <code>async</code> dan <code>await</code> langsung di badan komponen — tanpa <code>useEffect</code>, tanpa <code>useState</code> untuk status memuat. Data langsung diambil saat request dirender, dan JavaScript untuk mengambilnya tidak pernah dikirim ke browser.</p><table><thead><tr><th>Aspek</th><th>Server Component</th><th>Client Component</th></tr></thead><tbody><tr><td>Kapan dijalankan</td><td>Saat request dirender di server</td><td>Setelah halaman termuat, saat efek atau event</td></tr><tr><td>Cara memicu</td><td><code>await fetch()</code> di badan komponen</td><td><code>useEffect</code> atau handler event</td></tr><tr><td>Status menunggu</td><td><code>loading.tsx</code> / <code>&lt;Suspense&gt;</code></td><td><code>useState</code> manual</td></tr><tr><td>Status error</td><td><code>error.tsx</code> atau try/catch lokal</td><td><code>try/catch</code> lalu setState error</td></tr><tr><td>Cocok untuk</td><td>Data publik, data untuk SEO, data yang wajib ada saat HTML dibuat</td><td>Data pribadi setelah login, pencarian instan, polling</td></tr><tr><td>Biaya bundle</td><td>Logika fetch tidak masuk browser</td><td>Ikut terkirim dan dieksekusi di browser</td></tr></tbody></table><p>Aturan praktisnya satu kalimat: <b>kalau datanya dibutuhkan untuk menggambar halaman, ambil di server; kalau reaksinya terhadap aksi pengguna di browser, baru ambil di client.</b> Di server kamu juga boleh langsung memanggil ORM seperti Prisma atau Drizzle — tidak perlu repot memanggil Route Handler milikmu sendiri lewat HTTP, itu hanya menambah satu lapis waterfall.</p>`
    },
    {
      type: 'example',
      title: 'Server Component: fetch async, cek status, tangkap error',
      lang: 'tsx',
      output: false,
      code: `// app/produk/page.tsx — komponen halaman yang boleh async
async function ambilProduk() {
  const res = await fetch('https://api.tokoku.com/products', {
    next: { tags: ['products'], revalidate: 60 }
  });
  if (!res.ok) throw new Error('API produk merespons ' + res.status);
  return res.json();
}

export default async function ProdukPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = '' } = await searchParams; // Next 15+: Promise, wajib di-await

  let produk: { id: string; name: string }[] = [];
  let galat: string | null = null;

  try {
    const semua = await ambilProduk();
    produk = q
      ? semua.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
      : semua;
  } catch (err) {
    galat = err instanceof Error ? err.message : 'Kesalahan tak dikenal';
  }

  if (galat) return <p role="alert">{galat}</p>;

  return (
    <main>
      <h1>Produk{q ? ' — ' + q : ''}</h1>
      <ul>
        {produk.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
      {produk.length === 0 && <p>Tidak ada hasil untuk pencarianmu.</p>}
    </main>
  );
}`,
      explain: [
        '<code>fetch</code> tidak pernah melempar error untuk status HTTP 404 atau 500 — ia tetap dianggap sukses. Karena itu pemeriksaan <code>if (!res.ok) throw</code> adalah kewajiban, bukan gaya penulisan.',
        '<code>searchParams</code> pada Next 15/16 adalah <code>Promise</code> dan harus di-<code>await</code>; pola yang sama berlaku untuk <code>params</code>, <code>cookies()</code>, dan <code>headers()</code>.',
        '<code>try/catch</code> di sini memilih fallback lokal: pesan error tampil persis di tempat datanya seharusnya berada, tanpa mengganti seluruh halaman.',
        'Bila kamu membiarkan error menyebar keluar komponen, <code>error.tsx</code> di folder yang sama yang menangkapnya dan menampilkan tombol coba lagi — keduanya sah, pilih sesuai seberapa parah dampaknya.',
        'Opsi <code>next: { tags: [\'products\'], revalidate: 60 }</code> menandai hasil fetch agar bisa dicache dan diinvalidasi; detailnya di pelajaran Caching &amp; Revalidation.'
      ]
    },
    {
      type: 'example',
      title: 'Client Component: useEffect, loading, error, dan cleanup',
      lang: 'tsx',
      output: false,
      code: `'use client';

import { useEffect, useState } from 'react';

type Notifikasi = { id: number; message: string; read: boolean };

export default function PanelNotifikasi() {
  const [items, setItems] = useState<Notifikasi[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const ctrl = new AbortController();

    async function muat() {
      try {
        const res = await fetch('/api/notifications', { signal: ctrl.signal });
        if (!res.ok) throw new Error('Status ' + res.status);
        setItems(await res.json());
        setStatus('ready');
      } catch (err) {
        const e = err as Error;
        if (e.name !== 'AbortError') setStatus('error');
      }
    }

    muat();
    return () => ctrl.abort();
  }, []);

  if (status === 'loading') return <p>Memuat notifikasi...</p>;
  if (status === 'error') return <p role="alert">Gagal memuat notifikasi. Muat ulang halaman.</p>;

  return (
    <ul>
      {items.map((n) => (
        <li key={n.id}>{(n.read ? '[x] ' : '[ ] ') + n.message}</li>
<<<<<<< HEAD
=======
      html: '<h3>Di Mana Seharusnya Kode fetch Ini Hidup?</h3><p><b>Server-side fetching</b> berjalan di Server Component: boleh <code>async/await</code>, bisa membaca database langsung, secret tetap aman, dan hasilnya ikut HTML pertama sehingga tidak ada jeda kosong. <b>Client-side fetching</b> berjalan setelah halaman tampil: dibutuhkan bila datanya reaktif terhadap interaksi pengguna (pencarian instan, infinite scroll, notifikasi) atau bila tidak ada server di tengah. Pilihannya bukan soal selera, melainkan <b>siapa yang membutuhkan data dan kapan</b>.</p><table class="vocab"><tr><th>Aspek</th><th>Fetch di Server Component</th><th>Fetch di Client Component</th></tr><tr><td><b>Saat berjalan</b></td><td>Saat request masuk, sebelum HTML dikirim</td><td>Setelah JavaScript terunduh dan ter-hydration</td></tr><tr><td><b>Penanganan loading</b></td><td><code>loading.tsx</code> / Suspense boundary otomatis</td><td>State manual: loading, error, kosong</td></tr><tr><td><b>Penanganan error</b></td><td><code>throw</code> → <code>error.tsx</code>; 404 → <code>notFound()</code></td><td><code>try/catch</code> → tampilkan pesan + tombol ulang</td></tr><tr><td><b>Secret &amp; API key</b></td><td>Aman, tidak meninggalkan server</td><td>Wajib memakai variabel <code>NEXT_PUBLIC_*</code>; rahasia bocor</td></tr><tr><td><b>SEO</b></td><td>HTML sudah berisi konten</td><td>Konten muncul setelah JS; crawler bisa kehilangan</td></tr><tr><td><b>Cocok untuk</b></td><td>Halaman, artikel, daftar, data awal dashboard</td><td>Search-as-you-type, filter reaktif, polling, live update</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Fetch di client vs fetch di server: kegagalan tanpa state vs error yang tertangani',
      lang: 'tsx',
      output: false,
      code: `// ===== SALAH: tanpa loading, tanpa error handling =====
'use client';
import { useEffect, useState } from 'react';

export default function ProdukList() {
  const [produk, setProduk] = useState(null);
  useEffect(() => {
    fetch('/api/produk')
      .then((res) => res.json())      // res.ok tidak diperiksa
      .then(setProduk);                // gagal → tetap null
  }, []);

  return <ul>{produk.map((p) => <li key={p.id}>{p.nama}</li>)}</ul>;
  //                      ^^ TypeError: produk.map bukan fungsi → layar putih
}

// ===== BENAR: Server Component, cek status, serahkan error ke error.tsx =====
import { notFound } from 'next/navigation';

async function getProduk() {
  const res = await fetch('https://dummyjson.com/products?limit=8', {
    cache: 'no-store', // contoh data yang harus selalu segar
  });
  if (res.status === 404) notFound();          // → not-found.tsx
  if (!res.ok) throw new Error('Gagal memuat produk: HTTP ' + res.status);
  return res.json();
}

export default async function ProdukPage() {
  const data = await getProduk();              // tunggu sekali, hasil ikut HTML
  return (
    <ul>
      {data.products.map((p) => (
        <li key={p.id}>{p.title}</li>
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      ))}
    </ul>
  );
}`,
      explain: [
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
        'Di Client Component kamu tidak boleh menulis <code>await</code> di badan fungsi — komponen dirender ulang tiap state berubah, bukan menunggu. Fetch dipindahkan ke <code>useEffect</code> yang berjalan setelah komponen terpasang di DOM.',
        'Tiga state (<code>loading</code>, <code>ready</code>, <code>error</code>) menggantikan <code>loading.tsx</code> dan <code>error.tsx</code> yang hanya dimiliki jalur server; inilah alasan client fetching terasa lebih banyak boilerplate.',
        '<code>AbortController</code> membatalkan request saat komponen dilepas — penting di development karena React Strict Mode sengaja memasang dan melepas komponen dua kali.',
        'Jangan lupa array dependensi <code>[]</code>: tanpanya efek berjalan setiap render dan API-mu dipanggil berulang tanpa henti.'
<<<<<<< HEAD
=======
        'Versi client membutuhkan tiga penjaga yang sering terlupa: cek <code>res.ok</code>, sediakan state loading, dan tangkap error. Tanpa ketiganya, kegagalan jaringan berubah menjadi crash yang tidak bisa dipahami pengguna.',
        'Versi server menulis pemeriksaan sekali di fungsi helper; setiap kegagalan <code>throw</code> akan ditangkap boundary <code>error.tsx</code> terdekat, dan 404 diarahkan ke halaman not-found — tidak ada satu pun state manual yang perlu dikelola.'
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
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 360" width="760" role="img" aria-label="Tiga pola pengambilan data: waterfall berurutan berjumlah 1800 milidetik, Promise.all yang berjalan serentak berjumlah 600 milidetik, dan dependent fetching yang wajar berantai berjumlah 900 milidetik">
        <text x="380" y="32" class="u-title" text-anchor="middle">Tiga pola mengambil data dalam satu halaman</text>
        <rect x="16" y="52" width="232" height="270" rx="10" class="u-box"/>
        <text x="132" y="80" class="u-title" text-anchor="middle">Waterfall (await berurutan)</text>
        <rect x="32" y="96" width="200" height="36" rx="6" class="u-hd"/>
        <text x="132" y="119" class="u-lbl" text-anchor="middle">1 · fetch profil → 600 ms</text>
        <line x1="132" y1="132" x2="132" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="32" y="154" width="200" height="36" rx="6" class="u-box"/>
        <text x="132" y="177" class="u-lbl" text-anchor="middle">2 · fetch proyek → 600 ms</text>
        <line x1="132" y1="190" x2="132" y2="208" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="32" y="212" width="200" height="36" rx="6" class="u-box"/>
        <text x="132" y="235" class="u-lbl" text-anchor="middle">3 · fetch notifikasi → 600 ms</text>
        <line x1="132" y1="248" x2="132" y2="266" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="32" y="270" width="200" height="36" rx="6" class="u-hl"/>
        <text x="132" y="293" class="u-lbl" text-anchor="middle">total → 1800 ms</text>
        <text x="132" y="344" class="u-lbl" text-anchor="middle">waktu ditambahkan terus</text>
        <rect x="264" y="52" width="232" height="270" rx="10" class="u-box"/>
        <text x="380" y="80" class="u-title" text-anchor="middle">Paralel (Promise.all)</text>
        <rect x="280" y="96" width="200" height="36" rx="6" class="u-hd"/>
        <text x="380" y="119" class="u-lbl" text-anchor="middle">3 fetch dimulai serentak</text>
        <line x1="380" y1="132" x2="380" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="280" y="154" width="200" height="24" rx="4" class="u-box"/>
        <text x="380" y="171" class="u-lbl" text-anchor="middle">profil · 600 ms</text>
        <rect x="280" y="186" width="200" height="24" rx="4" class="u-box"/>
        <text x="380" y="203" class="u-lbl" text-anchor="middle">proyek · 600 ms</text>
        <rect x="280" y="218" width="200" height="24" rx="4" class="u-box"/>
        <text x="380" y="235" class="u-lbl" text-anchor="middle">notifikasi · 600 ms</text>
        <line x1="380" y1="246" x2="380" y2="262" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="280" y="266" width="200" height="36" rx="6" class="u-hl"/>
        <text x="380" y="289" class="u-lbl" text-anchor="middle">total → 600 ms</text>
        <text x="380" y="344" class="u-lbl" text-anchor="middle">= request terlama, bukan jumlahnya</text>
        <rect x="512" y="52" width="232" height="270" rx="10" class="u-box"/>
        <text x="628" y="80" class="u-title" text-anchor="middle">Dependent (data bersambung)</text>
        <rect x="528" y="96" width="200" height="36" rx="6" class="u-hd"/>
        <text x="628" y="119" class="u-lbl" text-anchor="middle">1 · fetch /users/42 → 400 ms</text>
        <line x1="628" y1="132" x2="628" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="528" y="154" width="200" height="36" rx="6" class="u-box"/>
        <text x="628" y="177" class="u-lbl" text-anchor="middle">2 · orders butuh userId → 500 ms</text>
        <line x1="628" y1="190" x2="628" y2="208" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="528" y="212" width="200" height="36" rx="6" class="u-hl"/>
        <text x="628" y="235" class="u-lbl" text-anchor="middle">total → 900 ms</text>
        <text x="628" y="344" class="u-lbl" text-anchor="middle">berantai karena memang bergantung</text>
        <text x="380" y="356" class="u-lbl" text-anchor="middle">Promise.all hanya untuk data yang benar-benar independen</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 10.1</b> — Waterfall menghitung waktu, Promise.all mengambil yang terlama, dependent fetching tetap berantai karena ketergantungannya nyata</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Berantai vs paralel vs bergantung (termasuk hybrid yang benar)',
      lang: 'typescript',
      output: false,
      code: `// SALAH untuk data independen: waterfall buatan sendiri
const profil = await fetch('https://api/users/me').then((r) => r.json());
const proyek = await fetch('https://api/users/me/projects').then((r) => r.json());
// 600 ms + 600 ms = 1200 ms, padahal keduanya tidak saling butuh

// BENAR: ketiganya dijalankan bersamaan
const [profil2, proyek2, notifikasi] = await Promise.all([
  fetch('https://api/users/me').then((r) => r.json()),
  fetch('https://api/users/me/projects').then((r) => r.json()),
  fetch('https://api/users/me/notifications').then((r) => r.json())
]);
// total = 600 ms (waktu request terlama)

// WAJAR berantai: orders tidak bisa diminta sebelum id user dikenal
const user = await fetch('https://api/users/42').then((r) => r.json());
const orders = await fetch('https://api/orders?userId=' + user.id).then((r) => r.json());

// HYBRID: mulai yang bisa dimulai lebih dulu, baru yang bergantung
const userPromise = fetch('https://api/users/42').then((r) => r.json());
const bannerPromise = fetch('https://api/banner').then((r) => r.json());

const user2 = await userPromise;
const [orders2, banner] = await Promise.all([
  fetch('https://api/orders?userId=' + user2.id).then((r) => r.json()),
  bannerPromise
]);
// banner tidak ikut menunggu user — waterfall tersingkat yang mungkin`,
      explain: [
        'Dua <code>await</code> berurutan atas data yang independen adalah waterfall buatan sendiri: server menahan HTML sambil mengerjakan hal yang bisa dikerjakan bersamaan.',
        '<code>Promise.all</code> menjalankan seluruh fetch sekaligus dan menunggu yang terlama; satu promise gagal membuat seluruhnya gagal — pakai <code>Promise.allSettled</code> bila tiap bagian boleh gagal sendiri.',
        'Dependent fetching tidak boleh dipaksa paralel: <code>/orders</code> memang membutuhkan <code>userId</code>, jadi berantai di sini bukan bug.',
        'Pola hybrid adalah yang paling sering dipakai di halaman nyata: segera mulai semua permintaan yang tidak butuh hasil lain, lalu gantungkan permintaan bergantung pada promise-nya, bukan pada hasil akhirnya.'
      ]
    },
    {
      type: 'example',
      title: 'Integrasi REST API: status, header, dan body respons',
      lang: 'http',
      output: false,
      code: `### 1. daftar karyawan — halaman pertama, 10 baris
GET /api/employees?page=1&size=10&department=ops HTTP/1.1
Host: app.example.com
Accept: application/json

### 2. respons sukses
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
X-Total-Count: 42

{
  "data": [ { "id": 7, "name": "Sari Wijaya", "department": "ops" } ],
  "page": 1,
  "size": 10
}

### 3. respons gagal — status 200 tidak menjamin selamanya
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{
  "error": "employee_not_found",
  "message": "Karyawan dengan id 99 tidak ditemukan"
}`,
      explain: [
        'Parameter query seperti <code>page</code>, <code>size</code>, dan <code>department</code> adalah bagian dari kontrak API: tulis pemetaannya ke state UI sejak awal, termasuk halaman kosong dan pesan &quot;tidak ditemukan&quot;.',
        'Baca status lebih dulu, baru body. Respons 404 tetap berisi JSON valid, jadi <code>res.json()</code> tidak akan melempar — yang menentukan sukses atau gagal adalah <code>res.ok</code>.',
        'Header seperti <code>X-Total-Count</code> sering menyimpan informasi pagination yang tidak ada di body; mengabaikannya membuat kamu memuat seluruh data hanya untuk menghitung.',
        'Bungkus <code>res.json()</code> dengan <code>try/catch</code> juga: respons HTML error dari proxy atau halaman login yang tertukar membuat parser JSON melempar error di tengah render.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Waterfall vs Promise.all vs Dependent Fetching',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .modes { display: flex; gap: 8px; margin-bottom: 8px; }
  .modes button { flex: 1; padding: 8px; border: 2px solid #cbd5e1; background: #fff;
                  border-radius: 6px; font-weight: 700; cursor: pointer; color: #334155; font-size: 12px; }
  .modes button.active { border-color: #6366f1; background: #eef2ff; color: #4338ca; }
  .note { font-size: 12px; color: #475569; margin: 0 0 8px; min-height: 34px; }
  .run { width: 100%; padding: 9px; border: 0; border-radius: 6px; background: #6366f1;
         color: #fff; font-weight: 700; cursor: pointer; margin-bottom: 10px; }
  .run:disabled { opacity: .5; cursor: not-allowed; }
  .chart { border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; padding: 10px; }
  .row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  .tag { width: 150px; font-size: 11px; color: #64748b; flex: none; }
  .track { position: relative; flex: 1; height: 22px; background: #f1f5f9;
           border: 1px dashed #e2e8f0; border-radius: 4px; overflow: hidden; }
  .fill { position: absolute; top: 0; bottom: 0; width: 0; left: 0; border-radius: 4px;
          background: linear-gradient(90deg, #6366f1, #818cf8); }
  .fill.b2 { background: linear-gradient(90deg, #0ea5e9, #38bdf8); }
  .fill.b3 { background: linear-gradient(90deg, #10b981, #34d399); }
  .axis { display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8;
          margin: 2px 0 0 158px; }
  .log { background: #0f172a; color: #94a3b8; padding: 10px; border-radius: 6px; min-height: 92px;
         font-family: monospace; font-size: 12px; white-space: pre-wrap; margin-top: 10px; }
  .log b { color: #4ade80; }
  .log i { color: #facc15; font-style: normal; }
  .sum { margin-top: 8px; font-size: 12px; color: #334155; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; background: #6366f1;
           color: #fff; font-weight: 700; }
  .badge.bad { background: #ef4444; }
  .badge.good { background: #22c55e; }
</style>
</head>
<body>
<h3>Simulasi: Waterfall vs Promise.all vs Dependent</h3>
<div class="modes">
  <button id="mSeq" class="active">🪜 Berurutan</button>
  <button id="mPar">⚡ Promise.all</button>
  <button id="mDep">🔗 Bergantung</button>
</div>
<p class="note" id="note">Berurutan: ketiga await berjalan satu per satu sehingga waktunya dijumlahkan.</p>
<button class="run" id="btnRun">▶ Jalankan Request</button>
<div class="chart">
  <div class="row"><span class="tag" id="t1">fetch profil</span><div class="track"><div class="fill" id="f1"></div></div></div>
  <div class="row"><span class="tag" id="t2">fetch proyek</span><div class="track"><div class="fill b2" id="f2"></div></div></div>
  <div class="row"><span class="tag" id="t3">fetch notifikasi</span><div class="track"><div class="fill b3" id="f3"></div></div></div>
  <div class="axis"><span>0 ms</span><span>600</span><span>1200</span><span>1800 ms</span></div>
</div>
<div class="log" id="log">Pilih pola lalu tekan tombol jalankan.</div>
<div class="sum" id="sum"></div>
<script>
  var SCALE = 1800;
  var mode = 'seq';
  var running = false;

  var MODES = {
    seq: {
      note: 'Berurutan: tiap await menunggu yang sebelumnya — waktu request dijumlahkan.',
      total: 1800,
      rows: ['fetch profil', 'fetch proyek', 'fetch notifikasi'],
      steps: [
        { row: 0, start: 0, dur: 600, name: 'fetch profil' },
        { row: 1, start: 600, dur: 600, name: 'fetch proyek' },
        { row: 2, start: 1200, dur: 600, name: 'fetch notifikasi' }
      ]
    },
    par: {
      note: 'Promise.all: ketiga fetch dimulai serentak — total sama dengan request terlama.',
      total: 600,
      rows: ['fetch profil', 'fetch proyek', 'fetch notifikasi'],
      steps: [
        { row: 0, start: 0, dur: 600, name: 'fetch profil' },
        { row: 1, start: 0, dur: 600, name: 'fetch proyek' },
        { row: 2, start: 0, dur: 600, name: 'fetch notifikasi' }
      ]
    },
    dep: {
      note: 'Bergantung: /orders membutuhkan id dari /users/42, jadi berantai itu wajar.',
      total: 1000,
      rows: ['fetch /users/42', 'fetch /orders?userId=42', '(tidak dipakai)'],
      steps: [
        { row: 0, start: 0, dur: 500, name: 'fetch /users/42' },
        { row: 1, start: 500, dur: 500, name: 'fetch /orders?userId=42' }
      ]
    }
  };

  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function resetRows() {
    var cfg = MODES[mode];
    for (var i = 1; i <= 3; i++) {
      var fill = document.getElementById('f' + i);
      fill.style.transition = 'none';
      fill.style.left = '0%';
      fill.style.width = '0%';
      document.getElementById('t' + i).textContent = cfg.rows[i - 1];
    }
  }

  function setMode(m) {
    if (running) return;
    mode = m;
    document.getElementById('mSeq').className = m === 'seq' ? 'active' : '';
    document.getElementById('mPar').className = m === 'par' ? 'active' : '';
    document.getElementById('mDep').className = m === 'dep' ? 'active' : '';
    document.getElementById('note').textContent = MODES[m].note;
    document.getElementById('sum').innerHTML = '';
    resetRows();
  }

  document.getElementById('mSeq').onclick = function () { setMode('seq'); };
  document.getElementById('mPar').onclick = function () { setMode('par'); };
  document.getElementById('mDep').onclick = function () { setMode('dep'); };

  document.getElementById('btnRun').onclick = async function () {
    if (running) return;
    running = true;
    var btn = document.getElementById('btnRun');
    var log = document.getElementById('log');
    var sum = document.getElementById('sum');
    var cfg = MODES[mode];
    btn.disabled = true;
    log.innerHTML = '';
    sum.innerHTML = '';
    resetRows();

    var add = function (html) { log.innerHTML += html + '\\n'; };
    add('<i>' + cfg.note + '</i>');
    add('permintaan dikirim: ' + cfg.steps.length);

    var jobs = [];
    cfg.steps.forEach(function (s) {
      var fill = document.getElementById('f' + (s.row + 1));
      jobs.push(delay(s.start).then(function () {
        fill.style.left = (s.start / SCALE * 100) + '%';
        fill.style.transition = 'width ' + s.dur + 'ms linear';
        fill.style.width = (s.dur / SCALE * 100) + '%';
        add('[' + s.start + ' ms] ' + s.name + ' dikirim');
      }));
      jobs.push(delay(s.start + s.dur).then(function () {
        add('[' + (s.start + s.dur) + ' ms] ' + s.name + ' selesai');
      }));
    });

    await delay(cfg.total + 80);
    await Promise.all(jobs);
    add('<b>[' + cfg.total + ' ms] seluruh data siap — halaman bisa dirender</b>');

    if (mode === 'seq') {
      sum.innerHTML = 'Total <span class="badge bad">' + cfg.total + ' ms</span> — 1200 ms terbuang hanya karena urutan await.';
    } else if (mode === 'par') {
      sum.innerHTML = 'Total <span class="badge good">' + cfg.total + ' ms</span> — 600 ms dipangkas dibanding berurutan.';
    } else {
      sum.innerHTML = 'Total <span class="badge">' + cfg.total + ' ms</span> — berantai karena ketergantungan datanya nyata.';
    }

    btn.disabled = false;
    running = false;
  };

  setMode('seq');
</script>
</body>
</html>`,
      hint: 'Ganti pola lalu tekan Jalankan Request: bandingkan total waktu dan perhatikan apakah bar ketiga ikut dipakai pada mode Bergantung.'
    },
    {
      type: 'tip',
      title: 'Strategi mengambil data tanpa waterfall',
      text: `<p>Mulailah dari server: data yang tampil di HTML pertama hampir selalu lebih cepat diambil di Server Component. Kumpulkan semua permintaan independen dalam satu <code>Promise.all</code> di komponen tertinggi yang membutuhkannya, lalu turunkan datanya lewat props ke komponen kecil. Untuk pencarian instan di client, tambahkan debounce dan <code>AbortController</code> agar request lama tidak menimpa yang baru. Terakhir, beri <code>loading.tsx</code> dan <code>error.tsx</code> pada setiap segment yang mengambil data — kamu tidak perlu menulis state loading manual di jalur server.</p>`
    },
    {
      type: 'warn',
      title: 'Jebakan umum data fetching',
      text: `<ul><li><b>Menganggap fetch gagal otomatis.</b> Status 404, 403, atau 500 tetap dianggap sukses oleh <code>fetch</code>; tanpa pemeriksaan <code>res.ok</code>, halaman menampilkan data kosong tanpa keterangan.</li><li><b>Await berurutan untuk data independen.</b> Setiap baris <code>await</code> menambah waktu — periksa kembali halaman yang terasa lambat padahal API-nya cepat.</li><li><b>Fetch tanpa cleanup di useEffect.</b> Request yang belum selesai saat komponen dilepas tetap men-set state, dan React Strict Mode menggandakan efeknya di development.</li><li><b>Memindahkan data publik ke client hanya karena terbiasa useEffect.</b> Hasilnya: HTML kosong untuk SEO, JavaScript membengkak, dan satu request ekstra setelah hydration.</li><li><b>Menaruh kunci rahasia di variabel NEXT_PUBLIC_.</b> Prefiks itu berarti nilainya ikut dibundel ke browser — data sensitif harus dibaca di server saja.</li></ul>`
<<<<<<< HEAD
=======
      html: '<h3>Waterfall, Sequential, dan Parallel Fetching</h3><p><b>Waterfall</b> terjadi ketika request dibuat berurutan tanpa perlu: setiap <code>await</code> menunggu yang selesai sebelum berikutnya mulai, sehingga total waktu adalah <b>jumlah</b> semua durasi. Tiga fetch 800 ms yang berurutan berarti 2,4 detik. Bila ketiganya tidak saling bergantung, jalankan bersamaan dengan <code>Promise.all</code> — total waktu jatuh ke durasi terlama (800 ms).</p><p>Namun tidak semua waterfall bisa dihilangkan. <b>Dependent fetching</b> memang wajib berurutan: kamu baru bisa mengambil detail postingan setelah tahu siapa penulisnya. Kuncinya adalah <b>memisahkan yang bergantung dari yang tidak</b>, lalu memaralelkan yang independen di setiap lapisan. Pola air terjun yang masih bisa dipotong: ambil data user, lalu paralelkan semua fetch yang bergantung padanya. Untuk data yang benar-benar lambat dan tidak menghalangi konten utama, serahkan ke <b>streaming data</b> lewat Suspense — bagian itu menyusul tanpa menahan halaman.</p><ul><li><b>Sequential</b> — <code>await a; await b; await c;</code> — pakai hanya bila b butuh hasil a.</li><li><b>Parallel</b> — <code>Promise.all([a, b, c])</code> — bila ketiganya mandiri.</li><li><b>Dependent + paralel</b> — <code>const u = await getUser(); await Promise.all([getPosts(u), getComments(u)]);</code></li><li><b>Streaming</b> — bagian lambat dibungkus Suspense, konten utama tidak ikut menunggu.</li></ul>'
    },
    {
      type: 'example',
      title: 'Waterfall berbahaya vs Promise.all vs dependent fetching yang bercampur',
      lang: 'tsx',
      output: false,
      code: `// ===== SALAH: semua berurutan padahal sebagian besar mandiri =====
export default async function Dashboard({ userId }: { userId: string }) {
  const profil = await fetch('/api/profil?u=' + userId).then((r) => r.json());   // 400ms
  const notif = await fetch('/api/notifikasi').then((r) => r.json());            // 300ms
  const statistik = await fetch('/api/statistik').then((r) => r.json());         // 800ms
  const cuaca = await fetch('/api/cuaca').then((r) => r.json());                 // 200ms
  // Total: 1700 ms — waterfall buatan sendiri
  return <DashboardView profil={profil} notif={notif} statistik={statistik} cuaca={cuaca} />;
}

// ===== BENAR: paralelkan yang mandiri, urutkan yang bergantung =====
export default async function Dashboard({ userId }: { userId: string }) {
  const profil = await fetch('/api/profil?u=' + userId).then((r) => r.json()); // prasyarat

  // dua lapisan berjalan bersama setelah profil diketahui
  const [notif, statistik, cuaca] = await Promise.all([
    fetch('/api/notifikasi').then((r) => r.json()),
    fetch('/api/statistik').then((r) => r.json()),
    fetch('/api/cuaca').then((r) => r.json()),
  ]);

  // Total: 400 + 800 = 1200 ms (dulu 1700 ms), dan aman bila salah satu gagal
  return <DashboardView profil={profil} notif={notif} statistik={statistik} cuaca={cuaca} />;
}

// ===== Streaming data: statistik lambat tidak menahan kartu lain =====
import { Suspense } from 'react';

export function StatistikSection() {
  return (
    <Suspense fallback={<StatistikSkeleton />}>
      <StatistikLambat userId={userId} />  {/* async, menyusul belakangan */}
    </Suspense>
  );
}`,
      explain: [
        '<code>Promise.all</code> menunggu semua selesai lalu melempar error pertama; bila satu sumber sering gagal dan tidak kritis, pertimbangkan <code>Promise.allSettled</code> agar bagian lain tetap tampil.',
        'Perhatikan pola <b>urut → paralel → streaming</b>: satu lapisan ketergantungan yang wajib, sisanya dimasukkan ke satu Promise.all, dan yang paling lambat dipisah ke Suspense. Ini bentuk paling umum dari optimasi waterfall di App Router.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Error Handling dan Loading State yang Benar</h3><p>Di server, satu titik penanganan berlapis: <code>throw</code> ditangkap <code>error.tsx</code> terdekat, <code>notFound()</code> menuju <code>not-found.tsx</code>, dan antara keduanya <code>loading.tsx</code> menampilkan skeleton selama menunggu. Di client, kamu memegang kendali penuh: sediakan state <i>loading / error / kosong / siap</i>, periksa <code>res.ok</code>, dan selalu sediakan jalur ulang (retry) sehingga kegagalan sementara tidak mengubur seluruh halaman. Jangan pernah menganggap respons jaringan valid begitu saja — validasi bentuknya, minimal dengan pemeriksaan properti yang kamu butuhkan.</p><ol><li>Cek status HTTP dengan <code>res.ok</code>; bedakan 404 (tampilkan not-found) dari 5xx (tampilkan error).</li><li>Untuk client: bungkus <code>fetch</code> dalam <code>try/catch</code>, dan akhiri dengan <code>finally</code> untuk mematikan spinner.</li><li>Sediakan empty state: data sukses tapi kosong bukan error.</li><li>Jangan tampilkan stack trace produksi ke pengguna; catat detailnya di log server.</li></ol>'
    },
    {
      type: 'example',
      title: 'Loading, error, dan empty state: pola client yang lengkap',
      lang: 'tsx',
      output: false,
      code: `'use client';
import { useEffect, useState, useCallback } from 'react';

type Status = 'loading' | 'error' | 'empty' | 'ready';

export default function PencarianProduk() {
  const [q, setQ] = useState('');
  const [items, setItems] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [coba, setCoba] = useState(0); // penanda percobaan ulang

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetch('/api/produk?q=' + encodeURIComponent(q), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((data) => {
        setItems(data);
        setStatus(data.length === 0 ? 'empty' : 'ready');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error'); // abaikan yang dibatalkan
      });
    return () => controller.abort(); // batalkan request lama saat q berubah
  }, [q, coba]);

  if (status === 'loading') return <p className="animate-pulse">Memuat hasil…</p>;
  if (status === 'error')
    return (
      <div>
        <p>Gagal memuat hasil.</p>
        <button onClick={() => setCoba((n) => n + 1)}>Coba lagi</button>
      </div>
    );
  if (status === 'empty') return <p>Tidak ada produk untuk "{q}".</p>;
  return (
    <ul>
      {items.map((n) => <li key={n}>{n}</li>)}
    </ul>
  );
}`,
      explain: [
        'Empat state — loading, error, empty, ready — adalah kontrak minimum agar pengguna selalu tahu apa yang terjadi. Tanpa empty state, hasil pencarian kosong terlihat seperti bug.',
        '<code>AbortController</code> mencegah respons lama menimpa pencarian baru; tanpanya, ketikan cepat bisa menampilkan hasil urutan kebalik. Ini jebakan klasik search-as-you-type.'
      ]
    },
    {
      type: 'tip',
      title: 'Sebelum Paralel, Cek Lagi: Mana yang Benar-Benar Bergantung?',
      text: 'Gambar graph ketergantungan datamu di kertas: panah berarti "butuh hasil sebelumnya". Setiap node tanpa panah masuk ke satu <code>Promise.all</code>. Praktik lanjutan: bila beberapa komponen membutuhkan fetch yang sama dalam satu request, bungkus fungsinya dengan <code>React.cache</code> agar dipanggil sekali (memoization per request — detail di bab 11), dan pertimbangkan mengambil data yang tidak menahan konten utama lewat Suspense agar streaming bekerja.'
    },
    {
      type: 'warn',
      title: 'Jangan Fetch Data Server dari Client demi "Keamanan"',
      text: 'Memindahkan fetch ke Client Component tidak membuat API lebih aman — justru memaksa kamu membuat endpoint tambahan, membuka CORS, dan mengekspos variabel berprefiks <code>NEXT_PUBLIC_</code> ke browser. Sebaliknya, jangan menaruh URL API berisi token di komponen client. Ambil data di Server Component, lalu turunkan ke Client Component sebagai props. Dan di Next.js 15+, selalu <code>await params</code> dan <code>await searchParams</code> sebelum dipakai; menganggapnya objek biasa adalah bug migrasi paling umum dari versi 14.'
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
        ['Server Component fetching', 'Mengambil data dengan <code>await fetch()</code> atau pemanggilan ORM langsung di komponen async pada server, tanpa state loading manual.'],
        ['Client-side fetching', 'Mengambil data dari browser melalui <code>useEffect</code> atau handler event, lengkap dengan state loading dan error milik komponen.'],
        ['Waterfall', 'Pola permintaan berurutan: satu request baru dimulai setelah sebelumnya selesai sehingga total waktunya terjumlah.'],
        ['Promise.all', 'Fungsi yang menjalankan banyak promise bersamaan dan menunggu semuanya; total waktu sama dengan promise terlama.'],
        ['Dependent fetching', 'Pengambilan data yang membutuhkan hasil data lain — berantai di sini sah dan tidak boleh dipaksa paralel.'],
        ['Res.ok', 'Boolean pada Response yang bernilai true untuk status 2xx; pemeriksaan wajib karena fetch tidak melempar error pada status gagal.'],
        ['AbortController', 'Objek yang memberi sinyal batal pada fetch agar permintaan lama dibatalkan ketika komponen dilepas atau pencarian baru dikirim.'],
        ['Opsi fetch next', 'Pengaturan <code>next: { revalidate, tags }</code> pada fetch Next.js untuk menandai hasil sebagai kandidat cache dan invalidasi.']
      ]
    },
    {
      type: 'text',
      html: `<h3>Latihan</h3><ol><li>Ambil satu daftar data publik di Server Component, tambahkan pemeriksaan <code>res.ok</code>, lalu ukur perbedaan waktu dengan versi yang mengambilnya lewat <code>useEffect</code> di client (tab Network).</li><li>Ambil tiga data independen dengan <code>await</code> berurutan, catat totalnya, lalu ubah menjadi satu <code>Promise.all</code> dan bandingkan angkanya.</li><li>Buat satu pengambilan bergantung (pesanan setelah profil), lalu tuliskan di komentar kode mengapa data itu tidak boleh diparalelkan; setelah itu terapkan pola hybrid untuk data lain yang independen.</li><li><b>Checkpoint:</b> kamu mampu memilih lokasi fetch (server atau client) berdasarkan kebutuhan halaman, menangani error lewat dua jalur (<code>error.tsx</code> maupun state lokal), serta menyusun request tanpa waterfall buatan sendiri.</li></ol>`
    }
  ],
  recap: [
    '<b>Server Component</b> mengambil data dengan <code>await fetch()</code> langsung — tanpa useEffect; <b>Client Component</b> memicunya lewat efek atau event dan mengelola loading/error sendiri.',
    '<code>fetch</code> tidak melempar error pada status gagal, jadi <b>pemeriksaan res.ok wajib</b>; error yang menyebar ditangkap <code>error.tsx</code>, error yang ditangkap lokal menampilkan fallback di tempat.',
    'Data independen dijalankan bersamaan dengan <b>Promise.all</b>; data yang benar-benar bergantung tetap berantai — pola hybrid menyatukan keduanya.',
    'Integrasi REST API berarti membaca <b>status, header, dan body</b> secara berurutan, serta mengantisipasi body yang ternyata bukan JSON valid.'
<<<<<<< HEAD
=======
        ['Server-side fetching', 'Mengambil data di Server Component sebelum HTML dikirim; loading dan error ditangani konvensi file.'],
        ['Client-side fetching', 'Mengambil data di browser setelah hydration; memerikukan state loading, error, dan retry manual.'],
        ['Async Server Component', 'Server Component berfungsi async yang langsung menulis await untuk membaca API atau database.'],
        ['Waterfall', 'Rangkaian request berurutan yang tidak perlu sehingga total waktu adalah jumlah semua durasi.'],
        ['Parallel fetching', 'Menjalankan beberapa fetch bersamaan dengan Promise.all untuk memangkas waktu tunggu total.'],
        ['Dependent fetching', 'Fetch yang memang harus menunggu hasil sebelumnya karena datanya saling berkaitan.'],
        ['Streaming data', 'Mengirim bagian data yang lambat menyusul lewat Suspense tanpa menahan konten utama.'],
        ['REST API', 'Endpoint HTTP berbasis resource yang diakses dengan fetch, lengkap dengan status code-nya.'],
        ['Error handling', 'Strategi memeriksa res.ok, melempar error ke error.tsx, dan menampilkan pesan yang bisa ditindaklanjuti.'],
        ['Loading state', 'Indikator bahwa data sedang dimuat: skeleton di server, state loading di client.'],
        ['AbortController', 'Objek untuk membatalkan fetch lama saat parameter berubah agar respons basi tidak menimpa data baru.'],
        ['notFound()', 'Fungsi Next.js yang memicu halaman not-found.tsx saat resource tidak ada.']
      ]
    }
  ],
  recap: [
    'Fetch di Server Component: hasil ikut HTML pertama, error masuk error.tsx, 404 lewat notFound(), secret tetap aman.',
    'Fetch di Client Component dibutuhkan untuk data reaktif interaksi; wajib menyiapkan loading, error, empty, dan retry sendiri.',
    'Selalu periksa res.ok — menganggap setiap respons sukses adalah sumber layar putih yang paling sering muncul.',
    'Waterfall dipangkas dengan memisahkan ketergantungan: satu lapisan wajib berurutan, sisanya dibungkus Promise.all.',
    'Data yang tidak menahan konten utama sebaiknya dialirkan lewat Suspense, bukan ditambahkan ke rantai await.',
    'AbortController dan React cache adalah dua alat lanjutan: mencegah respons basi dan menghindari fetch ganda dalam satu request.'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  ]
});
