/* ============================================================
   Pelajaran Next.js — Bab 13: Form, Validasi, dan Mutasi Data
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'mutation-form',
  title: 'Form, Validasi, dan Mutasi Data',
  chapter: 'Data Fetching',
  duration: '14–18 menit',
  intro: [
    'Bayangkan loket pendaftaran kantor: pengunjung menulis formulir, tetapi petugas tetap membaca ulang isian sebelum mencatatnya ke buku besar. Form di aplikasi web bekerja persis begitu — browser mengirim <b>FormData</b>, server memeriksa ulang, lalu memutuskan apakah data layak masuk basis data. Tidak ada satu pun baris isian yang boleh dipercaya hanya karena lolos di browser.',
    'Masalah yang paling sering muncul bukan “form tidak bisa dikirim”. Yang sering jadi sumber bug: validasi yang hanya hidup di klien sehingga bisa dilewati dengan curl, halaman daftar yang tidak berubah setelah data baru disimpan, form yang terkirim dua kali karena tombol tidak pernah dinonaktifkan, dan input yang kosong total ketika validasi gagal.',
    'Bab ini membedah alur mutasi dari ujung ke ujung: submission dan <code>FormData</code>, validasi dua lapis dengan satu skema, error per kolom, <code>redirect</code> plus revalidation setelah sukses, lalu kamu menyatukannya dalam mini project <b>Product Management</b> — daftar, detail, pencarian, filter, pagination, create/edit/delete, loading, dan error. Prasyarat: Server vs Client Component serta data fetching (Tahap 3.1–3.4).'
  ],
  objectives: [
    'Membangun form yang mengirim FormData ke Server Action dengan useActionState',
    'Memvalidasi input di klien sekaligus di server memakai satu skema yang sama',
    'Mengembalikan error per kolom sambil mempertahankan nilai form saat submit gagal',
    'Menjalankan revalidatePath dan redirect setelah mutasi berhasil',
    'Menyelesaikan CRUD Product Management dengan search, filter, pagination, loading, dan error'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Form sebagai Kontrak yang Diperiksa di Server</h3><p>Form HTML adalah protokol tertua di web: <code>action</code> menentukan tujuan, <code>method</code> menentukan HTTP method, dan setiap atribut <code>name</code> pada input menjadi kunci pada objek <b>FormData</b>. Di App Router, <code>&lt;form action={myAction}&gt;</code> dapat menunjuk Server Action, sehingga submit berjalan sebagai POST ke rute yang sama — tanpa fetch manual, tanpa endpoint terpisah.</p><p>Tiga sifat yang wajib dipegang: (1) form tetap bisa dikirim walau JavaScript gagal dimuat, inilah <i>progressive enhancement</i>; (2) semua nilai datang sebagai <b>string</b>, jadi angka, tanggal, dan boolean wajib dikonversi atau divalidasi ulang; (3) payload Server Action dibatasi <b>1MB secara bawaan</b>, sehingga upload besar butuh konfigurasi <code>experimental.serverActions.bodySizeLimit</code>.</p>'
    },
    {
      type: 'text',
      html: '<h3>Validasi Dua Lapis, Satu Sumber Kebenaran</h3><p>Validasi klien memberi umpan balik seketika; validasi server memberi keputusan akhir. Keduanya sebaiknya memakai <b>skema yang sama</b> — biasanya Zod — supaya aturan tidak pernah terbelah menjadi dua versi yang berbeda. Menggandakan aturan dengan kode terpisah adalah resep inkonsistensi yang sulit ditemukan.</p><table><thead><tr><th>Aspek</th><th>Validasi klien</th><th>Validasi server</th></tr></thead><tbody><tr><td><b>Tujuan</b></td><td>Umpan balik cepat tanpa jaringan</td><td>Keputusan akhir atas data</td></tr><tr><td><b>Kecepatan</b></td><td>Instan, di browser</td><td>Butuh satu roundtrip</td></tr><tr><td><b>Keamanan</b></td><td>Tidak ada — bisa dilewati</td><td>Satu-satunya yang berlaku</td></tr><tr><td><b>Posisi</b></td><td>Sebelum tombol submit aktif</td><td>Baris pertama setelah action dimulai</td></tr><tr><td><b>Kegagalan</b></td><td>Menyamar saat JS gagal dimuat</td><td>Selalu berjalan, tanpa terkecuali</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Form Klien dengan useActionState',
      lang: 'tsx',
      output: false,
      code: `"use client"

import { useActionState } from "react"
import { createProduct, type ProductFormState } from "./actions"

const initial: ProductFormState = { status: "idle" }

export function ProductForm() {
  const [state, formAction, pending] = useActionState(createProduct, initial)

  return (
    <form action={formAction}>
      <label>
        Nama produk
        <input name="name" defaultValue={state.values?.name ?? ""} />
      </label>
      {state.errors?.name && <p role="alert">{state.errors.name}</p>}

      <label>
        Harga
        <input
          name="price"
          type="number"
          min={0}
          defaultValue={state.values?.price ?? ""}
        />
      </label>
      {state.errors?.price && <p role="alert">{state.errors.price}</p>}

      <button type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan produk"}
      </button>

      <p role="status">{state.message}</p>
    </form>
  )
}`,
      explain: [
        '<code>useActionState(action, initialState)</code> mengembalikan <code>[state, formAction, pending]</code>: state adalah nilai balik action, formAction dipasang ke <code>&lt;form&gt;</code>, dan pending menandai aksi sedang berjalan.',
        'Tombol dinonaktifkan selama pending sehingga pengguna tidak mengirim dua kali; labelnya juga berubah agar statusnya terlihat. <code>role="alert"</code> dan <code>role="status"</code> membuat pembaca layar ikut mengumumkan galat dan pesan sukses.',
        'Nilai form disimpan kembali ke <code>state.values</code> memakai <code>defaultValue</code>, bukan <code>value</code> — ketika validasi gagal, kolom tetap terisi sehingga pengguna cukup memperbaiki yang salah.'
      ]
    },
    {
      type: 'example',
      title: 'Server Action: Skema, Validasi, Simpan, Revalidasi, Redirect',
      lang: 'ts',
      output: false,
      code: `"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { productRepository } from "@/repositories/product.repository"

const productSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter").max(80),
  price: z.coerce.number().int("Harga harus bilangan bulat").min(0),
  stock: z.coerce.number().int().min(0).default(0),
  category: z.enum(["makanan", "minuman", "aksesoris"]),
})

export type ProductFormState = {
  status: "idle" | "error" | "success"
  message?: string
  errors?: Record<string, string>
  values?: Record<string, string>
}

export async function createProduct(
  prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>
  const parsed = productSchema.safeParse(raw)

  if (!parsed.success) {
    return {
      status: "error",
      message: "Isian belum valid. Periksa kolom bertanda merah.",
      errors: Object.fromEntries(
        parsed.error.issues.map((issue) => [issue.path.join("."), issue.message])
      ),
      values: raw,
    }
  }

  const product = await productRepository
    .create(parsed.data)
    .catch(() => null)

  if (!product) {
    return { status: "error", message: "Gagal menyimpan. Coba lagi." }
  }

  revalidatePath("/products")
  redirect("/products/" + product.id)
}`,
      explain: [
        'Karena FormData hanya berisi string, <code>z.coerce.number()</code> mengubahnya menjadi angka sekaligus memeriksa nilai. Skema ini bisa dipakai ulang di Route Handler maupun di sisi klien.',
        'Error per kolom dikembalikan sebagai record dan dipetakan oleh form; nilai isian lama ikut dikembalikan agar pengguna tidak mengetik ulang seluruh form.',
        '<code>redirect()</code> menghentikan eksekusi dengan melempar kontrol khusus, jadi tidak ada kode sesudahnya. <code>revalidatePath</code> berjalan lebih dulu agar tujuan redirect membaca data yang sudah segar.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Satu Roundtrip: Mutasi, Revalidasi, dan Redirect</h3><p>Ketika action memanggil <code>revalidatePath</code>, <code>updateTag</code>, <code>refresh</code>, atau <code>redirect</code>, Next.js mengerjakan semuanya dalam <b>satu request HTTP</b>: action dieksekusi, rute dirender ulang di server, lalu nilai balik action dan RSC payload baru kembali bersamaan. Klien tidak perlu fetch tambahan untuk melihat data terbaru.</p><ul><li><b><code>revalidatePath("/products")</code></b> — buang cache daftar; dipakai setelah create, update, dan delete.</li><li><b><code>revalidatePath("/products/" + id)</code></b> — buang cache detail; wajib dipanggil saat judul atau harga berubah.</li><li><b><code>redirect()</code></b> harus menjadi langkah terakhir; pindahkan <code>revalidate</code> sebelumnya agar halaman tujuan tidak membaca data basi.</li><li>Jangan pernah membungkus <code>redirect</code> dalam <code>try/catch</code> — error kontrolnya akan tertangkap dan navigasi batal diam-diam.</li></ul>'
    },
    {
      type: 'example',
      title: 'Product Management: Daftar dengan Search, Filter, dan Pagination',
      lang: 'tsx',
      output: false,
      code: `import { getProducts } from "@/services/product.service"
import { ProductForm } from "./product-form"

type SearchParams = Promise<{ q?: string; category?: string; page?: string }>

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { q = "", category = "", page = "1" } = await searchParams
  const current = Math.max(1, Number.parseInt(page, 10) || 1)

  const { items, total } = await getProducts({
    q,
    category,
    page: current,
    pageSize: 10,
  })
  const pages = Math.max(1, Math.ceil(total / 10))

  return (
    <main>
      <h1>Produk ({total})</h1>
      <ProductForm />

      <form method="get">
        <input name="q" defaultValue={q} placeholder="Cari produk" />
        <select name="category" defaultValue={category}>
          <option value="">Semua kategori</option>
          <option value="makanan">Makanan</option>
          <option value="minuman">Minuman</option>
        </select>
        <button type="submit">Terapkan</button>
      </form>

      <ul>
        {items.map((p) => (
          <li key={p.id}>
            <a href={"/products/" + p.id}>{p.name}</a> — Rp{p.price}
          </li>
        ))}
      </ul>

      <nav>
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <a key={n} href={"?q=" + q + "&category=" + category + "&page=" + n}>
            {n}
          </a>
        ))}
      </nav>
    </main>
  )
}`,
      explain: [
        'Di Next.js 15+, <code>searchParams</code> adalah <b>Promise</b> sehingga wajib <code>await</code> sebelum dibaca — pola yang sama berlaku untuk <code>params</code>.',
        'Seluruh state daftar (q, category, page) hidup di URL. Hasilnya: halaman bisa di-refresh, dibagikan, ditandai, dan tombol kembali browser berperilaku benar tanpa state tersembunyi.',
        'Form filter memakai <code>method="get"</code> sehingga tetap berfungsi tanpa JavaScript. Setelah action memanggil <code>revalidatePath("/products")</code>, daftar ini ikut dirender ulang dalam respons action yang sama.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Checklist Mini Project: Product Management</h3><p>Sebelum menyentuh edit dan delete, pastikan seluruh fitur ini sudah berjalan bersama:</p><ol><li><b>Daftar</b> — membaca data di Server Component dengan <code>await searchParams</code>.</li><li><b>Detail</b> — rute <code>/products/[id]</code> dengan <code>await params</code> dan <code>notFound()</code> saat id tidak ada.</li><li><b>Search, filter, pagination</b> — semua lewat query string.</li><li><b>Create, edit, delete</b> — lewat Server Action dengan validasi server.</li><li><b>Loading</b> — <code>loading.tsx</code> menampilkan skeleton saat navigasi atau suspense berjalan.</li><li><b>Error</b> — <code>error.tsx</code> menangkap kegagalan render; kegagalan form ditangani oleh state action, bukan error boundary.</li><li><b>Revalidation</b> — setiap mutasi memanggil <code>revalidatePath</code> pada rute yang terpengaruh.</li></ol>'
    },
    {
      type: 'example',
      title: 'Edit dan Delete dengan Pemeriksaan Izin di Server',
      lang: 'ts',
      output: false,
      code: `"use server"

import { revalidatePath } from "next/cache"
import { notFound, redirect } from "next/navigation"
import { productSchema } from "@/schemas/product.schema"
import { productRepository } from "@/repositories/product.repository"
import { requireAdmin } from "@/lib/auth"

export async function updateProduct(id: string, formData: FormData) {
  const user = await requireAdmin()
  const existing = await productRepository.findForOwner(id, user.id)
  if (!existing) notFound()

  const parsed = productSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    redirect("/products/" + id + "?error=invalid")
  }

  await productRepository.update(id, parsed.data)
  revalidatePath("/products")
  revalidatePath("/products/" + id)
  redirect("/products/" + id)
}

export async function deleteProduct(id: string) {
  const user = await requireAdmin()
  const product = await productRepository.findForOwner(id, user.id)
  if (!product) notFound()

  await productRepository.remove(id)
  revalidatePath("/products")
}`,
      explain: [
        'ID datang dari klien, tetapi <b>isian barisnya dibaca ulang dari server</b> dan dicek pemiliknya. Klien hanya boleh menyatakan “barang mana”, bukan “barang milik siapa dan isinya apa”.',
        '<code>notFound()</code> melempar 404 tanpa membocorkan keberadaan resource ke pihak yang tidak berhak; <code>requireAdmin()</code> berjalan di server terlepas dari apakah tombolnya sempat dirender di UI.',
        'Update membatalkan dua cache — daftar dan detail — karena keduanya menampilkan data yang berubah. Delete cukup membatalkan daftar, ditambah halaman detail bila masih ada di cache.'
      ]
    },
    {
      type: 'tip',
      title: 'URL adalah Tempat Terbaik untuk State Daftar',
      text: 'Simpan q, category, dan page pada query string, bukan useState. Kamu mendapatkan refresh, back button, bookmark, dan pembagian tautan secara gratis, dan Server Component membacanya tanpa efek tambahan. State yang hanya hidup di komponen akan hilang saat pengguna refresh — persis saat mereka paling membutuhkannya.'
    },
    {
      type: 'warn',
      title: 'Validasi Klien Bukan Pertahanan',
      text: 'Semua aturan yang hanya ada di browser bisa dilewati dengan curl, Postman, atau DevTools. Setiap Server Action dan Route Handler wajib memvalidasi ulang di server, memeriksa autentikasi serta otorisasi, dan tidak pernah mempercayai field tersembunyi (hidden input) sebagai sumber izin. Tombol dinonaktifkan hanya mencegah salah klik, bukan mencegah penyerang.'
    },
    {
      type: 'vocab',
      items: [
        ['FormData', 'Objek pasangan kunci-nilai hasil form; seluruh nilainya berupa string dan bisa memuat berkas File.'],
        ['Server Action', 'Fungsi async ber-<code>"use server"</code> yang dieksekusi di server dan dipanggil dari form atau transisi klien.'],
        ['useActionState', 'Hook React 19 yang menjalankan action, menyimpan nilai baliknya, dan memberi status pending pada form.'],
        ['Pending state', 'Status bahwa mutasi sedang berjalan; dipakai untuk menonaktifkan tombol dan mengubah label tombol.'],
        ['Validasi server-side', 'Pemeriksaan skema di server yang menjadi satu-satunya keputusan sah atas data masuk.'],
        ['Field error', 'Pesan galat per kolom yang dikembalikan action ke form agar pengguna tahu mana yang salah.'],
        ['Revalidation', 'Pembuatan ulang cache setelah mutasi agar halaman membaca data terbaru.'],
        ['revalidatePath', 'API Next.js yang membatalkan cache berdasarkan URL path, misalnya <code>/products</code>.'],
        ['redirect', 'API Next.js yang menghentikan ekseksi action dengan kontrol khusus lalu memindahkan pengguna.'],
        ['Search params', 'Bagian query URL; berupa Promise di Next.js 15+ sehingga harus di-await sebelum dibaca.'],
        ['Progressive enhancement', 'Kemampuan form tetap terkirim walau JavaScript gagal dimuat karena memakai POST bawaan browser.'],
        ['notFound', 'API Next.js yang melempar status 404 dan memicu segment not-found terdekat.']
      ]
    }
  ],
  recap: [
    'Form adalah kontrak: browser mengirim FormData, dan hanya server yang memutuskan apakah data layak disimpan.',
    'Validasi berjalan dua lapis dengan satu skema yang sama; validasi klien hanya kenyamanan, validasi server adalah keamanan.',
    'useActionState mengubah Server Action menjadi state balikan plus status pending untuk mencegah submit ganda.',
    'Setelah mutasi, jalankan revalidatePath lebih dulu, lalu redirect sebagai langkah terakhir — keduanya menyelesaikan render ulang dalam satu roundtrip.',
    'State daftar (search, filter, halaman) hidup di URL agar tahan refresh dan bisa dibagikan.',
    'Product Management yang utuh mencakup daftar, detail, CRUD, validasi, loading, error, dan revalidation yang saling terhubung.'
  ]
});
