/*
============================================================

	Package service (product) — logika bisnis Product.
	Terletak di antara handler (HTTP) dan repository (database):
	- memvalidasi aturan bisnis,
	- menghitung pagination & batasnya,
	- memetakan error repository ke error sentinel aplikasi.
	============================================================
*/
package service

import (
	"context"
	"errors"
	"fmt"

	"example.com/gin-api/internal/apperr"
	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/repository"
)

// PageResult membungkus hasil list + metadata pagination.
type PageResult struct {
	Items []model.Product `json:"items"`
	Total int64           `json:"total"`
	Page  int             `json:"page"`
	Limit int             `json:"limit"`
}

// ProductService adalah kontrak layanan produk.
type ProductService interface {
	List(ctx context.Context, f repository.ProductFilter, page, limit int) (*PageResult, error)
	Get(ctx context.Context, id int64) (*model.Product, error)
	Create(ctx context.Context, creatorID int64, in model.Product) (*model.Product, error)
	Update(ctx context.Context, id int64, in model.Product) (*model.Product, error)
	Delete(ctx context.Context, id int64) error
	SetImage(ctx context.Context, id int64, imageURL string) error
}

type productService struct {
	products repository.ProductRepository
}

// NewProductService membuat ProductService dengan repository produk.
func NewProductService(products repository.ProductRepository) ProductService {
	return &productService{products: products}
}

func (s *productService) List(ctx context.Context, f repository.ProductFilter, page, limit int) (*PageResult, error) {
	// Beri nilai default & batas pagination agar tidak disalahgunakan.
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 20
	}
	f.Limit = limit
	f.Offset = (page - 1) * limit

	items, err := s.products.List(ctx, f)
	if err != nil {
		return nil, err
	}
	total, err := s.products.Count(ctx, f)
	if err != nil {
		return nil, err
	}
	return &PageResult{Items: items, Total: total, Page: page, Limit: limit}, nil
}

func (s *productService) Get(ctx context.Context, id int64) (*model.Product, error) {
	product, err := s.products.FindByID(ctx, id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, fmt.Errorf("%w: produk dengan id %d", apperr.ErrNotFound, id)
		}
		return nil, err
	}
	return product, nil
}

func (s *productService) Create(ctx context.Context, creatorID int64, in model.Product) (*model.Product, error) {
	if in.Name == "" || len(in.Name) < 3 {
		return nil, fmt.Errorf("%w: nama produk minimal 3 karakter", apperr.ErrValidation)
	}
	if in.Price <= 0 {
		return nil, fmt.Errorf("%w: harga harus lebih besar dari nol", apperr.ErrValidation)
	}

	product := &model.Product{
		Name:        in.Name,
		Description: in.Description,
		Price:       in.Price,
		Stock:       in.Stock,
		Status:      in.Status,
		CreatedBy:   creatorID,
	}
	if err := s.products.Create(ctx, product); err != nil {
		return nil, err
	}
	// Ambil ulang dari database agar timestamp (created_at/updated_at)
	// yang diisi DB ikut terbawa ke response.
	return s.products.FindByID(ctx, product.ID)
}

func (s *productService) Update(ctx context.Context, id int64, in model.Product) (*model.Product, error) {
	// Pastikan produk ada sebelum update.
	product, err := s.products.FindByID(ctx, id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, fmt.Errorf("%w: produk dengan id %d", apperr.ErrNotFound, id)
		}
		return nil, err
	}

	if in.Price <= 0 {
		return nil, fmt.Errorf("%w: harga harus lebih besar dari nol", apperr.ErrValidation)
	}

	product.Name = in.Name
	product.Description = in.Description
	product.Price = in.Price
	product.Stock = in.Stock
	product.Status = in.Status

	if err := s.products.Update(ctx, product); err != nil {
		return nil, err
	}
	// Ambil ulang agar updated_at terbaru ikut terbawa.
	return s.products.FindByID(ctx, product.ID)
}

func (s *productService) Delete(ctx context.Context, id int64) error {
	if err := s.products.Delete(ctx, id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return fmt.Errorf("%w: produk dengan id %d", apperr.ErrNotFound, id)
		}
		return err
	}
	return nil
}

// SetImage menyimpan path gambar produk (dipanggil setelah file berhasil disimpan).
func (s *productService) SetImage(ctx context.Context, id int64, imageURL string) error {
	if err := s.products.UpdateImage(ctx, id, imageURL); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return fmt.Errorf("%w: produk dengan id %d", apperr.ErrNotFound, id)
		}
		return err
	}
	return nil
}
