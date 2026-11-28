/* ============================================================
   Pelajaran Next.js — 20: Optimasi Media, Font & JavaScript
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'optimasi-media-js',
  title: 'Optimasi Media, Font & JavaScript',
  chapter: 'Advanced',
  duration: '14 menit',
  intro: [
    'Bayangkan perjalanan dengan pesawat. Koper besar (gambar mentah) harus dipadatkan dan timbangannya dikurangi, barang yang hanya dipakai di tujuan tertentu dikirim belakangan (dynamic import), dan seragam disiapkan sekali di rumah agar tidak berganti-ganti di sepanjang perjalanan (font yang diunduh sejak awal). <b>Next.js melakukan hal yang sama pada halamanmu</b>: mengirim hanya yang benar-benar dibutuhkan, sesuai ukuran, tepat waktunya.',
    'Secara teknis ada tiga medan pekerjaan. <b>Gambar</b> lewat <code>next/image</code> — dipotong sesuai layar, dikompresi AVIF/WebP, dimuat malas kecuali gambar LCP-mu. <b>Font</b> lewat <code>next/font</code> — diunduh saat build lalu di-host sendiri sehingga tidak ada permintaan menunggu dan tidak ada teks bergeser. <b>JavaScript</b> lewat code splitting, dynamic import, dan tree shaking — bundle dipecah per halaman dan dibuang yang tidak terpakai.',
    'Di pelajaran ini kamu akan menulis pemakaian <code>next/image</code> yang benar (<code>sizes</code>, <code>priority</code>, lazy loading, blur placeholder, remote patterns), mengatur <code>next/font</code> untuk font lokal maupun Google, memecah bundle dengan dynamic import, lalu mengukur hasilnya lewat bundle analyzer dan simulasi perbandingan halaman sebelum versus sesudah.'
  ],
  objectives: [
    'Memakai <code>next/image</code> dengan <code>sizes</code>, <code>priority</code>, lazy loading, blur placeholder, dan remote patterns yang benar',
    'Mengatur <code>next/font</code> untuk font lokal maupun Google Font sehingga tidak ada layout shift dan permintaan render-blocking',
    'Menerapkan dynamic import, code splitting, dan tree shaking untuk mengurangi JavaScript yang dikirim ke browser',
    'Mengukur hasil optimasi lewat bundle analyzer serta memilih dependency yang layak dioptimalkan'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat penyebab halaman berat — dan obatnya di Next.js</h3><p>Sebelum mengutak-atik, tentukan dulu siapa tersangkanya. Buka Network tab dan DevTools Performance, lalu cocokkan temuanmu dengan tabel ini: hampir semua halaman lambat jatuh pada salah satu baris di bawah.</p><table><thead><tr><th>Komponen halaman</th><th>Tanpa optimasi</th><th>Dengan Next.js</th><th>Metrik yang membaik</th></tr></thead><tbody><tr><td><b>Gambar hero</b></td><td>JPEG 2400px, 2,4 MB, tampil penuh</td><td><code>next/image</code> memotong sesuai layar, format AVIF/WebP</td><td>LCP turun, kuota hemat</td></tr><tr><td><b>Gambar produk</b></td><td>Semua file diunduh sejak awal</td><td>Lazy loading: diunduh saat masuk layar</td><td>Jumlah request awal berkurang</td></tr><tr><td><b>Font</b></td><td>Google Fonts render-blocking, teks bergeser saat tukar</td><td><code>next/font</code> diunduh saat build, di-host sendiri</td><td>CLS nol, tidak ada FOIT/FOUT</td></tr><tr><td><b>JavaScript</b></td><td>Satu bundle raksasa untuk seluruh app</td><td>Code splitting per route + dynamic import</td><td>LCP dan INP membaik</td></tr><tr><td><b>Library berat</b></td><td>Chart, editor, ikut termuat semua</td><td>Barrel import di-<code>optimizePackageImports</code>, sisanya dibuang</td><td>Ukuran bundle mengecil</td></tr></tbody></table><p>Prinsipnya satu: <b>kirim yang dibutuhkan, seukuran yang dipakai, tepat pada waktunya</b>. Optimasi yang dijalankan tanpa mengukur dulu hanya memindahkan masalah ke tempat lain.</p>'
    },
    {
      type: 'example',
      title: 'next/image: sizes, priority, lazy loading, dan blur',
      lang: 'tsx',
      output: false,
      code: `// app/page.tsx — gambar responsif dengan next/image
import Image from 'next/image';
import hero from '@/assets/hero-kampanye.jpg';   // import statis = blurDataURL otomatis

export default function HomePage() {
  return (
    <main>
      {/* priority hanya untuk gambar LCP (biasanya hero) */}
      <Image
        src={hero}
        alt="Kampanye akhir tahun"
        sizes="(max-width: 768px) 100vw, 50vw"
        priority
        placeholder="blur"
      />

      {/* gambar produk: lazy loading bawaan, host remote harus terdaftar */}
      <Image
        src="https://cdn.toko.example.com/produk/p-001.jpg"
        alt="Laptop Gaming RTX 4060"
        width={800}
        height={600}
        sizes="(max-width: 768px) 100vw, 33vw"
      />
    </main>
  );
}`,
      explain: [
        '<code>sizes</code> memberi tahu browser lebar tampilan tiap slot gambar; tanpa ini browser memilih opsi srcset terbesar dan kamu kehilangan sebagian besar keuntungan responsif.',
        '<code>priority</code> menambahkan preload untuk gambar LCP — pasang hanya di hero, kalau dipasang di semua gambar bandwidth justru terbuang untuk gambar yang belum terlihat.',
        'Selain <code>priority</code>, semua gambar dimuat malas (lazy) bawaan; import statis memberi <code>blurDataURL</code> gratis sehingga <code>placeholder="blur"</code> langsung bekerja dan ruang gambar tidak melompat (CLS nol).',
        'Host <code>cdn.toko.example.com</code> harus masuk <code>remotePatterns</code> di konfigurasi — tanpa itu gambar remote ditolak, dan pembatasan ini sekaligus mencegah domain orang lain memakai server gambarmu sebagai proxy gratis.'
      ]
    },
    {
      type: 'example',
      title: 'next/font: font Google dan font lokal tanpa layout shift',
      lang: 'tsx',
      output: false,
      code: `// app/layout.tsx — font dioptimasi sepenuhnya oleh Next.js
import { Inter, JetBrains_Mono } from 'next/font/google';
import localFont from 'next/font/local';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap'
});

const geist = localFont({
  src: [{ path: './fonts/Geist-Variable.woff2', weight: '100 900' }],
  variable: '--font-geist',
  display: 'swap'
});

const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={[inter.variable, geist.variable, mono.variable].join(' ')}>
      <body>{children}</body>
    </html>
  );
}`,
      explain: [
        'Font Google diunduh <b>saat build</b> lalu disajikan dari domainmu sendiri — browser tidak lagi menunggu fonts.gstatic.com, dan karena berkasnya statis permintaannya ikut ter-cache.',
        'Penggunaan <code>variable</code> membuat font tersedia sebagai CSS variable, sehingga Tailwind atau CSS-mu cukup menulis <code>var(--font-inter)</code> tanpa mengulang deklarasi.',
        '<code>display: swap</code> dipadukan dengan metrik font (ascent, descent, line-gap) oleh Next.js: saat font baru tiba, teks tidak bergeser — inilah kunci CLS nol pada halaman bertekstur banyak.',
        'Font lokal lewat <code>next/font/local</code> cocok untuk brand sendiri; cukup taruh berkas woff2 di folder dan sebutkan rentang <code>weight</code>-nya untuk font variabel.'
      ]
    },
    {
      type: 'example',
      title: 'Dynamic import: memecah bundle yang hanya dibutuhkan sebagian',
      lang: 'tsx',
      output: false,
      code: `// app/reports/page.tsx — library grafik masuk hanya saat dibuka
'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

const SalesChart = dynamic(() => import('@/components/sales-chart'), {
  loading: () => <p className="skeleton">Memuat grafik...</p>
});

export default function ReportsPage() {
  const [show, setShow] = useState(false);

  return (
    <main>
      <h1>Laporan Penjualan</h1>
      <button onClick={() => setShow(true)}>Buka grafik</button>
      {show ? (
        <SalesChart />
      ) : (
        <p>Grafik dimuat hanya saat kamu membukanya — pengunjung lain tidak membayar ongkosnya.</p>
      )}
    </main>
  );
}`,
      explain: [
        'Komponen dan library di dalamnya (recharts, chart.js, dan sejenisnya) dipindah ke berkas chunk terpisah; pengunjung yang tidak menekan tombol tidak pernah mengunduhnya.',
        '<code>loading</code> menampilkan skeleton selama chunk dimuat, sehingga pengalaman tetap halus meski file datang dari jaringan.',
        'Untuk halaman, code splitting sudah terjadi otomatis per route; <code>dynamic</code> kamu perlukan ketika pemecahan dilakukan <i>di dalam</i> satu halaman berdasarkan interaksi.',
        'Catatan versi: <code>ssr: false</code> hanya boleh ditulis di Client Component — di Server Component Next.js 15 akan menolaknya. Untuk halaman server, cukup komponen dinamis tanpa opsi itu.'
      ]
    },
    {
      type: 'example',
      title: 'Bundle analyzer dan optimasi dependency di next.config.ts',
      lang: 'typescript',
      output: false,
      code: `// next.config.ts — ukur dulu sebelum mengoptimalkan
import type { NextConfig } from 'next';
import createBundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true'
});

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.toko.example.com' }]
  },
  optimizePackageImports: ['lodash-es', 'date-fns', 'recharts', 'radix-ui']
};

export default withBundleAnalyzer(nextConfig);`,
      explain: [
        'Jalankan dengan <code>ANALYZE=true npm run build</code>; yang muncul adalah peta ukuran tiap modul — dari sanalah kamu tahu library mana yang memakan ratusan KB.',
        '<code>optimizePackageImports</code> mengubah impor barrel yang boros (<code>import { x } from &#39;package&#39;</code> yang menarik seluruh isi paket) menjadi impor terarah sehingga tree shaking bekerja maksimal.',
        '<code>images.formats</code> memprioritaskan AVIF lalu WebP; keduanya jauh lebih kecil dari JPEG dengan kualitas setara.',
        'Simpan konfigurasi remote patterns selektif — daftar host satu per satu lebih aman daripada pola wildcard yang membuka pintu ke domain mana pun.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Peta teknik JavaScript: mana yang bekerja diam-diam, mana yang kamu kendalikan</h3><p>Sebagian optimasi Next.js sudah berjalan tanpa kamu menyentuh apa pun, sebagian lagi butuh keputusan sadar. Memahami pembagian ini mencegah kamu mengubah-ubah kode yang justru sudah optimal.</p><table><thead><tr><th>Teknik</th><th>Cara kerja</th><th>Bukti di proyekmu</th></tr></thead><tbody><tr><td><b>Code splitting per route</b></td><td>Turbopack/webpack memecah bundle mengikuti struktur folder</td><td>Network tab: berkas <code>page-xxxx.js</code> berbeda tiap halaman</td></tr><tr><td><b>Dynamic import</b></td><td>Kamu menunda komponen sampai interaksi terjadi</td><td>Chunk baru muncul hanya setelah tombol/modal dibuka</td></tr><tr><td><b>Tree shaking</b></td><td>Modul yang tidak dipakai dibuang saat build</td><td>Menghapus satu import mengecilkan bundle pada build berikutnya</td></tr><tr><td><b>optimizePackageImports</b></td><td>Impor barrel berat diubah jadi impor terarah</td><td>Ukuran dependency berbasis barrel turun drastis</td></tr><tr><td><b>Bundle analyzer</b></td><td>Visualisasi ukuran tiap modul saat build</td><td>Laporan HTML: siapa saja penyumbang KB terbesar</td></tr></tbody></table><p>Batasan kejujuran: dynamic import bukan obat untuk semua. Membagi terlalu halus menciptakan air terjun permintaan baru (waterfall) yang lebih buruk daripada satu bundle besar. <b>Ukur dulu, optimasi lalu, ukur lagi</b> — angka LCP, ukuran bundle, dan jumlah request yang kamu lihat di simulasi berikut adalah pengadilnya.</p>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 370" width="760" role="img" aria-label="Tiga jalur optimasi Next.js: next/image memotong gambar sesuai layar dengan AVIF WebP dan srcset, next/font mengunduh font saat build dan meng-host sendiri sehingga tidak ada layout shift, dan JavaScript dipecah per route dengan dynamic import serta tree shaking; ketiganya menghasilkan LCP turun, CLS nol, dan bundle lebih kecil">
        <text x="380" y="32" class="u-title" text-anchor="middle">Tiga jalur optimasi menuju halaman yang ringan</text>
        <rect x="24" y="60" width="220" height="140" rx="8" class="u-box"/>
        <text x="134" y="90" class="u-title" text-anchor="middle">next/image</text>
        <text x="134" y="120" class="u-lbl" text-anchor="middle">potong sesuai lebar layar</text>
        <text x="134" y="146" class="u-lbl" text-anchor="middle">AVIF · WebP · srcset</text>
        <text x="134" y="172" class="u-lbl" text-anchor="middle">lazy loading + priority</text>
        <rect x="270" y="60" width="220" height="140" rx="8" class="u-box"/>
        <text x="380" y="90" class="u-title" text-anchor="middle">next/font</text>
        <text x="380" y="120" class="u-lbl" text-anchor="middle">unduh saat build</text>
        <text x="380" y="146" class="u-lbl" text-anchor="middle">di-host di domain sendiri</text>
        <text x="380" y="172" class="u-lbl" text-anchor="middle">metrik disamakan, CLS nol</text>
        <rect x="516" y="60" width="220" height="140" rx="8" class="u-box"/>
        <text x="626" y="90" class="u-title" text-anchor="middle">JavaScript</text>
        <text x="626" y="120" class="u-lbl" text-anchor="middle">code splitting per route</text>
        <text x="626" y="146" class="u-lbl" text-anchor="middle">dynamic import saat perlu</text>
        <text x="626" y="172" class="u-lbl" text-anchor="middle">tree shaking + analyzer</text>
        <line x1="134" y1="206" x2="266" y2="244" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="380" y1="206" x2="380" y2="244" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="626" y1="206" x2="494" y2="244" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="170" y="250" width="420" height="76" rx="8" class="u-hl"/>
        <text x="380" y="280" class="u-title" text-anchor="middle">Hasil yang terukur</text>
        <text x="380" y="308" class="u-lbl" text-anchor="middle">LCP turun · CLS nol · bundle lebih kecil</text>
        <text x="380" y="354" class="u-lbl" text-anchor="middle">Kirim hanya yang dibutuhkan halaman ini, seukuran yang benar-benar dipakai</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 20.1</b> — Gambar dipotong dan dikompresi, font diunduh sekali tanpa geser, JavaScript dipecah per halaman; ketiganya bertemu pada satu hasil yang terukur.</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi: perbandingan halaman sebelum dan sesudah optimasi',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .opts { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
  .lbl { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .grid { display: flex; gap: 10px; }
  .col { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .col h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
  .col.after h4 { color: #16a34a; }
  .go { border: 0; border-radius: 6px; padding: 8px 14px; font-size: 12px; font-weight: 700; cursor: pointer; color: #fff; background: #2563eb; margin-bottom: 8px; }
  .bar { height: 10px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; margin-bottom: 8px; }
  .bar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #2563eb, #16a34a); transition: width 1.1s ease-out; }
  .req { font-family: monospace; font-size: 12px; padding: 5px 7px; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 4px; background: #f8fafc; }
  .req b { color: #0f172a; }
  .req span { float: right; font-weight: 700; color: #0f172a; }
  .req i { display: block; color: #64748b; font-size: 11px; font-style: normal; }
  .met { display: flex; gap: 6px; margin-top: 8px; }
  .stat { flex: 1; background: #f1f5f9; border-radius: 6px; padding: 6px 4px; text-align: center; }
  .stat b { display: block; font-size: 15px; color: #0f172a; }
  .stat span { font-size: 10px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .stat.bad b { color: #dc2626; }
  .stat.good b { color: #16a34a; }
  .note { margin-top: 10px; font-size: 12px; background: #f1f5f9; color: #475569; border-radius: 6px; padding: 8px 10px; }
</style>
</head>
<body>
<h3>Perbandingan halaman: tanpa optimasi vs next/image + next/font + dynamic import</h3>
<div class="opts">
  <span class="lbl">Optimasi sesudah:</span>
  <button class="chip on" id="oImg">next/image</button>
  <button class="chip on" id="oFont">next/font</button>
  <button class="chip on" id="oJs">dynamic import</button>
</div>
<div class="grid">
  <div class="col">
    <h4>Sebelum — tanpa optimasi</h4>
    <button class="go" id="goBefore">Muat halaman</button>
    <div class="bar"><i id="barBefore"></i></div>
    <div id="listBefore"><div class="req">Tekan Muat halaman untuk melihat waterfall request.</div></div>
    <div class="met" id="metBefore"></div>
  </div>
  <div class="col after">
    <h4>Sesudah — dengan optimasi</h4>
    <button class="go" id="goAfter" style="background:#16a34a">Muat halaman</button>
    <div class="bar"><i id="barAfter"></i></div>
    <div id="listAfter"><div class="req">Tekan Muat halaman untuk membandingkan.</div></div>
    <div class="met" id="metAfter"></div>
  </div>
</div>
<div class="note" id="note"></div>
<script>
  var OPTS = { image: true, font: true, js: true };

  function build(o) {
    var list = [];
    if (o.image) {
      list.push({ name: 'hero.avif (srcset 800w/1600w)', size: 148, note: 'next/image: dipotong sesuai layar, dikompresi AVIF' });
      list.push({ name: 'produk-a.avif', size: 62, note: 'lazy loading: diunduh saat masuk layar' });
      list.push({ name: 'produk-b.avif', size: 58, note: 'lazy loading: diunduh saat masuk layar' });
    } else {
      list.push({ name: 'hero.jpg 2400x1600', size: 2400, note: 'file mentah, diunduh penuh untuk semua layar' });
      list.push({ name: 'produk-a.jpg 1600x1200', size: 640, note: 'tanpa kompresi modern' });
      list.push({ name: 'produk-b.jpg 1600x1200', size: 640, note: 'tanpa kompresi modern' });
    }
    if (o.font) {
      list.push({ name: '/fonts/inter-var.woff2', size: 180, note: 'next/font: self-host, tidak blocking, CLS nol' });
    } else {
      list.push({ name: 'fonts.gstatic.com/inter.woff2', size: 180, note: 'lintas domain: render-blocking + font swap bergeser' });
    }
    if (o.js) {
      list.push({ name: 'app/page-9f2a.js', size: 96, note: 'hanya bundle halaman ini (code splitting)' });
    } else {
      list.push({ name: 'vendor+page.js', size: 420, note: 'seluruh komponen digabung satu berkas' });
      list.push({ name: 'chart-lib.js', size: 310, note: 'library grafik ikut termuat padahal belum dibuka' });
    }
    return list;
  }

  function stats(o, list) {
    var total = 0;
    list.forEach(function (r) { total += r.size; });
    var lcp = 1.4 + (o.image ? 0 : 2.6) + (o.js ? 0 : 0.6) + (o.font ? 0 : 0.4);
    var cls = (o.font ? 0 : 0.18) + (o.image ? 0 : 0.06);
    return { total: total, count: list.length, lcp: lcp.toFixed(1), cls: cls.toFixed(2) };
  }

  function statBox(label, value, cls) {
    return '<div class="stat ' + cls + '"><b>' + value + '</b><span>' + label + '</span></div>';
  }

  function run(prefix, o) {
    var listEl = document.getElementById('list' + prefix);
    var bar = document.getElementById('bar' + prefix);
    var met = document.getElementById('met' + prefix);
    var list = build(o);
    var m = stats(o, list);

    listEl.innerHTML = '';
    met.innerHTML = '';
    bar.style.transition = 'none';
    bar.style.width = '0%';
    void bar.offsetWidth;
    bar.style.transition = 'width 1.1s ease-out';
    bar.style.width = '100%';

    list.forEach(function (r, i) {
      setTimeout(function () {
        var row = document.createElement('div');
        row.className = 'req';
        row.innerHTML = '<b>' + r.name + '</b><span>' + r.size + ' KB</span><i>' + r.note + '</i>';
        listEl.appendChild(row);
        if (i === list.length - 1) {
          met.innerHTML =
            statBox('Transfer', m.total + ' KB', m.total > 1500 ? 'bad' : 'good') +
            statBox('Permintaan', String(m.count), '') +
            statBox('LCP', m.lcp + ' s', Number(m.lcp) > 2.5 ? 'bad' : 'good') +
            statBox('CLS', m.cls, Number(m.cls) > 0.1 ? 'bad' : 'good');
        }
      }, 130 * (i + 1));
    });
  }

  function updateNote() {
    var on = [];
    if (OPTS.image) on.push('next/image');
    if (OPTS.font) on.push('next/font');
    if (OPTS.js) on.push('dynamic import');
    var el = document.getElementById('note');
    if (on.length === 3) {
      el.textContent = 'Ketiga optimasi aktif: transfer jatuh ke ratusan KB, LCP di bawah 2 detik, dan CLS nol — kondisi halaman produksi yang sehat.';
    } else if (on.length === 0) {
      el.textContent = 'Tanpa satu pun optimasi, kedua kolom identik — inilah kondisi bawaan sebelum kamu menyentuh next/image, next/font, dan dynamic import.';
    } else {
      el.textContent = 'Aktif: ' + on.join(', ') + '. Matikan satu per satu untuk melihat metrik mana yang paling terpengaruh.';
    }
  }

  function bindToggle(id, key) {
    var el = document.getElementById(id);
    el.onclick = function () {
      OPTS[key] = !OPTS[key];
      el.className = 'chip' + (OPTS[key] ? ' on' : '');
      run('After', OPTS);
      updateNote();
    };
  }

  bindToggle('oImg', 'image');
  bindToggle('oFont', 'font');
  bindToggle('oJs', 'js');

  document.getElementById('goBefore').onclick = function () {
    run('Before', { image: false, font: false, js: false });
  };
  document.getElementById('goAfter').onclick = function () {
    run('After', OPTS);
  };

  run('Before', { image: false, font: false, js: false });
  run('After', OPTS);
  updateNote();
</script>
</body>
</html>`,
      hint: 'Tekan Muat halaman di kedua kolom lalu bandingkan waterfall dan metriknya. Matikan satu per satu chip next/image, next/font, dan dynamic import — perhatikan angka Transfer, LCP, dan CLS di kolom sesudah berubah, terutama saat semua dimatikan sehingga kedua kolom identik.'
    },
    {
      type: 'tip',
      title: 'Alur optimasi yang tidak menebak-nebak',
      text: '<ol><li><b>Ukur dulu</b>: buka Network dan Performance tab, catat LCP, ukuran bundle, dan jumlah request halaman paling lambat. Tanpa angka ini kamu tidak tahu apakah optimasimu berhasil.</li><li><b>Mulai dari gambar</b>: pasang <code>sizes</code> benar, beri <code>priority</code> hanya pada hero, dan pastikan gambar besar tidak disimpan sebagai berkas sumber di <code>public/</code> tanpa kompresi.</li><li><b>Lalu font</b>: pindahkan seluruh deklarasi font ke <code>next/font</code> sehingga permintaan lintas domain hilang dan CLS turun ke nol.</li><li><b>Terakhir JavaScript</b>: jalankan analyzer, serang penyumbang KB terbesar dengan dynamic import atau <code>optimizePackageImports</code>, lalu ukur ulang — berhenti bila angkanya sudah di target.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan optimasi yang justru memperlambat',
      text: '<ul><li><b>Memasang <code>priority</code> di semua gambar</b> — preload berlebihan menyedot bandwidth untuk gambar yang belum terlihat, menunda gambar LCP yang justru penting.</li><li><b>Lupa menulis <code>sizes</code></b> — browser memilih kandidat srcset terbesar dan kamu mengunduh gambar 1600px untuk layar 375px.</li><li><b>Remote pattern yang terlalu longgar</b> seperti wildcard host — siapa pun bisa memakai server gambarmu sebagai proxy gambar gratis.</li><li><b>Ganti gambar besar tapi tidak mengatur <code>width</code> dan <code>height</code></b> — ruang kosong berubah saat gambar tiba dan CLS melonjak.</li><li><b>Menaruh <code>ssr: false</code> di Server Component</b> — Next.js menolaknya; dynamic import untuk halaman server tetap dirender di server.</li><li><b>Mikro-optimasi sebelum mengukur</b> — memecah modul 80 KB menjadi sepuluh potongan justru menambah permintaan. Angka pengukuranmu, bukan asumsi, yang menentukan.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['next/image', 'Komponen gambar Next.js yang menangani responsif, kompresi AVIF/WebP, lazy loading, dan preload otomatis.'],
        ['srcset dan sizes', 'Pasangan atribut yang membiarkan browser memilih lebar gambar paling tepat sesuai ukuran tampilan; tanpa <code>sizes</code>, pilihan terbesar yang menang.'],
        ['Lazy loading', 'Strategi mengunduh aset hanya saat hampir terlihat; bawaan untuk semua gambar <code>next/image</code> kecuali yang diberi <code>priority</code>.'],
        ['Priority', 'Penanda preload untuk gambar terbesar pada tampilan pertama (LCP) — dipakai hemat, hanya di hero.'],
        ['Blur placeholder', 'Gambar kabur rendah-resolusi yang tampil sementara gambar asli dimuat, dihasilkan otomatis oleh import statis.'],
        ['Remote patterns', 'Daftar host gambar yang diizinkan <code>next/image</code>; kontrol keamanan sekaligus batas pemakaian server gambar.'],
        ['next/font', 'Modul optimasi font yang mengunduh font saat build, meng-host sendiri, dan menyamakan metrik agar CLS nol.'],
        ['Dynamic import', 'Pemecahan modul saat dibutuhkan lewat <code>next/dynamic</code> atau <code>import()</code>; menunda beban sampai interaksi terjadi.'],
        ['Tree shaking', 'Pembuangan modul yang tidak terpakai saat build sehingga hanya kode yang benar-benar dipakai masuk bundle.'],
        ['Bundle analyzer', 'Alat yang memvisualisasikan ukuran tiap modul hasil build; dijalankan dengan <code>ANALYZE=true</code>.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Audit semua gambar di halaman utamamu: catat berkas yang tidak memakai <code>next/image</code>, yang kehilangan <code>sizes</code>, dan yang tidak punya <code>width</code>/<code>height</code>; perbaiki satu per satu lalu bandingkan angka di Network tab.</li><li>Pindahkan seluruh font proyekmu ke <code>next/font</code> (campur Google dan lokal bila perlu), ekspos sebagai CSS variable, lalu pastikan tidak ada lagi permintaan ke domain fonts.</li><li>Jalankan <code>ANALYZE=true npm run build</code>, identifikasi tiga modul terbesar, lalu terapkan dynamic import pada satu yang paling tidak urgent — ukur ulang sebelum dan sesudahnya.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan kapan memakai <code>priority</code> versus lazy loading, menulis <code>sizes</code> yang benar, memilih antara font lokal dan Google, serta memutuskan apakah sebuah library layak di-split berdasarkan hasil ukur, bukan tebakan.</li></ol>'
    }
  ],
  recap: [
    '<b><code>next/image</code> mengirim gambar seukuran tampilan</b>: <code>sizes</code> memandu pemilihan srcset, <code>priority</code> hanya untuk gambar LCP, sisanya lazy loading dengan blur placeholder dari import statis.',
    '<b><code>next/font</code> mengunduh font saat build dan meng-host sendiri</b> — permintaan lintas domain hilang, metrik disamakan, dan CLS jatuh ke nol untuk font Google maupun lokal.',
    '<b>JavaScript dipecah tiga lapis</b>: code splitting per route secara otomatis, dynamic import saat interaksi, dan tree shaking plus <code>optimizePackageImports</code> untuk membuang sisa yang tidak terpakai.',
    '<b>Ukur, lalu optimasi, lalu ukur lagi</b> — bundle analyzer, LCP, ukuran transfer, dan jumlah request adalah pengadilnya; optimasi tanpa angka hanyalah perpindahan masalah.'
  ]
});
