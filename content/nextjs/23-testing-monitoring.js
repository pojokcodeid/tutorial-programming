/* ============================================================
   Pelajaran Next.js — 23: Testing, Error Handling & Monitoring
   (Roadmap Tahap 7.3–7.5 — bab Performa & Pengujian)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'testing-monitoring',
  title: 'Testing, Error Handling & Monitoring',
  chapter: 'Performa & Pengujian',
  duration: '15 menit',
  intro: [
    `Bayangkan rumah sakit: cek darah di lab dilakukan berkala karena cepat dan murah, tes jantung naik-turun tangga dilakukan sesekali karena lengkap tapi lama, dan setelah kamu pulang ada alat ECG yang tetap memantau dari jauh. <b>Pengujian aplikasi bekerja dengan pembagian yang sama</b>: unit test cepat yang berjalan berkali-kali, E2E yang sedikit tapi menutup alur kritis, dan monitoring yang terus bekerja setelah aplikasi tayang.`,
    `Di pelajaran ini kamu menyusun piramida pengujian untuk proyek Next.js — Vitest dan React Testing Library untuk unit serta komponen, Playwright untuk E2E, dan pola mock untuk menguji Server Action serta Route Handler tanpa menyentuh database produksi. Setelah itu kamu bangun sistem pertahanannya: <code>error.tsx</code>, <code>global-error.tsx</code>, logging di server, dan error tracking seperti Sentry atau OpenTelemetry.`,
    `Bagian terakhir membahas ketahanan (resilience): retry, timeout, fallback UI, dan kegagalan yang anggun. Aplikasi produksi tidak diukur dari apakah ia pernah gagal — tapi dari <b>seberapa cepat ia pulih dan seberapa jujur ia memberi tahu pengguna</b>.`
  ],
  objectives: [
    'Memilih jenis pengujian (unit, component, integration, API, E2E) sesuai biaya waktu dan risiko yang ditanggung',
    'Menulis unit serta component test dengan Vitest dan React Testing Library, lalu E2E dengan Playwright',
    'Menguji Server Action dan Route Handler dengan mock database serta assertion status dan pesan error',
    'Menangani error produksi lewat error.tsx, global-error.tsx, logging, error tracking, dan pola resilience'
  ],
  sections: [
    {
      type: 'text',
      html: `<h3>Piramida pengujian: makin ke atas makin sedikit, makin mahal</h3><p>Tidak ada satu jenis test yang paling benar — yang benar adalah <b>campuran yang proporsional</b>. Unit test berjalan dalam milidetik dan menangkap kesalahan logika; integration test memastikan Server Action, database, dan validasi sepakat; E2E membuktikan alur pengguna dari klik pertama sampai tujuan akhir.</p><table><thead><tr><th>Jenis</th><th>Yang dibuktikan</th><th>Contoh di proyek Next.js</th><th>Biaya</th></tr></thead><tbody><tr><td><b>Unit</b></td><td>Satu fungsi bekerja benar</td><td><code>formatTanggal</code>, helper Zod, reducer daftar</td><td>Rendah — ribuan test per detik</td></tr><tr><td><b>Component</b></td><td>Satu komponen merespons benar</td><td><code>StatusBadge</code> menampilkan label &amp; memanggil handler</td><td>Rendah</td></tr><tr><td><b>Integration / API</b></td><td>Beberapa bagian bekerja bersama</td><td>Route Handler + validasi + mock database</td><td>Sedang</td></tr><tr><td><b>E2E</b></td><td>Alur pengguna utuh di browser nyata</td><td>Login → tambah karyawan → verifikasi di daftar</td><td>Tinggi — jalankan paling sedikit</td></tr></tbody></table><p>Untuk ekosistemnya, pilihannya sudah mapan: <b>Vitest</b> (pengganti Jest yang cepat dan native ESM), <b>Jest</b> (masih lazim di tim lama), <b>React Testing Library</b> (menguji seperti pengguna, bukan implementasi), <b>Playwright</b> (E2E lintas browser dengan webServer bawaan), dan <b>Cypress</b> (E2E dengan pengalaman developer matang). Next.js sendiri merekomendasikan Vitest + Testing Library + Playwright untuk proyek baru.</p>`
    },
    {
      type: 'example',
      title: 'Unit &amp; component test dengan Vitest dan React Testing Library',
      lang: 'tsx',
      output: false,
      code: `// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}']
  }
});

// src/components/status-badge.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StatusBadge } from './status-badge';

describe('StatusBadge', () => {
  it('menampilkan label yang benar untuk tiap status', () => {
    render(<StatusBadge status="ACTIVE" />);
    expect(screen.getByText('Aktif')).toBeDefined();
    render(<StatusBadge status="ON_LEAVE" />);
    expect(screen.getByText('Cuti')).toBeDefined();
  });

  it('memanggil handler tepat sekali saat diklik', async () => {
    const onClick = vi.fn();
    render(<StatusBadge status="ACTIVE" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('nonaktif saat pending', () => {
    render(<StatusBadge status="ACTIVE" pending />);
    expect(screen.getByRole('button')).toHaveProperty('disabled', true);
  });
});`,
      explain: [
        'Vitest berjalan di atas Vite sehingga konfigurasi TypeScript, path alias, dan JSX yang sama dengan proyek Next.js ikut terpakai — tidak ada konfigurasi bundler kedua yang harus dijaga.',
        '<code>screen.getByText</code> dan <code>getByRole</code> mencari seperti pengguna membaca layar: kalau refactor mengganti struktur DOM tapi teks tetap, test tetap hijau. Inilah bedanya dengan pendekatan lama yang menguji implementasi komponen.',
        '<code>vi.fn()</code> adalah mock fungsi untuk memastikan interaksi dipanggil persis sekali — cukup untuk komponen, tanpa perlu meniru seluruh aplikasi.',
        'Test memakai <code>await userEvent.click</code> (bukan <code>fireEvent</code>) agar perilaku keyboard dan event komponen terjadi seperti di browser sungguhan.'
      ]
    },
    {
      type: 'example',
      title: 'E2E dengan Playwright: alur login sampai tambah karyawan',
      lang: 'typescript',
      output: false,
      code: `// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry'
  },
  webServer: {
    command: 'npm run build && npm run start',
    port: 3000,
    reuseExistingServer: !process.env.CI
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } }
  ]
});

// e2e/employee.spec.ts
import { expect, test } from '@playwright/test';

test('login lalu menambah karyawan baru', async ({ page }) => {
  await page.goto('/id/login');
  await page.getByLabel('Email').fill('admin@kantor.id');
  await page.getByLabel('Password').fill('rahasia123');
  await page.getByRole('button', { name: 'Masuk' }).click();

  await expect(page).toHaveURL(/\\/id\\/dashboard/);

  await page.getByRole('link', { name: 'Karyawan' }).click();
  await page.getByRole('button', { name: 'Tambah Karyawan' }).click();
  await page.getByLabel('Nama Lengkap').fill('Budi Santoso');
  await page.getByLabel('Departemen').selectOption('operasional');
  await page.getByRole('button', { name: 'Simpan' }).click();

  await expect(page.getByText('Budi Santoso')).toBeVisible();
  await expect(page.getByText('berhasil ditambahkan')).toBeVisible();
});`,
      explain: [
        '<code>webServer</code> membuat Playwright membangun dan menjalankan aplikasi Next.js sendiri sebelum test — satu perintah <code>npx playwright test</code> sudah lengkap dari bersih sampai selesai.',
        'Assertion memakai auto-wait: <code>toBeVisible</code> menunggu elemen muncul hingga timeout, jadi kamu tidak menulis <code>sleep</code> yang membuat test lambat dan goyah.',
        '<code>trace: on-first-retry</code> merekam langkah hanya saat gagal pertama kali — cukup untuk mereproduksi masalah tanpa membengkakkan artefak CI.',
        'Jalankan E2E di CI pada build produksi (<code>next build</code> lalu <code>next start</code>), bukan dev server, agar yang diuji adalah perilaku yang benar-benar akan dipakai pengguna.'
      ]
    },
    {
      type: 'example',
      title: 'Menguji Route Handler &amp; Server Action dengan mock database',
      lang: 'typescript',
      output: false,
      code: `// src/app/api/employees/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';

const createSchema = z.object({
  name: z.string().min(2, 'Nama terlalu pendek'),
  departmentId: z.string().min(1)
});

export async function GET() {
  const rows = await db.employee.findMany({ orderBy: { joinedAt: 'desc' } });
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const parsed = createSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });
  }
  const row = await db.employee.create({ data: parsed.data });
  return NextResponse.json(row, { status: 201 });
}

// src/app/api/employees/route.test.ts
import { describe, expect, it, vi } from 'vitest';
import { GET, POST } from './route';

vi.mock('@/lib/db', () => ({
  db: { employee: { findMany: vi.fn(), create: vi.fn() } }
}));

import { db } from '@/lib/db';

describe('GET /api/employees', () => {
  it('mengembalikan daftar karyawan sebagai JSON', async () => {
    vi.mocked(db.employee.findMany).mockResolvedValue([
      { id: 'e-1', name: 'Rina' }
    ] as never);

    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([{ id: 'e-1', name: 'Rina' }]);
  });
});

describe('POST /api/employees', () => {
  it('menolak input kosong dengan status 400', async () => {
    const res = await POST(new Request('http://localhost/api/employees', {
      method: 'POST',
      body: JSON.stringify({ name: '', departmentId: '' })
    }));

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'VALIDATION_ERROR' });
  });
});`,
      explain: [
        '<code>vi.mock</code> mengganti modul <code>@/lib/db</code> untuk seluruh file test: Route Handler tetap dieksekusi sungguhan, hanya database yang digantikan — inilah integration test yang cepat dan deterministik.',
        'Assertion memakai <b>kontrak</b>, bukan implementasi: status code dan bentuk body. Test tetap hidup walau kamu mengganti Prisma ke Drizzle selama kontraknya sama.',
        'Validasi Zod diuji lewat input rusak: bila seseorang menghapus <code>safeParse</code> di route, test langsung merah sebelum pengguna menemukannya.',
        'Pola yang sama berlaku untuk Server Action: impor fungsi action, panggil dengan <code>FormData</code> tiruan, lalu assert nilai kembalian berupa <code>ok</code> dan <code>message</code> — tanpa membuka browser.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 360" width="760" role="img" aria-label="Piramida pengujian dan lingkar monitoring: di kiri piramida unit test di dasar, integration test di tengah, E2E di puncak; di kanan alur produksi dari aplikasi ke logging lalu error tracking lalu alert dan perbaikan">
        <text x="30" y="32" class="u-title" text-anchor="start">Piramida pengujian dan lingkar monitoring</text>
        <rect x="40" y="252" width="300" height="60" rx="8" class="u-box"/>
        <text x="190" y="278" class="u-title" text-anchor="middle">Unit · Vitest</text>
        <text x="190" y="300" class="u-lbl" text-anchor="middle">banyak · cepat · murah</text>
        <rect x="90" y="176" width="200" height="64" rx="8" class="u-hd"/>
        <text x="190" y="202" class="u-title" text-anchor="middle">Integration</text>
        <text x="190" y="226" class="u-lbl" text-anchor="middle">API + mock DB</text>
        <rect x="135" y="96" width="110" height="68" rx="8" class="u-hl"/>
        <text x="190" y="124" class="u-title" text-anchor="middle">E2E</text>
        <text x="190" y="148" class="u-lbl" text-anchor="middle">Playwright</text>
        <rect x="430" y="70" width="300" height="56" rx="8" class="u-box"/>
        <text x="580" y="94" class="u-title" text-anchor="middle">Aplikasi produksi</text>
        <text x="580" y="116" class="u-lbl" text-anchor="middle">error.tsx · global-error.tsx · logging</text>
        <line x1="580" y1="130" x2="580" y2="156" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="430" y="162" width="300" height="56" rx="8" class="u-hd"/>
        <text x="580" y="186" class="u-title" text-anchor="middle">Error tracking</text>
        <text x="580" y="208" class="u-lbl" text-anchor="middle">Sentry · OpenTelemetry · alert</text>
        <line x1="580" y1="222" x2="580" y2="248" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="430" y="254" width="300" height="56" rx="8" class="u-box"/>
        <text x="580" y="278" class="u-title" text-anchor="middle">Telusuri → perbaiki → deploy ulang</text>
        <text x="580" y="300" class="u-lbl" text-anchor="middle">retry · timeout · fallback UI</text>
        <line x1="424" y1="282" x2="348" y2="282" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="190" y="344" class="u-lbl" text-anchor="middle">makin ke atas: makin sedikit, makin mahal, makin dekat ke pengguna</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 23.1</b> — Test menangkap kesalahan sebelum tayang; monitoring menangkap sisanya setelah tayang, lalu hasilnya kembali menjadi test baru.</figcaption></figure>`
    },
    {
      type: 'text',
      html: `<h3>Menangani error: dari segmen sampai seluruh aplikasi</h3><p>Di App Router, error handling dibagi per lapisan sehingga satu kegagalan tidak menghapus seluruh halaman. Setiap file punya batas tanggung jawabnya sendiri:</p><table><thead><tr><th>Mekanisme</th><th>Menangkap</th><th>Syarat</th></tr></thead><tbody><tr><td><code>error.tsx</code></td><td>Error render &amp; fetch di satu route segment</td><td>Wajib Client Component (ada <code>"use client"</code>)</td></tr><tr><td><code>global-error.tsx</code></td><td>Error yang lolos sampai root layout</td><td>Merender <code>&lt;html&gt;</code> sendiri sebagai pengganti layout</td></tr><tr><td><code>not-found.tsx</code></td><td>Pemanggilan <code>notFound()</code> pada data yang tidak ada</td><td>Bukan error — respon 404 yang terkontrol</td></tr><tr><td>try/catch di Route Handler</td><td>Kegagalan logika backend (DB, API pihak ketiga)</td><td>Kembalikan status code + body error standar</td></tr><tr><td><code>console.error</code> / logger</td><td>Segala yang terjadi di server</td><td>Tampil di log container atau layanan log</td></tr></tbody></table><p>Setelah error tertangkap di UI, ia juga harus <b>tercatat di suatu tempat</b>: logging server (<code>console.error</code> dengan konteks) untuk operator, error tracking (Sentry atau OpenTelemetry) untuk pola dan alert, dan breadcrumbs untuk merekonstruksi kejadian. Untuk ketahanan, siapkan pola <b>retry dengan backoff</b> untuk gangguan sementara, <b>timeout</b> agar request tidak menggantung selamanya, <b>fallback UI</b> agar halaman tetap berguna, dan <b>graceful failure</b> — gagal dengan pesan yang jelas, bukan layar kosong.</p>`
    },
    {
      type: 'example',
      title: 'error.tsx dan global-error.tsx: batas aman per segmen',
      lang: 'tsx',
      output: false,
      code: `// app/dashboard/error.tsx — WAJIB Client Component
'use client';

import { useEffect } from 'react';

export default function DashboardError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // kirim ke error tracking; jangan tampilkan detail mentah ke pengguna
    console.error('[dashboard]', error);
  }, [error]);

  return (
    <div role="alert">
      <h2>Dasbor sedang bermasalah</h2>
      <p>Tim kami sudah diberi tahu. Kamu bisa mencoba lagi.</p>
      <button onClick={() => reset()}>Coba lagi</button>
    </div>
  );
}

// app/global-error.tsx — pengganti root layout saat render root gagal
'use client';

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body>
        <div role="alert">
          <h2>Terjadi kesalahan pada aplikasi</h2>
          <button onClick={() => reset()}>Muat ulang halaman</button>
        </div>
      </body>
    </html>
  );
}`,
      explain: [
        'Keduanya wajib ber-<code>"use client"</code> karena memakai hook dan event handler; Server Component tidak bisa menjadi error boundary.',
        'Prop <code>reset</code> memicu render ulang segmen tanpa memuat ulang seluruh halaman — pengguna mencoba lagi dengan state navigasinya tetap utuh.',
        '<code>global-error.tsx</code> harus merender <code>&lt;html&gt;</code> sendiri karena ia menggantikan root layout yang ikut gagal; tanpa ini, layar bisa kosong total.',
        'Tampilkan pesan ramah dan log detailnya: <code>error.digest</code> adalah penanda yang bisa dicocokkan dengan log server tanpa membocorkan stack trace ke pengguna.'
      ]
    },
    {
      type: 'example',
      title: 'Logging server dan pelaporan error ke Sentry',
      lang: 'typescript',
      output: false,
      code: `// lib/log.ts — logging terstruktur untuk server
type Level = 'info' | 'warn' | 'error';

export function log(level: Level, msg: string, ctx: Record<string, unknown> = {}) {
  const entry = { level, msg, ts: new Date().toISOString(), ...ctx };
  // di produksi, baris JSON ini dibaca layanan log / container
  if (level === 'error') console.error(JSON.stringify(entry));
  else console.log(JSON.stringify(entry));
}

// pemakaian di Server Action
try {
  await db.employee.create({ data });
  log('info', 'employee.created', { id: data.id, by: session.user.id });
} catch (err) {
  log('error', 'employee.create.failed', {
    departmentId: data.departmentId,
    cause: err instanceof Error ? err.message : 'unknown'
  });
  return { ok: false, message: 'Gagal menyimpan data' };
}

// instrumentation.ts — init error tracking sejak runtime start
import * as Sentry from '@sentry/nextjs';

export function register() {
  if (process.env.NODE_ENV === 'production') {
    Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 0.2 });
  }
}`,
      explain: [
        'Log berformat JSON dengan tingkat level dan konteks (id, user, departemen) membuat pencarian &quot;kenapa create gagal&quot; jadi filter sederhana, bukan membaca seluruh tumpukan teks bebas.',
        'Error ditangkap, dicatat dengan konteks, lalu pengguna menerima pesan yang aman — detail teknis tetap ada di log, bukan di layar.',
        '<code>register</code> dari <code>instrumentation.ts</code> dijalankan sekali saat server start; inilah tempat memasang Sentry agar menangkap error di server maupun di browser.',
        '<code>tracesSampleRate</code> dibatasi (misalnya 0,2) supaya biaya dan volume data terkendali — ambil sampel, jangan rekam setiap request di aplikasi ramai.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: menjalankan test suite unit, integration, dan E2E',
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
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .left { flex: 1.5; }
  .right { flex: 1; }
  .ctl { display: flex; gap: 6px; margin-bottom: 8px; flex-wrap: wrap; }
  .toggle { display: flex; align-items: center; gap: 6px; border: 1px solid #cbd5e1; background: #fff;
            border-radius: 6px; padding: 6px 8px; font-size: 11.5px; cursor: pointer; color: #334155; }
  .toggle.on { background: #eff6ff; border-color: #2563eb; color: #1d4ed8; font-weight: 700; }
  .run { padding: 8px 14px; border: 0; border-radius: 6px; background: #2563eb; color: #fff;
         font-weight: 700; cursor: pointer; }
  .run:disabled { opacity: .55; cursor: not-allowed; }
  .suite { border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 8px; overflow: hidden; }
  .suite h5 { margin: 0; padding: 7px 9px; background: #f1f5f9; font-size: 12px;
              display: flex; justify-content: space-between; }
  .suite h5 span { color: #64748b; font-weight: 400; }
  .test { display: flex; align-items: center; gap: 8px; padding: 6px 9px; font-size: 12.5px;
          border-top: 1px solid #f1f5f9; }
  .test .st { width: 14px; height: 14px; border-radius: 50%; background: #e2e8f0; flex: none; }
  .test.running .st { background: #2563eb; animation: bl 0.5s infinite alternate; }
  .test.pass .st { background: #22c55e; }
  .test.fail .st { background: #ef4444; }
  .test .nm { flex: 1; }
  .test .du { font-family: monospace; font-size: 11px; color: #64748b; }
  @keyframes bl { to { opacity: .3; } }
  .sum { display: flex; gap: 8px; margin-bottom: 8px; }
  .kpi { flex: 1; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px; text-align: center; background: #f8fafc; }
  .kpi b { display: block; font-size: 17px; }
  .kpi span { font-size: 10.5px; color: #64748b; text-transform: uppercase; letter-spacing: .03em; }
  .kpi.good b { color: #15803d; }
  .kpi.bad b { color: #b91c1c; }
  .cov { height: 10px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; margin-bottom: 8px; }
  .cov i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #2563eb, #22c55e);
           transition: width .3s; }
  .log { background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px; min-height: 160px;
         font-family: monospace; font-size: 11.5px; overflow: auto; max-height: 230px; }
  .log div { padding: 1px 0; }
  .log b { color: #4ade80; }
  .log s { color: #f87171; text-decoration: none; }
  .log i { color: #facc15; font-style: normal; }
</style>
</head>
<body>
<h3>Simulasi: test suite — unit, integration, E2E</h3>
<div class="wrap">
  <div class="card left">
    <div class="ctl">
      <button class="toggle on" id="tgMock">✓ Mock database aktif</button>
      <button class="toggle on" id="tgServer">✓ Server dev untuk E2E aktif</button>
      <button class="run" id="btnAll">▶ Jalankan semua suite</button>
    </div>
    <div class="suite" id="suite-unit">
      <h5>Unit · Vitest <span>3 test</span></h5>
      <div class="test" data-suite="unit"><span class="st"></span><span class="nm">formatTanggal memakai locale id-ID</span><span class="du">–</span></div>
      <div class="test" data-suite="unit"><span class="st"></span><span class="nm">StatusBadge menampilkan label benar</span><span class="du">–</span></div>
      <div class="test" data-suite="unit"><span class="st"></span><span class="nm">reducer tambahKaryawan menambah baris</span><span class="du">–</span></div>
    </div>
    <div class="suite" id="suite-integration">
      <h5>Integration · Route Handler + DB <span>3 test</span></h5>
      <div class="test" data-suite="integration"><span class="st"></span><span class="nm">GET /api/employees mengembalikan 200</span><span class="du">–</span></div>
      <div class="test" data-suite="integration"><span class="st"></span><span class="nm">POST menolak input kosong (400)</span><span class="du">–</span></div>
      <div class="test" data-suite="integration"><span class="st"></span><span class="nm">Server Action setEmployeeStatus commit</span><span class="du">–</span></div>
    </div>
    <div class="suite" id="suite-e2e">
      <h5>E2E · Playwright <span>3 test</span></h5>
      <div class="test" data-suite="e2e"><span class="st"></span><span class="nm">login → dashboard</span><span class="du">–</span></div>
      <div class="test" data-suite="e2e"><span class="st"></span><span class="nm">tambah karyawan → muncul di daftar</span><span class="du">–</span></div>
      <div class="test" data-suite="e2e"><span class="st"></span><span class="nm">export laporan CSV</span><span class="du">–</span></div>
    </div>
  </div>
  <div class="card right">
    <h4>Ringkasan</h4>
    <div class="sum">
      <div class="kpi" id="kPass"><b>0</b><span>lulus</span></div>
      <div class="kpi" id="kFail"><b>0</b><span>gagal</span></div>
      <div class="kpi" id="kTime"><b>0.0s</b><span>durasi</span></div>
    </div>
    <div class="cov"><i id="covBar"></i></div>
    <div style="font-size:11.5px;color:#475569;margin-bottom:8px">Coverage: <b id="covTxt">0%</b></div>
    <div class="log" id="log">Siap. Centang kondisi lalu jalankan suite.</div>
  </div>
</div>
<script>
  var mockOn = true;
  var serverOn = true;
  var running = false;
  var log = document.getElementById('log');

  function line(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }

  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function resetRows() {
    document.querySelectorAll('.test').forEach(function (t) {
      t.className = 'test';
      t.querySelector('.du').textContent = '–';
    });
    document.getElementById('kPass').querySelector('b').textContent = '0';
    document.getElementById('kFail').querySelector('b').textContent = '0';
    document.getElementById('kTime').querySelector('b').textContent = '0.0s';
    document.getElementById('covBar').style.width = '0';
    document.getElementById('covTxt').textContent = '0%';
  }

  function willFail(suite) {
    if (suite === 'integration' && !mockOn) return 'PrismaClient: database server tidak terjangkau';
    if (suite === 'e2e' && !serverOn) return 'webServer failed to start on port 3000';
    return null;
  }

  var DUR = { unit: 40, integration: 90, e2e: 220 };

  async function runSuite(name) {
    var rows = Array.prototype.slice.call(document.querySelectorAll('.test[data-suite="' + name + '"]'));
    var err = willFail(name);
    var pass = 0, fail = 0;

    line('<i>— suite ' + name + ' —</i>');

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      row.className = 'test running';
      await delay(DUR[name]);

      if (err && i > 0) {
        row.className = 'test fail';
        row.querySelector('.du').textContent = 'error';
        fail++;
        line('<s>  ✗ ' + row.querySelector('.nm').textContent + '</s> — ' + err);
        // integration/E2E gagal di test kedua: test berikutnya tidak jalan
        for (var j = i + 1; j < rows.length; j++) {
          rows[j].className = 'test fail';
          rows[j].querySelector('.du').textContent = 'skipped';
        }
        break;
      }

      row.className = 'test pass';
      row.querySelector('.du').textContent = (DUR[name] + i * 7) + 'ms';
      pass++;
      line('<b>  ✓ ' + row.querySelector('.nm').textContent + '</b>');
    }

    if (err) fail = Math.max(fail, 1);
    return { pass: pass, fail: fail, suite: name };
  }

  async function runAll() {
    if (running) return;
    running = true;
    var btn = document.getElementById('btnAll');
    btn.disabled = true;
    log.innerHTML = '';
    resetRows();
    var t0 = Date.now();
    var totalPass = 0, totalFail = 0;
    var suites = ['unit', 'integration', 'e2e'];

    for (var i = 0; i < suites.length; i++) {
      var r = await runSuite(suites[i]);
      totalPass += r.pass;
      totalFail += r.fail;
      document.getElementById('kPass').querySelector('b').textContent = totalPass;
      document.getElementById('kFail').querySelector('b').textContent = totalFail;
      var secs = ((Date.now() - t0) / 1000).toFixed(1);
      document.getElementById('kTime').querySelector('b').textContent = secs + 's';
      var cov = Math.round((totalPass / 9) * 100);
      document.getElementById('covBar').style.width = cov + '%';
      document.getElementById('covTxt').textContent = cov + '%';
    }

    if (totalFail > 0) {
      line('<s>EXIT 1 — pipeline dihentikan, deploy tidak berjalan</s>');
    } else {
      line('<b>EXIT 0 — semua hijau, coverage 100%, siap deploy</b>');
    }

    var kp = document.getElementById('kPass');
    var kf = document.getElementById('kFail');
    kp.className = 'kpi good';
    kf.className = totalFail > 0 ? 'kpi bad' : 'kpi';

    btn.disabled = false;
    running = false;
  }

  document.getElementById('btnAll').onclick = runAll;

  document.getElementById('tgMock').onclick = function () {
    mockOn = !mockOn;
    this.className = 'toggle' + (mockOn ? ' on' : '');
    this.textContent = mockOn ? '✓ Mock database aktif' : '✕ Mock database mati';
    line('<i>mock database ' + (mockOn ? 'aktif' : 'MATI — integration butuh DB asli') + '</i>');
  };

  document.getElementById('tgServer').onclick = function () {
    serverOn = !serverOn;
    this.className = 'toggle' + (serverOn ? ' on' : '');
    this.textContent = serverOn ? '✓ Server dev untuk E2E aktif' : '✕ Server dev untuk E2E mati';
    line('<i>webServer Playwright ' + (serverOn ? 'aktif' : 'MATI — E2E tidak bisa start') + '</i>');
  };
</script>
</body>
</html>`,
      hint: 'Jalankan semua suite dalam kondisi hijau, lalu matikan mock database dan webServer untuk melihat test integration serta E2E gagal dan pipeline berhenti.'
    },
    {
      type: 'tip',
      title: 'Menjaga piramida tetap sehat',
      text: `<p>Mulai dari test yang paling murah dulu: setiap fungsi utilitas dan setiap validasi Zod wajib punya unit test sebelum kamu menyentuh E2E. Untuk E2E, tulis <b>hanya alur yang kehilangannya mahal</b> (login, pembayaran, CRUD inti) — lima test E2E yang stabil lebih berharga daripada 50 yang sering flaky. Mock di <b>batas</b> (database, API eksternal), bukan di dalam komponen. Terakhir, jalankan suite yang sama di lokal dan CI, dan jadikan test yang gagal sebagai bahan pertanyaan: apakah kodenya rusak, atau testnya yang terlalu ketat?</p>`
    },
    {
      type: 'warn',
      title: 'Kesalahan umum testing, error handling &amp; monitoring',
      text: `<ul><li><b>Test terhadap implementasi.</b> Meng-assert struktur DOM internal membuat refactor terasa menakutkan; uji perilaku yang dilihat pengguna.</li><li><b>E2E sebagai satu-satunya pengaman.</b> E2E lambat dan rapuh; tanpa unit test, kamu baru tahu ada masalah setelah pipeline 10 menit berjalan.</li><li><b>Lupa <code>global-error.tsx</code>.</b> Error di root layout tidak ditangani <code>error.tsx</code> mana pun — tanpa file ini pengguna bisa melihat layar kosong.</li><li><b>Menampilkan stack trace ke pengguna.</b> Detail teknis cukup untuk log dan error tracking; layar hanya membutuhkan pesan dan tombol coba lagi.</li><li><b>Tanpa timeout dan retry.</b> Satu API pihak ketiga yang menggantung bisa menahan Server Action selamanya; beri batas waktu dan satu kali percobaan ulang dengan backoff.</li><li><b>Log berisi rahasia.</b> Jangan pernah mencetak token, password, atau string koneksi database — separuh insiden keamanan lahir dari log yang bocor.</li></ul>`
    },
    {
      type: 'vocab',
      items: [
        ['Unit test', 'Test terhadap satu fungsi atau logika terkecil tanpa UI, database, atau jaringan; cepat dan berjumlah banyak.'],
        ['Component test', 'Test React Testing Library yang merender komponen lalu berinteraksi seperti pengguna untuk memverifikasi perilaku.'],
        ['Integration test', 'Test beberapa bagian bersama — misalnya Route Handler dengan validasi dan database yang dimock.'],
        ['E2E (end-to-end)', 'Test alur lengkap di browser sungguhan dari input pengguna sampai hasil akhir, misalnya dengan Playwright.'],
        ['Mocking', 'Mengganti bagian eksternal (database, API) dengan tiruan yang terkontrol agar test cepat dan deterministik.'],
        ['Error boundary', 'Komponen React yang menangkap error render anaknya dan menampilkan UI cadangan; di App Router diwakili error.tsx.'],
        ['global-error.tsx', 'Error boundary level root yang menggantikan root layout saat render paling atas gagal; wajib merender html sendiri.'],
        ['Error tracking', 'Layanan seperti Sentry atau OpenTelemetry yang mengumpulkan, mengelompokkan, dan meng-alert atas error produksi.'],
        ['Resilience', 'Kemampuan sistem tetap berguna saat gagal lewat retry, timeout, fallback UI, dan kegagalan yang terkendali.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Pasang Vitest dan React Testing Library, tulis tiga unit test untuk fungsi utilitas proyekmu, lalu jalankan dan pastikan semuanya lulus.</li><li>Tulis satu test E2E Playwright untuk alur login dengan <code>webServer</code> bawaan config; matikan sementara halaman login dan amati pesan kegagalannya.</li><li>Buat test Route Handler dengan <code>vi.mock</code> pada <code>@/lib/db</code>: buktikan respons 200 untuk data valid dan 400 untuk data rusak.</li><li>Tambahkan <code>error.tsx</code> pada satu segment dan <code>global-error.tsx</code> di root, picu error sungguhan, lalu <b>Checkpoint:</b> kamu bisa memilih jenis test yang tepat untuk tiap kasus, menjelaskan lapisan penanganan error, serta memasang logging dan error tracking sehingga produksi tidak pernah gagal tanpa jejak.</li></ol>'
    }
  ],
  recap: [
    'Piramida pengujian: <b>unit &amp; component test banyak dan cepat</b> (Vitest + React Testing Library), integration sedikit dengan mock, E2E paling sedikit tapi paling dekat ke pengguna (Playwright).',
    'Route Handler dan Server Action diuji lewat <b>kontrak</b>: status code dan bentuk response, dengan <code>vi.mock</code> menggantikan database agar deterministik.',
    '<b>error.tsx</b> menangkap per segment, <b>global-error.tsx</b> menyelamatkan root layout, dan logging + error tracking memastikan setiap kegagalan punya jejak.',
    'Ketahanan datang dari <b>retry, timeout, fallback UI, dan graceful failure</b>: aplikasi produksi dinilai dari cara ia pulih, bukan dari ketiadaan masalah.'
  ]
});
