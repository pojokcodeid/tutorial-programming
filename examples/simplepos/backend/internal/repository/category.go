/*
============================================================

	Package repository (category) — akses data Kategori.

	Catatan DELETE: skema memakai ON DELETE SET NULL pada
	products.category_id, jadi menghapus kategori TIDAK menghapus
	produknya — produk cukup kehilangan kategori. Tidak perlu
	pengecekan "masih dipakai?" di kode.
	============================================================
*/
package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"

	"example.com/simplepos/internal/model"
)

// CategoryRepository adalah kontrak akses data kategori.
type CategoryRepository interface {
	List(ctx context.Context) ([]model.Category, error)
	FindByID(ctx context.Context, id uint) (*model.Category, error)
	Create(ctx context.Context, c *model.Category) error
	Update(ctx context.Context, c *model.Category) error
	Delete(ctx context.Context, id uint) error
}

type mysqlCategoryRepository struct {
	db *sql.DB
}

// NewCategoryRepository membuat CategoryRepository siap pakai.
func NewCategoryRepository(db *sql.DB) CategoryRepository {
	return &mysqlCategoryRepository{db: db}
}

const categorySelect = `SELECT id, name, created_at FROM categories`

func (r *mysqlCategoryRepository) List(ctx context.Context) ([]model.Category, error) {
	rows, err := r.db.QueryContext(ctx, categorySelect+` ORDER BY name`)
	if err != nil {
		return nil, fmt.Errorf("query kategori: %w", err)
	}
	defer rows.Close() // WAJIB: tutup rows agar koneksi kembali ke pool

	categories := []model.Category{} // slice kosong, bukan null di JSON
	for rows.Next() {
		var c model.Category
		if err := rows.Scan(&c.ID, &c.Name, &c.CreatedAt); err != nil {
			return nil, fmt.Errorf("scan kategori: %w", err)
		}
		categories = append(categories, c)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterasi kategori: %w", err)
	}
	return categories, nil
}

func (r *mysqlCategoryRepository) FindByID(ctx context.Context, id uint) (*model.Category, error) {
	row := r.db.QueryRowContext(ctx, categorySelect+` WHERE id = ?`, id)
	var c model.Category
	err := row.Scan(&c.ID, &c.Name, &c.CreatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("scan kategori: %w", err)
	}
	return &c, nil
}

func (r *mysqlCategoryRepository) Create(ctx context.Context, c *model.Category) error {
	res, err := r.db.ExecContext(ctx, `INSERT INTO categories (name) VALUES (?)`, c.Name)
	if err != nil {
		if isDuplicate(err) {
			return ErrDuplicate // nama kategori UNIQUE di skema
		}
		return fmt.Errorf("insert kategori: %w", err)
	}
	id, err := res.LastInsertId()
	if err != nil {
		return fmt.Errorf("membaca id hasil insert: %w", err)
	}
	c.ID = uint(id)
	return nil
}

func (r *mysqlCategoryRepository) Update(ctx context.Context, c *model.Category) error {
	res, err := r.db.ExecContext(ctx, `UPDATE categories SET name = ? WHERE id = ?`, c.Name, c.ID)
	if err != nil {
		if isDuplicate(err) {
			return ErrDuplicate
		}
		return fmt.Errorf("update kategori: %w", err)
	}
	return affectedOrNotFound(res)
}

func (r *mysqlCategoryRepository) Delete(ctx context.Context, id uint) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM categories WHERE id = ?`, id)
	if err != nil {
		return fmt.Errorf("delete kategori: %w", err)
	}
	return affectedOrNotFound(res)
}
