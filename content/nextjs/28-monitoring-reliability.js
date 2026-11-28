/* ============================================================
   Pelajaran Next.js — Bab 28: Error Handling, Monitoring, dan Reliabilitas
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'monitoring-reliability',
  title: 'Error Handling, Monitoring, dan Reliabilitas',
  chapter: 'Produksi',
  duration: '13–17 menit',
  intro: [
    'Bayangkan aplikasimu sebagai pabrik yang beroperasi 24 jam. Tanpa alarm kebakaran, satu percikan api baru diketahui setelah gudang habis terbakar; tanpa CCTV, kamu tidak pernah tahu apa yang terjadi semalam. <b>Error boundary</b> berperan sebagai alarm yang mematikan satu mesin rusak tanpa mematikan seluruh pabrik, sementara <b>logging</b> dan <b>monitoring</b> adalah rekaman yang membuat setiap kejadian bisa ditelusuri.',
    'Masalah nyata yang dihadapi hampir semua tim: aplikasi berjalan mulus di localhost, tetapi di produksi ada pengguna yang melihat layar kosong — dan tim baru mengetahuinya dari laporan pengguna tiga hari kemudian. Error sudah tertelan, stack trace hilang, tidak ada konteks request mana yang gagal, sehingga debugging berubah menjadi tebakan-tebakan yang mahal.',
    'Di bab ini kamu akan mempelajari cara menangkap error di App Router dengan <code>error.tsx</code> dan <code>global-error.tsx</code>, menulis logging terstruktur di server dan client, memasang error tracking seperti Sentry dan OpenTelemetry, lalu membangun lapisan reliabilitas: retry dengan backoff, timeout, graceful failure, dan fallback UI. Prasyarat: kamu sudah memahami App Router, Server dan Client Components, serta Route Handlers.'
  ],
  objectives: [
    'Memasang error boundary per segmen dengan error.tsx dan global-error.tsx',
    'Menulis logging terstruktur yang aman dipakai di produksi',
    'Menghubungkan error server dan client ke error tracking seperti Sentry',
    'Menerapkan retry berbackoff, timeout, dan fallback UI pada panggilan eksternal',
    'Menentukan strategi debugging produksi saat stack trace sudah diminimalkan'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Dua Lapis Kegagalan di App Router</h3><p>App Router menangani error lewat <b>error boundary berbasis segmen</b>. Berkas <code>error.tsx</code> dipasang di satu folder route dan menangkap dua hal: error yang terjadi saat merender komponen di bawahnya, serta Promise yang ditolak dari Server Component di segmen tersebut. Boundary di atasnya tetap utuh, sehingga sidebar dan navigasi tidak ikut hilang hanya karena satu panel data gagal.</p><p>Beda cerita dengan <code>global-error.tsx</code>: berkas ini hanya menangkap error pada <b>root layout</b> — tempat di mana error.tsx biasa sudah tidak bisa menolong. Karena root layout yang rusak berarti seluruh HTML gagal, global-error wajib merender sendiri elemen <code>&lt;html&gt;</code> dan <code>&lt;body&gt;</code>. Keduanya adalah Client Components, jadi wajib memuat <code>"use client"</code> di baris pertama.</p>'
    },
    {
      type: 'example',
      title: 'error.tsx — boundary untuk satu segmen',
      lang: 'tsx',
      output: false,
      code: `// app/dashboard/error.tsx  (wajib Client Component)
"use client";

import Link from "next/link";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="p-6 text-center">
      <h2 className="text-lg font-semibold">Dashboard tidak tersedia</h2>
      <p className="text-sm text-gray-600">
        Data statistik gagal dimuat. Coba lagi beberapa saat.
      </p>
      {/* digest aman ditampilkan; stack asli jangan bocor ke pengguna */}
      <code className="text-xs text-gray-400">{error.digest}</code>
      <button
        onClick={() => reset()}
        className="mt-4 rounded bg-blue-600 px-4 py-2 text-white"
      >
        Coba lagi
      </button>
      <Link href="/" className="ml-3 text-blue-600 underline">
        Ke beranda
      </Link>
    </div>
  );
}`,
      explain: [
        'Prop <code>reset</code> meminta React merender ulang segmen tersebut — bukan refresh halaman penuh — sehingga layout tetap hidup dan pengguna bisa mencoba lagi tanpa kehilangan konteks.',
        'Prop <code>error.digest</code> adalah jejak error yang sudah di-hash oleh server. Tampilkan itu ke pengguna, lalu cocokkan dengan log server untuk menemukan stack aslinya; stack mentah jangan pernah dikirim ke browser.'
      ]
    },
    {
      type: 'example',
      title: 'global-error.tsx — jaring pengaman terakhir',
      lang: 'tsx',
      output: false,
      code: `// app/global-error.tsx
"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Karena root layout rusak, komponen ini HARUS
  // merender <html> dan <body> sendiri.
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Aplikasi sedang bermasalah</h1>
        <p className="text-sm text-gray-600">
          Kesalahan sudah dicatat. Terima kasih atas kesabaran Anda.
        </p>
        <button
          onClick={() => reset()}
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          Muat ulang
        </button>
      </body>
    </html>
  );
}`,
      explain: [
        'Global-error menggantikan seluruh root layout, sehingga stylesheet global, font, dan provider ikut hilang. Buat tampilannya mandiri: teks polos, tanpa dependensi styling yang mungkin ikut rusak.',
        'Penting: error di sini juga dikirim ke error tracking (Sentry memasang hook-nya otomatis). Tanpa itu, kegagalan tingkat paling parah justru yang paling tidak terlihat.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Peta Lapisan Penanganan Error</h3><p>Setiap tempat error muncul punya mekanisme tanggapan yang berbeda. Tabel berikut adalah peta cepat sebelum kamu menambahkan try-catch di sembarang tempat:</p><table><thead><tr><th>Tempat kegagalan</th><th>Mekanisme</th><th>Respons ke pengguna</th></tr></thead><tbody><tr><td>Render Server/Client Component</td><td><code>error.tsx</code> segmen terdekat</td><td>UI fallback + tombol reset</td></tr><tr><td>Root layout</td><td><code>global-error.tsx</code></td><td>Halaman darurat mandiri</td></tr><tr><td>Data tidak ditemukan</td><td><code>not-found.tsx</code> + <code>notFound()</code></td><td>Halaman 404</td></tr><tr><td>Route Handler</td><td>Try-catch, kirim status 4xx/5xx JSON</td><td>Respons API terstandar</td></tr><tr><td>Server Action</td><td>Kembalikan objek error atau lempar ke error boundary</td><td>Pesan di bawah form</td></tr><tr><td>Unhandled rejection</td><td>Error tracking (Sentry dsb.)</td><td>Catat untuk tim, bukan untuk pengguna</td></tr></tbody></table><p>Prinsipnya: <b>tanggapi sedekat mungkin dengan sumber error</b>, dan biarkan boundary di atas hanya sebagai jaring pengaman — bukan tempat pertama kamu menambahkan logika.</p>'
    },
    {
      type: 'warn',
      title: 'Tiga Jebakan Error Boundary yang Sering Terjadi',
      text: 'Pertama, <code>error.tsx</code> tanpa <code>"use client"</code> akan gagal build. Kedua, error di dalam blok <code>try</code> yang kamu tangani sendiri tidak pernah sampai ke boundary — jadi jangan menelan error lalu berharap monitoring menangkapnya. Ketiga, error yang terjadi di event handler atau <code>useEffect</code> di client tidak dicegat error boundary; kirim manual ke error tracking lewat <code>Sentry.captureException()</code>.'
    },
    {
      type: 'text',
      html: '<h3>Logging di Server dan di Client</h3><p><b>Logging server</b> berjalan di proses Node.js: output-nya masuk ke terminal, file, atau stdout container, lalu dikumpulkan platform (VPS, Kubernetes, Vercel). Di sinilah stack trace lengkap hidup. <b>Logging client</b> berjalan di browser pengguna: <code>console.log</code> hanya terlihat oleh orang yang membuka DevTools, sehingga tidak berguna untuk memantau produksi kecuali hasilnya dikirim ke server.</p><ul><li><b>Terstruktur, bukan teks bebas</b> — satu baris JSON per kejadian jauh lebih mudah dicari dan di-alert-kan daripada pesan campur aduk.</li><li><b>Ada konteks</b> — sertakan request id, user id, route, dan versi rilis agar satu error bisa dipetakan ke satu pengguna dan satu deployment.</li><li><b>Tanpa rahasia</b> — token, password, cookie, dan data pribadi tidak boleh pernah masuk log; log yang bocor justru menjadi insiden baru.</li></ul>'
    },
    {
      type: 'example',
      title: 'Logger terstruktur untuk server',
      lang: 'ts',
      output: false,
      code: `// lib/logger.ts — dipakai Route Handler, Server Action, dan Server Component
type Level = "info" | "warn" | "error";

export function log(
  level: Level,
  message: string,
  ctx: Record<string, unknown> = {}
) {
  const entry = {
    time: new Date().toISOString(),
    level,
    message,
    route: ctx.route,
    requestId: ctx.requestId,
    ...ctx,
  };
  // Satu baris JSON → mudah diparse oleh docker logs / Loki / CloudWatch.
  // Jangan pernah menyertakan token, password, atau cookie di ctx.
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else console.log(line);
}

// pemakaian: log("error", "Gagal simpan karyawan", { route, requestId });`,
      explain: [
        'Pisahkan level: <code>info</code> untuk peristiwa normal, <code>warn</code> untuk yang butuh perhatian tapi tidak mendesak, <code>error</code> untuk kegagalan. Level yang rapi membuat alert bisa dibuat berbasis ambang, misalnya lebih dari 10 error per menit.',
        'Format JSON sekaligus mengunci disiplin tim: strukturnya konsisten, sehingga tooling bisa membaca field seperti <code>requestId</code> tanpa mem-parse pesan bebas yang formatnya berubah-ubah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memilih Alat Monitoring</h3><p>Empat kategori alat berikut saling melengkapi, bukan bersaing. Pakai minimal satu dari tiap baris pertama dan kedua:</p><table><thead><tr><th>Alat</th><th>Fokus utama</th><th>Kelebihan</th><th>Kapan dipakai</th></tr></thead><tbody><tr><td><b>Application logs</b> (stdout, docker logs)</td><td>Apa yang dicetak proses</td><td>Selalu ada, tanpa dependensi</td><td>Debugging konteks request dan error server</td></tr><tr><td><b>Sentry</b></td><td>Error &amp; stack trace client + server</td><td>Grouping otomatis, breadcrumb, alert</td><td>Hampir semua aplikasi produksi</td></tr><tr><td><b>OpenTelemetry</b></td><td>Trace, metric, dan log lintas service</td><td>Vendor-neutral, cocok untuk microservice</td><td>Sistem multi-service yang butuh jejak request end-to-end</td></tr><tr><td><b>Platform monitoring</b></td><td>CPU, memori, uptime, latensi</td><td>Tanpa kode aplikasi</td><td>Awal deteksi server sehat atau tidak</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Memasang Sentry lewat instrumentation',
      lang: 'ts',
      output: false,
      code: `// instrumentation.ts (Server)
import * as Sentry from "@sentry/nextjs";

export async function register() {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    // 10% transaksi: cukup untuk melihat pola, murah untuk biaya
    tracesSampleRate: 0.1,
    // hanya kirim saat produksi; dev cukup console
    enabled: process.env.NODE_ENV === "production",
  });
}

// Di sisi client, kirim error yang tidak dicegat boundary:
// window.addEventListener("unhandledrejection", (event) => {
//   Sentry.captureException(event.reason);
// });`,
      explain: [
        '<code>enabled</code> berbasis <code>NODE_ENV</code> mencegah developer mengirim noise dari mesin lokal ke proyek produksi — kebocoran yang sering tidak disadari sampai tagihan naik.',
        'Sampling <code>tracesSampleRate</code> adalah trade-off jujur: 1.0 memberi data lengkap tetapi mahal dan lambat, 0.01 murah tetapi bisa melewatkan insiden langka. Mulai dari 0.1 lalu naikkan saat sedang menyelidiki.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Production Debugging</h3><p>Di produksi kamu tidak bisa memasang breakpoint dan berhenti menunggu. Strateginya berubah: <b>kumpulkan bukti, lalu reproduksi di lokal</b>.</p><ol><li>Catat <b>digest error</b> dari UI, lalu cari stack trace-nya di log server atau Sentry pada waktu yang sama.</li><li>Identifikasi <b>versi rilis</b> dan commit; error di versi lama yang sudah diperbaiki tidak perlu ditelusuri.</li><li>Reproduksi dengan mode produksi di lokal: <code>npm run build</code> lalu <code>npm run start</code> — banyak error (dan hydration mismatch) hanya muncul di build production.</li><li>Bila perlu, nyalakan source map untuk sementara agar stack trace terbaca; matikan lagi setelah selesai karena source map membocorkan kode sumber.</li><li>Tulis temuan ke log insiden: gejala, penyebab, perbaikan. Insiden tanpa catatan akan terulang.</li></ol>'
    },
    {
      type: 'text',
      html: '<h3>Reliabilitas: Bertahan Saat Semuanya Gagal</h3><p>Error handling membuat kegagalan <i>terlihat</i>; reliability membuat aplikasi <i>tetap berguna</i> saat kegagalan datang. Tiga kegagalan paling sering di produksi: <b>database</b> (koneksi habis, timeout kueri), <b>API eksternal</b> (payment gateway, pihak ketiga down), dan <b>jaringan</b> (pengguna sinyal lemah, packet loss). Pola dasar yang wajib kamu kuasai:</p><ul><li><b>Timeout</b> — setiap panggilan eksternal wajib punya batas waktu. Tanpa timeout, promise yang menggantung menahan resource server selamanya.</li><li><b>Retry dengan backoff eksponensial</b> — mengulang kegagalan sementara dengan jeda yang makin panjang, bukan secepat kilat.</li><li><b>Graceful failure</b> — kegagalan total diubah menjadi pengalaman yang tetap bisa dipakai: tampilkan data lama, nonaktifkan satu fitur, atau jelaskan dengan jujur apa yang gagal.</li><li><b>Fallback UI</b> — bagian yang rusak diganti placeholder yang wajar, bukan layar kosong.</li></ul>'
    },
    {
      type: 'example',
      title: 'fetch dengan timeout, retry, dan backoff',
      lang: 'ts',
      output: false,
      code: `// lib/http.ts — pembungkus fetch untuk layanan eksternal
export async function fetchWithRetry(
  url: string,
  init: RequestInit = {},
  retries = 3
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000); // timeout 4 dtk

    try {
      const res = await fetch(url, { ...init, signal: controller.signal });
      if (res.ok) return res;
      // 4xx = salah permintaan, bukan gangguan → jangan diulang
      if (res.status < 500) return res;
      lastError = new Error("HTTP " + res.status);
    } catch (err) {
      lastError = err;
    } finally {
      clearTimeout(timer);
    }

    const delay = Math.min(2 ** attempt * 300, 4000); // 300, 600, 1200 ms
    await new Promise((r) => setTimeout(r, delay));
  }

  throw lastError;
}`,
      explain: [
        'Timeout lewat <code>AbortController</code> mengubah permintaan yang menggantung menjadi kegagalan yang bisa ditangani. Tanpa ini, satu layanan eksternal yang lambat bisa menghabiskan seluruh koneksi server kamu.',
        'Retry hanya untuk kegagalan 5xx dan gangguan jaringan. Mengulang 400 atau 401 justru memperbesar beban dan menyembunyikan bug permintaan. Backoff eksponensial memberi waktu layanan pulih sebelum dicoba lagi.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Fallback UI dan Pola Ketahanan Lain</h3><p>Graceful failure bukan soal menampilkan halaman error yang cantik, melainkan <b>memilih bagian mana yang boleh hilang</b>. Terapkan berdasarkan dampak:</p><table class="vocab"><tr><th>Skenario</th><th>Respons yang tepat</th><th>Yang harus dihindari</th></tr><tr><td>API rekomendasi down</td><td>Sembunyikan panel rekomendasi, konten utama tetap tampil</td><td>Gagal seluruh halaman</td></tr><tr><td>Database timeout saat baca</td><td>Tampilkan data cache terakhir + keterangan data mungkin belum terbaru</td><td>Layar kosong atau spinner tanpa batas</td></tr><tr><td>Payment gateway gagal</td><td>Pesan jelas, status pesanan tetap tersimpan, tombol coba lagi</td><td>Ulangi charge otomatis tanpa batas</td></tr><tr><td>Satu gambar gagal dimuat</td><td><code>next/image</code> dengan fallback lokal</td><td>Icon gambar rusak bocor ke pengguna</td></tr></table><p>Pola lanjutan yang layak dipelajari setelah dasar ini: <b>circuit breaker</b> (berhenti memanggil layanan yang sudah pasti down selama periode tertentu), <b>stale-while-revalidate</b> (sajikan data lama sambil memperbarui di belakang), dan <b>bulkhead</b> (batasi jumlah request per dependensi agar satu kegagalan tidak menghabiskan seluruh thread).</p>'
    },
    {
      type: 'tip',
      title: 'Alert Berbasis Dampak, Bukan Berbasis Kehadiran',
      text: 'Satu error yang muncul sekali pada jam 3 pagi tanpa pengguna terdampak tidak butuh notifikasi telepon. Pasang alert pada pola yang berarti: error rate melonjak, latency p95 melewati ambang, atau checkout gagal lebih dari 1%. Setiap alert yang tidak pernah ditindaklanjuti akan diajari tim untuk diabaikan — dan saat insiden nyata datang, semua diabaikan.'
    },
    {
      type: 'warn',
      title: 'Retry Tanpa Batas adalah Badai Permintaan',
      text: 'Retry yang agresif pada layanan yang sedang down justru mempercepat kehancurannya: ribuan request berulang membanjiri antrean, membuat pemulihan makin lambat, dan memicu rate limit yang memutus pemulihan sama sekali. Selalu batasi jumlah percobaan, tambahkan jitter, hormati status 429, dan sediakan jalur cepat untuk gagal total.'
    },
    {
      type: 'vocab',
      items: [
        ['Error boundary', 'Komponen React yang menangkap error saat render di bawahnya dan menampilkan fallback menggantikan bagian yang gagal.'],
        ['error.tsx', 'Berkas App Router yang menjadi error boundary untuk satu segmen route; wajib Client Component.'],
        ['global-error.tsx', 'Error boundary tingkat root layout yang merender sendiri html dan body ketika layout utama gagal.'],
        ['digest', 'Hash jejak error buatan server yang aman ditampilkan ke pengguna dan dapat dicocokkan dengan log.'],
        ['Logging', 'Pencatatan kejadian proses ke output terstruktur; di server masuk ke stdout atau file.'],
        ['Error tracking', 'Layanan yang mengumpulkan, mengelompokkan, dan memberi alert atas error client dan server seperti Sentry.'],
        ['OpenTelemetry', 'Standarnya observabilitas vendor-neutral: trace, metric, dan log lintas service.'],
        ['Retry backoff', 'Pola mengulang request yang gagal dengan jeda makin panjang agar tidak membanjiri layanan yang sedang pulih.'],
        ['Timeout', 'Batas waktu eksekusi request; mengubah permintaan menggantung menjadi kegagalan yang bisa ditangani.'],
        ['Graceful failure', 'Kegagalan yang ditangani sehingga sebagian besar aplikasi tetap dapat dipakai, bukan berubah layar kosong.'],
        ['Fallback UI', 'Tampilan pengganti yang wajar untuk bagian yang gagal dimuat, misalnya panel disembunyikan atau data cache.'],
        ['Circuit breaker', 'Pola yang berhenti memanggil dependensi yang terbukti down selama periode tertentu untuk memutus beban beruntun.']
      ]
    }
  ],
  recap: [
    'App Router menangkap error lewat boundary bersegmen: error.tsx untuk route, global-error.tsx untuk root layout yang wajib merender html dan body sendiri.',
    'Tanggapi error sedekat mungkin dengan sumbernya: boundary sebagai jaring pengaman, bukan tempat pertama menambahkan logika.',
    'Logging produksi harus terstruktur, berkonteks (requestId, route, versi), dan bebas rahasia; di client, error harus dikirim aktif ke error tracking.',
    'Sentry menangani error tracking, OpenTelemetry menangani trace lintas service, dan application logs tetap sumber konteks paling dasar.',
    'Reliability bertumpu pada timeout, retry dengan backoff dan jitter, graceful failure, serta fallback UI yang memilih bagian mana yang boleh hilang.',
    'Alert dibuat berbasis dampak, dan setiap insiden ditulis ulang menjadi catatan agar tidak berulang tanpa jejak.'
  ]
});
