/* ============================================================
   Pelajaran Next.js — Bab 12: Suspense, Streaming, dan Loading UI
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'suspense-streaming',
  title: 'Suspense, Streaming, dan Loading UI',
  chapter: 'Data Fetching',
  duration: '12–16 menit',
  intro: [
    'Bayangkan restoran yang menyajikan kerupuk dan air putih begitu pengunjung duduk, sementara nasi gorengnya masih dimasak. Tamu tidak merasa menunggu kosong — ada yang dilihat, ada yang dilakukan. <b>React Suspense</b> bekerja persis seperti itu: bagian yang siap disajikan lebih dulu, bagian yang belum selesai menampilkan skeleton, lalu menyusul begitu datanya tiba.',
    'Masalah nyata: satu <code>await</code> raksasa di halaman membuat pengguna melihat layar kosong selama beberapa detik (dan karena tidak ada umpan balik, banyak yang pergi), satu <code>loading.tsx</code> monolitik membuat seluruh halaman berganti wajah sekaligus, serta error di tengah stream yang tertangani boundary salah sehingga seluruh navigasi ikut runtuh.',
    'Di bab ini kamu akan mempelajari React Suspense dan konsep boundary, bagaimana <code>loading.tsx</code> bekerja sebagai boundary berbasis file, streaming dan partial UI, skeleton yang tidak bikin layout melompat, komponen loading independen per bagian, serta pasangan <code>error.tsx</code> yang wajib menemani setiap area yang bisa gagal. Prasyarat: bab 10 (fetching) dan bab 11 (caching).'
  ],
  objectives: [
    'Menjelaskan cara Suspense boundary menahan hanya bagian yang belum selesai',
    'Menggunakan loading.tsx sebagai loading UI tingkat route secara tepat sasaran',
    'Memecah satu loading besar menjadi beberapa boundary kecil dengan skeleton independen',
    'Membuat error.tsx yang sah sebagai Client Component dengan fungsi reset',
    'Menggabungkan loading, Suspense, dan error agar streaming berjalan tanpa layout melompat'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Suspense: Menahan Sebagian, Bukan Seluruh Halaman</h3><p><b>Suspense</b> adalah komponen React yang membungkus area yang mungkin belum punya data. Saat anaknya melempar promise (misal karena Server Component masih <code>await</code>), React menampilkan <b>fallback</b> di area itu saja; sisanya tetap tampil. Inilah bedanya dengan menunggu seluruh halaman: tanpa boundary, satu data lambat menggantungkan semua; dengan boundary, hanya komponen itu yang menunggu.</p><p><code>loading.tsx</code> pada folder route hanyalah sintaks untuk hal yang sama: Next.js membungkus seluruh halaman di segmen itu dengan Suspense boundary otomatis dan menjadikan isi <code>loading.tsx</code> sebagai fallback-nya. Konsekuensinya, ia bagus untuk "halaman ini sedang disiapkan" tetapi terlalu kasar bila hanya satu widget yang lambat — untuk itu kamu menambah <code>&lt;Suspense&gt;</code> manual dengan fallback yang lebih spesifik.</p><table class="vocab"><tr><th>Konsep</th><th>Bentuk penulisan</th><th>Menahan</th><th>Fallback</th></tr><tr><td><b>Route loading</b></td><td><code>loading.tsx</code></td><td>Seluruh halaman segmen itu</td><td>Isi berkas loading.tsx</td></tr><tr><td><b>Suspense boundary</b></td><td><code>&lt;Suspense fallback={...}&gt;</code></td><td>Hanya anaknya yang belum selesai</td><td>Prop fallback, boleh skeleton</td></tr><tr><td><b>Partial UI</b></td><td>Beberapa boundary dalam satu halaman</td><td>Per bagian: statistik, riwayat, komentar</td><td>Skeleton berbeda per bagian</td></tr><tr><td><b>Error boundary</b></td><td><code>error.tsx</code> (wajib client)</td><td>Batas galat per segmen</td><td>UI error + tombol reset</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Tanpa loading.tsx (layar kosong) vs dengan loading.tsx (skeleton)',
      lang: 'tsx',
      output: false,
      code: `// ===== SALAH: tanpa loading UI =====
// app/artikel/page.tsx
export default async function ArtikelPage() {
  const artikel = await getArtikel(); // 2 detik → layar kosong total
  return <DaftarArtikel data={artikel} />;
}
// Tidak ada umpan balik: pengguna tidak tahu halaman sedang memuat
// atau sudah rusak, dan layout tidak pernah berganti sampai data tiba.

// ===== BENAR: loading.tsx otomatis menjadi Suspense boundary =====
// app/artikel/loading.tsx
export default function Loading() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8" aria-busy="true">
      <div className="h-8 w-2/3 animate-pulse rounded bg-zinc-200" />
      <ul className="mt-6 grid gap-4">
        {[0, 1, 2].map((i) => (
          <li key={i} className="h-24 animate-pulse rounded bg-zinc-100" />
        ))}
      </ul>
    </main>
  );
}

// app/artikel/page.tsx — tidak berubah sama sekali
export default async function ArtikelPage() {
  const artikel = await getArtikel();
  return <DaftarArtikel data={artikel} />;
}`,
      explain: [
        'Struktur skeleton sengaja menyerupai halaman akhir (lebar judul, tinggi kartu sama) agar saat data tiba tidak ada lompatan layout — inilah yang menjaga Cumulative Layout Shift tetap rendah.',
        'Perhatikan <code>page.tsx</code> tidak menyentuh sama sekali: Next.js menyuntikkan boundary secara konvensi file. Ini memisahkan urusan "tampilan menunggu" dari urusan "tampilan isi".'
      ]
    },
    {
      type: 'text',
      html: '<h3>Boundary Granular: Loading yang Mandiri per Bagian</h3><p>Satu <code>loading.tsx</code> berarti seluruh halaman ikut menunggu. Padahal mungkin hanya statistik dashboard yang query-nya lambat, sementara header dan daftar tugas sudah siap. Dengan <b>Suspense per bagian</b>, setiap area memiliki fallback sendiri: yang cepat tampil duluan, yang lambat menampilkan skeleton-nya sendiri, lalu menyusul — inilah <b>streaming</b> dan <b>partial UI</b> yang sesungguhnya.</p><p>Aturan komposisinya: (1) bungkus Server Component async yang lambat sebagai anak Suspense; (2) fallback-nya berupa komponen skeleton yang berdiri sendiri dan bisa dipakai ulang; (3) hitung berapa banyak boundary — dua sampai empat per halaman biasanya ideal; boundary per kartu justru menambah overhead tanpa manfaat. Untuk navigasi antar route, pertahankan <code>loading.tsx</code> sebagai jaring pengaman utama, lalu tambahkan Suspense internal untuk bagian yang benar-benar paling lambat.</p>'
    },
    {
      type: 'example',
      title: 'Salah: satu await raksasa — Benar: tiga boundary dengan skeleton mandiri',
      lang: 'tsx',
      output: false,
      code: `// ===== SALAH: semua menunggu query terlambat =====
export default async function Dashboard() {
  const statistik = await getStatistik();   // 1200ms
  const riwayat = await getRiwayat();       // 900ms
  const rekomendasi = await getRekomendasi(); // 1500ms
  return (
    <main>
      <Statistik data={statistik} />
      <Riwayat data={riwayat} />
      <Rekomendasi data={rekomendasi} />
    </main>
  );
}
// Total menampilkan sesuatu: 3600 ms (bahkan tanpa Promise.all,
// pakai Promise.all tetap 1500 ms untuk SEMUA tampil sekaligus).

// ===== BENAR: boundary per bagian, konten cepat tidak ikut menunggu =====
import { Suspense } from 'react';

export default function Dashboard() {
  return (
    <main>
      <h1>Dashboard</h1>
      <Suspense fallback={<StatistikSkeleton />}>
        <StatistikSection />     {/* async server component */}
      </Suspense>
      <Suspense fallback={<RiwayatSkeleton />}>
        <RiwayatSection />
      </Suspense>
      <Suspense fallback={<RekomendasiSkeleton />}>
        <RekomendasiSection />
      </Suspense>
    </main>
  );
}

async function StatistikSection() {
  const data = await getStatistik(); // menahan HANYA blok ini
  return <Statistik data={data} />;
}
async function RiwayatSection() {
  const data = await getRiwayat();
  return <Riwayat data={data} />;
}
async function RekomendasiSection() {
  const data = await getRekomendasi();
  return <Rekomendasi data={data} />;
}`,
      explain: [
        'Shell halaman dan h1 langsung terkirim; pengguna melihat struktur dalam hitungan milidetik, lalu tiap blok terisi bergantian — pengalaman yang jauh lebih tenang daripada layar kosong tunggal.',
        'Skeleton dibuat komponen terpisah (<code>StatistikSkeleton</code>, dst.) sehingga bisa dipakai ulang di halaman lain dan diuji bentuknya satu per satu. Bentuk fallback harus menyerupai konten akhir agar tidak ada lompatan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Pasangan Wajib: error.tsx di Samping Loading</h3><p>Streaming membuat halaman tiba sebagian — dan karena itu kegagalan juga bisa terjadi sebagian. Setiap area yang punya <code>loading.tsx</code> idealnya punya <code>error.tsx</code> di folder yang sama. Dua aturan keras: <b>error.tsx wajib berupa Client Component</b> (ia menangani error yang terjadi saat render, termasuk di server, tetapi kodenya dikirim ke browser untuk menampilkan UI pemulihan), dan <b>fungsi komponennya tidak boleh async</b> — tugasnya menampilkan pesan dan menawarkan tombol <code>reset()</code>.</p><p><code>reset</code> meminta React merender ulang segmen itu; bila error berasal dari data yang kini sudah pulih, halaman kembali normal tanpa reload penuh. Pasangan konvensi file di App Router: <code>loading.tsx</code> membungkus halaman, <code>error.tsx</code> membungkus halaman <i>dan</i> loading, <code>not-found.tsx</code> untuk 404 yang dipanggil <code>notFound()</code>, dan <code>global-error.tsx</code> untuk kegagalan pada root layout. Selalu sediakan tiga tingkat ini agar tidak ada kegagalan yang jatuh ke layar putih.</p>'
    },
    {
      type: 'example',
      title: 'error.tsx + loading.tsx + not-found.tsx: satu segmen yang lengkap',
      lang: 'tsx',
      output: false,
      code: `// app/blog/error.tsx — WAJIB client component
'use client';

export default function BlogError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="p-8 text-center">
      <h2>Gagal memuat artikel</h2>
      <p className="text-zinc-600">
        {error.message || 'Terjadi kesalahan tak terduga.'}
      </p>
      <button onClick={() => reset()} className="mt-4 rounded bg-zinc-900 px-4 py-2 text-white">
        Coba lagi
      </button>
    </main>
  );
}

// app/blog/not-found.tsx — untuk notFound() dari halaman detail
export default function NotFound() {
  return (
    <main className="p-8 text-center">
      <h2>Artikel tidak ditemukan</h2>
      <p>Mungkin tautannya salah atau artikel sudah dihapus.</p>
    </main>
  );
}

// app/blog/loading.tsx — skeleton singkat agar navigasi tidak kosong
export default function Loading() {
  return <p className="p-8 animate-pulse">Memuat artikel…</p>;
}`,
      explain: [
        'Struktur folder menentukan cakupan: error di <code>app/blog/</code> hanya menangani galat di bawah <code>/blog</code>, sehingga header dan navigasi tetap hidup — itulah prinsip isolasi error yang sama dengan boundary di bab sebelumnya.',
        '<code>digest</code> adalah hash error dari server yang aman ditampilkan/dilaporkan tanpa membocorkan stack trace produksi. Log detailnya simpan di server, bukan di layar pengguna.'
      ]
    },
    {
      type: 'tip',
      title: 'Uji Streaming dengan Sengaja Memperlambat',
      text: 'Untuk memastikan boundary-mu benar-benar bekerja, tambahkan jeda buatan sementara pada satu fetch (misal <code>await new Promise((r) =&gt; setTimeout(r, 1500))</code> di komponen), buka Network tab, dan periksa bahwa respons datang dalam beberapa bagian (stream) — bukan satu paket besar. Uji juga dengan koneksi "Slow 3G": bila skeleton tampil sebelum detik pertama berlalu, kamu berhasil.'
    },
    {
      type: 'warn',
      title: 'Jebakan Boundary: Fallback Melompat, Error Tanpa Reset, dan Server Component yang Salah Tempat',
      text: 'Tiga kesalahan paling sering: (1) fallback berbentuk jauh berbeda dari konten akhir sehingga halaman "melompat" saat data tiba — selalu samakan tinggi dan lebarnya; (2) menaruh <code>error.tsx</code> tanpa tombol reset sehingga pengguna hanya bisa reload penuh; (3) mencoba membuat <code>error.tsx</code> sebagai Server Component — React tidak mengizinkan, dan file-nya akan gagal. Selain itu, <code>loading.tsx</code> tidak menangani error di luar segmennya dan tidak menggantikan penanganan error pada fetch client; untuk itu tetap sediakan try/catch di komponen client-mu.'
    },
    {
      type: 'vocab',
      items: [
        ['Suspense', 'Komponen React yang menampilkan fallback saat anaknya belum punya hasil render, lalu menggantinya saat siap.'],
        ['Boundary', 'Batas area dalam UI: galat dan penundaan hanya berlaku di dalam boundary, tidak menyebar ke luar.'],
        ['Fallback', 'UI sementara yang ditampilkan di dalam Suspense selama konten belum siap.'],
        ['loading.tsx', 'Berkas konvensi yang menjadi fallback tingkat route dan mengubah halaman menjadi streaming.'],
        ['Streaming', 'Mengirim HTML per bagian dari server begitu tiap bagian selesai, bukan satu paket besar.'],
        ['Partial UI', 'Menampilkan sebagian halaman lebih dulu sementara bagian lain menyusul.'],
        ['Skeleton', 'Placeholder berbentuk seperti konten akhir untuk mengurangi persepsi menunggu dan menjaga CLS.'],
        ['Komponen loading mandiri', 'Komponen skeleton terpisah per bagian sehingga bisa dipakai ulang dan diuji.'],
        ['error.tsx', 'Client Component penangan galat per segmen, menerima error dan fungsi reset.'],
        ['not-found.tsx', 'Halaman yang ditampilkan saat notFound() dipanggil pada resource tidak ada.'],
        ['reset()', 'Fungsi dari error boundary yang meminta React merender ulang segmennya.'],
        ['CLS', 'Cumulative Layout Shift: skor Core Web Vitals untuk lompatan layout; skeleton yang presisi menurunkannya.']
      ]
    }
  ],
  recap: [
    'Suspense menahan hanya anaknya yang belum selesai, sehingga bagian cepat tidak ikut menunggu data lambat.',
    'loading.tsx adalah Suspense boundary tingkat route: praktis untuk halaman utama, terlalu kasar untuk satu widget lambat.',
    'Streaming bekerja paling baik dengan beberapa boundary granular dan skeleton mandiri per bagian.',
    'Struktur fallback harus menyerupai konten akhir agar tidak ada lompatan layout saat data tiba.',
    'error.tsx wajib Client Component dan tidak boleh async; sediakan reset() agar pengguna bisa pulih tanpa reload.',
    'Pasangan loading + error + not-found di folder yang sama menutup semua jalur: menunggu, gagal, dan tidak ditemukan.'
  ]
});
