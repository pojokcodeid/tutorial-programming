/* ============================================================
   Pelajaran Next.js — Bab 5: Navigasi, Link, dan Programmatic Routing
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'navigasi-program',
  title: 'Navigasi, Link, dan Programmatic Routing',
  chapter: 'Routing',
  duration: '15 menit',
  intro: [
    'Mengklik tautan di situs statis lama berarti satu hal: browser berhenti, mengunduh halaman baru dari nol, dan membangun ulang seluruh tampilan. Di App Router, <code>&lt;Link&gt;</code> menggantinya dengan perjalanan ringan — hanya bagian yang berubah yang disiapkan, layout tetap terpasang, dan pengguna melihat transisi alih-alih kedipan putih. Kualitas aplikasi modern sangat ditentukan oleh transisi kecil ini.',
    'Masalahnya, tidak semua navigasi bisa dilakukan dengan mengklik. Form login harus mengirim pengguna ke dashboard setelah berhasil; tombol filter harus memperbarui query tanpa menumpuk tombol Back; halaman yang datanya belum siap harus menampilkan indikator; dan akses ke halaman privat harus dialihkan ketika sesi habis. Semua itu adalah <b>navigasi programatik</b> — memutuskan ke mana pengguna pergi lewat kode, bukan lewat klik pengguna.',
    'Pelajaran ini menguasai empat perangkat: <code>Link</code> untuk tautan, <code>useRouter</code> untuk perintah pindah rute, hooks pembaca URL (<code>usePathname</code>, <code>useSearchParams</code>, <code>useParams</code>), serta <code>redirect()</code>/<code>permanentRedirect()</code> untuk pengalihan di server. Ditutup dengan pola indikator loading navigasi dan aturan memilih antara <code>push</code> dan <code>replace</code>.'
  ],
  objectives: [
    'Menjelaskan keunggulan Link dibanding tag a mentah',
    'Melakukan navigasi programatik dengan push, replace, back, dan refresh',
    'Membaca URL dan query dengan usePathname, useParams, dan useSearchParams',
    'Menggunakan redirect dan permanentRedirect pada kode server dengan tepat',
    'Menampilkan status loading navigasi tanpa halaman yang kedip kosong'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Link: tautan yang tidak memuat ulang halaman</h3><p><code>&lt;Link&gt;</code> dari <code>next/link</code> adalah elemen anchor yang memicu <b>navigasi sisi klien</b>: Next.js mengambil rute tujuan, mempertahankan layout yang sama, lalu mengganti hanya konten halaman. Ia juga <b>memprefetch</b> rute yang hampir terlihat di layar sehingga klik terasa instan. Menggantinya dengan <code>&lt;a&gt;</code> biasa membuat setiap klik menjadi full page reload — kehilangan seluruh manfaat App Router.</p><p>Pilih alat sesuai keadaan; tabel ini ringkasannya:</p><table class="vocab"><tr><th>Alat</th><th>Dipakai saat</th><th>Catatan</th></tr><tr><td><code>Link</code></td><td>Ada tautan yang bisa diklik</td><td>Client component maupun server; punya prefetch bawaan</td></tr><tr><td><code>router.push</code></td><td>Kode memutuskan pindah setelah kejadian</td><td>Menambah entri riwayat — tombol Back bekerja</td></tr><tr><td><code>router.replace</code></td><td>URL berubah tanpa ingin menumpuk riwayat</td><td>Login, filter, langkah wizard</td></tr><tr><td><code>router.back</code></td><td>Kembali seperti tombol browser</td><td>Bergantung pada riwayat yang ada</td></tr><tr><td><code>router.refresh</code></td><td>Tarik ulang data server di halaman yang sama</td><td>Tidak mengubah URL; memperbarui Server Components</td></tr><tr><td><code>redirect()</code></td><td>Pengalihan dari kode server</td><td>Melempar kontrol; bukan fungsi biasa</td></tr><tr><td><code>usePathname</code> dsb.</td><td>Butuh tahu URL saat ini</td><td>Hooks, hanya di Client Component</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Link dengan perilaku yang ditentukan',
      lang: 'tsx',
      output: false,
      code: `// Server Component biasa — Link tetap boleh dipakai
import Link from 'next/link'

export default function DocsNav() {
  return (
    <nav>
      {/* prefetch bawaan: rute disiapkan saat hampir terlihat */}
      <Link href="/docs">Dokumentasi</Link>

      {/* replace: entri riwayat diganti, Back tidak kembali ke sini */}
      <Link href="/docs/api?version=15" replace>API v15</Link>

      {/* scroll={false}: pertahankan posisi scroll halaman lama */}
      <Link href="/docs/changelog" scroll={false}>Changelog</Link>

      {/* prefetch={false} untuk rute yang baru muncul setelah login */}
      <Link href="/admin" prefetch={false}>Panel Admin</Link>

      {/* URL eksternal tetap memakai <a> biasa */}
      <a href="https://nextjs.org/docs">Situs resmi</a>
    </nav>
  )
}`,
      explain: [
        'Pilih <code>replace</code> untuk tautan yang sering diklik berulang (filter, tab, pagination) agar tombol Back pengguna tidak berubah menjadi tumpukan langkah yang sama.',
        '<code>prefetch</code> bawaan sudah optimal untuk sebagian besar rute; matikan hanya bila rutenya privat atau mahal, agar tidak membuang permintaan.',
        'Untuk URL luar domain, tetap pakai <code>&lt;a&gt;</code> — <code>Link</code> hanya bermakna untuk rute dalam aplikasi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>useRouter: navigasi dari dalam kode</h3><p>Saat kejadian di dalam kode yang menentukan tujuan — tombol simpan berhasil, sesi habis, validasi gagal — gunakan <code>useRouter()</code> dari <code>next/navigation</code>. Hook ini hanya tersedia di <b>Client Component</b> (diawali <code>'use client'</code>), karena ia berinteraksi dengan riwayat browser. Perintah yang paling sering dipakai: <code>push</code> (pindah dan catat riwayat), <code>replace</code> (pindah tanpa riwayat baru), <code>back</code> (mundur), dan <code>refresh</code> (muat ulang data Server Components tanpa mengganti URL).</p><p>Perbedaan yang sering ditanyakan: <code>router.refresh()</code> bukan reload halaman penuh — JavaScript tetap hidup dan hanya data dari server yang ditarik ulang. Ini cara yang tepat setelah mutasi data agar tabel terbaru muncul tanpa mengembalikan pengguna ke atas halaman.</p>'
    },
    {
      type: 'example',
      title: 'Login yang mengarahkan pengguna dan memperbarui data',
      lang: 'tsx',
      output: false,
      code: `'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function LoginForm() {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [pesan, setPesan] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPending(true)
    setPesan('')

    const res = await fetch('/api/login', { method: 'POST' })

    if (res.ok) {
      // replace: setelah login, Back tidak kembali ke form login
      router.replace('/dashboard')
      // refresh: tarik ulang data server yang butuh sesi baru
      router.refresh()
    } else {
      setPending(false)
      setPesan('Email atau kata sandi salah')
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <button disabled={pending}>
        {pending ? 'Masuk...' : 'Masuk'}
      </button>
      {pesan && <p role="alert">{pesan}</p>}
    </form>
  )
}`,
      explain: [
        '<code>replace</code> di halaman login adalah etika navigasi: pengguna yang salah login tidak boleh terjebak kembali ke form setelah menekan Back.',
        'Navigasi baru dipanggil <b>setelah</b> respons sukses; memanggilnya sebelum await akan mengirim pengguna ke dashboard meski login gagal.',
        'Status <code>pending</code> tetap ditampilkan — tanpanya pengguna menekan tombol berulang dan memicu banyak permintaan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Membaca URL: usePathname, useParams, useSearchParams</h3><p>Di sisi membaca, App Router menyediakan tiga hook yang hanya boleh dipakai di Client Component. <b><code>usePathname()</code></b> mengembalikan path saat ini (<code>/products/42</code>) — paling sering untuk menandai menu aktif. <b><code>useParams()</code></b> mengembalikan objek segmen dinamis (<code>{ id: \'42\' }</code>) tanpa perlu props. <b><code>useSearchParams()</code></b> mengembalikan query string; karena ia membuat rute bergantung pada query, komponen yang memakainya sering dibungkus Suspense agar tetap bisa dirender statis.</p><p>Di Server Component, gunakan props <code>params</code> dan <code>searchParams</code> (keduanya Promise di Next.js 15) alih-alih hooks. Prinsipnya: <b>server membaca props, client membaca hooks</b>.</p>'
    },
    {
      type: 'example',
      title: 'Filter produk dengan query yang bisa dibagikan',
      lang: 'tsx',
      output: false,
      code: `'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

const KATEGORI = ['semua', 'sepatu', 'tas', 'aksesori']

export function ProductFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const aktif = searchParams.get('category') ?? 'semua'

  function pilih(value: string) {
    const params = new URLSearchParams(searchParams)
    if (value === 'semua') params.delete('category')
    else params.set('category', value)

    const query = params.toString()
    // replace: mengganti riwayat agar Back tidak menumpuk tiap filter
    router.replace(query ? pathname + '?' + query : pathname)
  }

  return (
    <div role="group" aria-label="Filter kategori">
      {KATEGORI.map((k) => (
        <button
          key={k}
          aria-pressed={aktif === k}
          onClick={() => pilih(k)}
        >
          {k}
        </button>
      ))}
    </div>
  )
}`,
      explain: [
        'URL hasil filter bisa disalin dan dibuka di tab baru — inilah bukti state filter hidup di URL, bukan di memori komponen.',
        '<code>router.replace</code> membuat sepuluh kali mengganti filter tetap menghasilkan satu langkah riwayat; memakai <code>push</code> akan membuat tombol Back pengguna tidak berguna.',
        'Object yang sama juga membaca parameter lain dengan aman: <code>new URLSearchParams(searchParams)</code> mempertahankan query yang tidak kamu sentuh.'
      ]
    },
    {
      type: 'text',
      html: '<h3>redirect() dan permanentRedirect() di server</h3><p>Untuk pengalihan yang ditentukan oleh kondisi server — belum login, akun sudah dipindah, URL lama sudah berganti — gunakan <code>redirect()</code> dari <code>next/navigation</code> di dalam Server Component, layout, atau Server Action. <code>redirect()</code> mengirim respons 307 (sementara), sedangkan <code>permanentRedirect()</code> mengirim 308 (permanen, aman untuk SEO bila URL lama tidak akan kembali).</p><p>Cara kerjanya tidak biasa: fungsi ini <b>melempar khusus</b> untuk menghentikan rendering, bukan mengembalikan nilai. Konsekuensinya ada dua: jangan membungkusnya dalam <code>try/catch</code> yang menelan error, dan tidak ada gunanya menaruhnya setelah blok <code>return</code> — kode setelahnya tidak akan pernah dijalankan. Di Client Component, pengalihan dilakukan dengan <code>router.push</code>/<code>router.replace</code>; <code>redirect()</code> tidak tersedia di sana.</p>'
    },
    {
      type: 'example',
      title: 'Penjaga halaman privat di server',
      lang: 'tsx',
      output: false,
      code: `// app/dashboard/layout.tsx — Server Component, tanpa 'use client'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  // Tanpa sesi: hentikan rendering dan kirim pengguna ke login.
  // Jangan dibungkus try/catch yang menelan error-nya.
  if (!session) redirect('/login')

  return <div className="grid gap-4">{children}</div>
}

// Contoh permanentRedirect — URL lama sudah tidak akan dipakai lagi
import { permanentRedirect } from 'next/navigation'

export async function LegacyPage() {
  permanentRedirect('/docs/cara-baru')
}`,
      explain: [
        '<code>redirect</code> dipanggil <b>sebelum</b> komponen merender apa pun; begitu dipanggil, eksekusi berhenti di situ.',
        'Penjaga seperti ini sebaiknya ditaruh di <code>layout.tsx</code> segmen agar satu pemeriksaan melindungi seluruh halaman di bawahnya.',
        'Pakai <code>permanentRedirect</code> hanya untuk perpindahan permanen — salah memakainya membuat browser meng-cache pengalihan yang mungkin harus dibatalkan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Status loading navigasi</h3><p>Karena navigasi App Router bisa memakan waktu (data dari database, lambatnya jaringan), pengguna butuh tahu bahwa kliknya diterima. Cara utamanya adalah <b><code>loading.tsx</code> di segmen tujuan</b>: selama halaman tujuan disiapkan, fallback itulah yang tampil sementara layout di atasnya tetap utuh — tanpa layar kosong, tanpa kehilangan navigasi.</p><p>Untuk kebutuhan lebih halus, Next.js menyediakan <code>useLinkStatus</code> dari <code>next/link</code> (mulai Next.js 15.2) pada Client Component untuk menandai satu tautan yang sedang dimuat, misalnya menampilkan spinner di tombol yang baru diklik. Catatan penting untuk yang terbiasa Pages Router: <b>App Router tidak punya <code>router.events</code></b> — peristiwa navigasi diproses lewat komponen dan Suspense, bukan lewat pendaftaran listener global.</p>'
    },
    {
      type: 'tip',
      title: 'Pilih push atau replace dengan pertanyaan sederhana',
      text: 'Tanyakan: "Setelah pengguna menekan Back, apakah ia wajar kembali ke halaman ini?" Jika <b>ya</b> (artikel, detail produk, hasil pencarian yang ingin ditelusuri ulang) pakai <code>push</code>. Jika <b>tidak</b> (login, langkah wizard, hasil filter yang berganti-ganti) pakai <code>replace</code>. Aturan ini mencegah riwayat aplikasi menjadi tumpukan sampah yang membuat Back tidak berguna.'
    },
    {
      type: 'warn',
      title: 'Dua kesalahan navigasi paling umum',
      text: 'Memakai <code>&lt;a&gt;</code> biasa untuk rute internal: setiap klik jadi reload penuh, prefetch hilang, dan state layout terbuang — gunakan <code>Link</code>. Kedua, memanggil <code>redirect()</code> dari Client Component atau membungkusnya dalam <code>try/catch</code> yang menelan error: pengalihan gagal diam-diam dan pengguna tetap di halaman lama. Pengalihan di server, perpindahan di client.'
    },
    {
      type: 'vocab',
      items: [
        ['Link', 'Komponen next/link yang melakukan navigasi sisi klien lengkap dengan prefetch, menggantikan tag a untuk rute internal.'],
        ['useRouter', 'Hook Client Component yang menyediakan push, replace, back, dan refresh untuk mengendalikan navigasi dari kode.'],
        ['usePathname', 'Hook yang mengembalikan path URL saat ini, paling sering dipakai untuk menandai menu aktif.'],
        ['useParams', 'Hook yang mengembalikan objek segmen dinamis URL pada Client Component.'],
        ['useSearchParams', 'Hook yang membaca query string sebagai objek; komponennya sering dibungkus Suspense agar tetap statis.'],
        ['Programmatic navigation', 'Pemindahan halaman yang diputuskan oleh kode setelah kejadian, bukan oleh klik tautan.'],
        ['push', 'Metode router yang pindah rute sekaligus menambah entri riwayat sehingga tombol Back berfungsi.'],
        ['replace', 'Metode router yang mengganti entri riwayat saat ini; dipakai agar Back tidak menumpuk langkah serupa.'],
        ['refresh', 'Metode router yang menarik ulang data Server Components tanpa mengubah URL atau memuat ulang seluruh halaman.'],
        ['redirect()', 'Fungsi server yang menghentikan rendering dan mengirim respons 307; juga dipakai di dalam Server Action.'],
        ['permanentRedirect()', 'Fungsi server yang mengirim respons 308 untuk perpindahan URL permanen.'],
        ['Prefetch', 'Pemuatan rute tujuan sebelum diklik agar transisi navigasi terasa instan.']
      ]
    }
  ],
  recap: [
    'Link menggantikan tag a untuk rute internal: navigasi sisi klien, layout tetap utuh, dan prefetch bawaan.',
    'useRouter hanya di Client Component; push menambah riwayat, replace mengganti, refresh menarik data server tanpa pindah halaman.',
    'Membaca URL di client memakai usePathname, useParams, dan useSearchParams; di server memakai props params dan searchParams.',
    'redirect() dan permanentRedirect() bekerja di kode server dengan melempar kontrol — jangan ditelan try/catch dan tidak boleh dipanggil dari client.',
    'Loading navigasi ditangani loading.tsx segmen tujuan; App Router tidak memiliki router.events seperti Pages Router.'
  ]
});
