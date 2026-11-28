/* ============================================================
   Pelajaran Next.js — 21: Optimistic UI & Internationalization (i18n)
   (Roadmap Tahap 6.5 & 6.6 — bab Advanced)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'optimistic-ui-i18n',
  title: 'Optimistic UI & Internationalization (i18n)',
  chapter: 'Advanced',
  duration: '13 menit',
  intro: [
    `Bayangkan barista di kedai langgananmu: begitu kamu menyebut pesanan, dia langsung menulisnya di papan tulis sementara mesin kasir masih memproses pembayaran. Kamu melihat pesananmu nyaris seketika — dan bila mesin kasir menolak, papan itu ditulis ulang dengan tenang. <b>Optimistic UI bekerja persis begitu</b>: antarmuka bergerak lebih dulu sebelum server benar-benar menyimpan data.`,
    `Pelajaran ini juga membuka pintu lain yang sering datang bersamaan, yaitu <b>internationalization (i18n)</b>. Bayangkan kedai yang sama kini menyajikan menu dalam Bahasa Indonesia, English, dan Jepang — bahan masakannya sama, yang berubah hanya teks, format tanggal, mata uang, bahkan arah baca. Aplikasi Next.js-mu juga bisa begitu: satu kode, banyak locale.`,
    `Kamu akan menelusuri alur optimistic dari klik sampai rollback, mengimplementasikan <code>useOptimistic</code> bersama pending state pada Server Action, menyusun locale routing <code>/id</code>, <code>/en</code>, <code>/ja</code> dengan dictionary terjemahan, lalu melokalisasi tanggal dan mata uang lewat Intl API — plus catatan RTL untuk bahasa Arab.`
  ],
  objectives: [
    'Menjelaskan alur optimistic UI (klik → UI langsung → request → server simpan → rollback) beserta kapan pola ini tepat dipakai',
    'Mengimplementasikan <code>useOptimistic</code> dan pending state pada Server Action, termasuk penanganan error serta rollback',
    'Menyusun locale routing <code>/id</code>, <code>/en</code>, <code>/ja</code> dengan dictionary terjemahan dan deteksi bahasa otomatis',
    'Melokalisasi tanggal, angka, dan mata uang dengan Intl API sambil menyiapkan halaman untuk arah baca RTL'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Anatomi satu aksi optimistic</h3><p>Optimistic UI adalah keputusan desain: <b>tampilkan hasil yang kamu dulu akan terjadi</b>, sambil request benar-benar berjalan di latar belakang. Bila server setuju, state resmi menyusul dan tidak ada yang terlihat berubah; bila server menolak, UI dikembalikan ke keadaan terakhir yang benar (<i>rollback</i>) plus pesan error yang jujur. React 19 menyediakan hook khusus untuk ini, yaitu <code>useOptimistic</code>, yang bekerja di dalam <code>startTransition</code> sehingga status pending-nya ikut terbaca.</p><table><thead><tr><th>Tahap</th><th>Apa yang terjadi</th><th>Yang dilihat pengguna</th></tr></thead><tbody><tr><td><b>1 · Klik</b></td><td>Handler memanggil <code>setOptimistic</code> dengan nilai harapan</td><td>Angka/tombol langsung berubah dalam frame yang sama</td></tr><tr><td><b>2 · Request</b></td><td>Fetch atau Server Action berjalan; status <code>pending</code> aktif</td><td>Tombol nonaktif atau indikator tipis, tanpa layar kosong</td></tr><tr><td><b>3 · Server simpan</b></td><td>Data benar tersimpan, state resmi diperbarui</td><td>Tampilan tetap sama — optimistic tinggal menyatu ke state resmi</td></tr><tr><td><b>4 · Server tolak</b></td><td>State resmi tidak berubah, transisi selesai</td><td>UI kembali seperti semula + pesan &quot;gagal, coba lagi&quot;</td></tr></tbody></table><p>Pola ini tepat untuk aksi yang <b>boleh ditampilkan sebelum pasti</b>: menyukai, bookmark, menambah baris optimis ke daftar, atau mengubah urutan kartu. Untuk pembayaran, penghapusan permanen, atau kuota terbatas, tampilkan dulu status memuat yang jujur — kebohongan kecil di layar bisa jadi masalah besar di kepercayaan pengguna.</p>`
    },
    {
      type: 'example',
      title: 'useOptimistic: like langsung naik, rollback saat server menolak',
      lang: 'tsx',
      output: false,
      code: `'use client';

import { useOptimistic, useState, useTransition } from 'react';

type LikeState = { count: number; liked: boolean };

export function LikeButton({ initial }: { initial: LikeState }) {
  const [state, setState] = useState(initial);
  const [pending, startTransition] = useTransition();

  // state resmi = hasil server; optimistic = tampilan sementara
  const [optimistic, setOptimistic] = useOptimistic(
    state,
    (current: LikeState, next: boolean) => ({
      count: current.count + (next ? 1 : -1),
      liked: next
    })
  );

  function handleClick() {
    const next = !state.liked;
    startTransition(async () => {
      setOptimistic(next); // UI langsung berubah di sini
      try {
        const res = await fetch('/api/likes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ liked: next })
        });
        if (!res.ok) throw new Error('Server menolak');
        setState(await res.json()); // commit: state resmi = hasil server
      } catch {
        // rollback: state tidak berubah, transisi selesai,
        // nilai optimistic otomatis hilang dan UI kembali
      }
    });
  }

  return (
    <button onClick={handleClick} disabled={pending} aria-pressed={optimistic.liked}>
      {optimistic.liked ? '♥ Disukai' : '♡ Suka'} · {optimistic.count}
    </button>
  );
}`,
      explain: [
        '<code>useOptimistic(state, updateFn)</code> mengembalikan salinan state yang sudah kamu bayangkan; selama transisi berjalan, itulah yang dirender komponen.',
        '<code>startTransition</code> membuat React menandai render ini sebagai non-urgent, sehingga status <code>pending</code> bisa kamu pakai untuk menonaktifkan tombol dan mencegah klik ganda.',
        'Rollback tidak ditulis manual: cukup <b>jangan pernah memanggil setState</b> saat gagal. Begitu transisi selesai, nilai optimistic dibuang dan state resmi (yang tidak berubah) kembali tampil.',
        'Urutannya penting: <code>setOptimistic</code> dipanggil <i>di dalam</i> transisi bersama request-nya, jadi perubahan dan pemulihannya terikat pada satu siklus yang sama.'
      ]
    },
    {
      type: 'example',
      title: 'Server Action + useActionState: pending dan error yang jujur',
      lang: 'tsx',
      output: false,
      code: `// app/(app)/karyawan/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
// db berasal dari lib/db.ts (Prisma) — lihat pelajaran Database & ORM

type FormState = { ok: boolean; message: string };

export async function setEmployeeStatus(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? '');
  const allowed = ['ACTIVE', 'ON_LEAVE', 'TERMINATED'];

  if (!id || !allowed.includes(status)) {
    return { ok: false, message: 'Data tidak valid' };
  }

  try {
    await db.employee.update({ where: { id }, data: { status } });
    revalidatePath('/karyawan');
    return { ok: true, message: 'Status karyawan diperbarui' };
  } catch (err) {
    console.error('[setEmployeeStatus]', err);
    return { ok: false, message: 'Server sedang sibuk, coba lagi' };
  }
}

// app/(app)/karyawan/status-form.tsx
'use client';

import { useActionState } from 'react';
import { setEmployeeStatus } from './actions';

export function StatusForm({ id, current }: { id: string; current: string }) {
  const [state, formAction, pending] = useActionState(setEmployeeStatus, {
    ok: false,
    message: ''
  });

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={current} disabled={pending}>
        <option value="ACTIVE">Aktif</option>
        <option value="ON_LEAVE">Cuti</option>
        <option value="TERMINATED">Keluar</option>
      </select>
      <button disabled={pending}>
        {pending ? 'Menyimpan...' : 'Simpan'}
      </button>
      <p role="status">{state.message}</p>
    </form>
  );
}`,
      explain: [
        'Server Action mengembalikan <code>FormState</code> yang berisi pesan, bukan melempar error ke layar — <code>useActionState</code> menaruhnya di <code>state.message</code> sehingga komponen yang memutuskan cara menampilkannya.',
        '<code>pending</code> adalah ketiga nilai dari hook: selama action berjalan, tombol dan select dinonaktifkan supaya pengguna tidak mengirim dua permintaan yang saling bertabrakan.',
        'Error ditangkap di server dan dikirim balik sebagai data; logging lewat <code>console.error</code> tetap berjalan di server (kelihatan di terminal dan log produksi), bukan membocorkan detail ke browser.',
        'Gabungkan keduanya: <code>useOptimistic</code> untuk perubahan tampilan instan, <code>useActionState</code> untuk umpan balik hasil — keduanya menerima state resmi sebagai satu-satunya kebenaran.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 340" width="760" role="img" aria-label="Alur optimistic UI: klik memicu setOptimistic yang mengubah UI seketika lalu request dikirim ke server; bila server sukses state di-commit, bila server gagal UI di-rollback ke state asli">
        <text x="30" y="32" class="u-title" text-anchor="start">Alur optimistic UI: cepat di layar, jujur di server</text>
        <rect x="30" y="70" width="150" height="70" rx="8" class="u-box"/>
        <text x="105" y="100" class="u-title" text-anchor="middle">Klik Suka</text>
        <text x="105" y="126" class="u-lbl" text-anchor="middle">event handler</text>
        <line x1="186" y1="105" x2="204" y2="105" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="210" y="70" width="180" height="70" rx="8" class="u-hl"/>
        <text x="300" y="100" class="u-title" text-anchor="middle">setOptimistic</text>
        <text x="300" y="126" class="u-lbl" text-anchor="middle">UI langsung berubah</text>
        <line x1="396" y1="105" x2="414" y2="105" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="420" y="70" width="150" height="70" rx="8" class="u-box"/>
        <text x="495" y="100" class="u-title" text-anchor="middle">POST /api/likes</text>
        <text x="495" y="126" class="u-lbl" text-anchor="middle">request berjalan</text>
        <line x1="576" y1="105" x2="604" y2="105" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="610" y="70" width="120" height="70" rx="8" class="u-hd"/>
        <text x="670" y="100" class="u-title" text-anchor="middle">Server</text>
        <text x="670" y="126" class="u-lbl" text-anchor="middle">simpan / tolak</text>
        <line x1="650" y1="146" x2="478" y2="194" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="702" y1="146" x2="676" y2="194" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="380" y="200" width="180" height="76" rx="8" class="u-hd"/>
        <text x="470" y="230" class="u-title" text-anchor="middle">Sukses → commit</text>
        <text x="470" y="256" class="u-lbl" text-anchor="middle">state = hasil server</text>
        <rect x="590" y="200" width="150" height="76" rx="8" class="u-box"/>
        <text x="665" y="230" class="u-title" text-anchor="middle">Gagal → rollback</text>
        <text x="665" y="256" class="u-lbl" text-anchor="middle">state asli dipulihkan</text>
        <text x="30" y="322" class="u-lbl" text-anchor="start">tanpa rollback, pengguna melihat tanda suka yang tidak pernah tersimpan</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 21.1</b> — Tiga detik pertama milik pengguna (optimistic), kebenaran tetap milik server: commit saat sukses, rollback saat gagal.</figcaption></figure>`
    },
    {
      type: 'text',
      html: `<h3>i18n: satu aplikasi, banyak locale</h3><p>Internationalization bukan sekadar menerjemahkan kata. Kamu perlu memutuskan <b>bagaimana locale dipilih</b> (URL, cookie, header browser), <b>di mana teks disimpan</b> (dictionary per bahasa), dan <b>bagaimana data lokal diformat</b> (tanggal, angka, mata uang, arah baca). Di Next.js App Router, pola paling lazim adalah menyusun folder <code>[locale]</code> sehingga URL-nya eksplisit dan ramah SEO:</p><table><thead><tr><th>URL</th><th>File yang melayani</th><th>Dictionary dipakai</th></tr></thead><tbody><tr><td><code>/id/dashboard</code></td><td><code>app/[locale]/dashboard/page.tsx</code></td><td><code>id</code></td></tr><tr><td><code>/en/dashboard</code></td><td>file yang sama, <code>params.locale</code> = en</td><td><code>en</code></td></tr><tr><td><code>/ja/dashboard</code></td><td>file yang sama, <code>params.locale</code> = ja</td><td><code>ja</code></td></tr></tbody></table><p>Untuk deteksi bahasa, ada tiga jalur yang beredar — pilih sesuai ukuran tim:</p><table><thead><tr><th>Pendekatan</th><th>Cocok untuk</th><th>Catatan</th></tr></thead><tbody><tr><td><b>Middleware/proxy mendeteksi locale</b></td><td>Aplikasi kecil dengan 2–3 bahasa</td><td>Baca cookie atau header <code>Accept-Language</code>, lalu redirect ke <code>/id/...</code>. Di Next.js 16 nama file berkembang menjadi <code>proxy.ts</code> — periksa dokumentasi versi yang kamu pakai.</td></tr><tr><td><b>Folder <code>[locale]</code> + dictionary</b></td><td>Sebagian besar aplikasi</td><td>Locale terbaca dari URL, mudah dibagikan dan diindeks mesin pencari</td></tr><tr><td><b>Library next-intl</b></td><td>Tim besar, banyak bahasa</td><td>Routing, plural, format pesan, dan integrasi App Router sudah terurus</td></tr></tbody></table><p>Yang tidak berubah: di <code>layout.tsx</code> set <code>&lt;html lang="..."&gt;</code> sesuai locale, dan bila locale mendukung RTL (misalnya <code>ar</code>), set juga atribut <code>dir="rtl"</code> — CSS modern akan membalik layout otomatis.</p>`
    },
    {
      type: 'example',
      title: 'Dictionary terjemahan: satu sumber kebenaran untuk seluruh UI',
      lang: 'typescript',
      output: false,
      code: `// lib/i18n/dictionaries.ts
export const dictionaries = {
  id: {
    nav_dashboard: 'Dasbor',
    nav_employees: 'Karyawan',
    greeting: 'Selamat datang kembali',
    empty: 'Belum ada data karyawan'
  },
  en: {
    nav_dashboard: 'Dashboard',
    nav_employees: 'Employees',
    greeting: 'Welcome back',
    empty: 'No employee data yet'
  },
  ja: {
    nav_dashboard: 'ダッシュボード',
    nav_employees: '従業員',
    greeting: 'おかえりなさい',
    empty: 'データがありません'
  }
} as const;

export type Locale = keyof typeof dictionaries;
export const locales: Locale[] = ['id', 'en', 'ja'];
export const defaultLocale: Locale = 'id';

export function getDictionary(locale: string) {
  if (locale in dictionaries) return dictionaries[locale as Locale];
  return dictionaries[defaultLocale];
}

// app/[locale]/layout.tsx — Next 15/16: params adalah Promise
export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <body>{children}</body>
    </html>
  );
}`,
      explain: [
        'Dictionary berupa objek dengan <code>as const</code>: TypeScript tahu persis kunci yang tersedia, sehingga salah ketik <code>nav_emplooyes</code> langsung merah sebelum sampai ke pengguna.',
        '<code>getDictionary</code> menyediakan fallback ke locale bawaan — locale yang tidak dikenal (atau belum diterjemahkan) menampilkan teks Indonesia, bukan layar kosong atau crash.',
        'Di App Router Next.js 15/16, <code>params</code> adalah Promise dan wajib di-<code>await</code> sebelum dibaca; aturan yang sama berlaku untuk <code>searchParams</code>.',
        'Atribut <code>lang</code> dan <code>dir</code> di setiap render locale bukan kosmetik: pembaca layar menggunakannya untuk memilih suara yang benar, dan <code>dir</code> mengubah arah seluruh tata letak.'
      ]
    },
    {
      type: 'example',
      title: 'Melokalisasi tanggal dan mata uang dengan Intl API',
      lang: 'typescript',
      output: false,
      code: `// lib/i18n/format.ts — dipanggil di Server Component maupun Client Component
const localeTag: Record<string, string> = {
  id: 'id-ID',
  en: 'en-US',
  ja: 'ja-JP'
};

const currencyTag: Record<string, string> = {
  id: 'IDR',
  en: 'USD',
  ja: 'JPY'
};

export function formatTanggal(iso: string, locale: string) {
  return new Intl.DateTimeFormat(localeTag[locale] ?? 'id-ID', {
    dateStyle: 'medium'
  }).format(new Date(iso));
}

export function formatGaji(nilai: number, locale: string) {
  return new Intl.NumberFormat(localeTag[locale] ?? 'id-ID', {
    style: 'currency',
    currency: currencyTag[locale] ?? 'IDR',
    maximumFractionDigits: 0
  }).format(nilai);
}

// pemakaian di komponen
// formatTanggal('2026-04-13', 'id') → 13 Apr 2026
// formatTanggal('2026-04-13', 'en') → Apr 13, 2026
// formatGaji(8500000, 'id')         → Rp 8.500.000
// formatGaji(8500000, 'en')         → USD 8,500,000`,
      explain: [
        'Tanggal dan mata uang jangan pernah dirakit manual dengan <code>slice</code> dan pemisah ribuan: &quot;13/04/2025&quot; bisa berarti 13 April atau 4 Desember tergantung negara pembacanya.',
        '<code>Intl.DateTimeFormat</code> dan <code>Intl.NumberFormat</code> adalah API bawaan runtime (browser dan Node), jadi tidak ada dependensi tambahan yang masuk ke bundle.',
        'Pemetaan locale → tag internasional (<code>id-ID</code>, <code>en-US</code>, <code>ja-JP</code>) memisahkan <i>locale URL</i> yang pendek dari <i>tag format</i> yang lengkap; mata uang ikut dipisah karena yen tidak memakai dua desimal.',
        'Fungsi murni seperti ini bisa dipakai di mana pun: di Server Component saat render, di Client Component setelah interaksi, bahkan di Route Handler untuk API yang mengirim teks berformat.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: optimistic like dengan tombol gagalkan server',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  h4 { margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .wrap { display: flex; gap: 10px; align-items: flex-start; }
  .card { flex: 1.1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .side { flex: 1; }
  .post { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; margin-bottom: 10px; background: #f8fafc; }
  .post p { margin: 0 0 8px; font-size: 12.5px; }
  .like { padding: 7px 14px; border: 2px solid #2563eb; background: #eff6ff; color: #1d4ed8;
          border-radius: 9999px; font-weight: 700; cursor: pointer; font-size: 13px; }
  .like.on { background: #2563eb; color: #fff; }
  .like:disabled { opacity: .55; cursor: not-allowed; }
  .opt { outline: 2px dashed #f59e0b; }
  .state { display: flex; gap: 8px; margin-top: 10px; }
  .state div { flex: 1; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 8px; font-size: 11.5px; background: #fff; }
  .state b { display: block; font-size: 16px; color: #0f172a; }
  .mode { width: 100%; padding: 8px; margin-bottom: 8px; border: 2px solid #22c55e; background: #ecfdf5;
          color: #15803d; border-radius: 6px; font-weight: 700; cursor: pointer; }
  .mode.bad { border-color: #ef4444; background: #fef2f2; color: #b91c1c; }
  .reset { width: 100%; padding: 7px; margin-bottom: 8px; border: 1px solid #cbd5e1; background: #fff;
           color: #475569; border-radius: 6px; font-weight: 700; cursor: pointer; }
  .toast { min-height: 34px; border-radius: 6px; padding: 8px 10px; font-size: 12.5px; margin-top: 10px;
           background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
  .toast.ok { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
  .toast.err { background: #fef2f2; border-color: #fca5a5; color: #b91c1c; }
  .log { background: #0f172a; border-radius: 6px; padding: 8px; min-height: 150px; max-height: 190px;
         overflow: auto; font-family: monospace; font-size: 11.5px; color: #94a3b8; }
  .log div { padding: 2px 0; border-bottom: 1px solid #1e293b; }
  .log b { color: #4ade80; }
  .log i { color: #facc15; font-style: normal; }
  .log s { color: #f87171; text-decoration: none; }
  .sum { margin-top: 8px; font-size: 12px; color: #334155; }
  .sum b { color: #1d4ed8; }
</style>
</head>
<body>
<h3>Simulasi: optimistic like + rollback saat server gagal</h3>
<div class="wrap">
  <div class="card">
    <h4>Feed pengguna</h4>
    <div class="post">
      <p><b>Rina</b> membagikan foto tim: &quot;Rapat lintas divisi minggu ini berjalan lancar.&quot;</p>
      <button class="like" id="btnLike">♡ Suka · 128</button>
      <div class="state">
        <div>State resmi (server)<b id="stResmi">128</b></div>
        <div>Tampilan (optimistic)<b id="stOpt">128</b></div>
      </div>
      <div class="toast" id="toast">Klik tombol suka, lalu pakai tombol mode server di kanan.</div>
    </div>
  </div>
  <div class="card side">
    <h4>Simulasi server</h4>
    <button class="mode" id="btnMode">✓ Mode server: SUKSES (200)</button>
    <button class="reset" id="btnReset">↺ Reset simulasi</button>
    <div class="log" id="log"></div>
    <div class="sum" id="sum">Belum ada request.</div>
  </div>
</div>
<script>
  var serverOk = true;
  var pending = false;
  var resmi = { count: 128, liked: false };
  var tampilan = { count: 128, liked: false };
  var t0 = 0;

  var btnLike = document.getElementById('btnLike');
  var btnMode = document.getElementById('btnMode');
  var btnReset = document.getElementById('btnReset');
  var toast = document.getElementById('toast');
  var log = document.getElementById('log');
  var sum = document.getElementById('sum');

  function ms() { return Date.now() - t0; }

  function render() {
    btnLike.textContent = (tampilan.liked ? '♥ Disukai' : '♡ Suka') + ' · ' + tampilan.count;
    btnLike.className = 'like' + (tampilan.liked ? ' on' : '') + (pending ? ' opt' : '');
    btnLike.disabled = pending;
    document.getElementById('stResmi').textContent = resmi.count;
    document.getElementById('stOpt').textContent = tampilan.count;
  }

  function line(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }

  function toastSet(text, kind) {
    toast.textContent = text;
    toast.className = 'toast' + (kind ? ' ' + kind : '');
  }

  btnLike.onclick = function () {
    if (pending) return;
    pending = true;
    var next = !resmi.liked;
    var harapan = { count: resmi.count + (next ? 1 : -1), liked: next };

    // 1) optimistic: UI langsung berubah, server belum tahu apa-apa
    tampilan = harapan;
    render();
    line('<b>[' + ms() + ' ms]</b> klik → setOptimistic: tampilan langsung ' + tampilan.count);
    toastSet('Permintaan sedang dikirim ke server...', '');
    sum.innerHTML = 'State resmi masih <b>' + resmi.count + '</b>, tampilan sudah <b>' + tampilan.count + '</b>.';

    // 2) request berjalan (pending aktif, tombol nonaktif)
    setTimeout(function () {
      if (serverOk) {
        // 3a) commit: state resmi menyusul, optimistic menyatu
        resmi = harapan;
        tampilan = harapan;
        pending = false;
        render();
        line('<b>[' + ms() + ' ms]</b> server 200 OK → commit state resmi = ' + resmi.count);
        toastSet('Disukai! Data tersimpan di server.', 'ok');
        sum.innerHTML = 'Rollback tidak diperlukan; tampilan dan state resmi <b>sama</b>.';
      } else {
        // 3b) rollback: state resmi tidak berubah, UI kembali
        tampilan = { count: resmi.count, liked: resmi.liked };
        pending = false;
        render();
        line('<s>[' + ms() + ' ms]</s> server 500 → rollback, tampilan kembali ' + tampilan.count);
        toastSet('Gagal menyukai (server 500) — tampilan dikembalikan seperti semula.', 'err');
        sum.innerHTML = 'State resmi tidak pernah berubah, jadi <b>tidak ada data palsu</b> yang tertinggal.';
      }
    }, 750);
  };

  btnMode.onclick = function () {
    serverOk = !serverOk;
    btnMode.textContent = serverOk ? '✓ Mode server: SUKSES (200)' : '✕ Mode server: GAGAL (500)';
    btnMode.className = serverOk ? 'mode' : 'mode bad';
    line('<i>mode server diubah → ' + (serverOk ? 'semua request berhasil' : 'semua request ditolak') + '</i>');
  };

  btnReset.onclick = function () {
    serverOk = true;
    pending = false;
    resmi = { count: 128, liked: false };
    tampilan = { count: 128, liked: false };
    log.innerHTML = '';
    btnMode.textContent = '✓ Mode server: SUKSES (200)';
    btnMode.className = 'mode';
    toastSet('Klik tombol suka, lalu pakai tombol mode server di kanan.', '');
    sum.textContent = 'Belum ada request.';
    t0 = Date.now();
    render();
  };

  t0 = Date.now();
  render();
</script>
</body>
</html>`,
      hint: 'Klik Suka dan perhatikan angka langsung naik sebelum server menjawab; lalu ubah mode server ke GAGAL dan klik lagi untuk melihat rollback mengembalikan tampilan.'
    },
    {
      type: 'tip',
      title: 'Strategi optimistic dan i18n yang terbukti praktis',
      text: `<p>Mulai i18n <b>sejak hari pertama</b> meski baru satu bahasa: buat folder <code>[locale]</code> dan satu dictionary <code>id</code> lebih dulu. Menambah bahasa berarti menambah satu file dictionary dan satu entri locale — bukan membolak-balik kode. Untuk optimistic, tulis dulu keadaan &quot;gagal&quot; di simulasi (matikan server, cabut koneksi) sebelum menulis keadaan sukses; rollback yang belum diuji adalah rollback yang tidak ada. Terakhir, batasi optimistic pada aksi yang boleh dibatalkan, dan pakai <code>useActionState</code> untuk yang hasilnya wajib dikonfirmasi server.</p>`
    },
    {
      type: 'warn',
      title: 'Jebakan umum optimistic UI &amp; i18n',
      text: `<ul><li><b>Optimistic tanpa rollback.</b> Kalau request gagal dan state resmi tidak pernah diperbarui, pengguna melihat &quot;tersimpan&quot; padahal tidak ada — kepercayaan langsung hilang. Selalu pastikan ada jalur kembali ke state resmi.</li><li><b>Optimistic untuk aksi kritis.</b> Pembayaran, penghapusan permanen, atau pemindahan dana harus menampilkan status memuat yang jujur, bukan angka yang sudah terlanjur naik.</li><li><b>Locale dari URL tanpa validasi.</b> <code>app/[locale]</code> bisa menerima <code>/xx/</code>; tanpa cek ke dictionary, halaman crash. Selalu fallback ke locale bawaan.</li><li><b>Menerjemahkan dengan mesin lalu diam-diam dipakai.</b> Istilah produk harus konsisten; satu dictionary yang dikoreksi manusia lebih berharga daripada seribu terjemahan otomatis yang berubah-ubah.</li><li><b>Lupa format lokal.</b> Menampilkan &quot;Rp 8,500,000&quot; atau tanggal 04/13/2026 kepada pengguna Indonesia membuat data terasa asing — pakai Intl API, jangan konversi manual.</li><li><b>Lupa atribut <code>lang</code> dan <code>dir</code>.</b> Pembaca layar dan mesin pencari menilai situsmu dari keduanya; RTL yang tidak disiapkan merusak seluruh tata letak.</li></ul>`
    },
    {
      type: 'vocab',
      items: [
        ['Optimistic UI', 'Pola antarmuka yang langsung menampilkan hasil yang diharapkan sebelum server mengonfirmasi, lalu menyelaraskan atau mengembalikan saat jawaban server datang.'],
        ['useOptimistic', 'Hook React 19 yang membuat salinan state sementara di dalam transisi; begitu transisi selesai, nilai kembali ke state resmi.'],
        ['Rollback', 'Pengembalian UI ke keadaan terakhir yang benar ketika request optimistic gagal, sehingga tidak ada tampilan yang menyesatkan.'],
        ['Pending state', 'Status &quot;masih diproses&quot; (dari <code>useTransition</code> atau <code>useActionState</code>) yang menonaktifkan tombol dan mencegah klik ganda.'],
        ['i18n (internationalization)', 'Menyiapkan aplikasi agar mendukung banyak bahasa dan aturan lokal tanpa mengubah logika inti.'],
        ['Locale', 'Kombinasi bahasa dan wilayah, misalnya <code>id-ID</code> atau <code>en-US</code>; di URL biasanya muncul sebagai <code>/id</code>, <code>/en</code>, <code>/ja</code>.'],
        ['Dictionary', 'File terjemahan berisi pasangan kunci ke teks per bahasa; satu sumber kebenaran untuk seluruh UI.'],
        ['RTL (right-to-left)', 'Arah baca dari kanan ke kiri (Arab, Ibrani); menuntut atribut <code>dir</code> pada <code>&lt;html&gt;</code> dan penyesuaian CSS.'],
        ['Intl API', 'API bawaan JavaScript untuk memformat tanggal, angka, mata uang, dan plural sesuai locale, tanpa dependensi tambahan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Bangun tombol like dengan <code>useOptimistic</code> pada satu halaman daftar, lalu uji dua mode: server sukses dan server gagal — catat apa yang tampil di layar tepat setelah klik dan 750 ms kemudian.</li><li>Tambahkan Server Action <code>setEmployeeStatus</code> dengan <code>useActionState</code>, paksa error lewat data id yang salah, dan pastikan pesan error muncul tanpa crash halaman.</li><li>Susun struktur <code>app/[locale]/</code> untuk id, en, dan ja beserta dictionary masing-masing; tambahkan switcher bahasa di header yang mengganti URL locale.</li><li>Format tanggal bergabung dan gaji karyawan dengan Intl API untuk ketiga locale, lalu <b>Checkpoint:</b> kamu bisa menjelaskan alur optimistic lengkap dengan rollback, memilih aksi yang layak dibuat optimistic, serta menambah bahasa baru hanya dengan menambah dictionary.</li></ol>'
    }
  ],
  recap: [
    '<b>Optimistic UI</b> bergerak lebih dulu di layar: klik → <code>setOptimistic</code> → request → commit saat sukses, <b>rollback</b> saat server menolak.',
    '<b>useOptimistic + useActionState</b> memberi umpan balik instan sekaligus status pending dan pesan error yang jujur; state resmi dari server tetap satu-satunya kebenaran.',
    '<b>i18n</b> = locale routing <code>/id</code>, <code>/en</code>, <code>/ja</code> + dictionary per bahasa; deteksi bahasa lewat middleware/proxy atau library next-intl.',
    'Lokalisasi tanggal, angka, dan mata uang memakai <b>Intl API</b>; jangan lupa <code>&lt;html lang&gt;</code>, <code>dir</code> untuk RTL, dan fallback ke locale bawaan.'
  ]
});
