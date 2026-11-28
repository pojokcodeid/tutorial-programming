/* ============================================================
   Pelajaran Next.js — Bab 23: Server Actions Lanjutan dan Optimistic UI
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'optimistic-ui',
  title: 'Server Actions Lanjutan dan Optimistic UI',
  chapter: 'Advanced',
  duration: '13–17 menit',
  intro: [
    'Bayangkan kamu menekan tombol Suka pada sebuah postingan. Angkanya langsung naik satu tanpa menunggu server mengonfirmasi, dan hanya bila server menolak angka itu kembali turun serta muncul pesan error. Perilaku inilah yang disebut <b>optimistic UI</b> — UI berubah dulu, server menyusul — dan React 19 menyediakan dua hook khusus untuk membangunnya bersama Server Actions: <code>useOptimistic</code> dan <code>useActionState</code>.',
    'Masalah yang diselesaikan sangat nyata: formulir yang hanya menampilkan spinner lalu memuat ulang halaman terasa lambat; validasi yang hanya berjalan di browser bisa dilewati pengguna jahat; dan aksi yang tidak memeriksa sesi di server adalah celah kebocoran data. Bab ini mengubah Server Actions dari sekadar tombol submit menjadi lapisan mutasi yang tervalidasi, berstatus jelas, dan aman.',
    'Kamu akan mempelajari komposisi dan aksi yang dapat dipakai ulang, validasi berbasis skema di sisi server, pemetaan <code>useActionState</code> untuk pending/error/form state, optimistic update beserta mekanisme rollback-nya, penanganan mutasi bersamaan, serta daftar keamanan action. Prasyarat: Server Actions dasar (bab sebelumnya), React hooks, dan penanganan form.'
  ],
  objectives: [
    'Menyusun Server Action yang dapat dipakai ulang dengan validasi berbasis skema di server',
    'Menghubungkan useActionState dengan pending, error, dan form state pada formulir nyata',
    'Menerapkan optimistic update memakai useOptimistic beserta rollback saat action gagal',
    'Menangani mutasi bersamaan tanpa menyimpan data basi di UI',
    'Mengamankan Server Action dengan pemeriksaan sesi, otorisasi, dan validasi ulang di server'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Komposisi Action dan Validasi di Server</h3><p><b>Action composition</b> berarti memecah aksi besar menjadi fungsi kecil yang saling memanggil: pemeriksaan sesi, pemeriksaan kepemilikan, lalu penulisan data. Fungsi bantu tidak diekspor sebagai action, sehingga klien tidak bisa memanggilnya langsung — klien hanya melihat aksi yang kamu izinkan. Dengan pola ini aturan bisnis hidup di satu tempat dan dipakai ulang oleh <code>update</code>, <code>archive</code>, maupun <code>delete</code>.</p><p><b>Validasi server-side wajib</b> karena validasi di browser hanya kenyamanan, bukan keamanan: request bisa dikirim ulang lewat curl tanpa melewati JavaScript halaman. Skema Zod yang sama dipakai dua kali — di klien untuk umpan balik cepat, di server untuk keputusan akhir. Untuk kesalahan yang <i>diperkirakan</i> (field kosong, harga negatif) kembalikan objek error, jangan <code>throw</code>; error lemparan akan terbaca sebagai kegagalan server dan memicu error boundary.</p><table class="vocab"><tr><th>Nilai dari useActionState</th><th>Arti</th><th>Dipakai untuk</th></tr><tr><td>state</td><td>Nilai balik terakhir dari action</td><td>Menampilkan error per field, id hasil simpan</td></tr><tr><td>formAction</td><td>Wrapper action siap pakai untuk form</td><td>Prop <code>action</code> pada elemen form</td></tr><tr><td>pending</td><td>true selama action berjalan</td><td>Menonaktifkan tombol, mengganti label tombol</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Action tervalidasi dengan useActionState',
      lang: 'tsx',
      output: false,
      code: `// app/products/actions.ts
"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"

const ProductSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter"),
  price: z.coerce.number().positive("Harga harus lebih dari 0"),
})

export type ProductErrors = {
  name?: string[]
  price?: string[]
}

export async function createProduct(
  prev: { errors: ProductErrors; id?: string },
  formData: FormData
) {
  const parsed = ProductSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
  })

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const product = await db.product.create({ data: parsed.data })
  revalidatePath("/products")
  return { errors: {}, id: product.id }
}

// app/products/ProductForm.tsx
"use client"

import { useActionState } from "react"
import { createProduct } from "./actions"

export function ProductForm() {
  const [state, formAction, pending] = useActionState(createProduct, {
    errors: {},
  })

  return (
    <form action={formAction}>
      <label htmlFor="name">Nama</label>
      <input id="name" name="name" aria-invalid={!!state.errors.name} />
      {state.errors.name && <p role="alert">{state.errors.name[0]}</p>}

      <label htmlFor="price">Harga</label>
      <input id="price" name="price" type="number" />
      {state.errors.price && <p role="alert">{state.errors.price[0]}</p>}

      <button disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan"}
      </button>
    </form>
  )
}`,
      explain: [
        'Signature React 19: <code>useActionState(action, initialState)</code> mengembalikan <code>[state, formAction, pending]</code>. <code>state</code> adalah apa pun yang dikembalikan action pada pemanggilan terakhir — inilah jalur error dari server ke layar.',
        'Input tidak dikosongkan saat validasi gagal karena nilai kontrol berasal dari DOM; pengguna memperbaiki satu karakter, bukan mengetik ulang seluruh form. <code>aria-invalid</code> dan <code>role="alert"</code> membuat pesan error terbaca pembaca layar.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Optimistic UI: Berubah Dulu, Server Menyusul</h3><p><b>Optimistic update</b> adalah keputusan untuk menampilkan hasil yang <i>diharapkan</i> sebelum hasil sebenarnya tiba. Manfaatnya adalah latensi yang terasa nol: pengguna tidak menunggu round-trip jaringan. Risikonya adalah UI bisa bohong — karena itu pola ini selalu berpasangan dengan <b>rollback</b>: bila action gagal, salinan sementara dibuang dan layar kembali ke keadaan benar dari server.</p>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 300" width="760" role="img" aria-label="Alur optimistic update dari klik pengguna hingga sinkronisasi atau rollback">
        <rect x="30" y="30" width="180" height="70" rx="10" class="u-box"/>
        <text x="120" y="58" class="u-title" text-anchor="middle">1 · Klik Simpan</text>
        <text x="120" y="82" class="u-lbl" text-anchor="middle">submit, data terkirim</text>

        <line x1="218" y1="65" x2="274" y2="65" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="246" y="52" class="u-lbl" text-anchor="middle">tanpa tunggu</text>

        <rect x="280" y="30" width="180" height="70" rx="10" class="u-hl"/>
        <text x="370" y="58" class="u-title" text-anchor="middle">2 · Optimistic update</text>
        <text x="370" y="82" class="u-lbl" text-anchor="middle">UI berubah seketika</text>

        <line x1="468" y1="65" x2="524" y2="65" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="496" y="52" class="u-lbl" text-anchor="middle">request</text>

        <rect x="530" y="30" width="200" height="70" rx="10" class="u-box"/>
        <text x="630" y="58" class="u-title" text-anchor="middle">3 · Server menyimpan</text>
        <text x="630" y="82" class="u-lbl" text-anchor="middle">validasi + tulis ke DB</text>

        <line x1="630" y1="108" x2="630" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="690" y="133" class="u-lbl" text-anchor="middle">sukses</text>

        <rect x="530" y="155" width="200" height="70" rx="10" class="u-box"/>
        <text x="630" y="183" class="u-title" text-anchor="middle">4a · Sinkronisasi</text>
        <text x="630" y="207" class="u-lbl" text-anchor="middle">data asli mengganti salinan</text>

        <path d="M 560 108 L 560 140 L 370 140 L 370 150" class="u-dash" fill="none" marker-end="url(#u-arrow)"/>
        <text x="455" y="133" class="u-lbl" text-anchor="middle">gagal</text>

        <rect x="280" y="155" width="180" height="70" rx="10" class="u-hl"/>
        <text x="370" y="183" class="u-title" text-anchor="middle">4b · Rollback</text>
        <text x="370" y="207" class="u-lbl" text-anchor="middle">salinan dibuang + error</text>

        <path d="M 370 232 L 370 266 L 120 266 L 120 230" class="u-dash" fill="none" marker-end="url(#u-arrow)"/>
        <text x="250" y="258" class="u-lbl" text-anchor="middle">UI kembali ke keadaan benar</text>

        <rect x="30" y="155" width="180" height="70" rx="10" class="u-box"/>
        <text x="120" y="183" class="u-title" text-anchor="middle">UI pengguna</text>
        <text x="120" y="207" class="u-lbl" text-anchor="middle">konsisten lagi</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 23.1</b> — Alur optimistic update: salinan sementara tampil lebih dulu, lalu diganti data server (sukses) atau dibuang (gagal)</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Like optimistic dengan rollback otomatis',
      lang: 'tsx',
      output: false,
      code: `// app/posts/LikeButton.tsx
"use client"

import { useOptimistic, useTransition } from "react"
import { toggleLike } from "./actions"

export function LikeButton({
  postId,
  likes,
  likedByMe,
}: {
  postId: string
  likes: number
  likedByMe: boolean
}) {
  const [optimisticLikes, setOptimistic] = useOptimistic(
    likes,
    (current, delta: number) => current + delta
  )
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    startTransition(async () => {
      // UI langsung naik; nilai ini hanya hidup selama action berjalan
      setOptimistic(likedByMe ? -1 : 1)
      // action melempar error -> React membuang salinan optimistic
      await toggleLike(postId, !likedByMe)
    })
  }

  return (
    <button onClick={handleClick} disabled={isPending}>
      Suka · {optimisticLikes}
    </button>
  )
}`,
      explain: [
        '<code>useOptimistic(stateAsli, reducer)</code> mengembalikan nilai turunan: state asli ditambah update sementara. Ketika action selesai (sukses maupun gagal), React membuang salinan itu dan kembali ke state asli — inilah rollback yang tidak perlu kamu tulis sendiri.',
        'Setelah sukses, state asli datang dari re-render baru (hasil <code>revalidatePath</code> atau data segar dari server). Jadi angka yang tampil selalu berakhir pada kebenaran server, bukan pada harapan pengguna.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Sinkronisasi dan Mutasi Bersamaan</h3><p>Optimistic state adalah <b>lapisan, bukan salinan data</b>. Selama dua aksi berjalan bersamaan, keduanya menerima lapisan optimistic masing-masing; ketika tiap action selesai, lapisannya dilepas dan UI menyatu pada state asli terbaru. Karena itu aturannya: jangan menyimpan hasil optimistic ke variabel sendiri di luar hook, dan jangan pernah menjadikan data server usang sebagai state permanen.</p><p>Mutasi bersamaan menuntut tiga kebiasaan. Pertama, <b>guard double-submit</b>: nonaktifkan tombol selama <code>pending</code> agar satu klik tidak mengirim dua baris. Kedua, <b>urutan yang konsisten di server</b> — pakai transaksi atau kondisi bersyarat (misalnya <code>WHERE qty &gt; 0</code>) agar dua permintaan saling kejar tidak menghasilkan angka negatif. Ketiga, <b>identitas aksi</b>: bila aksi dapat saling menimpa (edit dua kolom berbeda), kembalikan versi data atau id dari server agar klien tahu data mana yang basi.</p>'
    },
    {
      type: 'example',
      title: 'Action composition: aturan kepemilikan dipakai ulang',
      lang: 'ts',
      output: false,
      code: `// app/products/actions.ts
"use server"

import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

// Helper TIDAK diexport: klien tidak bisa memanggilnya
async function requireOwner(id: string) {
  const session = await auth()
  if (!session?.user) throw new Error("UNAUTHORIZED")

  const product = await db.product.findUnique({ where: { id } })
  if (!product) throw new Error("NOT_FOUND")
  if (product.ownerId !== session.user.id) throw new Error("FORBIDDEN")

  return { session, product }
}

export async function archiveProduct(id: string) {
  await requireOwner(id)
  await db.product.update({
    where: { id },
    data: { archived: true },
  })
  revalidatePath("/dashboard/products")
  return { ok: true }
}

export async function deleteProduct(id: string) {
  await requireOwner(id)
  await db.product.delete({ where: { id } })
  revalidatePath("/dashboard/products")
  return { ok: true }
}`,
      explain: [
        'Kedua action memakai pemeriksaan yang sama tanpa menyalinnya. Menambah action berarti menambah satu baris pemanggilan, bukan menulis ulang aturan sesi dan kepemilikan.',
        'Error <code>UNAUTHORIZED</code> / <code>FORBIDDEN</code> sengaja dilempar: itu kondisi tak terduga bagi klien dan layak memicu error boundary. Bandingkan dengan validasi field yang dikembalikan sebagai objek agar tampil di form.'
      ]
    },
    {
      type: 'tip',
      title: 'Pakai Optimistic untuk Aksi Ringan dan Terbalik',
      text: 'Optistic UI paling tepat untuk aksi yang cepat dan mudah dibatalkan: suka, tambah ke keranjang, tandai sudah dibaca. Untuk aksi berat atau tidak dapat dibatalkan (unggah file besar, pembayaran, pengiriman email), tampilkan <b>pending state</b> yang jujur — spinner atau langkah progres — daripada berpura-pura selesai lebih dulu.'
    },
    {
      type: 'warn',
      title: 'Jangan Pernah Menjadikan Klien sebagai Penjaga Keamanan',
      text: 'Menonaktifkan tombol, menyembunyikan form, atau memvalidasi dengan Zod di klien semuanya hanya UX. Server Action tetap bisa dipanggil langsung dengan payload apa pun. Pemeriksaan sesi, otorisasi kepemilikan, dan validasi skema wajib diulang di dalam action — tanpa itu, satu permintaan manual sudah cukup untuk mengubah data milik orang lain.'
    },
    {
      type: 'vocab',
      items: [
        ['Optistic UI', 'Pola menampilkan hasil yang diharapkan sebelum server mengonfirmasi, lalu menyinkronkan atau mengembalikannya bila gagal.'],
        ['useOptimistic', 'Hook React 19 yang mengembalikan state turunan: state asli ditambah update sementara selama action berjalan.'],
        ['useActionState', 'Hook React 19 yang menghubungkan action dengan form, mengembalikan state balik, formAction, dan status pending.'],
        ['Rollback', 'Pengembalian UI ke keadaan benar ketika action optimistic gagal; dilakukan otomatis oleh React saat action selesai gagal.'],
        ['Pending state', 'Status bahwa sebuah action masih berjalan; dasar untuk menonaktifkan tombol dan menampilkan indikator proses.'],
        ['Form state', 'Segala bentuk data formulir yang hidup di sisi klien: nilai input, error per field, dan status pengiriman.'],
        ['Action composition', 'Penyusunan aksi besar dari fungsi bantu kecil (sesi, otorisasi, penulisan) yang dipakai ulang antar action.'],
        ['Server-side validation', 'Pengulangan validasi di server dengan skema yang sama; satu-satunya validasi yang benar-benar menjamin integritas data.'],
        ['Concurrent mutations', 'Beberapa mutasi yang berjalan bersamaan; menuntut guard double-submit, urutan konsisten di server, dan rekonsiliasi hasil.'],
        ['revalidatePath', 'Fungsi Next.js yang memperbarui cache rute tertentu setelah mutasi agar tampilan segar tidak menampilkan data lama.'],
        ['Error state', 'Kondisi hasil action berupa kegagalan yang diharapkan, dikembalikan sebagai objek agar bisa ditampilkan per field.'],
        ['Transition', 'Jalur React untuk menjalankan pembaruan UI non-urgen; wadah untuk startTransition dan status isPending.']
      ]
    }
  ],
  recap: [
    'Server Action lanjutan hidup di tiga lapis: komposisi fungsi bantu, validasi skema di server, dan status yang dikembalikan ke klien.',
    'useActionState menghasilkan [state, formAction, pending] — state untuk error, formAction untuk form, pending untuk tombol.',
    'Optistic UI menampilkan harapan lebih dulu; useOptimistic membuat salinan sementara yang otomatis dibuang saat action selesai, itulah rollback.',
    'Mutasi bersamaan butuh guard double-submit, urutan konsisten di server, dan penyatuan kembali ke state asli terbaru.',
    'Validasi klien hanya kenyamanan; sesi, otorisasi, dan validasi wajib diulang di dalam action karena action bisa dipanggil langsung.'
  ]
});
