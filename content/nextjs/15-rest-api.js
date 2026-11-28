/* ============================================================
   Pelajaran Next.js — Bab 15: Desain REST API yang Layak Produksi
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'rest-api',
  title: 'Desain REST API yang Layak Produksi',
  chapter: 'Backend',
  duration: '13–17 menit',
  intro: [
    'REST API yang baik menyerupai tata letak toko yang rapi: setiap jenis barang punya rak dengan nama yang bisa ditebak, harga tertera jelas, dan pelayan tidak perlu bertanya ulang setiap kali kamu menyebut “baju”. Resource yang sama diakses lewat URL yang stabil, dan hasilnya selalu datang dalam bentuk yang sama — sehingga satu fungsi klien bisa menangani seluruh endpoint.',
    'Masalah produksi jarang muncul sebagai “endpoint tidak bisa dipanggil”. Yang sering jadi sumber bug dan keluhan integrator: nama endpoint yang berubah-ubah (<code>/getUser</code>, lalu <code>/user/list</code>), error yang dibalas 200, pagination yang ditulis ulang di setiap handler, filter yang disembunyikan sebagai kondisi di dalam kode, file yang diunggah tanpa memeriksa ukuran dan jenis, serta versi API yang berubah diam-diam dan merusak aplikasi klien lama.',
    'Bab ini menyusun kontrak produksi: tabel endpoint berbasis resource, standardisasi respons sukses dan gagal, status code yang jujur, validasi skema untuk query maupun body, pagination plus filtering, sorting, pencarian, versioning, dan upload file dengan validasi MIME serta kebijakan storage lokal versus S3-compatible. Prasyarat: Route Handler (Bab 14).'
  ],
  objectives: [
    'Merancang endpoint berbasis resource dengan tabel yang bisa dibaca tim',
    'Membungkus seluruh respons dalam envelope sukses dan error yang konsisten',
    'Memvalidasi query string maupun body memakai satu skema yang sama',
    'Menerapkan pagination, filtering, sorting, dan search lewat kontrak query seragam',
    'Membangun endpoint unggah file dengan validasi tipe, ukuran, dan kebijakan storage'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Routing Berbasis Resource, Bukan Berdasarkan Kerjaan</h3><p>REST menanyakan <b>apa yang diubah</b>, bukan <b>apa yang dilakukan</b>. Karena itu <code>POST /api/users</code> membuat user, bukan “menjalankan proses user”. Kata kerja dalam URL (<code>/getUser</code>, <code>/deleteProduct</code>) adalah tanda bahwa desainnya berasal dari implementasi, bukan dari kebutuhan klien.</p><p>Tabel endpoint adalah dokumen hidup yang lebih berguna daripada diagram. Tulis dulu resource-nya, baru method-nya, lalu parameter yang tersedia untuk pembacaan daftar. Semua method pada satu resource berbagi bentuk parameter dan bentuk respons yang sama.</p><table class="vocab"><tr><th>Method + Endpoint</th><th>Makna</th><th>Parameter utama</th></tr><tr><td><b>GET</b> <code>/api/v1/users</code></td><td>Daftar user</td><td><code>page</code>, <code>limit</code>, <code>q</code>, <code>sort</code>, <code>order</code>, <code>status</code></td></tr><tr><td><b>GET</b> <code>/api/v1/users/:id</code></td><td>Detail satu user</td><td><code>:id</code></td></tr><tr><td><b>POST</b> <code>/api/v1/users</code></td><td>Buat user baru</td><td>Body: <code>name</code>, <code>email</code></td></tr><tr><td><b>PATCH</b> <code>/api/v1/users/:id</code></td><td>Ubah sebagian field</td><td><code>:id</code> + field yang berubah</td></tr><tr><td><b>PUT</b> <code>/api/v1/users/:id</code></td><td>Ganti seluruh isi</td><td><code>:id</code> + seluruh field wajib</td></tr><tr><td><b>DELETE</b> <code>/api/v1/users/:id</code></td><td>Hapus user</td><td><code>:id</code></td></tr><tr><td><b>GET</b> <code>/api/v1/users/:id/orders</code></td><td>Sub-resource: pesanan milik user</td><td><code>:id</code>, <code>page</code></td></tr><tr><td><b>POST</b> <code>/api/v1/uploads</code></td><td>Unggah file, balas URL publik</td><td><code>multipart/form-data</code></td></tr></table>'
    },
    {
      type: 'text',
      html: '<h3>Satu Bentuk Respons untuk Semua Endpoint</h3><p>Klien yang sehat menulis <b>satu</b> pembungkus respons: <code>{ data, meta }</code> untuk sukses dan <code>{ error: { code, message, details } }</code> untuk kegagalan. Ketika setiap developer menulis bentuk sendiri, tim integrasi berubah menjadi tim menebak-nebak.</p><p>Dua aturan yang paling sering dilanggar. Pertama, kegagalan tidak pernah memakai 200 — kalau <code>response.ok</code> selalu true, penanganan error klien mati sejak baris pertama. Kedua, <b>kode error berupa konstanta string</b> (<code>VALIDATION_ERROR</code>, <code>NOT_FOUND</code>), bukan potongan pesan teks yang bisa berubah sewaktu-waktu dan memutus logika klien.</p>'
    },
    {
      type: 'example',
      title: 'Pembungkus Respons: ok() dan fail()',
      lang: 'ts',
      output: false,
      code: `// lib/api-response.ts
import { NextResponse } from "next/server"

type Meta = { page?: number; limit?: number; total?: number; totalPages?: number }

export function ok<T>(data: T, meta?: Meta, status = 200) {
  const body = meta ? { data, meta } : { data }
  return NextResponse.json(body, { status })
}

export function fail(
  code: string,
  message: string,
  status: number,
  details?: unknown
) {
  const error = details ? { code, message, details } : { code, message }
  return NextResponse.json({ error }, { status })
}

// Pemakaian di mana pun:
// return ok(users, { page: 1, limit: 20, total: 57, totalPages: 3 })
// return fail("CONFLICT", "Email sudah dipakai", 409)`,
      explain: [
        'Dua fungsi kecil ini mengunci bentuk respons seluruh aplikasi. Setiap handler cukup memilih antara <code>ok()</code> dan <code>fail()</code>, sehingga envelope dan penulisan header tidak pernah berbeda antar endpoint.',
        '<code>meta</code> hanya untuk daftar: <code>total</code> dan <code>totalPages</code> dihitung sekali di handler, bukan dihitung ulang oleh setiap klien dari data yang belum tentu lengkap.',
        '<code>details</code> opsional dipakai untuk error per kolom agar klien bisa menempelkan pesan ke input yang bersangkutan tanpa mem-parse ulang pesan utama.'
      ]
    },
    {
      type: 'example',
      title: 'Daftar: Pagination, Filtering, Sorting, dan Search dalam Satu Handler',
      lang: 'ts',
      output: false,
      code: `// app/api/v1/users/route.ts
import { NextRequest } from "next/server"
import { z } from "zod"
import { ok, fail } from "@/lib/api-response"
import { userService } from "@/services/user.service"

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(["name", "createdAt"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  q: z.string().trim().max(80).optional(),
  status: z.enum(["active", "suspended"]).optional(),
})

export async function GET(request: NextRequest) {
  const parsed = listQuery.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  )

  if (!parsed.success) {
    return fail(
      "INVALID_QUERY",
      "Parameter tidak valid",
      400,
      parsed.error.flatten().fieldErrors
    )
  }

  const { page, limit, sort, order, q, status } = parsed.data
  const { items, total } = await userService.list({
    page, limit, sort, order, q, status,
  })

  return ok(items, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  })
}`,
      explain: [
        'Seluruh query divalidasi dengan satu skema: nilai keluar (<code>parsed.data</code>) pasti bertipe benar, berada dalam rentang yang diizinkan, dan <code>limit</code> dibatasi 100 supaya satu permintaan tidak menarik seluruh tabel.',
        'Kolom yang boleh diurutkan didefinisikan sebagai <code>enum</code>, bukan string bebas. Menerima <code>sort</code> apa pun dari klien membuka jalan ke <b>SQL injection</b> dan error basis data yang membingungkan.',
        'Filtering (<code>status</code>), pencarian (<code>q</code>), dan pagination dipisah sebagai parameter independen sehingga bisa dikombinasikan bebas — klien tidak perlu tahu apakah filter disimpan sebagai endpoint terpisah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Validasi, Error, dan Versioning</h3><p>Validasi punya dua wajah dengan satu aturan yang sama. <b>Body</b> divalidasi sebelum menyentuh basis data dan menghasilkan 400/422; <b>query string</b> divalidasi karena nilainya selalu string dan sering cacat (angka negatif, enum tak dikenal, batas meledak). Skema Zod yang sama bisa dipakai ulang oleh Server Action, sehingga aturan tidak pernah terbelah menjadi dua versi.</p><p>Versioning menjawab satu pertanyaan: <b>berapa lama klien lama boleh bertahan?</b> Jika perubahan bentuk respons merusak klien yang sudah terpasang, perubahan itu butuh versi baru — <code>/api/v1/users</code> tetap dilayani sementara <code>/api/v2/users</code> membawa bentuk baru. Tambahkan versi hanya saat benar-benar ada perubahan yang merusak; menambah versi untuk setiap perubahan kecil justru menggandakan beban pemeliharaan. Untuk perubahan yang kompatibel ke belakang (menambah field opsional), cukup tambahkan field dan catat di changelog.</p>'
    },
    {
      type: 'example',
      title: 'Endpoint Unggah File: Validasi Tipe, Ukuran, dan Penyimpanan',
      lang: 'ts',
      output: false,
      code: `// app/api/v1/uploads/route.ts
import { NextRequest, NextResponse } from "next/server"
import { putObject } from "@/lib/object-storage"
import { ok, fail } from "@/lib/api-response"

const MAX_SIZE = 5 * 1024 * 1024 // 5 MB
const ALLOWED = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
])

export async function POST(request: NextRequest) {
  const form = await request.formData()
  const file = form.get("avatar")

  if (!(file instanceof File)) {
    return fail("FILE_MISSING", "Field avatar wajib diunggah", 400)
  }

  if (file.size > MAX_SIZE) {
    return fail("PAYLOAD_TOO_LARGE", "Ukuran maksimal 5 MB", 413)
  }

  const ext = ALLOWED.get(file.type)
  if (!ext) {
    return fail("UNSUPPORTED_TYPE", "Hanya JPG, PNG, atau WebP", 415)
  }

  const safeName = crypto.randomUUID() + ext
  const bytes = Buffer.from(await file.arrayBuffer())
  const url = await putObject(safeName, bytes, file.type)

  return ok({ url, size: file.size, name: file.name }, undefined, 201)
}`,
      explain: [
        '<code>request.formData()</code> mengembalikan field teks dan objek <code>File</code>; periksa keberadaannya sebelum menyentuh <code>file.size</code> agar field yang hilang membalas 400 yang jelas, bukan 500.',
        'Tiga pemeriksaan berurutan: <b>ukuran</b> (413), <b>tipe lewat daftar putih MIME</b> (415), lalu pemberian <b>nama acak</b> — nama asli dari klien tidak pernah dipakai untuk menyimpan berkas karena berisiko menimpa berkas lain dan penulisan jalur (path traversal).',
        'Validasi MIME hanyalah klaim dari klien. Untuk produksi, periksa juga <b>magic byte</b> isi berkas (misalnya <code>FFD8</code> untuk JPEG) dan, bila perlu, ekstrak ulang gambar dengan library pemrosesan gambar agar berkas berbahaya dinetralkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Storage Lokal vs Object Storage</h3><p>Keputusan penyimpanan menentukan apakah aplikasi bisa diskalakan. Menyimpan ke <code>public/uploads</code> terasa paling mudah sampai kamu menyadari tiga hal: sistem berkas kontainer bersifat <b>sementara</b> (hilang saat deploy ulang atau container baru), file tidak bisa dibagi antar instance, dan berkas yang berada di folder publik tidak lagi melewati validasi apa pun.</p><table class="vocab"><tr><th>Aspek</th><th>Storage lokal (public/uploads)</th><th>Object storage S3-compatible</th></tr><tr><td><b>Biaya awal</b></td><td>Nol, langsung jalan</td><td>Perlu kredensial dan konfigurasi</td></tr><tr><td><b>Ketahanan deploy</b></td><td>Hilang saat container baru</td><td>Tersimpan di luar proses aplikasi</td></tr><tr><td><b>Skala multi-instance</b></td><td>Rusak: instance B tidak melihat file instance A</td><td>Semua instance membaca satu sumber</td></tr><tr><td><b>Keamanan</b></td><td>Rawan path traversal dan file tanpa validasi</td><td>URL presigned, masa berlaku terbatas</td></tr><tr><td><b>Cocok untuk</b></td><td>Prototipe dan lingkungan dev</td><td>Produksi, termasuk MinIO dan R2</td></tr></table><p>Kontraknya tetap sama di keduanya: handler menghasilkan <b>URL publik</b>, basis data hanya menyimpan URL itu. Dengan begitu migrasi dari MinIO ke S3 tidak menyentuh satu baris pun di lapisan aplikasi.</p>'
    },
    {
      type: 'tip',
      title: 'Kontrak Query yang Sama untuk Semua Daftar',
      text: 'Sepakati satu bentuk untuk seluruh endpoint daftar: page dan limit untuk pagination, q untuk pencarian, status (dan field lain) untuk filtering, sort plus order untuk pengurutan, serta meta berisi total dan totalPages. Klien lalu menulis satu komponen tabel yang bisa dipakai untuk user, produk, dan pesanan — dan pengembang baru cukup membaca satu contoh untuk memahami seluruh API.'
    },
    {
      type: 'warn',
      title: 'Unggah File adalah Pintu Masuk Serangan',
      text: 'MIME type datang dari klien dan bisa berbohong, nama berkas bisa memuat jalur seperti <code>../../etc/passwd</code>, dan ukuran yang tidak dibatasi mematikan server. Selalu terapkan daftar putih tipe, batas ukuran eksplisit, nama acak yang dihasilkan server, pemeriksaan magic byte, dan penyimpanan di object storage — jangan pernah menulis file klien langsung ke folder publik di produksi. Route handler tidak memiliki batas body 1MB milik Server Action, tetapi platform hosting tetap menetapkan batasnya sendiri; periksa dokumentasi tempat kamu deploy.'
    },
    {
      type: 'vocab',
      items: [
        ['Resource', 'Entitas bisnis yang diidentifikasi oleh URL stabil, misalnya user, produk, atau pesanan.'],
        ['Envelope', 'Bungkusan standar respons: <code>{ data, meta }</code> untuk sukses dan <code>{ error }</code> untuk kegagalan.'],
        ['Pagination', 'Pembagian daftar menjadi halaman lewat <code>page</code> dan <code>limit</code> agar beban dan respons tetap terkendali.'],
        ['Filtering', 'Penyaringan daftar berdasarkan field tertentu, misalnya <code>status=active</code>.'],
        ['Sorting', 'Pengurutan berdasarkan kolom yang diizinkan; nilai kolom wajib berupa daftar putih, bukan string bebas.'],
        ['Search', 'Pencarian teks bebas melalui parameter <code>q</code> dengan batas panjang yang jelas.'],
        ['Versioning', 'Pemberian versi pada URL API (<code>/api/v1</code>) untuk perubahan yang merusak klien lama.'],
        ['Idempoten', 'Sifat operasi yang hasilnya sama saat diulang; menjadi dasar pemilihan PUT dan DELETE.'],
        ['Magic byte', 'Byte pembuka berkas yang menyatakan tipe sebenarnya, misalnya FFD8 untuk JPEG; dipakai memverifikasi klaim MIME.'],
        ['Object storage', 'Penyimpanan objek seperti S3, MinIO, atau R2 yang mengakses file lewat URL, bukan sistem berkas aplikasi.'],
        ['MIME type', 'Label tipe konten seperti <code>image/png</code>; berguna tetapi berasal dari klien sehingga tidak boleh dipercaya sendirian.'],
        ['Presigned URL', 'URL berumur pendek yang memberi izin unggah atau unduh langsung ke object storage tanpa lewat server aplikasi.']
      ]
    }
  ],
  recap: [
    'REST menanyakan apa yang diubah: URL berisi resource dan kata kerja hidup di method HTTP, bukan di nama endpoint.',
    'Bentuk respons diseragamkan dalam envelope { data, meta } dan { error: { code, message, details } } dengan kode error konstanta.',
    'Query string dan body divalidasi dengan satu skema Zod; kolom sort dibatasi enum agar tidak membuka celah injeksi.',
    'Pagination, filtering, sorting, dan search memakai kontrak parameter yang sama di seluruh endpoint daftar.',
    'Versioning dipakai hanya untuk perubahan yang merusak klien lama; perubahan kompatibel cukup ditambahkan sebagai field opsional.',
    'Upload file mewajibkan daftar putih MIME, batas ukuran, nama acak dari server, verifikasi magic byte, dan object storage di produksi.'
  ]
});
