/*
============================================================

	Package service (category) — logika bisnis Kategori.
	Menangani validasi nama, pemetaan error repository ke
	apperr (404/409), dan pengambilan ulang data setelah tulis
	agar timestamp yang diisi database ikut terbawa ke response.
	============================================================
*/
package service

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"example.com/simplepos/internal/apperr"
	"example.com/simplepos/internal/model"
	"example.com/simplepos/internal/repository"
)

// CategoryService adalah kontrak layanan kategori.
type CategoryService interface {
	List(ctx context.Context) ([]model.Category, error)
	Create(ctx context.Context, name string) (*model.Category, error)
	Update(ctx context.Context, id uint, name string) (*model.Category, error)
	Delete(ctx context.Context, id uint) error
}

type categoryService struct {
	categories repository.CategoryRepository
}

// NewCategoryService membuat CategoryService dengan repository-nya.
func NewCategoryService(categories repository.CategoryRepository) CategoryService {
	return &categoryService{categories: categories}
}

func (s *categoryService) List(ctx context.Context) ([]model.Category, error) {
	return s.categories.List(ctx)
}

func (s *categoryService) Create(ctx context.Context, name string) (*model.Category, error) {
	name = strings.TrimSpace(name)
	if name == "" {
		return nil, fmt.Errorf("%w: nama kategori wajib diisi", apperr.ErrValidation)
	}

	c := &model.Category{Name: name}
	if err := s.categories.Create(ctx, c); err != nil {
		return nil, s.mapError(err, name)
	}
	// Ambil ulang: created_at diisi DEFAULT oleh database, bukan oleh kita.
	return s.categories.FindByID(ctx, c.ID)
}

func (s *categoryService) Update(ctx context.Context, id uint, name string) (*model.Category, error) {
	name = strings.TrimSpace(name)
	if name == "" {
		return nil, fmt.Errorf("%w: nama kategori wajib diisi", apperr.ErrValidation)
	}

	c := &model.Category{ID: id, Name: name}
	if err := s.categories.Update(ctx, c); err != nil {
		return nil, s.mapError(err, name)
	}
	return s.categories.FindByID(ctx, id)
}

func (s *categoryService) Delete(ctx context.Context, id uint) error {
	if err := s.categories.Delete(ctx, id); err != nil {
		return s.mapError(err, "")
	}
	return nil
}

// mapError menerjemahkan error repository ke galat berdomain.
// Duplikat nama menjadi 409 karena UNIQUE constraint di database
// sudah menjadi penjaga akhir — tidak perlu SELECT pengecekan dulu
// (yang justru bisa balapan antar request).
func (s *categoryService) mapError(err error, name string) error {
	switch {
	case errors.Is(err, repository.ErrNotFound):
		return fmt.Errorf("%w: kategori tidak ditemukan", apperr.ErrNotFound)
	case errors.Is(err, repository.ErrDuplicate):
		return fmt.Errorf("%w: nama kategori %q sudah dipakai", apperr.ErrConflict, name)
	default:
		return err
	}
}
