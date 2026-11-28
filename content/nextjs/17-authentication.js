/* ============================================================
   Pelajaran Next.js — 17: Authentication: Session, JWT & Cookie
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'authentication',
  title: 'Authentication: Session, JWT & Cookie',
  chapter: 'Database & Autentikasi',
  duration: '16 menit',
  intro: [
    'Bayangkan kamu menginap di hotel. Saat tiba, resepsionis meminta kartu identitas, mencocokkannya dengan pemesanan, lalu memberi satu kartu kunci. Sejak kartu itu di tanganmu, setiap pintu yang kamu lewati cukup membaca kartu itu tanpa kamu menjelaskan diri lagi. <b>Authentication adalah proses membuktikan siapa kamu</b> — dan kartu kuncinya disebut sesi yang disimpan di cookie.',
    'Secara teknis alurnya berulang di hampir semua aplikasi: kamu mengirim email dan password lewat form, server membandingkan password dengan hash tersimpan, lalu membuat sesi dan mengirim cookie ke browser. Request berikutnya otomatis membawa cookie itu, sehingga Server Component, Server Action, dan Route Handler bisa tahu kamu siapa hanya dengan membacanya di server.',
    'Di pelajaran ini kamu akan membedakan authentication dan authorization, menulis alur login, register, dan logout yang benar, membandingkan session server-side dengan JWT, mengatur atribut cookie HttpOnly/Secure/SameSite, meng-hash password, serta mengenal alur password reset, verifikasi email, OAuth, dan pilihan library Auth.js, Better Auth, atau autentikasi custom.'
  ],
  objectives: [
    'Membedakan authentication dengan authorization serta menempatkan keduanya pada alur login aplikasi Next.js',
    'Menulis alur login, register, dan logout memakai Server Action, cookie sesi, dan verifikasi hash password',
    'Membandingkan session server-side dengan JWT serta menjelaskan peran atribut HttpOnly, Secure, dan SameSite',
    'Menjelaskan alur password reset, verifikasi email, OAuth/social login, serta perbandingan Auth.js, Better Auth, dan autentikasi custom'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Authentication vs authorization: dua pertanyaan yang berbeda</h3><p><b>Authentication</b> menjawab &quot;kamu siapa&quot; — membuktikan identitas lewat password, OTP, atau login pihak ketiga. <b>Authorization</b> menjawab &quot;boleh apa&quot; — menentukan hak akses setelah identitas diketahui; materi ini kamu dalami di pelajaran berikutnya. Membingungkan keduanya adalah sumber bug keamanan paling umum: halaman menyembunyikan tombol hapus untuk USER, padahal endpoint-nya tetap menerima siapa pun.</p><table><thead><tr><th>Pertanyaan</th><th>Authentication</th><th>Authorization</th></tr></thead><tbody><tr><td><b>Fokus</b></td><td>Identitas pengguna</td><td>Hak akses pengguna</td></tr><tr><td><b>Contoh aksi</b></td><td>Login, logout, register, reset password</td><td>Role USER/MANAGER/ADMIN, izin hapus data</td></tr><tr><td><b>Tempat cek di Next.js</b></td><td>Server Action login, <code>getSession()</code> di server</td><td>Server Action, Route Handler, layout, middleware</td></tr><tr><td><b>Status gagal</b></td><td>401 Unauthorized (belum login) + redirect ke <code>/login</code></td><td>403 Forbidden (sudah login tapi tidak berhak)</td></tr></tbody></table><p>Aturan emasnya: <b>seluruh pengecekan identitas dilakukan di server</b>. App Router menjadikan komponen server sebagai default, jadi kamu cukup membaca cookie di server — tidak ada yang perlu disembunyikan lewat CSS atau kondisi render di browser.</p>'
    },
    {
      type: 'example',
      title: 'Login: Server Action, verifikasi hash, lalu set cookie sesi',
      lang: 'typescript',
      output: false,
      code: `// app/login/actions.ts — Server Action untuk login (Next.js 15/16)
'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth';

export async function login(_prev: unknown, formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  const user = await prisma.user.findUnique({ where: { email } });
  const ok = user ? await verifyPassword(password, user.passwordHash) : false;

  // Pesan yang sama untuk "user tidak ada" dan "password salah"
  if (!ok) return { error: 'Email atau password salah' };

  const token = crypto.randomUUID();          // token acak, bukan data user
  await prisma.session.create({
    data: { token, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
  });

  const store = await cookies();              // cookies() wajib di-await di Next.js 15+
  store.set('session', token, {
    httpOnly: true,                           // JavaScript browser tidak bisa membacanya
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',                          // tetap terkirim saat navigasi dari luar
    path: '/',
    maxAge: 60 * 60 * 24 * 7                  // 7 hari
  });

  redirect('/dashboard');
}`,
      explain: [
        'Server Action menerima <code>FormData</code>, membaca email dan password, lalu mencocokkannya di server — password tidak pernah disimpan di state browser lebih lama daripada isian form.',
        'Pesan error diseragamkan agar penyerang tidak bisa menebak email mana yang terdaftar hanya dari bedanya pesan kegagalan.',
        'Token sesi adalah string acak yang disimpan di database, bukan data user; cookie hanya membawa kunci untuk menemukannya. Atribut <code>httpOnly</code>, <code>secure</code>, dan <code>sameSite</code> menutup jalur pencurian lewat skrip dan pengiriman lintas situs.',
        '<code>redirect()</code> di dalam Server Action melempar error internal yang ditangani Next.js untuk memindahkan browser, sehingga tidak ada kode setelahnya yang perlu kamu tulis.'
      ]
    },
    {
      type: 'example',
      title: 'Register: hashing password dengan argon2id',
      lang: 'typescript',
      output: false,
      code: `// lib/auth.ts — hashing & verifikasi password
import argon2 from 'argon2';

export async function hashPassword(plain: string) {
  return argon2.hash(plain);          // salt baru dibuat otomatis tiap password
}

export async function verifyPassword(plain: string, hash: string) {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;                     // hash rusak dianggap gagal, bukan membuat server crash
  }
}

// app/register/actions.ts — mendaftarkan user baru
'use server';

import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';

export async function register(_prev: unknown, formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (password.length < 8) return { error: 'Password minimal 8 karakter' };
  if (await prisma.user.findUnique({ where: { email } })) {
    return { error: 'Email sudah terdaftar' };
  }

  await prisma.user.create({
    data: { email, passwordHash: await hashPassword(password) }
  });

  return { ok: 'Pendaftaran berhasil, silakan cek email untuk verifikasi' };
}`,
      explain: [
        'argon2id menyimpan salt di dalam hash sehingga dua password identik menghasilkan hash berbeda — menggaram manual (salt) sudah tidak perlu lagi.',
        'Yang masuk ke database hanya hash, bukan password asli; kebocoran database pun tidak langsung membocorkan kredensial pengguna.',
        'Pesan &quot;Email sudah terdaftar&quot; ramah untuk pengguna, tapi membuka kemungkinan enumerasi email; untuk formulir publik yang sensitif, pertimbangkan pesan netral plus email reset yang dikirim ke pemilik asli.',
        'Objek <code>{ error }</code> atau <code>{ ok }</code> dikembalikan ke komponen login dan dibaca lewat <code>useActionState</code> — pola yang sama sudah kamu pakai di pelajaran Data Mutation.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Session vs JWT, dan anatomi cookie yang aman</h3><p>Dua pendekatan paling umum menyimpan bukti login. <b>Session server-side</b> menyimpan data di database lalu memberi cookie berisi token acak pengacunya; <b>JWT (JSON Web Token)</b> membawa data user di dalam cookie itu sendiri, ditandatangani server sehingga bisa diverifikasi tanpa query. Keduanya tetap dikirim lewat cookie — perbedaannya di mana kebenaran tinggal dan seberapa mudah dicabut.</p><table><thead><tr><th>Aspek</th><th>Session (database)</th><th>JWT</th></tr></thead><tbody><tr><td><b>Isi cookie</b></td><td>Token acak saja</td><td>Payload klaim (user, role, kadaluarsa) + tanda tangan</td></tr><tr><td><b>Verifikasi tiap request</b></td><td>Query database sekali</td><td>Cek tanda tangan, tanpa query</td></tr><tr><td><b>Pencabutan (logout, ganti password)</b></td><td>Semudah hapus satu baris</td><td>Berklaim tetap sah sampai kadaluarsa</td></tr><tr><td><b>Skala</b></td><td>Butuh koneksi database/Redis</td><td>Bebas database, cocok lintas layanan</td></tr><tr><td><b>Cocok untuk</b></td><td>Aplikasi web pada umumnya</td><td>API multi-service, token pendek</td></tr></tbody></table><p>Atribut cookie yang wajib kamu pahami: <b>HttpOnly</b> — JavaScript tidak bisa membacanya, skrip XSS tidak dapat mencuri sesi; <b>Secure</b> — cookie hanya dikirim lewat HTTPS; <b>SameSite</b> — <code>Lax</code> adalah nilai wajar untuk aplikasi (mencegah CSRF sambil tetap mengizinkan navigasi dari luar), <code>Strict</code> paling ketat, <code>None</code> hanya bila memang butuh lintas situs dan wajib disertai <code>Secure</code>; <b>Path</b> dan <b>Max-Age</b> menentukan cakupan serta umur cookie.</p>'
    },
    {
      type: 'example',
      title: 'Membaca sesi di server, mengguard halaman, dan logout',
      lang: 'typescript',
      output: false,
      code: `// lib/session.ts — membaca sesi dari sisi server
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

export async function getSession() {
  const store = await cookies();               // cookies() async di Next.js 15+
  const token = store.get('session')?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true }
  });
  if (!session || session.expiresAt < new Date()) return null;   // kedaluwarsa = tidak ada sesi
  return { userId: session.userId, name: session.user.name, role: session.user.role };
}

// app/dashboard/page.tsx — Server Component yang butuh login
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  return <h1>Halo, {session.name}</h1>;
}

// app/login/actions.ts — logout menghapus sesi dari dua sisi
export async function logout() {
  const store = await cookies();
  const token = store.get('session')?.value;
  if (token) await prisma.session.deleteMany({ where: { token } });
  store.delete('session');
  redirect('/login');
}`,
      explain: [
        '<code>getSession()</code> menukar token cookie dengan data user dari database — inilah satu-satunya sumber kebenaran identitas untuk seluruh aplikasi.',
        'Logout menghapus sesi di database <i>dan</i> cookie-nya; menghapus cookie saja membuat token yang sempat dicuri tetap berlaku.',
        'Bandingkan dengan JWT: mencabut sesi di sini semudah menghapus satu baris, sementara JWT tetap sah sampai kadaluarsanya habis.',
        'Halaman cukup memanggil <code>getSession()</code> lalu <code>redirect</code> bila null; pengecekan terjadi di Server Component sehingga tidak ada data tersembunyi yang sempat terkirim ke browser.'
      ]
    },
    {
      type: 'example',
      title: 'Auth.js v5: library mengambil alih alur yang sama',
      lang: 'typescript',
      output: false,
      code: `// auth.ts — Auth.js (NextAuth) menyatukan alur login, sesi, dan OAuth
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth';

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        const email = String(credentials?.email ?? '');
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !(await verifyPassword(String(credentials?.password ?? ''), user.passwordHash))) {
          return null;                          // null = kredensial ditolak
        }
        return { id: user.id, name: user.name, role: user.role };
      }
    })
  ]
});`,
      explain: [
        '<code>authorize()</code> mengembalikan user bila kredensial valid dan <code>null</code> bila tidak — Auth.js yang mengubahnya menjadi sesi, cookie, dan helper <code>auth()</code>.',
        'Dengan <code>strategy: jwt</code>, Auth.js menyimpan klaim sesi di cookie berisi JWT; ganti ke strategi database bila kamu butuh pencabutan sesi seketika.',
        '<code>pages.signIn</code> memindahkan halaman login ke <code>/login</code> milikmu sehingga alur custom tidak terganggu oleh halaman bawaan.',
        'Auth.js, Better Auth, dan autentikasi custom memakai konsep yang sama persis — perbedaannya hanya berapa banyak pekerjaan (OAuth, reset, verifikasi) yang mereka ambil alih.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Alur pelengkap: reset password, verifikasi email, dan OAuth</h3><p>Fitur &quot;akun lengkap&quot; selalu berputar pada satu prinsip: <b>bukti kepemilikan</b>. Kamu tidak pernah bertanya &quot;ingat password lama?&quot; — cukup buktikan bahwa pengendali email atau akun pihak ketiga memang milikmu.</p><table><thead><tr><th>Alur</th><th>Langkah</th><th>Catatan Next.js</th></tr></thead><tbody><tr><td><b>Password reset</b></td><td>Klik lupa → token sekali pakai dikirim ke email → halaman <code>/reset-password</code> → ganti password → token dihapus</td><td>Simpan token dengan <code>expiresAt</code> pendek; jangan pernah menampilkan kembali password lama</td></tr><tr><td><b>Verifikasi email</b></td><td>Daftar → token verifikasi via email → klik tautan → field <code>emailVerified</code> diisi</td><td>Tanpa verifikasi, siapa pun bisa mendaftar memakai email orang lain</td></tr><tr><td><b>OAuth / social</b></td><td>Klik &quot;Lanjut dengan Google&quot; → redirect ke provider → callback → profil dicari/dibuat → sesi dibuat</td><td>Password tidak pernah lewat tanganmu; tanggung jawab provider</td></tr></tbody></table><p>Perpustakaan yang lazim dipakai: <b>Auth.js</b> paling matang untuk Next.js dengan puluhan provider OAuth, <b>Better Auth</b> modern dan type-safe dengan plugin, serta <b>custom</b> bila alurmu benar-benar tidak biasa. Apa pun pilihannya, alur di dalam tetap yang sudah kamu tulis tadi: verifikasi → sesi → cookie → pembacaan di server.</p>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 380" width="760" role="img" aria-label="Alur login Next.js: browser mengirim form login ke Server Action login yang mencari user di database dan memverifikasi passwordHash, lalu mengatur cookie HttpOnly; request berikutnya membawa cookie itu sehingga terautentikasi, dan logout menghapus sesi serta cookie">
        <text x="380" y="32" class="u-title" text-anchor="middle">Alur login: verifikasi password sampai cookie HttpOnly</text>
        <rect x="30" y="70" width="160" height="100" rx="8" class="u-hd"/>
        <text x="110" y="100" class="u-title" text-anchor="middle">Browser</text>
        <text x="110" y="126" class="u-lbl" text-anchor="middle">form email + password</text>
        <text x="110" y="150" class="u-lbl" text-anchor="middle">POST /login</text>
        <line x1="196" y1="120" x2="238" y2="120" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="244" y="50" width="220" height="140" rx="10" class="u-box"/>
        <text x="354" y="80" class="u-title" text-anchor="middle">Server Action login()</text>
        <text x="354" y="112" class="u-lbl" text-anchor="middle">1. cari user by email</text>
        <text x="354" y="138" class="u-lbl" text-anchor="middle">2. verifikasi passwordHash</text>
        <text x="354" y="164" class="u-lbl" text-anchor="middle">3. buat token sesi acak</text>
        <line x1="470" y1="95" x2="522" y2="95" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="528" y="50" width="202" height="90" rx="8" class="u-hd"/>
        <text x="629" y="80" class="u-title" text-anchor="middle">Database</text>
        <text x="629" y="106" class="u-lbl" text-anchor="middle">users: email + hash</text>
        <text x="629" y="130" class="u-lbl" text-anchor="middle">sessions: token + kadaluarsa</text>
        <line x1="354" y1="196" x2="354" y2="234" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="244" y="240" width="220" height="90" rx="8" class="u-hl"/>
        <text x="354" y="270" class="u-title" text-anchor="middle">cookies().set()</text>
        <text x="354" y="296" class="u-lbl" text-anchor="middle">HttpOnly, Secure, SameSite=Lax</text>
        <text x="354" y="320" class="u-lbl" text-anchor="middle">Max-Age 7 hari</text>
        <line x1="470" y1="285" x2="522" y2="245" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="528" y="200" width="202" height="90" rx="8" class="u-box"/>
        <text x="629" y="230" class="u-title" text-anchor="middle">Request berikutnya</text>
        <text x="629" y="256" class="u-lbl" text-anchor="middle">Cookie: session=***</text>
        <text x="629" y="280" class="u-lbl" text-anchor="middle">GET /dashboard 200</text>
        <line x1="238" y1="285" x2="196" y2="285" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="30" y="240" width="160" height="90" rx="8" class="u-box"/>
        <text x="110" y="270" class="u-title" text-anchor="middle">Logout</text>
        <text x="110" y="296" class="u-lbl" text-anchor="middle">hapus sesi + cookie</text>
        <text x="110" y="320" class="u-lbl" text-anchor="middle">POST /logout</text>
        <text x="380" y="366" class="u-lbl" text-anchor="middle">Sesi hidup di cookie HttpOnly: browser mengirimnya otomatis, skrip tidak bisa membacanya</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 17.1</b> — Login menukar password dengan token sesi acak; cookie HttpOnly menjadi kunci yang ikut di setiap request berikutnya.</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi: alur login dari verifikasi password sampai logout',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .grid { display: flex; gap: 10px; }
  .card { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .card h4 { margin: 0 0 8px; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: .05em; }
  label { display: block; font-size: 11px; font-weight: 700; color: #64748b; margin: 6px 0 3px; text-transform: uppercase; letter-spacing: .04em; }
  input[type=text], input[type=password] { width: 100%; box-sizing: border-box; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; }
  .btns { display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap; }
  button { border: 0; border-radius: 6px; padding: 8px 14px; font-size: 12px; font-weight: 700; cursor: pointer; color: #fff; }
  .b-login { background: #2563eb; } .b-req { background: #16a34a; } .b-out { background: #ef4444; } .b-reset { background: #64748b; }
  button:disabled { opacity: .4; cursor: not-allowed; }
  ol.steps { list-style: none; margin: 10px 0 0; padding: 0; font-size: 12.5px; }
  ol.steps li { padding: 6px 8px; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 5px; color: #94a3b8; background: #f8fafc; }
  ol.steps li.on { border-color: #16a34a; background: #f0fdf4; color: #15803d; font-weight: 700; }
  pre { margin: 0; font-family: monospace; font-size: 12px; white-space: pre-wrap; line-height: 1.55; background: #0f172a; color: #e2e8f0; padding: 8px 10px; border-radius: 6px; min-height: 76px; }
  .flag { color: #fbbf24; }
  .doc { font-family: monospace; font-size: 12px; background: #f1f5f9; border: 1px dashed #cbd5e1; border-radius: 6px; padding: 8px 10px; min-height: 34px; color: #334155; }
  .doc b { color: #dc2626; }
  .log { margin-top: 8px; font-family: monospace; font-size: 12px; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px 10px; min-height: 44px; }
  .log b { color: #2563eb; }
  .ck { font-size: 12px; color: #475569; display: flex; gap: 6px; align-items: center; margin-top: 8px; }
  .hint2 { margin-top: 8px; font-size: 12px; background: #fef3c7; color: #92400e; border-radius: 6px; padding: 7px 9px; display: none; }
</style>
</head>
<body>
<h3>Simulasi alur login: verifikasi → cookie → request → logout</h3>
<div class="grid">
  <div class="card">
    <h4>Form login</h4>
    <label for="email">Email</label>
    <input type="text" id="email" value="budi@example.com">
    <label for="pass">Password</label>
    <input type="password" id="pass" value="rahasia123">
    <div class="btns">
      <button class="b-login" id="btnLogin">1 · Login</button>
      <button class="b-req" id="btnReq">3 · GET /dashboard</button>
      <button class="b-out" id="btnOut">4 · Logout</button>
      <button class="b-reset" id="btnReset">Reset simulasi</button>
    </div>
    <ol class="steps">
      <li id="s1">1 · Password diverifikasi (hash cocok)</li>
      <li id="s2">2 · Cookie HttpOnly di-set oleh server</li>
      <li id="s3">3 · Request berikutnya terautentikasi</li>
      <li id="s4">4 · Logout menghapus sesi dan cookie</li>
    </ol>
  </div>
  <div class="card">
    <h4>Cookie jar &amp; pembacaan di server</h4>
    <pre id="jar">Belum ada cookie. Silakan login.</pre>
    <h4 style="margin-top:10px">document.cookie (dibaca skrip)</h4>
    <div class="doc" id="doc">""</div>
    <label class="ck"><input type="checkbox" id="noHttp"> Simulasi tanpa HttpOnly (demonstrasi tidak aman)</label>
    <div class="hint2" id="warnBox">Cookie terlihat oleh skrip! Inilah yang memungkinkan XSS mencuri sesi — selalu pakai HttpOnly.</div>
    <div class="log" id="log">Belum ada aktivitas.</div>
  </div>
</div>
<script>
  var USERS = [
    { email: 'budi@example.com', pass: 'rahasia123', name: 'Budi', role: 'USER' },
    { email: 'admin@example.com', pass: 'admin1234', name: 'Sari', role: 'ADMIN' }
  ];
  var session = null;
  var logLines = [];

  function log(msg) {
    logLines.unshift('<b>' + msg + '</b>');
    if (logLines.length > 6) logLines.pop();
    document.getElementById('log').innerHTML = logLines.join('<br>');
  }

  function step(id, on) {
    document.getElementById(id).className = on ? 'on' : '';
  }

  function renderJar() {
    var jar = document.getElementById('jar');
    var doc = document.getElementById('doc');
    var warn = document.getElementById('warnBox');
    if (!session) {
      jar.textContent = '(cookie jar kosong)';
      doc.textContent = '""';
      warn.style.display = 'none';
      return;
    }
    jar.innerHTML = 'Set-Cookie: session=<b>' + session.token + '</b>; <span class="flag">HttpOnly</span>; Secure; SameSite=Lax; Path=/; Max-Age=604800';
    if (document.getElementById('noHttp').checked) {
      doc.textContent = 'session=' + session.token;
      warn.style.display = 'block';
    } else {
      doc.innerHTML = '"" &nbsp;<b>kosong</b> — flag HttpOnly menyembunyikannya dari skrip';
      warn.style.display = 'none';
    }
  }

  document.getElementById('btnLogin').onclick = function () {
    var email = document.getElementById('email').value.trim().toLowerCase();
    var pass = document.getElementById('pass').value;
    var user = USERS.filter(function (u) { return u.email === email; })[0];
    if (!user || user.pass !== pass) {
      step('s1', false);
      log('401 — verifikasi gagal: hash tidak cocok');
      return;
    }
    session = { token: 'sess_' + Math.random().toString(36).slice(2, 10), user: user };
    step('s1', true);
    step('s2', true);
    step('s3', false);
    step('s4', false);
    renderJar();
    log('200 — password cocok, sesi dibuat untuk ' + user.name + ' (' + user.role + ')');
  };

  document.getElementById('btnReq').onclick = function () {
    if (!session) {
      step('s3', false);
      log('307 — tanpa cookie, browser dialihkan ke /login');
      return;
    }
    step('s3', true);
    log('GET /dashboard 200 — halo ' + session.user.name + ' (' + session.user.role + ')');
  };

  document.getElementById('btnOut').onclick = function () {
    if (!session) {
      log('sudah logout — tidak ada sesi untuk dihapus');
      return;
    }
    session = null;
    step('s4', true);
    renderJar();
    log('200 — sesi dihapus dari database, cookie dihapus');
  };

  document.getElementById('btnReset').onclick = function () {
    session = null;
    logLines = [];
    step('s1', false); step('s2', false); step('s3', false); step('s4', false);
    renderJar();
    document.getElementById('log').textContent = 'Simulasi direset.';
  };

  document.getElementById('noHttp').onchange = renderJar;
  renderJar();
</script>
</body>
</html>`,
      hint: 'Login dengan budi@example.com / rahasia123 lalu tekan GET /dashboard — langkah 1 sampai 3 menyala dan document.cookie tetap kosong karena HttpOnly. Centang "Simulasi tanpa HttpOnly" untuk melihat cookie bocor ke skrip, lalu Logout untuk melihat sesi dicabut.'
    },
    {
      type: 'tip',
      title: 'Urutan membangun autentikasi tanpa kewalahan',
      text: '<ol><li><b>Mulai dari session berbasis database</b> — login, <code>getSession()</code>, logout. Konsep ini berlaku di semua library, jadi pemahamanmu tidak terbuang.</li><li><b>Uji cookie lewat DevTools</b>: tab Application → Cookies. Pastikan tercentang HttpOnly, Secure, dan SameSite, lalu cek <code>document.cookie</code> di Console yang harus tetap kosong.</li><li><b>Tambahkan hashing argon2id</b> sebelum register dibuka untuk publik, lalu uji bahwa password yang sama menghasilkan hash berbeda.</li><li><b>Baru serahkan OAuth dan email ke library</b> (Auth.js/Better Auth) — setelah kamu paham alurnya, konfigurasi mereka terbaca seperti daftar checklist, bukan kotak hitam.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan autentikasi yang paling sering bocor',
      text: '<ul><li><b>Menyimpan password mentah, MD5, atau SHA-256 tanpa salt</b> — ketiganya sudah terlalu lemah; pakai argon2id atau bcrypt.</li><li><b>Menaruh token di localStorage</b> karena terdengar modern — localStorage bisa dibaca skrip, jadi satu XSS langsung mencuri sesi. Cookie HttpOnly jawabannya.</li><li><b>Pesan error yang berbeda</b> untuk &quot;email tidak terdaftar&quot; dan &quot;password salah&quot; membantu penyerang menyusun daftar email yang valid.</li><li><b>Lupa <code>await cookies()</code></b> di Next.js 15+ — <code>cookies()</code> mengembalikan Promise, hasilnya bukan object yang bisa langsung dipakai.</li><li><b>Logout hanya menghapus cookie</b> — token yang sempat disalin orang lain tetap berlaku; hapus sesinya juga dari database.</li><li><b>Menaruh secret di variabel ber-prefix <code>NEXT_PUBLIC_</code></b> — prefix itu berarti nilai ikut ter-bundle ke browser. Secret server jangan pernah memakainya.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Authentication', 'Proses membuktikan identitas pengguna (kamu siapa) lewat password, OTP, atau login pihak ketiga.'],
        ['Authorization', 'Penentuan hak akses setelah identitas diketahui (boleh apa); dibahas penuh di pelajaran Authorization &amp; Security.'],
        ['Session', 'Catatan login di server (database/Redis) yang diacu oleh token acak pada cookie; paling mudah dicabut.'],
        ['JWT', 'JSON Web Token: string berisi klaim (user, role, kadaluarsa) yang ditandatangani server sehingga bisa diverifikasi tanpa query database.'],
        ['HttpOnly', 'Atribut cookie yang melarang JavaScript membacanya, sehingga skrip XSS tidak bisa mencuri sesi.'],
        ['SameSite', 'Atribut cookie yang mengatur kapan cookie ikut dikirim lintas situs; Lax adalah nilai wajar untuk aplikasi biasa.'],
        ['Password hashing', 'Mengubah password menjadi sidik jari one-way (argon2id/bcrypt) beserta salt, sehingga password asli tidak pernah tersimpan.'],
        ['OAuth 2.0', 'Protokol yang mengizinkan login lewat pihak ketiga (Google, GitHub) tanpa password pernah melewati servermu.'],
        ['Auth.js', 'Library autentikasi untuk Next.js (generasi NextAuth) yang mengelola sesi, provider OAuth, dan alur email.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis ulang alur login versimu sendiri tanpa melihat contoh: form → Server Action → verifikasi hash → <code>cookies().set</code> → redirect; tandai setiap baris dengan komentar menjelaskan kenapa ada.</li><li>Buka DevTools dan periksa cookie di aplikasimu (atau simulasi di atas): catat nilai HttpOnly, Secure, SameSite, Path, dan Max-Age, lalu jelaskan konsekuensi bila masing-masing dihapus.</li><li>Bandingkan dua desain sesi: token disimpan di database vs JWT di cookie. Untuk fitur &quot;keluar dari semua perangkat&quot;, mana yang lebih mudah? Beri alasan.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan perbedaan authentication dan authorization, menulis login/logout/register yang aman, memilih atribut cookie, serta memutuskan kapan pakai session, JWT, atau library seperti Auth.js.</li></ol>'
    }
  ],
  recap: [
    '<b>Authentication membuktikan siapa kamu</b>, authorization menentukan boleh apa — bukti login disimpan di cookie HttpOnly dan selalu diverifikasi di server.',
    '<b>Alur login yang benar</b>: verifikasi hash password → buat token sesi acak → simpan di database → kirim cookie httpOnly/secure/sameSite → redirect ke halaman tujuan.',
    '<b>Session server-side mudah dicabut</b> (hapus satu baris), JWT ringkas tapi tetap sah sampai kadaluarsa; password selalu di-hash dengan argon2id, bukan disimpan mentah.',
    '<b>Auth.js dan Better Auth</b> mengambil alih alur standar (OAuth, reset, verifikasi email) — pahami flownya dulu lewat kode manual, baru pilih alatnya.'
  ]
});
