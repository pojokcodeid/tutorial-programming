/* ============================================================
   Pelajaran Next.js — 06: Parallel & Intercepting Routes
   (Roadmap Tahap 1.6 — bab Routing & Navigation)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'parallel-intercepting-routes',
  title: 'Parallel & Intercepting Routes (Modal Navigation)',
  chapter: 'Routing & Navigation',
  duration: '13 menit',
  intro: [
    'Bayangkan galeri seni dengan dua pintu masuk. Pintu depan membawamu ke pameran utuh, sedangkan jendela samping memperlihatkan satu karya berbingkai tepat di dinding yang kamu lihat sekarang — karyanya bisa sama, tapi pengalamannya berbeda tergantung dari mana kamu datang. <b>Parallel dan Intercepting Routes bekerja persis begitu</b>: beberapa halaman hidup dalam satu layout, dan satu URL bisa tampil sebagai halaman utuh atau sebagai modal di atas halaman sebelumnya.',
    'Di pelajaran ini kamu memakai slot <code>@folder</code> untuk merender beberapa route sekaligus (multi-view), melengkapi slot dengan <code>default.tsx</code> sebagai fallback, lalu memasang Intercepting Routes dengan awalan <code>(.)</code>, <code>(..)</code>, dan <code>(..)(..)</code> untuk membangun modal navigation yang URL-nya bisa dibagikan.',
    'Semua contoh memakai App Router Next.js 15/16. Kuncinya hanya satu kalimat: <b>soft navigation membuka modal, hard refresh membuka halaman penuh</b> — dan perbedaan itulah yang harus kamu rancang sejak awal, bukan ditambal setelah aplikasi jadi.'
  ],
  objectives: [
    'Menjelaskan slot parallel route <code>@folder</code> beserta cara menerimanya sebagai props pada layout induk',
    'Menulis <code>default.tsx</code> untuk mengisi slot yang tidak cocok saat load awal atau refresh',
    'Menggunakan Intercepting Routes <code>(.)</code>, <code>(..)</code>, dan <code>(..)(..)</code> untuk membangun modal navigation',
    'Membedakan perilaku soft navigation (modal terbuka di atas konteks) dari hard refresh (halaman penuh)'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Parallel Routes: beberapa halaman hidup dalam satu layout</h3><p>Layout pada dasarnya hanya punya satu outlet: <code>children</code>. Parallel Routes menambah outlet bernama lewat folder <code>@nama</code>, sehingga satu URL bisa merender beberapa halaman sekaligus — panel tim dan panel analitik di dashboard, atau konten utama dan sisi kanan di feed. Slot diterima sebagai <b>props dengan nama folder tanpa tanda <code>@</code></b>, dan masing-masing slot boleh punya <code>page.tsx</code>, <code>layout.tsx</code>, <code>loading.tsx</code>, bahkan <code>error.tsx</code> sendiri.</p><table><thead><tr><th>Konsep</th><th>Keterangan</th></tr></thead><tbody><tr><td><code>@folder</code></td><td>Named slot; namanya menjadi props layout induk</td></tr><tr><td><code>children</code></td><td>Slot implisit — <code>app/page.tsx</code> setara dengan <code>app/@children/page.tsx</code></td></tr><tr><td>URL</td><td>Slot bukan segmen: <code>app/dashboard/@team/settings</code> tetap menjadi <code>/dashboard/settings</code></td></tr><tr><td>Navigasi soft</td><td>Slot yang tidak terlibat <b>mempertahankan</b> subpage aktifnya</td></tr><tr><td>Load awal / refresh</td><td>State slot tak bisa dipulihkan → render <code>default.tsx</code>, atau 404 bila tidak ada</td></tr><tr><td>Streaming</td><td>Tiap slot punya boundary loading/error sendiri sehingga bisa mengalir independen</td></tr></tbody></table><p>Satu aturan yang sering membuat kaget: bila satu slot pada level tertentu dirender dinamis, maka seluruh slot di level itu ikut dinamis — Next.js hanya mengirim satu prerender per segmen. Karena itu jangan mencampur slot statis dan dinamis dalam satu level.</p>`
    },
    {
      type: 'example',
      title: 'Layout yang merender children bersama dua slot',
      lang: 'tsx',
      output: false,
      code: `// app/dashboard/layout.tsx — tiga outlet aktif pada URL yang sama
import Link from 'next/link';

export default function DashboardLayout({
  children,
  team,
  analytics
}: {
  children: React.ReactNode;
  team: React.ReactNode;
  analytics: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <nav className="menu">
        <Link href="/dashboard">Ringkasan</Link>
        <Link href="/dashboard/tim">Tim</Link>
        <Link href="/dashboard/analitik">Analitik</Link>
      </nav>
      <main>{children}</main>
      <aside>{team}</aside>       {/* app/dashboard/@team */}
      <aside>{analytics}</aside>  {/* app/dashboard/@analytics */}
    </div>
  );
}`,
      explain: [
        'Nama props persis dengan nama folder tanpa <code>@</code>: folder <code>@team</code> menjadi props <code>team</code>. Lupa satu slot di props akan membuatnya tidak pernah tampil, tanpa error yang jelas.',
        'Ketiganya dirender pada URL yang sama — inilah <i>multi-view</i>: kamu bisa menampilkan ringkasan utama, tabel tim, dan grafik analitik tanpa pengguna berpindah halaman.',
        'Setiap slot adalah pohon komponen sendiri dengan <code>loading.tsx</code> dan <code>error.tsx</code> masing-masing, sehingga grafik yang lambat tidak menahan tabel tim.',
        'Menu navigasi tetap memakai <code>&lt;Link&gt;</code> biasa; URL berubah normal, yang berbeda hanya bagaimana tiap slot meresponsnya.'
      ]
    },
    {
      type: 'example',
      title: 'default.tsx: penyelamat slot saat halaman di-refresh',
      lang: 'tsx',
      output: false,
      code: `// app/dashboard/@analytics/default.tsx
// tampil ketika URL tujuan tidak punya isi untuk slot ini
export default function AnalyticsDefault() {
  return (
    <div className="muted">
      Buka laporan analitik untuk menampilkan grafik di panel ini.
    </div>
  );
}

// app/dashboard/@team/default.tsx — slot modal memang ingin kosong
export default function TeamDefault() {
  return null;
}`,
      explain: [
        'Saat load awal atau refresh, Next.js tidak tahu subpage mana yang aktif untuk tiap slot; <code>default.tsx</code> menjadi isi sementaranya. Tanpa file ini, hasilnya adalah 404.',
        'Pada navigasi soft, slot yang tidak terlibat tetap menampilkan subpage lama — <code>default.tsx</code> tidak ikut bermain di sana.',
        'Mengembalikan <code>null</code> adalah cara sah untuk membuat slot benar-benar tidak tampil, pola standar untuk slot modal.',
        '<code>default.tsx</code> berbeda dari <code>not-found.tsx</code>: default <b>menggantikan</b> konten slot, sedangkan <code>notFound()</code> memaksa seluruh segment menampilkan halaman 404.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Intercepting Routes: menangkap rute lain tanpa meninggalkan konteks</h3><p>Intercepting Routes memakai awalan yang meniru sintaks <code>../</code> pada jalur file, tapi dihitung berdasarkan <b>segmen route</b> — folder <code>@slot</code> tidak dihitung sebagai segmen. Dengan kata lain, kamu memberi tahu Next.js: &quot;ketika seseorang menuju rute ini, tampilkan lewat konteks saya dulu.&quot;</p><table><thead><tr><th>Awalan</th><th>Makna</th><th>Contoh folder</th></tr></thead><tbody><tr><td><code>(.)</code></td><td>Segmen pada level yang sama</td><td><code>app/@modal/(.)photos/[id]</code> menangkap <code>/photos/1</code></td></tr><tr><td><code>(..)</code></td><td>Satu level di atas</td><td><code>app/galeri/@modal/(..)photos/[id]</code></td></tr><tr><td><code>(..)(..)</code></td><td>Dua level di atas</td><td><code>app/(shop)/detail/@modal/(..)(..)checkout/page.tsx</code></td></tr><tr><td><code>(...)</code></td><td>Dari root folder <code>app</code></td><td><code>app/@modal/(...)login/page.tsx</code></td></tr></tbody></table><p>Kenapa pola ini begitu pas untuk modal? Karena ia menyelesaikan empat masalah sekaligus: <b>URL modal bisa dibagikan</b>, <b>refresh tidak menutup konteks secara paksa</b>, <b>tombol Back menutup modal</b> (bukan pindah halaman), dan <b>tombol Forward membuka modal lagi</b>.</p>`
    },
    {
      type: 'example',
      title: 'Struktur folder modal navigation dengan slot @modal',
      lang: 'text',
      output: false,
      code: `app/
├── layout.tsx                       # root layout
├── galeri/
│   ├── layout.tsx                   # merender {children} + {modal}
│   ├── page.tsx                     # → /galeri (feed foto)
│   └── @modal/
│       ├── default.tsx              # return null saat modal tidak aktif
│       └── (..)photos/[id]/
│           └── page.tsx             # menangkap soft nav ke /photos/1
├── photos/[id]/
│   └── page.tsx                     # → /photos/1 (halaman penuh)
└── login/
    └── page.tsx                     # → /login (pola modal serupa)`,
      explain: [
        '<code>@modal</code> bukan segmen route, sehingga dari dalam <code>galeri</code> rute <code>photos/[id]</code> berada tepat satu level di atas — itulah sebabnya awalannya <code>(..)</code>, bukan <code>(.)</code>.',
        'Klik foto dari <code>/galeri</code> → navigasi klien ditangkap, modal muncul di atas feed, dan URL tetap berubah menjadi <code>/photos/1</code> sehingga bisa disalin dan dibagikan.',
        'Refresh atau membuka langsung <code>/photos/1</code> → server meresolve <code>app/photos/[id]/page.tsx</code>, halaman tampil utuh tanpa feed di belakangnya.',
        'Bila slot berada pada level yang sama dengan target (misal <code>app/@modal/(.)login</code> untuk <code>/login</code>), pakai <code>(.)</code> — aturannya selalu dihitung dari posisi slot, bukan jumlah folder.'
      ]
    },
    {
      type: 'example',
      title: 'Modal yang ditutup lewat router.back()',
      lang: 'tsx',
      output: false,
      code: `// app/ui/modal.tsx — satu-satunya bagian yang butuh klien
'use client';

import { useRouter } from 'next/navigation';

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <div className="overlay" onClick={() => router.back()}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => router.back()}>Tutup</button>
        {children}
      </div>
    </div>
  );
}

// app/galeri/@modal/(..)photos/[id]/page.tsx — isi modal tetap Server Component
import { Modal } from '@/app/ui/modal';
import { getPhoto } from '@/lib/photos';

export default async function PhotoModal({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const photo = await getPhoto(id);

  return (
    <Modal>
      <img src={photo.url} alt={photo.caption} width={800} height={600} />
      <p>{photo.caption}</p>
    </Modal>
  );
}`,
      explain: [
        '<code>router.back()</code> menutup modal sekaligus mengembalikan URL ke halaman sebelumnya — history dan tampilan tidak pernah berbeda jauh, jadi tombol Back browser pun tetap masuk akal.',
        'Komponen pembungkus (overlay, tombol, handler klik) yang ditandai <code>\'use client\'</code>, sementara isi modal tetap Server Component: gambar dan data diambil di server tanpa mengirim JavaScript tambahan.',
        'Pisahkan <code>&lt;Modal&gt;</code> dari isinya agar form atau konten di dalam modal tetap bisa menjadi Server Component — inilah pola composition yang sama dengan pelajaran Server &amp; Client Components.',
        'Dengan <code>await params</code> di dalam halaman tertangkap, satu komponen melayani URL apa pun tanpa hardcode <code>id</code>.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 400" width="760" role="img" aria-label="Perbandingan soft navigation dan hard refresh pada intercepting routes: navigasi klien dari galeri ditangkap route (..)photos sehingga modal tampil di atas galeri dengan URL berubah, sedangkan refresh di /photos/1 meresolve ke app photos id page dan menampilkan halaman penuh tanpa galeri">
        <text x="380" y="30" class="u-title" text-anchor="middle">Satu URL, dua jalan: soft navigation vs hard refresh</text>
        <rect x="30" y="54" width="340" height="278" rx="10" class="u-box"/>
        <text x="200" y="82" class="u-title" text-anchor="middle">Soft navigation dari /galeri</text>
        <rect x="50" y="102" width="300" height="50" rx="6" class="u-hd"/>
        <text x="200" y="124" class="u-lbl" text-anchor="middle">1 · klik foto di feed</text>
        <text x="200" y="142" class="u-lbl" text-anchor="middle">router: /galeri → /photos/1</text>
        <line x1="200" y1="154" x2="200" y2="172" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="50" y="176" width="300" height="50" rx="6" class="u-box"/>
        <text x="200" y="198" class="u-lbl" text-anchor="middle">2 · intercept (..)photos/[id]</text>
        <text x="200" y="216" class="u-lbl" text-anchor="middle">route tertangkap di klien</text>
        <line x1="200" y1="228" x2="200" y2="246" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="50" y="250" width="300" height="50" rx="6" class="u-hl"/>
        <text x="200" y="272" class="u-lbl" text-anchor="middle">3 · @modal tampil di atas galeri</text>
        <text x="200" y="290" class="u-lbl" text-anchor="middle">layout feed tetap utuh</text>
        <text x="200" y="322" class="u-lbl" text-anchor="middle">URL /photos/1 bisa dibagikan</text>
        <rect x="400" y="54" width="330" height="278" rx="10" class="u-box"/>
        <text x="565" y="82" class="u-title" text-anchor="middle">Hard refresh di /photos/1</text>
        <rect x="420" y="102" width="290" height="50" rx="6" class="u-hd"/>
        <text x="565" y="124" class="u-lbl" text-anchor="middle">1 · browser minta HTML utuh</text>
        <text x="565" y="142" class="u-lbl" text-anchor="middle">tanpa state klien sama sekali</text>
        <line x1="565" y1="154" x2="565" y2="172" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="420" y="176" width="290" height="50" rx="6" class="u-box"/>
        <text x="565" y="198" class="u-lbl" text-anchor="middle">2 · resolve app/photos/[id]</text>
        <text x="565" y="216" class="u-lbl" text-anchor="middle">page.tsx halaman penuh</text>
        <line x1="565" y1="228" x2="565" y2="246" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="420" y="250" width="290" height="50" rx="6" class="u-hl"/>
        <text x="565" y="272" class="u-lbl" text-anchor="middle">3 · halaman utuh tanpa galeri</text>
        <text x="565" y="290" class="u-lbl" text-anchor="middle">slot kosong → default.tsx</text>
        <text x="565" y="322" class="u-lbl" text-anchor="middle">interception tidak berlaku</text>
        <text x="380" y="372" class="u-lbl" text-anchor="middle">interception hanya bekerja pada navigasi klien — refresh selalu menampilkan rute asli</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 6.1</b> — Intercepting menangkap soft navigation agar modal menumpuk di atas konteks; hard refresh melewati seluruhnya dan menampilkan halaman penuh.</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi: modal intercepting route dan slot parallel',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .acts { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
  .acts button { padding: 7px 10px; border: 1px solid #cbd5e1; background: #fff; border-radius: 6px;
                 font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .acts button:hover { border-color: #2563eb; color: #1d4ed8; }
  .browser { border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; overflow: hidden; }
  .bar { display: flex; gap: 6px; align-items: center; padding: 8px; background: #0f172a; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: #475569; }
  .url { flex: 1; background: #1e293b; color: #e2e8f0; border-radius: 4px; padding: 5px 8px;
         font-family: monospace; font-size: 12px; }
  .frame { display: flex; min-height: 190px; position: relative; }
  .side { width: 150px; background: #f1f5f9; border-right: 1px solid #e2e8f0; padding: 8px; font-size: 11.5px; color: #64748b; }
  .side b { display: block; color: #334155; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; margin-bottom: 4px; }
  .side a { display: block; color: #2563eb; text-decoration: none; margin-top: 4px; }
  .main { flex: 1; padding: 10px; position: relative; }
  .main h4 { margin: 0 0 4px; font-size: 14px; }
  .main p { margin: 0 0 8px; font-size: 12.5px; color: #475569; }
  .grid { display: flex; gap: 8px; }
  .tile { flex: 1; height: 74px; border-radius: 6px; color: #fff; font-size: 11.5px; font-weight: 700;
          display: flex; align-items: flex-end; padding: 6px; cursor: pointer; border: 2px solid transparent; }
  .tile:hover { border-color: #0f172a; }
  .note { background: #eff6ff; border: 1px solid #93c5fd; color: #1e40af; border-radius: 6px;
          padding: 6px 8px; font-size: 12px; margin-top: 8px; }
  .overlay { position: absolute; inset: 0; background: rgba(15, 23, 42, .72);
             display: flex; align-items: center; justify-content: center; }
  .sheet { background: #fff; border-radius: 8px; padding: 10px; width: 78%; }
  .sheet .head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
  .sheet .head b { font-size: 12.5px; }
  .sheet button { border: 1px solid #cbd5e1; background: #fff; border-radius: 4px; padding: 3px 8px;
                  font-size: 11.5px; cursor: pointer; }
  .big { height: 86px; border-radius: 6px; color: #fff; font-size: 12px; font-weight: 700;
         display: flex; align-items: flex-end; padding: 8px; }
  .full { padding: 6px 0; }
  .full a { color: #2563eb; font-size: 12px; }
  .grid2 { display: flex; gap: 10px; margin-top: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px; }
  .card h5 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
  .file { font-family: monospace; font-size: 11.5px; padding: 4px 6px; border-radius: 4px;
          background: #f1f5f9; color: #334155; }
  .file.hot { background: #fef3c7; color: #92400e; font-weight: 700; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px;
         font-family: monospace; font-size: 11.5px; min-height: 128px; max-height: 150px; overflow: auto; }
  .log div { margin-bottom: 3px; }
  .log b { color: #4ade80; }
  .log i { color: #facc15; font-style: normal; }
</style>
</head>
<body>
<h3>Simulasi: modal intercepting route &amp; slot parallel</h3>
<div class="acts">
  <button id="bClick">1 · Klik foto (soft nav)</button>
  <button id="bDirect">2 · Buka URL langsung</button>
  <button id="bRefresh">3 · Refresh (hard nav)</button>
  <button id="bDefault">4 · Slot @modal kosong</button>
</div>
<div class="browser">
  <div class="bar">
    <span class="dot"></span><span class="dot"></span><span class="dot"></span>
    <span class="url" id="url">http://localhost:3000/galeri</span>
  </div>
  <div class="frame">
    <div class="side">
      <b>Slot @sidebar</b>
      Parallel route: dirender bersama children pada layout yang sama.
      <a href="#" onclick="return false">Beranda</a>
      <a href="#" onclick="return false">Foto</a>
      <a href="#" onclick="return false">Tentang</a>
    </div>
    <div class="main" id="main"></div>
  </div>
</div>
<div class="grid2">
  <div class="card"><h5>File yang merender</h5><div class="file" id="file">app/galeri/page.tsx</div></div>
  <div class="card"><h5>Log router</h5><div class="log" id="log"></div></div>
</div>
<script>
  var lines = [];
  var PHOTOS = [
    { id: 1, title: 'Kucing oranye', color: '#f59e0b' },
    { id: 2, title: 'Kopi pagi', color: '#8b5cf6' },
    { id: 3, title: 'Jalanan kota', color: '#0ea5e9' }
  ];

  function log(html) {
    lines.push(html);
    if (lines.length > 14) lines.shift();
    var out = '';
    for (var i = 0; i < lines.length; i++) out += '<div>' + lines[i] + '</div>';
    document.getElementById('log').innerHTML = out;
  }

  function setFile(path, hot) {
    var el = document.getElementById('file');
    el.textContent = path;
    el.className = hot ? 'file hot' : 'file';
  }

  function tile(p, big) {
    var cls = big ? 'big' : 'tile';
    return '<div class="' + cls + '" style="background:' + p.color + '">' + p.id + ' · ' + p.title + '</div>';
  }

  function gallery() {
    var html = '<h4>Galeri</h4><p>Klik salah satu foto — navigasi klien akan ditangkap route intercepting.</p><div class="grid">';
    for (var i = 0; i < PHOTOS.length; i++) {
      html += '<div class="tile" data-id="' + PHOTOS[i].id + '" style="background:' + PHOTOS[i].color + '">' +
              PHOTOS[i].id + ' · ' + PHOTOS[i].title + '</div>';
    }
    return html + '</div>';
  }

  function bindTiles() {
    var tiles = document.querySelectorAll('.tile');
    for (var i = 0; i < tiles.length; i++) {
      tiles[i].onclick = function () { openModal(); };
    }
  }

  function openModal() {
    document.getElementById('url').textContent = 'http://localhost:3000/photos/1';
    document.getElementById('main').innerHTML =
      gallery() +
      '<div class="overlay"><div class="sheet">' +
        '<div class="b"><b>Modal · /photos/1</b><button id="bClose">Tutup (router.back)</button></div>' +
        tile(PHOTOS[0], true) +
        '<p style="margin-top:6px">Isi modal tetap Server Component, hanya pembungkusnya klien.</p>' +
      '</div></div>';
    document.getElementById('bClose').onclick = function () { toGallery('tutup'); };
    bindTiles();
    setFile('app/galeri/@modal/(..)photos/[id]/page.tsx', true);
    log('<i>soft:</i> klik foto → router.push(/photos/1)');
    log('route intercepting (..)photos/[id] menangkap navigasi');
    log('layout galeri tetap, @modal dirender di atas feed');
    log('<b>modal terbuka — URL berubah tanpa kehilangan konteks</b>');
  }

  function toGallery(reason) {
    document.getElementById('url').textContent = 'http://localhost:3000/galeri';
    document.getElementById('main').innerHTML = gallery();
    bindTiles();
    setFile('app/galeri/page.tsx', false);
    log(reason === 'tutup'
      ? '<i>router.back()</i> → history mundur, modal tertutup'
      : 'kembali ke feed galeri');
  }

  function openFull(label) {
    document.getElementById('url').textContent = 'http://localhost:3000/photos/1';
    document.getElementById('main').innerHTML =
      '<div class="full"><h4>Detail foto · /photos/1</h4>' +
      '<a href="#" id="bBack">← kembali ke galeri</a>' +
      tile(PHOTOS[0], true) +
      '<p style="margin-top:6px">Halaman penuh: tidak ada layout galeri di belakangnya.</p></div>';
    document.getElementById('bBack').onclick = function () { toGallery('kembali'); };
    setFile('app/photos/[id]/page.tsx', true);
    log(label);
    log('server meresolve app/photos/[id]/page.tsx');
    log('slot @modal tidak cocok → default.tsx (null)');
    log('<b>hasil: halaman utuh, bukan modal</b>');
  }

  document.getElementById('bClick').onclick = function () { openModal(); };
  document.getElementById('bDirect').onclick = function () {
    openFull('<i>direct:</i> tautan /photos/1 dibuka langsung di tab baru');
  };
  document.getElementById('bRefresh').onclick = function () {
    var main = document.getElementById('main');
    main.innerHTML = '<div class="note">Memuat ulang dokumen penuh...</div>';
    log('<i>refresh:</i> state klien hilang, server membangun ulang dari URL');
    setTimeout(function () {
      openFull('permintaan HTML utuh dari server');
    }, 550);
  };
  document.getElementById('bDefault').onclick = function () {
    document.getElementById('url').textContent = 'http://localhost:3000/galeri';
    document.getElementById('main').innerHTML =
      gallery() +
      '<div class="note">default.tsx pada @modal mengembalikan null — panel modal kosong, feed tetap terbaca.</div>';
    bindTiles();
    setFile('app/galeri/@modal/default.tsx', false);
    log('<i>slot:</i> @modal tidak punya konten untuk URL ini');
    log('default.tsx dijalankan dan mengembalikan null');
    log('<b>tidak ada 404 karena fallback tersedia</b>');
  };

  document.getElementById('main').innerHTML = gallery();
  bindTiles();
  log('<i>siap:</i> coba keempat tombol dan bandingkan file yang dirender.');
</script>
</body>
</html>`,
      hint: 'Tekan tombol 1 sampai 4: perhatikan URL, file yang disorot, dan log router — tombol 1 membuka modal di atas galeri, sedangkan 2 dan 3 menampilkan halaman penuh.'
    },
    {
      type: 'tip',
      title: 'Merancang modal navigation yang tahan lama',
      text: '<ol><li><b>Rancang dari dua pintu</b>: tentukan dulu tampilan untuk soft navigation dan untuk hard refresh, baru tulis filenya — kebalikannya membuatmu menambal perilaku refresh.</li><li><b>Pisahkan pembungkus dan isi</b>: <code>&lt;Modal&gt;</code> (klien) hanya mengurus overlay dan tombol, sedangkan isi tetap Server Component.</li><li><b>Selalu sediakan <code>default.tsx</code></b> untuk setiap slot; untuk slot modal, cukup <code>return null</code>.</li><li><b>Manfaatkan slot untuk tab dan multi-view</b> — satu <code>layout.tsx</code> di dalam slot membuat tab di dalam slot itu punya navigasi sendiri.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan parallel & intercepting routes',
      text: '<ul><li><b>Lupa <code>default.tsx</code></b> — halaman langsung di-refresh di URL yang tidak cocok slot akan menampilkan 404 yang membingungkan.</li><li><b>Menghitung <code>(..)</code> dengan jumlah folder</b> — hitungannya berbasis segmen route, dan folder <code>@slot</code> tidak dihitung; salah hitung membuat interception tidak pernah aktif.</li><li><b>Mengira slot menambah URL</b> — <code>@analytics</code> tidak pernah muncul di address bar.</li><li><b>Overlay tanpa penanganan Back</b> — bila tombol X tidak memanggil <code>router.back()</code>, pengguna yang menekan tombol Back browser akan terlempar keluar dari aplikasi.</li><li><b>Mengecek role hanya di layout</b> — slot tetap dirender di server untuk semua pengguna, jadi otorisasi harus ada di dalam tiap halaman slot.</li><li><b>Mencampur slot statis dan dinamis pada satu level</b> — satu slot dinamis menarik seluruh level menjadi dinamis.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Parallel Route', 'Route yang dirender bersamaan dalam satu layout melalui slot bernama; berguna untuk dashboard, feed, dan tampilan multi-panel.'],
        ['Slot (<code>@folder</code>)', 'Folder penanda outlet tambahan; namanya menjadi props layout dan tidak pernah menjadi bagian URL.'],
        ['<code>children</code>', 'Slot implisit yang selalu ada; setara dengan folder <code>@children</code> bila kamu membuatnya sendiri.'],
        ['<code>default.tsx</code>', 'Komponen fallback slot saat load awal atau hard refresh tidak bisa memulihkan state slot; tanpanya hasilnya 404.'],
        ['Intercepting Route', 'Route yang menangkap navigasi ke rute lain lalu menampilkannya dalam konteks layout saat ini.'],
        ['Matcher <code>(.)</code>/<code>(..)</code>', 'Awalan penunjuk level target: level sama, satu di atas, dua di atas, atau dari root; dihitung per segmen route.'],
        ['Modal navigation', 'Pola membuka rute sebagai modal di atas halaman aktif sehingga URL-nya tetap bisa dibagikan dan tombol Back menutup modal.'],
        ['Hard vs soft navigation', 'Hard = permintaan dokumen baru (refresh, buka tautan); soft = transisi klien yang mempertahankan state layout dan slot.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun dashboard dengan dua slot (<code>@team</code> dan <code>@analytics</code>) plus <code>default.tsx</code>-nya, lalu buktikan: buka <code>/dashboard/tim</code>, refresh halamannya, dan amati slot mana yang berganti serta mana yang jatuh ke default.</li><li>Tambahkan <code>loading.tsx</code> khusus pada satu slot dan buat slot itu lambat (tiru dengan <code>setTimeout</code> di data), lalu pastikan hanya slot itu yang menampilkan skeleton.</li><li>Replikasi modal foto: tulis <code>@modal/(..)photos/[id]</code>, uji tiga perilaku — klik dari galeri, salin URL ke tab baru, dan tekan tombol Back setelah modal terbuka.</li><li>Ubah awalan menjadi <code>(.)</code> lalu <code>(..)(..)</code>, jalankan ulang, dan catat kapan interception mulai tidak cocok — tulis kesimpulan aturan hitungannya dengan kata-katamu.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan kapan <code>default.tsx</code> dipanggil, menghitung awalan intercepting dengan benar, serta merancang modal yang tetap benar saat halaman di-refresh.</li></ol>'
    }
  ],
  recap: [
    '<b>Parallel Routes</b> memakai slot <code>@folder</code> yang diterima sebagai props layout; slot bukan segmen URL dan tiap slot punya loading/error sendiri.',
    'Saat load awal atau refresh, slot yang tidak cocok menampilkan <b><code>default.tsx</code></b> — tanpa file ini hasilnya 404; untuk slot modal cukup <code>return null</code>.',
    '<b>Intercepting Routes</b> memakai <code>(.)</code>, <code>(..)</code>, <code>(..)(..)</code>, <code>(...)</code> yang dihitung per segmen route — folder <code>@slot</code> tidak dihitung.',
    'Perilaku yang dirancang: <b>soft navigation membuka modal di atas konteks</b> dengan URL berubah, sedangkan hard refresh menampilkan halaman penuh tanpa modal.'
  ]
});
