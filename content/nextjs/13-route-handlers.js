/* ============================================================
   Pelajaran Next.js — 13: Route Handlers & REST API
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'route-handlers',
  title: 'Route Handlers & REST API',
  chapter: 'Backend',
  duration: '15 menit',
  intro: [
    'Bayangkan aplikasimu sebagai restoran. Halaman Next.js adalah ruang tamunya — indah, ramah, dan menyambut tamu. Route Handlers adalah dapurnya: tempat pesanan diterima, divalidasi, dimasak, lalu dikirim balik dalam piring yang rapi. Tamu tidak perlu tahu isi dapur, yang mereka lihat hanya menu (endpoint), pesanan (request), dan hidangan (response). <b>Route Handlers adalah dapur di proyek Next.js kamu</b>.',
    'Secara teknis caranya sederhana sekali: buat file bernama <code>route.ts</code> di dalam folder mana pun di bawah <code>app/</code>, lalu ekspor fungsi bernama sesuai HTTP method — <code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>. Begitu file tersimpan, URL-nya langsung hidup. Tidak ada router eksternal, tidak ada server terpisah, tidak ada konfigurasi CORS antarproyek.',
    'Di pelajaran ini kamu akan menulis handler yang membaca query parameters, path parameters (di-<code>await</code> di Next.js 15+), cookies, dan body; membalas dengan status code, headers, dan JSON yang benar; lalu merancang REST API sungguhan: resource routing, pagination, filtering, sorting, pencarian, respons error standar, dan versioning.'
  ],
  objectives: [
    'Membuat file <code>route.ts</code> dan mengekspor fungsi <code>GET</code>, <code>POST</code>, <code>PATCH</code>, serta <code>DELETE</code> sesuai lokasi filenya',
    'Membaca bagian request (<code>searchParams</code>, <code>params</code> yang di-<code>await</code>, cookies, body JSON) lalu membalas dengan <code>NextResponse.json</code>, status code, dan headers',
    'Merancang REST API yang konsisten: resource routing, pagination/filtering/sorting/pencarian, respons error standar, dan versioning',
    'Menentukan kapan sebuah kebutuhan sebaiknya dilayani Route Handler dan kapan bukan'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Anatomi satu Route Handler</h3><p>Satu file <code>route.ts</code> mewakili satu URL. Isinya adalah kumpulan fungsi <code>export</code> bernama method HTTP — Next.js yang menentukan fungsi mana yang dipanggil berdasarkan method pada request. Aturan ini berlaku sama untuk folder biasa maupun folder dinamis seperti <code>[id]</code>.</p><table><thead><tr><th>Method</th><th>Fungsi ekspor</th><th>Dipakai untuk</th><th>Respons umum</th></tr></thead><tbody><tr><td><code>GET</code></td><td><code>export async function GET</code></td><td>Membaca data (boleh di-cache)</td><td>200 + JSON</td></tr><tr><td><code>POST</code></td><td><code>export async function POST</code></td><td>Membuat resource baru</td><td>201 + <code>Location</code></td></tr><tr><td><code>PUT</code></td><td><code>export async function PUT</code></td><td>Mengganti seluruh resource</td><td>200 + resource baru</td></tr><tr><td><code>PATCH</code></td><td><code>export async function PATCH</code></td><td>Mengubah sebagian field</td><td>200 + resource hasil ubahan</td></tr><tr><td><code>DELETE</code></td><td><code>export async function DELETE</code></td><td>Menghapus resource</td><td>204 tanpa body</td></tr><tr><td><code>OPTIONS</code></td><td><code>export async function OPTIONS</code></td><td>Menjawab preflight CORS</td><td>204 + header <code>Allow</code></td></tr><tr><td><code>HEAD</code></td><td><code>export async function HEAD</code></td><td>Cek resource tanpa body (bawaan untuk <code>GET</code>)</td><td>header saja</td></tr></tbody></table><p>Tiga hal yang selalu kamu pegang di dalam handler: <b>Request masuk</b> berupa <code>NextRequest</code> (versi Next.js dari <code>Request</code> standar, lengkap dengan <code>nextUrl</code> dan <code>cookies</code>), <b>proses</b> berupa validasi dan pemanggilan data, serta <b>Response keluar</b> berupa <code>NextResponse</code> yang paling sering dibuat lewat <code>NextResponse.json()</code>.</p>'
    },
    {
      type: 'example',
      title: 'GET dengan query parameters: pagination, filtering, sorting',
      lang: 'typescript',
      output: false,
      code: `// app/api/products/route.ts — satu file mewakili URL /api/products
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/products?page=2&limit=10&category=laptop
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const page = Math.max(Number(searchParams.get('page') ?? '1'), 1);
  const limit = Math.min(Number(searchParams.get('limit') ?? '10'), 50);
  const category = searchParams.get('category');
  const sort = searchParams.get('sort') === 'price' ? { price: 'asc' } : { createdAt: 'desc' };

  const where = category ? { category } : {};
  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: sort
    }),
    prisma.product.count({ where })
  ]);

  // meta dipisah dari data agar format daftar konsisten di semua endpoint
  return NextResponse.json(
    { data: items, meta: { page, limit, total } },
    { headers: { 'Cache-Control': 'public, max-age=30' } }
  );
}`,
      explain: [
        '<code>request.nextUrl.searchParams</code> adalah cara paling ringkas membaca query string; <code>?? &#39;1&#39;</code> memberi nilai bawaan saat parameter tidak dikirim, lalu <code>Math.max</code> dan <code>Math.min</code> menahan agar parameter dari luar tidak membuat query liar.',
        '<code>Promise.all</code> menjalankan <code>findMany</code> dan <code>count</code> bersamaan — pagination butuh keduanya, dan berurutan hanya menambah waktu tanpa alasan.',
        'Respons dipisah menjadi <code>data</code> dan <code>meta</code>; konsep ini membuat pagination, sorting, dan filtering tetap seragam sehingga frontend cukup menulis satu fungsi baca daftar.',
        'Header <code>Cache-Control</code> diberikan di sini karena <code>GET</code> adalah method idempoten dan aman di-cache; jangan pasang header ini pada <code>POST</code>.'
      ]
    },
    {
      type: 'example',
      title: 'POST: validasi body, 201 Created, dan error 422',
      lang: 'typescript',
      output: false,
      code: `// app/api/products/route.ts — tambahkan POST pada file yang sama
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createProductSchema } from '@/schemas/product';

export async function POST(request: NextRequest) {
  const body = await request.json();          // baca body JSON sekali saja
  const parsed = createProductSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const product = await prisma.product.create({ data: parsed.data });

  // 201 + header Location menunjuk resource yang baru lahir
  return NextResponse.json(product, {
    status: 201,
    headers: { Location: '/api/products/' + product.id }
  });
}`,
      explain: [
        'Dua handler (<code>GET</code> dan <code>POST</code>) hidup berdampingan di satu file karena keduanya mewakili URL yang sama — method yang membedakan, bukan file.',
        '<code>safeParse</code> mengembalikan objek hasil alih-alih melempar error, sehingga kamu bisa memutuskan sendiri status code mana yang pantas: 422 berarti &quot;request-nya benar formatnya, tapi isinya tidak valid&quot;.',
        'Status 201 (bukan 200) pada resource baru adalah janji REST: klien boleh percaya bahwa sesuatu benar-benar tersimpan, dan header <code>Location</code> memberi tahu di mana letaknya.',
        'Jangan pernah menyimpan body mentah ke database — skema validasi (Zod atau sejenisnya) adalah gerbang wajib sebelum data masuk.'
      ]
    },
    {
      type: 'example',
      title: 'Folder dinamis [id]: GET, PATCH, DELETE + cookies',
      lang: 'typescript',
      output: false,
      code: `// app/api/products/[id]/route.ts — Next.js 15+: params adalah Promise
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Ctx) {
  const { id } = await params;                 // wajib await di Next.js 15+
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    return NextResponse.json(
      { error: 'NOT_FOUND', message: 'Produk tidak ditemukan' },
      { status: 404 }
    );
  }
  return NextResponse.json(product);
}

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const session = request.cookies.get('session')?.value;

  if (!session) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const patch = await request.json();
  const updated = await prisma.product.update({ where: { id }, data: patch });
  return NextResponse.json(updated);
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });   // 204 = sukses tanpa body
}`,
      explain: [
        'Pada Next.js 15 dan 16, <code>params</code> adalah Promise sehingga harus di-<code>await</code>; menuliskannya sebagai objek biasa justru memunculkan runtime error yang membingungkan.',
        '<code>request.cookies.get()</code> membaca cookie langsung di server — inilah tempat kamu memverifikasi sesi sebelum menyentuh data, bukan di komponen klien.',
        'Tidak ditemukan dibalas 404, tidak terautentikasi dibalas 401, dan penghapusan sukses dibalas 204 tanpa body sama sekali. Setiap keadaan punya kode yang bisa diprediksi klien.',
        '<code>NextResponse.json()</code> menyiapkan header <code>Content-Type: application/json</code> otomatis; untuk body kosong pakai <code>new NextResponse(null, { status: 204 })</code>.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Merancang REST API yang konsisten</h3><p>Handler yang berfungsi baru tahap pertama. API yang enak dipakai lahir dari <b>resource routing</b>: URL adalah kata benda (resource), method adalah kata kerja (aksi). Satu pola yang kamu terapkan di seluruh endpoint akan menghemat berjam-jam diskusi tim.</p><table><thead><tr><th>Resource</th><th>GET</th><th>POST</th><th>PUT / PATCH</th><th>DELETE</th></tr></thead><tbody><tr><td><code>/api/products</code></td><td>Daftar produk</td><td>Buat produk</td><td>405 (butuh id)</td><td>405 (butuh id)</td></tr><tr><td><code>/api/products/:id</code></td><td>Detail satu produk</td><td>405</td><td>Ganti / ubah produk</td><td>Hapus produk</td></tr><tr><td><code>/api/orders</code></td><td>Daftar pesanan</td><td>Buat pesanan</td><td>405</td><td>405</td></tr></tbody></table><table><thead><tr><th>Kebutuhan</th><th>Parameter</th><th>Contoh</th></tr></thead><tbody><tr><td>Pagination</td><td><code>page</code> + <code>limit</code></td><td><code>?page=2&amp;limit=10</code></td></tr><tr><td>Filtering</td><td>nama field</td><td><code>?category=laptop</code></td></tr><tr><td>Sorting</td><td><code>sort</code> + <code>order</code></td><td><code>?sort=price&amp;order=asc</code></td></tr><tr><td>Pencarian</td><td><code>q</code></td><td><code>?q=gaming</code></td></tr></tbody></table><h3>Respons error standar &amp; versioning</h3><p>Buat satu bentuk error yang dipakai semua endpoint agar klien menulis satu penanganan saja. Gabungkan dengan kode HTTP yang jujur: 400 (request rusak), 401 (belum login), 402/403 (login tapi tidak berhak), 404 (tidak ada), 409 (bentrok), 422 (validasi gagal), 429 (terlalu sering), 500 (salah server). Untuk perubahan format yang tidak kompatibel, pakai versi di URL — <code>/api/v1/products</code> — daripada menebak-nebak perilaku klien lama.</p>'
    },
    {
      type: 'example',
      title: 'Contoh permintaan REST lengkap beserta respons error',
      lang: 'http',
      output: false,
      code: `GET /api/v1/products?page=2&limit=10&category=laptop&sort=price&order=asc&q=gaming
GET /api/v1/products/p-001
POST /api/v1/products      {"name": "Laptop Gaming", "price": 18999000}
PUT /api/v1/products/p-001 {"name": "Laptop Gaming", "price": 17999000}
PATCH /api/v1/products/p-001 {"price": 16999000}
DELETE /api/v1/products/p-001

# respons error selalu berbentuk sama di semua endpoint
HTTP/1.1 422 Unprocessable Entity
Content-Type: application/json

{
  "error": "VALIDATION_ERROR",
  "message": "Data produk tidak valid",
  "details": { "price": ["Harga harus lebih dari 0"] }
}`,
      explain: [
        'Satu baris <code>GET</code> pertama sudah memuat keempat kebutuhan sekaligus: pagination, filtering, sorting, dan pencarian — semuanya lewat query string sehingga tetap bisa di-cache dan dibagikan sebagai tautan.',
        '<code>PUT</code> mengirim field lengkap (penggantian), <code>PATCH</code> hanya field yang berubah; perbedaan ini yang membuat klien tahu apakah field yang tidak dikirim akan dikosongkan atau dipertahankan.',
        'Bentuk error memuat kode stabil (<code>error</code>), pesan manusiawi (<code>message</code>), dan rincian per field (<code>details</code>) — ketiganya membuat klien bisa menampilkan pesan umum sekaligus menandai input bermasalah.',
        'Versi di awal URL memutuskan kontrak lama tetap hidup; saat format berubah, kamu cukup menambah <code>/api/v2</code> tanpa memutus klien yang belum siap.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 360" width="760" role="img" aria-label="Alur Route Handler: request client masuk lalu Next.js mencocokkan URL ke route.ts, nama fungsi ekspor menentukan method yang dipanggil, handler membaca bagian request seperti params searchParams cookies dan body lalu membalas dengan NextResponse berisi status headers dan JSON">
        <text x="380" y="32" class="u-title" text-anchor="middle">Dari URL menuju fungsi handler di route.ts</text>
        <rect x="30" y="64" width="170" height="120" rx="8" class="u-hd"/>
        <text x="115" y="96" class="u-title" text-anchor="middle">Client</text>
        <text x="115" y="124" class="u-lbl" text-anchor="middle">fetch · axios · curl</text>
        <text x="115" y="152" class="u-lbl" text-anchor="middle">GET /api/products</text>
        <line x1="206" y1="124" x2="248" y2="124" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="254" y="46" width="250" height="270" rx="10" class="u-box"/>
        <text x="379" y="76" class="u-title" text-anchor="middle">app/api/products/route.ts</text>
        <rect x="270" y="98" width="218" height="44" rx="6" class="u-hd"/>
        <text x="379" y="126" class="u-lbl" text-anchor="middle">export async function GET</text>
        <rect x="270" y="154" width="218" height="44" rx="6" class="u-hd"/>
        <text x="379" y="182" class="u-lbl" text-anchor="middle">export async function POST</text>
        <rect x="270" y="210" width="218" height="44" rx="6" class="u-hd"/>
        <text x="379" y="238" class="u-lbl" text-anchor="middle">export async function DELETE</text>
        <text x="379" y="288" class="u-lbl" text-anchor="middle">satu method = satu ekspor</text>
        <line x1="510" y1="120" x2="550" y2="110" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="556" y="46" width="176" height="112" rx="8" class="u-hd"/>
        <text x="644" y="76" class="u-title" text-anchor="middle">Baca Request</text>
        <text x="644" y="106" class="u-lbl" text-anchor="middle">params · searchParams</text>
        <text x="644" y="132" class="u-lbl" text-anchor="middle">cookies · body JSON</text>
        <line x1="510" y1="232" x2="550" y2="216" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="556" y="186" width="176" height="112" rx="8" class="u-hl"/>
        <text x="644" y="216" class="u-title" text-anchor="middle">NextResponse</text>
        <text x="644" y="246" class="u-lbl" text-anchor="middle">status · headers</text>
        <text x="644" y="272" class="u-lbl" text-anchor="middle">JSON body</text>
        <text x="380" y="346" class="u-lbl" text-anchor="middle">URL menentukan file, nama fungsi menentukan method — tanpa router manual</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 13.1</b> — Next.js mencocokkan URL ke lokasi route.ts, lalu memanggil fungsi ekspor yang sepadan dengan method request.</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi: REST client menuju Route Handler',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  .lbl { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .04em; min-width: 66px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; font-family: monospace; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  input[type=text] { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 12px; width: 168px; }
  label.ck { font-size: 12px; color: #334155; display: flex; gap: 5px; align-items: center; }
  .send { padding: 8px 16px; border: 0; border-radius: 6px; background: #16a34a; color: #fff; font-weight: 700; cursor: pointer; }
  .grid { display: flex; gap: 10px; margin-top: 6px; }
  .pane { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 170px; }
  .pane h4 { margin: 0 0 6px; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: .05em; }
  pre { margin: 0; font-family: monospace; font-size: 12px; white-space: pre-wrap; line-height: 1.5; }
  .m { color: #2563eb; font-weight: 700; }
  .st { display: inline-block; padding: 2px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700; color: #fff; background: #16a34a; margin-bottom: 6px; }
  .st.bad { background: #ef4444; }
  .st.warn { background: #f59e0b; }
  .k { color: #7c3aed; }
  .log { margin-top: 8px; font-size: 12px; background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px 10px; font-family: monospace; min-height: 32px; white-space: pre-wrap; }
  .log b { color: #4ade80; }
</style>
</head>
<body>
<h3>Simulasi REST client menuju Route Handler</h3>
<div class="row"><span class="lbl">Method</span><span id="methods"></span></div>
<div class="row"><span class="lbl">Endpoint</span><span id="ends"></span></div>
<div class="row"><span class="lbl">Body</span>
  <input type="text" id="name" placeholder="nama produk (kosong = 422)">
  <input type="text" id="price" placeholder="harga, mis. 18999000">
  <label class="ck"><input type="checkbox" id="cookie"> kirim cookie session</label>
  <button class="send" id="send">Kirim request</button>
</div>
<div class="grid">
  <div class="pane">
    <h4>Request ke server</h4>
    <pre id="req">Pilih method lalu tekan Kirim request.</pre>
  </div>
  <div class="pane">
    <h4>Response dari route.ts</h4>
    <div id="status"></div>
    <pre id="res"></pre>
  </div>
</div>
<div class="log" id="log">Belum ada request tercatat.</div>
<script>
  var METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
  var ENDS = ['/api/products', '/api/products/p-001', '/api/products/p-999', '/api/search'];
  var state = { method: 'GET', path: '/api/products' };
  var history = [];

  function chip(label, on, onClick) {
    var b = document.createElement('button');
    b.className = 'chip' + (on ? ' on' : '');
    b.textContent = label;
    b.onclick = onClick;
    return b;
  }

  function render() {
    var m = document.getElementById('methods');
    var e = document.getElementById('ends');
    m.innerHTML = '';
    e.innerHTML = '';
    METHODS.forEach(function (x) {
      m.appendChild(chip(x, state.method === x, function () { state.method = x; render(); }));
    });
    ENDS.forEach(function (x) {
      e.appendChild(chip(x, state.path === x, function () { state.path = x; render(); }));
    });
  }

  function send() {
    var m = state.method, p = state.path;
    var useCookie = document.getElementById('cookie').checked;
    var nameVal = document.getElementById('name').value.trim();
    var priceVal = document.getElementById('price').value.trim();
    var status = 200, reason = 'OK', body = null, location = null;

    if (p === '/api/search') {
      if (m !== 'GET') {
        status = 405; reason = 'Method Not Allowed';
        body = { error: 'METHOD_NOT_ALLOWED', allow: 'GET' };
      } else {
        body = { query: nameVal || 'gaming', total: 2,
                 data: [{ id: 'p-001', name: 'Laptop Gaming' }, { id: 'p-004', name: 'Mouse Gaming' }] };
      }
    } else if (p === '/api/products') {
      if (m === 'GET') {
        body = { data: [{ id: 'p-001', name: 'Laptop Gaming', price: 18999000 },
                        { id: 'p-002', name: 'Keyboard Mekanik', price: 1250000 }],
                 meta: { page: 1, limit: 10, total: 2 } };
      } else if (m === 'POST') {
        if (!nameVal) {
          status = 422; reason = 'Unprocessable Entity';
          body = { error: 'VALIDATION_ERROR', message: 'Data produk tidak valid',
                   details: { name: ['Nama wajib diisi'] } };
        } else {
          status = 201; reason = 'Created';
          location = '/api/products/p-003';
          body = { id: 'p-003', name: nameVal, price: Number(priceVal) || 0 };
        }
      } else {
        status = 405; reason = 'Method Not Allowed';
        body = { error: 'METHOD_NOT_ALLOWED', allow: 'GET, POST' };
      }
    } else if (p === '/api/products/p-001') {
      if (m === 'GET') {
        body = { id: 'p-001', name: 'Laptop Gaming', price: 18999000, category: 'laptop' };
      } else if (m === 'PUT' || m === 'PATCH') {
        if (m === 'PUT' && !nameVal) {
          status = 422; reason = 'Unprocessable Entity';
          body = { error: 'VALIDATION_ERROR', details: { name: ['PUT wajib mengirim seluruh field'] } };
        } else if (!useCookie) {
          status = 401; reason = 'Unauthorized';
          body = { error: 'UNAUTHORIZED', message: 'Cookie session tidak ditemukan' };
        } else if (m === 'PUT') {
          body = { id: 'p-001', name: nameVal, price: Number(priceVal) || 18999000, category: 'laptop' };
        } else {
          body = { id: 'p-001', name: 'Laptop Gaming', price: Number(priceVal) || 18999000, category: 'laptop' };
        }
      } else if (m === 'DELETE') {
        status = 204; reason = 'No Content'; body = null;
      } else {
        status = 405; reason = 'Method Not Allowed';
        body = { error: 'METHOD_NOT_ALLOWED', allow: 'GET, PUT, PATCH, DELETE' };
      }
    } else {
      status = 404; reason = 'Not Found';
      body = { error: 'NOT_FOUND', message: 'Produk tidak ditemukan' };
    }

    var reqLines = [m + ' ' + p + ' HTTP/1.1', 'Host: localhost:3000'];
    if (m === 'POST' || m === 'PUT' || m === 'PATCH') reqLines.push('Content-Type: application/json');
    if (useCookie) reqLines.push('Cookie: session=***');
    document.getElementById('req').innerHTML = reqLines.join('\\n').replace(m + ' ', '<span class="m">' + m + '</span> ');

    var badgeClass = status >= 500 || status >= 400 ? (status >= 500 || status === 401 || status === 403 || status === 404 || status === 405 || status === 422 ? 'bad' : 'warn') : '';
    document.getElementById('status').innerHTML = '<span class="st ' + badgeClass + '">' + status + ' ' + reason + '</span>';
    document.getElementById('res').textContent =
      (body === null ? '(204 No Content — tanpa body)' : JSON.stringify(body, null, 2)) +
      (location ? '\\n\\nHeader: Location: ' + location : '');

    history.unshift(m + ' ' + p + '  \\u2192  ' + status + ' ' + reason);
    if (history.length > 5) history.pop();
    document.getElementById('log').innerHTML = history.map(function (h) {
      return '<b>' + h + '</b>';
    }).join('<br>');
  }

  document.getElementById('send').onclick = send;
  render();
</script>
</body>
</html>`,
      hint: 'Coba POST ke /api/products dengan nama dikosongkan (422), lalu isi nama (201 + Location). Untuk PATCH ke /api/products/p-001 matikan cookie session dan lihat 401, nyalakan lagi untuk 200 — persis perilaku handler yang kamu tulis tadi.'
    },
    {
      type: 'tip',
      title: 'Strategi membangun REST API bertahap',
      text: '<ol><li><b>Selesaikan satu resource dulu</b> — <code>products</code> lengkap dengan GET/POST/GET by id/PATCH/DELETE sebelum menyentuh resource lain. Pola yang teruji di satu resource akan langsung terbawa.</li><li><b>Tulis daftar permintaan dalam berkas <code>http</code></b> sebelum menulis kode; file ini bisa dibuka di REST Client VS Code dan kamu memperoleh umpan balik instan.</li><li><b>Seragamkan bentuk respons</b>: daftar selalu <code>data</code> + <code>meta</code>, error selalu <code>error</code> + <code>message</code>. Buat helper kecil di <code>lib/api.ts</code> agar tidak menyalin pola JSON di puluhan tempat.</li><li><b>Uji dengan curl atau Thunder Client</b> setiap kali menambah method baru — jangan menunggu frontend selesai untuk menemukan bug di backend.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan Route Handler yang sering bikin bingung',
      text: '<ul><li><b>Lupa <code>await params</code></b> pada Next.js 15/16 — <code>params</code> adalah Promise, jadi mengakses <code>params.id</code> langsung menghasilkan <code>[object Promise]</code> atau error, bukan nilai id.</li><li><b>Menaruh <code>route.ts</code> dan <code>page.tsx</code> di folder yang sama</b> — keduanya memperebutkan URL yang sama dan Next.js akan memunculkan konflik. Pisahkan ke <code>app/api/...</code> untuk API.</li><li><b>Membalas 200 untuk keadaan gagal</b> — klien lama yang mengecek <code>response.ok</code> akan mengira sukses dan menampilkan data kosong sebagai &quot;berhasil&quot;.</li><li><b>Membaca <code>request.json()</code> dua kali</code> — body hanya bisa dibaca sekali; panggilan kedua melempar error. Simpan hasilnya di variabel.</li><li><b>Mengabaikan method yang tidak diekspor</b> — misalnya hanya menulis <code>GET</code> lalu klien mengirim <code>DELETE</code>; Next.js menjawab 405 secara otomatis, tapi pesan default-nya tidak ramah.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Route Handler', 'Fungsi ekspor bernama method HTTP di dalam file <code>route.ts</code> yang melayani request untuk URL sesuai lokasi file tersebut.'],
        ['NextRequest', 'Varian <code>Request</code> milik Next.js yang menambahkan <code>nextUrl</code>, <code>cookies</code>, dan <code>ip</code> sehingga kamu tidak perlu parse manual.'],
        ['NextResponse', 'Varian <code>Response</code> milik Next.js dengan pembantu seperti <code>NextResponse.json()</code>, <code>.next()</code>, <code>.rewrite()</code>, dan <code>.redirect()</code>.'],
        ['Resource routing', 'Gaya desain REST di mana URL menyatakan resource (kata benda) dan method HTTP menyatakan aksi (kata kerja) terhadap resource itu.'],
        ['Pagination', 'Teknik memecah daftar menjadi halaman lewat <code>page</code> dan <code>limit</code>, biasanya disertai <code>total</code> pada bagian <code>meta</code>.'],
        ['Status code', 'Tiga angka pada respons yang menyatakan hasil request: 2xx sukses, 4xx salah klien, 5xx salah server.'],
        ['Versioning', 'Penanda versi pada URL (misalnya <code>/api/v1</code>) agar perubahan format tidak merusak klien lama.'],
        ['Idempoten', 'Sifat method yang boleh dijalankan berkali-kali dengan hasil sama (GET, PUT, DELETE) — sifat inilah yang membuatnya aman di-cache.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>app/api/products/route.ts</code> berisi <code>GET</code> (dengan pagination dan filter kategori) serta <code>POST</code> (dengan validasi dan status 201), lalu uji keduanya lewat <code>curl</code> atau REST Client.</li><li>Tambahkan <code>app/api/products/[id]/route.ts</code> berisi <code>GET</code>, <code>PATCH</code> (dibatasi cookie), dan <code>DELETE</code>; pastikan 404, 401, dan 204 masing-masing muncul pada skenario yang tepat.</li><li>Desain endpoint <code>/api/orders</code> di atas kertas: tulis URL, method, status code, dan bentuk respons error untuk setiap keadaan (sukses, validasi gagal, tidak ditemukan, tidak berhak), lalu bandingkan dengan daftar yang kamu punya untuk <code>products</code>.</li><li><b>Checkpoint:</b> kamu bisa membuat Route Handler dari nol, membaca seluruh bagian request (termasuk <code>params</code> yang di-<code>await</code>), membalas dengan status code yang jujur, serta menjelaskan kapan pagination, filtering, sorting, dan versioning dipakai.</li></ol>'
    }
  ],
  recap: [
    '<b>Satu file <code>route.ts</code> = satu URL</b>; fungsi <code>export</code> bernama method (GET, POST, PUT, PATCH, DELETE) yang menentukan perlakuan terhadap request.',
    'Request dibaca lewat <b><code>NextRequest</code></b>: <code>searchParams</code> untuk query, <code>params</code> yang di-<code>await</code> untuk segmen dinamis, <code>cookies</code> untuk sesi, dan <code>request.json()</code> untuk body.',
    'Respons memakai <b><code>NextResponse.json</code></b> dengan status code jujur: 201 untuk resource baru, 204 tanpa body untuk hapus, 401/403/404/422 untuk keadaan gagal.',
    'REST API yang rapi berdiri di atas <b>resource routing, pagination/filter/sort/search, respons error standar, dan versioning</b> — pola seragam lebih berharga daripada handler canggih.'
  ]
});
