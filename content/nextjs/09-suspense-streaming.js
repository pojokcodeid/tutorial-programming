/* ============================================================
   Pelajaran Next.js — 09: Suspense, Streaming & Loading UI
   (Roadmap Tahap 2.5 & 3.5 — bab Rendering)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'suspense-streaming',
  title: 'Suspense, Streaming & Loading UI',
  chapter: 'Rendering',
  duration: '14 menit',
  intro: [
    `Bayangkan kamu masuk warung, langsung duduk, lalu pelayan menyerahkan gelas dan menu lebih dulu sementara rendangmu masih digoreng. Kamu tidak perlu menunggu seluruh pesanan jadi satu paket utuh sebelum bisa mulai. <b>Next.js bekerja begitu lewat Suspense dan streaming</b>: kerangka halaman dikirim lebih dulu, lalu bagian yang datanya lambat menyusul begitu siap.`,
    `<b>loading.tsx</b> yang kamu taruh di satu folder route sebenarnya adalah Suspense boundary otomatis. Selama halaman di segment itu belum selesai dirender, pengguna melihat isi loading.tsx — bukan layar kosong dan bukan pemuat browser yang berputar. Kamu juga bisa menaruh <code>&lt;Suspense&gt;</code> sendiri per bagian, sehingga yang tertunda hanya bagian itu saja (<i>partial rendering</i>), sementara bagian lain tetap tampil.`,
    `Di pelajaran ini kamu membaca alur streaming dari sisi server, membedakan waterfall dari streaming, lalu menyusun boundary supaya satu data lambat tidak menahan halaman utuh. Prasyaratnya cuma satu: kamu sudah nyaman dengan React (component, props, JSX). Semua contoh memakai App Router Next.js versi 15/16.`
  ],
  objectives: [
    'Menjelaskan cara kerja streaming rendering dan partial rendering pada App Router Next.js',
    'Memakai <code>loading.tsx</code> sebagai Suspense boundary otomatis untuk satu route segment',
    'Menempatkan <code>&lt;Suspense&gt;</code> per bagian agar data lambat tidak menahan seluruh halaman',
    'Membedakan pola waterfall (berurutan) dari streaming, lalu memilih fallback skeleton yang sesuai bentuk konten'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>loading.tsx: Suspense boundary otomatis</h3><p>Di App Router, kamu tidak lagi membungkus tiap halaman dengan <code>&lt;Suspense&gt;</code> secara manual hanya untuk menampilkan status memuat. Cukup membuat <code>loading.tsx</code> di folder segment, dan Next.js membungkus <code>page.tsx</code>-nya dengan boundary sendiri. Selama komponen halaman (yang boleh <code>async</code>) masih menunggu data, yang dikirim ke browser adalah isi loading.tsx — lalu React <b>mengirim sisa HTML lewat streaming</b> begitu datanya siap.</p><p>Kelompok file khusus di App Router punya peran masing-masing, dan semuanya bekerja sebagai pengaman di level segment:</p><table><thead><tr><th>File</th><th>Fungsi</th><th>Sifat</th></tr></thead><tbody><tr><td><code>loading.tsx</code></td><td>Fallback saat segment masih menunggu data</td><td>Suspense boundary otomatis</td></tr><tr><td><code>error.tsx</code></td><td>Menangkap error saat render segment</td><td>Error boundary, wajib ber-<code>"use client"</code></td></tr><tr><td><code>not-found.tsx</code></td><td>Tampil ketika <code>notFound()</code> dipanggil</td><td>Dipakai bersama <code>notFound()</code></td></tr><tr><td><code>default.tsx</code></td><td>Fallback untuk slot parallel route yang kosong</td><td>Wajib bila ada <code>@slot</code></td></tr></tbody></table><p>Ingat satu hal penting: <b>streaming tidak mempercepat data</b>. Kalau query-mu butuh 3 detik, ya tetap 3 detik. Yang berubah adalah <i>kapan pengguna mulai melihat sesuatu</i> — kerangka tampil di bawah 200 ms, sisanya menyusul.</p>`
    },
    {
      type: 'example',
      title: 'loading.tsx + page.tsx: skeleton muncul selama data disiapkan',
      lang: 'tsx',
      output: false,
      code: `// app/dashboard/loading.tsx — otomatis menjadi boundary untuk /dashboard
export default function DashboardLoading() {
  return (
    <div className="skeleton" aria-busy="true" aria-label="Memuat dashboard">
      <div className="sk sk-title" />
      <div className="sk sk-row" />
      <div className="sk sk-row short" />
      <p>Tunggu sebentar, menyiapkan dashboard...</p>
    </div>
  );
}

// app/dashboard/page.tsx — Server Component boleh async langsung
export default async function DashboardPage() {
  const res = await fetch('https://api.internal/summary', { cache: 'no-store' });
  if (!res.ok) throw new Error('API ringkasan merespons ' + res.status);
  const summary = await res.json();

  return (
    <main>
      <h1>Dashboard</h1>
      <p>Karyawan aktif: {summary.activeEmployees}</p>
      <p>Cuti menunggu: {summary.pendingLeaves}</p>
    </main>
  );
}`,
      explain: [
        'Selama <code>fetch</code> di dalam page belum selesai, Next.js sudah lebih dulu mengirim shell halaman beserta isi <code>loading.tsx</code> — pengguna melihat skeleton, bukan halaman kosong.',
        'Layout milik segment di atasnya tetap ikut tampil; hanya outlet yang diganti. Jadi sidebar dan header tidak ikut kedip setiap ganti halaman.',
        'Bila tidak ada <code>loading.tsx</code>, HTML ditahan server sampai seluruh komponen selesai, dan pengguna menunggu tanpa umpan balik apa pun.',
        'Atribut <code>aria-busy</code> dan label menjelaskan ke pembaca layar bahwa sedang ada pemuatan — skeleton bukan sekadar kotak abu-abu.'
      ]
    },
    {
      type: 'example',
      title: 'Suspense manual: bagian lambat tidak menahan bagian cepat',
      lang: 'tsx',
      output: false,
      code: `// app/laporan/page.tsx — dua boundary terpisah dalam satu halaman
import { Suspense } from 'react';

async function RecentOrders() {
  const res = await fetch('https://api.internal/orders/recent', {
    next: { revalidate: 30, tags: ['orders'] }
  });
  const orders = await res.json();
  return <OrderTable orders={orders} />;
}

async function MonthlyReport() {
  const res = await fetch('https://api.internal/reports/monthly', {
    cache: 'no-store'
  });
  const report = await res.json();
  return <ReportChart data={report.series} />;
}

export default function LaporanPage() {
  return (
    <main>
      <h1>Laporan</h1>
      <Suspense fallback={<TableSkeleton rows={5} />}>
        <RecentOrders />
      </Suspense>
      <Suspense fallback={<ChartSkeleton height={260} />}>
        <MonthlyReport />
      </Suspense>
    </main>
  );
}`,
      explain: [
        'Tiap komponen async dibungkus boundary sendiri: laporan bulanan yang lambat hanya menampilkan skeleton miliknya, tabel pesanan tetap tampil begitu datanya siap.',
        'Komponen async yang berada <i>di dalam</i> Suspense dibiarkan menunggu tanpa menahan saudaranya — inilah inti partial rendering.',
        'Bungkus sedekat mungkin dengan data lambatnya. Membungkus seluruh halaman dalam satu <code>&lt;Suspense&gt;</code> mengembalikan perilaku semua-menunggu-semua.',
        'Opsi <code>next: { revalidate: 30, tags: [\'orders\'] }</code> pada <code>fetch</code> adalah pengaturan cache yang dibahas tuntas di pelajaran Caching &amp; Revalidation.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 360" width="760" role="img" aria-label="Perbandingan waterfall dan streaming: pada waterfall data diambil berurutan sehingga HTML utuh baru terkirim setelah 2,7 detik, sedangkan pada streaming shell dengan fallback terkirim lebih dulu lalu bagian profil dan statistik menyusul saat datanya siap">
        <text x="380" y="34" class="u-title" text-anchor="middle">Waterfall vs Streaming: kapan pengguna melihat isi</text>
        <rect x="30" y="56" width="320" height="270" rx="10" class="u-box"/>
        <text x="190" y="84" class="u-title" text-anchor="middle">Waterfall (berurutan)</text>
        <rect x="50" y="100" width="280" height="44" rx="6" class="u-hd"/>
        <text x="190" y="127" class="u-lbl" text-anchor="middle">1 · fetch profil → 1,2 s</text>
        <line x1="190" y1="144" x2="190" y2="166" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="50" y="170" width="280" height="44" rx="6" class="u-box"/>
        <text x="190" y="197" class="u-lbl" text-anchor="middle">2 · fetch statistik → 1,5 s</text>
        <line x1="190" y1="214" x2="190" y2="236" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="50" y="240" width="280" height="44" rx="6" class="u-hl"/>
        <text x="190" y="267" class="u-lbl" text-anchor="middle">3 · HTML utuh dikirim → 2,7 s</text>
        <text x="190" y="310" class="u-lbl" text-anchor="middle">layar kosong sampai tahap terakhir</text>
        <rect x="410" y="56" width="320" height="270" rx="10" class="u-box"/>
        <text x="570" y="84" class="u-title" text-anchor="middle">Streaming + Suspense</text>
        <rect x="430" y="100" width="280" height="44" rx="6" class="u-hd"/>
        <text x="570" y="127" class="u-lbl" text-anchor="middle">shell + fallback → 0,3 s</text>
        <line x1="570" y1="144" x2="570" y2="166" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="430" y="170" width="280" height="44" rx="6" class="u-box"/>
        <text x="570" y="197" class="u-lbl" text-anchor="middle">profil siap → 1,2 s (ganti skeleton)</text>
        <line x1="570" y1="214" x2="570" y2="236" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="430" y="240" width="280" height="44" rx="6" class="u-box"/>
        <text x="570" y="267" class="u-lbl" text-anchor="middle">statistik siap → 2,7 s (tanpa menahan lain)</text>
        <text x="570" y="310" class="u-lbl" text-anchor="middle">isi tampil bertahap, kerangka tetap utuh</text>
        <text x="380" y="350" class="u-lbl" text-anchor="middle">streaming tidak mempercepat data — ia hanya tidak menahan bagian yang sudah siap</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 9.1</b> — Streaming mengirim kerangka lebih dulu, lalu bagian yang datanya lambat menyusul lewat Suspense boundary masing-masing</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Waterfall di dalam satu Server Component (dan perbaikannya)',
      lang: 'typescript',
      output: false,
      code: `// app/beranda/page.tsx — perhatikan urutan await

// SALAH untuk data yang independen: waterfall buatan sendiri
const profil = await fetch('https://api/users/me').then(r => r.json());
const proyek = await fetch('https://api/users/me/projects').then(r => r.json());
// total = 400 ms + 600 ms = 1000 ms, padahal keduanya tidak saling butuh

// BENAR: keduanya dijalankan bersamaan
const [profil2, proyek2, notifikasi] = await Promise.all([
  fetch('https://api/users/me').then(r => r.json()),
  fetch('https://api/users/me/projects').then(r => r.json()),
  fetch('https://api/users/me/notifications').then(r => r.json())
]);
// total = 600 ms (waktu request terlama)

// WAJAR berantai: data kedua memang lahir dari data pertama
const user = await fetch('https://api/users/42').then(r => r.json());
const orders = await fetch('https://api/orders?userId=' + user.id).then(r => r.json());`,
      explain: [
        'Dua <code>await</code> berurutan menambah waktu secara pemasif; inilah waterfall klasik yang membuat skeleton jadi terasa lama meski servernya cepat.',
        '<code>Promise.all</code> menjalankan semua fetch sekaligus dan menunggu yang terlama — silakan ukur sendiri dengan tab Network di browser.',
        'Waterfall tetap sah ketika datanya bergantung; jangan dipaksa paralel hanya demi angka yang kelihatan keren.',
        'Satu <code>Promise.all</code> gagal cepat bila ada satu request yang error; bila tiap bagian boleh gagal sendiri-sendiri, pakai <code>Promise.allSettled</code> lalu saring hasilnya.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Waterfall vs Streaming Suspense',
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
                  border-radius: 6px; font-weight: 700; cursor: pointer; color: #334155; }
  .modes button.active { border-color: #6366f1; background: #eef2ff; color: #4338ca; }
  .note { font-size: 12px; color: #475569; margin: 0 0 8px; min-height: 30px; }
  .run { width: 100%; padding: 9px; border: 0; border-radius: 6px; background: #6366f1;
         color: #fff; font-weight: 700; cursor: pointer; margin-bottom: 10px; }
  .run:disabled { opacity: .5; cursor: not-allowed; }
  .viewport { border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; padding: 10px; }
  .slot { border: 1px dashed #cbd5e1; border-radius: 6px; padding: 8px; margin-bottom: 8px; min-height: 46px; }
  .slot:last-child { margin-bottom: 0; }
  .tag { font-size: 11px; color: #64748b; }
  .skel { background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
          background-size: 200% 100%; animation: sh 1s linear infinite;
          border-radius: 4px; height: 12px; margin-top: 6px; }
  @keyframes sh { to { background-position: -200% 0; } }
  .done { background: #ecfdf5; border: 1px solid #6ee7b7; border-radius: 4px; padding: 6px 8px;
          font-size: 12px; margin-top: 6px; color: #065f46; }
  .log { background: #0f172a; color: #94a3b8; padding: 10px; border-radius: 6px; min-height: 96px;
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
<h3>Simulasi: Waterfall vs Streaming Suspense</h3>
<div class="modes">
  <button id="mWf">🌀 Waterfall</button>
  <button id="mSt" class="active">⚡ Streaming + Suspense</button>
</div>
<p class="note" id="note">Streaming: shell dan fallback dikirim lebih dulu, tiap bagian menyusul sendiri-sendiri.</p>
<button class="run" id="btnRun">▶ Muat Ulang Halaman</button>
<div class="viewport">
  <div class="slot" id="sShell"><span class="tag">Shell layout (header + nav)</span><div class="skel" style="width:60%"></div></div>
  <div class="slot" id="sProfil"><span class="tag">Boundary 1 · Profil — 400 ms</span><div class="skel" style="width:80%"></div></div>
  <div class="slot" id="sGrafik"><span class="tag">Boundary 2 · Grafik — 800 ms</span><div class="skel" style="width:70%"></div></div>
  <div class="slot" id="sKomentar"><span class="tag">Boundary 3 · Komentar — 1200 ms</span><div class="skel" style="width:90%"></div></div>
</div>
<div class="log" id="log">Pilih mode lalu tekan tombol muat ulang.</div>
<div class="sum" id="sum"></div>
<script>
  var mode = 'stream';
  var running = false;

  var slots = {
    sShell: ['Shell layout (header + nav)', 'header, nav, dan sidebar tampil'],
    sProfil: ['Boundary 1 · Profil — 400 ms', 'Budi Santoso · Staf Operasional'],
    sGrafik: ['Boundary 2 · Grafik — 800 ms', 'Grafik penjualan 12 bulan'],
    sKomentar: ['Boundary 3 · Komentar — 1200 ms', '3 komentar baru']
  };
  var skel = { sShell: 'width:60%', sProfil: 'width:80%', sGrafik: 'width:70%', sKomentar: 'width:90%' };

  function reset() {
    for (var id in slots) {
      document.getElementById(id).innerHTML =
        '<span class="tag">' + slots[id][0] + '</span><div class="skel" style="' + skel[id] + '"></div>';
    }
  }

  function fill(id, ms) {
    document.getElementById(id).innerHTML =
      '<span class="tag">' + slots[id][0] + '</span><div class="done">✓ siap pada ' + ms + ' ms — ' + slots[id][1] + '</div>';
  }

  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function now(t0) { return Math.round(performance.now() - t0); }

  function setMode(m) {
    if (running) return;
    mode = m;
    document.getElementById('mWf').className = m === 'wf' ? 'active' : '';
    document.getElementById('mSt').className = m === 'stream' ? 'active' : '';
    document.getElementById('note').textContent = m === 'wf'
      ? 'Waterfall: server menunggu SEMUA data selesai, baru mengirim HTML utuh sekaligus.'
      : 'Streaming: shell dan fallback dikirim lebih dulu, tiap bagian menyusul sendiri-sendiri.';
  }

  document.getElementById('mWf').onclick = function () { setMode('wf'); };
  document.getElementById('mSt').onclick = function () { setMode('stream'); };

  document.getElementById('btnRun').onclick = async function () {
    if (running) return;
    running = true;
    var btn = document.getElementById('btnRun');
    var log = document.getElementById('log');
    var sum = document.getElementById('sum');
    btn.disabled = true;
    log.innerHTML = '';
    sum.innerHTML = '';
    reset();

    var t0 = performance.now();
    var add = function (html) { log.innerHTML += html + '\\n'; };

    if (mode === 'wf') {
      add('<i>Waterfall:</i> tiap fetch dijalankan berurutan di server.');
      await delay(400);
      add('  [' + now(t0) + ' ms] fetch profil selesai — masih ditahan server');
      await delay(800);
      add('  [' + now(t0) + ' ms] fetch grafik selesai — masih ditahan server');
      await delay(1200);
      add('  [' + now(t0) + ' ms] fetch komentar selesai');
      var endWf = now(t0);
      add('<b>[' + endWf + ' ms] barulah HTML utuh dikirim — semua bagian muncul serentak</b>');
      fill('sShell', endWf);
      fill('sProfil', endWf);
      fill('sGrafik', endWf);
      fill('sKomentar', endWf);
      sum.innerHTML = 'Layar kosong selama <span class="badge bad">' + endWf + ' ms</span> lalu tampil penuh sekaligus.';
    } else {
      var jobs = [['sProfil', 400], ['sGrafik', 800], ['sKomentar', 1200]].map(function (j) {
        return delay(j[1]).then(function () {
          fill(j[0], now(t0));
          add('  [' + now(t0) + ' ms] ' + slots[j[0]][0] + ' siap — skeleton diganti isi');
        });
      });
      await delay(150);
      fill('sShell', now(t0));
      add('<b>[' + now(t0) + ' ms] shell + fallback skeleton terkirim — layar langsung terisi</b>');
      await Promise.all(jobs);
      add('<b>[' + now(t0) + ' ms] semua bagian selesai; pengguna sudah membaca sejak awal</b>');
      sum.innerHTML = 'Konten pertama tampil di <span class="badge good">~150 ms</span>, bagian lain menyusul sendiri.';
    }

    btn.disabled = false;
    running = false;
  };

  setMode('stream');
  reset();
</script>
</body>
</html>`,
      hint: 'Ganti mode lalu tekan Muat Ulang Halaman: bandingkan kapan layar pertama kali terisi dan kapan seluruh bagian selesai.'
    },
    {
      type: 'tip',
      title: 'Menyusun boundary: sedetail mungkin, sesingkat mungkin',
      text: `<p>Taruh Suspense boundary <b>sedekat mungkin dengan data lambatnya</b>, bukan membungkus seluruh halaman. Kalau hanya grafik yang berat, cukup grafik itu yang punya skeleton — heading, navigasi, dan tabel tetap tampil utuh. Bentuk skeleton juga sebaiknya mirip konten aslinya (baris tabel = baris abu-abu) agar layout tidak melompat saat konten datang. Terakhir, tambahkan <code>loading.tsx</code> pada segment yang sering kamu buka dengan koneksi lambat, dan sisakan sisanya pada komponen async individual.</p>`
    },
    {
      type: 'warn',
      title: 'Jebakan umum Suspense & streaming',
      text: `<ul><li><b>Satu boundary untuk seluruh halaman.</b> Satu data lambat membuat semuanya tertunda — persis seperti perilaku tanpa Suspense.</li><li><b>Menganggap streaming mempercepat data.</b> Streaming hanya mempercepat <i>umpan balik</i>; query 3 detik tetap 3 detik, hanya pengguna yang tidak menatap layar kosong.</li><li><b>Lupa hydration.</b> HTML memang datang lebih dulu, tapi React tetap harus mengunduh JS dan mengikat event; skeleton yang diklik saat hydration belum selesai tidak akan merespons.</li><li><b>Mengandalkan loading.tsx untuk error.</b> Loading hanya menangani status menunggu; error render jatuh ke <code>error.tsx</code>. Keduanya harus ada.</li></ul>`
    },
    {
      type: 'vocab',
      items: [
        ['Suspense', 'Komponen React yang menampilkan fallback selama anak-anaknya masih menunggu data atau resource yang belum siap.'],
        ['Boundary', 'Batas di dalam pohon komponen; fallback hanya menggantikan isi di dalam batas itu, bagian lain tidak terpengaruh.'],
        ['Fallback', 'Konten sementara (biasanya skeleton) yang ditampilkan selama bagian di dalam boundary belum selesai.'],
        ['Streaming rendering', 'Server mengirim HTML secara bertahap per potongan selama render berlangsung, bukan satu paket utuh di akhir.'],
        ['Partial rendering', 'Hanya bagian yang tertunda yang menampilkan fallback; bagian yang sudah siap tetap dirender dan tampil.'],
        ['loading.tsx', 'File khusus App Router yang otomatis menjadi Suspense boundary untuk satu route segment.'],
        ['Waterfall', 'Pola pengambilan berurutan: satu request baru dimulai setelah sebelumnya selesai, sehingga waktu bertambah terus.']
      ]
    },
    {
      type: 'text',
      html: `<h3>Latihan</h3><ol><li>Buat <code>app/tim/loading.tsx</code> berisi skeleton tiga baris, jalankan <code>npm run dev</code>, lalu buka <code>/tim</code> dan perhatikan kapan skeleton muncul dan kapan hilang.</li><li>Pada satu halaman, pisahkan dua fetch independen ke dua komponen async yang dibungkus <code>&lt;Suspense&gt;</code> berbeda — catat waktu tampil tiap bagian lewat tab Network.</li><li>Hapus <code>loading.tsx</code> lalu bandingkan pengalamannya; kemudian tambahkan <code>error.tsx</code> yang melempar error untuk membuktikan bahwa loading tidak menangkap error.</li><li><b>Checkpoint:</b> kamu mampu menjelaskan streaming dan partial rendering dengan kata-katamu sendiri, menentukan tempat yang tepat untuk Suspense boundary, serta mencegah satu data lambat menahan seluruh halaman.</li></ol>`
    }
  ],
  recap: [
    '<b>loading.tsx</b> adalah Suspense boundary otomatis: ia tampil selama segment masih menunggu data, tanpa menahan shell halaman.',
    '<b>Streaming</b> mengirim HTML bertahap dan <b>partial rendering</b> memastikan hanya bagian tertunda yang menampilkan skeleton.',
    'Waterfall (await berurutan) menambah waktu; data independen sebaiknya dijalankan bersamaan dengan <b>Promise.all</b>.',
    'Suspense tidak mempercepat data — ia mempercepat <i>umpan balik</i>; dan error tetap ditangani <code>error.tsx</code>, bukan loading.'
  ]
});
