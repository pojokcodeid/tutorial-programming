/* ============================================================
   Pelajaran Next.js — 05: Navigation, Programmatic Routing & Route Groups
   (Roadmap Tahap 1.4 & 1.5 — bab Routing & Navigation)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'navigasi-route-groups',
  title: 'Navigation, Programmatic Routing & Route Groups',
  chapter: 'Routing & Navigation',
  duration: '14 menit',
  intro: [
    'Bayangkan kamu berada di rumah sendiri. Pergi ke dapur cukup melangkah — tidak perlu keluar rumah, membeli tiket, lalu masuk lagi lewat pintu depan. <b>Itulah perbedaan paling dasar antara <code>&lt;a&gt;</code> dan <code>&lt;Link&gt;</code></b>: anchor selalu mengeluarkanmu dari bangunan (memuat ulang seluruh halaman), sedangkan <code>&lt;Link&gt;</code> memindahkanmu cepat di dalam rumah yang sama, tanpa merombak isinya.',
    'Di pelajaran ini kamu menguasai <code>&lt;Link&gt;</code> beserta perilaku prefetch-nya, empat hook navigasi (<code>useRouter</code>, <code>usePathname</code>, <code>useSearchParams</code>, <code>useParams</code>), navigasi programmatik <code>push</code>/<code>replace</code>/<code>back</code>, redirect di server, sampai <b>Route Groups</b> <code>(folder)</code> yang memisahkan layout dan mengelompokkan fitur tanpa menambah segmen URL.',
    'Semua contoh memakai App Router Next.js 15/16. Dua catatan versi penting: di Server Component, <code>params</code> dan <code>searchParams</code> berupa Promise yang wajib di-<code>await</code>; sedangkan <code>useSearchParams</code> pada Client Component harus berada di dalam <code>&lt;Suspense&gt;</code> agar halaman tetap bisa dirender statis.'
  ],
  objectives: [
    'Membedakan <code>&lt;Link&gt;</code> dengan <code>&lt;a&gt;</code> serta menjelaskan soft navigation dan prefetch',
    'Memakai <code>useRouter</code> untuk push, replace, back, dan prefetch, lalu membaca URL dengan <code>usePathname</code>, <code>useSearchParams</code>, dan <code>useParams</code>',
    'Menggunakan <code>redirect</code> dan <code>permanentRedirect</code> di Server Component beserta loading state saat transisi',
    'Menyusun Route Groups <code>(group)</code> untuk memisahkan layout dan mengelompokkan fitur tanpa mengubah URL'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>&lt;Link&gt; vs &lt;a&gt;: satu klik tanpa memuat ulang seluruh halaman</h3><p>Ketika kamu menulis <code>&lt;a href="/produk"&gt;</code>, browser menjawabnya dengan aturan lama: berhenti, minta dokumen baru dari server, unduh seluruh HTML dan JavaScript, lalu render dari nol. State di halaman lama hilang, scroll kembali ke atas, dan layout ikut berkedip. <code>&lt;Link&gt;</code> dari <code>next/link</code> menggantinya dengan <b>soft navigation</b>: Next.js mengambil data yang dibutuhkan (RSC payload), mengganti bagian halaman yang berubah, memperbarui URL lewat History API, lalu memindahkan fokus — dokumen tidak pernah dimuat ulang.</p><table><thead><tr><th>Aspek</th><th><code>&lt;a href&gt;</code> biasa</th><th><code>&lt;Link href&gt;</code></th></tr></thead><tbody><tr><td>Klik internal</td><td>Seluruh dokumen dimuat ulang</td><td>Soft navigation (transisi klien)</td></tr><tr><td>Prefetch</td><td>Tidak ada</td><td>RSC payload diambil saat link masuk viewport</td></tr><tr><td>Kembali / maju</td><td>Render ulang dari awal</td><td>Router memulihkan state dan posisi scroll</td></tr><tr><td>Kontrol tambahan</td><td>Hanya <code>href</code></td><td><code>prefetch={false}</code>, <code>replace</code>, <code>scroll={false}</code></td></tr><tr><td>Menu aktif</td><td>Gaya manual</td><td>Cocokkan dengan <code>usePathname()</code></td></tr></tbody></table><p>Soal prefetch: pada App Router, route statis dipratinjau penuh, sedangkan route dinamis dipratinjau parsal (kerangka plus <code>loading.tsx</code>) — itulah sebabnya klik terasa instan. Bila route dibuka setelah interaksi (misal form konfirmasi), kamu bisa memanaskannya sendiri dengan <code>router.prefetch()</code>. Selama transisi berlangsung, tampilkan umpan balik: <code>loading.tsx</code> di segment tujuan, atau pada Next 16 (React 19.1) gunakan hook <code>useLinkStatus</code> untuk menampilkan status per link.</p>`
    },
    {
      type: 'example',
      title: 'Navigasi programmatik: push, replace, back, dan prefetch',
      lang: 'tsx',
      output: false,
      code: `'use client';

import { useRouter, usePathname } from 'next/navigation';

export default function ProfilActions({ id }: { id: string }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="flex gap-2">
      {/* push: menambah entri history — tombol Back kembali ke sini */}
      <button onClick={() => router.push('/profil/' + id + '/edit')}>
        Edit Profil
      </button>

      {/* replace: mengganti entri teratas — cocok untuk tab & filter */}
      <button onClick={() => router.replace(pathname + '?tab=keamanan')}>
        Tab Keamanan
      </button>

      {/* back: kembali ke halaman sebelumnya di history browser */}
      <button onClick={() => router.back()}>Batal</button>

      {/* panaskan rute yang jarang muncul di layar */}
      <button onClick={() => router.prefetch('/laporan')}>Siapkan Laporan</button>
    </div>
  );
}`,
      explain: [
        'Hook navigasi diambil dari <code>next/navigation</code> dan hanya boleh dipakai di Client Component — karenanya file ini dibuka dengan <code>\'use client\'</code>.',
        '<code>push</code> menambah entri history, <code>replace</code> mengganti entri teratas. Filter, pencarian, dan tab sebaiknya <code>replace</code> agar tombol Back pengguna tidak menumpuk puluhan kali.',
        '<code>router.back()</code> memakai history milik browser; jangan pernah menjadikannya satu-satunya jalan keluar karena history bisa kosong saat pengguna membuka tautan langsung — sediakan tombol <code>push</code> sebagai cadangan.',
        '<code>router.prefetch(\'/laporan\')</code> mengambil RSC payload lebih dulu sehingga klik berikutnya nyaris instan; berguna untuk rute yang baru muncul setelah interaksi.'
      ]
    },
    {
      type: 'example',
      title: 'Membaca URL: usePathname, useSearchParams, dan useParams',
      lang: 'tsx',
      output: false,
      code: `'use client';

import { Suspense } from 'react';
import { useRouter, usePathname, useSearchParams, useParams } from 'next/navigation';

function FilterProduk() {
  const router = useRouter();
  const pathname = usePathname();            // '/produk/p-42'
  const searchParams = useSearchParams();    // ?kategori=hardware
  const params = useParams<{ id: string }>(); // { id: 'p-42' } dari folder [id]
  const kategori = searchParams.get('kategori') ?? 'semua';

  return (
    <div>
      <p>
        Route: {pathname} · Produk: {params.id} · Filter: {kategori}
      </p>
      {['semua', 'hardware', 'software'].map((k) => (
        <button
          key={k}
          onClick={() =>
            router.replace(
              k === 'semua' ? pathname : pathname + '?kategori=' + k
            )
          }
        >
          {k}
        </button>
      ))}
    </div>
  );
}

// app/produk/[id]/page.tsx — useSearchParams wajib berada dalam Suspense
export default function ProdukPage() {
  return (
    <Suspense fallback={<p>Menyiapkan filter...</p>}>
      <FilterProduk />
    </Suspense>
  );
}`,
      explain: [
        '<code>usePathname</code> mengembalikan path tanpa query, <code>useSearchParams</code> berupa objek <code>URLSearchParams</code> (metode <code>get</code>, <code>getAll</code>, <code>toString</code>), dan <code>useParams</code> mengembalikan nilai segmen dinamis seperti <code>[id]</code>.',
        'Di Next 15/16, memakai <code>useSearchParams</code> di luar <code>&lt;Suspense&gt;</code> membuat bagian statis halaman ditahan sampai nilai query siap, sehingga prerender-nya gagal. Membungkusnya dengan <code>&lt;Suspense&gt;</code> adalah cara baku yang aman.',
        'Perubahan filter memakai <code>router.replace</code> supaya history tidak menumpuk; cukup query-nya yang berganti, pathname tetap.',
        'Di sisi server, cara setara adalah membaca <code>searchParams</code> dari props page lalu di-<code>await</code> — pilih satu pendekatan, jangan mencampur keduanya dalam satu komponen.'
      ]
    },
    {
      type: 'example',
      title: 'redirect dan permanentRedirect di Server Component',
      lang: 'tsx',
      output: false,
      code: `// app/akun/[id]/page.tsx — Next 15/16: params & searchParams adalah Promise
import { redirect, permanentRedirect } from 'next/navigation';
import { getSession } from '@/lib/session';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
};

export default async function AkunPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { tab = 'ringkasan' } = await searchParams;

  const session = await getSession();
  if (!session) redirect('/login?next=/akun/' + id); // 307, metode POST tetap POST
  if (id === 'baru') permanentRedirect('/akun/semua'); // 308 permanen untuk URL lama

  return (
    <main>
      <h1>Akun {id}</h1>
      <p>Tab aktif: {tab}</p>
    </main>
  );
}`,
      explain: [
        '<code>redirect</code> melempar error khusus yang ditangkap Next.js: render berhenti dan browser menerima respons 307. Karena itu ia harus dipanggil sebelum ada data sensitif yang dirender.',
        '<code>permanentRedirect</code> mengirim 308 — pakai untuk URL lama yang sudah dipindah permanen agar mesin pencari memindahkan nilainya ke alamat baru.',
        'Keduanya bekerja di Server Component, Server Action, dan Route Handler; di Client Component kamu cukup memanggil <code>router.push</code>.',
        '<code>await params</code> dan <code>await searchParams</code> wajib di Next 15+ — nilai barunya Promise, bukan objek langsung seperti pada Next 14.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 430" width="760" role="img" aria-label="Diagram soft navigation dan Route Groups: tiga langkah klik Link yaitu prefetch lalu ambil RSC payload lalu pushState tanpa reload, serta pemetaan folder app dengan tanda kurung route group menjadi URL yang tetap bersih tanpa segmen grup">
        <text x="380" y="30" class="u-title" text-anchor="middle">Soft navigation &amp; Route Groups: folder bebas, URL tetap rapi</text>
        <rect x="30" y="54" width="212" height="66" rx="8" class="u-hd"/>
        <text x="136" y="80" class="u-lbl" text-anchor="middle">1 · klik &lt;Link href="/produk"&gt;</text>
        <text x="136" y="104" class="u-lbl" text-anchor="middle">prefetch sudah siap</text>
        <line x1="248" y1="87" x2="288" y2="87" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="294" y="54" width="212" height="66" rx="8" class="u-box"/>
        <text x="400" y="80" class="u-lbl" text-anchor="middle">2 · ambil RSC payload</text>
        <text x="400" y="104" class="u-lbl" text-anchor="middle">hanya outlet yang berganti</text>
        <line x1="512" y1="87" x2="552" y2="87" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="558" y="54" width="172" height="66" rx="8" class="u-hl"/>
        <text x="644" y="80" class="u-lbl" text-anchor="middle">3 · pushState</text>
        <text x="644" y="104" class="u-lbl" text-anchor="middle">URL berubah, tanpa reload</text>
        <text x="30" y="164" class="u-title" text-anchor="start">Struktur folder app/</text>
        <rect x="30" y="178" width="330" height="212" rx="10" class="u-box"/>
        <text x="48" y="208" class="u-lbl" text-anchor="start">app/layout.tsx (root, wajib)</text>
        <text x="60" y="238" class="u-lbl" text-anchor="start">(public)/page.tsx</text>
        <text x="60" y="266" class="u-lbl" text-anchor="start">(public)/produk/page.tsx</text>
        <text x="60" y="294" class="u-lbl" text-anchor="start">(auth)/login/page.tsx</text>
        <text x="60" y="322" class="u-lbl" text-anchor="start">(dashboard)/dashboard/page.tsx</text>
        <text x="60" y="350" class="u-lbl" text-anchor="start">produk/[id]/page.tsx</text>
        <text x="48" y="378" class="u-lbl" text-anchor="start">tiap group punya layout.tsx sendiri</text>
        <line x1="366" y1="234" x2="462" y2="234" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="366" y1="262" x2="462" y2="262" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="366" y1="290" x2="462" y2="290" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="366" y1="318" x2="462" y2="318" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="366" y1="346" x2="462" y2="346" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="470" y="164" class="u-title" text-anchor="start">URL yang dihasilkan</text>
        <rect x="470" y="178" width="260" height="212" rx="10" class="u-hd"/>
        <text x="600" y="234" class="u-lbl" text-anchor="middle">/</text>
        <text x="600" y="262" class="u-lbl" text-anchor="middle">/produk</text>
        <text x="600" y="290" class="u-lbl" text-anchor="middle">/login</text>
        <text x="600" y="318" class="u-lbl" text-anchor="middle">/dashboard</text>
        <text x="600" y="346" class="u-lbl" text-anchor="middle">/produk/42</text>
        <text x="380" y="414" class="u-lbl" text-anchor="middle">tanda kurung pada nama folder tidak pernah menjadi segmen URL</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 5.1</b> — Navigasi berlangsung tiga langkah tanpa reload, sementara Route Group hanya menata folder dan layout tanpa menambah path.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Struktur Route Groups: tiga layout dalam satu aplikasi',
      lang: 'text',
      output: false,
      code: `app/
├── layout.tsx                 # root layout: <html>, <body>, navigasi global
├── (public)/
│   ├── layout.tsx             # layout lebar, tanpa sidebar
│   ├── page.tsx               # → /
│   ├── tentang/page.tsx       # → /tentang
│   └── produk/page.tsx        # → /produk
├── (auth)/
│   ├── layout.tsx             # layout polos: hanya kartu form
│   ├── login/page.tsx         # → /login
│   └── register/page.tsx      # → /register
├── (dashboard)/
│   ├── layout.tsx             # layout ber-sidebar + header user
│   └── dashboard/
│       ├── page.tsx           # → /dashboard
│       └── settings/page.tsx  # → /dashboard/settings
└── produk/[id]/page.tsx       # → /produk/42 (di luar group, tetap berlaku)`,
      explain: [
        'Folder <code>(public)</code>, <code>(auth)</code>, dan <code>(dashboard)</code> hanya wadah organisasi: tanda kurung dibuang sehingga tidak ada URL seperti <code>/public/tentang</code>.',
        'Setiap group boleh punya <code>layout.tsx</code> sendiri, sehingga <code>/login</code> tampil polos sementara <code>/dashboard</code> ber-sidebar — tanpa duplikasi layout di tiap halaman.',
        '<code>page.tsx</code> tetap wajib agar sebuah folder menjadi halaman yang bisa diakses; <code>layout.tsx</code> di dalam group hanya membungkus anak-anaknya dan tidak menggantikan root layout.',
        'Satu URL tidak boleh punya dua <code>page.tsx</code> (misal <code>(a)/tentang</code> dan <code>(b)/tentang</code>) — Next.js akan menolak build dengan pesan konflik path.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Route Groups: apa yang berubah dan apa yang tetap</h3><p>Route Group adalah alat <b>struktur</b>, bukan alat URL. Kamu memakainya ketika satu kelompok halaman butuh tampilan atau aturan yang berbeda dari kelompok lain. Ini ringkasan pengaruhnya:</p><table><thead><tr><th>Hal</th><th>Dipengaruhi group?</th><th>Keterangan</th></tr></thead><tbody><tr><td><b>URL</b></td><td>Tidak</td><td><code>(auth)/login</code> tetap menjadi <code>/login</code></td></tr><tr><td><b>Layout</b></td><td>Ya</td><td><code>layout.tsx</code> di dalam group hanya membungkus anak group itu</td></tr><tr><td><b>Loading &amp; error</b></td><td>Ya</td><td><code>loading.tsx</code> dan <code>error.tsx</code> berlaku untuk seluruh group</td></tr><tr><td><b>Metadata</b></td><td>Ya</td><td>Group bisa meng-override title/description untuk halamannya</td></tr><tr><td><b>Menu aktif</b></td><td>Tidak terbaca dari folder</td><td>Pakai <code>usePathname()</code>, bukan struktur folder</td></tr><tr><td><b>Penamaan fitur</b></td><td>Ya</td><td>Memisahkan billing, admin, publik menjadi folder yang jelas</td></tr></tbody></table><p>Pola pemakaiannya konsisten: halaman publik tanpa chrome, halaman autentikasi yang polos, dan area terproteksi yang ber-sidebar — tiga gaya tampilan, satu root layout. Untuk struktur aplikasi besar, gabungkan group dengan segment dinamis, misal <code>(dashboard)/laporan/[tahun]/page.tsx</code> yang menjadi <code>/laporan/2026</code>.</p>`
    },
    {
      type: 'live',
      title: 'Simulasi: soft navigation <Link> vs muat ulang penuh <a>',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .modes { display: flex; gap: 8px; margin-bottom: 8px; }
  .modes button { flex: 1; padding: 8px; border: 2px solid #cbd5e1; background: #fff; border-radius: 6px;
                  font-weight: 700; cursor: pointer; color: #334155; }
  .modes button.on { border-color: #2563eb; background: #eff6ff; color: #1d4ed8; }
  .browser { border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; overflow: hidden; }
  .bar { display: flex; gap: 6px; align-items: center; padding: 8px; background: #0f172a; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: #475569; }
  .url { flex: 1; background: #1e293b; color: #e2e8f0; border-radius: 4px; padding: 5px 8px;
         font-family: monospace; font-size: 12px; }
  .nav { display: flex; gap: 6px; padding: 8px; border-bottom: 1px solid #e2e8f0; flex-wrap: wrap; }
  .nav button { border: 1px solid #cbd5e1; background: #fff; border-radius: 4px; padding: 5px 10px;
                font-size: 12px; cursor: pointer; }
  .nav button.act { background: #2563eb; border-color: #2563eb; color: #fff; }
  .pane { padding: 12px; min-height: 84px; }
  .pane h4 { margin: 0 0 4px; font-size: 14px; }
  .pane p { margin: 0; font-size: 12.5px; color: #475569; }
  .reload { padding: 26px 12px; text-align: center; font-weight: 700; color: #9a3412; background: #fff7ed; }
  .pref { font-size: 11.5px; color: #64748b; margin: 6px 0 0; min-height: 16px; }
  .pref b { color: #2563eb; }
  .grid { display: flex; gap: 10px; margin-top: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px; }
  .card h5 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
  .file { font-family: monospace; font-size: 11.5px; padding: 3px 6px; border-radius: 4px;
          background: #f1f5f9; margin-bottom: 4px; color: #334155; }
  .file.on { background: #dcfce7; color: #166534; font-weight: 700; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px;
         font-family: monospace; font-size: 11.5px; min-height: 130px; max-height: 150px; overflow: auto; }
  .log div { margin-bottom: 3px; }
  .log b { color: #4ade80; }
  .log i { color: #facc15; font-style: normal; }
</style>
</head>
<body>
<h3>Simulasi: soft navigation (Link) vs muat ulang penuh (a)</h3>
<div class="modes">
  <button id="mLink" class="on">Mode Link (soft)</button>
  <button id="mA">Mode a (full reload)</button>
</div>
<div class="browser">
  <div class="bar">
    <span class="dot"></span><span class="dot"></span><span class="dot"></span>
    <span class="url" id="url">http://localhost:3000/</span>
  </div>
  <div class="nav" id="nav"></div>
  <div class="pane" id="pane"></div>
</div>
<p class="pref" id="pref">Arahkan kursor ke menu — prefetch hanya terjadi pada mode Link.</p>
<div class="grid">
  <div class="card"><h5>File route yang dirender</h5><div id="files"></div></div>
  <div class="card"><h5>Log router</h5><div class="log" id="log"></div></div>
</div>
<script>
  var mode = 'link';
  var current = '/';
  var busy = false;
  var lines = [];

  var ROUTES = [
    { path: '/', label: 'Beranda', file: 'app/page.tsx', title: 'Beranda',
      body: 'Server Component tanpa directive apa pun — HTML-nya sudah jadi dari server.' },
    { path: '/produk?kategori=hardware', label: 'Produk', file: 'app/(public)/produk/page.tsx', title: 'Produk',
      body: 'Query string dibaca useSearchParams; folder (public) tidak muncul di URL.' },
    { path: '/tentang', label: 'Tentang', file: 'app/(public)/tentang/page.tsx', title: 'Tentang',
      body: 'Tidak ada /public/tentang — tanda kurung dibuang dari URL.' },
    { path: '/login', label: 'Login', file: 'app/(auth)/login/page.tsx', title: 'Login',
      body: 'Group (auth) memakai layout polos tanpa sidebar.' },
    { path: '/dashboard', label: 'Dashboard', file: 'app/(dashboard)/dashboard/page.tsx', title: 'Dashboard',
      body: 'Group (dashboard) memakai layout ber-sidebar yang sama untuk seluruh anaknya.' }
  ];

  function find(path) {
    for (var i = 0; i < ROUTES.length; i++) { if (ROUTES[i].path === path) return ROUTES[i]; }
    return ROUTES[0];
  }

  function log(html) {
    lines.push(html);
    if (lines.length > 14) lines.shift();
    var out = '';
    for (var i = 0; i < lines.length; i++) out += '<div>' + lines[i] + '</div>';
    document.getElementById('log').innerHTML = out;
  }

  function markNav(path) {
    var btns = document.querySelectorAll('#nav button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].className = btns[i].getAttribute('data-path') === path ? 'act' : '';
    }
  }

  function renderFiles(path) {
    var r = find(path);
    var html = '<div class="file on">' + r.file + '</div>';
    html += '<div class="file">app/layout.tsx (root, ikut selalu)</div>';
    html += '<div class="file">app/(public)/layout.tsx</div>';
    html += '<div class="file">app/(dashboard)/layout.tsx</div>';
    document.getElementById('files').innerHTML = html;
  }

  function paneHTML(r) {
    return '<h4>' + r.title + '</h4><p>' + r.body + '</p>';
  }

  function navigate(path) {
    if (busy) return;
    var r = find(path);
    current = path;
    document.getElementById('url').textContent = 'http://localhost:3000' + path;
    markNav(path);
    renderFiles(path);

    if (mode === 'link') {
      log('<i>soft:</i> ambil RSC payload untuk ' + path);
      log('render ' + r.file + ' (Server Component)');
      log('History API: pushState — layout tetap, hanya outlet berganti');
      document.getElementById('pane').innerHTML = paneHTML(r);
      log('<b>selesai: tanpa reload, scroll &amp; state lama terjaga</b>');
    } else {
      busy = true;
      document.getElementById('pane').innerHTML = '<div class="reload">Memuat ulang dokumen penuh...</div>';
      log('<i>full:</i> tag a meminta HTML utuh dari server');
      log('seluruh JavaScript dan state lama dimuat ulang dari nol');
      setTimeout(function () {
        document.getElementById('pane').innerHTML = paneHTML(r);
        log('<b>selesai: halaman baru — state lama hilang</b>');
        busy = false;
      }, 650);
    }
  }

  function setMode(m) {
    mode = m;
    document.getElementById('mLink').className = m === 'link' ? 'on' : '';
    document.getElementById('mA').className = m === 'anchor' ? 'on' : '';
    log('<i>mode:</i> ' + (m === 'link'
      ? '<Link> — soft navigation + prefetch'
      : 'tag a — setiap klik memuat ulang dokumen'));
  }

  function buildNav() {
    var nav = document.getElementById('nav');
    var html = '';
    for (var i = 0; i < ROUTES.length; i++) {
      html += '<button data-path="' + ROUTES[i].path + '">' + ROUTES[i].label + '</button>';
    }
    nav.innerHTML = html;
    var btns = nav.querySelectorAll('button');
    for (var j = 0; j < btns.length; j++) {
      (function (btn) {
        var p = btn.getAttribute('data-path');
        btn.onclick = function () { navigate(p); };
        btn.onmouseenter = function () {
          document.getElementById('pref').innerHTML = mode === 'link'
            ? 'prefetch: <b>' + p + '</b> — RSC payload disimpan, klik berikutnya instan'
            : 'prefetch tidak terjadi — tag a biasa mengandalkan penuh ke server saat diklik';
        };
      })(btns[j]);
    }
  }

  document.getElementById('mLink').onclick = function () { setMode('link'); };
  document.getElementById('mA').onclick = function () { setMode('anchor'); };

  buildNav();
  markNav(current);
  renderFiles(current);
  document.getElementById('pane').innerHTML = paneHTML(find(current));
  log('<i>siap:</i> pilih mode lalu klik salah satu menu.');
</script>
</body>
</html>`,
      hint: 'Klik tiap menu pada kedua mode dan bandingkan log router, arahkan kursor ke menu untuk melihat prefetch, lalu perhatikan folder mana yang disorot di panel file route.'
    },
    {
      type: 'tip',
      title: 'Memilih push, replace, atau redirect dengan tenang',
      text: '<ul><li><b>Pakai <code>push</code></b> untuk navigasi yang layak ditarik tombol Back: form sukses ke halaman konfirmasi, item detail, langkah wizard.</li><li><b>Pakai <code>replace</code></b> untuk perubahan tampilan di halaman yang sama: filter, tab, pagination, dan hasil pencarian.</li><li><b>Pakai <code>redirect</code> di server</b> ketika keputusan ada di tangan server (belum login, slug pindah) — ini berlaku juga tanpa JavaScript aktif.</li><li><b>Uji dengan dua kebiasaan:</b> tekan Back setelah membuka modal/filter (harus wajar), dan salin URL lalu buka di tab baru (harus menampilkan halaman yang sama).</li></ul>'
    },
    {
      type: 'warn',
      title: 'Jebakan navigasi yang paling sering muncul',
      text: '<ul><li><b>Mempakai <code>&lt;a&gt;</code> untuk link internal</b> — kamu kehilangan prefetch, kehilangan transisi halus, dan setiap klik membangun ulang seluruh aplikasi.</li><li><b><code>useSearchParams</code> tanpa <code>&lt;Suspense&gt;</code></b> — Next 15/16 menahan prerender dan bisa menggagalkan build statis; bungkus komponen pemakainya.</li><li><b>Memanggil <code>router.push</code> di Server Component</b> — hook navigasi hanya hidup di klien; di server gunakan <code>redirect</code>.</li><li><b>Dua <code>page.tsx</code> untuk path yang sama</b> di dua route group — build ditolak karena path bentrok. Satu URL, satu halaman.</li><li><b>Mengandalkan <code>router.back()</code> tanpa cadangan</b> — bila pengguna datang dari luar situs, history kosong dan tombol itu tidak membawa ke mana pun.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['<code>&lt;Link&gt;</code>', 'Komponen dari <code>next/link</code> untuk navigasi internal: melakukan soft navigation, prefetch, dan mempertahankan state halaman.'],
        ['Soft navigation', 'Pergantian halaman yang hanya mengambil data yang berubah lalu memperbarui URL lewat History API, tanpa memuat ulang dokumen.'],
        ['Prefetch', 'Pengambilan RSC payload sebuah rute sebelum diklik — statis dipratinjau penuh, dinamis parsal.'],
        ['<code>useRouter</code>', 'Hook navigasi klien dari <code>next/navigation</code> dengan metode <code>push</code>, <code>replace</code>, <code>back</code>, <code>refresh</code>, dan <code>prefetch</code>.'],
        ['<code>usePathname</code>', 'Hook yang mengembalikan path aktif tanpa query string — pilihan utama untuk menandai menu aktif.'],
        ['<code>useSearchParams</code>', 'Hook berisi objek <code>URLSearchParams</code> untuk membaca query; wajib berada dalam <code>&lt;Suspense&gt;</code>.'],
        ['<code>redirect</code> / <code>permanentRedirect</code>', 'Fungsi server yang menghentikan render dan mengirim respons 307/308 ke alamat lain.'],
        ['Route Group', 'Folder berformat <code>(nama)</code> yang tidak menjadi segmen URL, dipakai untuk memisahkan layout dan mengelompokkan fitur.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat tiga group — <code>(public)</code>, <code>(auth)</code>, dan <code>(dashboard)</code> — masing-masing dengan <code>layout.tsx</code> berbeda, lalu buktikan lewat browser bahwa URL-nya tetap bersih tanpa nama group.</li><li>Tulis satu halaman yang memakai ketiga hook (<code>usePathname</code>, <code>useSearchParams</code>, <code>useParams</code>) dan pastikan berada dalam <code>&lt;Suspense&gt;</code>; uji dengan mengganti query di address bar.</li><li>Tambahkan proteksi <code>redirect(\'/login\')</code> pada halaman dashboard, lalu buka langsung URL-nya di tab baru (dengan cookie login dihapus) dan amati status responsnya.</li><li>Ganti satu link internal menjadi <code>&lt;a&gt;</code> biasa, bandingkan waktu muat dan perilaku tombol Back, lalu kembalikan ke <code>&lt;Link&gt;</code>.</li><li><b>Checkpoint:</b> kamu bisa memilih <code>&lt;Link&gt;</code> vs <code>&lt;a&gt;</code>, <code>push</code> vs <code>replace</code>, <code>redirect</code> vs <code>router.push</code>, serta menyusun Route Groups tanpa memengaruhi URL.</li></ol>'
    }
  ],
  recap: [
    '<b><code>&lt;Link&gt;</code> melakukan soft navigation</b> dengan prefetch RSC payload dan History API; <code>&lt;a&gt;</code> selalu memuat ulang dokumen penuh sehingga state dan scroll hilang.',
    'Navigasi programmatik lewat <code>useRouter</code>: <b>push</b> menambah history, <b>replace</b> mengganti entri (filter/tab), <b>back</b> kembali; di server gantikan dengan <code>redirect</code>.',
    'URL dibaca tiga cara: <code>usePathname</code> (path), <code>useSearchParams</code> (query, wajib dalam Suspense), dan <code>useParams</code> (segmen dinamis).',
    '<b>Route Groups <code>(group)</code></b> hanya menata folder dan layout — URL tetap tanpa segmen grup, dan satu URL tidak boleh punya dua <code>page.tsx</code>.'
  ]
});
