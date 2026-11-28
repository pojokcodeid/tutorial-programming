/* ============================================================
   Pelajaran Next.js — Bab 11: Caching dan Revalidation
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'caching-revalidation',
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
  ],
  sections: [
    {
      type: 'text',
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
      ]
    },
    {
      type: 'text',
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
    },
    {
      type: 'vocab',
      items: [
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
  ]
});
