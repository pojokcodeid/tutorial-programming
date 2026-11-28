/* ============================================================
   Pelajaran Next.js — Bab 17: Server Actions dan Arsitektur Backend
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'server-actions',
  title: 'Server Actions dan Arsitektur Backend',
  chapter: 'Backend',
  duration: '13–17 menit',
  intro: [
    'Bayangkan formulir pendaftaran yang langsung dibawa ke ruang pencatatan tanpa perlu antre di loket terpisah: Server Action adalah fungsi yang kamu tulis seperti biasa, tetapi Next.js mengubahnya menjadi tujuan <b>POST di server</b> yang bisa dipanggil dari form, tombol, atau transisi di klien. Satu pemanggilan membawa mutasi, pembatalan cache, dan render ulang halaman dalam <b>satu roundtrip</b> HTTP.',
    'Masalah yang paling sering muncul bukan “action tidak jalan”. Yang sering jadi sumber bug dan celah keamanan: mempercayai argumen dari klien (termasuk objek lengkap berisi pemilik data), mengembalikan rekaman mentah basis data ke UI, melipatgandakan logika validasi di dua tempat, mengira <code>Promise.all</code> men-paralelkan beberapa action, dan menemui error “Failed to find Server Action” setelah deploy karena action ID berputar.',
    'Bab ini membedah Server Actions dari definisi <code>"use server"</code>, perbandingannya dengan Route Handler, argument dan FormData, mutasi serta validasi, error handling, redirect, dan strategi revalidation — lalu menyusunnya menjadi <b>arsitektur backend</b>: struktur folder, service layer, repository pattern, lapisan validasi, dan arsitektur error handling. Prasyarat: Bab 14 (Route Handlers) dan Bab 13 (form serta mutasi).'
  ],
  objectives: [
    'Mendefinisikan Server Action lewat direktif "use server" pada level berkas dan level fungsi',
    'Memilih antara Server Action dan Route Handler berdasarkan kebutuhan pemanggil',
    'Membangun mutasi dengan argumen tervalidasi, otorisasi dari session, dan nilai balik terbatas',
    'Menerapkan strategi revalidation serta redirect dalam satu roundtrip',
    'Menata backend berlapis: entry tipis, service, repository, schemas, dan penanganan error terpusat'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Server Action: Fungsi Biasa yang Dieksekusi di Server</h3><p>Tempatkan <code>"use server"</code> di baris pertama sebuah berkas dan seluruh fungsi ekspornya menjadi Server Action; tempelkan di atas satu fungsi bila hanya fungsi itu yang ingin dibuat action (pola ini lazim dipakai untuk action inline di dalam Server Component). Saat build, implementasi fungsi tetap berada di server, sedangkan klien menerima <b>referensi berisi action ID</b> yang dikirim sebagai POST ke rute tempat action itu dipakai.</p><p>Karena itu Server Action dan Route Handler adalah dua alat dengan kompromi berbeda. Route Handler adalah endpoint eksplisit dengan URL yang bisa dipanggil siapa pun; Server Action adalah pemanggilan fungsi yang menempel pada komponen dan otomatis membawa pembaruan UI.</p><table class="vocab"><tr><th>Aspek</th><th>Server Action</th><th>Route Handler</th></tr><tr><td><b>Deklarasi</b></td><td><code>"use server"</code> pada berkas atau fungsi</td><td>Ekspor <code>GET</code>/<code>POST</code> di <code>route.ts</code></td></tr><tr><td><b>Alamat</b></td><td>Tidak punya URL sendiri; POST ke rute pemanggil</td><td>URL tetap, misalnya <code>/api/v1/users</code></td></tr><tr><td><b>Pemanggil</b></td><td>Form, event handler, transisi klien</td><td>Klien eksternal, webhook, aplikasi lain</td></tr><tr><td><b>Hasil</b></td><td>Nilai balik plus RSC payload baru dalam satu respons</td><td>Respons mentah yang kamu bentuk sendiri</td></tr><tr><td><b>Cocok untuk</b></td><td>Mutasi dari dalam aplikasi</td><td>API publik, webhook, ekspor non-HTML</td></tr><tr><td><b>Validasi</b></td><td>Wajib di dalam action; argumen datang dari klien</td><td>Wajib di dalam handler; body dari jaringan</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Server Action dengan Argumen Tervalidasi dan Identitas dari Session',
      lang: 'ts',
      output: false,
      code: `// app/(dashboard)/products/actions.ts
"use server"

import { z } from "zod"
import { auth } from "@/lib/auth"
import { productService } from "@/services/product.service"
import { productSchema } from "@/schemas/product.schema"

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string; fieldErrors?: Record<string, string> }

export async function updateProduct(
  id: string,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await auth()
  if (!session?.user) {
    return { ok: false, code: "UNAUTHORIZED", message: "Silakan login dulu" }
  }

  const parsed = productSchema.partial().safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Isian belum valid",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const owned = await productService.findOwned(id, session.user.id)
  if (!owned) {
    return { ok: false, code: "NOT_FOUND", message: "Produk tidak ditemukan" }
  }

  const updated = await productService.update(id, parsed.data)
  return { ok: true, data: { id: updated.id } }
}`,
      explain: [
        'Argumen berupa <code>id</code> dan objek isian saja — <b>identitas pemilik tidak pernah datang dari klien</b>, melainkan dibaca dari session. Objek lengkap berisi pemilik dari klien adalah klasik celah otorisasi: penyerang cukup mengganti satu field.',
        'Nilai balik berupa union type <code>ActionResult</code> sehingga klien wajib menangani kedua cabang; dan yang dikembalikan hanya <code>id</code>, bukan seluruh rekaman. Data yang diserialisasi ke klien sebaiknya hanya yang ditampilkan UI.',
        '<code>productSchema.partial()</code> memperbolehkan sebagian field berubah, tetapi bentuk setiap field yang masuk tetap diperiksa — validasi tidak dipindah ke klien.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Satu Roundtrip: Mutasi, Revalidasi, dan Render Ulang</h3><p>Ketika action memanggil API pembatalan cache atau <code>refresh</code>, Next.js mengerjakan semuanya dalam satu request: action dieksekusi, rute dirender ulang di server, lalu nilai balik action dan RSC payload baru dikirim bersamaan. Klien tidak perlu fetch tambahan untuk melihat data terbaru.</p><ul><li><b><code>updateTag()</code></b> — kedaluwarsa seketika; pembacaan berikutnya (termasuk render ulang yang ikut dikirim bersama respons action) menunggu data segar. Pilih bila aksi perlu <i>read-your-own-writes</i>.</li><li><b><code>revalidatePath("/products")</code></b> — membatalkan berdasarkan URL; paling sederhana bila hanya satu rute yang terpengaruh.</li><li><b><code>refresh()</code></code> — mengambil ulang RSC payload rute saat ini tanpa membuang cache; dipakai bila tampilan bergantung pada keadaan di luar cache.</li><li><b><code>revalidateTag()</code> dengan profil stale-while-revalidate</b> — memicu pembaruan di latar dan <b>tidak</b> menyertakan render ulang seketika; halaman berubah pada pembacaan berikutnya.</li><li><b><code>redirect()</code></b> melempar kontrol khusus, jadi tidak ada kode sesudahnya — jangan pernah membungkusnya dalam <code>try/catch</code>, dan letakkan setelah revalidation agar tujuan membaca data segar.</li></ul><p>Ada satu batas perilaku yang sering mengejutkan: klien mengirim action <b>satu per satu</b>. Jika pengguna mengetuk tiga tombol dengan cepat, action kedua menunggu action pertama selesai. Karena itu <code>Promise.all</code> tidak men-paralelkan Server Action dari sisi klien — kerjakan paralelisme di dalam satu action, atau pakai Route Handler untuk permintaan baca.</p>'
    },
    {
      type: 'example',
      title: 'Mutasi dengan Strategi Revalidation dan Redirect',
      lang: 'ts',
      output: false,
      code: `// app/(dashboard)/products/actions.ts
"use server"

import { redirect } from "next/navigation"
import { revalidatePath, updateTag, refresh } from "next/cache"
import { auth } from "@/lib/auth"
import { productService } from "@/services/product.service"

export async function publishProduct(id: string) {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const product = await productService.findOwned(id, session.user.id)
  if (!product) redirect("/products?error=not-found")

  await productService.publish(product.id)

  updateTag("product:" + product.id)
  revalidatePath("/products")
  revalidatePath("/products/" + product.id)

  redirect("/products/" + product.id)
}

export async function refreshStats() {
  refresh()
  return { ok: true as const }
}`,
      explain: [
        'Urutan yang benar: <b>mutasi → pembatalan cache → redirect</b>. Membalik urutannya membuat halaman tujuan membaca data lama sebelum sempat diperbarui.',
        'Tag dipakai untuk invalidasi yang lebih presisi daripada path: banyak rute bisa berbagi satu tag <code>product:id</code>, dan satu perubahan membatalkan semuanya sekaligus tanpa menebak-nebak daftar URL.',
        '<code>refresh()</code> dipakai untuk memaksa pembacaan ulang tanpa membuang cache apa pun — cocok untuk statistik yang berubah karena alasan di luar cache, sementara <code>revalidatePath</code> tetap dipakai untuk data yang benar-benar baru disimpan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Keamanan Server Action</h3><p>Setiap action adalah <b>endpoint terbuka</b>: siapa pun yang bisa mengirim POST dengan action ID yang benar bisa menjalankannya, lewat DevTools, curl, atau replay dari aplikasi lain. Next.js memberi beberapa perlindungan bawaan, tetapi semuanya bersifat kerangka, bukan jaminan.</p><ul><li><b>Pemeriksaan CSRF</b> — header <code>Origin</code> dibandingkan dengan <code>Host</code> (atau <code>X-Forwarded-Host</code>); ketidakcocokan ditolak. Di balik proxy atau CDN, daftarkan domainnya pada <code>experimental.serverActions.allowedOrigins</code>.</li><li><b>Batas body 1MB</b> — untuk payload lebih besar naikkan lewat <code>experimental.serverActions.bodySizeLimit</code>, atau alihkan upload ke Route Handler.</li><li><b>Action ID terenkripsi</b> — referensi dibuat saat build dan fungsi yang tidak terpakai dibuang dari bundel klien.</li><li><b>Enklosure variabel</b> — variabel yang ditangkap action inline dienkripsi; untuk deploy multi-instance, setel <code>NEXT_SERVER_ACTIONS_ENCRYPTION_KEY</code> agar tetap bisa dibaca di semua instance.</li><li><b>Putaran action ID saat deploy</b> — ID dirotasi (maksimal setiap 14 hari), sehingga pengguna dengan build lama bisa mendapat “Failed to find Server Action”. Solusinya: rolling deploy dan jalur retry yang ramah, bukan layar error buntu.</li></ul><p>Di luar kerangka itu, kewajiban aplikasi tidak berubah: autentikasi dan otorisasi di dalam setiap action, seluruh argumen diperlakukan tidak tepercaya, identitas dibaca dari session, dan nilai balik dibatasi pada yang ditampilkan UI. Render-time gating — misalnya hanya menampilkan tombol untuk admin — bukan batas keamanan karena request bisa dikirim tanpa melalui UI.</p>'
    },
    {
      type: 'example',
      title: 'Struktur Backend Berlapis: Entry Tipis, Service, Repository, Skema',
      lang: 'ts',
      output: false,
      code: `src/
├── app/api/v1/products/route.ts      # tipis: parse -> service -> balas
├── app/(dashboard)/products/actions.ts # tipis: auth -> service -> revalidate
├── services/product.service.ts       # aturan bisnis dan urutan langkah
├── repositories/product.repository.ts# satu-satunya tempat query database
├── schemas/product.schema.ts         # bentuk data yang sah (Zod)
├── lib/                              # db, auth, api-response, api-error
└── types/

// schemas/product.schema.ts
export const productSchema = z.object({
  name: z.string().min(3).max(80),
  price: z.coerce.number().int().min(0),
})

// repositories/product.repository.ts — tahu SQL/ORM, tidak tahu HTTP
export const productRepository = {
  findOwned: (id: string, ownerId: string) =>
    db.product.findFirst({ where: { id, ownerId } }),
  update: (id: string, data: Partial<Product>) =>
    db.product.update({ where: { id }, data }),
}

// services/product.service.ts — tahu urutan langkah, tidak tahu bentuk respons
export class ValidationError extends Error {
  constructor(public fieldErrors: Record<string, string>) {
    super("VALIDATION_ERROR")
  }
}

export const productService = {
  async updateOwned(id: string, ownerId: string, input: unknown) {
    const parsed = productSchema.partial().safeParse(input)
    if (!parsed.success) {
      throw new ValidationError(parsed.error.flatten().fieldErrors)
    }
    const product = await productRepository.findOwned(id, ownerId)
    if (!product) throw new NotFoundError()
    return productRepository.update(id, parsed.data)
  },
}`,
      explain: [
        'Entry (route handler dan action) hanya mengurus tiga hal: memeriksa sesi, memanggil service, lalu membalas. Begitu logika bisnis terlihat dua kali di dua tempat, ia pindah ke service.',
        'Repository adalah satu-satunya tempat yang menyentuh ORM atau SQL. Ketika database berganti dari Prisma ke Drizzle, hanya folder ini yang berubah — service, validasi, dan handler tetap utuh.',
        'Error berupa kelas (<code>ValidationError</code>, <code>NotFoundError</code>, <code>ForbiddenError</code>) memungkinkan pemetaan ke status HTTP di <b>satu tempat</b>, alih-alih menyebarkan <code>try/catch</code> dengan <code>status: 400</code> yang berbeda-beda di puluhan handler.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memisahkan Tanggung Jawab, Bukan Memindahkan Folder</h3><p>Struktur folder di atas hanya berguna bila batas tanggung jawabnya dipegang. Pisahkan berdasarkan <i>alasan perubahan</i>: aturan bisnis berubah saat kebijakan perusahaan berubah, query berubah saat teknologi data berubah, dan skema berubah saat kontrak input berubah. Jika satu perubahan kecil memaksa kamu menyentuh lima folder, batasnya sudah salah digambar.</p><table class="vocab"><tr><th>Lapisan</th><th>Tanggung jawab</th><th>Berkas contoh</th></tr><tr><td><b>Entry</b></td><td>Membaca request, memeriksa sesi, membalas, memicu revalidation</td><td><code>route.ts</code>, <code>actions.ts</code></td></tr><tr><td><b>Validation layer</b></td><td>Menentukan bentuk data yang sah untuk query, body, dan argumen</td><td><code>schemas/*.ts</code></td></tr><tr><td><b>Service layer</b></td><td>Urutan langkah, kebijakan izin, transaksi, dan error bisnis</td><td><code>services/*.ts</code></td></tr><tr><td><b>Repository layer</b></td><p><td>Akses data tunggal: query, koneksi, dan pemetaan baris</td><td><code>repositories/*.ts</code></td></tr><tr><td><b>Lib</b></td><td>Utilitas lintas fitur: koneksi DB, auth, pembungkus respons, error</td><td><code>lib/*.ts</code></td></tr></table><p>Mulailah sederhana: handler yang sehat boleh memanggil satu service tanpa repository terpisah selama belum ada pemakai kedua. Yang harus dihindari adalah menggabungkan segalanya ke dalam handler agar “cepat” — begitu API publik, webhook, dan Server Action membutuhkan aturan yang sama, ketiganya akan menyalin kode satu sama lain.</p>'
    },
    {
      type: 'tip',
      title: 'Satu Skema, Dua Tempat Pemakaian',
      text: 'Simpan skema Zod di schemas/ lalu gunakan kembali di Route Handler, Server Action, dan klien. Satu sumber aturan berarti perubahan seperti “nama minimal 5 karakter” berlaku serentak di ketiganya. Menggandakan aturan dengan kode terpisah adalah resep inkonsistensi yang baru terlihat setelah pelanggan melaporkan form yang lolos di satu halaman dan ditolak di halaman lain.'
    },
    {
      type: 'warn',
      title: 'Argumen Action Bukan Bukti Kepemilikan',
      text: 'Skema yang valid hanya membuktikan bentuk data, bukan hak milik. Objek penuh yang datang dari klien bisa saja menunjuk baris milik orang lain — kirimkan hanya ID plus perubahan, lalu baca ulang barisnya dari basis data dengan filter session. Sama pentingnya: jangan mengembalikan rekaman mentah (termasuk field tersembunyi seperti hash kata sandi atau token) ke klien, karena nilai balik action ikut diserialisasi dan bisa dibaca siapa pun yang memanggilnya.'
    },
    {
      type: 'vocab',
      items: [
        ['Server Action', 'Fungsi ber-<code>"use server"</code> yang dieksekusi di server dan dipanggil dari form, event handler, atau transisi klien.'],
        ['use server', 'Direktif yang menandai berkas atau fungsi sebagai kode server; di klien tersisa action ID beserta dispatcher.'],
        ['Action ID', 'Referensi terenkripsi yang dibuat saat build untuk memanggil satu Server Action tertentu.'],
        ['Roundtrip', 'Satu perjalanan request–respons; mutasi, revalidasi, dan render ulang selesai dalam satu roundtrip.'],
        ['updateTag', 'API pembatalan cache berdasarkan tag yang seketika kedaluwarsa dan menyertakan render ulang pada respons action.'],
        ['revalidatePath', 'API pembatalan cache berdasarkan URL path, dipakai ketika hanya satu rute yang terpengaruh.'],
        ['refresh', 'API yang mengambil ulang RSC payload rute saat ini tanpa membuang cache.'],
        ['Service layer', 'Lapisan yang menyimpan urutan langkah dan kebijakan bisnis, bebas dari bentuk HTTP maupun detail query.'],
        ['Repository pattern', 'Pola yang menempatkan seluruh akses data di satu lapisan sehingga teknologi database bisa diganti tanpa menyentuh bisnis.'],
        ['Validation layer', 'Lapisan skema yang menentukan bentuk data sah untuk body, query, dan argumen action.'],
        ['Error handling architecture', 'Kelas error khusus yang dipetakan ke status HTTP di satu tempat, bukan try/catch tersebar di banyak handler.'],
        ['allowedOrigins', 'Konfigurasi <code>experimental.serverActions.allowedOrigins</code> untuk domain proxy/CDM yang diizinkan memanggil action.']
      ]
    }
  ],
  recap: [
    'Server Action dibuat dengan "use server" dan dipanggil seperti fungsi biasa; Route Handler adalah endpoint eksplisit — pilih berdasarkan siapa yang memanggil.',
    'Identitas dibaca dari session, argumen hanya berisi ID plus perubahan, dan nilai balik dibatasi pada yang ditampilkan UI.',
    'Mutasi, pembatalan cache, dan render ulang selesai dalam satu roundtrip; redirect menjadi langkah terakhir karena ia menghentikan eksekusi.',
    'Klien mengirim action satu per satu, sehingga Promise.all tidak men-paralelkan Server Action dari sisi klien.',
    'Perlindungan bawaan (CSRF origin check, batas 1MB, action ID terenkripsi) adalah kerangka; otorisasi tetap wajib di dalam setiap action.',
    'Arsitektur berlapis menaruh entry tipis, service, repository, schemas, dan lib — pisahkan berdasarkan alasan perubahan, bukan sekadar nama folder.'
  ]
});
