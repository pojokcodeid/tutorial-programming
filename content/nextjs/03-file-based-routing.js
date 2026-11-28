/* ============================================================
   Pelajaran Next.js — 03: File-Based Routing & Special Files
   (Roadmap Tahap 1.1 — bab Routing & Navigation)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'file-based-routing',
  title: 'File-Based Routing & Special Files',
  chapter: 'Routing & Navigation',
  duration: '14 menit',
  intro: [
    'Bayangkan food court modern: setiap kios punya lokasi tetap mengikuti denah gedung, jadi kamu cukup berjalan mengikuti papan penunjuk — tidak ada yang perlu menyebutkan nomor meja kepada siapa pun. <b>File-based routing bekerja persis begitu</b>: kamu membuat folder dan file di dalam <code>app/</code>, dan struktur itu sendiri yang menjadi alamat URL-nya. Tidak ada berkas router yang didaftarkan, tidak ada konfigurasi path.',
    'Di pelajaran ini kamu menelusuri bagaimana folder berubah menjadi URL dan membaca <b>segment tree</b> dari sebuah alamat, lalu mempelajari tujuh file khusus: <code>page.tsx</code>, <code>layout.tsx</code> (root layout wajib), <code>template.tsx</code>, <code>loading.tsx</code>, <code>error.tsx</code>, <code>not-found.tsx</code>, dan <code>global-error.tsx</code>.',
    'Kamu juga akan membedakan layout yang bertahan antar navigasi dengan template yang selalu dirender ulang, memetakan folder ke URL secara manual lewat tabel, dan menutup dengan simulator yang menunjukkan file mana yang melayani satu URL beserta file khusus apa saja yang ikut meringkupinya.'
  ],
  objectives: [
    'Menjelaskan cara kerja filesystem routing dan membaca segment tree dari satu URL',
    'Membuat <code>page.tsx</code> untuk route statis serta memetakan struktur folder ke URL dengan tepat',
    'Memasang file khusus (layout, template, loading, error, not-found, global-error) pada segment yang tepat beserta kapan masing-masing dipakai',
    'Membedakan persistensi layout dari render ulang template serta menunjukkan posisi root layout yang wajib ada'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Folder adalah alamat: filesystem routing</h3><p>Di App Router, <b>setiap folder di <code>app/</code> mewakili satu segmen URL</b>, dan <code>page.tsx</code> adalah file yang membuat segmen itu menjadi halaman yang bisa dikunjungi. Tidak ada pendaftaran route, tidak ada array konfigurasi — menambah satu folder sama saja dengan menambah satu alamat. Struktur folder inilah yang disebut <b>segment tree</b>: akarnya adalah <code>app/</code>, cabangnya adalah folder, daunnya adalah halaman.</p><p>Konsekuensinya sangat praktis: dua developer yang membuat folder yang sama akan menghasilkan URL yang sama, dan siapa pun bisa menebak alamat sebuah halaman hanya dengan membaca struktur folder. Kekuatan itu datang bersama satu kewajiban: <b>penamaan file harus benar</b>, karena Next.js hanya mengenali nama khusus tertentu.</p>'
    },
    {
      type: 'example',
      title: 'page.tsx: satu file untuk satu halaman',
      lang: 'tsx',
      output: false,
      code: `// app/page.tsx — melayani URL persis /
export default function HomePage() {
  return (
    <main>
      <h1>Selamat datang</h1>
      <p>Halaman ini lahir dari folder app yang berisi page.tsx.</p>
    </main>
  );
}

// app/about/page.tsx — melayani URL /about
export default function AboutPage() {
  return (
    <main>
      <h1>Tentang Saya</h1>
      <p>Cukup buat folder about, lalu file page.tsx di dalamnya.</p>
    </main>
  );
}`,
      explain: [
        'Nama file wajib <code>page</code> dengan ekstensi <code>.tsx</code>, <code>.jsx</code>, atau <code>.js</code>; nama lain tidak akan dikenali sebagai halaman sehingga URL-nya tidak ada.',
        'Tidak ada baris pendaftaran route di mana pun — menambah folder <code>about</code> otomatis menambah alamat <code>/about</code> begitu server menyegarkan.',
        'Komponen di dalamnya adalah Server Component bawaan App Router: tidak ada <code>"use client"</code>, sehingga tidak ada JavaScript routing yang dibebankan ke browser untuk komponen ini.',
        'Ekspor default wajib ada; yang diekspor bukan URL melainkan React component yang merender konten halaman.'
      ]
    },
    {
      type: 'example',
      title: 'Peta folder ke URL (baca seperti peta gedung)',
      lang: 'text',
      output: false,
      code: `app/
├── page.tsx                          → /
├── about/page.tsx                    → /about
├── blog/
│   ├── page.tsx                      → /blog
│   ├── loading.tsx                   → (bukan URL: skeleton untuk /blog)
│   └── [slug]/page.tsx               → /blog/halo-dunia   (slug = "halo-dunia")
├── dashboard/
│   ├── layout.tsx                    → (bukan URL: pembungkus /dashboard)
│   ├── page.tsx                      → /dashboard
│   └── settings/page.tsx             → /dashboard/settings
└── products/[id]/page.tsx            → /products/42       (id = "42")

# Perhatikan tiga aturan baca:
# 1. folder = segmen, page.tsx = halaman
# 2. folder tanpa page.tsx TIDAK menjadi halaman (dashboard saja tidak cukup)
# 3. tanda kurung siku menangkap isi segmen — dibahas lengkap di pelajaran berikutnya`,
      explain: [
        'Setiap baris pohon dibaca dari akar ke bawah: <code>dashboard</code> lalu <code>settings</code> menghasilkan dua segmen sehingga URL-nya <code>/dashboard/settings</code>.',
        'File khusus seperti <code>loading.tsx</code> dan <code>layout.tsx</code> hidup berdampingan dengan <code>page.tsx</code> tetapi tidak menambah segmen URL — mereka mengatur perilaku segmen, bukan alamatnya.',
        'Folder <code>dashboard</code> tanpa <code>page.tsx</code> hanya menjadi wadah; mengakses <code>/dashboard</code> akan menghasilkan 404 sampai kamu membuat halamannya.',
        'Segmen dinamis ditulis dalam kurung siku dan bisa bernama bebas — yang penting konsisten karena namanya menjadi kunci saat membaca <code>params</code>.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 400" width="760" role="img" aria-label="Segment tree untuk URL blog halo: URL dipecah menjadi akar app dengan root layout lalu segment blog dengan layout loading dan error lalu halaman dynamic slug, ditemani daftar tujuh file khusus dan perannya masing-masing">
        <text x="380" y="30" class="u-title">URL dipecah menjadi segment; file khusus mengatur perilakunya</text>
        <rect x="30" y="54" width="300" height="48" rx="8" class="u-hd"/>
        <text x="180" y="74" class="u-title">URL: /blog/halo</text>
        <text x="180" y="94" class="u-lbl" text-anchor="middle">dua segmen: blog · halo</text>
        <line x1="180" y1="106" x2="180" y2="132" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="136" width="300" height="56" rx="8" class="u-box"/>
        <text x="180" y="160" class="u-title">app/ — root segment</text>
        <text x="180" y="182" class="u-lbl" text-anchor="middle">layout.tsx (wajib membingkai)</text>
        <line x1="180" y1="192" x2="180" y2="214" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="218" width="300" height="56" rx="8" class="u-box"/>
        <text x="180" y="242" class="u-title">app/blog/ — segment</text>
        <text x="180" y="264" class="u-lbl" text-anchor="middle">layout.tsx · loading.tsx · error.tsx</text>
        <line x1="180" y1="274" x2="180" y2="296" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="300" width="300" height="56" rx="8" class="u-hl"/>
        <text x="180" y="324" class="u-title">app/blog/[slug]/page.tsx</text>
        <text x="180" y="346" class="u-lbl" text-anchor="middle">slug = "halo" → konten halaman</text>
        <rect x="400" y="136" width="330" height="220" rx="8" class="u-box"/>
        <text x="565" y="164" class="u-title">Tujuh file khusus dan perannya</text>
        <text x="418" y="192" class="u-lbl">page.tsx → konten halaman (jadi URL)</text>
        <text x="418" y="216" class="u-lbl">layout.tsx → pembungkus persisten</text>
        <text x="418" y="240" class="u-lbl">template.tsx → dirender ulang tiap pindah</text>
        <text x="418" y="264" class="u-lbl">loading.tsx → skeleton saat segment dimuat</text>
        <text x="418" y="288" class="u-lbl">error.tsx → tangkap error satu segment</text>
        <text x="418" y="312" class="u-lbl">not-found.tsx → 404 pada segment</text>
        <text x="418" y="336" class="u-lbl">global-error.tsx → jaga saat root layout gagal</text>
        <text x="380" y="386" class="u-lbl" text-anchor="middle">file khusus diwarisi dari folder di atasnya — di situlah letak kekuatan segment tree</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 3.1</b> — Segment tree memecah URL menjadi berkas: root layout membingkai, segment menambah file khususnya, dan page.tsx menyediakan konten</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>Tabel file khusus: kapan dipakai</h3><p>Enam file khusus pertama hidup di dalam folder segment, sedangkan satu sisanya menempel di root. Semuanya opsional kecuali <code>layout.tsx</code> pada root:</p><table><thead><tr><th>File</th><th>Fungsi</th><th>Catatan penting</th></tr></thead><tbody><tr><td><code>page.tsx</code></td><td>Menyediakan konten halaman untuk URL segment itu</td><td>Satu-satunya yang membuat folder menjadi halaman</td></tr><tr><td><code>layout.tsx</code></td><td>Membungkus seluruh anak segment dan <b>persisten</b> antar navigasi</td><td>Root layout wajib me-render <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code></td></tr><tr><td><code>template.tsx</code></td><td>Seperti layout, tetapi <b>dirender ulang</b> setiap kali segment dimasuki</td><td>Tepat untuk animasi transisi atau mereset state</td></tr><tr><td><code>loading.tsx</code></td><td>Skeleton otomatis selama segment belum selesai dirender</td><td>Merupakan Suspense boundary tanpa menulis Suspense manual</td></tr><tr><td><code>error.tsx</code></td><td>Menangkap error saat render segment beserta anaknya</td><td>Wajib <code>"use client"</code> dan menerima prop <code>error</code> serta <code>reset</code></td></tr><tr><td><code>not-found.tsx</code></td><td>Tampil ketika <code>notFound()</code> dipanggil atau URL tidak cocok</td><td>Bisa dipasang per segment maupun di root</td></tr><tr><td><code>global-error.tsx</code></td><td>Penjaga terakhir saat root layout sendiri yang gagal</td><td>Harus me-render <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code> sendiri</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Root layout: satu-satunya berkas wajib',
      lang: 'tsx',
      output: false,
      code: `// app/layout.tsx — WAJIB ada, membingkai seluruh aplikasi
import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Personal Profile',
  description: 'Situs perkenalan diri'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <header>
          <a href="/">Beranda</a> <a href="/about">Tentang</a>
        </header>
        <main>{children}</main>
        <footer>Dibuat dengan Next.js</footer>
      </body>
    </html>
  );
}`,
      explain: [
        'Root layout wajib me-render <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code>; tanpa keduanya build akan berhenti dengan pesan error yang jelas.',
        'Prop <code>children</code> adalah outlet: di situlah Next.js menaruh halaman yang sedang diminta, sementara header dan footer tetap tinggal.',
        'Karena layout membingkai seluruh route, layout inilah tempat yang tepat untuk navbar global, penyedia tema, dan metadata dasar aplikasi.',
        'Ekspor <code>metadata</code> dibaca server dan ikut dalam HTML pertama — itulah bahan utama SEO yang dibahas pada pelajaran Metadata.'
      ]
    },
    {
      type: 'example',
      title: 'loading, not-found, error, dan global-error bekerja berdampingan',
      lang: 'tsx',
      output: false,
      code: `// app/blog/loading.tsx — skeleton untuk /blog dan seluruh anaknya
export default function BlogLoading() {
  return <p>Memuat artikel...</p>;
}

// app/blog/not-found.tsx — dipanggil ketika notFound() dijalankan
export default function BlogNotFound() {
  return <h2>Artikel tidak ditemukan</h2>;
}

// app/blog/error.tsx — error boundary segment (wajib Client Component)
'use client';

export default function BlogError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <h2>Gagal memuat artikel</h2>
      <p>{error.message}</p>
      <button onClick={reset}>Coba lagi</button>
    </div>
  );
}

// app/global-error.tsx — menggantikan root layout saat layout yang gagal
'use client';

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html>
      <body>
        <h2>Terjadi kesalahan fatal</h2>
        <button onClick={reset}>Muat ulang</button>
      </body>
    </html>
  );
}`,
      explain: [
        '<code>loading.tsx</code> bekerja tanpa konfigurasi apa pun: begitu segmen <code>blog</code> mulai dirender, skeleton ini yang dikirim lebih dulu.',
        '<code>error.tsx</code> memakai directive <code>"use client"</code> karena ia menangani event klik; prop <code>reset</code> meminta Next.js mencoba render ulang segmen tersebut.',
        'Prop <code>digest</code> pada objek error adalah kode ringkas yang aman ditampilkan di produksi tanpa membocorkan detail internal.',
        '<code>global-error.tsx</code> berdiri di atas root layout, jadi ia harus menyediakan <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code> miliknya sendiri — inilah perbedaan paling mudah dilupakan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Layout bertahan, template dirender ulang</h3><p>Pertanyaan paling sering muncul di tahap ini: &quot;bagaimana caranya agar sidebar tidak kedip setiap kali aku pindah halaman?&quot; Jawabannya ada di sifat <b>layout yang persisten</b>. Ketika kamu berpindah dalam satu segment, layout tidak dirender ulang — hanya <code>{children}</code>-nya yang berganti, sehingga state seperti posisi scroll dan isi input tetap terjaga.</p><table><thead><tr><th>Aspek</th><th><code>layout.tsx</code></th><th><code>template.tsx</code></th></tr></thead><tbody><tr><td>Render ulang saat pindah halaman</td><td>Tidak — komponen tetap terpasang</td><td>Ya — selalu dibuat baru</td></tr><tr><td>State dan DOM</td><td>Dipertahankan</td><td>Disetel ulang</td></tr><tr><td>Cocok untuk</td><td>Navbar, sidebar, penyedia tema</td><td>Animasi transisi, reset scroll, toast per halaman</td></tr><tr><td>Pewarisan</td><td>Membungkus segmen di bawahnya</td><td>Hanya segmen tempat file itu berada</td></tr><tr><td>Bisa keduanya sekaligus?</td><td colspan="2">Bisa — layout membingkai lebih dulu, template berada di dalamnya</td></tr></tbody></table><p>Aturan baca pewarisannya sederhana: file khusus pada folder manapun di atas segmentmu ikut meringkupi halaman itu, kecuali kamu berpindah ke cabang pohon lain. Karena itu <code>error.tsx</code> di root menangkap error dari mana pun, sedangkan <code>error.tsx</code> di <code>blog/</code> hanya menangani isi blog.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: menebak file yang melayani sebuah URL',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .bar { display: flex; gap: 6px; margin-bottom: 8px; }
  .bar input { flex: 1; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; font-family: ui-monospace, monospace; }
  .bar button { padding: 7px 13px; border: 0; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 700; font-size: 12.5px; cursor: pointer; }
  .bar button:hover { background: #1d4ed8; }
  .presets { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 5px 11px; font-size: 12px; font-weight: 600; cursor: pointer; color: #334155; }
  .chip:hover { border-color: #2563eb; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 200px; }
  .lbl { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: #64748b; margin-bottom: 6px; }
  .file { display: block; width: 100%; text-align: left; border: 0; background: transparent; padding: 5px 7px; font-family: ui-monospace, monospace; font-size: 12px; border-radius: 5px; cursor: pointer; color: #334155; }
  .file:hover { background: #f1f5f9; }
  .file.on { background: #eef2ff; color: #1d4ed8; font-weight: 700; }
  .role { display: inline-block; background: #2563eb; color: #fff; font-size: 11px; font-weight: 700; border-radius: 9999px; padding: 3px 9px; margin-bottom: 6px; }
  .role.bad { background: #dc2626; }
  .role.ok { background: #16a34a; }
  .kv { font-family: ui-monospace, monospace; font-size: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 9px; margin-bottom: 6px; word-break: break-word; }
  .desc { margin: 4px 0 0; font-size: 12.5px; line-height: 1.55; color: #475569; }
  .chain { font-family: ui-monospace, monospace; font-size: 11.5px; line-height: 1.7; color: #334155; white-space: pre-wrap; }
  .note { margin-top: 10px; font-size: 12px; color: #334155; background: #eef2ff; border-left: 3px solid #2563eb; padding: 8px 10px; border-radius: 0 6px 6px 0; }
  .note b { color: #1d4ed8; }
</style>
</head>
<body>
<h3>Peta file khusus → URL (App Router)</h3>
<div class="bar">
  <input type="text" id="url" value="/blog/halo">
  <button id="go">Cocokkan URL</button>
</div>
<div class="presets" id="presets"></div>
<div class="grid">
  <div class="card">
    <div class="lbl">Klik file untuk melihat perannya</div>
    <div id="tree"></div>
  </div>
  <div class="card">
    <div class="lbl">Hasil pencocokan URL</div>
    <div id="hasil"></div>
  </div>
</div>
<div class="note" id="note">Klik salah satu URL contoh, atau ketik URL sendiri lalu tekan Enter.</div>
<script>
  var FILES = [
    { p: 'app/layout.tsx', url: 'membungkus semua URL', role: 'root layout',
      desc: 'Wajib ada: me-render tag html dan body, lalu menerima children sebagai seluruh isi aplikasi.' },
    { p: 'app/page.tsx', url: '/', role: 'page',
      desc: 'Satu-satunya file yang membuat folder menjadi halaman; ini halaman beranda.' },
    { p: 'app/about/page.tsx', url: '/about', role: 'page',
      desc: 'Folder about menjadi segmen, page.tsx menyediakan kontennya.' },
    { p: 'app/blog/layout.tsx', url: '/blog dan anaknya', role: 'layout segment',
      desc: 'Membungkus semua halaman di bawah /blog dan tetap tampil saat pindah antar artikel.' },
    { p: 'app/blog/loading.tsx', url: '/blog dan anaknya', role: 'loading',
      desc: 'Skeleton otomatis untuk segment blog; tidak menambah URL apa pun.' },
    { p: 'app/blog/error.tsx', url: '/blog dan anaknya', role: 'error boundary',
      desc: 'Menangkap error di dalam blog saja; wajib Client Component karena memakai event.' },
    { p: 'app/blog/[slug]/page.tsx', url: '/blog/halo', role: 'page dinamis',
      desc: 'Satu file melayani banyak URL; isi segmen dibaca dari params.slug.' },
    { p: 'app/dashboard/layout.tsx', url: '/dashboard dan anaknya', role: 'layout segment',
      desc: 'Pembungkus dashboard; tetap tinggal saat kamu pindah ke settings.' },
    { p: 'app/dashboard/settings/page.tsx', url: '/dashboard/settings', role: 'page nested',
      desc: 'Dua folder berjenjang menghasilkan dua segmen URL.' },
    { p: 'app/not-found.tsx', url: '404', role: 'not-found',
      desc: 'Dipakai ketika tidak ada page.tsx yang cocok atau notFound() dipanggil.' },
    { p: 'app/global-error.tsx', url: 'seluruh aplikasi', role: 'global error',
      desc: 'Penjaga terakhir saat root layout gagal; menyediakan html dan body sendiri.' }
  ];

  var tree = document.getElementById('tree');
  var hasil = document.getElementById('hasil');
  var note = document.getElementById('note');
  var urlInput = document.getElementById('url');

  FILES.forEach(function (f, i) {
    var b = document.createElement('button');
    b.className = 'file';
    b.textContent = f.p;
    b.addEventListener('click', function () {
      document.querySelectorAll('.file').forEach(function (x) { x.className = 'file'; });
      b.className = 'file on';
      showFile(f);
    });
    tree.appendChild(b);
  });

  function showFile(f) {
    hasil.innerHTML = '';
    var badge = document.createElement('span');
    badge.className = 'role';
    badge.textContent = f.role;
    hasil.appendChild(badge);
    var kv = document.createElement('div');
    kv.className = 'kv';
    kv.textContent = f.p + '   →   ' + f.url;
    hasil.appendChild(kv);
    var d = document.createElement('p');
    d.className = 'desc';
    d.textContent = f.desc;
    hasil.appendChild(d);
    note.innerHTML = '';
    note.appendChild(document.createTextNode('File khusus tidak menambah URL: yang menentukan alamat hanyalah '));
    var strong = document.createElement('b');
    strong.textContent = 'page.tsx';
    note.appendChild(strong);
    note.appendChild(document.createTextNode(' di dalam folder.'));
  }

  function resolve(url) {
    var parts = url.split('/').filter(function (s) { return s.length > 0; });
    if (parts.length === 0) {
      return { ok: true, file: 'app/page.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/page.tsx  — konten halaman'],
        note: 'URL kosong (root) dilayani page.tsx paling atas, dibungkus root layout.' };
    }
    if (parts.length === 1 && parts[0] === 'about') {
      return { ok: true, file: 'app/about/page.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/about/page.tsx  — konten halaman'],
        note: 'Satu folder satu segmen; tidak ada file khusus di folder about sehingga hanya root layout yang meringkupi.' };
    }
    if (parts.length === 1 && parts[0] === 'blog') {
      return { ok: true, file: 'app/blog/page.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/blog/layout.tsx  — layout segment',
                'app/blog/loading.tsx  — skeleton bila lambat', 'app/blog/error.tsx  — penjaga error',
                'app/blog/page.tsx  — konten halaman'],
        note: 'File khusus pada folder blog ikut meringkupi halaman ini; layout-nya bertahan saat kamu pindah antar artikel.' };
    }
    if (parts.length === 2 && parts[0] === 'blog') {
      return { ok: true, file: 'app/blog/[slug]/page.tsx', params: '{ slug: "' + parts[1] + '" }',
        chain: ['app/layout.tsx  — root layout', 'app/blog/layout.tsx  — layout segment',
                'app/blog/loading.tsx  — skeleton bila lambat', 'app/blog/error.tsx  — penjaga error',
                'app/blog/[slug]/page.tsx  — konten halaman'],
        note: 'Segmen kedua ditangkap oleh folder [slug]; nilainya dibaca lewat await params pada Next.js 15+.' };
    }
    if (parts.length === 1 && parts[0] === 'dashboard') {
      return { ok: false, file: 'app/not-found.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/not-found.tsx  — halaman 404'],
        note: 'Folder dashboard ada, tetapi tanpa page.tsx ia bukan halaman — /dashboard menghasilkan 404.' };
    }
    if (parts.length === 2 && parts[0] === 'dashboard' && parts[1] === 'settings') {
      return { ok: true, file: 'app/dashboard/settings/page.tsx', params: '{ }',
        chain: ['app/layout.tsx  — root layout', 'app/dashboard/layout.tsx  — layout segment',
                'app/dashboard/settings/page.tsx  — konten halaman'],
        note: 'Dua folder dua segmen; layout dashboard tetap tampil karena kamu masih berada di dalam cabangnya.' };
    }
    return { ok: false, file: 'app/not-found.tsx', params: '{ }',
      chain: ['app/layout.tsx  — root layout', 'app/not-found.tsx  — halaman 404'],
      note: 'Tidak ada folder yang cocok dengan URL itu, jadi Next.js merender app/not-found.tsx.' };
  }

  function cocokkan(url) {
    var r = resolve(url);
    hasil.innerHTML = '';
    var badge = document.createElement('span');
    badge.className = 'role ' + (r.ok ? 'ok' : 'bad');
    badge.textContent = r.ok ? '200 OK' : '404 Not Found';
    hasil.appendChild(badge);
    var kv = document.createElement('div');
    kv.className = 'kv';
    kv.textContent = 'file : ' + r.file + '\\nparams : ' + r.params;
    hasil.appendChild(kv);
    var lbl = document.createElement('div');
    lbl.className = 'lbl';
    lbl.textContent = 'Rantai file khusus yang meringkupi';
    lbl.style.marginTop = '8px';
    hasil.appendChild(lbl);
    var chain = document.createElement('div');
    chain.className = 'chain';
    chain.textContent = r.chain.join('\\n');
    hasil.appendChild(chain);
    note.textContent = r.note;
  }

  var PRESETS = ['/', '/about', '/blog', '/blog/halo', '/dashboard', '/dashboard/settings', '/halaman-tidak-ada'];
  var presets = document.getElementById('presets');
  PRESETS.forEach(function (u) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.textContent = u;
    b.addEventListener('click', function () {
      urlInput.value = u;
      cocokkan(u);
    });
    presets.appendChild(b);
  });

  function dariInput() {
    var u = urlInput.value.trim() || '/';
    if (u.charAt(0) !== '/') u = '/' + u;
    urlInput.value = u;
    cocokkan(u);
  }

  document.getElementById('go').addEventListener('click', dariInput);
  urlInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') dariInput();
  });

  cocokkan('/blog/halo');
</script>
</body>
</html>`,
      hint: 'Klik file di panel kiri untuk melihat perannya, lalu ketik URL (atau pakai tombol contoh) untuk melihat file mana yang melayani serta rantai file khusus yang meringkupinya — coba /dashboard untuk melihat 404.'
    },
    {
      type: 'tip',
      title: 'Strategi: baca URL dari akar, uji dengan build',
      text: '<p>Latih membaca segment tree dengan cara ini: potong URL pada setiap garis miring, lalu petakan potongan itu ke folder dari <code>app/</code> ke bawah. <code>/dashboard/settings</code> menjadi dua potongan, jadi kamu butuh <code>app/dashboard/settings/page.tsx</code>. Setelah yakin, jalankan <code>npm run build</code> — terminal akan mencetak tabel <b>Route (app)</b> berisi semua URL yang berhasil didaftarkan beserta ukuran berkasnya. Periksa apakah daftar itu persis seperti dugaanmu; selisihnya menunjukkan file yang salah nama atau folder yang belum punya <code>page.tsx</code>.</p>'
    },
    {
      type: 'warn',
      title: 'Jebakan penamaan file dan root layout',
      text: '<ul><li><b>Salah menulis nama file</b> — <code>index.tsx</code>, <code>Index.tsx</code>, atau <code>pages.tsx</code> tidak dikenali App Router. Yang valid hanya <code>page</code>, <code>layout</code>, <code>template</code>, <code>loading</code>, <code>error</code>, <code>not-found</code>, dan <code>global-error</code> dengan ekstensi yang didukung.</li><li><b>Lupa root layout</b> — tanpa <code>app/layout.tsx</code> yang me-render <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code>, build langsung berhenti. File bawaan dari create-next-app sudah benar; jangan menghapusnya.</li><li><b>Menaruh <code>"use client"</code> di seluruh file khusus</b> — hanya <code>error.tsx</code> dan <code>global-error.tsx</code> yang memang wajib client karena menangani event; <code>loading</code>, <code>not-found</code>, dan layout tetap Server Component.</li><li><b>Mengira <code>error.tsx</code> menangkap error di seluruh aplikasi</b> — ia menangani satu segment beserta anaknya; untuk kegagalan global yang menimpa root layout, pasang <code>global-error.tsx</code>.</li><li><b>Menaruh folder tanpa <code>page.tsx</code> lalu bingung kenapa 404</b> — folder hanya menjadi halaman ketika ada <code>page</code> di dalamnya.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['File-based routing', 'Sistem routing App Router di mana struktur folder di <code>app/</code> menentukan URL tanpa berkas konfigurasi router.'],
        ['Segment', 'Satu potongan URL yang diwakili satu folder; <code>/dashboard/settings</code> terdiri dari dua segmen.'],
        ['Segment tree', 'Pohon folder dari <code>app/</code> ke bawah yang menjadi sumber kebenaran seluruh alamat aplikasi.'],
        ['page.tsx', 'File khusus yang menyediakan konten halaman; satu-satunya yang membuat folder menjadi URL.'],
        ['layout.tsx', 'File khusus yang membungkus anak segment dan bertahan antar navigasi; wajib pada root.'],
        ['template.tsx', 'Varian layout yang selalu dirender ulang setiap segment dimasuki, sehingga state-nya disetel ulang.'],
        ['loading.tsx', 'Skeleton otomatis yang menjadi Suspense boundary untuk satu segment tanpa menulis Suspense manual.'],
        ['error.tsx', 'Error boundary per segment yang wajib Client Component dan menerima prop error serta reset.'],
        ['not-found.tsx', 'Halaman 404 segment yang tampil ketika <code>notFound()</code> dipanggil atau URL tidak cocok.'],
        ['global-error.tsx', 'Penjaga terakhir yang menggantikan root layout saat layout itu sendiri gagal dirender.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat empat halaman statis (<code>/</code>, <code>/about</code>, <code>/skills</code>, <code>/projects</code>) beserta root layout yang memuat navbar, lalu cocokkan URL-nya di browser dan catat folder mana yang menampilkannya.</li><li>Tempatkan <code>loading.tsx</code> dan <code>error.tsx</code> pada satu segment, lalu paksa error dengan melempar <code>throw new Error</code> di halaman itu dan amati file mana yang tampil.</li><li>Buat folder <code>app/legacy</code> tanpa <code>page.tsx</code>, akses <code>/legacy</code>, lalu jelaskan mengapa hasilnya 404 dan perbaiki dengan menambahkan file yang tepat.</li><li>Tambahkan <code>template.tsx</code> bersandingan dengan <code>layout.tsx</code> pada satu segment dan buktikan perbedaannya: state input di layout bertahan, sedangkan di template hilang.</li><li><b>Checkpoint:</b> kamu bisa membaca segment tree dari sebuah URL, memetakan folder ke URL tanpa bantuan, memasang ketujuh file khusus pada tempatnya, serta menjelaskan kapan layout bertahan dan kapan template dirender ulang.</li></ol>'
    }
  ],
  recap: [
    '<b>File-based routing</b>: setiap folder di <code>app/</code> adalah satu segmen URL dan <code>page.tsx</code> membuatnya menjadi halaman yang bisa dikunjungi.',
    'Tujuh file khusus mengatur perilaku segment: <b>page</b> (konten), <b>layout</b> (pembungkus persisten), <b>template</b> (render ulang), <b>loading</b> (skeleton), <b>error</b> (penjaga), <b>not-found</b> (404), dan <b>global-error</b> (jaga root).',
    '<b>Root layout wajib ada</b> di <code>app/layout.tsx</code> dan harus me-render <code>&lt;html&gt;</code> serta <code>&lt;body&gt;</code>; tanpa itu build langsung berhenti.',
    'File khusus diwarisi dari folder di atasnya, dan hanya <code>page.tsx</code> yang menentukan alamat — folder tanpa <code>page</code> tetap 404.'
  ]
});
