/* ============================================================
   Pelajaran Next.js — 16: Database & ORM: Prisma dan Drizzle
   ============================================================ */
'use strict';

window.NEXTJS_LESSONS = window.NEXTJS_LESSONS || [];

window.NEXTJS_LESSONS.push({
  id: 'database-orm',
  title: 'Database & ORM: Prisma dan Drizzle',
  chapter: 'Database & Autentikasi',
  duration: '16 menit',
  intro: [
    'Bayangkan database kamu sebagai gudang arsip raksasa: berkas-berkasnya disimpan dalam bahasa SQL yang kaku dan penuh aturan tata cara. Kalau setiap butuh berkas kamu harus menulis bahasa gudang itu sendiri, pekerjaannya lambat dan mudah salah. <b>ORM adalah pustakawan yang fasih dua bahasa</b> — kamu bicara dalam objek TypeScript, ia menerjemahkannya menjadi SQL yang benar, lalu mengembalikan hasilnya sebagai objek lagi.',
    'Di Next.js, seluruh koneksi database hidup di server: Server Component, Server Action, dan Route Handler semuanya boleh memanggil ORM langsung. Dua hal yang sering disepelekan menentukan apakah aplikasimu sehat: <code>DATABASE_URL</code> yang disimpan aman di environment variables, dan <b>connection pool</b> yang menjaga server tidak kehabisan koneksi ketika trafik ramai.',
    'Di pelajaran ini kamu akan menyusun koneksi Prisma yang tahan terhadap hot reload, memilih Prisma atau Drizzle lewat tabel perbandingan, menjalankan migration serta seed, lalu menguasai SQL dasar, CRUD, transaction, dan tiga jenis relationship: 1-1, 1-many, dan many-many.'
  ],
  objectives: [
    'Mengatur environment database (.env.local, DATABASE_URL) dan menulis koneksi ORM yang aman terhadap hot reload Next.js',
    'Membandingkan Prisma dan Drizzle pada schema, migration, query, dan tipe TypeScript lalu memilih sesuai kebutuhan proyek',
    'Menjalankan migration, seed, dan CRUD lengkap lewat ORM maupun SQL mentah',
    'Menerapkan transaction serta relationship 1-1, 1-many, dan many-many beserta JOIN yang sesuai'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Koneksi dari Next.js: environment dan connection pooling</h3><p>Database tidak boleh dipanggil dari browser — kredensialnya akan bocor. Seluruh akses dilakukan di server, dan alamat koneksi hidup di <code>.env.local</code> yang tidak ikut ter-commit ke Git. Di dalam kode, alamat itu dibaca lewat <code>process.env.DATABASE_URL</code>. Hindari varian <code>NEXT_PUBLIC_DATABASE_URL</code>: awalan itu menandakan nilainya ikut ter-bundle ke browser.</p><table><thead><tr><th>Konsep</th><th>Kenapa penting</th></tr></thead><tbody><tr><td><code>.env.local</code></td><td>Rumah rahasia proyek; ditambahkan ke <code>.gitignore</code> secara bawaan oleh create-next-app</td></tr><tr><td><code>DATABASE_URL</code></td><td>Berisi user, password, host, dan nama database dalam satu string URI</td></tr><tr><td>Connection pool</td><td>Menyediakan koneksi yang dipakai ulang; tanpa ini server kehabisan koneksi saat trafik naik</td></tr><tr><td>Hot reload dev</td><td>Dev server memuat ulang modul berkali-kali; koneksi baru setiap reload membuat database menolak dengan &quot;too many connections&quot;</td></tr></tbody></table><p>Pilihan database untuk proyek Next.js umumnya jatuh ke tiga:</p><table><thead><tr><th>Database</th><th>Cocok untuk</th><th>Catatan</th></tr></thead><tbody><tr><td><b>PostgreSQL</b></td><td>Produksi serius, fitur lengkap</td><td>JSONB, array, dan constraint kaya; paling banyak dipakai bersama Prisma/Drizzle</td></tr><tr><td><b>MariaDB</b></td><td>Alternatif MySQL yang ringan</td><td>Kompatibel dengan ekosistem MySQL, mudah di-hosting bersama</td></tr><tr><td><b>MySQL</b></td><td>Shared hosting dan tim kecil</td><td>Dokumentasi melimpah, dukungan ORM matang</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Menyiapkan environment, migration, dan seed dari terminal',
      lang: 'bash',
      output: false,
      code: `# 1) koneksi rahasia disimpan di .env.local — file ini tidak ikut ke Git
#    format PostgreSQL: postgresql://user:password@localhost:5432/toko
echo 'DATABASE_URL="postgresql://postgres:rahasia@localhost:5432/toko"' >> .env.local

# 2) siapkan Prisma: generator client dan datasource membaca env
npx prisma init --datasource-provider postgresql

# 3) migration pertama membuat tabel sesuai prisma/schema.prisma
npx prisma migrate dev --name init

# 4) isi data contoh, lalu buka UI inspeksi database
npx prisma db seed
npx prisma studio`,
      explain: [
        '<code>DATABASE_URL</code> bersifat rahasia sehingga hidup di <code>.env.local</code> dan dibaca hanya di server; inilah alasan lingkungan produksi butuh pengaturan env yang sama sekali terpisah.',
        '<code>prisma migrate dev</code> menghasilkan berkas SQL migration dan menyimpannya di <code>prisma/migrations</code>; tim cukup menjalankan perintah yang sama (atau <code>migrate deploy</code> di produksi) untuk menyamakan skema.',
        'Seed mengisi data contoh supaya kamu bisa menguji halaman, relasi, dan pagination tanpa mengetik data manual setiap kali database dibuat ulang.',
        '<code>prisma studio</code> membuka antarmuka baca-tulis di browser — berguna saat debugging, tapi jangan membukanya di produksi tanpa perlindungan tambahan.'
      ]
    },
    {
      type: 'example',
      title: 'Koneksi singleton Prisma dan satu transaksi bisnis',
      lang: 'typescript',
      output: false,
      code: `// lib/prisma.ts — singleton agar hot reload tidak menumpuk koneksi
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ log: ['warn', 'error'] });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// --- CRUD dan transaction, dipanggil dari Server Action / Route Handler ---
export async function checkout(userId: string, productId: string) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUniqueOrThrow({
      where: { id: productId }
    });
    if (product.stock < 1) throw new Error('STOCK_EMPTY');

    await tx.product.update({
      where: { id: productId },
      data: { stock: { decrement: 1 } }
    });

    return tx.order.create({
      data: { productId, userId, total: product.price }
    });
  }); // bila satu langkah gagal, seluruh transaksi dibatalkan
}`,
      explain: [
        'Dev server Next.js memuat ulang modul saat file berubah; penyimpanan client di <code>globalThis</code> memastikan hanya satu <code>PrismaClient</code> (dan satu pool) yang hidup selama proses berjalan.',
        'Log dibatasi ke <code>warn</code> dan <code>error</code> agar konsol dev tidak dipenuhi query yang sebenarnya tidak perlu kamu lihat.',
        'Callback <code>$transaction</code> membuat operasi kedua dan ketiga hanya berjalan jika semuanya sehat — stok tidak pernah berkurang tanpa pesanan tercatat.',
        '<code>findUniqueOrThrow</code> menggabungkan pencarian dan pengecekan: tidak ditemukan langsung menjadi error, bukan <code>null</code> yang lupa kamu cek.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Prisma vs Drizzle: dua gaya ORM yang sama-sama sehat</h3><p>Keduanya menyelesaikan masalah yang sama — menerjemahkan objek TypeScript ke SQL — tetapi dengan filosofi berbeda. <b>Prisma</b> memberi DSL sendiri di <code>schema.prisma</code> plus client hasil generate; <b>Drizzle</b> menulis skema sebagai kode TypeScript biasa yang dekat dengan SQL aslinya. Keduanya bekerja penuh di App Router.</p><table><thead><tr><th>Aspek</th><th>Prisma</th><th>Drizzle</th></tr></thead><tbody><tr><td>Deklarasi skema</td><td>Berkas <code>schema.prisma</code> dengan sintaks khusus</td><td>Kode TypeScript biasa (<code>pgTable</code>)</td></tr><tr><td>Gaya query</td><td><code>prisma.product.findMany({ ... })</code> berbasis objek</td><td><code>db.select().from()</code> mirip SQL, plus <code>db.query</code> relational</td></tr><tr><td>Migration</td><td><code>prisma migrate</code> dengan tabel pelacak di database</td><td><code>drizzle-kit generate</code> menghasilkan berkas SQL</td></tr><tr><td>Tipe TypeScript</td><td>Di-generate otomatis dari skema</td><td>Mengikuti deklarasi skema secara langsung</td></tr><tr><td>Bobot dan kecepatan</td><td>Client lebih besar, API sangat ramah pemula</td><td>Ringan, transparan, dekat SQL</td></tr><tr><td>Cocok untuk</td><td>Tim yang ingin kecepatan dan dokumentasi matang</td><td>Tim yang ingin kendali SQL dan bundle minimal</td></tr></tbody></table>'
    },
    {
      type: 'example',
      title: 'Skema Prisma: relationship 1-1, 1-many, many-many',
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

model User {
  id       String    @id @default(cuid())
  email    String    @unique
  name     String
  products Product[]          // 1-many: satu user punya banyak produk
}

model Product {
  id       String   @id @default(cuid())
  name     String
  price    Decimal  @db.Decimal(12, 2)   // uang tidak pakai float
  stock    Int      @default(0)
  ownerId  String
  owner    User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  tags     Tag[]    @relation("ProductTags")   // many-many lewat relasi implisit

  @@index([ownerId])
}

model Tag {
  id       String    @id @default(cuid())
  name     String    @unique
  products Product[] @relation("ProductTags")
}

// prisma/seed.ts — dijalankan lewat npx prisma db seed
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.product.create({
    data: {
      name: 'Laptop Gaming',
      price: 18999000,
      stock: 5,
      owner: { connect: { email: 'budi@example.com' } },
      tags: { connect: [{ name: 'elektronik' }] }
    }
  });
}

main().finally(() => prisma.$disconnect());`,
      explain: [
        'Relasi <b>1-many</b> dinyatakan lewat array di sisi satu dan foreign key <code>ownerId</code> di sisi many; <code>onDelete: Cascade</code> menentukan nasib anak saat induk dihapus.',
        'Relasi <b>many-many</b> otomatis membuat tabel penghubung bernama <code>_ProductTags</code> — kamu tidak perlu membuatnya manual.',
        '<code>Decimal(12, 2)</code> dipilih untuk harga karena float menghasilkan pembulatan yang salah untuk uang.',
        'Seed memakai <code>connect</code> untuk menautkan data, sehingga hubungan owner dan tag sudah benar sejak baris pertama.'
      ]
    },
    {
      type: 'example',
      title: 'Drizzle: skema TypeScript, koneksi pool, dan query relational',
      lang: 'typescript',
      output: false,
      code: `// src/db/schema.ts — Drizzle: skema adalah kode TypeScript biasa
import { pgTable, uuid, varchar, integer, numeric } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 120 }).notNull()
});

export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').references(() => users.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 120 }).notNull(),
  price: numeric('price', { precision: 12, scale: 2 }).notNull(),
  stock: integer('stock').notNull().default(0)
});

export const usersRelations = relations(users, ({ many }) => ({
  products: many(products)
}));

export const productsRelations = relations(products, ({ one }) => ({
  owner: one(users, { fields: [products.ownerId], references: [users.id] })
}));

// src/db/index.ts — koneksi memakai pool bawaan driver
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });

// pemakaian di Server Component atau Server Action
const rows = await db.query.products.findMany({
  with: { owner: true },
  orderBy: (p, { desc }) => [desc(p.price)]
});`,
      explain: [
        'Karena skema berupa modul TypeScript biasa, tipe hasil query ikut mengalir tanpa tahap generate terpisah — autocompletion langsung bekerja di editor.',
        '<code>Pool</code> dari driver pg menjaga koneksi dipakai ulang; cukup satu instance untuk seluruh aplikasi, sama seperti singleton Prisma.',
        '<code>db.query</code> adalah gaya relational Drizzle yang mendukung <code>with</code> untuk include relasi, sehingga mendekati cara kamu menulis <code>include</code> di Prisma.',
        'Seluruh fungsi di atas aman dipanggil dari Server Component, Server Action, maupun Route Handler — tidak ada satu pun yang boleh di-import dari Client Component.'
      ]
    },
    {
      type: 'text',
      html: '<h3>SQL dasar dan tiga jenis relationship</h3><p>ORM tidak menghapus kebutuhan memahami SQL; ia hanya menghemat menulisnya. Empat operasi dasar disebut <b>CRUD</b>: <code>SELECT</code> (baca), <code>INSERT</code> (tambah), <code>UPDATE</code> (ubah), dan <code>DELETE</code> (hapus), biasanya ditemani <code>WHERE</code> untuk menyaring, <code>ORDER BY</code> untuk mengurutkan, dan <code>JOIN</code> untuk menggabungkan tabel. Untuk operasi yang harus berhasil atau gagal bersama, ada <code>BEGIN</code>, <code>COMMIT</code>, dan <code>ROLLBACK</code>.</p><table><thead><tr><th>Relationship</th><th>Contoh</th><th>Dinyatakan dengan</th><th>Saat dibaca</th></tr></thead><tbody><tr><td><b>1-1</b></td><td>User ↔ Profile</td><td>Kolom unik di satu pihak</td><td>Satu JOIN langsung</td></tr><tr><td><b>1-many</b></td><td>User → Product</td><td>Foreign key di sisi many</td><td>JOIN satu arah atau <code>include</code></td></tr><tr><td><b>many-many</b></td><td>Product ↔ Tag</td><td>Tabel penghubung (<code>product_tags</code>)</td><td>Dua JOIN lewat tabel penghubung</td></tr></tbody></table><p>Di Prisma, ketiganya dibaca dengan <code>include</code>; di Drizzle, dengan <code>with</code> pada <code>db.query</code> atau JOIN manual. Pola N+1 — satu query untuk daftar lalu satu query per baris — adalah musuh utama performa; selesaikan dengan include atau satu JOIN sejak awal.</p>'
    },
    {
      type: 'example',
      title: 'SQL mentah: CRUD, JOIN, transaction, dan many-many',
      lang: 'sql',
      output: false,
      code: `-- membaca dengan JOIN (1-many): produk beserta pemiliknya
SELECT p.id, p.name, p.price, u.name AS owner
FROM products p
JOIN users u ON u.id = p.owner_id
ORDER BY p.price DESC
LIMIT 10;

-- memperbarui satu baris: tanpa WHERE, seluruh tabel ikut berubah
UPDATE products
SET price = 17999000
WHERE id = 'p-001';

-- transaction: kurangi stok dan catat pesanan sebagai satu paket
BEGIN;
UPDATE products SET stock = stock - 1 WHERE id = 'p-001' AND stock > 0;
INSERT INTO orders (product_id, qty, total) VALUES ('p-001', 1, 18999000);
COMMIT;   -- bila salah satu gagal, ganti dengan ROLLBACK

-- many-many lewat tabel penghubung: hitung produk per tag
SELECT t.name, COUNT(*) AS total
FROM tags t
JOIN product_tags pt ON pt.tag_id = t.id
GROUP BY t.name
ORDER BY total DESC;`,
      explain: [
        'Alias <code>p</code> dan <code>u</code> membuat JOIN singkat dan terbaca; <code>ORDER BY</code> plus <code>LIMIT</code> adalah bagian dari pagination yang biasanya ikut di-query ORM.',
        'Klausa <code>WHERE</code> pada UPDATE dan DELETE adalah rem keselamatan — ORM seperti Prisma menolak operasi tanpa where, dan kamu harus bersyukur untuk itu.',
        '<code>BEGIN ... COMMIT</code> membuat dua operasi menjadi satu paket atomik; <code>ROLLBACK</code> mengembalikan database persis seperti semula bila terjadi kegagalan.',
        'Tabel penghubung <code>product_tags</code> adalah wujud fisik relasi many-many, dan <code>GROUP BY</code> mengubah daftar baris menjadi ringkasan.'
      ]
    },
    {
      type: 'text',
      html: `<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 760 350" width="760" role="img" aria-label="Alur ORM di Next.js: kode server memanggil Prisma atau Drizzle lalu ORM menerjemahkan skema menjadi SQL yang dikirim ke PostgreSQL dengan connection pool dan hasil baris dipetakan kembali ke objek TypeScript, sementara migration dan seed menjaga skema tetap sinkron">
        <text x="380" y="30" class="u-title" text-anchor="middle">Dari pemanggilan ORM menjadi baris database</text>
        <rect x="30" y="70" width="190" height="110" rx="8" class="u-hd"/>
        <text x="125" y="100" class="u-title" text-anchor="middle">Kode Server</text>
        <text x="125" y="130" class="u-lbl" text-anchor="middle">Server Action · route.ts</text>
        <text x="125" y="156" class="u-lbl" text-anchor="middle">prisma.product.findMany()</text>
        <line x1="226" y1="110" x2="266" y2="110" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="274" y1="150" x2="234" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="274" y="70" width="210" height="110" rx="8" class="u-box"/>
        <text x="379" y="100" class="u-title" text-anchor="middle">ORM</text>
        <text x="379" y="128" class="u-lbl" text-anchor="middle">Prisma · Drizzle</text>
        <text x="379" y="154" class="u-lbl" text-anchor="middle">skema → tipe → SQL</text>
        <line x1="490" y1="110" x2="530" y2="110" class="u-line" marker-end="url(#u-arrow)"/>
        <line x1="538" y1="150" x2="498" y2="150" class="u-line" marker-end="url(#u-arrow)"/>
        <rect x="538" y="70" width="192" height="110" rx="8" class="u-hl"/>
        <text x="634" y="100" class="u-title" text-anchor="middle">PostgreSQL</text>
        <text x="634" y="128" class="u-lbl" text-anchor="middle">SELECT · INSERT · JOIN</text>
        <text x="634" y="154" class="u-lbl" text-anchor="middle">connection pool</text>
        <rect x="274" y="240" width="210" height="66" rx="8" class="u-box"/>
        <text x="379" y="268" class="u-title" text-anchor="middle">Migration &amp; Seed</text>
        <text x="379" y="294" class="u-lbl" text-anchor="middle">migrate dev · db seed</text>
        <line x1="379" y1="184" x2="379" y2="236" class="u-dash" marker-end="url(#u-arrow)"/>
        <text x="380" y="336" class="u-lbl" text-anchor="middle">Hasil SELECT dipetakan kembali ke objek TypeScript — itulah pekerjaan ORM</text>
      </svg></div><figcaption class="fig-cap"><b>Gambar 16.1</b> — ORM duduk di antara kode server dan database: menerjemahkan pemanggilan menjadi SQL, lalu mengembalikan baris sebagai objek bertipe.</figcaption></figure>`
    },
    {
      type: 'live',
      title: 'Simulasi: satu operasi ORM menjadi SQL lalu menjadi baris',
      lang: 'html',
      initial: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<style>
  body { font-family: system-ui, sans-serif; font-size: 13px; margin: 12px; background: #f8fafc; color: #0f172a; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
  .lbl { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .04em; min-width: 66px; }
  .chip { border: 1px solid #cbd5e1; background: #fff; border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; color: #334155; font-family: monospace; }
  .chip.on { background: #2563eb; border-color: #2563eb; color: #fff; }
  .grid { display: flex; gap: 10px; }
  .pane { flex: 1; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; min-height: 170px; }
  .pane h4 { margin: 0 0 6px; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: .05em; }
  pre { margin: 0; font-family: monospace; font-size: 12px; white-space: pre-wrap; line-height: 1.5; color: #0f172a; }
  table { border-collapse: collapse; font-size: 12px; width: 100%; }
  th, td { border: 1px solid #e2e8f0; padding: 4px 6px; text-align: left; font-family: monospace; }
  th { background: #f1f5f9; font-size: 11px; color: #64748b; }
  .note { margin-top: 8px; font-size: 12px; background: #0f172a; color: #94a3b8; border-radius: 6px; padding: 8px 10px; font-family: monospace; min-height: 30px; }
  .note b { color: #4ade80; }
</style>
</head>
<body>
<h3>Simulasi: operasi ORM menjadi SQL lalu menjadi baris</h3>
<div class="row"><span class="lbl">ORM</span><span id="orms"></span></div>
<div class="row"><span class="lbl">Operasi</span><span id="ops"></span></div>
<div class="grid">
  <div class="pane"><h4>Pemanggilan di kode server</h4><pre id="ormCode"></pre></div>
  <div class="pane"><h4>SQL yang dikirim ke database</h4><pre id="sqlCode"></pre></div>
  <div class="pane"><h4>Hasil</h4><div id="result"></div></div>
</div>
<div class="note" id="note"></div>
<script>
  var NL = String.fromCharCode(10);
  var ORMS = ['Prisma', 'Drizzle'];
  var OPS = ['findMany', 'create', 'update', 'delete', 'relation', 'transaction'];
  var state = { orm: 'Prisma', op: 'findMany' };

  var DATA = {
    findMany: {
      p: ['const rows = await prisma.product.findMany({',
           '  where: { stock: { gt: 0 } },',
           '  orderBy: { price: "desc" },',
           '  take: 3',
           '});'],
      d: ['const rows = await db',
          '  .select()',
          '  .from(products)',
          '  .where(gt(products.stock, 0))',
          '  .orderBy(desc(products.price))',
          '  .limit(3);'],
      sql: ['SELECT id, name, price, stock',
            'FROM products',
            'WHERE stock > 0',
            'ORDER BY price DESC',
            'LIMIT 3;'],
      head: ['id', 'name', 'price', 'stock'],
      rows: [['p-001', 'Laptop Gaming', '18999000', '5'],
             ['p-002', 'Keyboard Mekanik', '1250000', '12'],
             ['p-004', 'Mouse Gaming', '349000', '30']],
      note: 'Satu pemanggilan menghasilkan satu query; baris database langsung menjadi objek TypeScript tanpa proses parse JSON.'
    },
    create: {
      p: ['await prisma.product.create({',
          '  data: { name: "Mouse Gaming",',
          '         price: 349000, stock: 12 }',
          '});'],
      d: ['await db.insert(products)',
          '  .values({ name: "Mouse Gaming",',
          '           price: 349000, stock: 12 })',
          '  .returning();'],
      sql: ['INSERT INTO products (name, price, stock)',
            "VALUES ('Mouse Gaming', 349000, 12)",
            'RETURNING id, name;'],
      head: ['id', 'name'],
      rows: [['p-007', 'Mouse Gaming']],
      note: 'INSERT diakhiri RETURNING agar ORM langsung memperoleh baris hasil, termasuk id yang baru dibuat database.'
    },
    update: {
      p: ['const r = await prisma.product.update({',
          "  where: { id: 'p-001' },",
          '  data: { price: 17999000 }',
          '});'],
      d: ['const r = await db',
          '  .update(products)',
          '  .set({ price: 17999000 })',
          "  .where(eq(products.id, 'p-001'))",
          '  .returning();'],
      sql: ['UPDATE products',
            'SET price = 17999000',
            "WHERE id = 'p-001'",
            'RETURNING id, price;'],
      head: ['id', 'price'],
      rows: [['p-001', '17999000']],
      note: 'Klausa WHERE adalah rem keselamatan; Prisma bahkan menolak update tanpa where, dan Drizzle menuntut eq() eksplisit.'
    },
    delete: {
      p: ['const r = await prisma.product.delete({',
          "  where: { id: 'p-009' }",
          '});'],
      d: ['const r = await db.delete(products)',
          "  .where(eq(products.id, 'p-009'))",
          '  .returning();'],
      sql: ['DELETE FROM products',
            "WHERE id = 'p-009'",
            'RETURNING id;'],
      head: ['hasil'],
      rows: [['1 baris terhapus (p-009)']],
      note: 'Return pada delete memastikan aplikasi tahu benar-benar ada baris yang terhapus, bukan asumsi berhasil.'
    },
    relation: {
      p: ['const users = await prisma.user.findMany({',
          '  include: { products: true },',
          '  take: 2',
          '});'],
      d: ['const users = await db.query.users.findMany({',
          '  with: { products: true },',
          '  limit: 2',
          '});'],
      sql: ['SELECT u.id, u.name, p.id AS product_id,',
            '       p.name AS product, p.price',
            'FROM users u',
            'LEFT JOIN products p ON p.owner_id = u.id',
            'ORDER BY u.id;'],
      head: ['user', 'produk', 'harga'],
      rows: [['Budi', 'Laptop Gaming', '18999000'],
             ['Budi', 'Keyboard Mekanik', '1250000'],
             ['Sari', 'Monitor 27 inci', '2450000']],
      note: 'Relasi 1-many dikerjakan lewat include (Prisma) atau with (Drizzle); keduanya menghindari pola N+1 dengan sekali jalan.'
    },
    transaction: {
      p: ['const order = await prisma.$transaction([',
          '  prisma.product.update({',
          "    where: { id: 'p-001' },",
          '    data: { stock: { decrement: 1 } }',
          '  }),',
          "  prisma.order.create({ data: { productId: 'p-001',",
          '                               total: 18999000 } })',
          ']);'],
      d: ['const order = await db.transaction(async (tx) => {',
          '  await tx.update(products)',
          '    .set({ stock: 9 })',
          "    .where(eq(products.id, 'p-001'));",
          '  return tx.insert(orders)',
          "    .values({ productId: 'p-001', total: 18999000 });",
          '});'],
      sql: ['BEGIN;',
            'UPDATE products SET stock = stock - 1',
            "WHERE id = 'p-001';",
            'INSERT INTO orders (product_id, total)',
            "VALUES ('p-001', 18999000);",
            'COMMIT;'],
      head: ['langkah', 'hasil'],
      rows: [['UPDATE', '1 baris'], ['INSERT', '1 baris'], ['COMMIT', 'sukses']],
      note: 'Transaction menggabungkan operasi menjadi satu paket: bila satu gagal, seluruhnya di-ROLLBACK dan data tidak pernah setengah jadi.'
    }
  };

  function renderChips() {
    var o = document.getElementById('orms');
    var p = document.getElementById('ops');
    o.innerHTML = '';
    p.innerHTML = '';
    ORMS.forEach(function (x) {
      var b = document.createElement('button');
      b.className = 'chip' + (state.orm === x ? ' on' : '');
      b.textContent = x;
      b.onclick = function () { state.orm = x; renderChips(); draw(); };
      o.appendChild(b);
    });
    OPS.forEach(function (x) {
      var b = document.createElement('button');
      b.className = 'chip' + (state.op === x ? ' on' : '');
      b.textContent = x;
      b.onclick = function () { state.op = x; renderChips(); draw(); };
      p.appendChild(b);
    });
  }

  function tableHtml(d) {
    var html = '<table><tr>';
    d.head.forEach(function (h) { html += '<th>' + h + '</th>'; });
    html += '</tr>';
    d.rows.forEach(function (r) {
      html += '<tr>';
      r.forEach(function (c) { html += '<td>' + c + '</td>'; });
      html += '</tr>';
    });
    return html + '</table>';
  }

  function draw() {
    var d = DATA[state.op];
    document.getElementById('ormCode').textContent =
      (state.orm === 'Prisma' ? d.p : d.d).join(NL);
    document.getElementById('sqlCode').textContent = d.sql.join(NL);
    document.getElementById('result').innerHTML = tableHtml(d);
    document.getElementById('note').innerHTML =
      '<b>' + state.orm + ' · ' + state.op + '</b> — ' + d.note;
  }

  renderChips();
  draw();
</script>
</body>
</html>`,
      hint: 'Ganti operasi (findMany sampai transaction) dan amati bagian SQL berubah mengikuti; lalu pindah antara Prisma dan Drizzle untuk melihat dua gaya menulis pemanggilan yang menghasilkan SQL setara.'
    },
    {
      type: 'tip',
      title: 'Strategi memelihara database dalam proyek Next.js',
      text: '<ol><li><b>Skema dulu, kode kemudian</b> — tentukan model dan relasi sebelum menulis halaman; mengubah skema di tengah proyek jauh lebih mahal daripada mengubah halaman.</li><li><b>Commit berkas migration</b> — hasil <code>migrate dev</code> ikut ke Git sehingga rekan kerja dan CI memperoleh skema identik dengan sekali perintah.</li><li><b>Pakai transaction untuk operasi ganda</b> — kurangi stok dan buat pesanan tidak boleh berdiri sendiri-sendiri.</li><li><b>Batasi kolom yang diambil</b> — <code>select</code> hanya kolom yang dipakai halaman; selain lebih cepat, kamu tidak membawa data sensitif yang tak perlu ke client.</li><li><b>Eksplorasi dengan Studio atau Drizzle Studio</b> saat debugging, dan pastikan hanya bisa diakses di development.</li></ol>'
    },
    {
      type: 'warn',
      title: 'Jebakan database yang paling mahal biayanya',
      text: '<ul><li><b>Membuat PrismaClient baru di dalam komponen</b> — setiap hot reload menambah pool baru sampai database menolak koneksi; pakai singleton di <code>lib/prisma.ts</code>.</li><li><b>Menaruh DATABASE_URL di variabel <code>NEXT_PUBLIC_</code></b> — nilainya ikut ter-bundle ke browser dan kredensial bocor ke seluruh pengunjung.</li><li><b>Menjalankan <code>migrate dev</code> di produksi</b> — mode dev bisa menyentuh data; di produksi pakai <code>migrate deploy</code> yang hanya menjalankan migration yang belum.</li><li><b>Memakai float untuk uang</b> — pembulatan 0.1 + 0.2 tidak pernah tepat; gunakan <code>Decimal</code> atau <code>numeric</code>.</li><li><b>Lupa index pada kolom <code>WHERE</code> dan <code>JOIN</code></b> — tabel dengan jutaan baris tanpa index membuat setiap halaman lambat; periksa dengan <code>EXPLAIN</code>.</li><li><b>Pola N+1</b> — mengambil daftar lalu query per baris; selesaikan dengan include/with atau satu JOIN.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['ORM', 'Object-Relational Mapping: lapisan yang menerjemahkan objek TypeScript menjadi SQL dan mengembalikan baris database sebagai objek bertipe.'],
        ['Schema', 'Deklarasi struktur database — tabel, kolom, tipe, dan relasi — yang menjadi sumber kebenaran seluruh aplikasi.'],
        ['Migration', 'Langkah terdokumentasi mengubah skema database; hasilnya berupa SQL yang dijalankan sama di lokal, CI, dan produksi.'],
        ['Seed', 'Skrip pengisi data contoh agar fitur bisa diuji tanpa mengetik data manual berulang kali.'],
        ['Connection pooling', 'Mekanisme menyediakan koneksi database yang dipakai ulang oleh banyak request agar server tidak kehabisan koneksi.'],
        ['Transaction', 'Paket operasi database yang harus berhasil atau gagal bersama, ditandai BEGIN, COMMIT, dan ROLLBACK.'],
        ['Relationship', 'Hubungan antar tabel: 1-1, 1-many, dan many-many; diimplementasikan lewat foreign key atau tabel penghubung.'],
        ['CRUD', 'Empat operasi dasar data: Create (INSERT), Read (SELECT), Update (UPDATE), Delete (DELETE).'],
        ['Prisma', 'ORM populer dengan skema di schema.prisma, client hasil generate, dan migration bawaan yang ramah pemula.'],
        ['Drizzle', 'ORM ringan yang menulis skema sebagai kode TypeScript dan menghasilkan SQL transparan dekat dengan query mentah.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Buat database PostgreSQL lokal, isi <code>.env.local</code> dengan <code>DATABASE_URL</code>, lalu jalankan <code>prisma init</code>, satu migration, dan seed sampai <code>prisma studio</code> menampilkan data.</li><li>Tulis skema dengan tiga model yang mencakup 1-1 (User ↔ Profile), 1-many (User → Product), dan many-many (Product ↔ Tag); buktikan ketiganya bisa dibaca dengan <code>include</code> dalam satu halaman.</li><li>Implementasikan checkout dengan <code>$transaction</code> yang mengurangi stok dan membuat pesanan; uji kegagalan (stok 0) dan pastikan tidak ada baris pesanan yang tersisa setengah jadi.</li><li><b>Checkpoint:</b> kamu bisa mengatur environment database, menjalankan migration dan seed, memilih Prisma atau Drizzle dengan alasan, serta menjelaskan CRUD, transaction, dan ketiga jenis relationship beserta SQL-nya.</li></ol>'
    }
  ],
  recap: [
    '<b>Koneksi database hanya di server</b>: simpan <code>DATABASE_URL</code> di <code>.env.local</code>, jangan pernah memakai awalan NEXT_PUBLIC_ untuk rahasia, dan pakai singleton agar hot reload tidak menumpuk koneksi.',
    '<b>Prisma</b> menonjol di DX skema dan migration; <b>Drizzle</b> menonjol di kedekatan dengan SQL dan bobot ringan — keduanya bekerja penuh di App Router.',
    'Migration menjaga skema tetap sinkron, seed mengisi data contoh, <b>CRUD</b> adalah empat operasi dasar, dan <b>transaction</b> menggabungkan banyak operasi menjadi satu paket berhasil-gagal.',
    'Relationship <b>1-1, 1-many, many-many</b> dinyatakan di skema lalu dibaca lewat include/with atau JOIN; waspadai pola N+1 dan lupa index pada kolom saringan.'
  ]
});
