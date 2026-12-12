/*
============================================================

	Package repository (product) — akses data Produk ke MariaDB.
	Mendukung pencarian (nama/barcode), filter kategori, dan
	pagination. Seluruh bagian WHERE disusun dari daftar kondisi
	berserta parameter — tidak ada string query yang disisipkan
	mentah, sehingga bebas SQL injection.
	============================================================
*/
package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"

	"example.com/simplepos/internal/model"
)

// ProductFilter adalah kriteria pencarian produk.
type ProductFilter struct {
	Search     string // cocok di nama ATAU barcode
	CategoryID uint   // 0 = semua kategori
	Limit      int
	Offset     int
}

// ProductRepository adalah kontrak akses data produk.
type ProductRepository interface {
	List(ctx context.Context, f ProductFilter) ([]model.Product, error)
	Count(ctx context.Context, f ProductFilter) (int64, error)
	FindByID(ctx context.Context, id uint) (*model.Product, error)
	FindByBarcode(ctx context.Context, code string) (*model.Product, error)
	Create(ctx context.Context, p *model.Product) error
	Update(ctx context.Context, p *model.Product) error
	Delete(ctx context.Context, id uint) error
}

type mysqlProductRepository struct {
	db *sql.DB
}

// NewProductRepository membuat ProductRepository siap pakai.
func NewProductRepository(db *sql.DB) ProductRepository {
	return &mysqlProductRepository{db: db}
}

// productSelect memakai LEFT JOIN categories agar nama kategori
// ikut terbawa tanpa query tambahan (menghindari pola N+1).
// COALESCE diperlukan karena produk TANPA kategori menghasilkan
// NULL pada kolom c.name — dan NULL tidak bisa di-scan ke string.
const productSelect = `SELECT p.id, p.category_id, COALESCE(c.name, ''), p.barcode, p.name,
	p.price, p.stock, p.image_url, p.created_at
	FROM products p LEFT JOIN categories c ON c.id = p.category_id`

// buildWhere menyusun klausa WHERE + parameter dari filter yang
// diberikan. Kondisi hanya ditambahkan bila nilainya terisi.
func buildWhere(f ProductFilter) (string, []any) {
	var conds []string
	var args []any

	if f.Search != "" {
		conds = append(conds, `(p.name LIKE ? OR p.barcode LIKE ?)`)
		like := "%" + f.Search + "%"
		args = append(args, like, like)
	}
	if f.CategoryID != 0 {
		conds = append(conds, `p.category_id = ?`)
		args = append(args, f.CategoryID)
	}
	if len(conds) == 0 {
		return "", nil
	}
	return " WHERE " + strings.Join(conds, " AND "), args
}

func (r *mysqlProductRepository) List(ctx context.Context, f ProductFilter) ([]model.Product, error) {
	where, args := buildWhere(f)
	query := productSelect + where + ` ORDER BY p.name LIMIT ? OFFSET ?`
	args = append(args, f.Limit, f.Offset)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query produk: %w", err)
	}
	defer rows.Close() // WAJIB: tutup rows agar koneksi kembali ke pool

	products := []model.Product{}
	for rows.Next() {
		p, err := scanProduct(rows)
		if err != nil {
			return nil, err
		}
		products = append(products, p)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterasi produk: %w", err)
	}
	return products, nil
}

func (r *mysqlProductRepository) Count(ctx context.Context, f ProductFilter) (int64, error) {
	where, args := buildWhere(f)
	var total int64
	// COUNT tidak perlu JOIN kategori — alias p tetap dipakai agar
	// klausa WHERE yang sama bisa dipakai ulang untuk hitung maupun list.
	q := `SELECT COUNT(*) FROM products p` + where
	if err := r.db.QueryRowContext(ctx, q, args...).Scan(&total); err != nil {
		return 0, fmt.Errorf("count produk: %w", err)
	}
	return total, nil
}

func (r *mysqlProductRepository) FindByID(ctx context.Context, id uint) (*model.Product, error) {
	row := r.db.QueryRowContext(ctx, productSelect+` WHERE p.id = ?`, id)
	return scanProductRow(row)
}

func (r *mysqlProductRepository) FindByBarcode(ctx context.Context, code string) (*model.Product, error) {
	// Barcode dikunci oleh UNIQUE constraint di skema, jadi hasil
	// maksimal satu baris — aman memakai QueryRowContext.
	row := r.db.QueryRowContext(ctx, productSelect+` WHERE p.barcode = ?`, code)
	return scanProductRow(row)
}

func (r *mysqlProductRepository) Create(ctx context.Context, p *model.Product) error {
	res, err := r.db.ExecContext(ctx,
		`INSERT INTO products (category_id, barcode, name, price, stock, image_url)
		 VALUES (?, ?, ?, ?, ?, ?)`,
		nullUint(p.CategoryID), p.Barcode, p.Name, p.Price, p.Stock, nullString(p.ImageURL),
	)
	if err != nil {
		if isDuplicate(err) {
			return ErrDuplicate // barcode UNIQUE
		}
		if isForeignKey(err) {
			return ErrReference // category_id tidak ada di tabel categories
		}
		return fmt.Errorf("insert produk: %w", err)
	}
	id, err := res.LastInsertId()
	if err != nil {
		return fmt.Errorf("membaca id hasil insert: %w", err)
	}
	p.ID = uint(id)
	return nil
}

func (r *mysqlProductRepository) Update(ctx context.Context, p *model.Product) error {
	res, err := r.db.ExecContext(ctx,
		`UPDATE products SET category_id = ?, barcode = ?, name = ?, price = ?, stock = ?, image_url = ?
		 WHERE id = ?`,
		nullUint(p.CategoryID), p.Barcode, p.Name, p.Price, p.Stock, nullString(p.ImageURL), p.ID,
	)
	if err != nil {
		if isDuplicate(err) {
			return ErrDuplicate
		}
		if isForeignKey(err) {
			return ErrReference
		}
		return fmt.Errorf("update produk: %w", err)
	}
	return affectedOrNotFound(res)
}

func (r *mysqlProductRepository) Delete(ctx context.Context, id uint) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM products WHERE id = ?`, id)
	if err != nil {
		// 1452/1451 tidak mungkin: transaction_items merujuk produk
		// tanpa ON DELETE, jadi produk berelasi akan ditolak database.
		if isForeignKey(err) {
			return ErrReference
		}
		return fmt.Errorf("delete produk: %w", err)
	}
	return affectedOrNotFound(res)
}

/* ---------- helper ---------- */

// nullUint/nullString mengubah pointer kosong menjadi NULL sungguhan
// (bukan string "0"/"") — inilah gunanya field bertipe pointer.
func nullUint(v *uint) any {
	if v == nil {
		return nil
	}
	return *v
}

func nullString(v *string) any {
	if v == nil {
		return nil
	}
	return *v
}

func scanProduct(rows *sql.Rows) (model.Product, error) {
	var p model.Product
	err := rows.Scan(&p.ID, &p.CategoryID, &p.CategoryName, &p.Barcode, &p.Name,
		&p.Price, &p.Stock, &p.ImageURL, &p.CreatedAt)
	if err != nil {
		return p, fmt.Errorf("scan produk: %w", err)
	}
	return p, nil
}

func scanProductRow(row *sql.Row) (*model.Product, error) {
	var p model.Product
	err := row.Scan(&p.ID, &p.CategoryID, &p.CategoryName, &p.Barcode, &p.Name,
		&p.Price, &p.Stock, &p.ImageURL, &p.CreatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("scan produk: %w", err)
	}
	return &p, nil
}
