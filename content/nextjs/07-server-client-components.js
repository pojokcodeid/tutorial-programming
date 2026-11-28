/* ============================================================
   Pelajaran Next.js — 07: Server Components & Client Components
   (Roadmap Tahap 2.1–2.3 — bab Rendering)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'server-client-components',
  title: 'Server Components & Client Components',
  chapter: 'Rendering',
  duration: '16 menit',
  intro: [
    'Bayangkan sebuah restoran dengan dua jenis pekerja: staf dapur yang bekerja di belakang layar, punya akses penuh ke bahan (database) dan resep rahasia, serta pramujiaga yang berdiri di depan menyapa tamu dan mengganti tulisan di papan menu setiap ada yang diklik. <b>Server Component adalah staf dapur, Client Component adalah pramujiaga</b> — dan App Router tidak memindahkan semua pekerja ke depan hanya karena ada yang harus bisa diklik.',
    '<b>Di App Router, semua komponen adalah Server Component secara bawaan.</b> Kamu tidak menulis apa pun untuk mendapat kemampuan membaca database, memanggil API internal, atau membaca environment variable rahasia. Cukup tambahkan directive <code>"use client"</code> di baris paling atas satu file ketika komponen itu benar-benar butuh state, event handler, atau API browser — hanya komponen tersebut (dan anak-anaknya) yang ikut masuk ke bundle browser.',
    'Di pelajaran ini kamu menentukan kapan sebuah komponen layak menjadi Client, membaca tabel perbandingan Server vs Client, memahami hydration dari sisi komponen, lalu menerapkan composition (induk server → anak client) beserta strategi menjaga directive tetap sedikit mungkin.'
  ],
  objectives: [
    'Menjelaskan bahwa App Router menjadikan Server Component sebagai bawaan dan mengubahnya menjadi Client Component lewat directive <code>"use client"</code>',
    'Menentukan kapan sebuah komponen wajib menjadi Client (state, hooks, event handler, browser API) dan kapan sebaiknya tetap Server',
    'Membandingkan Server dan Client Components pada kapabilitas, akses data, dan besarnya bundle JavaScript lewat tabel perbandingan',
    'Menerapkan composition (induk server → anak client) serta strategi meminimalkan <code>"use client"</code> agar JavaScript browser tetap ringan'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Server Component: bawaan, bukan pilihan</h3><p>Sejak App Router diperkenalkan, tidak ada directive berarti komponen itu dijalankan di server — di Node.js, bersamaan dengan proses render halaman. Komponen semacam ini boleh menjadi <code>async</code>, menunggu data, membaca database lewat Prisma atau Drizzle, dan memakai <code>process.env</code> yang tidak pernah dikirim ke browser. Yang tidak bisa: menyimpan state, memasang event handler, memakai hooks, atau menyentuh <code>window</code>.</p><table><thead><tr><th>Kapabilitas</th><th>Server Component</th><th>Client Component</th></tr></thead><tbody><tr><td><b>Directive</b></td><td>Tidak perlu (bawaan)</td><td><code>"use client"</code> di baris pertama</td></tr><tr><td><b>Tempat eksekusi</b></td><td>Server (Node.js) saat render</td><td>Browser, setelah hydration</td></tr><tr><td><b>State &amp; hooks</b></td><td>Tidak bisa</td><td>Bisa: useState, useEffect, dan lainnya</td></tr><tr><td><b>Event handler</b></td><td>Tidak bisa; kirim Server Action saja</td><td>Bisa: onClick, onChange, onSubmit</td></tr><tr><td><b>Mengambil data</b></td><td>Langsung ke database atau API internal</td><td>Lewat fetch biasa ke API publik</td></tr><tr><td><b>Environment variable</b></td><td>Semua variabel aman di server</td><td>Hanya yang berprefix NEXT_PUBLIC_</td></tr><tr><td><b>Kontribusi bundle</b></td><td>0 KB</td><td>Ikut terhitung ukurannya</td></tr><tr><td><b>Contoh</b></td><td>page, layout, daftar produk, kartu</td><td>tombol suka, form, modal, peta</td></tr></tbody></table><p>Aturan praktisnya: <b>mulai dari Server Component, tambahkan directive hanya saat ada alasan nyata.</b></p>`
    },
    {
      type: 'example',
      title: 'Server Component: membaca database tanpa satu baris directive pun',
      lang: 'tsx',
      output: false,
      code: `// app/products/[slug]/page.tsx — Server Component, tanpa "use client"
import { prisma } from '@/lib/prisma';
import ProductGrid from './product-grid';

export default async function ProductPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { slug } = await params;
  const { q } = await searchParams;

  const products = await prisma.product.findMany({
    where: { categoryId: slug, name: { contains: q ?? '' } },
    orderBy: { createdAt: 'desc' }
  });

  return <ProductGrid products={products} />;
}`,
      explain: [
        'Tidak ada directive di file ini, dan itu sudah benar: seluruh isi komponen berjalan di server, termasuk query Prisma yang tidak pernah meninggalkan mesin server.',
        'Pada Next.js 15/16, <code>params</code> dan <code>searchParams</code> adalah Promise sehingga wajib di-<code>await</code> sebelum dipakai.',
        'Yang sampai ke browser hanyalah HTML hasil render — bukan data mentah, bukan kredensial database. Inilah alasan utama payload halaman bisa tetap kecil.',
        'Kalau komponen ini kamu tandai client, query di atas akan gagal: Node API seperti Prisma tidak ada di browser.'
      ]
    },
    {
      type: 'example',
      title: 'Client Component: directive di baris pertama, lalu state dan event',
      lang: 'tsx',
      output: false,
      code: `// app/products/[slug]/like-button.tsx — Client Component
'use client';

import { useState } from 'react';

export default function LikeButton({ initialLikes }: { initialLikes: number }) {
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);

  function toggle() {
    const next = !liked;
    setLiked(next);
    setLikes(likes + (next ? 1 : -1));
  }

  return (
    <button onClick={toggle} aria-pressed={liked}>
      {liked ? '★ Disukai' : '☆ Suka'} · {likes}
    </button>
  );
}`,
      explain: [
        'Directive harus menjadi ekspresi pertama di file, bahkan sebelum import — inilah satu-satunya tanda bagi compiler Next.js untuk memasukkan file ini ke bundle browser.',
        'useState dan onClick hanya sah di Client Component; tanpa directive, build akan menolak komponen ini.',
        'Props yang masuk harus berupa data yang bisa diserialisasi (angka, string, array, objek biasa) — satu-satunya fungsi yang boleh menyeberang adalah Server Action.',
        'Setelah file ini masuk bundle, halaman membawanya terus; karena itu jaga agar file client tetap kecil dan spesifik.'
      ]
    },
    {
      type: 'text',
      html: `<h3>Kenapa Client Component harus ikut ke browser: hydration</h3><p>HTML yang dikirim server sudah memuat markup LikeButton apa adanya, lengkap dengan tombol dan angka like. Lalu browser mengunduh JavaScript, React membangun pohon komponen yang sama, dan terjadi <b>hydration</b>: event handler dipasang ke tombol yang sudah ada, state diisi dari props. Sejak momen itu UI menjadi interaktif. Konsekuensinya jelas — setiap file bertanda <code>"use client"</code> ikut terkirim ke pengguna, sehingga directive yang berlebihan langsung terasa pada waktu muat halaman. Sisi kelamnya (HTML beda dengan render browser) dibahas tuntas di pelajaran Hydration &amp; Strategi Rendering.</p>`
    },
    {
      type: 'example',
      title: 'Composition: induk server menurunkan data dan aksi ke anak client',
      lang: 'tsx',
      output: false,
      code: `// app/products/[slug]/page.tsx — induk tetap server, hanya data & aksi yang menyeberang
import { likeProduct } from './actions';
import LikeButton from './like-button';
import RelatedList from './related-list';

export default async function ProductDetail({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);

  return (
    <main>
      <h1>{product.name}</h1>
      <p>{product.description}</p>

      {/* Server Component mengirim data + Server Action ke anak client */}
      <LikeButton likes={product.likes} onLike={likeProduct.bind(null, product.id)} />
      <RelatedList items={product.related} />
    </main>
  );
}`,
      explain: [
        'Composition: induk adalah Server Component; hanya <code>LikeButton</code> yang client. Query, judul, dan daftar terkait tetap dirender di server.',
        '<code>onLike</code> diteruskan sebagai Server Action — satu-satunya jenis fungsi yang sah menyeberangi batas server ke client.',
        'Kamu tidak perlu menaruh directive di file halaman; cukup satu file kecil di daun pohon komponen.',
        'RelatedList yang tidak interaktif tetap Server Component, jadi daftar ini tidak menambah satu byte pun ke bundle browser.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 400" width="760" role="img" aria-label="Diagram batas Server Component dan Client Component: pohon komponen di server berisi layout, page, sidebar, dan product list yang query database, terhubung ke komponen client di browser yaitu like button, counter, dan search box melalui props yang turun dan event yang naik">
        <text x="380" y="32" class="u-title" text-anchor="middle">Satu pohon komponen, dua lingkungan eksekusi</text>
        <rect x="20" y="56" width="400" height="300" rx="10" class="u-box"/>
        <text x="220" y="84" class="u-title" text-anchor="middle">Server (Node.js) — Server Component</text>
        <rect x="44" y="106" width="160" height="44" rx="6" class="u-hd"/>
        <text x="124" y="133" class="u-lbl" text-anchor="middle">layout.tsx (root)</text>
        <line x1="124" y1="150" x2="124" y2="172" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="44" y="176" width="160" height="44" rx="6" class="u-box"/>
        <text x="124" y="203" class="u-lbl" text-anchor="middle">page.tsx · await params</text>
        <rect x="228" y="106" width="172" height="44" rx="6" class="u-box"/>
        <text x="314" y="133" class="u-lbl" text-anchor="middle">Sidebar · baca cookie</text>
        <rect x="228" y="176" width="172" height="44" rx="6" class="u-box"/>
        <text x="314" y="203" class="u-lbl" text-anchor="middle">ProductList · query DB</text>
        <line x1="204" y1="128" x2="224" y2="128" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="204" y1="198" x2="224" y2="198" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="220" y="336" class="u-lbl" text-anchor="middle">async · database · env rahasia · 0 KB JS</text>
        <rect x="480" y="56" width="260" height="300" rx="10" class="u-hl"/>
        <text x="610" y="84" class="u-title" text-anchor="middle">Browser — Client Component</text>
        <rect x="504" y="116" width="212" height="44" rx="6" class="u-box"/>
        <text x="610" y="143" class="u-lbl" text-anchor="middle">LikeButton · onClick</text>
        <rect x="504" y="186" width="212" height="44" rx="6" class="u-box"/>
        <text x="610" y="213" class="u-lbl" text-anchor="middle">Counter · useState</text>
        <rect x="504" y="256" width="212" height="44" rx="6" class="u-box"/>
        <text x="610" y="283" class="u-lbl" text-anchor="middle">SearchBox · input + efek</text>
        <text x="610" y="336" class="u-lbl" text-anchor="middle">state · hooks · event · API browser</text>
        <line x1="424" y1="150" x2="476" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="450" y="140" class="u-lbl" text-anchor="middle">props</text>
        <line x1="476" y1="230" x2="424" y2="230" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="450" y="252" class="u-lbl" text-anchor="middle">event</text>
        <text x="380" y="386" class="u-lbl" text-anchor="middle">Hanya data serializable dan Server Action yang menyeberang batas server ke client</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 7.1</b> — Induk server membaca data; hanya pulau client yang menangani interaksi, dengan props turun dan event naik.</figcaption></figure>`
    },
    {
      type: 'text',
      html: `<h3>Menjaga directive tetap sedikit, dan batasan Server Component</h3><p>Prinsipnya satu: <b>geser <code>"use client"</code> serendah mungkin di pohon komponen.</b> Induk yang membaca data tetap server; hanya bagian yang benar-benar interaktif yang menjadi client. Beberapa pola yang terbukti:</p><ul><li><b>Mulai tanpa directive.</b> Tulis halaman sebagai Server Component, lalu biarkan error build yang menunjukkan komponen mana yang benar-benar butuh client.</li><li><b>Pecah komponen besar.</b> Alih-alih menandai seluruh <code>ProductDetail</code>, cukup <code>LikeButton</code> dan <code>QuantityInput</code> yang client; sisanya tetap dirender di server.</li><li><b>Teruskan Server Action, bukan fungsi bebas.</b> Induk server boleh menurunkan action ke anak client sebagai props — inilah yang membuat form dan tombol mutasi tetap aman.</li><li><b>Bungkus library browser yang bandel.</b> Kalau pustaka pihak ketiga maksa memakai <code>window</code> dan tidak bisa dihindari, bungkus dalam komponen client terkecil, lalu muat dengan dynamic import bila perlu.</li></ul><p>Batasan Server Component yang wajib kamu hafalkan: tidak ada hooks, tidak ada state, tidak ada event handler, tidak ada <code>window</code> maupun <code>localStorage</code>, dan yang dikirim keluar hanya data serializable. Sebaliknya, file Server Component tidak boleh diimpor oleh file client bila ia memakai modul server-only seperti Prisma — pasang paket <code>server-only</code> agar build gagal lebih dulu daripada kebocoran terjadi di produksi.</p>`
    },
    {
      type: 'live',
      title: 'Simulasi: menempatkan directive "use client" dengan tepat',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 8px; padding: 7px 10px;
          font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip.on { border-color: #2563eb; background: #eff6ff; color: #1d4ed8; }
  .wrap { display: flex; gap: 10px; align-items: flex-start; }
  .col { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .feats { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px; }
  .f { font-size: 11px; padding: 3px 8px; border-radius: 9999px; background: #f1f5f9;
       border: 1px solid #e2e8f0; color: #475569; }
  .f.hot { background: #fef3c7; border-color: #fcd34d; color: #92400e; }
  .f.srv { background: #e0f2fe; border-color: #7dd3fc; color: #075985; }
  .dir { display: flex; align-items: center; justify-content: space-between; gap: 8px;
         background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 6px; padding: 8px; font-size: 12px; }
  .btn { border: 0; border-radius: 6px; padding: 7px 12px; font-size: 12px; font-weight: 700;
         cursor: pointer; background: #2563eb; color: #fff; }
  .btn.off { background: #e2e8f0; color: #334155; }
  .status { margin-top: 8px; border-radius: 6px; padding: 8px 10px; font-size: 12.5px;
            line-height: 1.5; min-height: 62px; }
  .ok { background: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46; }
  .bad { background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; }
  .soft { background: #fffbeb; border: 1px solid #fcd34d; color: #92400e; }
  .meter { height: 12px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; }
  .bar { height: 100%; width: 0; background: #2563eb; transition: width .25s; }
  .meta { font-size: 12px; color: #475569; margin: 6px 0; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px 10px;
         font-family: ui-monospace, monospace; font-size: 11.5px; line-height: 1.6;
         min-height: 96px; margin-top: 8px; }
  .log b { color: #4ade80; }
  .log i { color: #f87171; font-style: normal; }
</style>
</head>
<body>
<h3>Simulasi: menempatkan directive &quot;use client&quot;</h3>
<div class="chips" id="chips"></div>
<div class="wrap">
  <div class="col">
    <h4>Komponen terpilih</h4>
    <div class="feats" id="feats"></div>
    <div class="dir">
      <span id="dirText">Server Component — tidak ada directive</span>
      <button class="btn off" id="btnDir">Tambah "use client"</button>
    </div>
    <div class="status ok" id="status">Pilih salah satu komponen untuk memeriksa kebutuhannya.</div>
  </div>
  <div class="col">
    <h4>Bundle JavaScript browser</h4>
    <div class="meta" id="sizeText">0 KB — belum ada Client Component</div>
    <div class="meter"><div class="bar" id="bar"></div></div>
    <div class="meta" id="whoText">Semua komponen masih berjalan di server.</div>
    <div class="log" id="log">Siap. Klik salah satu komponen, lalu tekan tombol directive.</div>
  </div>
</div>
<script>
  var COMPS = [
    { name: 'Header', kb: 0, client: [], serverOnly: ['baca cookie sesi'],
      note: 'Header tetap Server Component. Navigasi memakai Link tidak butuh event handler di browser, dan cookie sesi dibaca lewat cookies() di server.' },
    { name: 'ProductGrid', kb: 0, client: [], serverOnly: ['query database Prisma'],
      note: 'Query database berjalan di server; browser hanya menerima HTML hasil render sehingga tidak ada data mentah yang bocor.' },
    { name: 'LikeButton', kb: 3, client: ['state likes', 'event onClick'], serverOnly: [],
      note: 'Berjalan di browser dan interaktif. Tombol hanya menambah 3 KB; data awalnya tetap dikirim dari induk server sebagai props.' },
    { name: 'ThemeToggle', kb: 4, client: ['state tema', 'baca localStorage'], serverOnly: [],
      note: 'Berjalan di browser. Baca localStorage setelah hydration, jangan saat render pertama, agar tidak terjadi mismatch.' },
    { name: 'SearchBox', kb: 6, client: ['state input', 'event onChange', 'efek debounce'], serverOnly: [],
      note: 'Berjalan di browser. Bila pencarian berat, pindahkan query ke Server Action atau baca lewat searchParams di server.' },
    { name: 'RevenueChart', kb: 12, client: ['event tooltip'], serverOnly: ['query database'],
      note: 'Bagian tooltip memang butuh client, tapi datanya harus diambil di server lalu diteruskan sebagai props ke komponen chart.' }
  ];
  var state = {};
  COMPS.forEach(function (c) { state[c.name] = false; });
  var current = 'Header';

  var chips = document.getElementById('chips');
  COMPS.forEach(function (c) {
    var b = document.createElement('button');
    b.className = 'chip';
    b.textContent = c.name;
    b.onclick = function () { current = c.name; render(); };
    chips.appendChild(b);
  });

  document.getElementById('btnDir').onclick = function () {
    state[current] = !state[current];
    render(true);
  };

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  function render(toggled) {
    var c = COMPS.filter(function (x) { return x.name === current; })[0];
    var on = state[c.name];
    Array.prototype.forEach.call(chips.children, function (b) {
      b.className = b.textContent === c.name ? 'chip on' : 'chip';
    });

    var feats = document.getElementById('feats');
    feats.innerHTML = '';
    function add(text, cls) {
      var s = document.createElement('span');
      s.className = 'f ' + cls;
      s.textContent = text;
      feats.appendChild(s);
    }
    c.client.forEach(function (f) { add('butuh ' + f, 'hot'); });
    c.serverOnly.forEach(function (f) { add('wajib server: ' + f, 'srv'); });
    if (!c.client.length && !c.serverOnly.length) add('tidak butuh API apa pun', '');

    document.getElementById('dirText').textContent = on
      ? 'Client Component — "use client" aktif'
      : 'Server Component — tidak ada directive';
    var btn = document.getElementById('btnDir');
    btn.textContent = on ? 'Hapus "use client"' : 'Tambah "use client"';
    btn.className = on ? 'btn' : 'btn off';

    var st = document.getElementById('status');
    if (!on && c.client.length) {
      st.className = 'status bad';
      st.innerHTML = '<b>Build gagal:</b> komponen ini memakai ' + esc(c.client.join(', ')) +
        ' tetapi masih Server Component. Tambahkan directive "use client" di baris pertama file.';
    } else if (on && c.serverOnly.length) {
      st.className = 'status soft';
      st.innerHTML = '<b>Tidak bisa begitu:</b> ' + esc(c.serverOnly.join(', ')) +
        ' tidak tersedia di browser. Pindahkan akses data ke induk Server Component, lalu teruskan hasilnya sebagai props.';
    } else if (!on) {
      st.className = 'status ok';
      st.innerHTML = '<b>Valid — Server Component.</b> ' + c.note;
    } else {
      st.className = 'status ok';
      st.innerHTML = '<b>Valid — Client Component.</b> ' + c.note;
    }

    var total = 0, clients = [];
    COMPS.forEach(function (x) {
      if (state[x.name]) { total += x.kb; clients.push(x.name); }
    });
    document.getElementById('sizeText').textContent =
      total + ' KB (target aman di bawah 25 KB)';
    document.getElementById('bar').style.width = Math.min(100, total * 4) + '%';
    document.getElementById('whoText').textContent = clients.length
      ? 'Client: ' + clients.join(', ') + ' · sisanya tetap server.'
      : 'Belum ada Client Component — seluruh halaman dirender di server.';

    if (toggled) {
      var line = '<div>' + esc(c.name) + ' → <b>' + (on ? 'Client (+' + c.kb + ' KB)' : 'Server (0 KB)') + '</b></div>';
      document.getElementById('log').innerHTML += line;
    }
  }

  render();
</script>
</body>
</html>`,
      hint: 'Pilih salah satu komponen lalu tekan tombol directive: amati pesan build gagal saat fitur browser dipakai di server, peringatan saat Server Component dipaksa menjadi client, dan angka bundle yang bertambah.'
    },
    {
      type: 'tip',
      title: 'Tiga langkah menjaga komponen tetap di server',
      text: `<ol><li><b>Tulis tanpa directive lebih dulu.</b> Biarkan TypeScript atau pesan runtime yang menunjukkan komponen mana yang benar-benar butuh client.</li><li><b>Geser directive ke daun pohon.</b> Kalau satu file besar harus client, pecah bagian interaktifnya menjadi komponen kecil lalu pindahkan directive ke sana.</li><li><b>Ukur sebelum dan sesudah.</b> Bandingkan angka First Load JS di tab Network atau hasil <code>next build</code>; setiap kali kamu menambah directive, angka itulah yang membayar.</li></ol><p>Tambahan: pasang paket <code>server-only</code> pada modul database supaya kecelakaan import dari file client langsung gagal di build, bukan di produksi.</p>`
    },
    {
      type: 'warn',
      title: 'Empat jebakan yang paling sering ditemui',
      text: `<ul><li><b>Menempel <code>"use client"</code> di root layout</b> — satu baris ini membuat seluruh aplikasi menjadi client dan menghapus keuntungan Server Component secara menyeluruh.</li><li><b>Menaruh <code>"use client"</code> pada file yang juga mengekspor <code>metadata</code></b> — metadata hanya sah diekspor dari Server Component, build akan menolaknya.</li><li><b>Mengirim fungsi biasa sebagai props</b> ke anak client — React melempar error Functions cannot be passed directly to Client Components; ganti dengan Server Action.</li><li><b>Mengimpor Prisma atau variabel rahasia dari file client</b> — selain gagal build, ini berisiko membocorkan kredensial ke browser.</li></ul>`
    },
    {
      type: 'vocab',
      items: [
        ['Server Component', 'Komponen yang dirender di server Node.js tanpa directive; boleh async dan akses database, tapi tidak punya state maupun event handler.'],
        ['Client Component', 'Komponen bertanda "use client" di baris pertama sehingga ikut ke browser dan bisa dipasangi state, hooks, serta event handler.'],
        ['Directive', 'Kata kunci di paling atas file yang memberi sinyal ke compiler; di App Router, "use client" menandai batas server ke client.'],
        ['Hydration', 'Proses React mengikat event handler dan state ke HTML yang sudah dirender server agar UI menjadi interaktif.'],
        ['Props serializable', 'Nilai yang boleh menyeberang batas server ke client: angka, string, boolean, array, objek biasa — bukan fungsi biasa maupun Promise.'],
        ['Client boundary', 'Batas di pohon komponen: di atasnya Server Component, dan seluruh keturunan di bawahnya ikut menjadi Client Component.'],
        ['Server Action', 'Fungsi async yang berjalan di server dan bisa dipanggil dari Client Component lewat form atau event — satu-satunya fungsi sah yang menyeberang.'],
        ['Bundle JS', 'Total JavaScript yang wajib diunduh browser; setiap Client Component menambah isinya, Server Component menambah nol.']
      ]
    },
    {
      type: 'text',
      html: `<h3>Latihan</h3><ol><li>Buka proyekmu, pilih satu halaman, lalu daftar semua komponen di dalamnya; tandai mana yang layak Server dan mana yang butuh client — sebelum menulis satu baris directive pun.</li><li>Buat <code>counter.tsx</code> dengan directive <code>"use client"</code> dan useState, taruh di halaman server, lalu periksa tab Network untuk melihat JavaScript yang ikut terkirim.</li><li>Pecah satu komponen besar yang client menjadi induk server plus dua anak client; catat perubahan First Load JS sebelum dan sesudah.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan kapan Server Component dipakai, menulis directive dengan tepat, menjaga directive serendah mungkin, serta meneruskan data dan Server Action melewati batas server ke client.</li></ol>`
    }
  ],
  recap: [
    '<b>Server Component adalah bawaan App Router</b>: boleh async, akses database dan env rahasia, tapi tanpa state, hooks, event handler, atau API browser.',
    'Directive <b>"use client"</b> di baris pertama file mengubah komponen (dan seluruh anaknya) menjadi Client Component yang ikut ke browser dan di-hydrate.',
    'Jaga directive <b>serendah mungkin</b>: pecah komponen, teruskan data sebagai props dan aksi sebagai Server Action, agar bundle JavaScript tetap kecil.',
    'Composition mengikat dua dunia: <b>induk server membaca data, anak client menangani interaksi</b> — dan yang menyeberang hanya nilai serializable.'
  ]
});
