/* ============================================================
   Pelajaran Next.js — Bab 18: Database dan ORM: Prisma di Next.js
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'database-orm',
  title: 'Database dan ORM: Prisma di Next.js',
  chapter: 'Database & Autentikasi',
  duration: '15–17 menit',
  intro: [
    'Bayangkan aplikasi Employee Management tanpa database: data karyawan hanya hidup di memori server, lenyap setiap kali kamu menyimpan kode atau proses restart. Database adalah buku besar yang selalu terbuka, dan App Router memberi kamu akses langsung ke buku besar itu dari Server Component, Server Action, maupun Route Handler — tanpa perlu membangun API terpisah hanya untuk sekadar membaca data.',
    'Masalah nyata yang paling sering muncul justru bukan pada query, melainkan pada koneksi. Saat pengembangan, hot reload memuat ulang modul berkali-kali dan tiap pemuatan bisa membuat PrismaClient baru; koneksi yang tadinya lima mendadak menjadi ratusan sampai database menolak dengan pesan too many connections. Di sisi lain, SQL mentah yang disusun dengan interpolasi string membuka celah injection, dan schema yang berubah tanpa migration membuat data produksi tidak lagi cocok dengan kode.',
    'Bab ini membahas alur lengkap integrasi database di App Router: environment database dan connection pooling, pola PrismaClient singleton yang tahan hot reload, perbandingan Prisma dengan Drizzle, schema sampai migration dan seed, CRUD, transaction, relationship, serta dasar SQL yang wajib kamu pahami agar bisa membaca query dan menghindari jebakan performa. Prasyaratnya: kamu sudah memahami Server Component, Server Actions (Tahap 4), dan data fetching (Tahap 3).'
  ],
  objectives: [
    'Menghubungkan Next.js ke PostgreSQL lewat DATABASE_URL dan menjelaskan kenapa variatif itu tidak boleh berprefix NEXT_PUBLIC_',
    'Membuat PrismaClient singleton yang tahan hot reload serta mengatur connection pooling',
    'Menulis schema Prisma dengan relasi lalu menerapkannya melalui workflow migration',
    'Menjalankan CRUD, transaction, dan query relasi dari Server Component dan Server Action',
    'Memilih Prisma atau Drizzle dan PostgreSQL, MySQL, atau MariaDB berdasarkan kebutuhan proyek'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Koneksi Database dari Next.js</h3><p>Di App Router, Server Component, Server Action, dan Route Handler berjalan di <b>runtime Node.js</b> (kecuali kamu mengonfigurasi runtime edge), sehingga driver database seperti <code>pg</code>, <code>mysql2</code>, maupun Prisma Client bisa dipakai langsung dari dalam kode halaman. Koneksi diatur lewat <b>environment variable</b> di <code>.env.local</code>: <code>DATABASE_URL</code> berisi connection string lengkap — host, port, user, password, nama database — dan berkas itu wajib masuk <code>.gitignore</code>.</p><p>Dua aturan yang paling sering dilanggar. <b>Jangan</b> memberi awalan <code>NEXT_PUBLIC_</code> pada <code>DATABASE_URL</code>, karena variabel dengan awalan itu di-bundle ke browser dan bocor ke semua pengunjung. <b>Jangan</b> meng-hardcode kredensial di kode, karena perpindahan environment (lokal, staging, produksi) akan memaksa kamu mengubah kode hanya untuk mengganti password. Di produksi, connection string biasanya menambahkan <code>connection_limit</code> dan <code>pool_timeout</code> agar jumlah koneksi tetap terkendali.</p>'
    },
    {
      type: 'text',
      html: '<h3>Pooling, Hot Reload, dan Kenapa Koneksi Bisa Meledak</h3><p><b>Connection pooling</b> adalah ide sederhana: daripada membuka dan menutup koneksi untuk tiap query (mahal, karena handshake TCP plus autentikasi database), aplikasi menyediakan sejumlah koneksi yang dipakai ulang. Prisma, pg, dan mysql2 semuanya memiliki pool dengan ukuran bawaan, dan ukuran itu harus dihitung dari <b>total seluruh instance</b> aplikasi — bukan dari satu proses saja.</p><p>Di development, Next.js melakukan <b>hot reload</b>: setiap kali kamu menyimpan berkas, modul dimuat ulang dan kode top-level dijalankan ulang. Jika <code>new PrismaClient()</code> ditulis langsung di dalam modul, tiap reload membuat satu client baru dengan pool-nya sendiri. Server yang tadinya memegang lima koneksi tiba-tiba memegang lima puluh, seratus, lalu database menolak dengan <i>too many connections</i>. Pola wajibnya adalah <b>singleton di globalThis</b>: selama proses masih hidup hanya satu client dibuat, dan hot reload memakai ulang client lama itu.</p>'
    },
    {
      type: 'example',
      title: 'Pola Singleton PrismaClient yang Tahan Hot Reload',
      lang: 'ts',
      output: false,
      code: `// lib/prisma.ts — satu-satunya tempat PrismaClient dibuat
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development'
      ? ['query', 'error']
      : ['error'],
  })

// di development: simpan ke globalThis agar hot reload tidak membuat client baru
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}`,
      explain: [
        'Client dibuat sekali lalu disimpan di <code>globalThis</code>. Hot reload memuat ulang modul, tetapi menemukan client lama sehingga jumlah koneksi database tetap stabil.',
        'Log <code>query</code> hanya di development untuk belajar membaca SQL yang dihasilkan Prisma; di produksi log query membanjiri log dan berisiko merekam data sensitif.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Memilih Database: PostgreSQL, MySQL, atau MariaDB</h3><p>Roadmap memberi tiga kandidat untuk praktik. Ketiganya didukung penuh oleh Prisma dan Drizzle, jadi pilihannya lebih ke kebutuhan fitur dan tim:</p><ul><li><b>PostgreSQL</b> — fitur paling kaya: tipe JSONB, enum, array, full-text search, dan ekstensi seperti pgcrypto untuk hashing token. Pilihan teraman untuk aplikasi bisnis yang skemanya akan terus berkembang.</li><li><b>MySQL</b> — paling umum di shared hosting dan kursus lama; ekosistem sangat luas dan murah, tetapi tipe datanya lebih kaku dibanding PostgreSQL.</li><li><b>MariaDB</b> — fork MySQL yang open-source dan sering lebih cepat pada beban baca; cocok bila kamu sudah terbiasa MySQL tetapi ingin lisensi yang jelas.</li></ul><p>Untuk proyek baru, <b>PostgreSQL</b> adalah rekomendasi default; MySQL atau MariaDB layak dipakai bila infrastruktur atau tim sudah terlanjur menggunakannya. SQLite sebaiknya hanya untuk uji cepat, bukan produksi multi-pengguna.</p>'
    },
    {
      type: 'text',
      html: '<h3>ORM: Prisma atau Drizzle?</h3><p><b>ORM</b> (Object-Relational Mapping) menerjemahkan objek TypeScript menjadi query SQL dan sebaliknya, sehingga kamu menulis <code>findMany</code> bukan <code>SELECT * FROM</code> — sekaligus mendapat tipe otomatis dari schema. Dua kandidat utama di ekosistem Next.js:</p><table class="vocab"><tr><th>Aspek</th><th>Prisma</th><th>Drizzle ORM</th></tr><tr><td><b>Schema</b></td><td>Berkas <code>schema.prisma</code> dengan bahasa sendiri</td><td>TypeScript biasa: <code>pgTable()</code>, <code>integer()</code></td></tr><tr><td><b>Gaya query</b></td><td>API tinggi: <code>findMany</code>, <code>create</code>, <code>include</code></td><td>Menyerupai SQL: <code>db.select().from()</code>, <code>db.insert()</code></td></tr><tr><td><b>Migrasi</b></td><td><code>prisma migrate</code> dengan riwayat di tabel <code>_prisma_migrations</code></td><td><code>drizzle-kit generate</code> menghasilkan berkas SQL</td></tr><tr><td><b>Engine</b></td><td>Query engine terpisah — lebih berat saat cold start</td><td>Langsung memakai driver <code>pg</code> / <code>mysql2</code> — ringan</td></tr><tr><td><b>Ekstra</b></td><td>Prisma Studio, generator tipe, relasi lengkap</td><td>Kontrol SQL dekat, bundle kecil, migrasi ringkas</td></tr></table><p>Pilih <b>Prisma</b> bila menginginkan tooling lengkap dan produktivitas cepat; pilih <b>Drizzle</b> bila kamu nyaman membaca SQL, butuh kontrol query detail, atau ingin dependency ringan. Keduanya sama-sama aman dari SQL injection karena seluruh query diparameterisasi.</p>'
    },
    {
      type: 'example',
      title: 'Schema Prisma: Relasi Departemen dan Karyawan',
      lang: 'prisma',
      output: false,
      code: `// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Department {
  id        Int        @id @default(autoincrement())
  name      String     @unique
  employees Employee[]
}

model Employee {
  id           Int        @id @default(autoincrement())
  name         String
  email        String     @unique
  salary       Decimal    @db.Decimal(12, 2)
  departmentId Int
  department   Department @relation(fields: [departmentId], references: [id], onDelete: Restrict)
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  @@index([departmentId])
  @@map("employees")
}`,
      explain: [
        'Relasi one-to-many dinyatakan dengan <code>employees Employee[]</code> di sisi departemen dan <code>@relation(fields: [departmentId], references: [id])</code> di sisi karyawan; <code>onDelete: Restrict</code> mencegah penghapusan departemen yang masih berisi karyawan.',
        '<code>@@index([departmentId])</code> membuat indeks agar pencarian karyawan per departemen tidak memindai seluruh tabel, sedangkan <code>@unique</code> pada email menegakkan aturan di level database — bukan hanya di kode aplikasi yang bisa dilanggar.'
      ]
    },
    {
      type: 'example',
      title: 'Workflow Schema: Migration, Generate, dan Seed',
      lang: 'bash',
      output: false,
      code: `# sekali di awal: inisialisasi Prisma
npx prisma init --datasource-provider postgresql

# setiap kali schema.prisma berubah:
npx prisma format                                # rapikan berkas schema
npx prisma migrate dev --name add-salary-index   # generate SQL + terapkan ke DB lokal
npx prisma generate                              # regenerasi Prisma Client (tipe baru)

# isi data uji (prisma/seed.ts, didaftarkan di package.json pada prisma.seed)
npx prisma db seed

# di produksi: terapkan migration yang sudah dibuat, jangan membuat baru
npx prisma migrate deploy

# inspeksi data lewat UI lokal
npx prisma studio`,
      explain: [
        '<code>migrate dev</code> hanya untuk pengembangan: ia membuat berkas migration, memperbarui Prisma Client, dan bisa melakukan reset bila perubahan tidak kompatibel. Di produksi pakai <code>migrate deploy</code> yang hanya menjalankan migration yang sudah disetujui tim.',
        'Seed data berguna untuk mengisi admin pertama, departemen contoh, dan bahan uji pagination; jalankan lewat <code>prisma db seed</code> agar bisa diulang di CI maupun di laptop rekan kerjamu.'
      ]
    },
    {
      type: 'text',
      html: '<h3>CRUD, Transaction, dan Relationship dari Server Code</h3><p>Karena Server Component boleh <code>async</code>, membaca data cukup dengan <code>await prisma...</code> langsung di dalamnya — tidak ada waterfall fetch ke API yang kamu tulis sendiri. Untuk menulis data, gunakan <b>Server Action</b> agar mutasi berada di server, lengkap dengan <code>revalidatePath</code> sesudahnya. Kamu butuh <b>transaction</b> ketika dua operasi lebih harus berhasil atau gagal bersama: memindahkan karyawan sekaligus mencatat audit, atau membuat order sekaligus mengurangi stok. Salah satu saja gagal, seluruh langkah harus dibatalkan.</p>'
    },
    {
      type: 'example',
      title: 'Read, Create, dan Transaction dalam Satu Alur',
      lang: 'ts',
      output: false,
      code: `'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// 1. READ dengan relasi — include menghasilkan JOIN, bukan N+1
export async function listEmployees(departmentId?: number) {
  return prisma.employee.findMany({
    where: departmentId ? { departmentId } : undefined,
    include: { department: true },
    orderBy: { name: 'asc' },
    take: 20,
  })
}

// 2. CREATE + invalidasi halaman daftar
export async function createEmployee(formData: FormData) {
  const employee = await prisma.employee.create({
    data: {
      name: String(formData.get('name')),
      email: String(formData.get('email')).toLowerCase(),
      departmentId: Number(formData.get('departmentId')),
      salary: 0,
    },
  })
  revalidatePath('/employees')
  return employee
}

// 3. TRANSACTION interaktif — semua langkah berhasil atau gagal bersama
export async function transferEmployee(id: number, toDepartmentId: number) {
  await prisma.$transaction(async (tx) => {
    const target = await tx.department.findUnique({ where: { id: toDepartmentId } })
    if (!target) throw new Error('Departemen tujuan tidak ada')

    await tx.employee.update({
      where: { id },
      data: { departmentId: toDepartmentId },
    })
    await tx.auditLog.create({ data: { action: 'TRANSFER', employeeId: id } })
  })
  revalidatePath('/employees')
}`,
      explain: [
        '<code>include</code> mengisi relasi dalam satu raksi lewat JOIN; tanpa itu, mengambil departemen untuk dua puluh karyawan berarti satu query untuk daftar lalu dua puluh query tambahan — inilah masalah N+1.',
        'Gunakan bentuk array <code>$transaction([...])</code> untuk operasi independen yang berurutan, dan bentuk interaktif <code>$transaction(async (tx) =&gt; ...)</code> untuk logika bersyarat seperti contoh di atas; seluruh langkah dibatalkan otomatis bila ada yang gagal.',
        '<code>revalidatePath</code> wajib dipanggil setelah mutasi agar Full Route Cache tidak menyajikan daftar lama kepada pengguna berikutnya.'
      ]
    },
    {
      type: 'text',
      html: '<h3>SQL Fundamentals yang Perlu Dikuasai</h3><p>ORM menyembunyikan SQL, bukan menghapusnya. Lima hal ini tetap wajib kamu pahami agar bisa membaca log query, men-debug performa, dan menghindari celah keamanan:</p><ul><li><b>Parameterisasi</b> — ORM mengubah input menjadi parameter terpisah (<code>$1</code>, <code>$2</code>), sehingga teks <code>\'; DROP TABLE--</code> diperlakukan sebagai string biasa. Inilah alasan SQL injection hampir mustahil lewat Prisma atau Drizzle.</li><li><b>JOIN dan index</b> — relasi dieksekusi sebagai JOIN; tanpa index pada kolom foreign key, tiap kueri memindai seluruh tabel.</li><li><b>N+1</b> — satu query untuk daftar lalu satu query per baris. Gejalanya: log query penuh baris identik. Solusinya <code>include</code>, <code>select</code> bertingkat, atau <code>where: { id: { in: [...] } }</code>.</li><li><b>Raw query</b> — <code>$queryRaw</code> aman hanya bila parameter dipisah dari string kueri; jangan pernah menyusun SQL dengan interpolasi string pengguna.</li><li><b>EXPLAIN</b> — jalankan <code>EXPLAIN ANALYZE</code> pada kueri lambat untuk melihat apakah rencana eksekusinya memindai penuh (seq scan) atau sudah memakai index.</li></ul>'
    },
    {
      type: 'tip',
      title: 'Satu Client, Banyak Tempat',
      text: 'Impor <code>prisma</code> dari <code>lib/prisma.ts</code> di mana pun kamu membutuhkannya — Server Component, Server Action, Route Handler, sampai skrip seed. Jangan membuat <code>new PrismaClient()</code> di dalam komponen atau fungsi: tiap pembuatan menambah satu pool koneksi, dan di produksi serverless pola ini cepat menghabiskan kuota koneksi database.'
    },
    {
      type: 'warn',
      title: 'Migration di Produksi Bukan Tempat Eksperimen',
      text: 'Jangan pernah menjalankan <code>prisma migrate dev</code> atau <code>db push</code> pada database produksi — keduanya bisa mengubah atau mereset data tanpa jejak yang disetujui tim. Alur yang benar: ubah schema → <code>migrate dev</code> lokal → commit berkas migration → CI menjalankan <code>prisma migrate deploy</code> saat rilis. Perubahan yang tidak kompatibel (menghapus kolom, mengubah tipe) dibuat bertahap: tambah kolom baru → migrasikan data → pindahkan kode → hapus kolom lama pada rilis berikutnya.'
    },
    {
      type: 'vocab',
      items: [
        ['ORM', 'Object-Relational Mapping: lapisan yang menerjemahkan objek TypeScript menjadi query SQL dan sebaliknya.'],
        ['Prisma Client', 'Klien TypeScript yang di-generate dari schema; pintu utama melakukan query ke database dari Next.js.'],
        ['Schema', 'Deskripsi resmi tabel, kolom, tipe, indeks, dan relasi; sumber kebenaran struktur database.'],
        ['Migration', 'Berkas SQL berurutan yang mengubah database dari satu versi skema ke versi berikutnya secara terkontrol.'],
        ['Seed data', 'Skrip pengisi data awal atau data uji agar lingkungan baru langsung bisa dipakai dan diuji.'],
        ['Connection pooling', 'Mekanisme menyimpan sejumlah koneksi terbuka agar dipakai ulang, bukan dibuka-tutup tiap query.'],
        ['Singleton', 'Pola satu instance untuk selama proses hidup; mencegah hot reload membuat banyak PrismaClient.'],
        ['Relationship', 'Relasi antar tabel seperti one-to-many dan many-to-many yang dieksekusi database sebagai JOIN.'],
        ['Transaction', 'Kelompok operasi yang harus atomik: seluruhnya berhasil atau seluruhnya dibatalkan.'],
        ['Index', 'Struktur data pendukung pada kolom yang mempercepat pencarian dan mengubah scan penuh menjadi seek.'],
        ['N+1 query', 'Anti-pattern satu query untuk daftar lalu satu query tambahan tiap baris; gejala umum ORM yang disalahpakai.']
      ]
    }
  ],
  recap: [
    'Database diakses langsung dari Server Component, Server Action, dan Route Handler lewat DATABASE_URL di .env.local — tanpa awalan NEXT_PUBLIC_.',
    'Connection pooling membuat koneksi dipakai ulang; PrismaClient wajib berupa singleton di globalThis agar hot reload tidak membanjiri database.',
    'Prisma menawarkan tooling lengkap, Drizzle menawarkan kontrol SQL yang ringan; keduanya aman dari SQL injection karena query diparameterisasi.',
    'Schema → migrate dev → generate → seed adalah loop harian; di produksi cukup prisma migrate deploy atas berkas migration yang sudah disetujui.',
    'Gunakan include untuk relasi, transaction untuk operasi yang harus atomik, dan revalidatePath setiap kali data berubah.',
    'Tetap kuasai SQL: parameterisasi, index, N+1, dan EXPLAIN — ORM menyembunyikan SQL, bukan menghapus tanggung jawab memahaminya.'
  ]
});
