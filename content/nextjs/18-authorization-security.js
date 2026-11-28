/* ============================================================
   Pelajaran Next.js — 18: Authorization (RBAC) & Security
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'authorization-security',
  title: 'Authorization (RBAC) & Security',
  chapter: 'Database & Autentikasi',
  duration: '15 menit',
  intro: [
    'Bayangkan kartu akses di kantor: kartu mengidentifikasi kamu (authentication), lalu menentukan tombol lantai mana yang menyala saat kartu dicolokkan ke lift. Staf hanya boleh lantai 1, manajer boleh sampai lantai 5, direktur boleh ke lantai 7. <b>Authorization adalah aturan tombol lift itu</b> — di aplikasi, role USER boleh melihat daftar karyawan, MANAGER boleh mengubahnya, dan ADMIN boleh menghapus serta mengganti role.',
    'Prinsipnya harus diterapkan di server. Route Handler, Server Action, layout, dan middleware sama-sama membaca sesi lalu menanyakan satu pertanyaan: apakah role ini punya izin untuk aksi ini? Jawabannya diterjemahkan ke kode yang jujur — 401 bila belum login, 403 bila sudah login tapi tidak berhak, dan data tidak pernah keluar sebelum kedua pertanyaan itu terjawab.',
    'Di pelajaran ini kamu akan membangun RBAC dengan role ADMIN, MANAGER, dan USER beserta matriks permission, melindungi Route Handler, Server Action, dan rute halaman, lalu memetakan ancaman keamanan web — XSS, CSRF, SQL Injection, rate limiting, validasi input, manajemen secret, secure headers, CORS, sampai keamanan upload — beserta mitigasinya di Next.js.'
  ],
  objectives: [
    'Menerapkan RBAC dengan role ADMIN, MANAGER, dan USER beserta matriks permission sebagai satu sumber kebenaran',
    'Melindungi Route Handler, Server Action, dan rute halaman dengan pengecekan sesi serta role di sisi server',
    'Membedakan respons 401 dan 403 serta menempatkan cek otorisasi pada lapisan yang tepat',
    'Mengenali ancaman XSS, CSRF, dan SQL Injection beserta mitigasinya: validasi input, rate limiting, secure headers, CORS, dan manajemen secret'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>RBAC: satu matriks yang menjawab semua pertanyaan izin</h3><p><b>RBAC (Role-Based Access Control)</b> menempatkan izin pada role, bukan pada individu. Kamu tidak pernah menulis &quot;bolehkah Budi menghapus karyawan?&quot; melainkan &quot;bolehkah role MANAGER melakukan aksi employee:delete?&quot; — pertanyaan kedua jauh lebih stabil saat orang baru masuk atau pindah tim.</p><table><thead><tr><th>Aksi</th><th>USER</th><th>MANAGER</th><th>ADMIN</th></tr></thead><tbody><tr><td><code>employee:read</code> — lihat daftar karyawan</td><td>Boleh</td><td>Boleh</td><td>Boleh</td></tr><tr><td><code>employee:create</code> — tambah karyawan</td><td>Tidak</td><td>Boleh</td><td>Boleh</td></tr><tr><td><code>employee:update</code> — ubah data</td><td>Tidak</td><td>Boleh</td><td>Boleh</td></tr><tr><td><code>employee:delete</code> — hapus karyawan</td><td>Tidak</td><td>Tidak</td><td>Boleh</td></tr><tr><td><code>report:read</code> — laporan penjualan</td><td>Tidak</td><td>Boleh</td><td>Boleh</td></tr><tr><td><code>user:promote</code> — naikkan role user</td><td>Tidak</td><td>Tidak</td><td>Boleh</td></tr></tbody></table><p>Pendekatan <b>permission-based</b> (bukan role-based mentah) memberi fleksibilitas: role hanyalah kumpulan permission, sehingga menambah role baru = memilih permission dari daftar yang sudah ada. Simpan matriks ini di <b>satu file</b> — duplikasi di lima tempat adalah cara paling cepat membuat satu lubang keamanan baru.</p>'
    },
    {
      type: 'example',
      title: 'Matriks izin sebagai satu sumber kebenaran',
      lang: 'typescript',
      output: false,
      code: `// lib/authz.ts — seluruh izin aplikasi terkumpul di satu file
export type Role = 'USER' | 'MANAGER' | 'ADMIN';

export type Action =
  | 'employee:read'
  | 'employee:create'
  | 'employee:update'
  | 'employee:delete'
  | 'report:read'
  | 'user:promote';

const MATRIX: Record<Role, Action[]> = {
  USER:    ['employee:read'],
  MANAGER: ['employee:read', 'employee:create', 'employee:update', 'report:read'],
  ADMIN:   ['employee:read', 'employee:create', 'employee:update', 'employee:delete', 'report:read', 'user:promote']
};

export function can(role: Role, action: Action) {
  return MATRIX[role].includes(action);
}

export function canAny(role: Role, actions: Action[]) {
  return actions.some((action) => can(role, action));
}`,
      explain: [
        'Satu objek <code>MATRIX</code> menjadi satu-satunya tempat izin ditentukan — mengubah kebijakan cukup menyentuh satu berkas, tidak perlu berburu <code>if (role === ...)</code> yang tersebar.',
        'Penamaan <code>resource:aksi</code> membuat izin mudah diaudit: membaca daftar, kamu langsung tahu kapan &quot;role boleh apa&quot; tanpa menebak-nebak nama fungsi.',
        'Fungsi <code>can</code> dan <code>canAny</code> dipanggil di <b>server</b> (Server Action, Route Handler, layout) — bukan sekadar untuk menyembunyikan tombol di UI.',
        'Tipe <code>Action</code> sebagai union membuat TypeScript menolak salah ketik nama izin sejak di editor, bukan saat runtime di produksi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Empat lapis pertahanan: di mana cek diletakkan</h3><p>Pengecekan boleh berlapis, tapi setiap lapis punya tugas berbeda. Menyebarkan cek izin tanpa pembagian tugas justru membuat kamu bingung sendiri saat ada bug. Aturan praktisnya: <b>lapisan luar untuk UX, lapisan dalam untuk keamanan</b>.</p><table><thead><tr><th>Lapisan</th><th>Tugas utama</th><th>Contoh perilaku</th></tr></thead><tbody><tr><td><b>Middleware / proxy</b></td><td>Cek kasar di awal request</td><td>Tanpa cookie → redirect <code>/login</code>; cocokkan dengan <code>matcher</code> agar halaman publik tidak ikut diperiksa. Catatan: nama filenya berkembang antarversi — <code>middleware.ts</code> atau pendekatan <code>proxy.ts</code>; periksa dokumentasi versi yang kamu pakai.</td></tr><tr><td><b><code>layout.tsx</code></b></td><td>Guard UX untuk satu grup rute</td><td>Sudah login tapi role kurang → tampilkan halaman &quot;akses ditolak&quot;; menurun otomatis ke semua segmen anak.</td></tr><tr><td><b>Server Component</b></td><td>Menyiapkan data yang aman dirender</td><td>Membaca sesi lalu mengambil data yang memang berhak dilihat pengguna ini.</td></tr><tr><td><b>Server Action &amp; Route Handler</b></td><td>Penjaga tegas pada data</td><td>Belum login → 401; login tapi tidak berhak → 403; inilah lapisan yang benar-benar melindungi data.</td></tr></tbody></table><p>Bedakan statusnya dengan disiplin: <b>401 Unauthorized</b> berarti &quot;saya tidak tahu kamu siapa&quot; (arahkan login), <b>403 Forbidden</b> berarti &quot;saya tahu kamu siapa, tapi kamu tidak boleh&quot; (jangan arahkan login — pengguna sudah masuk!). Menukar keduanya membuat pengguna muter-muter di halaman login tanpa pernah menemukan masalah sebenarnya.</p>'
    },
    {
      type: 'example',
      title: 'Melindungi Route Handler: 401 lalu 403 sebelum query',
      lang: 'typescript',
      output: false,
      code: `// app/api/employees/route.ts — otorisasi sebelum menyentuh data
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { can } from '@/lib/authz';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  if (!can(session.role, 'employee:read')) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }
  return NextResponse.json(await prisma.employee.findMany());
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  if (!can(session.role, 'employee:delete')) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }

  const { id } = await params;                 // Next.js 15+: params adalah Promise
  await prisma.employee.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}`,
      explain: [
        'Urutannya penting: cek identitas dulu (401), baru izin (403) — database tidak pernah disentuh sebelum kedua pertanyaan terjawab, sehingga tidak ada data yang bocor lewat error.',
        'Kedua handler memakai <code>getSession()</code> dan <code>can()</code> yang sama; perbedaannya hanya aksi yang diminta, dan di sanalah letak matriks satu sumber kebenaran terasa manfaatnya.',
        '<code>params</code> harus di-<code>await</code> di Next.js 15/16; mengaksesnya langsung menghasilkan Promise, bukan nilai id.',
        'Respons 401/403 memakai JSON standar agar klien bisa membedakan &quot;silakan login&quot; dan &quot;akses ditolak&quot; hanya dari kode status.'
      ]
    },
    {
      type: 'example',
      title: 'Melindungi Server Action dan rute halaman lewat layout',
      lang: 'tsx',
      output: false,
      code: `// app/(dashboard)/actions.ts — cek ada di dalam aksi, bukan di UI
'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/session';
import { can } from '@/lib/authz';
import { prisma } from '@/lib/prisma';

export async function deleteEmployee(id: string) {
  const session = await getSession();
  if (!session) throw new Error('UNAUTHORIZED');              // setara 401
  if (!can(session.role, 'employee:delete')) {
    throw new Error('FORBIDDEN');                             // setara 403
  }
  await prisma.employee.delete({ where: { id } });
  revalidatePath('/employees');
}

// app/(dashboard)/layout.tsx — penjaga UX untuk seluruh halaman di grup itu
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login');
  return <div className="dashboard">{children}</div>;
}`,
      explain: [
        'Server Action yang diekspor adalah endpoint publik: siapa pun bisa memanggilnya langsung dari jaringan tanpa melewati halamanmu. Karena itu cek izin wajib ada <i>di dalam</i> aksinya.',
        '<code>layout.tsx</code> hanya menangani kasus &quot;belum login&quot; demi kelancaran UX; keputusan per-aksi tetap di Server Action dan Route Handler.',
        'Kombinasi keduanya memberi pengalaman yang benar: pengguna dialihkan dengan halus, sementara data tetap terkunci meski permintaan datang dari luar UI.',
        '<code>revalidatePath</code> dijalankan setelah penghapusan berhasil — otorisasi dan mutasi berada di satu fungsi sehingga tidak ada aksi &quot;setengah jalan&quot;.'
      ]
    },
    {
      type: 'example',
      title: 'Secure headers dan CORS: pertahanan di lapisan respons',
      lang: 'typescript',
      output: false,
      code: `// next.config.ts — secure headers untuk seluruh respons
import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'"
  }
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: 'https://api.lama.example.com/:path*' }];
  }
};

export default nextConfig;`,
      explain: [
        '<b>Content-Security-Policy</b> adalah mitigasi XSS terkuat: hanya skrip dari origin sendiri yang boleh berjalan, sehingga skrip yang menyelip dari konten pengguna otomatis mati.',
        '<code>nosniff</code> menghentikan browser menebak jenis file (mencegah upload gambar dibaca sebagai skrip), <code>X-Frame-Options: DENY</code> menutup clickjacking, dan <code>Permissions-Policy</code> mematikan akses kamera/mikrofon yang tidak diminta.',
        'Untuk CORS, sebisa mungkin jangan membuka endpoint: pakai <code>rewrites</code> sebagai proxy agar request datang dari server-mu sendiri — perbedaan origin tidak pernah muncul.',
        'Bila tetap butuh CORS, daftarkan origin satu per satu (bukan wildcard) dan selalu sertakan <code>credentials</code> hanya untuk origin yang tepercaya; uji CSP di staging karena ketatnya bisa mematikan skrip pihak ketiga yang sah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Peta ancaman: satu baris satu mitigasi</h3><p>Keamanan terasa abstrak sampai kamu melihatnya sebagai daftar ancaman yang konkret. Setiap baris di bawah ini punya tempat pelaksanaan yang jelas di aplikasi Next.js-mu — dan pelajaran sebelumnya (validasi dengan Zod, Server Action, middleware) sudah menyediakan sebagian besar alatnya.</p><table><thead><tr><th>Ancaman</th><th>Cara kerja</th><th>Mitigasi di Next.js</th></tr></thead><tbody><tr><td><b>XSS</b></td><td>Skrip penyerang menyelip lewat input yang dirender</td><td>Escape bawaan React, CSP di <code>next.config.ts</code>, cookie HttpOnly; hindari <code>dangerouslySetInnerHTML</code> pada data pengguna</td></tr><tr><td><b>CSRF</b></td><td>Situs jaring mengirim request memakai cookie korban</td><td>SameSite pada cookie, verifikasi origin yang bawaan Server Action, token tambahan untuk API eksternal</td></tr><tr><td><b>SQL Injection</b></td><td>String input disisipkan ke query</td><td>Prisma/Drizzle yang memakai parameterisasi; jangan pernah menyusun query lewat konkatinasi string</td></tr><tr><td><b>Brute force</b></td><td>Ribuan tebakan password per menit</td><td>Rate limiting per IP/akun di middleware atau penyedia seperti Upstash, plus pesan error yang seragam</td></tr><tr><td><b>Input liar</b></td><td>Data tak tervalidasi masuk lalu mengubah perilaku</td><td>Skema Zod di awal Server Action/Route Handler sebelum menyentuh database</td></tr><tr><td><b>Secret bocor</b></td><td>Kunci API masuk repo atau ter-bundle ke browser</td><td>Environment variable di server saja, jangan memakai prefix <code>NEXT_PUBLIC_</code> untuk rahasia, rotasi berkala</td></tr><tr><td><b>Upload berbahaya</b></td><td>File eksekusi atau script diunggah ke direktori publik</td><td>Batasi ukuran dan MIME, simpan di luar <code>public/</code>, beri nama acak, verifikasi ulang tipe file dengan membaca isinya</td></tr></tbody></table>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 370" width="760" role="img" aria-label="Pertahanan berlapis authorization Next.js: browser mengirim request ke middleware atau proxy yang memeriksa cookie lalu ke layout dan Server Component dengan getSession dan can, dilanjutkan ke Server Action atau Route Handler yang membalas 401 atau 403, dan terakhir database dengan query terbatas pada user tersebut">
        <text x="380" y="32" class="u-title" text-anchor="middle">Pertahanan berlapis: dari browser sampai database</text>
        <rect x="24" y="70" width="160" height="110" rx="8" class="u-hd"/>
        <text x="104" y="100" class="u-title" text-anchor="middle">Browser</text>
        <text x="104" y="128" class="u-lbl" text-anchor="middle">Cookie: session=***</text>
        <text x="104" y="152" class="u-lbl" text-anchor="middle">GET /dashboard</text>
        <line x1="190" y1="125" x2="208" y2="125" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="214" y="70" width="160" height="110" rx="8" class="u-box"/>
        <text x="294" y="100" class="u-title" text-anchor="middle">Middleware</text>
        <text x="294" y="128" class="u-lbl" text-anchor="middle">cookie ada?</text>
        <text x="294" y="152" class="u-lbl" text-anchor="middle">tidak → redirect</text>
        <line x1="380" y1="125" x2="398" y2="125" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="404" y="70" width="160" height="110" rx="8" class="u-box"/>
        <text x="484" y="100" class="u-title" text-anchor="middle">Layout &amp; halaman</text>
        <text x="484" y="128" class="u-lbl" text-anchor="middle">getSession()</text>
        <text x="484" y="152" class="u-lbl" text-anchor="middle">can(role, aksi)</text>
        <line x1="570" y1="125" x2="588" y2="125" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="594" y="70" width="146" height="110" rx="8" class="u-hd"/>
        <text x="667" y="100" class="u-title" text-anchor="middle">Database</text>
        <text x="667" y="128" class="u-lbl" text-anchor="middle">query terbatas</text>
        <text x="667" y="152" class="u-lbl" text-anchor="middle">per user</text>
        <line x1="294" y1="186" x2="294" y2="224" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="24" y="230" width="330" height="86" rx="8" class="u-hl"/>
        <text x="189" y="260" class="u-title" text-anchor="middle">Bila gagal di lapisan mana pun</text>
        <text x="189" y="288" class="u-lbl" text-anchor="middle">401 belum login · 403 tidak berhak · 307 redirect</text>
        <line x1="484" y1="186" x2="484" y2="224" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="406" y="230" width="334" height="86" rx="8" class="u-box"/>
        <text x="573" y="260" class="u-title" text-anchor="middle">Aturan emas</text>
        <text x="573" y="288" class="u-lbl" text-anchor="middle">Cek izin di server, di dalam setiap aksi yang menyentuh data</text>
        <text x="380" y="352" class="u-lbl" text-anchor="middle">Menyembunyikan tombol bukan keamanan — server tetap menolak bila izin tidak ada</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 18.1</b> — Setiap lapis bertugas berbeda: middleware menyaring kasar, layout menangani UX, dan Server Action/Route Handler menjadi penjaga tegas yang membalas 401 atau 403.</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi RBAC: role mana yang boleh mengakses endpoint',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  .lbl { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .04em; min-width: 76px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 9999px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .chip.ep { border-radius: 6px; font-family: monospace; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .flow { display: flex; gap: 8px; margin: 10px 0; }
  .chk { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px; font-size: 12px; text-align: center; color: #94a3b8; }
  .chk b { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; margin-bottom: 4px; color: #64748b; }
  .chk.ok { border-color: #16a34a; background: #f0fdf4; color: #15803d; }
  .chk.bad { border-color: #ef4444; background: #fef2f2; color: #b91c1c; }
  .chk.warn { border-color: #f59e0b; background: #fffbeb; color: #92400e; }
  .st { display: inline-block; padding: 3px 14px; border-radius: 9999px; font-weight: 700; font-size: 13px; color: #fff; background: #94a3b8; }
  .st.ok { background: #16a34a; }
  .st.bad { background: #ef4444; }
  .st.warn { background: #f59e0b; }
  pre { margin: 6px 0 0; font-family: monospace; font-size: 12px; background: #0f172a; color: #e2e8f0; padding: 8px 10px; border-radius: 6px; white-space: pre-wrap; min-height: 66px; }
  .log { margin-top: 8px; font-family: monospace; font-size: 12px; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 10px; min-height: 34px; }
  .log b { color: #2563eb; }
  .note { margin-top: 8px; font-size: 12px; background: #f1f5f9; color: #475569; border-radius: 6px; padding: 7px 9px; }
</style>
</head>
<body>
<h3>Simulasi RBAC: role mana yang boleh mengakses endpoint?</h3>
<div class="row"><span class="lbl">Role</span><span id="roles"></span></div>
<div class="row"><span class="lbl">Endpoint</span><span id="eps"></span></div>
<div class="flow">
  <div class="chk" id="c1"><b>1 · Autentikasi</b>cookie session valid?</div>
  <div class="chk" id="c2"><b>2 · Otorisasi</b>role punya izin?</div>
  <div class="chk" id="c3"><b>3 · Respons</b>status yang dikirim</div>
</div>
<div>
  <span class="st" id="badge">— pilih endpoint</span>
  <pre id="res">Klik role lalu endpoint untuk melihat respons server.</pre>
</div>
<div class="log" id="log">Belum ada request.</div>
<div class="note" id="note">Mulai dari role USER lalu coba DELETE /api/employees/:id — perhatikan langkah mana yang berubah menjadi merah.</div>
<script>
  var ROLES = ['tamu', 'USER', 'MANAGER', 'ADMIN'];
  var EPS = [
    { key: 'GET /dashboard', action: 'halaman dilindungi layout' },
    { key: 'GET /api/employees', action: 'employee:read' },
    { key: 'POST /api/employees', action: 'employee:create' },
    { key: 'DELETE /api/employees/:id', action: 'employee:delete' },
    { key: 'GET /api/reports', action: 'report:read' },
    { key: 'POST /api/users/role', action: 'user:promote' }
  ];
  var MATRIX = {
    'GET /dashboard':            { tamu: 307, USER: 200, MANAGER: 200, ADMIN: 200 },
    'GET /api/employees':        { tamu: 401, USER: 200, MANAGER: 200, ADMIN: 200 },
    'POST /api/employees':       { tamu: 401, USER: 403, MANAGER: 200, ADMIN: 200 },
    'DELETE /api/employees/:id': { tamu: 401, USER: 403, MANAGER: 403, ADMIN: 200 },
    'GET /api/reports':          { tamu: 401, USER: 403, MANAGER: 200, ADMIN: 200 },
    'POST /api/users/role':      { tamu: 401, USER: 403, MANAGER: 403, ADMIN: 200 }
  };
  var state = { role: 'USER', ep: 'GET /api/employees' };
  var lines = [];

  function chip(label, cls, on, fn) {
    var b = document.createElement('button');
    b.className = cls + (on ? ' on' : '');
    b.textContent = label;
    b.onclick = fn;
    return b;
  }

  function renderRoles() {
    var box = document.getElementById('roles');
    box.innerHTML = '';
    ROLES.forEach(function (r) {
      var label = r === 'tamu' ? 'tamu (belum login)' : r;
      box.appendChild(chip(label, 'chip', state.role === r, function () { state.role = r; evaluate(); }));
    });
  }

  function renderEps() {
    var box = document.getElementById('eps');
    box.innerHTML = '';
    EPS.forEach(function (e) {
      box.appendChild(chip(e.key, 'chip ep', state.ep === e.key, function () { state.ep = e.key; evaluate(); }));
    });
  }

  function setChk(id, cls, text) {
    var el = document.getElementById(id);
    el.className = 'chk ' + cls;
    el.innerHTML = '<b>' + el.querySelector('b').textContent + '</b>' + text;
  }

  function evaluate() {
    renderRoles();
    renderEps();
    var role = state.role;
    var status = MATRIX[state.ep][role];
    var ep = EPS.filter(function (e) { return e.key === state.ep; })[0];
    var badge = document.getElementById('badge');
    var res = document.getElementById('res');
    var note = document.getElementById('note');
    var body;

    if (status === 307) {
      badge.className = 'st warn';
      badge.textContent = '307 Redirect';
      setChk('c1', 'ok', 'cookie valid, pengguna terautentikasi');
      setChk('c2', 'ok', 'role boleh membuka halaman');
      setChk('c3', 'warn', '307 → /login hanya untuk tamu');
      body = 'Location: /login\\n\\n(halaman dilindungi layout.tsx, bukan API)';
      note.textContent = 'Untuk halaman, kegagalan autentikasi berujung redirect alih-alih JSON — UX lebih baik daripada menampilkan halaman kosong.';
    } else if (status === 401) {
      badge.className = 'st bad';
      badge.textContent = '401 Unauthorized';
      setChk('c1', 'bad', 'cookie session tidak ditemukan');
      setChk('c2', 'warn', 'izin tidak dievaluasi — berhenti di langkah 1');
      setChk('c3', 'bad', '401 sebelum handler membaca data');
      body = '{\\n  "error": "UNAUTHORIZED",\\n  "message": "Cookie session tidak ditemukan"\\n}';
      note.textContent = '401 berarti server tidak tahu kamu siapa: arahkan ke /login, jangan tampilkan halaman akses ditolak.';
    } else if (status === 403) {
      badge.className = 'st bad';
      badge.textContent = '403 Forbidden';
      setChk('c1', 'ok', 'cookie valid, sesi terbaca');
      setChk('c2', 'bad', 'role ' + role + ' tidak punya izin ' + ep.action);
      setChk('c3', 'bad', '403 dari Server Action / Route Handler');
      body = '{\\n  "error": "FORBIDDEN",\\n  "message": "Role ' + role + ' tidak punya izin ' + ep.action + '"\\n}';
      note.textContent = '403 berarti identitas sudah dikenal tapi izin kurang — jangan alihkan ke /login, pengguna sudah masuk.';
    } else {
      badge.className = 'st ok';
      badge.textContent = '200 OK';
      setChk('c1', 'ok', 'cookie valid, sesi terbaca');
      setChk('c2', 'ok', 'role ' + role + ' punya izin ' + ep.action);
      setChk('c3', 'ok', 'data dikirim ke pengguna');
      body = '{\\n  "status": 200,\\n  "role": "' + role + '",\\n  "izin": "' + ep.action + '"\\n}';
      note.textContent = 'Seluruh pemeriksaan lolos: autentikasi, otorisasi, lalu data dikirim — urutan yang sama dipakai kode contohmu.';
    }

    res.textContent = body;
    lines.unshift('<b>' + role + ' → ' + state.ep + ' → ' + badge.textContent + '</b>');
    if (lines.length > 5) lines.pop();
    document.getElementById('log').innerHTML = lines.join('<br>');
  }

  evaluate();
</script>
</body>
</html>`,
      hint: 'Klik role USER lalu coba DELETE /api/employees/:id dan GET /api/reports — langkah "Otorisasi" berubah merah dengan status 403. Ulangi dengan role tamu untuk melihat 401 berhenti di langkah pertama, dan role ADMIN untuk melihat seluruh langkah hijau.'
    },
    {
      type: 'tip',
      title: 'Strategi menerapkan RBAC tanpa meninggalkan celah',
      text: '<ol><li><b>Tulis matriksnya di atas kertas dulu</b> — daftar role, daftar aksi, lalu kotak centangnya. Kode tinggal mentranskripsi ke <code>lib/authz.ts</code>.</li><li><b>Uji seluruh kombinasi</b>: 3 role + tamu melawan semua endpoint. Bila ragu, pakai tabel simulasi di atas sebagai daftar kasus uji otomatis.</li><li><b>Taruh cek di aksi yang paling dalam</b> (Server Action/Route Handler), lalu tambahkan layout dan middleware untuk kenyamanan — jangan pernah sebaliknya.</li><li><b>Audit berkala</b>: cari <code>export async function</code> di folder <code>app/</code> dan pastikan setiap fungsi punya panggilan <code>getSession()</code> atau <code>can()</code> sebelum query.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan otorisasi dan keamanan yang paling sering muncul',
      text: '<ul><li><b>Hanya menyembunyikan tombol di UI</b> — endpoint tetap terbuka. Sembunyikan untuk UX, kunci untuk keamanan.</li><li><b>Membaca role dari localStorage atau dari form</b> — nilai apa pun yang datang dari klien bisa diedit penyerang; role hanya boleh berasal dari sesi di server.</li><li><b>Menukar 401 dan 403</b> — pengguna yang sudah login akan diantar bolak-balik ke halaman login tanpa pernah tahu bahwa masalahnya adalah izin.</li><li><b>Melupakan Server Action saat otorisasi</b> — fungsi <code>"use server"</code> yang diekspor bisa dipanggil siapa pun lewat jaringan; cek di dalamnya wajib.</li><li><b>Query lewat konkatinasi string</b> — selalu serahkan parameter pada Prisma/Drizzle agar terparameterisasi otomatis.</li><li><b>CORS wildcard dengan credentials</b> — <code>*</code> dan <code>credentials: true</code> tidak bisa dipadukan, dan membuka asal origin sama dengan menyerahkan cookie ke situs mana pun.</li><li><b>Rate limiting tanpa pesan seragam</b> — balas dengan 429 dan pesan generik agar penyerang tidak bisa membedakan email terdaftar dari yang tidak.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['RBAC', 'Role-Based Access Control: izin ditempatkan pada role, lalu pengguna diberi role — kebijakan berubah di satu tempat.'],
        ['Permission', 'Satuan izin terkecil (misalnya <code>employee:delete</code>) yang diberikan ke sebuah role.'],
        ['401 Unauthorized', 'Status yang berarti identitas tidak diketahui (belum/tidak login); respons yang benar adalah mengarahkan ke login.'],
        ['403 Forbidden', 'Status yang berarti identitas dikenal tapi izin tidak cukup; mengalihkan ke login justru menyesatkan pengguna.'],
        ['Middleware / proxy', 'Lapis paling awal yang menyaring request sebelum halaman dibuat; cocok untuk cek kasar seperti keberadaan cookie.'],
        ['Content-Security-Policy', 'Header yang membatasi sumber skrip, gaya, dan media yang boleh dimuat — mitigasi XSS paling ampuh.'],
        ['CSRF', 'Cross-Site Request Forgery: situs jaring memakai cookie korban untuk menjalankan aksi di aplikasimu; dicegah SameSite dan verifikasi origin.'],
        ['Rate limiting', 'Batas jumlah request per waktu untuk satu IP atau akun, mencegah brute force dan spam.'],
        ['Least privilege', 'Prinsip memberi izin sesedikit mungkin untuk pekerjaan yang benar-benar dibutuhkan — bukan sebaliknya.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat matriks izin untuk aplikasimu sendiri (minimal 3 role dan 6 aksi) di <code>lib/authz.ts</code>, lengkap dengan fungsi <code>can</code> dan satu pengujian manual untuk tiap barisnya.</li><li>Tulis Route Handler <code>GET</code> dan <code>DELETE</code> untuk satu resource yang memakai matriks tadi, lalu pastikan 401, 403, 200, dan 204 muncul pada skenario yang tepat.</li><li>Audit lima file <code>page.tsx</code> atau Server Action di proyekmu: tandai mana yang sudah punya cek sesi, mana yang masih bergantung pada UI, dan susun urutan perbaikannya.</li><li><b>Checkpoint:</b> kamu bisa membangun matriks RBAC, menaruh cek 401/403 di lapisan yang tepat, serta menyebutkan tiga ancaman keamanan beserta mitigasi konkret di Next.js.</li></ol>'
    }
  ],
  recap: [
    '<b>RBAC menempatkan izin pada role, bukan orang</b> — satu matriks permission di <code>lib/authz.ts</code> menjadi sumber kebenaran untuk seluruh aplikasi.',
    '<b>Cek diletakkan berlapis</b>: middleware untuk penyaringan kasar, layout untuk UX, dan Server Action/Route Handler sebagai penjaga tegas yang membalas 401 atau 403 sebelum data disentuh.',
    '<b>401 berarti belum dikenal, 403 berarti tidak berhak</b> — menukar keduanya membuat pengguna tersesat; data tidak pernah keluar sebelum kedua pertanyaan terjawab.',
    '<b>Keamanan adalah daftar mitigasi konkret</b>: CSP dan cookie HttpOnly untuk XSS, SameSite dan verifikasi origin untuk CSRF, parameterisasi query untuk SQL Injection, rate limiting, validasi Zod, dan secret yang tidak pernah masuk browser.'
  ]
});
