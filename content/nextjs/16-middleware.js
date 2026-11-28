/* ============================================================
   Pelajaran Next.js — Bab 16: Middleware dan Proxy
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'middleware',
  title: 'Middleware dan Proxy: Menjaga Gerbang Request',
  chapter: 'Backend',
  duration: '13–17 menit',
  intro: [
    'Bayangkan satpam di gerbang gedung: sebelum surat sampai ke ruangan mana pun, satpam memeriksa kartu pengunjung, mencatat kunjungan, dan mengarahkan tamu yang salah ke lobi. Di Next.js, lapisan inilah yang dulu bernama <b>middleware</b> dan sejak Next.js 16 berganti nama menjadi <b>proxy</b> — kode yang berjalan <i>sebelum</i> request mencapai halaman atau route handler.',
    'Masalah yang paling sering muncul: pengecekan login yang disalin ke setiap halaman, redirect setelah login yang tidak pernah kembali ke halaman awal, header yang hilang di satu tempat saja, dan kepercayaan berlebih bahwa “middleware sudah melindungi semuanya” padahal Server Action tidak berada di bawah matcher mana pun. Di sisi penamaan, banyak proyek masih memakai <code>middleware.ts</code> sementara dokumentasi terbaru menulis <code>proxy.ts</code> — perbedaan versi yang sering bikin bingung saat membuka tutorial.',
    'Bab ini membedah lapisan gerbang dari ujung ke ujung: perkembangan penamaan dan cara memeriksa dokumentasi versimu, interceptor dan alur kerja, redirect, rewrite, pemeriksaan autentikasi, manipulasi request serta response header, proteksi rute, konfigurasi matcher, dan penanganan cookie. Prasyarat: Route Handler (Bab 14) dan Route Groups (Tahap 1.5).'
  ],
  objectives: [
    'Menjelaskan perbedaan middleware.ts pada Next.js 15 dan proxy.ts pada Next.js 16 beserta alasan perubahan nama',
    'Menulis lapisan proteksi rute dengan redirect, cookie, dan query string next',
    'Menerapkan matcher positif dan negatif agar aset statis tidak melewati kode auth',
    'Meneruskan header request ke dalam aplikasi dan menambah header respons',
    'Membedakan redirect, rewrite, dan next serta mengetahui batasan lapisan ini'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Gerbang yang Berjalan Sebelum Render</h3><p>Lapisan ini dieksekusi untuk setiap request yang cocok <i>sebelum</i> rute dirender. Karena posisinya di depan, ia tempat alami untuk pemeriksaan login, pengalihan bahasa, penambahan header keamanan, pencatatan kunjungan singkat, serta rewrite yang menyamar. Namun karena berjalan di luar kode render, lapisan ini juga paling mudah disalahgunakan: ia tidak punya akses ke state halaman dan sebaiknya tetap ringan.</p><p>Nama filenya mengikuti versi Next.js yang kamu pakai, dan ini sumber kebingungan paling umum saat mengikuti tutorial lintas versi. Selalu cocokkan dengan dokumentasi versi project-mu sebelum mengikuti contoh.</p><table class="vocab"><tr><th>Versi Next.js</th><th>Berkas</th><th>Fungsi yang diekspor</th><th>Catatan</th></tr><tr><td>13 – 14</td><td><code>middleware.ts</code></td><td><code>export function middleware()</code></td><td>Runtime Edge; fitur stabil sejak 12.2</td></tr><tr><td>15.x</td><td><code>middleware.ts</code></td><td><code>export function middleware()</code></td><td>Runtime Node.js tersedia (stabil sejak 15.5)</td></tr><tr><td>16.x</td><td><code>proxy.ts</code></td><td><code>export function proxy()</code> atau default export</td><td><b>middleware deprecated dan diganti proxy</b>; runtime Node.js secara bawaan</td></tr></table><p>Untuk proyek yang masih memakai nama lama, tersedia codemod resmi: <code>npx @next/codemod@canary middleware-to-proxy .</code> — perintah itu merename berkas sekaligus nama fungsi. Alasan perubahannya bukan sekadar selera: kata “middleware” sering disalahpahami sebagai middleware Express, sedangkan “proxy” menggambarkan perilakunya yang sebenarnya — berada di depan aplikasi, kadang di CDN, dan menangani request sebelum sampai ke aplikasi.</p>'
    },
    {
      type: 'example',
      title: 'Proteksi Rute: Auth Check dan Redirect Pulang',
      lang: 'ts',
      output: false,
      code: `// proxy.ts (Next.js 16) — pada Next.js 15 berkasnya middleware.ts
import { NextRequest, NextResponse } from "next/server"

const PUBLIC = ["/login", "/register", "/api/auth"]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const session = request.cookies.get("session")?.value

  const isPublic = PUBLIC.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  )

  if (!isPublic && !session) {
    const login = new URL("/login", request.url)
    login.searchParams.set("next", pathname + request.nextUrl.search)
    return NextResponse.redirect(login)
  }

  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\\\.png$).*)"],
}`,
      explain: [
        'Ketiga kemungkinan hasil: <code>redirect()</code> memindahkan pengguna, <code>rewrite()</code> mengganti tujuan tanpa mengubah URL di bilah alamat, dan <code>next()</code> melanjutkan request apa adanya. Protokol <code>next</code> pada query string memastikan pengguna kembali ke halaman yang tadi dimaksud setelah login.',
        'Kehadiran cookie hanya <b>tanda</b>, bukan bukti; verifikasi token yang sesungguhnya tetap harus dilakukan di halaman, route handler, atau Server Action. Cookie bisa saja kedaluwarsa, dipalsukan, atau dihapus secara manual.',
        'Matcher memakai pola negatif agar aset statis, gambar, dan favicon tidak melewati kode auth — tanpa itu, satu kelas CSS yang gagal dimuat bisa mengubah seluruh halaman menjadi putih.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Redirect, Rewrite, atau Next?</h3><p>Pilihan ketiganya menentukan apa yang dilihat pengguna dan apa yang dibaca log server. Salah memilih menghasilkan gejala yang membingungkan: URL berubah padahal seharusnya diam, atau data berubah padahal URL mengarah ke halaman lain.</p><table class="vocab"><tr><th>API</th><th>URL di browser</th><th>Yang dijalankan server</th><th>Kapan dipakai</th></tr><tr><td><code>NextResponse.redirect()</code></td><td>Berubah menjadi tujuan</td><td>Request baru ke tujuan</td><td>Belum login, pindah domain, canonical URL</td></tr><tr><td><code>NextResponse.rewrite()</code></td><td>Tetap seperti semula</td><td>Konten berasal dari tujuan lain</td><td>Halaman multi-bahasa, menyamar ke API internal</td></tr><tr><td><code>NextResponse.next()</code></td><td>Tidak berubah</td><td>Rute yang semula</td><td>Hanya menambah header atau mencatat</td></tr><tr><td><code>Response.json()</code> langsung</td><td>Tidak berubah</td><td>Tidak ada rute yang dijalankan</td><td>Menolak permintaan di gerbang (401/403)</td></tr></table><p>Catatan penting soal header: <code>NextResponse.next({ request: { headers } })</code> meneruskan header <b>ke dalam aplikasi</b> (dibaca oleh Server Component dan Route Handler), sedangkan <code>NextResponse.next({ headers })</code> mengirimkannya <b>ke klien</b>. Memakai yang salah membuat header “terkirim” tetapi tidak pernah terbaca di tempat yang kamu tuju.</p>'
    },
    {
      type: 'example',
      title: 'Meneruskan Header Request dan Menambah Header Respons',
      lang: 'ts',
      output: false,
      code: `// proxy.ts
import { NextRequest, NextResponse } from "next/server"

export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-request-id", crypto.randomUUID())
  requestHeaders.set("x-country", request.geo?.country ?? "unknown")

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  })

  response.headers.set("x-proxy-version", "v1")
  response.headers.set("x-frame-options", "DENY")
  response.headers.set("referrer-policy", "strict-origin-when-cross-origin")

  return response
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
}`,
      explain: [
        '<code>requestHeaders</code> dibuat sebagai salinan baru karena objek header bawaan tidak boleh diubah langsung; salinan inilah yang dikirim ke bawah agar <code>headers()</code> di dalam aplikasi bisa membacanya.',
        'Header respons seperti <code>x-frame-options</code> dan <code>referrer-policy</code> dipasang sekali di gerbang dan berlaku untuk seluruh rute yang cocok — lebih ringkas daripada mengulangnya di setiap handler.',
        '<code>request.geo</code> hanya tersedia pada platform yang mendukungnya; selalu sediakan nilai bawaan agar self-hosting tidak menghasilkan <code>undefined</code> yang bocor ke header.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Batasan yang Harus Dihafal</h3><p>Lapisan ini kuat karena posisinya, dan rapuh karena berada di luar aplikasi. Dokumentasi Next.js sendiri menyarankannya sebagai <b>upaya terakhir</b> — ada API yang lebih tepat untuk hampir semua kebutuhan lain.</p><ul><li><b>Berjalan di luar kode render.</b> Jangan mengandalkan modul bersama atau variabel global antar-invokasi; setiap permintaan bisa berjalan di isolasi yang berbeda, bahkan di CDN.</li><li><b>Tanpa matcher, ia berjalan di semua request</b> — termasuk <code>_next/static</code>, <code>_next/image</code>, dan isi <code>public/</code>. Tanpa pola negatif, auth check bisa memblokir CSS dan gambar.</li><li><b>Matcher wajib konstanta</b> agar bisa dianalisis saat build; variabel dinamik akan diabaikan tanpa peringatan.</li><li><b>Server Action bukan rute terpisah.</b> Action dieksekusi sebagai POST ke rute yang memanggilnya, sehingga matcher yang mengecualikan suatu path juga melewatkan action di path itu. Verifikasi auth selalu dilakukan di dalam action.</li><li><b>Runtime berbeda antarversi.</b> Pada 15.x middleware bisa memakai runtime Node.js (stabil sejak 15.5); pada 16.x proxy memakai Node.js secara bawaan dan opsi <code>runtime</code> tidak boleh ditulis di berkas proxy.</li><li><b>Urutan eksekusi:</b> header dan redirect dari <code>next.config</code> berjalan lebih dulu, baru proxy, lalu rute berkas. Jangan mengharapkan proxy mengalahkan redirect konfigurasi.</li><li><b>Penanganan pekerjaan latar</b> memakai <code>event.waitUntil(promise)</code> pada argumen kedua — misalnya untuk mengirim log setelah respons dikirim.</li></ul>'
    },
    {
      type: 'example',
      title: 'CORS Preflight dan Rewrite Rute Lama',
      lang: 'ts',
      output: false,
      code: `// proxy.ts
import { NextRequest, NextResponse } from "next/server"

const ORIGINS = ["https://app.example.com", "https://staging.example.com"]

export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin") ?? ""
  const allowed = ORIGINS.includes(origin)

  if (request.method === "OPTIONS") {
    const preflight: Record<string, string> = {
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
    }
    if (allowed) preflight["Access-Control-Allow-Origin"] = origin

    return new NextResponse(null, { status: 204, headers: preflight })
  }

  if (request.nextUrl.pathname.startsWith("/legacy/")) {
    const target = request.nextUrl.clone()
    target.pathname = "/api" + request.nextUrl.pathname.slice("/legacy".length)
    return NextResponse.rewrite(target)
  }

  const response = NextResponse.next()
  if (allowed) response.headers.set("Access-Control-Allow-Origin", origin)
  return response
}

export const config = {
  matcher: ["/api/:path*", "/legacy/:path*"],
}`,
      explain: [
        'Preflight CORS dijawab langsung di gerbang dengan 204 tanpa body, lalu request biasa diberi header <code>Access-Control-Allow-Origin</code> hanya bila origin-nya masuk daftar putih — <code>*</code> bersama cookie sama dengan menonaktifkan pertahanan lintas asal.',
        'Rewrite menyamar: pengguna melihat <code>/legacy/orders</code>, tetapi yang mengerjakan adalah <code>app/api/orders/route.ts</code>. Ini memungkinkan perubahan URL tanpa memutus tautan lama yang sudah terpasang di email atau mesin pencari.',
        'CORS bisa juga diatur per route handler atau terpusat di <code>next.config.js</code>. Pilih satu tempat; mengatur di tiga tempat sekaligus menghasilkan header ganda yang justru ditolak browser.'
      ]
    },
    {
      type: 'tip',
      title: 'Matcher Eksplisit Lebih Aman daripada Matcher Terbuka',
      text: 'Mulailah dari daftar rute yang memang butuh pemeriksaan, misalnya /dashboard/:path* dan /api/:path*, alih-alih mengecualikan satu per satu jalur yang tidak perlu. Pola positif membuat cakupan auth terlihat jelas saat ditinjau kode, dan perubahan rute baru otomatis tidak tercakup sampai kamu menambahkannya secara sadar — lebih baik gagal terbuka daripada terlindungi tanpa disadari.'
    },
    {
      type: 'warn',
      title: 'Gerbang Bukan Satu-Satunya Pertahanan',
      text: 'Matcher tidak mengecualikan Server Action, request bisa dikirim langsung tanpa melalui UI, dan cookie bisa dipalsukan. Karena itu autentikasi serta otorisasi wajib diulang di dalam setiap Route Handler dan Server Action, dengan identitas dibaca dari session di server — bukan dari parameter yang dikirim klien. Perlakukan lapisan ini sebagai kenyamanan dan efisiensi, bukan sebagai dinding pertahanan terakhir.'
    },
    {
      type: 'vocab',
      items: [
        ['Proxy', 'Nama baru untuk lapisan di depan aplikasi pada Next.js 16; berjalan sebelum request dirender.'],
        ['middleware', 'Nama lama lapisan tersebut pada Next.js 13–15; masih berfungsi tetapi sudah deprecated di 16.'],
        ['Matcher', 'Konfigurasi pola path pada <code>config</code> yang menentukan request mana yang dilayani lapisan ini.'],
        ['Redirect', 'Respons 3xx yang memindahkan pengguna ke URL lain sehingga alamat di browser ikut berubah.'],
        ['Rewrite', 'Penyajian konten dari tujuan lain tanpa mengubah URL yang dilihat pengguna.'],
        ['Interception', 'Kemampuan membaca dan memodifikasi request atau response sebelum diteruskan.'],
        ['Request headers', 'Header yang diteruskan ke dalam aplikasi lewat <code>NextResponse.next({ request: { headers } })</code>.'],
        ['Response headers', 'Header yang dikirim ke klien, misalnya keamanan dan identitas permintaan.'],
        ['Preflight', 'Permintaan OPTIONS sebelum request lintas asal yang membutuhkan izin khusus.'],
        ['waitUntil', 'Metode pada argumen kedua proxy yang memperpanjang umur eksekusi untuk pekerjaan latar.'],
        ['Route protection', 'Pola membatasi akses rute tertentu berdasarkan session, role, atau header di lapisan gerbang.'],
        ['Edge runtime', 'Runtime ringan tempat middleware lama berjalan; berganti menjadi Node.js secara bawaan pada Next.js 16.']
      ]
    }
  ],
  recap: [
    'Lapisan gerbang berjalan sebelum render; pada Next.js 13–15 namanya middleware.ts, pada 16 menjadi proxy.ts dengan fungsi proxy.',
    'Tiga hasil utama: redirect mengubah URL, rewrite mengganti isi tanpa mengubah URL, dan next melanjutkan request apa adanya.',
    'Matcher menentukan cakupan; tanpa pola negatif, aset statis ikut melewati kode auth dan bisa memblokir CSS serta gambar.',
    'Header request diteruskan ke aplikasi lewat bentuk { request: { headers } }, sedangkan header respons dikirim ke klien.',
    'Server Action bukan rute terpisah, sehingga matcher tidak melindunginya — auth wajib diulang di dalam action.',
    'Gerbang adalah kenyamanan dan efisiensi, bukan pertahanan tunggal: setiap handler dan action tetap memeriksa izin sendiri.'
  ]
});
