/* ============================================================
   Pelajaran Next.js — 14: Middleware, File Upload & Arsitektur Backend
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'middleware-upload',
  title: 'Middleware, File Upload & Arsitektur Backend',
  chapter: 'Backend',
  duration: '14 menit',
  intro: [
    'Bayangkan aplikasimu sebagai gedung perkantoran. Setiap tamu (request) harus melewati satpam di lobi dulu: menunjukkan kartu akses, barang bawaan diperiksa, baru boleh naik lift menuju ruangan (route). <b>Middleware adalah satpam itu</b> — ia bekerja sebelum request sampai ke halaman atau API kamu, dan berhak memutus: lanjut, putar balik, atau dialihkan.',
    'Setelah lolos lobi, urusan di dalam gedung juga tidak boleh semrawut. Pekerjaan backend yang rapi terbagi menjadi lapisan: <code>schemas/</code> memeriksa bentuk data, <code>services/</code> memegang logika bisnis, <code>repositories/</code> bicara dengan database, dan <code>lib/</code> menyimpan utilitas bersama. Prinsip ini disebut separation of concerns — satu file hanya punya satu alasan untuk berubah.',
    'Di pelajaran ini kamu akan menulis middleware (lengkap dengan catatan penamaan yang berkembang antarversi: <code>middleware.ts</code> atau pendekatan <code>proxy.ts</code>), memproteksi rute memakai cookie, menerima upload file lewat <code>FormData</code> dengan validasi ukuran dan MIME, serta menyusun struktur folder backend berlapis beserta pola service, repository, dan penanganan error.'
  ],
  objectives: [
    'Menulis middleware dengan <code>config.matcher</code>, membaca cookie dan headers, lalu memilih <code>next</code>, <code>redirect</code>, atau <code>rewrite</code> sesuai keadaan',
    'Menangani upload file lewat <code>FormData</code> dengan validasi kehadiran, ukuran, dan MIME sebelum menyimpannya ke storage',
    'Menyusun struktur folder backend berlapis (lib, services, repositories, schemas) serta menjelaskan peran service dan repository pattern',
    'Merancang penanganan error terpusat agar kegagalan di satu lapisan tidak bocor ke tampilan pengguna'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Middleware: lapisan sebelum route kamu</h3><p><b>Middleware</b> (di Next.js 16 mulai dikenal juga sebagai <b>proxy</b>) adalah fungsi yang dijalankan server <i>sebelum</i> request mencapai page, layout, atau route handler. Fungsi ini menerima <code>NextRequest</code> dan wajib mengembalikan <code>NextResponse</code> — atau membiarkannya lewat dengan <code>NextResponse.next()</code>. Kamu menaruhnya di satu file pada root proyek, sejajar dengan folder <code>app/</code>.</p><table><thead><tr><th>Teknik</th><th>Fungsi</th><th>Kapan dipakai</th></tr></thead><tbody><tr><td><code>NextResponse.next()</code></td><td>Lanjutkan request, boleh menyisipkan header atau cookie</td><td>Logging, request id, header keamanan</td></tr><tr><td><code>NextResponse.redirect()</code></td><td>Pindahkan browser ke URL lain (307/308)</td><td>Belum login, pemindahan locale, blokir IP</td></tr><tr><td><code>NextResponse.rewrite()</code></td><td>Sajikan halaman lain dengan URL tetap di browser</td><td>Sembunyikan path internal, A/B test</td></tr><tr><td><code>request.cookies</code> / <code>request.headers</code></td><td>Baca identitas dan info request</td><td>Cek sesi, deteksi perangkat, rate limit</td></tr></tbody></table><p><b>Catatan penamaan antarversi:</b> sejak Next.js 12 (2021) lapisan ini ditulis di <code>middleware.ts</code> pada root proyek. Mulai Next.js 16, Vercel memperkenalkan <code>proxy.ts</code> sebagai nama baru dengan API yang mirip dan perlahan menggeser nama lama. Nama serta mekanismenya bisa berubah — periksa dokumentasi versi yang kamu pakai sebelum menyalin pola dari tutorial lain.</p>'
    },
    {
      type: 'example',
      title: 'middleware.ts: auth check, redirect, rewrite, dan matcher',
      lang: 'typescript',
      output: false,
      code: `// middleware.ts — di root proyek, sejajar dengan folder app/
// Catatan versi: Next.js 15 memakai middleware.ts,
// Next.js 16 memperkenalkan proxy.ts sebagai nama baru.
import { NextRequest, NextResponse } from 'next/server';

const PROTECTED = ['/dashboard', '/settings'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get('session')?.value;

  // 1) auth check: halaman terproteksi tanpa cookie = putar balik
  if (PROTECTED.some((p) => pathname.startsWith(p)) && !session) {
    const url = new URL('/login', request.url);
    url.searchParams.set('from', pathname);   // kembali ke halaman asal setelah login
    return NextResponse.redirect(url, 307);
  }

  // 2) rewrite: sajikan halaman lain tapi URL di browser tetap /admin
  if (pathname === '/admin') {
    return NextResponse.rewrite(new URL('/panel', request.url));
  }

  // 3) lanjutkan request sambil menyisipkan header untuk route handler
  const response = NextResponse.next();
  response.headers.set('x-request-id', crypto.randomUUID());
  return response;
}

export const config = {
  // hanya path ini yang melewati middleware — hemat runtime Edge
  matcher: ['/dashboard/:path*', '/settings/:path*', '/admin']
};`,
      explain: [
        'Cookie dibaca lewat <code>request.cookies.get()</code>; pemeriksaan di sini artinya halaman terproteksi tidak pernah dirender sama sekali ketika pengguna belum login.',
        '<code>redirect</code> mengganti URL di browser, sedangkan <code>rewrite</code> menampilkan halaman lain dengan URL tetap — dua kebutuhan berbeda yang sering tertukar.',
        '<code>config.matcher</code> membatasi path yang diproses middleware; tanpa matcher, gambar, font, dan seluruh request statis ikut melewati lapisan ini tanpa guna.',
        'Catatan versi: di Next.js 16 pendekatan middleware bergeser ke <code>proxy.ts</code>. Periksa dokumentasi versi yang kamu pakai sebelum menyalin nama file dari tutorial lama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Upload file lewat FormData</h3><p>Upload di Next.js tidak butuh library khusus. Browser mengirim <code>multipart/form-data</code>, Route Handler membacanya dengan <code>request.formData()</code>, lalu field bernama <code>file</code> tiba sebagai objek <code>File</code> yang sudah bisa dibaca. Tugas kamu adalah memasang tiga gerbang validasi sebelum satu byte pun ditulis ke disk.</p><table><thead><tr><th>Gerbang</th><th>Aturan</th><th>Status saat gagal</th></tr></thead><tbody><tr><td>Kehadiran</td><td>Field <code>file</code> ada dan bertipe <code>File</code></td><td>400 <code>FILE_MISSING</code></td></tr><tr><td>Ukuran</td><td>Tidak melebihi batas, misalnya 2 MB</td><td>413 <code>FILE_TOO_LARGE</code></td></tr><tr><td>Jenis</td><td>MIME ada di daftar putih (JPEG, PNG, WebP)</td><td>415 <code>UNSUPPORTED_TYPE</code></td></tr></tbody></table><p>Setelah lolos, file baru butuh tempat menyimpan:</p><table><thead><tr><th>Pilihan storage</th><th>Cocok untuk</th><th>Catatan</th></tr></thead><tbody><tr><td><code>public/uploads</code> lokal</td><td>Development dan prototipe</td><td>Murah, tapi hilang saat redeploy dan tidak jalan di serverless</td></tr><tr><td>S3 / R2 / Azure Blob</td><td>Produksi dengan skala</td><td>Tahan lama, mendukung signed URL dan CDN</td></tr><tr><td>Vercel Blob / Supabase Storage</td><td>Produksi ringkas</td><td>Integrasi cepat di ekosistem Next.js</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Route Handler penerima upload: validasi lalu simpan',
      lang: 'typescript',
      output: false,
      code: `// app/api/uploads/route.ts — menerima multipart/form-data
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

const MAX_SIZE = 2 * 1024 * 1024;                 // 2 MB
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const file = form.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'FILE_MISSING' }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: 'FILE_TOO_LARGE', max: MAX_SIZE },
      { status: 413 }
    );
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: 'UNSUPPORTED_TYPE', allow: ALLOWED },
      { status: 415 }
    );
  }

  const ext = file.name.split('.').pop() ?? 'bin';
  const saved = randomUUID() + '.' + ext;         // nama aman, bukan nama pengguna
  const dir = path.join(process.cwd(), 'public', 'uploads');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, saved), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ url: '/uploads/' + saved }, { status: 201 });
}`,
      explain: [
        '<code>request.formData()</code> mengembalikan campuran string dan File; karena itu pengecekan <code>instanceof File</code> menjadi langkah wajib pertama.',
        'Tiga validasi berjalan berurutan — keberadaan (400), ukuran (413), dan MIME (415) — semuanya sebelum file disentuh storage, sehingga disk tidak pernah terisi sampah.',
        'Nama file diganti <code>randomUUID</code> agar nama dari pengguna tidak menimpa file lain sekaligus tidak membocorkan informasi tentang identitasnya.',
        'Untuk produksi, simpan ke S3/R2 dengan signed URL; folder public hanya cocok untuk skala kecil dan tidak bisa ditulis dari lingkungan serverless.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Struktur backend berlapis: satu file, satu alasan</h3><p>Saat proyek tumbuh, file yang berisi &quot;sedikit routing, sedikit validasi, sedikit query, sedikit logika&quot; menjadi tempat favorit bug bersembunyi. Pola berlapis memaksa pemisahan: <code>schemas/</code> menentukan bentuk data yang benar, <code>services/</code> memegang aturan bisnis, <code>repositories/</code> menjadi satu-satunya tempat menulis query, dan <code>lib/</code> menyimpan utilitas bersama. Kombinasi service dan repository inilah yang dikenal sebagai <b>service &amp; repository pattern</b>.</p><table><thead><tr><th>Lapisan</th><th>Tanggung jawab</th><th>Contoh</th></tr></thead><tbody><tr><td><code>app/</code> (page, route, action)</td><td>HTTP dan rendering saja</td><td>Memanggil service, lalu merender hasilnya</td></tr><tr><td><code>schemas/</code></td><td>Validasi input dengan Zod</td><td><code>createProductSchema</code></td></tr><tr><td><code>services/</code></td><td>Logika bisnis dan transaction</td><td><code>checkoutService.checkout()</code></td></tr><tr><td><code>repositories/</code></td><td>Satu-satunya penulis query database</td><td><code>productRepository.findMany()</code></td></tr><tr><td><code>lib/</code></td><td>Utilitas murni dipakai bersama</td><td>Prisma client, logger, <code>AppError</code></td></tr></tbody></table><p>Untuk error, terapkan satu pintu keluar: service melempar <code>AppError</code> yang membawa <code>statusCode</code>, Route Handler atau Server Action menangkapnya lalu membalas JSON yang aman, dan <code>error.tsx</code> menangkap sisanya agar pengguna tidak pernah melihat stack trace.</p>'
    },
    {
      type: 'example',
      title: 'Struktur folder backend berlapis di proyek Next.js',
      lang: 'text',
      output: false,
      code: `src/
├── app/                 <- lapisan routing Next.js: page, layout, route, action
│   ├── (auth)/login/page.tsx
│   ├── dashboard/page.tsx
│   ├── api/uploads/route.ts
│   └── actions/product.ts
├── components/          <- komponen presentasi (Server & Client Component)
├── schemas/             <- Zod: kontrak validasi dipakai action dan route
├── repositories/         <- satu-satunya tempat menulis query database
├── services/            <- logika bisnis: memanggil repository, bukan HTTP
├── lib/                 <- prisma client, logger, AppError, helper murni
└── config/              <- konstanta dan pembacaan environment variables`,
      explain: [
        'Aturan mainnya sederhana: <code>app/</code> hanya tahu soal HTTP dan rendering; begitu ada keputusan bisnis, ia memanggil <code>services</code> dan berhenti di situ.',
        '<code>repositories</code> adalah satu-satunya lapisan yang boleh menyentuh ORM — saat kamu mengganti Prisma ke Drizzle, yang berubah hanya satu lapisan, bukan puluhan komponen.',
        'Skema validasi dipakai bersama oleh Server Action dan Route Handler sehingga aturan data tidak pernah diduplikasi di dua tempat.',
        'Folder <code>config/</code> menghapus kebiasaan buruk membaca <code>process.env</code> tersebar di seluruh file — satu tempat untuk seluruh environment variable.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 400" width="760" role="img" aria-label="Alur request Next.js: client mengirim request lalu middleware dengan matcher dan cek cookie memutuskan lanjut redirect atau rewrite, request diteruskan ke route lalu turun ke service repository dan database, sementara upload file lewat FormData divalidasi sebelum masuk storage">
        <text x="380" y="30" class="u-title" text-anchor="middle">Request melewati middleware, lalu turun ke lapisan backend</text>
        <rect x="30" y="70" width="150" height="100" rx="8" class="u-hd"/>
        <text x="105" y="100" class="u-title" text-anchor="middle">Client</text>
        <text x="105" y="130" class="u-lbl" text-anchor="middle">GET /dashboard</text>
        <text x="105" y="154" class="u-lbl" text-anchor="middle">POST /api/uploads</text>
        <line x1="186" y1="120" x2="240" y2="120" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="246" y="44" width="240" height="200" rx="10" class="u-box"/>
        <text x="366" y="72" class="u-title" text-anchor="middle">middleware.ts / proxy.ts</text>
        <rect x="262" y="88" width="208" height="40" rx="6" class="u-hd"/>
        <text x="366" y="113" class="u-lbl" text-anchor="middle">1. config.matcher cocok?</text>
        <rect x="262" y="138" width="208" height="40" rx="6" class="u-hd"/>
        <text x="366" y="163" class="u-lbl" text-anchor="middle">2. baca cookie session</text>
        <rect x="262" y="188" width="208" height="40" rx="6" class="u-hl"/>
        <text x="366" y="213" class="u-lbl" text-anchor="middle">3. next · redirect · rewrite</text>
        <line x1="492" y1="110" x2="536" y2="110" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="542" y="64" width="190" height="76" rx="8" class="u-hd"/>
        <text x="637" y="94" class="u-title" text-anchor="middle">Route / Page</text>
        <text x="637" y="122" class="u-lbl" text-anchor="middle">route.ts · page.tsx</text>
        <line x1="244" y1="234" x2="190" y2="164" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="214" y="252" class="u-lbl" text-anchor="middle">307 → /login</text>
        <line x1="637" y1="144" x2="637" y2="166" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="542" y="170" width="190" height="60" rx="8" class="u-box"/>
        <text x="637" y="196" class="u-title" text-anchor="middle">Service</text>
        <text x="637" y="218" class="u-lbl" text-anchor="middle">logika bisnis · transaksi</text>
        <line x1="637" y1="234" x2="637" y2="246" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="542" y="250" width="190" height="60" rx="8" class="u-box"/>
        <text x="637" y="276" class="u-title" text-anchor="middle">Repository</text>
        <text x="637" y="298" class="u-lbl" text-anchor="middle">query ORM</text>
        <line x1="637" y1="314" x2="637" y2="326" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="542" y="330" width="190" height="60" rx="8" class="u-hl"/>
        <text x="637" y="356" class="u-title" text-anchor="middle">PostgreSQL / MariaDB</text>
        <text x="637" y="378" class="u-lbl" text-anchor="middle">connection pool</text>
        <line x1="105" y1="174" x2="105" y2="266" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="270" width="190" height="70" rx="8" class="u-box"/>
        <text x="125" y="298" class="u-title" text-anchor="middle">Upload FormData</text>
        <text x="125" y="324" class="u-lbl" text-anchor="middle">400 · 413 · 415</text>
        <text x="125" y="366" class="u-lbl" text-anchor="middle">storage lokal / S3</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 14.1</b> — Middleware memutus nasib request sebelum sampai ke route; di dalam aplikasi, request turun dari route ke service, repository, lalu database.</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi: rantai middleware menentukan nasib request',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  .lbl { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .04em; min-width: 78px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; font-family: monospace; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  label.ck { font-size: 12px; color: #334155; display: flex; gap: 5px; align-items: center; }
  .send { padding: 8px 16px; border: 0; border-radius: 6px; background: #16a34a; color: #fff; font-weight: 700; cursor: pointer; }
  .grid { display: flex; gap: 10px; }
  .pane { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 160px; }
  .pane h4 { margin: 0 0 6px; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: .05em; }
  pre { margin: 0; font-family: monospace; font-size: 12px; white-space: pre-wrap; line-height: 1.5; }
  .step { display: flex; gap: 8px; align-items: flex-start; padding: 7px 9px; border: 1px solid #e2e8f0; border-radius: 6px; background: #fff; margin-bottom: 6px; font-size: 12px; }
  .step .num { flex: 0 0 18px; height: 18px; border-radius: 50%; background: #cbd5e1; color: #fff; font-size: 11px; font-weight: 700; text-align: center; line-height: 18px; }
  .step.ok .num { background: #16a34a; }
  .step.stop .num { background: #ef4444; }
  .step.skip { opacity: .55; }
  .step b { color: #0f172a; }
  .st { display: inline-block; padding: 2px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700; color: #fff; background: #16a34a; margin-bottom: 6px; }
  .st.bad { background: #ef4444; }
  .st.warn { background: #f59e0b; }
  .log { margin-top: 8px; font-size: 12px; background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px 10px; font-family: monospace; min-height: 30px; }
  .log b { color: #4ade80; }
</style>
</head>
<body>
<h3>Simulasi rantai middleware sebelum route</h3>
<div class="row"><span class="lbl">Path request</span><span id="paths"></span></div>
<div class="row"><span class="lbl">Cookie session</span>
  <label class="ck"><input type="checkbox" id="cookie"> kirim cookie session</label>
  <button class="send" id="send">Kirim request</button>
</div>
<div class="grid">
  <div class="pane"><h4>Rantai middleware</h4><div id="chain">Pilih path lalu tekan Kirim request.</div></div>
  <div class="pane"><h4>Respons akhir</h4><div id="status"></div><pre id="res">-</pre></div>
</div>
<div class="log" id="log">Belum ada request tercatat.</div>
<script>
  var PATHS = ['/dashboard', '/settings', '/admin', '/produk', '/api/uploads'];
  var state = { path: '/dashboard' };
  var history = [];

  function renderChips() {
    var box = document.getElementById('paths');
    box.innerHTML = '';
    PATHS.forEach(function (p) {
      var b = document.createElement('button');
      b.className = 'chip' + (state.path === p ? ' on' : '');
      b.textContent = p;
      b.onclick = function () { state.path = p; renderChips(); };
      box.appendChild(b);
    });
  }

  function stepHtml(n, cls, title, note) {
    return '<div class="step ' + cls + '"><span class="num">' + n + '</span>' +
           '<span><b>' + title + '</b><br>' + note + '</span></div>';
  }

  function run() {
    var p = state.path;
    var hasCookie = document.getElementById('cookie').checked;
    var matched = p === '/admin' || p.indexOf('/dashboard') === 0 || p.indexOf('/settings') === 0;
    var needAuth = p.indexOf('/dashboard') === 0 || p.indexOf('/settings') === 0;
    var steps = [];
    var status = 200, reason = 'OK', head = '', body = '';

    if (!matched) {
      steps.push(stepHtml(1, 'skip', 'config.matcher tidak cocok', 'middleware tidak dijalankan sama sekali'));
      steps.push(stepHtml(2, 'ok', 'Route langsung diproses', 'page.tsx atau route.ts menerima request utuh'));
      status = 200;
      body = (p === '/api/uploads')
        ? 'POST /api/uploads: route handler membaca FormData lalu memvalidasi file'
        : 'GET ' + p + ': page.tsx dirender tanpa melalui middleware';
    } else {
      steps.push(stepHtml(1, 'ok', 'config.matcher cocok', 'path masuk daftar matcher, middleware dijalankan'));
      if (needAuth && !hasCookie) {
        steps.push(stepHtml(2, 'stop', 'Cookie session tidak ada', 'auth check gagal, middleware mengirim redirect'));
        steps.push(stepHtml(3, 'skip', 'Route tidak pernah dijalankan', 'request berhenti di lapisan middleware'));
        status = 307;
        reason = 'Temporary Redirect';
        head = 'Location: /login?from=' + p;
        body = '{ "error": "UNAUTHORIZED" }';
      } else {
        steps.push(stepHtml(2, 'ok', needAuth ? 'Cookie session valid' : 'Rute publik',
          needAuth ? 'auth check lolos, request diteruskan' : 'path ini tidak butuh auth'));
        if (p === '/admin') {
          steps.push(stepHtml(3, 'ok', 'NextResponse.rewrite', 'URL tetap /admin, isi diambil dari /panel'));
          body = 'panel.tsx dirender, tetapi URL browser tetap /admin';
        } else {
          steps.push(stepHtml(3, 'ok', 'NextResponse.next()', 'header x-request-id disisipkan untuk route handler'));
          body = 'page.tsx dirender dengan header x-request-id: req-8f3a';
        }
      }
    }

    document.getElementById('chain').innerHTML = steps.join('');
    var cls = status >= 400 ? 'st bad' : (status >= 300 ? 'st warn' : 'st');
    document.getElementById('status').innerHTML = '<span class="' + cls + '">' + status + ' ' + reason + '</span>';
    document.getElementById('res').textContent = (head ? head + String.fromCharCode(10) : '') + body;

    history.unshift('GET ' + p + '  ->  ' + status + ' ' + reason);
    if (history.length > 5) history.pop();
    document.getElementById('log').innerHTML = history.map(function (h) {
      return '<b>' + h + '</b>';
    }).join('<br>');
  }

  document.getElementById('send').onclick = run;
  renderChips();
</script>
</body>
</html>`,
      hint: 'Nyalakan cookie session lalu kirim /dashboard: langkah auth berubah menjadi hijau dan respons berubah dari 307 ke 200. Coba /admin untuk melihat rewrite, serta /produk untuk melihat matcher yang melewatkan request begitu saja.'
    },
    {
      type: 'tip',
      title: 'Strategi menjaga backend tetap rapi sejak awal',
      text: '<ol><li><b>Middleware tetap tipis</b> — hanya pekerjaan lintas-rute seperti auth check, request id, dan header keamanan. Runtime middleware terbatas (Edge), jadi tidak ada driver database yang bisa kamu pakai di sana.</li><li><b>Validasi sekali, pakai dua kali</b> — satu skema Zod di <code>schemas/</code> dipakai bersama oleh Server Action dan Route Handler sehingga aturan data tidak pernah ganda.</li><li><b>Tulis repository untuk resource inti dulu</b> — products, orders, users. Pola yang teruji di satu resource langsung terbawa ke resource berikutnya.</li><li><b>Pusatkan error lewat <code>AppError</code></b> dengan <code>statusCode</code>, lalu biarkan <code>error.tsx</code> menjadi jaring pengaman terakhir untuk UI.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan middleware dan upload yang paling sering jatuh',
      text: '<ul><li><b>Menaruh logika berat atau query database di middleware</b> — lapisan ini berjalan di runtime Edge tanpa driver Node penuh; pindahkan ke route handler atau service.</li><li><b>Lupa <code>matcher</code></b> sehingga seluruh request (gambar, font, API pihak ketiga) melewati middleware dan memperlambat setiap kunjungan.</li><li><b>Menyimpan file dengan nama asli pengguna</b> — selain mudah tertimpa, nama berisi titik-titik dapat membuka jalan path traversal.</li><li><b>Tidak membatas ukuran upload</b> — request ratusan megabyte diterima apa adanya sampai memori server habis dan proses mati tanpa pesan jelas.</li><li><b>Memanggil repository dari Client Component</b> — kredensial dan query database akan ikut ter-bundle ke browser. Simpan akses data di lapisan server.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Middleware', 'Fungsi yang dijalankan server sebelum request mencapai route; di Next.js 15 ditulis di middleware.ts dan mulai Next.js 16 dikenal juga sebagai proxy.ts.'],
        ['Matcher', 'Konfigurasi <code>config.matcher</code> yang membatasi path mana saja yang diproses middleware agar request statis tidak ikut lewat.'],
        ['Redirect', 'Tindakan memindahkan browser ke URL lain dengan status 307 atau 308; URL di address bar ikut berubah.'],
        ['Rewrite', 'Menyajikan halaman lain kepada pengguna tanpa mengubah URL di browser — berguna untuk menyembunyikan path internal.'],
        ['FormData', 'Format pengiriman data berisi teks dan file (multipart/form-data) yang dibaca di server dengan <code>request.formData()</code>.'],
        ['MIME type', 'Penanda jenis konten seperti image/png; dipakai untuk memastikan file yang diunggah benar-benar gambar dan bukan skrip berbahaya.'],
        ['Service pattern', 'Lapisan yang memegang logika bisnis dan memanggil repository, sehingga aturan bisnis tidak bercampur dengan HTTP.'],
        ['Repository pattern', 'Lapisan yang menjadi satu-satunya tempat menulis query database, sehingga mengganti ORM cukup menyentuh satu folder.'],
        ['Separation of concerns', 'Prinsip memisahkan tanggung jawab ke dalam modul berbeda agar satu perubahan hanya memengaruhi satu tempat.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>middleware.ts</code> yang melindungi <code>/dashboard</code> dan <code>/settings</code> dengan cookie, lalu tambahkan <code>config.matcher</code> agar gambar dan font tidak ikut diproses.</li><li>Tambahkan endpoint <code>POST /api/uploads</code> yang menolak file tanpa field (400), file di atas 1 MB (413), dan tipe selain JPEG/PNG (415); uji ketiganya lewat Thunder Client atau <code>curl -F</code>.</li><li>Susun folder <code>schemas/</code>, <code>services/</code>, <code>repositories/</code>, dan <code>lib/</code> pada proyekmu, lalu pindahkan satu fitur (misalnya pembuatan produk) ke struktur baru itu tanpa mengubah perilakunya.</li><li><b>Checkpoint:</b> kamu bisa menulis middleware dengan matcher, cookie, redirect, dan rewrite; memvalidasi upload berdasarkan ukuran serta MIME; serta menjelaskan peran tiap lapisan pada struktur folder backend berlapis.</li></ol>'
    }
  ],
  recap: [
    '<b>Middleware/proxy berjalan sebelum route</b> — cocokkan path dengan <code>config.matcher</code>, baca cookie, lalu pilih <code>next</code>, <code>redirect</code>, atau <code>rewrite</code>; namanya berkembang antarversi (middleware.ts vs proxy.ts).',
    'Upload file memakai <b>FormData di Route Handler</b>: tolak file yang tidak ada (400), melebihi batas (413), atau di luar daftar MIME (415) sebelum menyentuh storage.',
    'Struktur backend berlapis <b>schemas → services → repositories → lib</b> membuat logika bisnis teruji tanpa harus membuka HTTP, dan mengganti ORM cukup menyentuh satu folder.',
    '<b>Penanganan error terpusat</b> memisahkan error teknis untuk log dari pesan aman untuk pengguna, dengan <code>AppError</code> di service dan <code>error.tsx</code> sebagai jaring pengaman UI.'
  ]
});
