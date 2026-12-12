/*
============================================================

	Package service (product) — logika bisnis Produk.
	Terletak di antara handler (HTTP) dan repository (database):
	- memvalidasi aturan bisnis (harga, stok, barcode),
	- menghitung pagination & membatasinya,
	- menggabungkan update sebagian (PUT parsial),
	- memetakan error repository ke error berdomain (apperr).
	============================================================
*/
package service

import (
	"context"
	"errors"
	"fmt"
	"math"
	"strings"

	"example.com/simplepos/internal/apperr"
	"example.com/simplepos/internal/dto"
	"example.com/simplepos/internal/model"
	"example.com/simplepos/internal/repository"
)

// ProductFilter adalah kriteria daftar produk di lapisan service.
type ProductFilter struct {
	Search     string
	CategoryID uint
	Page       int
	Limit      int
}

// ProductPage membungkus hasil daftar + metadata pagination.
// Bentuk JSON-nya persis {items,total,page,limit} sesuai kontrak API.
type ProductPage struct {
	Items []model.Product `json:"items"`
	Total int64           `json:"total"`
	Page  int             `json:"page"`
	Limit int             `json:"limit"`
}

// ProductService adalah kontrak layanan produk.
type ProductService interface {
	List(ctx context.Context, f ProductFilter) (*ProductPage, error)
	GetByBarcode(ctx context.Context, code string) (*model.Product, error)
	Create(ctx context.Context, in dto.CreateProductRequest) (*model.Product, error)
	Update(ctx context.Context, id uint, in dto.UpdateProductRequest) (*model.Product, error)
	Delete(ctx context.Context, id uint) error
}

type productService struct {
	products repository.ProductRepository
}

// NewProductService membuat ProductService dengan repository produk.
func NewProductService(products repository.ProductRepository) ProductService {
	return &productService{products: products}
}

func (s *productService) List(ctx context.Context, f ProductFilter) (*ProductPage, error) {
	// Pagination dinormalisasi di sini (bukan di handler) agar aturan
	// "page minimal 1, limit 1..100" berlaku untuk semua pemanggil.
	if f.Page < 1 {
		f.Page = 1
	}
	if f.Limit < 1 {
		f.Limit = 20
	}
	if f.Limit > 100 {
		f.Limit = 100
	}
	f.Search = strings.TrimSpace(f.Search)

	items, err := s.products.List(ctx, repository.ProductFilter{
		Search:     f.Search,
		CategoryID: f.CategoryID,
		Limit:      f.Limit,
		Offset:     (f.Page - 1) * f.Limit,
	})
	if err != nil {
		return nil, err
	}
	total, err := s.products.Count(ctx, repository.ProductFilter{
		Search:     f.Search,
		CategoryID: f.CategoryID,
	})
	if err != nil {
		return nil, err
	}
	return &ProductPage{Items: items, Total: total, Page: f.Page, Limit: f.Limit}, nil
}

// GetByBarcode mencari satu produk hasil scan. Barcode tidak
// terdaftar → 404 (bukan 422): permintaannya valid, memang
// produknya yang tidak ada di katalog.
func (s *productService) GetByBarcode(ctx context.Context, code string) (*model.Product, error) {
	code = strings.TrimSpace(code)
	if code == "" {
		return nil, fmt.Errorf("%w: barcode kosong", apperr.ErrValidation)
	}
	product, err := s.products.FindByBarcode(ctx, code)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, fmt.Errorf("%w: barcode %q tidak terdaftar", apperr.ErrNotFound, code)
		}
		return nil, err
	}
	return product, nil
}

func (s *productService) Create(ctx context.Context, in dto.CreateProductRequest) (*model.Product, error) {
	product := &model.Product{
		CategoryID: normalizeCategoryID(in.CategoryID),
		Barcode:    strings.TrimSpace(in.Barcode),
		Name:       strings.TrimSpace(in.Name),
		Price:      round2(in.Price),
		Stock:      in.Stock,
		ImageURL:   normalizeImageURL(in.ImageURL),
	}
	if err := validateProduct(product); err != nil {
		return nil, err
	}
	if err := s.products.Create(ctx, product); err != nil {
		return nil, s.mapError(err, "produk")
	}
	// Ambil ulang agar timestamp yang diisi database ikut terbawa.
	return s.products.FindByID(ctx, product.ID)
}

func (s *productService) Update(ctx context.Context, id uint, in dto.UpdateProductRequest) (*model.Product, error) {
	product, err := s.products.FindByID(ctx, id)
	if err != nil {
		return nil, s.mapError(err, "produk")
	}

	// PUT di sini bersifat sebagian: hanya field yang DIKIRIM klien
	// yang ditimpa, sisanya dipertahankan — supaya form edit yang
	// mengirim subset field tidak mengosongkan kolom lain.
	if in.CategoryID != nil {
		product.CategoryID = normalizeCategoryID(in.CategoryID)
	}
	if in.Barcode != nil {
		product.Barcode = strings.TrimSpace(*in.Barcode)
	}
	if in.Name != nil {
		product.Name = strings.TrimSpace(*in.Name)
	}
	if in.Price != nil {
		product.Price = round2(*in.Price)
	}
	if in.Stock != nil {
		product.Stock = *in.Stock
	}
	if in.ImageURL != nil {
		product.ImageURL = normalizeImageURL(in.ImageURL)
	}

	if err := validateProduct(product); err != nil {
		return nil, err
	}
	if err := s.products.Update(ctx, product); err != nil {
		return nil, s.mapError(err, "produk")
	}
	return s.products.FindByID(ctx, product.ID)
}

func (s *productService) Delete(ctx context.Context, id uint) error {
	if err := s.products.Delete(ctx, id); err != nil {
		return s.mapError(err, "produk")
	}
	return nil
}

/* ---------- helper ---------- */

// validateProduct memeriksa aturan bisnis produk. Dipakai untuk
// create DAN hasil merge update supaya tidak ada jalur yang lolos.
func validateProduct(p *model.Product) error {
	if p.Name == "" {
		return fmt.Errorf("%w: nama produk wajib diisi", apperr.ErrValidation)
	}
	if p.Barcode == "" {
		return fmt.Errorf("%w: barcode wajib diisi", apperr.ErrValidation)
	}
	if p.Price <= 0 {
		return fmt.Errorf("%w: harga harus lebih besar dari nol", apperr.ErrValidation)
	}
	if p.Stock < 0 {
		return fmt.Errorf("%w: stok tidak boleh negatif", apperr.ErrValidation)
	}
	return nil
}

// normalizeCategoryID: kirim 0 (atau id tak valid) berarti "tanpa
// kategori" → NULL, bukan melanggar foreign key.
func normalizeCategoryID(id *uint) *uint {
	if id == nil || *id == 0 {
		return nil
	}
	return id
}

// normalizeImageURL: string kosong berarti "hapus gambar" → NULL.
func normalizeImageURL(url *string) *string {
	if url == nil || strings.TrimSpace(*url) == "" {
		return nil
	}
	v := strings.TrimSpace(*url)
	return &v
}

// mapError menerjemahkan error repository ke galat berdomain.
func (s *productService) mapError(err error, subject string) error {
	switch {
	case errors.Is(err, repository.ErrNotFound):
		return fmt.Errorf("%w: %s tidak ditemukan", apperr.ErrNotFound, subject)
	case errors.Is(err, repository.ErrDuplicate):
		return fmt.Errorf("%w: barcode sudah dipakai produk lain", apperr.ErrConflict)
	case errors.Is(err, repository.ErrReference):
		return fmt.Errorf("%w: kategori tidak ditemukan", apperr.ErrValidation)
	default:
		return err
	}
}

// round2 membulatkan ke 2 desimal. Operasi float64 (qty × harga)
// bisa menghasilkan sisa seperti 15000.000000000002; pembulatan di
// sini menjaga total yang disimpan tetap bersih.
func round2(v float64) float64 {
	return math.Round(v*100) / 100
}
