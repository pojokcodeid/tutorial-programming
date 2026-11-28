/* ============================================================
<<<<<<< HEAD
<<<<<<< HEAD
   Pelajaran Next.js — 11: Caching & Revalidation
   (Roadmap Tahap 3.3 & 3.4 — bab Data Fetching & Mutation)
=======
   Pelajaran Next.js — Bab 11: Caching dan Revalidation
>>>>>>> origin/main
=======
   Pelajaran Next.js — 11: Caching & Revalidation
   (Roadmap Tahap 3.3 & 3.4 — bab Data Fetching & Mutation)
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'caching-revalidation',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  title: 'Caching & Revalidation',
  chapter: 'Data Fetching & Mutation',
  duration: '16 menit',
  intro: [
    `Bayangkan warung soto favoritmu yang menempel papan catatan di dinding: pertanyaan yang sama — &quot;Soto berapa?&quot; — dijawab sekali lalu disimpan, bukan dimasak ulang setiap kali ada pelanggan bertanya. <b>Next.js menyimpan hasil di empat lapis &quot;papan catatan&quot; yang berbeda</b>: ada yang hanya berlaku selama satu render, ada yang bertahan lintas request di server, ada yang menyimpan HTML utuh, dan ada yang tersimpan di browser pengguna.`,
    `Empat lapis itu punya nama yang wajib kamu hafal sebagai peta: <b>Request Memoization, Data Cache, Full Route Cache, dan Client Router Cache</b>. Masing-masing punya lokasi, masa berlaku, dan tombol invalidasi sendiri. Salah satu lapis membuat aplikasimu kilat; salah paham atasnya membuat kamu bertanya-tanya kenapa data di layar tidak pernah berubah.`,
    `Pelajaran ini membuka catatan penting soal versi: <b>perilaku default cache Next.js berubah di tiap rilis besar</b>, jadi kamu akan belajar menulis pola yang eksplisit — fetch dengan next: { revalidate, tags }, lalu revalidatePath dan revalidateTag untuk penyegaran on-demand. Semua contoh memakai App Router Next.js 15/16.`
  ],
  objectives: [
    'Menjelaskan empat lapis cache Next.js beserta lokasi kerja dan rentang waktunya masing-masing',
    'Mengatur cache per fetch dengan <code>cache</code> dan <code>next: { revalidate, tags }</code> secara eksplisit',
    'Melakukan invalidasi time-based dan on-demand memakai <code>revalidatePath</code> serta <code>revalidateTag</code>',
    'Mendiagnosis data basi atau selalu segar dengan membaca perilaku per versi dan memilih pola caching yang tepat'
<<<<<<< HEAD
=======
  title: 'Caching dan Revalidation',
  chapter: 'Data Fetching',
  duration: '12–16 menit',
  intro: [
    'Bayangkan pustaka yang punya dua lemari arsip: satu berisi salinan dokumen yang boleh kamu fotokopi sesering mungkin (request memoization dalam satu kunjungan), satu lagi berisi dokumen resmi yang hanya diganti setiap pagi oleh petugas (data cache). Kalau petugas lupa mengganti, kamu membaca informasi basi; kalau tidak ada salinan sama sekali, setiap pengunjung membuat pustakawan mengambil dari gudang pusat yang jauh.',
    'Masalah nyata: artikel yang baru diedit tetap menampilkan versi lama selama berjam-jam, atau kebalikannya — satu endpoint publik dibombardir request karena tidak pernah di-cache sehingga database kewalahan. Tim juga sering terjebak menyalin pola tutorial lama: kode yang dulu otomatis ter-cache di Next.js 14 kini berjalan tanpa cache di Next.js 15, dan performanya meleset dari ekspektasi.',
    'Di bab ini kamu akan mempelajari empat lapisan cache App Router (request memoization, data cache, full route cache, client router cache), cara kerja cache key dan tag, invalidasi dengan <code>revalidate</code>, <code>revalidatePath</code>, dan <code>revalidateTag</code>, penggunaan <code>cache: \'no-store\'</code>, serta catatan perubahan default caching antarversi Next.js. Prasyarat: bab 10 tentang data fetching.'
  ],
  objectives: [
    'Membedakan empat lapisan cache Next.js beserta lokasi dan masa berlakunya',
    'Menjelaskan bagaimana cache key dan cache tag menentukan entri yang dipakai dan yang dibuang',
    'Menerapkan revalidate berbasis waktu maupun on-demand lewat revalidateTag dan revalidatePath',
    'Memilih cache: no-store vs revalidate vs force-cache untuk skenario yang berbeda',
    'Mengidentifikasi dampak perubahan default caching antarversi Next.js 14 ke 15+'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  ],
  sections: [
    {
      type: 'text',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      html: `<h3>Empat lapis cache: di mana data disimpan</h3><p>Cache bukan satu kotak. Setiap lapis punya pertanyaan yang dijawabnya beda — &quot;apakah permintaan ini sudah pernah saya kerjakan saat render yang sama?&quot;, &quot;apakah hasil fetch ini pernah saya simpan?&quot;, &quot;apakah halaman ini pernah saya bangun jadi HTML utuh?&quot;, dan &quot;apakah browser pengguna masih menyimpan salinan lama?&quot;</p><table><thead><tr><th>Lapis</th><th>Lokasi</th><th>Isi</th><th>Dihapus saat</th></tr></thead><tbody><tr><td>Request Memoization</td><td>Server, per render</td><td>Hasil <code>fetch</code> dengan URL dan opsi sama</td><td>Selesai satu request render</td></tr><tr><td>Data Cache</td><td>Server, lintas request</td><td>Hasil fetch per URL + opsi (boleh dibagikan semua pengguna)</td><td>Revalidate waktu habis / tag dipanggil</td></tr><tr><td>Full Route Cache</td><td>Server &amp; CDN</td><td>HTML dan RSC payload route statis</td><td>Build ulang, <code>revalidate</code>, atau <code>revalidatePath</code></td></tr><tr><td>Client Router Cache</td><td>Browser</td><td>HTML/RSC hasil prefetch dan navigasi</td><td>StaleTime habis atau navigasi penuh</td></tr></tbody></table><p><b>Cache key</b> pada Data Cache adalah gabungan URL/Query + opsi fetch; mengubah salah satunya membuat entri baru. Karena itu dua fetch ke URL sama dengan <code>revalidate</code> berbeda dianggap dua entri berbeda.</p><blockquote style="border-left:3px solid var(--accent);padding-left:12px;margin:12px 0"><b>Catatan versi — baca sebelum menghafal default.</b> Next.js 13/14 meng-cache semua <code>GET fetch</code> secara default; mulai Next.js 15 perilaku itu dibalik: fetch dinamis kecuali kamu minta sebaliknya. Next.js 16 memperkenalkan pola opt-in (direktif <code>use cache</code> pada mode <code>cacheComponents</code>) yang meminta kamu menandai sendiri bagian yang boleh dicache. Client Router Cache-nya pun berubah dari stale 30 detik menjadi nol detik untuk halaman dinamis. Artinya satu kalimat: <b>jangan bergantung pada default — tulis eksplisit apa yang kamu mau.</b></blockquote>`
    },
    {
      type: 'example',
      title: 'Opsi fetch: memilih perilaku cache per permintaan',
      lang: 'typescript',
      output: false,
      code: `// 1. data publik yang boleh usang sampai 60 detik
const produk = await fetch('https://api.tokoku.com/products', {
  next: { revalidate: 60, tags: ['products'] }
});

// 2. data pribadi: JANGAN pernah masuk cache
const proyekSaya = await fetch('https://api.tokoku.com/me/projects', {
  cache: 'no-store',
  headers: { Authorization: 'Bearer ' + token }
});

// 3. data referensi yang nyaris tidak berubah: cache permanen
const provinsi = await fetch('https://api.tokoku.com/provinces', {
  cache: 'force-cache',
  next: { tags: ['ref-provinsi'] }
});

// 4. default versi 15/16: dinamis, tidak dicache kecuali diminta
const ringkasan = await fetch('https://api.tokoku.com/dashboard/summary');`,
      explain: [
        '<code>next: { revalidate: 60 }</code> menyalakan Time-based Revalidation: entri dipakai selama 60 detik, lewat itu request berikutnya tetap menyajikan data lama lebih dulu sementara server mengambil versi baru di belakang (stale-while-revalidate).',
        '<code>tags</code> menempelkan label pada entri; label inilah yang nanti dipanggil <code>revalidateTag</code> — tanpa tag dari sisi fetch, pemanggilan invalidasi tidak menemukan apa pun untuk dihapus.',
        '<code>cache: \'no-store\'</code> dan <code>revalidate: 0</code> setara untuk fetch: hasil tidak pernah disimpan; sedangkan <code>force-cache</code> berarti &quot;simpan sampai saya bilang&quot;.',
        'Opsi tanpa <code>cache</code> maupun <code>next</code> mengikuti perilaku default versi yang kamu pakai — inilah alasan pola eksplisit lebih aman daripada menghafal bawaan.'
      ]
    },
    {
      type: 'example',
      title: 'On-demand: revalidatePath dan revalidateTag setelah mutasi',
      lang: 'tsx',
      output: false,
      code: `// app/actions/produk.ts — Server Action yang menyegarkan cache
'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { simpanProduk, hapusProduk } from '@/lib/produk';

export async function updateProduk(id: string, formData: FormData) {
  await simpanProduk(id, {
    name: String(formData.get('name') ?? ''),
    price: Number(formData.get('price') ?? 0)
  });

  // 1. flush entri cache bertanda products (dipakai banyak halaman)
  revalidateTag('products');

  // 2. bangun ulang HTML satu route (dan URL serupa di client router)
  revalidatePath('/produk');
  revalidatePath('/produk/[slug]', 'page');

  redirect('/produk/' + id);
}

export async function hapusProdukAction(id: string) {
  await hapusProduk(id);
  revalidateTag('products');
  revalidatePath('/');
  revalidatePath('/kategori/[slug]', 'page');
}`,
      explain: [
        '<code>revalidateTag(\'products\')</code> bekerja di Data Cache: semua fetch yang memakai tag itu dianggap basi dan akan dikerjakan ulang pada request berikutnya — satu panggilan membersihkan banyak halaman sekaligus.',
        '<code>revalidatePath(\'/produk\')</code> membuang entri Full Route Cache untuk persis URL itu; pemakaian kedua argumen (<code>/produk/[slug]</code> beserta <code>\'page\'</code>) menyasar seluruh turunan dari dynamic segment.',
        'Urutan yang benar: <b>simpan data → invalidasi → redirect</b>. Kebalikannya membuat pengguna tiba di halaman yang masih menampilkan data lama.',
        'Keduanya hanya boleh dipanggil di server (Server Action, Route Handler, atau komponen server) — dari browser keduanya tidak tersedia.'
<<<<<<< HEAD
=======
      html: '<h3>Empat Lapisan Cache di App Router</h3><p>Caching bukan satu saklar, melainkan beberapa lapis yang saling melengkapi. Memahami lokasinya membuat kamu tahu <b>mana yang harus dibuang saat data berubah</b>.</p><ul><li><b>Request memoization</b> — cache per satu request render; <code>fetch</code> dengan URL dan opsi identik dalam satu request tidak dijalankan dua kali. Otomatis, tidak bisa di-set manual, dan hilang setelah request selesai.</li><li><b>Data cache</b> — penyimpanan hasil <code>fetch</code> lintas request di server, diidentifikasi oleh cache key. Inilah yang dulu menyala default di Next.js 14 dan kini harus di-opt-in di Next.js 15+.</li><li><b>Full route cache</b> — HTML dan RSC payload route yang dirender statis, disimpan di server dan bisa dilayani CDN. Dibuat saat build atau regenerasi, dibuang saat route menjadi dynamic.</li><li><b>Client router cache (prefetch)</b> — potongan halaman di browser yang membuat navigasi <code>&lt;Link&gt;</code> terasa instan; bisa menampilkan data lama sesaat sebelum regenerasi — penyebab umum "sudah diedit tapi tampilannya belum berubah".</li></ul><table class="vocab"><tr><th>Lapisan</th><th>Di mana</th><th>Masa berlaku</th><th>Dibuang oleh</th></tr><tr><td><b>Request memoization</b></td><td>Memori server, per request</td><td>Satu request render</td><td>Selesainya request (otomatis)</td></tr><tr><td><b>Data cache</b></td><td>Server, lintas request</td><td>Sampai invalidasi waktu/on-demand</td><td>revalidate, tag/path, perubahan opsi fetch</td></tr><tr><td><b>Full route cache</b></td><td>Server &amp; CDN</td><td>Sampai build/regenerasi ulang</td><td>revalidatePath, rute jadi dynamic, deploy baru</td></tr><tr><td><b>Client router cache</b></td><td>Browser</td><td>Sesuai prefetch &amp; konfigurasi stale</td><td>Router Cache API, navigasi penuh, revalidate</td></tr></table>'
    },
    {
      type: 'example',
      title: 'Mengatur cache per fetch: revalidate, tag, dan no-store',
      lang: 'tsx',
      output: false,
      code: `// ===== 1) Cache berbasis waktu (ISR untuk data) =====
// Hasil disimpan; setiap 60 detik request berikutnya memakai salinan lama
// sambil regenerasi berjalan di latar belakang (stale-while-revalidate).
export async function getPostingan() {
  const res = await fetch('https://api.example.com/posts', {
    next: { revalidate: 60, tags: ['posts'] },
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

// ===== 2) Tanpa revalidate = cache selamanya sampai invalidasi on-demand =====
export async function getKonfigurasi() {
  const res = await fetch('https://api.example.com/settings', {
    next: { tags: ['settings'] },
  });
  return res.json(); // tidak diambil ulang sampai revalidateTag('settings')
}

// ===== 3) Selalu segar: lewati Data Cache sama sekali =====
export async function getKeranjang(userId: string) {
  const res = await fetch('https://api.example.com/cart?u=' + userId, {
    cache: 'no-store', // setiap request membaca sumber asli
  });
  return res.json();
}

// ===== 4) Seluruh route ISR lewat segment config =====
export const revalidate = 300; // app/blog/page.tsx → HTML diregenerasi tiap 5 menit
export default async function BlogPage() {
  const posts = await getPostingan();
  return <ArtikelList data={posts} />;
}`,
      explain: [
        'Kunci cache key: <b>URL + seluruh opsi fetch</b>. Dua fetch dengan header, body, atau opsi <code>next</code> berbeda dianggap entri berbeda — inilah sebab personalisasi berlebihan membuat cache tidak pernah kena.',
        'Tag bersifat tematik: satu URL bisa membawa banyak tag, dan satu tag bisa menandai banyak URL. Karena itu invalidasi berbasis tag jauh lebih fleksibel daripada menghapus per URL.'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      ]
    },
    {
      type: 'text',
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 390" width="760" role="img" aria-label="Diagram empat lapis cache Next.js: tiga lapis di server berupa Request Memoization, Data Cache, dan Full Route Cache, satu lapis di browser berupa Client Router Cache, dilengkapi tombol invalidasi time-based, revalidateTag, dan revalidatePath">
        <text x="380" y="30" class="u-title" text-anchor="middle">Empat lapis cache dan tombol penyegarannya</text>
        <rect x="16" y="52" width="414" height="236" rx="10" class="u-box"/>
        <text x="223" y="76" class="u-title" text-anchor="middle">Di server Next.js</text>
        <rect x="30" y="86" width="386" height="60" rx="6" class="u-hd"/>
        <text x="223" y="110" class="u-lbl" text-anchor="middle">1 · Request Memoization</text>
        <text x="223" y="134" class="u-lbl" text-anchor="middle">fetch identik dalam satu render digabung jadi satu</text>
        <rect x="30" y="154" width="386" height="60" rx="6" class="u-box"/>
        <text x="223" y="178" class="u-lbl" text-anchor="middle">2 · Data Cache</text>
        <text x="223" y="202" class="u-lbl" text-anchor="middle">hasil fetch per URL + opsi, lintas request &amp; pengguna</text>
        <rect x="30" y="222" width="386" height="60" rx="6" class="u-box"/>
        <text x="223" y="246" class="u-lbl" text-anchor="middle">3 · Full Route Cache</text>
        <text x="223" y="270" class="u-lbl" text-anchor="middle">HTML + RSC route statis (build, ISR, revalidate)</text>
        <rect x="500" y="52" width="244" height="236" rx="10" class="u-box"/>
        <text x="622" y="76" class="u-title" text-anchor="middle">Di browser pengguna</text>
        <rect x="514" y="86" width="216" height="90" rx="6" class="u-hl"/>
        <text x="622" y="112" class="u-lbl" text-anchor="middle">4 · Client Router Cache</text>
        <text x="622" y="140" class="u-lbl" text-anchor="middle">hasil prefetch &amp; router.push</text>
        <text x="622" y="164" class="u-lbl" text-anchor="middle">staleTime per tipe route</text>
        <rect x="514" y="190" width="216" height="80" rx="6" class="u-box"/>
        <text x="622" y="216" class="u-lbl" text-anchor="middle">bisa menyajikan HTML lama</text>
        <text x="622" y="244" class="u-lbl" text-anchor="middle">saat pengguna navigasi cepat</text>
        <line x1="436" y1="220" x2="494" y2="220" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="465" y="204" class="u-lbl" text-anchor="middle">stream</text>
        <text x="465" y="246" class="u-lbl" text-anchor="middle">HTML+RSC</text>
        <rect x="16" y="310" width="196" height="46" rx="6" class="u-hl"/>
        <text x="114" y="330" class="u-lbl" text-anchor="middle">revalidate: 60</text>
        <text x="114" y="350" class="u-lbl" text-anchor="middle">time-based, menunggu sendiri</text>
        <line x1="114" y1="310" x2="114" y2="286" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="230" y="310" width="200" height="46" rx="6" class="u-hl"/>
        <text x="330" y="330" class="u-lbl" text-anchor="middle">revalidateTag('products')</text>
        <text x="330" y="350" class="u-lbl" text-anchor="middle">on-demand, per label fetch</text>
        <line x1="330" y1="310" x2="330" y2="286" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="500" y="310" width="244" height="46" rx="6" class="u-hl"/>
        <text x="622" y="330" class="u-lbl" text-anchor="middle">revalidatePath('/produk')</text>
        <text x="622" y="350" class="u-lbl" text-anchor="middle">flush route + salinan browser</text>
        <line x1="622" y1="310" x2="622" y2="286" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="380" y="380" class="u-lbl" text-anchor="middle">cache key = URL + opsi fetch; invalidasi hanya bekerja pada tag/route yang benar-benar dipakai</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 11.1</b> — Tiga lapis server menyimpan data dan halaman, satu lapis browser menyimpan hasil navigasi; masing-masing punya tombol invalidasi sendiri</figcaption></figure>`
    },
    {
      type: 'example',
      title: 'Webhook CMS: menyegarkan cache dari luar aplikasi',
      lang: 'typescript',
      output: false,
      code: `// app/api/revalidate/route.ts — dipanggil CMS tiap kali artikel diterbitkan
import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret');

  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ revalidated: false, reason: 'secret salah' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const tag = typeof body.tag === 'string' ? body.tag : 'articles';

  revalidateTag(tag);

  return NextResponse.json({ revalidated: true, tag, at: Date.now() });
}

// pemakaian dari luar, misalnya setelah CMS menerbitkan artikel:
// curl -X POST https://app.example.com/api/revalidate \\
//   -H "Content-Type: application/json" \\
//   -H "x-revalidate-secret: rahasia-ku" \\
//   -d "{\\"tag\\":\\"articles\\"}"`,
      explain: [
        'Ini pola ISR on-demand yang paling umum: sumber data berubah di sistem lain, maka sistem itu yang memberi tahu Next.js lewat satu POST kecil.',
        'Membaca <code>body.tag</code> dengan nilai cadangan membuat satu endpoint melayani banyak jenis data tanpa query string yang berbeda tiap kali.',
        'Pemeriksaan secret di awal wajib: tanpanya siapa pun bisa memicu rebuild halaman berkali-kali dan membanjiri server (yang sering disebut cache poisoning atau revalidation storm).',
        'Balasan <code>revalidated: true</code> berarti entri sudah ditandai basi; HTML-nya sendiri baru dibuat ulang pada pengunjung berikutnya, bukan seketika di dalam webhook.'
      ]
    },
    {
      type: 'example',
      title: 'Membaca build output: memastikan route benar-benar statis',
      lang: 'bash',
      output: false,
      code: `# jalankan build produksi — di sinilah keputusan cache terlihat
$ npm run build

✓ Generating static pages (8/8)
├ ○ /                     1.9 kB          142 kB
├ ○ /produk               2.4 kB          148 kB   (ISR: 60 detik)
├ ● /produk/[slug]        3.1 kB          151 kB   (SSG: 40 halaman)
├ ○ /kategori/[slug]      2.0 kB          145 kB
└ ƒ /dashboard            1.6 kB          139 kB

# keterangan simbol:
# ○  route statis di-generate saat build (Full Route Cache)
# ●  route statis yang diperbarui berkala lewat generateStaticParams + revalidate
# ƒ  route dinamis: dirender tiap request, membaca cookies()/headers()`,
      explain: [
        'Simbol <code>○</code> dan <code>●</code> adalah bukti bahwa HTML masuk ke Full Route Cache; <code>ƒ</code> berarti route selalu dirender ulang sehingga tidak ada HTML yang disimpan.',
        'Satu angka <code>revalidate</code> yang muncul di sana berasal dari opsi <code>fetch</code> atau konfigurasi route kamu — kalau kamu tidak pernah menulisnya, artinya kamu sedang memercayai default versi.',
        'Route yang tadinya muncul <code>○</code> tiba-tiba menjadi <code>ƒ</code> hampir selalu karena ada pemanggilan <code>cookies()</code>, <code>headers()</code>, atau <code>searchParams</code> yang memaksa rendering dinamis.',
        'Jalankan build ini sebagai bagian dari pemeriksaan rutin: membaca daftar route jauh lebih cepat daripada menebak dari perilaku di browser.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: Hit, Miss & Revalidation di Data Cache',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .modes { display: flex; gap: 8px; margin-bottom: 8px; }
  .modes button { flex: 1; padding: 8px; border: 2px solid #cbd5e1; background: #fff;
                  border-radius: 6px; font-weight: 700; cursor: pointer; color: #334155; font-size: 12px; }
  .modes button.active { border-color: #6366f1; background: #eef2ff; color: #4338ca; }
  .note { font-size: 12px; color: #475569; margin: 0 0 8px; min-height: 36px; }
  .actions { display: flex; gap: 8px; margin-bottom: 10px; }
  .actions button { flex: 1; padding: 9px; border: 0; border-radius: 6px; background: #6366f1;
                    color: #fff; font-weight: 700; cursor: pointer; font-size: 12px; }
  .actions button.sky { background: #0ea5e9; }
  .actions button.amber { background: #f59e0b; }
  .actions button:disabled { opacity: .5; cursor: not-allowed; }
  .panel { border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; padding: 10px; }
  .state { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font-size: 12px; }
  .pill { padding: 2px 10px; border-radius: 9999px; font-weight: 700; font-size: 11px; }
  .pill.hit { background: #dcfce7; color: #166534; }
  .pill.stale { background: #fef3c7; color: #92400e; }
  .pill.none { background: #e2e8f0; color: #475569; }
  .meter { height: 10px; background: #f1f5f9; border-radius: 9999px; overflow: hidden; margin: 6px 0 10px; }
  .meter > div { height: 100%; width: 0; background: #22c55e; transition: width .4s linear; }
  .meter > div.low { background: #f59e0b; }
  .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 10px; font-size: 12px; color: #475569; }
  .meta b { color: #0f172a; }
  .stats { display: flex; gap: 8px; margin: 10px 0; }
  .stat { flex: 1; text-align: center; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 6px; }
  .stat b { display: block; font-size: 18px; color: #0f172a; }
  .stat span { font-size: 10px; color: #64748b; }
  .log { background: #0f172a; color: #94a3b8; padding: 10px; border-radius: 6px; min-height: 104px;
         font-family: monospace; font-size: 12px; white-space: pre-wrap; }
  .log b { color: #4ade80; }
  .log i { color: #facc15; font-style: normal; }
</style>
</head>
<body>
<h3>Simulasi: Data Cache — hit, miss &amp; revalidation</h3>
<div class="modes">
  <button id="mTime" class="active">⏱ revalidate: 5</button>
  <button id="mTag">🏷 on-demand tag</button>
  <button id="mStore">🚫 cache: no-store</button>
</div>
<p class="note" id="note">Time-based: entri dianggap segar selama 5 detik; setelah itu request berikutnya melempar MISS dan mengisi ulang.</p>
<div class="actions">
  <button id="btnReq">→ Request /produk</button>
  <button id="btnMemo" class="sky">✨ 2 fetch dalam 1 render</button>
  <button id="btnTag" class="amber">♻ revalidateTag('products')</button>
</div>
<div class="panel">
  <div class="state">
    <span>Isi Data Cache:</span>
    <span class="pill none" id="pill">KOSONG</span>
    <span id="ageInfo"></span>
  </div>
  <div class="meter"><div id="meter"></div></div>
  <div class="meta">
    <div>key: <b>GET /api/products</b></div>
    <div>tag: <b>products</b></div>
    <div>revalidate: <b id="reval">5 detik</b></div>
    <div>umur data: <b id="umur">—</b></div>
  </div>
</div>
<div class="stats">
  <div class="stat"><b id="hits">0</b><span>HIT</span></div>
  <div class="stat"><b id="miss">0</b><span>MISS</span></div>
  <div class="stat"><b id="net">0</b><span>network request</span></div>
</div>
<div class="log" id="log">Tekan tombol request untuk melihat hit atau miss.</div>
<script>
  var mode = 'time';
  var entry = null;
  var running = false;
  var hits = 0, miss = 0, net = 0;
  var WINDOW = 5;

  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function add(html) { document.getElementById('log').innerHTML += html + '\\n'; }

  function isFresh() {
    if (!entry || mode === 'store') return false;
    if (mode === 'tag') return true;
    return (Date.now() - entry.at) / 1000 < WINDOW;
  }

  function paint() {
    var pill = document.getElementById('pill');
    var meter = document.getElementById('meter');
    if (!entry) {
      pill.textContent = 'KOSONG';
      pill.className = 'pill none';
      meter.style.width = '0%';
      meter.className = '';
      document.getElementById('umur').textContent = '—';
      document.getElementById('ageInfo').textContent = '';
      return;
    }
    var age = Math.floor((Date.now() - entry.at) / 1000);
    document.getElementById('umur').textContent = age + ' dtk';
    if (isFresh()) {
      pill.textContent = 'FRESH';
      pill.className = 'pill hit';
      var pct = mode === 'tag' ? 100 : Math.max(0, (1 - age / WINDOW) * 100);
      meter.style.width = pct + '%';
      meter.className = pct < 40 ? 'low' : '';
      document.getElementById('ageInfo').textContent = '· masih sah, request berikutnya HIT';
    } else {
      pill.textContent = 'STALE';
      pill.className = 'pill stale';
      meter.style.width = '0%';
      meter.className = 'low';
      document.getElementById('ageInfo').textContent = '· basi, request berikutnya MISS';
    }
  }

  function stats() {
    document.getElementById('hits').textContent = hits;
    document.getElementById('miss').textContent = miss;
    document.getElementById('net').textContent = net;
  }

  function setMode(m) {
    mode = m;
    document.getElementById('mTime').className = m === 'time' ? 'active' : '';
    document.getElementById('mTag').className = m === 'tag' ? 'active' : '';
    document.getElementById('mStore').className = m === 'store' ? 'active' : '';
    var note = document.getElementById('note');
    var reval = document.getElementById('reval');
    if (m === 'time') {
      note.textContent = 'Time-based: entri dianggap segar selama 5 detik; setelah itu request berikutnya melempar MISS dan mengisi ulang.';
      reval.textContent = '5 detik';
    } else if (m === 'tag') {
      note.textContent = 'On-demand: data bertahan sampai kamu memanggil revalidateTag — cocok untuk data yang berubah karena aksi CMS.';
      reval.textContent = 'false (sampai tag dipanggil)';
    } else {
      note.textContent = "no-store: setiap request selalu pergi ke jaringan dan tidak ada yang disimpan di Data Cache.";
      reval.textContent = 'no-store';
    }
    paint();
  }

  document.getElementById('mTime').onclick = function () { setMode('time'); };
  document.getElementById('mTag').onclick = function () { setMode('tag'); };
  document.getElementById('mStore').onclick = function () { setMode('store'); };

  document.getElementById('btnReq').onclick = async function () {
    if (running) return;
    running = true;
    var btn = this;
    btn.disabled = true;

    if (isFresh()) {
      hits++;
      add('<b>HIT</b> — Data Cache mengembalikan data tersimpan (umur ' + Math.floor((Date.now() - entry.at) / 1000) + ' dtk)');
      add('  tanpa network request, render langsung memakai isi cache.');
      paint();
      stats();
    } else {
      miss++;
      var alasan = mode === 'store' ? "cache: 'no-store' — hasil tidak pernah disimpan" : (entry ? 'entri sudah STALE' : 'cache masih kosong');
      add('<b>MISS</b> — ' + alasan + ' → fetch ke API...');
      stats();
      await delay(400);
      net++;
      if (mode === 'store') {
        add('  network request selesai → hasil dilepas begitu saja, tidak masuk cache.');
      } else {
        entry = { at: Date.now(), ver: entry ? entry.ver + 1 : 1 };
        add('  network request selesai → disimpan sebagai versi ' + entry.ver + ' dengan tag products.');
      }
      stats();
      paint();
    }

    btn.disabled = false;
    running = false;
  };

  document.getElementById('btnMemo').onclick = function () {
    add('<i>Satu render memanggil fetch yang sama dua kali:</i>');
    add('  fetch(#1) → pergi ke jaringan');
    add('  fetch(#2) → Request Memoization menggabungkannya');
    net++;
    add('<b>hanya 1 network request untuk 2 pemanggilan</b> — berlaku selama satu request render.');
    stats();
  };

  document.getElementById('btnTag').onclick = function () {
    if (!entry) {
      add("revalidateTag('products') dijalankan — tidak ada entri untuk di-flush.");
      return;
    }
    entry = null;
    add("<b>revalidateTag('products')</b> → entri bertanda products dihapus dari Data Cache.");
    add('  request berikutnya dijamin membawa data terbaru (on-demand).');
    paint();
  };

  setInterval(paint, 500);
  setMode('time');
  paint();
</script>
</body>
</html>`,
      hint: 'Biarkan timer berjalan lalu tekan Request berulang: rasakan bedanya HIT saat FRESH dengan MISS saat STALE, lalu pakai tombol revalidateTag dan mode no-store.'
    },
    {
      type: 'tip',
      title: 'Memilih pola cache yang eksplisit',
      text: `<p>Tulis keputusan cache di tempat data diambil, bukan mengandalkan bawaan: <b>data pribadi</b> (profil, keranjang, notifikasi) → <code>cache: 'no-store'</code>; <b>data publik yang sering dibaca</b> (katalog, artikel) → <code>next: { revalidate: 60 }</code>; <b>data yang berubah karena aksi kamu</b> → pasang <code>tags</code> lalu panggil <code>revalidateTag</code> di akhir Server Action; <b>data referensi yang nyaris abadi</b> → <code>force-cache</code> plus tag untuk jaga-jaga. Simpan daftar tag dalam satu modul konstanta supaya nama yang dipakai fetch dan invalidasi tidak pernah berbeda satu huruf pun.</p>`
    },
    {
      type: 'warn',
      title: 'Jebakan caching yang paling sering bikin bingung',
      text: `<ul><li><b>Menghafal default versi lama.</b> Yang berlaku adalah versi yang kamu pakai — karena itu tulis opsi secara eksplisit dan periksa changelog Next.js saat naik versi.</li><li><b>revalidateTag tanpa tags di fetch.</b> Invalidasi bekerja pada label; kalau fetch-mu tidak pernah menempelkan label itu, tidak ada satu pun entri yang tersentuh.</li><li><b>Lupa bahwa Client Router Cache terpisah.</b> Menyegarkan HTML di server tidak serta-merta menghapus salinan di browser yang sedang menyimpan hasil prefetch.</li><li><b>Memakai revalidate untuk data yang wajib real-time.</b> Angka 300 detik terdengar cepat, tetapi saldo atau kuota yang basi setengah menit tetap menyesatkan pengguna.</li><li><b>Mencache data pribadi.</b> Entri yang dibagikan lintas pengguna bisa menampilkan milik orang lain — inilah kebocoran cache paling berbahaya.</li></ul>`
<<<<<<< HEAD
=======
      html: '<h3>Catatan Penting: Default Caching Berubah Antarversi</h3><p>Ini adalah salah satu sumber bug paling sunyi di ekosistem Next.js. Pada <b>Next.js 14</b>, <code>fetch</code> di-cache secara <i>default</i> (kecuali kamu menandainya <code>no-store</code>), dan GET Route Handler juga ter-cache default. Pada <b>Next.js 15+</b> semuanya berbalik: <b>fetch tidak lagi di-cache secara default</b>, GET Route Handler tidak ter-cache default, dan konsekuensinya kamu harus opt-in eksplisit dengan <code>cache: \'force-cache\'</code> atau <code>next: { revalidate: N }</code> bila menginginkan hasil tersimpan.</p><p>Perubahan lain yang wajib dikenal: <code>params</code>, <code>searchParams</code>, <code>cookies()</code>, dan <code>headers()</code> menjadi <b>Promise</b> yang harus di-<code>await</code> (menyentuhnya membuat route dynamic), dan Route Handler yang membaca request juga mengubah status caching-nya. Praktik amannya: (1) periksa <code>package.json</code> menunjuk versi berapa; (2) jangan menyalin potongan kode caching dari artikel tanpa tanggal versi; (3) tulis opsi cache secara eksplisit pada fetch penting agar perilakunya tidak berubah diam-diam saat naik versi; (4) verifikasi dengan <code>next build</code> dan melihat apakah rute berlabel static atau dynamic.</p>'
    },
    {
      type: 'example',
      title: 'Invalidasi on-demand: Server Action yang melempar tag dan path',
      lang: 'tsx',
      output: false,
      code: `// actions.ts — dijalankan di server setelah data benar-benar berubah
'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { db } from '@/lib/db';

export async function publishPost(formData: FormData) {
  const id = String(formData.get('id'));
  if (!id) throw new Error('id wajib diisi');

  await db.post.update({ where: { id }, data: { status: 'published' } });

  // Pilihan A: buang semua entri ber-tag posts (halaman, API, RSC payload)
  revalidateTag('posts');

  // Pilihan B: bangun ulang HTML satu rute tertentu
  revalidatePath('/blog');
  revalidatePath('/posts/[slug]', 'page'); // rute dinamis: sebutkan tipenya

  return { ok: true }; // client memakai useOptistic/useFormState untuk refresh UI
}

// ===== Kapan memakai yang mana =====
// revalidateTag('posts')   → satu sumber data dipakai banyak rute
// revalidatePath('/blog')  → satu rute butuh render ulang penuh
// revalidate = 60 (route)  → perubahan kecil dan terprediksi, tanpa webhook
// cache: 'no-store'        → data tidak boleh basi satu detik pun`,
      explain: [
        'Urutan yang benar: <b>mutasi dulu, invalidasi kemudian</b>. Melempar tag sebelum database benar-benar berubah membuat pengguna melihat data lama dengan yakin.',
        '<code>revalidatePath</code> membuang full route cache sehingga HTML dibangun ulang; <code>revalidateTag</code> membuang entri data cache yang bertanda. Pada aplikasi nyata, keduanya sering dipakai bersamaan setelah satu mutasi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Strategi Memilih: Kapan Segar, Kapan Cepat</h3><p>Tidak ada jawaban universal; ada empat pola yang menutup hampir semua kasus:</p><ol><li><b>Selalu segar</b> — <code>cache: \'no-store\'</code> untuk data privat (profil, keranjang, saldo) dan dashboard realtime. Biayanya: setiap request menyentuh sumber data.</li><li><b>Segar berkala</b> — <code>next: { revalidate: N }</code> untuk katalog, artikel, berita. N dipilih dari toleransi kebasian: 30 detik untuk promo, 3600 untuk dokumentasi.</li><li><b>Sekali bangun, invalidasi on-demand</b> — tag tanpa revalidate untuk konten yang berubah jarang tetapi harus langsung tampil setelah diedit (publikasi artikel).</li><li><b>Personal per pengguna</b> — data login tidak boleh masuk full route cache; ambil di server dengan <code>no-store</code> atau baca cookie lalu render dynamic.</li></ol><p>Tanda kamu salah memilih: data basi setelah edit (terlalu statis), tagihan API melonjak (terlalu dinamis), atau pengguna melihat data pengguna lain (cache key tercampur — biasanya karena cache diabaikan sementara header personalisasi tidak ikut jadi bagian key).</p>'
    },
    {
      type: 'example',
      title: 'Tiga fetch, tiga nasib cache: membandingkan opsi secara berdampingan',
      lang: 'tsx',
      output: false,
      code: `// Skenario: aplikasi berita dengan data privat dan data publik

// (a) Data privat — TIDAK BOLEH masuk cache bersama
const profil = await fetch('https://api.example.com/me', {
  cache: 'no-store',
  headers: { authorization: 'Bearer ' + token },
});

// (b) Data publik yang berubah tiap menit — cache + tag untuk invalidasi
const berita = await fetch('https://api.example.com/news', {
  next: { revalidate: 120, tags: ['news'] },
});

// (c) Data statis per deploy — cache selamanya, diperbarui oleh CI
const manifest = await fetch('https://api.example.com/features', {
  cache: 'force-cache', // opt-in eksplisit di Next.js 15+
});

// ===== JEBAKAN: key berbeda membuat cache tidak pernah kena =====
// Kedua baris ini menghasilkan entri cache terpisah meski URL sama:
await fetch(url, { headers: { 'accept-language': 'id' } });
await fetch(url, { headers: { 'accept-language': 'en' } });
// Solusi: jangan sertakan header personalisasi pada data publik,
// atau pakai no-store bila memang harus personal.`,
      explain: [
        'Pola (b) adalah ISR untuk data: pengunjung pertama mendapat salinan tersimpan, regenerasi terjadi di latar belakang sehingga TTFB tidak pernah menunggu API.',
        'Jebakan baris terakhir disebut <i>cache fragmentation</i>: satu request unik per kombinasi header membuat hit rate mendekati nol tanpa ada error satu pun. Ukur hit rate-mu sebelum dan sesudah membersihkan key.'
      ]
    },
    {
      type: 'tip',
      title: 'Pilih Granularitas Tag Sejak Awal',
      text: 'Tag yang terlalu umum (<code>\'data\'</code>) membuat satu edit membuang seluruh cache aplikasi; tag yang terlalu spesifik memaksa kamu menyebut puluhan URL di webhook. Kompromi yang terbukti: tag per resource — <code>posts</code>, <code>post:&lt;id&gt;</code>, <code>user:&lt;id&gt;</code> — sehingga <code>revalidateTag(\'posts\')</code> memperbarui daftar sementara detail bisa ditarget lebih presisi.'
    },
    {
      type: 'warn',
      title: 'Jangan Campur Aduk Opsi yang Saling Meniadakan',
      text: 'Menulis <code>cache: \'no-store\'</code> bersama <code>next: { revalidate: 60 }</code> pada fetch yang sama membingungkan perilaku dan membuat debugging menjadi tebakan; pilih satu maksud. Lalu ingat dua jebakan klasik: <code>revalidatePath(\'/\')</code> memicu regenerasi seluruh situs (biaya besar saat konten banyak), dan menyimpan data personal ke route statis adalah kebocoran privasi — bukan sekadar bug tampilan. Terakhir, selalu verifikasi versi Next.js-mu: tutorial yang benar untuk 14 bisa menjadi sumber bug di 15+.'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
    },
    {
      type: 'vocab',
      items: [
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
        ['Request Memoization', 'Lapis paling dalam: fetch identik dalam satu render digabung menjadi satu panggilan, otomatis bersih setelah request selesai.'],
        ['Data Cache', 'Penyimpanan hasil fetch di server lintas request dan lintas pengguna, dengan key berupa URL plus opsi fetch.'],
        ['Full Route Cache', 'Penyimpanan HTML dan RSC payload route statis di server/CDN, diisi saat build atau saat revalidate berjalan.'],
        ['Client Router Cache', 'Penyimpanan komponen hasil prefetch di browser agar navigasi instan — punya masa basi sendiri di luar server.'],
        ['Revalidation', 'Proses menandai kembali data sebagai basi agar diambil ulang; bisa time-based (revalidate) atau on-demand.'],
        ['Cache tag', 'Label string yang ditempelkan pada fetch melalui next.tags dan dipanggil revalidateTag untuk menghapus entri terkait.'],
        ['Stale-while-revalidate', 'Pola menyajikan data lama lebih dulu sementara versi baru diambil di belakang layar, lalu menggantinya diam-diam.'],
        ['revalidatePath', 'Fungsi server untuk membuang entri Full Route Cache sebuah route dan menyegarkan salinan yang dipegang router browser.']
      ]
    },
    {
      type: 'text',
      html: `<h3>Latihan</h3><ol><li>Buat dua fetch dengan URL sama tetapi opsi berbeda (satu <code>revalidate: 60</code>, satu <code>no-store</code>), lalu jelaskan dengan bahasamu sendiri mengapa keduanya dianggap dua entri cache yang terpisah.</li><li>Jalankan <code>npm run build</code> pada proyekmu dan tandai tiap route: mana yang <code>○</code>/<code>●</code> (masuk Full Route Cache) dan mana yang <code>ƒ</code> (dinamis); telusuri satu pemanggilan yang membuat route berubah jadi dinamis.</li><li>Setelah sebuah Server Action menyimpan data, tambahkan <code>revalidateTag</code> beserta <code>revalidatePath</code>, lalu buktikan perbedaannya dengan menampilkan data lama sebelum invalidasi dan data baru sesudahnya.</li><li><b>Checkpoint:</b> kamu mampu menjelaskan empat lapis cache beserta tombol invalidasinya, memilih opsi fetch secara eksplisit tanpa tergantung default versi, serta mendiagnosis kenapa sebuah halaman tampak basi atau justru terlalu sering memanggil API.</li></ol>`
    }
  ],
  recap: [
    'Next.js punya <b>empat lapis cache</b>: Request Memoization (per render), Data Cache (per fetch di server), Full Route Cache (HTML route statis), dan Client Router Cache (di browser).',
    'Tulis keputusan cache <b>eksplisit</b> pada fetch — <code>next: { revalidate, tags }</code> atau <code>cache: \'no-store\'</code> — karena default berubah antarversi Next.js.',
    '<b>revalidate</b> menyegarkan sendiri setelah waktu habis; <b>revalidateTag</b> menghapus entri bertanda; <b>revalidatePath</b> membangun ulang HTML satu route.',
    'Urutan mutasi yang benar: <b>simpan data → invalidasi → redirect</b>; tanpa invalidasi, pengguna tetap disajikan salinan lama dari cache.'
<<<<<<< HEAD
=======
        ['Data cache', 'Penyimpanan hasil fetch di server lintas request, diidentifikasi oleh cache key.'],
        ['Request memoization', 'Cache otomatis dalam satu request agar fetch identik tidak dijalankan berulang.'],
        ['Full route cache', 'Penyimpanan HTML dan RSC payload route statis di server/CDN.'],
        ['Client router cache', 'Potongan halaman yang disimpan browser agar navigasi Link terasa instan.'],
        ['Cache key', 'Identitas sebuah entri cache: URL digabung seluruh opsi fetch.'],
        ['Cache tag', 'Label tematik pada entri cache untuk invalidasi massal terarah.'],
        ['Revalidate', 'Opsi waktu (detik) agar entri diperbarui berkala; juga nama fungsi invalidasi on-demand.'],
        ['revalidatePath', 'Fungsi Next.js yang membuang full route cache berdasarkan path rute.'],
        ['revalidateTag', 'Fungsi Next.js yang membuang seluruh entri data cache yang bertanda tertentu.'],
        ['Invalidation', 'Proses membuang cache agar request berikutnya membaca data terbaru.'],
        ["cache: 'no-store'", 'Opsi fetch untuk melewati data cache sehingga selalu membaca sumber asli.'],
        ['ISR', 'Incremental Static Regeneration: memperbarui HTML statis tanpa build penuh.'],
        ['Stale-while-revalidate', 'Melayani salinan lama sambil regenerasi berjalan, sehingga respons tetap cepat.']
      ]
    }
  ],
  recap: [
    'Ada empat lapisan cache: request memoization (per request), data cache (server, lintas request), full route cache (HTML statis), dan client router cache (browser).',
    'Cache key = URL + opsi fetch; tag memberi label tematik agar invalidasi bisa menarget banyak URL sekaligus.',
    'Revalidate berbasis waktu cocok untuk perubahan terprediksi; revalidateTag/revalidatePath untuk perubahan setelah mutasi.',
    "cache: 'no-store' wajib untuk data personal; data publik justru harus di-cache agar beban server rendah.",
    'Default caching berbalik di Next.js 15+: fetch tidak lagi ter-cache secara default — tulis opsi cache secara eksplisit dan verifikasi versi.',
    'Gejala salah pilih: data basi (terlalu statis), tagihan API melonjak (terlalu dinamis), data pengguna tercampur (cache key bocor).'
>>>>>>> origin/main
=======
>>>>>>> d84cfff (feat: add comprehensive Next.js and Vue.js tutorials and roadmaps)
  ]
});
