/* ============================================================
   Pelajaran Next.js — Bab 19: Authentication: Login, Session, dan JWT
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'authentication',
  title: 'Authentication: Login, Session, dan JWT',
  chapter: 'Database & Autentikasi',
  duration: '13–17 menit',
  intro: [
    'Bayangkan pintu gedung kantor: kartu identitas menyatakan siapa kamu — itulah <b>authentication</b> — sementara kartu akses menentukan lantai mana yang boleh kamu masuki — itulah <b>authorization</b>. Pada aplikasi Next.js, proses mengenali pengguna harus berlangsung di server, karena Server Component, Server Action, dan Route Handler semuanya perlu tahu siapa pemanggil sebelum menampilkan atau mengubah data apa pun.',
    'Masalah nyata di lapangan jarang berupa "login tidak bisa dibuat". Yang lebih sering jadi sumber insiden: token disimpan di <code>localStorage</code> sehingga satu celah XSS langsung mencuri seluruh sesi, kata sandi disimpan tanpa hash sehingga kebocoran database berarti kebocoran semua akun, pesan error yang tidak sengaja membocorkan email mana yang terdaftar, serta logout yang hanya menghapus cookie di browser sementara token lama masih hidup di server.',
    'Bab ini membedah alur authentication dari ujung ke ujung: login, register, dan logout dengan Server Action; perbandingan session stateful dan JWT; cookie HttpOnly, Secure, dan SameSite; hashing kata sandi dengan argon2 atau bcrypt; alur reset password dan verifikasi email; sampai OAuth/social login. Terakhir, kamu menimbang tiga jalur implementasi — Auth.js (NextAuth), Better Auth, dan custom — dengan fokus memahami alurnya, bukan sekadar menyalin perintah instalasi. Prasyarat: database dan ORM (bab sebelumnya) serta Server Actions.'
  ],
  objectives: [
    'Membedakan authentication dan authorization serta menempatkan pemeriksaannya di titik server yang tepat',
    'Membangun alur login, register, dan logout dengan Server Action dan cookie HttpOnly',
    'Memilih session stateful atau JWT berdasarkan kebutuhan pencabutan dan bentuk skalanya',
    'Menjelaskan hashing kata sandi dengan argon2/bcrypt beserta alur reset password dan verifikasi email',
    'Menelusuri alur OAuth/social login lalu memilih Auth.js, Better Auth, atau implementasi custom'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Authentication vs Authorization</h3><p><b>Authentication</b> menjawab "siapa kamu": membuktikan klaim identitas lewat kata sandi, token, sidik jari, atau tautan email. <b>Authorization</b> menjawab "apa yang boleh kamu lakukan": menentukan apakah identitas itu boleh membaca data karyawan, menghapus artikel, atau membuka panel admin. Keduanya berurutan dan tidak boleh tertukar — sesi yang sah belum berarti izin yang cukup (itulah inti bab 20).</p><p>Di App Router, keduanya diperiksa di <b>server</b>. Client Component boleh menyembunyikan tombol agar tampilan rapi, tetapi Server Action dan Route Handler tetap wajib memeriksa ulang, karena permintaan bisa dikirim langsung lewat curl tanpa melewati halamanmu. Klien untuk kenyamanan, server untuk keputusan.</p><table class="vocab"><tr><th>Aspek</th><th>Authentication</th><th>Authorization</th></tr><tr><td><b>Pertanyaan</b></td><td>Siapa kamu?</td><td>Apa yang boleh kamu lakukan?</td></tr><tr><td><b>Bukti</b></td><td>Kata sandi, token sesi, kode OTP, login sosial</td><td>Peran, izin, kepemilikan data</td></tr><tr><td><b>Tempat pemeriksaan</b></td><td>Login action, pembacaan cookie sesi</td><td>Di dalam action, halaman, dan route handler</td></tr><tr><td><b>Kegagalan</b></td><td>401 — belum login atau sesi tidak valid</td><td>403 — sudah login tetapi tidak berwenang</td></tr><tr><td><b>Contoh</b></td><td>Masuk dengan email dan kata sandi</td><td>Hanya ADMIN yang boleh menghapus karyawan</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Login dengan Server Action dan Cookie HttpOnly',
      lang: 'ts',
      output: false,
      code: `// app/(auth)/login/actions.ts
"use server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { verify } from "@node-rs/argon2"
import { prisma } from "@/lib/prisma"
import { createSessionToken, hashToken } from "@/lib/session"
const DUMMY_HASH =
  "$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHQ$0000000000000000000000000000000000000000000"

export async function login(prev: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "").toLowerCase().trim()
  const password = String(formData.get("password") ?? "")
  const user = await prisma.user.findUnique({ where: { email } })
  // akun tidak ada: jalankan hash palsu agar waktu respons seragam,
  // lalu kembalikan pesan yang sama — email tidak boleh bisa ditebak
  if (!user) {
    await verify(DUMMY_HASH, password)
    return { error: "Email atau kata sandi salah" }
  }
  const ok = await verify(user.passwordHash, password)
  if (!ok) return { error: "Email atau kata sandi salah" }
  // rotasi token: sesi baru dibuat, sesi lama tidak dipakai ulang
  const token = createSessionToken()
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId: user.id },
  })
  // Next 15: cookies() harus di-await; penulisan cookie hanya boleh
  // di Server Action atau Route Handler, bukan di Server Component
  const jar = await cookies()
  jar.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  })

  redirect("/dashboard")
}`,
      explain: [
        'Server Action menulis cookie lewat <code>await cookies()</code>; pada Next.js 15 API itu berbasis Promise. Cookie yang sama tidak bisa di-set dari Server Component karena komponen itu tidak memiliki akses ke objek respons.',
        'Pesan error selalu generik dan akun yang tidak ada tetap menjalankan hash palsu, sehingga penyerang tidak bisa membedakan "email terdaftar" dari "email tidak ada" lewat pesan maupun waktu respons.',
        '<code>redirect</code> melempar error khusus Next.js — jangan bungkus dengan try/catch yang menelannya, atau pengalihan akan batal.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Session Stateful vs JWT: Memilih Model Sesi</h3><p><b>Session stateful</b> menyimpan token acak di cookie dan mencatatnya di database atau Redis; server melakukan <i>lookup</i> tiap kali ada request. Keunggulannya jelas: sesi bisa <b>dicabut seketika</b> (logout semua perangkat, akun diblokir), data sesi selalu segar, dan token di cookie tidak membawa informasi apa pun. Biayanya: satu query tambahan per request dan kebutuhan penyimpanan bersama saat aplikasi dijalankan di banyak instance.</p><p><b>JWT</b> (JSON Web Token) membawa klaim pengguna yang sudah <b>ditandatangani</b> — bukan dienkripsi — sehingga server cukup memverifikasi tanda tangan tanpa menyimpan apa pun. Keunggulannya: stateless, hemat lookup, dan lintas layanan mudah berbagi token. Harganya: token yang sudah terbit <b>sulit dicabut</b> sebelum kedaluwarsa (butuh daftar blokir atau rotasi), klaim ikut terkirim tiap request sehingga cookie membengkak, dan setiap perubahan izin baru berlaku setelah token lama habis. Pola produksi yang umum: JWT berumur pendek (menit) plus <i>refresh token</i> yang disimpan server-side.</p>'
    },
    {
      type: 'example',
      title: 'Menandatangani dan Memverifikasi JWT dengan jose',
      lang: 'ts',
      output: false,
      code: `// lib/session-jwt.ts
import { SignJWT, jwtVerify } from "jose"
// kunci dari env AUTH_SECRET; jangan pernah hardcode di kode
const secret = new TextEncoder().encode(process.env.AUTH_SECRET)
export async function signSession(payload: {
  sub: string
  role: string
}) {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("15m") // klaim pendek: risiko kecil bila bocor
    .sign(secret)
}

export async function readSession(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"], // tolak algoritma lain — cegah penggantian alg
    })
    return payload
  } catch {
    return null // kedaluwarsa, rusak, atau ditandatangani pihak lain
  }
}`,
      explain: [
        'JWT hanya <b>ditandatangani</b>, bukan dienkripsi: siapa pun bisa membaca isinya dengan base64. Jangan pernah menaruh kata sandi, data pribadi, atau izin rahasia di dalam klaim.',
        'Daftar <code>algorithms</code> wajib dibatasi. Tanpa itu, penyerang bisa mencoba mengganti header <code>alg</code> menjadi <code>none</code> atau algoritma lemah — dikenal sebagai serangan <i>alg confusion</i>.',
        'Umur pendek 15 menit membatasi kerugian bila token dicuri; perpanjangan hidup ditangani refresh token yang tersimpan di server dan bisa dicabut.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Cookie sebagai Tempat Sesi: HttpOnly, Secure, SameSite</h3><p>Hampir semua aplikasi web menyimpan sesi di <b>cookie</b>, bukan di <code>localStorage</code>. Alasannya tiga: cookie dikirim otomatis oleh browser tiap request, bisa dibatasi lingkupnya, dan yang terpenting bisa diberi atribut keamanan. <b>HttpOnly</b> membuat cookie tidak terbaca oleh JavaScript — skrip XSS tidak dapat mencuri token. <b>Secure</b> memastikan cookie hanya dikirim lewat HTTPS. <b>SameSite=Lax</b> (nilai bawaan modern) menahan cookie pada request lintas situs yang berupa POST, sehingga menjadi lapisan pertama pertahanan CSRF; <code>Strict</code> lebih ketat tetapi memutus cookie saat pengguna datang dari tautan eksternal, sedangkan <code>None</code> hanya boleh dipakai bersama <code>Secure</code>.</p><p>Empat jebakan lifecycle yang sering terlewat: (1) <b>session fixation</b> — selalu buat token baru saat login, jangan memakai ulang token pra-login; (2) <b>logout yang setengah jalan</b> — hapus cookie <i>dan</i> catat sesi di server sebagai dicabut, kalau tidak token lama masih sah; (3) <b>rotasi kata sandi</b> — cabut seluruh sesi lain setelah kata sandi diganti atau reset; (4) <b>token di query string</b> — tautan reset password yang mengandung token akan tercatat di log server, riwayat browser, dan header <code>Referer</code>.</p>'
    },
    {
      type: 'example',
      title: 'Register, Verifikasi Email, dan Reset Password',
      lang: 'ts',
      output: false,
      code: `// app/(auth)/register/actions.ts
"use server"

import { hash } from "@node-rs/argon2"
import { randomBytes } from "crypto"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
const RegisterSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(10, "Minimal 10 karakter").max(128),
})
export async function register(prev: unknown, formData: FormData) {
  const parsed = RegisterSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  // argon2id: tahan GPU cracking; parameter memori wajib dijaga tinggi
  const passwordHash = await hash(parsed.data.password, {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  })
  await prisma.user.create({
    data: { email: parsed.data.email, passwordHash },
  })

  // token acak 32 byte; yang disimpan di database hanya hash-nya,
  // sehingga kebocoran database tidak menghasilkan tautan yang hidup
  const raw = randomBytes(32).toString("base64url")
  await prisma.verificationToken.create({
    data: {
      tokenHash: await hash(raw),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    },
  })
  await sendVerificationEmail(parsed.data.email, "/verify?token=" + raw)
  return { ok: true }
}`,
      explain: [
        'Zod menangkap bentuk input di server: validasi di form hanyalah umpan balik cepat, keputusan akhir tetap di sini. Pesan error dikembalikan sebagai objek, bukan dilempar, agar tampil rapi di form.',
        'Reset dan verifikasi memakai pola yang sama: token acak, <b>hash-nya</b> yang disimpan, masa berlaku pendek, sekali pakai. Setelah dikonsumsi, token dihapus — mencegah pemakaian ulang.',
        'Pesan "jika email terdaftar, kami sudah mengirim tautan" membuat alur reset tidak membocorkan keberadaan akun kepada pihak asing.'
      ]
    },
    {
      type: 'text',
      html: '<h3>OAuth, Social Login, dan Pilihan Library</h3><p><b>OAuth 2.0</b> dengan alur <i>authorization code</i> tidak pernah meminta kata sandi pengguna ke aplikasimu: browser dialihkan ke penyedia (Google, GitHub), pengguna menyetujui, lalu server menerima kode yang ditukar menjadi token di latar belakang. Dua parameter wajib: <b>state</b> (menangkal CSRF pada alur OAuth) dan <b>PKCE</b> (mencegah kode dicuri dan dipakai pihak lain). Setelah itu, keputusan kritis muncul: mengaitkan akun berdasarkan <b>email yang sudah diverifikasi penyedia</b> — mengaitkan berdasarkan email mentah tanpa verifikasi membuka pintu pengambilalihan akun.</p><p>Tiga jalur implementasi, satu pemahaman alur yang sama: <b>Auth.js (NextAuth v5)</b> paling matang di ekosistem Next.js — adapter database, puluhan provider, helper <code>auth()</code> yang bisa dipanggil di Server Component dan action; <b>Better Auth</b> berfokus sesi modern dengan plugin (2FA, passkey, organisasi) dan output yang mudah dikustomisasi; <b>custom</b> memberi kendali penuh tetapi membebanimu dengan rotasi token, proteksi fixation, dan pembaruan keamanan sendiri. Untuk produksi, pilih library yang sudah diaudit — dan tetap pahami tiap langkah alurnya agar kamu tahu apa yang sebenarnya dilindungi.</p>'
    },
    {
      type: 'example',
      title: 'Konfigurasi Auth.js dengan Provider Sosial dan Kredensial',
      lang: 'ts',
      output: false,
      code: `// lib/auth.ts
import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"
import { verify } from "@node-rs/argon2"
import { prisma } from "@/lib/prisma"
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google,
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(creds) {
        const user = await prisma.user.findUnique({
          where: { email: String(creds?.email ?? "").toLowerCase() },
        })
        if (!user) return null
        const ok = await verify(user.passwordHash, String(creds?.password ?? ""))
        return ok ? { id: user.id, email: user.email } : null
      },
    }),
  ],
  session: { strategy: "jwt" }, // "database" bila sesi wajib bisa dicabut
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = user.role // sekali saat login pertama
      return token
    },
  },
})`,
      explain: [
        'Auth.js menangani redirect, pertukaran kode, penulisan cookie, dan verifikasi tanda tangan. Yang tetap menjadi tugasmu: validasi kredensial, penautan akun, dan pemeriksaan izin di tiap action.',
        'Strategi <code>jwt</code> cocok untuk stateless; strategi <code>database</code> menyimpan sesi di tabel sehingga logout global dan pemblokiran akun langsung berlaku.',
        'Dipakai bersama <code>auth()</code> yang di-await: di Server Component untuk membaca pengguna, di Server Action untuk menolak pemanggilan tanpa sesi, dan di Route Handler untuk membalas 401.'
      ]
    },
    {
      type: 'tip',
      title: 'Fokus pada Alur, Bukan pada Pustaka',
      text: 'Siapkan satu lembar alur untuk setiap mekanisme: login kredensial (bandingkan hash → buat sesi → set cookie), OAuth (redirect → callback → tukar kode → tukar sesi), reset (token acak → hash disimpan → tautan sekali pakai). Ketika kamu pindah dari Auth.js ke Better Auth — atau sebaliknya — lembar ini tetap berlaku; hanya nama fungsi yang berganti.'
    },
    {
      type: 'warn',
      title: 'Empat Kebiasaan yang Membuat Sesi Mudah Dicuri',
      text: 'Jangan simpan token di <code>localStorage</code>/<code>sessionStorage</code> (XSS bisa membacanya); jangan memakai MD5, SHA-1, atau bcrypt dengan cost rendah untuk kata sandi (pakai argon2id atau bcrypt cost 12+); jangan menampilkan pesan "email tidak terdaftar" saat login gagal (memudahkan enumerasi akun); dan jangan menjadikan logout hanya sebagai penghapusan cookie di klien — cabut juga catatan sesinya di server, kalau tidak token lama tetap berlaku.'
    },
    {
      type: 'vocab',
      items: [
        ['Authentication', 'Proses membuktikan klaim identitas pengguna sebelum sistem mengenalinya.'],
        ['Authorization', 'Penentuan hak yang dimiliki identitas tersebut atas rute, data, dan aksi.'],
        ['Session', 'Catatan server-side yang menautkan token acak pada cookie dengan identitas pengguna.'],
        ['JWT', 'JSON Web Token: klaim berformat JSON yang ditandatangani kriptografis; terbaca semua orang, hanya tidak boleh diubah.'],
        ['HttpOnly', 'Atribut cookie yang menyembunyikannya dari JavaScript sehingga skrip XSS tidak dapat mencurinya.'],
        ['SameSite', 'Atribut cookie yang membatasi pengiriman lintas situs; Lax menjadi pertahanan CSRF dasar.'],
        ['Password hashing', 'Pengubahan kata sandi menjadi nilai satu-arah bersalt yang mahal dibalik.'],
        ['Argon2id', 'Algoritma hashing modern tahan GPU dengan parameter memori; pilihan default yang kuat untuk kata sandi.'],
        ['Session fixation', 'Serangan memakai sesi pra-login yang sudah diketahui; dicegah dengan rotasi token saat login.'],
        ['OAuth 2.0', 'Protokol delegasi otorisasi: pengguna menyetujui akses lewat penyedia tanpa menyerahkan kata sandi.'],
        ['PKCE', 'Ekstensi OAuth untuk alur kode pendek yang mencegah kode otorisasi dicuri dan dipakai ulang.'],
        ['Refresh token', 'Token berumur panjang yang ditukar menjadi akses pendek; disimpan server-side agar bisa dicabut.']
      ]
    }
  ],
  recap: [
    'Authentication mengenali siapa pengguna (401 bila gagal); authorization menentukan haknya (403 bila ditolak) — keduanya diperiksa di server.',
    'Sesi disimpan di cookie HttpOnly + Secure + SameSite, bukan di localStorage; logout wajib mencabut catatan sesi di server.',
    'Session stateful mudah dicabut tetapi butuh lookup; JWT stateless tetapi sulit dicabut — pola umumnya JWT pendek plus refresh token server-side.',
    'Kata sandi di-hash dengan argon2id/bcrypt berparameter; token reset/verifikasi disimpan dalam bentuk hash dan berlaku sekali pakai.',
    'OAuth memakai alur authorization code dengan state dan PKCE, lalu menautkan akun hanya pada email yang sudah diverifikasi.',
    'Auth.js, Better Auth, atau custom: pilih berdasarkan kebutuhan, tetapi pahami alurnya agar keputusan keamanan tetap milikmu.'
  ]
});
