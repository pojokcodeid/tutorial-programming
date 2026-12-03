# Pelajaran 11 — Database & Repository

> **Durasi:** ± 14 menit
> **Prasyarat:** Pelajaran 7 (struktur aplikasi), dasar SQL

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menghubungkan Gin dengan database.
- Memilih `database/sql` atau ORM.
- Menerapkan **repository pattern**.
- Mengatur **connection pool**.
- Memakai `context` untuk operasi database (timeout & cancellation).
- Menjalankan **transaction**.
- Melakukan migrasi schema.
- Menangani database error dengan aman.

---

## `database/sql` atau ORM?

| | `database/sql` (+ driver) | ORM (GORM, sqlx) |
|---|---|---|
| Kontrol query | Penuh | Terkadang abstrak |
| Belajar SQL | ✅ Jelas | Tertutup abstraction |
| Kecepatan | Sangat cepat | Cepat, sedikit overhead |
| Perpindahan DB | Ganti driver | Bisa lebih rumit |

Untuk belajar **repository pattern** dan memahami apa yang terjadi, `database/sql` lebih transparan. Contoh di bab ini memakai `database/sql` + `go-sql-driver/mysql`.

---

## Koneksi & connection pool

```go
func Open(cfg *config.Config) (*sql.DB, error) {
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?parseTime=true&charset=utf8mb4",
		cfg.DBUser, cfg.DBPass, cfg.DBHost, cfg.DBPort, cfg.DBName)

	db, err := sql.Open("mysql", dsn) // belum membuka koneksi!
	if err != nil {
		return nil, err
	}

	// --- Connection pool ---
	db.SetMaxOpenConns(25)                 // maks koneksi terbuka
	db.SetMaxIdleConns(10)                 // koneksi siap pakai ulang
	db.SetConnMaxLifetime(5 * time.Minute) // umur maks 1 koneksi

	// --- Uji koneksi sungguhan ---
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := db.PingContext(ctx); err != nil {
		return nil, err
	}
	return db, nil
}
```

> ⚠️ `sql.Open` **tidak** membuka koneksi — ia hanya menyiapkan pool. Koneksi baru dibuat saat query pertama. Itulah kenapa `Ping` diperlukan untuk memastikan benar-benar tersambung.

---

## Repository pattern

Repository **membungkus semua SQL** di satu tempat dengan interface:

```go
type ProductRepository interface {
	Create(ctx context.Context, p *model.Product) error
	FindByID(ctx context.Context, id int64) (*model.Product, error)
	List(ctx context.Context, f ProductFilter) ([]model.Product, error)
	Update(ctx context.Context, p *model.Product) error
	Delete(ctx context.Context, id int64) error
}
```

```go
type mysqlProductRepository struct{ db *sql.DB }

func NewProductRepository(db *sql.DB) ProductRepository {
	return &mysqlProductRepository{db: db}
}

func (r *mysqlProductRepository) FindByID(ctx context.Context, id int64) (*model.Product, error) {
	row := r.db.QueryRowContext(ctx,
		`SELECT id, name, price FROM products WHERE id = ?`, id) // prepared statement
	// ... scan
}
```

**Keuntungan:**

- Service **tidak tahu** detail SQL → mudah ganti database.
- Testing cukup mengganti repository dengan tiruan.
- Query terpusat & mudah ditinjau keamanannya.

> 📌 Selalu pakai **parameter `?`** (bukan string interpolation) → aman dari SQL injection.

---

## Context: timeout & cancellation

Setiap operasi menerima `context.Context` agar bisa **dibatasi waktu**:

```go
ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
defer cancel()

rows, err := r.db.QueryContext(ctx, `SELECT ...`) // berhenti bila ctx batal/lewat
```

- `c.Request.Context()` otomatis **batal bila client memutus koneksi** — query ikut berhenti, tidak membuang resource.
- Timeout mencegah query lambat menumpuk membanjiri pool.

---

## Transaction

Untuk operasi multi-step yang harus **utuh atau batal semua**:

```go
tx, err := db.BeginTx(ctx, nil)
if err != nil { return err }

// Bila ada yang gagal, ROLLBACK
if _, err := tx.ExecContext(ctx, `UPDATE stock SET ...`, args...); err != nil {
	_ = tx.Rollback()
	return err
}
if _, err := tx.ExecContext(ctx, `INSERT INTO orders ...`, args...); err != nil {
	_ = tx.Rollback()
	return err
}
return tx.Commit() // semua berhasil -> COMMIT
```

| Kasus pakai transaction | Contoh |
|-------------------------|--------|
| Transfer/stok wajib konsisten | Kurangi stok + buat pesanan |
| Banyak baris diubah sekaligus | Update banyak item |

---

## Migrasi schema

Simpan skema sebagai file SQL berurutan:

```text
migrations/
└── 001_init.sql
```

Dengan Podman, skema bisa dijalankan otomatis saat database pertama nyala:

```yaml
db:
  image: docker.io/library/mariadb:11.4
  volumes:
    - ./migrations:/docker-entrypoint-initdb.d:ro   # dijalankan saat boot pertama
```

Atau manual:

```bash
mysql -uroot -proot ginapi_app < migrations/001_init.sql
```

---

## Menangani database error

```go
func (r *mysqlUserRepository) Create(ctx context.Context, u *model.User) error {
	_, err := r.db.ExecContext(ctx, `INSERT INTO users ...`, ...)
	if err != nil {
		if isDuplicate(err) {          // 1062 = unique constraint
			return ErrDuplicate         // -> dipetakan 409 oleh handler
		}
		return fmt.Errorf("insert user: %w", err) // -> 500 + log
	}
	return nil
}
```

- **Pelanggaran bisnis** (duplikat) → sentinel → status jelas.
- **Gangguan teknis** → dibungkus `%w` → log lengkap, client hanya dapat `500`.

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d db api seed

# Pastikan skema & data ada
podman exec gin-api_db_1 mariadb -uroot -proot-local ginapi_app \
  -e "SHOW TABLES; SELECT id, username, role FROM users;"

# Amati pool & query lewat log aplikasi
podman logs gin-api_api_1 | tail -5

# Buktikan siap melayani (ping database)
curl -s http://localhost:8080/ready
```

**Ekspektasi:** `SHOW TABLES` menampilkan `users` dan `products`; `/ready` mengembalikan `{"database":"up"}`.

---

## Kesalahan umum

- Menganggap `sql.Open` langsung tersambung (lupa `Ping`).
- Query tanpa parameter (`"WHERE id=" + id`) → SQL injection.
- Lupa `defer rows.Close()` → koneksi bocor ke pool.
- Query tanpa context → query lambat tidak pernah dibatasi.
- Menulis SQL di handler → melanggar pemisahan lapisan.

---

## Rangkuman

- `database/sql` + driver memberi kontrol penuh atas SQL.
- `sql.Open` hanya menyiapkan **pool**; `Ping` untuk uji koneksi.
- **Repository** mengisolasi SQL di balik interface.
- Selalu pakai **prepared statement** (`?`) dan **context** untuk timeout.
- **Transaction** untuk operasi yang harus utuh/batal bersama.
- Migrasi SQL disimpan beruruntas; Podman menjalankannya otomatis saat boot.

---

## Latihan

1. Kenapa `sql.Open` tidak langsung membuka koneksi?
2. Apa 3 keuntungan repository pattern?
3. Kapan `defer rows.Close()` wajib dipanggil?
4. Bedakan `c.Request.Context()` dan `context.WithTimeout`.
5. Buat transaction: kurangi stok lalu buat pesanan, dengan rollback saat gagal.

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Connection pool** | Kumpulan koneksi siap pakai ulang. |
| **Repository pattern** | Mengisolasi akses data di balik interface. |
| **Prepared statement** | Query dengan parameter aman dari injeksi. |
| **Transaction** | Kumpulan operasi yang utuh atau batal bersama. |
| **Migration** | Skema database sebagai file berurutan. |

**Lanjut ke [Pelajaran 12 — CRUD API & Pagination →](12-crud-api.md)**
