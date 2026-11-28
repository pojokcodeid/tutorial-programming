/* ============================================================
   Pelajaran Next.js — 08: Hydration & Strategi Rendering
   (Roadmap Tahap 2.4–2.5 — bab Rendering)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'hydration-strategi-rendering',
  title: 'Hydration & Strategi Rendering (CSR/SSR/SSG/ISR)',
  chapter: 'Rendering',
  duration: '16 menit',
  intro: [
    'Bayangkan kamu menerima paket dari kurir: yang diserahkan lebih dulu adalah kartu ucapan cetak (HTML) supaya kamu langsung bisa membaca, lalu kamu membuka kotaknya, memasang baterai, dan menekan tombol supaya semuanya benar-benar berfungsi. <b>Hydration adalah langkah memasang baterai itu</b> — React mengambil HTML dari server lalu mengikat event handler dan state ke markup yang sudah ada. Kalau isi kartu ucapan berbeda dengan isi kotak, kamu bingung; itulah hydration mismatch.',
    'Setelah hydration paham, kamu perlu memilih <b>kapan dan di mana halaman dirender</b>: di browser saja (CSR), di server tiap request (SSR), sekali saat build (SSG), atau build lalu diperbarui berkala (ISR). Pilihan ini menentukan waktu muat, SEO, beban server, dan pengalaman pengguna — dan boleh berbeda antarhalaman dalam satu aplikasi yang sama.',
    'Di pelajaran ini kamu menelusuri alur SSR → hydration, mengenali penyebab mismatch, membandingkan empat strategi rendering dalam satu tabel, memantau perilaku render halamanmu, serta memaksa mode dynamic dengan <code>cookies()</code> dan <code>headers()</code>. Semua contoh memakai App Router Next.js 15/16.'
  ],
  objectives: [
    'Menjelaskan alur render server → HTML → hydration → interaktif serta mengenali penyebab hydration mismatch',
    'Membedakan CSR, SSR, SSG, dan ISR pada waktu HTML siap, kebutuhan jaringan, SEO, beban server, dan kasus penggunaan',
    'Menerapkan SSG dan ISR dengan <code>generateStaticParams</code> serta <code>revalidate</code>, lalu memaksa dynamic bila membaca <code>cookies()</code>',
    'Memantau mode render halaman lewat view source, header respons, dan tabel route pada <code>next build</code>'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Hydration: mengikat interaktivitas ke HTML yang sudah ada</h3><p>Server mengirim HTML lengkap; browser menampilkannya segera sementara JavaScript masih diunduh. Setelah React siap, terjadi <b>hydration</b>: React membangun pohon komponen yang sama, membandingkannya dengan DOM yang sudah ada, lalu memasang event handler dan state. Bila keduanya identik, UI langsung hidup tanpa kedipan. Bila berbeda, React memunculkan <b>hydration mismatch</b> di console, mengganti teks yang salah, dan me-render ulang bagian itu — bukan error fatal, tapi tanda bahwa render pertamamu tidak deterministik.</p><p>Empat penyebab mismatch paling sering kamu temui, beserta solusinya:</p><table><thead><tr><th>Penyebab</th><th>Contoh kode saat render</th><th>Solusi</th></tr></thead><tbody><tr><td><b>Jam &amp; tanggal</b></td><td><code>new Date().toLocaleTimeString()</code></td><td>Isi lewat <code>useEffect</code>, atau tampilkan nilai server dengan <code>suppressHydrationWarning</code> pada elemen itu saja</td></tr><tr><td><b>Angka acak</b></td><td><code>Math.random()</code>, <code>crypto.randomUUID()</code></td><td>Buat seed deterministik saat render; pengacakan penuh hanya saat event</td></tr><tr><td><b>API browser</b></td><td><code>window.innerWidth</code>, <code>matchMedia</code></td><td>Bungkus akses di <code>useEffect</code> atau tampilkan fallback dulu</td></tr><tr><td><b>Penyimpanan lokal</b></td><td>membaca <code>localStorage</code> saat render</td><td>Baca setelah mount; awali dengan nilai default yang sama dengan server</td></tr></tbody></table><p>Aturan emasnya: <b>fungsi render harus menghasilkan HTML yang sama di server dan di browser</b> untuk input yang sama. Sumber waktu, acak, dan environment adalah musuhnya.</p>`
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 310" width="760" role="img" aria-label="Diagram alur hydration: server merender HTML, dikirim ke browser, JavaScript React diunduh, lalu hydration memasang event handler; bila HTML cocok UI menjadi interaktif, bila berbeda muncul warning mismatch dan render ulang">
        <text x="380" y="30" class="u-title" text-anchor="middle">Dari HTML server ke aplikasi interaktif</text>
        <rect x="20" y="66" width="120" height="60" rx="8" class="u-hd"/>
        <text x="80" y="92" class="u-lbl" text-anchor="middle">1 · Server</text>
        <text x="80" y="112" class="u-lbl" text-anchor="middle">render React → HTML</text>
        <line x1="144" y1="96" x2="166" y2="96" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="170" y="66" width="120" height="60" rx="8" class="u-box"/>
        <text x="230" y="92" class="u-lbl" text-anchor="middle">2 · HTML</text>
        <text x="230" y="112" class="u-lbl" text-anchor="middle">dikirim ke browser</text>
        <line x1="294" y1="96" x2="316" y2="96" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="320" y="66" width="120" height="60" rx="8" class="u-box"/>
        <text x="380" y="92" class="u-lbl" text-anchor="middle">3 · JS React</text>
        <text x="380" y="112" class="u-lbl" text-anchor="middle">diunduh &amp; dieksekusi</text>
        <line x1="444" y1="96" x2="466" y2="96" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="470" y="66" width="120" height="60" rx="8" class="u-hl"/>
        <text x="530" y="92" class="u-lbl" text-anchor="middle">4 · Hydration</text>
        <text x="530" y="112" class="u-lbl" text-anchor="middle">event &amp; state terikat</text>
        <line x1="594" y1="96" x2="616" y2="96" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="620" y="66" width="120" height="60" rx="8" class="u-box"/>
        <text x="680" y="92" class="u-lbl" text-anchor="middle">5 · Interaktif</text>
        <text x="680" y="112" class="u-lbl" text-anchor="middle">UI bisa diklik</text>
        <rect x="470" y="190" width="270" height="52" rx="8" class="u-box"/>
        <text x="605" y="212" class="u-lbl" text-anchor="middle">✓ HTML cocok — tanpa peringatan</text>
        <text x="605" y="232" class="u-lbl" text-anchor="middle">langsung interaktif</text>
        <line x1="540" y1="130" x2="560" y2="186" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="40" y="190" width="330" height="52" rx="8" class="u-hd"/>
        <text x="205" y="212" class="u-lbl" text-anchor="middle">✗ mismatch — warning di console</text>
        <text x="205" y="232" class="u-lbl" text-anchor="middle">React mengganti teks lalu render ulang bagian itu</text>
        <line x1="516" y1="130" x2="360" y2="186" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="380" y="288" class="u-lbl" text-anchor="middle">hydration menyambungkan event ke HTML yang sudah ada — bukan merender halaman dari nol</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 8.1</b> — Hydration adalah jembatan dari HTML statis menjadi UI interaktif; perbedaan nilai pada langkah 4 memicu mismatch.</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Tiga pemancar mismatch: jam, angka acak, dan kondisi browser',
      lang: 'tsx',
      output: false,
      code: `// app/undi/page.tsx — HTML server dan render browser pasti berbeda
export default function UndiPage() {
  const gelap = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : false;

  return (
    <section>
      <p>Peserta undian: {new Date().toLocaleTimeString('id-ID')}</p>
      <p>Nomor undian: {Math.floor(Math.random() * 1000)}</p>
      <p>Mode layar: {gelap ? 'gelap' : 'terang'}</p>
    </section>
  );
}`,
      explain: [
        'Server mengirim jam saat request diproses; browser menghitung ulang jamnya — milidetiknya hampir pasti berbeda sehingga teks HTML tidak cocok.',
        'Math.random tidak pernah sama antar dua render, jadi ini pemancar mismatch yang paling mudah diprovokasi.',
        'Guard typeof window memang mencegah crash saat render di server, tapi hasilnya tetap berbeda dari browser — React memunculkan warning dan me-render ulang bagian itu.',
        'Di produksi, warning ini tidak menghentikan aplikasi, tetapi memakan waktu render ulang dan menutupi masalah nyata yang mungkin muncul lain waktu.'
      ]
    },
    {
      type: 'example',
      title: 'Perbaikannya: nilai browser dihitung setelah hydration',
      lang: 'tsx',
      output: false,
      code: `// app/undi/page.tsx — render pertama identik dengan server, baru diperbarui
'use client';

import { useEffect, useState } from 'react';

export default function UndiPage() {
  const [jam, setJam] = useState('--:--:--');
  const [nomor, setNomor] = useState(() => seedFromUserId(42));

  useEffect(() => {
    setJam(new Date().toLocaleTimeString('id-ID'));
  }, []);

  return (
    <section>
      <p>Waktu cek: {jam}</p>
      <p>Nomor undian: {nomor}</p>
      <button onClick={() => setNomor(Math.floor(Math.random() * 1000))}>
        Undi ulang
      </button>
    </section>
  );
}`,
      explain: [
        'Jam diisi lewat useEffect sehingga render pertama (baik di server maupun saat hydration) selalu berakhir dengan --:--:-- dan cocok dengan HTML; nilai nyata menyusul setelah mount.',
        'Angka undian dibuat dari seed deterministik supaya server dan browser menghasilkan nilai sama; pengacakan penuh baru terjadi saat pengguna menekan tombol.',
        'Untuk elemen yang memang sengaja berbeda (seperti jam server), React menyediakan suppressHydrationWarning pada elemen itu saja — jangan dipakai sebagai selimut untuk seluruh halaman.',
        'Pola ini dikenal sebagai progressive hydration: interaktivitas menyusul, tapi tidak pernah memicu peringatan.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Empat strategi rendering: CSR, SSR, SSG, ISR</h3><p>Hydration selalu ada di semua strategi; yang berbeda adalah <b>siapa yang merender HTML dan kapan</b>. Streaming SSR melengkapinya: server mengirim shell lebih dulu lalu bagian yang lambat menyusul lewat Suspense (bahasanya ada di pelajaran Suspense, Streaming &amp; Loading UI).</p><table><thead><tr><th>Strategi</th><th>HTML siap</th><th>SEO</th><th>Performa</th><th>Beban server</th><th>Cocok untuk</th></tr></thead><tbody><tr><td><b>CSR</b></td><td>Setelah JS diunduh &amp; dieksekusi</td><td>Kurang untuk konten utama</td><td>Tergantung perangkat pengguna</td><td>Rendah (hosting statis)</td><td>Dashboard login, aplikasi penuh interaktif</td></tr><tr><td><b>SSR</b></td><td>Setiap request, menunggu render server</td><td>Baik</td><td>TTFB lebih tinggi</td><td>Tinggi per request</td><td>Halaman personal yang selalu baru</td></tr><tr><td><b>SSG</b></td><td>Saat build, disajikan dari cache</td><td>Sangat baik</td><td>Tercepat</td><td>Nol saat trafik datang</td><td>Blog, dokumentasi, landing page</td></tr><tr><td><b>ISR</b></td><td>Saat build lalu diperbarui berkala</td><td>Sangat baik</td><td>Sangat cepat</td><td>Sedang, terjadwal</td><td>Katalog, berita, halaman harga</td></tr></tbody></table><p>Dari sisi jaringan, CSR paling boros karena browser menunggu JavaScript lalu meminta data sendiri; SSR mengirim HTML utuh tapi menambah waktu awal; SSG dan ISR menyajikan HTML paling awal karena datanya sudah disiapkan lebih dulu. Dari sisi UX, pola yang lazim: <b>konten publik yang jarang berubah → SSG/ISR, halaman yang bergantung pengguna → SSR/CSR</b>. Satu aplikasi boleh mencampur keduanya per route.</p>`
    },
    {
      type: 'example',
      title: 'SSG + ISR: dibangun sekali, diperbarui berkala',
      lang: 'tsx',
      output: false,
      code: `// app/blog/[slug]/page.tsx — statis saat build, diperbarui tiap 60 detik
import { notFound } from 'next/navigation';

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function PostPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <article>
      <h1>{post.title}</h1>
      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      <div>{post.body}</div>
    </article>
  );
}`,
      explain: [
        'generateStaticParams menyerahkan daftar slug saat build; halaman yang terdaftar dirender sekali dan disimpan sebagai HTML statis.',
        'revalidate = 60 menandai ISR: HTML dipakai ulang untuk request berikutnya, lalu diperbarui maksimal tiap 60 detik — tanpa build ulang penuh.',
        'On-demand update lewat revalidatePath atau revalidateTag dibahas tuntas di pelajaran Caching &amp; Revalidation; keduanya cocok untuk memperbarui hanya halaman yang berubah.',
        'Data yang tidak boleh basi sama sekali (saldo, harga checkout) jangan mengandalkan ISR — pakai cache: no-store atau force-dynamic.'
      ]
    },
    {
      type: 'example',
      title: 'Memaksa dynamic karena ada sesi di cookies()',
      lang: 'typescript',
      output: false,
      code: `// app/dashboard/page.tsx — isi halaman bergantung pada sesi pengguna
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const store = await cookies();
  const token = store.get('session')?.value;
  if (!token) redirect('/login');

  const user = await getSessionUser(token);
  return <Dashboard user={user} />;
}`,
      explain: [
        'Memanggil cookies() (atau headers()) membuat segmen ini otomatis menjadi dynamic; export const dynamic = force-dynamic dipakai bila kamu ingin memaksanya lebih eksplisit.',
        'Alasannya jelas: isi halaman bergantung cookie sesi, sehingga mustahil dibagikan lewat cache statis yang sama untuk semua orang.',
        'Pada Next.js 15/16, cookies() dan headers() adalah Promise sehingga di-await — pola yang sama dengan params dan searchParams.',
        'Redirect dilakukan setelah membaca cookie; bila kamu memindahkannya sebelum await, Next tetap aman, tapi alur baca-tulis cookie harus konsisten.'
      ]
    },
    {
      type: 'example',
      title: 'Membaca keputusan render dari output next build',
      lang: 'bash',
      output: false,
      code: `# npm run build — tabel route memberi tahu strategi tiap halaman
$ next build

Route (app)                               Size     First Load JS
┌ ○ /                                     1.1 kB        84 kB
├ ○ /blog                                 2.4 kB        86 kB
├ ƒ /dashboard                            0.9 kB        83 kB
├ ● /produk/[slug]  (ISR: 60 detik)       3.2 kB        89 kB
└ ƒ /laporan                              5.1 kB        91 kB

○ statis (SSG)   ƒ dynamic per request   ● ISR / streaming`,
      explain: [
        'Simbol ○ menandai halaman yang dirender saat build lalu disajikan statis; ƒ berarti dirender ulang tiap request; ● untuk ISR atau komponen yang streaming.',
        'Cara memantau lain: buka halaman lalu pilih View Source — HTML yang kamu lihat adalah kiriman server asli, bukan hasil JavaScript; lalu periksa header respons pada tab Network.',
        'Kalau kamu menambahkan pemanggilan cookies() pada halaman yang tadinya ○, build ulang akan memindahkannya ke ƒ — itulah cara tercepat memverifikasi asumsi render-mu.',
        'Nama dan isi header cache bisa berubah antarversi Next.js; selalu verifikasi dengan dokumentasi versi yang kamu pakai, jangan menghafal.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: hydration dan hydration mismatch',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 6px 12px;
          font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip.on { background: #4f46e5; border-color: #4f46e5; color: #fff; }
  .fix { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #475569; margin-bottom: 8px; }
  .steps { display: flex; gap: 8px; margin-bottom: 10px; }
  .steps button { flex: 1; padding: 8px; border: 2px solid #cbd5e1; background: #fff;
                  border-radius: 6px; font-weight: 700; cursor: pointer; color: #334155; font-size: 12px; }
  .steps button.ready { border-color: #4f46e5; background: #eef2ff; color: #4338ca; }
  .steps button:disabled { opacity: .45; cursor: not-allowed; }
  .panes { display: flex; gap: 10px; }
  .pane { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 90px; }
  .html { font-family: ui-monospace, monospace; font-size: 12px; background: #f8fafc; border: 1px dashed #cbd5e1;
          border-radius: 6px; padding: 8px; color: #334155; min-height: 44px; }
  .val { color: #4338ca; font-weight: 700; }
  .msg { margin-top: 10px; border-radius: 6px; padding: 8px 10px; font-size: 12.5px;
         line-height: 1.5; min-height: 56px; }
  .idle { background: #f8fafc; border: 1px solid #e2e8f0; color: #64748b; }
  .bad { background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; }
  .good { background: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46; }
  .act { margin-top: 8px; display: flex; align-items: center; gap: 8px; font-size: 12px; color: #475569; }
  .act button { border: 0; border-radius: 6px; padding: 6px 12px; font-weight: 700;
                background: #2563eb; color: #fff; cursor: pointer; }
  .act button:disabled { background: #e2e8f0; color: #94a3b8; cursor: not-allowed; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px 10px;
         font-family: ui-monospace, monospace; font-size: 11.5px; line-height: 1.6;
         min-height: 74px; margin-top: 8px; }
  .log b { color: #f87171; }
  .log i { color: #4ade80; font-style: normal; }
</style>
</head>
<body>
<h3>Simulasi: hydration dan hydration mismatch</h3>
<div class="chips" id="chips"></div>
<label class="fix"><input type="checkbox" id="fixBox"> Terapkan perbaikan (nilai ditunda ke useEffect / seed stabil)</label>
<div class="steps">
  <button id="btnSrv" class="ready">1 · Render di server</button>
  <button id="btnHyd" disabled>2 · Hydrate di browser</button>
  <button id="btnReset">↺ Reset</button>
</div>
<div class="panes">
  <div class="pane"><h4>HTML dari server</h4><div class="html" id="srvPane">belum dirender</div></div>
  <div class="pane"><h4>Render browser saat hydration</h4><div class="html" id="hydPane">menunggu hydration</div></div>
</div>
<div class="msg idle" id="msg">Pilih kode komponen, lalu jalankan langkah 1 dan 2.</div>
<div class="act"><button id="btnAct" disabled>Klik saya (event handler)</button><span id="actText">Belum aktif — hydration belum selesai.</span></div>
<div class="log" id="log">Console React:</div>
<script>
  var MODES = [
    { key: 'aman', label: 'Aman (props server)', hint: 'Nilai dihitung dari data yang sama di server dan browser.' },
    { key: 'jam', label: 'Jam (new Date)', hint: 'Milidetik hampir pasti berbeda antara server dan browser.' },
    { key: 'acak', label: 'Acak (Math.random)', hint: 'Setiap render menghasilkan angka baru.' },
    { key: 'layar', label: 'Layar (matchMedia)', hint: 'Server menebak terang; browser membaca layar asli.' }
  ];
  var mode = 'aman', fixed = false, step = 0, clicks = 0, serverVal = '', browserVal = '';

  var chips = document.getElementById('chips');
  MODES.forEach(function (m) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.textContent = m.label;
    b.onclick = function () { mode = m.key; reset(); };
    chips.appendChild(b);
  });

  document.getElementById('fixBox').onchange = function (e) { fixed = e.target.checked; reset(); };
  document.getElementById('btnSrv').onclick = function () { renderServer(); };
  document.getElementById('btnHyd').onclick = function () { hydrate(); };
  document.getElementById('btnReset').onclick = function () { reset(); };
  document.getElementById('btnAct').onclick = function () {
    clicks++;
    document.getElementById('actText').textContent = 'Handler berjalan — klik ke-' + clicks + ', UI sudah interaktif.';
  };

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function clock() {
    var d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) +
      '.' + String(d.getMilliseconds()).padStart(3, '0');
  }

  function renderValue(phase) {
    if (mode === 'aman') return 'Paket #42';
    if (mode === 'jam') {
      if (fixed && phase !== 'after') return '--:--:--';
      return clock();
    }
    if (mode === 'acak') return fixed ? 'Nomor 421' : 'Nomor ' + Math.floor(Math.random() * 1000);
    if (mode === 'layar') {
      if (fixed && phase !== 'after') return 'memeriksa...';
      if (phase === 'server') return 'terang';
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang';
    }
    return '';
  }

  function setPane(el, value) {
    document.getElementById(el).innerHTML = 'Status: <span class="val">' + value + '</span>';
  }
  function log(html) {
    document.getElementById('log').innerHTML += '<div>' + html + '</div>';
  }

  function renderServer() {
    if (step !== 0) return;
    serverVal = renderValue('server');
    setPane('srvPane', serverVal);
    document.getElementById('hydPane').textContent = 'menunggu hydration';
    step = 1;
    document.getElementById('btnSrv').className = '';
    document.getElementById('btnHyd').className = 'ready';
    document.getElementById('btnHyd').disabled = false;
    document.getElementById('msg').className = 'msg idle';
    document.getElementById('msg').textContent =
      'HTML terkirim ke browser. React kini mengunduh JavaScript dan memasang event — tekan langkah 2.';
    log('server render → HTML berisi &quot;' + serverVal + '&quot;');
  }

  function hydrate() {
    if (step !== 1) return;
    browserVal = renderValue('hydrate');
    setPane('hydPane', browserVal);
    step = 2;
    var msg = document.getElementById('msg');
    if (browserVal === serverVal) {
      msg.className = 'msg good';
      msg.innerHTML = '<b>Hydration berhasil.</b> HTML server dan render browser identik (' +
        browserVal + ') sehingga React memasang event handler tanpa peringatan.';
      log('<i>[ok] hydration cocok — UI interaktif.</i>');
      if (mode === 'layar' && !fixed) {
        log('kebetulan sama karena sistem kamu mode terang; coba mode Jam atau Acak.');
      }
      if (fixed && mode !== 'aman') {
        log('nilai masih placeholder saat hydration; baru diisi setelah mount.');
        window.setTimeout(function () {
          var after = renderValue('after');
          setPane('hydPane', after);
          log('useEffect berjalan → nilai terbaru &quot;' + after + '&quot; tanpa warning.');
        }, 700);
      }
    } else {
      msg.className = 'msg bad';
      msg.innerHTML = '<b>Hydration mismatch.</b> HTML server &quot;' + serverVal +
        '&quot; berbeda dari render browser &quot;' + browserVal +
        '&quot;. React memunculkan warning, mengganti teks, lalu me-render ulang bagian itu.';
      log('<b>Warning: Text content does not match server-rendered HTML.</b>');
      log('server: &quot;' + serverVal + '&quot; · browser: &quot;' + browserVal + '&quot;');
    }
    document.getElementById('btnAct').disabled = false;
    document.getElementById('actText').textContent = 'Event handler sudah terpasang — coba klik tombolnya.';
    document.getElementById('btnHyd').className = '';
    document.getElementById('btnHyd').disabled = true;
  }

  function reset() {
    step = 0; clicks = 0; serverVal = ''; browserVal = '';
    Array.prototype.forEach.call(chips.children, function (b, i) {
      b.className = MODES[i].key === mode ? 'chip on' : 'chip';
    });
    document.getElementById('srvPane').textContent = 'belum dirender';
    document.getElementById('hydPane').textContent = 'menunggu hydration';
    document.getElementById('btnSrv').className = 'ready';
    document.getElementById('btnSrv').disabled = false;
    document.getElementById('btnHyd').className = '';
    document.getElementById('btnHyd').disabled = true;
    var m = MODES.filter(function (x) { return x.key === mode; })[0];
    document.getElementById('msg').className = 'msg idle';
    document.getElementById('msg').textContent = 'Kode: ' + m.label + '. ' + m.hint + ' Tekan langkah 1.';
    document.getElementById('btnAct').disabled = true;
    document.getElementById('actText').textContent = 'Belum aktif — hydration belum selesai.';
    document.getElementById('log').innerHTML = 'Console React:';
  }

  reset();
</script>
</body>
</html>`,
      hint: 'Pilih salah satu kode komponen, jalankan "Render di server" lalu "Hydrate di browser" untuk melihat warning mismatch muncul — lalu ulangi dengan kotak perbaikan dicentang dan amati bedanya.'
    },
    {
      type: 'tip',
      title: 'Cara cepat memeriksa render halamanmu',
      text: `<ol><li><b>View Source vs DOM.</b> Pilih View Source di menu browser: kalau konten utama sudah ada di sana, halamanmu dirender di server; kalau kosong dan terisi lewat JavaScript, itu CSR.</li><li><b>Tab Network.</b> Amati siapa yang meminta data pertama kali — server (HTML sudah memuat isi) atau browser (request API menyusul).</li><li><b>Tabel route di next build.</b> Simbol ○, ƒ, dan ● membuktikan keputusan render tanpa perlu menebak.</li></ol><p>Aturan praktis: mulailah dari statis atau ISR untuk konten publik, lalu turunkan ke dynamic hanya bila ada alasan data yang konkret (sesi, data real-time, personalisasi).</p>`
    },
    {
      type: 'warn',
      title: 'Empat jebakan hydration &amp; strategi rendering',
      text: `<ul><li><b>Memakai new Date() atau Math.random() saat render</b> — penyebab mismatch nomor satu; peringatan di console bukan hiasan, itu bug determinisme.</li><li><b>Menyemprotkan suppressHydrationWarning ke seluruh halaman</b> — ia menyembunyikan gejala, bukan menyembuhkan penyebabnya.</li><li><b>Mengira ISR selalu segar</b> — revalidate = 60 berarti data bisa terlambat hingga 60 detik; untuk data kritis pakai no-store atau Server Action.</li><li><b>Menaruk "use client" di root layout hanya untuk memakai useEffect pada tanggal</b> — itu mengubah seluruh aplikasi jadi client; pindahkan tanggal ke komponen kecil saja (pelajaran sebelumnya).</li></ul>`
    },
    {
      type: 'vocab',
      items: [
        ['Hydration', 'Proses React mengikat state dan event handler ke HTML hasil render server sehingga halaman statis berubah menjadi aplikasi interaktif.'],
        ['Hydration mismatch', 'Kondisi saat render pertama browser berbeda dengan HTML server; React memunculkan warning lalu me-render ulang bagian itu.'],
        ['CSR', 'Client-Side Rendering: browser mengunduh JavaScript lalu merender halaman sendiri; HTML awal tipis dan konten utama menyusul.'],
        ['SSR', 'Server-Side Rendering: halaman dirender di server untuk tiap request lalu mengirim HTML lengkap ke browser.'],
        ['SSG', 'Static Site Generation: halaman dirender sekali saat build dan disajikan sebagai file statis dari cache.'],
        ['ISR', 'Incremental Static Regeneration: SSG yang diperbarui berkala lewat revalidate atau on-demand revalidatePath dan revalidateTag.'],
        ['Streaming SSR', 'Server mengirim shell halaman lebih dulu lalu bagian yang lambat menyusul lewat Suspense, tanpa menahan HTML utuh.'],
        ['Dynamic rendering', 'Mode di mana halaman dirender ulang tiap request karena membaca cookies(), headers(), atau data yang tidak boleh basi.']
      ]
    },
    {
      type: 'text',
      html: `<h3>Latihan</h3><ol><li>Buat halaman sederhana yang menampilkan waktu dengan <code>new Date()</code>, jalankan dev, dan baca warning mismatch di console; lalu perbaiki dengan <code>useEffect</code> sampai peringatannya hilang.</li><li>Bandingkan View Source dengan isi DOM pada halaman yang sama, lalu catat siapa yang mengirim konten utama: server atau JavaScript browser.</li><li>Tambahkan <code>export const dynamic = 'force-dynamic'</code> pada satu halaman, jalankan <code>next build</code>, dan amati simbol rutenya berpindah dari ○ ke ƒ.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan alur hydration, mengenali empat penyebab mismatch, memilih CSR/SSR/SSG/ISR per kebutuhan halaman, serta memantau dan memaksa mode render dengan percaya diri.</li></ol>`
    }
  ],
  recap: [
    '<b>Hydration</b> mengikat event handler dan state ke HTML server; mismatch terjadi saat render pertama browser beda — penyebab utamanya jam, angka acak, dan API browser.',
    '<b>CSR, SSR, SSG, ISR</b> berbeda pada kapan HTML siap dan siapa yang menanggung beban: pilih strategi per halaman, bukan satu untuk seluruh aplikasi.',
    '<b>ISR adalah SSG yang diperbarui berkala</b> lewat revalidate; halaman yang membaca cookies() atau headers() otomatis menjadi dynamic.',
    'Pantau perilaku render dengan <b>view source, header respons, dan tabel route di next build</b> — jangan menebak, buktikan.'
  ]
});
