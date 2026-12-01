/* ============================================================
   Pelajaran Nuxt — 22: OAuth, JWT & Proteksi Route
   (Roadmap Level 7 — bab Autentikasi)
   ============================================================ */
'use strict';

window.NUXT_LESSONS = window.NUXT_LESSONS || [];

window.NUXT_LESSONS.push({
  id: 'oauth-jwt',
  title: 'OAuth, JWT & Proteksi Route',
  chapter: 'Autentikasi',
  duration: '20 menit',
  intro: [
    'Pelajaran 21 membangun login dengan sesi di server: ada satu catatan di database, dan cookie hanyalah tanda pengunjuknya. Pola kedua yang tidak kalah umum adalah <b>token yang membawa sendiri datanya</b> — JSON Web Token (JWT) — plus cara login tanpa mengetik ulang kata sandi lewat pihak ketiga seperti GitHub atau Google melalui OAuth.',
    'JWT bekerja berbeda: server menandatangani bagian payload, lalu siapa pun yang menerima token bisa memverifikasi tanda tangannya tanpa bertanya ke database. Keuntungannya kecepatan dan skala; harganya adalah <b>token yang sulit dicabut begitu dikeluarkan</b>, sehingga masa berlaku <code>exp</code> dan strategi penyimpanan menjadi bagian penting dari desain.',
    'Pelajaran ini merangkum tiga hal sekaligus: membandingkan cookie sesi dengan Bearer token, menandatangani dan memverifikasi JWT di server route Nuxt, serta menyalurkan alur OAuth authorization code dari redirect ke provider sampai callback yang menyimpan token. Penutupnya adalah proteksi route berbasis peran dan peta keamanan XSS versus CSRF.'
  ],
  objectives: [
    'Membandingkan cookie sesi dan Bearer token beserta konsekuensi penyimpanannya di cookie httpOnly maupun useState',
    'Menjelaskan struktur JWT — header, payload, signature — lalu menandatangani dan memverifikasinya di server route memakai node:crypto',
    'Menjalankan alur OAuth authorization code lewat server route: redirect ke provider, callback yang menukar code, dan penyimpanan token',
    'Menegakkan proteksi route berbasis peran dengan middleware serta mengenali perbedaan ancaman XSS dan CSRF'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dua cara membawa identitas: cookie sesi dan Bearer token</h3><p><b>Cookie sesi</b> dan <b>Bearer token</b> menyelesaikan masalah yang sama — memberi tahu server siapa pengirimnya — tetapi berbeda dalam cara disimpan, dikirim, dan dicabut. Cookie diatur oleh server lewat header <code>Set-Cookie</code> lalu dikirimkan otomatis oleh browser; token diserahkan ke klien dan dikirim manual lewat header <code>Authorization</code>.</p><table><thead><tr><th>Aspek</th><th>Cookie sesi</th><th>Bearer token (JWT)</th></tr></thead><tbody><tr><td><b>Tempat disimpan</b></td><td>Cookie browser, diatur server</td><td>Cookie, localStorage, atau memori aplikasi</td></tr><tr><td><b>Cara dikirim</b></td><td>Otomatis pada tiap request</td><td>Manual lewat header <code>Authorization: Bearer …</code></td></tr><tr><td><b>Verifikasi</b></td><td>Server mencari sesi di basis data</td><td>Server cukup memeriksa tanda tangan</td></tr><tr><td><b>Pencabutan</b></td><td>Mudah: hapus catatan sesi</td><td>Sulit: token tetap sah sampai <code>exp</code></td></tr><tr><td><b>Risiko utama</b></td><td>CSRF bila cookie dikirim sembarang</td><td>XSS bila token dibaca JavaScript</td></tr><tr><td><b>Cocok untuk</b></td><td>Aplikasi web satu domain</td><td>API lintas domain, klien non-browser</td></tr></tbody></table><p>Untuk aplikasi Nuxt yang hanya dilayani satu situs, rekomendasi praktisnya: <b>JWT tetap disimpan di cookie httpOnly</b>, sehingga Anda mendapat kecepatan verifikasi tanpa membuka token ke script halaman. Pola Bearer murni dipakai bila ada klien lain — aplikasi ponsel atau layanan pihak ketiga — yang ikut memakai API yang sama.</p>'
    },
    {
      type: 'example',
      title: 'Menandatangani dan memverifikasi JWT dengan node:crypto',
      lang: 'typescript',
      output: false,
      code: `# server/utils/jwt.ts
import { createHmac, timingSafeEqual } from 'node:crypto'

const ALGORITMA = 'sha256'

function tandaTangan(bagian: string, rahasia: string): string {
  return createHmac(ALGORITMA, rahasia).update(bagian).digest('base64url')
}

export function buatToken(payload: Record<string, unknown>, rahasia: string, detik: number): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const isi = Buffer.from(JSON.stringify({ ...payload, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + detik })).toString('base64url')
  const tanda = tandaTangan(header + '.' + isi, rahasia)
  return header + '.' + isi + '.' + tanda
}

export function verifikasiToken(token: string, rahasia: string): Record<string, unknown> | null {
  const bagian = token.split('.')
  if (bagian.length !== 3) return null
  const [header, isi, tanda] = bagian
  const hitungUlang = tandaTangan(header + '.' + isi, rahasia)
  // perbandingan waktu konstan agar rahasia tidak bocor lewat selisih waktu
  const cocok = hitungUlang.length === tanda.length &&
    timingSafeEqual(Buffer.from(hitungUlang), Buffer.from(tanda))
  if (!cocok) return null
  const isiJson = JSON.parse(Buffer.from(isi, 'base64url').toString())
  if (typeof isiJson.exp !== 'number' || isiJson.exp < Math.floor(Date.now() / 1000)) return null
  return isiJson
}`,
      explain: [
        'JWT hanya di-encode dengan base64url, bukan dienkripsi — siapa pun bisa membaca isi payload, jadi <b>tidak boleh ada rahasia di dalamnya</b>; yang dijaga adalah keutuhannya lewat signature.',
        'Verifikasi menghitung ulang HMAC dari bagian header dan payload, lalu membandingkan dengan signature yang diterima; <code>timingSafeEqual</code> dipakai agar perbedaan waktu respons tidak membocorkan jawaban benar per karakter.',
        'Field <code>exp</code> diperiksa di sisi server pada tiap permintaan — inilah alasan token tidak perlu disimpan di mana pun: masa berlakunya sudah tertulis di dalam token sendiri.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Anatomi JWT: header, payload, signature</h3><p>Sebuah JWT adalah tiga string dipisah titik: <code>header.payload.signature</code>. Ketiganya ditulis dengan base64url — format mirip base64 yang aman untuk URL — sehingga token bisa ditempel di query maupun header tanpa karakter khusus.</p><table><thead><tr><th>Bagian</th><th>Isi</th><th>Dibaca oleh</th></tr></thead><tbody><tr><td><b>Header</b></td><td>Algoritma (<code>HS256</code>) dan tipe token</td><td>Penerima, untuk tahu cara memverifikasi</td></tr><tr><td><b>Payload</b></td><td>Klaim: <code>sub</code>, <code>role</code>, <code>iat</code>, <code>exp</code></td><td>Semua pihak — ingat, tidak terenkripsi</td></tr><tr><td><b>Signature</b></td><td>HMAC dari header + payload dengan rahasia server</td><td>Hanya pihak yang punya rahasia</td></tr></tbody></table><p>Klaim yang lazim: <code>sub</code> (id pengguna), <code>role</code> (peran), <code>iat</code> (waktu terbit, detik sejak epoch), dan <code>exp</code> (waktu kedaluwarsa). Nuxt menyediakan utilitas auto-import di server seperti <code>getCookie</code> dan <code>setCookie</code>; untuk JWT cukup memakai <code>node:crypto</code> bawaan Node, tanpa dependensi tambahan. Alternatif populer adalah pustaka <code>jose</code> bila nanti butuh RSA atau dukungan JWKS.</p>'
    },
    {
      type: 'example',
      title: 'Server route login: terima kredensial, kirim token sebagai cookie httpOnly',
      lang: 'typescript',
      output: false,
      code: `# server/api/auth/login.ts
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ email: string; sandi: string }>(event)
  const pengguna = await cariPengguna(body.email)
  if (!pengguna) throw createError({ statusCode: 401, statusMessage: 'Email atau kata sandi salah' })

  const garam = Buffer.from(pengguna.sandi.split('.')[1], 'hex')
  const tebak = scryptSync(body.sandi, garam, 64)
  const asli = Buffer.from(pengguna.sandi.split('.')[0], 'hex')
  if (tebak.length !== asli.length || !timingSafeEqual(tebak, asli)) {
    throw createError({ statusCode: 401, statusMessage: 'Email atau kata sandi salah' })
  }

  const rahasia = useRuntimeConfig().jwtSecret
  const token = buatToken({ sub: pengguna.id, role: pengguna.role }, rahasia, 60 * 60 * 2)

  setCookie(event, 'token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 2
  })

  return { id: pengguna.id, nama: pengguna.nama, role: pengguna.role }
})`,
      explain: [
        'Token tidak pernah dikirim di badan respons — ia tinggal di cookie <code>httpOnly</code> yang hanya dibaca jaringan dan browser, sehingga script halaman tidak dapat mengambilnya lewat <code>document.cookie</code>.',
        '<code>sameSite: lax</code> menahan cookie pada permintaan lintas situs sehingga serangan CSRF klasik ke endpoint mutasi tidak lagi membawa kredensial; <code>secure</code> memaksa HTTPS di produksi.',
        'Kata sandi di-hash dengan scrypt plus garam, dan durasi token dibatasi dua jam — cookie kedaluwarsa dan token kedaluwarsa berjalan seiring, sehingga sesi tidak hidup selamanya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Di mana token disimpan: cookie httpOnly versus useState</h3><p>Pertanyaan paling sering muncul setelah token jadi: disimpan di mana? <code>useState</code> memang terasa alami karena sudah reaktif dan SSR-safe, tetapi ada perbedaan mendasar antara <b>menyimpan rahasia</b> dan <b>menyimpan tampilan</b>.</p><table><thead><tr><th>Tempat penyimpanan</th><th>Aman dari script</th><th>Ikut terkirim ke browser</th><th>Putuskan bila…</th></tr></thead><tbody><tr><td><b>Cookie httpOnly</b></td><td>Ya — tidak terbaca <code>document.cookie</code></td><td>Ya, sebagai cookie</td><td>Ini pilihan bawaan untuk JWT aplikasi web</td></tr><tr><td><b>Cookie biasa</b></td><td>Tidak</td><td>Ya</td><td>Token memang harus dibaca sisi klien</td></tr><tr><td><b>localStorage</b></td><td>Tidak</td><td>Tidak otomatis</td><td>Klien lintas domain non-browser</td></tr><tr><td><b>useState</b></td><td>Tidak</td><td>Ya, dalam payload SSR</td><td>Hanya untuk data tampilan seperti nama dan peran</td></tr></tbody></table><p>Pola yang benar: <b>JWT hidup di cookie httpOnly</b>, sedangkan <code>useState(\'user\')</code> hanya menampung salinan ringan — id, nama, peran — hasil dari <code>useFetch(\'/api/auth/me\')</code>. Server route <code>/api/auth/me</code> membaca cookie, memverifikasi token, lalu mengembalikan profil; begitu cookie dihapus saat logout, state pun tinggal dikosongkan.</p>'
    },
    {
      type: 'example',
      title: 'Membaca token dari cookie dan menyiapkan sesi di server',
      lang: 'typescript',
      output: false,
      code: `# server/api/auth/me.ts
export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'token')
  if (!token) return { pengguna: null }

  const rahasia = useRuntimeConfig().jwtSecret
  const isi = verifikasiToken(token, rahasia)
  if (!isi) {
    // token rusak atau kedaluwarsa: hapus agar browser tidak terus membawanya
    setCookie(event, 'token', '', { httpOnly: true, path: '/', maxAge: 0 })
    throw createError({ statusCode: 401, statusMessage: 'Sesi berakhir, silakan masuk kembali' })
  }

  const pengguna = await cariPenggunaId(String(isi.sub))
  if (!pengguna) throw createError({ statusCode: 401, statusMessage: 'Pengguna tidak ditemukan' })

  // daftarkan peran dan klaim lain agar siap dipakai middleware
  return {
    pengguna: { id: pengguna.id, nama: pengguna.nama, email: pengguna.email, role: pengguna.role }
  }
})`,
      explain: [
        'Ketidakhadiran cookie dan token yang gagal diverifikasi dibedakan: yang pertama respons normal <code>{ pengguna: null }</code>, yang kedua error 401 — klien cukup menampilkan tombol masuk tanpa menampilkan pesan galat yang menakut-nakuti.',
        'Cookie kedaluwarsa dihapus langsung di respons verifikasi gagal supaya browser tidak terus mengirim potongan token mati pada tiap request berikutnya.',
        'Mengambil ulang profil dari basis data — bukan mempercayai seluruh isi payload — membuat perubahan nama atau peran langsung tercermin tanpa menunggu token baru diterbitkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Alur OAuth authorization code dalam lima langkah</h3><p><b>OAuth 2.0 authorization code</b> membiarkan pengguna login di provider (GitHub, Google, dan lainnya) tanpa pernah menyerahkan kata sandi ke aplikasi kita. Nuxt menjalankan dua langkah server — memulai dan menukar code — lewat server route, karena hanya server yang boleh menyimpan <code>client_secret</code>.</p><ol><li><b>Klik "Masuk dengan GitHub"</b> — halaman memanggil <code>/api/auth/github?redirect=/dasbor</code>, server mengarahkan browser ke URL otorisasi provider membawa <code>client_id</code> dan <code>state</code> acak.</li><li><b>Provider meminta izin</b> — pengguna menekan izin di halaman GitHub, lalu browser diarahkan kembali ke <code>/api/auth/github/callback</code> membawa <code>code</code> sekali pakai dan <code>state</code> yang sama.</li><li><b>Callback menukar code</b> — server mengirim <code>code</code> beserta <code>client_secret</code> langsung ke token endpoint provider, dan menerima access token. <code>client_secret</code> tidak pernah menyentuh browser.</li><li><b>Profil diambil lalu akun dicocokkan</b> — server memanggil API profil provider, mencari pengguna dengan email yang sama, atau membuat akun baru bila belum ada.</li><li><b>JWT diterbitkan</b> — token ditandatangani sendiri oleh Nuxt dan disimpan di cookie httpOnly, lalu pengguna diarahkan ke <code>redirect</code> yang tadi dibawa.</li></ol><p>Parameter <code>state</code> yang acak wajib disimpan sementara (misalnya di cookie) dan dicocokkan saat callback — inilah penghalang serangan <b>login CSRF</b>, di mana penyerang membujuk korban menyelesaikan alur login atas nama penyerang.</p>'
    },
    {
      type: 'example',
      title: 'Server route OAuth: mulai alur, lalu callback menukar code',
      lang: 'typescript',
      output: false,
      code: `# server/api/auth/github.ts
export default defineEventHandler((event) => {
  const { githubClientId, oauthScopes } = useRuntimeConfig()
  const tujuan = getQuery(event).redirect || '/dasbor'
  const state = randomBytes(16).toString('hex')

  setCookie(event, 'oauth_state', state, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 600 })
  setCookie(event, 'oauth_redirect', String(tujuan), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 600 })

  const url = 'https://github.com/login/oauth/authorize' +
    '?client_id=' + githubClientId +
    '&scope=' + oauthScopes +
    '&state=' + state
  return sendRedirect(event, url, 302)
})

# server/api/auth/github/callback.ts
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const stateCookie = getCookie(event, 'oauth_state')
  if (!stateCookie || query.state !== stateCookie) {
    throw createError({ statusCode: 400, statusMessage: 'State OAuth tidak cocok' })
  }

  const { githubClientId, githubSecret } = useRuntimeConfig()
  const token = await $fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: { client_id: githubClientId, client_secret: githubSecret, code: query.code }
  })

  const profil = await $fetch('https://api.github.com/user', {
    headers: { Authorization: 'Bearer ' + token.access_token, 'User-Agent': 'nuxt-tutorial' }
  })

  const pengguna = await cocokkanAtauBuatPengguna(profil)
  const jwt = buatToken({ sub: pengguna.id, role: pengguna.role }, useRuntimeConfig().jwtSecret, 7200)
  setCookie(event, 'token', jwt, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 7200 })

  const tujuan = getCookie(event, 'oauth_redirect') || '/dasbor'
  clearCookie(event, 'oauth_state')
  clearCookie(event, 'oauth_redirect')
  return sendRedirect(event, tujuan, 302)
})`,
      explain: [
        'Seluruh pertukaran rahasia — <code>client_secret</code> dan access token provider — terjadi di server route; browser hanya melihat redirect, sehingga kode sisi klien tidak pernah menyimpan kredensial apa pun.',
        '<code>state</code> dibuat acak saat mulai dan dicocokkan saat callback; tanpa pemeriksaan ini, penyerang dapat memulai alur lalu menempelkan akunnya ke sesi korban yang sedang login.',
        'Tujuan akhir dibaca dari cookie <code>oauth_redirect</code> yang sudah disimpan sejak awal — bukan langsung dari query callback — supaya parameter yang tiba dari provider tidak bisa mengarahkan pengguna ke domain lain.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Proteksi route: dari login ke peran admin</h3><p>Setelah identitas tersedia, langkah berikutnya menentukan <b>siapa boleh masuk ke mana</b>. Nuxt menyediakan route middleware yang berjalan sebelum halaman dirender, baik di server (SSR) maupun di klien (navigasi SPA) — pemeriksaan yang sama berlaku di kedua sisi.</p><p>Pola tiga lapis yang lazim: (1) middleware global <code>auth</code> memaksa login untuk seluruh rute yang ditandai <code>requiresAuth</code>; (2) middleware <code>role</code> membandingkan <code>user.role</code> dengan peran yang diminta halaman; (3) server route tetap memeriksa ulang peran sebelum mutasi data, karena middleware bisa dilewati oleh siapa pun yang memanggil <code>/api/*</code> langsung. Untuk tujuan kembali setelah login, lampirkan <code>?redirect=</code> pada URL login, lalu gunakan <code>navigateTo(url, { replace: true })</code> agar halaman login tidak tertinggal di riwayat browser.</p>'
    },
    {
      type: 'example',
      title: 'Middleware peran dan kembalinya pengguna ke halaman semula',
      lang: 'typescript',
      output: false,
      code: `# app/middleware/auth.global.ts
export default defineNuxtRouteMiddleware((to) => {
  const pengguna = useState('user')
  const perluLogin = to.matched.some((r) => r.meta.requiresAuth)
  if (!perluLogin) return

  const tujuan = '/login?redirect=' + encodeURIComponent(to.fullPath)
  if (!pengguna.value) return navigateTo(tujuan)

  const peranWajib = to.meta.peran as string | undefined
  if (peranWajib && pengguna.value.role !== peranWajib) {
    return navigateTo('/403', { replace: true })
  }
})

# app/pages/login.vue — mengembalikan pengguna ke halaman asal
<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const email = ref('')
const sandi = ref('')
const galat = ref('')

async function masuk() {
  galat.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { email: email.value, sandi: sandi.value } })
    await refreshNuxtData()
    const tujuan = typeof route.query.redirect === 'string' ? route.query.redirect : '/dasbor'
    // replace: halaman login tidak ikut tersimpan di riwayat
    await navigateTo(tujuan, { replace: true })
  } catch {
    galat.value = 'Email atau kata sandi salah'
  }
}
</script>`,
      explain: [
        'Middleware global memakai <code>to.matched</code> agar keputusan login dibuat dari metadata halaman tujuan, bukan dari daftar rute yang panjang dan gampang terlupa saat halaman baru ditambahkan.',
        '<code>navigateTo(..., { replace: true })</code> menggantikan entri riwayat, sehingga tombol kembali setelah login tidak membawa pengguna ke form yang sudah usang.',
        'Pemeriksaan peran dihormati dua kali — di middleware untuk kenyamanan, di server route untuk keamanan — karena hanya lapisan server yang benar-benar tidak bisa dibodohi klien.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Peta keamanan: XSS, CSRF, dan jebakan yang sering terlewat</h3><p>Dua kelas serangan paling relevan dengan topik ini adalah <b>XSS</b> (Cross-Site Scripting) dan <b>CSRF</b> (Cross-Site Request Forgery). Keduanya menyerang token dari arah berbeda, sehingga penangkalnya pun berbeda.</p><table><thead><tr><th>Ancaman</th><th>Cara kerja</th><th>Penangkal utama</th></tr></thead><tbody><tr><td><b>XSS</b></td><td>Script jahat tertanam di halaman lalu membaca token dari penyimpanan klien</td><td>Cookie httpOnly, sanitasi input, CSP, hindari <code>v-html</code></td></tr><tr><td><b>CSRF</b></td><td>Situs lain memicu request yang cookie-nya ikut terkirim otomatis</td><td><code>sameSite</code>, token CSRF, verifikasi origin</td></tr><tr><td><b>Open redirect</b></td><td>Parameter <code>?redirect=</code> diarahkan ke domain penyerang</td><td>Validasi tujuan: hanya path relatif yang diawali <code>/</code></td></tr><tr><td><b>Token bocor</b></td><td>Rahasia tertulis di payload yang hanya di-encode</td><td>Jangan simpan rahasia apa pun di dalam JWT</td></tr></tbody></table><p>Dua aturan praktis yang sering terlewat: pertama, <b>jangan pernah menaruh rahasia di payload JWT</b> — API key internal, hash kata sandi, atau data kartu harus tinggal di server, bukan ikut berputar ke klien. Kedua, validasi parameter <code>redirect</code> dengan aturan sederhana: hanya menerima yang diawali satu garis miring dan tidak mengandung <code>//</code>, supaya <code>?redirect=//evil.example</code> yang terlihat relatif tetap ditolak.</p>'
    },
    {
      type: 'live',
      title: 'Simulasi: membandingkan cookie sesi dan JWT, lalu menuntaskan alur OAuth',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .cols { display: flex; gap: 10px; flex-wrap: wrap; }
  .card { flex: 1; min-width: 250px; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
  .modes { display: flex; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; }
  .modes button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; }
  .modes button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .panel { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px; min-height: 132px; font-size: 12px; line-height: 1.55; color: #334155; }
  .panel b { color: #0f172a; }
  .tag { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 10.5px; font-weight: 700; }
  .t-ok { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
  .t-bad { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
  .steps { display: flex; flex-direction: column; gap: 6px; }
  .steps button { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 7px 10px; font-size: 12px; text-align: left; cursor: pointer; color: #0f172a; }
  .steps button.done { border-color: #22c55e; background: #f0fdf4; color: #15803d; font-weight: 700; }
  .steps button.next { border-color: #2563eb; box-shadow: inset 0 0 0 1px #2563eb; }
  .steps button.wrong { border-color: #ef4444; background: #fef2f2; }
  .note { margin-top: 8px; font-size: 11.5px; color: #475569; min-height: 30px; }
  .foot { margin-top: 10px; font-size: 11.5px; background: #0f172a; color: #94a3b8; padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>A. Pilih tempat menyimpan token lalu bandingkan risikonya</h3>
<div class="modes" id="mode">
  <button data-m="sesi" class="on">Cookie sesi</button>
  <button data-m="jwt">JWT cookie httpOnly</button>
  <button data-m="ls">JWT di localStorage</button>
  <button data-m="state">JWT di useState</button>
</div>
<div class="panel" id="panelA"></div>
<h3 style="margin-top:12px">B. Klik langkah OAuth sesuai urutan yang benar</h3>
<div class="cols">
  <div class="card">
    <div class="steps" id="steps">
      <button data-i="0">1. Halaman memanggil /api/auth/github?redirect=/dasbor</button>
      <button data-i="1">2. Server membaca token dari cookie dan memverifikasi signature</button>
      <button data-i="2">3. Browser diarahkan ke URL otorisasi GitHub dengan state acak</button>
      <button data-i="3">4. Callback menukar code + client_secret di server</button>
      <button data-i="4">5. JWT dipasang di cookie httpOnly, lalu redirect ke tujuan</button>
    </div>
  </div>
  <div class="card">
    <div class="note" id="note">Urutan dimulai dari langkah 1. Perhatikan bahwa dua langkah rahasia dikerjakan server.</div>
    <div style="margin-top:8px">Status alur: <span class="tag t-bad" id="status">belum dimulai</span></div>
  </div>
</div>
<div class="foot" id="foot">Sudah dicoba: <b>0 dari 9 langkah</b> — bandingkan empat tempat penyimpanan, lalu susun lima langkah OAuth.</div>
<script>
  var modeNow = 'sesi';
  var seenMode = {};
  var seenStep = {};
  var nextStep = 0;
  var ORDER = [0, 2, 3, 4, 1];

  var DESC = {
    sesi: ['Cookie sesi', 't-ok', 'Server menyimpan catatan di basis data; cookie hanya berisi kunci acak. <b>Pencabutan mudah</b> — hapus catatannya. Verifikasi selalu butuh satu pencarian, dan CSRF perlu penghalang tambahan.'],
    jwt: ['JWT cookie httpOnly', 't-ok', 'Server menandatangani payload, browser membawa token tanpa bisa dibaca script. <b>Verifikasi tanpa basis data</b>, CSRF tertahan <code>sameSite</code>, dan XSS tidak bisa mencuri token.'],
    ls: ['JWT di localStorage', 't-bad', 'Token terbaca oleh script mana pun di halaman. Satu celah XSS berarti seluruh sesi jatuh ke tangan penyerang — <b>dan token baru baru dikeluarkan setelah kedaluwarsa</b>.'],
    state: ['JWT di useState', 't-bad', 'Isi state ikut ter-serialisasi ke payload halaman dan mudah terbaca dari sumber HTML. <b>useState layak untuk nama dan peran</b>, bukan untuk membawa kredensial.']
  };

  function renderA() {
    var d = DESC[modeNow];
    document.getElementById('panelA').innerHTML =
      '<span class="tag ' + d[1] + '">' + d[0] + '</span><br><br>' + d[2];
    var btns = document.querySelectorAll('#mode button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].className = btns[i].getAttribute('data-m') === modeNow ? 'on' : '';
    }
  }

  var modeBtns = document.querySelectorAll('#mode button');
  for (var m = 0; m < modeBtns.length; m++) {
    modeBtns[m].onclick = function () {
      modeNow = this.getAttribute('data-m');
      seenMode[modeNow] = true;
      renderA();
      perbarui();
    };
  }

  function renderB() {
    var btns = document.querySelectorAll('#steps button');
    for (var i = 0; i < btns.length; i++) {
      var idx = Number(btns[i].getAttribute('data-i'));
      var pos = ORDER.indexOf(idx);
      btns[i].className = '';
      if (seenStep[idx]) btns[i].className = 'done';
      else if (pos === nextStep) btns[i].className = 'next';
    }
    var st = document.getElementById('status');
    var note = document.getElementById('note');
    if (nextStep === ORDER.length) {
      st.className = 'tag t-ok';
      st.textContent = 'alur tuntas';
      note.innerHTML = 'Kelima langkah benar. Perhatikan <b>client_secret dan pertukaran code tidak pernah lewat browser</b> — hanya redirect yang terlihat.';
    } else {
      st.className = 'tag t-bad';
      st.textContent = 'langkah ' + (nextStep + 1) + ' dari 5';
    }
  }

  var stepBtns = document.querySelectorAll('#steps button');
  for (var s = 0; s < stepBtns.length; s++) {
    stepBtns[s].onclick = function () {
      var idx = Number(this.getAttribute('data-i'));
      if (seenStep[idx]) return;
      if (ORDER[nextStep] === idx) {
        seenStep[idx] = true;
        nextStep++;
        this.className = 'done';
        document.getElementById('note').innerHTML =
          'Benar. Langkah berikutnya menunggu — perhatikan bagian mana yang dijalankan server.';
      } else {
        var asli = this;
        this.className = 'wrong';
        setTimeout(function () { renderB(); }, 550);
      }
      perbarui();
      renderB();
    };
  }

  function perbarui() {
    var a = 0, k;
    for (k in seenMode) if (seenMode[k]) a++;
    var b = 0;
    for (k in seenStep) if (seenStep[k]) b++;
    var n = a + b;
    document.getElementById('foot').innerHTML =
      'Sudah dicoba: <b>' + n + ' dari 9 langkah</b> — ' +
      (n === 9 ? 'empat penyimpanan dan lima langkah OAuth sudah seluruhnya dieksplorasi.'
               : 'bandingkan empat tempat penyimpanan, lalu susun lima langkah OAuth.');
  }

  renderA();
  renderB();
</script>
</body>
</html>`,
      hint: 'Jajaki keempat tombol penyimpanan token agar muncul perbandingan risikonya, lalu klik lima langkah OAuth menurut urutan yang benar sampai indikatornya berubah hijau.'
    },
    {
      type: 'tip',
      title: 'Tiga keputusan kecil yang menentukan keamanan autentikasi',
      text: '<ol><li><b>Simpan JWT di cookie httpOnly</b> dengan <code>sameSite: lax</code> dan <code>secure</code> di produksi — Anda tetap mendapat kecepatan verifikasi tanpa membuka token ke script halaman.</li><li><b>Batasi masa hidup token</b> ke dua jam ke bawah, lalu terbitkan ulang diam-diam saat pengguna masih aktif; token setahun adalah sesi yang tidak pernah benar-benar berakhir.</li><li><b>Validasi <code>?redirect=</code> di dua tempat</b> — saat menyimpan maupun saat mengembalikan pengguna — dan selalu pakai <code>navigateTo(url, { replace: true })</code> agar halaman login tidak menumpuk di riwayat.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Empat jebakan yang paling sering muncul di OAuth dan JWT',
      text: '<ul><li><b>Menyimpan rahasia di payload JWT.</b> Payload hanya di-encode dengan base64url — siapa pun dapat membacanya dalam beberapa detik. Simpan id dan peran saja, rahasia tetap di server.</li><li><b>Mempercayai <code>sub</code> tanpa memeriksa signature.</b> Menguraikan token lalu membaca <code>sub</code> adalah membuka surat tanpa memeriksa stempelnya; signature diverifikasi lebih dulu, isi dibaca sesudahnya.</li><li><b>Melewatkan pemeriksaan <code>state</code> di callback OAuth.</b> Tanpa state yang cocok, alur login bisa dipicu dari luar dan mengikat akun penyerang ke sesi korban.</li><li><b>Menerima <code>?redirect=</code> apa adanya.</b> <code>//evil.example</code> atau <code>https://evil.example</code> lolos bila hanya dicek tidak kosong; terima path yang diawali <code>/</code> tunggal dan tanpa <code>//</code> saja.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['JWT (JSON Web Token)', 'Token berformat tiga bagian dipisah titik yang membawa klaim ter-encode dan ditandatangani server sehingga bisa diverifikasi tanpa basis data.'],
        ['Header, payload, signature', 'Tiga bagian JWT: metadata algoritma, klaim seperti sub dan exp, lalu HMAC dari keduanya yang menjamin keutuhan isi.'],
        ['exp (expiration time)', 'Klaim berisi detik sejak epoch yang menentukan kapan token berakhir; wajib diperiksa server pada tiap verifikasi.'],
        ['base64url', 'Variasi base64 yang aman untuk URL dan digunakan seluruh bagian JWT tanpa karakter khusus seperti tanda plus atau garis miring.'],
        ['OAuth 2.0', 'Kerangka izin yang membiarkan pengguna memberi aplikasi akses terbatas lewat provider tanpa menyerahkan kata sandi.'],
        ['Authorization code', 'Kode sekali pakai yang dikirim ke callback setelah pengguna menyetujui izin; ditukar server dengan access token.'],
        ['state', 'Nilai acak yang dibawa bolak-balik untuk memastikan respons callback benar-benar berasal dari permintaan yang kita mulai.'],
        ['Cookie httpOnly', 'Cookie yang ditandai agar tidak terbaca JavaScript sehingga token terselamatkan bila terdapat celah XSS.'],
        ['XSS (Cross-Site Scripting)', 'Suntikan script jahat ke halaman; penangkal utamanya cookie httpOnly, sanitasi input, dan menghindari v-html pada konten pengguna.'],
        ['CSRF (Cross-Site Request Forgery)', 'Serangan yang memanfaatkan cookie terkirim otomatis agar permintaan dari situs lain ikut terautentikasi; ditahan oleh sameSite dan token CSRF.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat <code>server/utils/jwt.ts</code> dengan fungsi <code>buatToken</code> dan <code>verifikasiToken</code>, lalu buktikan bahwa mengubah satu karakter pada payload membuat verifikasi gagal.</li><li>Tambahkan route <code>/api/auth/me</code> yang membaca cookie <code>token</code>, memverifikasinya, dan mengembalikan profil; hubungkan hasilnya ke <code>useState(\'user\')</code> dari sebuah komposabel <code>useAuth()</code>.</li><li>Jalankan alur OAuth GitHub sungguhan (atau tiruan dengan provider mock) sampai callback berhasil menaruh cookie httpOnly, lalu amati keduanya di tab Network: tidak ada token yang muncul di badan respons.</li><li><b>Checkpoint:</b> kamu bisa menjelaskan perbedaan cookie sesi dan Bearer token, menyusun struktur JWT beserta <code>exp</code>, menandatangani serta memverifikasi token di server route, menalankan alur OAuth lima langkah, dan menunjukkan bagaimana middleware peran serta penjagaan XSS dan CSRF melindungi aplikasi.</li></ol>'
    }
  ],
  recap: [
    '<b>Cookie sesi dan Bearer token membawa identitas dengan cara berbeda</b>: sesi dicatat server dan mudah dicabut, JWT diverifikasi sendiri oleh penerima tanpa basis data.',
    'JWT terdiri dari <b>header, payload, dan signature</b>; payload hanya di-encode sehingga rahasia tidak boleh ada di dalamnya, dan <code>exp</code> diperiksa server pada tiap verifikasi.',
    'OAuth authorization code menyelesaikan dua langkah rahasia di server route — mulai alur dengan <code>state</code> acak, lalu menukar <code>code</code> — sebelum JWT dipasang di cookie httpOnly.',
    'Proteksi route bertumpuk: <code>defineNuxtRouteMiddleware</code> memeriksa login dan <code>user.role</code>, server route memeriksa ulang, dan <code>navigateTo(url, { replace: true })</code> mengembalikan pengguna tanpa menumpuk riwayat.'
  ]
});
