/*
============================================================

	Package repository (product) — akses data Product ke MariaDB.
	Mendukung pagination, filtering (status), pencarian, dan sorting
	dengan parameter yang selalu disanitasi whitelist — tidak ada
	string query yang disisipkan mentah sehingga bebas SQL injection.
	============================================================
*/
package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"

	"example.com/gin-api/internal/model"
)

// ProductFilter adalah kriteria pencarian produk.
type ProductFilter struct {
	Status string // "active" | "inactive" | "" (semua)
	Search string // cocok di name/description
	Sort   string // name|price|stock|created_at
	Order  string // asc|desc
	Limit  int
	Offset int
}

// ProductRepository adalah kontrak akses data produk.
type ProductRepository interface {
	Create(ctx context.Context, p *model.Product) error
	FindByID(ctx context.Context, id int64) (*model.Product, error)
	List(ctx context.Context, f ProductFilter) ([]model.Product, error)
	Count(ctx context.Context, f ProductFilter) (int64, error)
	Update(ctx context.Context, p *model.Product) error
	UpdateImage(ctx context.Context, id int64, imageURL string) error
	Delete(ctx context.Context, id int64) error
}

type mysqlProductRepository struct {
	db *sql.DB
}

// NewProductRepository membuat ProductRepository yang siap dipakai.
func NewProductRepository(db *sql.DB) ProductRepository {
	return &mysqlProductRepository{db: db}
}

func (r *mysqlProductRepository) Create(ctx context.Context, p *model.Product) error {
	res, err := r.db.ExecContext(ctx,
		`INSERT INTO products (name, description, price, stock, status, image_url, created_by)
		 VALUES (?, ?, ?, ?, ?, ?, ?)`,
		p.Name, p.Description, p.Price, p.Stock, p.Status, p.ImageURL, p.CreatedBy,
	)
	if err != nil {
		return fmt.Errorf("insert product: %w", err)
	}
	id, err := res.LastInsertId()
	if err != nil {
		return fmt.Errorf("membaca id hasil insert: %w", err)
	}
	p.ID = id
	return nil
}

func (r *mysqlProductRepository) FindByID(ctx context.Context, id int64) (*model.Product, error) {
	row := r.db.QueryRowContext(ctx,
		`SELECT id, name, description, price, stock, status, image_url, created_by, created_at, updated_at
		 FROM products WHERE id = ?`, id)
	return scanProduct(row)
}

// buildFilter menyusun klausa WHERE + parameter secara aman.
func buildFilter(f ProductFilter) (string, []any) {
	var (
		conds []string
		args  []any
	)
	if f.Status != "" {
		conds = append(conds, "status = ?")
		args = append(args, f.Status)
	}
	if f.Search != "" {
		conds = append(conds, "(name LIKE ? OR description LIKE ?)")
		like := "%" + f.Search + "%"
		args = append(args, like, like)
	}
	where := ""
	if len(conds) > 0 {
		where = " WHERE " + strings.Join(conds, " AND ")
	}
	return where, args
}

// sortColumn memetakan nilai sort whitelist ke nama kolom sebenarnya.
// Hanya nilai yang dikenal yang dipakai — mencegah injeksi lewat ORDER BY.
func sortColumn(sort string) string {
	switch sort {
	case "price":
		return "price"
	case "stock":
		return "stock"
	case "created_at":
		return "created_at"
	default:
		return "name"
	}
}

func orderDirection(order string) string {
	if strings.EqualFold(order, "desc") {
		return "DESC"
	}
	return "ASC"
}

func (r *mysqlProductRepository) List(ctx context.Context, f ProductFilter) ([]model.Product, error) {
	where, args := buildFilter(f)
	query := fmt.Sprintf(
		`SELECT id, name, description, price, stock, status, image_url, created_by, created_at, updated_at
		 FROM products%s ORDER BY %s %s LIMIT ? OFFSET ?`,
		where, sortColumn(f.Sort), orderDirection(f.Order),
	)
	args = append(args, f.Limit, f.Offset)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query products: %w", err)
	}
	defer rows.Close() // WAJIB: tutup rows untuk melepas koneksi ke pool

	var products []model.Product
	for rows.Next() {
		var p model.Product
		if err := rows.Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.Stock,
			&p.Status, &p.ImageURL, &p.CreatedBy, &p.CreatedAt, &p.UpdatedAt); err != nil {
			return nil, fmt.Errorf("scan product: %w", err)
		}
		products = append(products, p)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterasi products: %w", err)
	}
	return products, nil
}

func (r *mysqlProductRepository) Count(ctx context.Context, f ProductFilter) (int64, error) {
	where, args := buildFilter(f)
	var total int64
	if err := r.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM products"+where, args...).Scan(&total); err != nil {
		return 0, fmt.Errorf("count products: %w", err)
	}
	return total, nil
}

func (r *mysqlProductRepository) Update(ctx context.Context, p *model.Product) error {
	res, err := r.db.ExecContext(ctx,
		`UPDATE products SET name = ?, description = ?, price = ?, stock = ?, status = ? WHERE id = ?`,
		p.Name, p.Description, p.Price, p.Stock, p.Status, p.ID,
	)
	if err != nil {
		return fmt.Errorf("update product: %w", err)
	}
	return affectedOrNotFound(res)
}

func (r *mysqlProductRepository) UpdateImage(ctx context.Context, id int64, imageURL string) error {
	res, err := r.db.ExecContext(ctx,
		`UPDATE products SET image_url = ? WHERE id = ?`, imageURL, id)
	if err != nil {
		return fmt.Errorf("update product image: %w", err)
	}
	return affectedOrNotFound(res)
}

func (r *mysqlProductRepository) Delete(ctx context.Context, id int64) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM products WHERE id = ?`, id)
	if err != nil {
		return fmt.Errorf("delete product: %w", err)
	}
	return affectedOrNotFound(res)
}

func affectedOrNotFound(res sql.Result) error {
	affected, err := res.RowsAffected()
	if err != nil {
		return fmt.Errorf("membaca rows affected: %w", err)
	}
	if affected == 0 {
		return ErrNotFound
	}
	return nil
}

func scanProduct(row *sql.Row) (*model.Product, error) {
	var p model.Product
	err := row.Scan(&p.ID, &p.Name, &p.Description, &p.Price, &p.Stock,
		&p.Status, &p.ImageURL, &p.CreatedBy, &p.CreatedAt, &p.UpdatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("scan product: %w", err)
	}
	return &p, nil
}
