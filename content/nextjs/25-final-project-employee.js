/* ============================================================
   Pelajaran Next.js — 25: Proyek Akhir Employee Management System
   (Roadmap Tahap 9 — bab Proyek Akhir)
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'final-project-employee',
  title: 'Proyek Akhir: Employee Management System',
  chapter: 'Proyek Akhir',
  duration: '20 menit',
  intro: [
    'Bayangkan 24 pelajaran ini seperti latihan di sirkuit tertutup: aman, berulang, dan selalu ada instruktur yang menuntun. <b>Proyek akhir adalah ujian SIM</b> — kamu harus membawa satu aplikasi sungguhan melewati lalu lintas nyata: lampu merah (autentikasi), tanjakan (query data), dan tempat parkir (deployment), tanpa lagi ada yang menunjukkan jalan dari kursi sebelah.',
    'Ada empat pilihan proyek, dan rekomendasimu jelas: <b>Employee Management System</b>. Aplikasi ini menutup hampir seluruh materi bab tanpa pihak ketiga yang ribet — autentikasi, relasi satu-banyak antar departemen dan karyawan, RBAC ADMIN/MANAGER/USER, CRUD penuh, pelaporan, sampai deployment. Semua bisa diselesaikan dengan database dan Next.js saja.',
    'Di pelajaran ini kamu mendapat peta modul, daftar technical requirements, struktur folder <code>src/</code>, urutan milestone, jadwal 16 minggu, dan checklist kompetensi — supaya proyekmu punya definisi <b>&quot;selesai&quot;</b> sebelum baris kode pertama ditulis.'
  ],
  objectives: [
    'Memilih satu dari empat pilihan final project lalu mempersempitnya menjadi Employee Management System dengan lingkup yang jelas',
    'Memetakan enam modul EMS (Authentication, Dashboard, Employees, Departments, User Management, Reports) ke route, data, dan teknik Next.js yang diuji',
    'Menyusun struktur project src/ serta technical requirements, lalu mengaturnya menjadi urutan milestone dan jadwal 16 minggu yang realistis',
    'Menilai diri lewat checklist kompetensi dan kriteria mahir sebelum menyebut proyek selesai'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Empat pilihan, satu rekomendasi</h3><p>Final project bukan tempat mencoba semua fitur sekaligus — ia tempat membuktikan bahwa kamu bisa menyelesaikan satu aplikasi utuh dari halaman kosong sampai deploy. Pilih satu dan bertahanlah di pilihan itu:</p><table><thead><tr><th>Pilihan</th><th>Inti fitur</th><th>Tantangan utama</th></tr></thead><tbody><tr><td><b>SaaS Management System</b></td><td>User, role, subscription, analytics</td><td>Model langganan dan billing yang rumit</td></tr><tr><td><b>E-Commerce</b></td><td>Katalog, cart, checkout, order</td><td>Integrasi pembayaran pihak ketiga</td></tr><tr><td><b>Project Management System</b></td><td>Project, task, kanban, komentar</td><td>Pembaruan real-time banyak pemakai</td></tr><tr><td><b>Employee Management System</b></td><td>Karyawan, departemen, absensi, role, laporan</td><td>Relasi data dan otorisasi yang tegas</td></tr></tbody></table><p><b>EMS direkomendasikan</b> karena ia menguji aplikasi bisnis dalam skenario yang paling lazim: data berelasi, pengguna dengan peran berbeda, dan laporan yang harus akurat — tanpa kamu harus menunggu integrasi payment gateway atau menghitung stok. Setiap baris materi di bab ini punya tempatnya di EMS.</p>'
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 380" width="760" role="img" aria-label="Peta modul Employee Management System: kotak pusat Employee Management System diapit enam modul yaitu Authentication, Employees, Departments, Dashboard, User Management, dan Reports, semua terhubung ke kotak pusat">
        <text x="30" y="30" class="u-title" text-anchor="start">Peta modul Employee Management System</text>
        <rect x="30" y="56" width="200" height="60" rx="8" class="u-box"/>
        <text x="130" y="80" class="u-title" text-anchor="middle">Authentication</text>
        <text x="130" y="102" class="u-lbl" text-anchor="middle">login · session · proteksi route</text>
        <rect x="30" y="160" width="200" height="60" rx="8" class="u-box"/>
        <text x="130" y="184" class="u-title" text-anchor="middle">Employees</text>
        <text x="130" y="206" class="u-lbl" text-anchor="middle">CRUD · pencarian · pagination</text>
        <rect x="30" y="264" width="200" height="60" rx="8" class="u-box"/>
        <text x="130" y="288" class="u-title" text-anchor="middle">Departments</text>
        <text x="130" y="310" class="u-lbl" text-anchor="middle">struktur organisasi</text>
        <rect x="530" y="56" width="200" height="60" rx="8" class="u-box"/>
        <text x="630" y="80" class="u-title" text-anchor="middle">Dashboard</text>
        <text x="630" y="102" class="u-lbl" text-anchor="middle">statistik · grafik · aktivitas</text>
        <rect x="530" y="160" width="200" height="60" rx="8" class="u-box"/>
        <text x="630" y="184" class="u-title" text-anchor="middle">User Management</text>
        <text x="630" y="206" class="u-lbl" text-anchor="middle">user · role · audit</text>
        <rect x="530" y="264" width="200" height="60" rx="8" class="u-box"/>
        <text x="630" y="288" class="u-title" text-anchor="middle">Reports</text>
        <text x="630" y="310" class="u-lbl" text-anchor="middle">laporan · export CSV</text>
        <rect x="275" y="152" width="210" height="100" rx="10" class="u-hl"/>
        <text x="380" y="192" class="u-title" text-anchor="middle">Employee</text>
        <text x="380" y="216" class="u-title" text-anchor="middle">Management System</text>
        <text x="380" y="242" class="u-lbl" text-anchor="middle">Next.js · TypeScript · PostgreSQL</text>
        <line x1="234" y1="86" x2="271" y2="156" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="234" y1="190" x2="269" y2="204" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="234" y1="294" x2="271" y2="250" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="526" y1="86" x2="489" y2="156" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="526" y1="190" x2="491" y2="204" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="526" y1="294" x2="489" y2="250" class="u-line" marker-end="url(#u-arrow)"/>
        <text x="380" y="358" class="u-lbl" text-anchor="middle">urutan pengerjaan: Authentication → Employees &amp; Departments → User Management → Dashboard &amp; Reports</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 25.1</b> — Enam modul yang saling bertumpu: autentikasi dan data karyawan menjadi fondasi, user management serta laporan menutupnya.</figcaption></figure>`
    },
    {
      type: 'text',
      html: '<h3>Technical requirements: daftar belanja yang sudah dipetakan</h3><p>Setiap baris di bawah ini sudah kamu pelajari di pelajaran sebelumnya; proyek akhir adalah tempat kamu merangkainya menjadi satu aplikasi yang saling terhubung.</p><table><thead><tr><th>Kebutuhan</th><th>Teknologi / konsep</th></tr></thead><tbody><tr><td>Frontend</td><td>Next.js App Router</td></tr><tr><td>UI</td><td>Tailwind CSS</td></tr><tr><td>Bahasa</td><td>TypeScript</td></tr><tr><td>Database</td><td>PostgreSQL / MariaDB</td></tr><tr><td>ORM</td><td>Prisma / Drizzle</td></tr><tr><td>Autentikasi</td><td>Auth.js / Better Auth</td></tr><tr><td>API</td><td>Route Handlers</td></tr><tr><td>Mutasi</td><td>Server Actions</td></tr><tr><td>Validasi</td><td>Zod</td></tr><tr><td>Rendering</td><td>Server Components</td></tr><tr><td>UI interaktif</td><td>Client Components (sesedikit mungkin)</td></tr><tr><td>SEO</td><td>Metadata API</td></tr><tr><td>Cache</td><td>Caching &amp; revalidation Next.js</td></tr><tr><td>Testing</td><td>Vitest + Playwright</td></tr><tr><td>Deployment</td><td>Docker + VPS</td></tr><tr><td>Reverse proxy</td><td>Nginx</td></tr></tbody></table><p>Daftar ini adalah <b>peta cakupan</b>, bukan target memasang semuanya dalam seminggu. Bila kamu memilih Drizzle alih-alih Prisma, atau Better Auth alih-alih Auth.js, itu sah selama kamu bisa menjelaskan alasannya di README — keputusan yang bisa dipertanggungjawabkan lebih berharga daripada ikut-ikutan.</p>'
    },
    {
      type: 'example',
      title: 'Struktur project src/: app untuk routing, features untuk fitur',
      lang: 'text',
      output: false,
      code: `karyawan-app/
├── prisma/
│   ├── schema.prisma        # model & relasi data
│   └── seed.ts              # admin, departemen, karyawan contoh
├── public/                  # aset statis
├── src/
│   ├── app/
│   │   ├── (auth)/          # route group tanpa layout dashboard
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/     # route group ber-layout sidebar
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── employees/page.tsx
│   │   │   ├── employees/[id]/page.tsx
│   │   │   ├── departments/page.tsx
│   │   │   ├── users/page.tsx
│   │   │   └── reports/page.tsx
│   │   ├── api/health/route.ts
│   │   ├── error.tsx
│   │   ├── layout.tsx       # root layout (wajib)
│   │   └── page.tsx         # redirect ke /dashboard
│   ├── components/
│   │   ├── ui/              # tombol, tabel, dialog generik
│   │   └── layout/          # sidebar, header, breadcrumb
│   ├── features/
│   │   ├── employees/
│   │   │   ├── actions.ts   # Server Actions CRUD
│   │   │   ├── schemas.ts   # skema Zod
│   │   │   ├── services.ts  # akses data (query Prisma)
│   │   │   └── components/  # EmployeeTable, EmployeeForm
│   │   ├── departments/
│   │   ├── reports/
│   │   └── auth/
│   ├── lib/
│   │   ├── database.ts      # singleton PrismaClient
│   │   ├── auth.ts          # konfigurasi Auth.js
│   │   └── utils.ts
│   ├── hooks/
│   └── types/
├── e2e/                     # test Playwright
├── next.config.ts
├── docker-compose.yml
└── package.json`,
      explain: [
        '<code>app/</code> hanya berisi routing: page, layout, loading, error, dan route handler. Begitu kamu melihat file di dalamnya, kamu langsung tahu URL mana yang terpengaruh.',
        '<code>features/</code> mengelompokkan satu fitur secara utuh — actions, schemas, services, dan components karyawan hidup berdampingan sehingga mengubah satu fitur tidak memaksa kamu membuka enam folder.',
        '<code>lib/</code> berisi hal yang benar-benar lintas fitur seperti koneksi database dan konfigurasi auth; melempar semua ke sini adalah cara cepat menciptakan folder sampah.',
        'Route groups <code>(auth)</code> dan <code>(dashboard)</code> memisahkan layout login dari layout sidebar tanpa menambah segmen URL — keduanya tetap berada di akar aplikasi.'
      ]
    },
    {
      type: 'example',
      title: 'schema.prisma: relasi Department → Employee → User',
      lang: 'text',
      output: false,
      code: `// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  MANAGER
  USER
}

model Department {
  id        String     @id @default(cuid())
  name      String     @unique
  employees Employee[]
}

model Employee {
  id           String       @id @default(cuid())
  name         String
  email        String       @unique
  salary       Int
  joinedAt     DateTime     @default(now())
  department   Department   @relation(fields: [departmentId], references: [id])
  departmentId String
  user         User?
  attendance   Attendance[]
}

model User {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  role         Role      @default(USER)
  employee     Employee? @relation(fields: [employeeId], references: [id])
  employeeId   String?   @unique
}

model Attendance {
  id         String   @id @default(cuid())
  date       DateTime @db.Date
  status     String
  employee   Employee @relation(fields: [employeeId], references: [id])
  employeeId String

  @@unique([employeeId, date])
}`,
      explain: [
        'Relasi dibaca dari sisi &quot;banyak&quot;: satu <code>Department</code> memiliki banyak <code>Employee</code>, dan sisi wajib/opsional ditentukan oleh <code>?</code> — karyawan bisa belum punya akun login, tetapi tidak sebaliknya.',
        '<code>@unique([employeeId, date])</code> memaksa satu karyawan hanya punya satu absensi per tanggal; pelanggarannya ditolak database, jadi kamu tidak perlu menulis pengecekan manual di Server Action.',
        '<code>env("DATABASE_URL")</code> menghubungkan schema ke environment variable — kredensial tidak pernah tertulis di berkas schema maupun di riwayat Git.',
        'Constraint dan index diletakkan di database karena di situlah kecepatan dan kebenaran terakhir dijaga; validasi Zod di lapisan aplikasi hanya lapisan kedua yang memberi pesan ramah kepada pengguna.'
      ]
    },
    {
      type: 'example',
      title: 'Halaman Employees: Server Component dengan searchParams Promise',
      lang: 'tsx',
      output: false,
      code: `// src/app/(dashboard)/employees/page.tsx
import type { Metadata } from 'next';
import { AddEmployeeButton } from '@/features/employees/components/add-employee-button';
import { EmployeeTable } from '@/features/employees/components/employee-table';
import { listEmployees } from '@/features/employees/services';

export const metadata: Metadata = {
  title: 'Karyawan',
  description: 'Daftar karyawan beserta departemen dan statusnya'
};

type Props = {
  searchParams: Promise<{ q?: string; dept?: string }>;
};

export default async function EmployeesPage({ searchParams }: Props) {
  const { q = '', dept = '' } = await searchParams;
  const employees = await listEmployees({ search: q, departmentId: dept });

  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Karyawan</h1>
        <AddEmployeeButton />
      </div>
      <EmployeeTable rows={employees} />
    </main>
  );
}`,
      explain: [
        'Di Next.js 15/16 <code>searchParams</code> adalah <b>Promise</b> yang harus di-<code>await</code>; menuliskannya sebagai objek biasa adalah penyebab error paling umum saat naik versi.',
        'Halaman ini tetap Server Component: pencarian data terjadi di server, sehingga tabel tidak pernah menampilkan kerangka kosong sebelum data datang.',
        '<code>AddEmployeeButton</code> adalah Client Component karena membuka dialog dan menangani state — inilah composition yang benar: server menyusun, client menghidupkan.',
        'Filter berasal dari URL, bukan dari state lokal, sehingga hasil pencarian bisa dibagikan lewat tautan dan tetap sama setelah reload.'
      ]
    },
    {
      type: 'example',
      title: 'Server Action createEmployee: otorisasi, Zod, lalu revalidate',
      lang: 'typescript',
      output: false,
      code: `// src/features/employees/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/lib/database';
import { requireRole } from '@/features/auth/services';

const employeeSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Format email tidak valid'),
  departmentId: z.string().min(1, 'Departemen wajib dipilih'),
  salary: z.coerce.number().int('Gaji harus bilangan bulat').nonnegative('Gaji tidak boleh negatif')
});

type CreateState = { error?: string } | null;

export async function createEmployee(
  prev: CreateState,
  formData: FormData
): Promise<CreateState> {
  // otorisasi di server — menyembunyikan tombol di client bukan pertahanan
  await requireRole('ADMIN', 'MANAGER');

  const parsed = employeeSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    departmentId: formData.get('departmentId'),
    salary: formData.get('salary')
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  await db.employee.create({ data: parsed.data });

  revalidatePath('/employees');
  redirect('/employees');
}`,
      explain: [
        '<code>requireRole</code> berjalan di server sebelum satu baris data pun disentuh — inilah pertahanan yang sesungguhnya; menyembunyikan tombol di client hanyalah kenyamanan antarmuka.',
        'Zod memberi pesan dalam bahasa manusia (&quot;Departemen wajib dipilih&quot;) yang langsung bisa ditampilkan di bawah form, sementara error tetap terstruktur untuk dicatat.',
        '<code>revalidatePath</code> menyegarkan Full Route Cache agar daftar karyawan memperbarui dirinya, dan <code>redirect</code> mengirim pengguna ke halaman tujuan — kombinasi ini mencegah form submit ganda saat tombol kirim ditekan dua kali.',
        'State dikembalikan alih-alih melempar error: dengan <code>useActionState</code> di Client Component, pesan gagal tampil tanpa memicu error boundary dan tanpa kehilangan isian form.'
      ]
    },
    {
      type: 'live',
      title: 'Simulasi: peta modul EMS yang bisa diklik',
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
  .left { flex: 1.2; }
  .right { flex: 1; }
  .bar { height: 10px; background: #e2e8f0; border-radius: 9999px; overflow: hidden; margin-bottom: 6px; }
  .bar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #2563eb, #22c55e); transition: width .3s; }
  .bar-txt { font-size: 11.5px; color: #475569; margin-bottom: 10px; }
  .bar-txt b { color: #0f172a; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .mod { border: 1px solid #cbd5e1; background: #fff; border-radius: 8px; padding: 9px 10px;
         text-align: left; cursor: pointer; font-size: 12.5px; color: #0f172a; }
  .mod:hover { border-color: #2563eb; }
  .mod.on { border-color: #2563eb; background: #eff6ff; box-shadow: inset 0 0 0 1px #2563eb; }
  .mod small { display: block; color: #64748b; font-size: 10.5px; margin-top: 2px; }
  .mod.done small { color: #15803d; font-weight: 700; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px;
           font-weight: 700; background: #2563eb; color: #fff; }
  .routes { font-family: monospace; font-size: 11.5px; background: #0f172a; color: #94a3b8;
            border-radius: 6px; padding: 7px 8px; margin: 8px 0; }
  .detail h5 { margin: 8px 0 4px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
  .detail ul { margin: 0; padding-left: 18px; font-size: 12.5px; line-height: 1.6; }
  .detail p { margin: 6px 0 0; font-size: 12.5px; line-height: 1.6; }
  .act { display: flex; gap: 6px; margin-top: 10px; }
  .btn { padding: 8px 12px; border: 0; border-radius: 6px; background: #2563eb; color: #fff;
         font-weight: 700; cursor: pointer; font-size: 12px; }
  .btn.ghost { background: #fff; border: 1px solid #cbd5e1; color: #334155; }
  .foot { margin-top: 10px; font-size: 11.5px; background: #0f172a; color: #94a3b8;
          padding: 8px 10px; border-radius: 6px; }
  .foot b { color: #38bdf8; }
</style>
</head>
<body>
<h3>Peta modul Employee Management System — klik modulnya</h3>
<div class="wrap">
  <div class="card left">
    <div class="bar"><i id="bar"></i></div>
    <div class="bar-txt">Modul selesai: <b id="cnt">0</b> dari 6 &nbsp;·&nbsp; milestone aktif: <b id="ms">Minggu 8</b></div>
    <div class="grid" id="grid"></div>
    <div class="foot" id="foot">Mulai dari <b>Authentication</b> — tanpa login dan role, modul lain tidak punya pengguna.</div>
  </div>
  <div class="card right detail" id="detail"></div>
</div>
<script>
  var MODULES = [
    { key: 'auth', name: 'Authentication', week: 'Minggu 8', routes: '/login · /register · middleware',
      tech: 'Auth.js, cookie HttpOnly, bcrypt, middleware/proxy',
      features: ['Login, logout, dan register', 'Sesi berbasis cookie HttpOnly', 'Proteksi seluruh route dashboard'] },
    { key: 'dashboard', name: 'Dashboard', week: 'Minggu 10', routes: '/dashboard',
      tech: 'Server Component, Promise.all, Suspense streaming',
      features: ['Statistik karyawan &amp; jumlah per departemen', 'Grafik headcount sederhana', 'Aktivitas terakhir'] },
    { key: 'employees', name: 'Employees', week: 'Minggu 6–7', routes: '/employees · /employees/[id]',
      tech: 'Server Actions, Zod, revalidatePath, next/image',
      features: ['Daftar dengan pencarian &amp; pagination', 'CRUD detail karyawan', 'Upload foto &amp; absensi'] },
    { key: 'departments', name: 'Departments', week: 'Minggu 6', routes: '/departments',
      tech: 'Nested layout, transaction Prisma',
      features: ['Daftar &amp; pengelolaan departemen', 'Pindah karyawan antar departemen', 'Hapus dengan proteksi relasi'] },
    { key: 'users', name: 'User Management', week: 'Minggu 8', routes: '/users · /users/[id]',
      tech: 'RBAC, otorisasi server-side, audit log',
      features: ['Daftar user &amp; peran', 'Ubah role ADMIN/MANAGER/USER', 'Riwayat perubahan peran'] },
    { key: 'reports', name: 'Reports', week: 'Minggu 9', routes: '/reports',
      tech: 'Route Handlers, caching, streaming export',
      features: ['Laporan headcount per departemen', 'Export CSV', 'Filter rentang tanggal'] }
  ];
  var done = {};
  var cur = 'auth';

  function renderGrid() {
    var g = document.getElementById('grid');
    g.innerHTML = '';
    for (var i = 0; i < MODULES.length; i++) {
      var m = MODULES[i];
      var b = document.createElement('button');
      b.className = 'mod' + (m.key === cur ? ' on' : '') + (done[m.key] ? ' done' : '');
      b.innerHTML = m.name + '<small>' + (done[m.key] ? '✓ selesai · ' : '') + m.week + '</small>';
      (function (key) { b.onclick = function () { cur = key; render(); }; })(m.key);
      g.appendChild(b);
    }
  }

  function renderDetail() {
    var m = null;
    for (var i = 0; i < MODULES.length; i++) if (MODULES[i].key === cur) m = MODULES[i];
    var d = document.getElementById('detail');
    var feats = '';
    for (var j = 0; j < m.features.length; j++) feats += '<li>' + m.features[j] + '</li>';
    d.innerHTML =
      '<span class="badge">' + m.week + '</span> <b style="font-size:15px">' + m.name + '</b>' +
      '<div class="routes">' + m.routes + '</div>' +
      '<h5>Fitur</h5><ul>' + feats + '</ul>' +
      '<h5>Teknik Next.js yang diuji</h5><p>' + m.tech + '</p>' +
      '<div class="act">' +
      '<button class="btn" id="btnDone">' + (done[m.key] ? '↺ Tandai belum selesai' : '✓ Tandai selesai') + '</button>' +
      '<button class="btn ghost" id="btnNextMod">Modul berikutnya →</button>' +
      '</div>';
    document.getElementById('btnDone').onclick = function () {
      done[m.key] = !done[m.key];
      render();
    };
    document.getElementById('btnNextMod').onclick = function () {
      var idx = 0;
      for (var i = 0; i < MODULES.length; i++) if (MODULES[i].key === cur) idx = i;
      cur = MODULES[(idx + 1) % MODULES.length].key;
      render();
    };
  }

  function renderProgress() {
    var n = 0;
    for (var k in done) if (done[k]) n++;
    document.getElementById('cnt').textContent = n;
    document.getElementById('bar').style.width = (n / MODULES.length * 100) + '%';
    var m = null;
    for (var i = 0; i < MODULES.length; i++) if (MODULES[i].key === cur) m = MODULES[i];
    document.getElementById('ms').textContent = m.week;
    var foot = document.getElementById('foot');
    if (n === MODULES.length) {
      foot.innerHTML = '<b>Enam modul selesai!</b> Tinggal checklist kompetensi, testing, dan deployment — proyekmu resmi tuntas.';
    } else if (done[cur]) {
      foot.innerHTML = '<b>' + m.name + ' ditandai selesai.</b> Lanjutkan ke modul berikutnya, satu vertical slice pada satu waktu.';
    } else {
      foot.innerHTML = 'Modul aktif: <b>' + m.name + '</b> — ' + m.week + '. Kerjakan dari database sampai UI sebelum pindah.';
    }
  }

  function render() { renderGrid(); renderDetail(); renderProgress(); }
  render();
</script>
</body>
</html>`,
      hint: 'Klik tiap modul untuk melihat route, fitur, dan teknik Next.js yang diuji; tekan Tandai selesai untuk mengisi progress bar, lalu gunakan Modul berikutnya untuk menelusuri urutan pengerjaan sampai keenamnya selesai.'
    },
    {
      type: 'text',
      html: '<h3>Milestone bertahap dan jadwal 16 minggu</h3><p>Jangan membangun semua modul sekaligus. <b>Urutan yang paling ramah bagi satu orang: fondasi dulu, baru memperluas</b> — tiap milestone harus menghasilkan sesuatu yang bisa dilihat dan dicoba, bukan sekadar kode tersimpan.</p><ol><li><b>Fondasi</b> — proyek, struktur <code>src/</code>, database, seed data, root layout.</li><li><b>Authentication</b> — login, logout, session, proteksi route, dan role dasar.</li><li><b>Employees &amp; Departments</b> — CRUD lengkap, pencarian, pagination, relasi.</li><li><b>User Management</b> — ubah role dan otorisasi di Server Action.</li><li><b>Dashboard &amp; Reports</b> — agregasi data, grafik sederhana, export CSV.</li><li><b>Kualitas</b> — unit test &amp; E2E, Core Web Vitals, error handling.</li><li><b>Deployment</b> — Docker, VPS, Nginx HTTPS, CI/CD, rollback.</li></ol><table><thead><tr><th>Minggu</th><th>Materi</th><th>Target</th></tr></thead><tbody><tr><td>1</td><td>Fundamental + Setup</td><td>Project pertama</td></tr><tr><td>2</td><td>Routing</td><td>Dashboard</td></tr><tr><td>3</td><td>Server &amp; Client Components</td><td>Memahami arsitektur</td></tr><tr><td>4</td><td>Rendering</td><td>Blog</td></tr><tr><td>5</td><td>Data Fetching &amp; Caching</td><td>Product catalog</td></tr><tr><td>6</td><td>Server Actions &amp; Route Handlers</td><td>CRUD API</td></tr><tr><td>7</td><td>Database &amp; ORM</td><td>Database integration</td></tr><tr><td>8</td><td>Authentication &amp; Security</td><td>Login dan RBAC</td></tr><tr><td>9</td><td>Advanced Next.js</td><td>Optimasi &amp; advanced routing</td></tr><tr><td>10</td><td>SEO &amp; Performance</td><td>Aplikasi dioptimasi</td></tr><tr><td>11</td><td>Testing &amp; Deployment</td><td>Production deployment</td></tr><tr><td>12–16</td><td>Final Project</td><td>Aplikasi fullstack siap deploy</td></tr></tbody></table><p>Jadwal mengasumsikan 1–2 jam per hari. Bila kamu sudah bisa routing, geser saja minggu pertamanya — yang tidak boleh dilewat adalah lima minggu terakhir, karena di situlah materi minggu 1–11 diuji bersama dalam satu aplikasi.</p>'
    },
    {
      type: 'text',
      html: '<h3>Checklist kompetensi dan ukuran &quot;mahir&quot;</h3><p>Centang hanya kalau kamu bisa <b>membuktikannya</b>, bukan karena pernah membacanya:</p><table><thead><tr><th>Blok</th><th>Bukti yang harus bisa kamu tunjukkan</th></tr></thead><tbody><tr><td><b>Fundamental</b></td><td>Membuat proyek, menjelaskan struktur folder, build produksi tanpa error</td></tr><tr><td><b>Routing</b></td><td>Static, dynamic, nested, route group, catch-all, plus loading &amp; error per segmen</td></tr><tr><td><b>Rendering</b></td><td>Memilih SSR/SSG/ISR/streaming untuk tiap halaman dan menjelaskan alasannya</td></tr><tr><td><b>Data</b></td><td>Fetch dari server &amp; client, caching, revalidation, mutasi dengan optimistic UI</td></tr><tr><td><b>Backend</b></td><td>Route Handler REST, Server Actions, validasi Zod, pagination, error response standar</td></tr><tr><td><b>Auth &amp; Security</b></td><td>Login/logout/session, RBAC di server, menahan CSRF dan SQL injection</td></tr><tr><td><b>Advanced</b></td><td>Metadata, optimasi gambar &amp; font, bundle turun, i18n, test &amp; monitoring</td></tr><tr><td><b>Production</b></td><td>Build, deploy Docker &amp; VPS, Nginx HTTPS, CI/CD, debugging produksi</td></tr></tbody></table><p><b>Kriteria &quot;mahir&quot;:</b> kamu bisa membangun aplikasi CRUD lengkap dengan autentikasi dan RBAC tanpa mengikuti tutorial terbuka; kamu bisa memilih strategi rendering dan caching beserta alasannya; kamu bisa menulis test dan men-debug error produksi dari log; kamu bisa deploy dengan CI/CD dan memulihkan versi sebelumnya; dan yang paling penting — <b>kamu tahu kapan harus menolak fitur agar lingkup proyek tetap selesai</b>.</p>'
    },
    {
      type: 'tip',
      title: 'Strategi menyelesaikan proyek akhir tanpa kewalahan',
      text: '<ol><li><b>Kerjakan vertical slice.</b> Satu modul dari database sampai UI selesai dulu, baru modul berikutnya — bukan seluruh schema, lalu seluruh form, lalu seluruh halaman.</li><li><b>Terapkan pola 30:70</b>: tiga puluh persen waktu untuk membaca konsep, tujuh puluh persen untuk menulis dan memecahkan masalah nyata.</li><li><b>Commit per milestone</b> dan tulis satu paragraf jurnal di README: apa yang berhasil, apa yang macet. Demo-kan mingguan ke orang lain — menjelaskan kode ke manusia menemukan lubang yang tidak kamu lihat.</li><li><b>Siapkan seed data sejak menit pertama</b> agar setiap layar selalu terisi dan demo tidak pernah menampilkan tabel kosong.</li><li><b>Buat daftar &quot;tidak dikerjakan&quot;</b> sejak awal; lingkup yang dipangkas dengan sadar lebih baik daripada lingkup yang gagal di tengah jalan.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Kesalahan umum pada proyek akhir',
      text: '<ul><li><b>Semua kode menumpuk di folder <code>app/</code>.</b> Setelah ada dua puluh file, kamu tidak tahu mana yang route dan mana yang biasa — pisahkan <code>features/</code> dan <code>lib/</code> sejak awal.</li><li><b>Hanya menyembunyikan tombol di client tanpa otorisasi di server.</b> Server Action dan Route Handler tetap bisa dipanggil langsung; siapa pun yang membuka DevTools bisa memalsukan request.</li><li><b>Scope meledak</b> — menambah payroll atau absensi GPS sebelum CRUD karyawan tuntas. Proyek yang selesai selalu lebih berharga daripada proyek yang ambisius setengah jalan.</li><li><b>Menunda test dan deployment sampai minggu terakhir.</b> Temuan produksi (environment, HTTPS, query lambat) selalu muncul saat waktu paling sempit.</li><li><b>Database kosong tanpa seed.</b> UI yang selalu kosong membuat pengujian dan demo jadi tidak mungkin dilakukan.</li><li><b>Menyalin tanpa memahami.</b> Bila kamu tidak bisa menjelaskan kenapa <code>await searchParams</code> wajib ada, kode itu belum menjadi milikmu.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['Employee Management System (EMS)', 'Aplikasi bisnis pengelola karyawan: departemen, absensi, peran pengguna, dan laporan — rekomendasi final project karena cakupannya pas dan tanpa integrasi pihak ketiga yang rumit.'],
        ['Final project', 'Proyek penutup yang menguji seluruh materi bab dalam satu aplikasi utuh, dari halaman kosong sampai deploy.'],
        ['Milestone', 'Titik hasil yang bisa diperlihatkan pada akhir tahap; setiap milestone menghasilkan fitur yang bisa dicoba, bukan sekadar kode tersimpan.'],
        ['RBAC', 'Role-Based Access Control: izin ditentukan dari peran (ADMIN, MANAGER, USER) dan ditegakkan di sisi server.'],
        ['Seed data', 'Data awal yang dibuat otomatis — admin, departemen, karyawan contoh — agar aplikasi langsung bisa diuji dan didemokan.'],
        ['Feature folder', 'Pola struktur di mana kode satu fitur (actions, schemas, services, components) dikelompokkan bersama di folder features/.'],
        ['Vertical slice', 'Mengerjakan satu fitur secara utuh dari database sampai UI, bukan menyelesaikan seluruh lapisan satu per satu.'],
        ['Checklist kompetensi', 'Daftar kemampuan yang harus bisa dibuktikan sebelum proyek dianggap selesai — ukuran objektif dari kata mahir.'],
        ['Kriteria mahir', 'Ukuran akhir: mampu membangun aplikasi utuh tanpa tutorial, memilih strategi dengan alasan, dan men-debug produksi sendiri.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Tulis lingkup EMS-mu dalam satu halaman: enam modul, route tiap modul, dan daftar &quot;tidak dikerjakan&quot; — tempelkan di README sebagai kontrak lingkup.</li><li>Buat struktur folder <code>src/</code> di disk (belum berisi kode logika), lalu cocokkan dengan pola <code>app/</code> — <code>features/</code> — <code>lib/</code>; pastikan tiap file punya satu alasan eksis.</li><li>Tulis <code>schema.prisma</code> dengan relasi Department → Employee → User, jalankan migration, lalu buktikan seed data muncul lewat query sederhana dari Server Component.</li><li>Kerjakan milestone pertama (fondasi + login) sampai bisa didemokan kepada orang lain; <b>Checkpoint:</b> kamu bisa menjelaskan peta modul EMS, memilih technical requirements-mu sendiri, serta menjalankan jadwal 16 minggu dan checklist kompetensi sehingga proyek benar-benar tuntas — bukan berhenti di setengah jalan.</li></ol>'
    }
  ],
  recap: [
    'Empat pilihan final project tersedia; <b>EMS direkomendasikan</b> karena menutup autentikasi, relasi data, RBAC, CRUD, laporan, dan deployment tanpa integrasi pihak ketiga yang rumit.',
    'Enam modul — <b>Authentication, Dashboard, Employees, Departments, User Management, Reports</b> — berurutan dari fondasi data ke laporan; peta modul sekaligus menjadi peta route dan milestone.',
    '<b>Struktur src/</b> memisahkan app/ (routing), features/ (per fitur: actions, schemas, services, components), dan lib/ (database, auth), ditopang technical requirements dari App Router sampai Docker + Nginx.',
    'Proyek selesai bukan saat semua fitur ada, tapi saat <b>checklist kompetensi terbukti</b>: milestone bertahap, jadwal 16 minggu, dan kriteria mahir yang bisa kamu tunjukkan sendiri.'
  ]
});
