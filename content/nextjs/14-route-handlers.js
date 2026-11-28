/* ============================================================
   Pelajaran Next.js — Bab 14: Route Handlers untuk Membangun API
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'route-handlers',
  title: 'Route Handlers untuk Membangun API',
  chapter: 'Backend',
  duration: '13–17 menit',
  intro: [
    'Bayangkan gedung dengan banyak loket: loket pendaftaran, loket pembayaran, loket pengaduan. Pengunjung tidak perlu tahu siapa yang bekerja di baliknya — cukup tahu alamat loketnya. Route Handler bekerja persis begitu: satu URL ditangani oleh satu berkas <code>route.ts</code>, dan isi berkas itulah yang memutuskan bagaimana permintaan dibalas.',
    'Masalah yang paling sering muncul bukan “API tidak bisa membalas request”. Yang justru memakan waktu: method yang tidak diekspor sehingga berkas terasa mati dan dibalas 405, <code>params</code> serta <code>cookies()</code> yang tidak di-await pada Next.js 15+, kegagalan yang dibalas status 200 sehingga klien mengira sukses, body yang gagal karena dibaca dua kali oleh dua fungsi, dan keyakinan bahwa GET masih di-cache secara bawaan — yang sejak Next.js 15 sudah berubah menjadi dinamis.',
    'Bab ini membedah Route Handler dari ujung ke ujung: anatomianya, seluruh HTTP method dari GET sampai OPTIONS dan HEAD, membaca <code>NextRequest</code> (query, path params, body, cookie, header), menjawab dengan <code>NextResponse</code> (JSON, status, header, cookie), sampai respons non-JSON seperti CSV dan preflight CORS. Prasyarat: filesystem routing (Tahap 1) serta Server vs Client Components (Tahap 2).'
  ],
  objectives: [
    'Membuat berkas route.ts yang mengekspor handler GET, POST, PUT, PATCH, dan DELETE',
    'Membaca query parameter, path params berbentuk Promise, body, cookie, dan header dari NextRequest',
    'Mengirim respons JSON dengan status code, header, dan cookie yang tepat',
    'Menangani validasi body dan mengembalikan kegagalan sebagai error terstandar',
    'Membedakan perilaku cache, aturan folder, dan jebakan umum Route Handler di Next.js 15+'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Anatomi: Satu Berkas untuk Satu URL</h3><p>Di App Router, <code>route.ts</code> adalah pasangan API dari <code>page.tsx</code>: halaman menghasilkan HTML untuk manusia, route handler menghasilkan data untuk mesin. Berkas <code>app/api/users/route.ts</code> melayani <code>/api/users</code>, sedangkan <code>app/api/users/[id]/route.ts</code> melayani <code>/api/users/anything</code>. Kamu cukup mengekspor fungsi yang <b>namanya sama dengan HTTP method</b> yang ingin dilayani — tanpa router terpisah, tanpa dekorator, tanpa pendaftaran.</p><p>Route handler dibangun di atas <b>Web Standard</b>: objek <code>Request</code> dan <code>Response</code> dari fetch API. Artinya, logika di dalamnya portabel dan bisa diuji tanpa server Next.js. Next.js hanya menambah kenyamanan: <code>NextRequest</code> untuk membaca URL, cookie, dan header dengan mudah, serta <code>NextResponse</code> untuk membalas JSON, menyetel cookie, redirect, atau rewrite.</p><p>Peta method berikut wajib dikuasai karena menentukan makna setiap permintaan. Browser, klien REST, dan header <code>Allow</code> yang dibaca konsol semuanya mengandalkannya.</p><table class="vocab"><tr><th>Method</th><th>Fungsi yang diekspor</th><th>Makna</th><th>Kapan dipakai</th></tr><tr><td><b>GET</b></td><td><code>GET()</code></td><td>Membaca resource</td><td>Daftar, detail, pencarian</td></tr><tr><td><b>POST</b></td><td><code>POST()</code></td><td>Membuat resource baru</td><td>Registrasi, checkout, unggah</td></tr><tr><td><b>PUT</b></td><td><code>PUT()</code></td><td>Mengganti seluruh isi resource</td><td>Form edit penuh (idempoten)</td></tr><tr><td><b>PATCH</b></td><td><code>PATCH()</code></td><td>Mengubah sebagian field</td><td>Update profil parsial</td></tr><tr><td><b>DELETE</b></td><td><code>DELETE()</code></td><td>Menghapus resource</td><td>Hapus barang atau akun</td></tr><tr><td><b>HEAD</b></td><td><code>HEAD()</code></td><td>Header saja, tanpa body</td><td>Cek keberadaan dan ukuran</td></tr><tr><td><b>OPTIONS</b></td><td><code>OPTIONS()</code></td><td>Menyebut method yang diizinkan</td><td>Preflight CORS; otomatis bila tidak ditulis</td></tr></table>'
    },
    {
      type: 'example',
      title: 'CRUD Dasar: GET Koleksi dan POST Pembuatan',
      lang: 'ts',
      output: false,
      code: `// app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { userService } from "@/services/user.service"

const createSchema = z.object({
  name: z.string().min(3).max(80),
  email: z.string().email("Email tidak valid"),
})

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
  const limit = Math.min(100, Number(searchParams.get("limit") ?? "20"))

  const { items, total } = await userService.list({ page, limit })

  return NextResponse.json({
    data: items,
    meta: { page, limit, total },
  })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = createSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Isian belum valid",
          details: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 422 }
    )
  }

  const user = await userService.create(parsed.data)
  return NextResponse.json({ data: user }, { status: 201 })
}`,
      explain: [
        'Seluruh query string dibaca dari <code>request.nextUrl.searchParams</code>; nilai mentah selalu string, jadi konversi dan pembatasan (misalnya <code>limit maksimal 100</code>) wajib dilakukan di server sebelum dipakai.',
        'Body divaca sekali lalu divalidasi dengan Zod. Kegagalan validasi memakai <b>422</b> dengan objek <code>error.details</code> per kolom — bukan 200, dan bukan pesan teks bebas yang sulit diparse klien.',
        'Pembuatan resource sukses memakai <b>201</b> plus <code>data</code> berisi resource baru; <code>meta</code> dipisah dari <code>data</code> agar klien tidak perlu menebak bentuk respons.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Membaca Permintaan, Menjawab dengan Tepat</h3><p><b>NextRequest</b> adalah turunan <code>Request</code> yang menambah <code>nextUrl</code> (URL yang sudah diparsing), <code>cookies</code>, dan <code>ip</code>. <b>NextResponse</b> adalah turunan <code>Response</code> dengan metode statis <code>NextResponse.json()</code>, <code>redirect()</code>, <code>rewrite()</code>, dan <code>next()</code>, plus API <code>cookies.set()</code> untuk menyetel cookie pada respons. Di sisi komponen, kamu juga bisa membaca cookie dan header lewat <code>cookies()</code> dan <code>headers()</code> dari <code>next/headers</code> — keduanya <b>async di Next.js 15+</b> dan wajib di-await.</p><p>Status code adalah kontrak. Mengembalikan 200 untuk kegagalan memaksa setiap klien menulis pengecekan sendiri; mengembalikan 500 untuk data yang memang tidak ada menyembunyikan bug. Gunakan tabel ini sebagai kebiasaan, bukan sebagai usulan.</p><table class="vocab"><tr><th>Kondisi</th><th>Status</th><th>Bentuk error</th></tr><tr><td>Berhasil membaca</td><td>200</td><td>—</td></tr><tr><td>Berhasil membuat</td><td>201</td><td>—</td></tr><tr><td>Berhasil tanpa body</td><td>204</td><td>—</td></tr><tr><td>Body gagal divalidasi</td><td>400 / 422</td><td><code>VALIDATION_ERROR</code></td></tr><tr><td>Belum login</td><td>401</td><td><code>UNAUTHORIZED</code></td></tr><tr><td>Login tetapi tak berhak</td><td>403</td><td><code>FORBIDDEN</code></td></tr><tr><td>Resource tidak ada</td><td>404</td><td><code>NOT_FOUND</code></td></tr><tr><td>Bentrok, misalnya email dipakai</td><td>409</td><td><code>CONFLICT</code></td></tr><tr><td>File atau body terlalu besar</td><td>413</td><td><code>PAYLOAD_TOO_LARGE</code></td></tr><tr><td>Kegagalan tak terduga di server</td><td>500</td><td><code>INTERNAL_ERROR</code></td></tr></table>'
    },
    {
      type: 'example',
      title: 'Detail, Path Params, Cookie, Header, dan DELETE',
      lang: 'ts',
      output: false,
      code: `// app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

type Ctx = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, { params }: Ctx) {
  const { id } = await params
  const store = await cookies()
  const session = store.get("session")?.value

  const user = await findUserForSession(id, session)
  if (!user) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "User tidak ditemukan" } },
      { status: 404 }
    )
  }

  return NextResponse.json(
    { data: user },
    {
      headers: {
        "Cache-Control": "private, max-age=30",
        "x-request-id": crypto.randomUUID(),
      },
    }
  )
}

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const { id } = await params
  const patch = await request.json()
  const updated = await updateUser(id, patch)

  const response = NextResponse.json({ data: updated })
  response.cookies.set("last-edited", id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60,
  })
  return response
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const { id } = await params
  await removeUser(id)
  return new NextResponse(null, { status: 204 })
}`,
      explain: [
        'Di Next.js 15+, <code>params</code> adalah <b>Promise</b>: tanpa <code>await params</code>, kamu mendapatkan objek Promise dan seluruh operasi setelahnya gagal membingungkan. Pola yang sama berlaku untuk <code>cookies()</code> dan <code>headers()</code>.',
        'Pembacaan cookie punya dua jalur: <code>await cookies()</code> dari <code>next/headers</code> untuk konteks komponen, atau <code>request.cookies.get()</code> langsung dari <code>NextRequest</code> di dalam handler. Untuk menyetel cookie pada respons, gunakan <code>response.cookies.set()</code> dengan <code>httpOnly</code>, <code>sameSite</code>, dan <code>path</code> yang disengaja.',
        'DELETE yang sukses tanpa isi memakai <b>204</b> dengan body kosong — lebih jujur daripada mengirim <code>{"deleted": true}</code> berstatus 200 yang memaksa klien mengurai dua bentuk respons sekaligus.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Query, Body, dan Semantik Method</h3><p>Query parameter datang dari URL dan tidak perlu dibaca dari body: cukup <code>request.nextUrl.searchParams.get("q")</code>. Body datang dari method tulis dan hanya bisa <b>dibaca sekali</b> — <code>request.json()</code>, <code>request.formData()</code>, dan <code>request.text()</code> menghabiskan stream-nya. Simpan hasilnya di variabel, lalu validasi variabel itu.</p><p>Pilih method berdasarkan makna, bukan kebiasaan. <b>PUT</b> mengganti resource secara penuh dan bersifat idempoten: mengirim dua kali hasilnya sama. <b>PATCH</b> mengubah sebagian field. <b>DELETE</b> juga idempoten. <b>GET</b> dan <b>HEAD</b> harus aman dan tidak mengubah apa pun. Jika kamu menulis mutasi di GET, CDN, browser, dan crawler akan menjalankannya tanpa kamu sadari.</p><p>Dua method terakhir sering dilupakan. <b>OPTIONS</b> dijawab otomatis oleh Next.js dengan header <code>Allow</code> yang memuat daftar method yang kamu ekspor — tulis sendiri hanya bila membutuhkan respons CORS preflight khusus. <b>HEAD</b> jarang ditulis eksplisit; klien biasanya memakai GET lalu mengabaikan body-nya.</p>'
    },
    {
      type: 'example',
      title: 'Respons Non-JSON: Ekspor CSV dan Preflight OPTIONS',
      lang: 'ts',
      output: false,
      code: `// app/api/orders/export/route.ts
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? ""
  const rows = await queryOrders(q)

  const lines = ["id,total,status"].concat(
    rows.map((r) => [r.id, r.total, r.status].join(","))
  )

  return new NextResponse(lines.join("\\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="orders.csv"',
    },
  })
}

// Ditulis sendiri hanya bila butuh header CORS tambahan.
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "https://app.example.com",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  })
}`,
      explain: [
        'Route handler bukan hanya pintu JSON: ia bisa mengirim CSV, XML, RSS, stream, atau biner apa pun selama <code>Content-Type</code> dan <code>Content-Disposition</code> menyatakan isi yang sebenarnya. Untuk sitemap, robots, dan ikon, Next.js sudah menyediakan berkas khusus.',
        '<code>OPTIONS</code> ditulis eksplisit hanya saat preflight CORS membutuhkan kombinasi origin dan header yang tidak bisa diatur terpusat; untuk kebanyakan proyek, mengatur CORS lewat proxy/middleware atau <code>next.config.js</code> lebih mudah dirawat.',
        'Perhatikan <code>\\n</code> pada string CSV: di dalam template literal, karakter itu menjadi baris baru sungguhan di hasil ekspor. Baris header dan pemisah koma harus konsisten dengan parser di sisi penerima.'
      ]
    },
    {
      type: 'tip',
      title: 'Balas dengan Status yang Jujur',
      text: 'Kebiasaan tercepat untuk membuat API yang enak dipakai: 201 untuk pembuatan, 204 untuk hapus tanpa isi, 400/422 untuk body yang gagal, 401/403 untuk izin, 404 untuk ketiadaan, 409 untuk bentrok, dan 500 hanya untuk kegagalan tak terduga. Konsistensi ini menghemat diskusi panjang di tim dan membuat kode error klien bisa ditulis sekali untuk seluruh endpoint.'
    },
    {
      type: 'warn',
      title: 'Empat Jebakan yang Sering Memakan Waktu',
      text: 'Pertama, satu folder tidak boleh berisi <code>page.tsx</code> dan <code>route.ts</code> sekaligus — build akan gagal karena keduanya berebut URL yang sama. Kedua, method yang tidak kamu ekspor dibalas 405 Method Not Allowed, sehingga berkas yang “sudah ditulis tapi tidak jalan” hampir selalu berarti nama ekspor salah kapital. Ketiga, body hanya bisa dibaca sekali. Keempat, sejak Next.js 15 handler GET tidak lagi di-cache secara bawaan (dari statis menjadi dinamis) — jangan mengandalkan cache tanpa mengatur <code>revalidate</code> atau <code>dynamic</code> secara eksplisit.'
    },
    {
      type: 'vocab',
      items: [
        ['Route Handler', 'Berkas <code>route.ts</code> yang mengekspor fungsi per HTTP method untuk melayani satu URL pada App Router.'],
        ['NextRequest', 'Turunan Web <code>Request</code> yang menambah <code>nextUrl</code>, <code>cookies</code>, dan <code>ip</code> untuk memudahkan pembacaan permintaan.'],
        ['NextResponse', 'Turunan Web <code>Response</code> dengan metode statis <code>json</code>, <code>redirect</code>, <code>rewrite</code>, <code>next</code>, serta API cookie.'],
        ['nextUrl', 'Objek URL hasil parsing pada NextRequest; menyediakan <code>pathname</code> dan <code>searchParams</code>.'],
        ['searchParams', 'Kumpulan parameter query dari URL; seluruh nilainya berupa string sehingga wajib dikonversi di server.'],
        ['params', 'Object berisi path params dinamis; berbentuk Promise di Next.js 15+ sehingga harus di-await.'],
        ['cookies()', 'API dari <code>next/headers</code> untuk membaca dan menyetel cookie; async di Next.js 15+.'],
        ['Status code', 'Angka tiga digit yang menyatakan hasil permintaan; menjadi kontrak utama antara API dan konsumennya.'],
        ['Idempoten', 'Sifat operasi yang hasilnya sama walau diulang; melekat pada GET, PUT, dan DELETE.'],
        ['Allow', 'Header berisi daftar method yang didukung suatu URL; diisi otomatis oleh Next.js untuk OPTIONS.'],
        ['Segment config', 'Ekspor bernilai statis seperti <code>dynamic</code> dan <code>revalidate</code> yang mengatur perilaku cache route handler.']
      ]
    }
  ],
  recap: [
    'Route Handler adalah pasangan API dari page.tsx: satu berkas route.ts melayani satu URL, dengan nama ekspor yang sama dengan HTTP method.',
    'Seluruh method didukung — GET, POST, PUT, PATCH, DELETE, HEAD, dan OPTIONS; method yang tidak diekspor dibalas 405.',
    'NextRequest mempermudah membaca nextUrl, cookies, dan header; NextResponse mempermudah membalas JSON, menyetel cookie, redirect, dan rewrite.',
    'Di Next.js 15+, params, cookies(), dan headers() adalah Promise yang wajib di-await, dan GET tidak lagi di-cache secara bawaan.',
    'Status code adalah kontrak: 201 untuk pembuatan, 422 untuk validasi gagal, 404 untuk ketiadaan, 500 hanya untuk kegagalan tak terduga.',
    'Route handler memakai Web Standard Request dan Response, sehingga bisa mengirim JSON, CSV, stream, atau konten lain dengan header yang tepat.'
  ]
});
