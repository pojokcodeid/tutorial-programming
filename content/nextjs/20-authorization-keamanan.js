/* ============================================================
   Pelajaran Next.js — Bab 20: Authorization, RBAC, dan Keamanan Aplikasi
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'authorization-keamanan',
  title: 'Authorization, RBAC, dan Keamanan Aplikasi',
  chapter: 'Database & Autentikasi',
  duration: '14–17 menit',
  intro: [
    'Bayangkan kartu akses kantor: lantai admin hanya terbuka untuk kartu tertentu, dan yang menegakkan aturan bukan pintunya, melainkan <b>sistem pusat yang membaca setiap kartu</b>. Authorization bekerja persis begitu — setiap Server Action, Route Handler, dan halaman protektif membaca identitas dari sesi, lalu memutuskan apakah peran dan izinnya cukup sebelum satu byte data disentuh.',
    'Insiden paling mahal hampir tidak pernah berasal dari peretasan kriptografi, melainkan dari pemeriksaan yang terlewat: action hapus yang hanya menyembunyikan tombol di UI tetapi tetap menerima id dari siapa pun, API yang membalas data seluruh user hanya karena cookie sesi valid, endpoint upload tanpa batas ukuran, serta login yang bisa ditebak jutaan kali tanpa rate limit. Sekali celah terbuka, semuanya beruntun.',
    'Bab ini membangun dua lapis sekaligus: model izin — RBAC dan permission-based — beserta pola proteksi rute, Server Action, dan Route Handler; lalu katalog keamanan aplikasi: XSS, CSRF, SQL injection, rate limiting, validasi input dengan Zod, sanitasi output, manajemen secret, secure headers, CORS, keamanan cookie, upload file, dan perlindungan API. Prasyarat: authentication (bab 19) dan Route Handlers (Tahap 4).'
  ],
  objectives: [
    'Menyusun model RBAC dan permission-based untuk peran admin, manager, dan user',
    'Melindungi rute, Server Action, dan Route Handler dengan pemeriksaan izin di server',
    'Membedakan 401 dan 403 serta menerapkannya secara konsisten pada API',
    'Menganalisis dan menanggulangi XSS, CSRF, dan SQL injection pada aplikasi App Router',
    'Menerapkan rate limiting, validasi Zod, secure headers, CORS, dan keamanan upload file'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>RBAC dan Permission-Based Access</h3><p><b>RBAC</b> (Role-Based Access Control) menempatkan pengguna ke peran — <code>ADMIN</code>, <code>MANAGER</code>, <code>USER</code> — lalu peran itu yang menentukan hak. Sederhana dan mudah dijelaskan kepada pemilik bisnis. <b>Permission-based</b> memecah hak menjadi izin granular — <code>USER_READ</code>, <code>USER_CREATE</code>, <code>USER_UPDATE</code>, <code>USER_DELETE</code> — yang lalu diberikan ke peran. Pendekatan kedua lebih lentuk: menambah peran <code>HR</code> berarti mencentang izin, bukan menulis ulang kondisi di dua puluh tempat.</p><p>Untuk aplikasi bisnis berukuran sedang, gabungan keduanya yang paling praktis: peran sebagai wadah, izin sebagai isi. Kuncinya adalah <b>satu fungsi pemeriksaan</b> yang dipakai di semua titik — bukan salinan kondisi <code>if (role === "admin")</code> yang tersebar dan perlahan berbeda satu sama lain.</p><table class="vocab"><tr><th>Izin / Peran</th><th>ADMIN</th><th>MANAGER</th><th>USER</th></tr><tr><td><b>USER_READ</b></td><td>Ya</td><td>Ya</td><td>Ya (milik sendiri)</td></tr><tr><td><b>USER_CREATE</b></td><td>Ya</td><td>Ya</td><td>Tidak</td></tr><tr><td><b>USER_UPDATE</b></td><td>Ya</td><td>Ya (departemen)</td><td>Tidak</td></tr><tr><td><b>USER_DELETE</b></td><td>Ya</td><td>Tidak</td><td>Tidak</td></tr><tr><td><b>ROLE_ASSIGN</b></td><td>Ya</td><td>Tidak</td><td>Tidak</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Satu Pemeriksaan Izin untuk Action, Halaman, dan API',
      lang: 'ts',
      output: false,
      code: `// lib/authz.ts
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
const PERMISSIONS = {
  ADMIN: ["USER_READ", "USER_CREATE", "USER_UPDATE", "USER_DELETE", "ROLE_ASSIGN"],
  MANAGER: ["USER_READ", "USER_CREATE", "USER_UPDATE"],
  USER: ["USER_READ"],
} as const
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS][number]

export async function requirePermission(permission: Permission) {
  // helper TIDAK diekspor sebagai action — klien tidak bisa memanggilnya
  const token = (await cookies()).get("session")?.value
  if (!token) return null // 401: belum login
  const user = await sessionUser(token)
  if (!user) return null
  const allowed = PERMISSIONS[user.role] ?? []
  if (!allowed.includes(permission)) return null // 403: tidak berwenang
  return user
}

// dipakai di Server Action
export async function deleteEmployee(id: number) {
  const user = await requirePermission("USER_DELETE")
  if (!user) throw new Error("FORBIDDEN")
  await prisma.employee.delete({ where: { id } })
}
// dipakai di Route Handler dengan status yang benar
export async function GET(request: Request) {
  const user = await requirePermission("USER_READ")
  if (!user) {
    return Response.json(
      { error: "unauthorized" },
      { status: 401 } // atau 403 bila sesi ada tetapi izin kurang
    )
  }
  return Response.json({ data: await listEmployees(user) })
}`,
      explain: [
        'Satu fungsi menjadi satu-satunya sumber kebenaran izin. Menambah peran berarti menambah satu baris di <code>PERMISSIONS</code>, bukan memburu seluruh <code>if</code> yang tersebar di komponen.',
        'Helper tidak diekspor dari berkas ber-<code>"use server"</code>; hanya fungsi yang diekspor yang menjadi endpoint yang bisa dipanggil klien. Menaruh helper di modul biasa menjaganya tetap internal.',
        'Kembalikan <code>null</code> dan biarkan pemanggil memilih status: 401 untuk "belum login", 403 untuk "sudah login tetapi ditolak". Mencampur keduanya membingungkan klien dan menutupi bug sesi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Melindungi Rute, Action, dan API: Bertahan dalam Lapis</h3><p>Pemeriksaan izin yang benar bertahan dalam beberapa lapis dengan pembagian tugas berbeda. <b>Middleware (atau proxy pada versi Next.js terbaru)</b> adalah garis depan: ia berjalan sebelum request tiba di rute, cocok untuk membaca cookie sesi dan mengalihkan pengguna yang belum login ke <code>/login</code> — murah dan cepat karena tidak menyentuh database. Namun middleware <b>bukan penjaga keamanan final</b>: cookie bisa dipalsukan, matcher bisa terlewat, dan request bisa menuju endpoint lain. Pemeriksaan berat — peran, izin, kepemilikan data — tetap wajib diulang di dalam halaman, action, dan handler.</p><p>Pola <i>defense in depth</i> untuk aplikasi bisnis: middleware mengalihkan cepat tanpa query, lalu <code>requirePermission</code> memverifikasi ulang dengan database, lalu validasi kepemilikan (apakah baris ini memang milik pengguna?) diikuti validasi skema Zod atas input. Empat lapis itu menutup skenario di mana salah satunya terlewat: middleware lupa matcher, UI menyembunyikan tombol, action dipanggil langsung, atau input ternyata tidak sesuai bentuk yang diharapkan.</p>'
    },
    {
      type: 'example',
      title: 'Middleware untuk Pengalihan Cepat, Pemeriksaan Final di Rute',
      lang: 'ts',
      output: false,
      code: `// middleware.ts (cek dokumentasi versimu: sebagian versi baru
// memakai nama proxy.ts untuk konsep yang sama)
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
export function middleware(request: NextRequest) {
  const session = request.cookies.get("session")?.value
  const { pathname } = request.nextUrl
  // belum login: alihkan cepat, tanpa query database
  if (!session) {
    const url = new URL("/login", request.url)
    url.searchParams.set("next", pathname)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/employees/:path*", "/settings/:path*"],
}
// app/dashboard/page.tsx — pemeriksaan final (Server Component async)
export default async function DashboardPage() {
  const user = await requirePermission("USER_READ")
  if (!user) redirect("/login") // jangan pernah percaya middleware saja
  return <Dashboard user={user} />
}`,
      explain: [
        '<code>matcher</code> membatasi middleware agar tidak berjalan pada aset dan API publik; tanpa itu setiap request ikut ditangani dan biaya latency membengkak.',
        'Middleware hanya memeriksa <b>keberadaan</b> cookie — bukan validitasnya terhadap database. Pemeriksaan izin lengkap tetap dilakukan di rute tujuan, di mana data benar-benar akan dibaca.',
        'Pada Server Action, tempat pemeriksaan adalah baris pertama action; pada Route Handler, kembalikan status 401/403. Jangan mengandalkan menyembunyikan link: URL selalu bisa diketik manual.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Tiga Ancaman Utama: XSS, CSRF, SQL Injection</h3><p><b>XSS</b> (Cross-Site Scripting) terjadi ketika teks pengguna dieksekusi sebagai skrip di browser korban. React meng-escape otomatis pada <code>{teks}</code>, sehingga sebagian besar kasus aman — yang berbahaya adalah <code>dangerouslySetInnerHTML</code> dengan HTML mentah, <code>javascript:</code> pada href, dan penulisan teks dari server ke atribut. Pertahanan: hindari injeksi HTML, bersihkan memakai pustaka seperti DOMPurify bila HTML memang dibutuhkan, pasang Content Security Policy, dan tetap anggap HttpOnly cookie sebagai jaring pengaman terakhir.</p><p><b>CSRF</b> memaksa browser korban mengirim request autentikasi dari situs penyerang. Tiga lapis pertahanan: cookie <code>SameSite=Lax</code> (bawaan modern), verifikasi <code>Origin</code>/<code>Sec-Fetch-Site</code> pada action dan handler, dan token CSRF bila arsitekturmu membutuhkan cookie lintas situs. <b>SQL injection</b> hampir mustahil lewat Prisma atau Drizzle karena query diparameterisasi; yang membuka pintu adalah raw query yang menyusun klausa WHERE dengan menggabungkan string — misalnya <code>$queryRawUnsafe</code> dengan email pengguna yang disisipkan langsung ke dalam SQL. Jangan pernah menyusun SQL dengan interpolasi pengguna. <b>Output sanitization</b> melengkapi semuanya: perlakukan setiap data dari luar (termasuk dari database) sebagai tidak tepercaya saat akan dirender ulang.</p>'
    },
    {
      type: 'example',
      title: 'Validasi Zod dan Rate Limiting pada Endpoint Login',
      lang: 'ts',
      output: false,
      code: `// app/api/login/route.ts
import { NextResponse } from "next/server"
import { z } from "zod"
import { rateLimit } from "@/lib/rate-limit"
const LoginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(128),
})
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown"
  // 5 percobaan per menit per IP — menahan brute force dan credential stuffing
  const allowed = await rateLimit("login:" + ip, { limit: 5, windowMs: 60_000 })
  if (!allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan, coba lagi nanti" },
      { status: 429, headers: { "Retry-After": "60" } }
    )
  }
  const body = await request.json().catch(() => null)
  const parsed = LoginSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Input tidak valid", fields: parsed.error.flatten().fieldErrors },
      { status: 422 }
    )
  }
  const ok = await verifyCredentials(parsed.data)
  if (!ok) {
    return NextResponse.json({ error: "Email atau kata sandi salah" }, { status: 401 })
  }

  return NextResponse.json({ ok: true })
}`,
      explain: [
        'Rate limiting berjalan <b>sebelum</b> verifikasi kredensial, sehingga brute force kehabisan kuota sebelum menyentuh database. Simpan hitungannya di Redis bila aplikasi berjalan di banyak instance — memori proses tidak terbagi antar instance.',
        'Zod menolak bentuk yang salah sebelum logika bisnis berjalan: email terlalu panjang, tipe bukan string, atau field hilang semuanya ditolak dengan status 422 yang jelas.',
        'Balas 429 dengan <code>Retry-After</code> agar klien tahu kapan boleh mencoba lagi; pesan login tetap generik agar tidak menjadi mesin enumerasi akun.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Hardening: Secret, Header, CORS, Cookie, dan Upload</h3><p><b>Secret management</b> menempatkan seluruh kredensial — <code>DATABASE_URL</code>, <code>AUTH_SECRET</code>, kunci API — di environment variable atau secret manager, bukan di kode; berkas <code>.env.local</code> masuk <code>.gitignore</code>, dan rotasi dilakukan secara berkala karena riwayat git pernah menampung secret. <b>Secure headers</b> menutup jalur serangan diam-diam: CSP membatasi sumber skrip, <code>X-Content-Type-Options: nosniff</code> mencegah browser menebak tipe MIME, <code>Referrer-Policy</code> menahan kebocoran URL, dan HSTS memaksa HTTPS.</p><p><b>CORS</b> hanya berlaku lintas origin: izinkan domain eksplisit di daftar putih, jangan pernah membalas dengan <code>Access-Control-Allow-Origin: *</code> pada endpoint yang membawa kredensial. <b>Cookie</b> kembali ke triad HttpOnly/Secure/SameSite. <b>Upload file</b> adalah sumber serangan yang paling diremehkan: batasi ukuran (misalnya 2 MB), periksa tipe via sniffing isi berkas bukan hanya ekstensi, simpan di luar folder publik dengan nama acak, beri nama berkas berdasarkan id, dan — bila menyajikannya kembali — pakai <code>Content-Disposition: attachment</code> serta header <code>Content-Type</code> yang kamu tetapkan sendiri. Terakhir, <b>API protection</b> menyatukannya: autentikasi, validasi, rate limit, dan batas payload pada setiap endpoint.</p>'
    },
    {
      type: 'example',
      title: 'Secure Headers di next.config dan Validasi Upload',
      lang: 'ts',
      output: false,
      code: `// next.config.ts — lapisan header keamanan global
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value:
      "default-src 'self'; script-src 'self'; " +
      "img-src 'self' data: https:; style-src 'self' 'unsafe-inline'",
  },
]
export default {
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }]
  },
}
// app/employees/actions.ts — upload yang diperiksa di server
export async function uploadAvatar(formData: FormData) {
  const user = await requirePermission("USER_UPDATE")
  if (!user) throw new Error("FORBIDDEN")

  const file = formData.get("file")
  if (!(file instanceof File)) return { error: "Tidak ada berkas" }
  if (file.size > 2 * 1024 * 1024) return { error: "Maksimal 2 MB" }
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    return { error: "Hanya PNG, JPEG, atau WebP" }
  }

  const bytes = Buffer.from(await file.arrayBuffer())
  if (!looksLikeImage(bytes)) return { error: "Isi berkas bukan gambar" }
  const name = user.id + "-" + randomUUID() + ".webp"
  await storage.put("avatars/" + name, bytes)
  await prisma.user.update({ where: { id: user.id }, data: { avatarKey: name } })
  return { ok: true }
}`,
      explain: [
        'Header keamanan diterapkan di <code>next.config</code> agar berlaku untuk seluruh rute tanpa mengandalkan setiap handler mengingatnya. CSP yang ketat mencegah skrip pihak ketiga berjalan walau XSS lolos.',
        'Validasi upload dilakukan <b>setelah</b> pemeriksaan izin dan memeriksa isi berkas, bukan hanya nama ekstensi — ekstensi bisa saja bohong. Penyimpanan di luar <code>public</code> mencegah berkas berbahaya langsung dapat dieksekusi atau disajikan.',
        'Nama berkas digenerate dari id dan UUID: pengguna tidak dapat menentukan jalur tujuan, sehingga penulisan berkas sembarangan (path traversal) tertutup.'
      ]
    },
    {
      type: 'tip',
      title: 'Uji Celahnya, Bukan Hanya Fiturnya',
      text: 'Untuk tiap endpoint baru, jalankan tiga uji cepat: kirim request tanpa cookie (harus 401), kirim cookie valid tetapi peran kurang (harus 403), dan kirim payload yang dimodifikasi (harus 422). Ketiganya bisa dilakukan dengan curl dalam satu menit, dan ketiganya menangkap lebih banyak regresi keamanan daripada satu tes otomatis yang hanya memeriksa status 200.'
    },
    {
      type: 'warn',
      title: 'Menyembunyikan UI Bukan Keamanan',
      text: 'Menonaktifkan tombol, menghapus link dari navigasi, dan menyembunyikan komponen dengan kondisi peran semuanya hanya tampilan. Server Action dapat dipanggil langsung dengan id apa pun, dan Route Handler dapat diminta lewat curl. Pemeriksaan sesi, izin, kepemilikan baris, dan validasi input wajib diulang di dalam setiap titik server — tanpa itu, satu permintaan manual sudah cukup untuk menghapus data milik orang lain.'
    },
    {
      type: 'vocab',
      items: [
        ['RBAC', 'Role-Based Access Control: hak ditentukan lewat peran pengguna seperti ADMIN, MANAGER, dan USER.'],
        ['Permission', 'Izin granular seperti USER_DELETE yang menjadi isi peran; dasar model permission-based.'],
        ['Defense in depth', 'Pertahanan berlapis: middleware, pemeriksaan izin, validasi input, dan kontrol akses data.'],
        ['401 vs 403', '401 berarti belum terautentikasi; 403 berarti sudah dikenali tetapi izinnya tidak cukup.'],
        ['XSS', 'Cross-Site Scripting: teks pengguna dieksekusi skrip di browser korban; dicegah escape React, CSP, dan sanitasi HTML.'],
        ['CSRF', 'Cross-Site Request Forgery: browser korban dipaksa mengirim request autentikasi dari situs lain.'],
        ['SQL injection', 'Penyisipan SQL lewat interpolasi input; dicegah parameterisasi query dan larangan raw query mentah.'],
        ['Rate limiting', 'Pembatasan jumlah request per identitas dan waktu; penahan brute force dan abuse API.'],
        ['Zod', 'Pustaka skema validasi; satu sumber aturan bentuk input untuk klien dan server.'],
        ['CSP', 'Content Security Policy: header yang membatasi sumber skrip, gaya, dan media yang boleh dimuat browser.'],
        ['CORS', 'Aturan lintas origin; daftar putih eksplisit, tanpa wildcard pada endpoint ber-kredensial.'],
        ['Secret management', 'Penyimpanan dan rotasi kredensial di environment, bukan di kode atau riwayat git.']
      ]
    }
  ],
  recap: [
    'RBAC memberi peran, permission-based memecah haknya; satu fungsi pemeriksaan menjadi sumber kebenaran tunggal.',
    'Pertahanan berlapis: middleware untuk pengalihan cepat, requirePermission di action/handler/halaman, lalu validasi Zod atas input.',
    '401 untuk belum login, 403 untuk ditolak — konsisten di seluruh API agar bug sesi cepat terlihat.',
    'XSS ditahan escape React, CSP, dan sanitasi HTML; CSRF oleh SameSite dan verifikasi origin; SQL injection oleh parameterisasi ORM.',
    'Hardening wajib: secret di env, secure headers, CORS daftar putih, cookie HttpOnly/Secure/SameSite, dan upload berjenjang (ukuran, tipe, isi, nama acak).',
    'Menyembunyikan tombol bukan keamanan; setiap endpoint diuji dengan permintaan tanpa sesi, sesi tanpa izin, dan payload yang dimodifikasi.'
  ]
});
