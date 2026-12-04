/* ============================================================
   Pelajaran Gin — 11: Database & Connection Pool
   ============================================================ */
'use strict';

window.GIN_LESSONS = window.GIN_LESSONS || [];

window.GIN_LESSONS.push({
  id: 'gin-database',
  title: 'Database & Connection Pool',
  chapter: 'Database',
  duration: '14 menit',
  intro: [
    'API tanpa database hanya menghitung di memori. Begitu server mati, semua data hilang. Tapi koneksi database yang salah kelola justru mematikan aplikasi: koneksi habis, query menggantung, atau data bocor antar request.',
    'Pelajaran ini membedah koneksi dengan <code>database/sql</code> + MariaDB, pengaturan <b>connection pool</b>, teknik query aman (parameterized), mapping baris ke struct, transaksi, sampai migrasi skema — semua dipakai langsung di sample project.'
  ],
  objectives: [
    'Membuka koneksi database dari konfigurasi',
    'Mengatur connection pool (<code>SetMaxOpenConns</code> dll.)',
    'Menulis query parameterized yang aman dari SQL injection',
    'Mapping baris hasil query ke struct model',
    'Menjalankan transaksi commit/rollback',
    'Menerapkan migrasi skema berurutan'
  ],
  sections: [
    {
      type: 'text',
      html: '<h3>Driver yang dipakai</h3><p>Sample project memakai <b>MariaDB</b> dengan driver resmi Go (<code>go-sql-driver/mysql</code>) di atas standar <code>database/sql</code>:</p><ul><li><b><code>database/sql</code></b> — API bawaan Go: koneksi, pool, query, transaksi.</li><li><b><code>go-sql-driver/mysql</code></b> — implementasi driver MySQL/MariaDB.</li></ul><blockquote style="border-left:3px solid var(--accent);padding-left:12px;margin:12px 0">Keuntungan memakai <code>database/sql</code>: ganti database cukup mengganti driver + query, kode sekitarnya tetap sama.</blockquote>'
    },
    {
      type: 'example',
      title: 'Membuka koneksi dari DSN',
      lang: 'go',
      output: false,
      code: `import (
\t"database/sql"
\t"time"

\t_ "github.com/go-sql-driver/mysql" // driver: register via init()
)

func Open(dsn string) (*sql.DB, error) {
\tdb, err := sql.Open("mysql", dsn)
\tif err != nil {
\t\treturn nil, err
\t}
\t// sql.Open TIDAK langsung menghubungi server — hanya menyiapkan pool.
\tif err := db.Ping(); err != nil { // inilah yang benar-benar menguji koneksi
\t\treturn nil, err
\t}
\tdb.SetMaxOpenConns(25)
\tdb.SetMaxIdleConns(10)
\tdb.SetConnMaxLifetime(30 * time.Minute)
\tdb.SetConnMaxIdleTime(5 * time.Minute)
\treturn db, nil
}`,
      explain: [
        '<code>_ "github.com/go-sql-driver/mysql"</code> — import kosong agar driver mendaftarkan diri ke <code>database/sql</code>.',
        '<code>sql.Open</code> hanya membuat objek pool; <b><code>Ping()</code></b> yang membuktikan server bisa dihubungi.',
        'Empat <code>Set*</code> mengatur ukuran dan umur koneksi — dibahas di bagian pool.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Connection pool</h3><p><code>*sql.DB</code> adalah <b>kumpulan koneksi</b>, bukan satu koneksi. Pool mencegah aplikasi membuka ratusan koneksi sekaligus:</p>'
    },
    {
      type: 'example',
      title: 'Pengaturan pool yang disarankan',
      lang: 'text',
      output: false,
      code: `SetMaxOpenConns(25)          <- total koneksi maksimal (aktif + idle)
SetMaxIdleConns(10)          <- koneksi siap pakai yang disimpan
SetConnMaxLifetime(30m)      <- umur maksimal satu koneksi (rotasi)
SetConnMaxIdleTime(5m)       <- idle terlalu lama -> ditutup

Hitungan kasar: MaxOpenConns <= (jumlah server DB) x (2~4)`,
      explain: [
        'Terlalu banyak koneksi → MariaDB kehabisan slot dan mulai menolak.',
        'Terlalu sedikit → antrean query panjang dan latency naik.',
        '<code>ConnMaxLifetime</code> memutasi koneksi lama — penting saat server DB di-balik di belakang proxy.',
        'Nilai di atas adalah titik awal; ukur dengan metrik (Pelajaran 17) lalu sesuaikan.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Query parameterized (anti SQL injection)</h3>'
    },
    {
      type: 'example',
      title: 'Salah vs benar',
      lang: 'go',
      output: false,
      code: `// ❌ SALAH — string digabung: rentan SQL injection
q := "SELECT * FROM products WHERE name = '" + input + "'"
rows, _ := db.Query(q)

// input = "x' OR '1'='1"  ->  seluruh tabel bocor

// ✅ BENAR — placeholder ?, nilai dikirim terpisah
rows, err := db.Query("SELECT id, name, price FROM products WHERE name = ?", input)
if err != nil {
\treturn err
}
defer rows.Close()`,
      explain: [
        'Dengan <code>?</code>, driver mengirim nilai dan query sebagai <b>dua hal terpisah</b> — nilai tidak pernah jadi sintaks SQL.',
        'Untuk MariaDB, placeholder juga menangani escaping karakter khusus otomatis.',
        'Aturan emas: <b>jangan pernah</b> menggabungkan input user ke string query.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Membaca hasil query ke struct</h3>'
    },
    {
      type: 'example',
      title: 'QueryRow dan Scan',
      lang: 'go',
      output: false,
      code: `type Product struct {
\tID     int64  \`json:"id"\`
\tName   string \`json:"name"\`
\tPrice  int64  \`json:"price"\`
\tStatus string \`json:"status"\`
}

func (r *Repo) GetByID(ctx context.Context, id int64) (*Product, error) {
\trow := r.db.QueryRowContext(ctx,
\t\t"SELECT id, name, price, status FROM products WHERE id = ? AND deleted_at IS NULL", id)

\tvar p Product
\tif err := row.Scan(&p.ID, &p.Name, &p.Price, &p.Status); err != nil {
\t\tif errors.Is(err, sql.ErrNoRows) {
\t\t\treturn nil, apperr.ErrNotFound // bukan error aneh: data memang tak ada
\t\t}
\t\treturn nil, err
\t}
\treturn &p, nil
}`,
      explain: [
        '<code>QueryRowContext(ctx, ...)</code> membawa <code>context</code> — query otomatis batal bila request dibatalkan.',
        '<code>Scan(&amp;p.ID, ...)</code> memetakan kolom ke variabel <b>sesuai urutan</b> di SELECT.',
        '<code>sql.ErrNoRows</code> diterjemahkan menjadi <code>apperr.ErrNotFound</code> → handler membalas 404 (Pelajaran 8).'
      ]
    },
    {
      type: 'example',
      title: 'Banyak baris: loop rows',
      lang: 'go',
      output: false,
      code: `rows, err := r.db.QueryContext(ctx,
\t"SELECT id, name, price FROM products WHERE status = ? ORDER BY id LIMIT ? OFFSET ?",
\t"active", limit, offset)
if err != nil {
\treturn nil, err
}
defer rows.Close()

var out []Product
for rows.Next() {
\tvar p Product
\tif err := rows.Scan(&p.ID, &p.Name, &p.Price); err != nil {
\t\treturn nil, err
\t}
\tout = append(out, p)
}
return out, rows.Err() // rows.Err() menangkap error yang terjadi di tengah loop`,
      explain: [
        '<code>rows.Next()</code> menggeser kursor per baris; loop berhenti saat habis.',
        '<code>rows.Err()</code> <b>wajib diperiksa</b> — error jaringan di tengah loop tidak muncul di tempat lain.',
        '<code>defer rows.Close()</code> menutup koneksi kembali ke pool walau terjadi error di tengah.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Transaksi</h3><p>Beberapa langkah harus berhasil <b>serentak</b> atau dibatalkan bersama (mis. kurangi stok + catat order):</p>'
    },
    {
      type: 'example',
      title: 'Commit dan rollback',
      lang: 'go',
      output: false,
      code: `func (r *Repo) DecreaseStock(ctx context.Context, id int64, qty int) error {
\ttx, err := r.db.BeginTx(ctx, nil)
\tif err != nil {
\t\treturn err
\t}
\tdefer tx.Rollback() // aman dipanggil berkali-kali; jadi no-op bila sudah Commit

\tres, err := tx.ExecContext(ctx,
\t\t"UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?", qty, id, qty)
\tif err != nil {
\t\treturn err
\t}
\tn, _ := res.RowsAffected()
\tif n == 0 {
\t\treturn apperr.ErrValidation // stok tidak cukup -> rollback otomatis via defer
\t}

\tif _, err := tx.ExecContext(ctx,
\t\t"INSERT INTO stock_movements (product_id, qty) VALUES (?, ?)", id, qty); err != nil {
\t\treturn err
\t}

\treturn tx.Commit() // hanya di sini semua perubahan menjadi permanen
}`,
      explain: [
        '<code>defer tx.Rollback()</code> ditaruh paling atas sebagai jaring pengaman — jika tidak pernah <code>Commit</code>, perubahan batal.',
        'Kondisi <code>stock &gt;= qty</code> di WHERE membuat baris tidak terpengaruh bila stok kurang (<code>RowsAffected == 0</code>).',
        'Transaksi memegang koneksi dari pool lebih lama — jangan buat transaksi panjang yang memblokir.'
      ]
    },
    {
      type: 'text',
      html: '<h3>Migrasi skema</h3><p>Skema database dikelola sebagai file SQL berurutan, bukan lewat klik manual:</p>'
    },
    {
      type: 'example',
      title: 'Struktur migrations',
      lang: 'sql',
      output: false,
      code: `-- migrations/0001_init.up.sql
CREATE TABLE users (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  username     VARCHAR(50)  NOT NULL UNIQUE,
  email        VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role         VARCHAR(20)  NOT NULL DEFAULT 'customer',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  price      BIGINT NOT NULL,
  stock      INT NOT NULL DEFAULT 0,
  status     VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);`,
      explain: [
        'Nomor urut (<code>0001</code>, <code>0002</code>, ...) menjamin migrasi dijalankan berurutan dan tidak dobel.',
        'Satu file <code>.up.sql</code> untuk membuat; opsional <code>.down.sql</code> untuk mengembalikan.',
        'Di sample project, migrasi dijalankan otomatis oleh service <code>seed</code> saat <code>podman compose up</code>.'
      ]
    },
    {
      type: 'example',
      title: 'Lab: inti database di sample project',
      lang: 'bash',
      output: false,
      code: `cd examples/gin-api
podman compose up --build -d api db seed

# Lihat file koneksi & pool
sed -n '1,60p' internal/database/database.go

# Lihat query parameterized di repository
grep -n "?" internal/repository/product_repo.go | head -8

# Lihat transaksi (bila ada)
grep -rn "BeginTx" internal/

# Buktikan data sudah termigrasi
curl -s "http://localhost:8080/api/v1/products?limit=3"`,
      explain: [
        'File <code>database.go</code> menampilkan <code>sql.Open</code> + pengaturan pool.',
        'Tanda <code>?</code> pada grep membuktikan query memakai placeholder, bukan string gabungan.',
        'Endpoint produk menampilkan data hasil migrasi + seeding — koneksi, query, dan mapping terbukti bekerja.'
      ]
    },
    {
      type: 'warn',
      title: 'Kesalahan umum',
      text: '<ul><li>Menggabungkan input user ke string query → SQL injection.</li><li>Lupa <code>defer rows.Close()</code> → koneksi bocor dan pool cepat habis.</li><li>Lupa memeriksa <code>rows.Err()</code> setelah loop.</li><li>Memanggil <code>sql.Open</code> lalu langsung yakin koneksi hidup — pakai <code>Ping()</code>.</li><li>Pool tanpa batas (<code>MaxOpenConns</code> tidak diset) → ratusan koneksi saat traffic naik.</li><li>Menyimpan password DB di kode — pakai environment variable.</li></ul>'
    },
    {
      type: 'vocab',
      items: [
        ['<code>database/sql</code>', 'API standar Go untuk koneksi database.'],
        ['Driver', 'Implementasi khusus DB (mis. go-sql-driver/mysql).'],
        ['Connection pool', 'Kumpulan koneksi yang dipakai ulang.'],
        ['Parameterized query', 'Query dengan placeholder <code>?</code> — aman dari injection.'],
        ['Transaksi', 'Sekumpulan operasi yang sukses serentak atau batal bersama.'],
        ['Migrasi', 'Skema database sebagai file berurutan.']
      ]
    },
    {
      type: 'text',
      html: '<h3>Latihan</h3><ol><li>Kenapa <code>sql.Open</code> belum membuktikan database bisa dihubungi?</li><li>Hitung <code>SetMaxOpenConns</code> yang wajar untuk 4 server DB.</li><li>Tulis ulang query gabungan menjadi parameterized.</li><li>Apa yang dilakukan <code>defer tx.Rollback()</code> setelah <code>Commit</code> berhasil?</li><li>Kenapa <code>rows.Err()</code> tetap perlu diperiksa walau loop berjalan normal?</li></ol>'
    }
  ],
  recap: [
    '<code>database/sql</code> + driver <code>go-sql-driver/mysql</code>; uji koneksi dengan <code>Ping()</code>.',
    'Pool diatur: <code>MaxOpenConns</code>, <code>MaxIdleConns</code>, <code>ConnMaxLifetime</code>.',
    'Query wajib <b>parameterized</b> (<code>?</code>) — larangan utama SQL injection.',
    'Mapping: <code>QueryRow</code> + <code>Scan</code>; <code>sql.ErrNoRows</code> → 404.',
    'Transaksi: <code>BeginTx</code> → kerja → <code>Commit</code>; <code>defer Rollback</code> sebagai jaring pengaman.',
    'Skema dikelola lewat <b>migrasi bernomor</b> yang dijalankan otomatis.'
  ]
});
