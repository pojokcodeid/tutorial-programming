/* ============================================================
   Pelajaran Next.js — Bab 10: Data Fetching pada Server dan Client
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'data-fetching',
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
  ],
  sections: [
    {
      type: 'text',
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
      ))}
    </ul>
  );
}`,
      explain: [
        'Versi client membutuhkan tiga penjaga yang sering terlupa: cek <code>res.ok</code>, sediakan state loading, dan tangkap error. Tanpa ketiganya, kegagalan jaringan berubah menjadi crash yang tidak bisa dipahami pengguna.',
        'Versi server menulis pemeriksaan sekali di fungsi helper; setiap kegagalan <code>throw</code> akan ditangkap boundary <code>error.tsx</code> terdekat, dan 404 diarahkan ke halaman not-found — tidak ada satu pun state manual yang perlu dikelola.'
      ]
    },
    {
      type: 'text',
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
    },
    {
      type: 'vocab',
      items: [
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
  ]
});
