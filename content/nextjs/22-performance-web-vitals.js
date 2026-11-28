/* ============================================================
   Pelajaran Next.js — 22: Performance & Core Web Vitals
   (Roadmap Tahap 7.1 & 7.2 — bab Performa & Pengujian)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'performance-web-vitals',
  title: 'Performance & Core Web Vitals',
  chapter: 'Performa & Pengujian',
  duration: '14 menit',
  intro: [
    `Bayangkan sebuah lomba masak: timkuat memang bagus, tapi yang dinilai juri adalah hidangan yang benar-benar sampai di meja — hangat, rapi, dan tepat waktu. Pengguna web dinilai serupa oleh tiga juri dari Google: <b>LCP</b> (seberapa cepat gambar utama muncul), <b>INP</b> (seberapa responsif halaman saat diklik), dan <b>CLS</b> (seberapa sering tata letak melompat saat dimuat). Ketiganya disebut Core Web Vitals.`,
    `<b>Angka bagus di server bukan jaminan angka bagus di layar.</b> Query 20 ms bisa terkubur waterfall jaringan; bundle 2 MB bisa menahan INP; gambar tanpa dimensi bisa membuat CLS meledak. Di pelajaran ini kamu membaca ketiga metrik beserta ambangnya, menelusuri penyebabnya lewat Lighthouse dan Chrome DevTools, lalu memperbaikinya dengan senjata khas Next.js: <code>next/image</code>, <code>next/font</code>, caching, dan code splitting.`,
    `Terakhir kamu memasang jaring pengaman: bundle analyzer untuk melihat siapa yang membengkak, dan pelaporan <code>web-vitals</code> ke endpoint sendiri agar performa nyata pengguna terpantau setelah aplikasi tayang di produksi.`
  ],
  objectives: [
    'Menjelaskan LCP, INP, CLS, dan TTFB lengkap dengan ambang baik serta penyebab umumnya',
    'Menelusuri sumber masalah performa lewat waterfall jaringan, ukuran bundle, dan waktu respons server atau query',
    'Menerapkan optimasi nyata: <code>next/image</code> dengan priority dan sizes, <code>next/font</code>, caching, serta penundaan script berat',
    'Memantau performa dari pengembangan (Lighthouse, DevTools, bundle analyzer) sampai produksi (pelaporan web-vitals)'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Empat angka yang menentukan kesan pertama</h3><p>Core Web Vitals diukur pada <b>perangkat dan jaringan sungguhan</b> pengguna, bukan di laptop developer dengan Wi-Fi kantor. Karena itu angka di Lab (Lighthouse) dan angka di Lapangan (data pengguna nyata) bisa berbeda — keduanya perlu kamu baca.</p><table><thead><tr><th>Metrik</th><th>Mengukur</th><th>Sehat</th><th>Penyebab paling sering</th></tr></thead><tbody><tr><td><b>LCP</b> (Largest Contentful Paint)</td><td>Kapan elemen terbesar (gambar/judul) selesai terlihat</td><td>≤ 2,5 detik</td><td>Gambar hero besar tanpa prioritas, TTFB lambat, render data menunggu waterfall</td></tr><tr><td><b>INP</b> (Interaction to Next Paint)</td><td>Keterlambatan visual dari klik sampai frame berikutnya</td><td>≤ 200 ms</td><td>JavaScript berat di utas utama, blocking script, komponen re-render mahal</td></tr><tr><td><b>CLS</b> (Cumulative Layout Shift)</td><td>Total pergeseran tata letak yang tak terduga</td><td>≤ 0,1</td><td>Gambar/iklan tanpa dimensi, font FOUT yang mengganti metrik, konten disisipkan di atas</td></tr><tr><td><b>TTFB</b> (Time to First Byte)</td><td>Waktu server mengirim byte pertama</td><td>≤ 800 ms</td><td>Query lambat, tanpa cache, render dinamis padahal bisa statis</td></tr></tbody></table><p>Alat untuk membaca semuanya juga punya peran berbeda: <b>Lighthouse</b> memberi skor lab terkontrol, <b>DevTools Network/Performance</b> memperlihatkan waterfall dan main thread, <b>React DevTools</b> menunjukkan komponen yang render ulang, <b>bundle analyzer</b> membedah isi bundle, dan <b>web-vitals</b> merekam metrik nyata di browser pengguna.</p>`
    },
    {
      type: 'example',
      title: 'LCP &amp; CLS: gambar berprioritas, ukuran responsif, font stabil',
      lang: 'tsx',
      output: false,
      code: `// app/(marketing)/page.tsx — Server Component
import Image from 'next/image';
import { Inter } from 'next/font/google';

// next/font mengunduh dan menggabungkan font saat build: nol request tambahan
const inter = Inter({ subsets: ['latin'], display: 'swap' });

export default function BerandaPage() {
  return (
    <main className={inter.className}>
      <h1>Selamat datang di Katalog Ritel</h1>

      {/* hero = elemen LCP: priority mencegah lazy loading menundanya */}
      <Image
        src="/hero-promo.jpg"
        alt="Promo bulan ini"
        width={1200}
        height={630}
        sizes="(max-width: 768px) 100vw, 1200px"
        priority
        placeholder="blur"
        blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRg..."
      />

      {/* di luar viewport: biarkan lazy + ukuran sesuai slot */}
      <Image src="/produk-01.jpg" alt="Produk 1" width={400} height={400} />
    </main>
  );
}`,
      explain: [
        'Atribut <code>width</code> dan <code>height</code> (atau <code>fill</code> dengan pembungkus berdimensi) membuat browser sudah menyiapkan ruang sebelum gambar datang — CLS langsung turun karena tidak ada lompatan tata letak.',
        '<code>priority</code> pada gambar hero mematikan lazy loading dan menambahkan <code>fetchpriority=high</code>; elemen LCP justru sering tertunda karena dianggap &quot;di bawah lipatan&quot;.',
        '<code>sizes</code> memberi tahu browser lebar slot per breakpoint agar memilih varian gambar yang tepat — tanpa ini, ponsel bisa mengunduh gambar 1200px yang sia-sia.',
        '<code>next/font</code> menggabungkan font saat build dan memakai <code>display: swap</code> dengan metrik asli dipertahankan (auto fallback), sehingga teks tetap terbaca tanpa melompat besar saat font datang.'
      ]
    },
    {
      type: 'example',
      title: 'Bundle analyzer: melihat siapa yang membengkak di bundle',
      lang: 'tsx',
      output: false,
      code: `// next.config.ts
import type { NextConfig } from 'next';
import createBundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true'
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // optimasi import: pustaka berat dimuat per fungsi, bukan sekaligus
  optimizePackageImports: ['lodash-es', 'date-fns', 'recharts']
};

export default withBundleAnalyzer(nextConfig);

// lib/charts.ts — contoh code splitting dinamis untuk widget berat
import dynamic from 'next/dynamic';

export const RevenueChart = dynamic(
  () => import('./charts/RevenueChart'),
  { ssr: false, loading: () => <div className="skeleton h-64" /> }
);`,
      explain: [
        'Analyzer hanya aktif saat <code>ANALYZE=true</code>, jadi produksi tidak ikut membawa laporan HTML yang tidak perlu.',
        '<code>optimizePackageImports</code> mengubah impor pustaka menjadi impor per bagian: memakai <code>pick</code> dari lodash-es tidak lagi menarik seluruh pustaka ke bundle.',
        '<code>dynamic</code> dengan <code>ssr: false</code> menunda chart sampai di browser — cocok untuk widget yang hanya berguna setelah interaksi dan berisi kode render mahal.',
        'Tujuan akhirnya satu: JavaScript yang benar-benar dipakai di halaman itu saja, sehingga waktu parsing di utas utama turun dan INP ikut membaik.'
      ]
    },
    {
      type: 'example',
      title: 'Memotong TTFB: cache data dan query yang terindeks',
      lang: 'sql',
      output: false,
      code: `-- Tanpa indeks, daftar karyawan 50.000 baris = seq scan tiap request
EXPLAIN ANALYZE
SELECT id, name, department_id, status
FROM employees
WHERE status = 'ACTIVE'
ORDER BY joined_at DESC
LIMIT 20;

-- Sesudah indeks: index scan, waktu turun dari ~450 ms ke ~3 ms
CREATE INDEX idx_employees_status_joined
  ON employees (status, joined_at DESC);

-- Untuk pencarian nama berbasis teks
CREATE INDEX idx_employees_name_trgm
  ON employees USING gin (name gin_trgm_ops);`,
      explain: [
        '<code>EXPLAIN ANALYZE</code> membuktikan dugaanmu dengan angka: bila muncul <code>Seq Scan</code> pada tabel besar, itulah biaya TTFB yang tidak kamu lihat di kode Next.js.',
        'Indeks komposit <code>(status, joined_at DESC)</code> persis mengikuti pola WHERE + ORDER BY query di atas — indeks yang tidak cocok dengan pola query tidak akan dipakai mesin database.',
        'Di sisi aplikasi, pasangkan dengan cache: <code>fetch</code> ber-<code>revalidate</code> atau tag pada Server Component membuat query yang sama tidak dijalankan ulang tiap request.',
        'Angka TTFB yang sehat (≤ 800 ms) adalah gabungan query cepat <i>dan</i> keputusan rendering yang tepat — halaman statis yang di-cache bahkan tidak menyentuh database.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 350" width="760" role="img" aria-label="Peta Core Web Vitals: tiga kolom LCP, INP, dan CLS beserta ambang sehat dan penyebab umum, di bawahnya strip TTFB dan daftar alat pengukur Lighthouse, DevTools, bundle analyzer, dan web-vitals">
        <text x="30" y="32" class="u-title" text-anchor="start">Core Web Vitals: apa yang dinilai, dari mana datangnya</text>
        <rect x="30" y="60" width="220" height="170" rx="10" class="u-box"/>
        <text x="140" y="90" class="u-title" text-anchor="middle">LCP ≤ 2,5 detik</text>
        <text x="140" y="120" class="u-lbl" text-anchor="middle">gambar hero tanpa priority</text>
        <text x="140" y="146" class="u-lbl" text-anchor="middle">TTFB lambat</text>
        <text x="140" y="172" class="u-lbl" text-anchor="middle">data menunggu waterfall</text>
        <text x="140" y="206" class="u-lbl" text-anchor="middle">next/image priority + cache</text>
        <rect x="270" y="60" width="220" height="170" rx="10" class="u-hd"/>
        <text x="380" y="90" class="u-title" text-anchor="middle">INP ≤ 200 ms</text>
        <text x="380" y="120" class="u-lbl" text-anchor="middle">JS berat di utas utama</text>
        <text x="380" y="146" class="u-lbl" text-anchor="middle">script blocking pihak ketiga</text>
        <text x="380" y="172" class="u-lbl" text-anchor="middle">re-render komponen mahal</text>
        <text x="380" y="206" class="u-lbl" text-anchor="middle">dynamic import + optimizePackageImports</text>
        <rect x="510" y="60" width="220" height="170" rx="10" class="u-box"/>
        <text x="620" y="90" class="u-title" text-anchor="middle">CLS ≤ 0,1</text>
        <text x="620" y="120" class="u-lbl" text-anchor="middle">gambar tanpa dimensi</text>
        <text x="620" y="146" class="u-lbl" text-anchor="middle">font mengganti metrik</text>
        <text x="620" y="172" class="u-lbl" text-anchor="middle">iklan disisipkan di atas</text>
        <text x="620" y="206" class="u-lbl" text-anchor="middle">width/height + next/font</text>
        <rect x="30" y="250" width="700" height="44" rx="8" class="u-hl"/>
        <text x="380" y="278" class="u-lbl" text-anchor="middle">TTFB ≤ 800 ms — query terindeks, cache aktif, render statis bila memungkinkan</text>
        <text x="380" y="330" class="u-lbl" text-anchor="middle">alat: Lighthouse · DevTools Network/Performance · React DevTools · bundle analyzer · web-vitals</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 22.1</b> — Tiap metrik punya penyebab spesifik dan solusinya masing-masing; ukur dulu, tebak kemudian.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Memantau Core Web Vitals di produksi lewat web-vitals',
      lang: 'typescript',
      output: false,
      code: `// app/providers/vitals.tsx — Client Component pemasang pelapor
'use client';

import { useEffect } from 'react';
import { onCLS, onINP, onLCP, onTTFB } from 'web-vitals';

function send(metric: { name: string; value: number; id: string }) {
  const body = JSON.stringify({
    name: metric.name,
    value: metric.value,
    id: metric.id,
    path: location.pathname
  });
  // sendBeacon tidak membatalkan navigasi halaman
  navigator.sendBeacon('/api/vitals', body);
}

export function VitalsReporter() {
  useEffect(() => {
    onLCP(send);
    onINP(send);
    onCLS(send);
    onTTFB(send);
  }, []);

  return null;
}

// app/api/vitals/route.ts — endpoint penerima metrik
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const payload = await request.json();
  if (typeof payload.name !== 'string' || typeof payload.value !== 'number') {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  console.log('[vitals]', payload.name, payload.value.toFixed(2), payload.path);
  return NextResponse.json({ ok: true });
}`,
      explain: [
        'Pelapor dipasang sekali di root layout sebagai Client Component kecil; <code>useEffect</code> hanya berjalan di browser, jadi tidak memengaruhi render di server.',
        '<code>sendBeacon</code> dipilih karena tahan terhadap navigasi: pengguna yang menutup tab tepat setelah halaman selesai tetap tercatat.',
        'Di produksi, simpan metrik ini ke database atau layanan observability (Sentry, OpenTelemetry, atau BigQuery) — data lapangan inilah yang menunjukkan pengguna jaringan lambat yang tidak pernah terlihat di Lighthouse laptopmu.',
        'Validasi payload sebelum diproses: endpoint publik seperti ini adalah sasaran spam, jadi jangan percaya isi body dari klien.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: audit Lighthouse sebelum dan sesudah optimasi',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .wrap { display: flex; gap: 10px; align-items: flex-start; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .opts { flex: 1.15; }
  .res { flex: 1; }
  .opt { display: flex; gap: 8px; align-items: flex-start; padding: 7px; border: 1px solid #e2e8f0;
         border-radius: 6px; margin-bottom: 6px; cursor: pointer; background: #f8fafc; }
  .opt:hover { border-color: #93c5fd; }
  .opt.on { background: #eff6ff; border-color: #2563eb; }
  .opt input { margin-top: 2px; }
  .opt span { font-size: 12px; line-height: 1.4; }
  .opt b { color: #1d4ed8; }
  .run { width: 100%; padding: 9px; border: 0; border-radius: 6px; background: #2563eb; color: #fff;
         font-weight: 700; cursor: pointer; margin-top: 6px; }
  .run:disabled { opacity: .55; cursor: not-allowed; }
  .bar { height: 8px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; margin-top: 8px; }
  .bar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #2563eb, #22c55e); transition: width .1s linear; }
  .scoreRow { display: flex; gap: 10px; align-items: center; margin-bottom: 10px; }
  .gauge { width: 76px; height: 76px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
           font-size: 24px; font-weight: 800; color: #fff; background: #94a3b8; flex: none; }
  .gauge.ok { background: #22c55e; }
  .gauge.mid { background: #f59e0b; }
  .gauge.bad { background: #ef4444; }
  .scoreMeta { font-size: 12px; color: #475569; }
  .scoreMeta b { color: #0f172a; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { padding: 5px 6px; border-bottom: 1px solid #e2e8f0; text-align: left; }
  th { color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; }
  td.num { font-family: monospace; }
  .good { color: #15803d; font-weight: 700; }
  .warn { color: #b45309; font-weight: 700; }
  .poor { color: #b91c1c; font-weight: 700; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px; min-height: 64px;
         font-family: monospace; font-size: 11.5px; margin-top: 8px; }
  .log b { color: #4ade80; }
  .hintline { font-size: 11.5px; color: #64748b; margin-top: 6px; }
</style>
</head>
<body>
<h3>Simulasi: audit Lighthouse — sebelum &amp; sesudah optimasi</h3>
<div class="wrap">
  <div class="card opts">
    <h4>Optimasi yang diterapkan</h4>
    <label class="opt" data-k="hero"><input type="checkbox"><span><b>next/image priority + sizes</b> pada gambar hero (LCP −1,4 dtk)</span></label>
    <label class="opt" data-k="font"><input type="checkbox"><span><b>next/font display swap</b> tanpa FOIT (LCP −0,5 dtk)</span></label>
    <label class="opt" data-k="third"><input type="checkbox"><span><b>Tunda script pihak ketiga</b> (INP −120 ms)</span></label>
    <label class="opt" data-k="db"><input type="checkbox"><span><b>Cache data + indeks query</b> (TTFB −600 ms)</span></label>
    <label class="opt" data-k="cls"><input type="checkbox"><span><b>Dimensi gambar &amp; placeholder</b> (CLS −0,18)</span></label>
    <label class="opt" data-k="split"><input type="checkbox"><span><b>Dynamic import widget berat</b> (INP −90 ms)</span></label>
    <button class="run" id="btnRun">▶ Jalankan audit</button>
    <div class="bar"><i id="bar"></i></div>
    <div class="log" id="log">Siap — atur optimasi lalu jalankan audit.</div>
  </div>
  <div class="card res">
    <h4>Hasil audit</h4>
    <div class="scoreRow">
      <div class="gauge" id="gauge">–</div>
      <div class="scoreMeta" id="scoreMeta">Skor performa akan muncul di sini.<br>Baseline: LCP 4,6 dtk · INP 340 ms · CLS 0,26 · TTFB 1,1 dtk.</div>
    </div>
    <table>
      <thead><tr><th>Metrik</th><th>Sebelum</th><th>Sesudah</th><th>Nilai</th></tr></thead>
      <tbody id="tbody">
        <tr><td>LCP</td><td class="num">4,6 dtk</td><td class="num">–</td><td>–</td></tr>
        <tr><td>INP</td><td class="num">340 ms</td><td class="num">–</td><td>–</td></tr>
        <tr><td>CLS</td><td class="num">0,26</td><td class="num">–</td><td>–</td></tr>
        <tr><td>TTFB</td><td class="num">1,1 dtk</td><td class="num">–</td><td>–</td></tr>
      </tbody>
    </table>
    <div class="hintline" id="hintline">Centang optimasi untuk melihat dampaknya ke tiap metrik.</div>
  </div>
</div>
<script>
  var BASE = { lcp: 4.6, inp: 340, cls: 0.26, ttfb: 1.1 };
  var EFFECT = {
    hero:  { lcp: -1.4, inp: 0, cls: -0.02, ttfb: 0 },
    font:  { lcp: -0.5, inp: 0, cls: 0, ttfb: 0 },
    third: { lcp: 0, inp: -120, cls: 0, ttfb: 0 },
    db:    { lcp: 0, inp: 0, cls: 0, ttfb: -0.6 },
    cls:   { lcp: 0, inp: 0, cls: -0.18, ttfb: 0 },
    split: { lcp: 0, inp: -90, cls: 0, ttfb: 0 }
  };
  var LABEL = {
    hero: 'priority pada gambar LCP',
    font: 'next/font display swap',
    third: 'script pihak ketiga ditunda',
    db: 'cache + indeks query',
    cls: 'dimensi & placeholder stabil',
    split: 'dynamic import widget'
  };

  var running = false;
  var tbody = document.getElementById('tbody');
  var gauge = document.getElementById('gauge');
  var scoreMeta = document.getElementById('scoreMeta');
  var log = document.getElementById('log');
  var bar = document.getElementById('bar');
  var hintline = document.getElementById('hintline');

  function active() {
    var out = [];
    document.querySelectorAll('.opt').forEach(function (el) {
      if (el.querySelector('input').checked) out.push(el.getAttribute('data-k'));
    });
    return out;
  }

  function current() {
    var m = { lcp: BASE.lcp, inp: BASE.inp, cls: BASE.cls, ttfb: BASE.ttfb };
    active().forEach(function (k) {
      var e = EFFECT[k];
      m.lcp = Math.max(0.6, m.lcp + e.lcp);
      m.inp = Math.max(40, m.inp + e.inp);
      m.cls = Math.max(0, m.cls + e.cls);
      m.ttfb = Math.max(0.15, m.ttfb + e.ttfb);
    });
    return m;
  }

  function grade(metric, value) {
    var limits = { lcp: [2.5, 4.0], inp: [200, 500], cls: [0.1, 0.25], ttfb: [0.8, 1.8] };
    var lim = limits[metric];
    if (value <= lim[0]) return ['good', 'Baik'];
    if (value <= lim[1]) return ['warn', 'Perlu perbaikan'];
    return ['poor', 'Buruk'];
  }

  function fmt(metric, value) {
    if (metric === 'inp' || metric === 'cls') {
      return metric === 'inp' ? Math.round(value) + ' ms' : value.toFixed(2);
    }
    return value.toFixed(1).replace('.', ',') + ' dtk';
  }

  function scoreOf(m) {
    var penalty =
      Math.max(0, m.lcp - 2.5) * 8 +
      Math.max(0, m.inp - 200) * 0.08 +
      Math.max(0, m.cls - 0.1) * 100 +
      Math.max(0, m.ttfb - 0.8) * 6;
    return Math.max(1, Math.min(100, Math.round(100 - penalty)));
  }

  function paint(m) {
    var rows = [
      ['LCP', '4,6 dtk', fmt('lcp', m.lcp), grade('lcp', m.lcp)],
      ['INP', '340 ms', fmt('inp', m.inp), grade('inp', m.inp)],
      ['CLS', '0,26', fmt('cls', m.cls), grade('cls', m.cls)],
      ['TTFB', '1,1 dtk', fmt('ttfb', m.ttfb), grade('ttfb', m.ttfb)]
    ];
    var html = '';
    rows.forEach(function (r) {
      html += '<tr><td>' + r[0] + '</td><td class="num">' + r[1] + '</td><td class="num">' + r[2] +
        '</td><td class="' + r[3][0] + '">' + r[3][1] + '</td></tr>';
    });
    tbody.innerHTML = html;

    var s = scoreOf(m);
    gauge.textContent = s;
    gauge.className = 'gauge ' + (s >= 90 ? 'ok' : s >= 50 ? 'mid' : 'bad');
    scoreMeta.innerHTML = 'Skor performa Lighthouse: <b>' + s + '/100</b><br>' +
      'Baseline sebelum optimasi: <b>54/100</b>';
    hintline.textContent = 'Optimasi aktif: ' + (active().length === 0 ? 'tidak ada' : active().map(function (k) { return LABEL[k]; }).join(', ')) + '.';
  }

  function line(html) {
    log.innerHTML = html;
  }

  document.getElementById('btnRun').onclick = function () {
    if (running) return;
    running = true;
    var btn = document.getElementById('btnRun');
    btn.disabled = true;
    var picked = active();
    line('<b>Menjalankan Lighthouse...</b> throttling jaringan 4G + CPU 4x');
    var p = 0;
    var t = setInterval(function () {
      p += 5;
      bar.style.width = p + '%';
      if (p === 40) line('Mengukur LCP, INP, CLS, dan TTFB...');
      if (p === 75) line('Menganalisis main thread dan ukuran bundle...');
      if (p >= 100) {
        clearInterval(t);
        var m = current();
        paint(m);
        line('<b>Audit selesai.</b> ' + picked.length + ' optimasi diterapkan → skor ' + scoreOf(m) + '/100.');
        btn.disabled = false;
        running = false;
        setTimeout(function () { bar.style.width = '0'; }, 600);
      }
    }, 60);
  };

  document.querySelectorAll('.opt').forEach(function (el) {
    var cb = el.querySelector('input');
    cb.addEventListener('change', function () {
      el.className = 'opt' + (cb.checked ? ' on' : '');
      if (!running) paint(current());
    });
  });

  paint(BASE);
</script>
</body>
</html>`,
      hint: 'Centang optimasi satu per satu dan jalankan audit — amati skor serta tiap metrik bergerak dari merah ke hijau; coba juga tanpa optimasi sama sekali.'
    },
    {
      type: 'tip',
      title: 'Urutan kerja performa yang efektif',
      text: `<p>Jangan mulai dari menebak. Urutan yang terbukti: (1) <b>ukur</b> dengan Lighthouse di mode mobile dan catat metrik yang gagal; (2) <b>buka DevTools Network</b> untuk melihat waterfall — cari request berurutan yang seharusnya paralel dan gambar terbesar yang datang paling akhir; (3) <b>perbaiki penyebab terbesar sesuai tabel</b> (biasanya gambar, font, dan JS pihak ketiga); (4) <b>ulangi audit</b> pada halaman yang sama. Untuk produksi, pasang pelaporan <code>web-vitals</code> sejak awal agar kamu tahu metrik pengguna jaringan lambat, bukan hanya skor laptop sendiri.</p>`
    },
    {
      type: 'warn',
      title: 'Kesalahan umum saat mengoptimalkan performa',
      text: `<ul><li><b>Kejar skor 100 tanpa membaca metrik.</b> Skor lab berfluktuasi; yang penting adalah LCP/INP/CLS di angka sehat dan perbaikan pada penyebab yang benar.</li><li><b>Melepas semua gambar karena ingin cepat.</b> Gambar adalah konten; ganti dengan <code>next/image</code> yang berdimensi, terkompresi, dan berprioritas — bukan dihapus.</li><li><b>Menunda semua JavaScript termasuk yang kritis.</b> Menunda script yang dibutuhkan untuk interaksi pertama justru merusak INP dan membingungkan pengguna.</li><li><b>Mengabaikan TTFB karena &quot;di server cepat&quot;.</b> Ukur dengan <code>curl -w</code> atau tab Network dari jaringan nyata; query tanpa indeks dan render dinamis tanpa cache adalah penyebab terselubung.</li><li><b>Mengukur hanya di Wi-Fi kantor.</b> Core Web Vitals berasal dari pengguna jaringan lambat dan perangkat menengah — gunakan throttling DevTools agar pengalamanmu tidak menipu.</li></ul>`
    },
    {
      type: 'vocab',
      items: [
        ['LCP (Largest Contentful Paint)', 'Waktu sampai elemen terbesar di layar (gambar atau judul) selesai dirender; sehat di bawah 2,5 detik.'],
        ['INP (Interaction to Next Paint)', 'Ukuran keterlambatan visual dari interaksi (klik/ketuk) sampai frame berikutnya muncul; sehat di bawah 200 ms.'],
        ['CLS (Cumulative Layout Shift)', 'Akumulasi pergeseran tata letak yang tidak terduga selama halaman dimuat; sehat di bawah 0,1.'],
        ['TTFB (Time to First Byte)', 'Waktu dari request sampai byte pertama dari server diterima; dipengaruhi query, cache, dan strategi render.'],
        ['Waterfall jaringan', 'Daftar request pada tab Network yang berjalan berurutan; banyaknya tahap bertambah = waktu total memanjang.'],
        ['Bundle size', 'Ukuran JavaScript/CSS yang harus diunduh browser; analyzer menampilkan siapa penyumbang terbesarnya.'],
        ['Lighthouse', 'Alat audit lab Chrome yang memberi skor performa, aksesibilitas, SEO, dan praktik terbaik dengan throttling terkontrol.'],
        ['web-vitals', 'Pustaka pengukur metrik Core Web Vitals di browser pengguna nyata, biasanya dilaporkan ke endpoint observability.'],
        ['Code splitting', 'Memecah bundle menjadi potongan per route atau per komponen agar hanya JavaScript yang dibutuhkan yang diunduh.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Jalankan Lighthouse pada halaman utama aplikasimu (atau halaman contoh) dengan throttling mobile, catat LCP, INP, CLS, dan TTFB, lalu tentukan penyebab utama dari tab Network.</li><li>Terapkan <code>priority</code> + <code>sizes</code> pada gambar LCP dan <code>next/font</code> untuk font utama; jalankan ulang audit dan bandingkan angkanya.</li><li>Pasang <code>@next/bundle-analyzer</code>, jalankan build dengan <code>ANALYZE=true</code>, dan identifikasi tiga paket terbesar — coba tekan dengan <code>optimizePackageImports</code> atau dynamic import.</li><li>Kirim metrik ke <code>/api/vitals</code> memakai <code>sendBeacon</code>, lalu <b>Checkpoint:</b> kamu bisa menjelaskan ketiga Core Web Vitals beserta ambangnya, memilih alat yang tepat untuk tiap gejala, dan menyusun urutan ukur-perbaiki-ulangi.</li></ol>'
    }
  ],
  recap: [
    '<b>Core Web Vitals</b> = LCP (≤ 2,5 dtk), INP (≤ 200 ms), dan CLS (≤ 0,1); TTFB (≤ 800 ms) menentukan seberapa cepat semuanya dimulai.',
    'Setiap metrik punya penyebab spesifik: gambar/font untuk LCP, JS berat untuk INP, dimensi yang hilang untuk CLS — <b>ukur dulu, tebak kemudian</b>.',
    'Senjata Next.js: <code>next/image</code> (priority, sizes, dimensi), <code>next/font</code>, caching + indeks query, serta dynamic import untuk widget berat.',
    'Pantau dari lab (Lighthouse, DevTools, bundle analyzer) hingga lapangan (<b>web-vitals</b> dikirim ke endpoint produksi) agar tahu performa pengguna sungguhan.'
  ]
});
